/* Scene 5 — 57.30–70.06  "Gyökeres membalas … Empat-dua."
   Shot 5A 57.30–62.4  38': Rice's corner to the far post, Gyökeres heads it in (2–3); the lamp brightens
   Shot 5B 62.4–70.06  45+3': Madrid corner, Gabriel's clearance skews, Bellingham beats Hincapié (2–4) */
(function () {
  window.SCENES = window.SCENES || {};
  window.SCENES[5] = function ({ tl, T, world, ars, rma, ball, bug, gtl, goal }) {
    const t0 = 57.3;
    const at = (p, x, y) => p.moveTo(tl, t0, 0, x, y);
    // Arsenal corner, top-left flag
    at(ars.rice, 1.2, 1.2);
    at(ars.gyokeres, 40, 9);
    at(ars.gabriel, 30, 7);
    at(ars.konsa, 36, 12);
    at(ars.odegaard, 24, 16);
    at(ars.saka, 46, 14);
    at(ars.martinelli, 18, 10);
    at(ars.zubi, 30, 30);
    at(ars.timber, 56, 44);
    at(ars.skelly, 14, 44);
    at(rma.courtois, 34, 3);
    at(rma.rudiger, 32, 8);
    at(rma.huijsen, 38, 6);
    at(rma.camavinga, 28, 12);
    at(rma.bellingham, 44, 10);
    at(rma.valverde, 22, 8);
    at(rma.diomande, 50, 30);
    at(rma.mbappe, 36, 46);
    ball.show(tl, t0 + 0.1);
    tl.set(ball.root, { x: 0.8 * FX.K, y: 0.8 * FX.K }, t0);

    // 5A
    T.camera(tl, t0, { x: 24, y: 10, zoom: 1.2, tilt: 52, spin: 10 }, 0);
    T.camera(tl, t0, { x: 34, y: 9, zoom: 1.35, spin: 4 }, 5.0, "power1.inOut");
    bug.set(tl, 57.5, { clock: "38'" });
    ars.gyokeres.say(tl, 57.3, 1.5);
    const cr = T.arrow("pass", [[0.8, 0.8], [20, -2], [41, 8.5]]);
    cr.draw(tl, 58.0, 0.6);
    ball.along(tl, 58.05, 0.6, [[0.8, 0.8], [20, -2], [41, 8.5]], { ease: "power1.inOut" });
    ars.gyokeres.moveTo(tl, 58.0, 0.6, 41.5, 8.2);
    ars.gyokeres.hop(tl, 58.45, 64);
    const hd = T.arrow("shot", [[41, 8.5], [37.5, 0.4]], { seed: 38 });
    hd.draw(tl, 58.65, 0.22);
    ball.along(tl, 58.67, 0.22, [[41, 8.5], [37.5, 0.4]], { ease: "power2.in" });
    rma.courtois.fall(tl, 58.75, 1);
    ars.rice.say(tl, 59.3, 1.0);
    goal.play(tl, 59.4, { team: "ars", who: "Gyökeres", dur: 1.3 });
    bug.set(tl, 60.3, { ars: 2 });
    gtl.goal(tl, 60.5, 4);
    // "Harapan hidup lagi" — the lamp warms up
    const lights = world.querySelectorAll(".beam, .lamp");
    tl.to(lights, { filter: "brightness(1.7)", duration: 0.6, ease: "power2.out" }, 61.14);
    [cr, hd].forEach((a) => a.hide(tl, 61.6));

    // 5B — Madrid corner at the bottom-right flag
    const t1 = 62.4;
    tl.to(lights, { filter: "brightness(1)", duration: 0.4 }, t1);
    // Hincapié on at left-back for this phase
    const hin = T.piece({ team: "ars", num: 5, name: "Hincapié", x: 40, y: 94 });
    ars.skelly.hide(tl, t1);
    hin.appear(tl, t1);
    ars.hincapie = hin;
    rma.courtois.standUp(tl, t1);
    const mv = (p, x, y) => p.moveTo(tl, t1, 0, x, y);
    mv(rma.valverde, 67, 104);
    mv(rma.bellingham, 45, 91);
    mv(rma.rudiger, 34, 95);
    mv(rma.huijsen, 40, 98);
    mv(rma.camavinga, 30, 92);
    mv(rma.mbappe, 26, 96);
    mv(rma.diomande, 50, 84);
    mv(ars.gabriel, 35.5, 96.5);
    mv(ars.konsa, 30, 98);
    mv(ars.rice, 44, 88);
    mv(ars.timber, 50, 99);
    mv(ars.gyokeres, 36, 78);
    mv(ars.zubi, 26, 88);
    mv(ars.odegaard, 54, 92);
    tl.set(ball.root, { x: 67.6 * FX.K, y: 104.4 * FX.K }, t1);
    T.camera(tl, t1, { x: 48, y: 96, zoom: 1.3, tilt: 52, spin: -10 }, 0);
    T.camera(tl, t1, { x: 40, y: 96, zoom: 1.5, spin: -4 }, 7.6, "power1.inOut");
    bug.set(tl, 62.9, { clock: "45+3'" });
    const cr2 = T.arrow("pass", [[67.6, 104.4], [50, 106], [36, 96.5]]);
    cr2.draw(tl, 63.4, 0.6);
    ball.along(tl, 63.45, 0.6, [[67.6, 104.4], [50, 106], [36, 96.5]], { ease: "power1.inOut" });
    ars.gabriel.hop(tl, 64.0, 40);
    ars.gabriel.say(tl, 64.64, 1.5);
    // the clearance skews off: a short arrow that bends back into danger
    const sk = T.arrow("pass", [[36, 96.5], [41, 93], [43.5, 97.5]], { color: "#E63946" });
    sk.draw(tl, 64.3, 0.5);
    ball.along(tl, 64.3, 0.7, [[36, 96.5], [41, 93], [43.5, 97.5]], { ease: "power2.out" });
    // Bellingham gets there first
    rma.bellingham.say(tl, 66.28, 2.2);
    rma.bellingham.along(tl, 65.9, 0.9, [[45, 91], [44.5, 94.5], [43.6, 97.8]]);
    hin.moveTo(tl, 66.0, 1.1, 42, 96.5, "power1.in");
    hin.say(tl, 67.54, 1.2);
    const s = T.arrow("shot", [[43.5, 97.8], [37, 104.6]], { seed: 45 });
    s.draw(tl, 66.95, 0.2);
    ball.along(tl, 66.97, 0.2, [[43.5, 97.8], [37, 104.6]], { ease: "power2.in" });
    ars.raya.fall(tl, 67.05, 1);
    goal.play(tl, 67.3, { team: "rma", who: "Bellingham", dur: 1.4 });
    bug.set(tl, 68.8, { rma: 4 });
    gtl.goal(tl, 68.95, 5); // the first-half line is complete
    [cr2, sk, s].forEach((a) => a.hide(tl, 69.6));
    ball.hide(tl, 69.6);
  };
})();
