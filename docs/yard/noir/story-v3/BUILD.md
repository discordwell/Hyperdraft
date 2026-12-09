# Her Mark: the build

The order to build `STORY.md` into the game once the join branch (`yard-join`) lands on the trunk. Story v2's `BUILD.md` (`../story-v2/BUILD.md`) is the base: every unit it names is carried here with this story's changes, and its text stands for any row this file does not rewrite. On top of it come the sweep of the old hook (`changes-from-v2.md`, `census.md`) and the harness's units. Each unit gives its files, what it does, its check and what it must not touch.

Paths are relative to the repository on the trunk once `yard-join` has landed; line numbers are `yard-join` at `b2d7cebd`. `core/` is `yard/packages/core/src/`, `content/` is `yard/packages/content-noir/src/`, `ctest/` is `yard/packages/content-noir/test/`, `client/` is `yard/packages/client/src/`, `ktest/` is `yard/packages/client/test/`, `wiki/` is `yard/packages/wiki/`, `bible/` is `docs/yard/noir/bible/`. The loops are `yard/loops/README.md`'s: `pnpm game`, `pnpm game:soak` (the trace gate), `pnpm game:frames`, `pnpm gfx` and `pnpm gfx:input`.

## Summary

- **The bible is done.** The first game's story as data now holds this story (`yard-new`, `2a2e8d9d`). All fifteen story checks pass on it. Two story tests wait for a harness stage that moves their plants off the old hook (H1).
- **The old hook leaves the game first, all at once.** Stage 1 takes the four dollars out of every place the built game shows them and puts this story's lines, pictures and identifiers there. Its content, client and pictures reach the play copy together, so the owner never sees new words over old pictures.
- **Then the names, then the rest of the story.** The harness reads a game's name from its manifest, then the game id becomes `noir` (N1, N2). Story v2's plan follows, in its own order, with this story's lines folded into its rows (section 5).
- **No number moves for the hook.** No step, symbol, flag, case, enemy, exhibit or relic effect changes. The trace gate moves only by the content hash, which proves it.
- **37 units carried from v2, 11 new:** H1; S1, S2, K9, K10, K11 and A8 (stage 1); N1, N2, S3 and S4.
- **The story checks on the built game** fail only where it still shows the story before v2 (section 7 maps each finding to the unit that clears it). They cannot see the old hook there: the hook check reads the bible alone. S1's ban test and S4's search are the hook's checks in the game.

---

## 0. How a unit reads

Each unit gives its **files**, what it **does**, its **check** (the tests it adds or changes and the loops that must pass), and what it **must not touch**. A unit is done when its check passes at its head and `pnpm game` is green. A unit that changes content re-records the trace with `pnpm game:soak` in the same commit and says what moved.

Three rules hold for every unit:

