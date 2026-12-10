/* ============================================================
   VibeCity — Supabase backend (optional)
   With an empty config.js the app keeps working on localStorage only.
   With a Supabase URL + anon key, places, votes, chat and the feed are
   shared by everyone and update live. Access rules live in the database
   (supabase/schema.sql), not here: this file is just a typed client.
   ============================================================ */
(function (root) {
    'use strict';

    const VC = root.VC;
    const cfg = root.VC_CONFIG || {};

    // Pinned SDK with Subresource Integrity, loaded only when configured
    const SDK = {
        src: 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.120.0/dist/umd/supabase.js',
        integrity: 'sha384-52qrr4g2otI6DO3GY9aVkrMvpcIQmZsUFXzMF3SqV/x7cWDxfdXmNBaNj1lio1MV'
    };

    // The app keys votes by VC.VIBES (fire, dead, crying in that order); the database by words
    const DB_VIBES = ['fire', 'dead', 'crying'];
    const toDbVibe = vibe => DB_VIBES[VC.VIBES.indexOf(vibe)] || null;
    const fromDbVibe = vibe => VC.VIBES[DB_VIBES.indexOf(vibe)] || null;

    const configured = typeof cfg.supabaseUrl === 'string' && /^https:\/\//.test(cfg.supabaseUrl)
        && typeof cfg.supabaseAnonKey === 'string' && cfg.supabaseAnonKey.length > 20;

    let sdkPromise = null;
    function loadSdk() {
        if (root.supabase && root.supabase.createClient) return Promise.resolve(root.supabase);
        if (sdkPromise) return sdkPromise;
        sdkPromise = new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = SDK.src;
            s.integrity = SDK.integrity;
            s.crossOrigin = 'anonymous';
            s.async = true;
            s.onload = () => root.supabase ? resolve(root.supabase) : reject(new Error('Supabase SDK missing'));
            s.onerror = () => { sdkPromise = null; reject(new Error('Supabase SDK blocked')); };
            document.head.appendChild(s);
        });
        return sdkPromise;
    }

    // Throws the Supabase error so callers can use try/catch
    function unwrap({ data, error }) {
        if (error) throw error;
        return data;
    }

    function rowToPlace(row) {
        const isEvent = row.kind === 'event';
        const place = {
            id: row.id,
            name: row.name,
            coords: [Number(row.lat), Number(row.lng)],
            category: row.category,
            description: row.description || '',
            image: row.image || '',
            fire: Number(row.fire) || 0,
            dead: Number(row.dead) || 0,
            crying: Number(row.crying) || 0,
            myVibe: null,
            lastUpdate: Date.parse(row.last_update) || Date.parse(row.created_at) || 0
        };
        if (isEvent) {
            place.isEvent = true;
            place.venueId = row.venue_id || null;
            place.createdAt = Date.parse(row.created_at) || 0;
            place.expiresAt = Date.parse(row.expires_at) || 0;
        }
        return place;
    }

    function placeToRow(place) {
        return {
            name: place.name,
            category: place.category,
            lat: place.coords[0],
            lng: place.coords[1],
            description: place.description || '',
            image: place.image || ''
        };
    }

    const Backend = {
        configured,
        client: null,
        userId: null,
        isAnonymous: true,
        toDbVibe,
        fromDbVibe,
        rowToPlace,

        /**
         * Connects and makes sure there is a session. The map signs visitors in
         * anonymously (one stable id per browser, needed for one-vote-per-person);
         * the admin panel passes anonymous:false and its own storage key.
         */
        async connect({ anonymous = true, storageKey = 'vibecity_auth' } = {}) {
            if (!configured) return false;
            if (!this.client) {
                const sdk = await loadSdk();
                this.client = sdk.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey, {
                    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey }
                });
            }
            let session = unwrap(await this.client.auth.getSession()).session;
            if (!session && anonymous) session = unwrap(await this.client.auth.signInAnonymously()).session;
            this.setSession(session);
            return !!session;
        },

        setSession(session) {
            this.userId = session ? session.user.id : null;
            this.isAnonymous = session ? !!session.user.is_anonymous : true;
        },

        /** Forget this identity (its votes stay counted) and start a fresh anonymous one. */
        async resetIdentity() {
            if (!this.client) return;
            await this.client.auth.signOut();
            this.setSession(unwrap(await this.client.auth.signInAnonymously()).session);
        },

        // ---------- reads ----------

        async loadPlaces() {
            const rows = unwrap(await this.client.from('places_live').select('*').order('name'));
            const all = rows.map(rowToPlace);
            return { places: all.filter(p => !p.isEvent), events: all.filter(p => p.isEvent) };
        },

        async loadMyVotes() {
            if (!this.userId) return [];
            const rows = unwrap(await this.client.from('votes').select('place_id, vibe, updated_at').eq('user_id', this.userId));
            return rows.map(r => ({ placeId: r.place_id, vibe: fromDbVibe(r.vibe), ts: Date.parse(r.updated_at) || 0 }))
                .filter(v => v.vibe);
        },

        async loadFeed() {
            const rows = unwrap(await this.client.from('feed').select('*'));
            return rows.map(r => ({
                vibe: fromDbVibe(r.vibe),
                place: r.place_name,
                category: r.category,
                ts: Date.parse(r.updated_at) || 0,
                user: r.user_name || null
            })).filter(i => i.vibe);
        },

        async loadMessages(placeId) {
            const rows = unwrap(await this.client.from('chat_messages')
                .select('id, user_id, text, created_at, user_name, user_avatar')
                .eq('place_id', placeId)
                .order('created_at', { ascending: false })
                .limit(50));
            return rows.reverse().map(r => ({
                id: r.id,
                mine: r.user_id === this.userId,
                user: r.user_name || '',
                avatar: r.user_avatar || null,
                text: r.text,
                ts: Date.parse(r.created_at) || 0
            }));
        },

        async loadProfile() {
            if (!this.userId) return null;
            return unwrap(await this.client.from('profiles').select('name, avatar, created_at').eq('id', this.userId).maybeSingle());
        },

        // ---------- writes (allowed or refused by the database rules) ----------

        /** vibe = app vibe or null to withdraw the vote */
        async vote(placeId, vibe) {
            if (!vibe) {
                unwrap(await this.client.from('votes').delete().eq('place_id', placeId).eq('user_id', this.userId));
                return;
            }
            unwrap(await this.client.from('votes').upsert(
                { place_id: placeId, user_id: this.userId, vibe: toDbVibe(vibe) },
                { onConflict: 'place_id,user_id' }
            ));
        },

        async sendMessage(placeId, text) {
            unwrap(await this.client.from('messages').insert({ place_id: placeId, user_id: this.userId, text }));
        },

        async saveProfile({ name, avatar }) {
            unwrap(await this.client.from('profiles').upsert(
                { id: this.userId, name, avatar: avatar || null },
                { onConflict: 'id' }
            ));
        },

        // ---------- live updates ----------

        /** onChange(table, payload) for places / votes / messages. Returns an unsubscribe fn. */
        subscribe(onChange) {
            const channel = this.client.channel('vibecity-live');
            ['places', 'votes', 'messages'].forEach(table => {
                channel.on('postgres_changes', { event: '*', schema: 'public', table }, payload => onChange(table, payload));
            });
            channel.subscribe();
            return () => this.client.removeChannel(channel);
        },

        // ---------- admin ----------

        async signInWithPassword(email, password) {
            const data = unwrap(await this.client.auth.signInWithPassword({ email, password }));
            this.setSession(data.session);
        },

        async signOut() {
            if (this.client) await this.client.auth.signOut();
            this.setSession(null);
        },

        /** 'owner' | 'editor' | null for the signed-in account */
        async adminRole() {
            if (!this.userId) return null;
            const row = unwrap(await this.client.from('admins').select('role').eq('user_id', this.userId).maybeSingle());
            return row ? row.role : null;
        },

        async addPlace(place) {
            return rowToPlace({ ...unwrap(await this.client.from('places').insert(placeToRow(place)).select().single()), fire: 0, dead: 0, crying: 0 });
        },

        async updatePlace(id, place) {
            const rows = unwrap(await this.client.from('places').update(placeToRow(place)).eq('id', id).select('id'));
            return rows.length > 0;
        },

        /** Returns false if nothing was deleted (already gone, or not allowed) */
        async deletePlace(id) {
            const rows = unwrap(await this.client.from('places').delete().eq('id', id).select('id'));
            return rows.length > 0;
        },

        async addEvent(event, venueId) {
            unwrap(await this.client.from('places').insert({
                ...placeToRow(event),
                kind: 'event',
                venue_id: venueId || null,
                expires_at: new Date(event.expiresAt).toISOString()
            }));
        }
    };

    /** Human-readable reason for a failed write (Russian, used by both pages) */
    Backend.errorText = function (error) {
        const msg = String((error && (error.message || error.error_description)) || error || '');
        const code = error && error.code;
        if (/rate_limited/.test(msg)) return 'rate_limited';
        if (code === '23505' || /duplicate key/.test(msg)) return 'duplicate';
        if (code === '42501' || /row-level security|permission denied/.test(msg)) return 'forbidden';
        if (/Invalid login credentials/i.test(msg)) return 'bad_credentials';
        if (/Failed to fetch|NetworkError|network/i.test(msg)) return 'offline';
        return 'unknown';
    };

    root.VC_BACKEND = Backend;
})(window);
