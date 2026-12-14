# Harness unit HY, builder C: the art handoff, the slice's words, a pose off the ground, a closed road, someone away

The owner wants to one-shot these roguelikes (BRIEF 5.27), and the session handed Last Train's art to another model by
hand. This seat builds the shell every new game is drawn by, the scaffold its client starts from, the words the chassis
prints, the screen checks and the art tools. Branch `yard-hy-c` (cut at `ab4cdf0ea`); log
`yard/notes/harness-HY-c.notes.md`; the asks it closes `yard/notes/harness-HY-c.commands.sh`; the plan
`yard/notes/harness-HY-plan.md` on `yard-hy-a`.

## What was built, with its commits

1. **The art handoff (gap 3, HY-3; `04aaad332`).** `pnpm art:handoff --game <id> [<style>] [--out DIR] [--since FILE]`
   (`yard/tools/art/handoff.ts`) writes `art-handoff.json` and `art-handoff.md`, by default in `yard/runs/<id>/`, after
   reading the handoff it replaces there. Its shape (`Handoff`): every key the content, the art tables and the art checks
   name (`file`, `kind`: card, relic, pose, face, person, place, panel, logo; `what` in words, the game's relic word
   included; `name`; `subject`, the tables' words; `waiting`, why it has none; the full `prompt`; `named` by content or
   tables; `checked`, whether the art checks ask a picture of it; the canvas `size` and `clear`; `shownBy`; `has`:
   final, raw, stand-in or nothing, with each path), the finals no key names (`unclaimed`), and `since`: keys added,
   dropped and renamed (a key gone and one new of the same kind and pose with the same name, else the same subject), keys
   whose words changed, and finals gained and lost. Every path is from the repository's root. It generates no image.
   Proved on the fixture game `kiln` (`tools/art/test-handoff/repo`, `handoff.test.ts`, 8 tests): every key and none
   besides, a card id and a foe id renamed with their names kept read as renamed, a place keyed again with its scene
   kept as renamed by subject, a dropped card takes its stage piece with it, finals gained and lost, nothing names the
   machine's folders, a second run on the same content changes nothing; a scaffold game lists no key.
   Three defects met on the way, each fixed with a test red before:
   - a logo's final (`logo.<id>`, three on Last Train's trunk since LN375) was a name the art check could not place, so
     every art part reading those finals failed with `art.unnamed` (`check/batch.ts`, `check.test.ts`); the art tables
     now carry logos (`GameArt.logos`, `logoPicture`), finished as cut-outs;
   - `pnpm art:finals` removed every listed final with no raw image, so rerunning it would have deleted the 139
     pictures the other model delivered as finals; it now removes only a final whose raw was set aside
     (`rejected/<style>/<file>.a<N>.png`) and keeps and lists the rest (`Report.kept`; `finals-data.test.ts` red before);
   - the art checks' coverage asked each case for `bg.case.<case id>` whatever plate it stands on: the sixth game's 27
     fights stand on its acts' district plates and were asked 27 pictures nothing draws; it now asks the plate each case
     stands on, once (`check/game.ts placesOf`, `check.test.ts`). Every other live game's plates are `bg/case/<id>`:
     nothing changes for them.
   **Against the session's hand-made file** (Last Train, the tool run on a scratch root holding the art run's names):
   156 keys, 138 with a final, 18 with nothing (14 case plates and 4 boss contact frames, all asked by the checks), 51
   finals no key names (48 cars, 3 logos). The differences, and which is right: (1) the hand-made gives every card its
   car; the tool lists cars only where the tables name them (10), since the game's pose plan has no `pieces` line: the
   hand-made is right about what the game draws, the tool about what the game states, and the fix is the game's
   `style/poses.json`; (2) the content names 14 case plates the checks ask for, the hand-made lists the 3 act places
   the tables paint: both true, and the content's cases must stand on the act places; (3) four bosses' contact frames,
   which the pose plan asks and nobody painted: the tool is right; (4) `brand_hand`, `hound`, `model_one`, `bell`,
   `big_whistle`: the hand-made calls them ids the content does not use, the tool lists them as keys the tables alone
   name: both right; (5) the logos: the hand-made names them in words only, the tool lists them as finals no key names
   until the tables' `logos` name them: the tool is right.
   When it is written: first at T7's start, once T5 has closed the numbers and the forks (T5's rounds still add, rename
   and drop cards; T7 is the first stage whose screen reads pictures by key), then at the end of each later stage that
   changes a content key (T7's fix rounds, A1, A3, A4), each printing its change list into that stage's report beside
   `stage-sample.json`. G1's text (mine, `76edc6205`) says that art another model paints is handed over with it.
2. **The slice's words (`ed0c5206e`).** Core `Words.standingPile` (the piles line's word for what stands on a module's
   board), `Words.plainEnd` (the condition a forecast holds under where the turn ends more than one way); a typed end of
   the turn whose number the listed one does not say is refused; the narration names a lead and a made card from the
   step's own events; the wiki reads `rulesOf`. The first game's text digest holds (`text-digest.test.ts`).
