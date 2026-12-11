# HS-C: the page's claims, every card drawn, look-alikes, judgments that keep a round, one counter for notes, a send-back's older work

Branch `yard-hs-c`, cut from the trunk at 97eb16549. The seat's notes are `harness-HS-c.notes.md`.

The owner, 2026-12-10 (BRIEF 5.29): "Maybe when you're playing and you notice that a card is bad, that's good data. It
doesn't mean throw the round out." WHY.md found that the second game's page kept its own copy of an engine rule, that
its fight page went blank whenever Drive Home was in hand and reached the trunk red, and that its two lights looked
like one card. This unit builds a check for each of those, a runner that keeps a round found weak, and two runner gaps.

## What was built, item by item

### 1. The page keeps no copy of an engine rule (cddf84a1d, 6df4e9279, 0b38b5280)

What "what the page says will happen" is read from, for any game:

- **The page's own claims, declared where they are drawn.** A claim is a page attribute, `data-says` (`stays`,
  `leaves`, `costs`, `hits` or `gains`), with `data-says-of` (what it is of), `data-says-n` (its number) and
  `data-says-on` (the action keys it is said of). It sits on the element that shows the words or the mark: a cost mark,
  a forecast's line, a tooltip's word on what stays or leaves (`Says`, `saysAttrs` in `packages/shell/src/page.ts`). A
  page's prose is never parsed for claims; a claim is stated next to what draws it.
- **What the engine did, from the observation.** `costs`, `hits` and `gains` are read from `FactsTable.truth` (it exists
  already: every number the page may show). `stays` and `leaves` are read from the new `FactsTable.where`: each thing a
  claim can name, with its place ("hand", "discard", "block:5", "beside").

What a game's client must expose:

