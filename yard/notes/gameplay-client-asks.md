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
just in. `SCHEMA` is 11 on the trunk (10 on the gameplay branch; a save of another shape is refused).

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

## Rule 76's kept Exposed, and SCHEMA 11 (tune-cards, 2026-12-06)

The owner (BRIEF 5.8): "the giving one, Expose, that ends after the turn ends, is fairly weak." An enemy keeps its
Exposed the first time the enemies' statuses drop after you put Exposed on it (rule 76), so Rough Up's 1 Exposed covers
this turn and the next. `SCHEMA` is 11 (a save of 10 is refused).

- **The field**: `EnemyView.exposedFresh: boolean` (`packages/core/src/observe.ts`): you put Exposed on this enemy
  since the enemies' statuses last dropped, so its Exposed loses no stack at the end of the coming enemy turn.
- **What it means on screen**: the enemy's Exposed chip carries a small mark while this is true, and its tooltip says
  "Lasts through your next turn (rule 76)". The plan and Incoming already count it (the forecast plays the real drop).
- **Which screen**: the combat screen's enemy status chips and their tooltips. The text game prints it beside the
  enemy: "Exposed 1 (none lost this enemy turn, rule 76)".
- The status note for Shaken now reads "a third less" (rule 75), and for Exposed it says the kept stack.
- Card types changed: Twist the Knife and Jimmy are Attacks now (their frames read `type`). Six cards are new and six
  left the pool (art lines in `art-topup-2.md`, tune-cards).

## A card's rarity on every face, and optional steps that always pay (tune-cards, 2026-12-06)

- **`CardFaceView.rarity`** (`packages/core/src/observe.ts`): `"starter" | "common" | "uncommon" | "rare" | "special"`
  on every card face the observation shows (the hand, the deck list, the piles, card rewards and the Fence). The owner,
  BRIEF 5.14: "card rarity should have a visual indication." The mark itself (a border, or Spire's banner and trim) is the
  client branch's; this field is what it reads, so the client no longer looks rarity up by card id.
- **Optional steps' rewards** (rules 41-43; BRIEF 5.14: every optional step pays something small, its flag kept beside
  it): `OptionalStepView.rewardParts` may now hold a reward part and a flag part together: Pocket the cufflink gives 10
  gold and sets *cufflink*; Learn the marks gives a card (a `reward` part whose grant is `{ grant: "card", tier:
  "normal" }`, a second card reward when the case closes) and sets *tuesday_taught*; Copy it into the notebook heals 3
  and sets *mark_copied*. The band should draw each part (the coin and "+10", a card glyph for the extra card, the heart
  and "+3", then the clue). The printed sentence speaks about the step: "gives 10 gold and sets *cufflink*", "heals 4".
- **Rule 101** heals all your missing HP after the Act 1 boss (Hard 90%, rule 133): the boss's reward screen shows the
  heal as it now is.

## Named tunings: loose and extra loose (tune-extra-loose, 2026-12-07)

The owner, BRIEF 5.11: "I want you to make a mode where you take that and then you go a bit further ... let me play
both the loose and the extra loose ones." One source tree carries two named tunings of the noir game: **loose** (the
content as written, the default) and **extra loose** (numbers set on top of it; the wiki's Tunings page lists every
one). A run is started under one and keeps it. No protocol type broke and `SCHEMA` stays 11.

- **Starting a run under a tuning** (the new-run action): `newRun(game, { seed, difficulty, tuning: "extra-loose" })`
  (`RunSetup.tuning`, `packages/core/src/run/new-run.ts`). The state then plays on `gameForRun(noir, state.run)` (core
  `tunings.ts`), which is `withNamedTuning(noir, "extra-loose")`: the client's Session should keep that game, not
  `noir`, for every `step`, `observe` and `legalActions` of the run. A loaded save picks its game the same way:
  `gameForRun(noir, save.state.run)`; `RunState.tuning` is absent for loose, so every loose save already on disk loads
  as before. The save envelope's `contentHash` must then be read against that game's content
  (`contentHash(gameForRun(noir, state.run).content)`), since each tuning has its own hash.
- **A build per tuning, or a choice on the new-run screen** (the client branch picks one or both):
  - a build default: `VITE_YARD_TUNING=extra-loose` at build time (as `VITE_YARD_HOME` is read in `run/Title.tsx`)
    names the tuning `store.newRun` passes when the player does not choose; unset, loose;
  - a choice: the new-run screen (`run/NewRun.tsx`) shows the tunings as `noir.tunings.list` gives them (each has
    `name`, `title` and a one-sentence `about`), loose first, beside Regular and Hard; `store.newRun(difficulty,
    { tuning })` passes the choice to `Session.newRun`, and "Play again" on the Over screen keeps the run's tuning.
- **The tuning's name on the top bar**: `RunView.tuning: { name, title, isDefault } | null` on every observation
  (`packages/core/src/observe.ts`). The run bar (`shared/ui/RunBar.tsx`) shows `title` ("Extra loose") beside the
  difficulty; it may leave loose unmarked (`isDefault`), as the text game does ("Act 1, day 3 (hard, extra loose)").
