/* Builds the whole film on one GSAP timeline: the shared room + table, the 2D overlays that live
   for the full film, and every scene from js/scenes/. Times are seconds from the film start and
   come from scenes.json / captions.json.

   Pieces are shared across scenes (the same Rice falls in scene 2 and stands again in scene 3);
   positions are illustrative reconstructions, not tracking data. */
(function () {
  "use strict";

  const DUR = 127.64;
  const NARRATION_END = 125.64;

  // Arsenal attack the top goal and defend the bottom one (y = 105); Madrid the reverse.
  const ARS = {
    raya: [22, "Raya", 34, 100],
    timber: [12, "Timber", 58, 84],
    konsa: [4, "Konsa", 42, 88],
    gabriel: [6, "Gabriel", 26, 88],
    skelly: [49, "Lewis-Skelly", 10, 84],
    rice: [41, "Declan Rice", 34, 72],
    zubi: [36, "Zubimendi", 24, 68],
    odegaard: [8, "Ødegaard", 46, 64],
    saka: [7, "Saka", 58, 50],
    gyokeres: [14, "Gyökeres", 34, 46],
    martinelli: [11, "Martinelli", 10, 50],
  };
  const RMA = {
    courtois: [1, "Courtois", 34, 5],
    rudiger: [22, "Rüdiger", 26, 18],
    huijsen: [24, "Huijsen", 42, 18],
    valverde: [8, "Valverde", 52, 34],
    camavinga: [6, "Camavinga", 36, 32],
    bellingham: [5, "Bellingham", 22, 36],
    diomande: [21, "Diomande", 56, 44],
    mbappe: [10, "Mbappé", 34, 42],
  };

  window.startFilm = function (root) {
    const tl = gsap.timeline({ paused: true });

    // world = everything the camera "sees" (room + table); moving it reads as a camera tilt
    const world = document.createElement("div");
    world.className = "world";
    world.style.cssText = "position:absolute;inset:0";
    root.appendChild(world);
    // the room continues above the frame, so the opening tilt-down never shows an empty band
    const above = document.createElement("div");
    above.style.cssText = "position:absolute;left:0;right:0;top:-1400px;height:1400px;background:linear-gradient(180deg,#04070f,#070d1c)";
    world.appendChild(above);
    FX.room(world, { tl, dur: DUR });
    const T = FX.table(world, { cam: { x: 34, y: 60, zoom: 0.74, tilt: 55, spin: 0 } });

    const ars = {};
    const rma = {};
    for (const k in ARS) {
      const [num, name, x, y] = ARS[k];
      ars[k] = T.piece({ team: "ars", num, name, x, y });
    }
    for (const k in RMA) {
      const [num, name, x, y] = RMA[k];
      rma[k] = T.piece({ team: "rma", num, name, x, y });
    }
    const ball = T.ball({ x: 34, y: 57 });

    // the table fades out before the brand pill and caption area, so nothing on the pitch sits under them
    const floor = document.createElement("div");
    floor.style.cssText = "position:absolute;left:0;right:0;top:1060px;bottom:0;pointer-events:none;background:linear-gradient(180deg,rgba(4,7,15,0) 0,rgba(4,7,15,0.92) 140px,#04070f 200px)";
    root.appendChild(floor);
    // 2D overlays
    const tag = FX.posTag(root);
    const bug = FX.scoreBug(root);
    const gtl = FX.goalTimeline(root, {
      goals: [
        { min: 2, team: "rma" },
        { min: 4, team: "rma" },
        { min: 13, team: "ars" },
        { min: 19, team: "rma" },
        { min: 38, team: "ars" },
        { min: 48, label: "45+3'", team: "rma" },
      ],
    });
    const big = FX.bigText(root);
    const vs = FX.vsSplit(root);
    const line = FX.sentence(root);
    const call = FX.callout(root);
    const alert = FX.alertWord(root);
    const sub = FX.subCard(root);
    const facts = FX.factDeck(root);
    const ask = FX.sentence(root, { top: 470, dim: true });
    const cmt = FX.commentPrompt(root);
    const goal = FX.goalFlash(root);
    const rw = FX.rewind(root);
    FX.vignette(root);
    FX.brandPill(root);
    FX.captions(root, tl, window.CAPTIONS);
    const follow = FX.followCard(root);

    const ctx = { tl, T, world, ars, rma, ball, tag, bug, gtl, big, goal, rw, vs, line, call, alert, sub, facts, ask, cmt };
    for (const n of Object.keys(window.SCENES || {}).sort((a, b) => a - b)) window.SCENES[n](ctx);

    // scene 9: end card after the narration
    follow.show(tl, NARRATION_END + 0.15);

    tl.to({}, { duration: DUR }, 0);
    return tl;
  };
})();
