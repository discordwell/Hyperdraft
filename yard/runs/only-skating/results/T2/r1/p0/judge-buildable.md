# T2 r1 p0, judge-buildable: the five drafts, through one lens

Lens: can it be built in this engine and proved by its checks. Written 2026-12-13. Line numbers are lines of each
draft's file in `docs/yard/only-skating/story/` in the gameplay lane.

## The ranking

1. **draft-codex.** Least to build, and nearly all of it passes the story checks as written.
2. **draft-3.** Its acts are the engine's map almost field for field, but two fifths of its pool sits in a stop kind
   the engine lacks.
3. **draft-1.** The most provable spine of the round, under the largest build.
4. **draft-2.** The right size, with the most mismatches against the checks.
5. **draft-4.** A provable spine on pools that cannot be cut and on several things the engine does not do.

## The lines, read aloud first

Every draft's lines are ones a person would say. None ranks below another on that. No draft takes a name or a world
that belongs to an existing game, by each draft's own names check. The lines that fail are few, and each is named
under its draft with what a person would say instead.

One thing for the referee, outside my lens: draft-4 puts the villain's signature on a paper in every act, behind
three bosses (lines 132 to 137, 393, 470). That device is Her Mark's. The story is not; I did not rank on it.

## What the engine and the checks ask

Read in the lane at its head: `yard/packages/core/src/content.ts`, `yard/packages/lint/src/story/`, and the
research's `engine-costs.md`.

Sizes are the research's scale (S, M), and where the research gives none they are my reading.

| A story wants | The engine has | Cost |
|---|---|---|
| Fixed stops every route crosses | `MapRules.spacing.through` | none |
| A talk every route sees, no fight | `MapRules.scenes`, a scene at a row | none |
| Rest, upgrade and shop at one stop | `StopDoes` `either` | none |
| A follow-up after its first piece | `MapRules.follows` | none |
| A pick of one thing as the run opens | `Content.firstChoice` (a card or a relic, no cost) | none |
| A boss changed by a flag or a kit piece | `PatternSwap` (`flag`, `piece`) | none |
| The dark gods' offer between fights | a module's `hub` offer, on the board and the reward screen | none |
| A stop on the map that sells power | no such `StopDoes` | an ask to the harness |
| A stop that is a scene with choices | no such `StopDoes` | an ask to the harness, core M |
| An optional goal that is not symbols | `OptionalStepDef.goal` is a `SymbolsGoal` only | one ask, core S |
| A foe that takes gold | a module's enemy operation and `gainGold` | module S; a boss that only takes gold reads idle (`T1-threat-loot`) |
| A foe that takes a find | no verb takes a relic | core S |
| Ground a foe changes (ropes, stoppers, a floor that tips) | a module's own places | module M, client M |
| A tip to a harder fight, taken next or lost | `follows` has no condition and no expiry | core S |
| Another party | four or five pictures a kind; the yard's largest pack holds 43 kinds | art |

What the checks read that the drafts missed:

- **`story.refrains` lists a refrain; it does not ask for one.** Any sentence of three words or more that one speaker
  says in two scenes is a finding. A story that wants refrains drops default 12 with its reason.
- **`story.turn-teased` counts hints in every act.** A turn in Act 2 leaves Act 3 with fewer hints, and the check
  prints `story.tease-flat`.
- **`story.collectible` sets the fixed piece only in the kit's own act.** Pieces from earlier acts are `carried`.
- **`story.pieces-read-as-intended` (a gate) wants a close on every case,** not only an opening.
- **`story.seams` wants each act's opening to bring the next boss** or state why he must fall.
- **The check treats `office` as a scene every run sees.** On a map, a bench or a fire is a stop a run may skip.

## 1. draft-codex

**Take.**

- **The act's shape** (lines 110 to 133): fixed stops, two forks that rejoin, hard fights, one follow-up. It is
  `through` rows, elites and `follows`.
- **The bench** (line 100): upgrade, rest and shop at one stop in place of a fight. It is `either`.
- **The gods' alcove in the wall of each act's safe arrival** (line 104). It is a `hub` offer. This is the only draft
  that puts the offer where the engine already offers.
