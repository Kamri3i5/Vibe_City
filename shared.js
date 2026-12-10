/* ============================================================
   VibeCity — shared data, storage and pure helpers
   Used by the map (index.html), the admin panel (admin.html)
   and the Node test suite (tests/*.test.mjs).
   ============================================================ */

(function (root) {
    'use strict';

    // ------------------------------------------------------------
    // Storage keys & data version
    // ------------------------------------------------------------

    const KEYS = {
        places: 'vibecity_places',
        events: 'vibecity_events',
        feed: 'vibecity_feed',
        theme: 'vibecity_theme',
        user: 'vibecity_user',
        lang: 'vibecity_lang',
        myVotes: 'vibecity_my_votes',
        dataVersion: 'vibecity_data_version',
        afishaCache: 'vibecity_afisha_cache',
        afishaSeen: 'vibecity_afisha_seen',
        chatPrefix: 'vibecity_chat:'
    };

    // Bump when DEFAULT_PLACES gets corrected coordinates or photos:
    // stored places are refreshed from the defaults exactly once per version.
    const DATA_VERSION = 3;

    const TASHKENT_CENTER = [41.3111, 69.2797];
    const TASHKENT_BOUNDS = { minLat: 41.15, maxLat: 41.45, minLng: 69.05, maxLng: 69.5 };

    // ------------------------------------------------------------
    // Categories (stored values stay Russian for data compatibility)
    // ------------------------------------------------------------

    const CATEGORIES = {
        'Развлечения': { key: 'fun', icon: 'ferris-wheel', color: '#BF5AF2', emoji: '🎡' },
        'Еда': { key: 'food', icon: 'utensils', color: '#FF9F0A', emoji: '🍜' },
        'Парк': { key: 'park', icon: 'trees', color: '#30D158', emoji: '🌳' },
        'Культура': { key: 'culture', icon: 'landmark', color: '#64D2FF', emoji: '🏛️' },
        'Шопинг': { key: 'shop', icon: 'shopping-bag', color: '#FF375F', emoji: '🛍️' }
    };

    const FALLBACK_CATEGORY = { key: 'other', icon: 'map-pin', color: '#8E8E93', emoji: '📍' };

    function categoryMeta(category) {
        return CATEGORIES[category] || FALLBACK_CATEGORY;
    }

    // ------------------------------------------------------------
    // Seed dataset (single source of truth for app and admin)
    // ------------------------------------------------------------

    const WIKI = 'https://upload.wikimedia.org/wikipedia/commons/thumb/';

    const DEFAULT_PLACES = [
        {
            name: 'Бродвей (Сайилгох)', coords: [41.3126, 69.2746], category: 'Развлечения',
            image: WIKI + 'a/a5/174_Parc_de_Sayilgoh_%28Taixkent%29.jpg/960px-174_Parc_de_Sayilgoh_%28Taixkent%29.jpg',
            description: 'Главная пешеходная улица Ташкента. Артисты, стритфуд, живая музыка — тут всегда движ.',
            fire: 24, dead: 1, crying: 0
        },
        {
            name: 'Magic City', coords: [41.3036, 69.2450], category: 'Развлечения',
            image: WIKI + 'd/d8/Magic_city_tungi_ko%27rinishi.jpg/960px-Magic_city_tungi_ko%27rinishi.jpg',
            description: 'Тематический парк с замком, фонтанами и ночной подсветкой. Сказка для всех возрастов.',
            fire: 15, dead: 2, crying: 0
        },
        {
            name: 'Ташкент Сити', coords: [41.3165, 69.2484], category: 'Парк',
            image: WIKI + 'a/a1/Tashkent_city_8.jpg/960px-Tashkent_city_8.jpg',
            description: 'Современный деловой комплекс с небоскрёбами, фонтанами и вечерней подсветкой.',
            fire: 8, dead: 0, crying: 0
        },
        {
            name: 'Minor Mosque', coords: [41.3345, 69.2770], category: 'Культура',
            image: WIKI + 'd/de/Minor_Mosque_Tashkent.jpg/960px-Minor_Mosque_Tashkent.jpg',
            description: 'Белоснежная мечеть на берегу канала Анхор. Архитектурный шедевр нового Ташкента.',
            fire: 4, dead: 0, crying: 1
        },
        {
            name: 'Chorsu Bazaar', coords: [41.3262, 69.2369], category: 'Шопинг',
            image: WIKI + '4/47/Chorsu_Market_general_view.jpg/960px-Chorsu_Market_general_view.jpg',
            description: 'Легендарный базар под голубыми куполами. Специи, сухофрукты, свежий хлеб — аутентичный Ташкент.',
            fire: 10, dead: 1, crying: 0
        },
        {
            name: 'Amir Temur Square', coords: [41.3111, 69.2789], category: 'Культура',
            image: WIKI + '6/61/Equestrian_statue_of_Timur_in_Tashkent.jpg/960px-Equestrian_statue_of_Timur_in_Tashkent.jpg',
            description: 'Центральная площадь столицы с конной статуей Амира Тимура и фонтанами.',
            fire: 5, dead: 2, crying: 0
        },
        {
            name: 'Телебашня Ташкента', coords: [41.3456, 69.2847], category: 'Культура',
            image: WIKI + '9/95/Tashkent_TV_Tower_179.jpg/960px-Tashkent_TV_Tower_179.jpg',
            description: '375-метровая телевизионная башня — самое высокое сооружение в Центральной Азии.',
            fire: 7, dead: 1, crying: 0
        },
        {
            name: 'Театр Навои', coords: [41.3092, 69.2715], category: 'Культура',
            image: WIKI + 'f/fe/Navoi_Theater_-_Tashkent.jpg/960px-Navoi_Theater_-_Tashkent.jpg',
            description: 'Государственный академический Большой театр имени Алишера Навои. Опера и балет мирового уровня.',
            fire: 3, dead: 0, crying: 0
        },
        {
            name: 'Хазрати Имам', coords: [41.3373, 69.2401], category: 'Культура',
            image: WIKI + '3/34/Barakhan_Madrasah_Tashkent.jpg/960px-Barakhan_Madrasah_Tashkent.jpg',
            description: 'Священный исламский комплекс с мечетями и медресе. Хранится старейший Коран в мире.',
            fire: 6, dead: 0, crying: 0
        },
        {
            name: 'Парк Навруз', coords: [41.3260, 69.2661], category: 'Парк',
            image: WIKI + '8/8c/Traditional_Uzbek_courtyard02.jpg/960px-Traditional_Uzbek_courtyard02.jpg',
            description: 'Огромный этно-парк с озером, каруселями и колесом обозрения.',
            fire: 11, dead: 0, crying: 0
        },
        {
            name: 'Oqtepa Lavash (Чиланзар)', coords: [41.3001, 69.2098], category: 'Еда',
            image: WIKI + '5/5d/Handmade_Chicken_Shawarma_Wrap_-_Lavash.jpg/960px-Handmade_Chicken_Shawarma_Wrap_-_Lavash.jpg',
            description: 'Культовый ташкентский фастфуд. Самса, лаваш и шаурма — очередь показатель качества.',
            fire: 9, dead: 3, crying: 0
        },
        {
            name: 'Central Asian Plov Center', coords: [41.3407, 69.2836], category: 'Еда',
            image: WIKI + '3/35/Central_Asian_Plov_Centre_in_Tashkent.jpg/960px-Central_Asian_Plov_Centre_in_Tashkent.jpg',
            description: 'Легендарное место, где готовят 1000 кг плова в день. Must visit для каждого гостя Ташкента.',
            fire: 20, dead: 0, crying: 0
        },
        {
            name: 'ТЦ Samarqand Darvoza', coords: [41.3177, 69.2312], category: 'Шопинг',
            image: WIKI + '1/12/Samarqand_Darvoza_Shopping_Mall.jpg/960px-Samarqand_Darvoza_Shopping_Mall.jpg',
            description: 'Современный торговый центр рядом с Чорсу. Бренды, кинотеатр, фудкорт.',
            fire: 3, dead: 5, crying: 1
        },
        {
            name: 'Mega Planet', coords: [41.3673, 69.2911], category: 'Шопинг',
            image: WIKI + 'f/f5/Office_market_in_Mega_Planet_trade_center%2C_Tashkent.jpg/960px-Office_market_in_Mega_Planet_trade_center%2C_Tashkent.jpg',
            description: 'Один из крупнейших ТРЦ Ташкента. IMAX кинотеатр, боулинг, рестораны.',
            fire: 4, dead: 2, crying: 0
        },
        {
            name: 'Японский сад', coords: [41.3396, 69.2820], category: 'Парк',
            image: WIKI + 'a/a7/Japanese_garden_Tashkent_01.jpg/960px-Japanese_garden_Tashkent_01.jpg',
            description: 'Тихий уголок Японии в Ташкенте. Мостики, карпы кои, сакура и медитативная атмосфера.',
            fire: 5, dead: 0, crying: 0
        },
        {
            name: 'Humo Arena', coords: [41.3080, 69.2519], category: 'Развлечения',
            image: WIKI + 'f/f8/Humo_Arena_2019.jpg/960px-Humo_Arena_2019.jpg',
            description: 'Современная ледовая арена на 12000 мест. Хоккей, концерты и шоу мирового уровня.',
            fire: 13, dead: 1, crying: 0
        },
        {
            name: 'Набережная Анхор', coords: [41.3280, 69.2750], category: 'Парк',
            image: WIKI + 'e/ed/Anhor_kanali_va_O%CA%BBrda_ko%CA%BBprigi.jpg/960px-Anhor_kanali_va_O%CA%BBrda_ko%CA%BBprigi.jpg',
            description: 'Набережная канала Анхор — популярное место для вечерних прогулок и джоггинга.',
            fire: 7, dead: 0, crying: 0
        },
        {
            name: 'Музей Искусств', coords: [41.3026, 69.2787], category: 'Культура',
            image: WIKI + '9/90/Museum_of_Arts_of_Uzbekistan_1.jpg/960px-Museum_of_Arts_of_Uzbekistan_1.jpg',
            description: 'Государственный музей искусств Узбекистана. Коллекция от древности до современности.',
            fire: 2, dead: 0, crying: 0
        },
        {
            name: 'Лаби Хауз Ресторан', coords: [41.3090, 69.2650], category: 'Еда',
            image: WIKI + '9/90/Shashlik-national_food_of_Uzbekistan.jpg/960px-Shashlik-national_food_of_Uzbekistan.jpg',
            description: 'Уютный ресторан узбекской кухни с летней террасой. Шашлык, манты и лагман.',
            fire: 8, dead: 1, crying: 0
        }
    ];

    // Every seed photo is from Wikimedia Commons under a free licence.
    // Keyed by Commons file name so the credit follows the photo, not the place:
    // a photo an admin replaced gets no (wrong) credit.
    const PHOTO_CREDITS = {
        "Magic city tungi ko'rinishi.jpg": ['Shirin Khaydaralieva', 'CC BY 4.0'],
        'Tashkent city 8.jpg': ['Medinabegim', 'CC BY-SA 4.0'],
        'Minor Mosque Tashkent.jpg': ['Yuriy Pavlovich', 'CC0'],
        'Chorsu Market general view.jpg': ['Theklan', 'CC BY-SA 4.0'],
        'Tashkent TV Tower 179.jpg': ['BeshevI', 'CC BY-SA 4.0'],
        'Navoi Theater - Tashkent.jpg': ['Atilin', 'CC BY 2.5'],
        'Barakhan Madrasah Tashkent.jpg': ['Ymblanter', 'CC BY-SA 4.0'],
        'Central Asian Plov Centre in Tashkent.jpg': ['Adam Harangozó', 'CC BY-SA 4.0'],
        'Japanese garden Tashkent 01.jpg': ['Davide Mauro', 'CC BY-SA 4.0'],
        'Humo Arena 2019.jpg': ['Mysportedit', 'CC BY-SA 4.0'],
        'Anhor kanali va Oʻrda koʻprigi.jpg': ['Jamshid Nurkulov', 'CC BY-SA 4.0'],
        'Museum of Arts of Uzbekistan 1.jpg': ['Oqsaqol', 'CC BY-SA 4.0'],
        '174 Parc de Sayilgoh (Taixkent).jpg': ['Enric', 'CC BY 4.0'],
        'Equestrian statue of Timur in Tashkent.jpg': ['შალვა მინდაძე 11', 'CC BY-SA 4.0'],
        'Traditional Uzbek courtyard02.jpg': ['Panpanchik', 'CC BY-SA 4.0'],
        'Handmade Chicken Shawarma Wrap - Lavash.jpg': ['Andy Li', 'CC0'],
        'Samarqand Darvoza Shopping Mall.jpg': ['Janob Mirzaolim', 'CC BY-SA 4.0'],
        'Office market in Mega Planet trade center, Tashkent.jpg': ['Umarxon III', 'CC0'],
        'Shashlik-national food of Uzbekistan.jpg': ['Muharramxon', 'CC BY 4.0']
    };

    /** Credit for a known Commons photo URL: { author, license, page } or null. */
    function photoCredit(url) {
        const m = /^https:\/\/upload\.wikimedia\.org\/wikipedia\/commons\/(?:thumb\/)?[0-9a-f]\/[0-9a-f]{2}\/([^/?#]+)/.exec(String(url || ''));
        if (!m) return null;
        let file;
        try { file = decodeURIComponent(m[1]).replace(/_/g, ' '); } catch { return null; }
        const credit = PHOTO_CREDITS[file];
        if (!credit) return null;
        return {
            author: credit[0],
            license: credit[1],
            page: 'https://commons.wikimedia.org/wiki/File:' + encodeURIComponent(file.replace(/ /g, '_'))
        };
    }

    function defaultPlaces(now = Date.now()) {
        return DEFAULT_PLACES.map((p, i) => ({
            ...p,
            coords: [...p.coords],
            myVibe: null,
            lastUpdate: now - (i * 7 + 5) * 60 * 1000
        }));
    }

    // ------------------------------------------------------------
    // Validation / normalisation (protects against corrupted storage)
    // ------------------------------------------------------------

    const VIBES = ['🔥', '💀', '😭'];

    function count(n) {
        const v = Math.floor(Number(n));
        return Number.isFinite(v) && v > 0 ? v : 0;
    }

    function isValidCoords(c) {
        return Array.isArray(c) && c.length === 2 &&
            Number.isFinite(Number(c[0])) && Number.isFinite(Number(c[1])) &&
            Math.abs(c[0]) <= 90 && Math.abs(c[1]) <= 180;
    }

    function inTashkent(lat, lng) {
        const b = TASHKENT_BOUNDS;
        return lat >= b.minLat && lat <= b.maxLat && lng >= b.minLng && lng <= b.maxLng;
    }

    function normalizePlace(p) {
        if (!p || typeof p !== 'object') return null;
        const name = typeof p.name === 'string' ? p.name.trim() : '';
        if (!name || !isValidCoords(p.coords)) return null;
        return {
            ...p,
            name,
            coords: [Number(p.coords[0]), Number(p.coords[1])],
            category: typeof p.category === 'string' ? p.category : '',
            description: typeof p.description === 'string' ? p.description : '',
            image: typeof p.image === 'string' ? p.image : '',
            fire: count(p.fire),
            dead: count(p.dead),
            crying: count(p.crying),
            myVibe: VIBES.includes(p.myVibe) ? p.myVibe : null,
            lastUpdate: Number(p.lastUpdate) || 0
        };
    }

    /**
     * Refreshes curated fields (coordinates, photos) of seed places once per
     * DATA_VERSION. Later admin edits are respected because the migration does
     * not run again for the same version.
     */
    function migratePlaces(places, fromVersion, defaults) {
        if (fromVersion >= DATA_VERSION) return places;
        return places.map(p => {
            const fresh = defaults.find(d => d.name === p.name);
            if (!fresh) return p;
            const next = { ...p };
            if (fromVersion < 2) {
                // v1 -> v2: curated coordinates; stock placeholders become real photos
                next.coords = [...fresh.coords];
                const isStock = p.image && /unsplash|picsum|loremflickr|googleusercontent/.test(p.image);
                if (isStock) next.image = '';
            }
            // v2 -> v3: seed places that had no photo get one (an admin's own photo is kept)
            if (!next.image) next.image = fresh.image || '';
            return next;
        });
    }

    // ------------------------------------------------------------
    // localStorage wrappers (never throw: private mode, quota, bad JSON)
    // ------------------------------------------------------------

    function readJSON(key, fallback) {
        try {
            const raw = root.localStorage.getItem(key);
            if (raw == null) return fallback;
            const value = JSON.parse(raw);
            return value == null ? fallback : value;
        } catch {
            return fallback;
        }
    }

    function writeJSON(key, value) {
        try {
            root.localStorage.setItem(key, JSON.stringify(value));
            return true;
        } catch {
            return false;
        }
    }

    function readString(key, fallback) {
        try {
            const v = root.localStorage.getItem(key);
            return v == null ? fallback : v;
        } catch {
            return fallback;
        }
    }

    function writeString(key, value) {
        try {
            root.localStorage.setItem(key, value);
            return true;
        } catch {
            return false;
        }
    }

    function removeKey(key) {
        try { root.localStorage.removeItem(key); } catch { /* storage unavailable */ }
    }

    const Store = {
        loadPlaces() {
            const stored = readJSON(KEYS.places, null);
            const defaults = defaultPlaces();
            if (!Array.isArray(stored)) {
                writeJSON(KEYS.dataVersion, DATA_VERSION);
                writeJSON(KEYS.places, defaults);
                return defaults;
            }
            const version = Number(readJSON(KEYS.dataVersion, 0)) || 0;
            let places = stored.map(normalizePlace).filter(Boolean);
            if (version < DATA_VERSION) {
                places = migratePlaces(places, version, defaults);
                writeJSON(KEYS.places, places);
                writeJSON(KEYS.dataVersion, DATA_VERSION);
            }
            return places;
        },
        savePlaces(places) {
            return writeJSON(KEYS.places, places.map(stripRuntime));
        },
        loadEvents(now = Date.now()) {
            const stored = readJSON(KEYS.events, []);
            if (!Array.isArray(stored)) return [];
            return stored
                .map(e => {
                    const p = normalizePlace(e);
                    return p ? { ...p, isEvent: true, expiresAt: Number(e.expiresAt) || 0 } : null;
                })
                .filter(e => e && (!e.expiresAt || e.expiresAt > now));
        },
        saveEvents(events) {
            return writeJSON(KEYS.events, events.map(stripRuntime));
        },
        resetPlaces() {
            removeKey(KEYS.places);
            removeKey(KEYS.events);
            removeKey(KEYS.dataVersion);
        }
    };

    function stripRuntime(p) {
        const { marker, ...rest } = p;
        return rest;
    }

    // ------------------------------------------------------------
    // Domain logic
    // ------------------------------------------------------------

    function totalVotes(place) {
        return count(place.fire) + count(place.dead) + count(place.crying);
    }

    function getStatus(place) {
        if (place.isEvent) return 'event';
        const total = totalVotes(place);
        if (total === 0) return 'mid';
        const fire = count(place.fire);
        if (fire / total >= 0.6 && fire >= 5) return 'fire';
        if (count(place.dead) > fire) return 'dead';
        return 'mid';
    }

    /** Rough crowd estimate derived from recent votes (shown as an estimate in the UI). */
    function getCrowdedness(place) {
        const total = totalVotes(place);
        const percent = Math.min(100, Math.round(total * 4));
        let estimate;
        if (total <= 2) estimate = '~50';
        else if (total <= 6) estimate = '~150';
        else if (total <= 12) estimate = '~400';
        else if (total <= 20) estimate = '~700';
        else estimate = '1000+';
        return { percent, estimate };
    }

    const RANK_STEPS = [
        { min: 0, key: 'rank_1' },
        { min: 5, key: 'rank_2' },
        { min: 15, key: 'rank_3' },
        { min: 30, key: 'rank_4' }
    ];

    function getLevelInfo(votes) {
        const v = count(votes);
        let idx = 0;
        for (let i = 0; i < RANK_STEPS.length; i++) {
            if (v >= RANK_STEPS[i].min) idx = i;
        }
        const next = RANK_STEPS[idx + 1] || null;
        return {
            level: idx + 1,
            rankKey: RANK_STEPS[idx].key,
            next,
            toNext: next ? next.min - v : 0,
            progress: next ? (v - RANK_STEPS[idx].min) / (next.min - RANK_STEPS[idx].min) : 1
        };
    }

    /** WMO weather interpretation codes → icon + localized label key. */
    function weatherInfo(code) {
        const c = Number(code);
        if (c === 0) return { emoji: '☀️', key: 'clear', icon: 'sun' };
        if (c >= 1 && c <= 3) return { emoji: '⛅️', key: 'cloudy', icon: 'cloud-sun' };
        if (c === 45 || c === 48) return { emoji: '🌫️', key: 'fog', icon: 'cloud-fog' };
        if (c >= 51 && c <= 57) return { emoji: '🌦️', key: 'drizzle', icon: 'cloud-drizzle' };
        if (c >= 61 && c <= 67) return { emoji: '🌧️', key: 'rain', icon: 'cloud-rain' };
        if (c >= 71 && c <= 77) return { emoji: '❄️', key: 'snow', icon: 'snowflake' };
        if (c >= 80 && c <= 82) return { emoji: '🌦️', key: 'showers', icon: 'cloud-rain-wind' };
        if (c === 85 || c === 86) return { emoji: '🌨️', key: 'snow_showers', icon: 'cloud-snow' };
        if (c >= 95 && c <= 99) return { emoji: '⛈️', key: 'storm', icon: 'cloud-lightning' };
        return { emoji: '🌡️', key: 'unknown', icon: 'thermometer' };
    }

    const WEATHER_LABELS = {
        ru: { clear: 'Ясно', cloudy: 'Облачно', fog: 'Туман', drizzle: 'Морось', rain: 'Дождь', snow: 'Снег', showers: 'Ливень', snow_showers: 'Снегопад', storm: 'Гроза', unknown: 'Погода' },
        en: { clear: 'Clear', cloudy: 'Cloudy', fog: 'Fog', drizzle: 'Drizzle', rain: 'Rain', snow: 'Snow', showers: 'Showers', snow_showers: 'Snow showers', storm: 'Storm', unknown: 'Weather' },
        uz: { clear: 'Musaffo', cloudy: 'Bulutli', fog: 'Tuman', drizzle: 'Shivalama', rain: 'Yomgʻir', snow: 'Qor', showers: 'Jala', snow_showers: 'Qor yogʻmoqda', storm: 'Momaqaldiroq', unknown: 'Ob-havo' }
    };

    // ------------------------------------------------------------
    // Chat moderation (profanity filter with look-alike characters)
    // ------------------------------------------------------------

    const LOOKALIKES = {
        '@': 'а', '0': 'о', '3': 'з', '1': 'и', '!': 'и', '$': 'с', '4': 'ч',
        'a': 'а', 'b': 'б', 'c': 'с', 'e': 'е', 'k': 'к', 'm': 'м', 's': 'с',
        'o': 'о', 'p': 'р', 't': 'т', 'x': 'х', 'y': 'у', 'u': 'у', 'n': 'п'
    };
    const BAD_RU = /^(за|на|вы|до|от|пере|при|под|об|раз|рас|с|у|по|из|не)?(х[уy][йиеёя]|п[иe]зд|[её]б(ан|ат|ал|л[оаи]|ур|к|ыв|уч|ись?|ешь|ут|[её]т)|бл[яё](т|д)?$|бл[яё](т|д)|с[уy]к[аи]|с[уy]ч(к|ар)|м[уy]д(ак|ил|о)|г[ао]ндон|пид[оа]р|шлюх|з[ао]луп|др[оа]ч|мраз|чмо)/;
    const BAD_LATIN = /^(fuck|fck|fuk|shit|bitch|cunt|dick|asshole|whore|jalab|qanjiq|dalbayob|qotoq|haromi|pid[oa]r|pidr|suka|blya|mudak|xu[iy]|hu[iy]|pizd|zaeb|[ye]ban|gandon|dolbo)/;

    function censor(text) {
        return String(text).split(/(\s+)/).map(tok => {
            if (!tok.trim()) return tok;
            const plain = tok.toLowerCase().replace(/[^a-zа-яё0-9@!$ʻ']/gi, '');
            const cyr = plain.replace(/[a-z0-9@!$]/g, ch => LOOKALIKES[ch] || ch);
            if (BAD_LATIN.test(plain) || BAD_RU.test(cyr)) return '✱✱✱';
            return tok;
        }).join('');
    }

    // ------------------------------------------------------------
    // Safe output helpers
    // ------------------------------------------------------------

    function escapeHtml(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
            '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
        }[c]));
    }

    /** Returns an absolute http(s) URL or null — blocks javascript:, data:, etc. */
    function safeUrl(value) {
        if (typeof value !== 'string' || !value.trim()) return null;
        try {
            const url = new URL(value.trim());
            return url.protocol === 'https:' || url.protocol === 'http:' ? url.href : null;
        } catch {
            return null;
        }
    }

    /** CSS url() value for a safe http(s) URL, or 'none'. Escape the result with escapeHtml in attributes. */
    function cssUrl(value) {
        const url = safeUrl(value);
        if (!url) return 'none';
        return `url("${url.replace(/["\\\r\n]/g, ch => encodeURIComponent(ch))}")`;
    }

    // ------------------------------------------------------------
    // Map tiles: Esri Canvas (no API key). CARTO basemaps now require a key.
    // ------------------------------------------------------------

    const ESRI = 'https://server.arcgisonline.com/ArcGIS/rest/services/Canvas/';
    const TILES = {
        dark: {
            base: ESRI + 'World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}',
            labels: ESRI + 'World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
        },
        light: {
            base: ESRI + 'World_Light_Gray_Base/MapServer/tile/{z}/{y}/{x}',
            labels: ESRI + 'World_Light_Gray_Reference/MapServer/tile/{z}/{y}/{x}'
        },
        attribution: 'Tiles &copy; <a href="https://www.esri.com" target="_blank" rel="noopener">Esri</a> — Esri, HERE, Garmin, &copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
        options: { maxNativeZoom: 16, maxZoom: 19 }
    };

    /** Builds a Leaflet layer group (base + labels) for the given theme. */
    function createBasemap(L, theme) {
        const set = theme === 'light' ? TILES.light : TILES.dark;
        return L.layerGroup([
            L.tileLayer(set.base, { ...TILES.options, attribution: TILES.attribution }),
            L.tileLayer(set.labels, { ...TILES.options, pane: 'overlayPane' })
        ]);
    }

    // ------------------------------------------------------------
    // Theme (shared by both pages)
    // ------------------------------------------------------------

    function preferredTheme() {
        const saved = readString(KEYS.theme, null);
        if (saved === 'dark' || saved === 'light') return saved;
        try {
            return root.matchMedia && root.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
        } catch {
            return 'dark';
        }
    }

    function applyThemeAttr(theme) {
        const doc = root.document;
        if (!doc) return;
        doc.documentElement.dataset.theme = theme;
        const meta = doc.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', theme === 'light' ? '#f2f2f7' : '#000000');
    }

    // ------------------------------------------------------------
    // Editorial helpers (admin panel, Telegram post parser)
    // ------------------------------------------------------------

    const HOUR = 3600 * 1000;

    /** "Oqtepa Lavash (Чиланзар)" → ["oqtepa lavash (чиланзар)", "oqtepa lavash", "чиланзар"] */
    function placeAliases(name) {
        const names = [String(name || '')];
        const m = names[0].match(/^(.+?)\s*\((.+?)\)\s*$/);
        if (m) names.push(m[1], m[2]);
        return [...new Set(names.map(n => n.trim().toLowerCase()).filter(n => n.length >= 3))];
    }

    /**
     * Places mentioned in a free-text post, in order of first mention.
     * A name found only inside a longer matched name ("City" in "Magic City") is ignored.
     */
    function findPlacesInText(text, places) {
        const lower = String(text || '').toLowerCase();
        if (!lower.trim()) return [];
        const hits = places.map(place => {
            let best = null;
            placeAliases(place.name).forEach(alias => {
                const index = lower.indexOf(alias);
                if (index < 0) return;
                if (!best || index < best.index || (index === best.index && alias.length > best.length)) {
                    best = { index, length: alias.length };
                }
            });
            return best && { place, ...best };
        }).filter(Boolean);
        return hits
            .filter(h => !hits.some(o => o !== h && o.length > h.length &&
                o.index <= h.index && h.index + h.length <= o.index + o.length))
            .sort((a, b) => a.index - b.index || b.length - a.length)
            .map(h => h.place);
    }

    /** Event title = first sentence long enough to stand alone; short openers like "Внимание!" are skipped. */
    function extractEventTitle(text) {
        const parts = String(text || '').split(/[.!?\n]/).map(s => s.trim()).filter(Boolean);
        if (!parts.length) return '';
        let title = parts.find(part => part.length >= 15);
        if (!title) {
            title = '';
            for (const part of parts) {
                title = title ? `${title}. ${part}` : part;
                if (title.length >= 15) break;
            }
        }
        return title.length > 70 ? `${title.slice(0, 67)}…` : title;
    }

    function createEvent({ place, title, description = '', hours = 24, now = Date.now() }) {
        const name = String(title || '').trim().slice(0, 120);
        if (!place || !name) return null;
        const h = Number(hours) > 0 ? Number(hours) : 24;
        return {
            name,
            originalPlace: place.name,
            description: String(description || '').trim().slice(0, 1000) || `${name} — ${place.name}`,
            coords: [place.coords[0], place.coords[1]],
            category: place.category,
            image: place.image || '',
            isEvent: true,
            fire: 0, dead: 0, crying: 0, myVibe: null,
            createdAt: now,
            lastUpdate: now,
            expiresAt: now + h * HOUR
        };
    }

    /**
     * Validates admin form input. Returns { place } or { errors: { field: code } }.
     * `existing` are the current places, `editingName` the original name when editing.
     */
    function validatePlaceInput(input, existing = [], editingName = null) {
        const errors = {};
        const name = String(input.name || '').trim();
        const lat = Number(String(input.lat ?? '').replace(',', '.'));
        const lng = Number(String(input.lng ?? '').replace(',', '.'));
        const image = String(input.image || '').trim();

        if (!name) errors.name = 'required';
        else if (name.length > 80) errors.name = 'too_long';
        else if (existing.some(p => p.name.toLowerCase() === name.toLowerCase() && p.name !== editingName)) errors.name = 'duplicate';

        if (!CATEGORIES[input.category]) errors.category = 'required';

        if (String(input.lat ?? '').trim() === '' || !Number.isFinite(lat)) errors.lat = 'required';
        if (String(input.lng ?? '').trim() === '' || !Number.isFinite(lng)) errors.lng = 'required';
        if (!errors.lat && !errors.lng && !inTashkent(lat, lng)) errors.lat = errors.lng = 'out_of_bounds';

        if (image && !safeUrl(image)) errors.image = 'invalid_url';

        if (Object.keys(errors).length) return { errors };
        return {
            place: {
                name,
                category: input.category,
                coords: [Math.round(lat * 1e6) / 1e6, Math.round(lng * 1e6) / 1e6],
                description: String(input.description || '').trim().slice(0, 600),
                image: image ? safeUrl(image) : ''
            }
        };
    }

    const api = {
        KEYS, DATA_VERSION, TASHKENT_CENTER, TASHKENT_BOUNDS,
        CATEGORIES, FALLBACK_CATEGORY, categoryMeta,
        DEFAULT_PLACES, defaultPlaces, normalizePlace, migratePlaces, isValidCoords, inTashkent,
        readJSON, writeJSON, readString, writeString, removeKey, Store,
        VIBES, totalVotes, getStatus, getCrowdedness, RANK_STEPS, getLevelInfo,
        weatherInfo, WEATHER_LABELS, censor,
        escapeHtml, safeUrl, cssUrl, photoCredit,
        TILES, createBasemap, preferredTheme, applyThemeAttr,
        placeAliases, findPlacesInText, extractEventTitle, createEvent, validatePlaceInput
    };

    root.VC = api;
    if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
