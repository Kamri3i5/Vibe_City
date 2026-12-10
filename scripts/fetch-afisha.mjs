/**
 * VibeCity — Afisha.uz events fetcher
 *
 * Забирает RSS-ленты Afisha.uz по «событийным» категориям,
 * нормализует записи и пишет data/afisha.json.
 * Запускается GitHub Action'ом по расписанию (см. .github/workflows/update-afisha.yml)
 * или вручную: node scripts/fetch-afisha.mjs
 *
 * Файл перезаписывается только если список событий изменился —
 * иначе каждый запуск по расписанию давал бы пустой коммит с новым updatedAt.
 */

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const OUT_FILE = join(ROOT, 'data', 'afisha.json');
const MAX_EVENTS = 40;
const PER_FEED = 12;
const FETCH_TIMEOUT_MS = 15000;
const UA = 'VibeCityBot/1.0 (+https://kamri3i5.github.io/Vibe_City/; events aggregator with attribution)';

// Категория фида → категория VibeCity. Фиды без собственной ленты
// отдают общий поток, поэтому каждый item дополнительно фильтруем по пути ссылки.
export const FEEDS = [
    { url: 'https://www.afisha.uz/rss/concerts', path: '/ru/concerts/', category: 'concert' },
    { url: 'https://www.afisha.uz/rss/theatres', path: '/ru/theatres/', category: 'theatre' },
    { url: 'https://www.afisha.uz/rss/exhibitions', path: '/ru/exhibitions/', category: 'exhibition' },
    { url: 'https://www.afisha.uz/rss/gorod', path: '/ru/gorod/', category: 'city' }
];

// Известные площадки Ташкента: подстрока (lowercase) → название + координаты.
// Матчим только уверенные, однозначные упоминания. Координаты совпадают с местами в shared.js.
export const VENUES = [
    { match: ['humo arena', 'хумо арена'], name: 'Humo Arena', coords: [41.3080, 69.2519] },
    { match: ['magic city', 'мэджик сити'], name: 'Magic City', coords: [41.3036, 69.2450] },
    { match: ['театре навои', 'театр навои', 'театра навои', 'габт'], name: 'Театр Навои', coords: [41.3092, 69.2715] },
    { match: ['tashkent city', 'ташкент сити'], name: 'Tashkent City', coords: [41.3165, 69.2484] },
    { match: ['бродвей', 'сайилгох'], name: 'Бродвей (Сайилгох)', coords: [41.3126, 69.2746] },
    { match: ['чорсу'], name: 'Chorsu Bazaar', coords: [41.3262, 69.2369] },
    { match: ['парк навруз', 'парке навруз'], name: 'Парк Навруз', coords: [41.3260, 69.2661] },
    { match: ['дворец дружбы народов', 'дворце дружбы народов'], name: 'Дворец дружбы народов', coords: [41.3113, 69.2494] },
    { match: ['japanese garden', 'японский сад', 'японском саду'], name: 'Японский сад', coords: [41.3396, 69.2820] }
];

const NAMED_ENTITIES = {
    lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ndash: '–', mdash: '—',
    laquo: '«', raquo: '»', hellip: '…', rsquo: '’', lsquo: '‘', ldquo: '“', rdquo: '”', bull: '•'
};

function codePoint(n) {
    return Number.isInteger(n) && n > 0 && n <= 0x10FFFF ? String.fromCodePoint(n) : '';
}

/** Decodes XML/HTML entities and unwraps CDATA. `&amp;` goes last so "&amp;lt;" stays "&lt;". */
export function decodeEntities(s = '') {
    return String(s)
        .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
        .replace(/&#x([0-9a-f]+);/gi, (_, h) => codePoint(parseInt(h, 16)))
        .replace(/&#(\d+);/g, (_, n) => codePoint(Number(n)))
        .replace(/&([a-z]+);/gi, (m, name) => (name.toLowerCase() === 'amp' ? m : NAMED_ENTITIES[name.toLowerCase()] ?? m))
        .replace(/&amp;/g, '&');
}

/**
 * Plain text from an RSS field. Descriptions are HTML escaped inside XML, so:
 * XML-decode → strip the HTML tags → decode the HTML entities that remain.
 */
export function toPlainText(s = '') {
    const html = decodeEntities(s)
        .replace(/<br\s*\/?>/gi, ' ')
        .replace(/<\/?[a-z][^>]*>/gi, ' ');
    return decodeEntities(html).replace(/\s+/g, ' ').trim();
}

function rawTag(item, name) {
    const m = item.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`, 'i'));
    return m ? m[1] : '';
}

function attr(item, name, attrName) {
    const m = item.match(new RegExp(`<${name}[^>]*\\b${attrName}="([^"]*)"`, 'i'));
    return m ? decodeEntities(m[1]).trim() : '';
}

