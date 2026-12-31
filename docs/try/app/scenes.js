(function (root) {
    const W = 1280, H = 720, S = Math.sin, C = Math.cos, PI = Math.PI;
    const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
    const ease = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
    const rnd = (n) => { const x = S(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
    let c;
    const vg = (y0, y1, ...st) => { const g = c.createLinearGradient(0, y0, 0, y1); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
    const hg = (x0, x1, ...st) => { const g = c.createLinearGradient(x0, 0, x1, 0); st.forEach((s, i) => g.addColorStop(i / (st.length - 1), s)); return g; };
    const R = (x, y, w, h, f, r = 0) => { c.fillStyle = f; c.beginPath(); c.roundRect(x, y, w, h, r); c.fill(); };
    const P = (f, ...p) => { c.fillStyle = f; c.beginPath(); c.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2)
        c.lineTo(p[i], p[i + 1]); c.closePath(); c.fill(); };
    const O = (x, y, rx, ry, f) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 2 * PI); c.fill(); };
    const L = (x0, y0, x1, y1, w, s) => { c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.stroke(); };
    const glow = (x, y, r, rgb, a = 1) => { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.35, `rgba(${rgb},${a * .35})`); g.addColorStop(1, `rgba(${rgb},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r); c.restore(); };
    const shadow = (x, y, rx, ry, a = .4) => { c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-rx, -rx, 2 * rx, 2 * rx); c.restore(); };
    const stars = (n, h, t) => { for (let i = 0; i < n; i++) {
        c.globalAlpha = .3 + .6 * Math.abs(S(t * .8 + i * 2.3)) * rnd(i);
        O(rnd(i + 9) * W, rnd(i + 77) * h, 1 + rnd(i) * 1.2, 1 + rnd(i) * 1.2, '#fff');
    } c.globalAlpha = 1; };
    const hills = (y, amp, f, seed) => { c.fillStyle = f; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W; x += 16)
        c.lineTo(x, y + amp * (S(x * .0052 + seed) + .5 * S(x * .013 + seed * 2.1))); c.lineTo(W, H); c.fill(); };
    const pine = (x, y, s, f, snow) => { for (let i = 0; i < 4; i++) {
        const w = s * (.16 + i * .085), yy = y - s * (1 - i * .23);
        P(f, x, yy - s * .06, x + w, yy + s * .3, x - w, yy + s * .3);
        if (snow) {
            P(snow, x, yy - s * .06, x + w * .55, yy + s * .13, x + w * .12, yy + s * .1, x - w * .3, yy + s * .15, x - w * .5, yy + s * .11);
        }
    } };
    const tree = (x, y, s, a, b, t) => { const sw = S(t * .9 + x) * s * .012; R(x - s * .04, y - s * .6, s * .08, s * .62, '#3a2a20', 4); const pts = [[0, -1.05, .34], [-.25, -.82, .27], [.26, -.84, .28], [-.1, -.72, .28], [.13, -.7, .27]]; for (const [dx, dy, r] of pts) {
        const X = x + dx * s + sw * (1.5 - dy), Y = y + dy * s;
        const g = c.createRadialGradient(X + r * s * .35, Y - r * s * .4, 0, X, Y, r * s * 1.15);
        g.addColorStop(0, a);
        g.addColorStop(1, b);
        O(X, Y, r * s, r * s, g);
    } };
    const bush = (x, y, s, a, b, t) => { for (let i = 0; i < 6; i++) {
        const X = x + (i - 2.5) * s * .3 + S(t + i) * 1.5, r = s * (.3 + .14 * S(i * 2.2 + 1));
        O(X, y - r * .75, r, r, vg(y - r * 1.7, y, a, b));
    } };
    function person(x, y, s, t, coat, walk = 1, box = 0, flip = 1) {
        const st = S(t * 6.5) * walk;
        shadow(x, y, 60 * s, 13 * s, .5);
        c.save();
        c.translate(x, y - Math.abs(C(t * 6.5)) * 3 * s * walk);
        c.scale(s * flip, s);
        L(-3, -78, -3 - 17 * st, -40, 15, '#1b2130');
        L(-3 - 17 * st, -40, -5 - 25 * st, -4, 13, '#1b2130');
        L(4, -78, 4 + 17 * st, -40, 15, '#252c3e');
        L(4 + 17 * st, -40, 2 + 25 * st, -4, 13, '#252c3e');
        L(-5 - 25 * st, -3, 5 - 25 * st, -3, 10, '#0d1018');
        L(2 + 25 * st, -3, 12 + 25 * st, -3, 10, '#0d1018');
        R(-20, -152, 40, 84, hg(-20, 20, coat[1], coat[0]), 17);
        if (box) {
            R(12, -132, 46, 38, vg(-132, -94, '#d9a566', '#a87440'), 3);
            R(12, -116, 46, 5, '#f0d6a8');
            L(2, -138, 24, -108, 12, coat[0]);
        }
        else {
            L(-2, -138, 12 * st, -88, 12, coat[1]);
        }
        R(-6, -164, 12, 16, '#c98e68', 4);
        O(1, -176, 15, 17, '#dba078');
        c.fillStyle = coat[0];
        c.beginPath();
        c.arc(0, -180, 17, PI, 0);
        c.fill();
        R(8, -183, 18, 5, coat[0], 2);
        c.restore();
    }
    const lantern = (x, y, t, k = 1) => { const f = .92 + .08 * S(t * 7 + x); R(x - 9, y - 20, 18, 34, '#14161c', 4); R(x - 5, y - 14, 10, 22, '#ffe3a6', 2); glow(x, y, 210 * k, '255,176,84', .75 * f); glow(x, y, 50, '255,230,180', .9 * f); };
    const scenes = {
        front(t) {
            R(0, 0, W, H, vg(0, 420, '#1c2850', '#55508a', '#d98a72'));
            stars(26, 160, t);
            hills(330, 22, '#2b2f56', 1);
            R(330, 0, 950, 520, hg(330, 1280, '#5b6483', '#3d4563'));
            for (let i = 0; i < 15; i++)
                R(330, i * 36, 950, 2, 'rgba(10,14,34,.28)');
            R(318, 0, 16, 524, '#cfd3e2');
            R(960, 120, 232, 230, '#d9dcea', 6);
            R(972, 132, 208, 206, vg(132, 338, '#ffdf9e', '#f0a04c'));
            R(1072, 132, 8, 206, '#d9dcea');
            R(972, 230, 208, 8, '#d9dcea');
            P('rgba(255,245,220,.35)', 972, 132, 1020, 132, 988, 338, 972, 338);
            glow(1076, 235, 330, '255,170,80', .4);
            R(560, 76, 250, 452, '#dfe2ee', 8);
            R(580, 96, 210, 432, vg(96, 528, '#1f6f78', '#124650'), 4);
            for (const [a, b, h] of [[602, 120, 110], [694, 120, 110], [602, 256, 236], [694, 256, 236]]) {
                R(a, b, 74, h, 'rgba(0,0,0,.22)', 4);
                R(a + 3, b + 3, 68, h - 6, 'rgba(255,255,255,.06)', 3);
            }
            O(770, 330, 8, 8, '#f3cf85');
            R(838, 300, 22, 46, '#10131c', 8);
            O(849, 330, 6, 6, '#4aa8ff');
            glow(849, 330, 30, '70,160,255', .9);
            P(vg(520, 720, '#6d6a80', '#34334a'), 330, 520, 1280, 520, 1280, 720, 180, 720);
            for (let i = 1; i < 6; i++)
                L(330 - i * 26, 520 + i * 36, 1280, 520 + i * 36, 2, 'rgba(10,10,30,.35)');
            P(vg(560, 720, '#3c4a42', '#1b2430'), 0, 480, 330, 520, 180, 720, 0, 720);
            P('#7d4a3c', 580, 548, 800, 548, 836, 602, 556, 602);
            P('rgba(255,220,180,.14)', 592, 553, 788, 553, 818, 596, 574, 596);
            lantern(900, 190, t, 1.5);
            lantern(500, 190, t, 1.5);
            for (const x of [440, 918]) {
                P('#a5573d', x - 34, 480, x + 34, 480, x + 26, 548, x - 26, 548);
                bush(x, 486, 88, '#5d9a62', '#1f4a3c', t);
            }
            const T = t % 14, inn = ease(T / 3.4), out = ease((T - 5.4) / 3.6), x = -120 + inn * 700 - out * 760, dn = T > 4.2;
            if (dn) {
                shadow(690, 598, 70, 14, .5);
                R(640, 528, 96, 70, vg(528, 598, '#e0ac6c', '#a06d3c'), 4);
                R(640, 556, 96, 9, '#f4deb4');
                R(680, 528, 16, 70, 'rgba(255,240,205,.35)');
            }
            if (T < 9.2)
                person(x, 640, 1.72, T, ['#2f86e8', '#1c4f9c'], (T < 3.3 || T > 5.5) ? 1 : 0, !dn, T > 5.4 ? -1 : 1);
            glow(700, 560, 480, '255,160,80', .14);
        },
        driveway(t) {
            R(0, 0, W, H, vg(0, 440, '#070d24', '#152450', '#3b4a80'));
            stars(90, 300, t);
            glow(1080, 100, 220, '150,180,255', .4);
            O(1080, 100, 34, 34, '#f2f4ff');
            O(1068, 93, 7, 7, '#d5daf0');
            O(1090, 110, 5, 5, '#d5daf0');
            hills(380, 26, '#101a3c', 2.2);
            pine(1010, 440, 230, '#0c1734');
            pine(1110, 452, 300, '#0a132c');
            pine(1220, 446, 240, '#0c1734');
            R(0, 440, W, 280, vg(440, 720, '#1b2c40', '#0d1626'));
            R(110, 170, 640, 290, hg(110, 750, '#3a4568', '#56628a'));
            P('#1a2240', 70, 180, 430, 20, 790, 180);
            P('#26305a', 70, 180, 430, 20, 430, 40, 110, 180);
            for (const gx of [160, 450]) {
                R(gx - 10, 230, 270, 230, '#c9cfe4', 4);
                R(gx, 240, 250, 220, vg(240, 460, '#8a94b6', '#5e688e'));
                for (let i = 1; i < 5; i++)
                    R(gx, 240 + i * 44, 250, 3, 'rgba(16,22,52,.5)');
                for (let i = 0; i < 4; i++)
                    R(gx + 14 + i * 58, 250, 46, 26, '#ffcf80', 3);
            }
            P(vg(460, 720, '#4c5470', '#2a3048'), 150, 460, 710, 460, 1180, 720, 40, 720);
            L(430, 470, 600, 720, 3, 'rgba(0,0,0,.3)');
            lantern(130, 250, t, 1.3);
            lantern(430, 240, t, 1.3);
            lantern(730, 250, t, 1.3);
            const T = t % 12, k = ease(T / 5), lit = T < 10.5, x = 1500 - k * 960, y = 600, br = T > 3.4 && T < 5.4;
            if (lit) {
                c.save();
                c.globalCompositeOperation = 'lighter';
                const g = c.createLinearGradient(x - 200, 0, x - 760, 0);
                g.addColorStop(0, 'rgba(255,240,200,.6)');
                g.addColorStop(1, 'rgba(255,240,200,0)');
                P(g, x - 206, y - 62, x - 780, y - 160, x - 780, y + 60, x - 206, y - 44);
                c.restore();
            }
            shadow(x, y + 6, 280, 34, .7);
            c.save();
            c.translate(x, y);
            c.fillStyle = vg(-150, 0, '#d5dcec', '#7d89a8', '#3c4666');
            c.beginPath();
            c.moveTo(-214, -18);
            c.quadraticCurveTo(-224, -72, -176, -82);
            c.quadraticCurveTo(-120, -92, -96, -96);
            c.quadraticCurveTo(-46, -150, 20, -152);
            c.quadraticCurveTo(110, -152, 156, -100);
            c.quadraticCurveTo(214, -94, 216, -60);
            c.lineTo(214, -18);
            c.closePath();
            c.fill();
            c.fillStyle = vg(-140, -90, '#2b3c66', '#0e1630');
            c.beginPath();
            c.moveTo(-74, -96);
            c.quadraticCurveTo(-34, -138, 14, -140);
            c.lineTo(20, -96);
            c.fill();
            c.beginPath();
            c.moveTo(32, -96);
            c.lineTo(28, -140);
            c.quadraticCurveTo(94, -140, 132, -98);
            c.fill();
            R(-206, -44, 412, 3, 'rgba(255,255,255,.35)');
            for (const wx of [-130, 132]) {
                O(wx, -14, 42, 42, '#0a0d18');
                O(wx, -14, 26, 26, '#a9b3cc');
                for (let i = 0; i < 5; i++) {
                    const a = -x / 42 + i * PI * .4;
                    L(wx, -14, wx + 22 * C(a), -14 + 22 * S(a), 5, '#3f4964');
                }
                O(wx, -14, 7, 7, '#e8ecf6');
            }
            R(-214, -66, 26, 16, lit ? '#fff8e0' : '#8890a8', 6);
            R(200, -70, 16, 22, br ? '#ff4a3c' : '#a02a30', 5);
            c.restore();
            if (lit) {
                glow(x - 204, y - 58, 130, '255,236,190', 1);
                glow(x + 212, y - 60, br ? 130 : 60, '255,60,50', .8);
            }
        },
        backyard(t) {
            R(0, 0, W, H, vg(0, 400, '#ff9a5c', '#ffc27a', '#ffe9b8'));
            glow(960, 280, 620, '255,220,140', .75);
            O(960, 290, 46, 46, '#fff7dc');
            hills(330, 24, '#d99a62', .6);
            hills(362, 20, '#a98a54', 2.8);
            for (let i = 0; i < 22; i++) {
                const x = i * 60 - 10;
                P(vg(300, 450, '#c08a5a', '#80573c'), x, 316, x + 26, 298, x + 52, 316, x + 52, 452, x, 452);
            }
            R(0, 340, W, 10, '#8d6040');
            R(0, 418, W, 10, '#75503a');
            R(0, 440, W, 280, vg(440, 720, '#a6b650', '#5f8a3e', '#2f5c34'));
            c.globalAlpha = .28;
            for (let i = 0; i < 7; i++)
                P('#fff0a0', 940 - i * 20, 440, 980 - i * 10, 440, 900 - i * 230, 720, 740 - i * 240, 720);
            c.globalAlpha = 1;
            tree(190, 500, 380, '#d6c65a', '#4b7a3c', t);
            shadow(180, 505, 190, 22, .35);
            bush(1130, 470, 130, '#b7b84e', '#477038', t);
            bush(1260, 480, 160, '#a8ae4a', '#3d6636', t);
            c.strokeStyle = '#4b3424';
            c.lineWidth = 3;
            c.beginPath();
            c.moveTo(250, 170);
            c.quadraticCurveTo(700, 330, 1280, 120);
            c.stroke();
            for (let i = 1; i < 13; i++) {
                const u = i / 13, x = (1 - u) ** 2 * 250 + 2 * u * (1 - u) * 700 + u * u * 1280, y = (1 - u) ** 2 * 170 + 2 * u * (1 - u) * 330 + u * u * 120;
                O(x, y + 10, 7, 9, '#fff3c4');
                glow(x, y + 10, 44, '255,220,140', .6 + .2 * S(t * 2 + i));
            }
            const T = t % 9, x = -160 + T * 190, b = Math.abs(S(T * 5)), y = 634 - b * 20, bx = x + 270, by = 630 - Math.abs(S(T * 3.1)) * 130;
            shadow(bx, 634, 26, 7, .4);
            O(bx, by, 17, 17, '#f2553f');
            O(bx - 5, by - 6, 5, 5, '#ffb3a0');
            shadow(x, 640, 110, 16, .4);
            c.save();
            c.translate(x, y);
            c.rotate(-.09 * C(T * 5 * 2));
            const f = S(T * 10);
            for (const [lx, k, q] of [[-54, f, '#a8642c'], [52, -f, '#a8642c'], [-42, -f, '#c67d3a'], [62, f, '#c67d3a']])
                L(lx, -42, lx + 34 * k, 0, 13, q);
            R(-72, -86, 146, 52, vg(-86, -34, '#eaa45a', '#b56c30'), 26);
            L(-66, -72, -108, -98 + 14 * S(T * 16), 12, '#d58a44');
            L(58, -72, 88, -104, 30, '#e09a50');
            O(98, -112, 28, 23, '#eaa45a');
            R(104, -116, 40, 20, '#f3bd80', 10);
            O(142, -110, 6, 5, '#2a1a12');
            O(108, -118, 4, 4, '#1c120c');
            L(84, -122, 72 - 8 * b, -96 - 8 * b, 15, '#a8642c');
            R(68, -96, 26, 7, '#2f86e8', 3);
            c.restore();
            glow(960, 290, 900, '255,190,100', .22);
        },
        living(t) {
            R(0, 0, W, 500, hg(0, W, '#574a72', '#86607a', '#5c4468'));
            R(0, 500, W, 220, vg(500, 720, '#7a4e48', '#3f2a36'));
            for (let i = 0; i < 9; i++)
                L(i * 190 - 160, 720, i * 130 + 90, 500, 2, 'rgba(20,8,20,.25)');
            R(0, 488, W, 14, '#d9c3c4');
            R(120, 70, 330, 290, '#ead9d6', 6);
            R(134, 84, 302, 262, vg(84, 346, '#202c5e', '#7a5a92', '#f0977c'));
            for (let i = 0; i < 9; i++) {
                const h = 50 + rnd(i) * 100;
                R(134 + i * 34, 346 - h, 31, h, '#1d2046');
                for (let j = 0; j < h / 16 - 1; j++)
                    for (let k = 0; k < 2; k++)
                        if (rnd(i * 31 + j * 7 + k) > .45)
                            R(140 + i * 34 + k * 12, 354 - h + j * 16, 6, 7, '#ffcf82');
            }
            R(281, 84, 8, 262, '#ead9d6');
            P('#a4697c', 84, 50, 160, 50, 132, 380, 84, 380);
            P('#a4697c', 486, 50, 410, 50, 438, 380, 486, 380);
            R(590, 110, 130, 170, '#efe2dc', 4);
            R(602, 122, 106, 146, '#f0a27a');
            O(655, 195, 32, 32, '#fff0d8');
            R(744, 110, 130, 170, '#efe2dc', 4);
            R(756, 122, 106, 146, '#34436e');
            P('#6c86bd', 756, 268, 800, 180, 862, 268);
            O(700, 640, 520, 62, '#c98f7c');
            O(700, 636, 480, 52, '#d9a88e');
            shadow(700, 600, 380, 26, .5);
            R(380, 330, 640, 190, vg(330, 520, '#3b8c92', '#1f5a68'), 36);
            R(350, 400, 100, 190, vg(400, 590, '#46a0a4', '#205e6c'), 34);
            R(950, 400, 100, 190, vg(400, 590, '#46a0a4', '#205e6c'), 34);
            R(440, 460, 258, 104, vg(460, 564, '#4aa6a8', '#28707c'), 20);
            R(702, 460, 258, 104, vg(460, 564, '#4aa6a8', '#28707c'), 20);
            R(420, 556, 560, 34, '#1b4a58', 10);
            c.save();
            c.translate(500, 420);
            c.rotate(-.18);
            R(-52, -52, 104, 104, '#f2b25e', 18);
            c.restore();
            const br = S(t * 1.6) * 3;
            c.strokeStyle = '#2b2436';
            c.lineWidth = 17;
            c.lineCap = 'round';
            c.beginPath();
            c.moveTo(890, 446);
            c.quadraticCurveTo(945, 450, 936 + 14 * S(t * 1.8), 392 + 8 * C(t * 1.8));
            c.stroke();
            O(828, 432 - br / 2, 76, 34 + br, '#342b42');
            const hy = 398 + 5 * S(t * .7);
            O(764, hy, 31, 28, '#3b314a');
            P('#3b314a', 738, hy - 12, 740, hy - 46, 762, hy - 24);
            P('#3b314a', 766, hy - 25, 788, hy - 46, 790, hy - 12);
            const bl = (t % 3.7) > .16 ? 5.5 : .8;
            O(753, hy - 2, 5, bl, '#ffd865');
            O(775, hy - 2, 5, bl, '#ffd865');
            O(764, hy + 9, 4, 3, '#e29090');
            L(770, 456, 742, 460, 14, '#3b314a');
            R(1128, 250, 8, 330, '#d8b98a');
            R(1092, 576, 80, 12, '#d8b98a', 6);
            P(vg(150, 260, '#ffe6b2', '#ffc26c'), 1090, 150, 1174, 150, 1206, 262, 1058, 262);
            glow(1132, 215, 520, '255,180,100', .55);
            glow(1132, 215, 150, '255,230,180', .6);
            for (let i = 0; i < 9; i++) {
                const a = -PI / 2 + (i - 4) * .27 + S(t * .7 + i) * .015, l = 170 - Math.abs(i - 4) * 14;
                c.save();
                c.translate(250, 520);
                c.rotate(a);
                O(l * .6, 0, l * .45, 17, i % 2 ? '#4f8f66' : '#33705a');
                c.restore();
            }
            P('#e6d3c8', 205, 510, 295, 510, 280, 600, 220, 600);
        },
        gate(t) {
            R(0, 0, W, H, vg(0, 400, '#1b211f', '#3a4642'));
            for (let i = 0; i < 9; i++)
                pine(i * 160 + 30, 400, 260 + rnd(i) * 130, i % 2 ? '#2a3431' : '#222b28');
            R(0, 390, W, 330, vg(390, 720, '#5c6b64', '#9aaba2', '#6d7d75'));
            for (let i = 0; i < 240; i++) {
                const x = rnd(i) * W, y = 410 + rnd(i + 500) * 300, s = (y - 380) / 28;
                L(x, y, x + S(t + i) * 2, y - s * 1.6, 2, `rgba(${rnd(i) > .5 ? '205,222,212' : '50,64,58'},.42)`);
            }
            for (let i = 0; i < 12; i++) {
                const x = i * 62 - 20;
                R(x, 210, 50, 270, hg(x, x + 50, '#a9b8b0', '#738279'), 5);
            }
            R(0, 250, 720, 16, '#8b9a92');
            R(0, 420, 720, 16, '#7d8c84');
            R(720, 180, 26, 310, '#c0cec6', 4);
            P(vg(480, 720, '#b7c5bd', '#8a9a91'), 780, 470, 960, 470, 1220, 720, 620, 720);
            const T = t % 11, w = T < 4.4 ? T : T < 6.6 ? 4.4 : T - 2.2, x = 1400 - w * 180, go = !(T > 4.4 && T < 6.6), y = 610, f = go ? S(T * 9) : 0;
            shadow(x, y + 4, 120, 15, .55);
            c.save();
            c.translate(x, y);
            c.scale(-1, 1);
            for (const [lx, k, q] of [[-46, f, '#8b9992'], [44, -f, '#8b9992'], [-34, -f, '#48534e'], [54, f, '#48534e']])
                L(lx, -44, lx + 22 * k, -1, 9, q);
            c.fillStyle = '#c9d6cf';
            c.beginPath();
            c.ellipse(-112, -60 + 5 * S(T * 3), 54, 17, .22, 0, 2 * PI);
            c.fill();
            O(-154, -70 + 5 * S(T * 3), 15, 11, '#f4faf7');
            R(-68, -84, 134, 46, vg(-84, -38, '#dbe7e0', '#98a69e'), 23);
            c.translate(72, -88);
            c.rotate(go ? .1 : -.12);
            L(-14, 14, 4, -4, 26, '#cddad3');
            O(12, -10, 25, 20, '#dbe7e0');
            P('#dbe7e0', 20, -24, 60, -4, 18, 8);
            O(58, -4, 5, 4, '#1a201e');
            P('#dbe7e0', -10, -20, -6, -54, 12, -28);
            P('#c0cec6', 8, -26, 18, -54, 26, -22);
            O(24, -12, 4, 4, '#fff');
            c.restore();
            glow(x - 96, y - 100, 26, '255,255,255', 1);
            glow(640, 660, 760, '190,220,205', .3);
        },
        cabin(t) {
            R(0, 0, W, H, vg(0, 460, '#101c44', '#2f4a84', '#9db4dc'));
            stars(60, 230, t);
            c.save();
            c.globalCompositeOperation = 'lighter';
            for (let k = 0; k < 3; k++) {
                c.beginPath();
                for (let x = 0; x <= W; x += 20)
                    c.lineTo(x, 110 + k * 36 + 34 * S(x * .005 + t * .25 + k));
                for (let x = W; x >= 0; x -= 20)
                    c.lineTo(x, 250 + k * 30 + 30 * S(x * .004 + t * .2 + k));
                c.fillStyle = vg(90, 300, 'rgba(60,240,190,0)', 'rgba(60,230,190,.17)', 'rgba(80,120,255,0)');
                c.fill();
            }
            c.restore();
            P('#5872a8', 0, 420, 200, 200, 330, 320, 520, 150, 760, 400, 960, 230, 1280, 430);
            P('#e6eefc', 520, 150, 590, 223, 548, 214, 520, 246, 486, 206, 460, 208);
            P('#e6eefc', 200, 200, 244, 240, 206, 246, 164, 240);
            P('#e6eefc', 960, 230, 1024, 270, 966, 278, 912, 266);
            for (const [x, s] of [[60, 280], [180, 230], [1090, 260], [1200, 330], [980, 200]])
                pine(x, 480, s, '#1d3862', '#dbe7fb');
            hills(480, 14, '#dfe9fb', 1.4);
            R(0, 520, W, 200, vg(520, 720, '#d3e0f8', '#93aad6'));
            shadow(620, 566, 320, 26, .4);
            R(400, 330, 430, 236, vg(330, 566, '#7a4a34', '#4e2e26'));
            for (let i = 0; i < 9; i++)
                R(400, 330 + i * 27, 430, 4, 'rgba(20,8,8,.35)');
            P('#f4f8ff', 350, 344, 615, 170, 880, 344, 856, 358, 615, 204, 374, 358);
            P('#5e3828', 374, 358, 615, 204, 856, 358);
            R(730, 176, 46, 96, '#6b5a62');
            R(724, 166, 58, 16, '#f4f8ff', 6);
            for (let i = 0; i < 9; i++) {
                const u = (t * .16 + i / 9) % 1;
                c.globalAlpha = .3 * (1 - u) * Math.min(1, u * 6);
                O(752 + u * 90 + 14 * S(u * 7 + i), 160 - u * 170, 16 + u * 46, 14 + u * 36, '#dfe7fa');
            }
            c.globalAlpha = 1;
            for (const x of [436, 694]) {
                R(x, 398, 100, 88, '#f0d9b4', 4);
                R(x + 7, 405, 86, 74, vg(405, 479, '#ffe9a8', '#ffb04c'));
                R(x + 46, 405, 7, 74, '#a87850');
                R(x + 7, 438, 86, 6, '#a87850');
                R(x - 6, 482, 112, 12, '#f4f8ff', 6);
                glow(x + 50, 442, 220, '255,176,80', .55);
            }
            R(572, 400, 86, 166, '#3a221c', 4);
            R(580, 408, 70, 158, '#8f3b34');
            O(638, 492, 5, 5, '#ffd98c');
            O(615, 280, 24, 24, '#ffdf98');
            glow(615, 280, 90, '255,190,100', .6);
            P('rgba(255,196,110,.26)', 560, 566, 670, 566, 800, 720, 430, 720);
            O(980, 610, 46, 40, '#f4f8ff');
            O(980, 556, 32, 30, '#fff');
            O(980, 516, 22, 21, '#fff');
            O(973, 512, 3, 3, '#1a2036');
            O(987, 512, 3, 3, '#1a2036');
            P('#ff8a3c', 980, 517, 1004, 522, 980, 523);
            R(956, 532, 48, 9, '#e0483f', 4);
            shadow(980, 650, 70, 10, .25);
            for (let i = 0; i < 190; i++) {
                const z = .4 + rnd(i) * 1.6, y = (rnd(i + 40) * H + t * 62 * z) % H, x = (rnd(i + 90) * W + S(t * .8 + i) * 22 + t * 12 * z) % W;
                c.globalAlpha = .4 + .28 * z;
                O(x, y, 1.5 * z + .6, 1.5 * z + .6, '#fff');
            }
            c.globalAlpha = 1;
        },
        nursery(t) {
            R(0, 0, W, 520, hg(0, W, '#25305e', '#3f4482', '#2b2f60'));
            for (let i = 0; i < 26; i++) {
                c.globalAlpha = .18;
                O(rnd(i) * W, rnd(i + 3) * 460, 4, 4, '#cfd6ff');
            }
            c.globalAlpha = 1;
            R(0, 516, W, 204, vg(516, 720, '#4a4274', '#262348'));
            R(0, 506, W, 12, '#7078b4');
            O(650, 640, 460, 58, '#6b62a4');
            O(650, 636, 410, 48, '#7d74b6');
            c.save();
            c.translate(1040, 180);
            c.rotate(-.5);
            c.fillStyle = '#ffe9b4';
            c.beginPath();
            c.arc(0, 0, 64, PI * .5, PI * 1.5);
            c.quadraticCurveTo(-46, 0, 0, 64);
            c.fill();
            c.restore();
            glow(1040, 180, 460, '255,205,120', .5 + .05 * S(t));
            R(120, 300, 190, 224, vg(300, 524, '#8088c8', '#565ca0'), 10);
            for (let i = 0; i < 3; i++) {
                R(132, 314 + i * 70, 166, 58, 'rgba(20,24,70,.22)', 8);
                O(215, 343 + i * 70, 6, 6, '#ffe0a0');
            }
            O(180, 268, 28, 34, '#c99a72');
            O(180, 226, 25, 23, '#d8aa80');
            O(160, 206, 9, 9, '#c99a72');
            O(200, 206, 9, 9, '#c99a72');
            O(172, 224, 3, 3, '#251a1a');
            O(188, 224, 3, 3, '#251a1a');
            O(180, 233, 8, 6, '#f0d0ac');
            shadow(650, 610, 330, 24, .5);
            R(390, 350, 22, 260, '#e8e2f4', 8);
            R(888, 350, 22, 260, '#e8e2f4', 8);
            R(410, 500, 480, 54, vg(500, 554, '#bcd2ff', '#7f93d8'), 14);
            const b = 4 * S(t * 1.5);
            O(690, 492 - b * .4, 130, 34 + b, '#ffd3dc');
            O(690, 500, 130, 24, '#f2b3c4');
            O(536, 480, 32, 28, '#f0c0a0');
            c.strokeStyle = '#7a4a3c';
            c.lineWidth = 3;
            for (const x of [525, 545]) {
                c.beginPath();
                c.arc(x, 477, 5, .2, PI - .2);
                c.stroke();
            }
            O(552, 460, 13, 7, '#8a5a44');
            R(388, 372, 524, 16, '#f7f3ff', 8);
            R(388, 558, 524, 18, '#d8d0ee', 8);
            for (let i = 1; i < 13; i++)
                R(398 + i * 38, 384, 10, 180, 'rgba(240,235,255,.86)', 5);
            L(650, 0, 650, 110, 3, '#cdd4ff');
            O(650, 114, 96, 13, '#cdd4ff');
            for (let i = 0; i < 5; i++) {
                const a = t * .7 + i * PI * .4, x = 650 + 92 * C(a), y = 114 + 11 * S(a), l = 78 + 10 * S(i * 3);
                L(x, y, x, y + l, 1.5, 'rgba(220,225,255,.7)');
                c.fillStyle = ['#ffd36e', '#8fc7ff', '#ff9fb4', '#a7e8c0', '#d9b3ff'][i];
                c.beginPath();
                for (let k = 0; k < 10; k++) {
                    const r = k % 2 ? 9 : 20, q = k * PI / 5 + a;
                    c.lineTo(x + r * C(q), y + l + 14 + r * S(q));
                }
                c.fill();
            }
        },
        balcony(t) {
            R(0, 0, W, H, vg(0, 520, '#1a1747', '#6b2f7e', '#f0647a', '#ffb072'));
            glow(420, 440, 420, '255,170,110', .6);
            O(420, 420, 62, 62, '#ffe4b8');
            for (let L2 = 0; L2 < 3; L2++) {
                const col = ['#8a4584', '#4e2c6c', '#221a4a'][L2];
                for (let i = 0; i < 20 - L2 * 3; i++) {
                    const w = 60 + L2 * 20, h = 90 + rnd(i * 3 + L2 * 50) * (190 + L2 * 60), x = i * (w + 6) - 20 - L2 * 14;
                    R(x, 580 - h, w, h + 10, col);
                    if (L2)
                        for (let a = 0; a < w / 16 - 1; a++)
                            for (let b = 0; b < h / 20 - 1; b++) {
                                const r = rnd(i * 97 + a * 13 + b * 29 + L2);
                                if (r > .52) {
                                    c.globalAlpha = .55 + .4 * (S(t * .5 + r * 90) > -.75);
                                    R(x + 7 + a * 16, 590 - h + b * 20, 8, 10, r > .8 ? '#ffe6a8' : '#ffb876');
                                }
                            }
                    c.globalAlpha = 1;
                }
            }
            const px = (t * 60) % 1500 - 100;
            O(px, 120, 3, 3, '#fff');
            glow(px, 120, 26, '255,120,120', .5 + .5 * S(t * 6));
            R(0, 570, W, 150, vg(570, 720, '#3a2848', '#1c1430'));
            for (let i = 0; i < 33; i++)
                R(i * 40 + 6, 440, 7, 190, '#151029');
            R(0, 428, W, 16, '#2b1f42', 6);
            for (const [px2, s] of [[150, 1.1], [1130, 1.25]]) {
                for (let i = 0; i < 11; i++) {
                    const a = -PI / 2 + (i - 5) * .24 + S(t * 1.1 + i) * .03, l = (190 - Math.abs(i - 5) * 13) * s;
                    c.save();
                    c.translate(px2, 600);
                    c.rotate(a);
                    O(l * .56, 0, l * .46, 13 * s, i % 2 ? '#2f6e5c' : '#1d4c4a');
                    c.restore();
                }
                P('#c96a50', px2 - 58, 590, px2 + 58, 590, px2 + 42, 690, px2 - 42, 690);
            }
            O(640, 610, 190, 26, '#5b3d62');
            O(640, 604, 190, 26, '#8a5d7c');
            R(632, 620, 16, 100, '#3f2a4c');
            R(600, 560, 44, 40, '#fff0dc', 8);
            c.strokeStyle = '#fff0dc';
            c.lineWidth = 6;
            c.beginPath();
            c.arc(646, 578, 12, -1.3, 1.3);
            c.stroke();
            for (let i = 0; i < 3; i++) {
                c.globalAlpha = .3;
                c.strokeStyle = '#fff';
                c.lineWidth = 4;
                c.beginPath();
                for (let y = 0; y < 50; y += 5)
                    c.lineTo(610 + i * 12 + 5 * S(y * .13 + t * 2 + i), 552 - y);
                c.stroke();
            }
            c.globalAlpha = 1;
            R(710, 566, 26, 36, 'rgba(255,240,220,.4)', 6);
            O(723, 575, 5, 10 + 2 * S(t * 11), '#ffd77e');
            glow(723, 574, 150, '255,180,90', .7);
        },
    };
    let noise;
    function draw(ctx, name, t) {
        c = ctx;
        c.save();
        c.scale(ctx.canvas.width / W, ctx.canvas.height / H);
        c.beginPath();
        c.rect(0, 0, W, H);
        c.clip();
        scenes[name](t + 100 * 0);
        const g = c.createRadialGradient(W / 2, H / 2, 380, W / 2, H / 2, 800);
        g.addColorStop(0, 'rgba(0,0,0,0)');
        g.addColorStop(1, 'rgba(0,0,10,.42)');
        c.fillStyle = g;
        c.fillRect(0, 0, W, H);
        c.restore();
    }
    root.Scenes = { draw, names: Object.keys(scenes) };
})(typeof window !== 'undefined' ? window : globalThis);