- **Never build a v2 line this story changed.** Section 5 says which rows carry this story's words. Build those words the first time.
- **Leave the anchor and the records alone.** `yard/packages/content-anchor`, `yard/games/anchor` (except its manifest's references file name in N2), `yard/notes/`, `yard/playtests/`, `docs/yard/BRIEF.md`, story v2's folder, the art runs' old frozen and rejected folders and every file `census.md` section 4 lists as a record stay as written.
- **A `harness/` file changes only in a harness stage.** `yard/harness/check-files.txt` lists the guarded files: the checks, the plants, `rows.json` and the runner. H1, N1 and N2 are harness stages; no other unit touches `yard/harness/`.

---

## 1. The order

| Stage | Units | Lands |
|---|---|---|
| 0 | H1 | The bible is on `yard-new`; the harness stage that moves the two plants lands whenever it is ready. |
| 1 | S1, S2, K9, K10, K11, A8 | One push to the play copy. A8's pictures may be painted first; the content and client land with them. |
| 2 | N1, then N2 | Harness stages. N2 runs while no other run edits `yard/harness`. |
| 3 | S3, S4 | Outside `yard/`, and the documents. The deploy is the owner's stop. S4 ends with the census's search. |
| 4 | Story v2's plan, section 5 below | In v2's order (its section 6): R3, R8, R7 with K6; R1, K1, K2 with C11; Act 2; Act 3; Act 1's C1 after `yard-core2`'s numbers merge; C12, C13, K7, K8. |
| 5 | Tuning | v2's section 5, then `pnpm full` once before the owner's review. |

Stage 1 comes before stage 4 because the owner's complaint is the build as it stands: the four dollars are on the title screen, the first line of every run, the office and the ending today. Stage 1 fixes every one of them with this story's words. Stage 4 then builds the acts and seams v2 planned, with this story's lines in place from the start.

---

## 2. Stage 0: the bible and its plants

### H1. The bible and the two plants (harness stage)

**Done:** `yard/games/four-dollars/bible/story.ts` on `yard-new` (`2a2e8d9d`), written from this story. What it holds and how it counts:

- The object `hook`, "Ida's carbon", hook words `["carbon", "her mark"]`, held at 1-2 by Augie on the blotter, at 2-3 by Augie and then the court, at the end by Ida.
- Words set on a picture (the carbons' bands, the stove's X, the witness column, the headlines), Room 9, the Over screen, the title and the shelf's line are `strings` with `story: true` where they are story text. No set word is a line, so a cutscene counts as `STORY.md` counts it.
- Captions and tooltips are lines of the day-2 office scenes `a1.office`, `a2.office` and `a3.office`. The line when only the walk is left is not carried: it names the walk in every act.
- The black line is Augie's. Dot's carbon and its fact are gone; `dot-clipping` is in; the facts that stated cut lines are rewritten. `a3.discovery` states `augie-on-roll`, which joins the last boss's `why`. "Two years" is undated; its ends are the events `witnessed-from` 1921 and `witnessed-to` 1922.

**Measured** (`pnpm yard check --check story.<id> --game four-dollars`, each of the fifteen, with `YARD_ART_RUNS` set to an art run with the pictures on disk): every gate and every default passes on the bible; cast-wants lists Whistling Joe Mercer alone, as the test expects. The story tests (`node_modules/.bin/vitest run --config harness/checks/story/test/vitest.config.ts`): 34 pass, 1 is skipped, and 2 fail:

- `story.hook-object fails story.hook-coincidence`: the plant adds "Coyle's bookkeeper paid four dollars for the round." to Rosa's scene, and "four dollars" is no longer a hook word.
- `story.refrains fails story.refrain-twice`: the plant adds Ida's "It's what there is." at Sorkin's, and the third story cuts that line, so she says it once.

**The harness stage.** Files: `harness/plants/story/hook-coincidence.plant.ts`, `harness/plants/story/refrain-twice.plant.ts`, `harness/checks/story/test/story.test.ts`.

| Plant | Adds | The test's pattern |
|---|---|---|
| `story.hook-coincidence` | to `a2.rosa`: `{ by: "rosa", text: "Rosa keeps a carbon of every tab." }`; `what`: "Rosa keeps carbons of her tabs, a second carbon that is not Ida's" | `/names the hook in Rosa Hears Things, which does not carry Ida's carbon/` |
| `story.refrain-twice` | to `a1.sorkin`: `{ by: "ida", text: "Bring my Dot home." }`; `what`: "Ida says \"Bring my Dot home\" in two scenes" | `/ida says "bring my dot home" in 2 scenes/` |

The test's describes say "Her Mark's bible" for "Four Dollars' bible", and its file comment follows. Both plants were run in memory on the bible (measured): each is caught with exactly that message, and the bible alone gives no finding on either rule.

**Check.** The story tests: 36 pass and the likeness test is skipped without `YARD_ART_RUNS`. `pnpm yard check --check story.hook-object --game four-dollars` and `--check story.refrains` find nothing on the bible (`story.refrains` still lists three repeated street lines on the built content, section 7).

**Must not touch.** The bible (it is data, and right), any other check or plant, `packages/lint/src/story`.

**Note for whoever runs the likeness test.** With `YARD_ART_RUNS` set to `art-runs/yard-noir` from `main` (top-up 4's pictures), the skipped test "hands a reader the pairs that put Dot's figures beside other women" fails on the old bible and the new one alike (measured): it was written against the pictures before top-up 4. It is not this story's, and it is left to the art's next harness pass.

---

## 3. Stage 1: the old hook out of the game as built

Six units, one push to the play copy. They change every place `census.md` found the four dollars in the built game (W1 to W21, W25), plus the hook's first minute (the black line, the intro, the call) and Night Court's gloves, which the intro now sets up. Places that exist only in story v2's plan (Act 1's closing cutscene, the seams, Act 3's opening) get this story's lines when section 5 builds them.

### S1. The words and the content

**Files.** `content/story/channels.ts` (the black line, the intro panels, `INTRO_VERSION`); `content/story/act1.ts` (the call, the caption, A1-8B's what, Big Sal's close, Night Court's closes, the walk's line), `content/story/act2.ts` and `act3.ts` (the walk's line); `content/story/types.ts:88` (Act 1 may have a call: its comment said "Act 1 has the intro instead"); `content/act1/spine.ts:96` (Night Court's freeze line); `content/act1/leads.ts:153` and `content/act1/hooks.ts:30` (A1-8B); `content/act3/spine.ts:240` (the doorstep slot); `content/relics/boss.ts:55` (the relic); `content/cards/grifter.ts:49` (the card); `content/wiki/index.ts:10, 18`, `content/wiki/differ.ts:9`; `core/content.ts:505` and `core/run/rewards.ts` (`EndingSlot.says` holds a list); `content/city/types.ts:21` and `content/city/harrow.ts:210` (the office thing); the tests that quote them.

**What it does.**

| Where | New |
|---|---|
| The black line (`black`) | Start with what I signed. |
| The intro (`intro`) | `panel/intro/city`: Harrow, 1931. Hale's face on every wall. Men in every boxcar. / `panel/intro/desk`: Ida Pruitt can't read. She brought me her carbon from '21. / `panel/intro/dot`: It put Dot on the Ragman's account at nine. She ran. / `panel/intro/stove`: An X isn't a signature without a witness. I was the witness. (45 words) |
| `INTRO_VERSION` (new, beside `intro`) | 2 |
| Act 1's call (`act1Story.call`, Ida's channel, joint as built: "Ida Pruitt on the landing, smelling of lye:") | They say you stood up to your captain. Read me this carbon. Bring my Dot home. |
| Act 1's caption (`act1.ts:269`) | Cable Street. Ida's carbon on the blotter, my name on it. |
| The walk's line, Acts 1, 2, 3 (`act1.ts:270`, `act2.ts:230`, `act3.ts:217`) | Nothing new on the desk, nobody on the stairs. I walked the beat. / Nothing new on the desk but the rain. I walked the beat. / Nothing new on the desk. The lamp outside lit for nobody. I walked the beat. |
| Night Court, freeze line (the desk sergeant) | June Lacey's on the bench. Ragman's lawyer's on his way. |
| Night Court, cracked | June told it twice, the same both times. Dot ran from a gentleman in gray gloves, not from the Ragman's boys. She ran toward the Viaduct. |
| Night Court, passed | The lawyer's men went out the side door and June went out the front. On the steps she told it fast: a gentleman in gray gloves, and Dot running for the Viaduct. |
| A1-8B, lead text | Ida Pruitt pawned her wedding band at Sorkin's to meet the Ragman's interest. (then as built, from "Sorkin wrote her a ticket...") |
| A1-8B, hook | Ida pawned her wedding band at Sorkin's. He keeps every ticket. |
| A1-8B, what (`act1.ts:228`) | Ida pawned her wedding band at Sorkin's for the Ragman's interest. "He gave me a paper," she said. "I made my mark. Who reads?" |
| Big Sal's close (`act1.ts:140`) | Sal's ledger had every name on Tar Street. Ida Pruitt's page said one girl, on account, 1921, and the witness was me. I tore it out, and Sal watched me do it. |
| The doorstep slot (`act3/spine.ts:240`) | `panel.doorstep_home` on every won run, saying Ida: "What's it say?" and Dot: "Nothing now, Ma."; the *dot_willing* slot and `panel.doorstep_shut` go |
| `EndingSlot.says` | a list of at most two `Line`s (empty for none), so one panel can carry two speakers; R1's `panelsOf` reads the same list |
| The relic (`relics/boss.ts:55`) | id `float`, name The Float, effect as built, no text (`RelicDef` has no text field) |
| The card (`cards/grifter.ts:49`) | name Size Him Up; id `mark`, effect and picture kept |
| The office thing | `OfficeThing` `four_dollars` becomes `blotter`, with its box and place |
| The wiki's title, Ida's entry, the lede | `title: "Her Mark"`; "Your client. She asks you to read her carbon and bring her daughter Dot home."; "Her Mark is a roguelike deckbuilder: ..." |

**Check.**

- The tests that quote these strings, changed in the same commit: `ctest/story.test.ts:223` (W10), `ctest/acts-2-3.test.ts:114` (W11), `ctest/vocab-text.test.ts:212` (W12), `ctest/relics-b.test.ts:99, 323-325` and `ctest/verify-4a/relics.test.ts:224-242` (the relic's id and name). The test titles that name the card (`ctest/verify/samples.test.ts:177`, `ctest/verify-4a/cards.test.ts:145`, `ctest/verify-4a/relics.test.ts:299`) and the wiki example's label (`wiki/src/examples/index.ts:191`) follow.
- **The regression test for the owner's report** (BRIEF 5.14, 5.17: the hook is wrong and still everywhere). `ctest/vocab-text.test.ts` gains a ban: no player-facing string in content, client or wiki says "four dollars", "four bills", "$4" or "another dollar", in any case or spelling. It fails on the build before S1 (W1 to W21) and passes after. The anchor package is outside its reach.
- `ctest/story.test.ts` limits: each panel 12 words or fewer, the intro 46 or fewer, the call 25 or fewer.
- `pnpm game:soak`: re-record the trace once, in this commit. Each digest line keeps its result, act, day and action count; only the content hash moves (the state carries `contentHash`). Recorded frames hold the relic id: rerun `pnpm game:frames`.
- `pnpm game` green.

**Must not touch.** Any number, step, flag, case, enemy or exhibit; the save keys and the origin; Act 1's boss and its lines (C1 stages Dot first, and "You witnessed hers" needs her in the cage); Act 2 and 3's cases; `yard/harness`.

### S2. The client's words and identifiers

**Files.** `yard/packages/client/index.html:6` (W1); `client/shared/theme/skin-a.ts:22` (W2); `client/run/NewRun.tsx:27` (W3); `client/run/hub/Office.tsx:60, 251, 278, 323-325` (W7, W8: the prop, its component, its tooltip by act); `client/run/hub/city.ts:71`; `client/run/Room9.tsx:31, 33` (W13, W14); `client/run/Over.tsx:7, 236` (W15); `client/run/CaseCard.tsx` (Act 1's call on the cold open's card); `client/shared/assets/draw/hub.ts:130, 162, 174, 181, 242, 248` (stand-ins); `client/shared/assets/draw/objects.ts:107` (the bills row); `yard/tools/play-server/serve.ts:120` (W25); the comments `changes-from-v2.md` section 9 lists (`run/Title.tsx:7`, `run/NewRun.tsx:4`, `run/Over.tsx:7`, `run/Reward.tsx:36`, `run/hub/Prologue.tsx:2`, `content/wiki/index.ts:1`, `content/wiki/glossary.ts:1`, `wiki/src/game.ts:1, 102`, `wiki/src/glossary.ts:95`, `wiki/src/model.ts:288`, `tools/play-server/serve.ts:99`, `yard/tools/art/hub.ts:212`).

**What it does.**

- **The title.** `<title>Her Mark</title>`; the title token "Her Mark": the title screen reads HYPERDRAFT YARD / Her Mark / Harrow, 1931; tabs read "Her Mark · Extra loose · `commit`"; Credits reads "HYPERDRAFT YARD: Her Mark"; the play page's name is "Her Mark".
- **The epigraph.** "The Flats smell like wet coal and other people's laundry. Mrs. Pruitt's hands smelled like lye, and her carbon copy smelled like both."
- **The office prop.** Prop `dollars` becomes `blotter` (art key `office/prop/blotter`, its aspect from the painting) and the component `FourDollars` becomes `BlotterProp`. It shows in Acts 1 and 2 (it showed in Act 1 only). Tooltip title "Ida's carbon"; its line in Act 1 "I read it to her. Not the last line.", in Act 2 "'Keep it, Mr. Sloane. I won't have it in the house.'"; aria-label "Ida's carbon". Act 3 shows no prop. The caption keeps its day: day 2 of each act (`Office.tsx:226`).
- **Act 1's call** shows on the cold open's case card, after the act card, on Ida's channel (K2 does the same for Acts 2 and 3 later, in the office).
- **Room 9.** `another-dollar` becomes `strands-pen`, titled *Where It Says Witness*: "Strand slides a statement across and uncaps his pen. 'Where it says witness, Mr. Sloane.'" on the first loss in Act 2, as built. *From the Top* ends "Again, from what you signed." A profile that saw `another-dollar` sees the new scene once, because its id is new.
- **The Over button.** AGAIN, FROM THE TOP.
- **The relic's glyph.** `objectOf` reads a name, not an id: "float" joins the bills row beside `/dollar|cash/`.
- **Stand-ins** until A8 lands: a lilac form in a white handkerchief for `panel/intro/desk` and `office/prop/blotter`; a gray glove and a pen over a form for `panel/intro/stove`; the spot `blotter`. The bill-green rectangle, the two bills and the `stairs` stand-in go.

**Check.** `yard/packages/client/e2e/screens.spec.ts:26` (W14), `yard/packages/client/e2e/acceptance.spec.ts:580, 592` (W15, W2), `yard/packages/client/gfx/input/variants.spec.ts:39, 57` (the tab title), `yard/tools/play-server/test/server.test.ts:17, 51, 61` (W25); `ktest/run/variants.test.ts:89-91` passes with any title. Frames: the title screen; the new-run screen; the office in Acts 1, 2 and 3 with the prop's tooltip open (`gfx:input`); the cold open's case card with Act 1's call; Room 9's *Where It Says Witness*; the lost Over screen. `pnpm gfx` and `pnpm gfx:input` green.

**Must not touch.** The save keys (`yard.noir.*`) and the origin; the content's numbers; the anchor's copies of these strings.

### K9. The black line every run, and the intro by version

**Files.** `client/shared/session/profile.ts:14, 19, 36`; `client/shared/app/store.ts:542-557` (`advancePrologue`, `markIntroSeen`); `client/run/hub/Prologue.tsx:2` (its comment); `content/story/channels.ts` (`INTRO_VERSION`, S1); `ktest/run/telling.test.ts:52-68`; a new `ktest/run/intro-version.test.ts`.

**What it does.**

- `ClientProfile.introSeen` becomes a number: the version of the intro last shown in full. `parseProfile` reads a missing value as 0 and a stored `true` as 1. The save key does not change, so the new build keeps the profile, as `save.ts` intends.
- The freeze always goes to the black line, Esc included. Black goes to panel 0 when `introSeen < INTRO_VERSION`, else to the case card. Esc on black or on a panel goes to the case card.
- Showing the last panel sets `introSeen` to `INTRO_VERSION`. A run that leaves the intro early leaves it unseen, so the next run plays it again. Settings' PROLOGUE replay plays the panels and changes nothing.

**Expected behaviour.** A new profile meets black, the four panels and the card. The owner's profile, saved by the four-dollar build with `introSeen: true`, meets black and the four new panels on its next run, then black alone on every run after. A player who presses Esc on the freeze meets black.

**Check.** `telling.test.ts`'s "only the freeze after" on a second run becomes "the freeze, then black, then the card". The new test, one case a sentence above: a stored `true` sees the four panels once; Esc on the freeze lands on black; Esc on panel 2 leaves `introSeen` below 2 and the next run plays the panels; the last panel sets it; a new profile at 0. Frames: `screen:prologue` at the freeze, at black, and at panels 2 and 4.

**Must not touch.** The save keys; the cold open's thaw (the freeze, the case card and the first turn stay as built).

### K10. Words set on pictures

**Files.** The panel player and `client/run/Over.tsx` (`LedgerType`, the one precedent: bands placed by measured percentages and one rotation a picture); `client/shared/theme/` (a hand face); a box table beside `LedgerType`; `yard/packages/client/gfx/input/` (a new `set-words.spec.ts`).

**What it does.** The client sets the words a painting leaves blank: printed words in the client's type, and names and the X in one hand face the client hosts itself (a self-hosted file, no font service). On a carbon the hand is carbon violet, because a carbon copy shows that colour whatever wrote the original; on the stove's original the X is the fountain pen's black ink; on the Ragman's pages "A. Sloane" is grey pencil, like the names beside it. Each box is measured on the final painting and kept in the table beside `LedgerType`. Stage 1 sets two pictures:

| Picture | Words |
|---|---|
| `panel.intro.desk` | IDA PRUITT, HER X MARK · WITNESS A. SLOANE, FOURTH PCT. |
| `panel.intro.stove` | an X; WITNESS, with nothing after it |

The witness column on `panel.a1.pages` (A. Sloane, one block a page) and `panel.a3.carbon`'s band (IDA PRUITT, HER X MARK · ONE GIRL, ON ACCOUNT · PAY TO THE ASHWORTH TRUST · WITNESS A. SLOANE, FOURTH PCT.) take their boxes when K1 plays those cutscenes. `panel.a3.clerk` sets no words.

**Check.** `set-words.spec.ts`: on each set picture, at 1024 and at 1440 wide, every word's box lies inside its paper's blank and no word overflows its box. Look at each frame at the size the client plays it, and confirm "A. Sloane" reads on the pages.

**Must not touch.** `panel.ledger`'s headlines (as built).

### K11. The wiki's tag on the game's own terms

**Files.** `wiki/src/glossary.ts` (`familiarLine` at `:91`, `findTerms` at `:53`); `wiki/test/glossary.test.ts:38-56`.

**What it does.** `familiarLine` says "Only in <title>." where it said "<title>'s own.", because "Her Mark's own." reads as a possessive of "mark" on 54 tooltips. `findTerms` skips the title's own words, so no glossary term links the "Mark" inside the title in a sentence that names the game.

**Check.** `glossary.test.ts`: the tag reads "Only in Her Mark."; a sentence holding "Her Mark" links no term inside it. The wiki builds.

**Must not touch.** `wiki/src/model.ts`'s filter (its comment about a relic sharing the title's name goes in S2).

### A8. The ten paintings (stage 1's pictures)

**Files.** `yard/tools/art/scenes.ts` (`PANEL_SCENES`), `yard/tools/art/hub.ts` (`INTRO_SCENES`, the prop), `yard/tools/art/subjects/relics.json:18`, `yard/tools/art/hubspots.ts:154, 167`, `hub.design.json:745`, `yard/tools/art/catalog.test.ts:1097-1101`, `client/shared/assets/catalog.gen.ts` (generated), the finals' `manifest.json` (`hub.office.base.hotspots`, `props`, `arrivals`), `art-runs/yard-noir/final/B`. The paintings run in `main`'s copy of the tool, which has `PanelScene.repaint` (top-up 4, `e212a7aa`); `yard-join`'s copy has no `PanelScene`.

**What it does.** `art-list.md` beside this file has each brief. Three new and seven repaints:

| Job | Key | Kind |
|---|---|---|
| 1 | `panel.intro.stove` | new |
| 2 | `panel.intro.desk` | repaint of `panel.intro.four_dollars`; `INTRO_SCENES` gains `PanelScene`'s `repaint` field for it |
| 3 | `panel.a1.pages` | repaint: a witness column |
| 4 | `panel.a1.hill` | repaint: the gray glove on the frame |
| 5 | `panel.a3.clerk` | repaint, two changes: the bills become the carbon; Dot's sleeve becomes her grey tweed |
| 6 | `office.prop.blotter` | new, replacing `office.prop.dollars` |
| 7 | `relic.float` | new, replacing `relic.four_dollars` |
| 8 | `panel.a2.home` | repaint: the knot becomes the carbon |
| 9 | `panel.end.court` | repaint: the knot becomes the carbon |
| 10 | `panel.doorstep_home` | repaint: the knot becomes the carbon |

Keys renamed with them: `panel/intro/four_dollars` becomes `panel/intro/desk`; `office/prop/dollars` becomes `office/prop/blotter`; the office thing and the manifest's hot spot `four_dollars` become `blotter`; `relic/four_dollars` becomes `relic/float`. `panel/intro/stairs` leaves `INTRO_SCENES`, the stand-in list and the catalog; its file stays in `final/B`. The retired pictures stay in the frozen and rejected folders as records.

**Check.** `pnpm yard art check`; `catalog.test.ts` with the new keys; each picture looked at, alone and on its screen, against its brief and its line (the carbon one paper, folded in thirds; no coin-sized knot; Dot in grey tweed). Then rebuild `catalog.gen.ts` and the finals' `manifest.json`, and re-freeze the folder production mounts (`final/B-frozen-acts`), keeping the old one as a dated record the way the art runs keep theirs. The doorstep in `B-frozen-acts` is still the lilac coat: the freeze takes job 10's.

**Must not touch.** Any other picture, figure or person's look (no palette or legs check is needed); the anchor's art.

---

## 4. Stage 2 and 3: the names, outside `yard/`, and the documents

### N1. The harness names a game from its manifest (harness stage)

**Files.** `harness/ledger/render.ts` (`scopeWords`), `harness/intake/apply.ts` (`readWord`), `harness/scaffold/scaffold.ts` (`titleOf`), their tests; `yard/games/four-dollars/game.json` (`"title": "Her Mark"`).

**What it does.** The three functions read the manifest's `title` instead of building a name from the id. This is census step 2. Without it the rename puts "Noir" on the owner's stop pages and refuses "L53 Her Mark".

**Check.** The harness tests; a stop page rendered for this game says "Her Mark"; `L53 Her Mark` is accepted at intake, with the id still `four-dollars`.

**Must not touch.** `rows.json`, any check or plant.

### N2. The game id becomes `noir` (harness stage, one scripted commit)

**Files.** Everything `census.md` section 3 and `changes-from-v2.md` section 7 list for the id: `git mv yard/games/four-dollars yard/games/noir` (the bible moves with it and says `game: "noir"`); `game.json`'s `id`; `core/manifest.ts:12` (`DEFAULT_GAME`); `harness/checks/screen/facts.ts:54`, `harness/checks/story/run.ts:28` (the `GAMES` key), `harness/plants/story/base.ts:10-11`, the `--game` defaults in `harness/cmd/owner-runs.ts`, `brief.ts`, `check.ts`, `art.ts`, `harness/intake/cli.ts:58`, `harness/ledger/check.ts:103`; `harness/ledger/rows.json` (81 rows, `scope: "game:four-dollars"` to `"game:noir"`); `harness/checks/story/test/story.test.ts` (the bible's import path and `gameId`); `yard/tools/art/check/references/four-dollars.json` to `noir.json` (its `game` field too) and both manifests that name it (`games/noir/game.json:7`, `games/anchor/game.json:6`); the 22 comments and usage texts; the 15 tests that assert the id.

