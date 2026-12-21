# T3 round 5, judge-buildable: can each draft be built in this engine and proved by its checks

Seat `judge-buildable`, stage T3 (mechanic) of `only-skating`, round r5, part p0. I changed no code and filed no ask.
Notes: `run/notes/T3-r5p0-judge-buildable.md`.

## The ranking

1. **draft-1.** The strongest simulation, and the member map nearest the engine. Its god tricks are one-shot deeds at
   a landing, so no check reads them as a place to wait.
2. **draft-3.** The most exact reading of the contract, and the only draft that measured a waiter. Two of its rules
   would fail a check as written (Dead Hang, `progress`).
3. **draft-2.** A sound simulation and the best reading of scalers that ask nothing. Three more switches than T5's
   gate has room for, and two god tricks that switch the ride's rising price off.
4. **draft-4.** Its level is set on the greedy player and most readings are that player's. It names a core verb for
   most health that is a card verb, and puts the ride's price in a hook that runs before the foes act.
5. **draft-codex.** The most careful data contracts of the five. Its simulation ranks nothing: six starts, no run won,
   the searching player level with the greedy one on the session arm.

All five take LN636's shape (a shared core, one switch, six questions open), so none is another game's turn under new
names, and each lists five routes or more. The ranking is on what each proves, what each adds to the shared core, and
how true its contract section is to `yard/packages/core/src/mechanic.ts`.

## What I read in the engine

Read in the gameplay lane: `docs/yard/harness/X4-contract.md`, `yard/packages/core/src/`, the built pack under
`yard/games/only-skating/mechanics/`, and the checks under `yard/harness/checks/`. In the table, a path is under
`yard/packages/core/src/` unless it starts with `mechanics/` or `bible/` (the pack, `yard/games/only-skating/`),
`checks/` (`yard/harness/`) or `yard/`.

| Fact | Where | Which drafts it touches |
|---|---|---|
| No verb writes her most health; core sets it at the run's start and never changes it. `loseForRun` takes a card out of the deck | `engine/damage.ts`, `engine/zones.ts`, `run/new-run.ts` | all five: both arms' prices take most health |
| No hook runs at the end of the foes' turn. The hooks are `turnStart` (after Block goes), `afterDraw`, `cardDrawn`, `turnEnd` (before the foes act), with `beforeBlock`, `afterHit` and `keepsBlock` | `mechanic.ts` | all five: the closing-in hit, Grip and decay come "after their turn" |
| `endTurn.forecast` lists card fires (place, card, tier), and the gate holds it to that shape. The pack prices each end of a turn in `observe`, from core's `forecastTurn` on a copy | `mechanic.ts`, `mechanics/line/observe.ts` | drafts 1, 2 and 4 put the Ride button's price in `forecast` |
| An end-turn payload is any string the defining module lists | `mechanic.ts` | *Skate with her* is a payload, not core |
| `atZero: "stays"` holds a foe at 0, not at 1. The line deals every landing itself, so Velvet's floor is its own rule | `mechanic.ts`, `mechanics/line/landing.ts` | Act 4 |
| A module wins no fight by itself, but `defeatEnemies` with "fled" clears a room, and `cleared.say` brings a foe into a cleared room | `mechanic.ts`, `engine/encounter.ts` | Act 4: the Receiver, the secret ending |
| A fork's arm sets values by content path, a number by a number and a word by a word. It never adds a card. Rewards offer only common, uncommon and rare cards | `tunings.ts`, `variant.ts`, `run/rewards.ts`, `bible/forks.json` | all five: two pools behind one switch |
| No member shapes what a reward offers (a module can only add a bonus reward) | `run/rewards.ts` | the codex arm's kind picked each act |
| Core has three acts | `content.ts` (`ActNo`) | Act 4, ask `T2-fourth-act` |
| The pack already lists the gods' offer at the stash and at a Rest, by the stop the run stands on | `mechanics/debt/hub.ts` | ask `T3-hub-at-stop` is open on the record and met in the pack |
| `fights.safe-wait` plays a waiter that ends nothing and raises no module `progress` for its first turns (`wait.turns`), then reads the health it lost against `wait.cost` | `checks/fights/safe-wait.check.ts` | a ride is exactly that wait |
| `fights.every-fight-ends` reads a foe status that comes back as a stall (ask `T5-ridden-resets`, open), and says a control that ends the fight is never the mend | `checks/fights/every-fight-ends.check.ts` | the closing-in count; draft-codex's Drop out |
| T5's gate limits how many forks stay open | `yard/harness/graph.ts` | drafts 2, 3 and 4 add switches of their own |

