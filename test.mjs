import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const scriptSource = fs.readFileSync(new URL('./AakXScript.user.js', import.meta.url), 'utf8');

function runScript({ store = {}, host = 'example.com', href = `https://${host}/`, elements = [] } = {}) {
    const removed = [];
    const addedStyles = [];
    const listeners = {};
    const replacedUrls = [];
    const makeClassList = (arr) => {
        const s = new Set(arr);
        return {
            contains: (c) => s.has(c),
            remove: (c) => s.delete(c),
            has: (c) => s.has(c),
            [Symbol.iterator]: () => s.values()
        };
    };
    const classSet = makeClassList(['no-scroll', 'blocked']);

    const matchQuery = (list, sel) => list.filter(el => {
        if (sel === '*') return true;
        return sel.split(',').some(s => {
            s = s.trim();
            if (s === 'dialog.adblock') return el.tagName === 'DIALOG' && el.classList.has('adblock');
            if (s.startsWith('.')) return el.classList.has(s.slice(1));
            if (s.startsWith('#')) return el.id === s.slice(1);
            return el.tagName === s.toUpperCase();
        });
    });

    const makeEl = (spec) => {
        const shadowElObjs = spec.shadowRoot ? spec.shadowRoot.map(makeEl) : null;
        return {
            nodeType: 1,
            tagName: (spec.tagName || 'DIV').toUpperCase(),
            id: spec.id || '',
            className: spec.className || '',
            classList: makeClassList((spec.className || '').split(/\s+/).filter(Boolean)),
            innerText: spec.innerText || '',
            textContent: spec.innerText || '',
            click: spec.click,
            children: spec.children || [],
            parentElement: spec.parentElement || null,
            _style: spec._style,
            style: {},
            attrs: {},
            shadowRoot: shadowElObjs ? {
                nodeType: 11,
                querySelectorAll: (sel) => matchQuery(shadowElObjs, sel)
            } : null,
            hasAttribute(a) { return a in this.attrs; },
            close() { this.closed = true; },
            setAttribute(k, v) { this.attrs[k] = v; if (k === 'data-aak-nuked') removed.push(this); },
            remove() { removed.push(this); },
            closest(sel) {
                if (sel.includes('#aak-root') && this.id === 'aak-root') return this;
                if (spec.closestMatch && sel.includes(spec.closestMatch)) return this;
                return null;
            },
            getBoundingClientRect() { return spec.rect || { width: 800, height: 600 }; },
            querySelectorAll(sel) { return matchQuery(elObjs, sel); }
        };
    };

    const elObjs = elements.map(makeEl);
    const bodyEl = {
        nodeType: 1,
        id: 'body',
        classList: classSet,
        style: {},
        appended: [],
        appendChild(n) { this.appended.push(n); },
        querySelectorAll(sel) { return makeEl({}).querySelectorAll(sel); }
    };

    const doc = {
        readyState: 'complete',
        referrer: 'https://google.com/',
        documentElement: { nodeType: 1, classList: makeClassList(['no-scroll']) },
        body: bodyEl,
        querySelectorAll(sel) { return bodyEl.querySelectorAll(sel); },
        createElement(tag) {
            return {
                id: '', tagName: tag.toUpperCase(), style: { cssText: '' }, children: [],
                setAttribute() {},
                appendChild(c) { this.children.push(c); return c; }
            };
        },
        createTextNode(t) { return { nodeType: 3, textContent: t }; },
        getElementById(id) {
            if (id === 'aak-root') return bodyEl.appended.find(n => n.id === 'aak-root') || null;
            return { style: { display: 'none' }, checked: true, textContent: '', onclick: null };
        },
        addEventListener(ev, fn) { listeners[ev] = fn; }
    };

    function HTMLElement() {}
    Object.defineProperty(HTMLElement.prototype, 'offsetHeight', {
        configurable: true,
        get() { return 0; }
    });

    const parsedHref = new URL(href);
    const unsafeWin = { open: () => ({ original: true }) };
    const win = {
        location: { hostname: host, href, search: parsedHref.search, reload() {} },
        history: { replaceState(_state, _title, url) { replacedUrls.push(url); } },
        URL,
        URLSearchParams,
        unsafeWindow: unsafeWin,
        open: () => ({ original: true }),
        innerWidth: 1000,
        innerHeight: 800,
        document: doc,
        HTMLElement,
        MutationObserver: class { observe() {} },
        requestAnimationFrame: (fn) => fn(),
        getComputedStyle: (el) => el._style || { position: 'fixed', zIndex: '2000' },
        setTimeout,
        setInterval,
        clearInterval,
        console,
        GM_addStyle: (css) => addedStyles.push(css),
        GM_getValue: (k, def) => (k in store ? store[k] : def),
        GM_setValue: (k, v) => { store[k] = v; }
    };
    win.window = win;
    win.self = win;
    win.top = win;

    vm.runInNewContext(scriptSource, win);
    return { win, unsafeWin, doc, bodyEl, store, removed, addedStyles, elObjs, replacedUrls };
}

