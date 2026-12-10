/* Scene 7 — 90.88–101.72  "Babak kedua? Arteta memasukkan Saliba … sudah selesai di babak pertama."
   Shot 7A 90.88–94.85  timeline stretches to 90'; KELUAR Konsa / MASUK Saliba; Arsenal close into a block
   Shot 7B 94.85–98.6   one shot each, both hit the post; "0 GOL" over the second half
   Shot 7C 98.6–101.72  camera drifts far away; the bug turns to FT 2–4 */
(function () {
  window.SCENES = window.SCENES || {};
  window.SCENES[7] = function ({ tl, T, ars, rma, ball, bug, gtl, tag, vs, line, sub }) {
    const t0 = 90.88;
    vs.hide(tl, t0);
    line.hide(tl, t0);
    const at = (p, x, y) => p.moveTo(tl, t0, 0, x, y);
    ars.raya.standUp(tl, t0);
    rma.courtois.standUp(tl, t0);
    // second half, Arsenal chasing
    at(ars.raya, 34, 100);
    at(ars.hincapie, 18, 78);
    at(ars.gabriel, 28, 80);
    at(ars.konsa, 40, 80);
    at(ars.timber, 52, 76);
    at(ars.zubi, 24, 66);
    at(ars.rice, 34, 64);
    at(ars.odegaard, 44, 60);
    at(ars.saka, 56, 56);
    at(ars.martinelli, 14, 56);
    at(ars.gyokeres, 34, 54);
    at(rma.courtois, 34, 5);
    at(rma.rudiger, 26, 40);
    at(rma.huijsen, 42, 40);
    at(rma.camavinga, 34, 50);
    at(rma.bellingham, 24, 60);
    at(rma.valverde, 46, 62);
    at(rma.diomande, 56, 66);
    at(rma.mbappe, 34, 62);

    // 7A
    T.camera(tl, t0, { x: 34, y: 76, zoom: 0.92, tilt: 54, spin: 0 }, 0);
    T.camera(tl, t0, { y: 80, zoom: 1.02, spin: -4 }, 3.97, "none");
    bug.show(tl, 90.95);
    bug.set(tl, 90.95, { clock: "46'" }, true);
    gtl.show(tl, 90.95);
    tag.show(tl, 91.1);
    gtl.extend(tl, 91.3, 93);

    sub.show(tl, 92.26, { out: "Konsa", in: "Saliba" });
    const sal = T.piece({ team: "ars", num: 2, name: "Saliba", x: 69, y: 84 });
    ars.konsa.hide(tl, 92.6);
    sal.appear(tl, 92.6);
    sal.moveTo(tl, 92.9, 0.9, 40, 82, "power2.out");
    sal.say(tl, 93.1, 1.5);
    sub.hide(tl, 94.6);

    // "pertahanan lebih rapat": everyone drops into one tight block
    const block = [
      [ars.hincapie, 22, 90], [ars.gabriel, 30, 91], [sal, 38, 91], [ars.timber, 46, 90],
      [ars.zubi, 25, 82], [ars.rice, 34, 81], [ars.odegaard, 43, 82],
      [ars.martinelli, 20, 74], [ars.gyokeres, 34, 71], [ars.saka, 48, 74],
    ];
    block.forEach(([p, x, y]) => p.moveTo(tl, 93.75, 0.8, x, y));
    const wall = T.box({ x: 16, y: 66, w: 36, h: 29 });
    wall.show(tl, 94.2).pulse(tl, 94.5, 1.6);

    // 7B — Madrid hit the post…
    T.camera(tl, 94.85, { x: 33, y: 92, zoom: 1.4, tilt: 52, spin: -6 }, 0);
    ball.show(tl, 94.85);
    tl.set(ball.root, { x: 46.5 * FX.K, y: 66 * FX.K }, 94.85);
    rma.valverde.moveTo(tl, 94.85, 0, 46, 65);
    const sh1 = T.arrow("shot", [[46.5, 66], [30.6, 104.6]], { seed: 70 });
    sh1.draw(tl, 95.45, 0.28);
    ball.along(tl, 95.47, 0.28, [[46.5, 66], [30.6, 104.6]], { ease: "power2.in" });
    T.postHit(tl, 95.75, 30.34, 104.9);
    ball.along(tl, 95.78, 0.4, [[30.6, 104.6], [26, 98]], { ease: "power2.out", trail: false });
    sh1.hide(tl, 96.1);
    wall.hide(tl, 96.1);

    // …and so do Arsenal
    T.camera(tl, 96.2, { x: 40, y: 12, zoom: 1.4, tilt: 52, spin: 6 }, 0);
    ars.saka.moveTo(tl, 96.2, 0, 50, 17);
    tl.set(ball.root, { x: 49.5 * FX.K, y: 16 * FX.K }, 96.2);
    const sh2 = T.arrow("shot", [[49.5, 16], [37.4, 0.4]], { seed: 71 });
    sh2.draw(tl, 96.35, 0.25);
    ball.along(tl, 96.37, 0.25, [[49.5, 16], [37.4, 0.4]], { ease: "power2.in" });
    T.postHit(tl, 96.62, 37.66, 0.1);
    ball.along(tl, 96.65, 0.4, [[37.4, 0.4], [44, 7]], { ease: "power2.out", trail: false });
    sh2.hide(tl, 97.5);
    gtl.half2(tl, 97.84, "0 GOL");

    // 7C — it was already over
    T.camera(tl, 98.6, { x: 34, y: 52, zoom: 0.8, tilt: 56, spin: 0 }, 0);
    T.camera(tl, 98.6, { zoom: 0.44, tilt: 64, spin: -8 }, 3.1, "power1.inOut");
    ball.hide(tl, 98.6);
    bug.set(tl, 99.6, { clock: "FT" });
    tl.fromTo(bug.el, { scale: 1 }, { keyframes: [{ scale: 1.25, duration: 0.2, ease: "power2.out" }, { scale: 1, duration: 0.4, ease: "back.out(2)" }], immediateRender: false }, 99.75);

    ars.saliba = sal;
  };
})();
