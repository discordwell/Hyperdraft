# T2 r1 p0, judge-buildable: notes

Lens: can it be built in this engine and proved by its checks.

## Read so far (2026-12-13)

- worker.md, the brief, `run/late-notes.md` (LN257 to LN274, 18 rows), `run.json` theme.
- The five draft reports under `run/results/T2/r1/p0/`.
- The story checks in the lane: `yard/packages/lint/src/story/*.ts` (types, spine, pieces, runs, seams, tease,
  collectible, hook, optional, cast, words, dates).
- `docs/yard/harness/WORDS.md`.
- `docs/yard/only-skating/research/engine-costs.md` and `what-binds.md`.

## What the checks and the engine ask of a story (my yardstick)

- Gates: pieces-read-as-intended (every case an opening and a close; names introduced on the spine or in the scene),
  spine-must (boss in front of every run before the fight; must facts on scenes every run sees), dates-agree,
  parity.screen-list.
- Spine slots: intro, call, cold-open, office, midpoint, late, boss, cutscene, ending. Pool slots: pool, follow-up,
  elite, street. A run deals pool scenes onto days 2 to 11.
- Seams: closing brings the ended boss, opening brings the next boss or a why-fact, heal, safe place, no fight between.
- Tease: hints rise by act; each hint before the turn has a cover; the turn scene has one uncovered.
- Collectible: act, kinds, fixed, cap, floor, promised, carried, finds; two finales.
- Hook object: held at every seam and the end; hook words only where the object is carried.
- Engine: fights end in victory or loss; escape is `defeatEnemies(..., "fled")`; `progress` never falls; a foe
  takes gold by a module op, no verb takes a card for the run or a relic (core S each); boss that only takes gold
  reads idle (`T1-threat-loot` ask); a swallow is module M + client M; ground zones module M + client M; no timer (L75);
  optional step takes a symbols goal only (a module-filled goal is core S); dark gods fit a risk module with a hub
  offer; no stop kind sells power, but a hub offer can; party count costs 4 to 5 pictures a kind.

## Drafts

(appended below as each is read)

### Engine facts checked in the lane (core/src/content.ts)

- `StopDoes`: fight (normal or elite, own case pool allowed), rest, study, fence (shop), prize, either (of rest, study,
  fence). No stop is a scene with choices, and none sells power.
- `MapRules`: one set of kinds and spacing for every act; `through` rows (one stop every path runs through);
  `scenes` (a scene played as the run comes to a row); `follows` (a follow-up dealt once its first piece closed, on a
  kind dealt as entered); `named`; `hidden`; `passed` flags; `counts`.
- `OptionalStepDef.goal` is a `SymbolsGoal` only.
- A module's `hub` offers show on the board and the reward screen.

### draft-codex (read whole, 367 lines)

- Lines: said aloud, nearly all pass. "I'll go first." "Would you step off that, please?" "Could you lift your feet a
  moment?" "Put her booty in with ours." Few lines at all; most openings are pictures.
- Fits the engine closest: forks that rejoin fixed stops = `through` rows; bench U/R/S = `either`; Choir alcove at
  the safe arrival = a `hub` offer; hard fights = elite; one follow-up; 12 parties, two kinds each to start.
- Drops defaults 2, 6, 7 with reasons (allowed: `dropped()` prints the reason).
- Costs: floor that tips and slabs that move (K9: module M, client M); practice ride from the menu (a new mode);
  preview a bench and back out; the ending redraws the route taken; a shut spur shown on the map; title changed away
  from the owner's two words (LN258's census, B5.17 sweep).
- No spoken dates, so no chronology needed.

### draft-1 (read whole, 1137 lines)

- Lines: pass, and funny where the speaker would be. Two lines carry the plan: the Provost's loudhailer speech (the
  paid-by tie) and the Deacon's "My order says the First Wheel lies past the front..." (the turn's cover).
- Its section 13 "To the bible" hands `story.ts` nearly field by field: ties, turn, hints 1/2/3, hook object and
  holders, must facts, dates, owner words. Collectible written to `deal()`.
