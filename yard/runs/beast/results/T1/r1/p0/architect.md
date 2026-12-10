# T1 r1 p0, architect: the contract and the split

Stage T1 (research) of `beast`, round 1, shape `build`. The lane is words. Its folder is printed by
`pnpm yard stage where T1 --game beast`, and every path below is from that folder's root. `run/` is
`yard/runs/beast/` in the trunk's checkout. The research folder is `docs/yard/beast/research/`, written "the
folder" below.

## What this round owes

No research for beast exists: `docs/yard/beast/` is absent at the lane's head (61ce7382b). Three bodies of earlier
work are adopted and not repeated:

- delve's research folder (`docs/yard/delve/research/`). Its deckbuilder reading (`deckbuilders.md`: Monster
  Train, Inscryption, Balatro, Wildfrost, Dicey Dungeons and ten more) is cited, not read again. Its tools
  (`tools/`) and its measure script (`references/measure_refs.py`) are copied and adapted, not rewritten. Its
  probe (`engine/probe-search.ts`) is run again, not copied: it already takes `--game`.
- The first game's research (`docs/yard/research/`): the reference game, Slay the Spire, and its card pool. That
  covers L5's "one card pool".
- The repository's own SCP card game (`src/cards/scp/`, `docs/design/scp_rules.md`,
  `.codex/skills/card-art-director/references/scp-art-direction.md`). The lane is sparse, so read these with
  `git show HEAD:<path>`.

| Owed | Source of the debt | Unit | Where it lands, in the folder |
|---|---|---|---|
| A reader brief on the genre, in play and on screen | T1 row; T1.architect "usual gaps" | `genre` | `genre.md` |
| The deckbuilders nearest the theme, and the copy checks T3 answers | T1.architect; T3.draft "the research's copy checks"; LN12 (3) | `capture` | `capture.md` |
| 40 references with hue, chroma and edge measures, by the art check's own measure | T1 row; the gate | `look` | `look.md`, `references/` |
| What belongs to the real man, his companies and other works | T1.architect; LN12 (1) | every reader, for what it reads | `belongs/<unit>.json` |
| The SCP licence: credits by entry, share-alike, the credits page, the entries not under the licence | LN12 (2) | `licence` | `licence.md`, `entries/` |
| The video formats the send-up draws on, with the hundred-days format first | LN6, LN7, LN10, LN12 (1) | `format` | `format.md` |
| Comedy against horror: how works play the clash, and where it fails | LN11, LN12 (4) | `comedy` | `comedy.md` |
| What the engine carries at this head, what binds beast, and what the yard has spent | T3.draft "engine size"; T2.draft "no story another game has spent" | `house` | `engine-costs.md`, `what-binds.md`, `engine/` |
| A check that every claim carries a tag, and a check of names against the list | the gate; T2.draft "every proper name checked" | `tools` | `tools/` |
| One `research.md` with story frames, look directions and gaps | T1.integrator; T2.draft "the frame your seat is given" | the integrator | `research.md` |

**Not owed: the founder's parity table.** The theme names no game beyond the reference game. SCP is a body of
fiction on a wiki, and the videos are a channel's. Neither has screens to mark. T2 marks its screen list against
the reference game's table alone (`yard/harness/reference/parity.json`). `format` writes the videos' on-screen
grammar as prose, so T2 can still draw on it (decision D1).

## The gate, part by part

The gate in `graph.ts` reads: every claim tagged read, counted, inferred or judged; 40 references with no stops.

- **Every claim tagged.** Each unit tags each claim it writes (rule 3). `tools/tags.py` lists every untagged
  block, every unresolved citation and every address. Each unit runs it on its own file before it finishes. The
  integrator runs it on `research.md` and on all eight reader files, and states the count in research.md's gate
  section.
- **40 references.** This run has stops (1, 2, 3), so fewer than 40 does not fail the gate. The T1 row still asks
  for 40, so `look` measures at least 40, in five families of at least 7 each.
- **The row's other parts.** `look` writes hue, chroma and edges. Every unit gives a population for each figure it
  adds. No parity table is owed (above).

The architect writes no research. Every item above belongs to a unit or to the join.

## Rules every unit keeps

These rules are part of each unit's contract. Each unit's brief carries the harness's own rules as well.

1. **Paths.** Write only your unit's paths (see "The units"), plus your report and notes under `run/`.
   `research.md` belongs to the join. No unit writes `yard/games/beast/**`, `yard/packages/**` or
   `yard/tools/**`.
2. **Read your own sources.** Units run side by side, so another reader's file may not exist yet. State a claim
   from your own reading. Cite another unit's file only if it exists when you cite it. The join links the readers.
3. **Tags.** Give every claim one tag. `[read Rn]` or `[read: <reader> Rn]` means a source states it.
   `[counted: how]` gives the method and the population. `[inferred: from ...]` names the claims it follows from.
   `[judged]` or `[judged: whose]` is an opinion. A table or list may instead sit under a caption that carries a
   tag. A size S, M or L is always inferred. To cite research outside the folder, name the file by its repository
   path: `[read: docs/yard/delve/research/deckbuilders.md R3]`.
