# T5 r3 p0 looker-first-timer: notes

- Started 2026-12-09 11:08 UTC. Late notes read: LN1..LN32. Lane: yard-trunk-lanes/gameplay.
- LN32 sets this round's look: read the new first minute as a first-timer (Wolves at the Fold, bare starter); say whether the order the fight asks for can be seen before it is paid for. Routed items (LN27..LN31) go in `left`.
- Lane read at a56a87e94 (checkpoint T5 r2), clean tree. Bare starter on Hard: Pick x2, Mattock, Chisel, Swing Through, Read the Grain, Cairn, Drive Home, Drystone Wall, Lampstone, Rubble (11).
## Run 1004903 (dev index 700), Hard. Session: notes/T5-r3p0-looker-first-timer/run-1004903/
- [0] first hand: Cairn, Lampstone, Mattock, Chisel, Swing Through, Drive Home. NO WALL: the fight's "wall before the hits" cannot be laid on this seed.
- Scratch copies (scratchpad alt/a,c,d,e,f) of turn 1: a Cairn1 Lamp2 Swing3 DH4 -> won T1 70/70 (DH 32 then 40). c Cairn1 Swing2 DH3 Lamp4 -> won T1 70/70. d Swing1 DH2 Cairn3 Lamp4 -> 56/70, no shy (lamp after front died). f Chisel1 Swing2 DH3 Lamp4 -> 50/70, two snaps "You take 6." unnamed. e Cairn Swing Mattock(face) -> dug 4, 62/70.
- Tier hidden: DH read as 5+5/fire would be 20 and 25; it hit 32 and 40 (M=8 at one tier). Rule course.tier and light.fell-shy reach no screen. Snap narrated "You take 6." with no foe, no "snaps".
- [1] played row a: won turn 1, 70/70. [3]-[6] Three Wolves: Wall1 Cairn2 Swing3 DH4 killed two on T1 (32, 40); Mattock dug 4; won T3 at 70/70. Wolf intent "Snap 6x2" collides with "snaps back 6". "Starving Wolf: Starving Wolf 1 has 2 Rise." line repeats the name.
- [6] forge after a dig: the forge's faces show what a tier is worth (DH bluesilver "Hit 8, and 8 more") - the only place a tier's size is printed; in the first fight it is hidden. "Drive Home+ is upgraded" names no metal; slate and bluesilver both print "+".
- Refusals (scratch copy): card not in hand ("Work: Mattock on 1", "Chisel #4"), and "on 0" -> "unknown command" with no reason (LN32 (3) last item, still open). Taken block, past the course, laid twice -> reasons given. Swing Through on the last block accepted silently.
- [9]-[13] Stones Get Up: won T4 at 70/70 (noise wolf arrived). [16]-[17] Ice Cave elite (86 HP): Wall1 Cairn2 Chisel3 DH4 -> DH 96, won turn 1 at 70/70.
- First hands, 13 Hard dev seeds (1004903..1004987): wall in 7/13; no wall in 6/13 (Cairn+Lampstone pair): then "a wall before the hits" cannot be laid. Swing+DH (turn-1 win at 0 cost) in 2/13.
- [19]-[21] Woken Bear won T2 at 70/70. [24]-[29] Great Tor (boss, 143): no wall in the first hand, took one Slam 18; won T5 at 68/70 (boss fell on T4, the fight ran on for a wolf). Act 1 ended 68/70. [31] Act 2 opens (Salt-Eels).
- Scratch first fights, first-timer rows: Lampstone before the killing blow -> dark wolf shies, 70/70 (a, g3, g4, h2, h3, h6); Lampstone after it -> no shy, the wolf bites 8 (h1 62/70, d 56/70). The 8 HP turns on a rule no screen shows (light.fell-shy).
- Noise line "o.." while the log said level 2 at the boss; "Something stirs" at the boss's turn 1 before any dig (carry unstated).
- Batter: "A wall took 26." beside "13 taken by your walls" for one hit.
- Late notes re-read 11:40 UTC: LN1..LN32, no new rows.
- Forecast probe (scratchpad probe/fc.ts, the module's own forecast() on seed 1004910's first hand): row 7@0,10@1,5@2,8@3 (won T1, 70/70) and row 5@0,8@1,7@2,10@3 (56/70) both print only {block, card, tier, fire#}; no hit, kill, snap or shy. Swing alone on block 3 prints its own fire and nothing for the empty next block. So the forecast as built cannot show the order's worth.
- After a forge the hand says "Drive Home+ #8" and the action list "Drive Home++ #8" (core observe endTurnNames -> cardOnScreen(tier) vs protocol's upgraded "+").
- Replay of run-1004903: 31 lines, every hash matches. Lane still clean at a56a87e94. Late notes LN1..LN32, no new rows. Writing the report.
- Clean same-hand pair, seed 1004910: k1 Cairn1 Lamp2 DH3 Pick4 -> shy, 70/70; k2 Cairn1 DH2 Lamp3 Pick4 -> no shy, bite 8, 62/70. Report corrected to cite it. Final late-notes read: LN1..LN32. Lane untouched (clean, a56a87e94). Finishing.
