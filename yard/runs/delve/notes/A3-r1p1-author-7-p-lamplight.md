# A3 r1 p1 author-7-p-lamplight (P-lamplight) notes

Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay
Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/A3/r1/p1/author-7-p-lamplight
My paths: content/pool/lamplight.ts, mechanics/course/ops/lights.ts, client/ops/lights.tsx, test/pool/lamplight.test.ts

## Log
- start: read worker.md, brief, contract report, late notes LN1..LN168 (last row LN168), synthesis 8.4, referee R2 and findings.
- built: ops/lights.ts (spread sets w.spread on the next block; reveal calls port.reveal + emits revealed; lightPort marks course state `revealed: true` for the fight; exported `revealed(c)` for intentHidden, index.ts is P-rules's -> integrator wires it); client/ops/lights.tsx lines; content/pool/lamplight.ts all 11 cards (Light the Room as B3: stands, light + tierPer(right, light, rise, from 2), spike grows 0). False Dawn sized 2M.
- decision: Night Eyes' reveal lasts the fight (the Work fires at turn's end, so "this turn" shows nothing a player can use).
- test/pool/lamplight.test.ts: 3 pass. tsc: two errors in P-rules's files (content/index.ts DRAW_PER_FOUND, index.ts freeOf), none in mine.
- late notes re-read at this append: last row LN168.
- P-counts landed: its light count holds Light the Room itself (a light), so Light the Room's `from` is 3 (rise(L-1), L the other lights: 0 others/1 other -> 0, 2 -> 1 tier, 5 -> 10). Mirror doubles LtR's own count too (count (L+1)*2^k, tiers rise(count-2)); test pinned to that.
- tests: 17 pass, 3 wait on P-quarry (status, statusPer) and P-neutral (drawNext).
- words: Light the Room 68 words at tier 1 (cards.words 40): 9 are "Stays on its block..." + 23 the light's sentence + ring (P-roads words.ts; T1 keyword move), 25 the tierPer words (P-counts).
- look-alike: client/table.tsx lookOfData/windowGlyph draw every non-spike light as "lamp" (Moonstone, Lamp Niche, Waymark stay; Lampstone, Glowworm leave) -> P-roads/integrator.
- all ops built now (P-quarry, P-neutral ops landed; P-neutral cards not yet written, so Spit is not in the pack). My tests: 20 of 21 pass; the 21st is the intentHidden join (index.ts must read `revealed`), red by design.
- checks in lane: engine.text-from-data pass (137), engine.player-text-words pass (504), content.owner-numbers pass; mechanic.contract threw on P-neutral's drawPer words (since built).
- measure: scratch measure/run.sh (best deck as starting deck, --content starterDeck) and grown.sh (starter + scaler, --prefer road cards); measuring player flags from ladder.ts measuringRung; ~0.7-2.5 s a run. --omit delve_temper on every arm while value.ts throws "tier 1.75" on a standing Temper (P-roads WIP).
- smoke: lamplight best deck from fight 1 lost both of 2 runs in act 1.
- late notes re-read: last row LN168.
- measures (100 whole Hard runs each, dev seeds 0-99, measuring player, Temper never taken): bare starter 19; lamplight best deck B3 36 (27-46); cairn best deck 100 (96-100); grown arms (starter + scaler, --prefer road cards) lamp 3, cairn 10 (dilution; not used).
- probes (scratch copies): beside (reach joins: a thing beside reaches every block) 49, paired +24/-11, 3 stalled; B3 + lamplight leaf term 59 (+33/-10), LtR laid 87% of held turns (was 42%), Lampstone 30% (was 10%), 4 stalled; beside + term 72 (+18/-5 vs B3+term), 1 stalled.
- decision: LN167 R2 -> Light the Room takes the other way (beside: true). Joins for the integrator in scratch joins.patch (work.ts reach, index.ts intentHidden, value.ts lamplight term). My tests 20/22 in lane, 22/22 with joins on probe3.
- Night Eyes laid 0% of held turns in every arm: the leaf does not price `revealed` (value.ts; P-roads) -> fire census will list it as no player chooses it.
- running: smith best deck with/without LtR + 2 lights on probe3 (with value.ts Temper floor fix).
- report written: run/results/A3/r1/p1/author-7-p-lamplight.md. Late notes at the last read: 144 rows, LN1 to LN168.
