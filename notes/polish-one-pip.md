# polish: one-pip (point 10). Checkout ~/w/art-codex, branch moth/one-pip, worker 2
- 10:10 Taken over from the first builder. Its edits and pictures are kept whole in ~/moth-notes/one-pip-codex-left (edits.patch). Tree put back, origin/moth/next merged.
- 10:25 Seen: all 18 choices, cove, ends (before: ~/results/films/op/op0-*, s0-deeds-look). Design:
  - client/skin/figures.ts (3D, only in the exporter): one Pip a page, a pose that suits the page, lit by that painting's own moon and glows (Paint notes them), cut into parts (shade, wings, scarf, body, head, eyes, lamp; each once with the lantern bright, once low). Written by `node export-panels.mjs` to client/pictures/cast/*.webp + cast.json.
  - client/road/figure.ts (runtime): the layer over the painting: CSS breathes, blinks, swings, flickers. What the painting draws after Pip (hull, reeds, bollard) is painted again over him.
  - Foes who can fell Pip: each its own body in the sea on the last page. Moon full.
  - Neighbours: ~/w/road (deeds: `lives.pip`, .road-living), ~/w/phone (seams: ferry.tsx, home.ts PIPS_LAMP) touch kit.ts pip(), place.tsx Painted, ends.ts: keep lines few there.
- 10:30 Heart committed and pushed (Pip in every painting). Next: asleep moment, foe on the lost page, full moon, chart mark, README, tests, films.
- 10:40 Pushed: foe over Pip on lost page (cast/foe-*.webp, id lost:<foe>), full moon, asleep (asleep.ts data-asleep), chart mark (road/mark.tsx), tests cast.test.tsx. Filming ~/dist-op1 on w2 (op1-*).
- 10:57 a2e048c901 pushed; deeds landed in moth/next (f63ff9d4af): merging now, conflicts in kit.ts/place.tsx/index.ts/act*.ts expected. Sheets: ~/results/films/op-desk-was-now.png, op-phone-was-now.png
- 11:08 merged moth/next with deeds (Pip now a layer over road-living; deeds.tsx stays() sets data-lamp on him), cast exported anew, filming op7* on ~/dist-op2
- 11:15 DONE a701cf5a30 pushed on moth/one-pip, moth/next merged (deeds and tune in it). 255 client tests, both types clean. Sheets: ~/results/films/op-desk-was-now.png, op-phone-was-now.png, op-moments.png.
  Left for whoever lands moth/seams: PIPS_LAMP in road/home.ts should be { x: 1355, y: 360 } (Pip's lantern on the won page now), and phone/road.tsx header + ending.tsx data-late wrapper will conflict lightly.
- final: merged moth/next again (cards only), pushed 2a8f88993b; types, 255 client tests, 96 rules tests, build ok
