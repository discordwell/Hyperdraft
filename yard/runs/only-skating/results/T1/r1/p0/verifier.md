# T1 r1 p0, verifier: the research read again

Stage T1 (research) of `only-skating`, round 1, the verifier. Lane: words, at `cb193128c`. Every repository path is
from the lane's root. Written 2026-12-13. I changed no file in the lane. Scratch work is in my seat's scratch folder
(`pnpm yard stage scratch T1 --game only-skating --round r1 --part p0 --seat verifier`): `repo/` (a copy of the lane's
`yard/` and `docs/yard/`, from `git archive HEAD`, for the breaks), `tools/`, `fetched/`, `breaks.json`,
`breaks2.json`, `remeasure.json`, `untagged.txt`.

## In brief

- **The gate passes at this head:** `research.tags`, examined 1,636, exit 0. The folder test (10), the reference
  script's tests (39, one skipped without the cache), the research tools' tests (50) and the census test (5) pass.
- **The sources hold.** I re-opened 33 claims across the nine units and the join. 31 say what their source says. Two
  figures are off (findings 7 and 8).
- **The references repeat.** Six references, one per family, measured again from an empty cache: 32 pictures, every
  value equal, method equal, none failed.
- **No untagged claim in scope.** My own count, written apart from `tags.py`, finds none once captions are allowed for.
  104 tags name no source, method or population; `tags.py` takes them (finding 6).
- **One proposed party name is the setting's own.** "The star gods in chains" (research.md 3.2 and 4.4) is the
  setting's epithet for its C'tan, and no belongs row holds it (finding 1).
- **Nine of my 68 breaks passed checks that should fail them.** Findings 2 to 6. Each sits in a check, not in the
  data: the data is clean on each count today.

## The breaks

Each break was made on the scratch copy, its checks run, and the file put back. The script is `tools/breaks.py`; its
results are `breaks.json` and `breaks2.json`.

Caption: each break the architect listed, and those I added, with what caught it [counted: `tools/breaks.py` on the
scratch copy, 2026-12-13].

