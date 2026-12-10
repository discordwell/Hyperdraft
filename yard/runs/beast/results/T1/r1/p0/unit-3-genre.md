# T1 r1 p0, unit-3-genre: the SCP genre, in play and on screen

Unit `genre` of the architect's contract. Lane: words. Paths written: `docs/yard/beast/research/genre.md` and
`docs/yard/beast/research/belongs/genre.json`, plus this report and `run/notes/T1-r1p0-unit-3-genre.md`.

## The gate, part by part

- **Every claim tagged.** `python3 tools/tags.py genre.md` lists nothing and exits 0 (run from the research folder at
  the end of the unit). The file has 72 References rows, R1 to R72, each named by site and title, none by address.
- **40 references.** Not this unit's part; it is `look`'s.
- **Populations.** Every figure names what was counted, where and when: entry ratings (17 pages, 2026-12-10), tag
  counts (every page of five tag listings, 2026-12-10), store search goals (9 SCP-named games, 2026-12-10), Steam
  reviews (English reviews on the US store page, 2026-12-10).
- **Belongs.** `belongs/genre.json` has 31 rows. `python3 tools/belongs.py lint` exits 0 over the four files present
  (capture, format, genre, house: 157 rows).

## What the unit owed, and where it is

| Owed (architect, unit 3) | Done | Where in `genre.md` |
|---|---|---|
| The entry as a form: parts, clinical voice, classes (esoteric ones too), redaction; the wiki's own writing guides | Done | §2 |
| The Foundation as a world: sites, personnel classes, O5, task forces, ethics body, groups of interest; the breach as set piece | Done | §3 |
| The wiki's own comedy: joke entries, humorous tales, one voice; the toy-making group | Done, with tag counts | §4, §3 (Wondertainment) |
| The SCP games in play and on screen: Containment Breach (its wiki through api.php), Secret Laboratory, Lobotomy Corporation and Control | Done; a screen-by-screen table for Containment Breach | §5 |
| Store review counts through appreviews with explicit parameters | appreviews answered 302 for every app; English counts read from the store page instead | §5.1, Not reached |
| What a card game with fights can carry [judged] | Done | §6 |
| Belongs rows for each game's own names | 31 rows: Control, Lobotomy Corporation, Containment Breach, Secret Laboratory, Contain and Extract; removed and not-a-target wiki items; real brands inside entries | `belongs/genre.json`, §7 |
| May: rating data for best-known entries | 17 entries' ratings, from each page | §2 table |

## Hand-off to the join

### Findings

- **Class is containment difficulty, not danger; Thaumiel "is the box".** The wiki's Locked Box Test ranks a thing by
  whether it stays in a box, and calls the thing that is the box Thaumiel [read: genre R1]. That ladder fits a game
  whose fights end in a cage [judged].
- **The genre's games are escape games.** Of 9 SCP-named store games, 6 make escape or survival the goal; one
  announced game, SCP: Contain and Extract, makes containing and collecting every SCP the goal [counted: genre R58-R70].
  Beast's goal turns the genre's usual goal around (LN8) [inferred: from that count].
- **The wiki keeps comedy and horror in one voice.** 110 pages carry both `comedy` and `horror` tags; 38 numbered
  entries do [counted: genre R12]. The report stays flat and the absurd thing sits inside it (SCP-2006, SCP-529,
  SCP-173-J); horror arrives when the report admits what it held back [inferred: genre R14, R15, R18]. The wiki's own
  switch: staff who seem incompetent turn horror into comedy [read: genre R2].
- **A thing that cannot die, only be re-contained, is a genre precedent.** Lobotomy Corporation's monsters cannot die;
  suppression and re-containment are the only answer [read: genre R53]. The wiki's Omega-7 task force used cooperative
  anomalies to contain anomalies [read: genre R6].
- **The site's own voice tells the breach.** A PA, an announcer that credits each containment and counts what is
  still loose, found documents, a death screen written as a report [read: genre R39, R46, R42, R36].