- Frames for the graphics loop: `pnpm game:frames --tuning extra-loose` writes `loops/frames.extra-loose.jsonl`;
  `loops/frames.jsonl` stays loose's.
- Extra loose changes card numbers and some costs and rarities, never a card's art, name or type, so no new picture is
  needed for it.

## A pass by fighting that sets a flag says so (act1-tuned, 2026-12-07)

- **The field**: `IfClearedView.text` (`packages/core/src/observe.ts`), no type change. When `then` is `"passed"` and
  the case's close sets a flag only when it is passed by fighting, the text now ends ", which sets *ragman_warned* (The
  Ragman was warned)". Today only Sorkin Writes Everything Down does (ruling 18: passed by fighting, the Ragman hears of
  it and the boss becomes the Roofs).
- **What it means on screen**: the fist (rule 181's "beat the N standing to pass the case") and the aim preview of a
  blow that clears the room should show it beside the rival's meter, so a player who fights Sorkin's room through knows
  the boss changes. break-bleed lost 30 HP to the Roofs without a word on any screen.
- The text game says it on the room's line: "Clear the room and the case is passed, which sets *ragman_warned* (The
  Ragman was warned) (rule 181)."

## Teeth (2026-12-07)

The owner, BRIEF 5.10 and 5.11: a fight that can be outlasted for ever is the conservative play winning, and a strong
deck takes more risk and gains more power. Act 1's boss now asks more the longer he stands, and an elite pays a take of
rares. No protocol type broke; one field was added (`LeadPay.rares`); `SCHEMA` stays 11. The design and its numbers:
`notes/teeth-design.md`, `notes/teeth.notes.md`.

- **The loft's countdown and interest** (`EncounterView.scene.intent`, every boss case: the Ledger Cage, Sorkin's
  Vault, the Roofs). Turns 1 to 5 show `text` "Interest due in 5" down to "Interest due in 1" (`action`
  `interest_due_5` ... `interest_due_1`), with `parts: []` and `nothing: null`: a tell, not a move that fails. From
  turn 6 on, every turn: "Interest: the Ragman gains 1 Grit" (extra loose: 2), `parts: [{ part: "status", status:
  "grit", stacks: 1, on: "enemies" }]`. The combat screen draws the Scene's chip as it does for the drain and the fire:
  the countdown as a clock with its number (the number is the last word of `text`), the interest as a Grit glyph and
  "+1" pointing at the Ragman (the only enemy it lands on). The loft has no `scene.at`: its three cases use three
  pictures, and the interest lands on him, so the chip stands at his figure or at the Scene's default spot. His Grit
  chip and every intent number then climb by 1 a turn (already drawn).
- **Every Scene's empty action now shows by name** (rule 49: a Scene shows an intent every turn; core
  `engine/forecast.ts`). Besides the countdown, two Act 1 Scenes have one: the Crowd's "Bets" (Two Drunks Swinging,
  every other turn) and the Coal Chute's "Scratching" (once the chute is blocked). Each comes with `parts: []` and
  `nothing: null`; draw the name on the Scene's chip with no number, never greyed as "does nothing now".
- **The Ragman's pattern on hover and in the wiki** (BRIEF 5.15's listing, read from content as for every enemy): one
  round behind his Debtors (Open the Ledger, Hooked Pole, Foreclose, Call in a Debt), then Hooked Pole, Hooked Pole,
  Count It Twice, repeating; Read the debts inside his first round ends it at once. The sentence the wiki builds is the
  one to show; it is longer than before.
- **The elite's lead says the take** (`LeadView.pays[].rares: number`, added, and `LeadView.reward`): an Act 1 elite's
  lead now reads "30 gold, a relic, a card and a rare card" (soured: "30 gold, a relic and a rare card"). The lead card
  (`run/LeadCard.tsx`, `lead-pays`) draws one more card icon per `rares`, with the rarity mark the cards already carry
  (`CardFaceView.rarity`) and a tip such as "Its take: a choice of 3 rares".
- **The take's reward screen** (`RewardView`, no change): closing an Act 1 elite's case now opens three choices in
  order: its relic (`eliteRelic`, one of 2), its card (`card`, elite odds), then the take (`card`, three rares, may be
  skipped). The third is the boss's rare screen in shape; title it by the case the run just closed ("Big Sal's take",
  "The Peacoat's take", "The Professor's take"), which the client knows from the encounter it left.
- **Rule 90's sentence** (the scry branch owns rules 85 to 90; carry these two across when the branches join): the
  rule gains "Any other scry still counts as a scry, even when it reveals no card.", and `core/src/engine/scry.ts`
  `beginScry` fires the `scried` hook before returning when no card is left to reveal (`if (card === null) {
  fireHook(es, { on: "scried" }); return; }`). Nothing new on screen: Dead to Rights, Field Glasses and the other
  "whenever you scry" cards now pay on an empty scry, as their text says.
