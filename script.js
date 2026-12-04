/* ---------- Countdown to December 05 ---------- */
(function () {
    var el = {
        d: document.getElementById('cd-d'),
        h: document.getElementById('cd-h'),
        m: document.getElementById('cd-m'),
        s: document.getElementById('cd-s')
    };
    var box = document.getElementById('countdown');
    if (!box) return;

    function target() {
        var now = new Date();
        var t = new Date(now.getFullYear(), 11, 5, 0, 0, 0); // Dec 05
        var endOfDay = new Date(now.getFullYear(), 11, 6, 0, 0, 0);
        if (now >= endOfDay) t = new Date(now.getFullYear() + 1, 11, 5, 0, 0, 0);
        return t;
    }

    var lbl = document.getElementById('cd-label');
    function pad(n) { return String(n).padStart(2, '0'); }

    function tick() {
        var now = new Date();
        var t = target();
        var diff = t - now;
        var yrs = t.getFullYear() - 2022;
        if (lbl) lbl.textContent = 'COUNTING DOWN TO OUR ' + yrs + (yrs===1?'ST':yrs===2?'ND':yrs===3?'RD':'TH') + ' ANNIVERSARY';
        if (diff <= 0) { // it's December 05 today
            box.innerHTML = '<div style="min-width:auto;padding:14px 26px"><b style="font-size:22px">Today is our day ♡</b></div>';
            return;
        }
        var s = Math.floor(diff / 1000);
        el.d.textContent = Math.floor(s / 86400);
        el.h.textContent = pad(Math.floor(s % 86400 / 3600));
        el.m.textContent = pad(Math.floor(s % 3600 / 60));
        el.s.textContent = pad(s % 60);
    }

    tick();
    setInterval(tick, 1000);
})();


/* ---------- Falling hearts in the hero ---------- */
(function () {
    var hero = document.getElementById('home');
    if (!hero || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    function spawn() {
        var h = document.createElement('span');
        h.className = 'fall-heart';
        h.textContent = '♥';
        h.style.left = Math.random() * 100 + '%';
        h.style.fontSize = (12 + Math.random() * 22) + 'px';
        h.style.opacity = (.35 + Math.random() * .5).toFixed(2);
        var dur = 7 + Math.random() * 6;
        h.style.animationDuration = dur + 's';
        hero.appendChild(h);
        setTimeout(function () { h.remove(); }, dur * 1000);
    }

    setInterval(spawn, 900);
})();


/* ---------- Red bokeh hearts (memories section) ---------- */
(function () {
    var box = document.getElementById('bokeh');
    if (!box) return;

    var count = window.innerWidth < 768 ? 22 : 42;
    for (var i = 0; i < count; i++) {
        var h = document.createElement('i');
        var size = 40 + Math.random() * 110;
        h.style.width = size + 'px';
        h.style.height = size + 'px';
        h.style.left = (Math.random() * 100) + '%';
        h.style.top = (Math.random() * 100) + '%';
        h.style.opacity = (.06 + Math.random() * .22).toFixed(2);
        h.style.filter = 'blur(' + (Math.random() * 3).toFixed(1) + 'px)';
        h.style.setProperty('--s', (.8 + Math.random() * .5).toFixed(2));
        h.style.animationDuration = (6 + Math.random() * 8) + 's';
        h.style.animationDelay = (-Math.random() * 10) + 's';
        box.appendChild(h);
    }
})();


/* ---------- Reveal on scroll ---------- */
(function () {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
        items.forEach(function (i) { i.classList.add('in'); });
        return;
    }
    var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            if (e.isIntersecting) {
                e.target.classList.add('in');
                io.unobserve(e.target);
            }
        });
    }, { threshold: .15 });
    items.forEach(function (i) { io.observe(i); });
})();