- the claim attributes (the shell's `Card` takes `says` for its cost mark; the template draws one on every hand card);
- `facts.where` for the things its claims name;
- `engine.pack.enter(pack)` when its state wraps the pack's, as the second game's does (`{ inner, row }`).

The sweep is `harness/checks/page/sweep.tsx`. It runs every card kind of the pack, in one case for each picture the
pack's cases stand in. Each kind is played plain and upgraded, from a fight whose deck is ten of it. It draws the page
in hand, after up to four undoable steps (laid or played), and offered, at 1024 by 768 and 1440 by 900. It takes each
claimed action with the engine's own `step` and holds the claim to what the step did.

- **Generated test, no code of the game's own:** the template now carries `client/test/pages.test.tsx` and
  `client/vitest.config.ts`. A game's T7 copy gets both, and `pnpm gfx` runs a client folder's vitest config.
- **Check:** `page.says-true` (gate: T7, A1, A3, G2, G4, J1, F1, F6). It fails a claim the step does not bear out, a
  claim that does not read, a claim the facts cannot read, a client the sweep cannot reach, and a page that declares no
  claim at all. A page whose forecasts say nothing readable is not passed.
- **Plant:** `page.says-own-rule`, on the frame fixture. `?says=own` draws each hand card's cost from its base face in
  the pack's data. The engine plays an upgraded card at its upgraded face's cost. In the browser, at both sizes, an
  upgraded Scaffold Look's mark says 1 and its play takes 0 energy.
- **Row:** `B5.29-page-says`.

Read on the second game before it ran (a scratch copy with `enter` added): 0 claims read, so the check fails as
"declares no claim". That was my theory, and it held.

### 2. Every card renders, and the trunk refuses a red client (cddf84a1d, da4c5c3bf)

- **Check:** `page.every-card-renders` (gate, same stages), on the same sweep. It fails a page that throws, draws nothing,
  or leaves out the card in hand or on offer. Its fault names the line of the game's own code that threw.
- **Plant:** `page.card-throws`. `?ops=own` makes the frame fixture's fight page word each card's operations from a
  table of its own, with no line for a draw. In the browser, at both sizes, the page is blank with a Brace in hand.
- **On the second game (scratch copy):** 9,760 pages in 35 s. Every Drive Home page throws in hand and laid, plain and
  upgraded, at every place and size (`table.tsx:1229`). My theory said the reward page would draw each offered card.
  It was wrong for Drive Home: its reward page throws too (40 pages).
- **The stage end's loop** (`harness/run/client-suite.ts`, called from `stage.ts` `runLoops`). A stage end runs the
  game's client typecheck (every tsconfig in its client folder) and its suite (vitest, JSON report) when all of these
  hold:
  - the stage's diff from the trunk changes a file in the game's folder outside its client (the game's rules);
  - the game's manifest names a shell client;
  - none of the stage's lanes' loops is `pnpm gfx`.

  So the gameplay stages run it (T3, T4, T5, A1 to A7, F1 to F4). Graphics stages already run the client inside `pnpm
  gfx` and are refused on any red there.
- **A client red at the merged head** is run again in the same lane with the game's rules files as the trunk holds them
  (written by blob; the runner never checks out paths). Only red that is green with the trunk's rules refuses the merge
  (`client.red`), naming the tsc lines and failing tests.
- **The second game's client, red on the trunk today:** its next gameplay end (T5, running) leaves the client as red as
  the trunk had it, so it is not refused. It gets a line saying so. Its next screen stage's `pnpm gfx` refuses any red,
  so that stage mends it. A stage that makes the client redder is refused.
- **Row:** `B5.29-renders`.

### 3. Look-alike cards (cddf84a1d)

- **Check:** `page.look-alike` (advisory: T4, T7, A3, F1). From the words: two cards whose engine words open with the
  same sentence (each number read as #), and that end their turn in different places or differ later in what their
  words say stays or leaves. From the drawn page (where a client exists): two cards whose picture window wears one glyph
  once laid, or whose drawn words open alike, and that end the turn in different places (`facts.where`).
- **On the second game (scratch copy with a `where`):** Lampstone and Light the Room both wear the lamp once laid. The
  Lampstone ends the turn in the exhausted pile (beside the course), and Light the Room stays on its block.
- **Plant:** `page.look-alike-pack`. On a pack where Scaffold Heavy exhausts, it opens "Deal # damage." as Scaffold
  Strike does and wears the same glyph. In the browser, at both sizes, the two show the same glyph and the same opening.
- **Row:** `B5.29-look-alike`.

### 4. A judgment that carries tuning forward (645888ade, e9372d051)

The regate's withdrawal of a judgment (12265e3b0, 5e1f5c55f) stands, and its two tests pass with the fails naming the
gate's words.

- **The judge line** numbers the gate's own words: the graph's gate split at each `;` and each sentence's end outside
  parentheses. It prints the referee's two lists, read from the referee seat's result: `gate` and `tuning` (or
  `gate_findings`, `tuning_findings`, or `found[]` items marked `of`, `kind` or `against`: "gate" or "tuning"). A
  referee that wrote one list is printed as one list.
- **A fail** (`--judged S=fail`) needs `--unmet <n>[,<n>]` and is refused with none, or with a number that names no part.
- **A pass** may carry findings forward: `--carry "<stage>: <finding>"`, repeatable. Each finding becomes a maintainer's
  late note placed at that stage, written once.
- **The fix ladder** (`state.ts` `fixLoop`, `FRESH_DRAFTS`): the `new-drafts` rung is taken only when this failure and the
  one before it were of the gate's words. Otherwise the round revises, and the journal says so (`kept|<stage>|r<n>`). A
  judged fail recorded before `unmet` existed does not count as the gate's words.
- **Row:** `B5.29-round-kept`, held by the runner (`default: harness/cmd/advance.ts`).
- **Tests:** three dry-run scenarios (refusal and carry; ladder kept; ladder to new drafts).

### 5. Note ids (645888ade)

- **The id space is one counter.** A new late note is `LN<n>`, one past the highest LN number in every game's
  late-notes file and in the ledger beside the runs folder (or the one `--ledger` names).
- **The ids already written keep their meaning.** Ids to LN109 were numbered within each game. Beast's ledger rows LN6 to
  LN37 and delve's notes with the same numbers are two notes each; a row's scope says whose it is. Briefs and stop pages
  print each game's own notes as before.
- **`pnpm yard ledger check`** reads every game's late notes. It fails a clash past LN109: one id that two games' notes
  use, or a row of one game whose id another game's note uses.
- **The fixture fault** (a copied live ledger met a real id) is a test.

### 6. A stage's lane that holds an older round (332481e31)

A stage caught at a send-back keeps its work on its branch, and its next round starts from it. That design stands, and
where the trunk merges into the lane cleanly nothing changes. What the runner should do when it does not merge is now
what it does (`harness/run/carry.ts`). It acts at the first part of a round whose role is a send-back's ("again",
"following", "rerun"), when the stage's branch holds commits the trunk does not and the launch's merge of the trunk into
the lane conflicts:

- It lists them: `results/<stage>/r<round>/carried.md`, with the commits and the files they change.
- It writes them as a patch, `carried.patch`.
- It keeps the branch as `<branch>-carried-r<round>` (a branch is never thrown away).
- It starts the stage afresh from the trunk.
- It writes a late note placed at the stage: the round's first agent applies the patch or drops it, part by part, and
  says which and why. The late notes' cycle holds the round to answering it.

The launch's merge of the trunk then has nothing to conflict with. In the test, the conflict appears as before, then
with the carry the merge needs no hand.

### 7. HR's not-built list (691b757f7)

- **Built:** `pnpm yard note --game <id> --maintainers <row id> --why "<why>"`. It marks a note written as the owner's as
  the maintainer's, keeping its words, time and place, with one journal row. A note that quotes the owner is refused (bind
  it in the ledger instead).
- **Left, as asked:** the Rest room that offers a rest or a study, which is core's.

## What the checker must merge

- `loops/typecheck.ts` (not mine): add `"harness/scaffold/client/test"` to `NAMED`. The template's test project is new.
  It is clean (`tsc -p harness/scaffold/client/test`), and a game's copy is found by rule.
- Builder B's T3 referee: write its findings apart as `gate` and `tuning` arrays on its result, or mark each `found`
  item `of: "gate" | "tuning"`. The judge line reads either. If B chose other names, add them to `refereeLists` in
  `cmd/advance.ts`.
- The ledger: four new rows (`B5.29-page-says`, `B5.29-renders`, `B5.29-look-alike`, `B5.29-round-kept`); no existing
  row changed.
- The second game's LN106 and LN107 can be bound to `page.says-true` and `page.every-card-renders`
  (`yard note --game delve --bind LN106 --held check:page.says-true`, and likewise LN107). Both checks hold game rows.
- Files outside the listed areas: a new check group `harness/checks/page/` with its plants in `harness/plants/page/`.
  The screen group may hold no gameplay stage and must read a record, and these checks read the client itself. Also
  `harness/run/journal.ts` (one event, `carried`), the frame fixture's client (`games/stub-frame/client`: the planted
  pages), and the dry-run tests' two judged fails (now with `unmet`).