4. **Sources are named, never addressed.** Every reader ends with a `## References` table with the columns
   `Id | Site | Title | Read | Used for`. Ids run R1, R2 and on. Site is the site's name ("the SCP Wiki",
   "Wikimedia Commons", "English Wikipedia", "Steam store, app 1092790", "Psychological Science"), never a host.
   Read gives the date and the route: page, API or browser. No address, host, key or account of this run goes
   in any document. A fetch script may hold a public site's API endpoint: that is code, not a citation
   (decision D2).
5. **Population.** Every figure says what it was measured on: what was counted, where, when, and which version,
   mode or sample (DESIGN 3.4). A store's review count gives its query and its date.
6. **Reasons, not numbers (L80).** When a reference work's number goes toward a later stage's brief, also write
   the reason behind it. A later stage takes the reason. It never takes the number.
7. **Belongs to one work.** When you meet a name, person, character, creature, place, brand, logo, look,
   texture, interface, sound, phrase or defining mechanic that is one work's or one person's, add a row to your
   `belongs/<unit>.json` (shape B). Give the generic word or idea to use instead.
8. **The send-up's lines (LN12).** Fetch no picture of the real man, his face, his products, his channels'
   videos or thumbnails, and no SCP picture that is not under the licence. Make no real person, group or tragedy
   the target of a proposed joke. Research may name these things in order to list them. It never proposes them
   for the game.
9. **Fetching (L55).** Try the plain page first. If it fails, try the site's own API: `api.php?action=parse&
   prop=wikitext` on a MediaWiki or Fandom wiki, Steam's `appdetails` and `appreviews` with explicit parameters,
   BoardGameGeek's XML API, Scryfall's search API, or the Wayback Machine's availability API. Use the browser
   only after that. Run one browser at a time across the stage (`slots.browsers` in `yard/harness/targets.ts`).
   Take the browser with `mkdir run/notes/T1-r1-browser.lock`, which fails while another unit holds it, and give
   it back with `rmdir`. Close every browser you open. This split has 6 fetching units, under the cap of 8.
10. **No target numbers.** A target's number lives only in `yard/harness/targets.ts`. Do not copy one into any
    file.
11. **Pictures stay out of the repository.** Fetched pictures live in a cache outside it. The data names each
    picture by its store screenshot or its Commons file title.
12. **Write the result.** Plain, short sentences. Do not tell the story of the reading. Each reader ends with
    `## Not reached`: what is still not reached, and for each item what was tried (the page, its API, the
    browser) and what came back.
13. **Check, then hand off.** If `tools/tags.py` exists when you finish, run it on your file and fix every line
    it lists, or name each remaining line in your report as a non-claim. If `tools/belongs.py` exists, run its
    `lint` on your `belongs/<unit>.json`. End your report with the hand-off block (shape E).

## Data shapes

### A. The references (`look`)

There are two files: the list, kept by hand, and the measures, generated from the list. The measures keep
delve's shape, so `yard/tools/art/check/record.ts` reads them as a research stage's measures (`references.ts`
`isMeasured`). delve's round-zero and thumbnail parts are dropped.

```ts
// references/sources.json: the list, written by hand
type Family =
  | "the facility"   // containment horror: SCP games and their cousins
  | "the set"        // the challenge show: bright game-show and party games, studio and prize photographs
  | "the mascot"     // comedy against horror: cartoon, mascot and cute-dark games
  | "the cage"       // photographs: cages, enclosures, aviaries, vaults, cells, specimen cases
  | "the table";     // the nearest card and roguelike games
type Direction = "A" | "B" | "C" | "D" | "E";          // look.md's look directions
type PictureSource =
  | { kind: "steam"; appid: number; id: number; file: string }   // a screenshot in appdetails' list: its place when
                                                                  // written, and its file name ("ss_<hash>"), which pins it
  | { kind: "commons"; title: string };                          // "File:...", fetched 1920 px wide, or the original if smaller
type SourceRef = {
  id: string;                // a stable slug: "lobotomy-corporation"
  name: string;              // "Lobotomy Corporation"
  family: Family;
  directions: Direction[];   // the directions whose references line cites it; [] for none
  cite: string;              // its look.md References id: "R7"
  population: string;        // "the store's first six screenshots, as listed on 2026-12-10"
  medium?: "photographs";    // absent for a game
  pictures: PictureSource[]; // usually 6; a photograph set holds 4 to 8 Commons files
};
type Sources = { game: "beast"; written: string; refs: SourceRef[] };   // written: an ISO date

// references/references.json: written by measure_refs.py, never by hand
type Spread = { mean: number; p10: number; median: number; p90: number };   // rules.ts Spread, the same quantiles
type OrangeSplit = { brown: number; tan: number; vivid: number };          // shares of all pixels, delve's thresholds
type PictureMeasure = {
  source: PictureSource;
  size: [number, number];   // as fetched
  colour: Colour;           // measure.py's colour object, unchanged (pixels.ts Colour)
  orange: OrangeSplit;
  edges: { picture: number; plate: number; band: number };   // as delve's: kind picture at 300 px; kind plate, whole and rows 430 to 880
  upscaled: boolean;        // enlarged by more than 5% to cover 1920 x 1080, so its plate edges read low
};
type RefMeasure = Omit<SourceRef, "pictures"> & {
  n: number;
  pictures: PictureMeasure[];
  mean: { bands: Record<Band, number>; saturated: number; black: number; chroma: number; L_mean: number;
          redOrange: number; orange: OrangeSplit; dominant: Band; spread: number;
          edges: { picture: number; plate: number; band: number } };   // its pictures weighed alike
};
type BeastReferences = {
  game: "beast";
  method: string;           // pixels.ts method(): sha256 of measure.py, first 12 hex
  measured: string;         // ISO date
  refs: RefMeasure[];
  summary: { n: number; bands: Record<Band, Spread>; redOrange: Spread; chroma: Spread; saturated: Spread;
             black: Spread; edgePicture: Spread; edgePlate: Spread; edgeBand: Spread };   // references weighed alike
  failed: { id: string; source: PictureSource; why: string }[];     // every picture not fetched or not read
};
```

