# T5 r3 p0 looker-screen: notes

- 2026-12-09: started. Lane: yard-trunk-lanes/gameplay at a56a87e94 (T5 r2 checkpoint), tree clean. Late notes read: LN1..LN32.
- Lens: the screen at every size of the size grid. Round 2's look (S1..S15) found no drawn delve screen; check again whether game.json names a client now.
- Confirmed: still no client (facts.ts: "delve has no client"). Size grid not walkable; the screen is the text game again.
- Hand session s1 (Hard 1000283) and r1 (Regular 1000290), Wolves at the Fold, bare starter. Careless row (Pick 1, Wall 2, Lamp 3, Swing 4): snap narrated "You take 6." with no foe or cause; shy narrated "A night thing shies..." without which; the wolf's own move is named "Snap 4x2" beside "snaps back 6" (two snaps). Ordered row (Cairn, Wall, Pick, Drive Home) killed wolf 1: "takes 8", "takes 32", no card named.
- walk.ts (scratchpad walk/) plays t2 runs and writes every screen + narration. out2: 20 Hard (dev i=60..79) + 20 Regular (i=80..99): all lost in Act 2 (one reached Act 3) - O2, A2's.
- Hand line "Mattock+ #3: Hit 18" vs action "Work: Mattock++ #3 on 2" on one screen (tier names disagree). Forge silent below 3 ore (no line says it exists). Late notes re-read: LN1..LN32, no new rows.
- Moved scratch work to scratchpad/t5r3-looker-screen/ (s1 vanished from the shared scratchpad; another agent's folder names collide).
- Controls (fresh state each): card not in hand -> "unknown command" (S15a, LN32 (3)); "on 0" -> unknown command; out-of-order typing is sorted and accepted; lowercase accepted; "+" marks ignored by the parser; overlaps/past-end/taken answered with reasons.
- S1 repro at a56a87e9: 1000185 now loses in Act 1, 1000199 still capped (Act 2 Salt-Eels, Fold/Temper/Lamp/Light the Room/Struck Lode fill 5 blocks; Set a Prop and Topple in hand need a free block). NEW way in: Hard Ice Cave (Act 1 elite) with the bare starter: Cairn + wall + Breath of Rime on 3,4 -> only "Work an empty course" for 1-3 turns running, in 5 of 20 Hard runs (1000423, 479, 493, 507, 535).
- First minute, Regular 1000290, one opening hand, five orders: HP after turn 1 70 / 52 / 64 / 58 / 50. The difference is the snaps ("You take 6.", no foe named) and the Cairn's tier (number never on screen). forecast.ts records fires and tiers only: no hit sizes, snaps, shies.
- Drive Home's text "each card fired" vs work.ts counting each fire (twice-fired counts twice).
- Hall: "Foes: X (front, in the dark)" under the glare (105 screens). S9 still (81 screens). S11 still. S14 still. "The choice stays open" at the boss reward, then straight into the next act's fight.
- Late notes re-read: LN1..LN32, nothing new.
- Report written: run/results/T5/r3/p0/looker-screen.md (S1 rime case, S3, S16..S23, still-present S5 S9 S10 S11 S15 Rubble S6 S14). Final late-notes read: LN1..LN32, nothing new. Lane still clean at a56a87e94.