- Costs: 27 parties (yard's largest pack is 43 kinds; at even 1 to 2 kinds a party this is past it); stop kinds
  "Someone" (15 choice scenes; no such `StopDoes`) and "Faces" (no stop sells power; a hub offer does); run-start pick
  of three with a cost; 9 optional steps on in-fight goals (`SymbolsGoal` only; core S, one ask); cross-act links that
  remember an amount; a boss opening changed by a flag; a walking cathedral and a tank as spots; "draw on the map".
- Seam 1-2's opening shows Big Pot only as "something huge and green": `story.seams` wants the next boss brought.
- Spoken spans (forty years, fifteen, sixteen) need a chronology if tagged.

### draft-2 (read whole, 800 lines)

- Lines: pass. Best refrain of the five ("Off the floor, please."). The intro's two Scuff lines recite the hook to
  nobody.
- Spine is already keyed to the check's slots (`a1.call`, `a1.cold-open` group, `a1.office`, ...). 15 parties.
- Check mismatches found by reading the checks:
  - Collectible: fixed piece at `a1.call` but the kit's act is 3; `deal()` only sets `fixed` on a scene of the kit's
    act, so `story.kit-fixed` fails every route. Parts found at Act 1 and 2 elites are not `finds` (act 3 only) and
    `carried` is an optional step taken half the time. "Anointers take the board's parts" against no-relic-taken.
  - Refrains "each placed in at least two scenes": `story.refrains` lists every sentence one speaker says in two
    scenes. Five refrains = five findings, unless default 12 is dropped with a reason.
  - Turn at Act 2's midpoint, hints 2 (Act 1), 3+turn (Act 2), 0 (Act 3): `story.tease-flat` on Act 3.
  - `office` is a spine slot in the check, but on a map a bench or fire is a stop a run may skip; boss 3's harm
    (`boss-3.stopper`) and Nan's Lucky story live there. The check would pass what the game does not show.
  - Most pool rows give no close ("—"): `story.no-way-out` (gate) until written.
  - Seam 1-2 opens on Gristle, not Trencher.
  - Event marked `ours`; the engine has no stop with choices. The dark patch as a map stop sells power.
- Costs: lines roped, stoppered, burned, eaten (K9: module M, client M) is most parties' chase; tips "next or lost";
  loss picture "shows who got her" (a picture a party); a chapel she skates on.

### draft-3 (read: 1 to 810 whole, 880 to 972; the names table and rows-met table skimmed)

- Lines: pass, the driest and best jokes ("He said that last year." "I've got four coins and a zine." "Then we're
  here early."). The zine's notes are every pool stop's way in, whole sentences in an old skater's hand.
- Fits the engine: rows 0 to 13 an act, midpoint at 6 and late at 10 every route crosses (`through`), a row of Rest
  before the boss (`beforeLast`), home as a talk once an act with no service (a row scene, `MapRules.scenes`), each
  piece with its lowest row (`caseRows`). Every piece has a way in and a way out. No dates. No kit (default 6
  dropped with a reason).
- The zine is hook object, run page and opening voice at once; it is in every scene, so `story.hook-object` cannot
  find a coincidence.
- Check mismatches: hints 3 (Act 1), 1 + the turn (Act 2), 0 (Act 3): `story.tease-flat` on Acts 2 and 3, though the
  draft says the hints grow. Event marked `ours` for the Spot and the Dark gods stop; the engine has neither.
- Costs: Spot stops (13: a picture and one optional trick; as written a free reward on one choice, WORDS rule 8, or a
  new stop kind); Dark gods stops; tips "next road or lost"; the boss's ground that wakes (K9); 15 parties + Bailiffs.

### draft-4 (read: 1 to 668 whole, 735 to 815; names and rows-met tables skimmed)

- Lines: pass; Tolley's are the best run of lines in the round ("He can sign anything." "Good. Keep it off.").
  Fails: the call's "...and nobody else can cancel it" carries the hook's rule.
- Spine table is in the check's form (day, slot, fight yes or no). Teases 1, 2, 3 with the turn at Act 3's boss: pass
  `story.turn-teased`. Ties seen on the spine. Kit dropped with a reason. Tolley's Report is a closing cutscene that
  names what ended in a form a person reads aloud.
- Costs: 25 parties and the pools are one party a piece (Act 3: 8 pieces, 8 parties), so the core marks cannot cut
  without emptying the pools; two parties take a find (no verb takes a relic); 5 choice scenes; drained-pool stops;
  "her next Levy fight is gone from the sheet"; slips that name the fight they land at (near L75 and delve's noise);
  loss "if the board is taken"; a tally of coins with no job; most pool closes not written; refrains listed by
  `story.refrains`; both act openings bring no boss; "the player may draw on the sheet".
- Near thing for another lens: the villain's signature on a paper in every act, behind three bosses (Her Mark).

### More engine facts (core/src/content.ts)

- `firstChoice`: the run's own first choice of one card or one relic, at the start or after the first fight.
- `PatternSwap`: a boss's action swapped by a flag, a filled step, or a kit piece of a kind.
- Late notes re-read at each append: 18 rows, LN257 to LN274, unchanged.

### Ranking (lens only)

1. draft-codex 2. draft-3 3. draft-1 4. draft-2 5. draft-4. Reasons in the report.

### Decisions

- No ask filed: the brief gives me two paths only, and which gap matters depends on the synthesis's pick.
- draft-4's nearness to Her Mark is named for the referee, not ranked on.

### Correction and close

- draft-3's Spots are 15 of 37 pool pieces (7, 5, 3 by act), not 13. The report says 15.
- Report written: `run/results/T2/r1/p0/judge-buildable.md`.
- Late notes re-read before finishing: 18 rows, LN257 to LN274, unchanged.
