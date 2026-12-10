/* Scene 1 — 0.00–12.86  "Arsenal, juara Premier League. … empat-dua, hanya dalam satu babak."
   Shot 1A 0.0–3.8   camera comes down from the spotlight onto the table; Arsenal stand in shape
   Shot 1B 3.8–7.6   close on the Arsenal block; "baru empat menit" → bug blinks to 0–2, 4'
   Shot 1C 7.6–12.86 wide; "empat-dua" → goal timeline fills, 2–4; then a rewind to 0–0, 0'  */
(function () {
  window.SCENES = window.SCENES || {};
  window.SCENES[1] = function ({ tl, T, world, ars, bug, gtl, tag, rw }) {
    // 1A — tilt down from the lamp
    T.show(tl, 0, 0.6);
    tl.fromTo(world, { y: 980, scale: 1.18 }, { y: 0, scale: 1, duration: 3.6, ease: "power2.inOut" }, 0);
    T.camera(tl, 0, { tilt: 24, zoom: 0.6, x: 34, y: 62, spin: -10 }, 0);
    T.camera(tl, 0.2, { tilt: 55, zoom: 0.74, spin: 0 }, 3.4, "power2.inOut");
    Object.values(ars).forEach((p, i) => p.appear(tl, 1.7 + i * 0.09));
    bug.show(tl, 2.4);
    gtl.show(tl, 2.7);
    tag.show(tl, 3.0);

    // 1B — hard cut, close on the Arsenal shape; slow push
    T.camera(tl, 3.8, { x: 36, y: 74, zoom: 1.08, tilt: 50, spin: -10 }, 0);
    T.camera(tl, 3.8, { zoom: 1.2, spin: -4 }, 3.8, "none");
    bug.blink(tl, 4.3);
    bug.set(tl, 4.5, { rma: 2, clock: "4'" });

    // 1C — hard cut, wide; the half fills up, then rewinds
    T.camera(tl, 7.6, { x: 34, y: 58, zoom: 0.72, tilt: 48, spin: 6 }, 0);
    T.camera(tl, 7.6, { spin: 0, zoom: 0.78 }, 3.6, "none");
    gtl.fill(tl, 9.8, [0, 1, 2, 3, 4, 5], 0.14);
    bug.set(tl, 10.66, { ars: 2, rma: 4, clock: "45+3'" });

    // rewind back to kick-off
    rw.play(tl, 11.3, 1.35, world);
    T.camera(tl, 11.3, { spin: -14, zoom: 0.7 }, 0.7, "power1.in");
    T.camera(tl, 12.0, { spin: 0, zoom: 0.78 }, 0.6, "power2.out");
    gtl.clear(tl, 11.35, 1.0);
    bug.set(tl, 11.45, { ars: 1, rma: 3, clock: "30'" }, true);
    bug.set(tl, 11.75, { ars: 0, rma: 2, clock: "12'" }, true);
    bug.set(tl, 12.05, { ars: 0, rma: 0, clock: "0'" }, true);
  };
})();
