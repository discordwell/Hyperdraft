# T4 r1 p0 unit-11-hunts notes

Unit `hunts`: `content/{foes,fights,kit}.ts`, `test/hunts.test.ts` in the gameplay lane.

- Started. Read worker.md, the brief and the architect's report.
- Wrote `content/foes.ts` (26 foes: hunters from the T3 sim's case table, hp x0.8; kin 6 kinds; one squid 2/2 [Eat 2, Strike 2, Guard]), `content/fights.ts` (20 cases: story titles, family marks, deeds together+untouched, a1-shark +crowd, boss-2 untouched only, boss-3 fall 20 + kit), `content/kit.ts` (7 pieces as special-rarity cards, KIT_BODIES 9 in all). tsc clean.
- Found: fall-run's KIT_FINDS keys `a3-flashes` (the story's "The Pack, Freezing"), which is not among the 20 FIGHTS: the late deserter is never found in the pack. initFall joins one body per piece (kit of nine needs KIT_BODIES). Kit joins fire no `joins` trigger.
- Wrote `test/hunts.test.ts` (14 tests, all pass, under 1 s): ids match keys.ts, `fall.check` clean, each fight opens with its hunter's health, kin and fall, three turns of each fight play, the shark as section 9, Carmine on the whale's 20 with the ring showing Eat 2 and the kit standing, kit pieces named as the story, never offered, nine bodies.
- Probe (scratch): every fight's first four turns play; Calls add kin, Broadbill Grows, the long arms' At glow misses on a dark floor, the ring eats the whale 20 to 12 on turn 1. The kit's firefly squid dazzles nothing (kit joins fire no trigger).
- Names: 12 new names searched in a scratch copy of the research folder; Loosejaw renamed Stoplight Loosejaw (a children's sea-monster book is "Loosejaw the Nightmare Fish"). Rows judged there; the lane's names file is not mine.
- `pnpm yard check --stage T4 --game pelagic` (the pack now imports my files): 9 pass, mechanic.contract fails on the pool's 10 keepsakes only (not mine); content.card-words reads the kit's faces and passes.
- Late notes re-read: 85 rows, LN2001 to LN2085, unchanged.
