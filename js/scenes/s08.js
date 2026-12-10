/* Scene 8 — 101.72–118.48  "Hasilnya: … Dan Arsenal... enam laga tanpa kemenangan."
   Fact cards, one per sentence:
   8A 102.6   PERTAMA KALI
   8B 106.7   6 DARI 6 — six gold ticks, LOLOS 16 BESAR
   8C 109.9   8 LAGA BERUNTUN — counter 1→8, "melewati rekor Messi"
   8D 114.56  DAN ARSENAL... — six grey circles, 6 LAGA TANPA MENANG (dimmed card) */
(function () {
  window.SCENES = window.SCENES || {};
  window.SCENES[8] = function ({ tl, bug, gtl, tag, facts }) {
    const t0 = 101.72;
    facts.open(tl, t0);
    bug.hide(tl, t0 + 0.3);
    gtl.hide(tl, t0 + 0.3);
    tag.hide(tl, t0 + 0.3);

    facts.page(tl, 102.6, { title: "PERTAMA KALI", sub: "Madrid menang atas Arsenal untuk pertama kalinya dalam pertemuan resmi" });

    facts.page(tl, 106.7, { title: "6 DARI 6", sub: "Madrid menang di semua laga" });
    facts.checks(tl, 106.95, 0.16);
    facts.note(tl, 108.52, "LOLOS 16 BESAR");

    facts.page(tl, 109.9, { title: "8 LAGA BERUNTUN", sub: "Mbappé selalu cetak gol di Liga Champions" });
    facts.count(tl, 110.3, 8, 1.9);
    facts.note(tl, 113.22, "melewati rekor Messi");

    facts.page(tl, 114.56, { title: "DAN ARSENAL...", sub: "", tone: "grey" });
    facts.circles(tl, 115.78, 0.12);
    facts.note(tl, 116.6, "6 LAGA TANPA MENANG");

    facts.close(tl, 118.2);
  };
})();
