# Her Mark's words: the build

The plan for putting `words.json` into the game: the words, the screens that must change so the words can be fewer, and the pictures that now carry what the words no longer say. It follows the form of `../story-v3/BUILD.md`: each unit gives its files, what it does, its check and what it must not touch. It is written for the builders; the owner's reading copy is `WORDS.md`.

Paths are relative to the repository on branch `yard-words`, as the files are there. `content/` is `yard/packages/content-noir/src/`, `ctest/` is `yard/packages/content-noir/test/`, `client/` is `yard/packages/client/src/`, `ktest/` is `yard/packages/client/test/`, `e2e/` is `yard/packages/client/e2e/`, `bible/` is `yard/games/four-dollars/bible/`, `tools/` is `yard/tools/words/`. The loops are `yard/loops/README.md`'s: `pnpm game`, `pnpm game:soak`, `pnpm game:frames`, `pnpm gfx`, `pnpm gfx:input`.

## Summary

- **One table.** `words.json` holds every string a player reads that is not rules text: 2761 entries, 2689 census rows (1319 kept, 689 rewritten, 681 cut) and 72 new strings (68 shown, 4 cut). `node tools/words/join.ts --check` keeps it whole: every census row once, no word `VOICE.md` bans, `first-run.new.md` held.
- **A tool applies it, and can apply it again.** W1 writes each entry into the content, the client, the bible and the tests by its key, and its check re-walks the game. Branches that land later (Acts 2 and 3, now being built in `yard-story` to `STORY.md`) take their words from the table, and W1 is run again on the trunk.
- **Fewer words need different screens.** No case-card screen; no office on an act's first day; arrivals drawn in the office with no page; the lead card's portrait and one line; a close spoken by the face beside it; the board and the map drawing their states; the first fight showing how to play. Each is a unit below with the screen checks it must keep green.
- **Pictures carry the rest.** Section 4 lists every picture to paint, every word to set on a picture in code, and what already exists.
- **Act 1 first.** Section 5's order makes Act 1 playable in the new words before Acts 2 and 3 are built.
- **No number moves.** No step, symbol, flag, case, enemy, exhibit or relic effect changes. The trace gate moves only by the content hash.

---

## 0. How a unit reads

Each unit gives its **files**, what it **does**, its **check** (the tests it adds or changes and the loops that must pass) and what it **must not touch**. A unit is done when its check passes at its head and `pnpm game` and `pnpm gfx` are green. A unit that changes content re-records the trace with `pnpm game:soak` in the same commit.

Three rules hold for every unit:

- **The table is the source.** A string a player reads comes from `words.json`. A unit never writes a line from `STORY.md`, `BUILD.md` or a section's read-through by hand: if the table lacks a string, the string is added to its section's `sections/<section>.words.json`, `node tools/words/join.ts` is run, and the line is built from the table.
- **Rules text is not in the table.** Card, relic, status and intent text stays as `BRIEF.md` 5.4 and the rules have it. Four card and relic texts have faults the chrome reader found (Marked Deck's and Telephone Slug's "next turn,"; Crime Scene's point; Blank Check's Grit on enemies; "encounter" and "spend limit" where the screen says case and spend slot); they are a rules unit's, not this plan's.
- **Leave the anchor, the harness and the records alone.** `yard/packages/content-anchor`, `yard/games/anchor`, `yard/notes/`, `yard/playtests/` and `docs/yard/BRIEF.md` stay as written. A `yard/harness/` file changes only in a harness stage (W12's plants).

---

## 1. The words

### W1. Apply `words.json` (a tool)

**Files.** New: `tools/apply.ts` and its test. It writes: `content/**` (the cases, leads, hooks, story, flags, people, city, wiki, words), `client/**` (each `file:line` key), `yard/packages/protocol/src/runlog/words.ts`, the bible `bible/story.ts`, and the tests that quote a string it changes (`ctest/*.test.ts`, `ktest/**`, `e2e/*.spec.ts`).

**What it does.**

- For each entry whose key the census reads from the built game (`content.*`, `noirStory.*`, `leadHooks[*]`, `noirCity.*`, `wiki.*`, a `yard/packages/.../file.ts:line[:n]` key), it finds the string literal that holds the entry's `old` and writes `new` in its place. A client key names its file, line and the nth string on the line. A content key names its object: the tool looks for the literal under `content/` and, when the text stands in more than one place, keeps to the file that defines the key's case, lead, person or flag. A literal it cannot place alone is listed, never guessed.
- A cut (`new: null`) removes the field where the data type allows it (an optional line, a close's speech, a tooltip). A required field the screens no longer show (a case opening, a passage, an act call, a caption) is removed by the interface unit that stops showing it (W3, W4); until then the tool lists it as waiting on that unit.
- A `plan:` entry (a line `STORY.md` plans and the game does not hold yet) is skipped: the team that builds that case takes its words from the table. A `new:` entry is placed by the unit that builds its screen (W5, W6, W11); the table names it.
- In the bible it rewrites each `say(...)` line whose text is an entry's `old` (a built line, or the plan's line under a `plan:` key) to its `new`, and removes the line when the entry is cut; a bible line it cannot match is listed for a person.
- In a test file it rewrites a quoted `old` to `new` only when the text is unique in the content, so a test that quotes a line keeps quoting the same line.
- `--check` writes nothing; it runs the census walk (`tools/census.ts`'s rows) and fails when a built key's text is neither its entry's `new` nor (for a key waiting on W3 or W4) listed as waiting. Run twice, the tool changes nothing the second time.
- **Re-keying** (`tools/rekey.ts`, its rules in `tools/rekey-plan.ts`). A client key is its file and line and a content key its object's path, so a branch that moves a file's lines, renumbers a list or builds a plan line gives a string a new key. On a current census, `node tools/words/rekey.ts` renames each entry whose key shows neither its old nor its new text to the one other key of its file (a client key) or its object (a content key) that shows it; same-worded entries whose strings stand at as many keys pair in order. A built `plan:` line, or a `new:` string set in code, takes the one built key that shows its text exactly, in the case its slot names, else in its section's act. A cut whose string is gone is retired when another string follows to its key. Everything else it lists with what its key shows now, and the strings no entry holds; it lists too what text alone would guess (check A2): a settled entry whose words a string no entry holds shows in its scope (a copy set on its line may hold its key), and a plan line still planned while a built string of its scope reads within a word or two of it (built in other words); a person settles each (`--with <answers.json>` takes a person's renames through the same section files), and a section's writer gives each unheld string an entry under `VOICE.md`. It writes the section files, then runs `join.ts`, `census.ts`, `census.ts sections` and `join.ts`; `--dry-run` writes nothing; run twice, it changes nothing. The commands in order for the merge with `yard-story`, and what they gave on it: `notes/rekey-report.md`.
- **The intro's version.** The intro's words change, so `INTRO_VERSION` in `content/story/channels.ts` becomes 3 in the same commit (section 6, K9), and a profile that saw version 2, the owner's among them, sees the new panels once. The tool writes strings only; the builder raises it.
- **By hand beside the tool.** The builder, in the commit that runs the tool: raises `INTRO_VERSION` (above; `client/test/run/intro-version.test.ts` pins the panels' words to their version by hash and fails until it is raised and the new words' hash recorded); writes each line's speaker (W2: the tool leaves the built speaker, so on W1 alone Augie's face stands beside "Ma sent you, didn't she?"; W1 lands with W2, section 5); takes the strings the tool removed off the carbon test's list (`ctest/vocab-text.test.ts`, the built strings that still say it: the test fails while it names a string the game no longer shows); gives `RouteButton` in `client/run/LeadCard.tsx` the other route's name, `other`, and runs the tool again for `LeadCard.tsx:247` and `:247:2` (W5's screen; the one pair the tool cannot place); settles what `rekey.ts` lists; then runs `node tools/words/census.ts` and `node tools/words/rekey.ts` once more, since a middle line `apply.ts` removes (the wiki's standard list) moves the keys after it and the re-key step follows them. The tests that still fail, by kind, are each unit's: `notes/rekey-report.md`.