## Not built

- `page.says-true` holds only what a page declares. A client that draws a forecast with no claim attribute is not read.
  The check then fails it only when the page declares no claim at all.
- Claims about intents are not compared with the enemy turn. Core's forecast draws them, and `screen.truth` holds them.
- The look-alike reading from the words reads a fate by the chassis's own play. A game that lays cards through a
  module's payload (the second game's) gets its fate from the drawn page, or from what its words say.
- The sweep reads one case for each picture. A rule that changes within one picture, by a game's place not tied to a
  picture, is reached only through its cases.
- The client-suite end runs when the game's folder outside its client changes. A rules change under `packages/` made by
  a harness unit is not a stage end and runs nothing there; `pnpm gfx` of the next screen stage reads it.

## What each live game must change

- **The second game, its next screen stage:** give its engine `pack.enter` and its facts a `where` for laid and standing
  cards. Draw its forecast words (what stands on the face, a wall's health after the Work, the cost of a lay) with the
  shell's claim attributes. Copy `test/pages.test.tsx` and the vitest config's include from the template. Mend the 44
  red tests (table.tsx's line for `hitStanding`). Give the Lampstone and Light the Room each a look and opening words of
  its own.
- **The third game, its next screen stage:** copy the template again. It now draws a cost claim on every hand card and
  carries the generated test. Give its facts a `where` for anything its page says stays or leaves (a cage).
- **Both, from the next judgment:** a fail names the gate's words with `--unmet`, and a finding of tuning goes forward
  with `--carry`.

## The stage texts

T4's text gains one line: two cards whose words open alike and differ in what stays or leaves get words of their own
(`page.look-alike` lists them). T7's text is at its 500-word page already, so it is unchanged: the two page gates' `needs`
reach the T7 brief's gate section, which says what the client must declare.

## Run at the head

The browser check: the frame fixture was built (`pnpm client:build --game stub-frame`) and loaded in headless Chromium
at 1024 by 768 and 1440 by 900, with an upgraded Scaffold Look's fight loaded through `__yard.loadSave`.

- **As it is:** each hand card's mark says 0 and carries `data-says="costs"` of energy, n 0; the play takes 3 to 3.
- **`?says=own`:** the mark says 1 (n 1), and the play still takes 3 to 3. That is the page's own rule, and it is wrong.
- **`?ops=own`, with a Brace in hand:** the page is blank, with "the page's table has no line for the operation draw".
- **The look-alike plant**, built as a scratch game and removed after: Scaffold Strike and Scaffold Heavy wear the hit
  glyph and open "Deal 6 damage." and "Deal 12 damage. Exhaust.".

The suites and checks at the merged head are in `harness-HS-c.notes.md`, last section.
