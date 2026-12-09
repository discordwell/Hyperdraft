# T1 r1 p0, architect: the contract and the split

Stage T1 (research) of `delve`, round 1, shape `build`. The lane is words; its folder is printed by
`pnpm yard stage where T1 --game delve`. Every path below is from that folder's root.

## What this round owes

LN6 governs the scope. Research was done by hand before the run. It is on the trunk in
`docs/yard/delve/research/`: `research.md`, eight reader files and `check.md`. This round adopts that research and
does not repeat the reading. It does three things:

| Owed | Source of the debt | Unit | Where it lands |
|---|---|---|---|
| 40 real references as a source list, each with hue, chroma and edge measures | DESIGN 2.2, T1 row; research.md finding 18 (35 measured, hue only) | `refs` | `references/sources.json`, `references/references.json`, look.md's measures table |
| The parity table, because the theme names another game | DESIGN 2.2, T1 row; DESIGN 6.6; research.md section 8 (left open) | `founder` | `parity.json`, `parity.md` |
| Every reference figure carries its population (3.4) | DESIGN 2.2, T1 row | every unit, for each figure it adds | the unit's own file |
| The gaps in research.md section 8 | LN6 | `refs` (look), `founder` (genre), `board` (deck, siege), `dig` (craft, the reading after the check), `folk` (story), `engine` (engine, binds) | each reader's own file |
| research.md updated: gate, finding 18, section 8, references 460 onward, the "Belongs to one game" list | research.md is the merge of the readers | the integrator (the join) | `research.md` |
| A check that every claim carries a tag and every citation resolves | the gate | `tools` | `tools/` |

All the paths above are under `docs/yard/delve/research/`.

## The gate, part by part

The gate in `graph.ts` reads: every claim tagged read, counted, inferred or judged; 40 references with no stops.

- **Every claim tagged.** Each unit tags each claim it writes, in its file's own style. `tools/tags.py` lists
  every untagged block and every citation that does not resolve. Each unit runs it on its own files if the tool
  has landed. The integrator runs it on `research.md` and on all nine reader files, then states the count in
  research.md's gate section, as round 0 did.
- **40 references.** This run has stops (1, 2, 3), so fewer than 40 does not fail the gate. The T1 row still asks
  for 40 measured references, so `refs` measures at least 40. Round 0 measured 35. This round adds the six games
  that look.md could not reach. If one of them cannot be reached, `refs` uses a substitute.
- **The row's other parts.** `refs` writes the hue, chroma and edge measures. `founder` writes the parity table.
  Every unit gives a population for each figure it adds.

The architect writes no content. Every item above belongs to a unit or to the join.

## Rules every unit keeps

These rules are part of each unit's contract. Each unit's brief carries the harness's own rules as well.

1. **Paths.** Write only the paths of your unit (see "The units"), plus your report and notes under `run/`.
   `check.md` records round 0's independent check, so no unit writes it. `research.md` belongs to the join. No
   unit writes `yard/games/delve/**` or `yard/packages/wiki/**`.
2. **Fold, do not append.** Put new facts where they belong in your file, and correct any claim that the new
   reading proves wrong. Do not add a "round 1" section: write the result, not the process. Rewrite the file's
   "Not reached" section (some files call it "Could not reach") so that it lists only what is still not
   reached. For each item, say what was tried: the site's API, then the browser (L55).
3. **Tags.** Give every claim one tag: `[read Rn]` (a source states it), `[counted]` (with the method),
   `[inferred]` (from named claims) or `[judged]` (an opinion, with whose). A table or list may instead sit under
   a caption that tags it. A size S, M or L is always inferred.
4. **References.** Add rows to your file's existing References table. Keep its columns, and continue its ids
   from the last one. Give a public address, written the way the file already writes addresses. Never write a
   private host, an IP address, a key or an account name. Fill "Used for".
5. **Population.** Every figure says what it was measured on: which players, mode or difficulty, sample size,
   dates and version (DESIGN 3.4). A store screenshot set says which screenshots and the date it was listed.
6. **Reasons, not numbers (L80).** When a reference game's number goes toward a later stage's brief, also write
   the reason behind it.
