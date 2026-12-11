# T7 r1 p0: unit-11-packet, notes

Unit `packet` of the architect's plan (results/T7/r1/p0/architect.md). Lane: yard-trunk-lanes/graphics.
Scratch: yard-trunk-lanes/beast/scratch/T7/r1/p0/unit-11-packet.

## Log

- Read worker.md, the brief, the architect's report, late-notes (LN6 to LN44). No notes of mine before.
- Baseline: `pnpm yard art check final/gloss --game beast` fails on coverage alone (61 content keys with no picture
  under the content's ids `beast_*`; the art ids are the style stage's, mapped by the client's THING_ART). Base's.
- Packet: tin struck (On one page, section 1, section 3); section 8 plates; section 9 no cage arriving (T3-pen-cage);
  new section 16, the pen on the fight screen (T3-pen-screen, -cage, -push). Late notes re-read: LN6 to LN44.
- Cause found for LN28: the old things' colour lines end "it is frightened: the fear shows...", and the catalog adds
  the line to every pose, the attack included. So the attacks came back afraid. Mend: the fear moves to the idle and
  hit pose words, the colour line says the attack is dreadful.
- tables.ts: LN28 attack words for boss_1 and runner (dated); office_guard defeat (caged); drain_hands and
  thousand_eyes (idle, attack, hit, defeat); panel intro_2. Packet colour lines: the two old things' fear moved off the
  attack; lines for the thousand eyes (emerald lids) and the drain hands (slate-teal).
- Catalog written (56 jobs; 9 char and 1 panel drawn). Jobs: art-runs/yard-beast/jobs/t7-r1-a.json (2 idles, the 2
  LN28 attacks, guard caged, intro_2), t7-r1-b.json (6 poses painted from the new idles). The afraid attacks moved to
  rejected/gloss/*.afraid.png. Batch a started, -j 3, under the image lock.
- Batch a: 6 of 6 made. Kept: drain_hands idle, office_guard defeat, panel intro_2. Set aside to rejected/gloss:
  boss_1 attack (.dismayed: kept the idle's wide eyes and "o" mouth), runner attack (.startled: round open eyes,
  arms up, reads as surprise), thousand_eyes idle (.leaves: bare green lids read as leaves). Words mended in
  tables.ts (face said outright; glare as lids pulled down; lashes and a cringe). Batch a2 (those 3) running.
  Late notes re-read: 39 rows, LN6 to LN44, none new.
- a2: thousand_eyes idle repainted, kept (lashes read as shut eyes; it bends back from him). Attacks still painting.
- a2: runner attack repainted, kept (every eye glaring under pulled-down lids, arms curled over him).
- a2: boss_1 attack repainted, kept (risen up, arms wide, eyes narrowed, roaring). Batch a2 3 of 3. Batch b (6 poses
  from the new idles) running.
- b: drain_hands attack, hit, defeat made and kept (one figure with the idle; the caged one wilted, tag on).
- Strong colour of the new raws is low (drain hands 7%, runner attack 7%, guard caged 4%, eyes idle 18%, boss attack
  31%): a batch of the style's pale old things and a slate guard, with no hero, sits under the 27.4% floor the style
  set on its whole cast (32 pictures, 9 of them the Beast at ~65%). Plan: read the batch and the whole kept cast,
  file an ask to harness if the batch's floor is the only fault.
- b: thousand_eyes hit kept (arms round itself, eyes screwed shut). thousand_eyes attack to be painted again: its open
  eyes lost their lids and read as a cheerful "boo", not a glare; words mended as the runner's were (lids pulled down).
- b: 6 of 6 made. thousand_eyes defeat kept (tall cage, hunched, eyes shut, tag; clear between the bars). attack set
  aside as rejected/gloss/char.thousand_eyes.attack.boo.png; batch c (that one) running, jobs/t7-r1-c.json.
- c: thousand_eyes attack repainted, kept (leaning over him, claws out, every eye a half-lidded emerald glare). All
  twelve made; 16 sessions; 4 set aside this stage (+ the 2 style-stage attacks). Next: finals, batch folder, checks.
- Finals made (56; 41 char). Batch folder batches/t7-r1 (12 finals + manifest). Check, batch alone: hue pass,
  consistency pass, vibrancy fail 11.4% < 27.4% floor, coverage fail (base's), busyness read nothing (no plates).
  Check, final/gloss: hue, vibrancy 30.6%, busyness, consistency pass; coverage fail (base's, unchanged 61).
- Filed ask T7-batch-floor (harness). Packet section 12 holds the readings.
- Regression test: games/beast/art/art.test.ts (+ vitest.config.ts): 9 pass; with the style stage's colour line back
  for the Counting Man, its 2 tests fail. Catalog of record rewritten; every kept picture's prompt equals it.
- style stage's test_style.py: ok over the new finals. Report written: results/T7/r1/p0/unit-11-packet.md.
- Late notes, last read before finishing: LN6 to LN44 (39 rows), none new. Done.