/** Only absolute http(s) URLs survive; anything else becomes null. */
export function safeHttpUrl(value) {
    try {
        const url = new URL(String(value || '').trim());
        return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
    } catch {
        return null;
    }
}

export function matchVenue(text) {
    const lower = String(text || '').toLowerCase();
    const venue = VENUES.find(v => v.match.some(needle => lower.includes(needle)));
    return venue ? { name: venue.name, coords: venue.coords } : null;
}

function truncate(s, max) {
    return s.length > max ? `${s.slice(0, max - 1).trimEnd()}…` : s;
}

/** Parses one RSS document into normalized events of the given feed. */
export function parseFeed(xml, { path, category }, now = Date.now()) {
    const items = [...String(xml).matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi)].map(m => m[1]);
    return items
        .map(item => {
            const url = safeHttpUrl(toPlainText(rawTag(item, 'link')));
            const title = truncate(toPlainText(rawTag(item, 'title')), 160);
            const description = truncate(toPlainText(rawTag(item, 'description')), 400);
            const published = Date.parse(toPlainText(rawTag(item, 'pubDate'))) || now;
            return {
                id: url ? url.replace(/^https?:\/\/(www\.)?afisha\.uz\/?/, '').replace(/[^\w-]+/g, ':') : '',
                title,
                description,
                url,
                image: safeHttpUrl(attr(item, 'enclosure', 'url')),
                category,
                published,
                venue: matchVenue(`${title} ${description}`)
            };
        })
        // Фид без собственной ленты отдаёт общий поток — оставляем только свою категорию
        .filter(e => e.url && e.id && e.title && new URL(e.url).pathname.startsWith(path))
        // Не даём одной категории задавить остальные
        .slice(0, PER_FEED);
}

/** Merges feeds: unique by id, newest first, capped. */
export function mergeEvents(lists, max = MAX_EVENTS) {
    const seen = new Set();
    return lists.flat()
        .filter(e => (seen.has(e.id) ? false : seen.add(e.id)))
        .sort((a, b) => b.published - a.published)
        .slice(0, max);
}

/** True when the event lists are identical (ignores updatedAt). */
export function sameEvents(a, b) {
    return JSON.stringify(a || []) === JSON.stringify(b || []);
}

async function fetchFeed(feed) {
    const res = await fetch(feed.url, {
        headers: { 'User-Agent': UA },
        signal: AbortSignal.timeout(FETCH_TIMEOUT_MS)
    });
    if (!res.ok) throw new Error(`${feed.url} -> HTTP ${res.status}`);
    return parseFeed(await res.text(), feed);
}

async function readPrevious() {
    try {
        return JSON.parse(await readFile(OUT_FILE, 'utf8'));
    } catch {
        return null;
    }
}

export async function main() {
    const results = await Promise.allSettled(FEEDS.map(fetchFeed));

    const failed = results.filter(r => r.status === 'rejected');
    failed.forEach(r => console.error('[afisha] feed failed:', r.reason?.message));
    if (failed.length === FEEDS.length) {
        throw new Error('All feeds failed — keeping previous data/afisha.json');
    }

    const events = mergeEvents(results.map(r => (r.status === 'fulfilled' ? r.value : [])));
    const previous = await readPrevious();
    if (previous && sameEvents(previous.events, events)) {
        console.log(`[afisha] ${events.length} events, unchanged — nothing to write`);
        return false;
    }

    const payload = {
        updatedAt: new Date().toISOString(),
        source: 'https://www.afisha.uz',
        attribution: 'Данные о событиях: Afisha.uz',
        events
    };

    await mkdir(dirname(OUT_FILE), { recursive: true });
    await writeFile(OUT_FILE, JSON.stringify(payload, null, 2) + '\n', 'utf8');
    console.log(`[afisha] wrote ${events.length} events -> ${OUT_FILE}`);
    return true;
}

const isDirectRun = process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url;
if (isDirectRun) {
    main().catch(err => {
        console.error(err);
        process.exit(1);
    });
}
