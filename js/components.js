/* Visual components: the "miniature tactics table".

     <script src="js/components.js"></script>   (after GSAP and css/style.css)

   - room():        dark room, spotlight cone, dust, grain, vignette
   - table():       a pitch board tilted in CSS 3D (no Three.js) with a camera rig that can
                    dolly in, pan to follow the ball and turn a little; pieces, ball and arrows
                    live on the board, in pitch metres (x 0..68 left→right, y 0..105 top→bottom)
   - chapterCard(), vsSplit(), goalTimeline(), scoreBug(), goalFlash(), posTag(): flat 2D

   Each component only builds DOM and adds tweens to the GSAP timeline you pass, at the times you
   give. No requestAnimationFrame, timers or callbacks (HyperFrames seeks with events suppressed);
   no Math.random — any scatter comes from a fixed-seed PRNG.
*/
(function () {
  "use strict";

  const NS = "http://www.w3.org/2000/svg";
  const K = 12; // board pixels per metre
  const PW = 68;
  const PL = 105;
  let uid = 0;

  // ------------------------------------------------------------------ helpers

  function make(tag, attrs, parent, svgns) {
    const n = svgns ? document.createElementNS(NS, tag) : document.createElement(tag);
    for (const k in attrs || {}) {
      if (k === "text") n.textContent = attrs[k];
      else n.setAttribute(k, attrs[k]);
    }
    if (parent) parent.appendChild(n);
    return n;
  }
  const H = (tag, attrs, parent) => make(tag, attrs, parent, false);
  const S = (tag, attrs, parent) => make(tag, attrs, parent, true);

  /** Fixed-seed PRNG (mulberry32). */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /** Smooth curve through points (Catmull-Rom), with even arc-length samples. */
  function curve(points, n) {
    const p = points.map((q) => ({ x: q[0], y: q[1] }));
    const dense = [];
    const seg = 24;
    if (p.length === 2) {
      for (let i = 0; i <= seg; i++) dense.push({ x: p[0].x + ((p[1].x - p[0].x) * i) / seg, y: p[0].y + ((p[1].y - p[0].y) * i) / seg });
    } else {
      for (let i = 0; i < p.length - 1; i++) {
        const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)];
        for (let k = 0; k < seg; k++) {
          const t = k / seg, t2 = t * t, t3 = t2 * t;
          dense.push({
            x: 0.5 * (2 * b.x + (-a.x + c.x) * t + (2 * a.x - 5 * b.x + 4 * c.x - d.x) * t2 + (-a.x + 3 * b.x - 3 * c.x + d.x) * t3),
            y: 0.5 * (2 * b.y + (-a.y + c.y) * t + (2 * a.y - 5 * b.y + 4 * c.y - d.y) * t2 + (-a.y + 3 * b.y - 3 * c.y + d.y) * t3),
          });
        }
      }
      dense.push(p[p.length - 1]);
    }
    const cum = [0];
    for (let i = 1; i < dense.length; i++) cum.push(cum[i - 1] + Math.hypot(dense[i].x - dense[i - 1].x, dense[i].y - dense[i - 1].y));
    const total = cum[cum.length - 1] || 1;
    const at = (u) => {
      const d = Math.max(0, Math.min(1, u)) * total;
      let i = 1;
      while (i < cum.length - 1 && cum[i] < d) i++;
      const f = (d - cum[i - 1]) / (cum[i] - cum[i - 1] || 1);
      return { x: dense[i - 1].x + (dense[i].x - dense[i - 1].x) * f, y: dense[i - 1].y + (dense[i].y - dense[i - 1].y) * f };
    };
    const count = n || 32;
    const even = [];
    for (let i = 0; i <= count; i++) even.push(at(i / count));
    const end = even[even.length - 1];
    const pre = at(Math.max(0, 1 - 1.5 / total));
    return { d: "M" + dense.map((q) => q.x.toFixed(3) + " " + q.y.toFixed(3)).join(" L"), total, at, even, start: even[0], end, angle: Math.atan2(end.y - pre.y, end.x - pre.x) };
  }

  /** Percent keyframes (board pixels) so an element follows a curve at constant speed. */
  function follow(c) {
    const kf = { easeEach: "none" };
    const n = c.even.length - 1;
    c.even.forEach((q, i) => (kf[((i / n) * 100).toFixed(3) + "%"] = { x: q.x * K, y: q.y * K }));
    return kf;
  }

  const TEAM = {
    ars: { fill: "#E63946", light: "#FF6B76", dark: "#9E1B27", rim: "#FFFFFF", ink: "#FFFFFF", base: "#7E1520" },
    rma: { fill: "#FFFFFF", light: "#FFFFFF", dark: "#C9D2E0", rim: "#F4C542", ink: "#0B1426", base: "#B8932A" },
  };
  const CYAN = "#2EC4F1";

  // ------------------------------------------------------------------ room

  /** Dark room under one spotlight. opts: { tl, dur, seed } — dust drifts over dur seconds. */
  function room(parent, opts) {
    const o = Object.assign({ seed: 5, dur: 10 }, opts);
    const r = H("div", { class: "room-wrap" }, parent);
    H("div", { class: "room" }, r);
    H("div", { class: "beam" }, r);
    H("div", { class: "lamp" }, r);
    const dust = H("div", { class: "dust" }, r);
    const R = rng(o.seed);
    for (let i = 0; i < 26; i++) {
      const x = 330 + R() * 420;
      const y = 60 + R() * 1000;
      const s = 2 + R() * 4;
      const d = H("div", { style: `position:absolute;left:${x}px;top:${y}px;width:${s}px;height:${s}px;border-radius:50%;background:#dff2ff;opacity:${(0.15 + R() * 0.35).toFixed(2)};filter:blur(${(R() * 1.5).toFixed(1)}px)` }, dust);
      if (o.tl) o.tl.fromTo(d, { x: 0, y: 0 }, { x: (R() - 0.5) * 60, y: 40 + R() * 90, duration: o.dur, ease: "none" }, 0);
    }
    const g = S("svg", { class: "grain", width: 1080, height: 1920, viewBox: "0 0 1080 1920" }, r);
    const f = S("filter", { id: "grain" + ++uid, x: 0, y: 0, width: "100%", height: "100%" }, g);
    S("feTurbulence", { type: "fractalNoise", baseFrequency: 0.9, numOctaves: 2, seed: o.seed, stitchTiles: "stitch" }, f);
    S("feColorMatrix", { type: "saturate", values: 0 }, f);
    S("rect", { width: 1080, height: 1920, filter: `url(#grain${uid})` }, g);
    return r;
  }
  /** Put the vignette on top of everything (call last). */
  function vignette(parent) {
    return H("div", { class: "vignette" }, parent);
  }

  // ------------------------------------------------------------------ table + camera

  /**
   * The tilted board. opts: { screen: [x, y] where the camera's focus lands on screen,
   * cam: { x, y, zoom, tilt, spin } starting camera }.
   */
  function table(parent, opts) {
    const o = Object.assign({ screen: [520, 790] }, opts);
    const cam0 = Object.assign({ x: 34, y: 54, zoom: 0.74, tilt: 55, spin: 0 }, o.cam);
    const view = H("div", { class: "view", style: "opacity:0" }, parent);
    const rigA = H("div", { class: "rig", style: `left:${o.screen[0]}px;top:${o.screen[1]}px` }, view);
    const rigB = H("div", {}, rigA);
    const rigC = H("div", {}, rigB);
    const board = H("div", { class: "board", style: `width:${PW * K}px;height:${PL * K}px` }, rigC);
    H("div", { class: "surface" }, board);
    H("div", { class: "edge", style: `top:${PL * K + 36}px` }, board);

    // markings
    const lines = S("svg", { class: "lines", width: PW * K, height: PL * K, viewBox: `0 0 ${PW} ${PL}` }, board);
    const defs = S("defs", {}, lines);
    const glow = (svgEl, name, dev, slope) => {
      const d = svgEl.querySelector("defs") || S("defs", {}, svgEl);
      const id = `fx${++uid}-${name}`;
      const f = S("filter", { id, x: "-40%", y: "-40%", width: "180%", height: "180%" }, d);
      S("feGaussianBlur", { in: "SourceGraphic", stdDeviation: dev, result: "b" }, f);
      const ct = S("feComponentTransfer", { in: "b", result: "b2" }, f);
      S("feFuncA", { type: "linear", slope }, ct);
      const m = S("feMerge", {}, f);
      S("feMergeNode", { in: "b2" }, m);
      S("feMergeNode", { in: "SourceGraphic" }, m);
      return `url(#${id})`;
    };
    const L = S("g", { class: "pitch-line", "stroke-width": 0.26, filter: glow(lines, "line", 0.5, 1.7) }, lines);
    const mid = PW / 2;
    S("rect", { x: 0, y: 0, width: PW, height: PL }, L);
    S("line", { x1: 0, y1: PL / 2, x2: PW, y2: PL / 2 }, L);
    S("circle", { cx: mid, cy: PL / 2, r: 9.15 }, L);
    S("circle", { cx: mid, cy: PL / 2, r: 0.4, fill: "#A8DDF7", stroke: "none" }, L);
    for (const top of [true, false]) {
      const y0 = top ? 0 : PL;
      const dir = top ? 1 : -1;
      S("rect", { x: mid - 20.16, y: top ? 0 : PL - 16.5, width: 40.32, height: 16.5 }, L);
      S("rect", { x: mid - 9.16, y: top ? 0 : PL - 5.5, width: 18.32, height: 5.5 }, L);
      S("circle", { cx: mid, cy: y0 + dir * 11, r: 0.35, fill: "#A8DDF7", stroke: "none" }, L);
      const dx = Math.sqrt(9.15 * 9.15 - 5.5 * 5.5);
      S("path", { d: `M ${mid - dx} ${y0 + dir * 16.5} A 9.15 9.15 0 0 ${top ? 0 : 1} ${mid + dx} ${y0 + dir * 16.5}` }, L);
      S("rect", { x: mid - 3.66, y: top ? -2.2 : PL, width: 7.32, height: 2.2 }, L);
    }
    for (const [cx, cy, a0] of [[0, 0, 0], [PW, 0, 90], [PW, PL, 180], [0, PL, 270]]) {
      const p = (a) => [cx + Math.cos((a * Math.PI) / 180), cy + Math.sin((a * Math.PI) / 180)];
      const [x1, y1] = p(a0);
      const [x2, y2] = p(a0 + 90);
      S("path", { d: `M ${x1} ${y1} A 1 1 0 0 1 ${x2} ${y2}` }, L);
    }

    // drawing layer for arrows and ball trails, on the board surface
    const ink = S("svg", { class: "ink", width: PW * K, height: PL * K, viewBox: `0 0 ${PW} ${PL}` }, board);
    S("defs", {}, ink);
    const fx = { soft: glow(ink, "soft", 0.5, 1.8), hot: glow(ink, "hot", 1.2, 2.4) };
    const pieces = H("div", { style: "position:absolute;left:0;top:0;transform-style:preserve-3d" }, board);

    const T = { view, rigA, rigB, rigC, board, ink, fx, pieces, cam: Object.assign({}, cam0) };
    const apply = (c) => ({
      a: {},
      b: { rotationX: c.tilt },
      c: { rotation: c.spin, scale: c.zoom },
      d: { x: -c.x * K, y: -c.y * K },
    });
    const a0 = apply(cam0);
    gsap.set(rigB, a0.b);
    gsap.set(rigC, a0.c);
    gsap.set(board, a0.d);

    /** Fade the room's table in, with a slow settle from slightly higher. */
    T.show = function (tl, t, dur) {
      tl.fromTo(view, { opacity: 0 }, { opacity: 1, duration: dur || 0.8, ease: "power2.out" }, t);
      return T;
    };
    T.hide = function (tl, t, dur) {
      tl.to(view, { opacity: 0, duration: dur || 0.45, ease: "power2.in" }, t);
      return T;
    };
    /**
     * Move the camera. to: any of { x, y } (focus, metres), zoom, tilt (deg), spin (deg).
     * Dolly in = zoom up; follow the ball = move x, y; turn = spin.
     */
    T.camera = function (tl, t, to, dur, ease) {
      const c = Object.assign(T.cam, to);
      const v = apply(c);
      const e = ease || "power2.inOut";
      const d = dur == null ? 1.2 : dur;
      tl.to(rigB, Object.assign({ duration: d, ease: e }, v.b), t);
      tl.to(rigC, Object.assign({ duration: d, ease: e }, v.c), t);
      tl.to(board, Object.assign({ duration: d, ease: e }, v.d), t);
      return T;
    };

    T.piece = (p) => piece(T, p);
    T.ball = (b) => ball(T, b);
    T.arrow = (kind, pts, a) => arrow(T, kind, pts, a);
    T.zone = (z) => zone(T, z);
    T.box = (b) => box(T, b);
    T.postHit = (tl, t, x, y) => postHit(T, tl, t, x, y);
    return T;
  }

  // ------------------------------------------------------------------ pawn piece

  /**
   * A standing pawn. opts: { team: "ars" | "rma", num, name, x, y }.
   * appear / say (name over the head) / along / moveTo / hop / slip / fall / standUp / hide.
   */
  function piece(T, opts) {
    const o = Object.assign({ w: 62, h: 178, lean: -76 }, opts);
    const c = TEAM[o.team];
    const id = "pw" + ++uid;
    const root = H("div", { class: "piece", style: "opacity:0" }, T.pieces);
    gsap.set(root, { x: o.x * K, y: o.y * K });
    const shadow = H("div", { class: "shadow", style: `left:${-o.w * 0.95}px;top:${-o.w * 0.35}px;width:${o.w * 1.9}px;height:${o.w * 1.25}px` }, root);
    gsap.set(shadow, { x: 10, y: 22 });
    H("div", { class: "base", style: `left:${-o.w * 0.5}px;top:${-o.w * 0.5}px;width:${o.w}px;height:${o.w}px;background:radial-gradient(circle at 40% 35%, ${c.light}, ${c.fill} 45%, ${c.base});border:3px solid ${c.rim};box-shadow:0 0 0 2px rgba(0,0,0,0.35)` }, root);
    const stand = H("div", { class: "stand", style: `left:${-o.w / 2}px;top:${-o.h}px;width:${o.w}px;height:${o.h}px` }, root);
    // stands up off the board, leaning a little towards the camera so the pawn reads tall
    gsap.set(stand, { rotationX: o.lean });
    const body = H("div", { class: "body" }, stand);
    const svg = S("svg", { viewBox: "0 0 100 200", width: o.w, height: o.h }, body);
    const defs = S("defs", {}, svg);
    const gr = S("linearGradient", { id: id + "g", x1: 0, y1: 0, x2: 1, y2: 0 }, defs);
    S("stop", { offset: 0, "stop-color": c.dark }, gr);
    S("stop", { offset: 0.38, "stop-color": c.light }, gr);
    S("stop", { offset: 1, "stop-color": c.dark }, gr);
    // classic pawn: round head, collar, tapered body, wide foot
    const shape = "M50 6 a24 24 0 1 1 -0.01 0 Z M30 58 h40 a6 6 0 0 1 0 12 h-40 a6 6 0 0 1 0 -12 Z M38 70 Q36 120 22 168 L78 168 Q64 120 62 70 Z M12 166 h76 a6 6 0 0 1 6 6 v14 a8 8 0 0 1 -8 8 h-72 a8 8 0 0 1 -8 -8 v-14 a6 6 0 0 1 6 -6 Z";
    S("path", { d: shape, fill: `url(#${id}g)`, stroke: c.rim, "stroke-width": o.team === "rma" ? 6 : 4, "stroke-linejoin": "round" }, svg);
    S("ellipse", { cx: 41, cy: 20, rx: 8, ry: 6, fill: "#ffffff", opacity: 0.5 }, svg); // spec highlight
    H("div", { class: "num", text: String(o.num), style: `top:${o.h * 0.56}px;font-size:${o.w * 0.5}px;color:${c.ink};text-shadow:${o.team === "ars" ? "0 2px 0 rgba(0,0,0,0.35)" : "none"}` }, body);
    const name = H("div", { class: "name", text: o.name || "" }, body);
    gsap.set(name, { xPercent: -50 });

    const P = { root, stand, body, shadow, name, x: o.x, y: o.y };
    P.appear = function (tl, t) {
      tl.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t);
      tl.fromTo(body, { y: -160, scaleY: 1 }, { y: 0, duration: 0.42, ease: "bounce.out" }, t);
      tl.fromTo(shadow, { scale: 0.4, opacity: 0.2 }, { scale: 1, opacity: 1, duration: 0.42, ease: "power2.in" }, t);
      return P;
    };
    P.hide = function (tl, t, dur) {
      tl.to(root, { opacity: 0, duration: dur || 0.3 }, t);
      return P;
    };
    /** Name over the head while the narrator says it. */
    P.say = function (tl, t, dur) {
      tl.fromTo(name, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.3, ease: "back.out(2)" }, t);
      tl.to(name, { opacity: 0, y: -8, duration: 0.3, ease: "power2.in" }, t + (dur || 2));
      return P;
    };
    /** Glide along a curve through points (metres); the first point is where it stands. */
    P.along = function (tl, t, dur, points, ease) {
      const cv = curve(points);
      tl.to(root, Object.assign({ keyframes: follow(cv), duration: dur, ease: ease || "power1.inOut" }), t);
      P.x = cv.end.x;
      P.y = cv.end.y;
      return P;
    };
    P.moveTo = function (tl, t, dur, x, y, ease) {
      tl.to(root, { x: x * K, y: y * K, duration: dur, ease: ease || "power2.inOut" }, t);
      P.x = x;
      P.y = y;
      return P;
    };
    /** Small jump on the spot. */
    P.hop = function (tl, t, height) {
      const hgt = height || 46;
      tl.to(body, { keyframes: [{ y: -hgt, duration: 0.18, ease: "power2.out" }, { y: 0, duration: 0.2, ease: "power2.in" }, { scaleY: 0.86, duration: 0.06 }, { scaleY: 1, duration: 0.12 }] }, t);
      tl.to(shadow, { keyframes: [{ scale: 0.7, opacity: 0.5, duration: 0.18 }, { scale: 1, opacity: 1, duration: 0.2 }] }, t);
      return P;
    };
    /** Slip: skid sideways and wobble, then catch balance (for "tergelincir"). */
    P.slip = function (tl, t, dx) {
      const d = dx == null ? 3 : dx;
      tl.to(root, { x: (P.x + d) * K, duration: 0.45, ease: "power2.out" }, t);
      tl.to(body, { keyframes: [{ rotation: d > 0 ? -38 : 38, duration: 0.16, ease: "power2.out" }, { rotation: d > 0 ? 16 : -16, duration: 0.2 }, { rotation: d > 0 ? -6 : 6, duration: 0.16 }, { rotation: 0, duration: 0.2 }] }, t);
      P.x += d;
      return P;
    };
    /** Topple over sideways and bounce on the board (for "terjatuh"). dir: 1 right, -1 left. */
    P.fall = function (tl, t, dir) {
      const s = dir == null ? 1 : dir;
      tl.to(body, { rotation: 88 * s, duration: 0.5, ease: "bounce.out" }, t);
      tl.to(shadow, { x: 10 + 40 * s, scaleX: 1.5, duration: 0.5, ease: "power2.out" }, t);
      return P;
    };
    P.standUp = function (tl, t) {
      tl.to(body, { rotation: 0, duration: 0.45, ease: "back.out(1.6)" }, t);
      tl.to(shadow, { x: 10, scaleX: 1, duration: 0.45 }, t);
      return P;
    };
    return P;
  }

  // ------------------------------------------------------------------ ball

  /** Glowing ball floating a little above the board; leaves a light trail when passed. */
  function ball(T, opts) {
    const o = Object.assign({ x: 34, y: 52.5, size: 26 }, opts);
    const root = H("div", { class: "ball", style: "opacity:0" }, T.pieces);
    gsap.set(root, { x: o.x * K, y: o.y * K });
    H("div", { class: "bshadow", style: `left:${-o.size * 0.7}px;top:${-o.size * 0.35}px;width:${o.size * 1.4}px;height:${o.size * 0.7}px;background:radial-gradient(closest-side, rgba(0,0,0,0.7), transparent)` }, root);
    const stand = H("div", { style: `position:absolute;left:${-o.size}px;top:${-o.size * 2.6}px;width:${o.size * 2}px;height:${o.size * 2}px;transform-origin:50% 130%;transform-style:preserve-3d` }, root);
    gsap.set(stand, { rotationX: -90 });
    H("div", { class: "glow", style: `inset:0;background:radial-gradient(closest-side, rgba(120,225,255,0.85), rgba(46,196,241,0.25) 60%, transparent)` }, stand);
    H("div", { class: "core", style: `left:${o.size * 0.55}px;top:${o.size * 0.55}px;width:${o.size * 0.9}px;height:${o.size * 0.9}px;background:radial-gradient(circle at 38% 32%, #ffffff, #e8f8ff 45%, #8fd8f5);box-shadow:0 0 18px rgba(170,235,255,0.95)` }, stand);
    const B = { root, x: o.x, y: o.y };
    B.show = function (tl, t) {
      tl.fromTo(root, { opacity: 0 }, { opacity: 1, duration: 0.2 }, t);
      return B;
    };
    B.hide = function (tl, t) {
      tl.to(root, { opacity: 0, duration: 0.2 }, t);
      return B;
    };
    /** Travel along points with a fading light trail drawn behind it. */
    B.along = function (tl, t, dur, points, opts2) {
      const p = Object.assign({ ease: "power2.out", trail: true, color: CYAN }, opts2);
      const cv = curve(points, 40);
      tl.to(root, { keyframes: follow(cv), duration: dur, ease: p.ease }, t);
      if (p.trail) {
        const tr = S("path", { d: cv.d, fill: "none", stroke: p.color, "stroke-width": 0.9, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1", "stroke-dashoffset": 1, opacity: 0, filter: T.fx.hot }, T.ink);
        tl.set(tr, { opacity: 0.9 }, t);
        tl.fromTo(tr, { attr: { "stroke-dashoffset": 1 } }, { attr: { "stroke-dashoffset": 0 }, duration: dur, ease: p.ease }, t);
        tl.to(tr, { opacity: 0, duration: 0.8, ease: "power1.in" }, t + dur + 0.1);
      }
      B.x = cv.end.x;
      B.y = cv.end.y;
      return B;
    };
    return B;
  }

  // ------------------------------------------------------------------ arrows on the board

  /**
   * kind: "run" (dashed), "pass" (glowing line), "shot" (thick line with a lightning flicker).
   * points in metres. draw(tl, t, dur) grows it from the start; hide(tl, t).
   */
  function arrow(T, kind, points, opts) {
    const o = Object.assign({ color: CYAN, seed: 9 }, opts);
    const cv = curve(points);
    const g = S("g", { opacity: 0 }, T.ink);
    const strokes = [];
    const head = kind === "shot" ? 3.4 : 2.6;
    // stop the line short of the tip so the head sits clean
    const tipBack = { x: cv.end.x - Math.cos(cv.angle) * head * 0.6, y: cv.end.y - Math.sin(cv.angle) * head * 0.6 };
    const pts2 = points.slice(0, -1).concat([[tipBack.x, tipBack.y]]);
    const cv2 = curve(pts2);
    const line = (w, col, extra) => {
      const p = S("path", Object.assign({ d: cv2.d, fill: "none", stroke: col, "stroke-width": w, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1", "stroke-dashoffset": 1 }, extra || {}), g);
      strokes.push(p);
      return p;
    };
    if (kind === "run") {
      const mid = "mk" + ++uid;
      const m = S("mask", { id: mid, maskUnits: "userSpaceOnUse", x: -20, y: -20, width: 110, height: 150 }, T.ink.querySelector("defs"));
      const mp = S("path", { d: cv2.d, fill: "none", stroke: "#fff", "stroke-width": 3, "stroke-linecap": "round", pathLength: 1, "stroke-dasharray": "1 1", "stroke-dashoffset": 1 }, m);
      strokes.push(mp);
      S("path", { d: cv2.d, fill: "none", stroke: o.color, "stroke-width": 0.75, "stroke-linecap": "round", "stroke-dasharray": "1.8 1.3", mask: `url(#${mid})`, filter: T.fx.soft }, g);
    } else if (kind === "pass") {
      line(2.4, o.color, { "stroke-opacity": 0.35, filter: T.fx.hot });
      line(0.9, "#dff7ff", { filter: T.fx.soft });
    } else {
      line(3.4, o.color, { "stroke-opacity": 0.55, filter: T.fx.hot });
      line(1.5, "#ffffff");
      const R = rng(o.seed);
      const n = 12;
      const zig = [];
      for (let i = 0; i <= n; i++) {
        const q = cv.at(i / n);
        const k = i === 0 || i === n ? 0 : (R() - 0.5) * 3.2;
        zig.push(`${(q.x - Math.sin(cv.angle) * k).toFixed(2)},${(q.y + Math.cos(cv.angle) * k).toFixed(2)}`);
      }
      g.bolt = S("polyline", { points: zig.join(" "), fill: "none", stroke: "#f2fdff", "stroke-width": 0.5, "stroke-linejoin": "bevel", opacity: 0, filter: T.fx.hot }, g);
    }
    const a = cv.angle;
    const tip = cv.end;
    const bx = tip.x - Math.cos(a) * head;
    const by = tip.y - Math.sin(a) * head;
    const nx = -Math.sin(a) * head * 0.62;
    const ny = Math.cos(a) * head * 0.62;
    const hd = S("polygon", { points: `${tip.x},${tip.y} ${bx + nx},${by + ny} ${bx - nx},${by - ny}`, fill: kind === "shot" ? "#ffffff" : o.color, opacity: 0, filter: T.fx.soft }, g);

    const A = { g, curve: cv };
    A.draw = function (tl, t, dur) {
      const d = dur || 0.7;
      tl.set(g, { opacity: 1 }, t);
      strokes.forEach((p) => tl.fromTo(p, { attr: { "stroke-dashoffset": 1 } }, { attr: { "stroke-dashoffset": 0 }, duration: d, ease: kind === "shot" ? "power3.in" : "power2.inOut" }, t));
      tl.fromTo(hd, { opacity: 0 }, { opacity: 1, duration: 0.12 }, t + d * 0.88);
      if (g.bolt) tl.fromTo(g.bolt, { opacity: 0 }, { keyframes: { "0%": { opacity: 0 }, "15%": { opacity: 1 }, "35%": { opacity: 0.1 }, "55%": { opacity: 1 }, "100%": { opacity: 0 } }, duration: 0.55 }, t + d);
      return A;
    };
    A.hide = function (tl, t, dur) {
      tl.to(g, { opacity: 0, duration: dur || 0.35 }, t);
      return A;
    };
    return A;
  }

  // ------------------------------------------------------------------ zone on the board

  /** Pulsing glow ring on the board (gaps, danger areas). opts: { x, y, r, color }. */
  function zone(T, opts) {
    const o = Object.assign({ r: 6, color: "#2EC4F1" }, opts);
    const g = S("g", { opacity: 0 }, T.ink);
    const disc = S("circle", { cx: o.x, cy: o.y, r: o.r, fill: o.color, "fill-opacity": 0.18, stroke: o.color, "stroke-width": 0.45, filter: T.fx.soft }, g);
    const ring = S("circle", { cx: o.x, cy: o.y, r: o.r, fill: "none", stroke: o.color, "stroke-width": 0.35, opacity: 0 }, g);
    const Z = { g };
    Z.show = function (tl, t) {
      tl.fromTo(g, { opacity: 0 }, { opacity: 1, duration: 0.3 }, t);
      tl.fromTo(disc, { attr: { r: o.r * 0.3 } }, { attr: { r: o.r }, duration: 0.5, ease: "back.out(2)" }, t);
      return Z;
    };
    /** Pulse for dur seconds (finite repeats). */
    Z.pulse = function (tl, t, dur) {
      const period = 0.9;
      const n = Math.max(1, Math.floor(dur / period));
      for (let i = 0; i < n; i++) {
        const at = t + i * period;
        tl.fromTo(ring, { attr: { r: o.r }, opacity: 0.95 }, { attr: { r: o.r * 1.7 }, opacity: 0, duration: period * 0.95, ease: "power1.out", immediateRender: false }, at);
        tl.fromTo(disc, { attr: { "fill-opacity": 0.34 } }, { attr: { "fill-opacity": 0.14 }, duration: period, ease: "sine.inOut", immediateRender: false }, at);
      }
      return Z;
    };
    Z.hide = function (tl, t) {
      tl.to(g, { opacity: 0, duration: 0.35 }, t);
      return Z;
    };
    return Z;
  }

  // ------------------------------------------------------------------ 2D: channel brand pill

  /** "OFFSIDE TIAP HARI" pill just above the narration captions, left aligned, always on. */
  function brandPill(parent, opts) {
    const o = Object.assign({ left: 90, top: 1218 }, opts);
    const p = H("div", { class: "brand", style: `left:${o.left}px;top:${o.top}px` }, parent);
    const ic = S("svg", { class: "ico", viewBox: "-12 -12 24 24", width: 30, height: 30 }, p);
    S("circle", { r: 11, fill: "#ffffff" }, ic);
    S("path", { d: "M0 -4.2 L4 -1.3 L2.5 3.4 L-2.5 3.4 L-4 -1.3 Z", fill: "#0B1426" }, ic);
    for (const [x1, y1, x2, y2] of [[0, -4.2, 0, -11], [4, -1.3, 10.4, -3.4], [2.5, 3.4, 6.5, 8.9], [-2.5, 3.4, -6.5, 8.9], [-4, -1.3, -10.4, -3.4]]) S("line", { x1, y1, x2, y2, stroke: "#0B1426", "stroke-width": 1.6 }, ic);
    H("span", { text: "OFFSIDE TIAP HARI" }, p);
    return { el: p };
  }

  // ------------------------------------------------------------------ 2D: big centre number

  /** A huge glowing word or number in the middle of the screen ("4'"). */
  function bigText(parent, opts) {
    const o = Object.assign({ top: 560 }, opts);
    const e = H("div", { class: "big", style: `top:${o.top}px;opacity:0` }, parent);
    const B = { el: e };
    B.show = function (tl, t, text, dur) {
      tl.set(e, { innerText: text }, t);
      tl.fromTo(e, { opacity: 0, scale: 0.3 }, { opacity: 1, scale: 1, duration: dur || 1.2, ease: "power2.out" }, t);
      return B;
    };
    B.hide = function (tl, t) {
      tl.to(e, { opacity: 0, scale: 1.2, duration: 0.35, ease: "power2.in" }, t);
      return B;
    };
    return B;
  }

  // ------------------------------------------------------------------ 2D: rewind

  /** Tape-rewind overlay: scanlines, a "◀◀" sign and a shaky picture. play(tl, t, dur, shake). */
  function rewind(parent) {
    const r = H("div", { class: "rewind", style: "opacity:0" }, parent);
    H("div", { class: "lines" }, r);
    H("div", { class: "sign", text: "◀◀" }, r);
    const R = { el: r };
    R.play = function (tl, t, dur, shake) {
      tl.to(r, { opacity: 1, duration: 0.12 }, t);
      tl.to(r, { opacity: 0, duration: 0.2 }, t + dur - 0.2);
      if (shake) {
        const kf = [];
        const rnd = rng(17);
        const n = Math.max(4, Math.round(dur / 0.06));
        for (let i = 0; i < n; i++) kf.push({ x: (rnd() - 0.5) * 26, skewX: (rnd() - 0.5) * 4, duration: dur / (n + 1) });
        kf.push({ x: 0, skewX: 0, duration: dur / (n + 1) });
        tl.to(shake, { keyframes: kf }, t);
      }
      return R;
    };
    return R;
  }

  // ------------------------------------------------------------------ 2D: follow card

  /** End card: "FOLLOW" then a big "OFFSIDE TIAP HARI" that pops in. */
  function followCard(parent) {
    const c = H("div", { class: "follow", style: "opacity:0" }, parent);
    const card = H("div", { class: "card" }, c);
    const f = H("div", { class: "f", text: "FOLLOW" }, card);
    const n1 = H("div", { class: "n", text: "OFFSIDE" }, card);
    const n2 = H("div", { class: "n", text: "TIAP HARI" }, card);
    const F = { el: c };
    F.show = function (tl, t) {
      tl.to(c, { opacity: 1, duration: 0.3 }, t);
      tl.fromTo(card, { scale: 0.6, y: 60 }, { scale: 1, y: 0, duration: 0.5, ease: "back.out(1.8)" }, t);
      tl.fromTo(f, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, t + 0.2);
      tl.fromTo(n1, { opacity: 0, scale: 2.2 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2.6)" }, t + 0.6);
      tl.fromTo(n2, { opacity: 0, scale: 2.2 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2.6)" }, t + 0.8);
      return F;
    };
    return F;
  }

  // ------------------------------------------------------------------ 2D: substitution

  /** "KELUAR x / MASUK y" with a red down and a green up arrow. */
  function subCard(parent, opts) {
    const o = Object.assign({ left: 60, top: 420 }, opts);
    const c = H("div", { class: "sub", style: `left:${o.left}px;top:${o.top}px;opacity:0` }, parent);
    const row = (cls, arrow, word) => {
      const r = H("div", { class: "row " + cls }, c);
      H("span", { class: "ar", text: arrow }, r);
      H("span", { class: "w", text: word }, r);
      return H("span", { class: "nm", text: "" }, r);
    };
    const out = row("out", "▼", "KELUAR");
    const inn = row("in", "▲", "MASUK");
    const C = { el: c };
    C.show = function (tl, t, who) {
      tl.set(out, { innerText: who.out }, t);
      tl.set(inn, { innerText: who.in }, t);
      tl.fromTo(c, { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, t);
      tl.fromTo(c.children[0], { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.35 }, t + 0.15);
      tl.fromTo(c.children[1], { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.35 }, t + 0.45);
      return C;
    };
    C.hide = function (tl, t) {
      tl.to(c, { opacity: 0, x: -40, duration: 0.3 }, t);
      return C;
    };
    return C;
  }

  // ------------------------------------------------------------------ board: highlight box + post flash

  /** Square highlight on the board around a block of pieces. opts: { x, y, w, h, color }. */
  function box(T, opts) {
    const o = Object.assign({ color: "#2EC4F1" }, opts);
    const g = S("g", { opacity: 0 }, T.ink);
    S("rect", { x: o.x, y: o.y, width: o.w, height: o.h, rx: 1.2, fill: o.color, "fill-opacity": 0.12 }, g);
    const edge = S("rect", { x: o.x, y: o.y, width: o.w, height: o.h, rx: 1.2, fill: "none", stroke: o.color, "stroke-width": 0.45, filter: T.fx.soft }, g);
    const B = { g };
    B.show = function (tl, t) {
      tl.fromTo(g, { opacity: 0 }, { opacity: 1, duration: 0.4 }, t);
      tl.fromTo(edge, { attr: { "stroke-dasharray": "0 400" } }, { attr: { "stroke-dasharray": "400 0" }, duration: 0.7, ease: "power2.out" }, t);
      return B;
    };
    B.pulse = function (tl, t, dur) {
      const n = Math.max(1, Math.floor(dur / 0.8));
      for (let i = 0; i < n; i++) tl.fromTo(edge, { attr: { "stroke-width": 0.9 } }, { attr: { "stroke-width": 0.4 }, duration: 0.75, ease: "sine.out", immediateRender: false }, t + i * 0.8);
      return B;
    };
    B.hide = function (tl, t) {
      tl.to(g, { opacity: 0, duration: 0.35 }, t);
      return B;
    };
    return B;
  }

  /** A tiny star-flash where the ball hits the woodwork. */
  function postHit(T, tl, t, x, y) {
    const g = S("g", { opacity: 0 }, T.ink);
    S("circle", { cx: x, cy: y, r: 2.2, fill: "#ffffff", filter: T.fx.hot }, g);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      S("line", { x1: x + Math.cos(a) * 1.4, y1: y + Math.sin(a) * 1.4, x2: x + Math.cos(a) * 4.2, y2: y + Math.sin(a) * 4.2, stroke: "#fff6c8", "stroke-width": 0.4, "stroke-linecap": "round" }, g);
    }
    tl.fromTo(g, { opacity: 0 }, { keyframes: [{ opacity: 1, duration: 0.06 }, { opacity: 0.6, duration: 0.1 }, { opacity: 1, duration: 0.06 }, { opacity: 0, duration: 0.4 }] }, t);
    tl.fromTo(g, { scale: 0.4, transformOrigin: `${x}px ${y}px` }, { scale: 1.3, duration: 0.6, ease: "power2.out" }, t);
  }

  // ------------------------------------------------------------------ 2D: fact deck

  /**
   * Fact cards for the results scene. One dark backdrop and one card; page() swaps the title and
   * sub line, and the rows (checks, counter, circles) are revealed on their own times.
   */
  function factDeck(parent) {
    const d = H("div", { class: "facts", style: "opacity:0" }, parent);
    const card = H("div", { class: "card" }, d);
    const title = H("div", { class: "ti" }, card);
    const sub = H("div", { class: "su" }, card);
    const rowC = H("div", { class: "row checks", style: "opacity:0;display:none" }, card);
    const checks = [];
    for (let i = 0; i < 6; i++) {
      const c = S("svg", { viewBox: "0 0 40 40", width: 92, height: 92, style: "opacity:0" }, rowC);
      S("circle", { cx: 20, cy: 20, r: 18, fill: "#F4C542", stroke: "#fff3c2", "stroke-width": 2 }, c);
      S("path", { d: "M11 21 l6 6 l12 -13", fill: "none", stroke: "#0B1426", "stroke-width": 4.5, "stroke-linecap": "round", "stroke-linejoin": "round" }, c);
      checks.push(c);
    }
    const cnt = H("div", { class: "row counter", style: "opacity:0;display:none" }, card);
    const cntN = H("span", { class: "n", text: "1" }, cnt);
    H("span", { class: "x", text: "LAGA" }, cnt);
    const rowO = H("div", { class: "row circles", style: "opacity:0;display:none" }, card);
    const circles = [];
    for (let i = 0; i < 6; i++) circles.push(H("div", { class: "o", style: "opacity:0" }, rowO));
    const note = H("div", { class: "note", style: "opacity:0;display:none" }, card);
    const rows = [rowC, cnt, rowO, note];
    const F = { el: d };
    F.open = function (tl, t) {
      tl.to(d, { opacity: 1, duration: 0.4 }, t);
      return F;
    };
    F.close = function (tl, t) {
      tl.to(d, { opacity: 0, duration: 0.4 }, t);
      return F;
    };
    /** New page: { title, sub, tone } — tone "grey" greys the whole card. */
    F.page = function (tl, t, p) {
      tl.to(rows, { opacity: 0, duration: 0.15 }, t - 0.15);
      tl.set(title, { innerText: p.title }, t);
      tl.set(sub, { innerText: p.sub || "" }, t);
      tl.set(card, { attr: { class: "card" + (p.tone ? " " + p.tone : "") } }, t);
      tl.set(rows, { display: "none" }, t);
      tl.fromTo(card, { scale: 0.82, opacity: 0, y: 40 }, { scale: 1, opacity: 1, y: 0, duration: 0.45, ease: "back.out(1.8)" }, t);
      tl.fromTo(title, { scale: 1.4 }, { scale: 1, duration: 0.45, ease: "back.out(2.2)" }, t + 0.05);
      return F;
    };
    F.checks = function (tl, t, step) {
      tl.set(checks, { opacity: 0 }, t);
      tl.set(rowC, { display: "flex" }, t);
      tl.to(rowC, { opacity: 1, duration: 0.2 }, t);
      checks.forEach((c, i) => tl.fromTo(c, { opacity: 0, scale: 0.2, rotation: -30 }, { opacity: 1, scale: 1, rotation: 0, duration: 0.3, ease: "back.out(3)", immediateRender: false }, t + i * (step || 0.16)));
      return F;
    };
    /** Count from 1 up to n over dur, one beat per number. */
    F.count = function (tl, t, n, dur) {
      tl.set(cnt, { display: "flex" }, t);
      tl.to(cnt, { opacity: 1, duration: 0.2 }, t);
      const st = dur / (n - 1);
      for (let i = 1; i <= n; i++) {
        tl.set(cntN, { innerText: i }, t + (i - 1) * st);
        tl.fromTo(cntN, { scale: 1.35 }, { scale: 1, duration: Math.min(0.3, st), ease: "power2.out", immediateRender: false }, t + (i - 1) * st);
      }
      return F;
    };
    F.circles = function (tl, t, step) {
      tl.set(rowO, { display: "flex" }, t);
      tl.to(rowO, { opacity: 1, duration: 0.2 }, t);
      circles.forEach((c, i) => tl.fromTo(c, { opacity: 0, scale: 0.4 }, { opacity: 1, scale: 1, duration: 0.3, ease: "power2.out", immediateRender: false }, t + i * (step || 0.12)));
      return F;
    };
    F.note = function (tl, t, text) {
      tl.set(note, { innerText: text, display: "inline-block" }, t);
      tl.fromTo(note, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, t);
      return F;
    };
    return F;
  }

  // ------------------------------------------------------------------ 2D: comment prompt

  /** Small pulsing comment bubble with a line of text. */
  function commentPrompt(parent, opts) {
    const o = Object.assign({ left: 90, top: 1080, text: "TULIS DI KOMENTAR" }, opts);
    const c = H("div", { class: "cmt", style: `left:${o.left}px;top:${o.top}px;opacity:0` }, parent);
    const ic = S("svg", { viewBox: "0 0 48 44", width: 70, height: 64 }, c);
    S("path", { d: "M6 4 h36 a4 4 0 0 1 4 4 v20 a4 4 0 0 1 -4 4 h-20 l-10 9 v-9 h-6 a4 4 0 0 1 -4 -4 v-20 a4 4 0 0 1 4 -4 Z", fill: "#ffffff" }, ic);
    for (const x of [15, 24, 33]) S("circle", { cx: x, cy: 18, r: 3, fill: "#0B1426" }, ic);
    H("span", { text: o.text }, c);
    const C = { el: c };
    C.show = function (tl, t, dur) {
      tl.fromTo(c, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: "back.out(2)" }, t);
      const n = Math.max(1, Math.floor((dur || 2) / 0.7));
      for (let i = 0; i < n; i++) tl.fromTo(ic, { scale: 1 }, { keyframes: [{ scale: 1.22, duration: 0.18, ease: "power2.out" }, { scale: 1, duration: 0.4, ease: "power2.in" }], immediateRender: false }, t + 0.4 + i * 0.7);
      return C;
    };
    C.hide = function (tl, t) {
      tl.to(c, { opacity: 0, duration: 0.3 }, t);
      return C;
    };
    return C;
  }

  // ------------------------------------------------------------------ 2D: narration captions

  /**
   * Word-group captions under the brand pill. data: [{ t0, t1, w: [[text, kind]] }] with kind
   * "name" (cyan), "num" (gold) or "" (white). Times are on tl (narration time).
   */
  function captions(parent, tl, data, opts) {
    const o = Object.assign({ left: 90, top: 1296, width: 800 }, opts);
    const box = H("div", { class: "caps", style: `left:${o.left}px;top:${o.top}px;width:${o.width}px` }, parent);
    (data || []).forEach((g) => {
      const el = H("div", { class: "cap", style: "opacity:0" }, box);
      g.w.forEach(([text, k], i) => {
        if (i) el.appendChild(document.createTextNode(" "));
        H("span", { class: k ? "k-" + k : "", text }, el);
      });
      tl.fromTo(el, { opacity: 0, y: 14, scale: 0.92 }, { opacity: 1, y: 0, scale: 1, duration: 0.16, ease: "back.out(1.6)" }, g.t0);
      tl.to(el, { opacity: 0, duration: 0.08 }, Math.max(g.t0 + 0.2, g.t1 - 0.08));
    });
    return { el: box };
  }

  // ------------------------------------------------------------------ 2D: position tag

  /** Small "ilustrasi posisi" tag in a screen corner. */
  function posTag(parent, opts) {
    const o = Object.assign({ left: 60, top: 372, text: "ilustrasi posisi" }, opts);
    const e = H("div", { class: "tag", text: o.text, style: `left:${o.left}px;top:${o.top}px;opacity:0` }, parent);
    return {
      el: e,
      show(tl, t) {
        tl.to(e, { opacity: 1, duration: 0.4 }, t);
        return this;
      },
      hide(tl, t) {
        tl.to(e, { opacity: 0, duration: 0.3 }, t);
        return this;
      },
    };
  }

  // ------------------------------------------------------------------ 2D: score bug

  function scoreBug(parent, opts) {
    const o = Object.assign({ ars: 0, rma: 0, clock: "0'" }, opts);
    const b = H("div", { class: "bug", style: "opacity:0" }, parent);
    H("div", { class: "side ars", text: "ARS" }, b);
    const sc = H("div", { class: "sc" }, b);
    const a = H("span", { text: String(o.ars) }, sc);
    H("span", { class: "d", text: "–" }, sc);
    const r = H("span", { text: String(o.rma) }, sc);
    H("div", { class: "side rma", text: "RMA" }, b);
    const clk = H("div", { class: "clk", text: o.clock }, b);
    const fl = H("div", { class: "flash" }, b);
    const B = { el: b, ars: a, rma: r, clock: clk };
    B.show = function (tl, t) {
      tl.fromTo(b, { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, t);
      return B;
    };
    B.hide = function (tl, t) {
      tl.to(b, { opacity: 0, x: -30, duration: 0.3 }, t);
      return B;
    };
    /** v: { ars, rma, clock } — swaps with a light sweep and a pop on what changed. quiet: no sweep. */
    B.set = function (tl, t, v, quiet) {
      if (!quiet) tl.fromTo(fl, { opacity: 0, xPercent: -100 }, { keyframes: { "0%": { opacity: 0, xPercent: -100 }, "30%": { opacity: 1 }, "100%": { opacity: 0, xPercent: 100 } }, duration: 0.5, immediateRender: false }, t);
      for (const k of ["ars", "rma", "clock"]) {
        if (v[k] == null) continue;
        tl.set(B[k], { innerText: v[k] }, t + 0.16);
        if (!quiet) tl.fromTo(B[k], { scale: 1.6, color: "#2EC4F1" }, { scale: 1, color: k === "clock" ? "#0B1426" : "#FFFFFF", duration: 0.5, ease: "back.out(2)", immediateRender: false }, t + 0.16);
      }
      return B;
    };
    /** A quick double blink of the whole bug (for "baru empat menit"). */
    B.blink = function (tl, t) {
      tl.to(b, { keyframes: [{ opacity: 0.15, duration: 0.08 }, { opacity: 1, duration: 0.08 }, { opacity: 0.15, duration: 0.08 }, { opacity: 1, duration: 0.1 }] }, t);
      return B;
    };
    return B;
  }

  // ------------------------------------------------------------------ 2D: goal timeline

  /**
   * 0'–45' line with goal markers. opts: { goals: [{ min, label, team }], end: 48 }.
   * show() grows the line; goal(tl, t, i) pops marker i.
   */
  function goalTimeline(parent, opts) {
    const o = Object.assign({ goals: [], end: 48, top: 262 }, opts);
    const g = H("div", { class: "gtl", style: `top:${o.top}px;opacity:0` }, parent);
    H("div", { class: "track" }, g);
    const run = H("div", { class: "run" }, g);
    const W = 780;
    const pos = (m) => (m / o.end) * W;
    const ticks = [0, 15, 30, 45].map((m) => H("div", { class: "tick", text: m + "'", style: `left:${pos(m)}px` }, g));
    let lastX = -999;
    let lift = 0;
    const lifts = [];
    const marks = o.goals.map((q) => {
      const x = pos(q.min);
      // goals close together: lift every other minute label so they never overlap
      lift = x - lastX < 70 && lift === 0 ? 34 : 0;
      lastX = x;
      lifts.push(lift);
      const mk = H("div", { class: "mark", style: `left:${x}px;opacity:0` }, g);
      H("div", { class: "dot " + q.team }, mk);
      H("div", { class: "min", text: q.label || q.min + "'", style: `top:${-50 - lift}px` }, mk);
      return mk;
    });
    gsap.set(run, { scaleX: 0 });
    const G = { el: g, marks };
    G.show = function (tl, t, upto) {
      tl.fromTo(g, { opacity: 0, y: -20 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, t);
      if (upto != null) G.runTo(tl, t + 0.2, upto, 0.8);
      return G;
    };
    G.hide = function (tl, t) {
      tl.to(g, { opacity: 0, y: -16, duration: 0.3 }, t);
      return G;
    };
    /**
     * Stretch the line to the full match (0'–end2'): the first half squeezes left, 60'/75'/90' ticks
     * appear and the second half shows as an empty dashed stretch. Uses transforms only.
     */
    G.extend = function (tl, t, end2) {
      const e2 = end2 || 93;
      const pos2 = (m) => (m / e2) * W;
      [0, 15, 30, 45].forEach((m, i) => tl.to(ticks[i], { x: pos2(m) - pos(m), duration: 0.8, ease: "power3.inOut" }, t));
      let last = -999;
      let lf = 0;
      marks.forEach((mk, i) => {
        const x2 = pos2(o.goals[i].min);
        // squeezed line: wider labels ("45+3'") need more room, so lift sooner
        lf = x2 - last < 100 && lf === 0 ? 34 : 0;
        last = x2;
        tl.to(mk, { x: x2 - pos(o.goals[i].min), duration: 0.8, ease: "power3.inOut" }, t);
        tl.to(mk.querySelector(".min"), { y: lifts[i] - lf, duration: 0.8, ease: "power3.inOut" }, t);
      });
      tl.to(run, { scaleX: 48 / e2, duration: 0.8, ease: "power3.inOut" }, t);
      const h2 = H("div", { class: "h2", style: `left:${pos2(45)}px;width:${W - pos2(45)}px;opacity:0` }, g);
      G.h2 = H("div", { class: "h2lab", text: "", style: `left:${(pos2(45) + W) / 2}px;opacity:0` }, g);
      gsap.set(G.h2, { xPercent: -50 });
      tl.fromTo(h2, { opacity: 0, scaleX: 0 }, { opacity: 1, scaleX: 1, duration: 0.6, ease: "power3.out" }, t + 0.5);
      [60, 75, 90].forEach((m, i) => {
        const tk = H("div", { class: "tick", text: m + "'", style: `left:${pos2(m)}px;opacity:0` }, g);
        tl.to(tk, { opacity: 1, duration: 0.3 }, t + 0.7 + i * 0.12);
      });
      return G;
    };
    /** A label over the (empty) second half, e.g. "0 GOL". */
    G.half2 = function (tl, t, text) {
      tl.set(G.h2, { innerText: text }, t);
      tl.fromTo(G.h2, { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.4, ease: "back.out(2.4)" }, t);
      return G;
    };
    /** Grow the cyan progress line up to a minute. */
    G.runTo = function (tl, t, minute, dur) {
      tl.to(run, { scaleX: Math.min(1, minute / o.end), duration: dur || 0.6, ease: "power2.inOut" }, t);
      return G;
    };
    G.goal = function (tl, t, i) {
      const mk = marks[i];
      G.runTo(tl, t, o.goals[i].min, 0.5);
      tl.fromTo(mk, { opacity: 0, scale: 2.4 }, { opacity: 1, scale: 1, duration: 0.45, ease: "back.out(2.6)", immediateRender: false }, t + 0.35);
      return G;
    };
    /** Fill several markers fast, one after another. */
    G.fill = function (tl, t, ids, step) {
      const st = step || 0.16;
      ids.forEach((i, k) => {
        const at = t + k * st;
        tl.to(run, { scaleX: Math.min(1, o.goals[i].min / o.end), duration: st, ease: "none" }, at);
        tl.fromTo(marks[i], { opacity: 0, scale: 2.2 }, { opacity: 1, scale: 1, duration: 0.3, ease: "back.out(2.6)", immediateRender: false }, at + st * 0.5);
      });
      return G;
    };
    /** Rewind: markers vanish from last to first and the line shrinks back to 0'. */
    G.clear = function (tl, t, dur) {
      const d = dur || 0.8;
      const n = marks.length;
      marks.forEach((mk, i) => tl.to(mk, { opacity: 0, scale: 0.4, duration: 0.12, ease: "power2.in" }, t + ((n - 1 - i) / n) * d));
      tl.to(run, { scaleX: 0, duration: d, ease: "power1.in" }, t);
      return G;
    };
    return G;
  }

  // ------------------------------------------------------------------ 2D: chapter card

  /** Full-screen "KUNCI n" chapter card with a diagonal sweep. opts: { n, title, sub }. */
  function chapterCard(parent, opts) {
    const o = Object.assign({ n: 1, title: "", sub: "" }, opts);
    const c = H("div", { class: "chapter", style: "clip-path:polygon(-40% 0%, -40% 0%, -60% 100%, -60% 100%)" }, parent);
    H("div", { class: "bgc" }, c);
    const stripe = H("div", { class: "stripe" }, c);
    gsap.set(stripe, { rotation: -14, xPercent: -110 });
    const k = H("div", { class: "k", text: "KUNCI" }, c);
    const n = H("div", { class: "n", text: String(o.n) }, c);
    const ts = H("div", { class: "ts" }, c);
    const ti = H("div", { class: "t", text: o.title }, ts);
    const su = o.sub ? H("div", { class: "s", text: o.sub }, ts) : null;
    const C = { el: c };
    C.show = function (tl, t) {
      tl.fromTo(c, { clipPath: "polygon(-40% 0%, -40% 0%, -60% 100%, -60% 100%)" }, { clipPath: "polygon(-40% 0%, 140% 0%, 120% 100%, -60% 100%)", duration: 0.55, ease: "power3.inOut" }, t);
      tl.fromTo(stripe, { xPercent: -110 }, { xPercent: 0, duration: 0.6, ease: "power3.out" }, t + 0.1);
      tl.fromTo(n, { opacity: 0, scale: 0.4, y: 80 }, { opacity: 1, scale: 1, y: 0, duration: 0.6, ease: "back.out(1.9)" }, t + 0.25);
      tl.fromTo(k, { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.4, ease: "power3.out" }, t + 0.3);
      tl.fromTo(ti, { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, t + 0.4);
      if (su) tl.fromTo(su, { opacity: 0, x: 60 }, { opacity: 1, x: 0, duration: 0.45, ease: "power3.out" }, t + 0.52);
      return C;
    };
    C.hide = function (tl, t) {
      tl.to(c, { clipPath: "polygon(120% 0%, 140% 0%, 120% 100%, 100% 100%)", duration: 0.5, ease: "power3.in" }, t);
      return C;
    };
    return C;
  }

  // ------------------------------------------------------------------ 2D: VS split

  /**
   * Red / white split with a slanted "VS" seam and big counting numbers.
   * show(tl, t, { label, ars, rma }); next(tl, t, { label, ars, rma }) swaps to another stat.
   */
  function vsSplit(parent) {
    const v = H("div", { class: "vs", style: "opacity:0" }, parent);
    const L = H("div", { class: "half ars", style: "clip-path:polygon(0 0, 60% 0, 40% 100%, 0 100%)" }, v);
    const R = H("div", { class: "half rma", style: "clip-path:polygon(60% 0, 100% 0, 100% 100%, 40% 100%)" }, v);
    const seam = H("div", { class: "seam" }, v);
    gsap.set(seam, { rotation: (Math.atan2(0.2 * 1080, 1920) * 180) / Math.PI });
    // everything readable sits in one box so it can shrink away together
    const box = H("div", { class: "box" }, v);
    const label = H("div", { class: "label" }, box);
    const lab = H("span", { text: "" }, label);
    const na = H("div", { class: "num ars", style: "left:40px;width:430px;color:#fff;text-shadow:0 14px 40px rgba(80,0,10,0.5)" }, box);
    const nr = H("div", { class: "num", style: "left:520px;width:380px;color:#0B1426" }, box);
    const ca = H("span", { text: "0" }, na);
    const sa = H("span", { class: "suf", text: "" }, na);
    const cr = H("span", { text: "0" }, nr);
    const sr = H("span", { class: "suf", text: "" }, nr);
    H("div", { class: "team", text: "ARSENAL", style: "left:40px;width:430px;color:#fff;top:960px" }, box);
    H("div", { class: "team", text: "MADRID", style: "left:520px;width:380px;color:#0B1426;top:960px" }, box);
    const badge = H("div", { class: "badge", text: "VS", style: "top:1110px" }, box);
    const V = { el: v };
    // s: { label, ars, rma, suf, win: "ars" | "rma" | null } — the side that wins glows, the other dims
    const count = (tl, t, s) => {
      tl.set([sa, sr], { innerText: s.suf || "" }, t);
      tl.set([na, nr], { fontSize: s.suf ? "220px" : "300px" }, t); // keep "50%" clear of the seam
      tl.fromTo(ca, { innerText: 0 }, { innerText: s.ars, snap: { innerText: 1 }, duration: 0.9, ease: "power2.out", immediateRender: false }, t);
      tl.fromTo(cr, { innerText: 0 }, { innerText: s.rma, snap: { innerText: 1 }, duration: 0.9, ease: "power2.out", immediateRender: false }, t);
      tl.fromTo([na, nr], { scale: 0.7 }, { scale: 1, duration: 0.5, ease: "back.out(2)", immediateRender: false }, t);
      const lit = (side) => (s.win == null ? 1 : s.win === side ? 1.12 : 0.62);
      tl.to(L, { filter: `brightness(${lit("ars")}) saturate(${lit("ars")})`, duration: 0.5 }, t + 0.6);
      tl.to(R, { filter: `brightness(${lit("rma")})`, duration: 0.5 }, t + 0.6);
      tl.to(na, { opacity: s.win === "rma" ? 0.7 : 1, duration: 0.5 }, t + 0.6);
      tl.to(nr, { opacity: s.win === "ars" ? 0.7 : 1, duration: 0.5 }, t + 0.6);
      if (s.win) tl.fromTo(s.win === "ars" ? na : nr, { scale: 1 }, { keyframes: [{ scale: 1.12, duration: 0.18 }, { scale: 1, duration: 0.3 }] , immediateRender: false }, t + 0.9);
    };
    V.show = function (tl, t, s) {
      tl.set(v, { opacity: 1 }, t);
      tl.fromTo(L, { xPercent: -100 }, { xPercent: 0, duration: 0.5, ease: "power3.out" }, t);
      tl.fromTo(R, { xPercent: 100 }, { xPercent: 0, duration: 0.5, ease: "power3.out" }, t);
      tl.fromTo(seam, { scaleY: 0 }, { scaleY: 1, duration: 0.45, ease: "power3.out" }, t + 0.3);
      tl.fromTo(badge, { scale: 0, rotation: -40 }, { scale: 1, rotation: 0, duration: 0.5, ease: "back.out(2.4)" }, t + 0.45);
      tl.set(lab, { innerText: s.label }, t);
      tl.fromTo(label, { opacity: 0, y: -30 }, { opacity: 1, y: 0, duration: 0.4, ease: "power3.out" }, t + 0.4);
      count(tl, t + 0.5, s);
      return V;
    };
    V.next = function (tl, t, s) {
      tl.to(label, { opacity: 0, y: 20, duration: 0.2 }, t);
      tl.set(lab, { innerText: s.label }, t + 0.2);
      tl.to(label, { opacity: 1, y: 0, duration: 0.3, ease: "power3.out" }, t + 0.22);
      count(tl, t + 0.2, s);
      return V;
    };
    /** Numbers shrink off to the side and the colours sink back, leaving room for a sentence. */
    V.shrink = function (tl, t) {
      tl.to(box, { scale: 0.34, x: -330, y: -470, opacity: 0.55, duration: 0.6, ease: "power3.inOut" }, t);
      tl.to([L, R], { filter: "brightness(0.32) saturate(0.6)", duration: 0.6 }, t);
      tl.to(seam, { opacity: 0.25, duration: 0.6 }, t);
      return V;
    };
    V.hide = function (tl, t) {
      tl.to(L, { xPercent: -100, duration: 0.4, ease: "power3.in" }, t);
      tl.to(R, { xPercent: 100, duration: 0.4, ease: "power3.in" }, t);
      tl.to([seam, box], { opacity: 0, duration: 0.25 }, t);
      tl.set(v, { opacity: 0 }, t + 0.4);
      return V;
    };
    return V;
  }

  // ------------------------------------------------------------------ 2D: alert word

  /** Screen dims a little and one big word shakes in ("JEBAKAN"). */
  function alertWord(parent, opts) {
    const o = Object.assign({ top: 620, color: "#E63946" }, opts);
    const dim = H("div", { class: "dim", style: "opacity:0" }, parent);
    const w = H("div", { class: "alert", style: `top:${o.top}px;color:${o.color};opacity:0` }, parent);
    const A = { el: w };
    A.show = function (tl, t, text, dur) {
      const d = dur || 1.2;
      tl.set(w, { innerText: text }, t);
      tl.to(dim, { opacity: 1, duration: 0.25 }, t);
      tl.fromTo(w, { opacity: 0, scale: 1.8 }, { opacity: 1, scale: 1, duration: 0.25, ease: "power4.out" }, t);
      const rnd = rng(41);
      const kf = [];
      for (let i = 0; i < 9; i++) kf.push({ x: (rnd() - 0.5) * 34, rotation: (rnd() - 0.5) * 5, duration: 0.045 });
      kf.push({ x: 0, rotation: 0, duration: 0.06 });
      tl.to(w, { keyframes: kf }, t + 0.25);
      tl.to(w, { opacity: 0, scale: 0.9, duration: 0.25, ease: "power2.in" }, t + d);
      tl.to(dim, { opacity: 0, duration: 0.35 }, t + d);
      return A;
    };
    return A;
  }

  // ------------------------------------------------------------------ 2D: callout

  /** A short, sharp label in screen space ("ASSIST: CORNER ARSENAL"). */
  function callout(parent, opts) {
    const o = Object.assign({ left: 90, top: 420 }, opts);
    const c = H("div", { class: "callout", style: `left:${o.left}px;top:${o.top}px;opacity:0` }, parent);
    const C = { el: c };
    C.show = function (tl, t, text) {
      tl.set(c, { innerText: text }, t);
      tl.fromTo(c, { opacity: 0, x: -40, rotation: -6 }, { opacity: 1, x: 0, rotation: -3, duration: 0.45, ease: "back.out(2)" }, t);
      return C;
    };
    C.hide = function (tl, t) {
      tl.to(c, { opacity: 0, duration: 0.3 }, t);
      return C;
    };
    return C;
  }

  // ------------------------------------------------------------------ 2D: big sentence

  /** A sentence set large in the middle; lines: [{ text, color }]. Each line pops in on its own time. */
  function sentence(parent, opts) {
    const o = Object.assign({ top: 560, dim: false }, opts);
    const dim = o.dim ? H("div", { class: "dim", style: "opacity:0" }, parent) : null;
    const box = H("div", { class: "sentence", style: `top:${o.top}px` }, parent);
    const S2 = { el: box, lines: [] };
    S2.dim = function (tl, t) {
      if (dim) tl.to(dim, { opacity: 1, duration: 0.4 }, t);
      return S2;
    };
    S2.hide = function (tl, t) {
      tl.to(box, { opacity: 0, duration: 0.3 }, t);
      if (dim) tl.to(dim, { opacity: 0, duration: 0.3 }, t);
      return S2;
    };
    S2.add = function (text, color) {
      const l = H("div", { class: "ln", text, style: `color:${color || "#fff"};opacity:0` }, box);
      S2.lines.push(l);
      return S2;
    };
    S2.pop = function (tl, t, i) {
      tl.fromTo(S2.lines[i], { opacity: 0, y: 40, scale: 0.85 }, { opacity: 1, y: 0, scale: 1, duration: 0.4, ease: "back.out(2)" }, t);
      return S2;
    };
    S2.glow = function (tl, t, i) {
      tl.fromTo(S2.lines[i], { scale: 1.12, textShadow: "0 0 70px rgba(46,196,241,1)" }, { scale: 1, textShadow: "0 0 34px rgba(46,196,241,0.7)", duration: 0.6, ease: "power2.out", immediateRender: false }, t);
      return S2;
    };
    return S2;
  }

  // ------------------------------------------------------------------ 2D: GOL flash

  /** Diagonal full-width "GOL!" band. play(tl, t, { team, who, dur }). */
  function goalFlash(parent) {
    const g = H("div", { class: "goal" }, parent);
    const white = H("div", { class: "white" }, g);
    const band = H("div", { class: "band" }, g);
    gsap.set(band, { rotation: -12, xPercent: -120 });
    const word = H("div", { class: "word", text: "GOL!" }, band);
    const who = H("div", { class: "who" }, g);
    gsap.set(who, { xPercent: -50 });
    const G = { el: g };
    G.play = function (tl, t, v) {
      const p = Object.assign({ team: "rma", who: "", dur: 1.5 }, v);
      const rma = p.team === "rma";
      tl.set(band, { background: rma ? "linear-gradient(90deg, #f4c542, #ffffff 30%, #ffffff 70%, #f4c542)" : "linear-gradient(90deg, #8f1520, #e63946 30%, #e63946 70%, #8f1520)", boxShadow: rma ? "0 0 80px rgba(244,197,66,0.7)" : "0 0 80px rgba(230,57,70,0.8)" }, t);
      tl.set(word, { color: rma ? "#0B1426" : "#FFFFFF" }, t);
      tl.set(who, { innerText: p.who }, t);
      tl.fromTo(white, { opacity: 0 }, { keyframes: { "0%": { opacity: 0 }, "10%": { opacity: 0.7 }, "100%": { opacity: 0 } }, duration: 0.4 }, t);
      tl.fromTo(band, { xPercent: -120 }, { xPercent: 0, duration: 0.35, ease: "power4.out" }, t);
      tl.fromTo(word, { x: 400, scale: 1.3 }, { x: 0, scale: 1, duration: 0.5, ease: "power4.out" }, t + 0.05);
      tl.to(word, { x: -60, duration: p.dur - 0.5, ease: "none" }, t + 0.55);
      if (p.who) tl.fromTo(who, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.35, ease: "power3.out" }, t + 0.3);
      tl.to(band, { xPercent: 120, duration: 0.35, ease: "power3.in" }, t + p.dur);
      tl.to(who, { opacity: 0, duration: 0.25 }, t + p.dur);
      return G;
    };
    return G;
  }

  window.FX = { room, vignette, table, scoreBug, goalTimeline, chapterCard, vsSplit, goalFlash, posTag, brandPill, bigText, rewind, followCard, alertWord, callout, sentence, subCard, factDeck, commentPrompt, captions, curve, rng, K };
})();