**What it does.** One script, rerun from scratch if it fails, so the commit is the same whatever ran before. No player sees the id but in the URL, which S3 moves.

**Check.** The yard suite; the harness tests; the story tests with the new id (36 pass after H1); `pnpm yard check --check story.spine-must --game noir`; `scripts/ci_quick.sh`.

**Must not touch.** `yard/packages/content-anchor` and `games/anchor` beyond its manifest's references file name (its content hash `d1d0edd40a08017c` is pinned in `harness/fixtures/index.json`); the neutral names (`@yard/content-noir`, the save keys, `art-runs/yard-noir`, `docs/yard/noir`).

### S3. Outside `yard/`

**Files.** `frontend/src/roguelike/shelf.ts:29-32` (W22 to W24: the title, the line, the id, the href, the cover); `frontend/public/covers/four-dollars.webp` to `noir.webp` and `scripts/roguelike/make_cover.py:22`; `scripts/roguelike/build-yard.sh:39-42`; `Dockerfile:72`; `docker-compose.prod.yml:66` (a comment) and `:71` (`/app/roguelike/noir/art/B`); `src/server/roguelike.py` (its docstring); `deploy.sh` (159, 175, 238); the `Makefile` (12, 27); `tests/test_server_roguelike.py`; `frontend/src/pages/FrontDoor.test.tsx` (`shelf-noir`, `shelf-noir-play`).

