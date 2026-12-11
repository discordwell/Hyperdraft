# Her Mark, stage 4, wave d: the last story wave

Run: 2026-12-11, branch `yard-her-acts`, from a85603efa (the split note, on the trunk's 850dca4d5). This is story v2
`BUILD.md` section 6, steps 5 and 6 (C1, C12, C13, K7, K8, with C1p checked), with story v3 `BUILD.md` section 5's rows,
`BUILD-WORDS.md` section 3's rows and W11 and W13 for this wave's pictures, and the eight items wave c left. Three
builders (story, engine, screen) wrote the units side by side and committed nothing (`her-mark-4d.split.md`; their
notes are `her-mark-4d.story.notes.md`, `.engine.notes.md`, `.screen.notes.md`). The integrator sorted every changed
path to its unit and committed it, re-recorded, ran the loops, the story checks and 41 plants, added the two tests the
plants found missing, and re-keyed `gfx/known.ts` (item 6). The log is `her-mark-4d.integrate.notes.md`. The game id
stays `four-dollars` in every path.

## First screen: the whole game against the story documents

A run goes: the title; NEW RUN (Regular or Hard); Ida's paper (the intro, once a profile); Act 1, On Account (the
cold opens, the Jungle, the calendar's days 5 and 9, the elites, one of the Ragman's three forms: the Vault with
Sorkin's tickets, the Roofs when he was warned, else the Ledger Cage); the 1-2 seam; Act 2, Black Water, to Sluice Gate
Nine and Mayor Hale; the 2-3 seam; Act 3, The Long Night (the Ball, the Reading Room, Graves at the Mirrors, the kit, one
of the Ashworth House's ten forms); then the won ending (the Ledger, the court, the doorstep, the last image, alone
with `joe_put_down`) or a loss (Where It Says Witness, Room 9, AGAIN). Every act now tells the one story: Acts 2 and 3
were rebuilt by waves b and c, and this wave finished Act 1, the ending and the cast's looks.

**What a player still meets that the story documents say he should not:**

1. **Every act's log:** about twenty lines every game's log shares (core `observe.ts`, protocol `narrate.ts`) keep the
   chassis's words where the words table rewrote them, such as "you take 6: 2 into Block, 4 off your HP." for "you
   take 6. Block stops 2, and you lose 4 HP." The apply tool writes no shared line; a chassis stage owns them.
2. **Acts 1 and 2, the elites' pay:** since nine exhibits have names, The School on Cable Street and Twelve Dollars and
   a Watch (Act 1), Benny's Envelope and Pour Night (Act 2) pay no named thing where some plain fights pay an exhibit,
   so they no longer out-pay every plain fight of their act (BRIEF 5.24; `fights.harder-pays`, `pnpm game`'s one red
   step). Her Mark's receipt shows no flag, so an exhibit is met in the Casebook and on the Ball's tile only. A design
   call (Open).
3. **Act 1:** the road kid's "Old Tuesday sent me." on each card he brings (three scenes; `story.refrains`): BUILD-WORDS
   W5's design, kept (the split's ruling 8). The optional pays are the one tuning's 10 gold and a heal of 3 where story
   v2 C1p says 15 and 5 (ruling 5).
4. **Act 1, the Peacoat's close:** no picture of him holding his jaw (`close/peacoat`); the receipt heads with his bust.
5. **Between acts:** no office on an act's first day: Acts 2 and 3 open on their first case (W3's design); the Ball is a
   forced fight after Act 2's boss (the plan's opening). `story.seams` lists both, as since W3.
6. **Act 2, Sluice Gate Nine:** Dunne's hat is a small bottle-green stand-in drawn in code at the gate's foot; at the
   highest water it floats against Augie's own hat brim.