| Break | Must fail | Result |
|---|---|---|
| An untagged paragraph in each of the 11 files | `tags.py`, the gate | caught: each file listed; the gate lists 11 |
| An untagged sentence after a bullet's last tag | `tags.py` | caught (untagged tail) |
| `[read: skate R999]` in research.md; `[read R999]` in skate.md | `tags.py`, the gate | caught |
| `[read: nosuch R1]` in research.md | `tags.py`, the gate | caught (unknown reader) |
| skate's row out of research.md's table | `tags.py --json` files | caught: skate.md leaves `files`; the gate fails on 55 citations |
| A host, and a full address, in a References row | `tags.py`, the gate | caught |
| An address in `sources.json`; in `parity.json` | folder test | caught; the gate passes (known: `T1-sources-address`) |
| **An address in `belongs/skate.json`; in `engine/census.json`** | folder test | **passes lint, the folder test and the gate** (finding 3) |
| Match string `skate`; `720` | lint | caught |
| `trazyn` added to own.txt; `720` taken out | folder test | caught |
| One match string twice: in one row; in two rows of one owner; in two owners | lint | caught |
| `warp`; `judges` alone | folder test | caught |
| **Owner `Games Workshop` on grimdark-9, and a source named "Space Marines on a ramp"** | lint or folder test | **passes both** (finding 5) |
| A belongs row with an untagged `why` | lint | caught |
| "Trazyn"; "Space Marine" in 4.4 | 4.4 check, folder test | caught |
| "Necrons" in a frame; "Space Marines" as a cast-map trope | folder test | caught |
| "commissar" in a frame | folder test | passes: the word is history's (grimdark R5); not a finding |
| A Steam screenshot named "Warhammer 40,000: Darktide"; "Darktide" | folder test | caught |
| **The same screenshot named "A grim co-op shooter"; Blood Bowl 3; a Commons file titled as an Astartes still** | folder test | **pass** (finding 2) |
| A parity row with its `affordances` key taken out | the parity reader | caught |
| **A parity row with `affordances: []`** | the parity reader | **passes the reader and the folder test** (finding 4) |
| A parity row with no `serves`; an untagged `serves`; an empty `source` | folder test | caught |
| A Q id in section 8 and no reader; in a reader and not section 8 | folder test | caught |
| `references.json` cut to 39; one entry in `failed` | the gate | caught |
| A value edited by hand in `references.json` | seal test | caught; the gate passes (the seal is the test's) |
| `measure.py` changed; look.md's table edited | reference tests | caught |
| A source of kind `page`; a family outside the six; no cache named | `measure_refs.py` | refused, exit 2 |
| A Commons file and a store screenshot that do not exist | `measure_refs.py` | both land in `failed` with the cause |
| **`[counted]`, `[read]` with nothing after the word** | `tags.py` | **pass** (finding 6) |
| A plain untagged row in skate's trick table | `tags.py` | passes: the table's caption is tagged, as the contract allows |

The parity breaks read the scratch copy: a deleted row prints `[15, 23]`.

## Sources re-opened

Caption: the claims re-opened, by unit, at the revision or date the reader gives where it gives one [read: each
source named, 2026-12-13, through its API or page; counted: the rows below].

| Unit | Claim | Source, route | Says it |
|---|---|---|---|
| skate | Hawk's first 720 in 1985, by accident, under an hour, "consistently ever since", "one of the rarest tricks" | R2, revision 1387384971 | yes |
| skate | the 540 in 1984; the 1260 in 2019 | R2; R57 | yes |
| skate | 1080 on a mega ramp 2012, vert 2020; "Holy Grail" | R58, revision 1389354143 | yes |
| skate | the first woman's 720 in competition, 2023 | R60 | yes |
| skate | four had spun a 900 in 1999, two not landed | R57 | yes |
| skate | Norway's ban 1978 to 1989 | R69 | yes |
| skate | "skater" means ice skating in Europe; the game renamed | R12, the fan wiki's revision 8712 | yes |
| skate, founder | "Stay off my lawn!" and "Shark bait!" among the bail lines | R8 / founder R29, revision 25204 | yes |
| founder | "originally developed as a classic arcade game"; Classic Mode for "the goal-oriented approach" | R14, revision 1386322289 | yes |
| founder | the 2025 remake: "a little bit more time"; "it doesn't impact progression" | R38, Press Start | yes |
| founder | Single Session: two minutes, a combo runs past it, cash by score | R30, revision 21840 | yes |
| genre | Grab Your Deck: released 2026-11-11, fused tricks, manuals and grinds raise the combo, balance per trick | R27, appdetails | yes |
| genre | a bail keeps a quarter; ten pips; repeats pay x2 to x5 | R28, the store's news | yes |
| genre | Balatro: 95 of 150 jokers act on the score | R4, the wiki's seven categories, recounted | yes: 33, 19, 2, 35, 6 of 150, none twice |
| genre | combo made so movement would not be "wildly overpowered"; "over 200 cards" | R7, Xbox Wire | yes |
| chaos | Dead Cells: 68.3% hold "Absolution" | R28, Steam's global percentages | yes |
| chaos | its no-hit boss achievements at 2.1% to 19.9% | R28 | **no**: one is 1.5% (finding 8) |
| chaos | Warhammer's Chaos from Moorcock's Eternal Champion; Moorcock's eight arrows | R44; R46 | yes |
| chaos | Revelation's riders on white, red, black and pale horses | R51 | yes |
| grimdark | Crabb 1818: "The soldier gets his booty ... the carnivorous animal his prey" | R19, revision 93426482 | yes |
| grimdark | Priestley's influences; a regiment "based on World War I Germany"; Leto II and King Huon | R2, revision 1389370054 | yes |
| xenos | the Squats dropped for lacking "a clear identity" | R19 | yes |
| xenos | Pac-Man's ghosts, "too boring or impossibly difficult" | R62 | yes |
| xenos | Orks "based on the traditional orcs of high fantasy"; Terminator and Egypt; Giger | R73 | yes |
| xenos | Tolkien's orcs "a taste for human flesh"; the Orks "no concept of cannibalism" | R22; R1 (the unit's saved copy) | yes |
| xenos | LOVE Park: 1984 ban, $300 fines, 2002 rebuild "to intentionally destroy the skateable elements" | R61 | yes |
| style | Astartes' maker: "a cold, grounded way"; five parts; 4 to 5 months an episode; no dialogue | R1, Grimdark Magazine | yes |
| style | Saving Private Ryan: ENR, deeper blacks, desaturated, a blue hue | R13, revision 1389370640 | yes |
| look | the families' near-black, L*, dominant hue and counts in look.md section 1 | `references.json`, recomputed | yes, but research.md's finding 8 moves one (finding 7) |
| look | 28 games, 166 screenshots, 22 photograph sets and 2 print sets, 116 Commons files | `sources.json`, counted | yes |
| engine | Mothlight: five cards and one relic grow with cards played, a starter among them | `git show b3959ae8b:yard/games/mothlight/content/cards.ts` | yes: Afterglow (starter), Sea Foam, Arc Lamp, Echo Chamber, Shingle; Wind Chime |
| engine | enemy kinds 43, 17, 8; kinds a fight at most 6, 2, 3 | the packs, by my own script | yes; noir's median is 3.5, given as 4 |
| join | the parties' counts 17, 16 and 5; 124 rows under `a board game (Warhammer 40,000)`; 540 rows | research.md 3.2; `belongs/*.json` | yes |

