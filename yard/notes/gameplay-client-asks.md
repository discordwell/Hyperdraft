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

## Withdrawn: the Bagman, the Greenhorn and the Nightbird's call (tune-summons, 2026-12-06)

The ask e999d9f6 wrote here (two new enemy types, `bagman` and `greenhorn`, and the Nightbird's Whistle as a `call`) is
withdrawn: the owner corrected the step (BRIEF 5.13: "Honestly being able to call in one guy is fine"). Neither enemy
exists any more, Big Sal calls a Goon and the Professor a Pickpocket again, and the Nightbird's Whistle is a summon of
one Mack (Leon Hatch) as before, which the client already draws. No protocol type changed (`SCHEMA` stays 10). A
`DERIVED_ENEMY` stand-in or a `DRAWN_CHARACTERS` entry added for `bagman` or `greenhorn` can go.
