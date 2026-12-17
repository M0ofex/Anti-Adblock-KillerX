// ==UserScript==
// @name         Anti-AdblockElite X
// @version      4.4.0
// @namespace    https://github.com/M0ofex/Anti-Adblock-KillerX
// @description  bypass for Adblock detectors and soft paywalls.
// @author       Mofex_
// @license      MIT
// @match        *://*/*
// @grant        GM_addStyle
// @grant        GM_getValue
// @grant        GM_setValue
// @run-at       document-start
// @updateURL    https://raw.githubusercontent.com/M0ofex/Anti-Adblock-KillerX/main/AakXScript.user.js
// @downloadURL  https://raw.githubusercontent.com/M0ofex/Anti-Adblock-KillerX/main/AakXScript.user.js
// ==/UserScript==

(function() {
    'use strict';

    // 1. CONFIGURATION & STATE
    const config = {
        enabled: GM_getValue('aak_enabled', true),
        spoof: GM_getValue('aak_spoof', true),
        strict: GM_getValue('aak_strict', false),
        debug: GM_getValue('aak_debug', false)
    };

    const log = (...args) => {
        if (config.debug) console.log('[Elite X]', ...args);
    };

    if (!config.enabled) {
        document.readyState === 'loading'
            ? document.addEventListener('DOMContentLoaded', () => injectDashboard())
            : injectDashboard();
        return;
    }

    // 2. CLOAKING & BAIT
    if (config.spoof) {
        try {
            Object.defineProperty(document, 'referrer', { get: () => "https://t.co/", configurable: true });
            log('Referrer spoofed');
        } catch (e) {
            log('Referrer spoof blocked:', e.message);
        }
    }
    Object.assign(window, { canRunAds: true, isAdblockerActive: false, adsAllowed: true });

    const DB = {
        selectors: [
            '.adblock', '.paywall', '#paywall',
            '.fc-ab-root', '.tp-modal',
            '.ignielAdBlock', '.adblock-outer', '.adblock-inner'
        ],
        keys: ['adblock', 'whitelist', 'supporting ads', 'subscribe to read', 'disable your ad', 'حظر الإعلانات'] // أضفنا الكلمة بالعربية
    };

    const tech = {
        fixUI: () => {
            ['no-scroll', 'blocked', 'adblock-active'].forEach(cls => {
                if (document.documentElement?.classList.contains(cls)) document.documentElement.classList.remove(cls);
                if (document.body?.classList.contains(cls)) document.body.classList.remove(cls);
            });
        },
        isEvil: (el) => {
            if (!el || el.nodeType !== 1) return false;
            const style = window.getComputedStyle(el);
            const zIndex = parseInt(style.zIndex, 10) || 0;
            const minZ = config.strict ? 100 : 999;
            if (zIndex <= minZ || style.position !== 'fixed') return false;
            const text = (el.innerText || '').toLowerCase();
            return DB.keys.some(k => text.includes(k));
        },
        nuke: (el) => {
            if (!el || el === document.body || el === document.documentElement || el.closest?.('#aak-root')) return;
            log('Nuked:', el.tagName, el.className || el.id || '');
            el.style.display = 'none';
            el.setAttribute('aria-hidden', 'true');
            requestAnimationFrame(() => el.remove());
        }
    };

    // 3. SETTINGS DASHBOARD INJECTION
    function injectDashboard() {
        if (!document.body) return;
        const dash = document.createElement('div');
        dash.id = 'aak-root';
        dash.innerHTML = `
            <div id="aak-dash" style="display:none; position:fixed; top:50px; right:50px; width:300px; background:#1e293b; color:white; border:1px solid #4361ee; border-radius:12px; z-index:999999; padding:20px; font-family:sans-serif; font-size:14px; line-height:1.4; text-align:left; box-shadow:0 10px 30px rgba(0,0,0,0.5);">
                <h3 style="color:#4cc9f0; margin:0 0 15px 0; font-size:16px;">Elite X Settings</h3>
                <label style="display:block; margin-bottom:10px; cursor:pointer;"><input type="checkbox" id="c-en" ${config.enabled?'checked':''}> Enable Protection</label>
                <label style="display:block; margin-bottom:10px; cursor:pointer;"><input type="checkbox" id="c-sp" ${config.spoof?'checked':''}> Referrer Spoof</label>
                <label style="display:block; margin-bottom:10px; cursor:pointer;"><input type="checkbox" id="c-st" ${config.strict?'checked':''}> Strict Mode</label>
                <label style="display:block; margin-bottom:15px; cursor:pointer;"><input type="checkbox" id="c-db" ${config.debug?'checked':''}> Debug Logs</label>
                <button id="s-sav" type="button" style="width:100%; background:#4361ee; color:white; border:none; padding:8px; border-radius:5px; cursor:pointer; font-weight:bold;">Save & Reload</button>
            </div>
            <button id="s-tog" type="button" aria-label="Elite X Settings" style="position:fixed; bottom:20px; right:20px; z-index:999999; background:#4361ee; color:white; border:none; border-radius:50%; width:40px; height:40px; cursor:pointer; box-shadow:0 4px 10px rgba(0,0,0,0.3);">⚙️</button>
        `;
        document.body.appendChild(dash);

        document.getElementById('s-tog').onclick = () => {
            const d = document.getElementById('aak-dash');
            d.style.display = d.style.display === 'none' ? 'block' : 'none';
        };
        document.getElementById('s-sav').onclick = () => {
            GM_setValue('aak_enabled', document.getElementById('c-en').checked);
            GM_setValue('aak_spoof', document.getElementById('c-sp').checked);
            GM_setValue('aak_strict', document.getElementById('c-st').checked);
            GM_setValue('aak_debug', document.getElementById('c-db').checked);
            location.reload();
        };
    };

    // 2. THE IMPROVED ENGINE
    const scan = (root) => {
        // A. Static Selectors
        root.querySelectorAll?.(DB.selectors.join(',')).forEach(tech.nuke);

        // B. Text Heuristics (Targeting Arabic & English Keywords)
        const allElements = root.querySelectorAll?.('*') || [];
        allElements.forEach(el => {
            if (el.children.length === 0 && !/^(SCRIPT|STYLE|SVG|NOSCRIPT)$/.test(el.tagName)) {
                const text = el.innerText || '';
                const matched = text.includes('حظر الإعلانات') || text.includes('تعطيل برنامج') ||
                    (config.strict && DB.keys.some(k => text.toLowerCase().includes(k)));
                if (matched) {
                    const container = el.closest('div[class*="adblock"], div[class*="AdBlock"], [id*="adblock"]');
                    if (container) tech.nuke(container);
                }
            }
        });

        if (tech.isEvil(root)) tech.nuke(root);
    };

    const observer = new MutationObserver(mutations => {
        tech.fixUI();
        mutations.forEach(m => m.addedNodes.forEach(node => {
            if (node.nodeType === 1) scan(node);
        }));
    });

    const init = () => {
        tech.fixUI();
        if (document.body) scan(document.body);
        observer.observe(document.documentElement, { childList: true, subtree: true });
        injectDashboard();
    };

    GM_addStyle(`
        [class*="igniel"], [class*="AdBlock"], [id*="AdBlock"] { 
            display: none !important; 
            visibility: hidden !important; 
            pointer-events: none !important; 
            opacity: 0 !important; 
        }
        
        html, body { 
            overflow: auto !important; 
            height: auto !important; 
            position: relative !important;
            pointer-events: auto !important;
            user-select: auto !important;
        }
        ${config.strict ? '[class*="blur"], [class*="paywall"] { filter: none !important; -webkit-filter: none !important; }' : ''}
    `);

    document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', init) : init();
})();