3. **A pose off the ground (`3026d31c6`, `de5d60701`).** `FigureData.lifts` to the finals' `CharacterEntry.lifts`
   (stage units); `liftsOf` to `StageFigure.lifts`; the rig stands the pose that high, the shadow on the floor, at every
   motion level; the client template carries a `LIFTS` table.
4. **A closed road and a stop taken off the map (`46384f0fe`).** `MapFacts.shut`, `MapStopFacts.lifted`,
   `ATTR.pathShut`, `ATTR.stopLifted`; `RunMap` draws the game's word across the road and a hole where the stop stood.
5. **Someone away (`511a97a52`).** Lint `Person.away`; rule 1 fails a piece a sampled run deals while they are away
   (plant `story.away-speaks`); the sampler deals a row's stop after a row scene with no fight.

## The asks, one sentence each

Answered (closed by the commands file, run twice on copies of the run folders, the second changing nothing):

- last-train **T5-standing-word**: `Words.standingPile` names the count ("In cars"); the fittings heading of
  `play:session show --all` is builder B's half.
- last-train **T5-nothing-now-lay**: with `Words.plainEnd` ("if you lay nothing") a move that changes nothing and
  Incoming say they hold for the plain end where the turn can end more than one way.
- last-train **T5-car-took-words**: held since T3-contract 1 by `Words.takenAfterBlock`, which names whose the share is
  and puts it after Block; a test plays the fourth game's line.
- last-train **T5-lead-id**: a lead the day goes straight to is named by its title (seed 1001480: "New lead: Heelers").
- last-train **T5-cinder-name**: a card made and spent in one step is named by its kind, never `card #<n>`.
- last-train **T2-away-span**: `Person.away`, rule 1's away reading and the sampler's row order, each with a test.
- only-skating **T5-land-match**: a typed landing whose number differs from the listed one's is refused with the ends.
- only-skating **T4-wiki-rules-at**: the rule book reads `rulesOf(game, m)`.
- only-skating **T6-pose-lift**: the lift travels from the art tables through the manifest to the stage.
- only-skating **T6-map-shut**: `MapFacts` holds both and `RunMap` draws both; the game's client hands them over.
- beast **T4-cage-words**: mended on the trunk (`b81bbda9f`, `62b0183ef`), set aside by the plan, closed here.

Given and not answered, each left open:

- **HX-NH1** (3): not built; a registry check needs the stage contract's record made at the gate (a record kind in
  `harness/run/records.ts` and `loops/client.ts`, builder A's) and the spec writing it (`stage-contract.spec.ts`, mine):
  the design is below.
- beast **T4-incoming-hold** (3): half held: `Words.plainEnd` says which end the forecast is for; each payload's own
  figure ("0 if you hold the door") waits on the observation's forecast for each payload (builder B), which the text then
  prints.
- last-train **T6-train-stage** (its rest) and **T6-moving-ground** (2): not built; a moving ground is a stage that moves
  at rest, which the stage contract and the rest checks now fail, so it needs a ruling on what "at rest" holds first.