Not re-opened: the census on Warhammer Community (grimdark R11). The site's menu is drawn by script and a plain fetch
showed no faction list.

## The references, measured again

Caption: one reference a family, measured from an empty cache in my scratch with `-j 1` [counted: `measure_refs.py
measure ... --only dead-space,punk-flyers,sedlec-ossuary,english-skateparks,thps-1-2,slay-the-spire`, compared key by
key with `references/references.json`].

| Family | Reference | Pictures | Values that differ |
|---|---|---|---|
| the finish | dead-space | 6 | 0 |
| the eighties | punk-flyers | 5 | 0 |
| the cathedral | sedlec-ossuary | 5 | 0 |
| the bowl | english-skateparks | 4 | 0 |
| the skate game | thps-1-2 | 6 | 0 |
| the table | slay-the-spire | 6 | 0 |

Method `6fb7d8d6992a` both times; `failed` empty. No address is in any data file of the folder; the only addresses are
the two public API endpoints in `measure_refs.py` (D10) and the test's local server [counted: `readers.addresses` over
every non-code file in the folder, and a grep]. No source is a Games Workshop, Warhammer 40,000 or Astartes work by name
or by Steam app id [counted: the 28 app ids against their store names, and the 116 Commons titles].

## Untagged claims, counted apart

`tools/untagged.py` splits each file into paragraphs, list items and table rows, skips References, Not reached,
"Belongs to one work" and fenced code, and lists a block with no tag, a sentence after a block's last tag, and a row with
no tag under an untagged caption. It listed 180 blocks. I read each. Every one is a question or list item under a tagged
caption, research.md's preamble and gate (outside sections 1 to 10, which the file says it tags), or a tag my script did
not parse (`[judged; read: ...]`, `[inferred, where said]`). **Untagged claims in scope: 0.**

It also lists 104 tags that name nothing: `[counted]` 69 times and `[inferred]` 23 times in look.md, `[inferred]` 12
times in engine-costs.md. look.md defines its bare `[counted]` at its head as measured by `measure_refs.py` on the
population its table names, and the counts I recomputed hold. engine-costs' are its size cells and table notes. They
break the contract's shape (`[counted: how, over what]`), and `tags.py` cannot tell (finding 6).

## The names

- **Section 4.4, the frames, the cast map and the directions** hit no belongs row (the folder test, and `belongs.py
  check --items`).
