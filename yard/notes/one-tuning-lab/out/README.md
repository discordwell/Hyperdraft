# One tuning: the lab's outputs (2026-12-08)

Copied from the run's scratch folder so the design's numbers can be checked. Each file is what one lab script wrote.

| file | script | what |
|---|---|---|
| owner-run.report.md | `pnpm sim:runlog` (no bot) | the owner's run r-5dd89281 read back: fights, the deck as it grew, every card screen offered and taken, days off |
| cardsg-a1.md, cardsg-a2.md, cardsg-a3.md | lab-cards.ts, greedy pilot | every reward card added to the expert's decks at Acts 1 and 2's first elite (both faces), 45 cards at Act 3's |
| grit-a1.md, grit-a2.md | lab-cards.ts --dial xlgrit --relics | 3 Grit gained on turn 1, 3 or 6, and Brass Knuckles, T2 |
| copies-a2.md | lab-cards.ts --faces copies | the five powers, one copy and two, T2, Act 2 |
| starters-*.md | lab-cards.ts --faces unflip / flip | one starter upgrade's worth, extra loose and loose's step, T2, Act 1 |
| dutch-*.md | lab-cards.ts --dial dutch_* | Dutch Courage under its three dials, greedy, Acts 2 and 3 |
| dials-a1.md | lab-dials.ts, T2 | the expert's four Act 1 decks under extra loose, loose's starter step, the middle step and no doubling |
| dials-g1.md | lab-dials.ts, greedy | every early candidate dial; its two owner decks lack the last boss reward's card (read-runs.ts read the deck before that step; fixed), so g2 and g3 supersede them |
| dials-g2.md, dials-g3.md | lab-dials.ts, greedy | the owner's decks leaving Acts 1 and 2 under each candidate, and under no doubling and v5 |
| runs-summary.md | summarize.py, grit.py, elite_forms.py | every whole-run line (extra loose and the dial), the pairs, Grit by act, the elites' forms |