## By their simulations

| Draft | Searching over greedy | A turn holds a choice | A spike goes off | What it was read on |
|---|---|---|---|---|
| draft-1 | +26 points (session), +40 (codex) of whole runs; 0.02 energy left a turn | rides on 39% and 32% of turn ends; eight parties of fifteen move it by a tenth or more | a 720 6.3 times a run, the other three Ultimates 2.6 to 5.1 | 300 runs a cell on dev and confirm, 45 cells; one pool of its own for both arms |
| draft-3 | 55% and 52% against 16 to 18% (session); 52% and 48% against 1 to 2% (codex) | yes; the waiter's health is read turn by turn | the 540 and the starter beat Act 2 in 192 of 200 runs | 200 runs a cell on both pools; each attempt's own cards, blessings and parts |
| draft-2 | 48% against 2% (session), 51% against 0% (codex) | rides on 79% and 60% of turn ends; a player who never rides wins 2% and 0%, so on the session arm the ride is close to forced | god tricks +4.5 points; the signature line +12 on the codex arm | 200 runs a cell; each arm's card file; its own three rules on and off |
| draft-4 | 87 to 95% against 47 to 62% | the searching player is the greedy one with four rollouts of land against ride | god tricks fire 0.2 to 1.2 times a run and move nothing | the level was set on the greedy player, and the deck, switch and safe-play readings are the greedy player's; Codex's pool for both arms |
| draft-codex | 275 against 275 and 280 against 279 placed wins (session); 273 against 264 and 277 against 266 (codex) | 679 to 853 priced ends counted | 300 to 337 Ultimates in placed fights | six starts a pool; no player won a whole run; one beat Lord Alabaster |

draft-1 is first on every one of the three questions. draft-3 and draft-2 are close: draft-3 plays the attempts' own
files and reads the safe wait, draft-2 reads its own additions with intervals. draft-4's margin is real but its level
makes the reference player's game easy (its section 12.1 says so), so its other tables measure the weaker player.
draft-codex says itself that its numbers "are insufficient to select the fork" (its section 23).

## Each draft through the lens

### draft-1

**Take.**

- **The contract section (13) as the base.** `land:<foe>` and `ride` as the two payloads, the trick as a `cardOp`,
  every foe move on the line as the line's own `enemyOp`, energy through `afterDraw` (LN344), Last Rail through
  `keepsBlock`, the feat read from `heard`. Each is a member the engine has.
- **The Ultimates' deeds as one-shots at a landing (1.4).** "As it lands": Last Rail keeps Block once, Dead Hang
  skips one closing-in hit, Four Under skips one decay. Nothing stands on the board, so `fights.safe-wait` has no
  state to hold.
- **The commitments table (1.12, D1 to D10).** Each has a content path that overrules it. That is the shape an arm of
  `bible/forks.json` takes, so each can be read on and off by the forks job without new tooling.
- **D1, a wipe-out keeps the line on both arms (1.3).** LN501's check is told until built; drafts 2, 3 and 4 keep the
  session arm's lost line, which that check will fail on that arm.