7. **Belongs to one game.** If you meet a name, creature, character, look or term that is one work's property,
   add a row to your file's "Belongs to one game" table, with the generic word to use instead (LN7).
8. **Fetching.** Try the plain page first. If it fails, try the site's own API (`api.php?action=parse&prop=
   wikitext` on wikis, a store's JSON, the Wayback Machine's availability API). Use the browser only after
   that (L55). Use one browser at a time across the stage (`slots.browsers`). Take it with
   `mkdir run/notes/T1-r1-browser.lock`, which fails if another unit holds it, and give it back with `rmdir`.
   Close every browser you open. At most 8 agents fetch at once. This split has 5 fetching units.
9. **No target numbers.** A target's number lives only in `yard/harness/targets.ts`. Do not copy one into any
   file.
10. **Pictures are not committed.** Fetched images stay in a cache outside the repository. The data names each
    picture by its store screenshot id or its Commons file title (the `References` type's comment in
    `yard/tools/art/check/rules.ts` says the same).
11. **Check, then hand off.** If `tools/tags.py` exists when you finish, run it on your files and fix every
    line it lists, or name each remaining line in your report as a non-claim. End your report with the
    hand-off block (shape D below).

## Data shapes

### A. The references (`refs`)

There are two files: the list, kept by hand, and the measures, generated from the list.

```ts
// references/sources.json: the list, written by hand (from look.md's 35 rows and the new ones)
type Family = "block and voxel" | "dig and night" | "the founder" | "dioramas, toys, low-poly"
            | "paper, print, wood" | "card and tactics";          // look.md's family column
type Direction = "A" | "B" | "C" | "D" | "E";                     // look.md's five directions
type PictureSource =
  | { kind: "steam"; appid: number; id: number }                  // a screenshot in appdetails' `screenshots`, by id; fetched at path_full
  | { kind: "commons"; title: string }                            // "File:...", fetched 1920 px wide, or the original if smaller
  | { kind: "page"; site: string; page: string; image: string };  // a public page (press kit, official site) and the image on it
type SourceRef = {
  id: string;                 // a stable slug: "terraria"
  name: string;               // "Terraria"
  family: Family;
  directions: Direction[];    // the directions whose "References" line cites it; [] for none
  cite: string;               // its look.md reference id: "R13"
  population: string;         // "the store's first six screenshots, as listed on 2026-12-08"
  pictures: PictureSource[];  // usually 6
  added?: true;               // added this round: not among round 0's 35
};
type Sources = { written: string; refs: SourceRef[] };            // written: an ISO date

