'use strict';

(function () {
    const $ = function (sel, root) { return (root || document).querySelector(sel); };
    const $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }
    function norm(s) {
        return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
    }
    function money(v) {
        return Number(v || 0).toLocaleString('vi-VN') + 'đ';
    }

    const GROUPS = [
        { id: 'salon', navKey: 'navSalon' },
        { id: 'thuongthien', navKey: 'navThuongThien' },
        { id: 'thaiy', navKey: 'navThaiY' },
        { id: 'rizdor', navKey: 'navRizdor' },
        { id: 'mocsa', navKey: 'navMocSa' }
    ];
    const GROUP_IDS = GROUPS.map(function (g) { return g.id; });

    const LANGS = [
        { code: 'vi', label: 'Tiếng Việt' },
        { code: 'en', label: 'English' },
        { code: 'fr', label: 'Français' },
        { code: 'ja', label: '日本語' },
        { code: 'zh', label: '中文' }
    ];

    function emptyMap(defaultVal) {
        const o = {};
        GROUP_IDS.forEach(function (id) { o[id] = typeof defaultVal === 'function' ? defaultVal() : defaultVal; });
        return o;
    }

    const state = {
        slide: 0,
        lang: 'vi', // Mặc định luôn là tiếng Việt khi mở trang
        group: 'salon',
        sub: emptyMap('menu'),
        filter: emptyMap('all'),
        search: emptyMap(''),
        cart: emptyMap(function () { return {}; }),
        orders: emptyMap(null)
    };

    try {
        const savedGroup = localStorage.getItem('order-mock-group');
        if (savedGroup && MENU_MOCK[savedGroup]) state.group = savedGroup;
        localStorage.removeItem('order-mock-lang');
    } catch (e) { /* ignore */ }

    function t(key) {
        return (I18N[state.lang] && I18N[state.lang][key]) || I18N.vi[key] || key;
    }
    // Dịch một giá trị dữ liệu: chuỗi thường hoặc object {vi,en,fr,ja,zh}
    function tx(v) {
        if (v && typeof v === 'object' && !Array.isArray(v)) return v[state.lang] || v.vi || '';
        return v == null ? '' : String(v);
    }
    function catLabel(cat) { return tx(cat.name); }
    function findItem(gid, id) {
        const g = MENU_MOCK[gid];
        let it = (g.items || []).find(function (x) { return x.id === id; });
        if (!it && g.sets) it = (g.sets || []).find(function (x) { return x.id === id; });
        return it || null;
    }
    function optionLabel(op) {
        if (op.minutes != null) return op.minutes + ' ' + t('minute');
        return tx(op.label);
    }

    /* ---------------- Cart line display helpers ---------------- */
    function lineName(gid, line) {
        const item = findItem(gid, line.itemId);
        return item ? tx(item.name) : '';
    }
    function lineVariant(gid, line) {
        const item = findItem(gid, line.itemId);
        if (!item) return '';
        if (line.kind === 'variant' && item.variants) return tx(item.variants[line.opt]);
        if (line.kind === 'option' && item.options) return optionLabel(item.options[line.opt]);
        if (line.kind === 'size' && item.sizes) return tx(item.sizes[line.opt].label);
        return '';
    }
    function lineFullName(gid, line) {
        const v = lineVariant(gid, line);
        return lineName(gid, line) + (v ? ' (' + v + ')' : '');
    }

    /* ---------------- Flags (inline SVG) ---------------- */
    function flagSvg(code) {
        if (code === 'vi') {
            return '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#da251d"/><polygon points="15,4.6 16.5,9.2 21.4,9.2 17.5,12.1 19,16.8 15,14 11,16.8 12.5,12.1 8.6,9.2 13.5,9.2" fill="#ffcd00"/></svg>';
        }
        if (code === 'en') {
            return '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#012169"/><path d="M0,0 L30,20 M30,0 L0,20" stroke="#fff" stroke-width="4"/><path d="M0,0 L30,20 M30,0 L0,20" stroke="#c8102e" stroke-width="2"/><path d="M15,0 V20 M0,10 H30" stroke="#fff" stroke-width="6"/><path d="M15,0 V20 M0,10 H30" stroke="#c8102e" stroke-width="3.5"/></svg>';
        }
        if (code === 'fr') {
            return '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="10" height="20" fill="#0055a4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ef4135"/></svg>';
        }
        if (code === 'ja') {
            return '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="5.5" fill="#bc002d"/><rect x="0.5" y="0.5" width="29" height="19" fill="none" stroke="rgba(0,0,0,.15)"/></svg>';
        }
        return '<svg viewBox="0 0 30 20" aria-hidden="true"><rect width="30" height="20" fill="#de2910"/><polygon points="8,3.6 9.5,7.6 13.8,7.6 10.4,10 11.7,14 8,11.6 4.3,14 5.6,10 2.2,7.6 6.5,7.6" fill="#ffde00"/><circle cx="18" cy="5" r="1.3" fill="#ffde00"/><circle cx="21.5" cy="8" r="1.3" fill="#ffde00"/><circle cx="21.5" cy="12" r="1.3" fill="#ffde00"/><circle cx="18" cy="15" r="1.3" fill="#ffde00"/></svg>';
    }

    /* ---------------- Chrome: topbar + main tabs ---------------- */
    function renderChrome() {
        $('#lang-flags').innerHTML = LANGS.map(function (l) {
            return '<button type="button" class="flag-btn' + (l.code === state.lang ? ' active' : '') +
                '" data-lang="' + l.code + '" title="' + esc(l.label) + '" aria-label="' + esc(l.label) +
                '" aria-pressed="' + (l.code === state.lang) + '">' + flagSvg(l.code) + '</button>';
        }).join('');
        $('#topbar-brand').textContent = t('brand');
        $('#table-chip').textContent = t('table');
        $('#mock-badge').textContent = tx(COPY.demo);
        $('#mock-badge').title = t('mockNote');
        $('#main-tabs').setAttribute('aria-label',tx(COPY.main));

        $('#main-tabs').innerHTML = GROUPS.map(function (g) {
            const active = g.id === state.group;
            return '<button type="button" role="tab" class="main-tab' + (active ? ' active' : '') +
                '" data-group="' + g.id + '" aria-controls="panel-' + g.id + '" aria-selected="' + active + '">' +
                '<span class="main-tab-name">' + esc(t(g.navKey)) + '</span></button>';
        }).join('');
        document.body.setAttribute('data-group', state.group);
        const bar = $('#main-tabs'), tab = $('.main-tab.active',bar);
        bar.scrollLeft = tab.offsetLeft - (bar.clientWidth - tab.offsetWidth)/2;
        document.documentElement.lang = state.lang === 'zh' ? 'zh-Hans' : state.lang;
    }

    /* ---------------- Hero HTML ---------------- */
    function brandLogo(gid) {
        return `<img class="property-logo" src="${asset(MENU_MOCK[gid].logo)}" alt="${esc(BRANDS[gid].property)}">`;
    }

    function mocsaPhoto(item) {
        const row = MOCSA_PHOTOS.findIndex(list => list.includes(item.id));
        if (row < 0) return '';
        const col = MOCSA_PHOTOS[row].indexOf(item.id);
        const x = [19.8, 50.1, 80.24][col], y = [24.63, 50.67, 76.85][row];
        return `<span class="menu-crop" style="--tx:-${x}%;--ty:-${y}%"><img src="${asset(MENU_MOCK.mocsa.photoSheet)}" alt=""></span>`;
    }

    function featured(gid) {
        const ids = BRANDS[gid].featured;
        const index = gid === 'mocsa' ? state.slide : 0;
        const item = findItem(gid, ids[index]);
        const choices = item.options || item.sizes;
        const price = choices ? Math.min(...choices.map(opt => opt.price)) : item.price;
        const label = choices ? tx(COPY.from) + ' ' + money(price) : money(price);
        const name = esc(tx(item.name));
        const info = `<span class="feature-name">${name}</span><span class="feature-price">${esc(label)}</span><span class="feature-arrow" aria-hidden="true">↗</span>`;
        const attrs = `type="button" class="featured" data-detail="${item.id}" aria-label="${esc(t('viewDetail'))} · ${name} · ${esc(label)}"`;
        if (gid === 'salon') {
            return `<button ${attrs}>
                <span class="tea-portrait"><span class="tea-frame"><img src="${asset(MENU_MOCK.salon.imageBase + item.image)}" alt=""></span>
                <span class="tea-seal" aria-hidden="true"><svg viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="1.5">
                    <circle cx="40" cy="40" r="36"/><circle cx="40" cy="40" r="31" stroke-dasharray="1 4"/>
                    <path d="M22 39h31c-1 23-29 23-31 0ZM52 41c12-5 9 10-4 9M22 57h34M36 35c4-8-7-8 1-16M44 34c5-6-5-6 1-12"/>
                </svg></span></span><span class="feature-caption">${info}</span></button>`;
        }
        if (gid === 'mocsa') {
            return `<div class="ms-feature" aria-live="polite">
                <button ${attrs}>${mocsaPhoto(item)}<span class="feature-caption">
                    <small>${esc(t('mocsaFeaturedLabel'))}</small>${info}</span></button>
                <div class="slide-buttons"><button type="button" data-slide="-1" aria-label="${tx(COPY.prev)}">←</button>
                <span>0${index+1} / 0${ids.length}</span>
                <button type="button" data-slide="1" aria-label="${tx(COPY.next)}">→</button></div></div>`;
        }
        return `<button ${attrs}>${info}</button>`;
    }

    function explore(label, sets = false) {
        return `<button type="button" class="hero-cta" data-sub="menu" ${sets ? 'data-sets' : ''}>${esc(label)} <span aria-hidden="true">↓</span></button>`;
    }

    function heroHtml(gid) {
        const g = MENU_MOCK[gid], brand = BRANDS[gid];
        const logo = brandLogo(gid);
        const property = `<span class="property">${esc(brand.property)}</span>`;
        const title = esc(brand.title);
        const feature = featured(gid);
        const ornament = '<span class="ornament" aria-hidden="true">◆</span>';
        if (gid === 'salon') {
            return `<header class="hero hero-salon"><div class="salon-intro">
                <div class="salon-id">${logo}${property}</div>
                <h1>Salon <em>de</em> Thé</h1><p class="serif-line">${esc(t('salonSubtitle'))}</p>
                <p class="lead">${esc(t('salonIntro'))}</p>${explore(t('heroExplore'))}
                </div>${feature}</header>`;
        }
        if (gid === 'thuongthien' || gid === 'thaiy') {
            const spa = gid === 'thaiy';
            return `<header class="hero palace hero-${gid}"><div class="rings" aria-hidden="true"></div>
                <div class="palace-inner">${logo}${property}<h1>${title}</h1>
                <p class="serif-line">${esc(spa ? tx(COPY.therapy) : t('thuongthienSubtitle'))}</p>
                ${ornament}${feature}
                <div class="hero-actions">${spa ? explore(tx(COPY.treatments)) : explore(tx(COPY.dishes)) + explore(tx(COPY.sets),true)}</div>
                </div></header>`;
        }
        if (gid === 'rizdor') {
            return `<header class="hero hero-rizdor">
                <div class="rd-sign">${logo}<div><h1>${title}</h1>${property}</div></div>
                <div class="rd-banner"><div class="rd-scene">
                    <img src="${asset(g.heroImage)}" alt="">
                    <div class="rd-scene-copy"><span class="eyebrow">${esc(t('rizdorCaption'))}</span>
                    <h2>${esc(t('rizdorTitle1'))} <em>${esc(t('rizdorTitleEm'))}</em></h2>
                    ${explore(t('heroExplore'))}</div></div>
                    <div class="rd-taste">${ornament}<div class="eyebrow">${esc(t('rizdorStoryEyebrow'))}</div>
                    <h2>${esc(t('rizdorStoryTitle1'))} <em>${esc(t('rizdorStoryTitle2'))}</em></h2>
                    <p>${esc(t('rizdorStoryText'))}</p>${feature}</div>
                </div></header>`;
        }
        const text = t('mocsaIntro');
        const split = text.search(/[.。]/) + 1;
        const comma = text.search(/[,、，]/) + 1;
        return `<header class="hero hero-mocsa">
            <div class="ms-sign">${logo}<h1>${title}</h1>${property}<span class="region">Mèo Vạc</span></div>
            <div class="ms-banner"><div class="ms-copy"><div class="eyebrow">${esc(t('mocsaKicker'))}</div>
            <h2>${esc(text.slice(0,comma))} <em>${esc(text.slice(comma,split).trim())}</em></h2>
            <p class="lead">${esc(text.slice(split).trim())}</p>${explore(t('mocsaExplore'))}</div>${feature}</div>
            </header>`;
    }

    function filtersHtml(gid) {
        const g = MENU_MOCK[gid];
        const active = state.filter[gid];
        const chips = [{ id: 'all', label: t('all') }].concat(g.categories.map(function (c) {
            return { id: c.id, label: catLabel(c) };
        }));
        return '<div class="filters" data-filters role="group">' + chips.map(function (c) {
            return '<button type="button" class="filter-chip' + (c.id === active ? ' active' : '') +
                '" data-filter="' + c.id + '" aria-pressed="' + (c.id === active) + '">' + esc(c.label) + '</button>';
        }).join('') + '</div>';
    }

    function searchPlaceholder(gid) {
        if (gid === 'thaiy') return tx(COPY.treatmentSearch);
        return t('search');
    }

    function menuExtraHtml(gid) {
        if (gid === 'thaiy') {
            return `<figure class="heritage"><img loading="lazy" src="${asset(MENU_MOCK.thaiy.heroImage)}" alt="">
                <figcaption><span class="eyebrow">${esc(BRANDS.thaiy.property)}</span>
                <h2>${esc(tx(COPY.heritage))}</h2><p>Đại Nam thực lục · 1810</p></figcaption></figure>`;
        }
        if (gid === 'rizdor') {
            const g = MENU_MOCK.rizdor;
            return '<section class="rd-closing">' +
                '<img src="' + asset(g.closingImage) + '" alt="' + esc(t('navRizdor')) + '" loading="lazy">' +
                '<div class="rd-closing-copy">' +
                    '<div class="eyebrow">ERMITAGE DU RIZ D’OR</div>' +
                    '<h2>' + esc(t('rizdorSub')) + '</h2>' +
                    '<small>' + esc(t('rizdorNote')) + '</small>' +
                '</div>' +
            '</section>';
        }
        if (gid === 'mocsa') {
            return '<section class="ms-story">' +
                '<div class="eyebrow">' + esc(t('mocsaStoryEyebrow')) + '</div>' +
                '<h2>' + esc(t('mocsaStoryTitle')) + '</h2>' +
                '<p>' + esc(t('mocsaStoryText')) + '</p>' +
                '<small>' + esc(t('mocsaFooter')) + '</small>' +
            '</section>';
        }
        return '';
    }

    function panelInnerHtml(gid) {
        const sub = state.sub[gid];
        const cartCount = Object.keys(state.cart[gid]).reduce(function (a, k) { return a + state.cart[gid][k].qty; }, 0);
        const orderBadge = state.orders[gid] ? '<span class="dot-badge" aria-hidden="true"></span>' : '';
        const ph = searchPlaceholder(gid);

        return heroHtml(gid) +
            '<div class="subwrap">' +
                '<div class="subtabs" role="tablist">' +
                    '<button type="button" role="tab" class="subtab' + (sub === 'menu' ? ' active' : '') + '" data-sub="menu" aria-selected="' + (sub === 'menu') + '">' + esc(t('tabMenu')) + '</button>' +
                    '<button type="button" role="tab" class="subtab' + (sub === 'cart' ? ' active' : '') + '" data-sub="cart" aria-selected="' + (sub === 'cart') + '">' + esc(t('tabCart')) +
                        ' <b class="count-badge' + (cartCount ? '' : ' zero') + '" data-cart-count>' + cartCount + '</b></button>' +
                    '<button type="button" role="tab" class="subtab' + (sub === 'order' ? ' active' : '') + '" data-sub="order" aria-selected="' + (sub === 'order') + '">' + esc(t('tabOrder')) + orderBadge + '</button>' +
                '</div>' +
                '<div class="subview subview-menu"' + (sub === 'menu' ? '' : ' hidden') + ' data-view="menu">' +
                    '<div class="menu-controls">' +
                        filtersHtml(gid) +
                        '<label class="search-box">' +
                            '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>' +
                            '<input type="search" data-search value="' + esc(state.search[gid]) + '" placeholder="' + esc(ph) + '" aria-label="' + esc(ph) + '">' +
                        '</label>' +
                    '</div>' +
                    '<div class="menu-list" data-menu-list>' + menuListHtml(gid) + '</div>' +
                    menuExtraHtml(gid) +
                '</div>' +
                '<div class="subview subview-cart"' + (sub === 'cart' ? '' : ' hidden') + ' data-view="cart">' + cartViewHtml(gid) + '</div>' +
                '<div class="subview subview-order"' + (sub === 'order' ? '' : ' hidden') + ' data-view="order">' + orderViewHtml(gid) + '</div>' +
            '</div>';
    }

    function renderGroupPanel(gid) {
        const sec = document.getElementById('panel-' + gid);
        if (!sec) return;
        sec.innerHTML = panelInnerHtml(gid);
    }

    function renderAll() {
        renderChrome();
        $('#panels').innerHTML = GROUPS.map(function (g) {
            const active = g.id === state.group;
            return '<section class="panel theme-' + g.id + '" id="panel-' + g.id + '" data-group="' + g.id +
                '" role="tabpanel"' + (active ? '' : ' hidden') + '>' + panelInnerHtml(g.id) + '</section>';
        }).join('');
    }

    /* ---------------- Menu list helpers ---------------- */
    function matchesSearch(text, gid) {
        const term = norm(state.search[gid]);
        return !term || norm(text).indexOf(term) >= 0;
    }
    function localizedFieldMatch(v, gid) {
        if (!v) return false;
        if (typeof v === 'string') return matchesSearch(v, gid);
        return Object.keys(v).some(function (k) { return matchesSearch(v[k], gid); });
    }

    function illustrationHtml(kind, label) {
        if (kind === 'fruit') {
            return '<div class="illustration"><svg viewBox="0 0 120 120" aria-hidden="true"><path d="M35 43h50l-7 58H42zM40 60h40M70 43l13-28M54 43c-17-14-17-27-9-30 12 1 21 14 9 30Z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="37" cy="38" r="16" fill="none" stroke="currentColor" stroke-width="2"/></svg><span>' + esc(label) + '</span></div>';
        }
        return '<div class="illustration"><svg viewBox="0 0 120 120" aria-hidden="true"><path d="M33 45h54l-8 51H41zM31 40h58v7H31zM48 62c11-8 17 8 25 0M51 79c6-8 12-8 18 0-6 8-12 8-18 0Z" fill="none" stroke="currentColor" stroke-width="2"/></svg><span>' + esc(label) + '</span></div>';
    }

    function qtyOf(gid, key) {
        return state.cart[gid][key] ? state.cart[gid][key].qty : 0;
    }
    function itemQty(gid, id) {
        return Object.keys(state.cart[gid]).reduce(function (sum, k) {
            const line = state.cart[gid][k];
            if (line.itemId !== id) return sum;
            return sum + line.qty;
        }, 0);
    }
    function addBtnInner(qty) {
        return qty ? '<span class="qty-dot">' + qty + '</span>' : '+';
    }

    /* ---------------- 1. Salon ---------------- */
    function salonListHtml() {
        const g = MENU_MOCK.salon;
        const filter = state.filter.salon;
        const items = g.items.filter(function (m) {
            return (filter === 'all' || m.category === filter) && (localizedFieldMatch(m.name, 'salon') || localizedFieldMatch(m.desc, 'salon'));
        });
        if (!items.length) return '<p class="empty">' + esc(t('emptyMenu')) + '</p>';
        const catOf = function (id) { return catLabel(g.categories.find(function (c) { return c.id === id; }) || { name: id }); };
        return '<div class="salon-grid">' + items.map(function (m) {
            const qty = itemQty('salon', m.id);
            const media = m.image
                ? '<img src="' + asset(g.imageBase + m.image) + '" alt="' + esc(tx(m.name)) + '" loading="lazy">'
                : illustrationHtml(m.illustration, tx(m.name));
            return '<article class="salon-card">' +
                '<button type="button" class="salon-media" data-detail="' + m.id + '" aria-label="' + esc(t('viewDetail')) + ' ' + esc(tx(m.name)) + '">' +
                    media +
                    (m.tag ? '<span class="image-tag">' + esc(tx(m.tag)) + '</span>' : '') +
                    '<span class="zoom-icon" aria-hidden="true">↗</span>' +
                '</button>' +
                '<div class="card-category">' + esc(catOf(m.category).toUpperCase()) + '</div>' +
                '<div class="salon-card-head"><h3>' + esc(tx(m.name)) + '</h3><span class="price">' + money(m.price) + '<small>VNĐ</small></span></div>' +
                '<div class="salon-card-bottom"><p>' + esc(tx(m.desc)) + '</p>' +
                    '<button type="button" class="add-btn" data-add="' + m.id + '" aria-label="' + esc(t('add')) + ' ' + esc(tx(m.name)) + '">' +
                    addBtnInner(qty) + '</button>' +
                '</div>' +
            '</article>';
        }).join('') + '</div>';
    }

    /* ---------------- 2. Thượng Thiện ---------------- */
    function thuongthienListHtml() {
        const g = MENU_MOCK.thuongthien;
        const filter = state.filter.thuongthien;
        const term = norm(state.search.thuongthien);
        let html = '';

        const items = g.items.filter(function (m) {
            return (filter === 'all' || m.category === filter) && localizedFieldMatch(m.name, 'thuongthien');
        });
        if (!items.length && filter !== 'all') {
            return '<p class="empty">' + esc(t('emptyMenu')) + '</p>';
        }
        html += g.categories.map(function (c) {
            if (filter !== 'all' && filter !== c.id) return '';
            const found = items.filter(function (m) { return m.category === c.id; });
            if (!found.length) return '';
            return '<section class="tt-group"><h3>' + esc(catLabel(c)) + '</h3>' +
                '<div class="tt-grid">' + found.map(function (m) {
                    const qty = itemQty('thuongthien', m.id);
                    return '<article class="tt-card">' +
                        '<div class="tt-info"><h4>' + esc(tx(m.name)) + '</h4><small>' + esc(tx(m.unit)) + '</small></div>' +
                        '<div class="tt-right"><span class="price">' + money(m.price) + '</span>' +
                        '<button type="button" class="add-btn" data-add="' + m.id + '" aria-label="' + esc(t('add')) + ' ' + esc(tx(m.name)) + '">' +
                        addBtnInner(qty) + '</button></div>' +
                    '</article>';
                }).join('') + '</div></section>';
        }).join('');

        if (filter === 'all') {
            const sets = g.sets.filter(function (s) {
                return !term || norm(tx(s.name) + ' ' + s.items.map(tx).join(' ')).indexOf(term) >= 0;
            });
            if (sets.length) {
                html += '<section class="tt-sets">' +
                    '<div class="tt-sets-head"><span class="eyebrow">' + esc(t('setMenu')) + '</span></div>' +
                    '<div class="set-grid">' + sets.map(function (s) {
                        const qty = itemQty('thuongthien', s.id);
                        return '<article class="set-card">' +
                            '<div class="set-top"><h3>' + esc(tx(s.name)) + '</h3>' +
                                '<div class="price">' + money(s.price) + '<small>' + esc(t('perSet')) + '</small></div></div>' +
                            '<ul>' + s.items.map(function (line) { return '<li>' + esc(tx(line)) + '</li>'; }).join('') + '</ul>' +
                            '<button type="button" class="set-add" data-add="' + s.id + '">' + esc(t('choose')) + ' ' + esc(tx(s.name)) +
                                (qty ? ' · <b>' + qty + '</b>' : '') + '</button>' +
                        '</article>';
                    }).join('') + '</div></section>';
            }
        }
        if (!html) return '<p class="empty">' + esc(t('emptyMenu')) + '</p>';
        return html;
    }

    /* ---------------- 3. Thái Y Đường ---------------- */
    function thaiyListHtml() {
        const g = MENU_MOCK.thaiy;
        const filter = state.filter.thaiy;
        const items = g.items.filter(function (m) {
            return (filter === 'all' || m.category === filter) && (localizedFieldMatch(m.name, 'thaiy') || localizedFieldMatch(m.desc, 'thaiy'));
        });
        if (!items.length) return '<p class="empty">' + esc(t('emptyMenu')) + '</p>';
        return g.categories.map(function (c, idx) {
            if (filter !== 'all' && filter !== c.id) return '';
            const found = items.filter(function (m) { return m.category === c.id; });
            if (!found.length) return '';
            return '<section class="therapy-group">' +
                '<div class="therapy-head"><span class="therapy-num">0' + (idx + 1) + '</span><h3>' + esc(catLabel(c)) + '</h3></div>' +
                '<div class="therapy-grid">' + found.map(function (m) {
                    return '<article class="therapy-card">' +
                        '<h4>' + esc(tx(m.name)) + '</h4>' +
                        '<p>' + esc(tx(m.desc)) + '</p>' +
                        '<div class="therapy-options">' + (m.options || []).map(function (op, i) {
                            const key = m.id + '|option' + i;
                            const qty = qtyOf('thaiy', key);
                            return '<div class="therapy-option">' +
                                '<span>' + esc(optionLabel(op)) + '</span>' +
                                '<strong>' + money(op.price) + '</strong>' +
                                '<button type="button" class="add-btn small" data-add-opt="' + i + '" data-id="' + m.id + '" aria-label="' + esc(t('add')) + ' ' + esc(tx(m.name)) + '">' +
                                addBtnInner(qty) + '</button>' +
                            '</div>';
                        }).join('') + '</div>' +
                    '</article>';
                }).join('') + '</div></section>';
        }).join('');
    }

    /* ---------------- 4. Riz d'Or Ermitage ---------------- */
    function rdPhotoStyle(g, photo) {
        const sheet = g.photoSheet;
        const bgSizeX = (sheet.width / photo.width * 100).toFixed(3);
        const bgSizeY = (sheet.height / photo.height * 100).toFixed(3);
        const posX = (photo.x / (sheet.width - photo.width) * 100).toFixed(3);
        const posY = (photo.y / (sheet.height - photo.height) * 100).toFixed(3);
        return "background-image:url('" + asset(sheet.src) + "');background-size:" + bgSizeX + '% ' + bgSizeY +
            '%;background-position:' + posX + '% ' + posY + '%;';
    }

    function rizdorListHtml() {
        const g = MENU_MOCK.rizdor;
        const filter = state.filter.rizdor;
        const items = g.items.filter(function (m) {
            let hay = m.name;
            if (m.badge) hay = Object.assign({}, m.name);
            let match = localizedFieldMatch(m.name, 'rizdor') || localizedFieldMatch(m.badge, 'rizdor');
            const cat = g.categories.find(function (c) { return c.id === m.category; });
            if (cat) match = match || localizedFieldMatch(cat.name, 'rizdor');
            return (filter === 'all' || m.category === filter) && match;
        });
        if (!items.length) return '<p class="empty">' + esc(t('emptyMenu')) + '</p>';
        const catOf = function (id) { return catLabel(g.categories.find(function (c) { return c.id === id; }) || { name: id }); };
        return '<div class="rd-grid">' + items.map(function (m) {
            const photo = '<div class="rd-photo" style="' + rdPhotoStyle(g, m.photo) + '" role="img" aria-label="' + esc(tx(m.name)) + '">' +
                (m.badge ? '<span class="rd-badge">' + esc(tx(m.badge)) + '</span>' : '') + '</div>';
            let priceHtml = '';
            if (m.sizes) {
                priceHtml = '<div class="rd-sizes">' + m.sizes.map(function (s, i) {
                    const qty = qtyOf('rizdor', m.id + '|size' + i);
                    return '<div class="rd-size-row">' +
                        '<span class="rd-size-label">' + esc(tx(s.label)) + '</span>' +
                        '<strong>' + money(s.price) + '</strong>' +
                        '<button type="button" class="add-btn small" data-add-size="' + i + '" data-id="' + m.id + '" aria-label="' + esc(t('add')) + ' ' + esc(tx(m.name)) + '">' +
                        addBtnInner(qty) + '</button></div>';
                }).join('') + '</div>';
            } else {
                const qty = itemQty('rizdor', m.id);
                priceHtml = '<div class="rd-price-row"><span class="price">' + money(m.price) + '</span>' +
                    '<button type="button" class="add-btn" data-add="' + m.id + '" aria-label="' + esc(t('add')) + ' ' + esc(tx(m.name)) + '">' +
                    addBtnInner(qty) + '</button></div>';
            }
            return '<article class="rd-card">' + photo +
                '<div class="rd-body">' +
                    '<div class="rd-cat">' + esc(catOf(m.category).toUpperCase()) + '</div>' +
                    '<h3>' + esc(tx(m.name)) + '</h3>' +
                    priceHtml +
                '</div>' +
            '</article>';
        }).join('') + '</div>';
    }

    /* ---------------- 5. Mộc Sa ---------------- */
    function mocsaListHtml() {
        const g = MENU_MOCK.mocsa;
        const filter = state.filter.mocsa;
        const items = g.items.filter(function (m) {
            return (filter === 'all' || m.category === filter) && (localizedFieldMatch(m.name, 'mocsa') || localizedFieldMatch(m.desc, 'mocsa'));
        });
        let html = '';

        const visible = items;
        if (!visible.length && !html) return '<p class="empty">' + esc(t('emptyMenu')) + '</p>';

        html += g.categories.map(function (c) {
            if (filter !== 'all' && filter !== c.id) return '';
            const found = visible.filter(function (m) { return m.category === c.id; });
            if (!found.length) return '';
            return '<section class="ms-group">' +
                '<h3>' + esc(catLabel(c)) + '</h3>' +
                '<div class="ms-grid">' + found.map(function (m) {
                    let optionsHtml = '';
                    if (m.sizes) {
                        optionsHtml = '<div class="ms-sizes">' + m.sizes.map(function (s, i) {
                            const qty = qtyOf('mocsa', m.id + '|size' + i);
                            return '<div class="ms-size-row">' +
                                '<span class="ms-size-label">' + esc(tx(s.label)) + '</span>' +
                                '<strong>' + money(s.price) + '</strong>' +
                                '<button type="button" class="add-btn small" data-add-size="' + i + '" data-id="' + m.id + '" aria-label="' + esc(t('add')) + ' ' + esc(tx(m.name)) + '">' +
                                addBtnInner(qty) + '</button></div>';
                        }).join('') + '</div>';
                    } else {
                        const qty = itemQty('mocsa', m.id);
                        optionsHtml = '<div class="ms-price-row"><span class="price">' + money(m.price) + '</span>' +
                            '<button type="button" class="add-btn" data-add="' + m.id + '" aria-label="' + esc(t('add')) + ' ' + esc(tx(m.name)) + '">' +
                            addBtnInner(qty) + '</button></div>';
                    }
                    return '<article class="ms-card">' +
                        '<button type="button" class="ms-picture" data-detail="' + m.id + '" aria-label="' + esc(tx(m.name)) + '">' + mocsaPhoto(m) + '</button>' +
                        '<div class="ms-card-head"><h4>' + esc(tx(m.name)) + '</h4><span class="ms-flame" aria-hidden="true">✦</span></div>' +
                        '<p>' + esc(tx(m.desc)) + '</p>' +
                        optionsHtml +
                    '</article>';
                }).join('') + '</div></section>';
        }).join('');
        return html || '<p class="empty">' + esc(t('emptyMenu')) + '</p>';
    }

    function menuListHtml(gid) {
        if (gid === 'salon') return salonListHtml();
        if (gid === 'thuongthien') return thuongthienListHtml();
        if (gid === 'thaiy') return thaiyListHtml();
        if (gid === 'rizdor') return rizdorListHtml();
        return mocsaListHtml();
    }

    function renderMenuList(gid) {
        const sec = document.getElementById('panel-' + gid);
        if (!sec) return;
        const box = $('[data-menu-list]', sec);
        if (box) box.innerHTML = menuListHtml(gid);
        $$('.filter-chip', sec).forEach(function (b) {
            const on = b.getAttribute('data-filter') === state.filter[gid];
            b.classList.toggle('active', on);
            b.setAttribute('aria-pressed', String(on));
        });
    }

    /* ---------------- Cart ---------------- */
    function cartTotals(gid) {
        const lines = Object.values(state.cart[gid]);
        const subtotal = lines.reduce(function (a, l) { return a + l.price * l.qty; }, 0);
        const vat = Math.round(subtotal * 0.08);
        const service = Math.round(subtotal * 0.05);
        return { subtotal: subtotal, vat: vat, service: service, total: subtotal + vat + service, count: lines.reduce(function (a, l) { return a + l.qty; }, 0) };
    }

    function cartViewHtml(gid) {
        const lines = Object.values(state.cart[gid]);
        if (!lines.length) {
            return '<div class="empty-state"><div class="empty-icon" aria-hidden="true">✧</div><p>' + esc(t('emptyCart')) + '</p>' +
                '<button type="button" class="btn-ghost" data-sub="menu">' + esc(t('heroExplore')) + '</button></div>';
        }
        const tot = cartTotals(gid);
        return '<div class="cart-layout">' +
            '<div class="cart-list">' + lines.map(function (l) {
                const variant = lineVariant(gid, l);
                return '<div class="cart-row">' +
                    '<div class="cart-info"><h4>' + esc(lineName(gid, l)) + '</h4>' +
                        (variant ? '<small>' + esc(variant) + '</small>' : '') +
                        '<span>' + money(l.price) + '</span></div>' +
                    '<div class="qty-ctrl">' +
                        '<button type="button" data-cart-act="dec" data-key="' + esc(l.key) + '" aria-label="−">−</button>' +
                        '<span>' + l.qty + '</span>' +
                        '<button type="button" data-cart-act="inc" data-key="' + esc(l.key) + '" aria-label="+">+</button>' +
                    '</div>' +
                    '<div class="cart-line-total">' + money(l.price * l.qty) + '</div>' +
                '</div>';
            }).join('') + '</div>' +
            '<div class="cart-summary">' +
                '<div class="sum-row"><span>' + esc(t('subtotal')) + '</span><span>' + money(tot.subtotal) + '</span></div>' +
                '<div class="sum-row"><span>' + esc(t('vat')) + '</span><span>' + money(tot.vat) + '</span></div>' +
                '<div class="sum-row"><span>' + esc(t('service')) + '</span><span>' + money(tot.service) + '</span></div>' +
                '<div class="sum-row grand"><span>' + esc(t('total')) + '</span><span>' + money(tot.total) + '</span></div>' +
                '<div class="cart-actions">' +
                    '<button type="button" class="btn-ghost" data-clear="' + gid + '">' + esc(t('clearAll')) + '</button>' +
                    '<button type="button" class="btn-primary" data-send="' + gid + '">' + esc(t('sendOrder')) + ' →</button>' +
                '</div>' +
            '</div>' +
        '</div>';
    }

    /* ---------------- Order ---------------- */
    function orderViewHtml(gid) {
        const o = state.orders[gid];
        if (!o) {
            return '<div class="empty-state"><div class="empty-icon" aria-hidden="true">🧾</div><p>' + esc(t('emptyOrder')) + '</p>' +
                '<button type="button" class="btn-ghost" data-sub="menu">' + esc(t('heroExplore')) + '</button></div>';
        }
        const items = o.items;
        const subtotal = items.reduce(function (a, it) { return a + it.price * it.qty; }, 0);
        const vat = Math.round(subtotal * 0.08);
        const service = Math.round(subtotal * 0.05);
        return '<div class="order-card">' +
            '<div class="order-head">' +
                '<div><span class="eyebrow">' + esc(t('orderCode')) + '</span><strong>' + esc(o.code) + '</strong></div>' +
                '<span class="order-status' + (o.status === 1 ? ' pay' : '') + '">' +
                    esc(o.status === 1 ? t('statusPayment') : t('statusOpen')) + '</span>' +
            '</div>' +
            (o.status === 1 ? '<div class="order-banner">' + esc(t('paymentRequested')) + '</div>' : '') +
            '<div class="order-items">' + items.map(function (it) {
                const variant = lineVariant(gid, it);
                return '<div class="order-row">' +
                    '<div class="order-item-info"><h4>' + esc(lineName(gid, it)) + ' <span>×' + it.qty + '</span></h4>' +
                        (variant ? '<small>' + esc(variant) + '</small>' : '') + '</div>' +
                    '<span class="status-badge ' + (it.status === 1 ? 'confirmed' : 'pending') + '">' +
                        esc(it.status === 1 ? t('itemConfirmed') : t('itemPending')) + '</span>' +
                    '<span class="order-line-total">' + money(it.price * it.qty) + '</span>' +
                '</div>';
            }).join('') + '</div>' +
            '<div class="order-totals">' +
                '<div class="sum-row"><span>' + esc(t('subtotal')) + '</span><span>' + money(subtotal) + '</span></div>' +
                '<div class="sum-row"><span>' + esc(t('vat')) + '</span><span>' + money(vat) + '</span></div>' +
                '<div class="sum-row"><span>' + esc(t('service')) + '</span><span>' + money(service) + '</span></div>' +
                '<div class="sum-row grand"><span>' + esc(t('total')) + '</span><span>' + money(subtotal + vat + service) + '</span></div>' +
            '</div>' +
            '<div class="order-actions">' +
                (o.status === 0
                    ? '<button type="button" class="btn-ghost" data-again="' + gid + '">+ ' + esc(t('orderAgain')) + '</button>' +
                      '<button type="button" class="btn-primary" data-pay="' + gid + '">' + esc(t('requestPayment')) + '</button>'
                    : '') +
            '</div>' +
        '</div>';
    }

    /* ---------------- Cart operations ---------------- */
    let toastTimer = null;
    function toast(msg) {
        const el = $('#toast');
        el.textContent = msg;
        el.classList.add('visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.classList.remove('visible'); }, 2000);
    }

    function addLine(gid, itemId, kind, opt) {
        const item = findItem(gid, itemId);
        if (!item) return;
        let price = item.price;
        if (kind === 'size' && item.sizes) price = item.sizes[opt].price;
        if (kind === 'option' && item.options) price = item.options[opt].price;
        const key = itemId + (kind ? '|' + kind + opt : '');
        const cart = state.cart[gid];
        if (cart[key]) cart[key].qty += 1;
        else cart[key] = { key: key, itemId: itemId, kind: kind || '', opt: opt == null ? -1 : opt, price: price, qty: 1 };
        toast(t('added') + ' · ' + lineFullName(gid, cart[key]));
        const panel = $('#panel-' + gid);
        // Cập nhật số lượng và giỏ tại chỗ để giữ vị trí cuộn, ô tìm kiếm và ảnh hero.
        const count = cartTotals(gid).count;
        const badge = $('[data-cart-count]', panel);
        badge.textContent = count;
        badge.classList.toggle('zero', !count);
        $('.subview-cart', panel).innerHTML = cartViewHtml(gid);
        renderMenuList(gid);
    }

    function addPlainItem(gid, id) {
        const item = findItem(gid, id);
        if (!item) return;
        if (gid === 'salon' && item.variants) { openDetail(gid, id); return; }
        addLine(gid, id, '', -1);
    }

    function changeQty(gid, key, delta) {
        const cart = state.cart[gid];
        if (!cart[key]) return;
        cart[key].qty += delta;
        if (cart[key].qty <= 0) delete cart[key];
        renderGroupPanel(gid);
    }

    function sendOrder(gid) {
        const lines = Object.values(state.cart[gid]);
        if (!lines.length) return;
        const order = {
            id: 'o' + Date.now(),
            code: 'OD' + Math.floor(1000 + Math.random() * 9000),
            status: 0,
            items: lines.map(function (l) {
                return { key: l.key, itemId: l.itemId, kind: l.kind, opt: l.opt, price: l.price, qty: l.qty, status: 0 };
            })
        };
        state.orders[gid] = order;
        state.cart[gid] = {};
        state.sub[gid] = 'order';
        toast(t('orderSent'));
        renderGroupPanel(gid);
        setTimeout(function () {
            const cur = state.orders[gid];
            if (!cur || cur.id !== order.id) return;
            cur.items.forEach(function (it) { it.status = 1; });
            if (state.group === gid && state.sub[gid] === 'order') renderGroupPanel(gid);
        }, 3500);
    }

    function requestPayment(gid) {
        const o = state.orders[gid];
        if (!o || o.status !== 0) return;
        o.status = 1;
        toast(t('paymentRequested'));
        renderGroupPanel(gid);
    }

    /* ---------------- Item detail dialog ---------------- */
    function openDetail(gid, id) {
        const item = findItem(gid,id);
        if (!item) return;
        const g = MENU_MOCK[gid], dialog = $('#item-dialog');
        const cat = g.categories.find(c => c.id === item.category);
        const options = item.options || item.sizes || item.variants || [];
        const legend = item.sizes ? tx(COPY.portion) : item.options ? tx(COPY.duration) : t('variant');
        const choices = options.map((opt, i) => {
            const label = item.variants ? tx(opt) : optionLabel(opt);
            return `<label><input type="radio" name="mock-variant" value="${i}" ${i ? '' : 'checked'}> ${esc(label)}
                ${opt.price ? '<strong>' + money(opt.price) + '</strong>' : ''}</label>`;
        }).join('');
        let media = '';
        if (item.image) media = `<img src="${asset(g.imageBase + item.image)}" alt="">`;
        else if (item.illustration) media = illustrationHtml(item.illustration, tx(item.name));
        else if (gid === 'mocsa') media = mocsaPhoto(item);
        else if (item.photo) media = `<div class="rd-photo" style="${rdPhotoStyle(g,item.photo)}"></div>`;
        dialog.className = 'item-dialog theme-' + gid + (media ? '' : ' compact');
        dialog.innerHTML = `<button type="button" class="dialog-close" data-dialog-close aria-label="${esc(t('close'))}">×</button>
            <div class="dialog-layout">
                ${media ? '<div class="dialog-photo">' + media + '</div>' : ''}
                <div class="dialog-info"><div class="eyebrow">${esc(cat ? catLabel(cat) : g.name)}</div>
                <h2 id="dialog-title">${esc(tx(item.name))}</h2>
                <p>${esc(tx(item.desc || item.unit))}</p>
                ${choices ? '<fieldset class="variant-field"><legend>' + esc(legend) + '</legend>' + choices + '</fieldset>' : ''}
                <div class="dialog-price" aria-live="polite">${money(options[0]?.price || item.price)}</div>
                <button type="button" class="btn-primary dialog-add" data-dialog-add="${gid}" data-id="${id}">${esc(t('add'))} +</button>
                </div></div>`;
        if (typeof dialog.showModal === 'function') dialog.showModal();
        else dialog.setAttribute('open','');
        dialog.scrollTop = 0;
    }

    document.addEventListener('change', function(e) {
        if (!e.target.matches('#item-dialog [name="mock-variant"]')) return;
        const button = $('[data-dialog-add]');
        const item = findItem(button.dataset.dialogAdd, button.dataset.id);
        const choices = item.options || item.sizes;
        if (choices) $('.dialog-price').textContent = money(choices[Number(e.target.value)].price);
    });

    function closeDialog() {
        const dialog = $('#item-dialog');
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
    }

    /* ---------------- Events ---------------- */
    document.addEventListener('keydown', function (event) {
        const tab = event.target.closest('[role="tab"]');
        if (!tab || !['ArrowLeft','ArrowRight','Home','End'].includes(event.key)) return;
        event.preventDefault();
        const all = $$('[role="tab"]',tab.parentElement);
        const delta = event.key === 'ArrowRight' ? 1 : -1;
        const index = event.key === 'Home' ? 0 : event.key === 'End' ? all.length-1 :
            (all.indexOf(tab) + delta + all.length) % all.length;
        all[index].click();
    });
    document.addEventListener('click', function (e) {
        const langBtn = e.target.closest('[data-lang]');
        if (langBtn) {
            state.lang = langBtn.getAttribute('data-lang');
            renderAll();
            $('.flag-btn.active').focus({preventScroll:true});
            return;
        }

        const groupBtn = e.target.closest('[data-group].main-tab');
        if (groupBtn) {
            state.group = groupBtn.getAttribute('data-group');
            try { localStorage.setItem('order-mock-group', state.group); } catch (err) { }
            renderChrome();
            $$('.panel').forEach(function (p) {
                p.hidden = p.getAttribute('data-group') !== state.group;
            });
            $('.main-tab.active').focus({preventScroll:true});
            window.scrollTo({ top: 0, behavior: 'auto' });
            return;
        }

        const slide = e.target.closest('[data-slide]');
        if (slide) {
            const length = BRANDS.mocsa.featured.length;
            state.slide = (state.slide + Number(slide.dataset.slide) + length) % length;
            const hero = slide.closest('.hero');
            $('.ms-feature', hero).outerHTML = featured('mocsa');
            $('[data-slide="' + slide.dataset.slide + '"]', hero).focus({preventScroll:true});
            return;
        }
        const subBtn = e.target.closest('[data-sub]');
        if (subBtn) {
            const panel = subBtn.closest('.panel');
            const gid = (panel && panel.getAttribute('data-group')) || state.group;
            const sub = subBtn.getAttribute('data-sub');
            if (sub === state.sub[gid] && !subBtn.classList.contains('hero-cta') && !subBtn.classList.contains('btn-ghost')) return;
            const sets = subBtn.hasAttribute('data-sets');
            const fromHero = !!subBtn.closest('.hero');
            if (fromHero) {
                state.filter[gid] = 'all';
                state.search[gid] = '';
            }
            state.sub[gid] = sub;
            renderGroupPanel(gid);
            const target = $(sets ? '.tt-sets' : '.subwrap', panel);
            if (target && target.scrollIntoView) target.scrollIntoView({block:'start'});
            $('.subtab.active',panel).focus({preventScroll:true});
            return;
        }

        const filterBtn = e.target.closest('[data-filter]');
        if (filterBtn) {
            const panel = filterBtn.closest('.panel');
            const gid = panel.getAttribute('data-group');
            state.filter[gid] = filterBtn.getAttribute('data-filter');
            renderMenuList(gid);
            return;
        }

        const detailBtn = e.target.closest('[data-detail]');
        if (detailBtn) {
            const panel = detailBtn.closest('.panel');
            openDetail(panel.getAttribute('data-group'), detailBtn.getAttribute('data-detail'));
            return;
        }

        const addOptBtn = e.target.closest('[data-add-opt]');
        if (addOptBtn) {
            const panel = addOptBtn.closest('.panel');
            addLine(panel.getAttribute('data-group'), addOptBtn.getAttribute('data-id'), 'option', Number(addOptBtn.getAttribute('data-add-opt')));
            return;
        }

        const addSizeBtn = e.target.closest('[data-add-size]');
        if (addSizeBtn) {
            const panel = addSizeBtn.closest('.panel');
            addLine(panel.getAttribute('data-group'), addSizeBtn.getAttribute('data-id'), 'size', Number(addSizeBtn.getAttribute('data-add-size')));
            return;
        }

        const addBtn = e.target.closest('[data-add]');
        if (addBtn) {
            const panel = addBtn.closest('.panel');
            addPlainItem(panel.getAttribute('data-group'), addBtn.getAttribute('data-add'));
            return;
        }

        const cartAct = e.target.closest('[data-cart-act]');
        if (cartAct) {
            const panel = cartAct.closest('.panel');
            const gid = panel.getAttribute('data-group');
            changeQty(gid, cartAct.getAttribute('data-key'), cartAct.getAttribute('data-cart-act') === 'inc' ? 1 : -1);
            return;
        }

        const clearBtn = e.target.closest('[data-clear]');
        if (clearBtn) {
            const gid = clearBtn.getAttribute('data-clear');
            state.cart[gid] = {};
            renderGroupPanel(gid);
            return;
        }

        const sendBtn = e.target.closest('[data-send]');
        if (sendBtn) {
            sendOrder(sendBtn.getAttribute('data-send'));
            return;
        }

        const againBtn = e.target.closest('[data-again]');
        if (againBtn) {
            const gid = againBtn.getAttribute('data-again');
            state.sub[gid] = 'menu';
            renderGroupPanel(gid);
            return;
        }

        const payBtn = e.target.closest('[data-pay]');
        if (payBtn) {
            requestPayment(payBtn.getAttribute('data-pay'));
            return;
        }

        const dialogAdd = e.target.closest('[data-dialog-add]');
        if (dialogAdd) {
            const gid = dialogAdd.getAttribute('data-dialog-add');
            const id = dialogAdd.getAttribute('data-id');
            const item = findItem(gid, id);
            const checked = $('#item-dialog input[name="mock-variant"]:checked');
            closeDialog();
            if (item) {
                const kind = item.variants ? 'variant' : item.options ? 'option' : item.sizes ? 'size' : '';
                addLine(gid, id, kind, checked ? Number(checked.value) : -1);
            }
            return;
        }

        if (e.target.closest('[data-dialog-close]')) { closeDialog(); return; }
        const dialog = $('#item-dialog');
        if (e.target === dialog) closeDialog();
    });

    document.addEventListener('input', function (e) {
        const input = e.target.closest('[data-search]');
        if (!input) return;
        const panel = input.closest('.panel');
        const gid = panel.getAttribute('data-group');
        state.search[gid] = input.value;
        renderMenuList(gid);
    });

    renderAll();
})();