- **Twelve parties, two kinds each to start** (line 176). It is the only count inside what the yard has built.
- **The method table** (lines 296 to 307): defaults 2, 6 and 7 dropped with reasons, and one refrain said once by each
  of two speakers, which passes `story.refrains` as written.
- **Both seams** (lines 192 and 194): each closes on the fallen boss and opens on the next.
- **The owner's line kept in his lower case** (lines 69 to 70). The other four capitalise it.
- Lines to keep as they are: 42 ("Put her booty in with ours."), 44 ("Would you step off that, please?"), 65, 162
  ("Could you lift your feet a moment?").

**Drop.**

- **The title change** (line 20). It moves the title off the owner's two words and costs a sweep (`B5.17-hook-swept`).
- **The practice ride from the menu** (lines 228 and 247). It is a second mode.
- **The ending that brings the beds down along the route the player took** (line 196). One picture.
- **Looking inside a bench and backing out to the fork** (line 100). Entering a stop is the choice.
- **Passages that name the next fixed stop** (lines 126 to 133). The map deals a piece at or after its lowest row, so a
  piece may not stand at the fork it was written for.
- Line 194, Iona: "If he lets go up there, I can run it the other way." Nobody follows "it". She would say what she
  says at line 36: "If you can get to that lever, I can bring it down." Say it once.

**Costs to hand on.** Soln's whole method is moving ground (lines 59, 165, 172): module M and client M, for T3 to
weigh. Four optional pays (lines 129, 131, 153, 171) wait on the goal ask.

## 2. draft-3

**Take.**

- **The shape of an act by rows** (lines 380 to 394): the midpoint and the late scene on rows every route crosses, a
  row of Rest before the boss, each piece with its lowest row. It is `through`, `beforeLast` and `caseRows`.
- **Home as a talk once an act, with no service** (lines 399 to 401). It is a row scene, so what is said there is true
  of every run in the built game, not only in the check.
- **The zine** (lines 246 to 249, 338 to 353): hook object, run page and the way in of every pool stop at once. It is
  in every scene, so `story.hook-object` has no coincidence to find.
- **A way in and a way out written for every piece** (lines 473 to 498, 545 to 566, 606 to 623). With codex, the only
  draft that passes the gate on closes as written.
- **The stash's pick of one** (lines 403 to 405). It is `firstChoice`; the dark gift stands beside it as the hub offer.
- **The gods' ways out, taken and refused** (lines 496 to 497, 564 to 565, 622 to 623).
- Lines to keep: 450 ("He said that last year."), 453 ("I've got four coins and a zine." "There never is."), 614
  ("Then we're here early.").

**Drop, or change.**

- **The Spot as a stop kind** (lines 361, 769). Fifteen of its thirty-seven pool pieces are Spots. The engine has no such stop, and as
  written a Spot is one trick taken or not: a page with one choice. Make each Spot the ground of a fight: the zine's
  note stays its way in and the trick becomes its optional goal.
- **The Dark gods stop** (lines 365, 375). Offer at home and at Rest stops through the hub.
- **"Taken next or lost"** on the tips (lines 481, 555). Keep the tip, drop the expiry, or file the ask.
- **Event marked `ours`** (line 769). It is not.
- **The hint count.** The table at lines 643 to 649 gives three hints in Act 1, two in Act 2 with the turn, none in
  Act 3. The draft says they grow; `story.tease-flat` will print twice.
- Line 451, Tam: "His wagon's glowing like the DON'T spots in the zine." It is there for the tie. She would say:
  "Why's his wagon glowing?" The picture shows the same dark light.
- Line 593, Velvet: "He bought that ground off me. It wakes up and throws skaters off." It states the boss's rule,
  binds T3 to ground that wakes, and line 136 says Velvet owns nothing. He would say: "You won't stay on in there,
  kid. I can sell you something that holds on."

## 3. draft-1

**Take.**

- **"To the bible"** (lines 1079 to 1095). It hands `story.ts` its ties, turn, hints, hook object with holders, must
  facts, dates and owner's words. Use it as the form whichever story wins.
