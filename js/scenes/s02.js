/* Scene 2 — 12.86–24.66  "Detik ke delapan puluh tiga. Declan Rice tergelincir. … Satu-nol."
   Shot 2A 12.86–14.6  wide, Madrid line up, clock 1:23, Rice has the ball in midfield
   Shot 2B 14.6–17.6   close on Rice: he slips and falls, the ball runs loose to Diomande
   Shot 2C 17.6–24.66  follow the counter: Diomande → Mbappé, Timber late, Konsa off, goal  */
(function () {
  window.SCENES = window.SCENES || {};
  window.SCENES[2] = function ({ tl, T, ars, rma, ball, bug, gtl, goal }) {
    const t0 = 12.86;
    // kick-off shape for this move
    const at = (p, x, y) => p.moveTo(tl, t0, 0, x, y);
    at(ars.rice, 34, 57);
    at(ars.odegaard, 46, 60);
    at(ars.zubi, 22, 64);
    at(ars.saka, 58, 46);
    at(ars.gyokeres, 36, 40);
    at(ars.martinelli, 10, 46);

    // 2A
    T.camera(tl, t0, { x: 34, y: 56, zoom: 0.86, tilt: 55, spin: 0 }, 0);
    T.camera(tl, t0, { zoom: 0.95 }, 1.7, "none");
    Object.values(rma).forEach((p, i) => p.appear(tl, t0 + 0.05 + i * 0.06));
    ball.show(tl, t0 + 0.3);
    tl.set(ball.root, { x: 35.5 * FX.K, y: 55.5 * FX.K }, t0);
    bug.set(tl, 13.3, { clock: "1:23" });

    // 2B — close on Rice
    T.camera(tl, 14.6, { x: 36, y: 56, zoom: 1.45, tilt: 52, spin: 8 }, 0);
    T.camera(tl, 14.6, { x: 40, y: 58, zoom: 1.5, spin: 2 }, 3.0, "power1.inOut");
    ars.rice.say(tl, 14.84, 0.9); // off before he falls (the label rotates with the body)
    ars.rice.slip(tl, 15.3, 2.5);
    tl.to(ars.rice.name, { opacity: 0, duration: 0.15 }, 15.6);
    ars.rice.fall(tl, 15.8, 1);
    ball.along(tl, 15.5, 1.1, [[35.5, 55.5], [42, 58], [46, 61]], { ease: "power2.out", trail: false });
    rma.diomande.moveTo(tl, 15.6, 1.2, 46, 62);

    // 2C — the counter, camera follows towards the Arsenal goal
    T.camera(tl, 17.6, { x: 40, y: 68, zoom: 1.4, tilt: 52, spin: -4 }, 0);
    T.camera(tl, 17.6, { x: 34, y: 86, zoom: 1.65, spin: -8 }, 5.0, "power1.inOut");
    const run = T.arrow("run", [[34, 42], [30, 62], [31, 82]]);
    run.draw(tl, 18.0, 1.0);
    rma.mbappe.along(tl, 18.1, 2.6, [[34, 42], [30, 62], [31, 82]]);
    rma.diomande.along(tl, 18.3, 2.0, [[46, 62], [47, 68], [46, 74]]);
    ball.along(tl, 18.3, 2.0, [[46, 61], [47, 67], [45.5, 73.5]], { ease: "power1.inOut", trail: false });
    rma.diomande.say(tl, 20.34, 1.4);
    // Timber closes too late, Konsa holds off instead of pressing
    ars.timber.moveTo(tl, 20.0, 2.0, 40, 82, "power1.in");
    ars.konsa.moveTo(tl, 19.0, 2.0, 41, 91, "power1.out");

    const pass = T.arrow("pass", [[45.5, 73.5], [38, 79], [31.5, 83]]);
    pass.draw(tl, 20.7, 0.45);
    ball.along(tl, 20.75, 0.45, [[45.5, 73.5], [38, 79], [31.5, 83]], { ease: "power1.out" });

    rma.mbappe.say(tl, 21.8, 1.5);
    const shot = T.arrow("shot", [[31.5, 83], [36, 104.6]], { seed: 4 });
    shot.draw(tl, 22.1, 0.28);
    ball.along(tl, 22.12, 0.28, [[31.5, 83], [36, 104.6]], { ease: "power2.in" });
    ars.raya.fall(tl, 22.25, 1);

    goal.play(tl, 22.5, { team: "rma", who: "Mbappé", dur: 1.4 });
    bug.set(tl, 22.85, { rma: 1 });
    gtl.goal(tl, 23.5, 0);

    [run, pass, shot].forEach((a) => a.hide(tl, 23.6));
    ball.hide(tl, 23.9);
  };
})();