// 1. Bait globals & BlockAdBlock stub
{
    const { win } = runScript();
    assert.equal(win.canRunAds, true);
    assert.equal(win.isAdblockerActive, false);
    assert.equal(win.adsAllowed, true);
    assert.equal(win.document.referrer, 'https://t.co/');
    let called = false;
    win.blockAdBlock.onNotDetected(() => { called = true; });
    await new Promise(r => setTimeout(r, 20));
    assert.equal(called, true, 'BlockAdBlock onNotDetected should fire');
}

// 2. Framework selector nuking + scroll recovery + per-site learning
{
    const store = {};
    const { removed, bodyEl } = runScript({
        store,
        host: 'news.test',
        elements: [
            { className: 'fc-ab-root', innerText: 'Please disable adblock' },
            { className: 'tp-modal', innerText: 'Subscribe to read' },
            { tagName: 'dialog', className: 'adblock', innerText: "We noticed that ads aren't being displayed." },
            { className: 'ar-wall', innerText: 'يرجى تعطيل برنامج حظر الإعلانات', closestMatch: 'adblock' }
        ]
    });
    assert.ok(removed.some(e => e.classList.has('fc-ab-root')), 'Should nuke .fc-ab-root');
    assert.ok(removed.some(e => e.classList.has('tp-modal')), 'Should nuke .tp-modal');
    assert.ok(removed.some(e => e.tagName === 'DIALOG' && e.closed === true), 'Should close and nuke dialog.adblock');
    const r2 = runScript({
        host: 'random-site.test',
        elements: [
            { tagName: 'SPAN', innerText: 'You are using an adblocker!', parentElement: {
                nodeType: 1, tagName: 'DIV', id: 'randFixed', className: '', classList: [],
                textContent: 'You are using an adblocker!', _style: { position: 'fixed', zIndex: '12669' },
                rect: { width: 1000, height: 800 }, children: [{}], attrs: {}, style: {},
                setAttribute(k, v) { this.attrs[k] = v; if (k === 'data-aak-nuked') this.wasRemoved = true; }, remove() { this.wasRemoved = true; },
                closest() { return null; }, getBoundingClientRect() { return this.rect; }
            } }
        ]
    });
    assert.ok(r2.elObjs[0].parentElement.wasRemoved === true, 'Should nuke randomized-ID fixed overlay via ancestor walk');

    let clicked = false;
    runScript({
        host: 'aternos.org',
        elements: [
            { tagName: 'DIV', innerText: 'Continue with adblocker anyway', click() { clicked = true; } }
        ]
    });
    await new Promise(r => setTimeout(r, 550));
    assert.equal(clicked, true, 'Should auto-click Continue with adblocker anyway on aternos.org');
    assert.equal(bodyEl.classList.has('no-scroll'), false, 'Should remove no-scroll class');
}

// 4. Disabled / whitelisted state still injects dashboard without ReferenceError
{
    const { bodyEl, addedStyles } = runScript({ store: { aak_enabled: false } });
    assert.equal(addedStyles.length, 0, 'Disabled mode should not inject bypass CSS');
    assert.ok(bodyEl.appended.some(n => n.id === 'aak-root'), 'Dashboard should still mount when disabled');

    const wl = runScript({ store: { aak_whitelist: ['safe.test'] }, host: 'safe.test' });
    assert.equal(wl.addedStyles.length, 0, 'Whitelisted site should not inject bypass CSS');
    assert.ok(wl.bodyEl.appended.some(n => n.id === 'aak-root'), 'Dashboard should still mount when whitelisted');
}

