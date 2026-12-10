import { test, describe, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const VC = require('../shared.js');
const { METRO_LINES, METRO_TRANSFERS } = require('../metro-data.js');

/** Minimal in-memory Web Storage so Store can run under Node. */
function memoryStorage() {
    const map = new Map();
    return {
        getItem: k => (map.has(k) ? map.get(k) : null),
        setItem: (k, v) => map.set(k, String(v)),
        removeItem: k => map.delete(k),
        clear: () => map.clear(),
        _map: map
    };
}

function useStorage() {
    const storage = memoryStorage();
    Object.defineProperty(globalThis, 'localStorage', { value: storage, configurable: true, writable: true });
    return storage;
}

const place = (over = {}) => ({ name: 'P', coords: [41.3, 69.27], category: 'Еда', fire: 0, dead: 0, crying: 0, ...over });

describe('seed data', () => {
    test('default places are unique, valid and inside Tashkent', () => {
        const names = new Set();
        for (const p of VC.DEFAULT_PLACES) {
            assert.ok(!names.has(p.name), `duplicate ${p.name}`);
            names.add(p.name);
            assert.ok(VC.isValidCoords(p.coords), p.name);
            assert.ok(VC.inTashkent(p.coords[0], p.coords[1]), `${p.name} outside Tashkent`);
            assert.ok(VC.CATEGORIES[p.category], `${p.name} has unknown category ${p.category}`);
            assert.ok(VC.safeUrl(p.image), `${p.name} has no http(s) photo`);
            assert.ok(VC.photoCredit(p.image), `${p.name} photo has no author/licence credit`);
        }
        assert.equal(VC.DEFAULT_PLACES.length, 19);
    });

    test('photoCredit recognises Commons photos only', () => {
        const credit = VC.photoCredit(VC.DEFAULT_PLACES.find(p => p.name === 'Magic City').image);
        assert.equal(credit.author, 'Shirin Khaydaralieva');
        assert.equal(credit.license, 'CC BY 4.0');
        assert.match(credit.page, /^https:\/\/commons\.wikimedia\.org\/wiki\/File:Magic_city_tungi_ko/);
        assert.equal(VC.photoCredit('https://example.com/a.jpg'), null);
        assert.equal(VC.photoCredit('https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/Unknown.jpg/960px-Unknown.jpg'), null);
        assert.equal(VC.photoCredit(''), null);
        assert.equal(VC.photoCredit('https://upload.wikimedia.org/wikipedia/commons/thumb/a/ab/%E0%A4%A.jpg/x'), null);
    });

    test('metro stations are inside Tashkent and transfers reference real stations', () => {
        const all = new Set();
        for (const line of METRO_LINES) {
            assert.match(line.color, /^#[0-9A-F]{6}$/i);
            assert.ok(line.name.ru && line.name.en && line.name.uz, `${line.id} needs ru/en/uz names`);
            for (const [name, lat, lng, side] of line.stations) {
                assert.ok(VC.inTashkent(lat, lng), `${name} outside Tashkent`);
                assert.ok(side === undefined || ['r', 'l', 't', 'b'].includes(side), `${name} bad label side`);
                all.add(name);
            }
        }
        for (const [a, b] of METRO_TRANSFERS) {
            assert.ok(all.has(a), `unknown transfer station ${a}`);
            assert.ok(all.has(b), `unknown transfer station ${b}`);
        }
    });
});

describe('vibe logic', () => {
    test('getStatus', () => {
        assert.equal(VC.getStatus(place()), 'mid');
        assert.equal(VC.getStatus(place({ fire: 6, dead: 1 })), 'fire');
        assert.equal(VC.getStatus(place({ fire: 4 })), 'mid', 'needs at least 5 fire votes');
        assert.equal(VC.getStatus(place({ fire: 2, dead: 3 })), 'dead');
        assert.equal(VC.getStatus(place({ fire: 20, isEvent: true })), 'event');
    });

    test('getCrowdedness is capped and monotonic', () => {
        assert.deepEqual(VC.getCrowdedness(place()), { percent: 0, estimate: '~50' });
        assert.equal(VC.getCrowdedness(place({ fire: 100 })).percent, 100);
        assert.equal(VC.getCrowdedness(place({ fire: 25 })).estimate, '1000+');
    });

    test('getLevelInfo walks through rank steps', () => {
        assert.equal(VC.getLevelInfo(0).level, 1);
        assert.equal(VC.getLevelInfo(0).toNext, 5);
        assert.equal(VC.getLevelInfo(5).level, 2);
        assert.equal(VC.getLevelInfo(29).level, 3);
        const top = VC.getLevelInfo(100);
        assert.equal(top.level, 4);
        assert.equal(top.next, null);
        assert.equal(top.progress, 1);
        assert.equal(VC.getLevelInfo(-3).level, 1, 'negative input is treated as zero');
    });

    test('weatherInfo maps WMO codes, including snow showers and storms', () => {
        assert.equal(VC.weatherInfo(0).key, 'clear');
        assert.equal(VC.weatherInfo(53).key, 'drizzle');
        assert.equal(VC.weatherInfo(85).key, 'snow_showers');
        assert.equal(VC.weatherInfo(96).key, 'storm');
        assert.equal(VC.weatherInfo(12345).key, 'unknown');
        for (const code of [0, 2, 45, 51, 61, 71, 80, 85, 95, -1]) {
            const info = VC.weatherInfo(code);
            assert.ok(info.icon, `code ${code} has an icon`);
            for (const lang of ['ru', 'en', 'uz']) assert.ok(VC.WEATHER_LABELS[lang][info.key], `${lang}.${info.key}`);
        }
    });
});

describe('safety helpers', () => {
    test('escapeHtml escapes markup and quotes', () => {
        assert.equal(VC.escapeHtml('<img src=x onerror="a">&\''), '&lt;img src=x onerror=&quot;a&quot;&gt;&amp;&#39;');
        assert.equal(VC.escapeHtml(null), '');
    });

    test('safeUrl only allows http(s)', () => {
        assert.equal(VC.safeUrl('https://example.com/a b'), 'https://example.com/a%20b');
        assert.equal(VC.safeUrl('javascript:alert(1)'), null);
        assert.equal(VC.safeUrl('data:text/html,hi'), null);
        assert.equal(VC.safeUrl('/relative'), null);
        assert.equal(VC.safeUrl(42), null);
    });

    test('cssUrl cannot break out of url("")', () => {
        assert.equal(VC.cssUrl('javascript:x'), 'none');
        const css = VC.cssUrl('https://example.com/a".png');
        assert.ok(!/[^\\]"\)/.test(css.slice(5, -2)), css);
        assert.ok(css.startsWith('url("https://example.com/'));
    });

    test('censor masks profanity, including Latin look-alikes, and keeps clean text', () => {
        assert.equal(VC.censor('Тут сука весело'), 'Тут ✱✱✱ весело');
        assert.equal(VC.censor('pizdec'), '✱✱✱');
        assert.equal(VC.censor('Хорошее место, скупка рядом'), 'Хорошее место, скупка рядом');
    });
});

describe('normalization and storage', () => {
    let storage;
    beforeEach(() => { storage = useStorage(); });

    test('normalizePlace rejects broken records and sanitizes counters', () => {
        assert.equal(VC.normalizePlace(null), null);
        assert.equal(VC.normalizePlace({ name: 'x', coords: ['a', 1] }), null);
        assert.equal(VC.normalizePlace({ name: '  ', coords: [41, 69] }), null);
        const p = VC.normalizePlace({ name: ' X ', coords: ['41.3', '69.2'], fire: -4, dead: 'abc', myVibe: 'nope' });
        assert.equal(p.name, 'X');
        assert.deepEqual(p.coords, [41.3, 69.2]);
        assert.equal(p.fire, 0);
        assert.equal(p.dead, 0);
        assert.equal(p.myVibe, null);
    });

    test('loadPlaces seeds defaults and records the data version', () => {
        const places = VC.Store.loadPlaces();
        assert.equal(places.length, VC.DEFAULT_PLACES.length);
        assert.equal(JSON.parse(storage.getItem(VC.KEYS.dataVersion)), VC.DATA_VERSION);
    });

    test('admin coordinate edits survive reloads once data is current', () => {
        const places = VC.Store.loadPlaces();
        places[0].coords = [41.2, 69.1];
        VC.Store.savePlaces(places);
        const again = VC.Store.loadPlaces();
        assert.deepEqual(again[0].coords, [41.2, 69.1]);
    });

    test('old data is migrated once: curated coords refreshed, votes kept', () => {
        const seed = VC.DEFAULT_PLACES[1];
        storage.setItem(VC.KEYS.places, JSON.stringify([{ ...seed, coords: [41.0, 69.0], fire: 77 }]));
        storage.setItem(VC.KEYS.dataVersion, '1');
        const [p] = VC.Store.loadPlaces();
        assert.deepEqual(p.coords, seed.coords);
        assert.equal(p.fire, 77);
        assert.equal(JSON.parse(storage.getItem(VC.KEYS.dataVersion)), VC.DATA_VERSION);
    });

    test('v2 data gains seed photos but keeps admin coords and admin photos', () => {
        const broadway = VC.DEFAULT_PLACES[0];
        const magic = VC.DEFAULT_PLACES[1];
        storage.setItem(VC.KEYS.places, JSON.stringify([
            { ...broadway, image: '', coords: [41.3, 69.27], fire: 40 },
            { ...magic, image: 'https://example.com/mine.jpg' }
        ]));
        storage.setItem(VC.KEYS.dataVersion, '2');
        const [b, m] = VC.Store.loadPlaces();
        assert.equal(b.image, broadway.image);
        assert.deepEqual(b.coords, [41.3, 69.27]);
        assert.equal(b.fire, 40);
        assert.equal(m.image, 'https://example.com/mine.jpg');
    });

    test('corrupt storage falls back instead of throwing', () => {
        storage.setItem(VC.KEYS.places, '{not json');
        assert.equal(VC.Store.loadPlaces().length, VC.DEFAULT_PLACES.length);
        storage.setItem(VC.KEYS.events, '"string"');
        assert.deepEqual(VC.Store.loadEvents(), []);
    });

    test('loadEvents drops expired events; saveEvents strips runtime fields', () => {
        const now = 1_000_000;
        VC.Store.saveEvents([
            { ...place({ name: 'live' }), expiresAt: now + 1000, marker: { leaflet: true } },
            { ...place({ name: 'old' }), expiresAt: now - 1 }
        ]);
        const raw = JSON.parse(storage.getItem(VC.KEYS.events));
        assert.ok(raw.every(e => !('marker' in e)));
        const events = VC.Store.loadEvents(now);
        assert.deepEqual(events.map(e => e.name), ['live']);
        assert.ok(events[0].isEvent);
    });
});

describe('admin helpers', () => {
    const places = VC.defaultPlaces();

    test('validatePlaceInput reports every problem at once', () => {
        const { errors } = VC.validatePlaceInput({ name: 'magic city', category: '', lat: '40', lng: '69', image: 'javascript:x' }, places);
        assert.deepEqual(errors, { name: 'duplicate', category: 'required', lat: 'out_of_bounds', lng: 'out_of_bounds', image: 'invalid_url' });
    });

    test('validatePlaceInput accepts comma decimals and allows keeping the same name while editing', () => {
        const { place: p, errors } = VC.validatePlaceInput({ name: 'Magic City', category: 'Развлечения', lat: '41,3036', lng: '69.245' }, places, 'Magic City');
        assert.equal(errors, undefined);
        assert.deepEqual(p.coords, [41.3036, 69.245]);
    });

    test('findPlacesInText follows the order of mention and ignores names inside longer names', () => {
        const extra = [...places, { name: 'City', coords: [41.3, 69.2], category: 'Еда' }];
        assert.deepEqual(
            VC.findPlacesInText('В Ташкент Сити концерт, потом Chorsu Bazaar', extra).map(p => p.name),
            ['Ташкент Сити', 'Chorsu Bazaar']);
        assert.deepEqual(VC.findPlacesInText('Шоу в Magic City', extra).map(p => p.name), ['Magic City']);
        assert.deepEqual(VC.findPlacesInText('В Чиланзар открыли новое', extra).map(p => p.name), ['Oqtepa Lavash (Чиланзар)']);
        assert.deepEqual(VC.findPlacesInText('', extra), []);
    });

    test('extractEventTitle skips short openers and truncates long titles', () => {
        assert.equal(VC.extractEventTitle('Внимание! В Magic City фестиваль цветов! До 22:00'), 'В Magic City фестиваль цветов');
        assert.equal(VC.extractEventTitle('Ура! Концерт!'), 'Ура. Концерт');
        assert.equal(VC.extractEventTitle('x'.repeat(100)).length, 68);
        assert.equal(VC.extractEventTitle(''), '');
    });

    test('createEvent copies the venue and sets an expiry', () => {
        const venue = places.find(p => p.name === 'Magic City');
        const ev = VC.createEvent({ place: venue, title: '  Шоу  ', hours: 4, now: 0 });
        assert.equal(ev.name, 'Шоу');
        assert.equal(ev.originalPlace, 'Magic City');
        assert.deepEqual(ev.coords, venue.coords);
        assert.equal(ev.expiresAt, 4 * 3600 * 1000);
        assert.ok(ev.isEvent);
        assert.equal(VC.createEvent({ place: venue, title: ' ' }), null);
    });
});