The script's interface:

```
python3 references/measure_refs.py fetch   references/sources.json [--cache DIR]
python3 references/measure_refs.py measure references/sources.json --out references/references.json [--cache DIR] [-j 2] [--only ID,ID]
python3 references/measure_refs.py table   references/references.json [--orange]   # look.md's measures table as Markdown
python3 references/measure_refs.py counts  references/references.json              # per family: n, dominant bands, near-black
python3 references/test_measure_refs.py
```

- Start from a copy of `docs/yard/delve/research/references/measure_refs.py`. Drop `--thumbs`, `compare` and
  round zero. Set the five families. Take the cache from `$BEAST_REF_CACHE`, or `<tempdir>/yard-beast-refs`
  when it is not set. Refuse any picture source other than `steam` and `commons`.
- The script runs `yard/tools/art/check/measure.py measure JOBS.json` unchanged, as a subprocess. Each picture
  gets two jobs, kind `picture` and kind `plate`. A second run fetches nothing the cache already holds.
- Run `-j` at 2 or fewer. The sim workers belong to the sims.

### B. What belongs to one work (every reader)

Each reader writes its own file. The join prints the merged table into research.md. Later stages check names
against the files with `tools/belongs.py check` (decision D4).

```ts
// belongs/<unit>.json
type Kind = "name" | "person" | "character" | "creature" | "place" | "brand" | "logo" | "look" | "texture"
          | "interface" | "sound" | "phrase" | "mechanic";
type BelongsRow = {
  id: string;          // "<unit>-<n>", stable: "format-3"
  name: string;        // as it is written or seen: "Content Warning's video site"
  kind: Kind;
  owner: string;       // whose it is, as a work, company or person: "a video game (Content Warning)"
  match: string[];     // lower-case strings a text check looks for, each specific to this row; [] for a row checked by eye
  look?: string;       // for a row checked by eye (logo, look, texture, interface): what it looks like, in one line
  instead: string;     // the generic word or idea the game uses instead; "" when nothing stands in
  why: string;         // the reason, tagged and cited: "[read R4]"
};
type Belongs = { unit: string; written: string; rows: BelongsRow[] };
```

A match string must hit only its row's thing. "beast games" is a match. "beast" alone is not, because it is the
owner's own word for the hero (LN6). A `mechanic` row names one game's defining mechanic (a copy check). It has
no match strings.

### C. The tools (`tools`)

```
python3 tools/tags.py FILE.md [FILE.md ...]
    research.md: its numbered sections (## 1. to ## 9.). A reader file: the whole file except References, Not reached
    and fenced code. Prints  <file>:<line>: untagged: <the block's first 80 characters>
                             <file>:<line>: unresolved: <the citation>
                             <file>:<line>: address: <the address>
    Exits 0 when nothing is listed, 1 otherwise.
python3 tools/belongs.py lint                  every belongs/*.json to shape B; ids unique; each match string lower-case,
                                               trimmed, and held by one owner only
python3 tools/belongs.py table                 research.md's "Belongs to one work" table, grouped by owner, then kind
python3 tools/belongs.py check FILE... [--section HEADING]
                                               every match string found in the files, outside References and "Belongs to
                                               one work" sections: <file>:<line>: <row id> <name> (<owner>); exits 1 on a hit
python3 tools/test_tools.py                    stdlib unittest, with planted fixtures
```

- Start from a copy of delve's `tools/readers.py`, `tags.py` and `test_tools.py` at this head (they carry delve
  round 2's fixes). Set the reader map to: genre `genre.md`, look `look.md`, licence `licence.md`, format
  `format.md`, comedy `comedy.md`, capture `capture.md`, engine `engine-costs.md`, binds `what-binds.md`. Drop
  `refs.py`, the merged list and the `[added An]` ids: research.md cites the readers' own ids.