- **The cost table (4)**, which names what core lacks (the Bailiff's line, a verb for most health, a fourth act) and
  files the one new ask, `T3-judge-line`.

**Drop or mend.**

- **`progress` as "the share of the foes' health felled" (13).** It falls when a foe mends (the Greedygut's bite) and
  when a Bailiff or the Receiver comes in. The gate's probe holds it to never falling. Keep the pack's reading: the
  most taken so far, over the case's own foes (`mechanics/line/value.ts`).
- **"`endTurn.forecast` prices both" (13, and 4's second row).** That member lists card fires. The price goes where
  the pack has it, in `observe` from `forecastTurn`.
- ***Skate with her* as a need of core (1.8, 4).** It is a third payload the menu lists while the fact holds.
- **"A ride ... arms the foe turn's closing-in hit" (13).** It does not say which hook deals it. See the list below.

### draft-3

**Take.**

- **Section 16 beside draft-1's 13.** `skate` as a payload `problem` allows only when the fact is true (15, 16.1); a
  Bailiff's manner as a flag on his hit, read in `beforeBlock` and worded by `hitWords` (2.8, 16.3); `landed`, `feat`
  and `ultimate` as public events with `about` (16.1). These are the contract's own members, used as built.
- **The engine size table (15)**, which says core, module and client apart for each piece, and is right that the
  session arm needs nothing of core but a verb for most health.
- **The closing-in hit counted from her last landing (2.4, 7, 17.7).** It found a wait the session attempt left open
  (a wipe-out set the count back) and measured it closed. `fights.safe-wait` reads the same waiter.
- **The waiter's health turn by turn (7)** as the number T5 will hold against `wait.cost`.

**Drop or mend.**

- **Dead Hang as "while four Hands lead the bar, a ride costs no Grip and the closing-in hit is skipped" (2.2).** The
  closing-in hit is the one price of a ride that grows. On the codex arm a flip stays and saves a kind every ride, so
  two flips hold four Hands for a whole fight and the hit never comes. The draft's waiter was a grind deck; a Hands
  deck was not read. Take draft-1's one-shot.
- **`progress` as "symbols landed this fight over the act's feat" (16.1).** `fights.safe-wait`'s waiter may lower a
  foe's health wherever a module states its progress, so long as that progress does not rise. A waiter that lands
  plain cards would hurt foes and count as waiting. Keep the pack's reading.
- **"A foe's floor at 1: core S" (15).** The line deals the landing, so the floor is the line's.

### draft-2

**Take.**

- **`progress` as it states it (6):** health taken off the room, never falling, a mend not lowering it.
- **Section 16.7's finding and its mend.** It names three scalers that read as high alone or among random cards as
  with their partners, and gives each a count it cannot make itself.
- **`run.carried` and the debt module's `value` (6)**, which the other drafts leave unsaid.
- **Its engine size table (15)**, which also names the most-health verb.

**Drop or mend.**

- **Three switches of its own beside `bargain` (1.4): `godtricks`, `signature`, `seen`.** `bargain` must stay open for
  the owner (LN636), and T5's gate limits the forks left open, so each of the three must be closed there by a
  measure. The seen rule read 0.0 in every cell (16.6): no run measure can close it. Build it as a rule with a
  promise example, or leave it out.
- **Dead Hang ("while four Hands lead the line, they do not close in") and Four Under ("while four flips lead the
  line, nothing decays") (2.5).** Both are standing states that switch a ride's price off. Section 9 says "no ride
  lasts" and does not read either. Take draft-1's one-shots.
- **`grow` for the searching player (6).** The line lays no cards in its payload, so the seeds are the whole list.
- **Act 4's second control as a need of core (5, 15).** It is a payload.

### draft-4

**Take.**

- **9.4's note that Velvet's floor at 1 is the line's own landing rule**, so that item of ask `T2-fourth-act` may need
  nothing.
- **One rule that sets both arms' level (3).** The rule is sound; set it on the reference player, not the greedy one.
- **Tricks kept out of the deck until the line lands (1.1)**, only as the codex arm's rule. It can be built: the
  cards wait in the Exhausted pile, `standing` shows them, and `toDiscard` returns them at a landing.

**Drop or mend.**

- **"His cut, by core's `loseForRun`" and "the codex arm's toll and price are core's `loseHp` and `loseForRun`" (9.2,
  9.3).** `loseForRun` removes a card. Neither arm's price in most health has a verb.
- **The ride's closing-in hit, Grip, wipe-out and decay inside `hooks.turnEnd` (9.1).** That hook runs before the foes
  act, so it cannot know whether their turn took health.
- **`godTricks` and `splash` as two more switches (1.5, 1.6).** `godTricks` "changes nothing that can be measured"
  (12.3), so no direction can close it at T5.
- **Four Under as "the ride decays nothing" while four flips are on the bar (1.5).** Flips do not decay under it, so
  it holds itself for the rest of the fight once reached.
- **The level and the readings (3, 12).** The searching player wins 87 to 95% taking nothing, and the tables for
  decks, switches and safe play are the greedy player's. LN90 does not trust a measure taken by the weaker player.
- **The judge's line "inside the next fight's first turns" (9.4)** is not the attempt's screen, and the case's own
  foes stand from the first turn; no member holds them back.

### draft-codex

**Take.**

- **One packing function for both the bar's "Land 3 more" line and the settlement (8).** One function cannot say one
  thing and pay another, and `engine.promise-examples` can hold it with the owner's own fixtures (7).
- **Receipts with ids that survive a save, and a hearing that commits whole or not at all (22).** No other draft says
  what a save in the middle of a debt's collection resumes to.
- **`progress` as "largest attained share of starting foe HP taken", a mend never lowering it (22).**
- **The T4 examples it names (22):** Velvet clamped at 1, several debts cleared at once, a miss paid and an old bill
  cleared, no stale claimant after a return, and two deliberate L62 writes, one in an offer and one in a cleared
  room's say. T4's gate asks an example for every promise and every deliberate break caught.
- **Its three small Ultimates (6):** 2 Block a grind at the landing, one Grip, one more card. Each is a one-shot.
- **Its four readers (16)**, each of which reads nothing alone (23).
- **"A shortage is computed from the live bar, never saved as another count" (13)**, which keeps `content.count-twice`
  from reading the feat hint as a second count.
- **The asks drafted at its end**, `T3-hearing-prelude` with the save and resume it needs, and the service a
  blessing spends at a Rest in `T3-hub-at-stop`.

**Drop or mend.**

- **Drop out, a payload that loses the run (12).** `fights.every-fight-ends` rules that mend out in its own words.
- **"Existing core HP, max HP" (22).** Core has no path for most health.
- **"A stable `collection` tuning enum selects two data packs" (22).** A tuning word selects nothing; see below.
- **The simulation as evidence of anything but its own shape.**
- **The mix bonus and the four prototype readers as shared rules (5, 13).** They were not read in a run that reached
  the end.

## Routes that ask nothing

| Draft | The route | Why it asks nothing | A count she would have to arrange instead |
|---|---|---|---|
| draft-1 | the session arm's spin step (6.2, 14.4, 16 item 7) | a random draft wins 78% against 45% for a planned deck: the step multiplies whatever the line holds | the step multiplies only the points of tricks that print a symbol, so plain cards and the starter feed nothing |
| draft-1 | Hold Tight on the codex arm (14.6) | +18.6 among random cards against +23.5 with partners (dev): any Hands card gives the Grip | the lesser of the Hands symbols on the bar and her unspent Grip (draft-codex's Hang On, section 16) |
| draft-2 | the session arm's flip and Hands readers, the codex arm's ride payers (16.7) | each reads as high alone as with partners; the ride payers read highest alone | the draft's own: flips other cards put; Grip spent, not held. For the ride payers: rides that cost her a Grip or health, not turns ridden |
| draft-2 and draft-3 | the 540 with the starter (16.8; 17.5) | with its own points set to 0 it still beats Lord in 53% of runs (draft-2); it beats Act 2 in 192 of 200 (draft-3): spin's step on plain points | as the first row |
| draft-2 and draft-3 | Dead Hang while four Hands lead (2.5; 2.2) | once held it grows the line each turn at a flat price | a deed at the landing, paid once |
| draft-3 | Cracked Deck and Thorns (9.1) | they count every trick, the starter's Ollies among them (LN297) | tricks that print a symbol |
| draft-3 | the session arm's grind damage reader (9.1) | 119 among random cards against 116 with partners | grinds other cards put on the bar |
| draft-4 | Four Under while four flips stand (1.5) | it keeps itself | as draft-1's one-shot |
| draft-4 | the grind scaler (12.6) | 1.88 alone against 3.07 with partners: its cards carry their own grinds | grinds other cards put |
| draft-codex | the codex arm's length rule (5) | its ride term grows each ride by itself | rides that cost her a Grip or health |

Where the last column gives a count, it is one `scales` can name and a card's words can say, so
`mechanic.scales-said` holds it and `pnpm discover:routes` reads it three ways. None is a cap.

## What no draft settles, for the synthesis

1. **Two pools behind one switch.** An arm cannot add a card. Both pools sit in the content, and each arm's paths put
   the other arm's cards at a rarity no reward offers. Then every check that reads the whole content (the share, the
   pool seen, the dud census, the words) reads both pools at once. Whether a check can read a game under an arm is a
   question for the harness. No draft asks it.
2. **Most health has no verb.** Both arms need one. Drafts 1, 2 and 3 name it; no ask is filed.
3. **Where the closing-in hit lands.** No hook ends the foes' turn. It can be dealt in `turnEnd` on a ride, before
   their hits, which costs her the same wherever every hit meets one Block; or in `turnStart`, with `keepsBlock`
   holding her Block for it on the session arm. The page should say which. Keep the count in the line's own state as
   a count the module declares, not a status on each foe, or `fights.every-fight-ends` reads it as a stall again.
4. **The price on the Ride button** is the pack's `observe` reading from `forecastTurn`, carried over, with the
   closing-in hit, Grip and decay added by the line's own arithmetic.
5. **Act 4 asks less of core than ask `T2-fourth-act` says.** Its third and fourth items (a foe held at 1, a control
   beside the landing) fit the contract: the line's own landing rule, a `skate` payload, the Receiver brought in by
   the line, and the secret ending closed by `defeatEnemies` with "fled". Its first two (a fourth act, an act of one
   Rest and one boss) need core.
6. **The session arm and `fights.safe-wait`.** Where Block stops the closing-in hit, draft-3's waiter loses 0.1, 1.0,
   0.8 and 4.2 health on its first four turns, with the draft's own mend in. The check reads those turns against
   `wait.cost`. It is the band to read first at T5 on that arm.
7. **The codex arm asks core for three things, and one is filed.** The Bailiff's line (`T3-judge-line`); a blessing
   that spends the Rest's heal or fix; a kind picked each act that fills a reward's first place.
8. **The codex arm's line ends by its fifth hand.** L75's check is told until built; a rule that fires on a counted
   hand is what it will read.

## The gate, part by part

The gate's words are in `yard/harness/graph.ts` (T3). For each part, where the best statement is:

- **The module's contract fits.** draft-1 section 13 as the base, with draft-3 16.1 to 16.3 for `skate`, the hit
  flags and the events, draft-2 6 for `progress`, and draft-codex 22 for receipts, saves and T4's examples. Four
  statements across the drafts do not fit the engine and are listed above: `forecast` as a price, `loseForRun` as a
  health verb, the ride's price in `turnEnd`, and core holding most health.
- **Its count of growth systems.** Every draft names more than the gate asks: draft-1 6.1, draft-2 7.1, draft-3 9,
  draft-4 4, draft-codex 16. draft-2's is the plainest, because it sets cans apart as no growth system.
- **The risk module writes none of the defining module's state.** Every draft holds it. draft-3 16.3 is the tightest:
  a Bailiff's spill is a flag the line reads in `beforeBlock`. draft-2 4.1 is the only draft that declines a story
  want because it would break the rule. `mechanic.contract` proves it at T4 under the engine's own comparison.

## Done, and open

**Done.** The five drafts read against the engine and its checks; ranked by their simulations and then by the lens;
for each, what to take and what to drop, with the section; the routes that ask nothing, each with a count to arrange.

**Open, worst first.**

1. No draft says how two card pools sit behind one switch, or how a check reads one arm's pool.
2. Most health has no verb in core, and no ask for one is filed.
3. Dead Hang as drafts 2 and 3 write it has no reading of a Hands deck that holds it.
4. The session arm's first turns of a ride may cost less than `fights.safe-wait` asks.
5. The codex arm waits on core for its Bailiff's line (`T3-judge-line`, open), and two more needs are unfiled.
6. Act 4 waits on core for a fourth act (`T2-fourth-act`, open).
7. I ran no simulation of my own; every number here is a draft's.