- **Against the saved catalogue pages.** I took 4,621 names (table first cells and link texts) from the pages chaos,
  grimdark and xenos saved, and held 4.4, 4.1, 3.2 and 5.3 to them (`tools/catalogue.py`). The hits are common nouns
  ("Knights", "Daemons", "Elves", "Sergeant") and the owner's "dark gods", but one: **"Star Gods"**, the setting's name
  for its C'tan (finding 1).
- **No titles file exists,** so there is nothing to lint.
- **The others' names I tried** (52, from Tony Hawk to Death Korps of Krieg): 43 hit a row. The misses are public domain
  (Mephistopheles), common words held by eye (Squats, xenos-55; Thrasher, held as "thrasher magazine"), the collector
  trope's own words, quoted makers (Rick Priestley, Ralph D'Amato, LocalThunk), "Stay off my lawn!" (finding 9) and
  "Star Gods" (finding 1).

## Findings

Worst first. None stops a player: this stage ships no game.

1. **"The star gods in chains" is the setting's own party under a plain name** (worst 2). research.md 3.2 (line 374) and
   4.4 (line 527), and xenos.md D5 (line 29), call the C'tan trope "the star gods in chains". "Star Gods" is the
   setting's epithet for the C'tan (the Warhammer 40k Wiki's Necrons page, saved by xenos; xenos-31's own name, "The
   C'tan, star gods of Warhammer 40,000"; xenos R5's "Used for"), and gods broken into shards and held by the metal dead
   is the setting's invention. The only root outside it is Galactus, one work. No row holds "star gods", so the 4.4
   check passes it. LN266 and LN274 take none of the setting's names or designs under any name. Four more 4.4 tropes
   have no root outside the setting read: the skull-servants, the big and the small auxiliaries, the bird-headed
   hirelings and the minor aliens (3.2, "none read"). 4.4 lists them as the research's names with no mark. Fix: add
   "star gods" to xenos-31's match strings, drop the epithet from the trope name, and mark or strike the rootless rows
   in 3.2 and 4.4.
2. **The folder test's "no Warhammer 40,000 reference" passes Games Workshop's other games, Astartes, and an app under a
   plain name** (worst 1). `test_no_measured_reference_is_a_warhammer_40000_work` (test_research.py:145) counts a hit
   only when its owner is the setting, the company, or a video game whose title holds "warhammer". A source named "Blood
   Bowl 3" (Games Workshop's own), a Commons file titled "Astartes fan film still", and a Darktide screenshot named "A
   grim co-op shooter" all pass. The architect's rule 8 and D5 bar every picture made by or for Games Workshop and every
   frame of Astartes. The data is clean today. Fix: count every owner of a Games Workshop game and the Astartes film
   row, and hold each Steam app id to a list of the setting's and Games Workshop's app ids.
3. **An address in `belongs/*.json` or `engine/*.json` passes every check** (worst 1). Lint, the folder test and the
   gate all pass a URL in a belongs row's `why` and in `census.json`. `test_no_address_in_a_data_file`
   (test_research.py:137) reads only `references/*.json`, `parity.json` and `titles/*.json`. The Public rule covers
   every file. The data is clean today. Fix: read every JSON file in the folder.
4. **A parity row with no affordances loads** (worst 1). The architect's list says the harness's reader refuses it.
   `yard/harness/reference/parity.ts:45` refuses a missing key but takes `affordances: []`, and the folder test does not
   look. Fix: the folder test asserts each row's affordances are not empty, and the harness is asked to refuse it.
5. **Lint takes any owner string, and the folder test keys on exact owners** (worst 1). With grimdark-9's owner changed
   to "Games Workshop", lint passes and a source named "Space Marines on a ramp" passes the reference test. All 238
   owners match shape B's formats today. Fix: the folder test holds every owner to shape B's formats.
6. **`tags.py` takes a tag that names nothing** (worst 1). `[counted]`, `[read]` and `[inferred]` with nothing after the
   word pass, though the contract asks for the method and population, the source, or what it follows from. The folder
   holds 104. Fix: an ask to the harness; look.md's file-level convention covers its own.