- **Citations.** An R id resolves against the cited reader's References table, or the file's own table when it
  names no reader. A path-form citation resolves against that file's References table. Section marks are not
  resolved.
- **References rows.** These are the rows of the first table under `## References`. Columns are found by their
  header names (`Id`, `Site`, `Title`, `Read`, `Used for`).
- **Addresses.** A block, a References row or a code span holding `://`, `www.`, or a host-like token (a dotted
  name ending in a common top-level domain) is listed as `address`. Fenced code is checked as well.
- **Matching.** belongs.py lower-cases the text and the match string, turns every run of non-alphanumerics into
  one space, and matches at word boundaries. So "Beast-Games" matches "beast games".
- **Tests.** A planted untagged bullet is listed. A table under a tagged caption is not listed. A citation to a
  missing row is unresolved. A path-form citation resolves against a planted file. A host in a References row is
  listed as an address. A belongs row with an upper-case match fails lint. Two owners sharing a match string
  fail lint. `check` finds a match across case and punctuation. `check` skips a References section.

### D. The entries (`licence`)

The list of entries is kept by hand. The licence facts are fetched. The use is derived by a rule. A later stage
that proposes an entry runs `add`, and nothing is judged twice.

```ts
// entries/seed.json, by hand
type Seed = { written: string; pages: { page: string; named_by: string[]; use?: "not used"; why?: string }[] };

// entries/entries.json, written by entries.py build, never by hand
type Free = "free" | "not free" | "unknown";   // free: under CC BY-SA 3.0 or a licence that may go into it
type Picture = { file: string; by: string | null; licence: string; from: string; free: Free };   // as the page's licensing box lists it
type Entry = {
  page: string;            // the SCP Wiki's page name: "scp-999" (never an address)
  id: string;              // as the page heads it: "SCP-999", or a group's or tale's title
  title: string;           // its series-index title
  kind: "object" | "joke" | "explained" | "group" | "tale" | "guide";
  authors: string[];       // as the page's licensing box or the wiki's attribution data credits them (decision D3)
  text: string;            // the text's licence, as the page states it
  pictures: Picture[];     // every picture the page shows or showed
  likeness: string | null; // a real work or person the entry depicts or is built on, with its licence; else null
  use: "usable" | "not used" | "unsettled";
  why: string;             // tagged
  read: string;            // "the SCP Wiki, page scp-999, licensing box, 2026-12-10"
  named_by: string[];      // the readers that name it
};
type Entries = { game: "beast"; written: string; site: "the SCP Wiki"; licence: string; entries: Entry[] };
```

```
python3 entries/entries.py fetch entries/seed.json [--cache DIR]          one page at a time, with a pause between
python3 entries/entries.py build entries/seed.json --out entries/entries.json   fetches whatever is missing
python3 entries/entries.py add PAGE [PAGE ...] --by READER                 adds to seed.json, then builds
python3 entries/entries.py check FILE...                                   every "SCP-<n>" in the files that entries.json lacks
                                                                           or marks other than usable; exits 1 on any
python3 entries/test_entries.py
```

- **The rule.** An entry is `usable` only when its text is under the licence and every picture is `free`. It
  is `not used` when any picture is `not free`, when `likeness` names a work not under the licence, or when the
  seed says so with a reason (LN12 (4)). It is `unsettled` when the page was not read or a picture is `unknown`.
  The seed can mark an entry `not used`. It can never mark one usable.
- The licence-to-`free` table lives in the script, one line per licence string the pages use, each with its
  source in licence.md.
- The cache is `$BEAST_ENTRY_CACHE`, or `<tempdir>/yard-beast-entries`.
- **Tests.** A planted not-free picture gives `not used`. A seed cannot force `usable`. An unread page gives
  `unsettled`. `check` lists an absent entry and a not-used one, and passes a usable one.

### E. The hand-off (every reader unit, at the end of its report)

The join reads these headings from each report and folds them into research.md.

```
## Hand-off to the join
### Findings          - <headline>: <bullets, each tagged, citing your file's ids>
### Frames            - <a story-frame seed: the Beast's want, the horror's place, the joke's angle; three lines, tagged>
                        (genre, format and comedy give one or two; the others write "none")
### For later stages  - T2 | T3 | T4 | T6 | W1: <one line each that applies>
### Forks             - <a question left open>: <its options>; <what settles it>
### Disagreements     - <a claim on another reader's subject that you read differently>, or none
### Not reached       - <source>: tried <the page>, <its API>, <the browser>: <what came back>
### Asks filed        - <ask id>, or none
```

If a heading has nothing under it, write "none".

## The units

All units run side by side. The ids below are in the order of `units`. Every path is under the folder.

### 1. `tools`
- **Paths:** `tools/**`
- **Owes:** `tags.py`, `readers.py`, `belongs.py` and `test_tools.py`, to shape C. No web.
- **Done when:** `python3 tools/test_tools.py` passes. Both tools also run on delve's research folder, with the
  reader map switched by a flag or a constant used only in the test, and the report gives the counts. They must
  be no worse than delve's own tools on delve's files.