// references/references.json: written by measure_refs.py, never by hand
type Spread = { mean: number; p10: number; median: number; p90: number };   // rules.ts Spread, same quantiles
type OrangeSplit = { brown: number; tan: number; vivid: number };          // shares of all pixels, look.md's thresholds
type PictureMeasure = {
  source: PictureSource;
  size: [number, number];     // as fetched
  colour: Colour;             // measure.py's colour object, unchanged (pixels.ts Colour)
  orange: OrangeSplit;
  edges: { picture: number;   // measure.py kind "picture": edge share at 300 px wide
           plate: number;     // kind "plate": the whole 1920 x 1080 cover-cropped frame
           band: number };    // kind "plate": rows 430 to 880, where figures stand (the busyness anchor's measure)
  upscaled: boolean;          // the source was smaller than 1920 x 1080, so its plate edges read low
};
type RefMeasure = Omit<SourceRef, "pictures"> & {
  n: number;                  // pictures measured
  pictures: PictureMeasure[];
  mean: {                     // over its pictures, each weighed alike
    bands: Record<Band, number>; saturated: number; black: number; chroma: number; L_mean: number;
    redOrange: number; orange: OrangeSplit; dominant: Band;
    spread: number;           // exp(Shannon entropy) of the saturated pixels' band shares (look.md's Spread)
    edges: { picture: number; plate: number; band: number };
  };
  roundZero: { dominant: Band; redOrange: number; black: number; L_mean: number } | null;  // look.md's row before this round; null when added
};
type DelveReferences = {
  game: "delve";
  method: string;             // measure.py's hash, as pixels.ts method(): sha256 of measure.py, first 12 hex
  measured: string;           // ISO date
  refs: RefMeasure[];
  summary: {                  // over references, each weighed alike, not over pictures
    n: number;
    bands: Record<Band, Spread>; redOrange: Spread; chroma: Spread; saturated: Spread; black: Spread;
    edgePicture: Spread; edgePlate: Spread; edgeBand: Spread;
  };
  failed: { id: string; source: PictureSource; why: string }[];   // every picture not fetched or not read; never dropped silently
};
```

The script's interface:

```
python3 references/measure_refs.py fetch   references/sources.json [--cache DIR]
python3 references/measure_refs.py measure references/sources.json --out references/references.json [--cache DIR] [-j 2]
python3 references/measure_refs.py table   references/references.json      # look.md's measures table as Markdown, chroma and edge columns added
```

- The script runs `yard/tools/art/check/measure.py measure JOBS.json` unchanged, as a subprocess. Each picture
  gets two jobs: kind `picture` and kind `plate`. The colour comes from the `picture` job.
- The cache is `$DELVE_REF_CACHE`, or `<tempdir>/yard-delve-refs` when that is not set. A second run fetches
  nothing it already holds.
- Run `-j` at 2 or fewer. The sim-worker slots belong to the sims.

### B. The founder's parity table (`founder`)

The rows have the shape of the first game's `yard/harness/reference/parity.json` `screens.rows`, plus `serves`,
because L80 says a reference game is read for its reasons.

```ts
// parity.json
type ParityRow = {
  screen: string;             // "Crafting table"
  affordances: string[];      // what the player can do there
  words_at_rest: string;      // the words on the screen before anything is hovered
  serves: string;             // the player's need it meets, read for its reason (L80): what T2 answers when it marks the line absent
  source: string;             // the reference ids it was read from: "genre R70, R71"
  checked: string;            // "read at <source> on <date>", or "not checked against a source"
  tag: "read" | "inferred" | "judged";
};
type Parity = {
  meta: { unit: "T1 founder"; written: string; game: string;
          population: string;     // the edition, version and mode read: survival, with the date of the wiki reading
          tags: Record<"read" | "inferred" | "judged", string>;
          note: "DESIGN 6.6: each line is marked present or absent with its reason at T2 and G2" };
  screens: { rows: ParityRow[] };
};
```

`parity.md` shows the same rows as a table, with its sources and limits. It cites `genre.md`'s reference ids, and
new sources go into genre.md's References table. So parity.md has no table of its own. A row names an
affordance and its need, never the founder's interface look (LN7).

### C. The tools (`tools`)

```
python3 tools/tags.py FILE.md [FILE.md ...]
    research.md: sections 1 to 8 only. A reader file: the whole file except its References and
    "Belongs to one game" sections and fenced code.
    Prints  <file>:<line>: untagged: <the block's first 80 characters>
            <file>:<line>: unresolved: <the citation>
    Exits 0 when nothing is listed, 1 otherwise.
python3 tools/refs.py new      prints research.md References entries, numbered from the list's last + 1, for every
                               reader row that no entry's closing bracket names yet; rows with one normalised
                               address merge into one entry
python3 tools/refs.py check    every reader row is named by some entry's bracket; every bracket id exists in its
                               file; every [read: <reader> Rn] in research.md resolves. Exits 1 on any miss.