**What it does.** The shelf reads "Her Mark" with the line "Harrow, 1931. A laundress who can't read brings an ex-cop the paper that sold her daughter. His name is on it. A noir detective deckbuilder." (25 words), the plate "1 game on the shelf · Her Mark", and the path `/roguelike/noir/`. The path has not shipped, so no redirect is needed; if `/roguelike/four-dollars/` has shipped by then, `src/server/roguelike.py` gains one redirect route to the new path.

**Check.** The frontend's tests; `tests/test_server_roguelike.py`; `scripts/ci_quick.sh` (the Python suite, not only vitest); a local build serves the game at `/roguelike/noir/` and the front door's plate reads Her Mark.

**Must not touch.** The deploy. It is the owner's stop.

### S4. The documents, then the census's search

**Files.** `bible/02-story.md` (§1 the pitch and the epigraph; §2 Augie's past and want; §5 why each boss must fall; §7 Ida, who cannot read and never looked up from the stove, Dot's clipping, Ashworth's gray kid gloves; §12 Room 9's two scenes); `bible/04-cards-and-relics.md:268` (The Float, `float`; the card Size Him Up); `bible/01-mechanics.md` (rule 192's chips are traits, with R6); `docs/yard/noir/ui/SPEC.md` (the title token, Room 9's scene, the AGAIN button and their acceptance lines); `docs/yard/harness/README.md`, `DESIGN.md`, `BUILD.md`, `DESIGN-check-build.md`, `DESIGN-check-ledger.md`, `owner-ledger.md`; `yard/loops/README.md`; `yard/packages/client/README.md`; `docs/design/front-door.notes.md`; ledger rows L16, L18 and delve's LN3 and LN5, which name "Four Dollars" in their rule text (in a harness stage, since `rows.json` is guarded). `story-v2/for-the-harness.md` rule 11 is a record; change its wording only if the harness reads it as rules text.