- **Ask, filed at finish:** `{"id": "T1-tools", "from": "words", "to": "harness", "what": "The research tools are copied per game (delve's, now beast's in docs/yard/beast/research/tools). Promote tags.py and belongs.py to yard/tools/research, taking a game's folder and reader map; register 'every claim tagged' as T1's check; give T2 onward a names check that reads docs/yard/<game>/research/belongs/*.json.", "path": "docs/yard/beast/research/tools/tags.py", "status": "open"}`
- **Tests:** `tools/test_tools.py`.

### 2. `look`
- **Paths:** `look.md`, `references/**`, `belongs/look.json`
- **Owes:**
  1. `sources.json` with at least 40 references in the five families, at least 7 a family. Name the population
     of each. Candidates (`look` picks; each must have store screenshots or Commons files):
     - the facility: the SCP games on the store, Lobotomy Corporation, Control.
     - the set: Fall Guys, Crab Game, Content Warning, party games; Commons photographs of television studios,
       confetti and novelty prizes, with no identifiable private person as the subject.
     - the mascot: Inscryption, Cult of the Lamb, Bendy and the Ink Machine, Cuphead, Don't Starve, Five Nights
       at Freddy's, Poppy Playtime.
     - the cage: Commons photographs of cages, zoo enclosures, aviaries, bank vaults, cells and specimen cases.
     - the table: Slay the Spire, Balatro, Library of Ruina, Monster Train, Cultist Simulator.
  2. `measure_refs.py` to shape A, run, and `references.json` written.
  3. `look.md`, with these sections:
     - Method.
     - The measures table, as printed by `table`.
     - The references, looked at.
     - The clash in pictures: how the references set bright show colour against facility dark, measured.
     - Four or five look directions (A to E). Each gives a dominant hue and a light, and cites the references
       that carry it. No direction may be led by orange or by near-black (the owner's orange-on-black rule;
       T6.draft).
     - What this means for T6.
     - Not reached.
     - References.
  4. Read the house SCP game's art direction (`git show HEAD:.codex/skills/card-art-director/references/scp-art-direction.md`)
     as one input, cited by path. It is not a reference picture.
