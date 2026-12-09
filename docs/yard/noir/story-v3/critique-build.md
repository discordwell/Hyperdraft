# Her Mark: the build critique

The lens is the builder's and the painter's. Read in full: `STORY.md`, `changes-from-v2.md`, `art-list.md`, `title.md`, with `census.md` and `judge-cost.md`. Checked against the build on `yard-join` (`b2d7cebd`), the story checks and the bible on the trunk (`yard-new`, `b2b26b0e`), and every picture `art-list.md` rules on, in `art-runs/yard-noir/final/B` (47 files, each opened). About fifty file-and-line references in `changes-from-v2.md` were opened, and each points at the line it names. The fifteen story checks were run, not only read: the trunk's bible was rewritten in memory as `changes-from-v2.md` section 8 says, and the rules in `yard/packages/lint/src/story` were run on it with node (section C).

**Verdict.** The story can be built. It changes no rule, step, number, flag or case, so the trace moves by its content hash and nothing else. Seven paintings is the right size. The faults below are worst first. The first three stop a check, a test or the owner's own pages. Each has a small fix within the story's word budgets.

## A. The faults, worst first

### 1. The intro no longer says who holds Dot's account

- **Where.** `STORY.md` 7.1, intro panels 2 to 4, and the call. `changes-from-v2.md` section 2, the intro rows.
- **What.** Story v2's panel 2 named the Ragman ("What Ida Pruitt had owed the Ragman since '21"). Story v3's four panels and the call never say "Ragman". On a first run, "on account" has no creditor until a cold open says "the Ragman's cousins" as a name the player already knows. In the bible, `a1.intro` is the only scene that introduces the Ragman (`meets ragman`). With that entry made true to v3's lines, rule 1, a gate, fails in 16 scenes: "names person ragman, which no scene introduces" (measured). Left as it is, the bible passes on a line the screen no longer says.
- **Fix.** Panel 3, 11 words (the panels total 45): "It put Dot on the Ragman's account at nine. She ran." If the eleven days must stay, 12 words: "It gave the Ragman Dot at nine. Eleven days ago she ran." Either makes `meets ragman` true.

### 2. The trunk's story test fails on the bible that section 8 asks for

`harness/checks/story/test/story.test.ts` holds the bible to this: every gate and every default passes, cast-wants lists only Joe Mercer, and each check fails its plant. Measured on v3 written as section 8 reads:

