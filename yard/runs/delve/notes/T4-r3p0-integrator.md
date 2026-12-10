# T4 r3 p0 integrator: notes

- Started 2026-12-10. Lane: yard-trunk-lanes/gameplay (branch yard/delve/T4, base b357c55c0). Scratch: yard-trunk-lanes/delve/scratch/T4/r3/p0/integrator.
- Late notes read: LN1 to LN66. T4's own: LN23, LN24, LN26, LN57, LN64; LN48/LN50 for names and starter.
- Read architect + 5 unit reports. All unit work is uncommitted in the lane. Join order: contract, course, work, value, pack, docs.
- Joined tree: tsc -p games/delve clean; `pnpm game --game delve` ok in 141.1 s (lock full under other runs: 8 of 8 held); 241 files, 4164 tests pass.
- Gate on the dirty tree: mechanic.contract pass (7), mechanic.scales pass (22), advisories pass.
- Checkpoints committed, one a unit: 3e8a50bda architect contract, 7d5dd5ff3 course, bbf921057 work, 69f02d3e2 value, 30cf27e6a pack, 993a8eb45 docs. Tree clean.
- Next: gate at clean head; first-minute soak under the lock; routes measure; answer T7-lamp-place and text half of T7-sleep-words.
- Gate at clean head 993a8eb45: contract pass (7), scales pass (22), advisories pass.
- First minute (fork fell-turn runner, 20 dev seeds, 1 lock slot): Hard 46.16% / 4.60% (700 fights, 2565 turns, free 3.18); first fight bare starter 66.15%; Tor bare starter 14/20; Regular 49.96% / 4.52%. Matches 13.13 (46.2%, 4.6%; 66.1%; 70%). No turn-1 win.
- Soaks (first-minute + game) under 2 slots: 8 of 8 pass.
- Answered T7-sleep-words. Left T7-lamp-place open: the shy half still says "On the meadow" (architect's condition not met); A1's.
- Routes measure running in background (--runs 0, seed 1, 2 workers), out in scratch/routes.
- Routes measure (seed 1, --runs 0, 2 workers, 93 s): Drive Home alone 2.12, filler 2.20, partners Cairn Cairn Prop 16.81, arranged; 1 arranged route; self-starting Fold, Light the Room, Struck Lode, Temper (A3's); Topple 1.43 no route. Same as 13.13. Out: scratch/routes/routes.md.
- Filed ask T4-tier-names (client/index.tsx glossary still says bare, slate, ..., salt-iron).
- Doc fix at the join: 16.3's trace row says the state is built by hand. Committed.
- Report written: results/T4/r3/p0/integrator.md. Late notes at last read: LN1 to LN66.