**Check.** `tools/apply.ts --check` passes. `node tools/words/census.ts` rewrites the census from the changed game, then `node tools/words/join.ts --check` passes on it (it accepts a census that shows the new text). `ctest` and `ktest` green; `pnpm game:soak` re-records the trace, and only the content hash moves. A regression test for the owner's report (BRIEF 5.21): `ctest/vocab-text.test.ts` gains a ban on "carbon" in any string a player reads (content, client, wiki), as `join.ts` bans it in the table; it fails on the build before W1 (the intro, the call, the caption, the blotter's tooltip) and passes after.

**Must not touch.** Any number, step, symbol, flag id, case id, enemy, exhibit or relic effect; save keys; rules text; `yard/harness`.

### W2. Who says each line

**Files.** `content/story/types.ts` (the `Told` and lead types), `content/story/act1.ts`, `act2.ts`, `act3.ts`, `content/act1/leads.ts`, `content/act1/hooks.ts`, `content/hooks.ts`, `content/people.ts`; the same for Acts 2 and 3 as they are built; `ctest/story.test.ts`.

**What it does.** A close's speech, a lead card's line and a fight's line each carry the person who says it (`by`, a person id with a portrait), because `VOICE.md` rule 1 puts a face beside every line and the screens draw that face. The speaker of each line is in its section's read-through, in the screen's description ("the landlady's portrait beside her words", "Bridget, in its corner"); the builder writes the table from there. A close may have no speech (its picture carries it) and may have two (the school: Augie, then Stanley). Augie speaks only his narrated lines (`VOICE.md` rule 3): intro panel 4 and the school's close in Act 1, closing Act 1's panel 3, and the ending's court line.

**Check.** `ctest/story.test.ts`: every close, lead line and fight line with a new text has a speaker; every speaker has a portrait key in the catalog or in section 4's paint list; Augie speaks no line outside the list above.