- **Ask, filed at finish:** `{"id": "T1-refs", "from": "words", "to": "harness", "what": "beast's references, measured for hue, chroma and edge, are in docs/yard/beast/research/references/references.json (measure_refs.py, delve's measured shape). Record them in yard/tools/art/check/references/beast.json with record.ts before T6's gate.", "path": "docs/yard/beast/research/references/references.json", "status": "open"}`
- **Tests:** `references/test_measure_refs.py`, with these checks:
  - The method hash equals the one pixels.ts computes.
  - Spread matches rules.ts on a fixture.
  - The summary weighs references alike.
  - A picture that cannot be fetched lands in `failed`.
  - A source of a kind other than steam or commons is refused.
  - Values, not only keys (delve's verifier found 14 of 20 mutations passing on key-only tests). Synthetic
    pictures of known colour and edges must give known chroma, red plus orange, near-black, picture edges and
    band edges.
  - look.md's measures table equals `table`'s output on `references.json`, line for line.

### 3. `genre`
- **Paths:** `genre.md`, `belongs/genre.json`
- **Must:**
  - **The SCP entry as a form.** Its parts: item number, object class, special containment procedures,
    description, addenda, logs, redaction. Its clinical voice. The object classes and their in-world logic,
    esoteric ones included. Read the wiki's own guides to writing an entry, so later stages can invent entries
    in the manner of the wiki (LN12 (2)).
  - **The Foundation as a world.** Sites, personnel classes, the oversight council, task forces, the ethics
    body, the groups of interest. The containment breach as the genre's set piece (LN8).
  - **The wiki's own comedy.** Joke entries, humorous tales, and how the wiki keeps comedy and horror in one
    voice. A toy-making group of interest belongs here. Comedy outside the wiki is `comedy`'s.
  - **The SCP games, in play and on screen.** SCP – Containment Breach (its wiki through api.php), SCP: Secret
    Laboratory, and how Lobotomy Corporation and Control present containment. `capture` reads their mechanics;
    this unit reads their screens and what they show. Give store review counts through `appreviews` with
    explicit parameters, each with its query and date.
  - What a card game with fights can carry from the genre: entries as cards or enemies, the dossier, redaction,
    classes as tiers [judged].
  - Belongs rows for each game's own names: Control's bureau and house, Lobotomy Corporation's names, any
    game-only additions to SCP material.
- **May:** the wiki's rating data for its best-known entries, through its attribution or rating API. This gives
  a population for "well-known".
- Do not judge an entry's licence. Name entries by number. `licence` settles their use, and the join reads them
  against `entries.json`.

### 4. `licence`
- **Paths:** `licence.md`, `entries/**`, `belongs/licence.json`
- **Must (LN12 (2)):**
  - What CC BY-SA 3.0 asks of the game. How the SCP Wiki asks to be credited, from its own licensing guide.
    What "derived" covers: names, text, rules text, pictures drawn from an entry.
  - What share-alike means for this repository. The repository has no licence file today [read: the lane's
    tree]. Say which text and pictures must be offered under the licence: the game's pack, its pictures, its
    wiki, its documents. Say what a notice must cover and where it could go. The choice of notice is the
    owner's. Record it as open.
  - Where the credits live. Read the client's Credits drawer (`yard/packages/client/src/run/Credits.tsx`) and
    the wiki package (`yard/packages/wiki/`). Say what each must list.
  - Which entries are not under the licence. The first statue entry's photograph is the known case. Find the
    others the wiki lists, from its licensing records, and the reason for each.
  - The name and the logo: their licence, and any trademark the wiki or others hold, with its date and
    jurisdiction.
  - `entries/` to shape D, run, and `entries.json` written. The seed holds at least:
    - the entries the house SCP game names: SCP-169, SCP-0863, SCP-1004, SCP-1190, SCP-2052, SCP-2451,
      SCP-2776, SCP-2998, SCP-3001, SCP-3199, SCP-4011 [counted: `git show HEAD:src/cards/scp/*.py`, by the
      architect];
    - the best-known entries: SCP-173, 096, 682, 049, 106, 999, 914, 087, 500, 131, 529, 1048, 055, 3008 and
      3000;
    - the groups of interest pages;
    - the 30 highest-rated object entries, by a population you state.
  - Belongs rows: every not-used entry, and the wiki's non-free pictures, with match strings for their numbers
    and names.
- One line on the base: whether the house SCP game credits the entries it names. Report it as a problem the base
  already has. Do not fix it.
- **Asks, filed at finish:**
  - `{"id": "T1-credits", "from": "words", "to": "graphics", "what": "The client's Credits drawer lists music only. Each SCP entry the game takes must be credited with its authors, licence and page name, read from docs/yard/beast/research/entries/entries.json or the game data a later stage writes from it (licence.md says what each line holds).", "path": "yard/packages/client/src/run/Credits.tsx", "status": "open"}`
  - `{"id": "T1-notice", "from": "words", "to": "harness", "what": "The repository has no licence. beast's SCP-derived text and pictures must be offered under CC BY-SA 3.0 or a compatible later version; licence.md says what a notice must cover and where it could go. The choice is the owner's: carry it to stop 1.", "path": "docs/yard/beast/research/licence.md", "status": "open"}`
- **Tests:** `entries/test_entries.py`, to shape D's list.

### 5. `format`
- **Paths:** `format.md`, `belongs/format.json`
- **Must:**
  - **The hundred-days format first, as given (LN7).** Its beats, its counter, its stakes, and why it holds a
    viewer. Record the hundred days as the owner's example. A later stage builds it first, with a dated comment.
  - **The other formats (LN12 (1) names some).** Last to leave wins. A prize nobody asked for. Counting very
    high. Giving a stranger something absurd. The cheap against the dear. Ages in a row. Hide and seek at scale.
    Surviving a span. The largest or dearest thing. Buying everything. Give each one its beats, what it promises,
    why it hooks (read for reasons: escalation, a counter on screen, stakes as a number, the reveal), and a
    generic name the game may use.
  - **An ability seed for each format (LN10) [judged].** Give it as a capture or containment act, never a kill
    (LN12 (3)).
  - **The on-screen grammar.** Counters for days, money and people left. Captions, the thumbnail face as a type,
    cuts, sound beds. Say which parts are generic and which belong to one channel or platform. This stands in
    for the parity table T2 cannot have (D1).
  - **Game shows and elimination fiction, for reasons:** the challenge show, the dystopian game show, the
    reality house where people are locked in. Name what each owns.
  - **The belongs rows (LN12 (1)).** The real man's name and its spellings, likeness and voice. His channels,
    companies, brands, products and shows. His recurring cast, who are real people. The platform's marks: its
    name, logo, play-button shape, award plaques and player interface. Say which "Beast" compounds belong to his
    companies (decision D5). Each row gets an `instead`.
  - **Not a target (LN12 (4)).** The real events around the real shows that the game must never joke about. List
    them as belongs rows of kind `phrase` with `instead: ""`, tagged and read. Do not retell them.
- **May:** trademark registers through their own search APIs. The press's reporting of the channel's production
  guidance, for reasons only.
- No pictures are fetched (rule 8).

### 6. `comedy`
- **Paths:** `comedy.md`, `belongs/comedy.json`
- **Must (LN11, LN12 (4)):**
  - **Why one thing can scare or amuse:** incongruity, benign violation, relief, and the horror-and-humour
    argument in the philosophy of art. Read the papers or their publishers' pages, not summaries.
  - **Works that set a cheerful format over horror.** Children's-television parody. Mascot horror. A test
    chamber with a cheerful host. Game-show dystopias. Cute-dark games. Creature comedies. Mockumentary horror.
    A film where an office runs the horror as a show. Games whose comedy is emergent: Content Warning, Lethal
    Company. Read each for its reason: who plays it straight, where the dread sits, where the laugh lands.
  - **The devices:** the straight man, deadpan register, escalation of scale, timing, the reveal, the bright
    voice over dread, the camera as lens, bureaucratic understatement. For each, cite a work that uses it.
  - **Where it fails:** a joke that drains the dread, a horror that makes the joke cruel, whiplash, laughing at a
    victim. Give LN12 (4)'s split as a test a line can be held to: horror is the place and the things in it, and
    comedy is how the Beast sees them.
  - **Where comedy lives in a card game:** names, flavour, intents, the shop, the loss screen, a host's lines.
    Give examples from the games read. Hold every proposed line to `docs/yard/harness/WORDS.md`: something a
    person would say aloud.
- Belongs rows for each work's own characters, creatures and lines.

### 7. `capture`
- **Paths:** `capture.md`, `belongs/capture.json`
- **Must (LN8, LN12 (3)):**
  - **Capture as the way a fight ends,** read for reasons (L80). For each work: what is scarce, what the capture
    costs, what a caught thing gives back, and how failure, escape or breach works. Read:
    - weaken then chance: the monster-catching games, through Bulbapedia's API;
    - trap at low health: Monster Hunter;
    - stun then pull: Luigi's Mansion;
    - wrangle then trap: the ghost-hunting games;
    - talk, then spare: Undertale;
    - negotiate: Shin Megami Tensei;
    - catch and use: Palworld, Cassette Beasts;
    - catch the aberrant: Dredge;
    - work on what is contained, and suppress a breach: Lobotomy Corporation's management loop;
    - defeated guests become pages: Library of Ruina;
    - seal or contain on a board: Pandemic, Arkham Horror and Eldritch Horror, Horrified, Ghost Stories, through
      BoardGameGeek's API.
  - **One card pool's imprison effects:** Magic's "exile until this leaves" pattern, counted through Scryfall's
    search API with the query and date. Also Hearthstone's Dormant and Freeze, read.
  - **A typology of capture decisions:** weaken then chance; hold for a time; meet a condition; pay to hold;
    capacity; conversion (caught into card); escape and breach. Count which works use which [counted].
  - **The nearest deckbuilders.** Cite delve's `deckbuilders.md` for the fifteen games it read (path-form, rule
    3). Add the capture angle for Library of Ruina, Lobotomy Corporation and Cult of the Lamb.
  - **The copy checks:** one line for each nearest game's defining capture mechanic (kind `mechanic` in
    belongs), and the standing check against Slay the Spire's turn. The checks against the yard's own games
    are `house`'s.
  - What a fight that ends in a cage needs, from the works read: a win without hit points at zero, a hold that
    can fail, what the run keeps [inferred].

