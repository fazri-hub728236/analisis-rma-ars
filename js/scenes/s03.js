/* Scene 3 — 24.66–37.48  "Belum sempat bernapas, menit keempat. … baru berjalan empat menit."
   Shot 3A 24.66–27.0  wide restart, clock 4', Valverde on the ball
   Shot 3B 27.0–34.6   long pass over the top, Camavinga runs into the gap Lewis-Skelly left,
                       cut back to Diomande, goal
   Shot 3C 34.6–37.48  camera drifts away; a huge "4'" grows in the middle  */
(function () {
  window.SCENES = window.SCENES || {};
  window.SCENES[3] = function ({ tl, T, ars, rma, ball, bug, gtl, goal, big }) {
    const t0 = 24.66;
    const at = (p, x, y) => p.moveTo(tl, t0, 0, x, y);
    // everyone back up; Arsenal push high, Lewis-Skelly furthest of all
    ars.rice.standUp(tl, t0);
    ars.raya.standUp(tl, t0);
    at(ars.raya, 34, 100);
    at(ars.rice, 32, 54);
    at(ars.timber, 58, 80);
    at(ars.konsa, 42, 86);
    at(ars.gabriel, 26, 86);
    at(ars.skelly, 12, 60);
    at(ars.zubi, 22, 52);
    at(ars.odegaard, 46, 50);
    at(ars.saka, 58, 40);
    at(ars.gyokeres, 36, 34);
    at(ars.martinelli, 12, 38);
    at(rma.valverde, 48, 36);
    at(rma.camavinga, 36, 48);
    at(rma.diomande, 56, 56);
    at(rma.mbappe, 40, 62);
    at(rma.bellingham, 22, 40);
    ball.show(tl, t0 + 0.1);
    tl.set(ball.root, { x: 49.5 * FX.K, y: 37.5 * FX.K }, t0);

    // 3A
    T.camera(tl, t0, { x: 34, y: 54, zoom: 0.8, tilt: 55, spin: 0 }, 0);
    T.camera(tl, t0, { zoom: 0.88 }, 2.3, "none");
    bug.set(tl, 26.2, { clock: "4'" });

    // 3B — the long ball and the run
    T.camera(tl, 27.0, { x: 32, y: 56, zoom: 0.98, tilt: 52, spin: -6 }, 0);
    rma.valverde.say(tl, 27.04, 1.6);
    const gap = T.zone({ x: 15, y: 80, r: 7, color: "#E63946" });
    gap.show(tl, 27.6).pulse(tl, 27.8, 4.2);
    ars.skelly.say(tl, 27.7, 1.4);
    const longBall = T.arrow("pass", [[49.5, 37.5], [34, 58], [16, 80]]);
    longBall.draw(tl, 28.1, 0.9);
    ball.along(tl, 28.2, 2.1, [[49.5, 37.5], [34, 58], [16, 80]], { ease: "power1.inOut" });
    const run = T.arrow("run", [[36, 48], [24, 64], [16, 80]]);
    run.draw(tl, 28.9, 0.9);
    rma.camavinga.along(tl, 28.9, 1.5, [[36, 48], [24, 64], [16, 80]]);
    rma.camavinga.say(tl, 28.94, 1.8);
    T.camera(tl, 28.6, { x: 24, y: 76, zoom: 1.45, spin: -10 }, 2.4, "power1.inOut");

    // cut back to Diomande, who arrives at the far post
    rma.diomande.along(tl, 29.2, 2.2, [[56, 56], [48, 74], [40, 88]]);
    ars.konsa.moveTo(tl, 30.0, 1.2, 36, 86, "power1.out");
    const cut = T.arrow("pass", [[16, 80], [28, 88], [39.5, 88.5]]);
    cut.draw(tl, 31.3, 0.4);
    ball.along(tl, 31.35, 0.4, [[16, 80], [28, 88], [39.5, 88.5]], { ease: "power1.out" });
    rma.diomande.say(tl, 31.74, 1.2);
    T.camera(tl, 31.0, { x: 32, y: 90, zoom: 1.7, spin: -4 }, 1.2, "power2.inOut");
    const shot = T.arrow("shot", [[39.5, 88.5], [35, 104.6]], { seed: 8 });
    shot.draw(tl, 32.1, 0.25);
    ball.along(tl, 32.12, 0.25, [[39.5, 88.5], [35, 104.6]], { ease: "power2.in" });
    ars.raya.fall(tl, 32.25, -1);

    goal.play(tl, 32.55, { team: "rma", who: "Diomande", dur: 1.4 });
    bug.set(tl, 32.9, { rma: 2 });
    gtl.goal(tl, 33.6, 1);
    [longBall, run, cut, shot].forEach((a) => a.hide(tl, 33.9));
    gap.hide(tl, 33.9);
    ball.hide(tl, 34.2);

    // 3C — pull away, "4'" grows in the middle
    T.camera(tl, 34.6, { x: 34, y: 62, zoom: 0.82, tilt: 56, spin: 4 }, 0);
    T.camera(tl, 34.6, { zoom: 0.5, tilt: 62, spin: 0 }, 2.8, "power1.inOut");
    big.show(tl, 35.95, "4'", 1.2);
    big.hide(tl, 37.25);
  };
})();