/* ---------- Opening intro: watercolor roses rise -> invitation -> open ---------- */
(function () {
    var root   = document.documentElement;
    var intro  = document.getElementById('intro');
    var layer  = document.getElementById('introFlowers');
    var btn    = document.getElementById('introOpen');

    function skip() {
        if (intro) intro.remove();
        root.classList.remove('intro-lock');
        document.body.classList.add('opened');
    }
    if (!intro || !layer || !btn || !intro.animate) { window.__introReady = true; skip(); return; }
    window.__introReady = true;

    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    /* [outer petals, inner petals] - pinks and reds, a little sunshine, a touch of blue */
    var PALETTES = [
        ['#ffb347', '#ef476f'], ['#ff8fb1', '#e6155c'], ['#ffc2d4', '#ee4b86'],
        ['#ff9a76', '#d6204f'], ['#ff6b81', '#b3122f'], ['#ffd666', '#ff9f1c'],
        ['#7cc4f2', '#2d86d6'], ['#f9a8c9', '#c9206b'], ['#ff5d7a', '#c4163b'],
        ['#ffd1dc', '#f45d8e'], ['#ff8fb1', '#e6155c'], ['#ffb347', '#ef476f']
    ];

    function mulberry32(a) {
        return function () {
            a |= 0; a = a + 0x6D2B79F5 | 0;
            var t = Math.imul(a ^ a >>> 15, 1 | a);
            t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
            return ((t ^ t >>> 14) >>> 0) / 4294967296;
        };
    }

    function petalPath(L, w) {
        return 'M0 0C' + (-w * .5) + ' ' + (-L * .1) + ' ' + (-w * 1.1) + ' ' + (-L * .55) + ' ' + (-w * .55) + ' ' + (-L * .92) +
               'Q0 ' + (-L * 1.12) + ' ' + (w * .55) + ' ' + (-L * .92) +
               'C' + (w * 1.1) + ' ' + (-L * .55) + ' ' + (w * .5) + ' ' + (-L * .1) + ' 0 0Z';
    }

    /* one hand-painted-looking rose, built from rings of translucent petals */
    function roseSVG(rnd, pal, filterId) {
        var rings = [
            { n: 7, L: 108, w: 64, c: 0, fo: .38, so: .55 },
            { n: 6, L: 88,  w: 52, c: 0, fo: .46, so: .62 },
            { n: 5, L: 66,  w: 42, c: 1, fo: .5,  so: .68 },
            { n: 4, L: 46,  w: 31, c: 1, fo: .56, so: .72 },
            { n: 3, L: 28,  w: 19, c: 1, fo: .66, so: .78 }
        ];
        var out = '<svg viewBox="-125 -125 250 250" aria-hidden="true"><g filter="url(#' + filterId + ')">';
        rings.forEach(function (r, ri) {
            var off = rnd() * 360;
            for (var i = 0; i < r.n; i++) {
                var a = off + i * 360 / r.n + (rnd() - .5) * 18;
                var sc = 1 + (rnd() - .5) * .22;
                out += '<path d="' + petalPath(r.L, r.w) + '" transform="rotate(' + a.toFixed(1) + ') scale(' + sc.toFixed(2) + ')"' +
                       ' fill="' + pal[r.c] + '" fill-opacity="' + (r.fo * .88 * (.85 + rnd() * .3)).toFixed(2) + '"' +
                       ' stroke="' + pal[1] + '" stroke-opacity="' + r.so + '" stroke-width="1.3" stroke-linejoin="round"/>';
            }
            if (ri < 3) { /* pale pooled-water highlights */
                var ha = rnd() * 360;
                out += '<ellipse cx="0" cy="' + (-r.L * .5).toFixed(0) + '" rx="' + (r.w * .3).toFixed(0) + '" ry="' + (r.L * .2).toFixed(0) +
                       '" fill="#fff" fill-opacity=".28" transform="rotate(' + ha.toFixed(0) + ')"/>';
            }
        });
        out += '<path d="M0 0m-4 0a4 4 0 1 1 8 0a7 7 0 1 1-14 0a11 11 0 1 1 22 0a15 15 0 1 1-30 0"' +
               ' fill="none" stroke="' + pal[1] + '" stroke-opacity=".8" stroke-width="1.8" stroke-linecap="round"/>' +
               '<circle r="5" fill="' + pal[1] + '" fill-opacity=".55"/>';
        return out + '</g></svg>';
    }

    var flowers = [];
    var state = 'idle';           // idle -> leaving
    var showTimer;

    function build(animate) {
        layer.innerHTML = '';
        flowers = [];

        var W = window.innerWidth, H = window.innerHeight;
        var rnd = mulberry32(2026);
        var s = Math.max(150, Math.min(300, Math.min(W, H) * .42 + W * .06));
        var step = s * .7;
        var cols = Math.ceil(W / step) + 1, rows = Math.ceil(H / step) + 1;
        var ox = (W - (cols - 1) * step) / 2, oy = (H - (rows - 1) * step) / 2;
        var maxEnd = 0;

        for (var r = 0; r < rows; r++) {
            for (var c = 0; c < cols; c++) {
                var size = s * (.8 + rnd() * .45);
                var cx = ox + c * step + (rnd() - .5) * step * .55;
                var cy = oy + r * step + (rnd() - .5) * step * .55;
                var pal = PALETTES[Math.floor(rnd() * PALETTES.length)];

                var el = document.createElement('div');
                el.className = 'fl';
                el.style.width = el.style.height = size.toFixed(0) + 'px';
                el.style.left = (cx - size / 2).toFixed(0) + 'px';
                el.style.top = (cy - size / 2).toFixed(0) + 'px';
                el.style.zIndex = Math.floor(rnd() * 20);
                el.innerHTML = '<div class="fr" style="transform:rotate(' + Math.floor(rnd() * 360) + 'deg)">' +
                               roseSVG(rnd, pal, rnd() < .5 ? 'wc1' : 'wc2') + '</div>';
                layer.appendChild(el);

                var f = { el: el, cy: cy, size: size };
                flowers.push(f);

                if (animate && !reduce) {
                    var delay = Math.max(0, Math.min(1, 1 - cy / H)) * 1700 + rnd() * 250;
                    var dur = 1500 + rnd() * 500;
                    var dy = (H - cy) + size;                      // start just below the screen
                    el.animate([
                        { transform: 'translate(0,' + dy.toFixed(0) + 'px) scale(.35) rotate(-50deg)', opacity: 0 },
                        { opacity: 1, offset: .22 },
                        { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 }
                    ], { duration: dur, delay: delay, easing: 'cubic-bezier(.17,.8,.25,1)', fill: 'both' });
                    maxEnd = Math.max(maxEnd, delay + dur);
                }
            }
        }

        /* loose petals drifting upward */
        if (!reduce) {
            var palettesLight = PALETTES.map(function (p) { return p[0]; });
            var n = W < 700 ? 12 : 22;
            for (var i = 0; i < n; i++) {
                var ps = 18 + rnd() * 34;
                var p = document.createElement('div');
                p.className = 'pt';
                p.style.width = p.style.height = ps.toFixed(0) + 'px';
                p.style.left = (rnd() * W).toFixed(0) + 'px';
                p.style.zIndex = 30;
                var col = palettesLight[Math.floor(rnd() * palettesLight.length)];
                p.innerHTML = '<svg viewBox="-30 -60 60 70"><g filter="url(#wc1)"><path d="' + petalPath(50, 28) +
                              '" fill="' + col + '" fill-opacity=".65" stroke="' + col + '" stroke-width="1.4"/></g></svg>';
                layer.appendChild(p);

                var pd = 9000 + rnd() * 8000, sway = (rnd() - .5) * 140, rot = (rnd() - .5) * 540;
                p.animate([
                    { transform: 'translate(0,' + (H + 80) + 'px) rotate(0deg)', opacity: 0 },
                    { opacity: .9, offset: .12 },
                    { opacity: .9, offset: .85 },
                    { transform: 'translate(' + sway.toFixed(0) + 'px,-90px) rotate(' + rot.toFixed(0) + 'deg)', opacity: 0 }
                ], { duration: pd, delay: (animate ? 1200 : 0) + rnd() * 3500, iterations: Infinity });
            }
        }
        return maxEnd;
    }

    function showCard() {
        intro.classList.add('show');
        setTimeout(function () { try { btn.focus({ preventScroll: true }); } catch (e) {} }, 1800);
    }

    var end = build(true);
    if (reduce) { showCard(); }
    else { showTimer = setTimeout(showCard, Math.max(2200, end * .85)); }

    /* keep the garden covering the screen if the window changes while waiting */
    var rz;
    window.addEventListener('resize', function () {
        clearTimeout(rz);
        rz = setTimeout(function () { if (state === 'idle') build(false); }, 200);
    });

    function open() {
        if (state !== 'idle') return;
        state = 'leaving';
        clearTimeout(showTimer);
        intro.classList.add('show', 'leaving');
        btn.blur();

        var H = window.innerHeight;
        if (!reduce) {
            flowers.forEach(function (f, i) {
                var delay = Math.max(0, Math.min(1, 1 - f.cy / H)) * 450 + (i % 5) * 30;
                var dur = 1000 + (i % 4) * 90;
                f.el.animate([
                    { transform: 'translate(0,0) scale(1) rotate(0deg)', opacity: 1 },
                    { transform: 'translate(0,' + (-(f.cy + f.size)).toFixed(0) + 'px) scale(1.12) rotate(24deg)', opacity: .95 }
                ], { duration: dur, delay: delay, easing: 'cubic-bezier(.55,.05,.85,.45)', fill: 'forwards' });
            });
        }

        setTimeout(function () { document.body.classList.add('opened'); }, reduce ? 100 : 700);
        setTimeout(function () {
            intro.remove();
            root.classList.remove('intro-lock');
            window.scrollTo(0, 0);
        }, reduce ? 800 : 2500);
    }

    btn.addEventListener('click', open);
})();