- **The turn and its hints** (lines 692 to 703): one, two and three by act, each with its cover. It passes
  `story.turn-teased` as written. No other draft with a kept turn does, bar draft-4.
- **The kit** (lines 722 to 739): written to the check's dealing rule, and each piece undoing one of the boss's
  changes is `PatternSwap` on a piece.
- **The Turnip** (line 613): a boss's first move changed by a flag. Built.
- **The spine's scenes with no fight** (lines 459 to 489, 553 to 569, 628 to 641). They are row scenes.

**Drop.**

- **Most of the twenty-seven parties** (lines 247 to 275). Keep the parties that stand in two or more pieces. A party
  with one fight costs four or five pictures for one stop. The cut order at lines 1063 to 1065 cuts six.
- **"Someone" as a stop kind** (lines 386, 520 to 530, 600 to 608, 668 to 674). Fifteen choice scenes with no stop
  to stand on. Three convert with nothing new: Jory's Mum is a Rest, the Pawnbroker a Shop, the Votive Candles a
  Stash.
- **The Faces as a stop** (lines 390, 528, 606, 674). The hub offer.
- **The Fine paying back "what the first one cost"** (lines 534 to 535), and **the Call-Up's "take less from her"**
  (line 525). Each is state for one piece.
- **"One with a cost"** in the opening pick (line 905), and **"The player can draw on it"** (line 906).
- Lines 158 to 159, the Provost: "That old lord paid this regiment good money to keep the likes of you off his
  ground, and the regiment wants your booty." The first half is there for the tie, which Jory has already said at
  line 449. Through a loudhailer he would say: "Citizen Diligence! The regiment wants your booty."

**To fix before the gate.**

- **Closes.** Line 434 gives every piece an opening and makes the map the passage. No pool piece has a close, so
  `story.no-way-out` fires on each.
- **The refrain** in the intro and at the boss (lines 137 to 138): drop default 12 with the reason. Do not cut it.
- **Seam 1 to 2** (lines 804 to 808) shows the next boss as "something huge and green". Put him at the pot's rim in
  that picture.
- **Spans said aloud** (line 1091) need a chronology once tagged.

## 4. draft-2

**Take.**

- **The spine tables keyed to the check's slots** (lines 358 to 367, 392 to 401, 424 to 433).
- **Fifteen parties that recur across pieces** (lines 199 to 216). A cut leaves the pools standing.
- **The run's first scene** (line 361): Nan's offer beside the reflection's. It is `firstChoice` and the hub offer.
- **Lucky as the reflection** is one person in two looks; the bible type has a ruling for that (`onePerson`).
- Lines to keep: 430, 531 ("He even wrote me a receipt."), 400 ("Fine. I'll have the onions."), and "Off the floor,
  please."

**Change.**

- **The board's parts** (lines 457 to 469). The fixed piece is fitted in Act 1 and the kit is spent in Act 3, so the
  check finds the fixed piece missing on every route. Fit Nan's deck in Act 3's first scene and carry the earlier
  acts' parts.
- **"Its parts can be taken by the Anointers"** (line 331). Drop: nothing takes a relic, and the kit promises an
  elite's find is never lost.
- **The refrains** (lines 178 to 185), "each placed in at least two scenes". Five findings. Drop default 12 with the
  reason and keep them.
- **The office** (lines 363, 397, 429). Boss 3's harm to Lucky and Nan's story of him are said at a stop a run may
  skip. Say them at the camp each act opens on.
- **The closes** marked "—" in the pool tables (lines 371 to 386, 405 to 418, 437 to 448).
- **The hints** (lines 480 to 486): none in Act 3.
- **Seam 1 to 2** (line 535) opens on Gristle, not Trencher.
- **Event marked `ours`** (line 587). **The Deserter** (line 385) has no stop to stand on. **The dark patch** (lines
  386, 418, 448) goes to the hub.
- **"The picture shows who got her"** (lines 565 to 568). One loss picture, not one a party.
- **"If not the cold open"** (lines 373 to 375, 407 to 408). A kind's own pool is not dealt again elsewhere.
- Lines 520 and 523, the intro: Scuff recites the hook to nobody. The first picture needs no words. In the second
  she would say, looking down: "Look at that floor."

