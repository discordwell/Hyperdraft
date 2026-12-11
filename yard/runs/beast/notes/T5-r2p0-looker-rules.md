# T5 r2 p0 looker-rules: notes

- Read late notes LN6..LN40 at start (2026-12-11). Lane: yard-trunk-lanes/harness (branch yard/beast/T5). Scratch: yard-trunk-lanes/beast/scratch/T5/r2/p0/looker-rules.
- Read the rules (synthesis 1-10), the pen and dare modules, content, plan. Probes in scratch.
- FOUND A (worst 4): High Ceiling + a pen with 0 bars holds everything forever: no rattle (min(0,..)=0 so chalked 0), so "walked" never fires; boss never acts. scratch ceiling.ts, ceiling-real.ts (real pack, boss fight, 8 turns, health 70 throughout).
- FOUND B (worst 2): Crowd Pleaser's Fright is a dealHit, not the pen's: Fright past nerve is not panic (LN36). scratch pleaser.ts.
- Late notes re-read at this append: LN6..LN40, no new rows.
- Promise 13 (first hand holds quiet Block) holds on 200 seeds x 3 decks (opening.ts).
- LN37 (1) re-read at this head (quiet-vs-plain.ts, 20 dev seeds, plays-everything): quiet17 120/160 Act 2 fights vs plain17 18/160; quiet24 91/160 Act 3 vs plain24 45/160; acts 0/20 for all. Rules still have no top on bars / nothing takes a bar from an empty pen. FOUND C (worst 3).
- Synthesis (decided rules) still says burst calms to half nerve (2.1 l.105, 2.4 step 3, 19.2 promise 4 l.1524) vs plan/pack stays. FOUND D (worst 1).
- Rule 6 says Nan turns prize money into cards and trophies; economy.fence.relics 0, relicPrice unused. Cause candidate for O9 unspent gold (LN81). FOUND E (worst 2).
- Promise 9 "never on an empty pen" vs Tally Stick chalking on the next (empty) door. FOUND F (worst 1).
- Strength lab (hq-check): I Bet I Can worth -0.2 starter, -4.6 drafts; noise cards below median in drafts. LN79 candidate.
- Tally probe (tally.ts, reference, Act 1 eight fights, 10 dev seeds): starter 0 bursts; + Tally 45, + Read Me 71, + Duck 41 bursts. Not Tally's: any 11th card. Trace (burst-trace.ts): The Drains, the pen bursts at every press 13-15 turns running until he dies.
- burst-loop.ts (stays vs half, starter +0/Duck/Read Me/Put Up Bars, 10 dev seeds): stays: fights bursting twice running 0/1/3/0 of 80, every one lost while bursting (longest run 13); half: 0 twice running, longest 1. FOUND G (worst 3): stays makes a room whose total push at nerve exceeds one turn's best bars uncatchable (they run straight back in each press; bars reset to 0 each burst; each loud bar card adds panic). Falsifies the closure's "a turn can win the burst back at the next press". The fork's populations (decks of 17) miss the early-run decks.
- Megaphone order probe (order.ts): reference plays Surprise! first, Megaphone last; arguable (avoids overshooting the moth). Not a finding.
- Late notes re-read: LN6..LN40, no new rows.
- Report written: results/T5/r2/p0/looker-rules.md (findings 1-7, one band item open). Late notes re-read before finishing: LN6..LN40, no new rows. Done.
