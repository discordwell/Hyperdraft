# T5 r4 p0: fixer

Stage T5 (probes) of `delve`, round 4, the stage's last round (LN35). I fixed every finding of the three lookers that
is in this lane's paths, at its cause. Each real defect has a regression test that fails without its fix. The
chassis's text, which is shared with the first game's pinned record, went to the harness as one ask (LN35 (2)). Open
holds nothing.

All work is in the gameplay lane (`yard-trunk-lanes/gameplay`), uncommitted, on `e79ffa93f`. Paths below are from its
`yard/` folder unless they start with `docs/`. My scratch tools and outputs are in this session's scratchpad, folder
`t5r4-fixer/` (`bin/vt.ts` runs vitest under the worker lock; `fell-turn-*.json` are the fork runner's outputs).

## The gate, part by part

The gate: "each fork has a named measure and direction; at most two forks stay open".

- **Each fork has a named measure and direction.** All nine forks in `games/delve/bible/forks.json` keep their
  `measure` and `direction`. I changed neither.
- **At most two forks stay open.** One fork is open: `spike-bill`, as the variant `ring-and-a-half`
  (`games/delve/variants/ring-and-a-half.ts`). The other eight are closed.
- **No closed pick moved.** This round changed words, refusals, two new narration events, the reward pool and the tier
  of a found card. No fork's population reads any of them: the runner plays fixed decks through `fightStart`, with no
  rewards. To confirm, I ran fell-turn's decided arm again on its own runner, 20 dev seeds, under the worker lock. It
  reads the same as round 3, to the last digit: (a) 50.18% and (b) 2.16% at Regular, and 47.95% and 2.73% at Hard.

## What I fixed

### Worst 3

| Finding | Cause | Fix |
|---|---|---|
| **F1.** After a forge, the actions name a card "Drive Home++ #8", and a row typed with that name was refused. | protocol `names.ts` `typedEndTurn` matched only `name` and `name+`. | It also takes a "+" for each tier, as core `cardOnScreen` names the card. |
| **S24, R4, F5.** The forecast said only "cannot be done now" for a row that the course refuses. | players `forecast.ts` dropped the reason when the pack's forecast returned null. | It asks `step` why, the same source `act` uses. Both now give the same words. |
| **S25, R3.** "Work: Rubble on 1" was refused as "card #11 is not in your hand". | The row's view leaves out cards the course never lays, so `rowProblem` called Rubble missing. | `rowProblem` takes `RowWords` (`row.ts`). The course builds them (`data.ts` `rowWords`), and a card in the hand that is never laid gets its reason: "Rubble is never laid". |
| **R1.** No reward offered 10 of the 20 kinds. So no run could build the mason or edge plan, and no run had a Brace. | Those kinds had rarity "starter", and no reward offers that rarity. | Pick, Mattock, Chisel, Brace, Drystone Wall and Lampstone are common. Drive Home, Swing Through, Read the Grain and Cairn are uncommon (`kinds.ts`). A card is still marked as a starter card by being in `STARTER`. |
| **R2.** A found card came bare, one tier below the same card in the slate starter, and nothing said so. | Core made every offer tier 0. | Core `foundTier`: an offer comes at the game's `starterTier`, plus one when the act's chance upgrades it (`run/rewards.ts`, `run/fence.ts`). The first game states no starter tier, so its offers do not change. |

### Worst 2 and 1: the words (LN35 (1), held to `docs/yard/harness/WORDS.md`)

- **Refusals name cards (S26, R5, F7).** "card #8 is 1 wide: block 2 is not free" is now "Cairn stands on block 2". The
  others: "Mattock is 2 blocks wide, so from block 4 it runs past the course's 4 blocks", "the course has 4 blocks, so
  there is no block 5 for Pick", "Drive Home is already on block 3", "Drive Home is in the row twice", and "block 4 is
  frozen".
- **The seam line (R5, S32).** "#3, #1, #2 reach it (block 4, the face)" is now "dig it with Pick on block 4 or
  Mattock on block 3". Each card is named with the block it must be laid on, so a 2-wide Mattock shows block 3.
  `CourseView.reach` now holds name and block.
- **The example row (R5, F8).** The screen's example came from a fixed string and named cards the hand did not hold.
  It is now built from this hand, and the action list takes it (`index.ts` `example`).
- **Tiers (R6, F2).** The course lines give the ladder once: "Tiers, low to high: bare, slate, bluesilver, salt-iron,
  roots-metal." A fire says how many tiers it gained: "Block 3: Pick fires 2 tiers up, at salt-iron." A card whose
  numbers have no tier names none: "Block 1: Cairn fires." A card's tier on its face is still ask T4-tier-word (left).
- **Noise (R7, S29, F3).**
  - The meter "Noise: o..; the next mark wakes Starving Wolf at noise level 1" is now "Noise: 1 of 3. At 3 the dark
    hears you, and a Starving Wolf (26 health, each hit 2 harder) wakes."
  - The told line says when the arrival comes, from its first turn and the rule's spread: "A Starving Wolf (20 health)
    is coming. It gets here next turn or the one after." The roll stays hidden.
  - A dig no longer repeats "the dark heard it". The mark's line says it once: "The dark heard you."
  - A fight that opens on the act's carried noise now says so: "The noise of your earlier fights in this act still
    carries here." No line says "mark", "level" or "tell".
- **Frost (F4, S32).** The intent, the course line and the Work all say "freeze" or "frozen". The intent reads
  "freezes the 2 rightmost blocks of the course with nothing built on them for your next turn".
- **Card words (S30, S31, R8, F6).**
  - "Stands" is now "Stays on its block and fires at every Work".
  - "dig 2 in place of the rest" is now "Laid on the seam's face, it digs 2 ore instead".
  - A wall "gains 5 health, even past 10". The Guard-then-walls order is left to Incoming's line.
  - Drive Home counts "each card or built thing that fired before it this Work (a card that fires twice counts twice)".
  - Spikes: "goes up by 1 each time it fires, with no limit" and "It makes 1 noise at every Work".
  - Struck Lode "shakes 1 ore loose, yours when the fight is won".
  - "Used up" is now "Once it fires, it is gone for the rest of the fight".
  - Set a Prop says its block comes after this Work and that you draw a card more each turn (F9 (a), (b)).
  - Temper names its edges: "every Pick, Mattock, Sledge, Chisel or Drive Home to its right".
  - Rubble no longer says "never laid" twice. Burst the Vein hits "1 for each ore dug".
  - The Lampstone says "On the Fell" once.
- **Fight lines (S32, F8).** Foes that share a name are numbered. The snap is said once per kind, with its exceptions:
  "Each Starving Wolf snaps back 6 when a card you lay hits it and no wall stands, unless that hit fells it or turns it
  to stone." Each place's dark is in plain words, and none says "unread".
  - Rise and Ravenous: "each point adds 1 to every hit this foe makes, for the rest of the fight".
- **S27.** A card that changes the cards to its right, with nothing there, says so: "Read the Grain on block 4: nothing
  is to its right for it to change." Temper with no edge to its right says the same (`work.ts`, event `alone`).
- **F9 (c).** When the fight ends mid-Work, the Work says "The fight is over, so the card to the right does not fire."
  (event `unfired`). The forecast shows it too.
- **S28.** A battered wall says why it took more: "Drystone Wall on block 1 takes 16: a battering hit of 8 strikes a
  wall twice as hard."
- **S33.** The forecast's header is "This changes nothing, and it does not show the foes' turn." The hub's header is
  "Before you choose you can also:" or "Before the next fight you can also:". Only delve has a hub.
- **S34.** A forge typed short ("Forge Drive Home", "forge pick") takes its offer. A card not offered is answered
  with the offers (`names.ts` `hubShort`).
- **R9.** The session's first line named a file. It is gone.
- **The elite's name.** "Ice-Cave Thing" read as a stand-in. It is now "The Thaw", after the story's "something in it
  is thawing". I checked the name against research's "Belongs to one game" list (LN7).

I played seed 1000411 on Hard through the first fight with the forecast before each row. Every refusal, forecast and
forge line above read as written, and the reward offered "Chisel+", "Topple+" and "Sledge+" at slate.

## Promises the plan made that play broke

- **Kept now:** the plan's four archetypes can be built in a run (R1). Section 3 of the synthesis now says what tier a
  found card has (R2).
- **Widened:** promise 3. A word for every block to the right, with nothing there, now says so too
  (`bible/plan.ts`; synthesis 16.2).
- **Still broken, A2's by LN29:** spike-bill's direction (open as the variant) and fell-light's direction. The lookers
  also read draw and course-length as missing their directions on the current tree. LN29 (2) gives A2 the re-read of
  every closed fork.

The synthesis's section 3 (the kinds' text, the pool and the found card's tier) and promise 3 are written back.

## Tests added

All are in `games/delve/test/probes-r4.test.ts`. Each fails at the base: I put HEAD's sources back in place, ran the
file (17 of 17 failed), and restored my changes.

- "a row naming a forged card as the actions name it (Drive Home++ #N) is read as that card" (F1)
- "each refusal names the card and what is in its way, and the forecast gives the same reason as act" (S24, S26, R3,
  R4, F5, F7)
- "S25: a row that lays Rubble by its number is refused as never laid, not as missing from the hand"
- "R1: every card of every archetype's deck, at every place, is one a reward can offer"
- "R2: a card offered after a fight comes at the starter's tier"
- "S27: a Read the Grain with nothing to its right, and a Temper with no edge to its right, say so"
- "F9 (c): when the last foe falls mid-Work, the Work says the cards to its right do not fire"
- "a wall a battering hit strikes says the hit's share and that it struck twice as hard" (S28)
- "R5: the screen's example row is this hand's, and it is taken; the seam line names its diggers and their blocks"
- "R6: the screen names the ladder; a fire names a tier only where the card's numbers have one, and how many it gained"
- "S29: the noise lines give a count and what reaching it does, with no mark, level or tell"
- "F3: a fight that opens with noise carried from the act says why something stirs"
- "F4: frost has one word: the intent and the course line say freeze, never rime"
- "S30, S31: no card's words say a term the screen has not shown; Temper names the cards it raises"
- "S32: the foes line numbers foes that share a name and says the snap once"
- "S34: a forge typed by its card's name takes that offer; a card not offered is answered with what is"
- "S33: the forecast's header says it changes nothing and leaves out the foes' turn, in plain words"

I changed these tests to the new words: `course.test.ts`, `noise.test.ts`, `pack.test.ts`, `probes-findings.test.ts`,
`probes-r2.test.ts`, `probes-r3.test.ts` and `row.test.ts`.

## Verification

- The fast tests of every gameplay package and game (`vitest --project 'game*' --tags-filter '!sweep'`): 221 files,
  3,951 pass. The first game's text tests are among them, and they are unchanged.
- delve's soak tests pass (8). `pnpm typecheck` passes.
- The fork runner, fell-turn's decided arm, 20 dev seeds, under the worker lock, gives the numbers above at Regular and
  at Hard.

## Decisions

- **The starter's kinds become reward cards (R1).**
  - Alternatives: leave the pool to A3; let core offer starter cards for every game.
  - Evidence: the forks' populations hold these cards, and the mason and edge plans need copies. Core's rule changes
    the first game, so the change is in delve's content.
  - To overrule: `rarity` in `mechanics/course/kinds.ts`.
- **A found card comes at the starter's tier (R2).**
  - Alternatives: keep offers bare and say so on the offer; set `upgradedOfferByAct` to always upgrade, which leaves
    rares bare.
  - Evidence: a found Drystone Wall would be weaker than the starter's, now that R1 offers it. The forks' decks hold
    found cards at slate. The arm with the larger swing is the owner's rule.
  - To overrule: `foundTier` in `packages/core/src/run/rewards.ts`. The X4 contract's line is ask T5-found-tier.
- **The elite is "The Thaw".**
  - Alternative: keep "Ice-Cave Thing".
  - Evidence: looker-first-timer read it as a stand-in name.
  - To overrule: `thaw.name` in `content/foes.ts`.
- **A battered wall's line explains the hit, and the hit line is unchanged.**
  - Alternative: change the chassis's "taken by your walls" count.
  - Evidence: the chassis line is shared with the first game.
  - To overrule: `strikeWalls` in `mechanics/course/index.ts`.
- **I did not change the rules for a stone that snaps.** Looker-rules counts it as a surprise the rules allow (rule
  2.8 spares only the hit that turns a foe to stone). The foes line now says which hits draw no snap.

## Asks filed (`run/asks.jsonl`)

- **T5-chassis-text** (to harness; LN35 (2)): the chassis's text, shared with the first game's pinned record.
  - Round 3's three items: the stage line that says the last of them are in while an arrival is told; the status line
    that names a foe twice; the first game's furniture on the text screen.
  - The lookers' new lines in the same family: "Exhausted" counting things that stand, "Drive Home+ is upgraded.",
    "(rule 181)" beside "Fight won", "The Great Tor 1", hit lines with no foe number, "you take 4 ... 0 off your HP",
    "Hesitate" and "(rule 54)", "gains 2 Rise" before its note, and "HP" beside "health".
- **T5-found-tier** (to harness): the X4 contract's line on `starterTier` should say that a found card starts at it.

## Done

- All of LN35 (1): the lookers read the first act's strings, and every finding in this lane's paths is fixed.
- LN35 (2): one ask for the chassis's text, T5-chassis-text.
- LN35 (3): open holds nothing.
- R1 to R9, F1 to F9 and S24 to S34 are fixed at their causes, with 17 regression tests. The exceptions are the
  chassis lines in the ask and the tier on a card's face (T4-tier-word).
- The gate holds: nine forks, each with its measure and direction, and one open. The fell-turn lines did not move.

## Open

None. No defect in this lane's paths is left unfixed.

## Left (another lane's, or a later stage's, by LN27 to LN31, LN33 and LN35)

- **Harness:** ask T5-chassis-text, the chassis's text listed above. Ask T5-found-tier, the contract's line.
- **X4c:** a card's tier on its face, and "+" in the hand against "++" in the actions (ask T4-tier-word). Ask
  T4-won-fight: a won fight still cancels what the noise told, so the dig was free in the first-timer's run (5 of 6
  arrivals cancelled).
- **A1 (LN28, LN34):** the board's days, leads, going cold, must-follow days with rule numbers, a screen with one
  choice; gold with no use; the forge after the boss (S22).
- **A2 (LN29):** the closed forks whose directions the lookers read as unmet (fell-light, draw, course-length);
  spike-bill's run in order. The reference player lost 7 of 12 walked Hard runs in Act 1.
- **A3 (LN30):** on Hard, with the forge, a first-timer left Act 1 at 64 of 70, and the Great Tor fell on turn 2. Round
  3 sized the Fell with no forge and no rewards. This round's slate offers and wider pool add power to a run, so A3
  sizes against them. Arrivals that outgrow long fights (O1) and O3 to O6 are also A3's.
- **T7:** the client's forecast (ask T5-forecast-member), the course screen (T5-course-screen-r3, T5-client-forge),
  LN33's intro, the size grid, `screen.text-size` and `screen.hand-veiled`.
- **W1:** T5-wiki-hint and O7.
