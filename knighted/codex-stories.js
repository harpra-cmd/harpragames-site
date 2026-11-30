/* THE KNIGHT'S CODEX STORIES (/knighted/how-to-solve; owner and designer,
   2026-11-30). Each habit is ONE small board in three steps -- 1 the problem,
   2 the wrong way (red ✕), 3 the right way (green ✓) -- with a caption that
   says what to look at. No legend, no numbers to decode.

   The stories are data, in the page's <script id="codex-stories"> block, so
   scripts/check-codex.mjs can verify every hop is a real knight move and every
   claim ("a1 has one door left", "the tour finishes") before the page is
   published. This file only plays them.

   A story steps through on its own once it is on screen; tapping a step plays
   just that step and stops the auto-play. Reduced motion: each step is shown
   at its end, nothing moves. */
(function () {
    var data;
    try { data = JSON.parse(document.getElementById('codex-stories').textContent); } catch (e) { return; }
    var NS = 'http://www.w3.org/2000/svg';
    var still = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var LABELS = ['The problem', 'Wrong way', 'Right way'];
    var DELAY = { say: 0, ghost: 0, arrow: 850, hop: 520, mark: 550, check: 0, wait: 0 };
    var HOLD = [4600, 5200, 5600];

    Array.prototype.forEach.call(document.querySelectorAll('[data-story]'), function (card) {
        var st = data[card.getAttribute('data-story')];
        if (st) build(card, st);
    });

    function build(card, st) {
        var n = st.n;
        var idx = function (name) { return (n - Number(name.slice(1))) * n + (name.charCodeAt(0) - 97); };

        var tabs = document.createElement('div');
        tabs.className = 'story-steps';
        var buttons = LABELS.map(function (label, k) {
            var b = document.createElement('button');
            b.type = 'button'; b.className = 'story-step'; b.setAttribute('data-k', k);
            b.innerHTML = '<b>' + (k + 1) + '</b>' + label;
            tabs.appendChild(b);
            return b;
        });
        var frame = document.createElement('div');
        frame.className = 'story-board' + (st.colours ? ' kb-colours' : '');
        var host = document.createElement('div');
        host.className = 'kb-in'; host.style.setProperty('--n', n);
        frame.appendChild(host);
        var say = document.createElement('p');
        say.className = 'story-say'; say.setAttribute('aria-live', 'polite');
        card.appendChild(tabs); card.appendChild(frame); card.appendChild(say);

        var cells = [];
        for (var i = 0; i < n * n; i++) {
            var s = document.createElement('span');
            s.className = 'kb-sq ' + ((Math.floor(i / n) + i % n) % 2 ? 'd' : 'l');
            host.appendChild(s); cells.push(s);
        }
        var ov = document.createElementNS(NS, 'svg');
        ov.setAttribute('class', 'kb-ov'); ov.setAttribute('viewBox', '0 0 ' + n + ' ' + n); ov.setAttribute('aria-hidden', 'true');
        host.appendChild(ov);
        var knight = document.createElement('span');
        knight.className = 'kb-knight'; knight.textContent = '♞'; knight.setAttribute('aria-hidden', 'true');
        /* MOVE NUMBERS, where a story counts moves (setup.move, the colour
           check): a small number on the knight, and each square it leaves
           keeps the move it was. */
        var badge = document.createElement('span');
        badge.className = 'kb-knight-num';
        knight.appendChild(badge);
        host.appendChild(knight);
        var move = null;
        function setMove(v) { move = v; badge.textContent = v == null ? '' : v; }

        var at, history;
        /* cls may hold 'short': take the one-square leg first, so two options that
           share a long leg stay apart. */
        function arrow(a, z, cls) {
            var sx = a % n + .5, sy = Math.floor(a / n) + .5, ex = z % n + .5, ey = Math.floor(z / n) + .5;
            var dx = ex - sx, dy = ey - sy, mx, my;
            var shortFirst = (' ' + (cls || '') + ' ').indexOf(' short ') >= 0;
            if ((Math.abs(dy) === 2) !== shortFirst) { mx = sx; my = sy + dy; } else { mx = sx + dx; my = sy; }
            var lx = Math.sign(ex - mx), ly = Math.sign(ey - my), tx = ex - lx * .34, ty = ey - ly * .34;
            var fx = Math.sign(mx - sx), fy = Math.sign(my - sy), ox = sx + fx * .36, oy = sy + fy * .36;
            var H = .26, W = .11, bx = tx - lx * H, by = ty - ly * H, c = cls ? ' ' + cls : '';
            var pl = document.createElementNS(NS, 'polyline');
            pl.setAttribute('class', 'kb-arrow' + c + (still ? ' still' : '')); pl.setAttribute('pathLength', '1');
            pl.setAttribute('points', ox + ',' + oy + ' ' + mx + ',' + my + ' ' + (tx - lx * H * .75) + ',' + (ty - ly * H * .75));
            var hd = document.createElementNS(NS, 'polygon');
            hd.setAttribute('class', 'kb-head' + c + (still ? ' still' : ''));
            hd.setAttribute('points', tx + ',' + ty + ' ' + (bx - ly * W) + ',' + (by + lx * W) + ' ' + (bx + ly * W) + ',' + (by - lx * W));
            ov.appendChild(pl); ov.appendChild(hd);
        }
        function clearArrows() { while (ov.firstChild) ov.removeChild(ov.firstChild); }
        function put(sq, instant) {
            if (instant || still) knight.style.transition = 'none';
            knight.style.setProperty('--x', sq % n); knight.style.setProperty('--y', Math.floor(sq / n));
            /* A mark under the knight shows as a ring only; its ✕ or ✓ appears once he moves off. */
            cells.forEach(function (c) { c.classList.remove('under'); }); cells[sq].classList.add('under');
            if (instant || still) { void knight.offsetWidth; knight.style.transition = ''; }
            at = sq;
        }
        function hop(to, quiet) {
            if (!quiet) clearArrows();
            cells[at].classList.remove('door');
            cells[at].classList.add('been');
            if (move != null) { cells[at].setAttribute('data-num', move); setMove(move + 1); }
            history.push(to);
            put(to);
        }
        function undo() {
            if (history.length < 2) return;
            history.pop();
            var back = history[history.length - 1];
            cells[at].classList.remove('been');
            cells[back].classList.remove('been');
            put(back);
        }
        /* as: 'good' (green ✓), 'bad' (red ✕), or 'pocket' (a red outline, no
           mark: one of a group of squares the knight has cut off). */
        function mark(sq, as) {
            cells[sq].classList.remove('good', 'bad', 'pocket');
            if (as === 'pocket') { cells[sq].classList.add('pocket'); return; }
            cells[sq].classList.add(as, 'marked');
            cells[sq].setAttribute('data-mark', as === 'good' ? '✓' : '✕');
        }
        /* How many moves onward a square has (the fewest-exits habit). */
        function count(sq, n) { cells[sq].setAttribute('data-count', n); cells[sq].classList.add('option'); }
        /* A pencil mark, as the app writes one: a small handwritten number. */
        function pencil(sq, n) { cells[sq].setAttribute('data-pencil', n); }
        function setup() {
            var su = st.setup;
            cells.forEach(function (c) { c.className = c.className.replace(/ (been|target|door|blocked|clue|good|bad|marked)\b/g, ''); c.removeAttribute('data-mark'); c.removeAttribute('data-clue'); c.removeAttribute('data-num'); c.removeAttribute('data-count'); c.removeAttribute('data-pencil'); c.classList.remove('pocket', 'option'); });
            setMove(su.move == null ? null : su.move);
            clearArrows();
            history = [];
            if (su.path) { su.path.forEach(function (nm, j) { var q = idx(nm); history.push(q); if (j < su.path.length - 1) cells[q].classList.add('been'); }); put(idx(su.path[su.path.length - 1]), true); }
            else { put(idx(su.knight), true); history.push(at); }
            (su.been || []).forEach(function (nm) { cells[idx(nm)].classList.add('been'); });
            (su.blocked || []).forEach(function (nm) { cells[idx(nm)].classList.add('blocked'); });
            if (su.target) cells[idx(su.target)].classList.add('target');
            (su.doors || []).forEach(function (nm) { cells[idx(nm)].classList.add('door'); });
            if (su.clue) { var c = cells[idx(su.clue.sq)]; c.classList.add('clue'); c.setAttribute('data-clue', su.clue.n); }
        }
        function text(html) {
            if (still) { say.innerHTML = html; return; }
            say.style.opacity = 0;
            setTimeout(function () { say.innerHTML = html; say.style.opacity = 1; }, 160);
        }

        /* One step as a timeline of [delay, action]. */
        function timeline(k) {
            var out = [], acts = st.steps[k].play;
            acts.forEach(function (a) {
                if (a.check) return;
                if (a.say != null) out.push([DELAY.say, function () { if (a.knight) { put(idx(a.knight), true); history = [at]; } text(a.say); }]);
                else if (a.ghost) out.push([DELAY.ghost, function () { arrow(idx(a.ghost[0]), idx(a.ghost[1]), 'ghost' + (a.kind ? ' ' + a.kind : '')); }]);
                else if (a.arrow) out.push([DELAY.arrow, function () { arrow(idx(a.arrow[0]), idx(a.arrow[1]), a.kind || ''); }]);
                else if (a.hop) out.push([DELAY.hop, function () { hop(idx(a.hop)); }]);
                else if (a.mark) out.push([DELAY.mark, function () { mark(idx(a.mark), a.as); }]);
                else if (a.count) out.push([0, function () { count(idx(a.count), a.n); }]);
                else if (a.pencil) out.push([700, function () { pencil(idx(a.pencil), a.n); }]);
                else if (a.undo) { for (var j = 0; j < a.undo; j++) out.push([j === 0 ? 500 : (a.fast ? 140 : 320), undo]); }
                else if (a.tour) a.tour.forEach(function (nm, j) { out.push([j === 0 ? 700 : 230, function () { hop(idx(nm), true); }]); });
                else if (a.wait) out.push([a.wait, function () {}]);
            });
            return out;
        }

        var timers = [], auto = !still, visible = false, current = 0, started = false;
        function stop() { timers.forEach(clearTimeout); timers = []; }
        function show(k) {
            stop(); current = k;
            buttons.forEach(function (b, j) { b.classList.toggle('on', j === k); b.setAttribute('aria-pressed', j === k); });
            setup();
            var t = 0;
            timeline(k).forEach(function (step) {
                if (still) { step[1](); return; }
                t += step[0];
                timers.push(setTimeout(step[1], t));
            });
            if (auto && visible) timers.push(setTimeout(function () { show((k + 1) % 3); }, t + HOLD[k]));
        }
        /* A tap always wins: it also counts as the start, so the on-screen
           auto-start never jumps back to step 1 over it. */
        buttons.forEach(function (b, j) { b.addEventListener('click', function () { auto = false; started = true; show(j); }); });

        /* Play when on screen, from step 1; pause the auto-play when not. */
        if ('IntersectionObserver' in window && !still) {
            new IntersectionObserver(function (es) {
                es.forEach(function (e) {
                    visible = e.isIntersecting;
                    if (visible && !started) { started = true; show(0); }
                    else if (visible && auto && !timers.length) show(current);
                    else if (!visible && auto) stop();
                });
            }, { threshold: 0.45 }).observe(frame);
            setup(); text(st.steps[0].play.filter(function (a) { return a.say; })[0].say);
            buttons[0].classList.add('on');
        } else { visible = true; show(0); }
    }
})();