// 5. Open Shadow DOM traversal
{
    const shadowOverlayParent = {
        nodeType: 1, tagName: 'DIV', id: 'shadow-fixed', className: '', classList: new Set(),
        textContent: 'You are using an adblocker!', _style: { position: 'fixed', zIndex: '5000' },
        rect: { width: 900, height: 700 }, children: [{}], attrs: {}, style: {},
        setAttribute(k, v) { this.attrs[k] = v; if (k === 'data-aak-nuked') this.wasRemoved = true; },
        remove() { this.wasRemoved = true; },
        closest() { return null; },
        getBoundingClientRect() { return this.rect; }
    };
    const { removed } = runScript({
        host: 'shadow.test',
        elements: [
            {
                tagName: 'DIV',
                id: 'shadow-host',
                children: [{}, {}],
                shadowRoot: [
                    { className: 'fc-ab-root', innerText: 'Please disable adblock' },
                    { tagName: 'SPAN', innerText: 'You are using an adblocker!', parentElement: shadowOverlayParent }
                ]
            }
        ]
    });
    assert.ok(removed.some(e => e.classList.has('fc-ab-root')), 'Should nuke .fc-ab-root inside open shadowRoot');
    assert.equal(shadowOverlayParent.wasRemoved, true, 'Should nuke fixed overlay inside open shadowRoot via heuristic');
}

// 6. Strict Mode excludes NAV, HEADER, and ASIDE in tech.isEvil
{
    const makeSemanticParent = (tagName, id) => ({
        nodeType: 1, tagName, id, className: '', classList: new Set(),
        textContent: 'Please disable adblock', _style: { position: 'fixed', zIndex: '2000' },
        rect: { width: 1000, height: 80 }, children: [{}], attrs: {}, style: {},
        setAttribute(k, v) { this.attrs[k] = v; if (k === 'data-aak-nuked') this.wasRemoved = true; },
        remove() { this.wasRemoved = true; },
        closest() { return null; },
        getBoundingClientRect() { return this.rect; }
    });
    const navEl = makeSemanticParent('NAV', 'site-nav');
    const headerEl = makeSemanticParent('HEADER', 'site-header');
    const asideEl = makeSemanticParent('ASIDE', 'site-aside');
    const divEl = makeSemanticParent('DIV', 'evil-div');

    runScript({
        store: { aak_strict: true },
        host: 'strict.test',
        elements: [
            { tagName: 'SPAN', innerText: 'Please disable adblock', parentElement: navEl },
            { tagName: 'SPAN', innerText: 'Please disable adblock', parentElement: headerEl },
            { tagName: 'SPAN', innerText: 'Please disable adblock', parentElement: asideEl },
            { tagName: 'SPAN', innerText: 'Please disable adblock', parentElement: divEl }
        ]
    });
    assert.notEqual(navEl.wasRemoved, true, 'Strict Mode should not nuke NAV');
    assert.notEqual(headerEl.wasRemoved, true, 'Strict Mode should not nuke HEADER');
    assert.notEqual(asideEl.wasRemoved, true, 'Strict Mode should not nuke ASIDE');
    assert.equal(divEl.wasRemoved, true, 'Strict Mode should still nuke fixed DIV overlay');
}

// 7. cleanUrls strips tracking query params via history.replaceState
{
    const { replacedUrls } = runScript({
        store: { aak_clean_urls: true },
        host: 'shop.test',
        href: 'https://shop.test/item?id=42&utm_source=x&utm_medium=y&utm_campaign=z&utm_term=t&utm_content=c&fbclid=fb&gclid=gc&mc_cid=mc1&mc_eid=mc2'
    });
    assert.equal(replacedUrls.length, 1, 'Should call history.replaceState once');
    assert.equal(replacedUrls[0], 'https://shop.test/item?id=42', 'Should strip tracking params while keeping id=42');

    const clean = runScript({
        store: { aak_clean_urls: true },
        host: 'shop.test',
        href: 'https://shop.test/item?id=42'
    });
    assert.equal(clean.replacedUrls.length, 0, 'Should not call replaceState when no tracking params exist');
}

// 8. blockedCount increments in tech.nuke()
{
    const store = {};
    const { store: outStore } = runScript({
        store,
        host: 'counter.test',
        elements: [
            { className: 'fc-ab-root', innerText: 'Please disable adblock' },
            { className: 'tp-modal', innerText: 'Subscribe to read' }
        ]
    });
    assert.equal(outStore.aak_blocked_count, 2, 'Should increment aak_blocked_count for each nuked element');
}

// 9. blockPopups stubs window.open and unsafeWindow.open
{
    const { win, unsafeWin } = runScript({
        store: { aak_block_popups: true },
        host: 'popup.test'
    });
    assert.equal(win.open('https://ads.test')?.closed, false, 'window.open should return { closed: false }');
    assert.equal(unsafeWin.open('https://ads.test')?.closed, false, 'unsafeWindow.open should return { closed: false }');
}

console.log('All Anti-Adblock Elite X tests passed.');
process.exit(0);
