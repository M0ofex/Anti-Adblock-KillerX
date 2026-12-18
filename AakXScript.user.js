// ==UserScript==
// @name         Anti-AdblockElite X
// @version      4.8.2
// @namespace    https://github.com/M0ofex/Anti-Adblock-KillerX
// @description  Heuristic bypass for adblock detectors and soft paywalls with per-site learning.
// @author       Mofex_
// @license      MIT
// @match        *://*/*
// @noframes
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @grant        GM_registerMenuCommand
// @grant        GM_info
// @grant        unsafeWindow
// @run-at       document-start
// @updateURL    https://raw.githubusercontent.com/M0ofex/Anti-Adblock-KillerX/main/AakXScript.user.js
// @downloadURL  https://raw.githubusercontent.com/M0ofex/Anti-Adblock-KillerX/main/AakXScript.user.js
// ==/UserScript==

(function() {
    'use strict';

    const host = location.hostname || 'local';
    const learnedMap = GM_getValue('aak_learned', {});
    const whitelist = GM_getValue('aak_whitelist', []);
    let blockedCount = GM_getValue('aak_blocked_count', 0);

    const config = {
        enabled: GM_getValue('aak_enabled', true),
        spoof: GM_getValue('aak_spoof', true),
        strict: GM_getValue('aak_strict', false),
        debug: GM_getValue('aak_debug', false),
        floatBtn: GM_getValue('aak_float', false),
        cleanUrls: GM_getValue('aak_clean_urls', false),
        blockPopups: GM_getValue('aak_block_popups', false),
        allowCopy: GM_getValue('aak_allow_copy', false),
        hideCookies: GM_getValue('aak_hide_cookies', false),
        hideLoginWalls: GM_getValue('aak_hide_login', false),
        whitelisted: whitelist.includes(host)
    };

    const log = (...args) => {
        if (config.debug) console.log('[Elite X]', ...args);
    };

    const buildSelector = (el) => {
        if (!el || el === document.body || el === document.documentElement) return null;
        if (el.id && /^[A-Za-z_][\w-]*$/.test(el.id)) return `#${el.id}`;
        const classes = [...(el.classList || [])].filter(c => /^[A-Za-z_][\w-]{1,40}$/.test(c));
        if (classes.length) return `${el.tagName.toLowerCase()}.${classes.slice(0, 2).join('.')}`;
        return null;
    };

    const learnSelector = (el) => {
        const sel = buildSelector(el);
        if (!sel) return;
        const list = Array.isArray(learnedMap[host]) ? learnedMap[host] : [];
        if (list.includes(sel)) return;
        learnedMap[host] = [...list.slice(-9), sel];
        GM_setValue('aak_learned', learnedMap);
        log('Learned selector for', host, ':', sel);
    };

    function injectDashboard() {
        if (window.top !== window.self || !document.body || document.getElementById('aak-root')) return;
        const learnedCount = (learnedMap[host] || []).length;
        const mk = (tag, css, text) => {
            const el = document.createElement(tag);
            if (css) el.style.cssText = css;
            if (text) el.textContent = text;
            return el;
        };
        const mkCheck = (id, checked, labelText, mb = '8px') => {
            const lbl = mk('label', `display:flex; align-items:center; gap:8px; margin-bottom:${mb}; cursor:pointer; color:#f8fafc;`);
            const inp = mk('input', 'appearance:auto !important; -webkit-appearance:auto !important; width:15px !important; height:15px !important; min-width:15px !important; margin:0 !important; padding:0 !important; opacity:1 !important; position:static !important; accent-color:#4cc9f0; cursor:pointer;');
            inp.type = 'checkbox';
            inp.id = id;
            inp.checked = checked;
            lbl.appendChild(inp);
            lbl.appendChild(document.createTextNode(labelText));
            return lbl;
        };

        const dash = mk('div');
        dash.id = 'aak-root';

        const panel = mk('div', 'display:none; position:fixed; top:50px; right:20px; width:300px; background:#1e293b; color:white; border:1px solid #4361ee; border-radius:12px; z-index:2147483647; padding:18px; font-family:sans-serif; font-size:14px; line-height:1.4; text-align:left; box-shadow:0 10px 30px rgba(0,0,0,0.5);');
        panel.id = 'aak-dash';
        panel.appendChild(mk('h3', 'color:#4cc9f0; margin:0 0 12px 0; font-size:16px;', 'Elite X Settings'));
        panel.appendChild(mkCheck('c-en', config.enabled, 'Enable Protection'));
        panel.appendChild(mkCheck('c-sp', config.spoof, 'Referrer Spoof'));
        panel.appendChild(mkCheck('c-st', config.strict, 'Strict Mode'));
        panel.appendChild(mkCheck('c-db', config.debug, 'Debug Logs'));
        panel.appendChild(mkCheck('c-fl', config.floatBtn, 'Floating Button'));
        panel.appendChild(mkCheck('c-cu', config.cleanUrls, 'Clean Tracking URLs'));
        panel.appendChild(mkCheck('c-bp', config.blockPopups, 'Block Popups'));
        panel.appendChild(mkCheck('c-ac', config.allowCopy, 'Allow Copy / Right-Click'));
        panel.appendChild(mkCheck('c-hc', config.hideCookies, 'Hide Cookie Banners'));
        panel.appendChild(mkCheck('c-hl', config.hideLoginWalls, 'Hide Login Walls'));
        panel.appendChild(mkCheck('c-wl', config.whitelisted, `Whitelist ${host}`, '12px'));

        const row = mk('div', 'display:flex; gap:8px; margin-bottom:8px;');
        const pickBtn = mk('button', 'flex:1; background:#0f172a; color:#4cc9f0; border:1px solid #4cc9f0; padding:7px; border-radius:5px; cursor:pointer; font-size:12px;', 'Pick Overlay');
        pickBtn.id = 's-pick';
        pickBtn.type = 'button';
        const rstBtn = mk('button', 'flex:1; background:#0f172a; color:#f8fafc; border:1px solid #475569; padding:7px; border-radius:5px; cursor:pointer; font-size:12px;', `Reset (${learnedCount})`);
        rstBtn.id = 's-rst';
        rstBtn.type = 'button';
        row.appendChild(pickBtn);
        row.appendChild(rstBtn);
        panel.appendChild(row);

        const savBtn = mk('button', 'width:100%; background:#4361ee; color:white; border:none; padding:8px; border-radius:5px; cursor:pointer; font-weight:bold;', 'Save & Reload');
        savBtn.id = 's-sav';
        savBtn.type = 'button';
        panel.appendChild(savBtn);

        const togglePanel = () => {
            panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
        };
        dash.appendChild(panel);

        if (config.floatBtn && !document.querySelector('video')) {
            const togBtn = mk('button', 'position:fixed; bottom:20px; right:20px; z-index:2147483647; background:#4361ee; color:white; border:none; border-radius:50%; width:40px; height:40px; cursor:pointer; box-shadow:0 4px 10px rgba(0,0,0,0.3);', '⚙️');
            togBtn.id = 's-tog';
            togBtn.type = 'button';
            togBtn.setAttribute('aria-label', 'Elite X Settings');
            togBtn.onclick = togglePanel;
            dash.appendChild(togBtn);
        }
        document.body.appendChild(dash);

        document.addEventListener('keydown', (e) => {
            if (e.altKey && e.key.toLowerCase() === 'x') togglePanel();
        });

        if (typeof GM_registerMenuCommand === 'function') {
            GM_registerMenuCommand('⚙️ Elite X Settings (Alt+X)', togglePanel);
        }

        document.getElementById('s-rst').onclick = () => {
            delete learnedMap[host];
            GM_setValue('aak_learned', learnedMap);
            document.getElementById('s-rst').textContent = 'Reset (0)';
            log('Cleared learned rules for', host);
        };

        document.getElementById('s-pick').onclick = () => {
            document.getElementById('aak-dash').style.display = 'none';
            let prevEl = null;
            let prevOutline = '';
            const cleanup = () => {
                if (prevEl) prevEl.style.outline = prevOutline;
                document.body.style.cursor = '';
                document.removeEventListener('mouseover', onOver, true);
                document.removeEventListener('click', onPick, true);
                document.removeEventListener('keydown', onKey, true);
            };
            const onOver = (e) => {
                if (e.target.closest?.('#aak-root')) return;
                if (prevEl) prevEl.style.outline = prevOutline;
                prevEl = e.target;
                prevOutline = prevEl.style.outline;
                prevEl.style.outline = '2px solid #ef4444';
            };
            const onPick = (e) => {
                if (e.target.closest?.('#aak-root')) return;
                e.preventDefault();
                e.stopPropagation();
                const target = e.target;
                cleanup();
                learnSelector(target);
                target.style.display = 'none';
                target.remove();
            };
            const onKey = (e) => { if (e.key === 'Escape') cleanup(); };
            document.body.style.cursor = 'crosshair';
            document.addEventListener('mouseover', onOver, true);
            document.addEventListener('click', onPick, true);
            document.addEventListener('keydown', onKey, true);
        };

        document.getElementById('s-sav').onclick = () => {
            GM_setValue('aak_enabled', document.getElementById('c-en').checked);
            GM_setValue('aak_spoof', document.getElementById('c-sp').checked);
            GM_setValue('aak_strict', document.getElementById('c-st').checked);
            GM_setValue('aak_debug', document.getElementById('c-db').checked);
            GM_setValue('aak_float', document.getElementById('c-fl').checked);
            GM_setValue('aak_clean_urls', document.getElementById('c-cu').checked);
            GM_setValue('aak_block_popups', document.getElementById('c-bp').checked);
            GM_setValue('aak_allow_copy', document.getElementById('c-ac').checked);
            GM_setValue('aak_hide_cookies', document.getElementById('c-hc').checked);
            GM_setValue('aak_hide_login', document.getElementById('c-hl').checked);
            const wlChecked = document.getElementById('c-wl').checked;
            const nextWl = wlChecked
                ? [...new Set([...whitelist, host])]
                : whitelist.filter(h => h !== host);
            GM_setValue('aak_whitelist', nextWl);
            location.reload();
        };
    }

    // Settings bridge for the official landing page (m0ofex.github.io/AakEliteX) & localhost
    if (host === 'm0ofex.github.io' || host === 'localhost' || host === '127.0.0.1') {
        const sendState = () => window.postMessage({
            type: 'AAK_STATE',
            version: (typeof GM_info !== 'undefined' && GM_info?.script?.version) || '4.8.0',
            settings: {
                enabled: GM_getValue('aak_enabled', true),
                spoof: GM_getValue('aak_spoof', true),
                strict: GM_getValue('aak_strict', false),
                debug: GM_getValue('aak_debug', false),
                floatBtn: GM_getValue('aak_float', false),
                cleanUrls: GM_getValue('aak_clean_urls', false),
                blockPopups: GM_getValue('aak_block_popups', false),
                allowCopy: GM_getValue('aak_allow_copy', false),
                hideCookies: GM_getValue('aak_hide_cookies', false),
                hideLoginWalls: GM_getValue('aak_hide_login', false),
                blockedCount: GM_getValue('aak_blocked_count', 0),
                whitelist: GM_getValue('aak_whitelist', []),
                learned: GM_getValue('aak_learned', {})
            }
        }, '*');
        window.addEventListener('message', (e) => {
            if (e.source !== window || !e.data || typeof e.data.type !== 'string') return;
            if (e.data.type === 'AAK_GET_STATE') sendState();
            if (e.data.type === 'AAK_SET_SETTINGS' && e.data.settings) {
                const s = e.data.settings;
                if (typeof s.enabled === 'boolean') GM_setValue('aak_enabled', s.enabled);
                if (typeof s.spoof === 'boolean') GM_setValue('aak_spoof', s.spoof);
                if (typeof s.strict === 'boolean') GM_setValue('aak_strict', s.strict);
                if (typeof s.debug === 'boolean') GM_setValue('aak_debug', s.debug);
                if (typeof s.floatBtn === 'boolean') GM_setValue('aak_float', s.floatBtn);
                if (typeof s.cleanUrls === 'boolean') GM_setValue('aak_clean_urls', s.cleanUrls);
                if (typeof s.blockPopups === 'boolean') GM_setValue('aak_block_popups', s.blockPopups);
                if (typeof s.allowCopy === 'boolean') GM_setValue('aak_allow_copy', s.allowCopy);
                if (typeof s.hideCookies === 'boolean') GM_setValue('aak_hide_cookies', s.hideCookies);
                if (typeof s.hideLoginWalls === 'boolean') GM_setValue('aak_hide_login', s.hideLoginWalls);
                if (typeof s.blockedCount === 'number') GM_setValue('aak_blocked_count', s.blockedCount);
                if (Array.isArray(s.whitelist)) GM_setValue('aak_whitelist', s.whitelist);
                if (s.learned && typeof s.learned === 'object') GM_setValue('aak_learned', s.learned);
                sendState();
            }
        });
        document.readyState === 'loading'
            ? document.addEventListener('DOMContentLoaded', sendState)
            : sendState();
        return;
    }

    if (!config.enabled || config.whitelisted) {
        document.readyState === 'loading'
            ? document.addEventListener('DOMContentLoaded', injectDashboard)
            : injectDashboard();
        return;
    }

    // Opt-in privacy & annoyance utilities
    if (config.cleanUrls && location.search && typeof history !== 'undefined' && typeof history.replaceState === 'function') {
        try {
            const url = new URL(location.href);
            const trackingParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid', 'mc_cid', 'mc_eid'];
            let changed = false;
            for (const p of trackingParams) {
                if (url.searchParams.has(p)) {
                    url.searchParams.delete(p);
                    changed = true;
                }
            }
            if (changed) {
                history.replaceState(null, '', url.toString());
                log('Cleaned tracking params from URL');
            }
        } catch (e) {}
    }

    if (config.blockPopups) {
        const popupStub = () => ({ closed: false });
        try {
            if (typeof unsafeWindow !== 'undefined' && unsafeWindow) {
                unsafeWindow.open = popupStub;
            }
        } catch (e) {}
        try {
            window.open = popupStub;
        } catch (e) {}
        log('Popup blocker active');
    }

    if (config.allowCopy) {
        GM_addStyle('* { user-select: text !important; -webkit-user-select: text !important; }');
        ['copy', 'contextmenu', 'selectstart'].forEach(ev => {
            document.addEventListener(ev, (e) => e.stopPropagation(), true);
        });
        log('Allow copy active');
    }

    if (config.hideCookies) {
        GM_addStyle(`
            #onetrust-banner-sdk, #CybotCookiebotDialog, .cc-window, [id*="cookie-banner"], [class*="cookie-consent"] {
                display: none !important;
                visibility: hidden !important;
                pointer-events: none !important;
                opacity: 0 !important;
            }
        `);
        log('Hide cookie banners active');
    }

    if (config.hideLoginWalls) {
        GM_addStyle(`
            [class*="login-wall"], [class*="signup-wall"], [id*="login-modal"] {
                display: none !important;
                visibility: hidden !important;
                pointer-events: none !important;
                opacity: 0 !important;
            }
        `);
        log('Hide login walls active');
    }

    // Sites with aggressive anti-tamper freeze loops (e.g. Aternos)
    if (/(^|\.)aternos\.org$/i.test(host)) {
        try {
            const pageWin = typeof unsafeWindow !== 'undefined' ? unsafeWindow : window;
            const OrigProxy = pageWin.Proxy;
            if (OrigProxy) {
                pageWin.Proxy = function(target, handler) {
                    try {
                        if (target && JSON.stringify(target) === '{}' && handler) {
                            handler.get = () => () => true;
                        }
                    } catch (e) {}
                    return new OrigProxy(target, handler);
                };
            }
        } catch (e) {}

        const tryContinue = () => {
            injectDashboard();
            let tries = 0;
            let hidden = 0;
            const timer = setInterval(() => {
                tries++;
                // Hide (never remove) only the full-screen adblock wall: fixed + inline z-index + adblock text
                if (hidden < 5) {
                    [...document.querySelectorAll('div')].forEach(el => {
                        const s = el.style;
                        if (!s || !s.zIndex || s.position !== 'fixed' || el.hasAttribute?.('data-aak-nuked')) return;
                        if (!(el.textContent || '').toLowerCase().includes('you are using an adblocker')) return;
                        el.setAttribute('data-aak-nuked', '1');
                        s.setProperty('pointer-events', 'none', 'important');
                        s.setProperty('opacity', '0', 'important');
                        s.setProperty('z-index', '-9999', 'important');
                        if (document.documentElement?.style) document.documentElement.style.overflow = 'auto';
                        if (document.body?.style) document.body.style.overflow = 'auto';
                        hidden++;
                        log('Hid Aternos adblock wall');
                    });
                }
                const btn = [...document.querySelectorAll('div, button, a')].find(
                    el => el.children.length <= 1 && (el.textContent || '').trim().toLowerCase() === 'continue with adblocker anyway'
                );
                if (btn) {
                    log('Clicking native continue button on', host);
                    btn.click();
                }
                if (tries >= 20) clearInterval(timer);
            }, 500);
        };
        document.readyState === 'loading'
            ? document.addEventListener('DOMContentLoaded', tryContinue)
            : tryContinue();
        return;
    }

    // 2. CLOAKING, BAIT & FRAMEWORK NEUTRALIZATION
    if (config.spoof) {
        try {
            Object.defineProperty(document, 'referrer', { get: () => 'https://t.co/', configurable: true });
            log('Referrer spoofed');
        } catch (e) {
            log('Referrer spoof blocked:', e.message);
        }
    }

    const noop = () => {};
    const babStub = {
        onDetected: () => babStub,
        onNotDetected: (fn) => { if (typeof fn === 'function') setTimeout(fn, 0); return babStub; },
        on: (detected, fn) => (!detected && typeof fn === 'function' ? setTimeout(fn, 0) : null, babStub),
        check: noop,
        emitEvent: noop,
        setOption: noop,
        clearEvent: noop
    };

    try {
        Object.assign(window, {
            canRunAds: true,
            isAdblockerActive: false,
            adsAllowed: true,
            adBlockEnabled: false,
            isAdBlockActive: false,
            adsBlocked: false,
            adblock: false,
            adblock2: false,
            turnoff: true,
            canCheckAds: true,
            canABP: true,
            ads_loaded: true,
            adBlockDetected: noop,
            blockAdBlock: babStub,
            fuckAdBlock: babStub,
            sniffAdBlock: babStub
        });
        window._sp_ = window._sp_ || {};
        window._sp_.config = window._sp_.config || {};
        if (!window._sp_.config.content_control_callback) {
            window._sp_.config.content_control_callback = noop;
        }
    } catch (e) {
        log('Global bait assign failed:', e.message);
    }

    const DB = {
        selectors: [
            'dialog.adblock', '#adblock-message', '.adblock-message',
            '.fc-ab-root', '.fc-ab-dialog', '.fc-dialog-overlay',
            '.tp-modal', '.tp-backdrop',
            '.ignielAdBlock', '.adblock-outer', '.adblock-inner',
            '.adblock-modal', '.adblock-overlay', '.adblock-backdrop', '.adblock-popup',
            '#adblock-overlay', '#paywall', '.paywall-modal',
            '#anti_adblock', '#ad_blocking', '#adbocker_alt'
        ],
        keys: [
            'adblock', 'ad blocker', 'ad-blocker', 'whitelist',
            'ads aren\'t being displayed', 'allow ads', 'disable ad blocking',
            'supporting ads', 'subscribe to read', 'disable your ad', 'turn off your ad',
            'حظر الإعلانات', 'تعطيل برنامج', 'مانع الإعلانات'
        ]
    };

    const tech = {
        fixUI: () => {
            ['no-scroll', 'blocked', 'adblock-active', 'tp-modal-open'].forEach(cls => {
                if (document.documentElement?.classList.contains(cls)) document.documentElement.classList.remove(cls);
                if (document.body?.classList.contains(cls)) document.body.classList.remove(cls);
            });
        },
        isEvil: (el) => {
            if (!el || el.nodeType !== 1 || el === document.body || el === document.documentElement || el.closest?.('#aak-root, [data-aak-nuked]')) return false;
            if (/^(NAV|HEADER|ASIDE)$/.test(el.tagName)) return false;
            const isOpenDialog = el.tagName === 'DIALOG' && el.hasAttribute?.('open');
            const style = window.getComputedStyle(el);
            if (!isOpenDialog) {
                if (style.position !== 'fixed' && style.position !== 'sticky') return false;
                const zIndex = parseInt(style.zIndex, 10) || 0;
                const minZ = config.strict ? 100 : 999;
                if (zIndex <= minZ) return false;
            }
            const text = (el.textContent || '').toLowerCase();
            if (!DB.keys.some(k => text.includes(k))) return false;
            if (config.strict || isOpenDialog) return true;
            const rect = el.getBoundingClientRect();
            return rect.width >= window.innerWidth * 0.35 && rect.height >= window.innerHeight * 0.25;
        },
        nuke: (el, shouldLearn = false) => {
            if (!el || el === document.body || el === document.documentElement || el.closest?.('#aak-root, [data-aak-nuked]')) return;
            const now = Date.now();
            tech._nukeWindow = (tech._nukeWindow || []).filter(t => now - t < 2000);
            if (tech._nukeWindow.length >= 15) {
                log('Circuit breaker tripped — disconnecting observer');
                observer.disconnect();
                return;
            }
            tech._nukeWindow.push(now);
            if (shouldLearn) learnSelector(el);
            log('Nuked:', el.tagName, el.className || el.id || '');
            el.setAttribute('data-aak-nuked', '1');
            el.setAttribute('aria-hidden', 'true');
            blockedCount += 1;
            GM_setValue('aak_blocked_count', blockedCount);
            if (typeof el.close === 'function') { try { el.close(); } catch (e) {} }
            const set = (p, v) => el.style?.setProperty ? el.style.setProperty(p, v, 'important') : (el.style[p] = v);
            if (el.tagName === 'DIALOG') {
                set('display', 'none');
            } else {
                set('position', 'fixed');
                set('left', '-99999px');
                set('top', '-99999px');
                set('z-index', '-9999');
            }
            set('pointer-events', 'none');
            if (document.documentElement?.style) document.documentElement.style.overflow = 'auto';
            if (document.body?.style) document.body.style.overflow = 'auto';
        }
    };

    const scan = (root) => {
        if (!root || (root.nodeType !== 1 && root.nodeType !== 11) || root.closest?.('#aak-root, [data-aak-nuked]')) return;

        // A. Static + Learned Selectors
        const learned = Array.isArray(learnedMap[host]) ? learnedMap[host] : [];
        const allSelectors = [...DB.selectors, ...learned].join(',');
        try {
            root.querySelectorAll?.(allSelectors).forEach(el => tech.nuke(el));
        } catch (e) {
            DB.selectors.forEach(sel => root.querySelectorAll?.(sel).forEach(el => tech.nuke(el)));
        }

        // B. Text Heuristics (Targeting Arabic & English Keywords + randomized-ID overlays like Aternos)
        root.querySelectorAll?.('*').forEach(el => {
            if (el.shadowRoot && !el.closest?.('#aak-root, [data-aak-nuked]')) scan(el.shadowRoot);
            if (el.children.length <= 1 && !/^(SCRIPT|STYLE|SVG|NOSCRIPT|BODY|HTML)$/.test(el.tagName)) {
                const text = (el.textContent || '').toLowerCase().trim();
                if (text === 'continue with adblocker anyway' && typeof el.click === 'function') {
                    log('Clicking bypass button:', text);
                    el.click();
                    return;
                }
                if (el.children.length === 0 && DB.keys.some(k => text.includes(k))) {
                    const container = el.closest('div[class*="adblock"], div[class*="AdBlock"], [id*="adblock"], [class*="fc-"]');
                    if (container) {
                        tech.nuke(container, true);
                        return;
                    }
                    let p = el.parentElement;
                    for (let i = 0; i < 6 && p && p !== document.body && p !== document.documentElement; i++, p = p.parentElement) {
                        if (tech.isEvil(p)) {
                            tech.nuke(p);
                            break;
                        }
                    }
                }
            }
        });

        if (root.shadowRoot) scan(root.shadowRoot);
        if (tech.isEvil(root)) tech.nuke(root, true);
    };

    const pendingNodes = new Set();
    let scanTimer = null;
    const observer = new MutationObserver(mutations => {
        mutations.forEach(m => m.addedNodes.forEach(node => {
            if (node.nodeType === 1 && !node.closest?.('#aak-root, [data-aak-nuked]')) {
                pendingNodes.add(node);
            }
        }));
        if (!pendingNodes.size || scanTimer) return;
        scanTimer = setTimeout(() => {
            scanTimer = null;
            tech.fixUI();
            const batch = [...pendingNodes];
            pendingNodes.clear();
            batch.forEach(scan);
        }, 150);
    });

    const init = () => {
        tech.fixUI();
        if (document.body) scan(document.body);
        observer.observe(document.documentElement, { childList: true, subtree: true });
        injectDashboard();
    };

    GM_addStyle(`
        [class*="igniel"], [class*="AdBlock"], [id*="AdBlock"], dialog.adblock, #adblock-message, .fc-ab-root, .fc-ab-dialog, .tp-modal, .tp-backdrop {
            display: none !important;
            visibility: hidden !important;
            pointer-events: none !important;
            opacity: 0 !important;
        }
        [data-aak-nuked="1"]:not(dialog), :fullscreen #s-tog, :-webkit-full-screen #s-tog {
            position: fixed !important;
            left: -99999px !important;
            top: -99999px !important;
            z-index: -9999 !important;
            pointer-events: none !important;
        }
        ${config.strict ? '[class*="blur"], [class*="paywall"] { filter: none !important; -webkit-filter: none !important; }' : ''}
    `);

    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