`yard/tools/art/story.ts` reads `02-story.md`'s looks for the art prompts, so §7's Ashworth names gray kid gloves before A8's job 1 runs.

**Check.** From the repository's root, this lists only records, `yard/packages/content-anchor` and `games/anchor`:

```sh
rg -l -i -e 'four[ _.-]?dollars?' -e '\$4\b' -e 'another[ -]dollar' \
  yard frontend src scripts tests Dockerfile docker-compose.prod.yml deploy.sh Makefile \
  docs/yard/noir/bible docs/yard/noir/ui/SPEC.md docs/yard/harness/*.md docs/design/front-door.notes.md \
  -g '!**/dist/**' -g '!**/node_modules/**' -g '!yard/notes/**' -g '!yard/playtests/**' -g '!yard/loops/.cache/**'
```

And `rg -n -i '\bcarbons?\b' yard/packages/content-noir/src yard/packages/client/src yard/packages/wiki/src` lists only lines that name Ida's carbon. Then look at every picture a run shows, in the folder production mounts.

**Must not touch.** The records `census.md` section 4 lists.

---

## 5. Stage 4: story v2's plan, with this story's lines

Each v2 unit stands as `story-v2/BUILD.md` writes it, on the trunk's paths, except where the table says. A row this story changes is written out here; build it as written.