- **Not for the game.** The works and characters the wiki removed after their author's ban (Dr. Bright, Dr. Shaw;
  pages SCP-963, SCP-1004, SCP-321, SCP-590; the Bright List); Protocol 12; the femur breaker [read: genre R32, R4,
  R43]. Real brands inside entries: Krylon, Play-Doh, Necco, IKEA [read: genre R13, R16, R22].

### Frames

- **He is the box.** Want: to be the containment the Foundation never managed, the thing its own test calls Thaumiel
  [inferred: genre R1]. Place: a site mid-breach whose procedures fail room by room while its announcer counts what is
  loose [read: genre R46, R4]. Joke: the Foundation keeps filing reports on him and striking out his class, while he
  does its job better than it does [judged; genre R17].
- **The procedures are the challenge.** Want: to cage every anomaly by its own Special Containment Procedures, each
  read as a stunt's rules [judged; genre R2]. Place: the cells and the things in them, played straight, the horror kept
  in the margin as SCP-2006's memo keeps it [read: genre R15]. Joke: the flat report of what he did is the punchline
  [inferred: genre R15, R18].

### For later stages

- T2 | The breach is the place, and the site's own voice (PA, announcer, reports) is how it talks; report text goes on
  paper and screens, not in mouths, so it still meets WORDS.md [judged].
- T3 | Class means how hard to cage (Safe, Euclid, Keter), Thaumiel the caught thing that becomes a cage; copy checks
  are Lobotomy Corporation's work-and-gauge loop, Secret Laboratory's tickets, Contain and Extract's collect-all loop
  [judged; genre §7].
- T3 | A class name may label an enemy tier, not the difficulty: the owner's settings are Regular and Hard [read:
  genre R71].
- T4 | An enemy's procedure line can be its rule text: what holds it, in one sentence [judged; genre R2, R13].
- T6 | Two looks to set against each other: the flat document (page, black bars, class stamp) and the site in breach
  [judged; genre R2, R34].
- W1 | The wiki's own guides teach classes, clearance and procedures plainly to newcomers; the game's wiki can do the
  same for its terms [judged; genre R1, R2, R4].

### Forks

- How much of the wiki to name: invented entries only, or a few well-known ones with credit; settled by `licence.md`
  and T2 (LN12 (2) prefers invented).
- Whose voice tells the run: the Foundation's reports, a site announcer, or the Beast's own show; settled by T2 with
  `comedy.md` and `format.md`.
- Class as label or rule: printed on the enemy, or setting how it can be held; settled by T3.

### Disagreements

- `entries/seed.json` (licence) lists `scp-1004` with no use mark. The page now answers HTTP 301 to the wiki's Bright
  Works Message, the notice for works removed after their author's ban [read: genre R72, R32]. A fetch that follows the
  redirect reads the notice as if it were the entry. It should be `not used` with that reason, as should SCP-963,
  SCP-321 and SCP-590 if any later stage names them.
- Base problem, one line: the house SCP card game (`src/cards/scp/`) names SCP-1004, a page the wiki removed (house
  unit's subject; not fixed here).

### Not reached

- Steam reviews in all languages: tried the review API with explicit parameters for eight apps; each returned a 302 to
  the store front page. The store page gave English counts, which are used. The browser was not tried.
- SCP: Secret Laboratory's official wiki: plain page and api.php both 403. Its Fandom wiki was read through api.php.
  The browser was not tried.
- English Wikipedia's API: "too many requests" after two calls; Control was read as a plain page.
- The SCP Wiki's top-rated list page: loaded without its list; ratings were read per entry.
- Lobotomy Corporation's observation screen: no wiki page by that name; Wikipedia's account used.
- Containment Breach's launcher, options and console screens: not read in detail.

### Asks filed

- none

## Done and open

**Done:** `genre.md` (§1 to §9, Not reached, References R1 to R72) and `belongs/genre.json` (31 rows). Tags check
and belongs lint pass on them.

**Open:**
- The SCP-1004 redirect against licence's seed (Disagreements above), for the join's `entries.py` step.
- Steam review totals in all languages.
