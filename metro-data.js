/* ============================================================
   VibeCity — Tashkent Metro
   Station order and coordinates from OpenStreetMap route relations
   (data © OpenStreetMap contributors, ODbL), checked December 2026.
   Each station: [name, lat, lng, labelSide?]  labelSide: r | l | t | b
   ============================================================ */

(function (root) {
    'use strict';

    const METRO_LINES = [
        {
            id: 'chilonzor',
            color: '#E5332A',
            name: { ru: 'Чиланзарская линия', en: 'Chilonzor line', uz: 'Chilonzor yoʻli' },
            stations: [
                ['Buyuk Ipak Yoʻli', 41.3261, 69.3286, 't'],
                ['Pushkin', 41.3219, 69.3111, 't'],
                ['Hamid Olimjon', 41.3182, 69.2957, 't'],
                ['Amir Temur xiyoboni', 41.3127, 69.2833, 'b'],
                ['Mustaqillik maydoni', 41.3149, 69.2711, 't'],
                ['Paxtakor', 41.3178, 69.2551, 'b'],
                ['Xalqlar doʻstligi', 41.3119, 69.2431, 'l'],
                ['Milliy bogʻ', 41.3034, 69.2357, 'l'],
                ['Novza', 41.2919, 69.2236, 'l'],
                ['Mirzo Ulugʻbek', 41.2820, 69.2126, 'l'],
                ['Chilonzor', 41.2744, 69.2050, 'l'],
                ['Olmazor', 41.2567, 69.1961, 'l'],
                ['Choshtepa', 41.2382, 69.1960, 'l'],
                ['Oʻzgarish', 41.2273, 69.2040, 'l'],
                ['Sergeli', 41.2211, 69.2086, 'l'],
                ['Yangihayot', 41.2135, 69.2140, 'l'],
                ['Chinor', 41.2067, 69.2190, 'l']
            ]
        },
        {
            id: 'uzbekiston',
            color: '#1E7FE0',
            name: { ru: 'Узбекистанская линия', en: 'Oʻzbekiston line', uz: 'Oʻzbekiston yoʻli' },
            stations: [
                ['Beruniy', 41.3446, 69.2062, 'r'],
                ['Tinchlik', 41.3323, 69.2191, 'r'],
                ['Chorsu', 41.3259, 69.2368, 'b'],
                ['Gʻafur Gʻulom', 41.3279, 69.2458, 't'],
                ['Alisher Navoiy', 41.3189, 69.2543, 'l'],
                ['Oʻzbekiston', 41.3119, 69.2534, 'r'],
                ['Kosmonavtlar', 41.3052, 69.2647, 'r'],
                ['Oybek', 41.2980, 69.2741, 'l'],
                ['Toshkent', 41.2933, 69.2877, 'b'],
                ['Mashinasozlar', 41.2990, 69.3051, 't'],
                ['Doʻstlik', 41.2936, 69.3222, 'l']
            ]
        },
        {
            id: 'yunusobod',
            color: '#2EA44F',
            name: { ru: 'Юнусабадская линия', en: 'Yunusobod line', uz: 'Yunusobod yoʻli' },
            stations: [
                ['Turkiston', 41.3775, 69.2960, 'r'],
                ['Yunusobod', 41.3668, 69.2923, 'r'],
                ['Shahriston', 41.3531, 69.2881, 'r'],
                ['Bodomzor', 41.3372, 69.2846, 'r'],
                ['Minor', 41.3269, 69.2834, 'r'],
                ['Abdulla Qodiriy', 41.3202, 69.2818, 'r'],
                ['Yunus Rajabiy', 41.3139, 69.2835, 'r'],
                ['Mingoʻrik', 41.2997, 69.2744, 'r']
            ]
        },
        {
            id: 'halqa',
            color: '#9B51E0',
            name: { ru: 'Кольцевая линия', en: 'Circle line', uz: 'Halqa yoʻli' },
            stations: [
                ['Texnopark', 41.2946, 69.3232, 'r'],
                ['Yashnobod', 41.2976, 69.3498, 't'],
                ['Tuzel', 41.2920, 69.3562, 'r'],
                ['Olmos', 41.2817, 69.3603, 'r'],
                ['Rohat', 41.2653, 69.3648, 'r'],
                ['Yangiobod', 41.2565, 69.3587, 'r'],
                ['Qoʻyliq', 41.2375, 69.3270, 'b'],
                ['Matonat', 41.2445, 69.3083, 't'],
                ['Qiyot', 41.2445, 69.2997, 'b'],
                ['Tolariq', 41.2445, 69.2850, 't'],
                ['Xonobod', 41.2300, 69.2704, 'b'],
                ['Quruvchilar', 41.2216, 69.2605, 't'],
                ['Turon', 41.2107, 69.2342, 'b'],
                ['Qipchoq', 41.2054, 69.2214, 'b']
            ]
        }
    ];

    // Interchanges (walking transfers between lines)
    const METRO_TRANSFERS = [
        ['Paxtakor', 'Alisher Navoiy'],
        ['Amir Temur xiyoboni', 'Yunus Rajabiy'],
        ['Oybek', 'Mingoʻrik'],
        ['Doʻstlik', 'Texnopark'],
        ['Chinor', 'Qipchoq']
    ];

    const api = { METRO_LINES, METRO_TRANSFERS };
    root.VC_METRO = api;
    if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
