import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { decodeEntities, toPlainText, parseFeed, mergeEvents, sameEvents, matchVenue, safeHttpUrl } from '../scripts/fetch-afisha.mjs';

const FEED = { path: '/ru/concerts/', category: 'concert' };

const xml = `<?xml version="1.0"?>
<rss><channel>
  <item>
    <title><![CDATA[Концерт &laquo;Звёзды&raquo; в Humo Arena]]></title>
    <link>https://www.afisha.uz/ru/concerts/2026/12/10/stars</link>
    <description>&lt;p&gt;Большое шоу &amp;amp; сюрпризы&lt;/p&gt;&#x1F525;</description>
    <pubDate>Thu, 10 Dec 2026 12:00:00 +0500</pubDate>
    <enclosure url="https://cdn.afisha.uz/img.jpg" type="image/jpeg"/>
  </item>
  <item>
    <title>Новость из другого раздела</title>
    <link>https://www.afisha.uz/ru/gorod/2026/12/10/news</link>
    <description>не концерт</description>
  </item>
  <item>
    <title>Подозрительная ссылка</title>
    <link>javascript:alert(1)</link>
  </item>
  <item>
    <title>Старый концерт</title>
    <link>https://www.afisha.uz/ru/concerts/2026/12/01/old</link>
    <pubDate>Tue, 01 Dec 2026 12:00:00 +0500</pubDate>
    <enclosure url="data:image/png;base64,AAAA"/>
  </item>
</channel></rss>`;

describe('entity and text handling', () => {
    test('decodeEntities handles named, decimal and hex entities without double-decoding', () => {
        assert.equal(decodeEntities('&laquo;A&raquo; &#169; &#x1F525; &amp;lt;'), '«A» © 🔥 &lt;');
        assert.equal(decodeEntities('&unknown; &#0;'), '&unknown; ');
    });

    test('toPlainText strips tags and collapses whitespace', () => {
        assert.equal(toPlainText('<p>Hello<br/>  <b>world</b></p>\n'), 'Hello world');
        assert.equal(toPlainText('&lt;i&gt;hi&lt;/i&gt;'), 'hi');
    });

    test('safeHttpUrl rejects non-http schemes', () => {
        assert.equal(safeHttpUrl('javascript:alert(1)'), null);
        assert.equal(safeHttpUrl('https://afisha.uz/x'), 'https://afisha.uz/x');
    });

    test('matchVenue finds known venues case-insensitively', () => {
        assert.equal(matchVenue('Концерт в HUMO ARENA').name, 'Humo Arena');
        assert.equal(matchVenue('где-то в городе'), null);
    });
});

describe('parseFeed', () => {
    const events = parseFeed(xml, FEED, 0);

    test('keeps only items of the feed section with safe links', () => {
        assert.deepEqual(events.map(e => e.url), [
            'https://www.afisha.uz/ru/concerts/2026/12/10/stars',
            'https://www.afisha.uz/ru/concerts/2026/12/01/old'
        ]);
    });

    test('normalizes text, venue, image and date', () => {
        const [e] = events;
        assert.equal(e.title, 'Концерт «Звёзды» в Humo Arena');
        assert.equal(e.description, 'Большое шоу & сюрпризы 🔥');
        assert.equal(e.image, 'https://cdn.afisha.uz/img.jpg');
        assert.equal(e.venue.name, 'Humo Arena');
        assert.equal(e.category, 'concert');
        assert.equal(e.id, 'ru:concerts:2026:12:10:stars');
        assert.equal(e.published, Date.parse('Thu, 10 Dec 2026 12:00:00 +0500'));
    });

    test('drops non-http enclosures', () => {
        assert.equal(events[1].image, null);
    });
});

describe('merging', () => {
    test('mergeEvents dedupes by id, sorts newest first and caps', () => {
        const a = { id: 'a', published: 1 }, b = { id: 'b', published: 3 }, c = { id: 'c', published: 2 };
        assert.deepEqual(mergeEvents([[a, b], [b, c]]).map(e => e.id), ['b', 'c', 'a']);
        assert.equal(mergeEvents([[a, b, c]], 2).length, 2);
    });

    test('sameEvents ignores identity but not content', () => {
        assert.ok(sameEvents([{ id: 'a' }], [{ id: 'a' }]));
        assert.ok(!sameEvents([{ id: 'a' }], [{ id: 'b' }]));
        assert.ok(sameEvents(undefined, []));
    });
});
