# Beast research: what the readers found, and the forks it opens

Round 3, 2026-12-12, adds five readers and the titles list on LN170 to LN180 and LN188, and rewrites none of round 1's
(section 10).

Stage T1 (research) for the third YARD game, `beast`, round 1, 2026-12-10. This is the stage's one document. It joins
the eight readers' files in this folder, the measured visual references, the entries read for the SCP licence and the
list of what belongs to one work. Research informs and does not decide: the title, the world and the mechanic belong
to later stages.

| Short name | File | Subject |
|---|---|---|
| genre | `genre.md` | The SCP entry as a form, the Foundation as a world, the wiki's own comedy, the SCP games on screen |
| look | `look.md`, `references/` | 41 visual references measured for hue, chroma and edge; five look directions |
| licence | `licence.md`, `entries/` | What the SCP Wiki's licence asks; 109 entries read for whether the game may use them (107 in round 1, two for the story's last boss) |
| format | `format.md` | The challenge-video formats the send-up draws on, the hundred days first; the send-up's lines |
| comedy | `comedy.md` | Comedy against horror: why one thing can scare or amuse, 27 works, the devices, where it fails |
| capture | `capture.md` | How a fight ends in a cage: 20 works, one card pool, a typology, the copy checks |
| engine | `engine-costs.md`, `engine/` | What the engine carries at this head and what each kind of caging costs; the search probe |
| binds | `what-binds.md` | The rows that bind beast, the yard's spent stories and turns, the house SCP card game |
| belongs | `belongs/*.json`, `belongs/own.txt` | What belongs to one work or one person, with what the game uses instead; the hero's own word, never a match string |
| depth | `depth.md` | Round 3: five core mechanics of reference deckbuilders by their parts, and the relics that change how each plays |
| threshold | `threshold.md` | Round 3: fifteen mechanics of a thing brought to a bar, then taken out or turned, and what each game hangs on it |
| waiting | `waiting.md` | Round 3: how eight games price a player who has made himself safe, with what their players say |
| counts | `counts.md` | Round 3: the counts a reference fight keeps on screen, how a new player learns each, beast v0.5's beside them |
| growth | `growth.md` | Round 3: how six games make a growing deck worth more than a thin one (LN76) |
| titles | `titles/scp-entries.json` | Round 3: the SCP Wiki's entry titles, 10,425, written by `titles.py fill` |
| tools | `yard/tools/research` | The harness's one copy: `tags.py` (the gate's tag count), `belongs.py` (the names check), `titles.py` (the titles list) |

**Tags.** Every claim in sections 1 to 9 carries one. **read**: a reader read it at the source; the citation names
the reader and that reader's own reference id, as [read: genre R1]. **counted**: a reader counted it (the method and
population are in that reader's file, at the section named), or I counted it here (the method is given).
**inferred**: it follows from the named claims. **judged**: an opinion, the reader's or mine. A tag covers its own
sentence and those before it in its block, so a block that holds a tag ends with one. A table or list under a
tagged caption takes the caption's tag. A bold headline restates the bullets under it and adds no claim of its own.
Late notes are cited as LN6 to LN12 of this run's `late-notes.md`. A size S, M or L is always inferred.

## The gate