### 8. `house`
- **Paths:** `engine-costs.md`, `what-binds.md`, `engine/**`, `belongs/house.json`
- **Must.** No web.
  - **`engine-costs.md`: what the engine carries at this head.** About 95 commits to `yard/packages/core`
    landed after delve's account [counted: `git log --oneline 90876505..HEAD -- yard/packages/core`, by the
    architect]. Read the delta from delve's `engine-costs.md`, and do not rewrite what still holds. Cost each
    candidate kind S, M or L from the code [inferred], with what the client draws today. The kinds:
    - an enemy taken out of a fight without dying;
    - a hold that can break, by a timer or a strength;
    - a caged thing that becomes a card or a power;
    - a fight won when every enemy is held;
    - cage slots on the board;
    - a run-level collection that grows and can breach between fights;
    - a counter on screen;
    - an audience or views meter as a resource.
  - **The probe.** Run delve's probe unchanged from `yard/`:
    `node ../docs/yard/delve/research/engine/probe-search.ts --game delve --seeds dev:0..10 ...`. Write its
    output into `engine/`. Use dev seeds and one worker slot. Copy the probe only if it no longer runs, and say
    why.
  - **`what-binds.md`.** Cite delve's `what-binds.md` for the every-game rows that hold unchanged. Add:
    - the rows that bind beast: LN6 to LN12, BRIEF 5.26 and the ledger (`docs/yard/harness/owner-ledger.md`);
    - the yard's spent stories and turns (Four Dollars and delve), as copy checks for T2 and T3;
    - the house SCP card game: what it already does (breach, hazard, containment), read by `git show`, so beast
      is not that game under new names.
  - **Belongs rows:** the names, places and characters of the yard's own games. Add the house SCP game's own
    invented names, owner "this repository's SCP card game", with the line that reuse must be a choice.
  - Run `pnpm yard ledger check` only if `git status` shows it wrote nothing. Do not run `yard check`: it writes
    `run/verdicts/`.
- **Tests:** `engine/` holds output only, unless the unit writes code. Code gets a test.

## The join (the integrator)

`research.md` merges the readers. It belongs to no unit. After a checkpoint commit for each unit's paths, the
integrator does these things:

