# A3 r1 p0 referee notes

- start 2026-12-12. Lane: yard-trunk-lanes/gameplay. Scratch: yard-trunk-lanes/delve/scratch/A3/r1/p0/referee.
- Late notes at first read: LN1..LN164 plus LN166 (143 rows). A3-placed: LN30 LN44 LN51 LN58 LN63 LN113 LN135 LN136 LN143 LN144 LN138 LN145 LN140 LN146 LN147 LN149 LN150 LN159 LN166.
- Pool = synthesis.md (unbuilt design; plan.ts in lane modified by synthesis, uncommitted). Read synthesis whole.
- Counts verified by parse (scratch cards.tsv): 100 cards (C39/U40/R21; cairn12 mason12 edge11 lamp11 lode15 quarry10 neutral29), 54 keepsakes (C17 U16 R9 B10 T2), 5 statuses, 6 archetypes/roads, 4 spikes. plan.ts matches. 12.1 by-kind 8+4+21+67=100 ok.
- Bold list read (judge-bold s3 B1-B15). Synthesis removed copy rule for Fold/Temper entirely (caps 4,5) where bold said keep default + B11 keepsake lifts it; Mason's Plumb reworded. Candidate cap misses: flat pers that read no tier (Brittle Ground Cracks 1/hit vs cap 6 claim; Hold the Split 1/Crack; Shatter x2; Set Aside keep 2; Second Wind 2; Hush 3; Ore Cart 1; Lucky Find 1); bounded variety counts (Tinker's Kit/Box, Every Weak Spot <=5); doubler stacking unspecified (Mirror Stone, Mother Lode). Lode count fed by starter Picks (synthesis defers conditionally).
- kinds.ts read: Pick = edge digs1 hit(front,M). Keld's Heirloom = same + forgeStep 2 -> a Pick once numbers removed (finding). Chisel = hit(farthest,M)+tier(next,1). Set a Prop as built usedUp widen 1; synthesis adds noise(1) against bold 4.2 "price only once B8 lands".
- Asks: T5-pool-copies, T5-p34-kind closed by synthesis (design + untested theory); T5-first-minute, T5-lightroom-want open (integrator).
- Title "The King Below"; hook: king under the ground sends things up every night. No pool name holds king/below/house; "Night" in Night Eyes, Night's Bargain (theme word). ids not chosen yet.
- Structure: no strict dup inside the 100 (scratch structure.txt). Near pairs (only counted noun differs): Pen Them In/Bright as Noon, Hold the Split/Brace the Door, Capstone/Tinker's Kit. Keld's Heirloom = Pick + forgeStep number.
- Promise gaps vs 12.4: promise 32 (second adds more) false for lode's linear Burst; promise 4 ("gains a tier lasts this Work") vs Hone kept for the fight. Check tests.
- T5-lightroom-want: integrator test "edge deck beside two Picks" reads zero by design (edge best deck has no lights; L<=1 -> nothing).
- Decks 10.3 verified (scratch): counts match, all cards/keepsakes exist, starter kept+removed add up (bench gives extra walls/lamps). Removals 4-7 a deck vs door price base 75 step 25.
- plan tests in lane pass (18). art.coverage least reads plan cards+relics (G3+, fine once built).
- Findings drafted: B9 status-by-M clause not taken on 8 cards (cap 6 claims it); Keld's Heirloom=Pick; promise 32 false for lode, promise 4 vs Hone; lode count starter-fed + one decision (LN137); lightroom-want smith test reads zero by design; LN30 items unnamed; caps unlisted (bounded variety counts, Hold the Split flat, doubler stacking, tier lifters flat); Set a Prop ring vs bold 4.2; Mallet price weak; card words for new faces; LN166(4) missing; plan counts include ask-waiting items.
- Writing report next.
- Report written: results/A3/r1/p0/referee.md. Corrected LN30 row: night things now marked (client/fight.tsx), firstMoveShown true. Late notes at final read: 142 rows, LN1..LN166, none new.