**Must not touch.** The text (W1's); the cases' numbers.

---

## 2. The screens the voice needs

### W3. No case-card screen, and no office on an act's first day

**Files.** `client/run/CaseCard.tsx` (retires), `client/shared/app/store.ts` (the flow from FOLLOW, from the act card and from an act's opening panels), `client/run/hub/Prologue.tsx`, `client/encounter/EncounterScreen.tsx` (the name over the first frame), `content/story/channels.ts` (the act calls), `ktest/run/telling.test.ts`, `e2e/screens.spec.ts`, `e2e/act1.spec.ts`, `e2e/run-screens.spec.ts`.

**What it does.** FOLLOW goes straight to the fight; the lead card has named the case. A case with no lead card (each act's cold open, each boss, Act 2's Last Rally) shows its name over the fight's first frame for a moment, as the hand is dealt. Each act's day 1 holds its cold open and nothing else to choose, so it has no office and no map (WORDS rule 8): Act 1 goes from the act card to Somebody's Been in Her Room, Night Court or Fulton Street; Act 2 from its opening's last panel to Section Four; Act 3 from its opening's last panel to the Ball. The act calls and the case openings go (W1 lists them as waiting here). The case card's tooltips (`CaseCard.tsx:21` to `:130`) go with it.

**Check.** `telling.test.ts`: from the act card (Act 1) and from the last opening panel (Acts 2 and 3) the next screen is the fight, with the case's name over it. Frames: the first frame of each cold open, the Ball, the Last Rally and each boss, with the name drawn. `e2e/act1.spec.ts` and `screens.spec.ts` updated for the flow; `pnpm gfx` green.

**Must not touch.** The cold open's freeze and thaw (the frozen first frame, black, the panels); the rules' turn order.

**Note for the story checks.** The bible's seams list a safe place (`{ kind: "safe", place: "the office" }`) before each act's first case, and `story.seams` (advice) asks for one. Rule 8 removes it: the office on day 1 offers one choice. W12 takes the step out of the bible; Section Four has no enemies, and the heal and the opening panels stand between the boss and the Ball.

### W4. The office: arrivals drawn, no pages

**Files.** `client/run/hub/Office.tsx`, `client/run/hub/Hub.tsx`, `client/run/hub/Close.tsx` (the walk home), `content/story/tell.ts`, `content/story/joins.ts`, `content/telling.ts`, `content/story/channels.ts`, `yard/tools/art/hub.py`, `yard/tools/art/scenes.ts` and the office's manifest (`hub.office.base.hotspots`, `props`, `arrivals`), `ktest/run/hub-city.test.ts`, `ktest/run/telling.test.ts`, `e2e/run-screens.spec.ts`.

**What it does.**

- A lead's arrival is part of the office: the telephone ringing; a card in the door; smoke at the window and a neighbor shouting up; a face behind the door's glass; a note, a pawn ticket or a toe tag under the door; the paper on the mat; chalk on the frame. A new pin appears on the wall map. No page rises and nothing waits for a click. The passage text goes (W1 lists it as waiting here). Which arrival brings which lead, act by act, is in `sections/act1.read.md`, `sections/seams.pictures.md` (Acts 2 and 3) and section 4.
- The office's day-of-act changes are pictures: Act 1 day 9's chalked cage and the road kid's one line at the glass (the only line the office speaks); Act 2's rain, day 5's toe tag, day 7's gray glove on Ida's paper, day 10's handbill; Act 3's gas lamp lighting itself at the act's first office (day 2), Cable Street's lamps (day 5), the lamp on the landing (day 9). The toe tag, the handbill and Act 2 day 5's note open large when pointed at, their words set in code (W11).
- No caption. Ida's paper on the blotter, pointed at, opens large to its witness line, every run, in Acts 1 and 2 (its tooltip is "Ida's paper"); in Act 3 the blotter is bare, with the kit's pieces on it.
- A day off's close is a picture with no words (the desk at two; the cot, shoes on; the shop's keeper). After a day in the office there is no walk home: the day goes to the next morning. Walking the beat is a dotted loop on the map.
- A padlock on the cot and the lamp says why under the pointer: "You can take a day off once you've followed a lead this act." (`new:office:padlock-no-lead`), "You can't take a day off two days running." (`new:office:padlock-yesterday`).

**Check.** Frames: the office with each arrival kind; Act 1 day 9 with the road kid's line; Act 2 days 5, 7 and 10; Act 3 days 2, 5 and 9; the blotter's paper open; a padlock's tooltip (`pnpm gfx:input`). `hub-city.test.ts`: no passage page shows; the walk home follows a case and never a day off. `pnpm gfx` and `pnpm gfx:input` green.

**Must not touch.** The calendar's rules (rule 185), the days off's rules, the leads' arrival days.

### W5. The lead card

**Files.** `client/run/LeadCard.tsx`, `client/run/hub/CityMap.tsx` (the card over the map), `content/act1/leads.ts`, `content/act1/hooks.ts`, `content/hooks.ts`, `content/story/act1.ts` (who brought each lead, and the lead-in of a handed-on lead), `ktest/run/hub-city.test.ts`, `e2e/act1.spec.ts`.

**What it does.** A lead card shows its case's picture, its title, its days as dots, its pay as symbols, FOLLOW, and one short speech by whoever brought it, with their face in its corner and their name under it the first time a profile meets them (W9). A card whose title says it has no speech, only the face (Big Sal's Back Office shows Sal's calling card). The card has no back. A lead handed on at a close carries that speaker's lead-in before its line, only on a card that person brought ("Here's one for nothing.", "Want a tip? Costs a dollar.", "Old Tuesday sent me."). A split lead (Mr. Ashworth's Letter) has two FOLLOWs, each with its route's name under the pointer. The calendar's marks show on every card from their day, their words under the pointer (Act 1 day 9, Act 2 days 5 and 9, Act 3 days 5 and 9). The Casebook shows the same line, never a longer one.

**Check.** Frames: a card brought to the office, a handed-on card with its lead-in, a card with no speech, the split card, a card with each calendar mark; the lead gallery `pnpm gfx` draws. A test: every lead has a bringer with a portrait key, and its card shows at most one speech.

**Must not touch.** The leads' days, pay and arrival rules.

### W6. The close

**Files.** `client/run/hub/Close.tsx`, `client/run/Reward.tsx`, `content/story/types.ts`, the story files, `ktest/run/telling.test.ts`, `e2e/act1.spec.ts`.

**What it does.** A close is the case's picture dimmed, the speaker's portrait beside one short speech read in a breath (W2), and in front the found thing (the schedule, the bedroll, the ledger page, the letter). A close may have no words. A lead handed on is a pin under a thin rule with its name. The reward has no heading over the cards: an elite's or boss's portrait heads the receipt.

**Check.** Frames: a close with one speaker, the school with two, a close with none, a close handing on a lead, an elite's receipt. `pnpm gfx` green.

**Must not touch.** The rewards' rules and numbers.

### W7. The board draws its states, and the first fight shows how to play

**Files.** `client/encounter/CaseBand.tsx`, `band.ts`, `SpendClip.tsx`, `guide.ts`, `IntentChips.tsx`, `EnemyPlate.tsx`, `Standers.tsx`, `client/run/hub/Margin.tsx`, `client/shared/session/profile.ts` (`taught`), `ktest/encounter/*`, `ktest/run/note-place.test.ts`, `e2e/act1.spec.ts`.

**What it does.**

- **The first fight, once a profile.** Before the notes show, a pale card rises from the hand and slides onto the lit step, its symbols light the step's, and the card is spent; a second pale card goes to the ragpicker and his number drops; a dark figure waits in the doorway with «1» on him, the turns until he comes in. The notes then say only "Fill the steps to close the case.", "Drag a card here to spend it instead of playing it." and "Another one comes in next turn."
- **The rival's track** is drawn red in every case with the runner's face on it and what it costs at its end; the tooltips and the log call it the red track.
- **The optional step** is a dotted frame with its pay drawn on it, and its note says "This one is optional. It pays if you fill it." once a profile.
- **A step's dots**: each symbol it needs is a dot, filled as it is placed.
- **A move's name** shows over the one who makes it, his face beside it, never in the band of steps (the butler's Feed the Fire).
- **A room's chip** never says a word twice: its name is the thing, its moves what it does (The Lake: Cold water, Rising water).
- **Act 3's kit**: four slots on the run bar from Act 3's start, each piece's name under the pointer; the first piece a profile sees land brings the note "You'll need these in the last case, and you can carry four." (`new:run-bar:kit:note`); at the mirror each ritual step is drawn with its piece's picture; an answered move shows its new name in place of the old with no caption.

**Check.** Frames: the first fight on a new profile (the demonstration, then the notes) and on a second run (no demonstration); a case with a red track; an optional step; Act 3's run bar with a kit and the mirror's steps. `note-place.test.ts` with the new notes. `pnpm gfx`, `pnpm gfx:input` green; `e2e/act1.spec.ts` plays the first fight.

**Must not touch.** The steps' symbols, numbers and order; the rules.

### W8. The map

**Files.** `client/run/hub/CityMap.tsx`, `client/run/hub/District.tsx`, `client/run/hub/Margin.tsx`, `content/city/harrow.ts`, `ktest/run/hub-city.test.ts`.

**What it does.** The first time a profile opens the map, each district's name shows on it and each pin lifts once while the day strip's next square glows; after that names show only under the pointer. A pin ringed in red shows a relic among its pay. A lead's last day is a red last dot and a curled corner. A red string joins two pins that lead to one case. The office is the shoe repair's iron boot sign, OFFICE under the pointer. Closed districts are haze, with no teaser. The notes, once a profile: "Each pin is a lead. You can follow one a day.", "Leads ringed in red are harder and pay a relic.", "This one goes cold after today.", "Both pins lead to the same case, so you can only follow one."

**Check.** Frames: the map on a new profile and on a second visit; a last day; two pins with a string; a red-ringed pin. `hub-city.test.ts`. `pnpm gfx` green.

**Must not touch.** The map's painting and the districts' rules.

### W9. Names once a profile

**Files.** `client/shared/session/profile.ts` (`taught`, or a `named` set beside it), `client/run/LeadCard.tsx`, `client/encounter/EnemyPlate.tsx`, `client/encounter/Standers.tsx`, `ktest/run/intro-version.test.ts` (as the pattern), a new `ktest/run/named.test.ts`.

**What it does.** A person's name shows under their face the first time a profile meets them, on a lead card or a plate, and not again: Old Tuesday, Doc Hennessy, Big Sal, Rosa Quill, Nell Pacek, Benny Lusk, Matt Gorski, Harlan Dunne, Lt. Abel Strand, Alderman Ashworth, the night foreman and the rest the read-throughs mark "his name under him the first time".

**Check.** `named.test.ts`: a name shows on the first meeting and not the second; a new profile starts with none. Frames for both.

**Must not touch.** The save keys.

### W10. The game's own words, the summary and Room 9

**Files.** `client/run/hub/Margin.tsx` (the notes; its 8-word limit goes, since WORDS rule 6 budgets the screen, not the sentence), `client/run/NewRun.tsx`, `client/run/Title.tsx`, `client/run/Over.tsx`, `client/run/Room9.tsx`, `client/shared/ui/RunBar.tsx`, `yard/packages/protocol/src/runlog/words.ts`, `ktest/run/room9.test.ts`, `ktest/run/her-mark.test.ts`, `e2e/acceptance.spec.ts`, `e2e/screens.spec.ts`.

**What it does.** The table's chrome words, with the screens they need: the new-run screen with no quotation and the record notice on a profile's first run only; the run bar with no act and no HARD; the summary with no seed, no COPY and no CASE CLOSED stamp, Strand's line only on a profile that has lost a run, beside his Room 9 portrait squaring the statement and with no name under it; the lost tile struck through, its tooltip "You died here."; Room 9 with no heading, the panel's corner «ROOM 9, FOURTH PRECINCT», one thing on the table a scene (the coffee, a blank toe tag, the statement and the pen, the statement face down, its last page). AGAIN, FROM THE TOP stays (the owner's, BRIEF 5.17).

**Check.** `room9.test.ts` with the new scenes; `her-mark.test.ts`; `acceptance.spec.ts` and `screens.spec.ts` on the title, the new-run screen, the summary won and lost, Room 9. `pnpm gfx` green.

**Must not touch.** The profile's save keys; the record's contents (only its notice).

### W11. Words set on pictures

**Files.** `client/run/set-words.ts`, `client/run/SetWords.tsx`, `client/run/Over.tsx` (`LedgerType`), the box table beside them, `ktest/run/set-words.test.ts`, `yard/packages/client/gfx/input/set-words.spec.ts`.

**What it does.** It extends story v3's K10, which is on this branch (`set-words.ts`), to every painted string of the table: each `new:` entry and each built key section 4 marks *set in code*, printed in the client's type or the hand face, in a box measured on its painting. The intro's panel 2 sets no words (its paper is folded); panel 4 sets the note's foot large: «OCT. 1921», «X», «Ida Pruitt, her mark», «Witness: A. Sloane, Fourth Pct.».

**Check.** `set-words.spec.ts` on every set picture at 1024 and 1440 wide: every word's box inside its blank, none overflowing; look at each frame at play size.

**Must not touch.** The paintings themselves (W13's).

### W12. The bible and the story checks

**Files.** `bible/story.ts`; in a harness stage, `yard/harness/plants/story/hook-coincidence.plant.ts`, `refrain-twice.plant.ts` and `yard/harness/checks/story/test/story.test.ts`.

**What it does.**

- The bible's lines follow the table (W1 rewrites the matched ones; a person places the rest). Each `say` names the speaker W2 names.
- The hook object is "Ida's paper" (it was "Ida's carbon"), its hook words `["her mark", "Ida's paper"]`. "Carbon" is in no line.
- `limits.panelWords` goes: it budgets the sentence, which WORDS rule 6 forbids, and Ida's lines run past 12 words. `cutsceneWords` stays as the screen's budget, set from the seams' totals (`sections/seams.read.md`).
- The seams lose their act names (`"ACT TWO"`, `"ACT THREE"`) and the `safe` office step (W3).
- The facts `facts.md` rules lost leave the bible: `tom-killed`, and the clause "as it called Tom Pruitt's death" in `section-four`. Facts that named cut words change their wording only (`letter-fenn-stake` says the Ragman, not Mr. Fenn).
- The collectible's names follow the table: the book is "The Trust's books"; the finds "A service bell", "The choir's hymn", "A black candle", "Yellow chalk", "A lamplighter's taper", "A hymn verse", "A tallow candle", "Tuesday's chalk", "A trolley bell"; the carried pieces "Tuesday's mark" and "A mark in the notebook".
- Harness stage: the plant `hook-coincidence` adds "Rosa keeps a carbon of every tab." to find a second carbon; with the hook words changed it must add a second paper named as Ida's is ("Rosa keeps a paper on every tab, with her mark on it."), and its pattern follows. `refrain-twice` plants Ida's "Bring my Dot home." in two scenes; she no longer says it at all, so it plants her "Will you bring her home?" twice.

**Check.** The fifteen story checks on the bible (`pnpm yard check --check story.<id> --game four-dollars`): every gate passes; `story.seams` may advise on the missing safe place, which W3's note answers. The story tests pass with both plants caught by their new patterns.

**Must not touch.** Any other check or plant; `packages/lint/src/story`.

---

## 3. What this replaces in `story-v3/BUILD.md`

Stage 1 of that plan is on this branch (the black line, the intro, the call, `INTRO_VERSION` 2, the set words, Room 9's *Where It Says Witness*). Every line it wrote is rewritten here.

| Unit | Here |
|---|---|
| H1 (the bible and two plants) | Changed by W12: the bible's lines, hook object and hook words, limits, seams and lost facts; the two plants planted again in the new words. |
| S1 (the words and the content) | Replaced by W1. Its table's lines are all rewritten: the black line is cut (black stays, with no words); the intro is Ida's three lines and Augie's one (`INTRO_VERSION` becomes 3); Act 1's call, its caption and the walk's lines are cut; Night Court's freeze line and closes, A1-8B and Big Sal's close take act1's words; the doorstep keeps "What's it say?" / "Nothing now, Ma."; `EndingSlot.says` stays a list. Its per-line limits (each panel 12 words, the intro 46, the call 25) go, by WORDS rule 6. Its "four dollars" ban stays, and W1 adds the "carbon" ban. |
| S2 (the client's words) | Changed: the title stands; the epigraph is cut; the blotter's tooltip is "Ida's paper" in every act and its lines by act are cut (W4); Act 1's call on the case card goes with the case card (W3); Room 9's lines are act3's (W10); AGAIN, FROM THE TOP stands. |
| K9 (black every run, the intro by version) | Changed: black stays every run with no words; the intro is shown in full once a profile at `INTRO_VERSION` 3, so a profile that saw version 2 sees the new panels once. |
| K10 (words set on pictures) | Extended by W11 to every painted string; panel 2's band goes, panel 4 sets the note's foot. |
| K11 (the wiki's tag) | Stands. |
| A8 (the ten paintings) | Changed by W13: `panel.intro.desk` keeps its painting and says what Ida asks him to read, all but the witness (2026-12-23: a player found it blank; it set no words before); `panel.intro.stove` sets the foot large; `panel.a1.book` is repainted with the room dark. |
| N1, N2, S3 | Stand. S3's shelf line is not a census row; WORDS binds it, and with one game on the shelf the door opens the game (`db00090ed`). |
| S4 (the documents and the search) | Changed: its `carbon` search must list no player-facing string, only picture briefs and records. |
| R1 (the seams' panels) | Changed: the seams' words are `seams.words.json`'s; its per-panel limit goes (WORDS rule 6); the totals become the seams' screen budget. |
| R8 (a day's passage) | Replaced by W4: no day passages, so no joints; Act 2 day 7's telephone line is the gray glove; Act 3 day 9's cobbler passage is the lamp behind the glass. |
| C1 (Act 1's plan) | Changed: the Jungle's closes are act1's plan rows (Tuesday: "The Ragman taught her that..."); the Ledger Cage's opening is cut (W3); the boss's line in all three forms is "Come about a debt, Mr. Sloane? You know this one. You witnessed it, at my stove."; Read the debts is "Read out their debts" with no line; the close in all three forms is "You think it was my money, Mr. Sloane? Go up Crown Hill and ask for Ida Pruitt's paper."; *sal_page*'s Casebook line is Act 1's. |
| C2 | Changed: A2_2's lead is Nell's card. Its `carbon` check is W1's ban. |
| C3 | Changed: Section Four has no lead card and no office before it (W3). |
| C6 | Changed: Act 2's caption is cut (W4). |
| C8 (the Ball and Discovery) | Changed: the Ball is a cold open with no card; its opening and closes are cut (pictures carry them); the exhibits are named under the pointer on Serve the papers, not listed on a card; *league_knows* reads "The League knows you served Ashworth his papers. More of its men join every case."; Discovery's closes are Dot's one line; the book's find is page one's picture, with no words. |
| C10 (the Ashworth House) | Changed: the opening is cut (the name over the first frame); "This time I read every one" is cut; beat 2's line is "Come in, Mr. Sloane. That one is yours."; "Rent's paid, Landlord." is cut. |
| C11 (the cutscenes and Act 3's day 9) | Replaced by the seams' words: Act 1's closing has one line, Augie's on panel 3; Act 2's opening has Ida's and Dot's; Act 3's opening has Dot's on panel 2 and the clerk's form set in code; the ending is the court line and the front page; *tenants_out* reads "A League lamp was lit on your landing. A Faceless Guest joins every case."; Act 3's day 9 is a picture. |
| K1 | Changed: `panel.a1.pages` sets «A. Sloane» on every row and no legible row of names (W11). |
| K2 | Replaced by W3: no act call on any card or office. |
| K7, K8 | Changed: Room 9 per W10; the blotter's tooltip per W4. |
| R2 to R7, C1p, C4, C5, C7, C9, C12, C13, K4 to K6, A1 to A7 | Stand, with their words from the table. |

Section 7's story-check findings stand. `story.seams` loses one cure (the Ball no longer follows the office) and W3's note answers it.

---

## 4. The pictures (W13)

**W13** is the art jobs this list names. **Files:** `yard/tools/art/scenes.ts`, `yard/tools/art/hub.py`, `yard/tools/art/people.ts`, `yard/tools/art/jobs.ts`, `yard/tools/art/catalog.test.ts`, `client/shared/assets/catalog.gen.ts` (generated), the finals' `manifest.json`. **Check:** `pnpm yard art check`; `catalog.test.ts` with the new keys; each picture looked at alone and on its screen against its line here; then the frozen folder production mounts is re-frozen, the old one kept as a dated record. **Must not touch:** any other picture or a person's look; the anchor's art. A picture that exists only in top-up 4's art run (`yard/notes/art-topup-4.notes.md`) is marked so; check that list before painting.

One line each, joined from the five sections' pictures files and `voice-decision.md`'s list. **Paint** is a new picture or a repaint (an art job, `yard/tools/art`). **Set in code** is words on a paper, a sign or a ledger row, set by W11 over a blank in its painting; the key is the table's. **Draw** is a state the client draws (W4 to W10). **Exists** is in the catalog on this branch (`client/shared/assets/catalog.gen.ts`) or in top-up 4's art run as the sections name it. A key marked *(proposed)* is a name for a picture that has none yet.

### Portraits (a face beside a line, a lead card's corner, a receipt's head)

- Exists: `bust.augie`, `bust.ida` (intro panels 2 to 4), `bust.dot`, `bust.landlady`, `bust.sorkin`, `bust.lottie`, `bust.tuesday`, `bust.bridget`, `bust.stanley`, `bust.brakeman`, `bust.doc`, `bust.june`, `bust.desk_sergeant`, `bust.housekeeper`, `bust.haller`, `bust.drifter`, `bust.motorman`, `bust.super`, `bust.vendor` (the newsstand man), `bust.strand`, `bust.shift_boss`, `bust.rosa`, `bust.benny`, `bust.chairman` (Gorski), `bust.ostrow`, `bust.hale`.
- Paint: `bust.augie_paper` *(proposed)*, Augie at his desk in 1931 with Ida's paper in his hands, for intro panel 4.
- Paint: `bust.big_sal`, `bust.ragman`, `bust.peacoat` (holding his jaw at his close), `bust.professor` *(proposed)*, for closes and receipts.
- Paint: `bust.daly` (Mrs. Daly, the Ashworths' cook), `bust.kowalczyk` (in her church hat), `bust.neighbor` (the Fire Bell's neighbor), `bust.cobbler` (Feld, in his apron), `bust.road_kid` (the boy from Tuesday's fire, a face of his own, never the jungle's road kid's), `bust.fulton_kid` (Dot's crew, her green scarf), `bust.harbor_cop`, `bust.sal_boy` (a Goon's face, for "Want a tip?") *(all proposed)*.
- Paint: `bust.nell`, `bust.miner` (the honest miner; `person.old_miner` in story v2's plan), `bust.pour_man` (one of the three, gray to the knees), `bust.night_man` (the bank's ex-boxer), `bust.stevedore`, `bust.pit_miner` *(proposed)*.
- Paint: `bust.foreman` (the night foreman in his ink apron; `person.foreman` exists), `bust.graves`, `bust.vail`, `bust.yard_man` (a railroad cap), `bust.truck_driver` (wet through, palms chalked) *(proposed)*.
- Paint: `bust.strand_statement` *(proposed)*, Strand at his Room 9 table squaring the typed statement, for the won screen.

### Act 1

- Paint: the frozen first frame and the fight in Dot's room, the landlady in the doorway caught mid-word (`bg/case/dots_room` addition).
- Draw: the first fight's demonstration and the doorway figure with «1» (W7).
- Paint: Sorkin's back room with pawned silver on the shelves, a ticket tied to each.
- Paint: `close.dots_room` *(proposed)*, Dot's train schedule in Augie's hand, one westbound line underlined; by fighting, the landlady with a broom and glass on the floor.
- Paint: `close.fire` *(proposed)*, Lottie at the sill in Augie's coat, coughing.
- Paint: `close.jungle` *(proposed)*, Dot's bedroll open, the tin of lockpicks and the unused ticket; with *tuesday_taught*, Tuesday at his pillar with the chalk. Set in code: the clipping under the picks, «SERGEANT SLOANE TESTIFIES AGAINST CAPTAIN» (`new:jungle-close:clipping`), Augie's photograph beside it.
- Paint: Sal's card in the office door; set in code «BIG SAL · LOANS · TAR STREET» and «SEE SAL» (`new:office-arrival-sal:card-printed`, `:card-pencilled`).
- Paint: `close.sal` *(proposed)*, the ledger open and Augie's hand tearing the page; set in code the page head «TAR STREET · COLLECTED FOR THE RAGMAN» and the row «PRUITT, IDA · ONE GIRL, ON ACCOUNT · OCT. 1921 · WITNESS: A. SLOANE» (`new:sal-close:ledger-head`, `:ledger-row`).
- Exists: `office.glass.cobbler`; set in code its masthead «THE HARROW LEDGER» (`new:office-arrival-paper:masthead`).
- Paint: the wine cellar with Mrs. Daly at the top of the stairs pointing down with her ladle, the door shut behind Augie; `close.wine_cellar` *(proposed)*, Bridget on the stairs holding Augie's sleeve, empty-handed when fought.
- Paint: the study with Bridget holding the kitchen door, the butler's face on the red track, the brass-lamp cufflink on the desk; `close.study` *(proposed)* with the letter set in code («Have Friday's silver brought up the Hill as usual, and lend the Ragman whatever he asks. Burn this. C. A.», `new:letter-close:letter`) and the cufflink in Augie's palm; by fighting, the butler at a cold grate; with *letter_burned*, a scrap of the hand in the ash.
- Paint: the Anchor, Haller's hat on the bar; his close with the letter out of the hatband.
- Paint: `close.peacoat` (his portrait holding his jaw); `close.school` *(proposed)*, the night trolley, Stanley's hands in his own pockets; the school's small coats on the pegs.
- Paint: the water tower with a pair of boots under it; `close.water_tower` *(proposed)*, the chalk door by matchlight and Augie's notebook with the door copied; by fighting, broken lanterns behind the brakeman.
- Paint: The Packard on Pier Nine's card (the Packard's nose behind a warehouse door); Under the Pier with the padlocked door up the ladder; its close, the crates open with the stencil set in code («CIVIC IMPROVEMENT LEAGUE · CROWN HILL», `new:pier-close:crate-stencil`) and the harbor police lifting a drowned man, no shoes, chalk in his palms.
- Paint: No Name on the Tag's card (a bare foot, a blank toe tag); the morgue with Doc's back turned; his close with the dented harmonica.
- Paint: Night Court's close by fighting (the courthouse steps, June turning); Fulton Street's kid in the green scarf, cornered or in the gutter.
- Paint: Ninth Street, the newsstand man counting twice, a crutch against his stand; The Cigar Box's card; Smoke Over Tar Street's card (the engine at the curb, its men arguing with the landlord).
- Paint: the street closes with no words: the shell game's man with his money back; the super at the lit furnace; the truck's driver blue in Augie's coat, loaves floating; the big dockworker's arm round the little one; the widow with the good coat; Tuesday pouring Augie coffee; the motorman at the car barn. Also the shell man's friend with a pipe, and Two Drunks Swinging's card.
- Paint: every boss form's first frame with the Ragman's book on its chain at his wrist and Dot behind wire, bars or in the last pigeon loft; the cufflink on Augie's cuff when held; Debtors with strangers' faces (`char.debtor_*`, story v2's C12); `close.ragman` *(proposed)*, the Ragman dying and laughing, the book off his wrist in Augie's hand, Dot out of the cage on her own feet, her tin in her hand, not taking his.
- Paint: Act 1's office day 9, a cage in yellow chalk on the door frame and the road kid at the glass.
- Paint: the day-off closes: the desk at two with the coffee pot; Augie asleep on the cot with his shoes on; Sorkin's counter, the back room's curtain nailed shut with *sorkin_tickets*.

### The seams

- Set in code on `panel.intro.stove` (exists): «OCT. 1921», «X», «Ida Pruitt, her mark» (`new:intro-panel-4:date`, `:her-mark`), «Witness: A. Sloane, Fourth Pct.» (`client/run/set-words.ts:75:2`), large enough to read at a glance. `panel.intro.desk` (exists) sets none.
- Paint: `panel.a1.book`, repainted with the room dark behind Dot (her tin) and Augie (the book on its chain), so it holds after every boss form.
- Paint (story v3's A8 job 3, a repaint with a witness column): `panel.a1.pages`; set in code «A. Sloane» down the witness column, no legible row of names; the other hand's marks painted so the eye slides off them.
- Exists (top-up 4): `panel.a1.lighter`. Paint: `panel.a1.hill` as `STORY.md` 7.2 asks (the window over the city's lights, the gray-gloved hand on the frame, the book burning in the glass).
- Paint: `bg/act/2`, Augie at the colliery gate, Number Nine's headframe over the black lake (it shows Lantern Row's speakeasies).
- Paint: `panel.a2.home`, Augie holding the paper out to Ida on its handkerchief; `panel.a2.office`, the sheaf in Dot's hand the miners' papers, folded forms with an X or a name at each foot.
- Set in code on `panel.a2.pithead`: «HALE COLLIERY · NO. 9» and the poster «RE-ELECT MAYOR HALE» (`new:act2-open-panel-3:headframe`, `:poster`), the poster with the billboard's face.
- Paint: Act 2's office in rain; day 5's toe tag at the slot (set in code, pointed at: «Two drowned miners came in with salt water in their lungs. Where'd they find salt water in Harrow?», `plan:STORY.md §10.2 [2, day 5, Doc's toe tag]`); day 7's gray kid glove across Ida's paper; day 10's handbill (set in code «LAST RALLY BEFORE THE VOTE · MINERS' UNION HALL · GORSKI FOR MAYOR», its plan key).
- Paint: Act 2's study (Dot with the safety reports), rest (Doc at six sewing Augie's arm), the shop (Rosa pouring).
- Exists (top-up 4): `panel.a2.under`. Paint: `panel.a2.dawn` with women still waiting as the cage empties; `panel.a2.dawn_walt`. Set in code on `panel.ledger` (exists): «MAYOR LOST IN MINE FLOOD · GORSKI ELECTED» and «ASHWORTH TRUST SAYS MINERS STILL OWE» (`new:act2-close-panel-3:headline`, `:below`) under «THE HARROW LEDGER».
- Exists (top-up 4): `panel.a3.office`, `panel.a3.road` (the papers in his breast pocket clear enough to see). Set in code on `panel.a3.carbon`: «Ida Pruitt, her mark · ONE GIRL, ON ACCOUNT · PAY TO THE ASHWORTH TRUST · Witness: A. Sloane, Fourth Pct.» (`new:act3-open-panel-2:band`); on `panel.a3.clerk`: «PLAINTIFF» and «Dorothy Pruitt» (`new:act3-open-panel-3:*`).
- Paint: Act 3's office: the new gas lamp lighting itself (day 2), Cable Street's lamps (day 5), the brass lamp on the landing (day 9), the bare blotter; the arrivals (the road kid at the glass, Tuesday at the glass, a pawn ticket and Dot's note under the door, the cobbler with the paper, a toe tag, the yard man under the window, the super and the motorman at the glass); study (Dot with the Trust's ledgers), rest (the blind down), the shop (men in gray at Rosa's bar).
- Draw: the won screen's row of days; the lost tile struck through and marked.

### Act 2

- Paint: Section Four's plate as a coal mine (snapped props, the pipe, a miner's arm in the rubble); the company guard and Strand at the gate; five tap-marks, one deeper; its close, four men in blankets and Hale in white tie, wet shoes on dry boards.
- Paint: the Gilded Bell, the bouncer at the coat room's half door, Benny at the front door; the raid's Torpedo with «SPECIAL POLICE» on his armband (`new:enemy:hired_gun:armband`), as every Torpedo in Act 2. Last Call's close: the briefcase, its pay list set in code (`new:close:last_call:painted`).
- Paint: `bg/case/down_number_nine` (new), the heading of black glass, the deep shift dark and humming (a new kind and its moves), Nell at the cage, the honest miner; the Pale Crawler on turn 3; its close, the glass in Augie's hand with his face turned wrong and the crates' stencil set in code (`new:close:down_number_nine:painted`); with *walt_home*, Walt at the cage.
- Paint: Benny's close (holding his jaw), the envelope set in code (`new:close:bennys_envelope:painted`).
- Paint: the Sergeant's Game, the bookkeeper's glass in his left hand; Rosa wiping the table.
- Set in code: Pour Night's note in block capitals (`new:lead:a2_6_pour_night:note`). Paint: three men in the forms, the truck on the red track; the Union Man (a miner's cap, a union armband, a picket sign); the close.
- Paint: Coyle's bottling plant, COYLE BROS. crates, Coyle with his Bible; the scorched pages set in code («Special police, Number Nine, 40 men · Balance to Crown Hill», its plan key).
- Paint: the Last Rally: Gorski in the chair, Dot at the clerk's table, Dunne (`person.dunne`, new) in a green suit and hip waders with a valve key, special police on the walls; set in code the three plaques (`new:fight:the_last_rally:painted`); its close with the note's stamp set in code (`new:close:the_last_rally:painted`) and, with *lapel_lamp*, the brass pin.
- Paint: Sluice Gate Nine, Dunne's hat by the open wheel, Hale dry in the water in white tie and red sash, the divers, the strikers waist-deep; Draw: no damage number over Hale; its close, the paymaster's book with «Ashworth Trust» set in code (`new:close:sluice_gate_nine:painted`).
- Paint and set in code, the pool and the street: the Hill Account's deposit book (`new:close:the_hill_account:painted`); the Molly B.'s cracked crate; the Steward's report and survey (`new:close:the_steward_s_report:painted`) and Ostrow's receipt (`:receipt`); Ostrow's plate «Number Nine · 1889» (`new:fight:glass_plates:painted`); the Numbers Man's slips «417» (`new:close:the_numbers_man:painted`); the Pit Mouth's divers; the strikers' urn on the strikebreakers' wagon; the Bag Man's slip (`new:close:the_bag_man:painted`); the cards with no line (the Fish Trucks, the Numbers Man, the Pit Mouth, the Raid Wagon, the picket line, Rye on the Trolley); the closes with no line (the driver in a blanket, the brother and Feeney drinking, Rosa at the wagon's mirror, the old miner pouring, the motorman winking).

### Act 3, the ending and Room 9

- Paint: the Ball, the League's banner set in code «THE CIVIC IMPROVEMENT LEAGUE» (`new:the-ball:banner`), Hale's portrait draped in crepe, Ashworth at the lectern before the gilt mirror (`person.ashworth`), his gray-gloved hand taking the papers close, the ballroom dark with one lit window in the glass; its close, Ashworth half through the mirror. Exists: `panel.ball`.
- Paint: every Lamplighter in the League's livery (a repaint of the kind).
- Paint: Stop the Presses with the type reversed; its close, the eleven slugs and the hymn verse; with *fire_unanswered*, the proof set in code «LOTTIE BRANDT» (`new:stop-press-close:proof`).
- Paint: Ashworth's gate and study of mirrors, Graves before the tall glass; his close on the stairs with the service bell.
- Paint: the Reading Room, Dot at the table with the ledgers, the lamps on the red track; its close with the row set in code (`new:reading-room-close:roll-row`) under Dot's finger; the book's find, page one's five drawings with no words.
- Paint: the Man in the Rain (rain on one man, dry cinders round him, chalk on his palms); its two closes (Joe walking to the fire; the rain gone into the cinders).
- Paint: the Athenaeum Choir's card (the photograph, forty-one robes) and fight (the forty-first with a lit window for a face); its close, Vail on the risers and the empty robe.
- Paint: Every Death in Harrow, the Recorder by a black candle; the two ledgers with «C. Ashworth» set in code on both (`new:every-death:signature`); its close.
- Paint: the Last Car (the chalk on the marked man's hat band), the New Lamp (its post), and their closes; the street's Act 3 closes (the split pea and white fingertips, the furnace and the super, the driver's chalked palms, the ushers on a dray, the drifter at the rain barrel, Doc's toe tag with a name, Tuesday chalking a door on Augie's palm).
- Paint: each find's picture for the receipt and the kit (a hymn verse, a service bell, a black candle, yellow chalk, a lamplighter's taper, a tallow candle, Tuesday's chalk, a trolley bell, the Trust's books).
- Exists: `bg/case/under_crown_hill` (renamed the Ashworth House) and `scene.landlord`; paint Ashworth pointing at the empty window, and the close (his gloves and homburg in the dust before a plain mirror).
- Exists: `panel.end.windows` (story v3's art list: keep; not yet in this branch's catalog, whose `panel.ending` is unused), `panel.end.court` (repainted as the plan has it, Augie's portrait beside his line), `panel.doorstep_home` (each speaker's portrait beside her line), `panel.last_image`, `panel.last_image_alone`. Set in code on `panel.ledger`: «THE HARROW LEDGER», «ASHWORTH TRUST CLOSES ITS DOORS», «ALDERMAN ASHWORTH MISSING» (`client/run/Over.tsx:43`, `:47`, `:48`).
- Exists: `panel.room9`; paint its five things on the table (the coffee, the blank toe tag, the statement and pen, the statement face down, its last page); set in code «ROOM 9, FOURTH PRECINCT» in the panel's corner.

### The chrome

- Draw: the run bar with no act and no HARD; the office's things named under the pointer; the calendar's strip of twelve squares; the padlocks; the step's dots; the red track; Window under the pointer on the seen cards; the scry panel's line.
- Paint: name plates whose portraits say what a period name means, so no line has to (the maintainer's ruling, 2026-12-09): Jungle Buzzard with his bottle, Mack with his razor, Yard Bull with a railroad badge and lantern, the Nightbird under a street lamp, whistling, Torpedo with a gun, the dry squad dick and the dry agent with a badge at a raid; Miner with a lamp on his cap.
- Paint: card art for Jimmy (a crowbar) and Sneaky Pete (a cheap bottle in a paper bag); relic art for Telephone Slug (a slug by a pay telephone), Address Book, Sleeve Holdout (the rig up a sleeve), Open Tab and Head Start.
- Intro panel 1's billboard keeps Hale's face with no name (`VOICE.md` keeps his name for Act 2's poster).

---

## 5. The order

Act 1 is played first, in the new words, while Acts 2 and 3 are still being built.

| Step | Units | Act 1 playable when it lands |
|---|---|---|
| 1 | W1 for the built rows (Act 1, the seams before Act 2, the chrome), W2 for Act 1's lines | No: the words are in, some screens still show cut fields |
| 2 | W3, W4, W5, W6 | The flow: no case card, arrivals in the office, the lead card and the close with their faces |
| 3 | W7, W8, W9, W10 | The board, the map, names once, the chrome and Room 9 |
| 4 | W11 for Act 1 and the intro; W13's Act 1, seams-before-Act-2 and portrait jobs | **Yes.** `pnpm game`, `pnpm gfx`, `pnpm gfx:input`, then a played Act 1 (`e2e/act1.spec.ts`) |
| 5 | W12 (the bible), with its harness stage | The story checks read the new words |
| 6 | Acts 2 and 3 as `yard-story` builds them: each case takes its lines from the table's `plan:` and `new:` entries; W1 runs again on the trunk and re-keys what was built; W11 and W13 for their pictures | Each act playable as it lands |
| 7 | `pnpm full` once, before the owner's review | |

Step 4 is the owner's first look: Act 1 from the title to the end of the Ragman, as `first-run.new.md` shows it.