1. Writes `research.md`:
   - **The gate.** Counts, with the commands that made them.
   - **1. Findings that should change what later stages do.**
   - **2. The space of capture mechanics, and the copy checks.** From capture and house.
   - **3. What the game may use.** The send-up's lines (format), the SCP licence and the entries (licence).
   - **4. Story frames, tone and look directions.**
     - 4.1: three or four frames, from the readers' frame seeds. Each frame honours LN8 (lock everything up) and
       LN12 (4) (horror is the place, comedy the Beast's eye).
     - 4.2: tone rules, from comedy.
     - 4.3: look directions, from look.
     - 4.4: every proper name the research proposes, in one list.
   - **5. What binds and what the engine carries.** From house.
   - **6. Where readers disagree.**
   - **7. What the findings mean for T2, T3, T4, T6 and W1.**
   - **8. Forks left open.**
   - **9. What the readers could not reach.**
   - **Belongs to one work.** The table, as printed by `tools/belongs.py table`.
2. Runs `python3 entries/entries.py add` for every SCP entry named anywhere in the folder that `entries.json`
   lacks, then `entries.py check research.md`. An entry that comes back other than usable is named in §3 as not
   for the game.
3. Runs `tools/belongs.py check research.md --section "4.4"`. Every hit is either removed from §4.4 or
   answered there in a line.
4. Runs `tools/tags.py` on research.md and the eight readers. States the counts in the gate section.
5. Runs the tools' tests: `tools/test_tools.py`, `references/test_measure_refs.py`, `entries/test_entries.py`,
   and any test `house` wrote.
6. Runs `measure_refs.py measure` once from an empty cache, to prove references.json regenerates from the list.
7. Runs `pnpm game --game beast`. Only documents change, so the loop should be unchanged.
8. Files any ask the hand-offs name but no unit filed.

## What the verifier can break

Each of these breaks must turn a check red:

- An untagged bullet planted in a reader. Expected: `tags.py` lists it.
- A citation to a missing row. Expected: unresolved.
- A host written into a References row. Expected: listed as an address.
- A picture source that cannot be fetched, and one of kind `page`. Expected: `failed` names the first, and the
  script refuses the second.
- A changed `measure.py` hash. Expected: `method` differs, and the test fails.
- A mutated chroma, red plus orange or band edge in `measure_refs.py`. Expected: a value test fails.
- A not-free picture planted in an entry's fetched data. Expected: `not used`. A seed marking it usable is
  refused.
- A brand name from `belongs/format.json` planted in a test file with other case and punctuation. Expected:
  `belongs.py check` lists it.

The verifier also re-measures three references from an empty cache and compares them with `references.json`. It
re-reads the licensing records of three entries, and checks every name in §4.4 against the belongs files and
`entries.json`.

## Fetch load

6 of the 8 units fetch from the web: `look`, `genre`, `licence`, `format`, `comedy` and `capture`. The cap is 8.
`tools` and `house` read only the repository. Browser fallbacks go one at a time, through the lock in rule 9.
`genre` and `licence` both read the SCP Wiki. Each pauses between requests.

## Decisions

- **D1. No founder's parity table.** The theme names no game beyond the reference game. Alternative: count SCP –
  Containment Breach as the founder and write `parity.json`. Overrule: a late note naming a founder game; a
  gap-brief round then writes it in reference/parity.json's shape, plus `serves`.
- **D2. Sources by site and title, never by address.** The unit and verifier texts bar a reference named by an
  address, and the Public rule bars hosts. Fetch scripts keep public API endpoints, because that is code.
  Alternative: delve's address column. Overrule: a late note allowing addresses in References tables.
- **D3. SCP authors' bylines are recorded.** LN12 (2) asks for credit by entry, and the licence requires it.
  The bylines are public credits of third parties, not accounts of this run. Alternative: keep page names only,
  and fetch bylines when the credits are built. Overrule: a late note reading the Public rule to cover bylines.
- **D4. The belongs list is machine-readable,** one file a reader plus a checker. It is what every later stage
  checks names against. Alternative: delve's Markdown table only. Overrule: drop `belongs/` and keep the table.
- **D5. "Beast" alone is not on the list.** It is the owner's word for the hero (LN6). Its brand compounds are.
  Alternative: list the bare word and rename the hero. Overrule: a late note.
- **D6. Adopt and copy, do not redo.** delve's deckbuilder reading is cited. Its tools and measure script are
  copied and adapted, and its probe is run as it is. Promotion to the harness is asked for (T1-tools).
  Alternative: fresh tools for beast. Overrule: drop the copies once the harness ships shared tools.

## What was done and what is open

**Done:** this contract. That is the owed work mapped to units, data shapes A to E, the split into 8 units whose
paths are disjoint, the join's steps, the verifier's breaks, and the asks each unit files.

**Open:**
- The harness has no browser slot. This stage uses a lock folder under `run/notes/`.
- The research tools stay copied per game until the harness promotes them (`T1-tools`, filed by `tools`).
- The repository's licence notice is the owner's choice (`T1-notice`, filed by `licence`).