7. **research.md finding 8 moves a figure to the wrong population** (worst 1). research.md:199: "Four of the finish's
   five games lead with orange, at 55% near-black and L* 24". 55% and L* 24 are the mean of all five games; the four led
   by orange average 63% and L* 20 [counted: `references/references.json`, the five game references of the finish].
   look.md's finding 1 says "they average", which reads the same way. Fix: say "the five average".
8. **Dead Cells' no-hit range has no population** (worst 1). chaos.md (lines 12 and 75) and research.md:131 give its
   no-hit boss achievements as 2.1% to 19.9%. Steam's global percentages on 2026-12-13 list twelve no-damage
   achievements; the top is 19.9% (FIGHT_BEAT_BEHEMOTH_NODAMAGE), but the Castlevania DLC's is 1.5%
   (FIGHT_BEAT_DOOKU_NODAMAGE). Fix: name the population (the base game's bosses) or give 1.5% to 19.9%.
9. **The founder's "Stay off my lawn!" is held by eye only** (worst 1). founder-24 holds the series' bail lines with
   no match string. "stay off my lawn" is not an own.txt line, and lint takes it as a match string (tried on the
   scratch copy). It is the likeliest line for a later stage to copy, given LN261. Fix: give founder-24 the match string.
10. **grimdark.md still names a trope by a held name** (worst 1). grimdark.md:118 calls a trope "The throne-bound
    god-emperor", which hits grimdark-6; research.md renamed it and kept the reader's table (the integrator's
    decision). The folder test reads only research.md 3.2. Fix: reword grimdark.md section 4, as the integrator's
    overrule says.

## Asks for the fixer to file

My paths are my report and notes, so I file none. Each is a gap in the harness's tools:

- `T1-parity-empty`, to harness: `parity.ts` takes a row with `affordances: []` (finding 4).
- `T1-tags-bare`, to harness: `tags.py` takes `[counted]`, `[read]` and `[inferred]` with nothing after the word
  (finding 6).
- `T1-lint-owner`, to harness: `belongs.py lint` takes any owner string, so a check that keys on owners misses a row
  (finding 5).
- Findings 2 and 3 are the folder test's, and widen `T1-sources-address` to every JSON file of a research folder.

## Late notes

Read at the start, at each append to my notes file, and before finishing: LN257 to LN274, 18 rows, unchanged.

- Taken, by checking the research against them: LN258 to LN261 (the four frames hold the skater and the three wants),
  LN265 (no research reason is Games Workshop's objection), LN266, LN269, LN270, LN272, LN273 and LN274 (names and
  designs held to the belongs list and the saved catalogues: finding 1), LN267 and LN271 (the two candidates' sources
  re-opened, a reference of each family re-measured).
- Not mine: LN257 is T0's. LN262 and LN268 are placed at T2, LN263 at T3, LN264 at T2. The frames carry the bargain,
  the 720 and the line as the owner gave them; I checked nothing more of them.

## Decisions

- **Breaks on a scratch copy,** made from `git archive HEAD` with its own `git init`, so the gate and the folder test
  run there unchanged. The alternative, planting in the lane, writes outside my paths. Overrule: run the breaks in a
  lane.
- **"The star gods in chains" weighed 2, the check gaps 1.** It is a name a later stage may take; the gaps hold no bad
  data today. Overrule: change `worst`.
- **look.md's bare `[counted]` not counted as untagged,** since the file defines it and its figures repeat. Overrule:
  count them as figures with no population.
- **One reference a family re-measured,** not all 52; the integrator measured all 52 once. Overrule: re-measure all.
- **No asks filed;** each is named above for the fixer. Overrule: file them as written.

## Done and open

**Done:** the gate, the folder test, the reference tests, the tools' tests and the census test run at `cb193128c`; 68
breaks on a scratch copy; 33 claims re-opened at their sources; six references re-measured from an empty cache; my own
untagged count; the names held to the belongs list, 4,621 catalogue names and 52 others' names.

**Open:** findings 1 to 10, for the fixer. The asks above, unfiled. The census on Warhammer Community, not re-opened.
