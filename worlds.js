/**
 * /////////////////////////////////////////////////////////////////////////////
 * //
 * //   W O R L D S
 * //   ===========
 * //   file: worlds.js [the door + the layers on top of the classic]
 * //   tasks:
 * //     [1] the door: 1 to 3 questions drawn from a deck at every visit
 * //     [2] each answer switches one layer + the layers stack
 * //     [3] plus + worm + 1999 + 2099 + day + night
 * //   rules:
 * //     * the classic is the record. a world only changes how it is seen.
 * //     * nothing is remembered. a visit lasts as long as the tab.
 * //       the next visit knocks again (decided 12 + 12 + 26).
 * //     * the door opens on the homepage only. a direct link opens the page.
 * //
 * /////////////////////////////////////////////////////////////////////////////
 *
 *          _________
 *         |  _   _  |
 *         | | | | | |        human
 *         | |_| |_| |          or
 *         |    o    |        worm ?
 *         |  _   _  |
 *         | | | | | |
 *         | |_| |_| |
 *     ____|_________|____
 *
 *  if you are reading this, you already found the other door:
 *  type   ALWorlds.enter('worm', '2099', 'plus', 'night')   in the console.
 */
(function () {
    'use strict';

    // =========================================================================
    // [ 01 ] THE DECK (one question per layer + add a card, never remove one)
    // =========================================================================
    const DECK = [
        { layer: 'creature', a: 'human', b: 'worm' },
        { layer: 'era',      a: '1999',  b: '2099' },
        { layer: 'grain',    a: 'flat',  b: 'plus' },
        { layer: 'light',    a: 'day',   b: 'night' }
    ];
    // the answers that change something (human + flat + day are the classic itself)
    const LAYER_CLASS = { worm: 'w-worm', '1999': 'w-1999', '2099': 'w-2099', plus: 'w-plus' };
    const KEY = 'al:world';
    const root = document.documentElement;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // =========================================================================
    // [ 02 ] THE VISIT (sessionStorage: one tab, one visit + then it forgets)
    // =========================================================================
    function readVisit() {
        try { return JSON.parse(sessionStorage.getItem(KEY)) || null; } catch (e) { return null; }
    }
    function writeVisit(picks) {
        try { sessionStorage.setItem(KEY, JSON.stringify(picks)); } catch (e) {}
    }

    // =========================================================================
    // [ 03 ] ENTER A WORLD (switch the layers on <html> + wake their engines)
    // =========================================================================
    const ENGINES = {};      // filled below: plus + worm + 1999 + 2099
    let awake = [];

    function enter(...picks) {
        picks = picks.flat().filter(Boolean);
        awake.forEach(stop => stop && stop());
        awake = [];
        Object.values(LAYER_CLASS).forEach(c => root.classList.remove(c));
        picks.forEach(p => LAYER_CLASS[p] && root.classList.add(LAYER_CLASS[p]));

        // day + night borrow the sun/moon of components.js without saving it
        if (picks.includes('night') || picks.includes('day')) {
            window.ALStudio && window.ALStudio.setNight(picks.includes('night'), false);
        }
        picks.forEach(p => ENGINES[p] && awake.push(ENGINES[p]()));

        writeVisit(picks);
        const shown = picks.filter(p => !['human', 'flat', 'day'].includes(p));
        const name = document.getElementById('world-name');
        if (name) name.textContent = shown.length ? shown.join(' + ') : 'classic';
        if (shown.length) console.log('%c world: ' + shown.join(' + '), 'font-family:Courier New,monospace;color:#A0A0A0');
        return shown.join(' + ') || 'classic';
    }

    // =========================================================================
    // [ 04 ] THE DOOR (a full sheet of cream + one question at a time)
    // =========================================================================
    function shuffle(list) {
        const a = list.slice();
        for (let i = a.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [a[i], a[j]] = [a[j], a[i]];
        }
        return a;
    }

    function door() {
        if (document.getElementById('al-door')) return;
        const questions = shuffle(DECK).slice(0, 1 + Math.floor(Math.random() * 3));
        const picks = [];
        const back = document.activeElement;

        const d = document.createElement('div');
        d.id = 'al-door';
        d.setAttribute('role', 'dialog');
        d.setAttribute('aria-modal', 'true');
        d.setAttribute('aria-label', 'the door');
        d.innerHTML = `
            <span class="door-brand">arnaud leroy</span>
            <span class="door-count" aria-live="polite"></span>
            <div class="door-q">
                <button type="button" class="door-ans" data-side="a"></button>
                <span class="door-or">or</span>
                <button type="button" class="door-ans" data-side="b"></button>
                <span class="door-mark" aria-hidden="true">?</span>
            </div>
            <div class="door-out" hidden></div>
            <div class="door-foot">
                <button type="button" class="door-skip">[ just the classic ]</button>
                <span class="door-forget">nothing is remembered <span class="plus">+</span> the next visit asks again</span>
            </div>`;
        document.body.appendChild(d);
        document.body.classList.add('door-open');

        const [btnA, btnB] = d.querySelectorAll('.door-ans');
        const count = d.querySelector('.door-count');

        function ask() {
            const q = questions[picks.length];
            btnA.textContent = q.a;
            btnB.textContent = q.b;
            count.textContent = (picks.length + 1) + ' / ' + questions.length;
            d.classList.remove('turn'); void d.offsetWidth; d.classList.add('turn');
            btnA.focus();
        }
        function close(result) {
            const out = d.querySelector('.door-out');
            d.querySelector('.door-q').hidden = true;
            out.hidden = false;
            out.innerHTML = `<span class="door-small">you enter as</span><span class="door-result">${result}<span class="kuten">。</span></span>`;
            count.textContent = 'the door is open';
            setTimeout(() => {
                d.classList.add('leaving');
                setTimeout(() => {
                    d.remove();
                    document.body.classList.remove('door-open');
                    if (back && back.focus) back.focus();
                }, reduced ? 0 : 700);
            }, reduced ? 300 : 1100);
        }
        function pick(side) {
            const q = questions[picks.length];
            picks.push(q[side]);
            if (picks.length < questions.length) return ask();
            close(enter(picks));
        }

        btnA.addEventListener('click', () => pick('a'));
        btnB.addEventListener('click', () => pick('b'));
        d.querySelector('.door-skip').addEventListener('click', () => close(enter([])));
        d.addEventListener('keydown', e => {
            if (e.key === 'Escape') close(enter([]));
            if (e.key === 'Tab') {   // keep the focus inside the door
                const f = [...d.querySelectorAll('button:not([hidden])')];
                const i = f.indexOf(document.activeElement);
                if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
                else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
            }
        });
        ask();
    }

    // =========================================================================
    // [ 05 ] PLUS (every letter is built from the studio's elementary particle)
    // =========================================================================
    ENGINES.plus = function () {
        const made = [];
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });

        // draw a line of text on a small canvas + read it back as a grid of +
        // the cell of a + is taller than wide (about 0.6 : 1.05), so the
        // canvas is read in steps of 2.4px across and 4.2px down.
        function matrix(text, font) {
            const H = 92;
            ctx.font = font;
            const w = Math.ceil(ctx.measureText(text).width) + 6;
            canvas.width = w; canvas.height = H;
            ctx.font = font; ctx.fillStyle = '#000'; ctx.textBaseline = 'top';
            ctx.fillText(text, 3, 6);
            const px = ctx.getImageData(0, 0, w, H).data;
            const rows = [];
            for (let y = 0; y < H; y += 4.2) {
                let r = '';
                for (let x = 0; x < w; x += 2.4) r += px[(Math.round(y) * w + Math.round(x)) * 4 + 3] > 120 ? '+' : ' ';
                rows.push(r.replace(/\s+$/, ''));
            }
            while (rows.length && !rows[0].trim()) rows.shift();
            while (rows.length && !rows[rows.length - 1].trim()) rows.pop();
            return rows;
        }

        function build() {
            made.forEach(m => { m.pre.remove(); m.el.classList.remove('plus-src'); });
            made.length = 0;
            document.querySelectorAll('main h1:not(.visually-hidden), main .hero-statement, main .entry-title, main .p-title').forEach(el => {
                const text = el.innerText.trim();
                if (!text || text.length > 48 || el.offsetParent === null) return;
                const font = 'bold 72px Rockwell, "Rockwell Nova", "Roboto Slab", serif';
                const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
                const rows = lines.flatMap((l, i) => (i ? [''] : []).concat(matrix(l, font)));
                const cols = Math.max(...rows.map(r => r.length));
                const width = el.getBoundingClientRect().width || 300;
                const size = Math.max(3, Math.min(9, width / (cols * 0.6)));
                const pre = document.createElement('pre');
                pre.className = 'plus-matrix';
                pre.setAttribute('aria-hidden', 'true');
                pre.style.fontSize = size.toFixed(1) + 'px';
                pre.textContent = rows.join('\n');
                el.classList.add('plus-src');
                el.after(pre);
                made.push({ el, pre });
            });
        }

        // hover a sentence + it comes apart into plus signs + then it comes back
        function dissolve(e) {
            const el = e.target.closest && e.target.closest('main p, main li, .p-desc, .tb-v');
            if (!el || el.dataset.plusing) return;
            el.dataset.plusing = '1';
            const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
            const kept = [];
            while (walker.nextNode()) {
                const n = walker.currentNode;
                kept.push([n, n.nodeValue]);
                n.nodeValue = n.nodeValue.replace(/[^\s+]/g, '+');
            }
            setTimeout(() => {
                kept.forEach(([n, v]) => { n.nodeValue = v; });
                delete el.dataset.plusing;
            }, 900);
        }

        let t;
        const resize = () => { clearTimeout(t); t = setTimeout(build, 200); };
        (document.fonts ? document.fonts.ready : Promise.resolve()).then(build);
        window.addEventListener('resize', resize);
        document.addEventListener('mouseover', dissolve);
        console.log('%c + + + you are made of plus signs now + + +', 'font-family:Courier New,monospace;color:#002366');
        return () => {
            made.forEach(m => { m.pre.remove(); m.el.classList.remove('plus-src'); });
            window.removeEventListener('resize', resize);
            document.removeEventListener('mouseover', dissolve);
        };
    };

    // =========================================================================
    // [ 06 ] WORM (the same page underground: mud + sag + drip + a trail)
    // =========================================================================
    ENGINES.worm = function () {
        // the mud itself: noise that pushes the pixels around
        const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
        svg.setAttribute('width', '0'); svg.setAttribute('height', '0');
        svg.setAttribute('aria-hidden', 'true');
        svg.style.position = 'absolute';
        svg.innerHTML = `
            <filter id="al-mud" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.010 0.035" numOctaves="2" seed="7">${reduced ? '' : '<animate attributeName="baseFrequency" dur="14s" values="0.010 0.035;0.012 0.039;0.010 0.035" repeatCount="indefinite"/>'}</feTurbulence><feDisplacementMap in="SourceGraphic" scale="5"/></filter>
            <filter id="al-mud-heavy" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="0.02 0.06" numOctaves="2" seed="3"/><feDisplacementMap in="SourceGraphic" scale="14"/></filter>`;
        document.body.appendChild(svg);

        // the trail: wherever the cursor goes, mud is left behind and slides down
        const c = document.createElement('canvas');
        c.id = 'al-trail';
        c.setAttribute('aria-hidden', 'true');
        document.body.appendChild(c);
        const g = c.getContext('2d');
        const blobs = [];
        const fit = () => { c.width = innerWidth; c.height = innerHeight; };
        fit();
        let raf = 0;
        function draw() {
            g.clearRect(0, 0, c.width, c.height);
            for (let i = blobs.length - 1; i >= 0; i--) {
                const b = blobs[i];
                b.y += b.v; b.v += 0.02; b.life -= 0.006; b.r *= 0.998;
                if (b.life <= 0) { blobs.splice(i, 1); continue; }
                g.fillStyle = `rgba(92, 64, 40, ${b.life * 0.55})`;
                g.beginPath(); g.ellipse(b.x, b.y, b.r, b.r * 1.3, 0, 0, Math.PI * 2); g.fill();
            }
            raf = blobs.length ? requestAnimationFrame(draw) : 0;
        }
        function smear(e) {
            if (reduced) return;
            blobs.push({ x: e.clientX, y: e.clientY, r: 3 + Math.random() * 5, v: Math.random() * 0.3, life: 1 });
            if (blobs.length > 220) blobs.shift();
            if (!raf) raf = requestAnimationFrame(draw);
        }

        // the drip: now and then a letter lets go of its heading and falls
        const split = new WeakSet();
        function drip() {
            const heads = [...document.querySelectorAll('main h1, main h2, main .hero-statement')]
                .filter(h => { const r = h.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight && h.innerText.trim(); });
            if (!heads.length) return;
            const h = heads[Math.floor(Math.random() * heads.length)];
            if (!split.has(h)) {
                h.setAttribute('aria-label', h.innerText.trim());
                const walker = document.createTreeWalker(h, NodeFilter.SHOW_TEXT);
                const nodes = [];
                while (walker.nextNode()) nodes.push(walker.currentNode);
                nodes.forEach(n => {
                    const frag = document.createDocumentFragment();
                    [...n.nodeValue].forEach(ch => {
                        const s = document.createElement('span');
                        s.className = 'mud-ch'; s.setAttribute('aria-hidden', 'true'); s.textContent = ch;
                        frag.appendChild(s);
                    });
                    n.replaceWith(frag);
                });
                split.add(h);
            }
            const letters = [...h.querySelectorAll('.mud-ch:not(.drip)')].filter(s => s.textContent.trim());
            if (!letters.length) return;
            const s = letters[Math.floor(Math.random() * letters.length)];
            s.classList.add('drip');
            setTimeout(() => s.classList.remove('drip'), 40000);   // it grows back, slowly
        }

        // the breath: the <animate> inside the noise above (the browser keeps it, no loop here)

        const timer = reduced ? 0 : setInterval(() => { if (!document.hidden) drip(); }, 4500);
        window.addEventListener('resize', fit);
        document.addEventListener('mousemove', smear);
        console.log('%c ~ you are a worm now. the page is soft. ~', 'font-family:Courier New,monospace;color:#7a5532');
        return () => {
            clearInterval(timer); cancelAnimationFrame(raf);
            svg.remove(); c.remove();
            window.removeEventListener('resize', fit);
            document.removeEventListener('mousemove', smear);
        };
    };

    // =========================================================================
    // [ 07 ] 1999 (the studio as a home page on a grey monitor)
    // =========================================================================
    ENGINES['1999'] = function () {
        const bar = document.createElement('div');
        bar.id = 'al-1999-bar';
        bar.innerHTML = `<span>arnaud leroy's home page - netscape navigator</span>
            <span class="w95-btns" aria-hidden="true"><i>_</i><i>&#9633;</i></span>
            <button type="button" class="w95-close" aria-label="leave 1999">x</button>`;
        const strip = document.createElement('div');
        strip.id = 'al-1999-strip';
        strip.setAttribute('aria-hidden', 'true');
        strip.innerHTML = `<span>welcome to my home page !!! <span class="plus">+</span> under construction <span class="plus">+</span> best viewed in 800 x 600 <span class="plus">+</span> sign my guestbook <span class="plus">+</span> this site is y2k ready</span>`;
        document.body.prepend(bar);
        document.body.appendChild(strip);
        bar.querySelector('.w95-close').addEventListener('click', () => enter((readVisit() || []).filter(p => p !== '1999')));
        console.log('%c [ 1999 ] dial-up connected at 56k. please wait...', 'font-family:Times New Roman,serif;color:#0000ee');
        return () => { bar.remove(); strip.remove(); };
    };

    // =========================================================================
    // [ 08 ] 2099 (the site found in a dead archive + some pieces are lost)
    // =========================================================================
    ENGINES['2099'] = function () {
        const band = document.createElement('div');
        band.id = 'al-2099-band';
        band.setAttribute('aria-hidden', 'true');
        band.textContent = 'recovered from a dead archive + year 2099 + some pieces are lost + hover to restore';
        const scan = document.createElement('div');
        scan.id = 'al-scan';
        scan.setAttribute('aria-hidden', 'true');
        document.body.append(band, scan);

        // lose about one long word in twenty. the words come back on hover.
        document.querySelectorAll('main p').forEach(p => {
            const walker = document.createTreeWalker(p, NodeFilter.SHOW_TEXT);
            const nodes = [];
            while (walker.nextNode()) nodes.push(walker.currentNode);
            nodes.forEach(n => {
                const parts = n.nodeValue.split(/(\s+)/);
                const doomed = parts.map(w => w.length > 4 && /^[a-z]+$/i.test(w) && Math.random() < 0.05);
                if (!doomed.includes(true)) return;
                const frag = document.createDocumentFragment();
                parts.forEach((w, i) => {
                    if (!doomed[i]) return frag.appendChild(document.createTextNode(w));
                    const s = document.createElement('span');
                    s.className = 'lost'; s.textContent = w;
                    frag.appendChild(s);
                });
                n.replaceWith(frag);
            });
        });
        console.log('%c 2099 + signal recovered + integrity unknown', 'font-family:Courier New,monospace;color:#9fd4ff');
        return () => { band.remove(); scan.remove(); document.querySelectorAll('span.lost').forEach(s => s.replaceWith(s.textContent)); };
    };

    // =========================================================================
    // [ 09 ] BOOT
    // =========================================================================
    function boot() {
        // ?world=worm,2099 drops someone straight into a world (a link to share)
        // ?door knocks on any page
        const q = new URLSearchParams(location.search);
        const asked = q.get('world');
        const visit = asked ? asked.split(/[ ,+]+/) : readVisit();
        const home = location.pathname === '/' || location.pathname === '/index.html';
        if (visit) enter(visit);
        if (q.has('door') || (!visit && home && !navigator.webdriver)) door();

        const sw = document.getElementById('world-switch');
        if (sw) sw.addEventListener('click', door);
    }
    // wait for components.js: its sun/moon must exist before a world asks for night.
    // both scripts are deferred, so its DOMContentLoaded listener is always first.
    if (document.readyState === 'complete') boot();
    else document.addEventListener('DOMContentLoaded', boot);

    // the other door (see the drawing at the top of this file)
    window.ALWorlds = { enter, door, deck: DECK.map(q => q.a + ' or ' + q.b) };
})();

// =============================================================================
// END OF FILE
// "one record + many ways to see it"
// =============================================================================
