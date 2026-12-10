/* ============================================================
   VibeCity — map application
   Depends on: Leaflet, Leaflet.markercluster, Lucide, shared.js, metro-data.js
   ============================================================ */

(() => {
    'use strict';

    const VC = window.VC;
    const { METRO_LINES, METRO_TRANSFERS } = window.VC_METRO;
    const { KEYS, escapeHtml, safeUrl, cssUrl, categoryMeta } = VC;

    // ============================================================
    // Translations
    // ============================================================

    const T = {
        ru: {
            doc_title: 'VibeCity — Живой Пульс Ташкента',
            brand_status: 'Ташкент · Live',
            search_placeholder: 'Найти место',
            all: 'Все', cat_fun: 'Развлечения', cat_food: 'Еда', cat_park: 'Парки', cat_culture: 'Культура', cat_shop: 'Шопинг', cat_other: 'Место',
            filters_label: 'Категории',
            pulse_title: 'Пульс города', pulse_events: 'Событий', pulse_votes: 'Голосов', pulse_vibe: 'Вайб',
            top_today: 'Топ сегодня', activity_feed: 'Лента активности', now_burning: 'Сейчас горит', events: 'События',
            tab_pulse: 'Пульс', tab_map: 'Карта', tab_events: 'Места',
            profile_title: 'Профиль', votes_label: 'Голосов', places_label: 'Мест', lvl_label: 'Уровень',
            settings: 'Настройки', theme_dark: 'Тёмная тема', notifications: 'Уведомления о событиях', language: 'Язык',
            edit_btn: 'Редактировать профиль', back: 'Назад', cancel: 'Отмена', save_btn: 'Сохранить', edit_avatar: 'Аватар',
            welcome_title: 'Добро пожаловать в VibeCity', welcome_subtitle: 'Узнай, чем дышит Ташкент прямо сейчас',
            reg_name_label: 'Как тебя зовут?', reg_name_placeholder: 'Имя или никнейм', reg_avatar_label: 'Выбери аватар',
            reg_start: 'Начать', reg_name_error: 'Имя — минимум 2 символа',
            feat_map: 'Живая карта мест и событий', feat_vote: 'Голосуй за вайб: кайф, глухо или скучно', feat_pulse: 'Следи за пульсом города в реальном времени',
            or_divider: 'или', google_error: 'Не удалось войти через Google',
            vibe_fire: 'Кайф', vibe_dead: 'Глухо', vibe_cry: 'Скучно',
            status_fire: 'Огонь', status_mid: 'Спокойно', status_dead: 'Глухо', status_event: 'Событие',
            how_is_it: 'Как тут сейчас', your_vote: 'Твой голос', vote_hint: 'Нажми ещё раз, чтобы отменить голос',
            crowdedness: 'Загруженность', current_occupancy: 'Сейчас здесь', people_suffix: 'чел.', crowd_note: 'Оценка по числу голосов',
            toast_voted: 'Голос засчитан', toast_unvoted: 'Голос отменён', toast_name_saved: 'Профиль сохранён',
            toast_notif_on: 'Уведомления включены', toast_notif_off: 'Уведомления выключены',
            notif_denied: 'Браузер запретил уведомления', notif_unsupported: 'Браузер не поддерживает уведомления',
            notif_title: 'Новые события в Ташкенте',
            toast_lang_changed: 'Язык изменён', toast_loc_finding: 'Определяю местоположение…', toast_loc_success: 'Вы здесь',
            toast_loc_error: 'Не удалось определить местоположение', toast_loc_denied: 'Доступ к геопозиции запрещён',
            toast_update: 'Данные обновлены', share: 'Поделиться', photo_by: 'Фото:', toast_shared: 'Ссылка скопирована', share_failed: 'Не удалось скопировать ссылку',
            taxi_btn: 'Такси сюда',
            feed_in: 'в', feed_you: 'Ты', feed_new_event: 'Новое событие',
            empty_feed: 'Пока тихо', empty_feed_hint: 'Проголосуй за место — запись появится здесь',
            empty_events: 'Событий пока нет', events_error: 'Не удалось загрузить события', events_cached: 'Показаны сохранённые события',
            retry: 'Повторить', empty_search: 'Ничего не нашлось', empty_filter: 'В этой категории пока пусто',
            time_now: 'только что', time_min: 'мин назад', time_hour: 'ч назад', time_day: 'д назад',
            time_actual: 'актуально', time_old: 'давно не обновлялось',
            metro_map: 'Карта метро', metro_station: 'Станция метро', metro_hint: 'Нажми на станцию, чтобы показать её на карте',
            logout: 'Выйти', logout_confirm: 'Выйти из профиля?', logout_text: 'История твоих голосов на этом устройстве будет очищена.',
            logged_out: 'Вы вышли из профиля',
            theme_dark_on: 'Тёмная тема', theme_light_on: 'Светлая тема', hello: 'Привет', welcome_short: 'Добро пожаловать',
            events_by: 'по данным', events_updated: 'обновлено',
            member_since: 'С нами с', rank_1: 'Новичок', rank_2: 'Исследователь', rank_3: 'Знаток города', rank_4: 'Легенда города',
            level_hint: 'до следующего уровня', level_max: 'Максимальный уровень',
            afisha_concert: 'Концерт', afisha_theatre: 'Театр', afisha_exhibition: 'Выставка', afisha_city: 'Город',
            upload_avatar: 'Своё фото', avatar_error: 'Не удалось загрузить фото', avatar_n: 'Аватар {n}',
            chat_title: 'Чат места', chat_placeholder: 'Что тут происходит?', chat_empty: 'Тут пока тихо — напиши первым',
            chat_slow: 'Не так быстро', chat_note: 'Демо-чат: сообщения хранятся только на этом устройстве', chat_send: 'Отправить',
            chat_note_live: 'Сообщения видят все, кто открыл это место', chat_failed: 'Сообщение не отправлено', vote_failed: 'Голос не сохранился, попробуйте ещё раз',
            live_offline: 'Нет связи с сервером — показываю данные с этого устройства', feed_someone: 'Кто-то', no_rights: 'Нет прав на это действие', action_failed: 'Не получилось, попробуйте ещё раз',
            place_not_found: 'Место из ссылки не найдено', local_event: 'Событие',
            a_map: 'Карта Ташкента', a_theme: 'Сменить тему', a_locate: 'Моя геопозиция', a_profile: 'Профиль', a_close: 'Закрыть',
            a_toggle_panel: 'Свернуть или развернуть панель', a_right_panel: 'Места и события', a_nav: 'Навигация'
        },
        en: {
            doc_title: 'VibeCity — The Live Pulse of Tashkent',
            brand_status: 'Tashkent · Live',
            search_placeholder: 'Search places',
            all: 'All', cat_fun: 'Entertainment', cat_food: 'Food', cat_park: 'Parks', cat_culture: 'Culture', cat_shop: 'Shopping', cat_other: 'Place',
            filters_label: 'Categories',
            pulse_title: 'City Pulse', pulse_events: 'Events', pulse_votes: 'Votes', pulse_vibe: 'Vibe',
            top_today: 'Top Today', activity_feed: 'Activity', now_burning: 'Hot Right Now', events: 'Events',
            tab_pulse: 'Pulse', tab_map: 'Map', tab_events: 'Places',
            profile_title: 'Profile', votes_label: 'Votes', places_label: 'Places', lvl_label: 'Level',
            settings: 'Settings', theme_dark: 'Dark Appearance', notifications: 'Event Notifications', language: 'Language',
            edit_btn: 'Edit Profile', back: 'Back', cancel: 'Cancel', save_btn: 'Save', edit_avatar: 'Avatar',
            welcome_title: 'Welcome to VibeCity', welcome_subtitle: 'See what Tashkent is up to right now',
            reg_name_label: "What's your name?", reg_name_placeholder: 'Name or nickname', reg_avatar_label: 'Choose an avatar',
            reg_start: 'Get Started', reg_name_error: 'Name must be at least 2 characters',
            feat_map: 'A live map of places and events', feat_vote: 'Vote the vibe: fire, dead or boring', feat_pulse: 'Follow the city pulse in real time',
            or_divider: 'or', google_error: 'Google sign-in failed',
            vibe_fire: 'Fire', vibe_dead: 'Dead', vibe_cry: 'Boring',
            status_fire: 'Fire', status_mid: 'Calm', status_dead: 'Dead', status_event: 'Event',
            how_is_it: 'How it is now', your_vote: 'Your vote', vote_hint: 'Tap again to remove your vote',
            crowdedness: 'Crowd', current_occupancy: 'Here now', people_suffix: 'people', crowd_note: 'Estimated from votes',
            toast_voted: 'Vote counted', toast_unvoted: 'Vote removed', toast_name_saved: 'Profile saved',
            toast_notif_on: 'Notifications on', toast_notif_off: 'Notifications off',
            notif_denied: 'Notifications are blocked by the browser', notif_unsupported: "This browser doesn't support notifications",
            notif_title: 'New events in Tashkent',
            toast_lang_changed: 'Language changed', toast_loc_finding: 'Finding your location…', toast_loc_success: 'You are here',
            toast_loc_error: "Couldn't get your location", toast_loc_denied: 'Location access is blocked',
            toast_update: 'Data updated', share: 'Share', photo_by: 'Photo:', toast_shared: 'Link copied', share_failed: "Couldn't copy the link",
            taxi_btn: 'Taxi here',
            feed_in: 'at', feed_you: 'You', feed_new_event: 'New event',
            empty_feed: 'Quiet for now', empty_feed_hint: 'Vote for a place and it will show up here',
            empty_events: 'No events yet', events_error: "Couldn't load events", events_cached: 'Showing saved events',
            retry: 'Try Again', empty_search: 'No results', empty_filter: 'Nothing in this category yet',
            time_now: 'just now', time_min: 'min ago', time_hour: 'h ago', time_day: 'd ago',
            time_actual: 'current', time_old: 'outdated',
            metro_map: 'Metro Map', metro_station: 'Metro station', metro_hint: 'Tap a station to show it on the map',
            logout: 'Sign Out', logout_confirm: 'Sign out?', logout_text: 'Your vote history on this device will be cleared.',
            logged_out: 'Signed out',
            theme_dark_on: 'Dark appearance', theme_light_on: 'Light appearance', hello: 'Hi', welcome_short: 'Welcome',
            events_by: 'powered by', events_updated: 'updated',
            member_since: 'Member since', rank_1: 'Newcomer', rank_2: 'Explorer', rank_3: 'City Expert', rank_4: 'City Legend',
            level_hint: 'to the next level', level_max: 'Max level',
            afisha_concert: 'Concert', afisha_theatre: 'Theatre', afisha_exhibition: 'Exhibition', afisha_city: 'City',
            upload_avatar: 'Your photo', avatar_error: "Couldn't load the photo", avatar_n: 'Avatar {n}',
            chat_title: 'Place Chat', chat_placeholder: "What's happening here?", chat_empty: 'Quiet here — be the first to write',
            chat_slow: 'Not so fast', chat_note: 'Demo chat: messages are stored on this device only', chat_send: 'Send',
            chat_note_live: 'Everyone who opens this place sees these messages', chat_failed: 'Message not sent', vote_failed: "Your vote wasn't saved, try again",
            live_offline: "Can't reach the server — showing data from this device", feed_someone: 'Someone', no_rights: "You can't do that", action_failed: 'Something went wrong, try again',
            place_not_found: "The shared place wasn't found", local_event: 'Event',
            a_map: 'Map of Tashkent', a_theme: 'Toggle appearance', a_locate: 'My location', a_profile: 'Profile', a_close: 'Close',
            a_toggle_panel: 'Collapse or expand panel', a_right_panel: 'Places and events', a_nav: 'Navigation'
        },
        uz: {
            doc_title: 'VibeCity — Toshkentning jonli pulsi',
            brand_status: 'Toshkent · Live',
            search_placeholder: 'Joy qidirish',
            all: 'Hammasi', cat_fun: 'Koʻngilochar', cat_food: 'Taomlar', cat_park: 'Bogʻlar', cat_culture: 'Madaniyat', cat_shop: 'Xaridlar', cat_other: 'Joy',
            filters_label: 'Toifalar',
            pulse_title: 'Shahar pulsi', pulse_events: 'Tadbirlar', pulse_votes: 'Ovozlar', pulse_vibe: 'Vayb',
            top_today: 'Bugun topda', activity_feed: 'Faollik', now_burning: 'Hozir qizgʻin', events: 'Tadbirlar',
            tab_pulse: 'Puls', tab_map: 'Xarita', tab_events: 'Joylar',
            profile_title: 'Profil', votes_label: 'Ovozlar', places_label: 'Joylar', lvl_label: 'Daraja',
            settings: 'Sozlamalar', theme_dark: 'Tungi mavzu', notifications: 'Tadbir bildirishnomalari', language: 'Til',
            edit_btn: 'Profilni tahrirlash', back: 'Orqaga', cancel: 'Bekor qilish', save_btn: 'Saqlash', edit_avatar: 'Avatar',
            welcome_title: 'VibeCity-ga xush kelibsiz', welcome_subtitle: 'Toshkent hozir nima bilan yashayotganini biling',
            reg_name_label: 'Ismingiz nima?', reg_name_placeholder: 'Ism yoki taxallus', reg_avatar_label: 'Avatar tanlang',
            reg_start: 'Boshlash', reg_name_error: 'Ism kamida 2 ta belgidan iborat boʻlsin',
            feat_map: 'Joylar va tadbirlarning jonli xaritasi', feat_vote: 'Vayb uchun ovoz bering: kayf, jimjit yoki zerikarli', feat_pulse: 'Shahar pulsini real vaqtda kuzating',
            or_divider: 'yoki', google_error: 'Google orqali kirib boʻlmadi',
            vibe_fire: 'Kayf', vibe_dead: 'Jimjit', vibe_cry: 'Zerikarli',
            status_fire: 'Qizgʻin', status_mid: 'Sokin', status_dead: 'Jimjit', status_event: 'Tadbir',
            how_is_it: 'Hozir qanday', your_vote: 'Sizning ovozingiz', vote_hint: 'Ovozni bekor qilish uchun yana bosing',
            crowdedness: 'Bandlik', current_occupancy: 'Hozir bu yerda', people_suffix: 'kishi', crowd_note: 'Ovozlar soni boʻyicha taxmin',
            toast_voted: 'Ovoz qabul qilindi', toast_unvoted: 'Ovoz bekor qilindi', toast_name_saved: 'Profil saqlandi',
            toast_notif_on: 'Bildirishnomalar yoqildi', toast_notif_off: 'Bildirishnomalar oʻchirildi',
            notif_denied: 'Brauzer bildirishnomalarni taqiqlagan', notif_unsupported: 'Brauzer bildirishnomalarni qoʻllab-quvvatlamaydi',
            notif_title: 'Toshkentda yangi tadbirlar',
            toast_lang_changed: 'Til oʻzgartirildi', toast_loc_finding: 'Joylashuv aniqlanmoqda…', toast_loc_success: 'Siz shu yerdasiz',
            toast_loc_error: 'Joylashuvni aniqlab boʻlmadi', toast_loc_denied: 'Geolokatsiyaga ruxsat berilmagan',
            toast_update: 'Maʼlumotlar yangilandi', share: 'Ulashish', photo_by: 'Surat:', toast_shared: 'Havola nusxalandi', share_failed: 'Havolani nusxalab boʻlmadi',
            taxi_btn: 'Taksi chaqirish',
            feed_in: '—', feed_you: 'Siz', feed_new_event: 'Yangi tadbir',
            empty_feed: 'Hozircha tinch', empty_feed_hint: 'Joyga ovoz bering — yozuv shu yerda paydo boʻladi',
            empty_events: 'Hozircha tadbirlar yoʻq', events_error: 'Tadbirlarni yuklab boʻlmadi', events_cached: 'Saqlangan tadbirlar koʻrsatilmoqda',
            retry: 'Qayta urinish', empty_search: 'Hech narsa topilmadi', empty_filter: 'Bu toifada hozircha boʻsh',
            time_now: 'hozirgina', time_min: 'daq oldin', time_hour: 'soat oldin', time_day: 'kun oldin',
            time_actual: 'dolzarb', time_old: 'eskirgan',
            metro_map: 'Metro xaritasi', metro_station: 'Metro bekati', metro_hint: 'Xaritada koʻrsatish uchun bekatni bosing',
            logout: 'Chiqish', logout_confirm: 'Profildan chiqasizmi?', logout_text: 'Bu qurilmadagi ovozlar tarixi tozalanadi.',
            logged_out: 'Profildan chiqdingiz',
            theme_dark_on: 'Tungi mavzu', theme_light_on: 'Kunduzgi mavzu', hello: 'Salom', welcome_short: 'Xush kelibsiz',
            events_by: 'manba:', events_updated: 'yangilandi',
            member_since: 'Aʼzo boʻlgan sana', rank_1: 'Yangi', rank_2: 'Tadqiqotchi', rank_3: 'Shahar bilimdoni', rank_4: 'Shahar afsonasi',
            level_hint: 'keyingi darajagacha', level_max: 'Eng yuqori daraja',
            afisha_concert: 'Konsert', afisha_theatre: 'Teatr', afisha_exhibition: 'Koʻrgazma', afisha_city: 'Shahar',
            upload_avatar: 'Oʻz rasmingiz', avatar_error: 'Rasm yuklanmadi', avatar_n: 'Avatar {n}',
            chat_title: 'Joy chati', chat_placeholder: 'Bu yerda nima boʻlyapti?', chat_empty: 'Hozircha jim — birinchi boʻlib yozing',
            chat_slow: 'Shoshilmang', chat_note: 'Demo-chat: xabarlar faqat shu qurilmada saqlanadi', chat_send: 'Yuborish',
            chat_note_live: 'Bu joyni ochgan hamma xabarlarni koʻradi', chat_failed: 'Xabar yuborilmadi', vote_failed: 'Ovoz saqlanmadi, qayta urinib koʻring',
            live_offline: 'Server bilan aloqa yoʻq — shu qurilmadagi maʼlumotlar koʻrsatilmoqda', feed_someone: 'Kimdir', no_rights: 'Bunga ruxsat yoʻq', action_failed: 'Boʻlmadi, qayta urinib koʻring',
            place_not_found: 'Havoladagi joy topilmadi', local_event: 'Tadbir',
            a_map: 'Toshkent xaritasi', a_theme: 'Mavzuni almashtirish', a_locate: 'Mening joylashuvim', a_profile: 'Profil', a_close: 'Yopish',
            a_toggle_panel: 'Panelni yigʻish yoki ochish', a_right_panel: 'Joylar va tadbirlar', a_nav: 'Navigatsiya'
        }
    };

    const LOCALES = { ru: 'ru-RU', en: 'en-US', uz: 'uz-UZ' };

    const VIBE_META = {
        '🔥': { key: 'fire', field: 'fire', labelKey: 'vibe_fire', icon: 'flame' },
        '💀': { key: 'dead', field: 'dead', labelKey: 'vibe_dead', icon: 'skull' },
        '😭': { key: 'cry', field: 'crying', labelKey: 'vibe_cry', icon: 'frown' }
    };

    const AFISHA_META = {
        concert: { icon: 'music', labelKey: 'afisha_concert', color: '#BF5AF2' },
        theatre: { icon: 'drama', labelKey: 'afisha_theatre', color: '#64D2FF' },
        exhibition: { icon: 'image', labelKey: 'afisha_exhibition', color: '#FF375F' },
        city: { icon: 'building-2', labelKey: 'afisha_city', color: '#30D158' }
    };

    const AVATAR_SEEDS = ['Felix', 'Aneka', 'Milo', 'Luna', 'Jack', 'Zoe', 'Leo', 'Nova'];
    const avatarUrl = seed => `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(seed)}`;
    const DEFAULT_AVATAR = avatarUrl('Felix');
    const GOOGLE_CLIENT_ID = '967135382385-eghfamejucht6odhrlrv53h8dc0gddgm.apps.googleusercontent.com';
    const COMPACT_QUERY = window.matchMedia('(max-width: 1024px)');
    const REDUCED_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)');

    // ============================================================
    // DOM helpers
    // ============================================================

    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

    function debounce(fn, wait = 150) {
        let timer;
        return (...args) => {
            clearTimeout(timer);
            timer = setTimeout(() => fn(...args), wait);
        };
    }

    const iconCache = new Map();

    /** Inline SVG for a Lucide icon (no global DOM re-scan needed). */
    function icon(name, cls = '') {
        const cacheKey = name + '|' + cls;
        if (iconCache.has(cacheKey)) return iconCache.get(cacheKey);
        let html = `<i data-lucide="${name}" class="${cls}" aria-hidden="true"></i>`;
        const lib = window.lucide;
        const pascal = name.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
        if (lib && lib.icons && lib.createElement && lib.icons[pascal]) {
            const el = lib.createElement(lib.icons[pascal]);
            el.setAttribute('aria-hidden', 'true');
            el.setAttribute('class', `lucide lucide-${name}${cls ? ' ' + cls : ''}`);
            html = el.outerHTML;
        }
        iconCache.set(cacheKey, html);
        return html;
    }

    function hydrateStaticIcons() {
        if (window.lucide && window.lucide.createIcons) {
            window.lucide.createIcons({ attrs: { 'aria-hidden': 'true' } });
        }
    }

    const isCompact = () => COMPACT_QUERY.matches;

    // ============================================================
    // State
    // ============================================================

    function loadUser() {
        const u = VC.readJSON(KEYS.user, null);
        if (!u || typeof u !== 'object' || typeof u.name !== 'string' || !u.name.trim()) return null;
        // Email is never needed by the app — drop it from profiles saved by older versions
        const { email, ...clean } = u;
        return {
            ...clean,
            name: u.name.trim().slice(0, 40),
            avatar: safeUrl(u.avatar) || (typeof u.avatar === 'string' && u.avatar.startsWith('data:image/') ? u.avatar : DEFAULT_AVATAR),
            notificationsEnabled: !!u.notificationsEnabled
        };
    }

    function loadMyVotes() {
        const arr = VC.readJSON(KEYS.myVotes, []);
        if (!Array.isArray(arr)) return [];
        return arr.filter(v => v && typeof v.placeId === 'string' && VIBE_META[v.vibe]);
    }

    function loadFeed() {
        const arr = VC.readJSON(KEYS.feed, []);
        if (!Array.isArray(arr)) return [];
        const cutoff = Date.now() - 24 * 60 * 60 * 1000;
        const seenPlaces = new Set();
        return arr.filter(e => {
            if (!e || typeof e !== 'object' || !(Number(e.ts) > cutoff)) return false;
            if (e.type === 'event') return typeof e.title === 'string';
            if (typeof e.place !== 'string' || !VIBE_META[e.vibe]) return false;
            if (seenPlaces.has(e.place)) return false;
            seenPlaces.add(e.place);
            return true;
        });
    }

    const savedLang = VC.readString(KEYS.lang, 'ru');

    const state = {
        places: VC.Store.loadPlaces(),
        events: VC.Store.loadEvents(),
        feed: loadFeed(),
        myVotes: loadMyVotes(),
        user: loadUser(),
        theme: VC.preferredTheme(),
        lang: T[savedLang] ? savedLang : 'ru',
        filter: 'all',
        current: null,
        userLocation: null
    };

    // Shared database (Supabase) when config.js is filled, else this browser only
    const Backend = window.VC_BACKEND || null;
    const liveMode = { on: false, queue: Promise.resolve() };
    // Identity changes and profile saves must not overtake each other
    const enqueue = task => (liveMode.queue = liveMode.queue.then(task).catch(err => { console.warn('[VibeCity] backend', err); throw err; }));

    const persist = {
        places: () => { if (!liveMode.on) VC.Store.savePlaces(state.places); },
        events: () => { if (!liveMode.on) VC.Store.saveEvents(state.events); },
        feed: () => VC.writeJSON(KEYS.feed, state.feed.filter(f => !liveMode.on || f.type === 'event').slice(0, 50)),
        myVotes: () => { if (!liveMode.on) VC.writeJSON(KEYS.myVotes, state.myVotes); },
        user: () => {
            if (state.user) VC.writeJSON(KEYS.user, state.user); else VC.removeKey(KEYS.user);
            if (!liveMode.on) return;
            if (state.user) {
                const { name, avatar } = state.user;
                enqueue(() => Backend.saveProfile({ name, avatar })).catch(() => {});
            } else {
                // Logging out: this browser gets a new anonymous identity; old votes stay counted
                enqueue(() => Backend.resetIdentity()).catch(() => {});
            }
        }
    };

    const allPlaces = () => [...state.places, ...state.events];
    const placeKey = p => (p.isEvent ? 'event:' : 'place:') + p.name;
    const findPlace = name => state.places.find(p => p.name === name) || state.events.find(e => e.name === name) || null;
    const matchesFilter = p => state.filter === 'all' || p.category === state.filter;

    // ============================================================
    // i18n
    // ============================================================

    function t(key, vars) {
        let s = (T[state.lang] && T[state.lang][key]) ?? T.ru[key] ?? key;
        if (vars) s = s.replace(/\{(\w+)\}/g, (_, k) => (vars[k] ?? ''));
        return s;
    }

    function catLabel(category) {
        const meta = categoryMeta(category);
        return meta.key === 'other' ? (category || t('cat_other')) : t('cat_' + meta.key);
    }

    function applyTranslations(root = document) {
        $$('[data-i18n]', root).forEach(el => { el.textContent = t(el.dataset.i18n); });
        $$('[data-i18n-placeholder]', root).forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
        $$('[data-i18n-aria]', root).forEach(el => { el.setAttribute('aria-label', t(el.dataset.i18nAria)); });
        document.documentElement.lang = state.lang;
        document.title = t('doc_title');
        $$('.js-lang-btn').forEach(btn => {
            const active = btn.dataset.lang === state.lang;
            btn.classList.toggle('is-active', active);
            btn.setAttribute('aria-pressed', String(active));
        });
    }

    function setLang(lang) {
        if (!T[lang] || lang === state.lang) return;
        state.lang = lang;
        VC.writeString(KEYS.lang, lang);
        applyTranslations();
        renderAll();
        Weather.render();
        Afisha.renderMapMarkers();
        if (state.current) renderDetail();
        if (!$('#profile-overlay').hidden) renderProfile();
        if (!$('#metro-overlay').hidden) MetroMap.render();
        if (!$('#register-overlay').hidden) GoogleAuth.mount();
        Toast.show(t('toast_lang_changed'), 'globe');
    }

    // ============================================================
    // Time & number formatting
    // ============================================================

    function relativeTime(ts) {
        const sec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
        if (sec < 60) return t('time_now');
        const min = Math.floor(sec / 60);
        if (min < 60) return `${min} ${t('time_min')}`;
        const hr = Math.floor(min / 60);
        if (hr < 24) return `${hr} ${t('time_hour')}`;
        return `${Math.floor(hr / 24)} ${t('time_day')}`;
    }

    function freshness(lastUpdate) {
        const hours = (Date.now() - (lastUpdate || 0)) / 3600000;
        if (hours < 1) return { text: relativeTime(lastUpdate), cls: 'is-fresh' };
        if (hours < 3) return { text: `${relativeTime(lastUpdate)} · ${t('time_actual')}`, cls: '' };
        return { text: `${relativeTime(lastUpdate)} · ${t('time_old')}`, cls: 'is-old' };
    }

    function fmtNumber(n) {
        return new Intl.NumberFormat(LOCALES[state.lang], { notation: n >= 10000 ? 'compact' : 'standard', maximumFractionDigits: 1 }).format(n);
    }

    // ============================================================
    // Toast
    // ============================================================

    const Toast = (() => {
        const el = $('#toast');
        let timer;
        return {
            show(msg, iconName = 'check') {
                el.innerHTML = `${icon(iconName, 'toast__icon')}<span>${escapeHtml(msg)}</span>`;
                el.classList.add('is-show');
                clearTimeout(timer);
                timer = setTimeout(() => el.classList.remove('is-show'), 2600);
            }
        };
    })();

    // ============================================================
    // Dialogs: focus management, Escape, backdrop click, confirm()
    // ============================================================

    const Dialog = (() => {
        const stack = [];
        const FOCUSABLE = 'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

        function open(el) {
            if (stack.some(s => s.el === el)) return;
            stack.push({ el, returnTo: document.activeElement });
            el.hidden = false;
            // Force a style flush so the opening transition runs without depending on
            // requestAnimationFrame (which never fires in background tabs).
            void el.offsetWidth;
            el.classList.add('is-open');
            const target = $('[autofocus]', el) || $('.dialog', el);
            if (target) {
                if (!target.hasAttribute('tabindex') && !target.matches(FOCUSABLE)) target.setAttribute('tabindex', '-1');
                target.focus({ preventScroll: true });
            }
        }

        function close(el) {
            const idx = stack.findIndex(s => s.el === el);
            if (idx === -1) return;
            const [{ returnTo }] = stack.splice(idx, 1);
            el.classList.remove('is-open');
            const finish = () => { if (!el.classList.contains('is-open')) el.hidden = true; };
            if (REDUCED_MOTION.matches) finish();
            else setTimeout(finish, 260);
            if (returnTo && document.contains(returnTo)) returnTo.focus({ preventScroll: true });
        }

        const top = () => stack[stack.length - 1];

        document.addEventListener('keydown', e => {
            const current = top();
            if (!current) return;
            if (e.key === 'Escape') {
                // A dialog owns Escape: never let it also close the place detail underneath
                e.preventDefault();
                e.stopImmediatePropagation();
                if (current.el.classList.contains('overlay--blocking')) return;
                current.el.dispatchEvent(new CustomEvent('dialog:dismiss'));
                close(current.el);
            } else if (e.key === 'Tab') {
                const items = $$(FOCUSABLE, current.el).filter(n => n.offsetParent !== null);
                if (!items.length) return;
                const first = items[0], last = items[items.length - 1];
                if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
                else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
            }
        });

        $$('.overlay').forEach(el => {
            el.addEventListener('click', e => {
                if (e.target === el && !el.classList.contains('overlay--blocking')) {
                    el.dispatchEvent(new CustomEvent('dialog:dismiss'));
                    close(el);
                }
            });
        });

        function confirm({ title, text, okLabel }) {
            const el = $('#confirm-overlay');
            $('#confirm-title').textContent = title;
            $('#confirm-text').textContent = text || '';
            $('#confirm-ok').textContent = okLabel;
            return new Promise(resolve => {
                const done = result => {
                    $('#confirm-ok').onclick = null;
                    $('#confirm-cancel').onclick = null;
                    el.removeEventListener('dialog:dismiss', onDismiss);
                    close(el);
                    resolve(result);
                };
                const onDismiss = () => resolve(false);
                $('#confirm-ok').onclick = () => done(true);
                $('#confirm-cancel').onclick = () => done(false);
                el.addEventListener('dialog:dismiss', onDismiss, { once: true });
                open(el);
                setTimeout(() => $('#confirm-cancel').focus(), 30);
            });
        }

        return { open, close, confirm, isOpen: el => stack.some(s => s.el === el) };
    })();

    // ============================================================
    // Performance tier (blur & animation budget for weak devices)
    // ============================================================

    (function detectPerformance() {
        const cores = navigator.hardwareConcurrency || 4;
        const ram = navigator.deviceMemory || 4;
        const isMobile = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
        const tier = (cores <= 2 || ram <= 2 || (isMobile && ram <= 3)) ? 'low' : 'normal';
        document.documentElement.classList.add('perf-' + tier);
    })();

    // ============================================================
    // Map
    // ============================================================

    const map = L.map('map', {
        zoomControl: false,
        zoomSnap: 0.5,
        attributionControl: true,
        minZoom: 10,
        maxZoom: VC.TILES.options.maxZoom
    }).setView(VC.TASHKENT_CENTER, 13);

    map.attributionControl.setPrefix('<a href="https://leafletjs.com" target="_blank" rel="noopener">Leaflet</a>');
    L.control.zoom({ position: 'bottomright' }).addTo(map);

    let basemap = null;
    function setBasemap(theme) {
        if (basemap) map.removeLayer(basemap);
        basemap = VC.createBasemap(L, theme).addTo(map);
    }

    /** The part of the map not covered by the top bar, panels, sheets or floating controls. */
    function visibleMapRect() {
        const size = map.getSize();
        let left = 0, right = size.x, top = $('.filters').getBoundingClientRect().bottom, bottom = size.y;
        if (isCompact()) {
            // Use the sheet's target state (it may still be animating)
            const sheet = $$('.panel').find(p => p.dataset.sheet !== 'closed');
            if (!sheet) bottom = $('.tabbar').getBoundingClientRect().top;
            else if (sheet.dataset.sheet === 'peek') bottom = size.y - Math.min(window.innerHeight * 0.46, 380);
            else bottom = top + (size.y - top) * 0.3;
            right = size.x - $('.control-group').getBoundingClientRect().width - 16;
        } else {
            const lp = $('#panel-left'), rp = $('#panel-right');
            if (!lp.classList.contains('is-collapsed')) left = lp.getBoundingClientRect().right;
            if (!rp.classList.contains('is-collapsed')) right = rp.getBoundingClientRect().left;
        }
        return { left, right, top, bottom, size };
    }

    /** Fly so the target sits in the middle of the visible part of the map. */
    function flyToVisible(latlng, zoom = 16) {
        const { left, right, top, bottom, size } = visibleMapRect();
        const offset = L.point((left + right) / 2 - size.x / 2, (top + bottom) / 2 - size.y / 2);
        const targetPoint = map.project(latlng, zoom).subtract(offset);
        const center = map.unproject(targetPoint, zoom);
        map.flyTo(center, zoom, { duration: REDUCED_MOTION.matches ? 0 : 0.8 });
    }

    /** Popup whose auto-pan keeps it clear of the floating UI around the map. */
    const SmartPopup = L.Popup.extend({
        _adjustPan() {
            const { left, right, top, bottom, size } = visibleMapRect();
            this.options.autoPanPaddingTopLeft = L.point(left + 8, top + 8);
            this.options.autoPanPaddingBottomRight = L.point(size.x - right + 8, size.y - bottom + 8);
            return L.Popup.prototype._adjustPan.apply(this, arguments);
        }
    });

    // ---------- Place markers ----------

    const PIN_GLYPH = { fire: 'flame', mid: 'meh', dead: 'skull', event: 'sparkles' };

    function pinIcon(place, { pop = false } = {}) {
        const status = VC.getStatus(place);
        const hot = status === 'fire' && place.fire >= 10;
        const selected = state.current && placeKey(state.current) === placeKey(place);
        const cls = ['pin', `pin--${status}`, hot && 'pin--hot', pop && 'pin--pop', selected && 'pin--selected'].filter(Boolean).join(' ');
        return L.divIcon({
            html: `<div class="${cls}">${icon(PIN_GLYPH[status])}</div>`,
            className: 'pin-wrap',
            iconSize: [36, 36],
            iconAnchor: [18, 18]
        });
    }

    const cluster = L.markerClusterGroup({
        showCoverageOnHover: false,
        // Cluster split animations race with map.flyTo (markercluster ignores
        // moveend while animating), which left the selected pin unrendered.
        animate: false,
        maxClusterRadius: 46,
        spiderfyOnMaxZoom: true,
        disableClusteringAtZoom: 16,
        iconCreateFunction: c => L.divIcon({
            html: `<div class="cluster"><span>${c.getChildCount()}</span></div>`,
            className: 'cluster-wrap',
            iconSize: [40, 40]
        })
    });
    map.addLayer(cluster);
    const markers = new Map();

    function renderMarkers() {
        cluster.clearLayers();
        markers.clear();
        allPlaces().filter(matchesFilter).forEach(place => {
            const marker = L.marker(place.coords, {
                icon: pinIcon(place),
                title: place.name,
                alt: place.name,
                riseOnHover: true,
                keyboard: true
            });
            marker.on('click', () => selectPlace(place, { fly: false }));
            cluster.addLayer(marker);
            markers.set(placeKey(place), marker);
        });
    }

    function refreshMarker(place, opts) {
        const m = place && markers.get(placeKey(place));
        if (m) m.setIcon(pinIcon(place, opts));
    }

    // ---------- Current location ----------

    let locationMarker = null;
    function locate() {
        if (!navigator.geolocation) {
            Toast.show(t('toast_loc_error'), 'triangle-alert');
            return;
        }
        Toast.show(t('toast_loc_finding'), 'map-pin');
        navigator.geolocation.getCurrentPosition(pos => {
            const latlng = [pos.coords.latitude, pos.coords.longitude];
            state.userLocation = latlng;
            if (!locationMarker) {
                locationMarker = L.marker(latlng, {
                    icon: L.divIcon({ html: '<div class="me-dot"></div>', className: 'me-wrap', iconSize: [22, 22], iconAnchor: [11, 11] }),
                    keyboard: false,
                    interactive: false,
                    zIndexOffset: 1000
                }).addTo(map);
            } else {
                locationMarker.setLatLng(latlng);
            }
            flyToVisible(latlng, 16);
            Toast.show(t('toast_loc_success'), 'map-pin');
        }, err => {
            Toast.show(err && err.code === 1 ? t('toast_loc_denied') : t('toast_loc_error'), 'triangle-alert');
        }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
    }

    // ============================================================
    // Theme
    // ============================================================

    function applyTheme(theme) {
        state.theme = theme;
        VC.applyThemeAttr(theme);
        setBasemap(theme);
        const sw = $('#theme-toggle-profile');
        if (sw) sw.setAttribute('aria-checked', String(theme === 'dark'));
    }

    function toggleTheme() {
        const next = state.theme === 'dark' ? 'light' : 'dark';
        VC.writeString(KEYS.theme, next);
        applyTheme(next);
        if (!$('#register-overlay').hidden) GoogleAuth.mount();
        Toast.show(t(next === 'dark' ? 'theme_dark_on' : 'theme_light_on'), next === 'dark' ? 'moon' : 'sun');
    }

    // ============================================================
    // Panels (desktop) and bottom sheets (compact)
    // ============================================================

    const panels = { left: $('#panel-left'), right: $('#panel-right') };

    function setSheet(panel, mode) {
        panel.dataset.sheet = mode;
        panel.style.transform = '';
        syncPanelAccessibility();
        syncTabs();
    }

    function openSheet(which, mode = 'full') {
        const other = which === 'left' ? panels.right : panels.left;
        if (other.dataset.sheet !== 'closed') setSheet(other, 'closed');
        setSheet(panels[which], mode);
        if (mode === 'full') panels[which].scrollTop = 0;
    }

    function closeSheets() {
        Object.values(panels).forEach(p => setSheet(p, 'closed'));
    }

    function syncTabs() {
        const active = panels.left.dataset.sheet !== 'closed' ? 'pulse'
            : panels.right.dataset.sheet !== 'closed' ? 'events' : 'map';
        $$('.tab').forEach(tab => {
            const on = tab.dataset.tab === active;
            tab.classList.toggle('is-active', on);
            if (on) tab.setAttribute('aria-current', 'page');
            else tab.removeAttribute('aria-current');
        });
    }

    function syncPanelAccessibility() {
        Object.entries(panels).forEach(([side, panel]) => {
            const hidden = isCompact() ? panel.dataset.sheet === 'closed' : panel.classList.contains('is-collapsed');
            panel.inert = hidden;
            const toggle = $('#toggle-' + side);
            if (toggle) toggle.setAttribute('aria-expanded', String(!panel.classList.contains('is-collapsed')));
        });
    }

    function toggleDesktopPanel(side) {
        panels[side].classList.toggle('is-collapsed');
        syncPanelAccessibility();
    }

    COMPACT_QUERY.addEventListener('change', () => {
        Object.values(panels).forEach(p => {
            p.classList.remove('is-collapsed');
            p.style.transform = '';
            p.dataset.sheet = 'closed';
        });
        if (isCompact() && state.current) setSheet(panels.right, 'peek');
        syncPanelAccessibility();
        syncTabs();
        map.invalidateSize();
    });

    /** Drag-to-snap bottom sheets (closed / peek / full). */
    function attachSheetDrag(panel) {
        let tracking = false, dragging = false, fromHandle = false;
        let startY = 0, base = 0, lastY = 0, lastT = 0, velocity = 0, currentY = 0;

        const peekPx = () => Math.min(window.innerHeight * 0.46, 380);
        const offsetFor = mode => mode === 'full' ? 0 : mode === 'peek' ? panel.offsetHeight - peekPx() : panel.offsetHeight;

        panel.addEventListener('touchstart', e => {
            if (!isCompact() || panel.dataset.sheet === 'closed' || e.touches.length !== 1) return;
            const y = e.touches[0].clientY;
            fromHandle = y - panel.getBoundingClientRect().top < 48;
            if (panel.dataset.sheet === 'full' && !fromHandle && panel.scrollTop > 0) return;
            tracking = true;
            dragging = false;
            startY = lastY = currentY = y;
            lastT = performance.now();
            velocity = 0;
            base = offsetFor(panel.dataset.sheet);
        }, { passive: true });

        panel.addEventListener('touchmove', e => {
            if (!tracking) return;
            const y = e.touches[0].clientY;
            const dy = y - startY;
            if (!dragging) {
                if (Math.abs(dy) < 6) return;
                // In full mode, an upward swipe inside content scrolls the content
                if (panel.dataset.sheet === 'full' && !fromHandle && dy < 0) { tracking = false; return; }
                dragging = true;
                panel.classList.add('is-dragging');
            }
            if (e.cancelable) e.preventDefault();
            const now = performance.now();
            velocity = (y - lastY) / Math.max(1, now - lastT);
            lastY = y; lastT = now; currentY = y;
            let offset = base + dy;
            if (offset < 0) offset *= 0.2;
            panel.style.transform = `translate3d(0, ${offset}px, 0)`;
        }, { passive: false });

        const end = () => {
            if (!tracking) return;
            tracking = false;
            if (!dragging) return;
            dragging = false;
            panel.classList.remove('is-dragging');
            const projected = base + (currentY - startY) + velocity * 180;
            const options = ['full', 'peek', 'closed'];
            const target = options.reduce((best, m) =>
                Math.abs(offsetFor(m) - projected) < Math.abs(offsetFor(best) - projected) ? m : best, 'full');
            setSheet(panel, target);
            if (target === 'closed' && panel === panels.right && state.current) showDefaultView();
        };
        panel.addEventListener('touchend', end);
        panel.addEventListener('touchcancel', end);
    }

    // ============================================================
    // Right panel: default view and place detail
    // ============================================================

    function showDefaultView() {
        const prev = state.current;
        state.current = null;
        $('#view-default').hidden = false;
        $('#view-detail').hidden = true;
        refreshMarker(prev);
        updateUrl(null);
    }

    function selectPlace(place, { fly = true } = {}) {
        const prev = state.current;
        state.current = place;
        refreshMarker(prev);
        refreshMarker(place);
        renderDetail();
        $('#view-default').hidden = true;
        $('#view-detail').hidden = false;
        if (isCompact()) {
            openSheet('right', 'peek');
        } else if (panels.right.classList.contains('is-collapsed')) {
            toggleDesktopPanel('right');
        }
        panels.right.scrollTop = 0;
        if (fly) flyToVisible(place.coords, Math.max(map.getZoom(), 16));
        updateUrl(place.name);
    }

    function updateUrl(placeName) {
        try {
            const url = new URL(window.location.href);
            if (placeName) url.searchParams.set('place', placeName);
            else url.searchParams.delete('place');
            history.replaceState(null, '', url);
        } catch { /* file:// or sandboxed iframe */ }
    }

    function placeUrl(place) {
        const url = new URL(window.location.href);
        url.search = '';
        url.hash = '';
        url.searchParams.set('place', place.name);
        return url.href;
    }

    function taxiUrl(place) {
        const [lat, lon] = place.coords;
        // Official Yandex Go deeplink: opens the app on mobile, the website on desktop
        return `https://3.redirect.appmetrica.yandex.com/route?end-lat=${lat}&end-lon=${lon}&ref=vibecity&appmetrica_tracking_id=1178268795219780156`;
    }

    function heroHtml(place) {
        const meta = categoryMeta(place.category);
        const url = safeUrl(place.image);
        const status = VC.getStatus(place);
        const credit = url ? VC.photoCredit(url) : null;
        return `
            <div class="place__hero" style="--cat:${meta.color}">
                <div class="place__hero-fallback" aria-hidden="true">${icon(meta.icon)}</div>
                ${url ? `<img class="place__hero-img" src="${escapeHtml(url)}" alt="" decoding="async">` : ''}
                <span class="status status--${status}">${icon(PIN_GLYPH[status])}${escapeHtml(t('status_' + status))}</span>
                ${credit ? `<a class="place__credit" href="${escapeHtml(credit.page)}" target="_blank" rel="noopener">${escapeHtml(t('photo_by'))} ${escapeHtml(credit.author)} · ${escapeHtml(credit.license)}</a>` : ''}
            </div>`;
    }

    function renderDetail() {
        const place = state.current;
        if (!place) return;
        const meta = categoryMeta(place.category);
        const crowd = VC.getCrowdedness(place);
        const fresh = freshness(place.lastUpdate);

        const counters = Object.entries(VIBE_META).map(([vibe, v]) => `
            <div class="vibe-count vibe-count--${v.key}">
                ${icon(v.icon)}
                <span class="vibe-count__value">${fmtNumber(place[v.field] || 0)}</span>
                <span class="vibe-count__label">${escapeHtml(t(v.labelKey))}</span>
            </div>`).join('');

        const votes = Object.entries(VIBE_META).map(([vibe, v]) => {
            const active = place.myVibe === vibe;
            return `
            <button class="vote vote--${v.key}${active ? ' is-active' : ''}" type="button" data-vibe="${vibe}" aria-pressed="${active}">
                ${icon(v.icon)}<span>${escapeHtml(t(v.labelKey))}</span>
            </button>`;
        }).join('');

        $('#place-content').innerHTML = `
            ${heroHtml(place)}
            <header class="place__header">
                <h2 class="place__name">${escapeHtml(place.name)}</h2>
                <p class="place__meta">
                    <span class="place__cat" style="color:${meta.color}">${icon(meta.icon)}${escapeHtml(place.isEvent ? t('local_event') : catLabel(place.category))}</span>
                    <span class="place__fresh ${fresh.cls}">${icon('clock')}${escapeHtml(fresh.text)}</span>
                </p>
            </header>
            ${place.description ? `<p class="place__desc">${escapeHtml(place.description)}</p>` : ''}

            <div class="place__actions">
                <a class="btn btn--primary" href="${escapeHtml(taxiUrl(place))}" target="_blank" rel="noopener">${icon('car-taxi-front')}<span>${escapeHtml(t('taxi_btn'))}</span></a>
                <button class="btn btn--secondary" type="button" data-action="share">${icon('share')}<span>${escapeHtml(t('share'))}</span></button>
            </div>

            <section class="place__section">
                <h3 class="group-title">${escapeHtml(t('how_is_it'))}</h3>
                <div class="vibe-counts">${counters}</div>
            </section>

            <section class="place__section">
                <h3 class="group-title">${escapeHtml(t('your_vote'))}</h3>
                <div class="votes" role="group" aria-label="${escapeHtml(t('your_vote'))}">${votes}</div>
                <p class="hint">${escapeHtml(t('vote_hint'))}</p>
            </section>

            <section class="place__section">
                <h3 class="group-title">${escapeHtml(t('crowdedness'))}</h3>
                <div class="group">
                    <div class="crowd">
                        <span class="crowd__label">${icon('users')}${escapeHtml(t('current_occupancy'))}</span>
                        <strong class="crowd__value">${escapeHtml(crowd.estimate)} ${escapeHtml(t('people_suffix'))}</strong>
                    </div>
                    <div class="meter meter--fire" role="meter" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${crowd.percent}" aria-label="${escapeHtml(t('crowdedness'))}">
                        <div class="meter__fill" style="width:${crowd.percent}%"></div>
                    </div>
                    <p class="hint">${escapeHtml(t('crowd_note'))}</p>
                </div>
            </section>

            <section class="place__section chat">
                <h3 class="group-title">${escapeHtml(t('chat_title'))}</h3>
                <div class="chat__messages" id="chat-messages" aria-live="polite"></div>
                <form class="chat__form" id="chat-form">
                    <input type="text" class="chat__input" id="chat-input" maxlength="${Chat.MAX_LEN}" autocomplete="off"
                        placeholder="${escapeHtml(t('chat_placeholder'))}" aria-label="${escapeHtml(t('chat_placeholder'))}">
                    <button type="submit" class="chat__send" aria-label="${escapeHtml(t('chat_send'))}">${icon('arrow-up')}</button>
                </form>
                <p class="hint">${escapeHtml(t(liveMode.on ? 'chat_note_live' : 'chat_note'))}</p>
            </section>`;

        const img = $('.place__hero-img', $('#place-content'));
        if (img) {
            const reveal = () => img.classList.add('is-loaded');
            if (img.complete && img.naturalWidth) reveal();
            img.addEventListener('load', reveal, { once: true });
            img.addEventListener('error', () => img.remove(), { once: true });
        }
        Chat.render(place);
        if (liveMode.on && Chat.fetchedFor !== place.id) Chat.fetch(place);
    }

    // Detail interactions (event delegation — bound once)
    $('#place-content').addEventListener('click', e => {
        const voteBtn = e.target.closest('[data-vibe]');
        if (voteBtn) { handleVote(voteBtn.dataset.vibe); return; }
        if (e.target.closest('[data-action="share"]') && state.current) sharePlace(state.current);
    });

    $('#place-content').addEventListener('submit', e => {
        if (e.target.id !== 'chat-form' || !state.current) return;
        e.preventDefault();
        const input = $('#chat-input');
        if (Chat.send(state.current, input.value)) input.value = '';
    });

    async function sharePlace(place) {
        const url = placeUrl(place);
        if (navigator.share && isCompact()) {
            try {
                await navigator.share({ title: place.name, text: `${place.name} — VibeCity`, url });
                return;
            } catch (err) {
                if (err && err.name === 'AbortError') return;
            }
        }
        try {
            await navigator.clipboard.writeText(url);
            Toast.show(t('toast_shared'), 'link');
        } catch {
            window.prompt(t('share'), url);
        }
    }

    // ============================================================
    // Voting
    // ============================================================

    function handleVote(vibe) {
        const place = state.current;
        const meta = VIBE_META[vibe];
        if (!place || !meta) return;

        if (place.myVibe === vibe) {
            place[meta.field] = Math.max(0, (place[meta.field] || 0) - 1);
            place.myVibe = null;
        } else {
            if (place.myVibe && VIBE_META[place.myVibe]) {
                const prev = VIBE_META[place.myVibe];
                place[prev.field] = Math.max(0, (place[prev.field] || 0) - 1);
            }
            place[meta.field] = (place[meta.field] || 0) + 1;
            place.myVibe = vibe;
            addFeedItem({ vibe, place: place.name, category: place.category, ts: Date.now() });
        }
        place.lastUpdate = Date.now();

        // Personal history: one entry per place, removed on un-vote
        state.myVotes = state.myVotes.filter(v => v.placeId !== place.name);
        if (place.myVibe) state.myVotes.push({ placeId: place.name, vibe, ts: Date.now() });
        persist.myVotes();
        if (place.isEvent) persist.events(); else persist.places();
        if (liveMode.on) {
            const vibeNow = place.myVibe;
            enqueue(() => Backend.vote(place.id, vibeNow)).catch(() => {
                Toast.show(t('vote_failed'), 'triangle-alert');
                Live.refresh().catch(() => {});
            });
        }

        refreshMarker(place, { pop: true });
        setTimeout(() => refreshMarker(place), 700);
        renderDetail();
        renderHotList();
        renderTopList();
        renderPulse();
        Toast.show(place.myVibe ? `${t('toast_voted')} · ${t(meta.labelKey)}` : t('toast_unvoted'), meta.icon);
    }

    // ============================================================
    // Place chat (local demo storage + moderation + rate limit)
    // ============================================================

    const Chat = {
        RATE_MS: 3000,
        MAX_LEN: 200,
        lastSent: 0,
        key: place => KEYS.chatPrefix + place.name,
        cache: new Map(),
        fetchedFor: null,
        load(place) {
            if (liveMode.on) return this.cache.get(place.id) || [];
            const arr = VC.readJSON(this.key(place), []);
            return Array.isArray(arr) ? arr.filter(m => m && typeof m.text === 'string') : [];
        },
        async fetch(place) {
            if (!liveMode.on || !place || !place.id) return;
            this.fetchedFor = place.id;
            try {
                this.cache.set(place.id, await Backend.loadMessages(place.id));
                if (state.current && state.current.id === place.id) this.render(state.current);
            } catch (err) {
                console.warn('[VibeCity] chat', err);
            }
        },
        send(place, raw) {
            const text = String(raw || '').trim().slice(0, this.MAX_LEN);
            if (!text) return false;
            if (liveMode.on && !state.user) { Auth.showRegistration(); return false; }
            const now = Date.now();
            if (now - this.lastSent < this.RATE_MS) {
                Toast.show(t('chat_slow'), 'hourglass');
                return false;
            }
            this.lastSent = now;
            if (liveMode.on) {
                enqueue(() => Backend.sendMessage(place.id, VC.censor(text)))
                    .then(() => this.fetch(place))
                    .catch(err => {
                        const why = Backend.errorText(err);
                        if (why === 'rate_limited') Toast.show(t('chat_slow'), 'hourglass');
                        else if (why === 'forbidden') Auth.showRegistration();
                        else Toast.show(t('chat_failed'), 'triangle-alert');
                    });
                return true;
            }
            const msgs = this.load(place);
            msgs.push({
                user: state.user ? state.user.name : t('feed_you'),
                avatar: state.user ? state.user.avatar : null,
                text: VC.censor(text),
                ts: now
            });
            VC.writeJSON(this.key(place), msgs.slice(-50));
            this.render(place);
            return true;
        },
        render(place) {
            const box = $('#chat-messages');
            if (!box) return;
            const msgs = this.load(place);
            if (!msgs.length) {
                box.innerHTML = `<p class="chat__empty">${escapeHtml(t('chat_empty'))}</p>`;
                return;
            }
            box.innerHTML = msgs.map(m => {
                const avatar = safeUrl(m.avatar) || (typeof m.avatar === 'string' && m.avatar.startsWith('data:image/') ? m.avatar : null);
                return `
                <div class="msg">
                    ${avatar ? `<img class="msg__avatar" src="${escapeHtml(avatar)}" alt="">` : `<span class="msg__avatar msg__avatar--empty">${icon('user')}</span>`}
                    <div class="msg__body">
                        <div class="msg__head"><span class="msg__name">${escapeHtml(m.user || '')}</span><span class="msg__time">${escapeHtml(relativeTime(m.ts))}</span></div>
                        <p class="msg__text">${escapeHtml(m.text)}</p>
                    </div>
                </div>`;
            }).join('');
            box.scrollTop = box.scrollHeight;
        }
    };

    // ============================================================
    // Activity feed
    // ============================================================

    function addFeedItem(item) {
        if (item.type !== 'event') state.feed = state.feed.filter(f => f.type === 'event' || f.place !== item.place);
        state.feed.unshift({ ...item, user: state.user ? state.user.name : null });
        state.feed = state.feed.slice(0, 30);
        persist.feed();
        renderFeed();
    }

    function emptyState(iconName, title, hint = '') {
        return `<div class="empty">${icon(iconName)}<p class="empty__title">${escapeHtml(title)}</p>${hint ? `<p class="empty__hint">${escapeHtml(hint)}</p>` : ''}</div>`;
    }

    function renderFeed() {
        const list = $('#feed');
        if (!state.feed.length) {
            list.innerHTML = `<li>${emptyState('zap-off', t('empty_feed'), t('empty_feed_hint'))}</li>`;
            return;
        }
        list.innerHTML = state.feed.slice(0, 12).map(item => {
            if (item.type === 'event') {
                const url = safeUrl(item.url);
                const inner = `
                    <span class="row-icon row-icon--event">${icon('sparkles')}</span>
                    <span class="list-row__body">
                        <span class="list-row__title"><strong>${escapeHtml(t('feed_new_event'))}:</strong> ${escapeHtml(item.title || '')}</span>
                        <span class="list-row__sub">${escapeHtml(relativeTime(item.ts))}</span>
                    </span>`;
                return `<li>${url
                    ? `<a class="list-row" href="${escapeHtml(url)}" target="_blank" rel="noopener">${inner}</a>`
                    : `<div class="list-row">${inner}</div>`}</li>`;
            }
            const meta = VIBE_META[item.vibe];
            const who = item.user || t(liveMode.on ? 'feed_someone' : 'feed_you');
            return `
                <li><button class="list-row" type="button" data-place="${escapeHtml(item.place)}">
                    <span class="row-icon row-icon--${meta.key}">${icon(meta.icon)}</span>
                    <span class="list-row__body">
                        <span class="list-row__title"><strong>${escapeHtml(who)}</strong> ${escapeHtml(t('feed_in'))} <strong>${escapeHtml(item.place)}</strong></span>
                        <span class="list-row__sub">${escapeHtml(t(meta.labelKey))} · ${escapeHtml(relativeTime(item.ts))}</span>
                    </span>
                </button></li>`;
        }).join('');
    }

    // ============================================================
    // City pulse
    // ============================================================

    function renderPulse() {
        const totalVotes = state.places.reduce((s, p) => s + VC.totalVotes(p), 0);
        const totalFire = state.places.reduce((s, p) => s + (p.fire || 0), 0);
        const vibe = totalVotes ? Math.round(totalFire / totalVotes * 100) : 0;

        $('#pulse-events').textContent = Afisha.loaded ? fmtNumber(Afisha.events.length + state.events.length) : '—';
        $('#pulse-votes').textContent = fmtNumber(totalVotes);
        $('#pulse-vibe').textContent = vibe + '%';
        $('#vibe-bar').style.width = vibe + '%';
        $('#vibe-meter').setAttribute('aria-valuenow', String(vibe));

        const hot = state.places.filter(p => VC.getStatus(p) === 'fire').length;
        const hotEl = $('#hot-count');
        hotEl.hidden = hot === 0;
        hotEl.innerHTML = `${icon('flame')}${hot}`;
    }

    // ============================================================
    // Top list & hot list
    // ============================================================

    const byFire = (a, b) => (b.fire || 0) - (a.fire || 0);

    function renderTopList() {
        const list = $('#top-list');
        const top = state.places.filter(matchesFilter).sort(byFire).slice(0, 5);
        if (!top.length) {
            list.innerHTML = `<li>${emptyState('search-x', t('empty_filter'))}</li>`;
            return;
        }
        list.innerHTML = top.map((p, i) => `
            <li><button class="list-row" type="button" data-place="${escapeHtml(p.name)}">
                <span class="rank rank--${i + 1}">${i + 1}</span>
                <span class="list-row__body">
                    <span class="list-row__title">${escapeHtml(p.name)}</span>
                    <span class="list-row__sub">${escapeHtml(catLabel(p.category))}</span>
                </span>
                <span class="fire-count">${icon('flame')}${fmtNumber(p.fire || 0)}</span>
            </button></li>`).join('');
    }

    function renderHotList() {
        const list = $('#hot-list');
        const hot = state.places.filter(matchesFilter).sort(byFire).slice(0, 8);
        if (!hot.length) {
            list.innerHTML = emptyState('search-x', t('empty_filter'));
            return;
        }
        list.innerHTML = hot.map(p => {
            const meta = categoryMeta(p.category);
            const url = safeUrl(p.image);
            return `
                <button class="hot-card" type="button" data-place="${escapeHtml(p.name)}" style="--cat:${meta.color}">
                    <span class="hot-card__fallback" aria-hidden="true">${icon(meta.icon)}</span>
                    ${url ? `<img class="hot-card__img" src="${escapeHtml(url)}" alt="" loading="lazy" decoding="async">` : ''}
                    <span class="hot-card__shade" aria-hidden="true"></span>
                    <span class="hot-card__body">
                        <span class="hot-card__name">${escapeHtml(p.name)}</span>
                        <span class="hot-card__cat">${escapeHtml(catLabel(p.category))}</span>
                    </span>
                    <span class="hot-card__fire">${icon('flame')}${fmtNumber(p.fire || 0)}</span>
                </button>`;
        }).join('');
    }

    // Broken photos fall back to the category tile; loaded photos fade in
    $('#hot-list').addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);
    $('#hot-list').addEventListener('load', e => { if (e.target.tagName === 'IMG') e.target.classList.add('is-loaded'); }, true);
    $('#events-list').addEventListener('error', e => { if (e.target.tagName === 'IMG') e.target.remove(); }, true);
    $('#events-list').addEventListener('load', e => { if (e.target.tagName === 'IMG') e.target.classList.add('is-loaded'); }, true);

    // One delegated handler for every "open this place" row
    ['#top-list', '#hot-list', '#feed', '#events-list'].forEach(sel => {
        $(sel).addEventListener('click', e => {
            const row = e.target.closest('[data-place]');
            if (!row) return;
            const place = findPlace(row.dataset.place);
            if (place) selectPlace(place);
        });
    });

    // ============================================================
    // Events: local (admin) + live Afisha.uz
    // ============================================================

    const Afisha = {
        events: [],
        updatedAt: null,
        loaded: false,
        failed: false,
        fromCache: false,
        layer: L.layerGroup().addTo(map),

        async load() {
            this.failed = false;
            try {
                const res = await fetch('data/afisha.json', { cache: 'no-cache' });
                if (!res.ok) throw new Error('HTTP ' + res.status);
                const data = await res.json();
                if (!this.apply(data)) throw new Error('Invalid afisha.json');
                this.fromCache = false;
                VC.writeJSON(KEYS.afishaCache, data);
            } catch {
                // Offline or file missing: fall back to the last good copy
                this.fromCache = this.apply(VC.readJSON(KEYS.afishaCache, null));
                this.failed = !this.fromCache;
            }
            this.loaded = true;
            this.pushNewToFeed();
            renderEvents();
            renderPulse();
            this.renderMapMarkers();
        },

        apply(data) {
            if (!data || !Array.isArray(data.events)) return false;
            this.events = data.events
                .filter(e => e && typeof e.title === 'string' && safeUrl(e.url))
                .map(e => ({
                    ...e,
                    published: Number(e.published) || 0,
                    venue: e.venue && VC.isValidCoords(e.venue.coords) ? e.venue : null
                }));
            this.updatedAt = data.updatedAt ? Date.parse(data.updatedAt) : null;
            return true;
        },

        pushNewToFeed() {
            const seenArr = VC.readJSON(KEYS.afishaSeen, []);
            const seen = new Set(Array.isArray(seenArr) ? seenArr : []);
            const firstRun = seen.size === 0;
            const fresh = this.events.filter(e => !seen.has(e.id) && Date.now() - e.published < 48 * 3600000);

            // First visit: don't flood the feed — only the 3 newest
            fresh.slice(0, firstRun ? 3 : fresh.length).forEach(e => {
                state.feed.push({ type: 'event', title: e.title, url: e.url, category: e.category, ts: e.published });
            });
            state.feed.sort((a, b) => b.ts - a.ts);
            state.feed = state.feed.slice(0, 30);
            persist.feed();
            renderFeed();

            if (!firstRun && fresh.length) Notifications.notifyNewEvents(fresh);

            this.events.forEach(e => seen.add(e.id));
            VC.writeJSON(KEYS.afishaSeen, [...seen].slice(-300));
        },

        renderMapMarkers() {
            this.layer.clearLayers();
            // One marker per venue: several events at the same arena must not stack invisibly.
            const byVenue = new Map();
            this.events.filter(e => e.venue).forEach(e => {
                const key = e.venue.coords.join(',');
                if (!byVenue.has(key)) byVenue.set(key, { venue: e.venue, events: [] });
                byVenue.get(key).events.push(e);
            });
            byVenue.forEach(({ venue, events }) => {
                const count = events.length;
                const marker = L.marker(venue.coords, {
                    icon: L.divIcon({
                        html: `<div class="pin pin--event">${icon('sparkles')}${count > 1 ? `<span class="pin__badge">${count}</span>` : ''}</div>`,
                        className: 'pin-wrap',
                        iconSize: [36, 36],
                        iconAnchor: [2, 34], // sits up-right of the venue, so a place pin at the same spot stays visible
                        popupAnchor: [16, -34]
                    }),
                    title: count > 1 ? `${venue.name} · ${count}` : events[0].title,
                    alt: venue.name
                });
                const items = events.map(e => `
                    <li class="popup__event">
                        <a href="${escapeHtml(safeUrl(e.url))}" target="_blank" rel="noopener">${escapeHtml(e.title)}</a>
                    </li>`).join('');
                marker.bindPopup(new SmartPopup({ closeButton: false, maxWidth: 280 }).setContent(`
                    <div class="popup">
                        <p class="popup__title">${escapeHtml(venue.name)}</p>
                        <p class="popup__meta">${icon('sparkles')}${escapeHtml(t('events'))} · ${count}</p>
                        <ul class="popup__events">${items}</ul>
                    </div>`));
                this.layer.addLayer(marker);
            });
        }
    };

    function renderEvents() {
        const list = $('#events-list');
        $('#events-updated').textContent = Afisha.updatedAt ? `${t('events_updated')} ${relativeTime(Afisha.updatedAt)}` : '';
        list.setAttribute('aria-busy', String(!Afisha.loaded));

        const local = state.events.map(e => `
            <button class="list-row list-row--card" type="button" data-place="${escapeHtml(e.name)}">
                <span class="row-icon row-icon--event">${icon('sparkles')}</span>
                <span class="list-row__body">
                    <span class="list-row__title">${escapeHtml(e.name)}</span>
                    <span class="list-row__sub">${escapeHtml(e.originalPlace || catLabel(e.category))} · ${escapeHtml(relativeTime(e.createdAt || e.lastUpdate || Date.now()))}</span>
                </span>
                ${icon('chevron-right', 'list-row__chevron')}
            </button>`).join('');

        let live;
        if (!Afisha.loaded) {
            live = Array.from({ length: 3 }, () => '<div class="event-card event-card--skeleton" aria-hidden="true"></div>').join('');
        } else if (Afisha.failed) {
            live = `<div class="empty">${icon('wifi-off')}<p class="empty__title">${escapeHtml(t('events_error'))}</p>
                <button class="btn btn--secondary btn--small" type="button" data-action="retry-afisha">${escapeHtml(t('retry'))}</button></div>`;
        } else {
            live = Afisha.events.slice(0, 12).map(e => {
                const meta = AFISHA_META[e.category] || AFISHA_META.city;
                const img = safeUrl(e.image);
                return `
                <a class="event-card" href="${escapeHtml(safeUrl(e.url))}" target="_blank" rel="noopener">
                    <span class="event-card__thumb" style="--cat:${meta.color}">
                        ${icon(meta.icon)}
                        ${img ? `<img src="${escapeHtml(img)}" alt="" loading="lazy" decoding="async">` : ''}
                    </span>
                    <span class="event-card__body">
                        <span class="event-card__meta"><span style="color:${meta.color}">${escapeHtml(t(meta.labelKey))}</span> · ${escapeHtml(relativeTime(e.published))}</span>
                        <span class="event-card__title">${escapeHtml(e.title)}</span>
                        ${e.venue ? `<span class="event-card__venue">${icon('map-pin')}${escapeHtml(e.venue.name)}</span>` : ''}
                    </span>
                </a>`;
            }).join('');
            if (Afisha.fromCache) live = `<p class="hint hint--warn">${icon('wifi-off')}${escapeHtml(t('events_cached'))}</p>` + live;
        }

        list.innerHTML = (local || live) ? local + live : emptyState('calendar-x', t('empty_events'));
    }

    $('#events-list').addEventListener('click', e => {
        if (e.target.closest('[data-action="retry-afisha"]')) {
            Afisha.loaded = false;
            renderEvents();
            Afisha.load();
        }
    });

    // ============================================================
    // Weather (Open-Meteo, no key)
    // ============================================================

    const Weather = {
        current: null,
        async load(retry = true) {
            const ctrl = new AbortController();
            const timer = setTimeout(() => ctrl.abort(), 8000);
            try {
                const [lat, lon] = VC.TASHKENT_CENTER;
                const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code&timezone=auto`, { signal: ctrl.signal });
                if (!res.ok) throw new Error('HTTP ' + res.status);
                const data = await res.json();
                if (!data || !data.current || !Number.isFinite(data.current.temperature_2m)) throw new Error('Invalid weather payload');
                this.current = data.current;
                this.render();
            } catch {
                if (retry) setTimeout(() => this.load(false), 30000);
            } finally {
                clearTimeout(timer);
            }
        },
        render() {
            if (!this.current) return;
            const info = VC.weatherInfo(this.current.weather_code);
            const labels = VC.WEATHER_LABELS[state.lang] || VC.WEATHER_LABELS.ru;
            $('#weather-temp').innerHTML = `${icon(info.icon, 'stat__icon')}${Math.round(this.current.temperature_2m)}°`;
            $('#weather-desc').textContent = labels[info.key];
            $('#weather-stat').hidden = false;
        }
    };

    // ============================================================
    // Notifications about new Afisha events (opt-in, browser permission)
    // ============================================================

    const Notifications = {
        supported: () => 'Notification' in window,
        enabled: () => !!(state.user && state.user.notificationsEnabled) && Notifications.supported() && Notification.permission === 'granted',
        async toggle() {
            if (!state.user) return;
            if (state.user.notificationsEnabled) {
                state.user.notificationsEnabled = false;
                persist.user();
                renderProfile();
                Toast.show(t('toast_notif_off'), 'bell-off');
                return;
            }
            if (!this.supported()) { Toast.show(t('notif_unsupported'), 'triangle-alert'); return; }
            let permission = Notification.permission;
            if (permission === 'default') {
                try { permission = await Notification.requestPermission(); } catch { permission = 'denied'; }
            }
            if (permission !== 'granted') { Toast.show(t('notif_denied'), 'bell-off'); renderProfile(); return; }
            state.user.notificationsEnabled = true;
            persist.user();
            renderProfile();
            Toast.show(t('toast_notif_on'), 'bell');
        },
        notifyNewEvents(events) {
            if (!this.enabled()) return;
            try {
                const n = new Notification(t('notif_title'), {
                    body: events.slice(0, 3).map(e => '• ' + e.title).join('\n'),
                    tag: 'vibecity-afisha'
                });
                n.onclick = () => { window.focus(); openSheet('right', 'full'); n.close(); };
            } catch { /* some mobile browsers only allow notifications from a service worker */ }
        }
    };

    // ============================================================
    // Search (combobox with keyboard navigation)
    // ============================================================

    const Search = (() => {
        const input = $('#search');
        const box = $('#search-results');
        let matches = [];
        let active = -1;

        function close() {
            box.classList.remove('is-open');
            box.innerHTML = '';
            input.setAttribute('aria-expanded', 'false');
            input.removeAttribute('aria-activedescendant');
            active = -1;
            matches = [];
        }

        function setActive(i) {
            active = i;
            $$('.search__result', box).forEach((el, idx) => {
                el.classList.toggle('is-active', idx === i);
                el.setAttribute('aria-selected', String(idx === i));
            });
            if (i >= 0) {
                input.setAttribute('aria-activedescendant', 'search-opt-' + i);
                const el = $('#search-opt-' + i);
                if (el) el.scrollIntoView({ block: 'nearest' });
            } else {
                input.removeAttribute('aria-activedescendant');
            }
        }

        function render() {
            if (!matches.length) {
                box.innerHTML = `<div class="search__empty">${escapeHtml(t('empty_search'))}</div>`;
            } else {
                box.innerHTML = matches.map((p, i) => {
                    const meta = categoryMeta(p.category);
                    return `
                    <div class="search__result" id="search-opt-${i}" role="option" aria-selected="false" data-index="${i}">
                        <span class="search__result-icon" style="background:${p.isEvent ? 'var(--purple)' : meta.color}">${icon(p.isEvent ? 'sparkles' : meta.icon)}</span>
                        <span class="search__result-text">
                            <span class="search__result-name">${escapeHtml(p.name)}</span>
                            <span class="search__result-cat">${escapeHtml(p.isEvent ? t('local_event') : catLabel(p.category))}</span>
                        </span>
                        <span class="fire-count">${icon('flame')}${fmtNumber(p.fire || 0)}</span>
                    </div>`;
                }).join('');
            }
            box.classList.add('is-open');
            input.setAttribute('aria-expanded', 'true');
        }

        function search(q) {
            const query = q.trim().toLowerCase();
            if (!query) { close(); return; }
            const score = p => {
                const name = p.name.toLowerCase();
                if (name.startsWith(query)) return 0;
                if (name.includes(query)) return 1;
                if (catLabel(p.category).toLowerCase().includes(query) || (p.category || '').toLowerCase().includes(query)) return 2;
                if ((p.description || '').toLowerCase().includes(query)) return 3;
                return -1;
            };
            matches = allPlaces()
                .map(p => [p, score(p)])
                .filter(([, s]) => s >= 0)
                .sort((a, b) => a[1] - b[1])
                .slice(0, 8)
                .map(([p]) => p);
            active = -1;
            render();
        }

        function pick(place) {
            if (!place) return;
            input.value = place.name;
            close();
            input.blur();
            selectPlace(place);
        }

        input.addEventListener('input', debounce(e => search(e.target.value), 100));
        input.addEventListener('focus', () => { if (input.value.trim()) search(input.value); });
        input.addEventListener('keydown', e => {
            if (e.key === 'ArrowDown' && matches.length) { e.preventDefault(); setActive(Math.min(matches.length - 1, active + 1)); }
            else if (e.key === 'ArrowUp' && matches.length) { e.preventDefault(); setActive(Math.max(0, active - 1)); }
            else if (e.key === 'Enter') { e.preventDefault(); pick(matches[active] || matches[0]); }
            else if (e.key === 'Escape') { if (input.value) input.value = ''; close(); }
        });
        // mousedown keeps focus logic simple (fires before the input blurs)
        box.addEventListener('mousedown', e => {
            const row = e.target.closest('.search__result');
            if (!row) return;
            e.preventDefault();
            pick(matches[Number(row.dataset.index)]);
        });
        document.addEventListener('pointerdown', e => { if (!e.target.closest('.search')) close(); });

        return { close };
    })();

    // ============================================================
    // Filters
    // ============================================================

    $('#filters').addEventListener('click', e => {
        const chip = e.target.closest('.chip');
        if (!chip) return;
        state.filter = chip.dataset.cat;
        $$('.chip').forEach(c => {
            const on = c === chip;
            c.classList.toggle('is-active', on);
            c.setAttribute('aria-pressed', String(on));
        });
        chip.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: REDUCED_MOTION.matches ? 'auto' : 'smooth' });
        renderMarkers();
        renderHotList();
        renderTopList();
    });

    // ============================================================
    // Profile
    // ============================================================

    function renderProfile() {
        const user = state.user;
        if (user) {
            $('#user-name').textContent = user.name;
            $('#user-avatar-big').src = user.avatar;
        }
        const votes = state.myVotes.length;
        const level = VC.getLevelInfo(votes);
        $('#stat-votes').textContent = fmtNumber(votes);
        $('#stat-places').textContent = fmtNumber(new Set(state.myVotes.map(v => v.placeId)).size);
        $('#stat-level').textContent = level.level;
        $('#user-rank').textContent = t(level.rankKey);
        $('#level-fill').style.width = Math.round(level.progress * 100) + '%';
        $('#level-hint').textContent = level.next ? `${votes}/${level.next.min} · ${t('level_hint')}` : t('level_max');
        $('#user-since').textContent = user && user.regDate
            ? `${t('member_since')} ${new Date(user.regDate).toLocaleDateString(LOCALES[state.lang], { day: 'numeric', month: 'long', year: 'numeric' })}`
            : '';
        $('#theme-toggle-profile').setAttribute('aria-checked', String(state.theme === 'dark'));
        $('#notif-toggle-profile').setAttribute('aria-checked', String(Notifications.enabled()));
    }

    function syncAvatars() {
        const src = state.user ? state.user.avatar : DEFAULT_AVATAR;
        $$('.profile-btn__img').forEach(img => { img.src = src; });
    }

    function openProfile() {
        if (!state.user) { Auth.showRegistration(); return; }
        $('#profile-view-mode').hidden = false;
        $('#profile-edit-mode').hidden = true;
        renderProfile();
        Dialog.open($('#profile-overlay'));
    }

    // ---------- Avatar pickers (shared by registration and editing) ----------

    function readAvatarFile(onPicked) {
        const input = $('#avatar-file');
        input.value = '';
        input.onchange = () => {
            const file = input.files && input.files[0];
            if (!file || !file.type.startsWith('image/')) return;
            const reader = new FileReader();
            reader.onerror = () => Toast.show(t('avatar_error'), 'triangle-alert');
            reader.onload = () => {
                const img = new Image();
                img.onerror = () => Toast.show(t('avatar_error'), 'triangle-alert');
                img.onload = () => {
                    // Centre-crop to a 128×128 JPEG so the profile stays small in storage
                    const size = 128;
                    const canvas = document.createElement('canvas');
                    canvas.width = canvas.height = size;
                    const ctx = canvas.getContext('2d');
                    const min = Math.min(img.width, img.height);
                    ctx.drawImage(img, (img.width - min) / 2, (img.height - min) / 2, min, min, 0, 0, size, size);
                    onPicked(canvas.toDataURL('image/jpeg', 0.85));
                };
                img.src = reader.result;
            };
            reader.readAsDataURL(file);
        };
        input.click();
    }

    function mountAvatarPicker(grid, current, onChange) {
        let selected = current || avatarUrl(AVATAR_SEEDS[0]);
        const options = AVATAR_SEEDS.map(avatarUrl);
        if (current && !options.includes(current)) options.unshift(current);

        const paint = () => {
            grid.innerHTML = `
                <button class="avatar-option avatar-option--upload" type="button" data-upload aria-label="${escapeHtml(t('upload_avatar'))}">${icon('camera')}</button>
                ${options.map((url, i) => `
                <button class="avatar-option" type="button" role="radio" aria-checked="${url === selected}" data-url="${escapeHtml(url)}"
                    aria-label="${escapeHtml(t('avatar_n', { n: i + 1 }))}"><img src="${escapeHtml(url)}" alt="" loading="lazy"></button>`).join('')}`;
        };

        grid.onclick = e => {
            if (e.target.closest('[data-upload]')) {
                readAvatarFile(dataUrl => {
                    options.unshift(dataUrl);
                    selected = dataUrl;
                    onChange(selected);
                    paint();
                });
                return;
            }
            const opt = e.target.closest('[data-url]');
            if (!opt) return;
            selected = opt.dataset.url;
            onChange(selected);
            $$('[data-url]', grid).forEach(el => el.setAttribute('aria-checked', String(el === opt)));
        };

        paint();
        onChange(selected);
    }

    // ---------- Edit profile ----------

    let editAvatar = null;

    $('#edit-profile-btn').addEventListener('click', () => {
        if (!state.user) return;
        $('#profile-view-mode').hidden = true;
        $('#profile-edit-mode').hidden = false;
        $('#edit-name').value = state.user.name;
        setFieldError('edit-name', false);
        mountAvatarPicker($('#edit-avatar-grid'), state.user.avatar, url => { editAvatar = url; });
        $('#edit-name').focus();
    });

    $('#cancel-edit-btn').addEventListener('click', () => {
        $('#profile-view-mode').hidden = false;
        $('#profile-edit-mode').hidden = true;
        $('#edit-profile-btn').focus();
    });

    $('#profile-edit-mode').addEventListener('submit', e => {
        e.preventDefault();
        const name = cleanName($('#edit-name').value);
        if (name.length < 2) { setFieldError('edit-name', true); return; }
        state.user.name = name;
        state.user.avatar = editAvatar || state.user.avatar;
        persist.user();
        syncAvatars();
        renderProfile();
        $('#profile-view-mode').hidden = false;
        $('#profile-edit-mode').hidden = true;
        Toast.show(t('toast_name_saved'), 'user-round');
    });

    function cleanName(value) {
        return String(value || '').trim().replace(/\s+/g, ' ').slice(0, 20);
    }

    function setFieldError(id, on) {
        const input = $('#' + id);
        const err = $('#' + id + '-error');
        input.setAttribute('aria-invalid', String(on));
        input.closest('.field').classList.toggle('is-invalid', on);
        if (err) {
            err.hidden = !on;
            if (on) input.setAttribute('aria-describedby', err.id); else input.removeAttribute('aria-describedby');
        }
        if (on) input.focus();
    }

    ['reg-name', 'edit-name'].forEach(id => {
        $('#' + id).addEventListener('input', () => {
            if ($('#' + id).getAttribute('aria-invalid') === 'true') setFieldError(id, false);
        });
    });

    // ============================================================
    // Auth: local profile + Google Identity Services
    // ============================================================

    const GoogleAuth = {
        loading: null,
        initialized: false,

        load() {
            if (this.loading) return this.loading;
            this.loading = new Promise((resolve, reject) => {
                if (window.google && window.google.accounts && window.google.accounts.id) { resolve(); return; }
                const s = document.createElement('script');
                s.src = 'https://accounts.google.com/gsi/client';
                s.async = true;
                s.onload = () => resolve();
                s.onerror = () => reject(new Error('GSI blocked'));
                document.head.appendChild(s);
            });
            return this.loading;
        },

        async mount() {
            const wrap = $('#google-auth');
            // Google Sign-In only works on http(s) origins registered for this client ID
            if (!/^https?:$/.test(location.protocol)) { wrap.hidden = true; return; }
            try {
                await this.load();
            } catch {
                wrap.hidden = true;
                return;
            }
            const gid = window.google && window.google.accounts && window.google.accounts.id;
            if (!gid) { wrap.hidden = true; return; }
            if (!this.initialized) {
                gid.initialize({ client_id: GOOGLE_CLIENT_ID, callback: res => this.onCredential(res) });
                this.initialized = true;
            }
            wrap.hidden = false;
            const container = $('#google-signin-btn');
            container.innerHTML = '';
            gid.renderButton(container, {
                theme: state.theme === 'dark' ? 'filled_black' : 'outline',
                size: 'large',
                shape: 'pill',
                text: 'continue_with',
                width: Math.min(360, Math.max(200, container.clientWidth || 320)),
                locale: state.lang
            });
        },

        decode(credential) {
            const part = String(credential).split('.')[1];
            if (!part) throw new Error('Malformed token');
            const b64 = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=');
            const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
            return JSON.parse(new TextDecoder().decode(bytes));
        },

        onCredential(response) {
            try {
                // Client-only app: the ID token is decoded for display only (name/photo).
                // A backend must verify it before trusting it for anything else.
                const payload = this.decode(response.credential);
                const name = cleanName(payload.name || payload.given_name || '') || 'Google';
                state.user = {
                    name,
                    avatar: safeUrl(payload.picture) || DEFAULT_AVATAR,
                    regDate: Date.now(),
                    authMethod: 'google',
                    notificationsEnabled: false
                };
                persist.user();
                syncAvatars();
                Dialog.close($('#register-overlay'));
                Toast.show(`${t('welcome_short')}, ${payload.given_name || name}!`, 'hand');
            } catch {
                Toast.show(t('google_error'), 'triangle-alert');
            }
        }
    };

    let regAvatar = null;

    const Auth = {
        init() {
            $('#register-form').addEventListener('submit', e => {
                e.preventDefault();
                this.register();
            });
            if (!state.user) this.showRegistration();
            syncAvatars();
        },

        showRegistration() {
            mountAvatarPicker($('#avatar-grid'), null, url => { regAvatar = url; });
            $('#reg-name').value = '';
            setFieldError('reg-name', false);
            Dialog.open($('#register-overlay'));
            GoogleAuth.mount();
        },

        register() {
            const name = cleanName($('#reg-name').value);
            if (name.length < 2) { setFieldError('reg-name', true); return; }
            state.user = { name, avatar: regAvatar || DEFAULT_AVATAR, regDate: Date.now(), notificationsEnabled: false };
            persist.user();
            syncAvatars();
            Dialog.close($('#register-overlay'));
            Toast.show(`${t('hello')}, ${name}!`, 'hand');
        },

        async logout() {
            const ok = await Dialog.confirm({ title: t('logout_confirm'), text: t('logout_text'), okLabel: t('logout') });
            if (!ok) return;
            if (state.user && state.user.authMethod === 'google' && window.google && google.accounts && google.accounts.id) {
                google.accounts.id.disableAutoSelect();
            }
            // Vote counts stay (they are the city's data); personal markers and history go
            state.user = null;
            state.myVotes = [];
            allPlaces().forEach(p => { p.myVibe = null; });
            persist.user();
            persist.myVotes();
            persist.places();
            persist.events();
            if (state.current) renderDetail();
            syncAvatars();
            Dialog.close($('#profile-overlay'));
            Toast.show(t('logged_out'), 'hand');
            setTimeout(() => this.showRegistration(), 280);
        }
    };

    // ============================================================
    // Metro: schematic built from real coordinates + map labels
    // ============================================================

    const MetroMap = (() => {
        const W = 1000;
        const PAD = { x: 120, y: 40 };
        const allStations = METRO_LINES.flatMap(l => l.stations);
        // Geographic layout with a radial "fisheye" around the centre: the
        // dense interchange core gets room for labels, the outskirts stay compact.
        const centre = VC.TASHKENT_CENTER;
        const kx = Math.cos(centre[0] * Math.PI / 180);
        const raw = allStations.map(s => [(s[2] - centre[1]) * kx, centre[0] - s[1]]);
        const maxR = Math.max(...raw.map(([x, y]) => Math.hypot(x, y)));
        const warp = ([x, y]) => {
            const r = Math.hypot(x, y);
            if (!r) return [0, 0];
            const k = maxR * Math.pow(r / maxR, 0.6) / r;
            return [x * k, y * k];
        };
        const warped = raw.map(warp);
        const minX = Math.min(...warped.map(p => p[0])), maxX = Math.max(...warped.map(p => p[0]));
        const minY = Math.min(...warped.map(p => p[1])), maxY = Math.max(...warped.map(p => p[1]));
        const scale = (W - PAD.x * 2) / (maxX - minX);
        const H = Math.round((maxY - minY) * scale + PAD.y * 2);
        const project = (lat, lng) => {
            const [x, y] = warp([(lng - centre[1]) * kx, centre[0] - lat]);
            return [+(PAD.x + (x - minX) * scale).toFixed(1), +(PAD.y + (y - minY) * scale).toFixed(1)];
        };
        const stationByName = new Map();
        METRO_LINES.forEach(line => line.stations.forEach(s => stationByName.set(s[0], { line, s })));

        function labelAttrs(x, y, side) {
            switch (side) {
                case 'l': return { x: x - 12, y: y + 4, anchor: 'end' };
                case 't': return { x, y: y - 12, anchor: 'middle' };
                case 'b': return { x, y: y + 20, anchor: 'middle' };
                default: return { x: x + 12, y: y + 4, anchor: 'start' };
            }
        }

        function render() {
            const container = $('#metro-map-svg-container');
            const transfers = METRO_TRANSFERS.map(([a, b]) => {
                const A = stationByName.get(a), B = stationByName.get(b);
                if (!A || !B) return '';
                const [x1, y1] = project(A.s[1], A.s[2]);
                const [x2, y2] = project(B.s[1], B.s[2]);
                return `<line class="metro__transfer" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
            }).join('');

            const lines = METRO_LINES.map(line => {
                const pts = line.stations.map(s => project(s[1], s[2]).join(',')).join(' ');
                return `<polyline class="metro__line" points="${pts}" stroke="${line.color}"/>`;
            }).join('');

            const stations = METRO_LINES.map(line => line.stations.map(s => {
                const [x, y] = project(s[1], s[2]);
                const l = labelAttrs(x, y, s[3]);
                return `
                    <g class="metro__station" role="button" tabindex="0" data-name="${escapeHtml(s[0])}"
                        aria-label="${escapeHtml(s[0])} — ${escapeHtml(line.name[state.lang] || line.name.en)}">
                        <circle cx="${x}" cy="${y}" r="13" class="metro__hit"/>
                        <circle cx="${x}" cy="${y}" r="5.5" class="metro__dot" stroke="${line.color}"/>
                        <text x="${l.x}" y="${l.y}" text-anchor="${l.anchor}" class="metro__label">${escapeHtml(s[0])}</text>
                    </g>`;
            }).join('')).join('');

            container.innerHTML = `
                <svg viewBox="0 0 ${W} ${H}" class="metro__svg" role="img" aria-label="${escapeHtml(t('metro_map'))}">
                    ${transfers}${lines}${stations}
                </svg>`;

            $('#metro-legend').innerHTML = METRO_LINES.map(line =>
                `<li><span class="metro-legend__swatch" style="background:${line.color}"></span>${escapeHtml(line.name[state.lang] || line.name.en)}</li>`).join('');
        }

        function goTo(name) {
            const entry = stationByName.get(name);
            if (!entry) return;
            const coords = [entry.s[1], entry.s[2]];
            Dialog.close($('#metro-overlay'));
            if (isCompact()) closeSheets();
            flyToVisible(coords, 16);
            new SmartPopup({ closeButton: false })
                .setLatLng(coords)
                .setContent(`<div class="popup"><p class="popup__title">${escapeHtml(name)}</p><p class="popup__meta">${icon('tram-front')}${escapeHtml(t('metro_station'))} · ${escapeHtml(entry.line.name[state.lang] || entry.line.name.en)}</p></div>`)
                .openOn(map);
        }

        const container = $('#metro-map-svg-container');
        container.addEventListener('click', e => {
            const st = e.target.closest('.metro__station');
            if (st) goTo(st.dataset.name);
        });
        container.addEventListener('keydown', e => {
            const st = e.target.closest('.metro__station');
            if (st && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); goTo(st.dataset.name); }
        });

        // Station dots on the map (labels appear when zoomed in)
        const layer = L.layerGroup();
        map.createPane('metroPane').style.zIndex = 450;
        const seen = new Set();
        METRO_LINES.forEach(line => line.stations.forEach(s => {
            if (seen.has(s[0])) return;
            seen.add(s[0]);
            L.marker([s[1], s[2]], {
                pane: 'metroPane',
                interactive: false,
                keyboard: false,
                icon: L.divIcon({
                    className: 'metro-pin',
                    html: `<span class="metro-pin__dot" style="--line:${line.color}"></span><span class="metro-pin__label">${escapeHtml(s[0])}</span>`,
                    iconSize: [0, 0],
                    iconAnchor: [0, 0]
                })
            }).addTo(layer);
        }));

        function syncZoom() {
            const z = map.getZoom();
            if (z >= 13) { if (!map.hasLayer(layer)) layer.addTo(map); }
            else if (map.hasLayer(layer)) map.removeLayer(layer);
            map.getContainer().classList.toggle('show-metro-labels', z >= 15);
        }
        map.on('zoomend', syncZoom);
        syncZoom();

        return { render, open() { render(); Dialog.open($('#metro-overlay')); } };
    })();

    // ============================================================
    // Render everything that depends on data or language
    // ============================================================

    function renderAll() {
        renderMarkers();
        renderPulse();
        renderTopList();
        renderHotList();
        renderFeed();
        renderEvents();
    }

    // ============================================================
    // Wiring
    // ============================================================

    $$('.js-theme-toggle').forEach(b => b.addEventListener('click', toggleTheme));
    $('#theme-toggle-profile').addEventListener('click', toggleTheme);
    $('#notif-toggle-profile').addEventListener('click', () => Notifications.toggle());
    $$('.js-lang-btn').forEach(b => b.addEventListener('click', () => setLang(b.dataset.lang)));
    $$('.js-profile-btn').forEach(b => b.addEventListener('click', openProfile));
    $$('.js-metro-btn').forEach(b => b.addEventListener('click', () => MetroMap.open()));
    $$('.js-locate-btn').forEach(b => b.addEventListener('click', locate));
    $('#profile-close-btn').addEventListener('click', () => Dialog.close($('#profile-overlay')));
    $('#metro-close-btn').addEventListener('click', () => Dialog.close($('#metro-overlay')));
    $('#logout-btn').addEventListener('click', () => Auth.logout());
    $('#back-btn').addEventListener('click', () => {
        showDefaultView();
        if (isCompact()) setSheet(panels.right, 'full');
    });
    $('#toggle-left').addEventListener('click', () => toggleDesktopPanel('left'));
    $('#toggle-right').addEventListener('click', () => toggleDesktopPanel('right'));

    $$('.tab').forEach(tab => tab.addEventListener('click', () => {
        const which = tab.dataset.tab;
        if (which === 'map') { closeSheets(); return; }
        if (which === 'pulse') {
            if (panels.left.dataset.sheet === 'full') closeSheets(); else openSheet('left', 'full');
            return;
        }
        if (state.current) showDefaultView();
        if (panels.right.dataset.sheet === 'full') closeSheets(); else openSheet('right', 'full');
    }));

    Object.values(panels).forEach(attachSheetDrag);

    // Tap on empty map: desktop returns to the list, compact closes sheets
    map.on('click', () => {
        Search.close();
        if (isCompact()) {
            if (state.current) showDefaultView();
            closeSheets();
        } else if (state.current) {
            showDefaultView();
        }
    });

    // Escape with no dialog open: leave the place detail
    document.addEventListener('keydown', e => {
        if (e.key !== 'Escape' || document.querySelector('.overlay.is-open')) return;
        if (document.activeElement === $('#search')) return;
        if (state.current) {
            showDefaultView();
            if (isCompact()) closeSheets();
        }
    });

    // Cross-tab sync (admin panel, another map tab)
    window.addEventListener('storage', e => {
        if (liveMode.on && (e.key === KEYS.places || e.key === KEYS.events || e.key === KEYS.myVotes
            || (e.key && e.key.startsWith(KEYS.chatPrefix)))) return;
        if (e.key === KEYS.places || e.key === KEYS.events) {
            const currentName = state.current && state.current.name;
            const currentIsEvent = state.current && state.current.isEvent;
            state.places = VC.Store.loadPlaces();
            state.events = VC.Store.loadEvents();
            renderAll();
            if (currentName) {
                const fresh = currentIsEvent ? state.events.find(p => p.name === currentName) : state.places.find(p => p.name === currentName);
                if (fresh) { state.current = fresh; renderDetail(); refreshMarker(fresh); }
                else showDefaultView();
            }
            Toast.show(t('toast_update'), 'refresh-cw');
        } else if (e.key === KEYS.user) {
            state.user = loadUser();
            syncAvatars();
            if (!state.user && !Dialog.isOpen($('#register-overlay'))) Auth.showRegistration();
        } else if (e.key === KEYS.myVotes) {
            state.myVotes = loadMyVotes();
        } else if (e.key === KEYS.theme && (e.newValue === 'dark' || e.newValue === 'light')) {
            applyTheme(e.newValue);
        } else if (e.key && state.current && e.key === Chat.key(state.current)) {
            Chat.render(state.current);
        }
    });

    // Public hook kept for compatibility: create a local event from a Telegram post
    window.parseTelegramPost = function (text) {
        const [found] = VC.findPlacesInText(text, state.places);
        if (!found) return null;
        const event = VC.createEvent({
            place: found,
            title: VC.extractEventTitle(text) || found.name,
            description: text
        });
        if (liveMode.on) {
            Backend.addEvent(event, found.id)
                .then(() => Live.refresh())
                .then(() => Toast.show(t('toast_update'), 'sparkles'))
                .catch(err => Toast.show(Backend.errorText(err) === 'forbidden' ? t('no_rights') : t('action_failed'), 'triangle-alert'));
            return event;
        }
        state.events.push(event);
        persist.events();
        renderAll();
        Toast.show(t('toast_update'), 'sparkles');
        return event;
    };

    // Keep relative times fresh, expire local events, refresh live data
    setInterval(() => {
        const before = state.events.length;
        state.events = state.events.filter(e => !e.expiresAt || e.expiresAt > Date.now());
        if (state.events.length !== before) { persist.events(); renderMarkers(); }
        renderFeed();
        renderEvents();
        renderPulse();
    }, 60000);
    setInterval(() => { Weather.load(false); Afisha.load(); }, 30 * 60000);

    // ============================================================
    // Init
    // ============================================================

    const Live = {
        refreshTimer: null,

        async start() {
            if (!Backend || !Backend.configured) return false;
            try {
                await Backend.connect();
                liveMode.on = true;
                await this.refresh();
                await this.syncProfile();
                Backend.subscribe((table, payload) => this.onChange(table, payload));
                document.addEventListener('visibilitychange', () => {
                    if (document.visibilityState === 'visible') this.scheduleRefresh();
                });
                return true;
            } catch (err) {
                console.warn('[VibeCity] live data unavailable, using this device', err);
                liveMode.on = false;
                return false;
            }
        },

        async refresh() {
            const [{ places, events }, myVotes, feed] = await Promise.all([
                Backend.loadPlaces(), Backend.loadMyVotes(), Backend.loadFeed()
            ]);
            const all = [...places, ...events];
            const mine = new Map(myVotes.map(v => [v.placeId, v]));
            all.forEach(p => { p.myVibe = mine.has(p.id) ? mine.get(p.id).vibe : null; });
            const nameById = new Map(all.map(p => [p.id, p.name]));

            state.places = places;
            state.events = events;
            state.myVotes = myVotes
                .map(v => ({ placeId: nameById.get(v.placeId), vibe: v.vibe, ts: v.ts }))
                .filter(v => v.placeId);

            // Latest vote per place from everyone + local afisha notices
            const seen = new Set();
            const votes = feed.filter(i => !seen.has(i.place) && seen.add(i.place));
            state.feed = [...votes, ...state.feed.filter(f => f.type === 'event')]
                .sort((a, b) => b.ts - a.ts).slice(0, 30);

            if (state.current) {
                const fresh = all.find(p => p.id === state.current.id);
                if (fresh) state.current = fresh; else showDefaultView();
            }
            renderAll();
            if (state.current) renderDetail();
        },

        scheduleRefresh() {
            clearTimeout(this.refreshTimer);
            this.refreshTimer = setTimeout(() => this.refresh().catch(err => console.warn('[VibeCity] refresh', err)), 400);
        },

        onChange(table, payload) {
            if (table === 'messages') {
                const row = payload.new && payload.new.place_id ? payload.new : payload.old || {};
                if (state.current && (!row.place_id || row.place_id === state.current.id)) Chat.fetch(state.current);
                return;
            }
            this.scheduleRefresh();
        },

        // The server profile wins; a profile made before the database existed is uploaded once
        async syncProfile() {
            const profile = await Backend.loadProfile();
            if (profile) {
                state.user = {
                    ...(state.user || {}),
                    name: profile.name,
                    avatar: profile.avatar || DEFAULT_AVATAR,
                    regDate: Date.parse(profile.created_at) || Date.now(),
                    notificationsEnabled: !!(state.user && state.user.notificationsEnabled)
                };
                VC.writeJSON(KEYS.user, state.user);
                syncAvatars();
                if (Dialog.isOpen($('#register-overlay'))) Dialog.close($('#register-overlay'));
            } else if (state.user) {
                persist.user();
            }
        }
    };

    function openSharedPlace(name) {
        if (!name) return;
        const place = findPlace(name);
        if (place) setTimeout(() => selectPlace(place), 250);
        else { updateUrl(null); Toast.show(t('place_not_found'), 'search'); }
    }

    function init() {
        const sharedPlace = new URLSearchParams(window.location.search).get('place');
        applyTheme(state.theme);
        applyTranslations();
        hydrateStaticIcons();
        syncPanelAccessibility();
        syncTabs();
        const local = { places: state.places, events: state.events, feed: state.feed, myVotes: state.myVotes };
        if (Backend && Backend.configured) {
            // Shared data replaces this browser's copy once it arrives
            state.places = [];
            state.events = [];
            state.myVotes = [];
            state.feed = state.feed.filter(f => f.type === 'event');
        }
        renderAll();
        Auth.init();
        Weather.load();
        Afisha.load();
        if (!Backend || !Backend.configured) { openSharedPlace(sharedPlace); return; }
        Live.start().then(ok => {
            if (!ok) {
                Object.assign(state, local);
                renderAll();
                Toast.show(t('live_offline'), 'wifi-off');
            }
            openSharedPlace(sharedPlace);
        });
    }

    init();
})();