python3 tools/test_tools.py    stdlib unittest, with planted fixtures
```

- **Blocks.** A block is a bullet, a paragraph, a table row or a bold headline, as round 0's census split them.
  A block is tagged when it holds `[read`, `[counted`, `[inferred` or `[judged`. A block is also tagged when it
  sits under a caption: a paragraph that carries a tag and introduces the table or list right below it. A
  finding's bold headline takes its bullets' tags. A heading is never listed.
- **Readers.** genre is `genre.md`, deck is `deckbuilders.md`, craft is `craft-build-dig.md`, siege is
  `siege-and-space.md`, look is `look.md`, story is `story-sources.md`, binds is `what-binds.md`, engine is
  `engine-costs.md`, check is `check.md`, and added is research.md's `[added An]` entries.
- **Resolution.** Only `R<n>` and `A<n>` ids are resolved. Section marks (`§3`) and binds' letter codes are not
  resolved.
- **Reference rows.** A row of the first table under a file's `## References` heading. Columns are found by the
  header names: `#` or `Id`, `Code`, `Title`, `Where`, `Used for`. To normalise an address, drop the scheme, a
  leading `www.`, a trailing `/` and a trailing parenthesised note. Compare repository paths as written.
- **Tests.** A planted untagged bullet is listed. A table under a tagged caption is not listed. A citation to a
  missing row is unresolved. A new address gets the next number. Two rows with one normalised address give one
  entry. An address already named in a bracket gives no new entry.

### D. The hand-off (every reader unit, in its report)

The join reads these headings from each report and folds them into research.md.

```
## Hand-off to the join
### Section 8: closed        - "<the section 8 line, short>": what was read [tag: file Rn]
### Section 8: still open    - "<line>": tried <the page>, <its API>, <the browser>: <what came back>
### Findings                 - finding <n>: <the corrected or added claim, with its tag and file id>
                             - new: <headline>; <bullets, each tagged>
### Forks                    - K<n>: <what changed in its options or in what settles it>
### Belongs to one game      - <not ours> | <use instead> | <tag>
### New references          - <file> R<n>: <title>. <address>.
```

If a heading has nothing under it, write "none".

### E. The engine probe (`engine`)

```
node engine/probe-search.ts --seeds <dev seeds> --decisions N > engine/probe-search.json     # from yard/, as the harness runs .ts
type SearchProbe = {
  game: "noir"; seeds: number[]; beam: number; cap: number;       // beam and cap read from sim's turn-search, not typed in
  decisions: { seed: number; turn: number; plays: number; expansions: number; leaves: number; ms: number }[];
  summary: { decisions: number; expansions: Spread; leaves: Spread; ms: Spread };
};
```

The probe imports `yard/packages/sim` read-only and counts through the search's own hooks or a wrapper. It edits
no file in `yard/packages`. If nothing can count without an edit, say so, and leave the probe out. It runs one
worker, on dev seeds.

## The units

All of them run side by side. The ids below are in the order of `units`.

### 1. `tools`
- **Paths:** `docs/yard/delve/research/tools/**`
- **Owes:** `tags.py`, `refs.py` and `test_tools.py`, to shape C. No web.
- **Done when:** `python3 tools/test_tools.py` passes. Both tools also run on today's research.md and reader
  files, and their listings are given in the report. Round 0 counted 3 untagged non-claims in sections 1 to 8;
  the report says where its count differs, and why.
- **Tests:** `tools/test_tools.py`.

### 2. `refs`
- **Paths:** `docs/yard/delve/research/look.md`, `docs/yard/delve/research/references/**`
- **Owes:**
  1. `sources.json` for round 0's 35 references, taken from look.md's rows (store app ids, the 28 Commons file
     names).
  2. At least 5 references added from look.md's unreached list: Hytale, Vintage Story, Veloren, Luanti, Paper
     Mario, Tearaway. Each gets a picture source and a stated population. Where one cannot be reached, use a
     Steam game the research already cites, in this order: SteamWorld Dig 2, Noita, Spelunky 2, Valheim, Deep
     Rock Galactic, Darkest Dungeon. That keeps the visual and mechanic references the same games.
  3. If a public source with a stated population exists, measure the founder's base game too.
  4. `measure_refs.py` to shape A, run, and `references.json` written.
  5. Look.md's measures table regenerated by `table`, with chroma and edge columns.
  6. Look.md's "The references, looked at" section extended to the added games.
  7. Look.md's Method updated: full-size pictures, both edge kinds, and the orange split.
  8. Look.md's "Not reached" rewritten.
- **The round-0 check:** for each of the 35, print round 0's values beside the new ones. List every reference
  whose dominant band changed, or whose red plus orange or near-black moved by more than 3 points, with the
  cause (for example a changed screenshot list).
- **May:** retry the two dropped Commons searches (Froebel's gifts, papercraft, toy-brick piles); read the
  founder's Wikipedia article past 100,000 characters; establish whether the brick and minifigure shapes are
  registered trademarks.
- **Ask, filed at finish:** one line in `run/asks.jsonl`:
  `{"id": "T1-refs", "from": "words", "to": "harness", "what": "delve's references, measured for hue, chroma and edge, are in docs/yard/delve/research/references/references.json (measure_refs.py). The art check reads yard/tools/art/check/references/<game>.json (check-files): record delve's there before T6's gate, and let References.covers.sources hold a store screenshot (appid and id) besides a Commons title.", "status": "open"}`
- **Tests:** `references/test_measure_refs.py` checks four things. The method hash equals the one pixels.ts
  computes. Spread matches rules.ts on a fixture. The summary weighs references alike. A picture that cannot be
  fetched lands in `failed`.

### 3. `founder`
- **Paths:** `docs/yard/delve/research/genre.md`, `docs/yard/delve/research/parity.json`,
  `docs/yard/delve/research/parity.md`
- **Owes:** the founder's parity table, to shape B. Cover the screens a survival player meets in the first hours:
  starting a world, the world with its bar and meters, the inventory and its small grid, the crafting table and
  recipe book, the furnace, a chest, sleeping and the night, death and respawn, the goals screen, the map. Also
  cover the screens the material ladder reaches: enchanting, the anvil, trading. Read them at minecraft.wiki
  through its api.php. Each row has a `serves` line.
- **Must, from genre.md's "Could not reach":**
  - The founder's funnel: the share of players who finish its last boss, from console achievement or trophy
    rates, with the platform and sample.
  - HowLongToBeat figures for the games genre.md names.
  - The founder's 2009 survival posts, through the Wayback Machine.
- **May:**
  - First-night stories from Reddit's JSON listing.
  - The lava-death lists.
  - The Dragon Quest wiki through its API.
  - TerraFirmaCraft.
- **Ask, filed at finish:** `{"id": "T1-parity", "from": "words", "to": "harness", "what": "delve has a second parity table, the founder's screens, in docs/yard/delve/research/parity.json (reference/parity.json's screens shape, plus serves). T2's gate (6.6) and G2 mark its lines beside Spire's 15; a parity check needs to read a game's own table from its docs folder.", "status": "open"}`
- **Tests:** none unless it writes a script.

### 4. `board`
- **Paths:** `docs/yard/delve/research/deckbuilders.md`, `docs/yard/delve/research/siege-and-space.md`
- **Must.** These feed T3's board fork (K13), finding 12, and the bench draft in LN10:
  - Slot and board sizes read at a source, and how they grow over a run: Wildfrost's board, Marvel Snap's slots
    a location, Monster Train's floor capacity.
  - Into the Breach's turns a mission.
  - Backpack Hero's adjacency rules and its combat energy rule, and Backpack Battles' adjacency rules.
  - Slice & Dice's enemy targets.
  - How Inscryption's opponent is scripted.
  - Fight lengths in turns for any of the games read.
  - Run lengths for Balatro, Inscryption, Wildfrost, Dicey Dungeons and Fights in Tight Spaces.
- **May:**
  - Into the Breach's 2019 design talk (a free recording, if one exists).
  - A designer statement on Monster Train's infinite combos.
  - Published bots for Monster Train, Into the Breach, Marvel Snap, and kingdom and miner games.
  - Steam's review counts, through `appreviews` with explicit parameters.
  - The refused review pages.
  - 7 Days to Die's pathing changes, and the Thronefall podcast.
- **Leaves:** Don't Starve's hound figures "in play" stay open, because no unit plays the game.

### 5. `dig`
- **Paths:** `docs/yard/delve/research/craft-build-dig.md`
- **Must:**
  - The seventh licensed tabletop product: the role-playing game's crafting rule, read in its book or a rules
    preview. That closes finding 1's sample, which LN3's check rests on.
  - Turn-based games where things fall (K39), for example Snakebird, Jelly no Puzzle and Baba Is You's FALL.
  - Dome Keeper's dig and defend rules, through its wiki's API.
  - Deep Rock Galactic's board game digging rules.
  - Incan Gold's deck composition.
- **May:**
  - Card Survival's rule text.
  - The Orléans rulebook.
  - The DominionStrategy pages.
  - Polygon's Stacklands piece, and PC Gamer's Loop Hero and Dome Keeper reviews.

### 6. `folk`
- **Paths:** `docs/yard/delve/research/story-sources.md`
- **Must.** These are the bargain-with-the-deep and underworld sources that finding 14 and LN8 point to:
  - Nash on El Tío.
  - The Tedlock and Christenson Popol Vuh translations: the Xibalba parts, and the names, to check against
    signatures.
  - The scholarly works behind the knocker and kobold pages: James, Briggs, Sikes.
- **May.** These are colliery-only sources. Read them only for what is not scrip, a union or a flood (LN8):
  - Culture.pl's skarbnik entry, and the whistling.
  - The Smithsonian canary article.
  - The Seven Whistlers.
  - Podgórscy.

### 7. `engine`
- **Paths:** `docs/yard/delve/research/engine-costs.md`, `docs/yard/delve/research/what-binds.md`,
  `docs/yard/delve/research/engine/**`
- **Must.** No web.
  - Read the files the two readers did not reach:
    - `docs/yard/noir/story-v2/for-the-harness.md`
    - the owner ledger, row by row, for the rows that bind delve
    - the client's input specs
    - `yard/packages/wiki`
    - `yard/tools/art`
    - the deck lab's internals
    - the first game's content lints
    - `view.ts`
  - Find Q4a's state, and say where it was read.
  - Run `pnpm yard ledger check` only if `git status` shows it wrote nothing. Do not run `yard check`, because
    it writes `run/verdicts/`, which belongs to the harness.
  - Run the probe in shape E, to set measured costs beside finding 12's arithmetic (about 90 leaf evaluations a
    decision today).
- **Leaves:** the beam test on a board waits for T3's throwaway simulations (LN10), because no board exists yet.
- **Tests:** if the probe has code paths that can fail silently, test them in `engine/probe-search.test.ts`.

## The join (the integrator)

`research.md` merges the readers. All units run side by side, so no unit can wait for the others: the integrator
writes it. It is no unit's path. After it commits a checkpoint for each unit's paths, it does six things:

1. It folds each report's hand-off (shape D) into findings 1 to 18 and sections 6, 7 and 8, and into the "Belongs
   to one game" list. It also adds `parity.md`, `parity.json` and `references/` to the file table at the top.
2. It runs `tools/refs.py new` and appends the entries it prints as references 460 onward, with a line that says
   what they are. It then runs `tools/refs.py check`.
3. It rewrites finding 18 and the gate section's "Owed beyond the gate" paragraph to say what is now met, with
   counts. The counts are: references measured, their population, and which parity table now exists.
4. It runs `tools/tags.py` on research.md and on every reader file, and restates the gate's line 1 from that
   count.
5. It runs `pnpm game --game delve`. Only documents change, so the loop should be unchanged.
6. It runs `measure_refs.py measure` once from a clean cache. This proves that the references file regenerates
   from the list.

## What the verifier can break

The verifier tries these deliberate breaks. Each one must turn a check red:

- An untagged bullet planted in a reader file. Expected: `tags.py` lists it.
- A reader row removed from a References table. Expected: `refs.py check` fails.
- An unreachable picture added to `sources.json`. Expected: `failed` names it.
- A changed measure.py hash. Expected: `method` differs from pixels.ts.
- A duplicate address planted in two readers' rows. Expected: `refs.py new` prints one entry.

The verifier also re-measures three references from the list and compares them with `references.json`.

## Fetch load

5 of 7 units fetch from the web: `refs`, `founder`, `board`, `dig` and `folk`. The cap is 8. `tools` and `engine`
read only the repository. Browser fallbacks go one at a time, through the lock in rule 8.

## What was done and what is open

**Done:** this contract. That is: the owed work mapped to units, data shapes A to E, the split into 7 units whose
paths are disjoint, the join's steps, and the asks each unit files.

**Open:**
- The art check cannot read delve's references until the harness records them in
  `yard/tools/art/check/references/` (ask `T1-refs`).
- Until the harness reads a game's own parity table, T2 marks the founder's table by hand (ask `T1-parity`).
- If no public source with a stated population exists for the founder's base game, only its spin-offs stand
  for it.
- The beam test on a board stays with T3.
- The harness has no browser-slot lock. This stage uses a lock folder under `run/notes/`.
