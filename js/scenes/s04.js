/* Scene 4 — 37.48–57.30  "Arsenal sempat bangkit. … Corner Arsenal berubah jadi assist untuk Madrid."
   Shot 4A 37.48–41.6  13': Lewis-Skelly first time to Ødegaard, goal (1–2)
   Shot 4B 41.6–46.9   "jebakannya": screen dims, JEBAKAN shakes; short corner, Madrid head it clear
   Shot 4C 46.9–53.6   19': Valverde long to Mbappé, two touches, cuts in, Konsa falls, left foot, 1–3
   Shot 4D 53.6–57.30  wide: the whole path from Arsenal's corner to Arsenal's net, "ASSIST: CORNER ARSENAL"
   Arsenal attack the top goal (y 0) and defend the bottom one (y 105). */
(function () {
  window.SCENES = window.SCENES || {};
  window.SCENES[4] = function ({ tl, T, ars, rma, ball, bug, gtl, goal, alert, call }) {
    const t0 = 37.48;
    const at = (p, x, y) => p.moveTo(tl, t0, 0, x, y);
    ars.raya.standUp(tl, t0);
    // Arsenal camped in Madrid's half
    at(ars.raya, 34, 100);
    at(ars.skelly, 14, 20);
    at(ars.odegaard, 42, 15);
    at(ars.saka, 58, 16);
    at(ars.gyokeres, 32, 10);
    at(ars.martinelli, 12, 10);
    at(ars.rice, 32, 30);
    at(ars.zubi, 22, 36);
    at(ars.timber, 58, 52);
    at(ars.konsa, 42, 58);
    at(ars.gabriel, 26, 56);
    at(rma.courtois, 34, 3);
    at(rma.rudiger, 27, 8);
    at(rma.huijsen, 40, 8);
    at(rma.camavinga, 30, 18);
    at(rma.valverde, 50, 22);
    at(rma.bellingham, 20, 24);
    at(rma.diomande, 56, 32);
    at(rma.mbappe, 36, 42);
    rma.courtois.standUp(tl, t0);
    ball.show(tl, t0 + 0.1);
    tl.set(ball.root, { x: 15 * FX.K, y: 21 * FX.K }, t0);

    // 4A — Ødegaard
    T.camera(tl, t0, { x: 30, y: 20, zoom: 1.25, tilt: 52, spin: 6 }, 0);
    T.camera(tl, t0, { x: 34, y: 14, zoom: 1.4, spin: 2 }, 4.0, "power1.inOut");
    bug.set(tl, 37.8, { clock: "13'" });
    const p1 = T.arrow("pass", [[15, 21], [30, 19], [41.5, 15.5]]);
    p1.draw(tl, 38.5, 0.4);
    ball.along(tl, 38.55, 0.4, [[15, 21], [30, 19], [41.5, 15.5]], { ease: "power1.out" });
    ars.odegaard.say(tl, 39.2, 1.8);
    const s1 = T.arrow("shot", [[41.5, 15.5], [37, 0.4]], { seed: 13 });
    s1.draw(tl, 39.5, 0.25);
    ball.along(tl, 39.52, 0.25, [[41.5, 15.5], [37, 0.4]], { ease: "power2.in" });
    rma.courtois.fall(tl, 39.62, 1);
    goal.play(tl, 39.9, { team: "ars", who: "Ødegaard", dur: 1.3 });
    bug.set(tl, 40.3, { ars: 1 });
    gtl.goal(tl, 40.7, 2);
    [p1, s1].forEach((a) => a.hide(tl, 41.3));

    // 4B — the trap: a short corner, cleared
    const t1 = 41.6;
    rma.courtois.standUp(tl, t1);
    tl.set(ball.root, { x: 67.4 * FX.K, y: 0.6 * FX.K }, t1);
    ars.saka.moveTo(tl, t1, 0, 66.5, 2);
    ars.odegaard.moveTo(tl, t1, 0, 61, 7);
    ars.gabriel.moveTo(tl, t1, 0, 38, 8); // the centre-backs go up for it…
    ars.konsa.moveTo(tl, t1, 0, 44, 30);
    ars.timber.moveTo(tl, t1, 0, 56, 40);
    ars.rice.moveTo(tl, t1, 0, 40, 22);
    rma.mbappe.moveTo(tl, t1, 0, 36, 44); // …and Mbappé waits on halfway
    rma.valverde.moveTo(tl, t1, 0, 46, 22);
    T.camera(tl, t1, { x: 54, y: 14, zoom: 1.2, tilt: 54, spin: -12 }, 0);
    T.camera(tl, t1, { x: 50, y: 18, zoom: 1.3, spin: -8 }, 5.3, "none");
    alert.show(tl, 42.5, "JEBAKAN", 1.0);
    ball.along(tl, 44.7, 0.35, [[67.4, 0.6], [61, 6.6]], { ease: "power1.out", trail: false });
    const cross = T.arrow("pass", [[61, 6.6], [50, 3], [39, 7]]);
    cross.draw(tl, 45.1, 0.4);
    ball.along(tl, 45.15, 0.4, [[61, 6.6], [50, 3], [39, 7]], { ease: "power1.inOut" });
    rma.rudiger.moveTo(tl, 45.0, 0.5, 38.5, 7.5);
    rma.rudiger.hop(tl, 45.5, 50);
    const clear = T.arrow("pass", [[39, 7], [44, 16], [46.5, 21.5]], { color: "#F4C542" });
    clear.draw(tl, 45.62, 0.45);
    ball.along(tl, 45.6, 0.6, [[39, 7], [44, 16], [46.5, 21.5]], { ease: "power2.out" });
    [cross, clear].forEach((a) => a.hide(tl, 46.8));

    // 4C — Valverde to Mbappé, the counter into an empty half
    const t2 = 46.9;
    T.camera(tl, t2, { x: 42, y: 34, zoom: 1.05, tilt: 52, spin: 6 }, 0);
    T.camera(tl, t2, { x: 34, y: 82, zoom: 1.35, spin: 0 }, 3.2, "power1.inOut");
    bug.set(tl, 47.2, { clock: "19'" });
    rma.valverde.say(tl, 47.58, 1.4);
    const lng = T.arrow("pass", [[46.5, 21.5], [38, 50], [30, 76]]);
    lng.draw(tl, 47.7, 0.7);
    ball.along(tl, 47.75, 1.0, [[46.5, 21.5], [38, 50], [30, 76]], { ease: "power1.inOut" });
    rma.mbappe.along(tl, 47.6, 1.2, [[36, 44], [31, 62], [30, 76]]);
    rma.mbappe.say(tl, 48.76, 2.6);
    ars.konsa.moveTo(tl, 47.7, 2.6, 35, 83, "power1.out");
    ars.gabriel.moveTo(tl, 47.7, 3.6, 30, 60, "power1.in");
    // two touches, then cut inside
    rma.mbappe.hop(tl, 49.5, 22);
    rma.mbappe.hop(tl, 49.9, 22);
    ball.along(tl, 49.55, 0.3, [[30, 76], [31, 79]], { ease: "power1.out", trail: false });
    ball.along(tl, 49.95, 0.8, [[31, 79], [34.5, 83], [38, 85]], { ease: "power1.inOut", trail: false });
    rma.mbappe.along(tl, 49.9, 0.9, [[30, 76], [34, 82], [37.5, 84.5]]);
    ars.konsa.say(tl, 50.68, 1.0);
    ars.konsa.fall(tl, 50.95, -1);
    const s2 = T.arrow("shot", [[38, 85], [31, 104.6]], { seed: 19 });
    s2.draw(tl, 51.35, 0.25);
    ball.along(tl, 51.37, 0.25, [[38, 85], [31, 104.6]], { ease: "power2.in" });
    ars.raya.fall(tl, 51.5, -1);
    goal.play(tl, 51.72, { team: "rma", who: "Mbappé", dur: 1.4 });
    bug.set(tl, 52.48, { rma: 3 });
    gtl.goal(tl, 52.7, 3);
    [lng, s2].forEach((a) => a.hide(tl, 53.4));

    // 4D — the whole move as one glowing line, corner flag to Arsenal's own net
    const t3 = 53.6;
    ars.konsa.standUp(tl, t3);
    ars.raya.standUp(tl, t3);
    T.camera(tl, t3, { x: 36, y: 54, zoom: 0.6, tilt: 56, spin: -4 }, 0);
    T.camera(tl, t3, { zoom: 0.66, spin: 0 }, 3.7, "none");
    const path = T.arrow(
      "pass",
      [[67.4, 0.6], [61, 6.6], [50, 3], [39, 7], [46.5, 21.5], [38, 50], [30, 76], [34.5, 83], [38, 85], [31, 104.6]],
      { color: "#E63946" }
    );
    path.draw(tl, 53.75, 1.6);
    call.show(tl, 55.38, "ASSIST: CORNER ARSENAL");
    call.hide(tl, 57.05);
    path.hide(tl, 57.05);
    ball.hide(tl, 53.6);
  };
})();
