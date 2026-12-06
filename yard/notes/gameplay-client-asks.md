# What the gameplay loop asks of the client

Each entry: the field, what it means, which screen needs it. The gameplay side made the contract change; the client is
the graphics loop's to change.

## BoardView.restHeals (tune-fit, 2026-12-05)

- **The field**: `BoardView.restHeals: number` on the board's view (`packages/core/src/observe.ts`).
- **What it means**: rule 110, the HP Rest would heal today: 30% of max HP rounded down, no more than is missing, 0 at
  full HP. It is there whether or not Rest may be taken today. Stepping Rest heals exactly this
  (`packages/protocol/test/truth/rest-heals.test.ts`); the heal after it is `obs.run.hp + restHeals`.
- **Which screen**: the board's REST tile (`packages/client/src/run/Board.tsx`, `OffDuty`): its `+N` and its tooltip
  ("Heal N, to H of M") read `board.restHeals` in place of `session.previewRest()`, so the page never steps the engine
  on a board frame (loops-verify gap 2). `previewRest` and `restHeal` in `shared/preview/preview.ts` then have no caller.
- The text game's board says it too: "Rest would heal N HP (rule 110)." while a day off is left.

## Rule 54's just in (tune-arrivals, 2026-12-06)

The owner (BRIEF 5.8): "when you defeat the current enemy and new enemies come in, they should not attack right away."
A person who comes in during your turn (a cleared room, a step's call, an elite's or boss's last wave again, any
arrival a card makes) is **just in**: he sits out the enemy turn that follows and shows at once his move for the enemy
turn after. People who come in at the end of an enemy turn (the tell's wave, the drain's rats, Call the Boys) are never
just in. `SCHEMA` is 10 (a save of 9 is refused, as with every shape change).

- **The fields**:
  - `EnemyView.justIn: boolean` (`packages/core/src/observe.ts`): this enemy will not act in the coming enemy turn.
    Its `intent` is its move in the enemy turn after, with the numbers that turn would land if nothing else changed.
  - `PlanActor.justIn: boolean` (`packages/core/src/plan.ts`), with `acts: false` and `hits: 0`; Incoming and the
    heart tag (`total`, `afterBlock`) leave it out.
  - The plan's arrivals (`actors` with `arrival !== null`, the enemies the end of your turn brings in) are now always
    just in: `acts` is false and `hits` 0; `intent` is their move for the turn after (null with `unknown` when it is a
    pick not yet rolled, rule 48). `PlanUnknown`'s `hiddenPick` is never given any more (nothing they do lands in the
    coming turn); it stays in the type until the client stops reading it, then the gameplay side removes it.
- **What the stage should draw**: under a just-in enemy, a small mark ("not this turn", `ui/glyph.just_in` in
  `notes/art-topup-2.md`; a stand-in glyph until it is painted) beside his intent chip, the chip drawn as a later move
  (dimmed or with a "next turn" tab), and no ghost hit toward Augie. Its tooltip: "Just in: he came in during your turn,
  so he does not act this turn. Next turn he does this." The figure's arrival motion ends with him standing, not
  swinging. On END TURN's plan, an arrival the spend brings in walks in from its waiting place or way in with the same
  mark, and adds nothing to the heart tag.
- **Which screens**: the combat screen's enemy row (`encounter/Enemies*`, the intent chips in `WayChips.tsx`), the plan
  preview (`encounter/plan.ts` and `WayChips.tsx`, whose arrival chip says "Comes in and acts this turn": now it comes in
  and waits), and `PlayerPlate.tsx`'s `hiddenPick` line, which no plan gives now.
- The text game says it on the enemy's line: "Goon 3: HP 18/18, Block 0; just in, does not act this turn (rule 54);
  next turn: intends Punch 7".

## A summoned person is lesser than whoever summons them (tune-summons, 2026-12-06)

The owner (BRIEF 5.10): "enemies spawning their equal-power-level enemies feels a little bit broken." No protocol type
changed (`SCHEMA` stays 10); the content did, in three places the screen draws.

- **Two new enemy types** in `content.enemies` (`packages/content-noir/src/act1/elites.ts`), each called in during the
  enemy turn by its elite (`summon`, rule 55), never in a case's own lineup but the School's last wave:
  - `bagman`, "Bagman" (role `minion`, 8 HP): Big Sal's Call the Boys brings him. Sap 3 (`how: "club"`), then Cover for
    Him: `gainBlock` 6 to the enemy on his left (`to: "left"` in the intent's block part; Sal, when Sal called him).
  - `greenhorn`, "Greenhorn" (role `minion`, 8 HP): the Professor's Class Is in Session brings him, and the School on
    Cable Street's last wave is two of them. Bump: 2 damage and 1 Exposed on you (`how: "fist"`), every turn.
  - **What the client needs**: a figure for each. Until `char.bagman.*` and `char.greenhorn.*` are painted
    (`notes/art-topup-2.md`), the cheapest stand-in is a derived enemy in `shared/assets/catalog.ts` `DERIVED_ENEMY`, as
    the Debtor wears the Mugger and the runner the Pickpocket: `bagman: "pickpocket"` (a thin man) and
    `greenhorn: "pickpocket"` (the Professor's newest dip). `assets/figures.ts` says a test fails while content has an
    enemy with no drawing there (`DRAWN_CHARACTERS`), so that test fails until the client adds them. The client
    compiles as it is (`pnpm game` compiled it).
- **The Nightbird's Whistle is a `call`**, not a summon: her intent's part is `{ part: "call", arrivals }` (the same part a
  step's on-fill shows), naming Night Court's next wave, Leon Hatch (a Mack, cast "Leon Hatch"). `chips.ts` already draws
  `call` like `arrives`. The wave it brings comes in **during the enemy turn** (`waveIn` with `why: "called"`, from the
  Nightbird's act): until now a `called` wave only came in during your turn (a step's on-fill). He has no waiting spot:
  he walks in from the right edge as an arrival in the enemy turn does, and is not just in (he first acts in the next
  enemy turn, rule 54's second clause). If the Nightbird is down first, Leon comes in when the room is cleared (rule
  180), just in. Which screens: the enemy row's arrival in the enemy turn replay (`stage/` arrivals by `waveIn`), and her
  intent chip on turn 1.
- **Big Sal's office holds five** now (the Goon at the door, Sal, his Bagman, the collectors' Goon and Mugger): lint 20's
  largest row went from 4 to 5; Augie's spots are left of a row of five (content-noir lint 20 holds them).
