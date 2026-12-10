/* Scene 9 — 118.48–127.64  "Satu pertanyaan untukmu: … Tulis di kolom komentar."
   Shot 9A 118.48–120.0  back on the table at 4', 0–2; Arsenal glow red, Madrid fade back
   Shot 9B 120.0–125.6   the question, big; then a pulsing comment bubble
   125.79              FOLLOW / OFFSIDE TIAP HARI end card (film.js) */
(function () {
  window.SCENES = window.SCENES || {};
  window.SCENES[9] = function ({ tl, T, ars, rma, ball, bug, ask, cmt }) {
    const t0 = 118.48;
    // the 4' line-up again: Konsa and Lewis-Skelly back, the later arrivals off
    ars.saliba.hide(tl, t0 - 0.2);
    ars.hincapie.hide(tl, t0 - 0.2);
    ars.konsa.appear(tl, t0);
    ars.skelly.appear(tl, t0);
    ball.hide(tl, t0 - 0.2);
    const at = (p, x, y) => p.moveTo(tl, t0 - 0.2, 0, x, y);
    at(ars.raya, 34, 100);
    at(ars.timber, 58, 80);
    at(ars.konsa, 42, 86);
    at(ars.gabriel, 26, 86);
    at(ars.skelly, 12, 60);
    at(ars.rice, 32, 54);
    at(ars.zubi, 22, 52);
    at(ars.odegaard, 46, 50);
    at(ars.saka, 58, 40);
    at(ars.gyokeres, 36, 34);
    at(ars.martinelli, 12, 38);
    at(rma.courtois, 34, 5);
    at(rma.rudiger, 26, 18);
    at(rma.huijsen, 42, 18);
    at(rma.valverde, 48, 36);
    at(rma.camavinga, 30, 44);
    at(rma.bellingham, 22, 40);
    at(rma.diomande, 40, 70);
    at(rma.mbappe, 36, 62);

    // 9A
    T.camera(tl, t0, { x: 34, y: 58, zoom: 0.8, tilt: 55, spin: 0 }, 0);
    T.camera(tl, t0, { zoom: 0.92, spin: 4 }, 7.2, "none");
    bug.show(tl, t0 + 0.1);
    bug.set(tl, t0, { ars: 0, rma: 2, clock: "4'" }, true);
    for (const k of ["raya", "timber", "konsa", "gabriel", "skelly", "rice", "zubi", "odegaard", "saka", "gyokeres", "martinelli"]) {
      tl.to(ars[k].body, { filter: "drop-shadow(0 0 16px rgba(255,40,60,0.95)) brightness(1.15)", duration: 0.6 }, t0 + 0.4);
    }
    Object.values(rma).forEach((p) => tl.to(p.root, { opacity: 0.3, duration: 0.6 }, t0 + 0.4));

    // 9B — the question
    ask.dim(tl, 119.9);
    ask.add("KALAU KAMU", "#FFFFFF").add("ARTETA,", "#E63946").add("APA YANG", "#FFFFFF").add("KAMU UBAH?", "#2EC4F1");
    ask.pop(tl, 120.2, 0);
    ask.pop(tl, 120.82, 1);
    ask.pop(tl, 121.7, 2);
    ask.pop(tl, 122.28, 3);
    cmt.show(tl, 124.74, 1.0);
  };
})();