- the rest of the plan's rows at 2 and 1 (T5-target-slot, T5-boss-map-pay, T5-card-now, T5-offer-gloss, T5-kept-page,
  T7-step-clump, HV-NH7c, HV-NH7d, combo-one-way-page, T2-ending-by-fact, G2-names-art, T1-questions-answered,
  B5.17-hook-swept, G2-seed, G2-run-history, HV-NH3, HU-NH5, combo-boss-line): not reached this sitting.
  T5-target-slot is a switch (the first game's action names would move its digest); T5-boss-map-pay is core's
  `MapStopView.says` (builder B).

## For the checker: lines in other builders' files

- **`yard/harness/stages/T7.md` (A)**, after the stage-sample sentence: "Write the art handoff:
  `pnpm art:handoff --game <game> --out <report folder>`; the report names `art-handoff.md` beside `stage-sample.json`.
  Where the late notes hand the art to another model, it paints from that file, and its finals land where the file says."
  And in the slice's paragraph, "A picture the slice lacks is painted through the art tool as one small batch" holds
  only for a game whose art the late notes do not hand over (LN371, LN372, LN374).
- **`A1.md`, `A3.*.md`, `A4.md` (B)**: "A stage that adds, renames or drops a card, relic, foe or place runs
  `pnpm art:handoff --game <game>` again, and its report carries the change list."
- **`packages/players/src/session.ts` (B)**: head the relics list of `show --all` with
  `capital(pluralOf(relicWord(words)))`, the other half of T5-standing-word.
- **core's observation (B)**: a forecast for each end the turn may take, `EncounterView.incomingIf` say, which
  `protocol/src/text.ts`'s Incoming line prints after the plain end's (T4-incoming-hold).
- **`yard/package.json`** (no builder's): `"art:handoff": "node tools/art/handoff.ts"`, added here.
- **HX-NH1, if the next unit builds it**: a record kind `stage` in `harness/checks/types.ts` and `run/records.ts` whose
  plan runs `playwright test stage-contract` with `YARD_GAME`; `stage-contract.spec.ts` writes each test's result and
  the client's build id into `loops/.cache/<game>/stage-contract/`; a check `screen.stage-contract` (T7, J1, F1) fails
  each failed test and reads another build's record as unread. Bound to LN371 and LN372 by `pnpm yard note --bind`.

## The first game

Nothing of it moved. `packages/sim/test/text-digest.test.ts` is green at `ed0c5206e` (every word change is a switch
whose absence reads as before; the narration's new names fill only names no screen gave). No file under
`games/four-dollars`, `packages/content-noir` or `packages/client` changed, nor the sim, nor core outside
`core/src/text/words.ts`, which gained two optional fields: the trace gate's play reads none of it.

## What each live game meets at its next stage

- **last-train (T5, then T7)**: T7 runs `pnpm art:handoff --game last-train --out <report>` and reads its change list
  against `yard/notes/last-train-art-handoff.json` (the five differences above), adds `pieces` for its cars to
  `style/poses.json`, `logos` to its art tables, stands its cases on the act places or paints the 14 plates, decides the
  bosses' contact frames, and sets `standingPile`, `plainEnd` and `takenAfterBlock` in its words.
- **only-skating (T5, then T7)**: T7 gives its ollie its `lifts` in the art tables and hands `MapFacts.shut` and
  `lifted` from its modules to the run page; its typed landings are held to their sums.
- **delve (A3)**: nothing it plays changes; its wiki says its modules' rules as tuned.
- **beast (T5 r7)**: nothing it plays changes; `plainEnd` is a word it may give for its door.
- **mothlight**: the art checks now ask its district plates, not 27 case plates.

## Not built, or not held

1. HX-NH1 (above). 2. T6-moving-ground and the rest of T6-train-stage (above). 3. The handoff writes no
manifest entry for a figure delivered as a final: the stage stands such a figure only once `pnpm art:finals` has a raw
of it, or its client measures it. 4. Rows at 2 and 1 not reached (listed above).

## Suites

See the log's last entry for the numbers at the head.