- **The refrain plant breaks.** `harness/plants/story/refrain-twice.plant.ts` adds Ida's "It's what there is." at Sorkin's and expects her to say it twice. V3 cuts it from the call, so the check finds nothing and the plant's test fails. Section 8 lists only the hook plant. Fix: plant "Read it to me." at Sorkin's, and change the test's pattern to `ida says "read it to me" in 2 scenes` (measured: caught).
- **Cast-wants lists five lines that play on no scene** when the bible copies `STORY.md` section 4's voices. They are Augie's "Start with what I signed." (the bible gives the black line to the narrator today), Ida's "Keep it, Mr. Sloane. I won't have it in the house." (a tooltip; the bible has no office scene), and Strand's three Room 9 lines. Fix, in section 8: the black line is `by: "augie"`. Tooltips, captions and Room 9 go in the bible's `strings`, not in a voice, unless the bible adds office scenes (finding 4).
- **Seams lists Act 3's opening at 68 words.** The bible enters `panel.ledger`'s headline as a narrator line (`a2.close`). Entered the same way, `panel.a3.carbon`'s band (19 words) and the complaint's band (6) make Act 3's opening 68 words against 48, and one panel 19 words against 12. `STORY.md` counts 43 because it leaves set words out. Fix, in section 8: words set in code on a picture are `strings` with `story: true`, never lines. Move the two headlines the same way, so the bible and `STORY.md` count alike.
- **Stale data that no check catches.** Section 8 renames the hook object but never drops the object `carbon` ("Dot's carbon", held "in her tin") or the fact `dot-carbon`. Until they go, "carbon names nothing else" (2.2) is false in the bible. Four facts still state cut lines: `augie-was-police` ("nobody else carries money up the Ragman's stairs"), `lamp-under-ida` (the lamp is on Augie's landing now, and its harm falls on Augie), `book-unexplained` ("burn slower than paper should", a cut line) and `sal-page` (it now names the witness). Fix: one row in section 8 that deletes `carbon` and `dot-carbon`, adds a fact for the clipping, and rewrites the four.
- **A gate waits on one missing word.** `augie-on-roll` joins the last boss's `why`, but section 8 names no scene that states it. Unless `a3.discovery` states it, rule 2, a gate, fails. Fix: say so in the row.
- **A trap in the chronology.** Section 8 adds `witnessed-from: 1921` and `witnessed-to: 1922`. Do not date "two years" with `since`: `dates.ts` reads `since` as years until 1931, so 2 against 10 fails rule 12, a gate. A span the type cannot express stays undated.

Written with those choices, all fifteen checks pass with Joe Mercer's one entry, and the moved plant is caught (measured).

### 3. The id `noir` puts "Noir" on the owner's pages

- **Where.** `changes-from-v2.md` section 7, the game id.
- **What.** The harness makes a game's name from its id, not from `game.json`'s `title`: `harness/ledger/render.ts` `scopeWords` (the stop pages' sections), `harness/intake/apply.ts` `readWord` (the word the owner types) and `harness/scaffold/scaffold.ts` `titleOf`. After the rename the owner reads "Noir", and "L53 Her Mark" is refused. The census's step 2 fixes this. Section 7 takes the census's identifier list "whole" but not that step. `game.json`'s `"title": "Four Dollars"` is in no row either.
- **Fix.** Before the rename, the three functions read the manifest's `title` (census step 2: three functions and their tests), and `game.json` says `"title": "Her Mark"`.

### 4. The office caption shows once an act, not on every visit

- **Where.** `client/src/run/hub/Office.tsx:226` shows the caption only when `run.day === 2`. `STORY.md` 10.4 says "on every visit". Rows 8 and 19 of 2.5, the judges' table in section 14, and runs A and B all lean on it ("my name on it" on every office visit). Section 6 lists no client change.
- **What it costs.** Little. Every run still reads it once in Act 1, because day 2 is always an office day.
- **Fix.** Change the claim, not the code: "on the act's first office visit, every run". If the bible should check that every run hears his name is on it, add `a1.office` (day 2, `names.objects: ["hook"]`) with the caption and the tooltip. The hook check then reads both "Ida's carbon" captions.

### 5. `panel.a3.clerk` is a three-change repaint on the panel that already failed once

- **What the picture shows.** Augie's taped hand and four bills in a handkerchief under brass bars, the clerk's hand reaching, and a young woman's hand at the lower left in a smooth plum sleeve, cut by the frame.
- **What the brief does.** It calls that sleeve "a grey tweed coat" and says to keep it "exactly as painted", so the sleeve changes without being named. It also puts a printed form, a band and a pen under her hand, in a corner with no room for them. That is three changes, not "one named thing". `judge-cost.md` records that this panel came back as "a stranger in a cloche" once already. The band, DOROTHY PRUITT v. THE ASHWORTH TRUST, sits over a line that already says "Dorothy Pruitt".
- **Fix.** One change: the bills become the carbon. If Dot's sleeve should be her grey herringbone, name it as a second change. Drop the complaint and its band. The line carries her name, and the words set in code fall to four pictures.

### 6. `panel.a1.pages`: "another hand" now points at Augie

- **What.** The kept line is "Past the names, another hand. It hurt to look at." The repaint adds a column where code sets "A. Sloane" by every row, in a hand. On that page the nearest other hand is Augie's, and it is the readable one. This line is the genre turn (`book-unexplained`, the bible's `spine.turn`), so it must point at the marks.
- **Fix.** 11 words (Act 1's closing becomes 44 of 48): "Past the names, a gentleman's hand. It hurt to look at." It also ties the marks to the gentleman of Night Court and Lottie, and to the gloves.
- **Placing.** The picture has 16 slanted rows on the left page and 8 on the right, on two curved pages. Set row by row, that is 24 measured boxes. Add to the brief: "the rows evenly spaced and parallel, the ruled column straight", so the client sets one block a page.

### 7. The words set in code have no font, no boxes and no stated ink

- **What.** Five pictures take set words: the intro desk's band, the stove's X and WITNESS, the pages' column, `panel.a3.carbon`'s new band and `panel.a3.clerk`'s band. The client has three faces (League Gothic, Source Serif 4, Courier Prime) and no hand. The one precedent, `Over.tsx` `LedgerType`, places its bands by percentages measured by hand and one rotation a picture. No row names a hand face, or who measures each box, and when.
- **The ink.** Panel 4 shows a fountain pen held out, and `art-list.md` section 3 sets the carbon's names "in a pencil hand". A carbon copy shows in the carbon's violet, whatever wrote on the original.
- **Fix.** One client row: a self-hosted script face; each box measured on the final painting and kept beside `LedgerType`; a gfx check that each word sits on its paper at 1024 and 1440 wide. The carbon's hand is in the carbon's violet, and the Ragman's pages are in grey pencil.

### 8. Night Court opens on "Your witness"

- **Where.** `content-noir/src/act1/spine.ts:96`, the desk sergeant: "Your witness is on the bench. Ragman's lawyer's on his way." It is the freeze line, the cold open's first frame, on one run in three. These are the first words of the run, three seconds before "I was the witness." Neither section 1 nor section 2 lists it.
- **Fix.** 10 words: "June Lacey's on the bench. Ragman's lawyer's on his way."

### 9. "Nothing on the desk" over Ida's carbon

- **Where.** `story/act1.ts:270`, "Nothing on the desk and nobody on the stairs. I walked the beat.", and `story/act2.ts:230`, "Nothing on the desk but the rain. I walked the beat." They play when only walking the beat is legal, over the blotter that now holds the carbon in both acts. Act 3's line (`act3.ts:217`) sits over v2's kit.
- **Fix.** "Nothing new on the desk, nobody on the stairs. I walked the beat." (13); "Nothing new on the desk but the rain. I walked the beat." (12); Act 3's likewise.

### 10. The art tool cannot run job 2 as written, and job 7 is a new painting

- **Job 2.** `INTRO_SCENES` in `tools/art/hub.ts` takes `scene`, `refs` and `ref`, and has no `repaint`. Only `PanelScene` has one, and only in `main`'s copy of the tool (top-up 4, `e212a7aa`). `yard-join`'s copy has no `PanelScene` at all. Job 2 says to repaint from the `final/B` picture through `INTRO_SCENES`. Fix: give `INTRO_SCENES` the `repaint` field `PanelScene` has, in `main`'s tool, where the paintings run. Bring `catalog.gen.ts` and the finals' `manifest.json` across with the new keys.
- **Job 7.** `relic.float`'s brief keeps nothing of `relic.four_dollars`: a roll and a rubber band, with no handkerchief. Call it new. The count is three new paintings and four repaints (section D).

### 11. The title in the wiki

- **What.** `wiki/src/glossary.ts` `familiarLine` writes "<title>'s own." on every term that is the game's own. 54 tooltips will read "Her Mark's own.", which reads as a possessive of "mark". Story v2's rule 192 also adds marks (Amphibious, Diving Dress). If the glossary takes "mark" as a term, `findTerms` links the "Mark" inside the title in every sentence that says it. `model.ts:288` keeps the title out of the entities only, not out of the terms.
- **Fix.** `familiarLine` says "Only in Her Mark.", and `findTerms` skips the title's own words: one function, one filter, and their two tests.

### 12. Rows that `changes-from-v2.md` lacks or gets wrong

- **A test.** `client/test/run/telling.test.ts:52-68` asserts "only the freeze after" on a second run. Black every run breaks it, so change it in the same commit as `advancePrologue`.
- **The loft's line.** Section 2 cites `act1/spine.ts:355` for "all three forms", which is the Ledger Cage. As built, the Vault (`:264`, "Sorkin's tickets said under the loft. There's his vault.") and the Roofs (`:312`, "Heard you were coming, Mr. Sloane.") say other lines. Story v2's C1 changes them. Name all three.
- **Ida's joint.** `story/channels.ts:20` is "Ida Pruitt on the landing, smelling of lye:". The call's count (24) uses "on my landing". Say which.
- **The relic's text.** `RelicDef` (`core/src/content.ts:77`) has no text field, and the tooltip renders the passives. "Borrowed now, paid later." needs a field, or it goes.
- **The glyph.** `objectOf` (`draw/objects.ts:143`) takes a name, not an id. Add `float` to the lexicon's bills row.
- **The stairs.** `panel/intro/stairs` leaves the intro's list. Say whether it also leaves `INTRO_SCENES`, the stand-in list in `draw/hub.ts` and the catalog, or stays as a row nothing shows.
- **Other names.** `game.json`'s `title` (finding 3). Ledger rows LN3 and LN5, which are delve's, name "Four Dollars" in their rule text, besides L16 and L18. `docker-compose.prod.yml:66` and `tools/art/hub.ts:212` name the title in comments.
- **The Ball's picture.** `STORY.md` 5.3 says the Ball's bystander is `char.ashworth` idle. Section 2.3, `art-list.md` and v2's `BUILD.md` say `person.ashworth`. If the bible shows `person.ashworth`, it needs a pictures entry, or rule 9, a gate, fails with `no-picture-entry`.

### 13. Smaller, for the painter

- **Job 1.** The patrolman's cuff is "dark blue wool" over a stove of "deep Prussian blue". The one sign that he is police will sink into the iron. Add to the brief: the cuff and its brass button lie against the cream form.
- **`panel.a3.carbon`.** The open tin's empty tray beside the carbon was painted for v2, as Dot's own carbon out of her tin. Under v3 the tin holds the clipping. The picture does not contradict "Ma's carbon"; paint the clipping into the tray only if a batch runs anyway.

## B. What breaks, and in what order

- **Saves.** Any edit to `game.content` changes its hash, so a save from the previous build is refused and the profile is kept, as for any content change. The edits that reach it are lead text, case openings, flag meanings, the ending's slots and the relic. The telling in `story/*` and the lead cards' one-line hooks sit outside it. `room9Seen` keeps `another-dollar`, which does no harm. A profile with `introSeen` meets the black line on its next run, as intended. The save keys and the origin do not change, so the new path keeps saves.
- **Recorded runs.** A run log replays only on its own build, as already. Recorded frames (`loops/frames*.jsonl`, untracked) hold the relic id; rerun `pnpm game:frames`.
- **The trace.** `packages/sim/src/trace.ts` hashes each run's final state, and the state carries `contentHash`. So every digest line moves on any content edit, not only on runs that met the relic. Re-record once, in the content commit. The proof that the commit changes words only is that each line keeps its result, act, day and action count, and only the hash moves.
- **Tests.** Those in section 8 (W2, W10 to W12, W14, W15, W25, the tab title, the relic's ids, the art keys, the game id), plus `client/test/run/telling.test.ts`, `harness/plants/story/refrain-twice.plant.ts` with its row in `story.test.ts`, and `wiki/test/glossary.test.ts` if finding 11 is taken.
- **Order.**
  1. The bible, its two plants and `story.test.ts`, on the trunk under the id `four-dollars`, until the fifteen checks pass with Joe's entry. This proves the story before a line is built.
  2. Fold v3's lines into v2's `BUILD.md` rows before C1, C2, C8, C10, C11 and R8 are built (section 8 lists them). V2 is not built: never build a v2 four-dollar line only to change it.
  3. One content commit: every hashed line, the relic's id, name and glyph, the tests that quote them, and the trace re-recorded once.
  4. One client commit: black every run with `telling.test.ts`, the prop by act, Room 9's ids, the Over button, the title token and the tab.
  5. The pictures with the keys that name them (the relic's picture, the prop, the office thing, the intro keys), the stand-ins, the measured boxes, `catalog.gen.ts`, the manifest, `pnpm yard art check`, and a new freeze of `B-frozen-acts` holding v2's and v3's pictures. Steps 3 to 5 reach the play copy together, as the census says.
  6. Census step 2 (finding 3), then the id rename in one scripted commit, while no other run edits `yard/harness`. The bible's folder moves here, because `story.test.ts` imports `games/four-dollars/bible/story.ts` by path.
  7. Outside `yard/`. The deploy is the owner's stop.
  8. The living documents, then the census's `rg`, which must list only records and the anchor.

## C. What the story checks say

Measured with node. The trunk's bible was imported, rewritten in memory as section 8 says, and each of the fifteen rules in `yard/packages/lint/src/story` was run on it.

| Reading | Gates (rules 1, 2, 9, 10, 12) | Advisory |
|---|---|---|
| The trunk's bible, story v2 | all pass | cast-wants: Joe Mercer only |
| V3 as section 8 reads (Dot's carbon kept, bands entered as lines like today's headline, the black line by the narrator, the voices copied from section 4) | all pass, with `a1.intro`'s `meets ragman` left in | cast-wants: Joe, and 5 lines on no screen; seams: `a3.open` 68 words, one panel 19 words |
| V3 written as finding 2 says | all pass | cast-wants: Joe only |
| The intro's `meets ragman` made true | rule 1 fails in 16 scenes | |
| Finding 2's bible with fixes 1 and 6 | all pass | cast-wants: Joe only |

- **The plants.** The hook plant ("Rosa keeps a carbon of every tab") is caught. The refrain plant is not caught until it moves (finding 2).
- **The hook check.** It reads only the bible. No built string says "carbon", so the word is safe in the game as well. The lines that say a hook word are in `a1.intro`, `a2.open` and `a3.open`, each listing `hook`. "HER X MARK" on the bands does not match "her mark".
- **Word budgets, recounted with the checks' own rule (`rule.ts` `words`).** The intro's panels are 46, Act 1's closing 43, Act 2's opening 39 with its card, Act 3's opening 43 with its card, and the ending 39. Every case line in 6.5 is within its limit.

## D. The image jobs

Seven paintings: three new and four repaints. A painting is called new when it keeps nothing of an earlier picture.

| Job | Key | Kind | The change | Risk |
|---|---|---|---|---|
| 1 | `panel.intro.stove` | new | The 1921 hand-off, hands only | Low; the cuff (13); the ink (7) |
| 2 | `panel.intro.desk` | repaint | The bills become the carbon | The tool cannot run it yet (10) |
| 3 | `panel.a1.pages` | repaint | Each row's second stroke group becomes a ruled column | Many small edits on curved pages; ask for even rows (6) |
| 4 | `panel.a1.hill` | repaint | A gray-gloved hand on the frame | Low |
| 5 | `panel.a3.clerk` | repaint | The bills become the carbon; as written, also the sleeve and the complaint | The highest; cut it to one change (5) |
| 6 | `office.prop.blotter` | new | The carbon in the half-open handkerchief | Low. It shows about 45 px tall (`hub/city.ts:71`, 5% of the office's height), so it reads as a pale form in a white cloth, and the tooltip names it |
| 7 | `relic.float` | new (`art-list.md` says repaint) | A roll of bills | Low |

Beside the paintings: three stand-ins in `draw/hub.ts`, five word overlays with measured boxes (four with fix 5), one hand face, and a freeze.

**The rulings.** Every other ruling in `art-list.md` holds against the picture:

- **The intro and Act 1.** `panel.intro.dot`'s photograph serves the line. `panel.a1.book` shows Dot by the cage with her tin.
- **Act 2.** `panel.a2.home` shows a small knot in Augie's palm with no bills, and `panel.a2.office` the knot on the blotter. In `panel.a2.under` the white glove reads as Hale's by the sash and the carnation, though it is a gloved hand sinking right after the gloves were taught as the villain's.
- **Act 3 and the ending.** `panel.a3.carbon`'s band is large and flat, so its words fit. `person.ashworth` and `char.ashworth` show the gloves. `scene.landlord`'s head is an empty lit window, which serves "One is yours." In `panel.end.court` the clerk passes the knot back, and in `panel.doorstep_home` Dot presses it into Ida's hands. The doorstep in `B-frozen-acts` is still the lilac coat, so the freeze must take top-up 4's.
- **Room 9.** `bust.strand` holds a fountain pen, which gives *Where It Says Witness* its picture.
- **The retired three.** `office.prop.dollars` shows Washington, and `relic.four_dollars` shows bills in a knotted handkerchief: both carry the old hook and both go.

## E. Right, and keep through revision

- **No rule moves.** No step, symbol, number, flag, case, enemy or exhibit changes. The hook is words, seven pictures and one client behaviour. That is why the trace is a clean proof (section B).
- **The handkerchief stays.** Four painted handkerchief panels and Ida's three pictures serve as painted. Of top-up 4's 41 pictures, three are touched, each for a reason a line gives.
- **The identifiers.** No identifier keeps the title or the hook. Picture keys are named for what they show (`desk`, `stove`, `blotter`, `float`, `strands-pen`, the bible's `hook`), so the next title change is strings and pictures only.
- **The hook words.** "carbon" and "her mark" are lint-safe: no built string says "carbon", and the moved plant still proves the check.
- **The careful bible passes.** Written as finding 2 says, the bible passes all fifteen checks with the one entry the test expects (measured).
- **Black every run.** It is the right fix, and it is small: one branch in `advancePrologue`, one test, and one new test.
- **Section 1's census rows.** W1 to W25 are taken whole, and every new line in section 2 states its count, each within its limit.
- **Closing on a step the player fills.** *Read the names* gets "This time I read every one." on every run, as *Read the debts* has its line.
- **The relic.** It gets a new id and a new picture, so nothing in the player's hand shows the old hook.
- **The census rows the census missed.** Section 9 catches the behaviour behind the black beat, the component name and the prop's acts.