| Unit | This story's changes | Its check adds |
|---|---|---|
| R1 | `EndingSlot.says` is already a list (S1); `panelsOf` reads it for the seams. `ctest/seams.test.ts`' totals: Act 1's closing 45, Act 2's opening 39, Act 2's closing 33, Act 3's opening 43, each panel 12 or fewer. | none |
| R2, R3, R4, R5, R7, C1p, C3, C4, C7, C12 | none | none |
| R6 | Rule 192's chips are *traits*: "**Traits:** an enemy may carry a trait, such as *Amphibious* or *Diving Dress*, drawn where statuses sit. A trait has no count, never changes and does nothing by itself; its tooltip says what it means, and an effect that spares the trait's bearers names them." The field is `EnemyDef.traits`. | none |
| R8 | A day's passage that carries its own lead-in prints no joint before it, and every passage this story writes does. The days: Act 1 day 9 (Tuesday's chalk, v2), Act 2 day 5 (Doc's toe tag, v2), Act 2 day 7 (new, the telephone): "The telephone. A voice that gave no name: \"The Hill remembers its witnesses, Mr. Sloane.\"", Act 2 day 10 (the handbill, v2), Act 3 day 9 (the cobbler, C11). | `ctest/story.test.ts`: no joint is printed before a passage that starts its own. |
| C1 | The Jungle, cracked: "Under Dot's lockpicks, a clipping: my picture, from the captain's trial. \"Ragman's kid,\" Tuesday said. \"Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill. She drew a mark I never taught her.\"" Passed: "The bulls carried their own out. Tuesday brought me her bedroll: lockpicks, and my picture from the captain's trial. \"Ragman's kid. Ma couldn't pay. Lucky ones learn pockets. The rest go up the Hill.\"" A1-8B and Big Sal are done (S1). The Ledger Cage's opening: "The Ragman kept Dot in a wire cage in his loft. I went up to read his book." The boss's opening line in all three forms (`act1/spine.ts:355` the Cage, `:264` the Vault from the ladder as his wave waits, `:312` the Roofs): "Come about a debt, Mr. Sloane? You witnessed hers, at my stove." *Read the debts*: "Principal ain't the debt, Mr. Sloane. Interest is.", with no tender. The close, all three: "Fenn died laughing in his rags. 'Hill stakes me,' he said. 'Her paper went back up.' Dot came out on her own feet. I gave her back her tin. She didn't take my hand. I took the book off his wrist." (41). *sal_page*: "Augie tore Ida Pruitt's page out of Big Sal's ledger: one girl, on account, 1921, witness A. Sloane." | `ctest/act1-enemies-spine.test.ts`: every form opens on the witness line. |
| C2 | A2_2's lead: "...His wife Nell kept copies. The site office keeps its own hours." | S4's `carbon` search. |
| C5 | The table's "Marks" column is "Traits". | none |
| C6 | Act 2's caption: "Rain on Cable Street. Ida's carbon on the blotter, still." The walk's line is S1's. | none |
| C8 | The Ball's opening: "The League's memorial ball for Mayor Hale. Ashworth gave the eulogy. I knew his gray gloves. He had something of mine. I had papers for him, my affidavit on top." (30). Cracked: "Ashworth read my affidavit and smiled. He took his gray homburg from a footman, and the mirror behind him opened like a mouth. He stepped into it. The chandeliers went out. The band kept playing." The case card lists "My affidavit" first, then the exhibits held; the affidavit adds nothing to *Serve the papers*. The exhibit from *sorkin_tickets* is "Sorkin's tickets". Ashworth stands on `person.ashworth`. *league_knows*: "The League knows who served Ashworth. Its lamps lit the length of Cable Street." Discovery, cracked: "A rent roll from 1849, every name witnessed. Dot was in it, unpaid. Beside her name, mine. Page one said how his door opens: names read, something rung, something lit, words said, a door drawn. Three will do." (38, 45 with the add). Passed: "The lamplighters went out through the stacks. A rent roll from 1849, every name witnessed, Dot unpaid, my name beside hers. Page one: names read, something rung, something lit, words said, a door drawn. Three will do." (37, 44). The book's find: "Dot read me page one. Names read, something rung, something lit, words said, a door drawn." | `ctest/story.test.ts` limits on the Ball and Discovery. |
| C9 | none (Act 3's day 9 passage is C11's). | none |
| C10 | The opening: "The Long Night. Ashworth's front door stood open. His cellar stairs went down past the wine, to a door that never opened. It was open." (25). When *Read the names* fills, Augie: "This time I read every one." Beat 2's line, after `onOpen`: Ashworth: "Come in, Mr. Sloane. You witnessed their notes. One window is yours." | `ctest/house.test.ts`: every variant's *Read the names* carries the line. |
| C11 | The black line, the intro, Act 1's call, Room 9 and the relic are S1's and S2's. Act 3's day 9 passage (the cobbler's channel): "Feld the cobbler, up the stairs with a message: a League lamp burned on my landing. Nobody had carried it up." *tenants_out*: "A lamp was lit on my landing." Act 1's closing: `panel.a1.book` "Ten years of names. Some marked for the Hill. Hers, too." / `panel.a1.pages`, the column set (K10): "A. Sloane, every row. Past them, marks that hurt to look at." / `panel.a1.lighter` "I'd witnessed two years of them and never read one." / `panel.a1.hill` "Up on the Hill, a man in gray gloves felt it burn." Act 2's opening: `panel.a2.home` "Dot went home. Ida wouldn't have her carbon back in the house." / `panel.a2.office` Dot: "You know the Ragman's paper, mister. Hale's miners owe on it." / `panel.a2.pithead` as v2. Act 3's opening: `panel.a3.office` as v2 / `panel.a3.carbon`, its band set (K10), Dot: "Ma's carbon. Your name under her mark. That's a case." / `panel.a3.clerk`, no band, Clerk: "Plaintiff's name?" Dot: "Dorothy Pruitt. Spell it right." / `panel.a3.road` as v2. The ending: `panel.end.windows` as v2 / `panel.ledger` with ASHWORTH TRUST CLOSES ITS DOORS: "Nobody found Ashworth. They found his gloves, and a lot of dust." / `panel.end.court` "I swore to what I'd witnessed. Every note in his books, void." / `panel.doorstep_home` as S1 / the last images as v2. | R1's seams test; `ctest/story.test.ts`. |
| C13 | S4 carries the bible's §1, §2, §5, §7, §12 and the relic; C13 adds v2's acts and people as written. | none |
| K1 | Set words go through K10's face and boxes: `panel.a1.pages`' column and `panel.a3.carbon`'s band get their measured boxes here. | K10's `set-words.spec.ts` on both. |
| K2 | Act 1's call is on the cold open's card already (S2). | none |
| K4 | The Act 3 office shows no prop: the blotter bare where Ida's carbon lay, the kit's pieces on it. | none |
| K5 | The chips are R6's traits; their tooltips stay as v2 wrote them. | none |
| K6 | none | none |
| K7 | Room 9's frame is *Where It Says Witness* (done in S2). | none |
| K8 | The prop's tooltip by act and The Float are S2's; this unit adds the Act 3 office with no prop. | none |
| A1 to A7 | Top-up 4 painted 41 of v2's 43 pictures on 2026-12-07 (`yard/notes/art-topup-4.notes.md`); what remains of these batches is listed there. A8 replaces their hook pictures: `panel.a1.pages`, `panel.a1.hill`, `panel.a3.clerk`, `panel.a2.home`, `panel.end.court` and `panel.doorstep_home`. | none |

**Must not touch,** for every unit above: the lines stage 1 settled (build on them, do not rewrite them); `yard/harness`; the anchor.

---

## 6. What tuning must answer

Story v2's section 5 stands, all thirteen questions. This story adds none: it moves no number. The Float keeps its effect and loses only a line of text; the card Size Him Up keeps its effect. Stage 1's trace re-record is the proof that nothing else moved.

---

## 7. What the story checks find in the built game

Run on the trunk's content (`yard-new` at `2a2e8d9d`, which holds the story before v2), the fifteen checks read the built game beside the bible. Every finding is on the content side; the bible has none but the expected Joe Mercer. Each is cleared by a unit above, so this is the list a builder ticks off.

| Check | Finding on the built game | Cleared by |
|---|---|---|
| `story.no-text-says-no-effect` (gate) | `client/encounter/band.ts:235`: "...If it fills: ${reward} The case never needs it." | R7 with K6 |
| `story.one-face-one-person` (gate) | Fritz Haller on the Mugger, Stanley Kowalczyk on the Pickpocket, Leon Hatch on the Mack | C12 (each on his own `char.debtor_*`) |
| | the shift boss and the old sandhog on the Sandhog | C12 and C6 (the gang boss; the old miner on `person.old_miner`) |
| | the night foreman on the Bootlegger | C6 and C12 (the pithead's night boss, on a painting named for one job) |
| | Hale's Shadow on Hale's figure | C10 (Hale's Shadow retires) |
| | Dot on two bystander figures, `person.dot` and `person.dot_league` | C10 (`person.dot_league` retires) |
| | the old sandhog shown with no painting | C6 and A6 (`person.old_miner`) |
| | the trapped sandhog shown with no painting (`act2/cases.ts:194`) | Not in v2's plan. C3 leaves him out of the picture: Section Four's four men are under the fall, heard tapping, never seen (`STORY.md` 5.2). |
| `story.optional-step-pays` (advice) | *Learn the marks*, *Pocket the cufflink*, *Copy it into the notebook* pay nothing | C1p |
| | *The lamp on the floor*, *Page nine* pay nothing | C4, C8 |
| | *Talk Dot down* (both forms of the old last boss) pays nothing | C10 (it retires) |
| `story.seams` (advice) | no closing or opening cutscene at either seam; no safe place before an act's first case; Last Call and the Ball are forced fights after a boss | R1, K1 and K2; C3 (Section Four, with no enemies, is Act 2's cold open; Last Call goes to the pool); C8 and K2 (the Ball follows the office) |
| `story.refrains` (advice) | Augie's "I kept the pea." in Acts 1 and 3; the motorman's "Next stop, the car barn." in Acts 1 and 2 and "End of the line." in all three | Not in v2's plan. C12, which edits the street files, rewrites the later act's line in each pair so no speaker repeats a sentence, within the street's limits. |
| `story.spine-must`, `turn-on-spine`, `boss-reason-felt`, `villain-graph`, `cast-wants`, `collectible`, `hook-object` | not read: the built content carries no spine, villain, wants, kit or objects | The bible holds them (H1). |
| `story.pieces-read-as-intended`, `dates-agree`, `turn-teased` | nothing found | |

The likeness pairs `story.one-face-one-person` lists for a reader (23 with top-up 4's pictures) are a reader's to judge, as the check says, and block nothing.