The T1 gate is the registered check `research.tags` (gate), which `pnpm yard check --stage T1 --game beast` runs: every
claim tagged read, counted, inferred or judged, every citation resolved and no address, over this file and every
reader its table names, and the measured references. Beast's run has stops (1, 2 and 3), so "40 references" is asked
and not a bar; 41 were measured. At round 3's join it passes, examined 2,322: 2,281 blocks over 14 files and 41
references; after round 3's fixes, examined 2,328: 2,287 blocks and the 41 references [counted: `pnpm yard check
--stage T1 --game beast` in the lane's `yard/`, 2026-12-12, at the join and after the fixes]. Part by part:

1. **Every claim tagged read, counted, inferred or judged. Met.** `yard/tools/research/tags.py` lists every block with
   no tag and no tagging caption, every sentence after a block's last tag, every citation whose reader row does not
   exist and every address. It lists nothing on this file and nothing on the thirteen readers. It reads 408 blocks in
   sections 1 to 10 of this file, with 215 citations (208 and 144 of them in sections 1 to 9, as at round 1); 1,170
   blocks in round 1's eight readers, with 1,294 citations; and 703 blocks in round 3's five, with 716 citations, all
   resolved against the readers' References tables [counted: the two commands below, exit 0 and pass, and
   `tags.py --json` file by file, at round 3's join].

   ```
   python3 yard/tools/research/tags.py --dir docs/yard/beast/research
   pnpm yard check --stage T1 --game beast
   ```

2. **40 references. Met.** 41 references in five families (the facility 8, the set 9, the mascot 8, the cage 8, the
   table 8), 243 pictures, none failed, each measured for hue, chroma, near-black and edges by the art check's own
   `measure.py`, unchanged (`references/references.json`, method `6fb7d8d6992a`). Measured again from an empty cache
   at the join, the list gave the same file: 41 references, 243 pictures, 0 failed, every value equal
   [counted: `measure_refs.py measure` with `BEAST_REF_CACHE` set to a new empty folder, compared key by key with
   `references/references.json`]. The harness records them for the art check on ask `T1-refs`. Round 3 fetched no
   picture.
3. **The rest of the T1 row.** Every figure carries its population, in the reader that counted it. No parity table
   is owed: the theme names no game beyond the reference game (the architect's decision D1); `format.md` section 4
   writes the videos' on-screen grammar instead. The deckbuilders are delve's reading, cited and not repeated, and
   the reference game's card pool is the first game's (L5).
4. **The names (round 3).** The titles list, `titles/scp-entries.json`, holds 10,425 titles from the SCP Wiki's
   eleven series and joke pages, saved 2026-12-10 and written by `titles.py fill`; a second fill gives the same bytes.
   Of section 4.4's 31 names, 5 are entry titles, all the setting's own words that 4.4 lists with the wiki's credit:
   the Foundation (SCP-3301), Site (SCP-2423, "Site-██"), Safe (SCP-216, "The Safe"), Euclid (SCP-4721) and Special
   Containment Procedures (SCP-5101); the Beast is not one. Of beast v0.5's 254 names, 3 are: the card Dead Air
   (SCP-3370), the move Ram (SCP-9809, "The Ram.") and the move Ready or Not (SCP-1629). `belongs/own.txt` holds the
   hero's own word, which belongs lint refuses as a match string. The same run of v0.5's words against the belongs
   rows finds one hit the base already had: `content/fights.ts` line 105 names the first game's detective (row
   `house-2`). Section 4.4's names check, run again over the 324 rows of `belongs/`, finds no hit in it
   [counted: `titles.py lint`, `titles.py check`, `belongs.py check --section "4.4"` and `pnpm yard check --check
   research.names-list --game beast` at the join and again at round 3's fix; read: the names unit's report,
   run/results/T1/r3/p0/unit-6-names.md]. About 17 rows of the
   titles list are the pages' navigation links, not works (ask `T1-titles-nav`).

The tools are the harness's one copy in `yard/tools/research`, with its own tests (47 pass). The game's own scripts'
tests pass: `references/test_measure_refs.py` 28, `entries/test_entries.py` 34, and `test_research.py` 9, which holds
these files to what round 3's verifier found no tool held (no code host's account, the sequel wiki's name, `own.txt`
and the titles list kept, counts section 8 recounted from its tables, the belongs rows stated as they are).
`yard/tools/research/belongs.py lint
--dir docs/yard/beast/research` passes over 12 files and 324 rows, and `entries/entries.py check` names no entry in
the five round 3 readers [counted: each command at round 3's join, and again after its fixes, exit 0].

The asks this research leaves the harness and graphics, in `run/asks.jsonl`: `T1-tools` (promote the tools and
register the tag check), `T1-refs` (record the measured references), `T1-census-holders` (three census rows no T1
unit writes), `T1-ln12-rows` (LN12 has no ledger row), `T1-entries-check` (run `entries.py check` from T2 on),
`T1-notice` (the repository's licence notice, the owner's choice) and `T1-credits` (the Credits drawer). Round 3
adds `T1-browser-hold` (no command holds the machine's browser slot for a fetch), `T1-titles-nav` (the fill takes
navigation links as titles) and `T1-questions-answered` (no check holds the mechanic stage to section 10.6's
questions).

## 1. Findings that should change what later stages do

Strongest first, by how much each changes a later stage's work; each headline restates the bullets under it
[judged: the integrator].

**1. The Beast turns the genre's goal around: its games are about escaping, his is about locking up.**
- Of 9 SCP-named store games, 6 make escape or survival the goal; one announced game, SCP: Contain and Extract, makes
  containing and collecting every SCP the goal [counted: genre R58 to R70, section 5.1].
- Beast's goal, to lock everything up rather than escape (LN8), is the genre's usual goal turned round [inferred:
  genre section 5.1]. The announced game is the nearest copy check (genre-23) [read: genre R63].

**2. The wiki already has a place for a thing that contains things: Thaumiel, "the box".**
- An object class rates how hard a thing is to contain, not how dangerous it is. The Locked Box Test: Safe stays in
  the box, Euclid is unsure, Keter gets out, and "If it is the box, then it's probably Thaumiel" [read: genre R1].
- The Foundation once used cooperative anomalies to contain anomalies (Omega-7) [read: genre R6].
- So "an SCP who cages SCPs" is the wiki's own idea, and a class can be a tier of how hard a thing is to cage, never
  how hard it hits [inferred: genre R1, R6]. The house SCP game uses classes as fixed stat lines, which beast must
  not repeat [read: binds R17].

**3. The hundred days is a containment procedure staged as a game, and its parts are a mechanic.**
- Its beats: captives arrive blindfolded; the rules are read and the host leaves; an offer every tenth day priced
  from the pot; a daily alarm that burns the prize if nobody answers within a minute; a day-40 offer to abandon the
  other captive; a share-or-take choice on day 100 [read: format R10, R32, R33].
- It holds a viewer by a counter with a known end, stakes as a number that moves, a beat on a fixed interval, and an
  exit open every day [read: format R34; inferred: format section 1.4].
- So it gives a cage that counts days, an offer on a fixed interval, and a hold that can fail on a timer [inferred:
  format section 1.6]. The owner's example is built first, as given, with a dated comment (LN7) [read: format section
  1.1].
- It is the channel's signature but rare: 5 of 189 main-channel titles from 2020 to 2025 name a hundred days
  [counted: format section 2.2]. The owner's "half" is a loose example, and nothing asks to change it [judged:
  format section 1.1].
- It meets the no-clock default: L75 bars a rule that fires on an announced count, and DESIGN asks for both variants,
  logged, with the owner's pick at stop 1 [read: binds R6; inferred: binds section 6].

**4. The format's own thumbnail already puts the host in the cell.**
- In all 8 endurance videos whose thumbnail the fan wiki describes, the host is shown in the captive's place, and 6
  of 8 show a day number on the wall [counted: format section 2.4].
- The man who locks people up poses as the locked-up man. The owner's Beast, a breaching SCP who cages others, is
  already that figure [judged: format section 1.5].

**5. The cage is what makes the horror funny, and the horror must stay heavy for the joke to land.**
- Humour needs a violation that also seems benign; an alternative norm and distance make it so [read: comedy R5,
  comedy R7, comedy R9]. Catching, not killing, is that norm: "there's a sense that you can control this" [read:
  comedy R27; inferred: comedy F16].
- Laughter is a drop from a great thing to a small one, and enjoyment of fear runs on an inverted U [read: comedy R2,
  comedy R10]. A joke that empties the horror has nothing to drop from [inferred: comedy F3, F15].
- The measured failures: a comedy whose loved leads died scored 13 on test cards against the 55 a release needed;
  a mascot-horror film read as "decidedly unscary"; a host's insults bored testers once she had no power [read:
  comedy R30, comedy R41, comedy R20].

**6. The Beast is the bright voice, so the place must play it straight.**
- Of 27 works that set a cheerful format over horror, the bright voice belongs to the threat in 8, an institution in
  8, the format in 4 and the hero in 7; the hero is also a monster in 2 [counted: comedy F17, one reader's judged
  column].
- The SCP entry's clinical voice is the straight man ready-made: third person, no opinion, metric units [read: genre
  R2]. The wiki keeps both moods in one voice: 110 pages carry both `comedy` and `horror` tags, 38 of them numbered
  entries [counted: genre R12].
- The wiki's own switch: staff who seem incompetent turn horror into comedy [read: genre R2]. Competent staff keep the
  dread [inferred: genre section 6].

**7. A fight that ends in a cage needs a win without hit points at zero and a reason not to overkill.**
- Pokémon loses a knocked-out target; Cassette Beasts protects its target during the recording turn [read: capture R1,
  capture R2, capture R5]. Horrified's monsters each need a task, then a defeat that is no kill; Library of Ruina
  freezes a guest at zero on a second bar [read: capture R38, capture R24].
- A hold is tense when it can fail on screen: a ball's shakes, a vacuum's tug, a holder that can be broken [read:
  capture R1, capture R12, capture R30].
- Holding can cost and breach: in Lobotomy Corporation and Cult of the Lamb the held things are the income and the
  threat [read: capture R21, capture R23, capture R26, capture R28].
- A caught enemy that becomes a card is a copy check, not a free idea: Inscryption's camera and Library of Ruina's
  books [read: capture R29, capture R24].

**8. The engine can end a fight by caging today, cheaply, if the caged thing leaves the board.**
- A fight ends only when its room is clear; a module cannot win one [read: engine R2, engine R9]. Rule 58's flee
  already takes an enemy off without a kill and checks the room [read: engine R8, engine R10].
- So a cage off the board, the cleared room, each hold in the module and the catch in run state are all S [inferred:
  engine section 3]. Caged things that stay on the board until the room is held cost M [inferred: engine section 3].
- A caught thing can become a named relic today (`giveRelic`), not a named card [read: engine R13, engine R6].

**9. A board of cage slots filled by the payload is delve's turn, and the search's weak point.**
- On delve's row payload a beam of 50 beat the default 10 in 116 of 313 searches (37%), 55% in elite fights, median
  gap 12 health; on the first game's card tree 7.5%; on beast's scaffold, 0 of 287 [counted: engine R31, section 4].
- Slots filled by the payload and fired in order are delve's course renamed (house-20) [judged: engine section 3].

**10. Most of the best-known SCP entries cannot be used today, so invented entries are also the practical road.**
- 107 entries read: 18 usable, 69 unsettled, 20 not used; none of the 15 best-known is usable [counted:
  `entries/entries.json`, rebuilt by the T1 fixer on 2026-12-10 with every revision read for a page its picture
  comments pass].
- Two more were read for the story on 2026-12-12, when the owner named the last boss (LN196): SCP-3125 is usable, and
  the hub of its tales is unsettled by one picture, which makes 109 [counted: `entries/entries.json`; read: licence
  R24, licence R25].
- Of the 69 unsettled, 37 wait only on pictures since removed with no licence on record, twelve of the best-known
  among them; SCP-096, the one the join found usable, showed three pictures in April Fools edits [counted: licence
  section 6].
- LN12 (2) prefers invented entries in the wiki's manner, with a small number of well-known ones credited; today
  the well-known set offers none, so the invented road is the easy one as well [inferred: licence section 6; read:
  late notes LN12].

**11. All of beast is an adaptation under CC BY-SA, and the repository has no licence.**
- The wiki's staff say a work set in the Foundation is derived even with no existing anomaly [read: licence R5]. So
  the pack, story, pictures, wiki and documents go under the licence [inferred: licence section 3].
- The tree holds no licence file, and nothing in it credits the SCP Wiki [counted: licence R20]. The version (3.0 or
  4.0) and the notice's scope are the owner's (ask `T1-notice`) [read: licence R1, licence R2, licence R5].

**12. "Beast" plus a common noun is the real man's companies' ground.**
- His companies use Beast Games, Beast City, Beast Island, Beast Land, Beast Industries, Beast Philanthropy, Beast
  Reacts and Beast Animations [read: format R1, format R2, format R3, format R4, format R31, format R57].
- The bare word is the owner's word for the hero and stays (D5); the hero's things are named some other way [judged:
  format section 6.1].

**13. The horror half of the look is dark and grey, the show half bright and cool, and comedy-horror games bridge
them with warm light in black.**
- The facility games average 66% near-black and chroma 9.8; the set averages 20% near-black and chroma 25.2, five of
  nine led by azure [counted: look, The clash in pictures].
- Six of eight mascot-horror games are orange-led, and the eight average 61% near-black (the six, 67%): the
  orange-on-black the owner named as this builder's habit [counted: look, Findings 2] [read: look R46].
- Bright and dark screens in turn, or the show's cool colour on the facility's grey, are the measured ways round it
  [inferred: look, The clash in pictures].

**14. The cage is spent twice in the yard, both times as a villain's prison.**
- Her Mark's Ledger Cage; The Buried Sun's The Cage and Cage-Tenders [read: binds R11, binds R14, binds R16]. Beast's
  hero is the one who cages [judged: binds finding 6].
- The house SCP card game is a two-seat duel of public advancement tokens and a shared Total Breach clock; beast must
  not be it renamed [read: binds R17; judged: binds section 5].

## 2. The space of capture mechanics, and the copy checks

### 2.1 Seven kinds of capture decision

Caption: the kinds and the marks are capture's reading of 20 works; the counts are of its table [counted: capture
section 4].

| Kind | What the player decides | Main mark | Any mark | Nearest works |
|---|---|---|---|---|
| Conversion | what the caught thing becomes for the player | 9 | 12 | Pokémon, Library of Ruina, Inscryption, Cult of the Lamb |
| Escape and breach | how to keep it in, and what happens when it gets out | 8 | 12 | Lobotomy Corporation, Magic's holders, Pandemic |
| Weaken, then chance | how far to push before the attempt | 7 | 8 | Pokémon, Cassette Beasts, Monster Hunter |
| Meet a condition | which task opens the cage | 6 | 10 | Undertale, Horrified, Ghost Stories |
| Hold for a time | how long it stays held | 4 | 8 | Hearthstone's Dormant, Monster Hunter's trap |
| Pay to hold | what keeping it costs | 4 | 8 | Lobotomy Corporation, Cult of the Lamb, Shin Megami Tensei |
| Capacity | how much can be held | 2 | 6 | Dredge, Pandemic |

- Video games weaken, board games set conditions: weaken-then-chance is a main mark in 7 of 16 video and card games
  and in none of the 4 board games [counted: capture section 4].
- Every work whose main mark is pay-to-hold also has an escape mark: what costs to keep is what gets out [counted:
  capture section 4; inferred: the same].
- One card pool: Magic has 150 cards that exile a thing until the card that took it leaves play; the holder's card
  type sets how easily the prisoner gets out, and the cage needs no timer [counted: capture R30; inferred: capture
  section 3].

### 2.2 What a cage fight needs, and what each costs

Caption: the needs are capture's [inferred: capture section 7]; the engine column and the sizes are engine's, and
"none new" is mine where engine gives no row [inferred: engine section 3].

| Need | From the works | What the engine has | Size |
|---|---|---|---|
| A win without hit points at zero | the room lights when its last ghost is caught; Horrified's per-monster verbs | the cleared room ends a fight once caged things leave the board | S off the board; M with caged things on it |
| A reason not to overkill | Pokémon loses a fainted target; Cassette Beasts protects it | the module's own state and `value` | S |
| A price for each attempt | a tape, a trap, a turn of exposure | cards and energy as they are | none new |
| A hold that can fail, shown failing | shakes, a tug, a counter, a holder that breaks | module state, `turnStart`, `hesitate`, an intent `{ op: "mech" }`; a chip and a number | S |
| An escape route the player can close | rifts closed before the catch counts; sealed gates | `addEnemy` brings a broken-out thing back a turn later (L117) | S |
| What the run keeps | conversion; a collection that pays and can breach | `run.mech`, `run.close`, `carried`, `hub`; a named relic; no named card | S; a named card grant is a core ask |
| One idea per enemy | Undertale's acts, Horrified's tasks; an SCP's containment procedures | content | none new |

### 2.3 The copy checks

Caption: each nearest work's defining mechanic is a `mechanic` row in `belongs/`, with the idea to use instead
[read: the rows' own citations].

- **Outside works, capture.** Pokémon's ball and shakes, Palworld's thrown sphere (in court: capture-2), Cassette
  Beasts' recording, Monster Hunter's trap, Luigi's Mansion's tug, Ghostbusters' wrangle and rifts, Undertale's spare,
  Shin Megami Tensei's negotiation, Dredge's shaped hold, Lobotomy Corporation's work types and meltdown timers,
  Library of Ruina's books, Cult of the Lamb's followers, Inscryption's camera, Magic's exile-until, Hearthstone's
  Dormant, the four board games' seals and outbreaks [read: capture section 6].
- **Outside works, comedy and genre.** Content Warning's views quota scaled by danger on screen, The Cabin in the
  Woods' release of every cage at once, Monsters, Inc.'s fear-then-laughter power, Secret Laboratory's respawn
  tickets, Contain and Extract's collect-them-all loop [read: comedy R37, comedy R33, comedy R34; read: genre R47,
  genre R63].
- **Outside works, format.** A system AI hosting a lethal dungeon as a game show (format-38); the share-or-take
  finale's own name is another show's (format-29) [read: format R47, format R53].
- **The reference game.** beast's turn must not reduce to spending energy on cards against shown intents [read:
  docs/yard/delve/research/deckbuilders.md section 1].
- **The yard's own games.** Does the hero want something neither earlier hero wanted? Is a cage something the hero
  makes and fills, never a villain's room? Is the turn neither "which symbols fill this step" nor "which cards go in
  which block, fired left to right"? Does the run move through something other than the lead board renamed?
  [judged: binds section 4].
- **The house SCP game.** Not a race of public tokens to a threshold by class; not one shared breach counter that
  ends the run; not a duel; classes, if used, as tiers of what a thing takes to hold [judged: binds section 5].

## 3. What the game may use

### 3.1 The send-up's lines (LN12 (1))

- **What the formats give is anyone's.** Every beat of the hundred-day video predates the channel: confinement under
  cameras (1999), endurance marathons for prize money (the 1920s), a hands-on-the-truck contest (1995), buyout offers
  below the value, split or steal, a counted run of days [read: format R44, format R56, format R55, format R54, format
  R53, format R45]. Only names, faces, voices and marks are owned [inferred: format section 5.2].
- **What belongs to the real man and his companies** is `belongs/format.json` rows format-1 to format-25: his names
  and handles, face, voice and words; his channels, companies, brands, products, show, park, fundraisers, book and
  thumbnails; his recurring cast; the platform's name, logo, plaques and player; and the real brands that recur as
  his prizes [read: format section 6.1].
- **Ten real events are not a target.** They are listed by name only, as rows format-42 to format-51, with nothing to
  stand in; the game never jokes about them [read: format section 6.2].
- **On screen,** draw counters as things in the scene (a tally on the cell wall, a money pile behind glass, an alarm
  clock on the cage) and never the platform's frame [inferred: format section 4.2].

### 3.2 The SCP licence (LN12 (2))

- **Credit.** The credit names the work, its authors and a link or citation, as prominently as the other credits,
  and says the authors do not endorse the game [read: licence R1, licence R2]. A general idea (a group, a character,
  the Foundation as a whole) credits the wiki; a specific entry credits its article and authors [read: licence R2].
- **Share-alike.** What derives from the setting goes out under CC BY-SA 3.0 or a later version with the same
  elements, with no added terms and no copy protection [read: licence R1].
- **What is derived.** Names (the Foundation, its classes, sites, task forces, groups and every entry taken), text
  (cards, relics, enemies, story, rules, manual), pictures of entries, places or staff, the wiki and the documents
  [inferred: licence section 3].
- **What must be offered under it.** `yard/games/beast/content/`, `bible/`, `wiki/`, `client/`, the art run and
  `docs/yard/beast/` [inferred: licence section 4].
- **Where the credits live.** The client's Credits drawer has no place for the SCP Wiki or an entry (ask
  `T1-credits`), and the wiki package has no credits page and no licence line in its frame (W1's own path) [read:
  licence R17, licence R18].
- **The base already has the problem.** The house SCP card game names 11 real entries and credits none, and one of
  them is a page the wiki deleted [counted: licence R19, licence R20; read: licence R23].

### 3.3 The entries

Caption: `entries/entries.json`, built from `entries/seed.json` by `entries.py`, 107 pages, rebuilt by the T1 fixer
on 2026-12-10, and 109 since the story stage added two on 2026-12-12 [counted: the file].

- **Taken by the story** (LN196, LN198): SCP-3125, "The Escapee", by qntm, usable, as the game's last boss; its
  credit is in the bible's `strings` [read: licence R24; read: licence section 6].
- **Usable today**: SCP-169, SCP-2052, SCP-2451, SCP-2998, SCP-3001, SCP-5000, SCP-2317 and SCP-2000; the
  object-classes and clearance-levels guides; 8 group hubs. Each carries
  its credit (id, title, authors, page) into the game's data [inferred: licence section 9].
- **Not used, and not for the game**: SCP-173 (the sculpture's photograph, non-commercial permission only), SCP-173-J
  (it copies SCP-173's text, so the sculpture's look), SCP-2521 and SCP-3199 (pictures used with permission), SCP-2006
  (a picture used with permission), SCP-3008 and SCP-1981 (a real retailer, a real head of state), SCP-963, SCP-1004,
  SCP-321 and SCP-590 (the wiki deleted them with their author's works), SCP-231 (the seed's mark: the ritual abuse of
  a child), and eight group hubs (CC BY-SA 4.0 pictures) [read: licence R2, licence R7, licence R8, licence R9, licence
  R21, licence R23].
- **Unsettled, and not for the game until settled**: 69 pages, among them SCP-682, SCP-106, SCP-049, SCP-096,
  SCP-999, SCP-914, SCP-087, SCP-500, SCP-131, SCP-529, SCP-1048, SCP-055, SCP-3000, SCP-863, SCP-1190, SCP-4011,
  SCP-079, SCP-294, SCP-426, SCP-2776 and SCP-5031. Each
  waits on a source for an unknown picture's licence, or on the owner's reading of "shows or showed" (licence's
  decision D-L2) [read: licence section 6].
- **Also not for the game**: Dr. Jack Bright and Dr. Elias Shaw, the Bright List, Protocol 12 jokes and the femur
  breaker [read: genre R32, genre R4, genre R43].
- **Before naming a real entry**, a later stage runs `python3 entries/entries.py add <page> --by <stage>` and then
  `entries.py check <file>`, and uses only an entry that comes back usable, until the harness runs that check itself
  (ask `T1-entries-check`) [read: licence section 9].

### 3.4 Trade marks

- The wiki holds no trade mark of its own [read: licence R4]. Live marks on "SCP" names include DR. SCP and THE SCP
  EXPERIENCE (fiction podcasts), V/H/SCP (a film) and the motto as a clothing mark; marks on "SCP FOUNDATION" stand
  in China, India and Russia [read: licence R15, licence R22].
- The game may say "SCP" and "the Foundation" and use the wiki's motto as the setting's own words; it uses none of the
  live marks as a name, puts no whole registered phrase on goods, and draws its own emblem [judged: licence section
  8].

## 4. Story frames, tone and look directions

### 4.1 Frames

Caption: four frames, joined from the readers' six seeds; each gives the Beast's want, the horror's place and the
joke's angle. Each locks everything up, the Foundation included (LN8), and keeps the horror in the place and the
comedy in the Beast's eye (LN12 (4)) [judged: the integrator, from genre, format and comedy's hand-offs].

- **The Hundred-Day Special** (format's seed, and comedy's "Hundred-Day Wing"). Want: every cell on the Site full,
  each thing in it for a hundred days, the count on screen, the Foundation's staff included. Place: a Site in full
  breach, dark corridors where the things that kill guards are loose. Joke: he runs each catch as a challenge video;
  every tenth day he makes a horror an offer (a coffee machine, a nicer cell); the things are frightened of him.
  [read: late notes LN7, LN8; inferred: format section 1.6, comedy F39, comedy F51]
- **He Is the Box** (genre's seed). Want: to be the containment the Foundation never managed, the thing its own test
  calls Thaumiel. Place: a site whose procedures fail room by room while its announcer counts what is still loose.
  Joke: the Foundation keeps filing reports on him and striking out his class, while he does its job better than it
  does, and then puts the Foundation in a box of its own. [inferred: genre R1, genre R46, genre R17]
- **By the Book** (genre's "procedures are the challenge" and comedy's "the office is the straight man"). Want: to
  cage every anomaly by its own Special Containment Procedures, read as a stunt's rules, then lock up the Foundation
  with its own forms. Place: the cells and the offices that run horror like a business. Joke: he follows procedure
  more eagerly than the staff, and uses it on the staff. [inferred: genre R2, genre R15, comedy F38, comedy F43]
- **Last One Out** (format's second seed). Want: one circle drawn round the whole site, shrinking a little each day,
  until everything inside it is caged. Place: the facility closing in like the circle. Joke: every monster and guard
  fights to stay inside a circle that is the cage; in his own thumbnail he poses as the captive. [inferred: format
  section 2.4; judged: format's seed]

What each frame leaves open [judged]:

- The villain. One villain behind every act binds any YARD game; with a hero who is himself breaking out, the
  villain could be the Foundation's head, another loose thing that wants out, or a rival who cages for the camera
  (fork 8.10).
- The run's shape. The Hundred-Day Special and Last One Out want a clock; He Is the Box and By the Book do not (fork
  8.1).

### 4.2 Tone rules

Caption: the rules, each from the reader named [read: the citations in each rule].

1. **Horror is the place and the things in it; the joke is how the Beast sees them.** A line funny without his view
   mocks the horror itself, and the dread drains [read: comedy R53; inferred: comedy F44].
2. **The place plays straight.** The file, the notices and the guards speak flat; the Beast never does [inferred:
   comedy F43; read: genre R2].
3. **The thing is still dangerous after the joke.** The next fight does not treat it as harmless [judged: comedy F48].
4. **The butt is the Beast's own zeal or a fictional thing's dignity.** Never the player, never anything real, never a
   loved character's death played for a laugh [inferred: comedy F45, comedy F47].
5. **Comic shots far, dread close.** The comedy film held its monster in close shot 8% of the time against the
   horror's 34% [read: comedy R9].
6. **No laugh is owed after every scare.** A switch with no point of view behind it is whiplash [read: comedy R24;
   judged: comedy F46].
7. **The host's lines come from the game's own words.** 13 of Balatro's 18 win and loss lines use a card or gambling
   word; the Beast's two vocabularies are containment and the challenge video [counted: comedy R49; inferred: comedy
   F49].
8. **The loss is where the joke turns on him.** The Beast caged; the Foundation files the run's end as a report, as
   SCP – Containment Breach files the player's death [read: genre R36; judged: comedy F50].
9. **Someone would say it aloud.** Whole sentences, understood cold; "Cage full. Views up. Day one." fails [read:
   comedy R51; judged: comedy F52].
10. **Not for any joke.** Class D as prisoners, Protocol 12, the femur breaker, and the real events listed in
    format.md section 6.2 [read: genre R4, genre R43; read: format section 6.2].

Caption: comedy's five seeded lines, examples of the devices and not the game's lines [judged: comedy F51].

| Where | The line | Device |
|---|---|---|
| After a catch | "That's day one. Only ninety-nine to go." | the hundred-day count |
| A breach | "He got out again, so he's getting a bigger cage." | the jack-in-the-box |
| Loss | "Very funny. Who locked this?" | the joke turned on the Beast |
| A monster's card | "Do not open the box to check on it." | a flat rule the Beast will break |
| The shop | "I'll take all of it." | buying everything |

### 4.3 Look directions

Caption: look's five directions, each its proposal; none is led by orange or near-black [judged: look, Five look
directions; counted: the figures, by `measure_refs.py counts` and `hues`].

| Direction | Hue and light | Ground, horror, comedy | Carried by | Watch |
|---|---|---|---|---|
| A. Studio cyan | pool-tile cyan; flat shadowless studio light, high key | pale tile over concrete; the caged things the only dark shapes; bunting, a giant counter, confetti on a blast door | Fall Guys, Crab Game, the confetti, Jackbox, Ultimate Chicken Horse, Dicey Dungeons | nearest delve's azure: keep it cyan |
| B. Institutional green | old institutional green; overhead tubes, mid key | pale green walls, cream tile; a thing behind wire; the Beast's prize colours on top | Cuphead, Content Warning, Balatro, the jail cells; the house SCP palette | no reference is led by green |
| C. Prize yellow | lemon and hazard yellow; a hard spotlight on each caged thing, grey fill | concrete with hazard stripes; the reveal: a spot, a tag, a giant number | Spooky's Jump Scare Mansion, Ultimate Chicken Horse, Balatro, the specimen jars | yellow drifts to gold, which is orange |
| D. Show rose | magenta, rose and violet stage washes, mid key | concrete tinted by the wash; the horror where the wash does not reach | Luck be a Landlord, Fall Guys, Balatro, Wildfrost | rose drifts to red |
| E. The Beast's own camera | night-camera lime; an even glow, vignetted; no black | the facility in green monochrome; the Beast's overlays in one hot second colour | Content Warning's viewfinder, Five Nights at Freddy's feeds, the live traps | the second colour goes on things, never the ground |

- **For T6.** Red plus orange is 13% of the references' pixels, under delve's 16% and the first game's 34%; near-black
  is 40%, so T6's own rule, not the references, refuses a dark style [counted: look, What this means for T6; read:
  look R49, look R50, look R51].
- **Cages.** The cage photographs' figure-band edges run 12.5% to 61.3%; draw a cage as a frame and a few thick bars,
  with mesh kept out of where figures stand [counted: look, Findings 4; inferred: look, What this means for T6].
- **Distance.** B and E are furthest from both earlier games' hues; C is next to the first game's, A and D to delve's
  [inferred: look, What this means for T6].
- **Two documents.** The flat document (white page, black bars, a class stamp) and the site in breach are the genre's
  own two looks to set against each other [judged: genre section 8].

### 4.4 Every proper name the research proposes

Caption: every name a reader proposes for the game, checked by `yard/tools/research/belongs.py check --dir
docs/yard/beast/research research.md --section 4.4`; none is final [judged: the readers' proposals, listed by the
integrator].

- **Frames (4.1):** The Hundred-Day Special; He Is the Box; By the Book; Last One Out.
- **Ability seeds (format section 3):** A Hundred Days; Last One Out; You Won a House; Count to a Million; Tip Them a
  Car; One Coin or a Fortune; One of Every Size; Seek; Lock Myself In; Ten Grand a Day; World's Biggest Cage; Buy Out
  the Shop; Guard the Cage; Ten Minutes; Share or Take.
- **The setting's own words, with the wiki's credit:** the Foundation; Site; the O5 Council; Mobile Task Force; Class
  D; the Locked Box Test; Safe, Euclid, Keter and Thaumiel; Special Containment Procedures; the motto "Secure.
  Contain. Protect." [read: genre R1, genre R3, genre R4, genre R6; read: licence section 8].
- **The hero:** the Beast, the owner's word (LN6), never with a common noun after it (finding 12) [read: late notes
  LN6].
- **No real entry is proposed.** The usable ones are in 3.3; LN12 (2) prefers invented entries [read: late notes
  LN12].

The names check finds no hit in this section over the 263 rows of `belongs/` [counted: `python3
yard/tools/research/belongs.py check --dir docs/yard/beast/research research.md --section 4.4`, exit 0, at round 1's
join, 2026-12-10].

## 5. What binds and what the engine carries

### 5.1 The rows that bind beast

Caption: binds' reading of the ledger and the late notes [read: binds R3, binds R4; judged: "where the stages meet
it"].

| Row | Ruling, short | Mark | Where the stages meet it |
|---|---|---|---|
| LN6 | the player is the Beast, an SCP who lives to put things into cages | instruction, kept | T2's hero and want; T3's verb; every card's name |
| LN7 | the cage compulsion comes from the hundred-day videos | example, loose | T3 builds it first, as given, with a dated comment |
| LN8 | a breach; lock every SCP and the Foundation up, rather than escape | instruction, kept | T2's spine and villain; T3's win; the last act |
| LN9 | a roguelike whose world is the challenge videos meeting SCP | instruction, kept | T2's world; T6's look |
| LN10 | the abilities reference the videos, most if not all | guideline, loose | A3's pool names, held to the belongs list |
| LN11 | comedy against horror, playing with the clash | instruction, kept | T2's lines; T6's treatments; every string |
| LN12 | a send-up not a likeness; the licence; cage not kill; horror the place, comedy the eye | instruction, kept (maintainer) | every naming stage; T3's drafts; every line |

- LN6, LN9 and LN10 wait on T1 for advisory censuses no T1 unit writes; they stay pending after T1 (ask
  `T1-census-holders`) [read: binds R4, binds R22]. LN12 has no ledger row [counted: binds R4], so no check holds it
  yet (ask `T1-ln12-rows`) [inferred: binds finding 1].
- Every-game rows that press hardest: an intent is a symbol and a number (L74), so a caged thing's state is a chip;
  health persists (L7), so caging must still cost health somewhere; several ways to grow (L9); enemies grow by act
  (L123); every enemy has its own picture (B5.14-skin); one tuning on screen (B5.19); every string said aloud and
  understood cold (B5.21); a game's own trade-talk (B5.22: here, the challenge video's patter and the file's clinical
  voice) [read: binds section 1].
- Four Dollars rows beast presses on: no timer (L75) against the hundred days; ways through (L76) if caging pays and
  killing does not; an arrival waits a turn (L117) for a broken-out thing; a risk paid later that opens no cage the
  defining module keeps (L62); an opening that says who the player is (L109); `daysPerAct` is content, so a hundred
  days is a number in the pack (L24) [read: binds section 3; read: binds R25].

### 5.2 What the engine carries

Caption: engine's costs, each size inferred from its row in engine section 3 [inferred: engine R1's scale].

| Kind | Size | Why |
|---|---|---|
| An enemy taken out of a fight without dying | S | rule 58's path plus a cage verb and a third `how` on `defeated` |
| A hold that can break, by a timer or a strength | S | module state and `turnStart`; a timer meets L75's default |
| A caged thing that becomes a card or a power | S | a power is the module; a named card needs a grant in core |
| A fight won when every enemy is held | S off the board, M on it | a `won` member, the forecast, the enemy turn and the client's ending |
| Cage slots on the board | S in core, M in module and client | delve's course; the search's weak point (finding 9) |
| A run-level collection that grows and can breach | S at the next fight, M with a day hook | `run.mech`, `run.close`, `carried`, `hub` |
| A counter on screen | S | the template's `Counter`; a count down meets L75 |
| An audience or views meter as a resource | S, M with a played-card hook | the contract left `cardPlayed` out |

- The run layer is still the chassis's lead board; a containment wing, a breach fight or a hundred-day calendar sits
  on it unless the run layer changes, which is L [read: engine R20; inferred: engine section 5].
- Beast has no client yet, and the template draws no module; beast's fight view draws the cages at T7 [read: engine
  R16, engine R3].

## 6. Where readers disagree

- **SCP-1004's mark.** `genre` found the seed listed SCP-1004 with no use mark, and its page opens the staff's removal
  notice, which a fetch reads as the entry [read: genre R72, genre R32]. `licence` marked it not used in the seed by
  its finish (decision D-L4) [read: licence R23]. The join found the same fault on SCP-321 and SCP-590, which came
  back usable, and fixed it in `entries.py`: a page that holds the notice is not used without a seed line, with a
  regression test [counted: `entries/entries.json` before and after the fix]. Settled [judged].
- **The United States trade mark register.** `format` reports it unreached (the documented search route 404, the
  status route 401); `licence` reached it through the search service's own route and counted 186 records [read:
  format section Not reached; read: licence R15]. Settled: licence's reading stands [judged].
- **The bright-voice count.** comedy F17 rests on one reader's judged column; a second reader may differ on a few
  rows [judged: comedy's report]. Open, and low in weight: no later stage takes the number [inferred: section 7
  takes the reading that the Beast is the bright voice, not the count].
- **The house SCP art direction against the tone.** It forbids a comic mascot tone; beast wants one, so look takes
  its institutional green as a colour and not its direction [read: look R45; judged: look, direction B].

## 7. What the findings mean for T2, T3, T4, T6 and W1

Caption: each line joins the readers' hand-offs; its sources are named [inferred: the hand-offs named].

- **T2.** The breach is the place, and the site's own voice tells it: a PA, an announcer that counts what is still
  loose, found documents, a loss written as a report (genre). The Beast is the bright voice and the place is the
  straight man (comedy). Start from the hundred days read as a containment procedure, and the Beast's own thumbnail
  with him in the cell (format). Draw counters as things in the scene (format, look). Pick a frame from 4.1 and a
  villain who is neither a light-hoarder nor a gloved banker; say why the run is or is not the lead board renamed
  (binds). Check every name with `yard/tools/research/belongs.py check --dir docs/yard/beast/research` and every entry
  with `entries/entries.py check`.
- **T3.** Start from caging (LN12 (3)) and say how a fight ends: a cage off the board (S) or a `won` member (M)
  (engine, binds). Say how overkill is prevented and how a hold fails on screen (capture). Build the hundred days
  first as given, with a dated comment, and L75's variant beside it (format, binds). A caged thing stays dangerous and
  can break out: the jack-in-the-box and the snowball (comedy). Class is how hard a thing is to cage (genre). Hold
  every draft to the copy checks in 2.3, and state its turn in one sentence unlike both earlier games' (binds).
- **T4.** An enemy's procedure line can be its rule text (genre). Name format cards by their generic names or new
  ones (format). Plain names; the intent icon carries the joke (comedy). Carry each real entry's credit into the game
  data (licence). Core asks (a cage verb, a named card grant, `won`, `cardPlayed`) go to the harness (engine). Three
  or more growth systems, and a risk module that opens no cage the defining module keeps (binds).
- **T6.** Take seats from look's five directions; draw cages as frames with few bars; comic shots far, dread close
  (comedy). No platform frame, no real face, no real brand on a prize (format). Draw every picture new; no statue
  that reads as the sculpture; the game's own emblem (licence). The house SCP art direction is one input, not a
  reference picture (binds). A cage's state reads at a glance (capture).
- **W1.** Teach classes, clearance and procedures plainly, as the wiki's own guides do (genre). A credits page and a
  licence line in every page's frame (licence). State each cage's rule and odds exactly (capture). Rules text plain,
  with none of the Beast's jokes (comedy). Name no real channel, platform or brand (format).

## 8. Forks left open

Caption: every fork the readers left, joined where two readers raised the same question; each with its options and
what settles it [judged: the readers', as named in the last column].

| # | Fork | Options | What settles it | Raised by |
|---|---|---|---|---|
| 8.1 | The hundred days | a hold that breaks at a known count; a count up with nothing at its end; the run's own calendar; per enemy or across the run; a day is a turn, a fight or a stop on the map | both variants built (DESIGN 1.5); T3's worked encounters; the owner at stop 1 | format, binds, capture |
| 8.2 | How a fight ends | a caged thing leaves the board; caged things stay until the room is held | T3's worked encounter in each; engine section 3's sizes | engine, binds |
| 8.3 | What opens the cage | odds that rise as the target weakens; a per-enemy task or condition | T3's worked encounters | capture |
| 8.4 | What wears an enemy down | hit points with a protected floor; a second meter; tasks alone | T3 | capture |
| 8.5 | What a caught enemy becomes | a card; a cage that pays and can breach; both | T3 against the copy checks and engine's costs | capture |
| 8.6 | Where a breach happens | at the next fight's first turn; on a board day; as its own fight | T2's world, then T3 | engine |
| 8.7 | A board of cages | slots filled by the payload; a cage per enemy | the copy check against delve's course; the probe on T4's pack | engine |
| 8.8 | The pilot's beam | the default kept; a wider beam or a module `grow` order | A2's behaviour tests, then the probe on beast's pack | engine |
| 8.9 | The run's shape | the shape of one video (promise, beats at intervals, sudden end); the hundred days as the run's clock | T2 | format |
| 8.10 | Who the villain is | the Foundation's head; another loose thing that wants out; a rival who cages for the camera | T2's judges and the villain graph; the owner at stop 1 | binds |
| 8.11 | Whose voice tells the run, and who plays straight | the Foundation's reports; a site announcer; the Beast's own show; pictures alone | T2's judges reading a slice of each aloud | genre, comedy |
| 8.12 | How often the Beast talks | often; only at the loss and the win | the screen budgets (WORDS rule 6); the owner at stop 1 | comedy |
| 8.13 | Name style | challenge-video titles; plain names | the belongs list and the cold read | comedy |
| 8.14 | Do the SCPs fear the Beast | the inversion; they ignore him | T2's frames | comedy |
| 8.15 | Who answers the offer | the player chooses for the captive; the captive's intent decides | T3 | format |
| 8.16 | Class as label or rule | printed on an enemy; sets how it can be held | T3 | genre |
| 8.17 | How much of the wiki to name | invented entries only; a few usable ones with credit | licence's usable list and T2; LN12 (2) prefers invented | genre, licence |
| 8.18 | The clash on screen | the show's colour on the facility's grey in every screen; bright and dark screens in turn | T6's composed screens; the owner at the theme stop | look |
| 8.19 | Direction E's lens | the whole run through the Beast's camera; some screens only | T2's screen list, then T6 | look |
| 8.20 | More references | more for whichever accent-hue direction (B, D, E) T6 keeps | T6's seats | look |
| 8.21 | The licence's version | CC BY-SA 3.0; 4.0 (lets in 4.0 pictures, opens GPLv3) | the owner's notice (`T1-notice`) | licence |
| 8.22 | The notice's scope | beast's folders; every content folder; GPLv3 code with CC BY-SA content | the owner (`T1-notice`) | licence |
| 8.23 | The marks abroad | they matter only where the game is sold | the owner, when the game goes beyond the web build | licence |
| 8.24 | The house SCP game's names | none by default; any reuse the owner's choice | the owner | binds |
| 8.25 | Removed pictures | "shows or showed" counts pictures since removed, April Fools edits among them (37 of the 69 unsettled have no other bar); count only pictures shown now | the owner's reading of licence's decision D-L2 | licence |

## 9. What the readers could not reach

Caption: each reader's "Not reached", joined; what was tried is in that reader's own section [read: each reader's
Not reached].

- **Steam review totals in all languages.** The review API redirected to the store front page with explicit
  parameters, for every app tried; English counts from the store page stand in (genre, comedy).
- **English Wikipedia's API** answered "too many requests" for a time; plain pages were read instead (genre, format,
  capture, licence). format's R32 and R34 to R56 were read through a summarising fetch; the T1 verifier checked R32
  and R34 against the pages, and the T1 fixer the quotes of R35 to R56 (one misquote, R56's, corrected) (format).
- **SCP: Secret Laboratory's official wiki** (403 on page and API; its Fandom wiki read instead) and the SCP Wiki's
  top-rated list page (loaded without its list; ratings read per entry) (genre).
- **Bulbapedia and BoardGameGeek** answered 403 and 401; the Wayback Machine's copies were read. The full rules of
  Pandemic, Arkham Horror and Eldritch Horror, Monster Hunter's capture threshold and Palworld's limits were not read
  (capture).
- **Noël Carroll's "Horror and Humor"** in full (behind a library login; the publisher's summary read) and a paper on
  creepiness (not used) (comedy).
- **Music beds, a thumbnail article, a 2021 article and the full upload list** (no source, a truncated page, a copy
  that refused reads, and rule 8) (format).
- **Game-show sets, stage lighting and novelty prizes as photographs** (named shows' sets, performers or people as
  subjects); fine detail was looked at on 240 px contact sheets only (look).
- **The wiki's licensing master list** (404), TMview's API (a bot check; the browser read the same search), WIPO's
  register (not tried), the Chinese marks' applicant, and the uncommented revisions of entries the rule already
  stops, which could not make one usable (licence).
- **Delve's client** (not on this lane), the ledger's Markdown row by row, and the house SCP game's AI and frontend
  (binds, engine).

## 10. Round 3: depth, threshold, waiting, counts and growth

The owner played beast's preview builds and faulted its mechanic, not its theme: the tally not understood, the pot
played as a second kind of bars, a mechanic with too few cards and too little depth, and a safe place to wait; he
understood Hype [read: late notes LN170 to LN180]. Round 3 reads what LN188 (3) and LN76 ask in five new readers, each
ending in questions for the mechanic stage. It proposes no rule, card or number for beast and rewrites none of
sections 1 to 9 [read: late notes LN188; read: the architect's contract for round 3, run/results/T1/r3/p0/architect.md].
Beast v0.5 is the game as the owner played it, kept under the tag `beast-v0.5` (LN186), and every reader reads it there
[read: late notes LN186].

### 10.1 Depth: one core mechanic, by its parts

- **The count LN178 asks for is in hand and checked.** `docs/yard/research/reference-mechanic-share.md` ends in a
  "Checked" section dated 2026-12-12: an independent check recounted poison and exhaust from its own copies of the list
  pages and moved nothing [read: docs/yard/research/reference-mechanic-share.md, Checked]. It is committed on the trunk
  and not yet in this lane, so round 3 cites it by path and section, with no R id [counted: `git merge-base
  --is-ancestor` on the trunk's commit and the lane's base, at the join].

Caption: the share count's section 2 table as it stands. Card shares are of the character's own 75 cards, or of those
75 without its starter cards; relic shares are of its own relics and of every relic it can find. Strict counts the
cards that make the mechanic, pay it off, or both; wide adds the cards that only carry its keyword or lean on it
[read: docs/yard/research/reference-mechanic-share.md sections 2 and 4].

| Mechanic | Cards strict, of 75 | Cards wide, of 75 | Strict, without starters | Wide, without starters | Own relics | All relics it can find |
|---|---|---|---|---|---|---|
| Silent: poison | 9 (12.0%) | 9 (12.0%) | 9 of 71 (12.7%) | 9 of 71 (12.7%) | 3 of 11 (27.3%) | 3 of 150 (2.0%) |
| Silent: shivs | 5 (6.7%) | 10 (13.3%) | 5 of 71 (7.0%) | 10 of 71 (14.1%) | 1 of 11 (9.1%); wide 2 (18.2%) | 1 of 150 (0.7%); wide 5 (3.3%) |
| Silent: either, a card counted once | 14 (18.7%) | 18 (24.0%) | 14 of 71 (19.7%) | 18 of 71 (25.4%) | 4 of 11 (36.4%); wide 5 (45.5%) | 4 of 150 (2.7%); wide 8 (5.3%) |
| Ironclad: exhaust | 11 (14.7%) | 25 (33.3%) | 11 of 72 (15.3%) | 25 of 72 (34.7%) | 1 of 11 (9.1%) | 5 of 150 (3.3%) |
| Ironclad: Strength (his own) | 7 (9.3%) | 13 (17.3%) | 7 of 72 (9.7%) | 13 of 72 (18.1%) | 2 of 11 (18.2%) | 8 of 150 (5.3%) |
| Ironclad: either, a card counted once | 18 (24.0%) | 34 (45.3%) | 18 of 72 (25.0%) | 34 of 72 (47.2%) | 3 of 11 (27.3%) | 13 of 150 (8.7%) |
| Defect: orbs and Focus | 30 (40.0%) | 30 (40.0%) | 28 of 71 (39.4%) | 28 of 71 (39.4%) | 9 of 9 (100%) | 9 of 148 (6.1%) |
| Watcher: stances | 24 (32.0%) | 24 (32.0%) | 22 of 71 (31.0%) | 22 of 71 (31.0%) | 3 of 9 (33.3%) | 3 of 148 (2.0%) |

- **Its reason, which goes forward with the numbers (L80).** The depth is not in the count: each maker grows at its
  own rate, one multiplier multiplies them all, each relic changes which maker is best, and the deepest counts are ones
  many other cards already read (a Shiv is a card played and an Attack played) or a price ordinary cards pay (Exhaust)
  [read: docs/yard/research/reference-mechanic-share.md section 6]. A character keeps one core mechanic or two [read:
  docs/yard/research/reference-mechanic-share.md section 3]. Its section 8 gives the floors a pool stage holds, and its
  section 9.1 counts beast v0.5 by the same roles [read: docs/yard/research/reference-mechanic-share.md sections 8 and
  9.1].
- **Beast v0.5 by that count.** Five counts share 32 card kinds and 10 trophies: bars 11 cards, Fright 11 strict and 22
  wide, Hype 6, the pot 3, the days 4, each route count with one trophy. No card reads the bars, no card turns bars or
  Fright into another count, and Hype is cashed in by its own three cards, with no rule that reads it [read:
  docs/yard/research/reference-mechanic-share.md section 9.1]. By share, v0.5 is not under the reference; what is thin
  is the number of counts and their parts [read: late notes LN189].
- **Depth is in the parts, and the parts are uneven.** Makes is the largest part in four of the five mechanics read;
  protects holds at most one card and one relic in any of them, scales at most two cards, and every one has a card
  that cashes it in [counted: depth section 8].
- **Every reference count pays from its first point, and the player times the cash-in.** None of the five waits for a
  fixed number and none is spent by a rule alone. Beast v0.5's pot is spent by the press's rule, and its days pay at a
  hundred [inferred: depth sections 3, 6, 7 and 9].
- **A relic changes how a mechanic plays when it changes which maker is best, when to cash in, or what counts as
  fuel:** Snecko Skull, Mini Regent against Galactic Dust, Medical Kit, Dead Branch ("all of a sudden your run is
  likely all about exhausting now") [read: depth R7, depth R31, depth R3, depth R17].
- **Snow, the held door's nearest kin, buys turns and never wins alone.** Its pay-offs turn a held foe into damage, the
  strongest foes hold one Snow at a time, and before release the makers turned boss immunity into that resistance
  [read: depth R18, depth R19, depth R20, depth R27].
- **Stars, the pot's nearest kin, ask bank-or-spend every turn.** They carry over between turns and buy cards that cost
  1 to 7 Stars, or X [read: depth R28; counted: depth R30, depth section 7].
- **The makers build foes against each mechanic.** Slay the Spire's enemies were designed so that no single strategy
  always wins; Artifact, debuff removal, Time Eater and the Awakened One each answer one [read: depth R16, depth R12,
  depth R13, depth R15].
- **The deepest mechanics are read by cards that are not about them.** Shivs sit on cards played and Attacks played;
  Exhaust is the price 14 ordinary Ironclad cards pay [read: docs/yard/research/reference-mechanic-share.md section 6].
- **The two other mechanics, counted.** Snow: 10 of the Snowdwellers' 89 cards and 2 of their 50 charms (the Wildfrost
  Wiki's card data, game 1.2.3). Stars: 33 of the Regent's 84 cards strict and 34 wide, 5 of his 9 own relics, 0 of 261
  shared (Slay the Spire 2, V0.111.1) [counted: depth sections 6 and 7].

Caption: D1s, the five side by side, cards then relics (charms for Wildfrost), copied from depth section 8, where each
cell is counted from that file's D1 tables [counted: depth section 8].

| Mechanic | Game and character | Pool counted (what, where, when, version) | Makes | Scales | Converts | Protects | Cashes in | Relics that change how it plays | Why it is deep, in a line |
|---|---|---|---|---|---|---|---|---|---|
| Poison | Slay the Spire, the Silent | 75 cards, 11 own and 139 shared relics; the wiki's lists, 2026-12-12; final build, Patch V2.2's changes | 6 cards, 1 relic | 1, 1 | 0, 0 | 0, 1 | 2, 0 | Snecko Skull (which maker is best), The Specimen (whom to poison), Runic Pyramid (when to Catalyst) | each maker grows its own way, one multiplier multiplies them all, and foes that clear it make its timing a decision |
| Shivs | Slay the Spire, the Silent | as above | 4, 1 | 1, 1 | 2, 3 | 0, 0 | 3, 0 | Ninja Scroll (turn one), Kunai, Shuriken and Ornamental Fan (every third Attack pays) | a few named cards sit on counters many other cards read: cards played, Attacks played |
| Exhaust | Slay the Spire, the Ironclad | 75 cards, 11 own and 139 shared relics; as above | 19 (5, and 14 that bear it), 2 | 0, 0 | 4, 1 | 1, 1 | 1, 1 | Dead Branch (a run "all about exhausting"), Strange Spoon (both ways), Medical Kit (statuses as fuel) | a theme and a common price at once: ordinary cards' price feeds every pay-off |
| Snow | Wildfrost, the Snowdwellers | 89 cards and 50 charms; the wiki's card data, revision of 2025-12-15, read 2026-12-12; game 1.2.3 | 6, 1 (and 3 leader rows) | 0, 0 | 1, 1 | 0, 0 | 3, 0 | Snowball Charm (any attacker stalls), Pengu Charm (the foes' Snow as fuel) | a cheap hold in every hand, cashed in by pay-offs, and only half a hold on the strongest foes |
| Stars | Slay the Spire 2, the Regent | 84 cards, 9 own and 261 shared relics; the wiki's tables, read 2026-12-12; V0.111.1 | 10, 3 | 2, 0 | 10, 2 | 0, 0 | 12, 0 | Mini Regent (spend a little each turn), Galactic Dust (spend a lot), Lunar Pastry (income) | a bank kept between turns and spent by choice on many prices |

### 10.2 Threshold: a thing brought to a bar, then taken out or turned

- **Every bar is a moment that opens a choice, and the choice is the mechanic.** Persona 5's Hold Up offers three
  answers and Griftlands' end of a fight two, each paying something the others do not. Beast v0.5's press offers two
  settings of one door, held or shut [read: threshold R17, threshold R20, threshold R25; read:
  docs/yard/beast/mechanic/synthesis.md 2.4].
- **A count that pays only at its bar makes the steps below it worth nothing.** Magic's poison counters "were mostly
  all or nothing", so the game added readings at one and at three of ten. The hundred days read nothing before a
  hundred, which is the shape of the tally the owner could not explain (LN171) [read: threshold R8; inferred:
  threshold section 1].
- **Past the bar, stun-to-kill pays, and capture and charm take the prize away.** v0.5's panic is a price, as
  capture's is, with no prize for stopping at the bar [read: threshold R37, threshold R40, threshold R34; inferred:
  threshold section 3].
- **No work read lets a stopped foe stay stopped for free.** Each restores it by rule: full Toughness at its next turn,
  a refill at the next Scene, a rally after three turns with 25% more damage, a threshold that rises after each landing
  [read: threshold R37, threshold R34, threshold R25, threshold R11]. v0.5's held door takes the things' moves while
  the bars hold, which the owner found safe to wait behind (LN179) [inferred: threshold section 1].
- **The share of a pool hung on a bar runs from none to a sixth.** Slay the Spire 2's Necrobinder hangs 13 of her 80
  regular cards on Doom. Library of Ruina, Persona 5 and Griftlands, whose bar is a rule of every fight, hang 1.8% to
  3.4% on it and hang the run on what comes after. v0.5's 32 card kinds hold none that reads a thing at its nerve
  [counted: threshold sections 2.4 and 4, over threshold R3, threshold R21, threshold R27, threshold R36].
- **Two bars on one thing ask two decisions when each has its own way in:** Deltarune's Mercy and Tired, Sekiro's
  vitality and posture, Honkai: Star Rail's Toughness that only weakness types lower [read: threshold R22, threshold
  R31, threshold R37].
- **Most works give the player a tool that keeps the catch from being overshot:** False Swipe, Stop, Sabimaru's
  poison. v0.5's Duck calms everything past its nerve back to it (LN153) [read: threshold R15, threshold R40, threshold
  R32; read: beast-v0.5 yard/games/beast/mechanics/pen/cards.ts].
- **Beast v0.5, counted.** Of 32 card kinds, 22 make Fright, none reads a thing at its nerve, 1 reads a thing past it
  (Duck) and 4 read what is in the pen. Of 10 trophies, 1 acts past the bar and 3 on a shut door [counted: threshold
  section 4].

Caption: D2, a row a mechanic of a work, copied from threshold section 3; Kind is the architect's list, "Hung on it"
gives the count with its pool, and the last column says where `capture.md` read the work [read: threshold sections 2.1
to 2.5; counted: threshold section 3].

| Work | Kind | What fills, against what bar | What happens at the bar | Hung on it: n of what pool, by part | What the player decides at the bar | Past the bar: what overfilling does | In capture.md |
|---|---|---|---|---|---|---|---|
| Pokémon | capture | lost HP and a status raise the odds; the roll is the bar | the ball shakes; caught or broken free | 27 ball kinds, all cash-ins: 3 read the fight, 13 the target or place, 8 flat, 3 pay after; 2 moves protect | throw now, or push lower; which ball for this target and turn | a fainted target is lost | yes, section 2.1 |
| Monster Hunter: capture | capture | HP to a hidden capture moment | trap, tranquilize, captured | traps, tranquilizers, a skill that reveals the moment and one that adds rewards (capture.md) | capture now, or fight on and carve | killed: carves, no capture rewards | yes, section 2.4 |
| Palworld 1.0 | capture | capture power against level; HP moves it ×0.769 to ×1.0 | one roll; the reticle undersells it | 10 spheres (cash-ins); 6 modules, 15 effigy ranks, 3 partner skills (scale); 8 statuses, 2 traps | which sphere; whether weakening is worth it | not read | yes, section 2.2 |
| Persona 5 | charm | weakness hits and criticals; every foe Down | Hold Up | 12 of 581 skills: 9 make, 1 converts, 2 cash in; every elemental attack makes | All-out Attack, Talk (mask, money, item) or Break Formation | +25% damage to the Downed; pressing a talk risks a free hit | no (Shin Megami Tensei, section 2.8) |
| Deltarune | charm | Mercy from ACTs; HP at half makes Tired | spareable | 3 of 9 spells cash in; 2 items scale them; ACTs make, uncounted | spare, or fight on | the kind is LOST; the party grows stronger | no (Undertale, section 2.7) |
| Griftlands | charm | damage against a panic meter on health | surrender 3 turns, then Rally +25% | Sal 2 of 109 (1 scales, 1 converts); Rook 0 of 99; 1 item makes; 1 graft removes it | execute or spare each survivor | murder: items from animals, Hated people | no (its negotiation, section 5) |
| Sekiro | stun-to-kill | deflections and hits fill posture; lost vitality slows recovery | deathblow | sample of 18 pages: 6 make, 4 scale, 2 protect; 6 on his own posture | take the deathblow in the window | none read | no |
| Library of Ruina | stun-to-kill | every offensive die lowers Stagger Resist | Staggered: no dice or pages, Fatal ×2.0, refill next Scene | 15 of 439 pages: 12 make, 2 scale, 1 cashes in; 7 on the user's own | which pages to spend on the Staggered | the staggering attacker gets 1 Light | yes, section 2.11 |
| Honkai: Star Rail | stun-to-kill | weakness types lower Toughness | Break DMG, delay 25%, a type debuff; full at its next turn | 6 of 64 relic sets, 15 of 174 light cones scale; 8 abilities convert | who breaks, and when | Super Break turns reduction on a broken foe into damage; Exo-Toughness breaks again | no |
| Final Fantasy VII Remake | stun-to-kill | damage fills the gauge, faster when Pressured | stunned, 160% damage taken | 7 make faster, 6 raise the bonus (the wiki's table); Stop protects | rush the stagger or prepare; spend Limits in the window | the bonus climbs toward 300% | no |
| Slay the Spire 2, the Necrobinder | marks at a count | Doom against current HP | dies at the end of the foes' turn | 13 of 80 cards: 7 make, 1 scales, 2 convert, 2 cash in, 1 price; 2 of 9 own relics | defend through its last turn, cash in now, or lower its HP | nothing, but Time's Up and No Escape | no |
| Magic: The Gathering | marks at a count | poison counters against ten | the player loses | 144 of 34,063 cards: 106 make, 30 read below the bar, 5 convert, 3 answer; proliferate scales | race poison or damage; reach three for corrupted | none; a loss | yes, section 3 (imprisoning only) |
| Monster Hunter: statuses | marks at a count | buildup against a hidden total | the status lands | 19 of 136 Wilds skills: 6 make, 11 scale, 1 protects, 1 cashes in | how to spend the window | the next threshold rises and the effect shortens | no |
| Slay the Spire | other: the last point | damage against HP; Judgment's line at 30 (40) | a kill | Watcher 3 of 75; 1 kill payoff in each colour's 75; 2 of 53 colourless; 2 relics | which card lands the last point | wasted | no (section 6, the standing check) |
| Darkest Dungeon | other: the heroes' own bar | stress against 100, then 200 | resolve tested: affliction or virtue | not counted | none at the test; relief before it | a heart attack at 200 | no |

### 10.3 Waiting: what stops a safe player from taking as long as he likes

- **No game read lets a safe player wait for free.** All eight price it, with six of the contract's kinds and one
  other, and six of the eight use two kinds or more [counted: waiting section 8.2].
- **Slay the Spire prices waiting mostly with foes that grow.** 8 of its 10 boss fights and 5 of its 10 elites hurt
  more as the fight runs. Its makers took healing out of random combat cards and named slow, grindy optimal lines as
  what they most wanted to remove [counted: waiting section 2.1; read: waiting R12; read:
  docs/yard/research/spire-economy.md section 9].
- **Every reference hold breaks by itself:** a stun resist that stacks, a boss capped at one Snow, bosses that cannot be
  Rooted, a Freeze that lasts one attack, sleep and freeze that end by turns or by chance. No game read charges a hold a
  flat cost each turn, as v0.5's rattle does [read: waiting R20, waiting R35, waiting R31, waiting R48, waiting R51;
  inferred: waiting section 6].
- **Holds were cut after players stalled with them:** Darkest Dungeon in 2015 and 2018, Wildfrost after its demo,
  Pokémon across its generations, whose competitive players also wrote their own Sleep Clause [read: waiting R21,
  waiting R24, waiting R37, waiting R51, waiting R53].
- **Players hate a price that hits a player who was not waiting:** Darkest Dungeon's misfires and its hidden counter,
  Inscryption's Starvation ("simply mean spirited"), Griftlands' Impatience [read: waiting R25, waiting R28, waiting
  R40, waiting R45].
- **The theme's own formats price the wait.** In "Every day you last, paid" each day's payment costs the room one of
  its things, so staying is a trade made again each day [read: format R14, format R30; inferred: waiting section 7].
- **v0.5's held door is paid for waiting, not priced.** It costs a flat 1, 2 or 4 bars a turn, which cards rebuild, and
  each bar taken chalks a day toward the lock at a hundred [read: beast-v0.5
  yard/games/beast/mechanics/pen/tuning.ts; inferred: waiting section 7].

Caption: D3s, the price kinds of waiting's D3 table, a game counted once under each kind it uses, beast v0.5 left out;
copied from waiting section 8.2 [counted: waiting section 8.2].

| Price kind | Games | n |
|---|---|---|
| foes grow | Slay the Spire, Darkest Dungeon, Inscryption, Griftlands | 4 |
| a clock | Monster Train, Wildfrost, Hearthstone | 3 |
| a rising cost | Hearthstone | 1 |
| the hand clogs | Slay the Spire | 1 |
| a supply runs out | Inscryption, Hearthstone | 2 |
| the hold breaks | Darkest Dungeon, Monster Train, Wildfrost, Hearthstone, Pokémon | 5 |
| none | | 0 |
| other | Slay the Spire, Darkest Dungeon | 2 |

### 10.4 Counts: what a fight keeps on screen, and how a new player learns it

- **v0.5 keeps more counts at once than any reference read:** 17 kinds in a starter fight and 24 with a grown deck,
  against 13 in each Slay the Spire fight read, 9 in Balatro, 8 in Monster Train, 7 in Wildfrost and Into the Breach
  [counted: counts section 8].
- **Slay the Spire scripts three counts and tooltips the rest; v0.5 scripts none.** Its first fight teaches Energy,
  Block and the enemy's intent in three pages; every other count is taught by a keyword box or a hover. v0.5 teaches
  every count by a hover [read: counts R1, counts R2; read: beast-v0.5 yard/games/beast/client/pen.tsx].
- **The reference draws a core mechanic's count where it pays:** Poison inside the foe's health bar, the exhaust pile
  only once a card is exhausted, a Shiv relic's counter on the relic. v0.5 draws the days, the pot and Hype on the
  pen's plate, away from the things they act on [read: counts R3, counts R4, counts R7; read: beast-v0.5
  yard/games/beast/client/pen.tsx].
- **Two reference counts on one thing answer two questions; the pot and the bars answer one.** Each reference pair
  differs in when it ends, the size of what it answers, or how it scales. The pot lowers the push the bars must meet,
  which is the bars' question, brings in a thing short of its nerve, which is Fright's job, and picks its own targets
  [inferred: counts section 6].
- **No reference count read pays nothing until one far number.** The days pay only at a hundred, rise from a held
  thing's rattle or from day cards while someone is held, and their chalk drawing stops changing at ten marks; their
  tooltip says what they do, and the owner still could not say (LN171) [inferred: counts sections 1 and 7].
- **Hype has the shape of Slay the Spire's Strength:** one way up, no way down in a fight, and named cards that turn it
  into numbers the screen already shows. It is the count the owner understood (LN175) [inferred: counts section 7].
- **The makers' reasons favour showing the outcome over describing it:** exact attack numbers once testers proved
  hiding them tested memory (Mega Crit), weapons shown by animation and not sentences (Subset), simple consistent words
  (Wildfrost), short Joker text and tooltips added after release (Balatro) [read: counts R16, counts R42, counts R26,
  counts R37].

Caption: D4s, a row a fight, copied from counts section 8; each reference fight is put together from its pages and,
for Slay the Spire, its render code, and v0.5 from the tag [counted: counts section 8].

| Game and character | Counts at once | Raised by the player | Core-mechanic counts | Taught by a script | By a tooltip | By nothing |
|---|---|---|---|---|---|---|
| Slay the Spire, the Ironclad (Gremlin Nob) | 13 | 5 | 2 (Feel No Pain, the exhaust pile) | 3 (Energy, Block, intent) | 9 | 1 (Nob's health) |
| Slay the Spire, the Silent (Jaw Worm) | 13 | 5 | 4 (Poison, Accuracy, Kunai's counter, the exhaust pile) | 3 | 9 | 1 (the worm's health) |
| Wildfrost, the Snowdwellers | 7 | 3 | 2 (counter, Snow) | a tutorial run; which counts, not read | 3 read (counter, both bells) | not read |
| Monster Train | 8 | 4 | 1 (floor capacity) | not read | not read | not read |
| Balatro | 9 | 3 | 2 (chips, mult) | a tutorial run that explains the interfaces | Joker counts on a hover | not read |
| Into the Breach | 7 | 0 | 2 (Grid Power, the attacks shown) | not read | weapons by animation | not read |
| beast v0.5, a starter fight | 17 | 10 | 10 | 0 | 16 | 1 (a cell's days) |
| beast v0.5, a grown deck | 24 | 16 | 14 | 0 | 23 | 1 (a cell's days) |

Caption: D4v, every count beast v0.5's fight screen keeps, from counts section 7 with eight of its ten columns; the
screen's own words for each, at rest and in its tooltip, and the source files are in that section [read: counts
section 7, from the tag `beast-v0.5`].

| Count | In a starter fight, or a grown deck only | Where the fight screen draws it | What raises it | Raised by the player | What it does for the player | Core mechanic | The owner's word (LN171, LN173, LN175, or none) |
|---|---|---|---|---|---|---|---|
| Fright of nerve ("7/8" and a bar) | starter | each thing's plate | every card's Loud number (on every loose thing), an aimed scare, the pen's scare at the next turn (1 a thing held) | yes: every Loud number, an aimed scare, the pen's scare while a door is held | at its nerve the thing runs into the pen at the press; at half its nerve it is Shaken | yes: Fright | none |
| Panic ("+n" past the nerve, in hazard yellow) | starter | each thing's plate | Fright past the nerve: any Loud card after a thing reaches it | yes, unwanted: a Loud card after a thing reaches its nerve | nothing good: the thing pushes that much harder | yes: Fright past the nerve | none |
| A thing's push (its class mark and a number) | starter | each thing's plate | its kind's strain, its panic, Indoor Voice; less what the pot paid it | yes, unwanted: its panic; Indoor Voice | what it will push the bars with in the pen | yes: the pen | none |
| A thing's intent (a glyph and its hit) | starter | over each thing | the foe | no | the hit it will make; Shaken softens it | no | none |
| A thing's Block | grown deck only | each thing's plate, when above 0 | the foe | no | none for the player | no | none |
| Shaken (a status) | starter | each thing's plate | his Fright to half its nerve | yes: his Fright | it hits a quarter softer | yes: Fright at half the nerve | none |
| Riled (a status) | grown deck only | each thing's plate; its note on the intent | his bursts | yes, unwanted: his bursts | nothing good: each of its hits that turn lands harder by the count | yes: the pen's bursts | none |
| Counted (a status, the last boss's own; left out of section 8) | the last boss only | each thing's plate | the boss's turns | no: the boss's turns | nothing good: every hit lands harder by the count | no | none |
| Bars | starter | the pen's plate | Put Up Bars, Lean on It, Steel Bars, Crowd Barrier, Squeeze In and others; they fall to the rattle, to a foe's Cut the Bars, to none at a burst, and go with a shut cell | yes | the pen holds while the bars are at least the push | yes: the bars | none |
| The push at the press ("bars / push") | starter | the pen's plate | what is in the pen and what runs in; panic raises it, the pot lowers it | yes, unwanted: each thing his Fright brings in; panic | what the bars must meet when he ends the turn; drawn in hazard yellow when it will burst | yes: the pen | none |
| The days on the door (the tally) | starter | the pen's plate, a number beside a chalk tally drawn with at most ten marks | a day for each bar a held thing rattles off; A Week Goes By (+7), Tally (+2) and Jump Cut (doubles) only while someone is behind the door; the days stay when a door shuts | yes: a door he holds (a day for each bar a held thing rattles off), and the day cards | at a hundred the door locks by itself on whatever is in the pen, whatever the bars; nothing before | yes: the days | LN171: "I still don't understand what the tallies do." |
| The pot | grown deck only | the pen's plate, once the deck names it | A Prize Nobody Wanted (+8), Raise the Stakes (doubles) | yes | at the press it pays loose things what they are short of their nerve, nearest first; each comes in and pushes less by what it took; And the Prize Is... frightens by it without spending it | yes: the pot | LN173: "Pot, it feels like it's basically just bars, but a slightly different version." |
| Hype | grown deck only | the pen's plate, once the deck names it | Turn It Up (+3), Hype Man (+5), Wait For It (+4); never falls in a fight | yes | the cards that read it grow: The Unboxing (3 Fright a Hype), Crowd Barrier (3 bars a Hype), Megaphone (Hype on every aimed card) | yes: Hype | LN175: "The hype, I do understand" |
| Everybody Back In's number | grown deck only | the pen's plate, once played | the card (2, or 3 upgraded) | yes: the card | each thing that runs in frightens every loose thing by it for each thing in the pen | yes: Fright | none |
| Cells locked this fight | starter | the pen's plate, after the first shut | shutting the door | yes: a door he sets to shut | a count of what is done | yes: the pen | none |
| Bursts so far | starter | the pen's plate, after the first burst | each burst | yes, unwanted: a press with the bars short of the push | each burst riles what gets out harder than the last | yes: the pen | none |
| Hits coming (all of it, and what gets past his Block) | starter | by the play disc | the foes' intents with the door in force | no: the foes' intents (a held door takes the held things' hits away) | what the press will cost him | no | none |
| His health, of its most | starter | his plate | no card in the pack; a Rest between fights | no | the run ends at none | no | none |
| His Block | starter | his plate | Lean on It, Duck, Take Cover, Wait For It, A Week Goes By | yes | stops the hits | no | none |
| An open dare: its bet, its forfeit, its pay | grown deck only | a chip beside his plate | a dare card played | yes: a dare card | prize money if the door shuts on that many in time | no: the dares | none |
| A forfeit due | grown deck only | a chip beside his plate | a dare lost | yes, unwanted: a dare he lost | health lost at the next turn's start | no: the dares | none |
| Draw pile | starter | the band by the hand | none | no | cards still to draw | no | none |
| Discard pile | starter | the band by the hand | none | no | cards from earlier turns | no | none |
| Cards played this turn | starter | the band by the hand | each card played | no: the ordinary flow of cards, as D4 reads the draw and discard piles | none; no card is played twice in a turn | no | none |
| A shut cell's days | starter | a chalk tally drawn on each cage | the days on the door when it shut | no: fixed when its door shuts | none in the fight | yes: the days | none |

### 10.5 Growth: a growing deck worth more than a thin one (LN76)

- **Every reference starter is a floor that most reward cards clear.** Of Slay the Spire's 76 class commons, 39 do more
  of a Strike's or a Defend's own job with no condition, 6 do the same with a rider, 15 do a job no starter card does,
  and none is a bare Strike or Defend [counted: growth section 2.2, over growth R2].
- **One maker tested a strong start and cut it.** Dicey Dungeons' Witch began with six useful spells; players "tended
  not to replace them", so her start went to two and the found spells grew stronger [read: growth R19].
- **Where a hand is drawn, a card costs the draws it dilutes, and every such game sells a way to shed cards.** Slay the
  Spire's first removal costs 75 gold against 45 to 55 for a common, and rises 25 each use [read: growth R3; inferred:
  growth section 1].
- **Harder tiers make the starter heavier:** Ascension 10's unremovable curse, Monster Train's Covenant ranks that add
  starter copies and Deadweight [read: growth R4, growth R13].
- **A game without a draw prices a card by a slot.** Dicey Dungeons' equipment is all there every turn, and its maker
  names the cost the "equipment problem": a set chosen before the fight must meet every enemy [read: growth R18, growth
  R19].
- **Beast v0.5 has the shape of Dicey Dungeons and the prices of Slay the Spire.** Its hand is half the deck, so a card
  found costs no draws, yet its shop sells a take-out above a common card's price [read: growth section 9, from the tag
  `beast-v0.5`; inferred: growth section 9].
- **The makers' stated reasons are few, and point one way:** a start weakened so found cards are taken (Cavanagh), a
  near-free trasher kept because trashing the starter teaches (Dominion's designer), a skip added because players asked
  (Wildfrost). No Mega Crit source read says why Strike and Defend are as weak as they are [read: growth R19, growth
  R11, growth R17; read: growth, Not reached].

Caption: D5, a row a game, copied from growth section 8; a cell's ids are growth's [read: growth sections 2 to 7;
counted where growth counts].

| Game | Starter: size and what it holds | How weak: a starter card's output beside the reward cards (population) | What a card taken must beat | How a large deck is priced: remove, skip, upgrade, transform, other | The makers' reason | Cite |
|---|---|---|---|---|---|---|
| Slay the Spire | 10 or 12 cards; 8 to 10 Strikes and Defends; one or two signature cards | 39 of 76 commons do more of a Strike's or Defend's job unconditionally; none is a bare one (Slay the Spire 1 commons, the wiki's Cards table, 2026-12-12) | the card it dilutes in a 5-card draw: early a Strike, later the deck's average | remove (shop 75 +25, Cleric, Neow, Peace Pipe, Empty Cage), transform, upgrade at rest, skip (Singing Bowl pays for it); A10 adds an unremovable curse | "every card should have its place"; the curse made unremovable, then Ethereal; no stated reason for weak starters | growth R1 to R9 |
| Dominion | 10 cards: 7 Copper, 3 Estate | Copper 1 coin against Silver 2 and Gold 3; Estate nothing in play (base rules) | 0.7 coin a card, the starter's average; a Victory card makes it worse | trash (Chapel and other trashers), skip the buy | "a weak initial deck"; trashing kept near-free because it teaches and is "such a rush" | growth R10 to R12 |
| Monster Train | 15 at Covenant 0: champion, 5 + 5 clan starters, 4 Train Stewards; 22 from rank 17 | Steward 5/8 in 2 capacity; 34 of 51 uncommon units carry more per capacity (the wiki's card data, 2024-01-19) | a Steward for floor space; any card for its place in a 5-card draw | purge 50 rising to 250; Covenant adds starter copies and Deadweight (unpurgeable) | none found; the Covenant table grades difficulty by deck weight | growth R13, R14 |
| Wildfrost | leader, pet and 8: 3 Scrappy Sword, 2 Snow Stick, Sun Rod, Flamewater, Woodhead | Scrappy Sword attack 2 and no effect; 69 of 72 non-starter items carry an effect (the wiki's card data, 2025-12-15) | a Scrappy Sword, for one play a turn from a hand of 6 | the Muncher removes 2; treasure skip since 1.0.5; companions reserved outside the deck | the skip "highly requested" by players | growth R15 to R17 |
| Dicey Dungeons | the Warrior: one Sword; the Witch: two spells | "not a very good card": others do the same plus a bonus (the wiki's Sword page) | the piece it displaces from six slots | slots: a piece not equipped stays in the backpack; the shop removes | a start of six good spells was not replaced, so it was cut to two and found spells were made stronger | growth R18, R19 |
| Inscryption | 4 cards and a side deck of 10 Squirrels | a Squirrel is 0 power, 1 health, there to be sacrificed (the wiki's Squirrel page) | the free Squirrel, for the turn's one draw | the weak resource lives in a side deck; the Bone Lord takes a card for a boon | not reached | growth R20 |

### 10.6 Questions for the mechanic stage

The readers end in 58 questions, 12 from depth, 11 from threshold, 12 from waiting, 13 from counts and 10 from growth.
Each is listed once below, under the row it answers first, shortened; its reader holds it whole, with the rows it
serves, the piece of v0.5 it is about and what in the references raises it. The pieces the owner did not fault stand
in every question: Hype, the premise, the answer to a thing past its nerve (LN152 to LN154) and the hundred days as
given (LN7) [counted: `grep -o 'Q-[a-z]*-[0-9]*'` over the five readers and over this section, 58 ids each way, at the
join; read: the architect's contract, rule 11].

Caption: LN171 and LN172, a count a person can explain after a run, and the days on the door [inferred: from the
readers named on each line].

- **Q-depth-3** (depth): What do the days do for the player before the hundredth, with the hundred kept as given?
- **Q-threshold-5** (threshold): Should the days carry readings below a hundred, as Shaken reads half a thing's nerve?
- **Q-waiting-2** (waiting): What should feed the days, if waiting is not to pay, with the hundred kept as given?
- **Q-waiting-7** (waiting): How is the wait's price shown before it bites?
- **Q-counts-1** (counts): Which counts must a first-time player explain after a run, and which go, merge or wait
  behind a hover?
- **Q-counts-3** (counts): Which counts does the first fight teach by a script, if any?
- **Q-counts-4** (counts): What does a day do for the player before the hundredth?
- **Q-counts-5** (counts): Should a day mark something the player chooses to do, rather than a bar lost to a held
  thing's rattle?
- **Q-counts-6** (counts): Where are the days drawn so they read as working, and with a drawing that keeps changing
  past ten marks?
- **Q-counts-7** (counts): Is the Beast's own hundred days in the intro the same count as the door's tally, or a second
  count under one word?
- **Q-counts-12** (counts): Should a thing's push and panic be drawn into its nerve bar, so one bar answers whether it
  will run and how hard it will push?
- **Q-counts-13** (counts): Do the open dare's numbers, the cells locked and the bursts so far need to be counts at
  rest, or lines said when they change?

Caption: LN173 and LN174, the pot beside the bars, and two counts that do one job [inferred: from the readers named on
each line].

- **Q-depth-2** (depth): Who decides when the pot is spent, and on what?
- **Q-depth-10** (depth): What decision does each count ask that no other does?
- **Q-threshold-2** (threshold; also LN170): What does a player decide when a thing reaches its nerve, and should the
  press offer more than held or shut, each answer paying differently?
- **Q-threshold-6** (threshold): Should the pot be a second bar on a thing, an offer it takes or refuses beside its
  nerve?
- **Q-counts-8** (counts): What decision does the pot ask that the bars do not?
- **Q-counts-9** (counts): Should the player choose whom the pot pays?
- **Q-counts-10** (counts): If the pot or the days keep no job of their own, which goes, and what becomes of the route
  each carries?

Caption: LN176 and LN177, more cards and more depth, and the share of the pool [inferred: from the readers named on
each line].

- **Q-depth-1** (depth): Which of beast's counts are its core mechanics, and which only support them?
- **Q-depth-4** (depth): For each count kept, what are its makers by shape, its multiplier, its converter, its cash-in
  and its trophies, by name?
- **Q-depth-5** (depth): What reads the bars, and what pays for the Fright a Loud number makes?
- **Q-depth-6** (depth): Which kinds of trophy change how a count plays, not only how much?
- **Q-depth-8** (depth): Which of beast's things are built against which count?
- **Q-depth-9** (depth): How many cards and trophies does each core count need at the pool size it is written for, and
  for what reason?
- **Q-depth-11** (depth): Which cards should join two of beast's counts?
- **Q-threshold-1** (threshold): Which cards and trophies should read the moment a thing reaches its nerve, runs in, or
  is shut in?
- **Q-threshold-7** (threshold): What should a thing shut in give back inside the fight, beside prize money at home?
- **Q-threshold-8** (threshold): Should a thing have something like a weakness that some scares meet and others do
  not?
- **Q-counts-2** (counts): Should each core mechanic add at most one or two counts, drawn on the thing it acts on?
- **Q-waiting-9** (waiting): Should the cards that act on the pen include cards that answer the wait's price?

Caption: LN179 and LN180, no safe place to wait [inferred: from the readers named on each line].

- **Q-waiting-1** (waiting): What does the held door cost the longer it is held?
- **Q-waiting-3** (waiting): Which price kinds are open to beast under L75, and is a foe that grows every turn a rule
  on an announced turn?
- **Q-waiting-4** (waiting): Which price fits a cage: the thing held, the room around it, or the Beast?
- **Q-waiting-5** (waiting): What do the loose things do while the door is held?
- **Q-waiting-6** (waiting): How does the price tell a player who waits from one who cannot finish yet, without ever
  making a fight the player cannot leave (LN154)?
- **Q-waiting-8** (waiting): How should the harness's players name the safest slow line and report it?
- **Q-waiting-10** (waiting): Can the hand clog when a hand is half the deck and every card is free?
- **Q-waiting-11** (waiting): Is a door that locks itself at a hundred days a payment for lingering under L76?
- **Q-waiting-12** (waiting): What, in the theme, presses the Beast to finish?
- **Q-threshold-4** (threshold): What brings a held thing back out, and does it come back stronger?
- **Q-threshold-9** (threshold): What should a thing at its nerve do before the press, and should a card catch a thing
  now rather than at the press?
- **Q-depth-7** (depth): What turns a held thing into the player's gain, so that a hold is a setup and not a place to
  wait?

Caption: LN76, a growing deck worth more than a thin one [inferred: from growth section 10].

- **Q-growth-1** (growth): With a hand of half the deck, what does a card taken cost, and what must it beat to earn its
  place?
- **Q-growth-2** (growth): What is the starter's weak card, the one most reward cards clear?
- **Q-growth-3** (growth): What makes a large deck worth building when every card comes round every two turns?
- **Q-growth-4** (growth): What does a take-out buy when a card's presence costs nothing?
- **Q-growth-5** (growth): Is Loud, the one price a card pays when played, enough to make a player turn a card down?
- **Q-growth-6** (growth): Should the starter hold none of the makers of the core counts, so taking cards is how a deck
  reaches them?
- **Q-growth-7** (growth): Can Hard make the starter heavier when a dead card costs nothing?
- **Q-growth-8** (growth): Should a skipped reward pay something?
- **Q-growth-9** (growth): What is the pen's answer to the "equipment problem", a set chosen before the fight that
  meets every room alike?
- **Q-growth-10** (growth): How plain must the starter be for a found card to replace it?

Caption: the rest, Hype (LN175) and a thing past its nerve (LN152 to LN154) [inferred: from the readers named on each
line].

- **Q-depth-12** (depth): What in Hype's parts made it read, and does any other count have them?
- **Q-counts-11** (counts): Should every new count keep what made Hype read: one way up, named cards that read it, and
  a payoff in a number the screen already shows?
- **Q-threshold-11** (threshold): Should some of Hype's cards read a thing at its nerve?
- **Q-threshold-3** (threshold): What should Fright past a thing's nerve do, with Duck standing?
- **Q-threshold-10** (threshold): Should a thing that has burst the pen once be easier or harder to bring back to its
  nerve, and should the screen say so?

Caption: beside the questions, what round 3's readers hand the stages after this one [inferred: the five readers'
hand-offs, in run/results/T1/r3/p0].

- **T3.** Read each draft count by its five parts and by who times its cash-in, with D1s beside it (depth); take D2 and
  threshold section 4 as a parts list for each count LN189 asks a draft to name (threshold); take D3, D3s and the hold
  table of waiting section 6, the makers' reasons and not their numbers, with Darkest Dungeon's stalling round as a
  model for LN180's measure (waiting); weigh the pot's and the days' jobs beside the bars, and the count total (counts).
  Q-growth-1 to Q-growth-5 turn on synthesis 2.2's hand rule, and under LN75 a thin deck being stronger is no fault
  (growth).
- **A3.** The share is the pool stage's to count (LN177), against the share count's section 8 at the pool's own size;
  a bar's hang by part (threshold section 3); growth's "what a card taken must beat" beside its section 2.2 buckets.
  v0.5's card Dead Air and its moves Ram and Ready or Not are SCP entry titles, so a pool kept from v0.5 renames them
  or answers the list (the gate section, part 4).
- **A4.** The things built against a count (Q-depth-8); a weakness, or a threshold that moves after a burst
  (Q-threshold-8, Q-threshold-10); a price on waiting that sits on the things and the room needs things that grow or a
  room that worsens (waiting); a reference foe carries health, Block, an intent and its powers, where a v0.5 thing
  carries up to six counts (counts).
- **T2.** Darkest Dungeon tells its price in its fiction (Q-waiting-12). The intro's "ninety-nine days in here" shares
  its word with the door's tally (Q-counts-7). The story's names are now held to the entry titles, and
  `docs/yard/beast/story/draft-2.md` line 957 still names the removed copy of the tools.
- **Every stage (B5.26-licence).** The wiki text quoted in round 3's readers is under each wiki's own licence and stays
  cited quotation; the game takes no wording from it.

### 10.7 What round 3 could not reach

Caption: each round 3 reader's Not reached, joined; what was tried is in that reader's own section [read: the Not
reached sections of depth, threshold, waiting, counts and growth].

- **Store reviews.** Steam's review API redirected to the store's front page for every call, as in round 1; the
  players' words came from each game's own community discussions instead (waiting).
- **Bot checks.** Bulbapedia, the MTG Wiki's own site and the Dominion Strategy Wiki answered 403 or a bot check on the
  page and the API; their Wayback copies, or the Fandom MTG Wiki, were read. The copy of Dominion's Trashing page timed
  out. Reddit's search answered 403 (threshold, waiting, growth).
- **Makers' reasons not found.** No Mega Crit statement of why Strike and Defend are weak or why removal costs what it
  does; no Shiny Shoe statement on the Covenant's added cards; no Inscryption maker on the side deck (growth). No
  makers' talk on Doom, Weakness Break, Stagger Resist, posture or Mercy; the wikis' readings stand in (threshold).
- **Pools with no denominator, or not read.** Final Fantasy VII Remake's ability pool (no single list), Sekiro's skills
  (18 pages counted as a sample), Griftlands' Smith (no cards listed), Darkest Dungeon's trinkets and camping skills,
  and what Palworld does past the bar (threshold). Monster Train's statuses that stop a unit acting, and a Slay the
  Spire 2 foe that takes Stars away (depth).
- **Teaching.** No page states which counts Monster Train's, Into the Breach's or Wildfrost's tutorials teach;
  Subset's GDC talk and the "War Stories" video on Slay the Spire's interface are videos. Each reference fight in
  counts.md is put together from pages and code, not a screenshot, since no picture was fetched this round (counts).
- **Single pages.** PC Gamer's "The timeless power of Shiv" (its standfirst only, and a Wayback copy with no
  paragraphs), the Slay the Spire Wiki's text search (no results; its data tables were read) (depth); the Wildfrost
  Wiki's Counter and Battle pages (none; delve's reading stands in), the source behind the Hearthstone Wiki's Fatigue
  story (waiting).
- **The browser.** No unit used it: every source answered through its page, its API or a Wayback copy, or a browser
  would have read the same pages. Ask `T1-browser-hold` stands for the next fetch that needs it (all five readers).

## Belongs to one work

Printed by `python3 yard/tools/research/belongs.py table --dir docs/yard/beast/research`: every row of
`belongs/*.json`, grouped by owner, then by kind. Before a stage ships a name, it runs
`python3 yard/tools/research/belongs.py check --dir docs/yard/beast/research FILE...` on it.

| Owner | Kind | Name | Checked by | Instead | Why | Id |
|---|---|---|---|---|---|---|
| a board game (Arkham Horror) and its family (Eldritch Horror) | name | Elder Sign | `elder sign`, `elder signs` | nothing | Arkham Horror's sealing item and a spin-off's title [read: capture R35]. | capture-36 |
| a board game (Arkham Horror) and its family (Eldritch Horror) | mechanic | Seal gates with clues against a doom track that wakes an Ancient One | a copy check | a breach clock and seals that stop a place breaching again, in beast's own terms | Arkham Horror's gates and doom [read: capture R35, R36, R37]. | capture-18 |
| a board game (Dominion) | mechanic | Every player starts from the same deck of weak money and dead victory cards, buys from a shared market, and wins on the victory cards held in the deck | a copy check | a starter of weak basic cards built over a run, the genre's common shape, without points held as dead cards in the deck | Dominion's defining deck: seven Coppers and three Estates, a buy a turn, the most victory points in the deck wins [read: growth R10, R12]. | growth-4 |
| a board game (Ghost Stories) | mechanic | Exorcise ghosts by rolling dice that match their colour; haunted village tiles lose the game | a copy check | a cage roll that must match the target, without coloured dice or a village | Ghost Stories' exorcism [read: capture R40]. | capture-20 |
| a board game (Horrified), Ravensburger | mechanic | A task to finish before each monster can be defeated, each with its own defeat verb | a copy check | an enemy-specific condition before the cage closes | Horrified's monster mats [read: capture R38, R39]. | capture-19 |
| a board game (Pandemic) | mechanic | Cubes that break out into every neighbour past a threshold; cure all to win | a copy check | a breach that spreads, without cubes, cities or cures | Pandemic's outbreak chain [read: capture R33, R34]. | capture-17 |
| a book series and films: The Hunger Games (Suzanne Collins; Scholastic) | name | The Hunger Games and the mockingjay | `hunger games`, `mockingjay` | nothing | The series and its symbol [read: format R46]. | format-35 |
| a book series: Dungeon Crawler Carl (Matt Dinniman) | name | Dungeon Crawler Carl, its cast and its corporation | `dungeon crawler carl`, `princess donut`, `borant`, `dungeon crawler world` | nothing | The series, its cat and its dungeon's corporation [read: format R47]. | format-37 |
| a book series: Dungeon Crawler Carl (Matt Dinniman) | mechanic | A system AI hosting a lethal dungeon as a game show for a galactic audience, with loot boxes | a copy check | the Beast is the host and the captor himself; no separate snide machine voice handing out loot boxes | The series' frame, the nearest comic neighbour to beast's [read: format R47] [judged]. | format-38 |
| a car maker: Automobili Lamborghini | brand | Lamborghini, the channel's recurring prize car | `lamborghini` | a supercar with no badge | In 10 of 496 main-channel titles [counted: format R8 population]; LN12 (1) bars real product names [read: late notes LN12]. | format-23 |
| a card game (Hearthstone), Blizzard Entertainment | name | Hearthstone | `hearthstone` | nothing | The game's title, read for Fatigue and Freeze [read: waiting R47, R48]. | waiting-7 |
| a card game (Hearthstone), Blizzard Entertainment | mechanic | Dormant minions that are imprisoned and wake after a count of turns | a copy check | a hold for a set count, in beast's own words | Hearthstone's Dormant [read: capture R31]. | capture-16 |
| a card game (Hearthstone), Blizzard Entertainment | mechanic | Hearthstone's Fatigue: each draw from an empty deck deals one more damage than the last, and never resets | a copy check | a rising cost on a player who has run out of cards | The game's answer to running out of cards, made to replace an instant loss [read: waiting R47]. | waiting-6 |
| a card game (Magic: The Gathering), Wizards of the Coast | name | Oblivion Ring, Banisher Priest | `oblivion ring`, `banisher priest` | nothing | Magic's best-known imprison cards [read: capture R30]. | capture-35 |
| a card game (Magic: The Gathering), Wizards of the Coast | name | Poison counter and proliferate (infect, toxic and corrupted are words too common to match) | `poison counter`, `poison counters`, `proliferate` | nothing | Magic's poison words, as its wiki and Scryfall's search hold them [read: threshold R6, R7]. | threshold-4 |
| a card game (Magic: The Gathering), Wizards of the Coast | mechanic | Exile a permanent until the card that took it leaves play | a copy check | a cage on the board that frees its prisoner when broken, in beast's own words | Magic's imprison pattern, 150 cards [counted: capture R30]; the pattern is common, its wording is Magic's [judged]. | capture-15 |
| a card game (Magic: The Gathering), Wizards of the Coast | mechanic | Poison counters: ten lose the game; infect and toxic give them, proliferate adds to them, corrupted reads three or more | a copy check | a count on a foe that ends it at a number, with cards that read it on the way up | Ten poison counters lose the game, counters cannot be removed, and corrupted reads three or more [read: threshold R6, R7, R8, R9]. | threshold-3 |
| a circus brand and a museum (Ringling Bros. and Barnum & Bailey; the John and Mable Ringling Museum of Art) | brand | Ringling Bros. and Barnum & Bailey, and the museum named for the Ringlings | `ringling`, `barnum & bailey` | a circus of the game's own naming | The circus wagons' Commons titles name the circus and the museum that holds them [read: look R28]. | look-28 |
| a clothing company in Foshan, China (United States trade marks for clothing, class 25) | brand | SCP FOUNDATION SECURE CONTAIN PROTECT and SCPFOUNDATION, on clothing | `scp foundation secure contain protect`, `scpfoundation` | the wiki's motto alone, in the game's text; never the whole phrase on goods | [read: licence R15, R22] registered 2023-02-14 and filed 2021-07-09; [judged] the motto alone is the wiki's, under the licence | licence-11 |
| a film (Beetlejuice) | name | Beetlejuice and its Handbook for the Recently Deceased | `beetlejuice`, `handbook for the recently deceased` | nothing | [read: comedy R35] the film's title and its handbook | comedy-31 |
| a film (Gremlins) | creature | Gremlins' mogwai and Gizmo | `mogwai` | creatures of our own; no furry pet that spawns monsters | [read: comedy R26] the film's creature; Gizmo and Stripe are common words and are checked by eye | comedy-18 |
| a film (Gremlins) | phrase | Gremlins' three rules of care (no light, no water, no food after midnight) | `feed it after midnight`, `feed them after midnight`, `eat after midnight` | a containment rule of our own | [read: comedy R26] the rules given with the pet | comedy-19 |
| a film (Jaws) | phrase | "You're gonna need a bigger boat" | `gonna need a bigger boat`, `going to need a bigger boat` | nothing | [judged: a famous film line, known to me and not read] listed because a line about a bigger cage can drift into echoing it | comedy-44 |
| a film (Men in Black) | name | Men in Black's memory-erasing device, the neuralyzer | `neuralyzer` | a forgetting device of our own, if any | [read: comedy R31] the agency's device; "men in black" is older folklore and is checked by eye | comedy-26 |
| a film (Monsters, Inc.) | name | Monsters, Inc.'s city, company and cast (Monstropolis, the Child Detection Agency, the Scare Floor, Sulley, Mike Wazowski) | `monstropolis`, `child detection agency`, `scare floor`, `laugh floor`, `mike wazowski`, `sulley`, `monsters inc` | our own names; no scare floor | [read: comedy R34] the film's places and characters | comedy-29 |
| a film (Monsters, Inc.) | mechanic | Monsters, Inc.'s power from children's screams, then laughter | a copy check | nothing | [read: comedy R34] the film's premise; a copy check for any fear-or-laughter power meter | comedy-30 |
| a film (RoboCop) | phrase | "I'd buy that for a dollar!" | `i'd buy that for a dollar` | nothing | [read: comedy R21] one of Smash TV's host lines; it is RoboCop's catchphrase [judged] | comedy-15 |
| a film (Robot Monster, 1953) | character | Ro-Man, the monster of the 1953 film Robot Monster, worn by SCP-2006 | `ro man`, `robot monster` | a monster form of beast's own | SCP-2006's favourite form is a real film's monster [read: genre R15]. | genre-31 |
| a film (Shaun of the Dead) | name | Shaun of the Dead | `shaun of the dead` | nothing | [read: comedy R29] the film's title | comedy-24 |
| a film (The Cabin in the Woods) | mechanic | The Cabin in the Woods' lab: monsters in glass cells released all at once by lift | a copy check | the Beast's breach is his own: one cell at a time, by the rules T3 writes | [read: comedy R33] the film's climax; a copy check for any breach that frees every cage at once | comedy-28 |
| a film (The Running Man) | character | Damon Killian, the host of The Running Man | `damon killian` | nothing | [read: comedy R22] the film's host character; the show itself is format's to list | comedy-16 |
| a film (Tremors) | creature | Tremors' Graboids | `graboid`, `graboids` | a burrowing thing of our own, if any | [read: comedy R28] the film's creatures | comedy-23 |
| a film (What We Do in the Shadows) | name | What We Do in the Shadows and Vladislav the Poker | `what we do in the shadows`, `vladislav the poker` | nothing | [read: comedy R32] the film's title and a character's epithet | comedy-27 |
| a film and musical (Little Shop of Horrors) | creature | Little Shop of Horrors' plant, Audrey II, and its song lines | `audrey ii`, `feed me seymour`, `mean green mother` | a hungry thing of our own, if any | [read: comedy R30] the plant and its songs | comedy-25 |
| a film and video game series (Ghostbusters) | character | Ghostbusters' monsters and car (Slimer, the Stay Puft Marshmallow Man, Gozer, Zuul, the Ecto-1) | `stay puft`, `slimer`, `gozer`, `zuul`, `ecto 1`, `ecto containment` | monsters of our own; no giant marshmallow mascot | [read: comedy R27] the film's ghosts, god, car and containment unit; the title and the pack are capture's row | comedy-20 |
| a film and video game series (Ghostbusters) | brand | Ghostbusters, Proton Pack, PKE Meter | `ghostbusters`, `ghost busters`, `proton pack`, `pke meter` | nothing | The series' name and gear [read: capture R14, R15]. | capture-30 |
| a film and video game series (Ghostbusters) | logo | Ghostbusters' no-ghost sign | eye: a white cartoon ghost inside a red no-entry circle with a slash | nothing | [judged: the film's logo, known to me and not read on the page] a logo checked by eye | comedy-22 |
| a film and video game series (Ghostbusters) | phrase | Ghostbusters' song lines | `who you gonna call`, `i ain't afraid of no ghost` | nothing | [judged: the film's theme song, known to me and not read on the page] listed so no line echoes it | comedy-21 |
| a film and video game series (Ghostbusters) | mechanic | Wear a ghost down with a beam, then wrangle it into a ghost trap; a ghost's rifts as its lives | a copy check | escape routes the player closes before a hold counts, without beams, traps or rifts | The Video Game's capture and Spirits Unleashed's respawn rule [read: capture R14, R15]. | capture-7 |
| a film series: Saw (Lionsgate) | character | Saw's puppet, killer and traps | `billy the puppet`, `reverse bear trap`, `jigsaw killer` | the Beast's own props; tests that cage, never hurt | The franchise's mascot and traps [read: format R50]. | format-39 |
| a film studio's monster brand (Universal Monsters) | brand | Universal Monsters | `universal monsters` | nothing | Horrified's licence: the classic Universal movie monsters [read: capture R39]. | capture-37 |
| a film: The Truman Show (Paramount) | name | The Truman Show and Seahaven | `truman show`, `seahaven` | nothing | The film and its town [read: format R49]. | format-40 |
| a furniture retailer (its trade mark), named in the entry's title | place | SCP-3008, the endless shop named for a real retailer | `scp 3008` | an endless shop the game invents, with no brand | [read: licence R8] the entry's title names the retailer; LN12 (1) bars real company names. The retailer's own name is genre's row genre-30 | licence-3 |
| a joint venture of the real man with two other creators (Lunchly) | brand | Lunchly | `lunchly` | a lunch kit with no brand | A snack-kit brand launched in 2024 with KSI and Logan Paul [read: format R1, R6]. | format-9 |
| a mobile contest by the real man and the art collective MSCHF | name | Finger on the App, a mobile endurance contest made with MSCHF | `finger on the app` | a last-finger-on-the-screen contest, unnamed | A 2020 contest in which the last player touching the screen won [read: format R1]. | format-15 |
| a novel and films: The Running Man (Stephen King) | name | The Running Man and its Hunters | eye | money per turn a captive lasts; watchers who hunt | The novel and its films [read: format R43]; 'the running man' is also a dance, so it is checked by eye [judged]. | format-34 |
| a novel and its films: Charlie and the Chocolate Factory (Roald Dahl) | character | Willy Wonka and the chocolate factory | `willy wonka`, `wonka` | nothing | The channel's chocolate-factory contest mirrored it [read: format R1]. | format-41 |
| a novel by the real man and James Patterson (HarperCollins) | name | The Most Dangerous Games, a novel written with James Patterson (2026) | `the most dangerous games` | nothing | His thriller novel; the singular 'The Most Dangerous Game' is a different, older story [read: format R1] [judged]. | format-16 |
| a phone maker: Apple (iPhone) | brand | iPhone | `iphone` | a phone | In 4 main-channel titles, including the Halloween giveaway [counted: format R8 population]. | format-24 |
| a real company (a furniture retailer) | brand | IKEA, named in SCP-3008 | `ikea` | a furniture warehouse | The entry describes a store 'previously owned by and branded as IKEA' [read: genre R22]; LN12 (1) bars real company names. | genre-30 |
| a real company (a spray-paint brand) | brand | Krylon spray paint, named in SCP-173 and SCP-173-J | `krylon` | spray paint | A real brand in the entries' text [read: genre R13, R14]; LN12 (1) bars real product names. | genre-28 |
| a real person, a former head of state, the entry's subject | person | SCP-1981, the entry built on a real head of state's speech | `scp 1981`, `ronald reagan` | nothing | [read: licence R9] the entry's title names him; LN12 (1) and (4) bar real people | licence-4 |
| a real person: the channel's maker (James Stephen Donaldson) | name | MrBeast, and the real man's names, handles and stage names | `mrbeast`, `mr beast`, `mister beast`, `mrbeast6000`, `jimmy donaldson`, `james donaldson`, `james stephen donaldson`, `mrlean` | the Beast, the owner's hero (LN6); never the real man's name, handle or nickname | His names: James Stephen "Jimmy" Donaldson, MrBeast, formerly MrBeast6000, and the rap name MrLean [read: format R1]; LN12 (1) bars his name [read: late notes LN12]. | format-1 |
| a real person: the channel's maker (James Stephen Donaldson) | look | His face and likeness | eye: any drawn face, build, hair, beard or clothes meant to be recognised as the real channel host | the Beast's own face, designed from the SCP side (LN6), resembling no real person | LN12 (1) bars the real man's face; the game is a send-up of a kind of video, not a likeness [read: late notes LN12]. | format-2 |
| a real person: the channel's maker (James Stephen Donaldson) | sound | His voice | eye | no recording, impression or soundalike of the real man; any voice the Beast has is the game's own | LN12 (1) bars his voice [read: late notes LN12]. | format-3 |
| a real person: the channel's maker (James Stephen Donaldson) | phrase | Words put in his mouth as his | eye | the Beast speaks as a character of this game; no line is presented as the real man's, quoted or invented | LN12 (1): the game puts no words in his mouth as his [read: late notes LN12]. | format-4 |
| a retailer: Walmart | brand | Walmart | `walmart` | a big-box store | In 2 main-channel titles and in the trapped-room offers [counted: format R8 population] [read: format R32]. | format-25 |
| a short film (Too Many Cooks) | look | Too Many Cooks: sitcom opening credits that run ten minutes while a killer replaces the cast | eye: a sitcom title sequence of cast cards that never ends, a killer in the background of each shot | nothing | [read: comedy R12] the short's synopsis | comedy-3 |
| a tabletop role-playing game (Paranoia) | name | Paranoia's Friend Computer and Alpha Complex | `friend computer`, `alpha complex` | nothing | [read: comedy R36] the game's ruler and city | comedy-32 |
| a TV format: Big Brother (Banijay) | name | Big Brother and its Diary Room | `big brother`, `diary room` | a confession camera, unnamed | The format; its name comes from Orwell's Nineteen Eighty-Four [read: format R44]. | format-32 |
| a TV format: Deal or No Deal (Banijay) | name | Deal or No Deal and its Banker | `deal or no deal` | the host's buyout offer, unnamed | The format and its offer-maker [read: format R54]. | format-30 |
| a TV format: Golden Balls (ITV; Banijay) | phrase | Split or Steal and Golden Balls | `split or steal`, `golden balls` | a two-way choice between two captives, the prisoner's dilemma, in the game's own words (for example 'share or take') | The show's final; the hundred-day room ends on it [read: format R53, R32]. | format-29 |
| a TV format: Survivor (Banijay) | phrase | Survivor's phrases and tokens | `the tribe has spoken`, `immunity idol` | a vote among captives; a token that protects once | The format's ritual line and token; 'tribal council' and 'sole survivor' are left out as too common [read: format R45] [judged]. | format-33 |
| a TV format: Who Wants to Be a Millionaire? (Sony Pictures) | phrase | Who Wants to Be a Millionaire? and its lifelines | `who wants to be a millionaire`, `phone a friend`, `ask the audience` | a ladder of rising stakes with a walk-away; help cards of the game's own | The format and its named lifelines [read: format R51]. | format-31 |
| a TV series: Squid Game (Netflix, created by Hwang Dong-hyuk) | name | Squid Game, and its reality version Squid Game: The Challenge | `squid game` | a deadly children's-game contest in the game's own words, if any | The drama and its reality adaptation [read: format R41, R42]. | format-26 |
| a TV series: Squid Game (Netflix, created by Hwang Dong-hyuk) | look | Squid Game's guards, uniforms and doll | eye: pink-jumpsuited guards in masks marked with a circle, triangle or square; green numbered tracksuits; a giant singing girl-doll at the line | the game's own guards and uniforms | The drama's marks [read: format R41]. | format-27 |
| a TV series: Squid Game (Netflix, created by Hwang Dong-hyuk) | mechanic | Squid Game's candy game: cutting a shape out of a sugar candy without breaking it | a copy check | nothing | A game from the drama [read: format R41]. | format-28 |
| a TV show: Beast Games (Amazon MGM Studios and the real man's company) | name | Beast Games, its places Beast City and Beast Island, and its numbered contestants | `beast games`, `beast city`, `beast island` | a challenge show of the game's own, named without 'Beast' plus a noun (decision D5) | His Prime Video competition and the names of its sets [read: format R1, R2]. | format-12 |
| a TV show: Takeshi's Castle (TBS) | name | Takeshi's Castle | `takeshi's castle` | nothing | The show [read: format R48]. | format-36 |
| a video game (Balatro) | name | Small Blind, Big Blind and Boss Blind as a round's names | `boss blind` | the game's own names for its fights | Balatro's three blinds an ante [read: counts R45]. | counts-7 |
| a video game (Balatro) | character | Balatro and its talking Joker, Jimbo | `balatro`, `jimbo the joker` | nothing | [read: comedy R48, comedy R49] the game's title and mascot | comedy-40 |
| a video game (Balatro) | look | Balatro's table and score | eye: pixel playing cards on a coloured felt under a screen filter, the felt a different colour each screen, a score shown as chips times mult in big blocky numbers | cards, table and counter of the game's own | Seen on its six store screenshots, each with its own dominant band [read: look R35] [counted: measure_refs.py counts]. | look-19 |
| a video game (Balatro) | mechanic | A hand scored as chips times mult against a blind's score, with set hands and discards a round | a copy check | nothing | Balatro's round [read: counts R32, R33, R35]. | counts-6 |
| a video game (Bendy and the Ink Machine) | character | Bendy and the Ink Machine, its studio and Alice Angel | `bendy and the ink machine`, `joey drew studios`, `joey drew`, `alice angel` | a cartoon studio of our own, if any | [read: comedy R17] the game's title, studio and characters | comedy-9 |
| a video game (Bendy and the Ink Machine) | look | Bendy and the Ink Machine's sepia ink studio | eye: a cartoon studio in brown and sepia yellow, cartoon cut-outs and posters on wooden walls, black ink dripping | the game's own place; no sepia ink studio | All six store screenshots are sepia, 93% of their saturated pixels orange [read: look R20, words mine] [counted: look.md's measures]. | look-7 |
| a video game (Cassette Beasts) | name | Cassette Beasts | `cassette beasts`, `cassette beast` | nothing | The game's title, close to the hero's word [read: capture R6] [judged]. | capture-26 |
| a video game (Cassette Beasts) | mechanic | Record a weakened monster to a tape during a turn that protects it, then transform into it | a copy check | a cage attempt that spends a turn and a resource, without tapes or transformation | Cassette Beasts' defining catch [read: capture R5, R6]. | capture-4 |
| a video game (Content Warning) | name | Content Warning's video site, SpöökTube | `spooktube` | the Beast's own channel, named our own way | [read: comedy R37, comedy R38] the game's site; the title is a common phrase and is checked by eye | comedy-33 |
| a video game (Content Warning) | interface | Content Warning's camera viewfinder | eye: a recording frame with its own corner marks and readouts laid over a first-person view of a dark underground or a bright cartoon field | a camera frame of the game's own drawing, or none | Seen on its store screenshots; the store sells it as filming friends to become famous on a video site [read: look R11]. | look-4 |
| a video game (Content Warning) | mechanic | Content Warning's views: earned by filming monsters, scaled by their danger on screen, against a quota due in days | a copy check | nothing | [read: comedy R37] the game's loop; a copy check for an audience meter fed by danger | comedy-34 |
| a video game (Control) | name | Altered World Events, Altered Items and Objects of Power | `altered world event`, `altered item`, `object of power`, `objects of power` | anomaly, anomalous object | Control's own terms for its anomalies [read: genre R54, R57]. | genre-2 |
| a video game (Control) | name | The Ashtray Maze, the Service Weapon, the Arctic Queen | `ashtray maze`, `arctic queen` | beast's own places and objects | Control's named level, weapon and Altered Item [read: genre R54, R57]; 'service weapon' is a common phrase and is checked by eye [judged]. | genre-6 |
| a video game (Control) | character | Threshold Kids, its puppets Meg and Topher, and Mr. Bones | `threshold kids`, `meg and topher` | a children's-show format of beast's own, if the frame wants one | Control's in-game puppet show and its cast [read: genre R56]. | genre-4 |
| a video game (Control) | character | Jesse Faden, Dylan Faden, Casper Darling, Zachariah Trench, Ahti the janitor, Polaris | `jesse faden`, `dylan faden`, `casper darling`, `zachariah trench`, `ahti` | beast's own cast | Control's cast [read: genre R54]. | genre-5 |
| a video game (Control) | creature | The Hiss, the Board and the Former | eye: an otherworldly force that possesses staff and rebuilds the building; a black pyramid in a white void | beast's own threats | Control's possessing enemy and its overseer [read: genre R54]; the words are common, so a reader checks them by eye [judged]. | genre-3 |
| a video game (Control) | place | The Federal Bureau of Control and its tower, the Oldest House | `federal bureau of control`, `oldest house` | the Foundation's own sites, credited, or a site the game invents | Control's agency and its building [read: genre R54]. | genre-1 |
| a video game (Control) | look | Control's look: a Brutalist concrete government tower whose rooms shift, with live-action training films | eye: bare concrete halls and offices of a federal agency, reshaped by a red-lit force; grainy staff training films | beast's own facility look, from look.md | The game's set design and its training videos [read: genre R54]. | genre-7 |
| a video game (Crab Game) | look | Crab Game, and its contestants in numbered tracksuits under a countdown | `crab game` | a countdown and contestants of the game's own design; the tracksuit-and-guard look is a TV series' (format's rows) | Seen on its store screenshots; the store calls it minigames based on children's games until one player stands [read: look R10]. | look-3 |
| a video game (Cult of the Lamb) | name | Cult of the Lamb | `cult of the lamb` | nothing | [read: comedy R25] the game's title; its god is capture's row | comedy-17 |
| a video game (Cult of the Lamb) | character | The One Who Waits | `the one who waits` | nothing | Cult of the Lamb's deity [read: capture R26]. | capture-34 |
| a video game (Cult of the Lamb) | look | Cult of the Lamb's cute ritual look | eye: round cute woodland animals in red-and-black ritual halls with skulls and candles, and a bright green farm of followers | cute and dark of the game's own: comedy in how the Beast sees things, not an occult cult | Seen on its six store screenshots [read: look R19, words mine]. | look-15 |
| a video game (Cult of the Lamb) | mechanic | Rescue and indoctrinate followers who need upkeep and can dissent, steal and run | a copy check | caged things that need upkeep and can break out, not followers of a cult | Cult of the Lamb's base loop [read: capture R26, R27, R28]. | capture-13 |
| a video game (Cultist Simulator) | look | Cultist Simulator's table | eye: small cards laid out on a dark teal baize, round tokens with timers, a tarot-like map card | a table of the game's own | Seen on its six store screenshots [read: look R38, words mine]. | look-27 |
| a video game (Cuphead) | character | Cuphead and Ms. Chalice | `cuphead`, `ms chalice` | the game's own cast | The store's first screenshot is a title card naming Ms. Chalice [read: look R21]. | look-5 |
| a video game (Cuphead) | look | Cuphead's finish: hand-drawn 1930s cel animation over watercolour backgrounds | eye: rubber-hose cartoon bosses with pie-cut eyes, watercolour backdrops, film grain and a jazz-age title card | if a 1930s cartoon is wanted, take it from the period's own cartoons, not from this game's finish or characters | The store says it is inspired by 1930s cartoons and made with that era's techniques, hand-drawn cel animation and watercolour backgrounds [read: look R21]; the period style is older than the game [judged]. | look-6 |
| a video game (Darkest Dungeon) | name | Darkest Dungeon | `darkest dungeon` | nothing | The game's title, read for its stall penalty and its stun [read: waiting R19, R20]. | waiting-2 |
| a video game (Darkest Dungeon) | mechanic | Stress from 0 to 200 on each hero: at 100 resolve is tested for an affliction or a virtue, at 200 a heart attack | a copy check | a fear count that tips a creature into a new state at a bar | Darkest Dungeon's stress, resolve test and heart attack [read: threshold R42]. | threshold-22 |
| a video game (Darkest Dungeon) | mechanic | Darkest Dungeon's stall penalty: stress on the whole party, then enemy reinforcements, when a fight with two foes or fewer is drawn out | a copy check | a fight whose room grows worse the longer the player draws it out, in the game's own terms | The game's defining answer to stalling: three stalling rounds bring party-wide stress, a fourth brings reinforcements, tuned in its makers' patches from 2015 to 2018 [read: waiting R19, R21, R22, R24]. | waiting-1 |
| a video game (Deltarune) | name | Deltarune, Darkners, Sleep Mist, Scythemare | `deltarune`, `darkner`, `darkners`, `sleep mist`, `scythemare` | nothing | The game's title, its people and two of its sparing spells [read: threshold R22, R24]. | threshold-12 |
| a video game (Deltarune) | mechanic | A Mercy bar that ACTs fill until a foe can be spared; a foe at half health is Tired and a spell spares it; a foe beaten down is lost to recruiting | a copy check | a second bar on a thing, filled by a different act from the first | Deltarune's Mercy, Tired, sparing spells and LOST [read: threshold R22, R23, R24]. | threshold-11 |
| a video game (Dicey Dungeons) | character | Dicey Dungeons' Lady Luck and her game show of adventurers turned into dice | `dicey dungeons` | nothing | [read: comedy R43] the game's title and frame; "Lady Luck" is a common phrase and is checked by eye | comedy-43 |
| a video game (Dicey Dungeons) | look | Dicey Dungeons' dice contestants on a game-show stage | eye: contestants turned into giant walking dice, a purple spotlit stage, equipment as bright flat panels with dice slots | contestants and stage of the game's own (comedy's rows hold its host) | Seen on its six store screenshots; the store says you become a giant walking dice [read: look R39]. | look-21 |
| a video game (Dicey Dungeons) | mechanic | Equipment chosen from a backpack into six slots before a fight, each used by placing a rolled die on it | a copy check | a hand of cards with no draw cost, by the game's own rule, without dice placed into equipment slots | Dicey Dungeons' defining fight: no draw, equipment slots filled from a backpack, dice as the turn's resource [read: growth R18]. | growth-9 |
| a video game (Don't Starve) | look | Don't Starve's scratchy paper cut-out look | eye: scratchy ink outlines, thin gothic figures like paper cut-outs, brown and olive wilds | a line and figure of the game's own | Seen on its six store screenshots [read: look R22, words mine]; delve's research listed the same look as this series' [read: docs/yard/delve/research/look.md]. | look-8 |
| a video game (Dredge) | mechanic | Aberrant catch packed into a shaped hold, with dread rising at night | a copy check | a limited cage space, without a shaped grid of fish | Dredge's loop [read: capture R19, R20]. | capture-10 |
| a video game (Fall Guys) | name | Fall Guys | `fall guys` | the game's own show, contestants and rounds | The store names it a party royale of absurd obstacle courses [read: look R9]. | look-1 |
| a video game (Fall Guys) | look | Fall Guys' contestants and courses | eye: soft jelly-bean figures in costumes tumbling over pink, lavender and sky-blue inflatable obstacles and rainbow tracks | contestants and obstacles of the game's own shape; bright studio colour without the bean figure | Seen on all six of its store screenshots [read: look R9, words mine]. | look-2 |
| a video game (Final Fantasy VII Remake), Square Enix | name | Final Fantasy | `final fantasy` | nothing | The series' name [read: threshold R40]. | threshold-21 |
| a video game (Final Fantasy VII Remake), Square Enix | mechanic | Pressure, then stagger: a gauge that fills faster while the foe is Pressured; at full the foe is stunned and takes a damage bonus that some moves raise | a copy check | a window opened by filling a bar, worth more the more it is used | Final Fantasy VII Remake's Pressured and Staggered states [read: threshold R40]. | threshold-20 |
| a video game (Five Nights at Freddy's) | character | Five Nights at Freddy's and its mascots (Freddy Fazbear, Bonnie, Chica, Foxy) | `five nights at freddy's`, `freddy fazbear`, `fazbear` | mascots of our own; no pizzeria animatronics | [read: comedy R15] the game's title and characters; Bonnie, Chica and Foxy are common words and are checked by eye | comedy-6 |
| a video game (Five Nights at Freddy's) | look | Five Nights at Freddy's animatronic mascots and pizzeria | eye: a brown bear in a top hat and bow tie, a purple rabbit, a yellow chicken in a bib, on a stage of a pizzeria with black-and-white checkered tiles | mascots and places of the game's own design (comedy's rows hold the names) | Seen on its store screenshots; the store calls the three animatronic robots the pizzeria's attraction [read: look R23]. | look-9 |
| a video game (Five Nights at Freddy's) | interface | Five Nights at Freddy's' guard office: a camera tablet and two doors on a power meter | eye: a night guard's desk seen from the chair: a tablet of camera feeds, two door buttons, a draining power percentage | nothing | [read: comedy R15] the game's premise | comedy-7 |
| a video game (Five Nights at Freddy's) | interface | Five Nights at Freddy's night clock | eye: the hour of a night shift (1 AM, 2 AM, 3 AM) in a top corner over grainy camera feeds and a map of camera buttons | a counter of the game's own: the owner's hundred days (LN7) is the game's clock | Seen on four of its six store screenshots [read: look R23]. | look-10 |
| a video game (Griftlands) | name | Griftlands | `griftlands` | nothing | The game's title, read for Impatience [read: waiting R43]. | waiting-5 |
| a video game (Griftlands) | mechanic | A panic meter on health: a fighter brought below it surrenders for three turns, then rallies harder; the player executes or spares the survivors, and a murder makes enemies | a copy check | a thing that gives up short of the end, and a choice of what to do with it that the run remembers | Griftlands' panic, surrender, Rally, execute or spare, and Hated [read: threshold R25, R30]. | threshold-13 |
| a video game (Griftlands) | mechanic | Griftlands' Impatience: a stack the opponent gains every few turns of a negotiation, each making its intents and arguments hit harder for good | a copy check | an opponent who grows harder the longer the player sets up | The negotiation's personality that works as its timer [read: waiting R43, R44]. | waiting-4 |
| a video game (Hades) | interface | Hades' clerk who greets each death by its cause, read from a list | eye: a sleepy clerk at the respawn point naming what killed the hero | a loss line of our own; the Beast caged, not a clerk with a list | [read: comedy R46, comedy R47] the game's loss convention; Hypnos is a Greek god's name and is checked by eye | comedy-37 |
| a video game (Honkai: Star Rail), HoYoverse | name | Honkai, Weakness Break, Super Break, Break Effect, Exo-Toughness, Light Cone | `honkai`, `weakness break`, `super break`, `break effect`, `exo toughness`, `light cone`, `light cones` | nothing | The game's name and its break terms [read: threshold R37, R38, R39]. | threshold-19 |
| a video game (Honkai: Star Rail), HoYoverse | mechanic | A Toughness bar only the foe's weakness types lower; breaking it delays the foe and adds a type's debuff; Super Break turns further reduction into damage | a copy check | a bar that only some kinds of act can lower | Honkai: Star Rail's Toughness, Weakness Break and Super Break [read: threshold R37, R38]. | threshold-18 |
| a video game (Inscryption) | name | Inscryption | `inscryption` | nothing | [read: comedy R44] the game's title; Leshy is a folk spirit's name and the Stoat a common word, checked by eye | comedy-39 |
| a video game (Inscryption) | look | Inscryption's cabin table | eye: a card table in a dark wooden cabin lit by candles, a game master's eyes glowing in the dark across the table | a table and dealer of the game's own; the Beast's cages are not a cabin | Seen on its six store screenshots, 81% near-black [read: look R18] [counted: look.md's measures]. | look-14 |
| a video game (Inscryption) | mechanic | A camera that turns a beaten being into a card | a copy check | a cage, not a camera, if a caught thing becomes a card | Inscryption's death cards [read: capture R29]. | capture-14 |
| a video game (Inscryption) | mechanic | Inscryption's death card: the loser made into a card with the host's camera | a copy check | nothing | [read: comedy R44] the game's loss; a copy check for any camera that turns a caught thing into a card | comedy-38 |
| a video game (Inscryption) | mechanic | A side deck of free sacrifice cards (Squirrels) drawn instead of the main deck | a copy check | a free resource of the game's own kind, never a second draw pile of fodder to sacrifice | Inscryption's Act I draw: each turn the player draws from the main deck or the side deck of ten Squirrels [read: growth R20]. | growth-10 |
| a video game (Inscryption) | mechanic | Inscryption's Starvation: once the player's deck is empty, a card each turn on the foe's side, each stronger than the last, the later ones tipping the scale | a copy check | a price on a player with nothing left to draw that grows each turn | The game's own countermeasure to soft-locks, a card that cannot be taken in normal play [read: waiting R39]. | waiting-3 |
| a video game (Into the Breach) | creature | The Vek, Into the Breach's enemies | `vek` | a thing of the Site's own | Into the Breach's enemies [read: counts R41]. | counts-10 |
| a video game (Into the Breach) | mechanic | Every enemy attack shown on the tile it will hit, a set number of turns to hold, and a shared Grid Power lost when a building is hit | a copy check | the forecast of the press, said before it and drawn on the things | Into the Breach's mission [read: counts R39, R42, R43]. | counts-9 |
| a video game (Lethal Company) | name | Lethal Company and its sell moon, 71-Gordion | `lethal company`, `71 gordion` | nothing | [read: comedy R39] the game's title and place; "the Company" is a common phrase and is checked by eye | comedy-35 |
| a video game (Lethal Company) | interface | Lethal Company's helmet view | eye: a hand-scrawled scanner overlay and a body outline top left, orange suits, a flashlight beam in dark industrial rooms | the game's own screen furniture | Seen on its six store screenshots [read: look R8, words mine]. | look-18 |
| a video game (Lethal Company) | mechanic | Lethal Company's rising profit quotas every three days until the crew fails | a copy check | nothing | [read: comedy R39] the game's loop | comedy-36 |
| a video game (Library of Ruina) | name | Key Page | `key page`, `key pages` | nothing | Library of Ruina's armour pages from burned books [read: capture R24]. | capture-33 |
| a video game (Library of Ruina) | name | Stagger Resist, Combat Page | `stagger resist`, `combat page`, `combat pages` | nothing | Library of Ruina's terms [read: threshold R34, R35]. | threshold-17 |
| a video game (Library of Ruina) | mechanic | A beaten guest becomes a book, burned for pages; invitations are paid in books | a copy check | a caught thing that becomes something the Beast uses, not a book burned for pages | Library of Ruina's loop [read: capture R24, R25]. | capture-12 |
| a video game (Library of Ruina) | mechanic | A Stagger Resist bar beside health: at zero the guest loses its dice and pages and takes Fatal damage until the Scene ends | a copy check | a second bar whose emptying leaves a thing helpless for a turn | Library of Ruina's Stagger Resist and Staggered [read: threshold R34, R35]. | threshold-16 |
| a video game (Lobotomy Corporation) | mechanic | Work types on contained entities, a counter per entity, meltdown timers, breach and suppression | a copy check | caged things that pay and can breach, without work types, per-entity counters of that kind or meltdown timers | Lobotomy Corporation's management loop [read: capture R21, R22, R23]; its names are the genre unit's. | capture-11 |
| a video game (Luck be a Landlord) | interface | Luck be a Landlord, and its rent counter | `luck be a landlord` | a counter of the game's own | Seen on its five store screenshots; the store calls it a slot-machine deckbuilder about earning rent [read: look R41]. | look-20 |
| a video game (Monster Train) | name | Train Steward, Monster Train's starter unit | `train steward`, `train stewards` | a starter card named in the Beast's own world | The filler unit every Monster Train starter deck holds four of [read: growth R13, R14]. | growth-5 |
| a video game (Monster Train) | mechanic | A train of floors, each with a unit capacity, that enemies climb toward the Pyre on top, whose health is the run's | a copy check | nothing | Monster Train's battle [read: counts R27, R28, R31]. | counts-8 |
| a video game (Monster Train) | mechanic | A difficulty ladder whose ranks grow the starting deck with extra starter copies and an unpurgeable dead card (Covenant ranks, Deadweight) | a copy check | a harder tier the game builds from its own rules, without that ladder's rank-by-rank starter growth | Monster Train's Covenant table adds starter copies at ranks 6, 8, 13 and 15 and Deadweight at 2 and 17 [read: growth R13]. | growth-6 |
| a video game (Monster Train) | mechanic | Monster Train's Relentless boss: once it fights on a floor, combat there runs round after round with no card played until one side is dead, and it cannot be Rooted | a copy check | a boss that cannot be held for long | Every boss of the game has it, and it is what ends each battle [read: waiting R30, R31]. | waiting-8 |
| a video game (Palworld) | name | Pal Sphere | `pal sphere`, `pal spheres` | the Beast's cage | Palworld's capture item [read: capture R3]. | capture-25 |
| a video game (Palworld) | name | Palworld's capture items: Lifmunk Effigies, the Statue of Power and the sphere tiers | `lifmunk`, `lifmunk effigy`, `statue of power`, `mega sphere`, `giga sphere`, `hyper sphere`, `ultra sphere`, `legendary sphere`, `exotic sphere` | nothing | The Capture Power page's sources of capture power [read: threshold R16]. | threshold-8 |
| a video game (Palworld) | mechanic | Throw a sphere at a creature in an open world; caught creatures fight or work at the player's base | a copy check | caught things that serve the Beast in the fight or the run, without a thrown sphere or a base of workers | Palworld's defining loop [read: capture R3, R4]. | capture-3 |
| a video game (Party Animals) | look | Party Animals' plush brawlers | eye: soft plush puppies, kittens and other fuzzy animals brawling with floppy physics | the game's own creatures | Seen on its store screenshots; the store sells fighting friends as fuzzy creatures [read: look R13]. | look-24 |
| a video game (Poppy Playtime) | character | Poppy Playtime, its company and its toys (Huggy Wuggy, Mommy Long Legs, Kissy Missy, the Smiling Critters) | `poppy playtime`, `playtime co`, `huggy wuggy`, `mommy long legs`, `kissy missy`, `smiling critters` | toys of our own; no blue fur giant with a zipper grin | [read: comedy R16] the game's title, company and characters | comedy-8 |
| a video game (Poppy Playtime) | look | Poppy Playtime's two grabber hands | `grabpack` | the Beast's own reach and tools | Seen on its store screenshots; the store names the device the GrabPack [read: look R24]. | look-11 |
| a video game (SCP – Containment Breach) | character | D-9341, the player in SCP – Containment Breach, and its staff Dr. Maynard and Agent Skinner | `d 9341`, `d9341`, `dr maynard`, `agent skinner` | beast's own hero and cast | The game's player character and its invented staff [read: genre R34, R40]. | genre-14 |
| a video game (SCP – Containment Breach) | interface | The S-Nav map device | `s nav` | beast's own map, drawn by the shell | The game's map item and its screens [read: genre R37]. | genre-16 |
| a video game (SCP – Containment Breach) | mechanic | The blink bar: a meter that forces the player to blink while a statue closes in | a copy check | beast's own way of showing a thing that moves when unwatched, if it uses one | The game's central mechanic, built on SCP-173's entry [read: genre R34]. A mechanic row carries no match strings; the bar's names ('blink bar', 'blink meter') are checked by eye [judged]. | genre-15 |
| a video game (SCP – Containment Breach) | mechanic | The ending in which the player's retries are read as an anomaly and the player is to be classed an SCP | a copy check | beast's own reason its runs repeat, if the frame gives one | The Gate A ending's test log [read: genre R40]; a frame that explains retries the same way is a copy [judged]. | genre-19 |
| a video game (SCP – Containment Breach), from SCP-106's procedures | phrase | The femur breaker and SCP-106's recall steps with a young lure subject | `femur breaker` | nothing | A step list that sacrifices 'an individual between the age of 10-25' [read: genre R43]; never a joke or a mechanic in beast (LN12 (4)) [judged]. | genre-18 |
| a video game (SCP-087-B) | name | SCP-087-B, a game-only entry number | `scp 087 b` | an entry of beast's own | The game the same maker made before Containment Breach, named as if it were an entry [read: genre R34]. | genre-20 |
| a video game (SCP: Contain and Extract), announced for 2027 | mechanic | Contain, extract and collect all the SCPs: a creature-collecting extraction shooter in a breached site | a copy check | beast's own cage loop, checked against this one by T3 | The nearest announced game to beast's goal [read: genre R63]. | genre-23 |
| a video game (SCP: Secret Laboratory) | character | C.A.S.S.I.E., the site announcer, and its containment lines | `c a s s i e`, `central autonomic service system`, `awaiting re containment of` | a site announcer of beast's own, with its own name and its own lines | The game's announcer and its lines ('contained successfully', 'Awaiting re-containment of') [read: genre R46]; an announcer named Cassie is a copy too and is checked by eye [judged]. | genre-21 |
| a video game (SCP: Secret Laboratory) | mechanic | Respawn tickets won by escorting captives out | a copy check | beast's own reward for a caught thing | The game's team tickets [read: genre R47]. A mechanic row carries no match strings; 'respawn ticket' is checked by eye [judged]. | genre-22 |
| a video game (Sekiro: Shadows Die Twice) | name | Sekiro, Mikiri Counter, Shinobi Firecracker | `sekiro`, `mikiri counter`, `shinobi firecracker` | nothing | The game's title and two of its posture tools [read: threshold R32]. | threshold-15 |
| a video game (Sekiro: Shadows Die Twice) | mechanic | A posture bar that deflections and hits fill and that recovers faster at high vitality; a foe with no posture left takes a deathblow | a copy check | a second bar that fills from blows and empties again if not kept pressed | Sekiro's posture and its recovery [read: threshold R31]. | threshold-14 |
| a video game (Slay the Spire 2) | name | Slay the Spire 2's Regent and his Star cards and relics | `sovereign blade`, `the sealed throne`, `divine destiny`, `lunar pastry`, `mini regent`, `neutron aegis`, `crescent spear`, `royal gamble` | nothing | The character's own words and the cards and relics section 7 of depth.md reads [read: depth R29, R30, R31]. | depth-8 |
| a video game (Slay the Spire 2) | name | Slay the Spire 2's Necrobinder, Osty, and her Doom cards and relics | `necrobinder`, `osty`, `undying sigil`, `book repair knife`, `reaper form`, `deathbringer`, `blight strike`, `negative pulse` | nothing | The Necrobinder, her companion Osty, and the Doom cards and relics the wiki's data tables list [read: threshold R2, R3]. | threshold-2 |
| a video game (Slay the Spire 2) | mechanic | Stars as Slay the Spire 2 builds them: a second cost on some cards, gained by cards and relics, kept between turns and never refilled by itself | a copy check | a resource the player banks between turns | The Regent's core mechanic, read by depth.md as the pot's nearest kin [read: depth R28, R29, R30]. | depth-7 |
| a video game (Slay the Spire 2) | mechanic | Doom as Slay the Spire 2 builds it: a debuff count that kills a foe at the end of its turn once it reaches the foe's health | a copy check | a count a thing carries toward a bar of its own, judged at one set moment of the turn | The Necrobinder's Doom kills at the end of the foes' turn when it is at or above the foe's HP, with cards that make, scale, convert and cash it in [read: threshold R1, R3]. | threshold-1 |
| a video game (Slay the Spire) | name | Slay the Spire's Poison, Shiv and exhaust card and relic names | `noxious fumes`, `corpse explosion`, `bouncing flask`, `poisoned stab`, `crippling cloud`, `blade dance`, `infinite blades`, `storm of steel`, `a thousand cuts`, `feel no pain`, `dark embrace`, `fiend fire`, `sever soul`, `burning pact`, `snecko skull`, `twisted funnel`, `ninja scroll`, `wrist blade`, `ornamental fan`, `charon's ashes`, `dead branch`, `strange spoon` | nothing | The cards and relics the D1 tables of depth.md read for the three mechanics [read: depth R1, R2, R3]. | depth-4 |
| a video game (Slay the Spire) | name | Ascender's Bane, the curse Slay the Spire adds to every deck from Ascension 10 | `ascender's bane`, `ascenders bane` | a dead card named in the Beast's own world, if a harder tier adds one | The curse's own name, locked behind that game's difficulty ladder [read: growth R4, R5]. | growth-1 |
| a video game (Slay the Spire) | name | Slay the Spire's card-removal relics Empty Cage and Smiling Mask | eye: a trophy named Empty Cage or Smiling Mask, above all one that takes cards out of the deck under that name | a trophy that takes cards out, named in the Beast's own words | Two relics of one game whose names a cage game with a grinning host could take by accident; 'empty cage' and 'smiling mask' are ordinary phrases in prose, so the row is checked by eye [read: growth R6; judged]. | growth-2 |
| a video game (Slay the Spire) | name | Slay the Spire's kill cards and relics: Hand of Greed, Ritual Dagger, Gremlin Horn | `hand of greed`, `ritual dagger`, `gremlin horn` | nothing | Cards and a relic that pay on a foe's death [read: threshold R4, R5]. | threshold-23 |
| a video game (Slay the Spire) | name | Corrupt Heart, Beat of Death, Time Eater | `corrupt heart`, `beat of death`, `time eater` | nothing | The game's last bosses and the power each turn of play pays at one of them [read: waiting R1, R2]. | waiting-9 |
| a video game (Slay the Spire) | creature | Gremlin Nob and Jaw Worm, Act 1 enemies of Slay the Spire | `gremlin nob`, `jaw worm` | a thing of the Site's own | The two foes of the fights read in counts.md section 3 [read: counts R9, R10]. | counts-1 |
| a video game (Slay the Spire) | look | Slay the Spire's Merchant | eye: a masked, blue-skinned merchant in a blue cloak on a rug, with cards, a chest and a knife | a shop of our own | [read: comedy R50] the Merchant's description | comedy-41 |
| a video game (Slay the Spire) | interface | The intent icons: a weapon over each enemy that grows from a small sword to a scythe with the damage, with its number and hits | eye: a sword, scimitar, cleaver, axe or scythe over a foe's head with a damage number and a hit count | the game's own intent glyph and number, in its own drawing | The intent's icons and their ranges [read: counts R11, R16]. | counts-2 |
| a video game (Slay the Spire) | interface | Poison drawn as a green length at the end of a creature's health bar, the health its next tick takes | eye: a red health bar whose last stretch turns green by the poison's amount | a forecast drawn into the thing's own bar in the game's own colours and marks | The decompiled health bar [read: counts R3]. | counts-3 |
| a video game (Slay the Spire) | mechanic | A turn of energy spent on cards against the enemies' shown intents | a copy check | a turn whose main decision is about the cage, not energy against intents | The standing check against the reference game's turn [read: docs/yard/delve/research/deckbuilders.md §1]. | capture-21 |
| a video game (Slay the Spire) | mechanic | Poison as Slay the Spire builds it: a stack on a foe that costs it that much health each turn and falls by 1, doubled or tripled by Catalyst, with one more per application from Snecko Skull | a copy check | harm over time on a foe that wears off a little each turn, as any game's damage over time | The Silent's core mechanic, the owner's first example (LN177) [read: depth R1, R4, R7, R8]. | depth-1 |
| a video game (Slay the Spire) | mechanic | Shivs: free Attack tokens that other cards add to the hand, read by every card that counts cards or Attacks played | a copy check | a token card made by another card | The Silent's second core mechanic, the owner's second example (LN177) [read: depth R1, R5]. | depth-2 |
| a video game (Slay the Spire) | mechanic | Exhaust as a keyword price that ordinary cards pay, with pay-offs for each card exhausted (Feel No Pain, Dark Embrace, Dead Branch) | a copy check | a card that leaves the fight once it is played | The Ironclad's core mechanic, the owner's third example (LN177) [read: depth R2, R6, R11]. | depth-3 |
| a video game (Slay the Spire) | mechanic | Skip a card reward and gain 2 Max HP instead (Singing Bowl) | a copy check | a skipped reward that pays in the game's own currency, by a rule of its own | One relic's defining rule; a later stage answering whether a skip should pay could copy it whole [read: growth R6; judged]. | growth-3 |
| a video game (Slay the Spire) | mechanic | Slay the Spire's last bosses against loops: a boss that ends the player's turn every twelve cards, and one that deals damage for each card played and loses no more than a set amount a turn | a copy check | a last fight that makes an endless turn cost | Time Warp, Beat of Death and Invincible are the reference game's answers to a deck that plays without end [read: waiting R1, R2]. | waiting-10 |
| a video game (Spooky's Jump Scare Mansion) | character | Spooky's Jump Scare Mansion and its little ghost host | `spooky's jump scare mansion` | the game's own host | Seen on its store screenshots; the store sells "1000 rooms of cute terror" [read: look R25]. | look-12 |
| a video game (Spooky's Jump Scare Mansion) | interface | Spooky's Jump Scare Mansion's room counter | eye: ROOM: and a number in yellow capitals in the top right, with pink and teal bars top left | a counter of the game's own lettering and place | Seen on all six of its store screenshots [read: look R25]. | look-13 |
| a video game (Undertale) | interface | The fight, act, item and spare command menu | `fight act item mercy` | the shell's own action bar | Undertale's battle menu [read: capture R16]; the button word 'mercy' is my reading [judged]. | capture-31 |
| a video game (Undertale) | mechanic | Act until a monster can be spared, from a menu of fight, act, item and spare | a copy check | an enemy-specific condition that opens the cage, without a spare command | Undertale's defining non-kill ending [read: capture R16]. | capture-8 |
| a video game (Wildfrost) | name | The Wave Bell and the Redraw Bell | `wave bell`, `redraw bell` | a count of turns in the game's own words | The two bells beside Wildfrost's field [read: counts R23, R24]. | counts-5 |
| a video game (Wildfrost) | name | Wildfrost's Snow cards, charms and tribe names | `snowdwellers`, `snowdweller`, `snowdwell`, `snoffel`, `snobble`, `snoof`, `snowcake`, `stormbear spirit`, `kobonker`, `pengu charm`, `snowball charm`, `resist snow`, `snow stick` | nothing | The cards, charms and words section 6 of depth.md reads [read: depth R18, R19, R20, R21]. | depth-6 |
| a video game (Wildfrost) | name | Wildfrost's starter cards and card-eater: Scrappy Sword, Woodhead, the Muncher (Monchi) | `scrappy sword`, `woodhead`, `monchi` | starter cards and a card-taker named in the Beast's own world | Card and character names of one game's starter and its card-removal event [read: growth R15, R16]. | growth-7 |
| a video game (Wildfrost) | mechanic | Wildfrost's counter: a countdown on every unit that fires its action at zero and resets, stopped by Snow | a copy check | a thing held behind the door loses its move | The counter and Snow, the stall nearest a held door [read: counts R18, R19]. | counts-4 |
| a video game (Wildfrost) | mechanic | Snow on a counter, as Wildfrost builds it: a count on a unit that stops its counter and its reactions and falls by 1 a turn, with Resist Snow holding the strongest foes to one Snow at a time | a copy check | a status that makes a foe lose its next move | The stall depth.md reads as the held door's nearest kin [read: depth R18, R19]. | depth-5 |
| a video game (Wildfrost) | mechanic | A creature met on the map that eats up to two cards from the deck for good (the Muncher) | a copy check | a take-out the game builds from its own world and rules, never a card-eating creature met on the map | Wildfrost's map event that removes cards; in a game of monsters it could be copied whole [read: growth R15; judged]. | growth-8 |
| a video game series (Fallout) | character | Vault Boy and Vault-Tec | `vault boy`, `vault tec`, `pip boy` | a mascot of our own; no thumbs-up boy | [read: comedy R18] the mascot, his company and his look | comedy-10 |
| a video game series (Lobotomy Corporation, Library of Ruina, Limbus Company) | name | Lobotomy Corporation, L Corp, the City and its Wings | `lobotomy corporation`, `l corp` | beast's own company or site | The series' company and world [read: genre R50]. | genre-8 |
| a video game series (Lobotomy Corporation, Library of Ruina, Limbus Company) | name | Abnormalities, Enkephalin, PE-Boxes and NE-Boxes, E.G.O. gear, the Qliphoth gauge and meltdowns | `qliphoth`, `enkephalin`, `pe box`, `ne box`, `e g o gear` | anomaly; beast's own resource and counter names | The game's names for its monsters, energy, boxes, gear and breach gauge [read: genre R50, R51]; 'abnormality' is a common word and is checked by eye [judged]. | genre-9 |
| a video game series (Lobotomy Corporation, Library of Ruina, Limbus Company) | name | The risk ladder ZAYIN, TETH, HE, WAW, ALEPH, with its colours | `zayin`, `teth` | the SCP object classes, credited, or a ladder of beast's own | The game's five-step risk names, taken from Hebrew letters [read: genre R52]; HE, WAW and ALEPH are short or common and are checked by eye [judged]. | genre-10 |
| a video game series (Lobotomy Corporation, Library of Ruina, Limbus Company) | character | The Sephirot department heads, Angela the assistant, Cogito, the Ordeals | `sephirah`, `sephirot` | beast's own cast and staff | The game's department heads and recurring names [read: genre R50, R53]; Sephirot is also a real religious term, and LN12 (4) keeps real religion out of the jokes [judged]. | genre-11 |
| a video game series (Lobotomy Corporation, Library of Ruina, Limbus Company) | creature | Lobotomy Corporation's Abnormality names | `queen of hatred`, `mountain of smiling bodies`, `apocalypse bird`, `little red riding hooded mercenary`, `big and will be bad wolf`, `happy teddy` | beast's own enemies | Named Abnormalities in the game [read: genre R50, R53]. | genre-12 |
| a video game series (Lobotomy Corporation, Library of Ruina, Limbus Company) | look | Lobotomy Corporation's cut-away facility | eye: a facility cut away into rooms on black, each department framed in its own neon colour, yellow hazard-striped management panels, anime portraits, a DAY counter | the game's own facility map; containment rooms drawn in the game's own manner | Seen on its six store screenshots [read: look R5, words mine]. | look-16 |
| a video game series (Lobotomy Corporation, Library of Ruina, Limbus Company) | mechanic | Lobotomy Corporation's loop: work on a contained monster for energy, a shared gauge that sets breach timers | a copy check | beast's own cage loop, checked against this one by T3 | The game's defining loop: four kinds of work, a daily quota, a gauge that times breaches, monsters that cannot die and are only suppressed [read: genre R50, R51, R53]. | genre-13 |
| a video game series (Luigi's Mansion), Nintendo | name | Poltergust, Strobulb, Game Boy Horror | `poltergust`, `strobulb`, `game boy horror` | the Beast's own gear | The series' ghost-catching tools [read: capture R12, R13]. | capture-28 |
| a video game series (Luigi's Mansion), Nintendo | character | Professor E. Gadd | `e gadd`, `elvin gadd` | nothing | The inventor of the series' ghost-catching tools [read: capture R12, R13]. | capture-29 |
| a video game series (Luigi's Mansion), Nintendo | mechanic | Stun a ghost with a light, then a vacuum tug-of-war that drains its hit points | a copy check | a hold whose strength reads as time, without a light-then-vacuum order | Luigi's Mansion's defining catch [read: capture R12, R13]. | capture-6 |
| a video game series (Monster Hunter) | name | Tranq Bomb | `tranq bomb`, `tranq bombs` | nothing | Monster Hunter's capture item [read: capture R8]. | capture-27 |
| a video game series (Monster Hunter) | mechanic | Weaken a monster, trap it, then tranquilize it; one trap on the field | a copy check | a hold that needs the target weakened first, without the trap-then-sedative order | Monster Hunter's capture [read: capture R8, R9]. | capture-5 |
| a video game series (Monster Hunter) | mechanic | A hidden status buildup on a monster whose threshold rises, and whose effect shortens, each time the status lands | a copy check | a bar that is set higher after each time it is met | Monster Hunter raises a status threshold and shortens its duration after each time it lands [read: threshold R11, R12]. | threshold-5 |
| a video game series (Persona) | name | Persona 5, the Phantom Thieves, All-out Attack, Baton Pass | `persona 5`, `phantom thieves`, `all out attack`, `baton pass` | nothing | The game's title, its party and its battle terms [read: threshold R17, R19]. | threshold-10 |
| a video game series (Persona) | mechanic | Knock every foe down with weaknesses and critical hits, then hold them up: an all-out attack, a talk for a mask, money or an item, or break formation | a copy check | a moment when every thing in the room is cornered, offering more than one way to end the fight | Persona 5's Down, One More and Hold Up, and its three options [read: threshold R17, R18, R19, R20]. | threshold-9 |
| a video game series (Pokémon), Nintendo and The Pokémon Company | name | Poké Ball, Master Ball, Ultra Ball | `poke ball`, `pokeball`, `master ball`, `ultra ball` | the Beast's cage | The series' capture items [read: capture R1, R2]. | capture-22 |
| a video game series (Pokémon), Nintendo and The Pokémon Company | name | Pokémon's ball kinds and False Swipe | `great ball`, `quick ball`, `timer ball`, `dusk ball`, `dream ball`, `repeat ball`, `net ball`, `nest ball`, `heal ball`, `luxury ball`, `premier ball`, `false swipe` | nothing | The ball kinds of Bulbapedia's table and the move that leaves 1 HP [read: threshold R14, R15]. | threshold-6 |
| a video game series (Pokémon), Nintendo and The Pokémon Company | brand | Pokémon and Pokédex | `pokemon`, `pokedex` | nothing | The series' name and its catalogue of caught species [read: capture R2]. | capture-23 |
| a video game series (Pokémon), Nintendo and The Pokémon Company | phrase | Gotta catch 'em all | `gotta catch em all`, `gotta catch them all` | nothing | The series' English slogan [read: capture R41]. | capture-24 |
| a video game series (Pokémon), Nintendo and The Pokémon Company | mechanic | Weaken a wild creature, throw a ball at it, watch the ball shake before it holds or breaks; a party of six | a copy check | a cage made in the fight from the player's own cards, whose hold is shown as the cage's own beat | The series' defining catch: odds rise as the target weakens, the ball shakes before it breaks free, and the party holds six [read: capture R1, R2]. | capture-1 |
| a video game series (Pokémon), Nintendo and The Pokémon Company | mechanic | Catching a creature by throwing an item at it in an open game world | a copy check | a cage played as a card in a turn-based fight | Nintendo and The Pokémon Company sued Palworld's maker over patents on a mechanic like catching Pokémon in a virtual field, and the maker patched its game [read: capture R3]. | capture-2 |
| a video game series (Pokémon), Nintendo and The Pokémon Company | mechanic | A move that cannot make the target faint, leaving it at 1 HP so it can be caught | a copy check | a scare that stops at a thing's bar and never pushes past it | False Swipe and Hold Back leave the target at 1 HP [read: threshold R15]. | threshold-7 |
| a video game series (Portal) | character | GLaDOS, Aperture Science and the Weighted Companion Cube | `glados`, `aperture science`, `weighted companion cube`, `companion cube`, `enrichment center` | a host of our own; the Beast is the bright voice | [read: comedy R19, comedy R20] the games' AI, company and props | comedy-11 |
| a video game series (Portal) | look | Portal's test chambers | eye: white square wall panels in a ruined test facility, a blue and an orange portal oval, a round robot core with one glowing blue eye | test rooms and machines of the game's own design | Seen on its six store screenshots [read: look R7, words mine]. | look-17 |
| a video game series (Portal) | phrase | "The cake is a lie" | `the cake is a lie` | a promised prize of our own | [read: comedy R19] graffiti in the game, now a meme | comedy-12 |
| a video game series (Portal) | phrase | "Assume the party escort submission position" | `party escort submission position`, `party escort bot` | nothing | [read: comedy R19, comedy R20] the line the writers drafted for the polite AI | comedy-13 |
| a video game series (Shin Megami Tensei) | name | Demon Compendium | `demon compendium` | nothing | The series' record of recruited demons [read: capture R17]. | capture-32 |
| a video game series (Shin Megami Tensei) | mechanic | Negotiate with a demon by its personality, pay its demands, then fuse demons into new ones | a copy check | a cage with a price the player can refuse, without talk menus or fusion | The series' negotiation and fusion [read: capture R17, R18]. | capture-9 |
| a video game series (The Jackbox Party Pack) | name | The Jackbox Party Pack and its games: Trivia Murder Party, Quiplash, Guesspionage, Tee K.O., Fakin' It | `jackbox`, `trivia murder party`, `quiplash`, `guesspionage`, `tee k.o.`, `fakin' it` | the game's own show and rounds; a deadly quiz show is a format, its name is not | The store lists the five games and calls Trivia Murder Party a deadly quiz show [read: look R14]. | look-22 |
| a video game series (The Legend of Zelda) | phrase | "It's dangerous to go alone!" | `it's dangerous to go alone` | nothing | [read: comedy R50] the line the Merchant twists, credited there to Zelda | comedy-42 |
| a video platform: YouTube (Google) | name | YouTube and YouTube Shorts | `youtube`, `youtube shorts` | 'the channel' or 'the feed' in the game's own words; no real platform's name | The platform he posts on, owned by Google [read: format R40]. | format-19 |
| a video platform: YouTube (Google) | logo | YouTube's logo | eye: a red rounded rectangle with a white play triangle | the game's own frame; a play triangle alone is generic, never inside a red rounded rectangle | The platform's mark [read: format R40]. | format-20 |
| a video platform: YouTube (Google) | logo | The Creator Awards (Play Buttons): silver, gold, diamond, custom and red diamond plaques | `silver play button`, `gold play button`, `diamond play button`, `red diamond play button`, `creator award`, `creator awards` | a trophy of the game's own design | Plaques issued by the platform by subscriber tier [read: format R39]. | format-21 |
| a video platform: YouTube (Google) | interface | The platform's player and channel page | eye: a red progress bar and scrubber, a subscribe button with a bell, like and dislike thumbs, a views-and-age line under the title | the game's counters drawn as things in the scene: a wall tally, a money pile, an alarm clock (format 4.2) | The platform's own interface; a screen that copies it reads as the platform [read: format R40] [judged]. | format-22 |
| a web series (Don't Hug Me I'm Scared) | name | Don't Hug Me I'm Scared | `don't hug me i'm scared`, `dhmis` | a children's-show parody of our own, if any | [read: comedy R11] the series' title | comedy-1 |
| a web series (Don't Hug Me I'm Scared) | look | Don't Hug Me I'm Scared's puppet trio and its teaching songs that turn to horror | eye: felt puppets (a yellow boy with blue hair, a green duck in tweed, a red figure with a mop head) in a bright children's set, taught by a singing object | our own characters; no felt-puppet trio and no singing teacher object | [read: comedy R11] the series' premise and characters | comedy-2 |
| a web series (Happy Tree Friends) | name | Happy Tree Friends | `happy tree friends` | nothing | [read: comedy R14] the series' title | comedy-5 |
| a YARD game: Her Mark, the first game (id four-dollars) | name | Her Mark (the first game's title) and Four Dollars (its working title and id) | eye | beast's own title | Both titles are common phrases, so a reader checks them, not a text match [judged]; the title and id are the first game's [read: binds R12]. | house-1 |
| a YARD game: Her Mark, the first game (id four-dollars) | name | The Fence and Study as the shop and the upgrade | eye | beast's own words for the shop and the upgrade | The first game's names for two chassis services [read: binds R8]. Both are plain words, so a reader checks them [judged]. | house-8 |
| a YARD game: Her Mark, the first game (id four-dollars) | name | Grit, Exposed, Shaken and Bleeding as a set of status names | eye | beast's own status table, stated in its pack | The first game's four names are core's classic table, which beast's scaffold pack plays today [read: binds R24, R23]. Each is a plain word, so a reader checks the set [judged]. | house-9 |
| a YARD game: Her Mark, the first game (id four-dollars) | character | Augie Sloane, the ex-cop detective | `augie sloane`, `augie` | beast's own hero, the Beast | The first game's player character [read: binds R11 §4]. | house-2 |
| a YARD game: Her Mark, the first game (id four-dollars) | character | Dot Pruitt and Ida Pruitt, the girl sold on account and her mother | `dot pruitt`, `ida pruitt` | beast's own cast | The first game's recurring cast and its hook [read: binds R11 §2, §4]. | house-3 |
| a YARD game: Her Mark, the first game (id four-dollars) | character | Alderman Corwin Ashworth, the villain in gray gloves | `corwin ashworth`, `ashworth`, `gray gloves`, `grey gloves` | beast's own villain and his own sign | The first game's villain behind its three acts, and the gloves that mark him [read: binds R11 §2.3, §4]. | house-4 |
| a YARD game: Her Mark, the first game (id four-dollars) | character | Silas Fenn, the Ragman, and Mayor Ambrose Hale, the first two bosses | `silas fenn`, `ambrose hale`, `mayor hale` | beast's own bosses | Act 1's and Act 2's bosses [read: binds R11 §4]. "The Ragman" alone is an old trade's name, so it has no match string [judged]. | house-5 |
| a YARD game: Her Mark, the first game (id four-dollars) | place | Harrow, the city, 1931 | `harrow` | beast's own place | The first game's city [read: binds R12]. | house-6 |
| a YARD game: Her Mark, the first game (id four-dollars) | place | The Ledger Cage: Dot kept in the Ragman's wire cage in his loft | `ledger cage` | beast's cages, which the hero fills rather than a villain | A cage that holds the hero's charge is the first game's Act 1 boss room [read: binds R11 §5.1, §6.1]. | house-7 |
| a YARD game: Her Mark, the first game (id four-dollars) | mechanic | Cards spent for symbols that fill a case's steps in order (play or spend, Hunch, the Floor, Paired) | a copy check | beast's own defining mechanic | The first game's defining mechanic, the case track [read: binds R8 §2b, §4]. | house-10 |
| a YARD game: Her Mark, the first game (id four-dollars) | mechanic | Drunk: a drink now, its cost paid on a later turn, refused at the cap | a copy check | beast's own risk module, if any | The first game's risk module [read: binds R8 §2a L62, §4; binds R10]. | house-11 |
| a YARD game: The Buried Sun, the second game (id delve) | name | The Buried Sun (the second game's title) | `buried sun` | beast's own title | The second game's title and hook [read: binds R13]. | house-12 |
| a YARD game: The Buried Sun, the second game (id delve) | name | The second game's materials and built things: bluesilver, roots-metal, Lampstone, Cairn, Drystone Wall, the pieces of the morning | `bluesilver`, `roots metal`, `lampstone`, `drystone wall`, `piece of the morning` | beast's own materials and things | The second game's tiers, built things and collectible [read: binds R16, R15]. | house-19 |
| a YARD game: The Buried Sun, the second game (id delve) | character | Wren, the hero who digs the sun back up | eye | the Beast | The second game's player character [read: binds R14]. "Wren" is also a bird, so a reader checks it [judged]. | house-13 |
| a YARD game: The Buried Sun, the second game (id delve) | character | Aldous Stowe, the villain who walls the sun in | `aldous stowe`, `stowe` | beast's own villain | The second game's villain and last boss [read: binds R14]. | house-14 |
| a YARD game: The Buried Sun, the second game (id delve) | character | The second game's recurring cast: Amos Brack the winder, Pip Brack, Agnes Keld the smith, Gideon Marl the surveyor, and Hester, Tansy and Maren | `amos brack`, `pip brack`, `agnes keld`, `gideon marl` | beast's own cast | The second game's cast [read: binds R14]. Hester, Tansy and Maren are common names, so a reader checks them [judged]. | house-15 |
| a YARD game: The Buried Sun, the second game (id delve) | creature | The Great Tor and the second game's foes: Salt-Eel, Starving Wolf, Woken Bear, Risen Stone, Road-Crawler, Coiled Shell-Beast, Heat-Hungry, Noonman, Stair Watch, the Thaw | `great tor`, `salt eel`, `starving wolf`, `woken bear`, `risen stone`, `road crawler`, `coiled shell beast`, `heat hungry`, `noonman` | beast's own creatures | The second game's foes [read: binds R16]. | house-16 |
| a YARD game: The Buried Sun, the second game (id delve) | creature | Cage-Tender, and The Cage: Stowe's made things that wall the sun in, and the act 3 room where the sun looks out through bars | `cage tender` | beast's own keepers and cages, named for beast | The second game's villain cages the light, and its foe that tends the cage is spent [read: binds R14, R16]. | house-17 |
| a YARD game: The Buried Sun, the second game (id delve) | place | The Fell, the Salt, the Noon Hall, and the Hanging House on its chain | `noon hall`, `hanging house` | beast's own places | The second game's three places and its home [read: binds R14, R15]. "The Fell" and "the Salt" are plain words, so a reader checks them [judged]. | house-18 |
| a YARD game: The Buried Sun, the second game (id delve) | mechanic | The course: cards laid on a row of blocks, fired left to right at the Work, a card's width its only cost | a copy check | beast's own defining mechanic; a row of cage slots fired in order is this one renamed | The second game's defining module [read: binds R15 promises 1, 2, 5]. | house-20 |
| a YARD game: The Buried Sun, the second game (id delve) | mechanic | Noise: a Work's sound told now, an arrival around a turn later that acts a turn after it comes | a copy check | beast's own risk module, if any | The second game's risk module [read: binds R15 promises 8 to 11]. | house-21 |
| a YARD game: The Buried Sun, the second game (id delve) | mechanic | Walls that take hits before the hero, and the forge that raises a card a tier for ore | a copy check | beast's own structures and its own raise between fights | Two of the second game's growth systems [read: binds R15 promises 6, 18, 23]. | house-22 |
| Amjedha95 | look | ur.jpg, a picture on the SCP Wiki's page goldbaker-reinz-hub | eye: the picture ur.jpg as the page goldbaker-reinz-hub shows or showed it; checked by eye | a picture the game draws new | [read: licence R21] CC-BY-SA 4.0: not free under the game's licence | licence-30 |
| an arcade game (Smash TV) | phrase | Smash TV's host lines | `total carnage i love it`, `big money big prizes i love it` | nothing | [read: comedy R21] the host's interjections | comedy-14 |
| an online story (Candle Cove) | name | Candle Cove and its villain, the Skin-Taker | `candle cove`, `skin taker` | a remembered show of our own, if any | [read: comedy R13] the story's title and villain | comedy-4 |
| C0S0 | look | madao-1.png, a picture on the SCP Wiki's page groups-of-interest | eye: the picture madao-1.png as the page groups-of-interest shows or showed it; checked by eye | a picture the game draws new | [read: licence R21] CC BY-SA 4.0: not free under the game's licence | licence-24 |
| Duisenberg | look | handshake2.jpg, a picture on the SCP Wiki's page goldbaker-reinz-hub | eye: the picture handshake2.jpg as the page goldbaker-reinz-hub shows or showed it; checked by eye | a picture the game draws new | [read: licence R21] CC-BY-SA 4.0: not free under the game's licence | licence-29 |
| fundraisers of the real man and another creator (Team Trees, Team Seas, Team Water) | name | Team Trees, Team Seas and Team Water, his fundraisers with Mark Rober | `team trees`, `teamtrees`, `team seas`, `teamseas`, `team water`, `teamwater` | nothing | Fundraisers he co-founded [read: format R1]. | format-14 |
| Heck_Tech | look | Febris Pharmaceuticals, a picture on the SCP Wiki's page febris-hub | eye: the picture Febris Pharmaceuticals as the page febris-hub shows or showed it; checked by eye | a picture the game draws new | [read: licence R21] CC BY-SA 4.0: not free under the game's licence | licence-27 |
| Image Nation US Feeder, LLC (a United States application of 2026-07-22) and the film V/H/S: SCP | brand | V/H/SCP and V/H/S: SCP | `v h scp`, `v h s scp` | nothing | [read: licence R15, R4, R5] the film's mark and title | licence-10 |
| Internet Money, LLC (a United States trade mark for fiction podcasts and animated videos, registered 2021-12-07) | brand | DR. SCP | `dr scp` | nothing | [read: licence R15] a live registration in class 41 | licence-8 |
| Internet Money, LLC (a United States trade mark for fiction podcasts and animated videos, registered 2023-07-25) | brand | THE SCP EXPERIENCE | `the scp experience` | nothing | [read: licence R15] a live registration in class 41, and a second filing of 2026-05-26 | licence-9 |
| its holder, not named on the page | look | tieman_poster.png, a picture on the SCP Wiki's page the-alcur-hospital-hub | eye: the picture tieman_poster.png as the page the-alcur-hospital-hub shows or showed it; checked by eye | a picture the game draws new | [read: licence R21] CC BY SA 4.0: not free under the game's licence | licence-25 |
| Kilerpoyo | look | Valravn Corporation Rune Black, a picture on the SCP Wiki's page valravn-corporation-hub | eye: the picture Valravn Corporation Rune Black as the page valravn-corporation-hub shows or showed it; checked by eye | a picture the game draws new | [read: licence R21] Creative Commons Attribution-Share Alike 4.0 International: not free under the game's licence | licence-33 |
| Noah Wulf | look | america.jpg, a picture on the SCP Wiki's page goldbaker-reinz-hub | eye: the picture america.jpg as the page goldbaker-reinz-hub shows or showed it; checked by eye | a picture the game draws new | [read: licence R21] CC-BY-SA 4.0: not free under the game's licence | licence-31 |
| Philip Ob Rey | look | scp_number.jpg, a picture on the SCP Wiki's page scp-2521 | eye: the picture scp_number.jpg as the page scp-2521 shows or showed it; checked by eye | a picture the game draws new | [read: licence R21] Copyrighted (Used with permission): not free under the game's licence | licence-23 |
| Poznaniak | look | Zakon_Kawalerów_Mieczowych_COA, a picture on the SCP Wiki's page goc-hub-page | eye: the picture Zakon_Kawalerów_Mieczowych_COA as the page goc-hub-page shows or showed it; checked by eye | a picture the game draws new | [read: licence R21] CC BY-SA 4.0: not free under the game's licence | licence-28 |
| real companies (a modelling-clay brand and a sweets brand) | brand | Play-Doh and Necco, named in SCP-999 | `play doh`, `necco` | modelling clay; candy wafers | Real brands in the entry's text [read: genre R16]; LN12 (1) bars real product names. | genre-29 |
| real people and events: not a target (LN12 (4)) | phrase | The Beast Games contestants' lawsuit and the conditions on its set (2024) | `beast games lawsuit` | nothing | Read to be avoided, not retold [read: format R1, R2]. | format-42 |
| real people and events: not a target (LN12 (4)) | phrase | The former employees' workplace accounts and the 2026 lawsuit by a former employee | eye | nothing | Read to be avoided, not retold [read: format R1]. | format-43 |
| real people and events: not a target (LN12 (4)) | phrase | The Titan submersible implosion (2023) | `titan submersible`, `oceangate` | nothing | A real tragedy he was invited to and declined [read: format R1]. | format-44 |
| real people and events: not a target (LN12 (4)) | phrase | The medical and aid videos and the people in them | eye | nothing | People who are blind, deaf or unable to walk, and communities given wells and shoes, are real people [read: format R1]. | format-45 |
| real people and events: not a target (LN12 (4)) | phrase | The dispute over filming at Chichén Itzá (2025) | `chichen itza` | nothing | Read to be avoided, not retold [read: format R1]. | format-46 |
| real people and events: not a target (LN12 (4)) | phrase | The death of the ages video's oldest contestant (2025) | `jake larson` | nothing | A real person's death [read: format R11]. | format-47 |
| real people and events: not a target (LN12 (4)) | phrase | Squid Game: The Challenge contestants' complaints of cold and rigging | eye | nothing | Real contestants [read: format R42]. | format-48 |
| real people and events: not a target (LN12 (4)) | phrase | The reports of mould and lead in Lunchly kits | eye | nothing | Read to be avoided, not retold [read: format R6]. | format-49 |
| real people and events: not a target (LN12 (4)) | phrase | Fans' losses in a cryptocurrency venture he endorsed (2021) | eye | nothing | Real people's losses [read: format R1]. | format-50 |
| real people and events: not a target (LN12 (4)) | phrase | The lawsuit over the MrLean name by a late rapper's manager (2026) | `lucas coly` | nothing | A real person who has died [read: format R1]. | format-51 |
| real people: the channel's recurring cast and business people | person | His recurring cast and business people, all real: Chandler Hallow, Karl Jacobs, Nolan Hansen, Tareq Salameh, Mack Hopkins, Ava Kris Tyson, Garrett Ronalds, Jake Franklin, Jeffrey Housenbold, Reed Duchscher, Darren Margolias, Thea Booysen, Mark Rober | `chandler hallow`, `karl jacobs`, `nolan hansen`, `tareq salameh`, `mack hopkins`, `ava kris tyson`, `kris tyson`, `garrett ronalds`, `jake franklin`, `jeffrey housenbold`, `reed duchscher`, `darren margolias`, `thea booysen`, `mark rober` | the game's own crew characters, modeled on no real cast member, and no running gag about a real person | The crew, co-hosts and business people named in [read: format R1, R2, R3, R4]; LN12 (4) bars real people as targets [read: late notes LN12]. | format-18 |
| Ryan Van Dongen | look | resized.jpg, a picture on the SCP Wiki's page scp-3199 | eye: the picture resized.jpg as the page scp-3199 shows or showed it; checked by eye | a picture the game draws new | [read: licence R21] Copyrighted (Used with permission): not free under the game's licence | licence-22 |
| SL MacGregor and Alester Crowley | look | 72 Goeta sigils, a picture on the SCP Wiki's page daevite-hub | eye: the picture 72 Goeta sigils as the page daevite-hub shows or showed it; checked by eye | a picture the game draws new | [read: licence R21] CC BY-SA 4.0: not free under the game's licence | licence-26 |
| the real man's companies (Beast Industries and its ventures) | name | His channels: MrBeast Gaming, Beast Reacts (formerly BeastHacks), MrBeast 2 (formerly MrBeast Shorts), Beast Philanthropy, Beast Animations | `mrbeast gaming`, `beast reacts`, `beasthacks`, `mrbeast 2`, `mrbeast shorts`, `beast philanthropy`, `beast animations` | the Beast's own show, unnamed or named in the game's words; no 'Beast' plus a common noun (decision D5) | Companion channels named in [read: format R1]; Beast Animations has its own page on the fan wiki [read: format R57]; Beast Philanthropy is managed by Beast Industries [read: format R3]. | format-5 |
| the real man's companies (Beast Industries and its ventures) | place | Beast Land, a temporary theme park in Riyadh (2025) | `beast land`, `beastland` | a park or fairground the game names in its own words, not 'Beast' plus a noun (decision D5) | His theme park, with rides drawn from the channel's videos [read: format R1]. | format-11 |
| the real man's companies (Beast Industries and its ventures) | brand | Beast Industries, his holding company | `beast industries` | nothing | The holding company for his media, snacks, fintech and nonprofit [read: format R3]. | format-6 |
| the real man's companies (Beast Industries and its ventures) | brand | Feastables and the MrBeast Bar | `feastables`, `mrbeast bar` | a chocolate bar with no brand, or one the game invents | His snack company and its first bar line [read: format R1, R5]. | format-7 |
| the real man's companies (Beast Industries and its ventures) | brand | MrBeast Burger | `mrbeast burger` | a burger joint the game invents | His virtual restaurant brand, licensed to kitchens through Virtual Dining Concepts [read: format R1, R7]. | format-8 |
| the real man's companies (Beast Industries and its ventures) | brand | MrBeast Lab, a toy line | `mrbeast lab` | nothing | Listed among his ventures [read: format R4]. | format-10 |
| the real man's companies (Beast Industries and its ventures) | brand | Step and Vyro, his fintech and marketing companies | `vyro` | nothing | Subsidiaries of Beast Industries; 'step' is too common a word to match, so it is checked by eye [read: format R3] [judged]. | format-13 |
| the real man's companies (Beast Industries and its ventures) | look | The channel's look: its own thumbnails and titles | eye: a thumbnail with the real host's face in bright, simple light, often shown in the captive's place | the Beast's own portrait in the format's pose (in the cell, a late day number on the wall) is the game's joke on the format; no copy of a real thumbnail or title card | The pose is the format's and anyone's; the pictures are his [counted: format 2.4] [judged]. | format-17 |
| the SCP Wiki (CC BY-SA 3.0) | character | SCP-231, Special Personnel Requirements | `scp 231` | nothing | [judged] not used: its subject is the ritual abuse of a child, which no comic line can touch without laughing at a kind of victim (LN11, LN12 (4)) | licence-5 |
| the SCP Wiki (CC BY-SA 3.0); a picture on its page is not under the licence | name | SCP-3199 (Humans, Refuted) | `scp 3199` | nothing | [read: licence R21] entries.json marks it not used: resized.jpg, Copyrighted (Used with permission) | licence-12 |
| the SCP Wiki (CC BY-SA 3.0); a picture on its page is not under the licence | name | ●●\|●●●●●\|●●\|● | `scp 2521` | nothing | [read: licence R21] entries.json marks it not used: scp_number.jpg, Copyrighted (Used with permission) | licence-13 |
| the SCP Wiki (CC BY-SA 3.0); a picture on its page is not under the licence | name | Groups Of Interest | eye | the group as a general idea, credited to the wiki; not this page's text or pictures | [read: licence R21] entries.json marks it not used: madao-1.png, CC BY-SA 4.0 | licence-14 |
| the SCP Wiki (CC BY-SA 3.0); a picture on its page is not under the licence | name | The Alcur Hospital Hub | eye | the group as a general idea, credited to the wiki; not this page's text or pictures | [read: licence R21] entries.json marks it not used: tieman_poster.png, CC BY SA 4.0 | licence-15 |
| the SCP Wiki (CC BY-SA 3.0); a picture on its page is not under the licence | name | Daevite Hub | eye | the group as a general idea, credited to the wiki; not this page's text or pictures | [read: licence R21] entries.json marks it not used: 72 Goeta sigils, CC BY-SA 4.0 | licence-16 |
| the SCP Wiki (CC BY-SA 3.0); a picture on its page is not under the licence | name | Febris Pharmaceuticals Hub | eye | the group as a general idea, credited to the wiki; not this page's text or pictures | [read: licence R21] entries.json marks it not used: Febris Pharmaceuticals, CC BY-SA 4.0 | licence-17 |
| the SCP Wiki (CC BY-SA 3.0); a picture on its page is not under the licence | name | Global Occult Coalition Casefiles | eye | the group as a general idea, credited to the wiki; not this page's text or pictures | [read: licence R21] entries.json marks it not used: Zakon_Kawalerów_Mieczowych_COA, CC BY-SA 4.0 | licence-18 |
| the SCP Wiki (CC BY-SA 3.0); a picture on its page is not under the licence | name | Goldbaker-Reinz Hub | eye | the group as a general idea, credited to the wiki; not this page's text or pictures | [read: licence R21] entries.json marks it not used: handshake2.jpg, CC-BY-SA 4.0; ur.jpg, CC-BY-SA 4.0; america.jpg, CC-BY-SA 4.0 | licence-19 |
| the SCP Wiki (CC BY-SA 3.0); a picture on its page is not under the licence | name | Pseudogenesis Productions Hub | eye | the group as a general idea, credited to the wiki; not this page's text or pictures | [read: licence R21] entries.json marks it not used: Solomon_0.jpg, cc-by-sa 4.0 | licence-20 |
| the SCP Wiki (CC BY-SA 3.0); a picture on its page is not under the licence | name | Valravn Corporation Hub | eye | the group as a general idea, credited to the wiki; not this page's text or pictures | [read: licence R21] entries.json marks it not used: Valravn Corporation Rune Black, Creative Commons Attribution-Share Alike 4.0 International | licence-21 |
| the SCP Wiki (CC BY-SA 3.0); a picture on its page is not under the licence | name | SCP-2006 (Too Spooky) | `scp 2006` | an anomaly the game invents, with an idea of its own | [read: licence R21] entries.json marks it not used: SCP Ro-Man.jpg, Copyrighted (Used with permission); added by the T1 integrator | licence-34 |
| the SCP Wiki (its text, CC BY-SA 3.0); its look, the sculptor Izumi Kato | creature | SCP-173, the first statue entry | `scp 173` | a statue the game invents in the wiki's manner, drawn from nothing the sculpture looks like | [read: licence R2, R7] its picture was the sculpture Untitled 2004, allowed to the wiki for non-commercial use only and removed in 2022; entries.json marks the entry not used | licence-1 |
| the SCP Wiki, which deleted them in 2022 with every work of their author | character | SCP-963, SCP-1004, Dr. Jack Bright and the rest of their author's deleted works | `scp 963`, `scp 1004`, `scp 321`, `scp 590` | nothing | [read: licence R23] the staff deleted the author's works after banning the author for sexual misconduct, minors among those harmed; the pages now show the staff's notice. The character's names are genre's row genre-24 | licence-6 |
| the SCP Wiki: a character of works removed after their author's ban, and its stand-in | character | Dr. Jack Bright and Dr. Elias Shaw | `jack bright`, `dr bright`, `elias shaw`, `bright shaw` | nothing | The wiki removed the author's works and asks that the character and its stand-in not be used [read: genre R32]. | genre-24 |
| the SCP Wiki: a group whose first author was banned | name | The Factory, a group first written by the banned author | eye | nothing | The groups page footnotes its first author as the banned one [read: genre R7]; I would not use it [judged]. 'The factory' is a common phrase, so a reader checks it by eye. | genre-26 |
| the SCP Wiki: its clearance guide | phrase | Protocol 12: Class D taken from political prisoners, refugees and other civilians | `protocol 12` | nothing | Real counterparts are prisoners and refugees [read: genre R4]; never a joke in beast (LN12 (4)) [judged]. | genre-27 |
| the SCP Wiki: the logo by far2, its high-resolution version by Aelanna (CC BY-SA 3.0) | logo | The SCP Foundation's emblem | eye: the wiki's emblem as Wikimedia Commons holds it (File:SCP Foundation (emblem).svg); checked by eye | the game's own emblem; or this one, credited to far2 and Aelanna under CC BY-SA 3.0 | [read: licence R11, R2] usable under the licence with credit; [judged] an emblem of the game's own keeps players from reading it as the wiki's | licence-7 |
| the SCP Wiki: works removed after their author's ban | name | SCP-963, SCP-1004, SCP-321, SCP-590 and the 'Bright List': pages that now lead to the Bright Works Message | eye | nothing | Each page now redirects to the removal notice [read: genre R32]; numbers are left to entries.py check, so this row's match is empty [judged]. | genre-25 |
| the sculptor Izumi Kato | look | Untitled 2004, the sculpture once pictured on SCP-173 | `untitled 2004`, `izumi kato` | nothing | [read: licence R2, R4] the sculptor holds its copyright and allowed only the wiki's non-commercial use; the wiki asks that its likeness not be used commercially | licence-2 |
| this repository's SCP card game | name | SECURE / CONTAIN / SUBVERT (the house SCP game's working title) | `secure contain subvert` | beast's own title; reuse of the house game's names is a choice the owner makes, never a default | The house game's working title, a play on the wiki's motto that the house rules give as the Foundation's fantasy [read: binds R17 §1]. | house-23 |
| this repository's SCP card game | name | Sentient Lockbox, the house game's title for SCP-2451 | `sentient lockbox` | beast's own name; reuse is a choice the owner makes, never a default | The house game's own title beside a wiki entry number [read: binds R18]. | house-25 |
| this repository's SCP card game | name | Containment Leviathan, the house game's title for SCP-169 | `containment leviathan` | beast's own name; reuse is a choice the owner makes, never a default | The house game's own title beside a wiki entry number [read: binds R18]. | house-26 |
| this repository's SCP card game | name | Reliquary of Bad Ideas, the house game's title for SCP-2998 | `reliquary of bad ideas` | beast's own name; reuse is a choice the owner makes, never a default | A trap card's title in the house game [read: binds R18]. | house-27 |
| this repository's SCP card game | name | Honeypot Cell, the house game's title for SCP-4011 | `honeypot cell` | beast's own name; reuse is a choice the owner makes, never a default | A trap card's title in the house game [read: binds R18]. | house-28 |
| this repository's SCP card game | name | Cerebral Relay, the house game's title for SCP-2052 | `cerebral relay` | beast's own name; reuse is a choice the owner makes, never a default | A trap card's title in the house game [read: binds R18]. | house-29 |
| this repository's SCP card game | name | Memetic Archive, the house game's title for SCP-2776 | `memetic archive` | beast's own name; reuse is a choice the owner makes, never a default | An anomaly card's title in the house game [read: binds R18]. | house-30 |
| this repository's SCP card game | name | Keter Horror, the house game's title for SCP-3199 | `keter horror` | beast's own name; reuse is a choice the owner makes, never a default | An anomaly card's title in the house game [read: binds R18]. | house-31 |
| this repository's SCP card game | name | Euclid Subject, the house game's title for SCP-1004 | `euclid subject` | beast's own name; reuse is a choice the owner makes, never a default | An anomaly card's title in the house game [read: binds R18]. | house-32 |
| this repository's SCP card game | name | Black Queen Cell and Black Lodge Cell, the house game's Insurgency identities | `black queen cell`, `black lodge cell` | beast's own groups; reuse is a choice the owner makes, never a default | Two of the house game's identities [read: binds R18; binds R17 §9]. | house-33 |
| this repository's SCP card game | name | The house game's deck names: Black-File Bait, Black-Site Interrogation, Reliquary Recontainment, Dr. Light's Special | `black file bait`, `black site interrogation`, `reliquary recontainment`, `dr light s special` | beast's own names; reuse is a choice the owner makes, never a default | Starter decks the house game names [read: binds R17 §9, R18]. One more deck is named with a person's handle and is left off this list [judged]. | house-34 |
| this repository's SCP card game | name | Containment Recovery, the house game's re-secure card | `containment recovery` | beast's own words for putting a loose thing back; reuse is a choice the owner makes, never a default | The engine card of the house game's grind deck [read: binds R17 §9]. | house-35 |
| this repository's SCP card game | name | Total Breach, the house game's shared breach clock | `total breach` | beast's own word for how loose the site is; reuse is a choice the owner makes, never a default | The house game's named counter, whose catastrophe wins for the Insurgency [read: binds R17 §7, R19]. | house-36 |
| this repository's SCP card game | creature | Worldspine Wurm (SCP-FBN-9000) | `worldspine wurm`, `worldspine` | beast's own entry; reuse is a choice the owner makes, never a default | A Keter anomaly the house game invented [read: binds R18]. | house-24 |
| this repository's SCP card game | mechanic | Advance a hidden anomaly in the open to lock it: a public token count as the telegraph, its class as a stat line (Safe, Euclid, Keter as threshold and value) | a copy check | beast's own way to cage; reuse is a choice the owner makes, never a default | The house game's central tension [read: binds R17 §4, §6]. | house-37 |
| this repository's SCP card game | mechanic | Infiltration: a run through face-down layers that the defender may switch on, broken by a matching breaker | a copy check | beast's own fight; reuse is a choice the owner makes, never a default | The house game's conflict loop, modelled on a living card game's runs [read: binds R17 §5]. | house-38 |
| video games (Monster Train; Cultist Simulator; Wildfrost; Slay the Spire; Library of Ruina) | name | Monster Train, Cultist Simulator, Wildfrost, Slay the Spire, Library of Ruina | `monster train`, `cultist simulator`, `wildfrost`, `slay the spire`, `library of ruina` | the game's own title and card names | Store titles [read: look R34, R36, R37, R38, R40]. | look-26 |
| video games (Pummel Party; Ultimate Chicken Horse) | name | Pummel Party and Ultimate Chicken Horse | `pummel party`, `ultimate chicken horse` | the game's own names | Store titles [read: look R12, R15]. | look-23 |
| video games (SCP – Containment Breach, then SCP: Secret Laboratory) | place | Light Containment Zone, Heavy Containment Zone and Entrance Zone, as a facility's three parts | `light containment zone`, `heavy containment zone` | beast's own floors or wings | The game's three zones, reused by Secret Laboratory [read: genre R34, R48]. | genre-17 |
| video games (SCP: Secret Laboratory; SCP: 5K; SCP: Fragmented Minds) | name | The SCP games' titles: SCP: Secret Laboratory, SCP: 5K, SCP: Fragmented Minds | `scp secret laboratory`, `scp 5k`, `scp fragmented minds` | the game's own title | Store titles [read: look R1, R2, R4]. | look-25 |
| Vlad Kozlov | look | Solomon_0.jpg, a picture on the SCP Wiki's page pseudogenesis-productions-hub | eye: the picture Solomon_0.jpg as the page pseudogenesis-productions-hub shows or showed it; checked by eye | a picture the game draws new | [read: licence R21] cc-by-sa 4.0: not free under the game's licence | licence-32 |