7. **Act 3:** Ashworth's face beside his lines is a disc cut from his lectern figure (no bust painted). Graves is drawn
   on Act 1's butler's paintings and falls in his hit painting (no fall of his own); the Reflection is Ashworth's
   figure silvered (wave c's rulings 11 and 12: one man each).
8. **The wiki:** an enemy shown under a role name says so beside its kind ("Flatfoot on the Take (shown as the company
   cop)", 27 pages; the words build's listing); an enemy's own Rewrite read outside a fight says "its case's step"
   (rule 142's words) where the fight names the step. The text game (not the client) prints an unnamed flag by its id in
   a rival's result ("set *letter_burned* (The butler burned the letter)").

**What a player does not meet that the documents say he should** (the words table's seven unbuilt `new:` lines, and
two pictures):

1. Act 1: «THE HARROW LEDGER» on the paper at the office mat (`new:office-arrival-paper:masthead`): the cobbler's
   arrival shows no paper; the masthead stands only on the ending's Ledger.
2. Act 2: the Last Rally's plaques «1889 · 1909 · 1929»; the Numbers Man's slip «417»; the Torpedo's armband «SPECIAL
   POLICE» (each a picture with no blank to set them on).
3. Act 3: the Ball's banner «THE CIVIC IMPROVEMENT LEAGUE» (no Ball picture paints a banner); Act 3's opening panel 3,
   «PLAINTIFF» and «Dorothy Pruitt» (the panel paints no form); Ashworth pointing at the empty window at the house.
4. The ending: `panel.end.windows` is painted and in no slot of the ending the table words.

**Met as the documents say, this wave:** the Ragman's witness line in every form and Dot stepping out to stand behind
Augie once the vault door, the lofts or the wire cage is done; Big Sal's ledger page, the Ball's eighth exhibit; the
Ragman's men have Dot from day 9; every flag said as a sentence, every thing held by its name; a Rewrite by its step's
name; both Divers shielding Hale; the ending through the cutscene player, each line beside its speaker's face; one look
each for Ashworth, Gorski and the old miner; the bible true of the game.

## What landed, by unit

Commits on `yard-her-acts` after the split (a85603efa), in order. A file two units share was staged as the base blob
plus that unit's hunks (`yard-hm-scratch/acts-d/integrate/split/stage.py`), so each commit holds its unit's lines only.

| Unit | Commits | What a player meets |
|---|---|---|
| The words tools (story, ruling 15) | 2971b84d6 | Nothing: the census reads the trunk's hit line, `{you ? heroHealthWord(w) : healthWord(w)}`, as one game word. |
| Item 5, the Diver (engine; screen's chip) | 5fb33f908 | Both Divers' Stand Between give Mayor Hale 12 Block wherever they stand; each chip wears Hale's face, "Gives Mayor Hale 12 Block." |
| Item 3, the Rewrite (engine) | 5bbfe69d2 | The Ball's tip: When it fills, the next wave comes in and "Out the side door" turns into "Back away from the mirror" (4 of book). Every intent, tell and rival result the same way. |
| Item 2, the flags (story, engine) | 61a9cdc83 | Nine exhibits named, each meaning a sentence said to you; every condition reads "if you have Mr. Ashworth's letter"; the wiki says each flag as a sentence and never by its id; "gain Sorkin's pawn tickets". |
| C1 (story; screen's spec) | ceba36158; 939d8aaff (a plant's missing test) | Big Sal's close gives *Big Sal's ledger page*, the Ball's eighth exhibit; ragman_paying's day-9 line; Dot behind Augie after each gate step (x 0.04; the Roofs' last beat a step upstage at x 0.3, lift 0.15). |
| C1p (story) | none: checked | Every Act 1 optional step pays (a card, 10 gold, a heal of 3, 10 gold, a heal of 4). |
| Item 4 (engine, story) | 2ed2e0a63; b2dc76fae (a plant's missing test) | A worked example says word_out's meaning once; the bible heals 90% on Hard and pays the game's 10 and 3; `bible/screens.json` (4 ours, 9 changed, 2 absent). |
| C13, the bible (engine) | 3e6dcfca1 | Nothing on screen: `02-story.md` and the staged and hub documents tell the game as built. |
| K7, the ending (screen) | ba8dbc9e0 | The won ending plays through the cutscene player: the Ledger's type on its bands, Augie's court line by his bust, "What's it say?" by Ida's, "Nothing now, Ma." by Dot's; a press goes on, Esc ends it on the account. |
| Item 1 and C12 (screen) | 550af9c80 | Ashworth's face cut from his lectern figure; Gorski only in the rally's chair; the old miner on his own painting. |
| Item 5, Dunne's hat (screen) | dfb4a4272 | A green hat on the water at Sluice Gate Nine's gate, rising with it. |
| The frames (screen) | 24817a7aa | Nothing: tags `stands:<figure>` and `line:<who>`, targets for Dot out and the ending's pictures. |
| Records | 2ae88df06, 72be62903 | The trace's 101 items and the text digest's sample. |
| The words table (story; last) | 9a0063979 | Every string above is the table's by key. |
| Item 6, `gfx/known.ts` (integrator) | 2e01bd266 | Nothing: two findings re-keyed, 38 cut. |
| Notes | 0f2e20f81 and the commit that adds this report | |

K8 was built before this wave and is checked (The checks).

## The task's items

1. **Ashworth's one look.** `heads.ts PERSON_FACE_FIGURE { ashworth: "ashworth_lectern" }`, his head measured on that
   painting ([0.5, 0.085, 0.048]); `person/ashworth` left FIGURES, the catalog and the art tables (retired with why).
   `story.one-face-one-person` now prints no two-looks fault for him (nor for Gorski or the old miner) and still reads
   `char.ashworth.idle` carrying Ashworth's Reflection. What the check would need to read Graves and the Reflection as
   one man each: the client's alias table (`catalog.ts ART_OF`: `graves: "butler"`, `ashworths_reflection:
   "ashworth"`) read as one figure under two kind ids, the Reflection that figure silvered. The check is not edited.
2. **Flags as sentences.** Done in every act (Acts 1 and 2 hold all nine noun-phrase meanings; Act 3 had none);
   `strike_broken` and `joe_named` reworded; core's `asClause` reads a meaning's first sentence. `wiki/test/
   flag-sentences.test.ts` reads every flag-built sentence of the wiki (8 tests; 4 of its first 6 fail on the base's
   flags: "It starts with 1 if a brass lamp pin", "If Mr. Ashworth's letter when the fight starts").
3. **The Rewrite tip.** Her Mark's words through `Words.rewriteBy: "name"`; the anchor keeps the chassis's. Lines the
   anchor's worked examples pin, left as they are: `packages/content-anchor/examples/case.ts:161` and
   `examples/index.ts:326` ("Turns Down the Lamps: Advance 1 and Rewrite step 1 to 4 of lens"); the chassis's tests
   `mechanics/test/case-track.test.ts:1042-1043`, `core/test/ops/fixture.ts:150`, `wiki/test/patterns.test.ts:11-12`,
   `client/test/shared/flags.test.ts:18`.
4. **The wiki and the bible.** The doubled meaning fixed with a test; the bible's seams heal 90% on Hard and its Act 1
   pays are the game's, now held by `games/four-dollars/test/bible.test.ts`; `bible/screens.json` written and
   `parity.screen-list` passes (15 examined).
5. **The leftovers.** Dunne's hat: a stand-in, key `fx/dunnes_hat`. The Diver: Hale gets the Block, with
   `protocol/test/truth/stand-between.test.ts` (3, each failing on the base), 12 unchanged. Feld and Joe Mercer: the
   documents give Joe no line (story v3 section 4: "(none)") and Feld no want, so nothing was added; `story.cast-wants`
   keeps both. The person `hale` and `mayor_hale`'s alias: not done, since removing the person changes `game.content`
   and every record's digest, and the alias needs `char.mayor_hale.*` paintings the art folder lacks.
6. **`gfx/known.ts`** (opened to the integrator for this wave): each entry's check and words were matched against the
   new record's findings with its frame id set aside (`acts-d/integrate/known/candidates.ts`), and each candidate
   picture looked at. Kept at its new id: the Bag Man's Bouncer behind the Bootlegger (`run/newcomer/regular/1056017/
   487`, every size; its re-recorded twin folded in) and the told Pale Crawler's head under Augie's coat in Act 3's coal
   cellar (`run/expert/regular/1056003/424`); a run of those two frames reads both as known. Untouched: the seven entries
   frames still meet. Cut, 38, none seen in any frame of the record (`acts-d/integrate/known/removed.txt`): the Spur's and
   the Long Stair's eight (the Landlord's chips and line at the mirror's x 0.84, Hale under the band, the Landlord's
   arrival chip over a waiting Guest), whose class lives on at the Ashworth House's glass (`run/mid/hard/1056024/564`:
   the room's arrival chip over a Guest from Below, red, not keyed); the trolley's tell (its words are the Rewrite's
   now); Sorkin's row; the wine cellar's crowded rows and drain line; the Shell Game's and the Policy Writer's waiting
   wave; the coal cellar's crawler under the Block chip, its told rats and its Usher; Union Hall's chairman and line;
   the Raid Wagon; the Deacon's Furnace; Coffee in the Jungle's tell; the Reading Room's Guests; the wine cellar's Goon
   over Bridget; a hand of nine; Section Four's trapped sandhog. No entry was added or widened: the Lamplighter's Round's
   crowded row (another case than the wine cellar's entries) and skin A's +15 at 2.33 stay red.
7. **For the tuning wave:** Numbers for the tuning wave.
8. **The maintainer's:** Open.

## The checks

Every loop on 2 workers, one browser at a time on port 4883, the art from yard-wb's `final/B-frozen-words3`, at a load
of 7 to 82 from other sessions' jobs.

- **`pnpm game --workers 2`:** 37 of 38 steps, twice. First in 371.6 s beside the trace's record (load 13 to 22), then
  at the head in 524.8 s (load 32 to 61; the loop ran three timeouts again alone, each passing, and `owner-runs.test.ts`
  timed out at 60 s and passes alone in 50.6 s). The one red step is the harness tests' `harness/test/fights.test.ts:48`
  (`fights.harder-pays` on four-dollars, item 2's exhibits read as pay; Open). Fast tests 4,962 passed (the two new
  tests among them), 23 skipped, 4 expected fails; the story check tests 50 passed, 1 skipped; the wiki check passes
  (375 pages, 193 rules, 172 covered, the coverage baseline unchanged); the art tables' tests 81 pass. The loop's 90 s
  budget is for 4 workers at ordinary load; wave c measured 283 s on these 2 workers.
- **`pnpm typecheck`:** every project but `games/delve/client` (`table.tsx:931-960`, the trunk's, hands off).
- **The words tools** (from `yard/`): every tool run twice (`census.ts`, `census.ts sections`, `rekey.ts`, `join.ts`,
  `bible.ts`); neither run changed a file. Then `census.ts --check` (3,077 rows), `census.ts sections --check`,
  `join.ts --check` (2,330 entries), `apply.ts --check`, `bible.ts --check` pass and `rekey.ts --dry-run` plans
  nothing. Every `plan:` entry is built at a key, said by key, or cut (61, each `new: null`); 7 `new:` lines wait on
  pictures (First screen). The words tools' own tests (`--config tools/words/vitest.config.ts`): 79 pass; `pnpm
  game` does not run them.
- **The records:** the trace's re-record (`trace.ts --write --workers 2`, 101 items, 1,725.5 s) is byte-identical to
  engine's; the text digest's sample the same but its header; `pnpm game:frames` reads the game unchanged
  (cee962d339a3bfc0) and serves screen's record of 09:38 from its cache (306 frames, 591 of 614 items, 0 needed
  missing). The wiki's coverage baseline: unchanged.
- **`pnpm gfx --workers 2`** (1,854.9 s): typecheck, unit tests (33.2 s), build, facts (408 frames at 5 sizes, 2,040
  pages, 0 mismatches, 22 of 22 plants) and drawn (21 of 21) pass; frames: 408 frames, 852 pictures, 22 failing, every
  one a base class (The pictures). With `known.ts` re-keyed, 17 of them stay red; the two re-keyed frames drawn alone
  read as known (`pnpm gfx --id`, green).
- **`pnpm gfx:input --workers 2`** (155.6 s): the resize sweep fails on the map and the fight (The pictures), its 3
  plants caught; the scry sweep passes (the scry panel's jump the words build listed no longer stops it). The input
  specs on their own: 250 passed, 2 failed, 2 skipped (the base's skips): `scry.spec.ts:251` (twelve cards: "1" then
  "2" read as 2 at load 38; alone, with notes.spec, it passes) and `notes.spec.ts:129` at 1024 (also alone; The
  pictures).
- **The units' checks:** C1 `content-noir/test/act1-enemies-spine.test.ts` (the witness line in each form; Dot staged
  then behind Augie, off the line to what he goes for), `act1-b3-cases.test.ts`, `act3.test.ts`, `act1-leads.test.ts`,
  lint 6 in `content.test.ts`; C1p `lints.test.ts` optionalPays and `story.optional-step-pays`; item 2
  `wiki/test/flag-sentences.test.ts`, `core/test/text/as-clause.test.ts`; item 3 `protocol/test/truth/
  rewrite-words.test.ts`; item 4 `wiki/test/example-sentences.test.ts`, `games/four-dollars/test/bible.test.ts`,
  `parity.screen-list`; item 5 `protocol/test/truth/stand-between.test.ts`, `client/test/encounter/chips.test.ts`,
  `client/test/stage/acts-look.test.ts`; K7 `client/test/run/ending.test.ts`, `gfx/input/cutscene.spec.ts`,
  `room9.test.ts`; K8 `gfx/input/her-mark.spec.ts` (the blotter in each act) and `client/test/run/her-mark.test.ts`;
  item 1 and C12 `client/test/assets/one-face.test.ts`, `catalog.test.ts`, `shared/person-face.test.ts`; C13 the art
  tables' tests and `pnpm wiki:check` (the manual 11,993 words); the frames `sim/test/frames.test.ts`: every one passes.

## The plants

Each break made once in a scratch worktree at the head (`yard-hm-scratch/acts-d/integrate/wt`, sparse, its own
install), its check run, the file restored with `git checkout -- <file>` (`integrate/plants/run.py`; `make.py` writes
the list; `baseline.py` ran every command unplanted first, all passing). 41 plants: 37 caught at once, 4 green. Two were
missing tests, added and replanted (caught); one plant missed its check's sample and was replanted inside it (caught).

| Unit | The break | Caught by |
|---|---|---|
| Words tools | The census reads a ternary of two game words as no word | `tools/words/census.test.ts` |
| Item 5, Diver | Stand Between back on the enemy at its left | `stand-between.test.ts` |
| Item 5, Diver | gainBlock's text names no one for a named target | `stand-between.test.ts` |
| Item 5, Diver | The chip says "the enemy on its left" for a named target | `client chips.test.ts` |
| Item 3 | Her Mark keeps the chassis's Rewrite words | `rewrite-words.test.ts` (4 of 4) |
| Item 3 | A Rewrite "becomes" with no quotes | `rewrite-words.test.ts` |
| Item 2 | letter_found's meaning a noun phrase, no name | `flag-sentences.test.ts` (4) |
| Item 2 | lapel_lamp's meaning a noun phrase, its name kept | `flag-sentences.test.ts` (4) |
| Item 2 | asClause reads a two-sentence meaning whole | `as-clause.test.ts`, `flag-sentences.test.ts` |
| Item 2 | asClause leaves "Word" in capitals | `as-clause.test.ts` |
| Item 2 | setFlag says "give" a named thing | `flag-sentences.test.ts`, `act1-leads.test.ts` |
| Item 2 | The Ball's group of things "that is so" | `flag-sentences.test.ts` |
| Item 2 | The flags page headed by the id | `flag-sentences.test.ts` |
| Item 2 | An unnamed flag said by its id on a case page | `flag-sentences.test.ts` |
| Item 2 | The census reads no flag's name | `census.ts --check` |
| C1 | Big Sal's close sets no flag | `act1-leads.test.ts`, lint 6 (`content.test.ts`, 2) |
| C1 | The Ball's exhibits seven again | `act3.test.ts` (2) |
| C1 | Dot in front of Augie once out | `act1-enemies-spine.test.ts` (3 forms) |
| C1 | Dot never steps out in the Roofs | `act1-enemies-spine.test.ts` |
| C1 | Dot at 0.04 in the Roofs' last beat, under Augie's lunge (screen's finding by eye) | **green**: 0.04 is left of every spot he works. Added: she never stands between him and a step's subject (939d8aaff); replanted, caught |
| C1 | ragman_paying's old meaning | `census.ts --check` |
| C1p | Pocket the cufflink pays nothing | `lints.test.ts` optionalPays |
| Item 4 | A worked example says a meaning twice | `example-sentences.test.ts` |
| Item 4 | The bible heals 80% on Hard | **green**: nothing held the bible's numbers. Added `games/four-dollars/test/bible.test.ts` (b2dc76fae); replanted, caught |
| Item 4 | The bible's cufflink pays 15 | **green**, the same; replanted, caught |
| Item 4 | screens.json loses its Map mark | `parity.screen-list` |
| C13 | 02-story.md §2 loses its Look paragraph | the art tables' tests |
| C13 | Rule 186's bible text off the content's (80%) | `pnpm wiki:check` ("the rules data differs from the bible") |
| K7 | The ending not played through the player | `ending.test.ts` (2) |
| K7 | The ending's lines with no face | `ending.test.ts` |
| K7 | No Ledger type on the ending | `ending.test.ts` |
| K8 | A bare blotter in Act 2 | `client her-mark.test.ts` |
| Item 1 | Ashworth's face from `person.ashworth` again | `person-face.test.ts`, `one-face.test.ts` |
| C12 | Gorski's own figure back | `one-face.test.ts`, `catalog.test.ts` |
| C12 | The old miner on the sandhog's painting | `one-face.test.ts` |
| Item 5, hat | No hat | `acts-look.test.ts` |
| Item 5, hat | The hat under Augie's foot (x 0.06) | `acts-look.test.ts` |
| Frames | No `stands:` tag | `sim/test/frames.test.ts` |
| Records | A flag's meaning changed | **green** on joe_named: the text digest's sampled runs never close Clean Hands (a sample, not a missing test; the trace's digests carry the content hash). Replanted on ragman_paying, which both sampled runs meet on Act 1's day 9: `text-digest.test.ts`, caught |
| Story checks | Gorski's own figure back | `story.one-face-one-person`: "Matt Gorski keeps 2 looks" |
| Story checks | Pocket the cufflink pays nothing | `story.optional-step-pays` lists it |

## What moved in the trace

The record on disk is engine's second (2ae88df06, content as of 08:56, 1,811 s); the integrator's re-record at the
head (1,725.5 s) is identical item for item and digest for digest. Against the base (a85603efa), item by item (result,
act, day and action count; `integrate/cmp-trace.py`): **23 keep their play, 78 moved**; 100 digests move with the
content hash, `run greedy regular 1063010` keeps its digest. By unit, engine's attribution (`probe.ts` with each change
taken back; all 78 play as the base with both taken back):

- **C1's sal_page, 62.** The 52 sampled fights that moved (expert 10, mid 12, newcomer 11, careless 12, greedy 7): the
  sampled setup draws each of `content.flags` in turn, so a new flag changes the flags every later draw starts a fight
  with (`behaviour-digest.test.ts`'s pinned 7300001 now counts 9 of the expert's decisions, 12 with sal_page taken out).
  And 10 runs that close Big Sal, whose one more flag changes the bots' sampled model from that close on: `expert hard
  1063045` and `1063052`, `mid hard 1063052` (won, other lengths); `newcomer regular 1063010` (lost Act 1 day 12, now
  Act 2 day 12), `1063024` (Act 2 day 10 to 12), `1063038` (won, now lost Act 1 day 12), `newcomer hard 1063052`;
  `careless regular 1063017`; `greedy hard 1063045`, and `1063052` (won, now lost at Sluice Gate Nine).
- **The Diver (item 5, ruling 10), 13 runs** at Sluice Gate Nine, where Hale now takes both Divers' Block: among them
  `mid regular 1063010` (won, now killed by Hale); the other 12 keep their result with other lengths.
- **Both, 3 runs:** `expert regular 1063024`, `newcomer regular 1063017`, `careless regular 1063031`.
- **No other unit moves play.** Item 2's names, item 3's words, Dot's staging and setFlag's "gain" move the narration and
  the content hash only; K7, C12, item 1 and the hat are the client's.
- **The text digest's sample:** `greedy regular 1063010` plays the same, its text 905,924 to 908,610 characters (the
  names, sentences, Rewrite words, "gain"); `greedy hard 1063052` now loses at Sluice Gate Nine (300 actions; it won Act
  3 in 829); `encounter greedy 7300005` the same play, other words.

## The pictures

**Changed, and why.** No painting was touched and no image made.

- **The won ending** (K7): through the cutscene player, each picture full width; the Ledger's three bands set in code;
  the court with Augie's line by his bust; the doorstep with Ida's and Dot's lines by their busts (looked at, 1024);
  the last image, alone with `joe_put_down`. Five place frames, every size, none failing.
- **The Ragman's three forms** (C1): from the beat after the gate step Dot stands on her own figure behind Augie (the
  Vault and the Cage at x 0.04; the Roofs' beat 2 mirrored; its last beat a step upstage at x 0.3, small and clear of
  his lunge, looked at at 1440).
- **The Ball** (item 1, C1): Ashworth's face in his line's disc cut from the lectern figure; *Serve the papers*' tile
  names Big Sal's ledger page among the exhibits.
- **Sluice Gate Nine** (item 5): the hat at the gate's foot on the water (looked at at 1440: small, clear of Augie);
  each Diver's chip a shield, Hale's face and 12; Hale shows the Block.
- **The old miner's own row** draws `person.old_miner`; Gorski has no row of his own (his face is his bust, his
  figure the rally's chair).

**Still red in `pnpm gfx`: 17 pictures** (22 before the re-key), each a class the base had, at this record's ids, none
at a screen this wave changed:

- words at rest: 31 on a ten-card hand at Ashworth's Mirrors (`run/expert/regular/1056010/478`, 4 sizes); 32 at the
  house's beat 3 (`run/mid/regular/1056038/934`); the case file's 103 over 90 (`run/newcomer/regular/1056087/436#file`);
- faces: the room's arrival chip over a Goon in the wine cellar (`run/expert/regular/1056031/51`) and over a Guest from
  Below at the Ashworth House's glass (`run/mid/hard/1056024/564` at 1280: the Spur's retired class, living on here);
- the line's tail off the pickpocket's face at the School on Cable Street (`run/expert/hard/1056024/103`, 4 sizes);
- skin A's «+15» at 2.33 to 1 on the receipt (`run/greedy/regular/1056115/184-A`);
- a crowded row of eight at the Lamplighter's Round, chips touching and by-then marks 12.6 to 16.5 px
  (`run/mid/regular/1056038/789`, 4 sizes).

**`pnpm gfx:input`:** the resize sweep's map: «Twelve Dollars and a Watch»'s pin moves 73 and 81 px where the window
explains 48 and 51 (wave c's class, `separate()` parting crowded pins); the fight: the record's first three-enemy turn
start is now the Ball's beat 2 (`run/greedy/regular/1056178/369`, after C1's sal_page moved play), and the third
fighter's chips (Strikes 7, Grit +2) step 50 to 56 px where the window explains 48 to 49, at 1254 to 1280 and 1353 to
1367 wide: the chip row's layout stepping at a size, the map pins' class; no chip placement changed this wave.
`notes.spec.ts:129` at 1024: the step note over the tell's row on the same frame, the base's note-placement class.
Each listed; none marked known.

## The story checks

`pnpm yard check --stage T2 --game four-dollars` and the two gates outside T2, with `--runs` into scratch, at the head
and at the base (a scratch worktree at a85603efa); `integrate/cmp-checks.py` compares the findings.

| Check | Base | Head | This wave |
|---|---|---|---|
| `parity.screen-list` (gate) | fail, 0 examined | **pass**, 15 | Cleared: `bible/screens.json` (item 4). |
| `story.one-face-one-person` (gate) | fail, 11 faults | fail, 9 | Cleared: Ashworth's, Gorski's and the old miner's two looks (item 1, C12). New: "The old miner is shown in a scene and has no painting of their own": the reader owns a person row only when its file is `person.<id>` (`packages/lint/src/story/content.ts:191`, `harness/checks/story/run.ts:111`), and his id is `old_sandhog` on `person.old_miner`. Stand: Dot's six looks (five W13 poses), Graves on the butler's painting, the Reflection on Ashworth's, Haller, Stanley and Leon Hatch on the Mugger, the Pickpocket and the Mack (the client draws each on his own `char.debtor_*`; the reader matches faces by kind, `run.ts:73-78`, `content.ts:115`), `pale_crawler_act2`, Benny Lusk (its wording moved). Likeness pairs differ run to run, for a reader. |
| `story.optional-step-pays` (advisory) | pass, 22 | pass, 22 | C1p. |
| `story.seams` (advisory) | fail, 6 | fail, 6 | Stand (W3's design). Both seams now read heal 100%/90% in the bible as in the content. |
| `story.cast-wants` (advisory) | fail, 2 | fail, 2 | Stand: Joe Mercer and Feld (the documents give neither a line or a want). |
| `story.refrains` (advisory) | fail, 2 | fail, 2 | Stand: the road kid's lead-in (ruling 8). Augie's "I kept the pea." and the motorman's lines are in no string. |
| `story.turn-teased` (advisory) | fail, 1 | fail, 1 | Stands: the bible's hints 10, 10, 11 by act. |
| `story.no-text-says-no-effect`, `dates-agree`, `pieces-read-as-intended`, `spine-must` (gates) | pass | pass | Examined 3,888 (was 3,869), 3, 185, 24. |
| `story.boss-reason-felt`, `collectible`, `hook-object`, `turn-on-spine`, `villain-graph`, `research.*` | pass | pass | |

The pinned readings of the guarded `harness/checks/story/test/story.test.ts`: none moved (50 pass, 1 skipped).

## Stand-ins and pictures for the art run

- `fx/dunnes_hat` (new): Dunne's green hat on the water by Sluice Gate Nine's wheel, drawn in code
  (`client/src/shared/assets/draw/stage-props.ts`); its job is `games/four-dollars/art/acts.ts OVERLAYS.dunnes_hat`
  (Act 2's core), or paint it into `bg/case/sluice_gate_nine` at the water's line by the gate.
- `bust/ashworth`: unpainted; his face is cut from `person.ashworth_lectern` meanwhile.
- `close/peacoat` (proposed key): the Peacoat's close, his portrait holding his jaw.
- `office/prop/paper`'s masthead: a blank band is painted (793 x 512; its quad (80, 182), (565, 60), (615, 132),
  (128, 255)); the cobbler's arrival must show the paper before W11 sets «THE HARROW LEDGER» on it.
- The Ball's banner (a blank on `bg/case/the_civic_improvement_ball`, `panel/ball`, `close/ball`); `panel/a3.clerk`'s
  court form under the clerk's pen; the Last Rally's plaques, the Numbers Man's slip and the Torpedo's armband (Act 2's,
  wave b's listing).
- Retired as one person's second look, files kept in final/B: `person.ashworth`, `person.chairman`,
  `person.old_sandhog`.
- No image was generated by any part.

## Numbers for the tuning wave

No number moved to make a story unit pass.

- **Hale on Hard** (engine, the expert's own runs over dev[0..15), 15 a side, a direction only): he kills 7 of the 13
  runs that reach him (54%); with the base's Diver on the same seeds 8 of 13 (62%); 4b measured 5 of 12 (42%) on its
  content. The deck arrives at about 27 of 70 HP: read 4b's levers first (the Deep Shift's Dig 10, The Hum's Shaken,
  Hale's 210 HP x 1.1, his Grit, Hold Him Under 8 x 2) and the Divers' 12.
- **The Ashworth House on Hard:** 6 of 6 won, 18 to 73 turns (mean 34), 0 to 15 HP lost (mean 5.0); won by beating
  everyone without its ending's steps (4c). Graves's stall (113 turns, 4c) stands, not measured again.
- **The trace:** 1,725.5 to 1,831 s on 2 workers, past the trace gate test's 600 s; `pnpm game:soak`'s trace gate step
  fails on its timeouts (engine's soak on this content, 6 of 7 steps pass; the soak was not run again here).
- **The elites' pay** against the exhibits plain fights give (`fights.harder-pays`): a design call (Open).
- **Act 1's pays:** 10 gold and a heal of 3, where story v2 C1p said 15 and 5.
- **The Ball:** *Serve the papers* starts one higher for a run that closed Big Sal and holds fewer than three other
  exhibits (cap 3; story v2 question 11).
- **The heal between acts:** 90% on Hard in the content and the bible; story v2's question 1 assumed 80%.

## Open

For the maintainer, worst first:

- **`fights.harder-pays` reads item 2's exhibits as pay** (`harness/test/fights.test.ts:48`, `pnpm game`'s one red
  step): the sim's pay model (`packages/sim/src/fight-pay.ts payOf`) counts a named flag as a named thing a fight pays,
  as it does delve's kit pieces, so four elites (The School on Cable Street, Twelve Dollars and a Watch, Benny's
  Envelope, Pour Night) no longer out-pay plain fights that give an exhibit. The model calls a pay seen "when a player
  meets it on the reward screen or spends it", and Her Mark's receipt shows no flag (`client/src/run/Reward.tsx`). The
  choices: the model counts a named flag only where the reward screen shows it (no data says so today); each elite
  gives an exhibit (content the documents do not name); or a ruling that an exhibit is evidence, not pay.
- **`story.one-face-one-person`** (9 faults): what it would need to read the game as built: a person row's file as that
  row's person's own (`run.ts:111` passes person rows with no `owner`; the old miner); `ART_OF` aliases as one figure
  under two kind ids (Graves, the Reflection, `pale_crawler_act2`, `mayor_hale`); a cast name with one figure drawn on
  it whatever kind shows it (`client/src/shared/assets/resolve.ts:173`; Haller, Stanley, Leon Hatch); `cast.ts
  ALT_FIGURES` and `POSE_OF` as poses of one look (Dot, Gorski's seat); Benny Lusk as one man, a bystander and a fighter.
- **The story reader** `packages/lint/src/story/content.ts`: each house case read as a boss scene of one group, no
  step's line read, no late case known (item 8); `story.seams` reads the office missing on an act's first day as no
  safe place (W3 removed it by design).
- **`loops/resize.ts:165`** reads `[data-ending-panel]`, which the ending no longer has (K7): the sweep's view string is
  empty on the ending's pictures; harmless while the sweep holds the clock.
- **`gfx/known.ts`:** re-keyed and cut as item 6 says; 17 red pictures and the input loop's two reds listed above, none
  marked known.
- **The trace gate's tests** no longer fit their 600 s and 2,400 s on two workers (the house's long fight).
- **The words tools' own tests** (`tools/words/vitest.config.ts`, 79) are in no loop.
- **Written under VOICE.md and entered in the table** (story; engine's words), for the maintainer to read:
  `content.flags[sal_page]` "Big Sal's ledger page" / "You tore Ida's page out of Big Sal's ledger."; the eight other
  exhibits' meanings as sentences said to you ("You have Mr. Ashworth's letter.", "You went through Sorkin's pawn
  tickets.", "You found Walt Pacek's reports.", "You found out what the special police are paid.", "You kept Ostrow's
  plates.", "You found a brass lamp pin under the seats at the union hall.", "You found C. Ashworth's signature in the
  deposit books.", "You pulled Coyle's payroll pages out of his furnace."), each phrase now its name; `strike_broken`
  "Hale wants the strike broken before the vote. One more man joins every case."; `joe_named` "You know the drowned man
  at the morgue is Whistling Joe Mercer."; the Diver chip's "Gives {name} {n} Block."; the Rewrite's wording (VOICE.md
  rule 7: the step named in quotes as its tile shows it, then "turns into" the new step with its symbols, "now asks",
  "asks 1 more", ", or defeat ‹who›"); core's setFlag "gain ‹name›" in an order and "gives ‹name›" in a reward.
- **Optional cleanups, not done** (each would move every record's digest or needs paintings): the person `hale`
  defined for no case; `mayor_hale`'s id and `ART_OF` alias. Cut by the table and still in content, shown on no
  screen: the acts' names (On Account, Black Water, The Long Night) and the housekeeper's name.
- **Base defects seen, not this wave's:** `games/delve/client` does not typecheck (`table.tsx:931-960`); the bible keeps
  first-draft passages marked history (`02-story.md` §8, §9, §13 to §18) because `games/four-dollars/art/tables.ts`
  PANEL and PERSON still find those sentences; its §3 Cut is the Hale Colliery while `bg/district/cut` paints the old
  trench (on the repaint list); `01-mechanics.md` §5's budget row counts the first draft's Act 2 types.
- **Outside this wave's files** (engine's search, for the stage that renames the game): "Four Dollars" in
  `docs/yard/noir/ui/SPEC.md`, `docs/design/front-door.notes.md` and the harness's documents.
