/**
 * /////////////////////////////////////////////////////////////////////////////
 * //
 * //   W O R L D S
 * //   ===========
 * //   file: worlds.js [the door + the ways of seeing]
 * //   tasks:
 * //     [1] the door: ONE question, drawn at random, at the first visit to
 * //         the homepage + at every refresh of any page
 * //     [2] the eye: the page pressed into one picture (the raster) so a
 * //         world can look at it differently, not only paint it differently
 * //     [3] worm (a fisheye you steer) + plus (everything rebuilt from +
 * //         or its absence) + 1999 + 2099 + day + night
 * //   rules:
 * //     * the classic is the record. a world only changes how it is seen.
 * //     * nothing is remembered. a visit lasts as long as the tab.
 * //     * a direct link opens the page. a refresh knocks again.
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
 *  type   ALWorlds.enter('worm')   or   ALWorlds.enter('plus', 'night')
 *  in the console.
 */
(function () {
    'use strict';

    // =========================================================================
    // [ 01 ] THE DECK (one card is drawn per knock + add cards, never remove)
    // =========================================================================
    const DECK = [
        { a: 'human', b: 'worm' },
        { a: '1999',  b: '2099' },
        { a: 'flat',  b: 'plus' },
        { a: 'day',   b: 'night' }
    ];
    // the answers that change something (human + flat + day are the classic itself)
    const LAYER_CLASS = { worm: 'w-worm', '1999': 'w-1999', '2099': 'w-2099', plus: 'w-plus' };
    const QUIET = ['human', 'flat', 'day'];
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
    const ENGINES = {};      // filled below: worm + plus + 1999 + 2099
    let awake = [];

    function enter(...picks) {
        picks = picks.flat().filter(Boolean);
        // the worm's eye and the plus field both look at the whole page: one at a time
        if (picks.includes('worm')) picks = picks.filter(p => p !== 'plus');
        awake.forEach(stop => stop && stop());
        awake = [];
        Object.values(LAYER_CLASS).forEach(c => root.classList.remove(c));
        picks.forEach(p => LAYER_CLASS[p] && root.classList.add(LAYER_CLASS[p]));

        // day + night borrow the sun/moon of components.js without saving it
        if (picks.includes('night') || picks.includes('day')) {
            window.ALStudio && window.ALStudio.setNight(picks.includes('night'), false);
        }
        // the paper first (eras + light), the eyes last: they look at the finished page
        ['1999', '2099', 'plus', 'worm'].forEach(p => picks.includes(p) && awake.push(ENGINES[p]()));

        writeVisit(picks);
        const shown = picks.filter(p => !QUIET.includes(p));
        const name = document.getElementById('world-name');
        if (name) name.textContent = shown.length ? shown.join(' + ') : 'classic';
        if (shown.length) console.log('%c world: ' + shown.join(' + '), 'font-family:Courier New,monospace;color:#A0A0A0');
        return shown.join(' + ') || 'classic';
    }

    // =========================================================================
    // [ 04 ] THE DOOR (a full sheet of cream + one question)
    // =========================================================================
    function door() {
        if (document.getElementById('al-door')) return;
        const q = DECK[Math.floor(Math.random() * DECK.length)];
        const back = document.activeElement;

        const d = document.createElement('div');
        d.id = 'al-door';
        d.setAttribute('role', 'dialog');
        d.setAttribute('aria-modal', 'true');
        d.setAttribute('aria-label', 'the door');
        d.innerHTML = `
            <span class="door-brand">arnaud leroy</span>
            <div class="door-q">
                <button type="button" class="door-ans">${q.a}</button>
                <span class="door-or">or</span>
                <button type="button" class="door-ans">${q.b}</button>
                <span class="door-mark" aria-hidden="true">?</span>
            </div>
            <div class="door-out" hidden></div>
            <div class="door-foot">
                <button type="button" class="door-skip">[ just the classic ]</button>
                <span class="door-forget">nothing is remembered <span class="plus">+</span> a refresh knocks again</span>
            </div>`;
        document.body.appendChild(d);
        document.body.classList.add('door-open');
        const [btnA, btnB] = d.querySelectorAll('.door-ans');

        function close(picks) {
            const out = d.querySelector('.door-out');
            d.querySelector('.door-q').hidden = true;
            out.hidden = false;
            const shown = picks.filter(p => !QUIET.includes(p));
            out.innerHTML = `<span class="door-result">${shown.join(' + ') || picks[0] || 'classic'}<span class="kuten">。</span></span>`;
            setTimeout(() => {
                d.classList.add('leaving');
                setTimeout(() => {
                    d.remove();
                    document.body.classList.remove('door-open');
                    enter(picks);           // the eyes need the door gone to see the page
                    if (back && back.focus) back.focus();
                }, reduced ? 0 : 700);
            }, reduced ? 300 : 900);
        }

        btnA.addEventListener('click', () => close([q.a]));
        btnB.addEventListener('click', () => close([q.b]));
        d.querySelector('.door-skip').addEventListener('click', () => close([]));
        d.addEventListener('keydown', e => {
            if (e.key === 'Escape') close([]);
            if (e.key === 'Tab') {   // keep the focus inside the door
                const f = [...d.querySelectorAll('button')].filter(b => b.offsetParent);
                const i = f.indexOf(document.activeElement);
                if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
                else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
            }
        });
        btnA.focus();
    }

    // =========================================================================
    // [ 05 ] THE RASTER (press the whole page into one picture)
    // =========================================================================
    // the worm and the plus field do not restyle the page: they look at it.
    // so first the page is copied, box by box and word by word, onto a canvas
    // at its real size. the real page stays underneath for links + readers.
    const fixedMemo = new WeakMap();
    function isFixed(el) {
        if (!el || el === document.body) return false;
        if (fixedMemo.has(el)) return fixedMemo.get(el);
        const v = getComputedStyle(el).position === 'fixed' || isFixed(el.parentElement);
        fixedMemo.set(el, v);
        return v;
    }
    function alpha(c) {
        const m = c && c.match(/rgba?\(([^)]+)\)/);
        if (!m) return 0;
        const p = m[1].split(',');
        return p.length > 3 ? parseFloat(p[3]) : 1;
    }
    const SKIP = '#al-door, #al-worm, #al-plus, .al-ui, script, style, noscript, .easter-egg, #flashlight, svg';

    async function raster(maxH) {
        if (document.fonts) await document.fonts.ready;
        await Promise.all([...document.images].map(i => i.decode ? i.decode().catch(() => {}) : 0));
        const de = document.documentElement;
        const W = Math.min(de.scrollWidth, 2560);
        const H = Math.min(de.scrollHeight, maxH || 16000);
        const c = document.createElement('canvas');
        c.width = W; c.height = H;
        const g = c.getContext('2d');
        const sx = scrollX, sy = scrollY;
        g.fillStyle = getComputedStyle(document.body).backgroundColor;
        g.fillRect(0, 0, W, H);

        // pass 1: boxes (backgrounds + borders) and pictures, in document order
        for (const el of document.body.querySelectorAll('*')) {
            if (el.closest(SKIP) || isFixed(el)) continue;
            const cs = getComputedStyle(el);
            if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity < 0.05) continue;
            const r = el.getBoundingClientRect();
            if (!r.width || !r.height) continue;
            const x = r.left + sx, y = r.top + sy;
            g.globalAlpha = +cs.opacity;
            if (alpha(cs.backgroundColor) > 0.02) { g.fillStyle = cs.backgroundColor; g.fillRect(x, y, r.width, r.height); }
            const b = s => cs['border' + s + 'Style'] !== 'none' ? parseFloat(cs['border' + s + 'Width']) || 0 : 0;
            const [t, ri, bo, le] = ['Top', 'Right', 'Bottom', 'Left'].map(b);
            if (t)  { g.fillStyle = cs.borderTopColor;    g.fillRect(x, y, r.width, t); }
            if (bo) { g.fillStyle = cs.borderBottomColor; g.fillRect(x, y + r.height - bo, r.width, bo); }
            if (le) { g.fillStyle = cs.borderLeftColor;   g.fillRect(x, y, le, r.height); }
            if (ri) { g.fillStyle = cs.borderRightColor;  g.fillRect(x + r.width - ri, y, ri, r.height); }
            if (el.tagName === 'IMG' && el.naturalWidth) { try { g.drawImage(el, x, y, r.width, r.height); } catch (e) {} }
            g.globalAlpha = 1;
        }

        // pass 2: every word, at the place and in the face the browser gave it
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const range = document.createRange();
        while (walker.nextNode()) {
            const n = walker.currentNode, el = n.parentElement;
            if (!el || !n.nodeValue.trim() || el.closest(SKIP) || isFixed(el)) continue;
            const cs = getComputedStyle(el);
            if (cs.visibility === 'hidden' || +cs.opacity < 0.05) continue;
            g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
            const stroke = alpha(cs.color) < 0.05 && parseFloat(cs.webkitTextStrokeWidth) > 0;
            g.fillStyle = cs.color;
            g.strokeStyle = cs.webkitTextStrokeColor;
            g.lineWidth = parseFloat(cs.webkitTextStrokeWidth) || 1;
            let op = 1;
            for (let e = el; e && e !== document.body; e = e.parentElement) op *= +getComputedStyle(e).opacity;
            g.globalAlpha = op;
            const re = /\S+/g;
            let m;
            while ((m = re.exec(n.nodeValue))) {
                range.setStart(n, m.index);
                range.setEnd(n, m.index + m[0].length);
                const rect = range.getClientRects()[0];
                if (!rect || !rect.width) continue;
                let word = m[0];
                if (cs.textTransform === 'uppercase') word = word.toUpperCase();
                if (cs.textTransform === 'lowercase') word = word.toLowerCase();
                const mt = g.measureText(word);
                const asc = mt.fontBoundingBoxAscent || rect.height * 0.8;
                const desc = mt.fontBoundingBoxDescent || rect.height * 0.2;
                const k = Math.max(0.5, Math.min(2, rect.width / (mt.width || 1)));   // letter-spacing, absorbed
                g.save();
                g.translate(rect.left + sx, rect.top + sy + (rect.height - asc - desc) / 2 + asc);
                g.scale(k, 1);
                stroke ? g.strokeText(word, 0, 0) : g.fillText(word, 0, 0);
                g.restore();
            }
            g.globalAlpha = 1;
        }
        return c;
    }

    // a small control panel in the corner of a world (keys + the way out)
    function panel(lines, leave) {
        const ui = document.createElement('div');
        ui.className = 'al-ui';
        ui.innerHTML = lines.map(l => `<span>${l}</span>`).join('') + '<button type="button" class="al-ui-out">[ surface ]</button>';
        ui.querySelector('.al-ui-out').addEventListener('click', leave);
        document.body.appendChild(ui);
        return ui;
    }
    // the world without one of its layers
    const without = layer => () => enter((readVisit() || []).filter(p => p !== layer));

    // =========================================================================
    // [ 06 ] WORM (you are underground + you see the page through one round eye)
    // =========================================================================
    // the page becomes the ground. the eye magnifies what is in front of it and
    // squeezes the rest into the rim, the way a fisheye does. you turn and crawl
    // like in a small game. a click digs into the link under it.
    ENGINES.worm = function () {
        const cv = document.createElement('canvas');
        cv.id = 'al-worm';
        cv.setAttribute('aria-hidden', 'true');
        document.body.appendChild(cv);
        document.body.classList.add('worm-eye');
        const gl = cv.getContext('webgl', { antialias: false, preserveDrawingBuffer: false });
        let alive = true, raf = 0, ui = null;
        const off = [];
        const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); off.push(() => t.removeEventListener(ev, fn, o)); };
        const stop = () => {
            alive = false; cancelAnimationFrame(raf); off.forEach(f => f());
            cv.remove(); ui && ui.remove(); document.body.classList.remove('worm-eye');
        };
        if (!gl) { stop(); return () => {}; }

        const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
        const FS = `precision mediump float;
            uniform sampler2D uTex; uniform vec2 uRes, uCam, uPage; uniform float uAng, uTime, uReach; uniform vec3 uSoil;
            float hash(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
            void main(){
                vec2 p=(gl_FragCoord.xy-.5*uRes)/(.5*min(uRes.x,uRes.y)); p.y=-p.y;
                p+=.012*vec2(sin(p.y*6.+uTime*.9),cos(p.x*5.+uTime*.7));      /* the eye is wet + it breathes */
                float r=length(p);
                vec2 dir=r>0.?p/r:vec2(0.);
                float d=uReach*(.18*r+.82*pow(r,2.4));                        /* fisheye: near is big, far is squeezed */
                vec2 o=dir*d; float c=cos(uAng), s=sin(uAng);
                vec2 q=uCam+vec2(c*o.x-s*o.y, s*o.x+c*o.y);
                vec3 col;
                if(q.x<0.||q.y<0.||q.x>uPage.x||q.y>uPage.y) col=uSoil*(.75+.5*hash(floor(q/7.)));
                else col=texture2D(uTex,q/uPage).rgb;
                float l=dot(col,vec3(.3,.59,.11));
                col=mix(col,vec3(l)*vec3(1.08,.9,.68),.35);                   /* the light down here is brown */
                col*=1.2*smoothstep(1.3,.45,r);                               /* the round eye + its dark rim */
                col+=(hash(gl_FragCoord.xy+uTime)-.5)*.06;
                gl_FragColor=vec4(col,1.);
            }`;
        const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); return s; };
        const pr = gl.createProgram();
        gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS));
        gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS));
        gl.linkProgram(pr);
        if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { stop(); return () => {}; }
        gl.useProgram(pr);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
        const loc = gl.getAttribLocation(pr, 'a');
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
        const U = n => gl.getUniformLocation(pr, n);

        // the camera, in page pixels: where the eye is + which way it faces
        const cam = { x: innerWidth / 2, y: scrollY + innerHeight * 0.45, ang: 0, turn: 0, go: 0 };
        let page = [1, 1];
        const REACH = () => Math.max(innerWidth, innerHeight) * 0.6;

        // the same lens, run backwards in js: which point of the page is under this pixel?
        function pageAt(px, py) {
            const half = 0.5 * Math.min(innerWidth, innerHeight);
            const p = [(px - innerWidth / 2) / half, (py - innerHeight / 2) / half];
            const r = Math.hypot(p[0], p[1]);
            if (r > 1.1) return null;
            const d = REACH() * (0.18 * r + 0.82 * Math.pow(r, 2.4));
            const o = r ? [p[0] / r * d, p[1] / r * d] : [0, 0];
            const c = Math.cos(cam.ang), s = Math.sin(cam.ang);
            return [cam.x + c * o[0] - s * o[1], cam.y + s * o[0] + c * o[1]];
        }
        function dig(px, py) {
            const q = pageAt(px, py);
            if (!q) return;
            const hit = [...document.querySelectorAll('a[href], button, [role="button"]')].find(a => {
                if (a.closest('.al-ui')) return false;
                const r = a.getBoundingClientRect();
                return r.width && q[0] >= r.left + scrollX && q[0] <= r.right + scrollX && q[1] >= r.top + scrollY && q[1] <= r.bottom + scrollY;
            });
            if (hit) hit.click();
        }

        function fit() {
            const dpr = Math.min(devicePixelRatio || 1, 2);
            cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
            gl.viewport(0, 0, cv.width, cv.height);
        }
        function frame(t) {
            if (!alive) return;
            cam.ang += cam.turn * 0.03;
            cam.x += Math.sin(cam.ang) * cam.go * 9;
            cam.y += -Math.cos(cam.ang) * cam.go * 9;
            cam.x = Math.max(-400, Math.min(page[0] + 400, cam.x));
            cam.y = Math.max(-400, Math.min(page[1] + 400, cam.y));
            gl.uniform2f(U('uRes'), cv.width, cv.height);
            gl.uniform2f(U('uCam'), cam.x, cam.y);
            gl.uniform2f(U('uPage'), page[0], page[1]);
            gl.uniform1f(U('uAng'), cam.ang);
            gl.uniform1f(U('uTime'), reduced ? 0 : t / 1000);
            gl.uniform1f(U('uReach'), REACH());
            gl.uniform3f(U('uSoil'), 0.22, 0.15, 0.09);
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            raf = requestAnimationFrame(frame);
        }

        // the controls: a small game
        const KEYS = { ArrowLeft: ['turn', -1], a: ['turn', -1], ArrowRight: ['turn', 1], d: ['turn', 1],
                       ArrowUp: ['go', 1], w: ['go', 1], ArrowDown: ['go', -1], s: ['go', -1] };
        on(document, 'keydown', e => {
            if (e.key === 'Escape') return without('worm')();
            const k = KEYS[e.key];
            if (k && !e.metaKey && !e.ctrlKey) { cam[k[0]] = k[1]; e.preventDefault(); }
        });
        on(document, 'keyup', e => { const k = KEYS[e.key]; if (k) cam[k[0]] = 0; });
        on(cv, 'wheel', e => {
            e.preventDefault();
            cam.x += Math.sin(cam.ang) * -e.deltaY * 0.8;
            cam.y += -Math.cos(cam.ang) * -e.deltaY * 0.8;
        }, { passive: false });
        let drag = null;
        on(cv, 'pointerdown', e => { drag = { x: e.clientX, y: e.clientY, moved: 0 }; cv.setPointerCapture(e.pointerId); });
        on(cv, 'pointermove', e => {
            if (!drag) return;
            const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
            drag.moved += Math.abs(dx) + Math.abs(dy);
            drag.x = e.clientX; drag.y = e.clientY;
            const c = Math.cos(cam.ang), s = Math.sin(cam.ang);
            cam.x -= (c * dx - s * dy) * 1.2;
            cam.y -= (s * dx + c * dy) * 1.2;
        });
        on(cv, 'pointerup', e => { if (drag && drag.moved < 6) dig(e.clientX, e.clientY); drag = null; });
        on(window, 'resize', fit);

        fit();
        raster(8192).then(c => {
            if (!alive) return;
            const max = gl.getParameter(gl.MAX_TEXTURE_SIZE);
            let src = c;
            if (c.width > max || c.height > max) {      // a very long page is folded down to fit the eye
                const k = max / Math.max(c.width, c.height);
                src = document.createElement('canvas');
                src.width = Math.floor(c.width * k); src.height = Math.floor(c.height * k);
                src.getContext('2d').drawImage(c, 0, 0, src.width, src.height);
            }
            page = [c.width, c.height];
            gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, src);
            cv.classList.add('open');
            ui = panel(['&larr; &rarr; turn', '&uarr; &darr; or scroll + crawl', 'drag + pull the earth', 'click + dig in'], without('worm'));
            raf = requestAnimationFrame(frame);
        });
        console.log('%c ~ you are a worm now. the page is the ground. ~', 'font-family:Courier New,monospace;color:#7a5532');
        return stop;
    };

    // =========================================================================
    // [ 07 ] PLUS (everything rebuilt from + or the absence of +)
    // =========================================================================
    // the page is read cell by cell. where there is ink there is a +, bigger
    // when there is more ink. where there is nothing there is nothing.
    // silence is a material: the empty cells carry the page as much as the +.
    // the cursor parts the + like a curtain: under it the real page shows
    // through, at its true place (no zoom), so reading and clicking stay true.
    // a link under the cursor swells: its + grow and its silence fills in.
    ENGINES.plus = function () {
        const CELL = 7, LENS = 110;
        const cv = document.createElement('canvas');
        cv.id = 'al-plus';
        cv.setAttribute('aria-hidden', 'true');
        document.body.appendChild(cv);
        const g = cv.getContext('2d');
        let alive = true, coarse = null, ink = '#002366', bgLum = 0, raf = 0;
        let lens = null, link = null;
        const off = [];
        const on = (t, ev, fn, o) => { t.addEventListener(ev, fn, o); off.push(() => t.removeEventListener(ev, fn, o)); };

        // shrink the raster so one pixel = one cell (the browser averages the ink for us)
        function grid(src, cell) {
            const w = Math.ceil(src.width / cell), h = Math.ceil(src.height / cell);
            const c = document.createElement('canvas');
            c.width = w; c.height = h;
            const x = c.getContext('2d', { willReadFrequently: true });
            x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
            x.drawImage(src, 0, 0, w, h);
            const d = x.getImageData(0, 0, w, h).data;
            const v = new Float32Array(w * h);
            for (let i = 0; i < w * h; i++) {
                const l = (0.3 * d[i * 4] + 0.59 * d[i * 4 + 1] + 0.11 * d[i * 4 + 2]) / 255;
                v[i] = Math.abs(l - bgLum);
            }
            return { w, h, v, cell };
        }
        function sample(G, px, py) {           // page pixels -> ink 0..1
            const i = Math.floor(px / G.cell), j = Math.floor(py / G.cell);
            if (i < 0 || j < 0 || i >= G.w || j >= G.h) return 0;
            return G.v[j * G.w + i];
        }
        function plusAt(x, y, a) {
            g.fillRect(x - a, y - 0.5, 2 * a + 1, 1.2);
            g.fillRect(x - 0.5, y - a, 1.2, 2 * a + 1);
        }
        function draw() {
            raf = 0;
            if (!alive || !coarse) return;
            const dpr = Math.min(devicePixelRatio || 1, 2);
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            g.fillStyle = getComputedStyle(document.body).backgroundColor;
            g.fillRect(0, 0, innerWidth, innerHeight);
            g.fillStyle = ink;
            const oy = -(scrollY % CELL), ox = -(scrollX % CELL);
            for (let y = oy; y < innerHeight; y += CELL) {
                for (let x = ox; x < innerWidth; x += CELL) {
                    const cx = x + CELL / 2, cy = y + CELL / 2;
                    if (lens && Math.hypot(cx - lens[0], cy - lens[1]) < LENS) continue;   // the curtain is open here
                    const v = sample(coarse, cx + scrollX, cy + scrollY);
                    if (link && cx >= link.left && cx <= link.right && cy >= link.top && cy <= link.bottom) {
                        plusAt(cx, cy, v > 0.05 ? 3 : 1);     // the link under the cursor swells
                        continue;
                    }
                    if (v < 0.15) continue;                   // the absence of + (silence)
                    plusAt(cx, cy, v > 0.55 ? 3 : v > 0.32 ? 2 : 1);
                }
            }
            if (lens) {                                       // the opening: clear it + edge it with +
                g.save();
                g.globalCompositeOperation = 'destination-out';
                g.beginPath(); g.arc(lens[0], lens[1], LENS, 0, Math.PI * 2); g.fill();
                g.restore();
                for (let a = 0; a < Math.PI * 2; a += 0.09) plusAt(lens[0] + Math.cos(a) * LENS, lens[1] + Math.sin(a) * LENS, 1);
            }
        }
        const ask = () => { if (!raf) raf = requestAnimationFrame(draw); };

        function fit() {
            const dpr = Math.min(devicePixelRatio || 1, 2);
            cv.width = innerWidth * dpr; cv.height = innerHeight * dpr;
        }
        let building = 0;
        function build() {
            const n = ++building;
            const cs = getComputedStyle(document.body);
            ink = cs.getPropertyValue('--accent-blue').trim() || '#002366';
            const bg = (cs.backgroundColor.match(/\d+/g) || [250, 235, 215]).map(Number);
            bgLum = (0.3 * bg[0] + 0.59 * bg[1] + 0.11 * bg[2]) / 255;
            cv.classList.remove('open');                     // see the real page while it is read again
            raster().then(c => {
                if (!alive || n !== building) return;
                coarse = grid(c, CELL);
                cv.classList.add('open');
                ask();
            });
        }

        on(window, 'scroll', ask, { passive: true });
        on(window, 'resize', () => { fit(); clearTimeout(build.t); build.t = setTimeout(build, 300); });
        on(document, 'pointermove', e => {
            lens = e.pointerType === 'touch' ? null : [e.clientX, e.clientY];
            const hit = document.elementFromPoint(e.clientX, e.clientY);   // the canvas lets the pointer through
            const a = hit && hit.closest('a[href], button, [role="button"]');
            link = a ? a.getBoundingClientRect() : null;
            ask();
        });
        on(document, 'pointerleave', () => { lens = null; link = null; ask(); });
        on(window, 'scroll', () => { link = null; }, { passive: true });
        // a click may open the menu or flip the night: read the page again after it settles
        on(document, 'click', () => { clearTimeout(build.t); build.t = setTimeout(build, 450); });
        fit();
        build();
        console.log('%c + + + you are made of plus signs now. the empty cells are silence. + + +', 'font-family:Courier New,monospace;color:#002366');
        return () => { alive = false; cancelAnimationFrame(raf); off.forEach(f => f()); cv.remove(); };
    };

    // =========================================================================
    // [ 08 ] 1999 (the studio as a home page on a grey monitor)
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
        bar.querySelector('.w95-close').addEventListener('click', without('1999'));
        console.log('%c [ 1999 ] dial-up connected at 56k. please wait...', 'font-family:Times New Roman,serif;color:#0000ee');
        return () => { bar.remove(); strip.remove(); };
    };

    // =========================================================================
    // [ 09 ] 2099 (the site found in a dead archive + some pieces are lost)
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
    // [ 10 ] BOOT
    // =========================================================================
    function boot() {
        const q = new URLSearchParams(location.search);
        const nav = (performance.getEntriesByType && performance.getEntriesByType('navigation')[0]) || {};
        const home = location.pathname === '/archive/2026/' || location.pathname === '/archive/2026/index.html';
        const robot = navigator.webdriver && !q.has('door');
        const asked = q.get('world');                 // ?world=worm walks straight in (a link to share)
        if (asked) enter(asked.split(/[ ,+]+/));
        else if (nav.type === 'reload') {             // a refresh knocks again: the old answer is forgotten
            try { sessionStorage.removeItem(KEY); } catch (e) {}
            if (!robot) door();
        } else {
            const visit = readVisit();
            if (visit) enter(visit);                  // the same visit: the world follows you from page to page
            else if (home && !robot) door();          // the first time through the front door
        }
        if (q.has('door')) door();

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