**Costs to hand on.** Five parties chase by changing her lines (rope, stopper, stamp, fire, the floor eaten): module M
and client M, the same weight as codex's.

## 5. draft-4

**Take.**

- **The spine table** (lines 386 to 395): day, slot and fight or no fight, as the bible wants them.
- **The teases** (lines 485 to 495): one, two and three by act, the turn at Act 3's boss. It passes as written.
- **Tolley's Report as each act's closing** (lines 566 to 568, 580 to 582). A report read aloud says what ended the
  way a person would.
- **The gods' three spine scenes** (lines 391, 428, 457). Each is a row scene with the hub offer.
- **The spot's shape drawn beside each fight** (lines 326, 335 to 337). It is `named` and a mark.
- Lines to keep: 393 ("He can sign anything."), 394, 458 ("Have you an appointment?"), 599 to 600.

**Drop.**

- **Pools of one party a piece** (lines 399 to 414, 435 to 446, 464 to 474; the parties at 246 to 272). Act 3's eight
  pieces are eight parties. The core marks cannot cut without emptying the pools.
- **Finds taken by the Examiners and the Assayers** (lines 256, 264).
- **"Her next Levy fight is gone from the sheet"** (line 443). A dealt map loses no stop.
- **The slip that names the fight it lands at** (lines 348, 357 to 358). Keep that she sees the bill coming; leave
  when to T3. As written it is an arrival told ahead, which the King Below spent.
- **"If the board is taken... the order is filled"** (line 360). A fight ends in victory or loss.
- **The tally of coins clipped to the board** (line 316). A count on screen with no job.
- **The choice scenes** (lines 332, 403, 405 to 406, 438, 443, 629) and **the drained pool as a stop** (lines 330,
  414).
- **"The player may draw on the sheet"** (line 622).
- Line 389, Tolley: "The Quartermaster signed it, and nobody else can cancel it." The second half is there for the
  hook. Let her ask who she sees about it. He would say: "The Quartermaster. He signed it."

**To fix before the gate.** Most pool closes are not written. Three refrains (lines 162, 164, 165) are findings.
Both act openings (lines 571 to 573, 585 to 587) bring no boss; fold each call into its opening.

## What I would build from

Codex's act shape, bench and alcove; draft-3's rows, home and zine; draft-1's bible section, hints and kit as the
form; and no stop kind the engine lacks. If the synthesis keeps a scene with choices, a stop that sells power, an
optional goal that is not symbols, or a foe that takes a find, it files that ask to the harness by name.

## Decisions

- **Ranked draft-codex above draft-3.** Alternative: draft-3 first, since its rows match the map's generator more
  closely. Evidence: fifteen of draft-3's thirty-seven pool pieces need a stop kind the engine lacks; nothing in
  codex's spine or pool does. Overrule: swap the first two; the take and drop lists stand either way.
- **Filed no ask.** Alternative: file the stop-kind and goal asks now. Evidence: this brief gives me my report and my
  notes only, and which gap matters depends on what the synthesis keeps. Overrule: the synthesis files them.
- **Did not rank draft-4 last for its nearness to Her Mark.** Alternative: rank it last as a spent story. Evidence: the
  pursuit by order is not a paper trail followed; the device is near. It is last on my lens anyway. Overrule: the
  referee's.
- **Read a listed refrain as a reason to drop default 12, not to cut the refrain.** Alternative: ask each draft to say
  each refrain once. Evidence: the check is advisory and the method lets a default be dropped with a reason.
  Overrule: keep default 12 and cut the repeats.

## Done and open

**Done.** All five drafts read, each line read aloud; the story checks and the engine's map, stop, goal and first-choice
types read in the lane; the drafts ranked through the lens, with what to take and drop by line.

**Open.**

- `pnpm yard check --stage T2` was not run: no draft holds a bible, so every finding above is read from the checks'
  code, not printed by them.
- No ask is filed for the engine's gaps; they wait on the synthesis's pick.
- Draft-3's and draft-4's names tables and rows-met tables were skimmed, not read line by line; no player's line is
  in them.
