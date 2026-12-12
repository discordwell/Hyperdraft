# A3 r1 p0 synthesis notes

- 2026-12-12 start. Lane: yard-trunk-lanes/gameplay. Scratch: yard-trunk-lanes/delve/scratch/A3/r1/p0/synthesis.
- Read late-notes LN1..LN166 (LN166 added after brief: run policy weights; fit after new card; Drive Home as pair; Temper taken 343/343).
- Next: judges, then drafts, then lane's content and plan.ts.
- Read 4 judges. Bold ranks d1>d2>cx, list B1..B15 (take whole). Sameness d1>d2>cx; clusters D1-1..20, D2-1..21, C-1..32; cross-draft name table s7; Heft->Rise.
  Buildable d2>d1>cx; engine facts E1..E14; ask list 2.4 (Block off foe, move foe, pause, FirstChoice 3/5, offer lean, run keepsakes, relic words, tick credit, fit with partner). True-text d2>cx>d1; rules T1..T16.
- Key conflict: B2 (Drive Home separate hits) vs buildable "Drive Home stays one hit". Bold list is taken whole -> B2 in.
- Key conflict: B1 Temper per 2 vs 1 as two arms; drafts halve.
- Read draft-1 whole: 95 cards, 6 archetypes (cairn, mason, smith, lamplight, lode, quarry/Cracks never falls), 54 keepsakes, starter as LN109 (6 kinds -> rarity starter). Base candidate for structure.
- Read draft-2 whole: 98 cards, 5 roads, Crumble decays, 3-of-5 seeds + offer lean (core asks), 52 keepsakes, Heft as status.
- Next: codex key sections (starter, reward cards, relics, readings table, footings), then lane state (plan.ts, kinds.ts, tuning).
- Read codex 1-422 (cards, relics, decks, readings table, examples, asks answer, engine). Take: readings table, tick lots, footings count, distinct-reward draw (B12), no 8-cap (B8), Staggered Stones, Leave a Gap, Spring the Lintel, Stone Annex, Bellows Chain, Dovetail Gauge.
- Next: lane state.
- Lane read at f364e58e6 (clean). Current pool: 22 kinds (kinds.ts), 15 ops, FeedKind cairn|wall, tuning cap 8, temperPer 2, temperSet fewer.
- Stage chain: synthesis -> contract (typed skeletons, split) -> authors -> integrator (measures, caps report, bold list item by item).
- Decisions forming: base d1 structure, 6 archetypes (quarry/Cracks never falls); B1..B15 whole; B2 Drive Home separate hits (over buildable); remove copy-rule (two Folds/Tempers add up) as cap per L125; 8-block cap out (ask harness for >8 faces + hand>10); statuses on classic ids (grit=Rise player? no: Heft->Rise via gainGrit), Cracks on bleeding id w/ never-falls; plan.ts: counts cards/relics/statuses/archetypes/roads, growth adds statuses+draw.
- Asks: answer T5-pool-copies, T5-p34-kind by design; leave T5-lightroom-want, T5-first-minute to integrator (measured).
- Pool decided (writing report now): 100 cards = cairn 12, mason 12, edge 11, lamplight 11, lode 15, quarry 10, neutral 29; 54 keepsakes; 5 statuses (Rise both sides, Ravenous, Cracks never falls, Undermined, Blinded).
- Caps removed: 8 blocks, hand 10, temperSet wait, one-Temper, one-Fold, flat numbers (Burst, False Dawn, statuses, Tailings), Hone one Work, leaf EDGES_A_WORK/WORKED_A_ROW, plays-per-turn 30 (lifted; back only for true infinite), once-a-fight on scalers (cut), narrow conditions.
- Client is in gameplay lanes (game.json) -> B8 layout is lane work, no harness ask.
- Asks to file: A3-block-strip, A3-move-foe, A3-seeds, A3-offer-lean, A3-run-keepsakes, A3-relic-words, A3-tick-credit, A3-fit-partner.
- Card list fixed (100: C39 U40 R21), keepsakes 54 (C17 U16 R9 B10 T2), shapes S1..S45 by family E1..E9. Writing plan.ts then report.
- plan.ts edited in lane (counts archetypes 6, roads 6, cards 100, relics 54, statuses 5; growth 7; archetypes +quarry). promises/story/scales tests pass (18), tsc clean, mechanic.contract pass (examined 9).
- Writing report now.
- Report written. Fixing: today's-ops count 18; keepsake hook counts (core 9, course 32, noise 8, run 5); cluster wording; Ore Sack -> d2's (D2-15); add D2-10/D2-15 rows; split conflicts (opLine out of table.tsx; standing.ts pieces moved; P-counts part); d1/d2 taken counts.
- Filed asks A3-block-strip, A3-move-foe, A3-seeds, A3-offer-lean, A3-run-keepsakes, A3-relic-words, A3-tick-credit, A3-fit-partner. Answered T5-pool-copies, T5-p34-kind. Left T5-lightroom-want, T5-first-minute for the integrator.
- Late notes reread before finishing: still 142 rows (LN1..LN166).
- Names checked against research.md 'Belongs to one game' (scratch belongs.txt): no hit but generic Hammer (Monster Train's Railforger's Hammer). Added to report s11.
- Next: StructuredOutput.
