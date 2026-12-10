import { test, describe, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { buildSetupSql, SETUP_FILE } from '../scripts/build-supabase-sql.mjs';

const require = createRequire(import.meta.url);
let VC, Backend;

before(() => {
    // backend.js is a browser script: give it a window and no config
    globalThis.window = globalThis;
    VC = require('../shared.js');
    require('../backend.js');
    Backend = globalThis.VC_BACKEND;
});

describe('backend client', () => {
    test('stays off without a Supabase config', () => {
        assert.equal(Backend.configured, false);
    });

    test('vibes map between app keys and database words both ways', () => {
        assert.deepEqual(VC.VIBES.map(Backend.toDbVibe), ['fire', 'dead', 'crying']);
        assert.deepEqual(['fire', 'dead', 'crying'].map(Backend.fromDbVibe), VC.VIBES);
        assert.equal(Backend.toDbVibe('nope'), null);
        assert.equal(Backend.fromDbVibe('nope'), null);
    });

    test('rowToPlace builds the app place shape', () => {
        const p = Backend.rowToPlace({
            id: 'a1', kind: 'place', name: 'Magic City', category: 'Развлечения', lat: '41.3036', lng: 69.245,
            description: null, image: null, fire: '16', dead: 2, crying: 0,
            last_update: '2026-12-11T10:00:00Z', created_at: '2026-12-01T00:00:00Z'
        });
        assert.deepEqual(p, {
            id: 'a1', name: 'Magic City', coords: [41.3036, 69.245], category: 'Развлечения',
            description: '', image: '', fire: 16, dead: 2, crying: 0, myVibe: null,
            lastUpdate: Date.parse('2026-12-11T10:00:00Z')
        });
        assert.ok(VC.normalizePlace(p), 'mapped place passes the app validator');
    });

    test('rowToPlace marks events with venue and expiry', () => {
        const e = Backend.rowToPlace({
            id: 'e1', kind: 'event', name: 'Хоккей', category: 'Развлечения', lat: 41.308, lng: 69.2519,
            venue_id: 'v1', expires_at: '2026-12-11T20:00:00Z', created_at: '2026-12-11T17:00:00Z',
            last_update: '2026-12-11T17:00:00Z', fire: 0, dead: 0, crying: 0
        });
        assert.equal(e.isEvent, true);
        assert.equal(e.venueId, 'v1');
        assert.equal(e.expiresAt, Date.parse('2026-12-11T20:00:00Z'));
        assert.equal(e.createdAt, Date.parse('2026-12-11T17:00:00Z'));
    });

    test('errorText classifies database and network errors', () => {
        assert.equal(Backend.errorText({ message: 'rate_limited', code: 'P0001' }), 'rate_limited');
        assert.equal(Backend.errorText({ message: 'duplicate key value violates unique constraint', code: '23505' }), 'duplicate');
        assert.equal(Backend.errorText({ message: 'new row violates row-level security policy for table "places"', code: '42501' }), 'forbidden');
        assert.equal(Backend.errorText({ message: 'Invalid login credentials' }), 'bad_credentials');
        assert.equal(Backend.errorText(new TypeError('Failed to fetch')), 'offline');
        assert.equal(Backend.errorText({ message: 'something else' }), 'unknown');
        assert.equal(Backend.errorText(null), 'unknown');
    });
});

describe('supabase/setup.sql', () => {
    test('is up to date with schema.sql and the seed places (run `npm run build:sql`)', () => {
        const onDisk = readFileSync(SETUP_FILE, 'utf8').replace(/\r\n/g, '\n');
        assert.equal(onDisk, buildSetupSql());
    });

    test('seeds every curated place exactly once, quotes escaped', () => {
        const sql = buildSetupSql();
        for (const p of VC.DEFAULT_PLACES) {
            const literal = `'${p.name.replace(/'/g, "''")}'`;
            assert.equal(sql.split(`(${literal}, `).length - 1, 1, p.name);
        }
        assert.match(sql, /Magic city tungi ko%27rinishi|Magic_city_tungi_ko%27rinishi/);
    });

    test('never contains a service_role key or JWT', () => {
        const sql = buildSetupSql() + readFileSync(new URL('../config.js', import.meta.url), 'utf8');
        assert.doesNotMatch(sql, /eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/);
        assert.doesNotMatch(sql, /service_role['"]?\s*[:=]/);
    });
});
