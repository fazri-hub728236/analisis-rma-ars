/* Scene 6 — 70.06–90.88  "Sekarang lihat angkanya. … Arsenal kalah di setiap momen yang menentukan."
   Shot 6A 70.06–71.7  the table pulls far back, the overlays leave
   Shot 6B 71.7–87.6   VS split, one stat per sentence, numbers count up, the winning side glows
   Shot 6C 87.6–90.88  numbers shrink aside; the sentence lands big, "MOMEN YANG MENENTUKAN" in cyan */
(function () {
  window.SCENES = window.SCENES || {};
  window.SCENES[6] = function ({ tl, T, bug, gtl, tag, vs, line }) {
    const t0 = 70.06;
    T.camera(tl, t0, { x: 34, y: 52, zoom: 0.62, tilt: 58, spin: 0 }, 0);
    T.camera(tl, t0, { zoom: 0.4, tilt: 66, spin: 8 }, 1.9, "power2.in");
    bug.hide(tl, 71.3);
    gtl.hide(tl, 71.3);
    tag.hide(tl, 71.3);

    // 6B — the numbers
    vs.show(tl, 71.7, { label: "PENGUASAAN BOLA", ars: 50, rma: 50, suf: "%", win: null });
    vs.next(tl, 74.1, { label: "TEMBAKAN", ars: 17, rma: 11, win: "ars" });
    vs.next(tl, 77.5, { label: "TEPAT SASARAN", ars: 3, rma: 6, win: "rma" });
    vs.next(tl, 80.9, { label: "DUEL DIMENANGKAN", ars: 22, rma: 43, win: "rma" });

    // 6C — the point
    vs.shrink(tl, 87.5);
    line.add("ARSENAL KALAH", "#FFFFFF").add("DI SETIAP", "#FFFFFF").add("MOMEN YANG", "#2EC4F1").add("MENENTUKAN", "#2EC4F1");
    line.pop(tl, 87.82, 0);
    line.pop(tl, 88.78, 1);
    line.pop(tl, 89.26, 2);
    line.pop(tl, 89.84, 3);
    line.glow(tl, 90.2, 2);
    line.glow(tl, 90.2, 3);
  };
})();
