# A3 r1 p0 judge-buildable: notes

- Lane: the gameplay lane printed by `pnpm yard stage where A3 --game beast` (its folder is named harness). Head be1a998f6.
- Late notes read in full at start (rows LN6 .. LN416, S1-Q1, S1-Q2). Rows placed A3: LN30, LN176, LN183, LN247, LN256, LN364.
- Task: rank draft-1, draft-2, draft-codex by the buildable lens; list effects the engine cannot express (with the op needed) and cards no test could prove.

## Engine facts read (lane head be1a998f6)
- core MechOp n is an Amount; cage KindOp (cards.ts) takes numbers only, and only cage ev, block, topdeck, bet.
- core Count words ignore the game's Words: "card Exhausted this encounter", "enemy on the board".
- core keywords exhaust, both, pocket exist; pocket keeps an unplayed card in hand at turn end.
- core FirstChoice.draw samples cards only; relics listed are all offered.
- core economy fields: offerSize, studyUpgrades, leadLifespan, offDutyPerAct, healAfterCase. No rest heal, removal price, card price, offer tier.
- core rarePity exists; reward card tier rare exists.
- core statuses: ticks never/sideEnd/afterHurt; no per-hit tick.
- core passive slot has no mech op; trophies are read by the cage by id (TrophyKey) with relicWorth formulas.
- cage port: loseNerve (card source or none), restoreNerve, cage, count (n>0 only), corner, star (cap 1), hesitate, draw, block, hurt, health, row, emit. No money, no heal, no hand moves.
- cage turnStart hook runs before the turn's draw; the port there has no card, so Fright it lands has no source.
- turn search answers exhaustFromHand by exhausting junk and cards worth less than nothing only.
- fire census: a module-read trophy counts as fired when held; boss trophies are never offered in the one-act pack (acts: [ACT]); plan has no unfired list.
- cards.words band 40 words a card; text.rule-sentence 45 (advisory). Dare bet clause about 23 words.
- brief: a change to the plan's promises or a module's members is a step back to T3.

## Verdicts so far (read of the three drafts)
- Rank: draft-1, draft-2, draft-codex.
- draft-1: 31 new cage words + 6 core needs, mostly flagged right. Wrong: Nan's draw of three called in-module (it is core). Amount readers print core's nouns. Triple Dare about 79 words. Giveaway unplayable by the search's exhaust policy (draft says so). Counting Gloves rides the Counted chip.
- draft-2: 43 new cage words. Creeped Out tick sourceless (LN115, strength), no leaf term, promise 3 reworded while the draft says no step back. Bookmark, Tea Cosy, Golden Mic's price, Haunted Camera's price not expressible as written. Stadium Speakers takes Duck's calm (LN153).
- draft-codex: mounts as card instances, Burn/put-back branches, cage-state conditions written as core ifs, shop fields, per-bet terms, nine new promises: most core work; rewrites built cards (noise credit, Rattle, Scaffolding, Peer Pressure).
- All: boss trophies never offered in a one-act pack, so the fire census reads them unheld unless plan gains unfired; each module-read trophy passes the census by being held, so only its own test proves it.

## Finished
- Report written: run/results/A3/r1/p0/judge-buildable.md. Line references checked against the drafts.
- Late notes read again at the end: 131 rows, none added since the start.
- No ask filed, T5-second-route left open for the seat that builds; no file in the lane changed.
