/* ============================================================
   VibeCity — admin panel
   Data lives in this browser's localStorage (shared with the map via shared.js).
   PINs only gate the UI on this device; they are not a security boundary.
   ============================================================ */
(() => {
    'use strict';

    const VC = window.VC;
    const $ = sel => document.querySelector(sel);

    // Access levels: owner — everything; editor — add/edit places and launch events.
    const ADMIN_PINS = { '1234': 'owner', '7777': 'editor' };
    const SESSION_KEY = 'vibecity_admin';
    const MAX_ATTEMPTS = 5;
    const LOCKOUT_MS = 30000;

    const STATUS_META = {
        fire: { label: 'Огонь', icon: 'flame' },
        mid: { label: 'Норм', icon: 'meh' },
        dead: { label: 'Глухо', icon: 'skull' }
    };
    const ERROR_TEXT = {
        required: 'Обязательное поле',
        too_long: 'Слишком длинное название',
        duplicate: 'Место с таким названием уже есть',
        out_of_bounds: 'Точка за пределами Ташкента',
        invalid_url: 'Нужна ссылка http(s)://'
    };

    let role = null;
    let places = [];
    let events = [];
    let editingName = null;
    let parseMatches = [];
    let parseText = '';

    // ---------- helpers ----------

    const iconCache = new Map();
    function icon(name, cls = '') {
        const key = `${name}|${cls}`;
        if (iconCache.has(key)) return iconCache.get(key);
        let html = '';
        const lib = window.lucide;
        const pascal = name.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase());
        if (lib && lib.icons && lib.icons[pascal]) {
            const el = lib.createElement(lib.icons[pascal]);
            el.setAttribute('aria-hidden', 'true');
            el.setAttribute('class', `lucide lucide-${name}${cls ? ' ' + cls : ''}`);
            html = el.outerHTML;
        }
        iconCache.set(key, html);
        return html;
    }

    function hydrateIcons() {
        if (window.lucide && window.lucide.createIcons) window.lucide.createIcons({ attrs: { 'aria-hidden': 'true' } });
    }

    const esc = VC.escapeHtml;
    const isOwner = () => role === 'owner';

    let toastTimer;
    function toast(msg, iconName = 'check') {
        const el = $('#toast');
        el.innerHTML = `${icon(iconName)}<span>${esc(msg)}</span>`;
        el.classList.add('is-show');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => el.classList.remove('is-show'), 2600);
    }

    function fmtDate(ts) {
        return new Date(ts).toLocaleString('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
    }

    // Always start a mutation from the freshest stored data, so votes cast on the
    // map in another tab are never overwritten by a stale copy held here.
    function reload() {
        places = VC.Store.loadPlaces();
        events = VC.Store.loadEvents();
    }

    function commitPlaces(mutator) {
        reload();
        const result = mutator(places);
        VC.Store.savePlaces(places);
        renderAll();
        return result;
    }

    function commitEvents(mutator) {
        reload();
        const result = mutator(events);
        VC.Store.saveEvents(events);
        renderAll();
        return result;
    }

    // ---------- confirm modal ----------

    const Confirm = (() => {
        const modal = $('#confirm-modal');
        let resolver = null;
        let lastFocus = null;
        function close(result) {
            modal.hidden = true;
            if (resolver) resolver(result);
            resolver = null;
            if (lastFocus) lastFocus.focus();
        }
        $('#confirm-yes').addEventListener('click', () => close(true));
        $('#confirm-no').addEventListener('click', () => close(false));
        modal.addEventListener('click', e => { if (e.target === modal) close(false); });
        modal.addEventListener('keydown', e => {
            if (e.key === 'Escape') { e.preventDefault(); close(false); }
            if (e.key === 'Tab') {
                const a = $('#confirm-no'), b = $('#confirm-yes');
                if (e.shiftKey && document.activeElement === a) { e.preventDefault(); b.focus(); }
                else if (!e.shiftKey && document.activeElement === b) { e.preventDefault(); a.focus(); }
            }
        });
        return {
            ask(title, text, okLabel = 'Удалить') {
                lastFocus = document.activeElement;
                $('#confirm-title').textContent = title;
                $('#confirm-text').textContent = text;
                $('#confirm-yes').textContent = okLabel;
                modal.hidden = false;
                $('#confirm-no').focus();
                return new Promise(resolve => { resolver = resolve; });
            }
        };
    })();

    // ---------- auth ----------

    function initAuth() {
        const saved = sessionStorage.getItem(SESSION_KEY);
        if (saved === 'owner' || saved === 'editor') {
            enter(saved);
            return;
        }
        const form = $('#pin-form');
        const input = $('#pin-input');
        const error = $('#pin-error');
        let attempts = 0;
        let lockedUntil = 0;

        input.addEventListener('input', () => {
            input.value = input.value.replace(/\D/g, '').slice(0, 4);
            input.classList.remove('is-invalid');
            error.textContent = '';
        });

        form.addEventListener('submit', e => {
            e.preventDefault();
            const now = Date.now();
            if (now < lockedUntil) {
                error.textContent = `Слишком много попыток. Подождите ${Math.ceil((lockedUntil - now) / 1000)} с.`;
                return;
            }
            const found = ADMIN_PINS[input.value];
            if (found) {
                sessionStorage.setItem(SESSION_KEY, found);
                enter(found);
                return;
            }
            attempts += 1;
            if (attempts >= MAX_ATTEMPTS) {
                attempts = 0;
                lockedUntil = now + LOCKOUT_MS;
                error.textContent = 'Слишком много попыток. Подождите 30 с.';
            } else {
                error.textContent = input.value.length < 4 ? 'Введите 4 цифры' : 'Неверный PIN';
            }
            input.classList.add('is-invalid');
            input.value = '';
            input.focus();
        });
        input.focus();
    }

    function enter(newRole) {
        role = newRole;
        document.body.classList.add(`role-${role}`);
        $('#role-badge').textContent = role === 'owner' ? 'OWNER' : 'EDITOR';
        $('#lock-screen').hidden = true;
        $('#admin-app').hidden = false;
        initAdmin();
    }

    // ---------- navigation ----------

    const maps = {};

    function switchTab(tab) {
        document.querySelectorAll('.tab').forEach(s => { s.hidden = s.id !== `tab-${tab}`; });
        document.querySelectorAll('.nav-item[data-tab]').forEach(b => {
            const active = b.dataset.tab === tab;
            b.classList.toggle('is-active', active);
            if (active) b.setAttribute('aria-current', 'page');
            else b.removeAttribute('aria-current');
        });
        // Leaflet measures its container; maps created/updated while hidden need a resize.
        requestAnimationFrame(() => {
            if (tab === 'dashboard' && maps.overview) {
                maps.overview.invalidateSize();
                fitOverview();
            }
            if (tab === 'place-form' && maps.picker) {
                maps.picker.invalidateSize();
                syncPickerFromInputs(true);
            }
        });
        if (tab === 'place-form' && !editingName) $('#f-name').focus({ preventScroll: true });
        $('.content').scrollTop = 0;
        window.scrollTo(0, 0);
    }

    // ---------- maps ----------

    function makeMap(id) {
        const map = L.map(id, { zoomControl: true, attributionControl: true, minZoom: 10, maxZoom: VC.TILES.options.maxZoom })
            .setView(VC.TASHKENT_CENTER, 12);
        map.attributionControl.setPrefix(false);
        map._vcBase = VC.createBasemap(L, document.documentElement.dataset.theme).addTo(map);
        return map;
    }

    function setMapsTheme(theme) {
        [maps.overview, maps.picker].filter(Boolean).forEach(map => {
            map.removeLayer(map._vcBase);
            map._vcBase = VC.createBasemap(L, theme).addTo(map);
        });
    }

    const STATUS_COLOR = { fire: '#FF9F0A', mid: '#0A84FF', dead: '#8E8E93', event: '#BF5AF2' };

    function renderOverviewMap() {
        if (!maps.overview) {
            maps.overview = makeMap('admin-map');
            maps.overviewLayer = L.layerGroup().addTo(maps.overview);
        }
        const layer = maps.overviewLayer;
        layer.clearLayers();
        [...places, ...events].forEach(p => {
            const status = VC.getStatus(p);
            L.circleMarker(p.coords, {
                radius: Math.min(5 + Math.sqrt(p.fire) * 2, 16),
                fillColor: STATUS_COLOR[status] || STATUS_COLOR.mid,
                fillOpacity: 0.85,
                color: '#fff',
                weight: 1.5
            }).bindPopup(`<strong>${esc(p.name)}</strong><br>${icon('flame')} ${p.fire} · ${esc(p.isEvent ? 'Ивент' : (p.category || ''))}`)
                .addTo(layer);
        });
    }

    function fitOverview() {
        const pts = places.map(p => p.coords);
        if (pts.length > 1) maps.overview.fitBounds(pts, { padding: [24, 24], maxZoom: 14 });
    }

    function initPicker() {
        maps.picker = makeMap('picker-map');
        maps.pickerMarker = L.marker(VC.TASHKENT_CENTER, { draggable: true, keyboard: false }).addTo(maps.picker);
        const setInputs = ({ lat, lng }) => {
            $('#f-lat').value = lat.toFixed(6);
            $('#f-lng').value = lng.toFixed(6);
            clearFieldError('f-lat');
            clearFieldError('f-lng');
        };
        maps.picker.on('click', e => { maps.pickerMarker.setLatLng(e.latlng); setInputs(e.latlng); });
        maps.pickerMarker.on('dragend', () => setInputs(maps.pickerMarker.getLatLng()));
        ['f-lat', 'f-lng'].forEach(id => $(`#${id}`).addEventListener('change', () => syncPickerFromInputs(true)));
    }

    function syncPickerFromInputs(pan) {
        if (!maps.picker) return;
        const lat = Number($('#f-lat').value.replace(',', '.'));
        const lng = Number($('#f-lng').value.replace(',', '.'));
        if (Number.isFinite(lat) && Number.isFinite(lng) && $('#f-lat').value && $('#f-lng').value && VC.inTashkent(lat, lng)) {
            maps.pickerMarker.setLatLng([lat, lng]);
            if (pan) maps.picker.setView([lat, lng], Math.max(maps.picker.getZoom(), 15));
        } else if (pan) {
            maps.pickerMarker.setLatLng(VC.TASHKENT_CENTER);
            maps.picker.setView(VC.TASHKENT_CENTER, 12);
        }
    }

    // ---------- dashboard ----------

    function renderDashboard() {
        $('#stat-places').textContent = places.length;
        $('#stat-fires').textContent = places.reduce((s, p) => s + p.fire, 0);
        $('#stat-events').textContent = events.length;
        const hottest = [...places].sort((a, b) => b.fire - a.fire)[0];
        $('#stat-hottest').textContent = hottest ? hottest.name : '—';
        renderOverviewMap();
    }

    // ---------- places table ----------

    function renderTable() {
        const q = $('#table-search').value.trim().toLowerCase();
        const rows = places
            .filter(p => !q || p.name.toLowerCase().includes(q) || (p.category || '').toLowerCase().includes(q))
            .sort((a, b) => b.fire - a.fire);
        $('#table-count').textContent = q ? `${rows.length} из ${places.length}` : `${places.length}`;

        const tbody = $('#places-tbody');
        if (!rows.length) {
            tbody.innerHTML = `<tr><td colspan="6" class="table__empty">${q ? 'Ничего не найдено' : 'Мест пока нет'}</td></tr>`;
            return;
        }
        tbody.innerHTML = rows.map(p => {
            const status = VC.getStatus(p);
            const meta = STATUS_META[status] || STATUS_META.mid;
            const cat = VC.categoryMeta(p.category);
            return `
                <tr data-name="${esc(p.name)}">
                    <td class="table__name-cell">
                        <span class="table__name">
                            <span class="cat-dot" style="background:${cat.color}">${icon(cat.icon)}</span>
                            <strong>${esc(p.name)}</strong>
                        </span>
                    </td>
                    <td data-label="Категория">${esc(p.category || '—')}</td>
                    <td class="num" data-label="Огонь">${p.fire}</td>
                    <td class="num" data-label="Глухо">${p.dead}</td>
                    <td data-label="Статус"><span class="status status--${status}">${icon(meta.icon)}${meta.label}</span></td>
                    <td class="table__actions">
                        <button type="button" class="icon-action" data-action="edit" aria-label="Редактировать «${esc(p.name)}»" title="Редактировать">${icon('pencil')}</button>
                        <button type="button" class="icon-action icon-action--danger owner-only" data-action="delete" aria-label="Удалить «${esc(p.name)}»" title="Удалить">${icon('trash-2')}</button>
                    </td>
                </tr>`;
        }).join('');
    }

    function onTableClick(e) {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const name = btn.closest('tr').dataset.name;
        if (btn.dataset.action === 'edit') startEdit(name);
        if (btn.dataset.action === 'delete') deletePlace(name);
    }

    async function deletePlace(name) {
        if (!isOwner()) { toast('Удаление доступно только владельцу', 'lock'); return; }
        const ok = await Confirm.ask(`Удалить «${name}»?`, 'Место исчезнет с карты вместе с голосами. Действие нельзя отменить.');
        if (!ok) return;
        const removed = commitPlaces(list => {
            const i = list.findIndex(p => p.name === name);
            return i >= 0 ? list.splice(i, 1)[0] : null;
        });
        if (removed) toast(`«${name}» удалено`, 'trash-2');
        else toast('Место уже удалено в другой вкладке', 'info');
    }

    // ---------- add / edit form ----------

    function setFieldError(id, code) {
        const input = $(`#${id}`);
        const msg = $(`#${id}-error`);
        input.classList.toggle('is-invalid', !!code);
        input.setAttribute('aria-invalid', code ? 'true' : 'false');
        if (msg) msg.textContent = code ? (ERROR_TEXT[code] || code) : '';
    }
    const clearFieldError = id => setFieldError(id, null);

    function fillCategorySelect() {
        $('#f-category').innerHTML = '<option value="">Выберите…</option>' +
            Object.keys(VC.CATEGORIES).map(c => `<option value="${esc(c)}">${esc(c)}</option>`).join('');
    }

    function resetForm() {
        editingName = null;
        $('#place-form').reset();
        ['f-name', 'f-category', 'f-lat', 'f-lng', 'f-image'].forEach(clearFieldError);
        $('#form-title').textContent = 'Новое место';
        $('#form-subtitle').textContent = 'Заполните информацию — место сразу появится на карте';
        $('#form-submit-label').textContent = 'Добавить место';
        syncPickerFromInputs(true);
    }

    function startEdit(name) {
        reload();
        const p = places.find(x => x.name === name);
        if (!p) { toast('Место не найдено — возможно, его удалили', 'info'); renderAll(); return; }
        resetForm();
        editingName = p.name;
        $('#f-name').value = p.name;
        $('#f-category').value = VC.CATEGORIES[p.category] ? p.category : '';
        $('#f-lat').value = p.coords[0];
        $('#f-lng').value = p.coords[1];
        $('#f-desc').value = p.description || '';
        $('#f-image').value = p.image || '';
        $('#form-title').textContent = 'Редактирование';
        $('#form-subtitle').textContent = p.name;
        $('#form-submit-label').textContent = 'Сохранить';
        switchTab('place-form');
    }

    function onPlaceSubmit(e) {
        e.preventDefault();
        reload();
        const input = {
            name: $('#f-name').value,
            category: $('#f-category').value,
            lat: $('#f-lat').value,
            lng: $('#f-lng').value,
            description: $('#f-desc').value,
            image: $('#f-image').value
        };
        const { place, errors } = VC.validatePlaceInput(input, places, editingName);
        ['name', 'category', 'lat', 'lng', 'image'].forEach(f => setFieldError(`f-${f}`, errors && errors[f]));
        if (errors) {
            const first = ['name', 'category', 'lat', 'lng', 'image'].find(f => errors[f]);
            $(`#f-${first}`).focus();
            return;
        }

        if (editingName) {
            const original = editingName;
            const ok = commitPlaces(list => {
                const i = list.findIndex(p => p.name === original);
                if (i < 0) return false;
                // Keep votes and runtime fields; only editorial fields change.
                list[i] = { ...list[i], ...place };
                return true;
            });
            if (!ok) { toast('Место удалили, пока вы его редактировали', 'info'); return; }
            toast(`«${place.name}» сохранено`, 'check');
        } else {
            commitPlaces(list => {
                list.push({ ...place, fire: 0, dead: 0, crying: 0, myVibe: null, lastUpdate: Date.now() });
            });
            toast(`«${place.name}» добавлено`, 'check');
        }
        resetForm();
        switchTab('places');
    }

    // ---------- events ----------

    function fillEventPlaces() {
        const select = $('#ev-place');
        const current = select.value;
        select.innerHTML = '<option value="">Выберите место…</option>' +
            [...places].sort((a, b) => a.name.localeCompare(b.name, 'ru'))
                .map(p => `<option value="${esc(p.name)}">${esc(p.name)} · ${esc(p.category)}</option>`).join('');
        if (places.some(p => p.name === current)) select.value = current;
    }

    function renderEvents() {
        const list = $('#events-list');
        if (!events.length) {
            list.innerHTML = `<li class="list__empty">${icon('calendar-x')}<span>Активных ивентов нет</span></li>`;
            return;
        }
        list.innerHTML = [...events].sort((a, b) => (a.expiresAt || Infinity) - (b.expiresAt || Infinity)).map(ev => `
            <li class="list__row" data-created="${ev.createdAt || 0}" data-name="${esc(ev.name)}">
                <span class="list__icon list__icon--purple">${icon('sparkles')}</span>
                <span class="list__body">
                    <strong>${esc(ev.name)}</strong>
                    <small>${ev.originalPlace ? `${esc(ev.originalPlace)} · ` : ''}${ev.expiresAt ? `до ${esc(fmtDate(ev.expiresAt))}` : 'без срока'}</small>
                </span>
                <button type="button" class="icon-action icon-action--danger owner-only" data-action="remove-event" aria-label="Удалить ивент «${esc(ev.name)}»" title="Удалить">${icon('trash-2')}</button>
            </li>`).join('');
    }

    async function onEventsClick(e) {
        const btn = e.target.closest('[data-action="remove-event"]');
        if (!btn) return;
        if (!isOwner()) { toast('Удаление доступно только владельцу', 'lock'); return; }
        const row = btn.closest('li');
        const created = Number(row.dataset.created);
        const name = row.dataset.name;
        const ok = await Confirm.ask(`Удалить ивент «${name}»?`, 'Он сразу пропадёт с карты.');
        if (!ok) return;
        commitEvents(list => {
            const i = list.findIndex(ev => ev.name === name && (Number(ev.createdAt) || 0) === created);
            if (i >= 0) list.splice(i, 1);
        });
        toast('Ивент удалён', 'trash-2');
    }

    function onEventSubmit(e) {
        e.preventDefault();
        reload();
        const place = places.find(p => p.name === $('#ev-place').value);
        const title = $('#ev-title').value.trim();
        setFieldError('ev-place', place ? null : 'required');
        setFieldError('ev-title', title ? null : 'required');
        if (!place || !title) { (place ? $('#ev-title') : $('#ev-place')).focus(); return; }
        const ev = VC.createEvent({ place, title, description: $('#ev-desc').value, hours: $('#ev-hours').value });
        commitEvents(list => list.push(ev));
        $('#event-form').reset();
        toast(`Ивент «${title}» запущен`, 'sparkles');
    }

    // ---------- Telegram parser ----------

    function onParseSubmit(e) {
        e.preventDefault();
        reload();
        parseText = $('#tg-text').value.trim();
        setFieldError('tg-text', parseText ? null : 'required');
        if (!parseText) return;
        parseMatches = VC.findPlacesInText(parseText, places);
        const title = VC.extractEventTitle(parseText);
        $('#parse-result').hidden = false;
        $('#parse-title').textContent = title ? `«${title}»` : '';
        const out = $('#parse-output');
        if (!parseMatches.length) {
            out.innerHTML = `<li class="list__empty">${icon('search-x')}<span>Совпадений с базой мест нет. Упомяните название места из списка.</span></li>`;
            return;
        }
        out.innerHTML = parseMatches.map((p, i) => `
            <li class="list__row">
                <span class="list__icon" style="background:${VC.categoryMeta(p.category).color}">${icon(VC.categoryMeta(p.category).icon)}</span>
                <span class="list__body">
                    <strong>${esc(p.name)}</strong>
                    <small>${esc(p.category)} · ${icon('flame')} ${p.fire}</small>
                </span>
                <button type="button" class="btn btn--small btn--primary" data-match="${i}">Создать ивент</button>
            </li>`).join('');
    }

    function onParseClick(e) {
        const btn = e.target.closest('[data-match]');
        if (!btn) return;
        const place = parseMatches[Number(btn.dataset.match)];
        if (!place) return;
        const ev = VC.createEvent({ place, title: VC.extractEventTitle(parseText) || place.name, description: parseText });
        commitEvents(list => list.push(ev));
        btn.disabled = true;
        btn.textContent = 'Создан';
        toast(`Ивент для «${place.name}» создан`, 'sparkles');
    }

    // ---------- global actions ----------

    async function resetData() {
        if (!isOwner()) { toast('Сброс доступен только владельцу', 'lock'); return; }
        const ok = await Confirm.ask('Сбросить все данные?', 'Места, голоса и ивенты на этом устройстве вернутся к исходным. Действие нельзя отменить.', 'Сбросить');
        if (!ok) return;
        VC.Store.resetPlaces();
        reload();
        renderAll();
        fitOverview();
        toast('Данные сброшены', 'rotate-ccw');
    }

    function toggleTheme() {
        const next = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
        VC.writeString(VC.KEYS.theme, next);
        VC.applyThemeAttr(next);
        setMapsTheme(next);
    }

    function renderAll() {
        renderDashboard();
        renderTable();
        renderEvents();
        fillEventPlaces();
    }

    function initAdmin() {
        reload();
        fillCategorySelect();

        document.querySelectorAll('.nav-item[data-tab]').forEach(b => b.addEventListener('click', () => {
            if (b.dataset.tab === 'place-form' && editingName) resetForm();
            switchTab(b.dataset.tab);
        }));
        document.querySelectorAll('[data-goto]').forEach(b => b.addEventListener('click', () => { resetForm(); switchTab(b.dataset.goto); }));

        $('#logout-btn').addEventListener('click', () => {
            sessionStorage.removeItem(SESSION_KEY);
            location.reload();
        });
        $('#reset-data-btn').addEventListener('click', resetData);
        $('#theme-btn').addEventListener('click', toggleTheme);

        $('#table-search').addEventListener('input', renderTable);
        $('#places-tbody').addEventListener('click', onTableClick);

        $('#place-form').addEventListener('submit', onPlaceSubmit);
        $('#form-cancel').addEventListener('click', () => { resetForm(); switchTab('places'); });
        ['f-name', 'f-category', 'f-image'].forEach(id => $(`#${id}`).addEventListener('input', () => clearFieldError(id)));

        $('#event-form').addEventListener('submit', onEventSubmit);
        ['ev-place', 'ev-title'].forEach(id => $(`#${id}`).addEventListener('input', () => clearFieldError(id)));
        $('#events-list').addEventListener('click', onEventsClick);

        $('#parse-form').addEventListener('submit', onParseSubmit);
        $('#parse-output').addEventListener('click', onParseClick);

        initPicker();
        renderAll();
        requestAnimationFrame(() => { maps.overview.invalidateSize(); fitOverview(); });

        // Keep in sync with the map app (votes, new events) in other tabs.
        window.addEventListener('storage', e => {
            if (e.key === VC.KEYS.places || e.key === VC.KEYS.events || e.key === null) { reload(); renderAll(); }
            if (e.key === VC.KEYS.theme && (e.newValue === 'light' || e.newValue === 'dark')) {
                VC.applyThemeAttr(e.newValue);
                setMapsTheme(e.newValue);
            }
        });

        // Expire events while the panel stays open.
        setInterval(() => {
            const before = events.length;
            events = VC.Store.loadEvents();
            if (events.length !== before) renderAll();
        }, 60000);
    }

    hydrateIcons();
    initAuth();
})();
