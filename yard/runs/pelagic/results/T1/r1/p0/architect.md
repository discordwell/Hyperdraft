# T1 r1 p0, architect: the contract and the split

Stage T1 (research) of `pelagic`, round 1, shape `build`. The lane is words: `pnpm yard stage where T1 --game pelagic`
prints its folder, and every path below is from that folder's root. `run/` is `yard/runs/pelagic/` in the trunk's
checkout. "The folder" is `docs/yard/pelagic/research/`. Today is 2026-12-19.

The theme, as the owner wrote it (`run/run.json`): "It's a game about fighting through teh deep sea but it plays like
MTG." How it is read: the run is a roguelike deckbuilder, and Slay the Spire stays its reference (L5; intake kept L5
beside LN2003, `run/decisions.tsv`). The fight plays like Magic: The Gathering in rules a Magic player knows on sight
(LN2003, LN2028). Nothing that is Magic's own is taken: its card names and text, mana symbols, tap symbol, colours'
identities and colour-pie wording, frames, art, set and world names, and its trademarked keyword names (LN2026,
LN2027). The setting is the deep sea, fought down through (LN2002). The deck holds its own mana: a starter deck, basic
mana pulled in freely, a button that balances the mana (LN2004 to LN2006, LN2030), and card rewards that lean to the
deck's colours (LN2008, LN2031).

## What this round owes

No research for pelagic exists: `docs/yard/pelagic/` is absent at the lane's head (`afd7a92af`), and nothing was done
by hand before the run. These bodies of earlier work are adopted, cited and not repeated:

- **The reference game and its pool** (`docs/yard/research/`): `spire-economy.md`, `reference-parity.md`,
  `reference-spikes.md`, `card-craft.md`, `dual-use-systems.md` and `reference-mechanic-share.md` (the LN177 share,
  counted twice and checked). L5's "one card pool is enough" is met by these.
- **delve's deckbuilders** (`docs/yard/delve/research/deckbuilders.md`): fifteen games, Monster Train, Inscryption and
  Wildfrost among them.
- **beast's growth** (`docs/yard/beast/research/growth.md`): LN76 for six games (its D5 table).
- **last-train's and only-skating's readers of the kind** (`docs/yard/last-train/research/genre.md` section 2, the D1e
  table; `docs/yard/only-skating/research/genre.md` section 2), and **only-skating's account of the engine and the yard**
  (`docs/yard/only-skating/research/engine-costs.md`, written at `4f39e6467`, and `what-binds.md`).
- **only-skating's founder table** (`docs/yard/only-skating/research/parity.json`, `founder.md`): the shape of a second
  parity table, done once before.
- **The harness's research tools** (`yard/tools/research`): `refs.py` is now the one reference script (ask
  `T1-refs-tool`, answered); `names.py`, `titles.py` (with `--of` for a catalogue), `belongs.py`, `tags.py`,
  `entries.py`. They are run on the folder, never copied.

No research in the repository reads Magic's mana, Magic's rules or the deep sea [counted: `grep -rli` for "karsten",
"hypergeometric", "bathypelagic" and "bioluminescen" over `docs/`, 0 files]. The repository's own Python deckbuilder
holds a mana base picker (`src/decks/heuristics/manabase.py`, read with `git show HEAD:<path>`; the lanes are sparse):
`mana` and `house` cite it as what the repository already does, not as research.

| Owed | Source of the debt | Unit | Lands in the folder |
|---|---|---|---|
| The kind a player expects; the single-player games that play like Magic or keep its combat: what each kept and dropped, how its screen makes blocks and responses plain | T1 usual gaps; B5.25-kind, L5, L80; LN2003, LN2024 (its second half), LN2028 | `kin` | `kin.md`, `belongs/kin.json` |
| The foe both ways, an opponent with a deck of its own or a foe with shown intents, and which evidence favours which | LN2024 (its first half), LN2029, L8, L80 | `foe` | `foe.md`, `belongs/foe.json` |
| Magic as a Magic player knows it: its rules read for its makers' reasons, its screens as a parity table, and how its Limited sets share their mechanics and join their lines | T1 usual gaps (the founder's screens); B5.25-kind; LN2003, LN2028, LN177, LN2013, LN2014 | `magic` | `magic.md`, `parity.json`, `belongs/magic.json` |
| What is Magic's own and what any card game may hold; the titles of Magic's cards, sets and worlds | LN2026, LN2027, LN2003; B5.26-send-up; T1 usual gaps (titles) | `owned` | `owned.md`, `belongs/owned.json`, `titles/**` |
| The mana mathematics for the button: sources by deck size and curve, coloured sources by cost, the hypergeometric reasoning, small decks, cheap draw, other sources; the tools that already answer it | LN2023, LN2007, LN2006, LN2030 | `mana` | `mana.md`, `mana/**`, `belongs/mana.json` |
| A growing deck when the deck holds its own mana (LN76): starters, what a card taken must beat, basic mana pulled in, rewards that lean to the deck's colours | LN76, LN2004, LN2005, LN2008, LN2031 | `growth` | `growth.md`, `belongs/growth.json` |
| The deep sea as it is and as games and fiction tell it: zones, life, the descent, the works and their names, story frames | LN2002; B5.25-kind; B5.26-send-up | `deep` | `deep.md`, `belongs/deep.json` |
| The measured visual references of the deep, the yard's own looks measured beside them, the look directions | the gate (`research.references`); LN2025, LN2018, LN2034 | `look` | `look.md`, `references/**`, `belongs/look.json` |
| What the engine carries for a Magic-like fight and the deck's mana; what binds the game; what the yard has spent; the game's own words | T3.draft "engine size"; T2.draft "no story another game has spent"; LN2022; B5.26-send-up | `house` | `engine-costs.md`, `what-binds.md`, `engine/**`, `belongs/house.json`, `belongs/own.txt` |
| One research.md that joins them, the folder's own test, and the owner's title searched | T1 integrator; the gate's names lint | the join | `research.md`, `test_research.py`, `names/**` |

**Not owed, and why:**

- **An entries file.** Nothing is taken under a share-alike licence. No picture is generated or committed (LN2033), the
  references are measured in a cache and never shipped, and wikis are read for facts (D6).
- **A new count of the LN177 share in the reference.** It is counted and checked in `reference-mechanic-share.md`.
  `kin` cites it. `magic` counts only what a Magic Limited set shares, which no file holds.
- **A new reading of beast's six growth games or delve's fifteen deckbuilders.** These are cited, not read again.
- **The harness-wide gaps in `docs/yard/research/gap-*.md`.** They are the harness's, not this theme's.

## The gate at the base

`pnpm yard check --stage T1 --game pelagic` in the lane at `afd7a92af`: `research.tags` **fail**, examined 0,
"docs/yard/pelagic/research holds no research.md". After the round it must read research.md and every reader its table
names, pass `refs.py verify`, lint the belongs list, find `names/searched.json` complete with its table in research.md,
and count at least the limit `research.references` of measured references (read the number in
`yard/harness/targets.ts`), none failed. The research tools' tests pass at this head: `test_tools.py` 60,
`test_refs.py` 38, `test_names.py` 6.

Probes at planning, in the architect's scratch:

- **The yard's looks can be read.** One kept composed screen of The King Below
  (`art-runs/yard-delve/final/voxel/screens/meadow-1920x1080.png`) came from Git LFS with `git show HEAD:<path> | git lfs
  smudge <path>`, and `yard/tools/art/check/screen.py measure` read it unchanged. It leads emerald, with emerald, cyan,
  azure, blue and violet each holding 5% or more. The deep sea's own hues are hues the yard has already spent.
- **Magic's card names fill a titles list.** Scryfall's search in its checklist view, saved as HTML, lists about 175
  cards a page of 33,379. `titles.py fill --of ... --take table --column 3` wrote 173 names from page 1. A two-faced
  card stays one title, "A // B", so a name equal to one face is not caught (ask `T1-titles-faces`).
- **The gate needs a searched title.** `names.py lint --research` on a folder with no `names/searched.json` fails: "the
  research proposes a working title at least". The join searches the owner's title, Pelagic (LN2001).

## Rules every unit keeps

1. **Paths.** Write only your unit's paths (below), and your report and notes under `run/`. research.md,
   test_research.py and `names/` are the join's. Write nothing under `yard/` and nothing in another unit's file. Every
   fetched page, log, cache and working copy goes in your scratch folder: `pnpm yard stage scratch T1 --game pelagic
   --round r1 --part p0 --seat <your seat>` in the trunk checkout's `yard/`. Run Python with `TMPDIR` set to that
   folder.
2. **Read what exists first.** Each unit's "Reads first" list is research already done. Cite it and add only what it
   lacks. Units run side by side: state a claim from your own reading, not from another unit's file.
3. **Tags.** Every claim carries one, as `yard/tools/research/tags.py` reads them:
   - `[read Rn]` for your own References table.
   - `[read: <repository path> Rn]` for another folder's reader (`docs/yard/beast/research/growth.md R3`).
   - `[read: <repository path>, section <n>]` with no id, for a file with no References table (`docs/yard/research/*.md`,
     the code, the ledger, a verdict file).
   - `[counted: how, over what]`, `[inferred: from ...]` or `[judged]`. Never a bare `[counted]`, `[read]` or
     `[inferred]`.
   - A table or list may sit under a caption that carries a tag. A block that holds a tag ends with one. A size S, M or
     L is always inferred. Cite no other reader of this folder by its short name. Put no word before an R id that is
     not a reader's short name.
4. **Sources are named, never addressed.** End with `## References`: `| Id | Site | Title | Read | Used for |`, ids R1
   upward. Site is a site's name ("the MTG Wiki", "Scryfall", "Wizards of the Coast's site", "Steam store, app 646570",
   "Wikimedia Commons", "NOAA Ocean Exploration", "English Wikipedia"), never a host. Read gives the date and the route
   (page, API or browser). No address, host, key or account goes in any document or data file of the folder: tags.py
   searches every `.json` and `.txt` under it. Write paths from the repository's root, never from a home folder.
5. **Population.** Every figure says what it was counted on: what, where, when, which version, set or patch. A store's
   review count gives its query and date. A search count gives the search, as words, and its date.
6. **Reasons, not numbers (L80).** Beside any number a later stage might use, write the reason its makers had, read
   from their talks, articles, patch notes or designer columns. A later stage takes the reason, not the number. A
   figure you remember and did not read is a direction: read it, or leave it out. The figures Magic players quote
   (seventeen lands in forty cards, twenty-four in sixty, Karsten's ninety per cent) are directions until read.
7. **Belongs rows (B5.26-send-up, LN2026), shape B.** For each name, character, creature, place, brand, logo, look,
   texture, interface, sound, phrase or defining mechanic that is one work's or one real person's or company's, add a
   row to your `belongs/<unit>.json`. Write a work's `owner` exactly as shape B gives it. Write a name row (the work's
   title as a match string) only for a work your unit holds by shape B's partition; for a work another unit holds,
   write only look, mechanic, character or phrase rows, with match strings of their own.
   - A match string is specific to its row. It is never one of `belongs/own.txt`'s lines. A one-word match string that
     is a dictionary word needs the row's `common` field saying why the word is tied to its work in a card game set in
     the deep sea; lint lists it otherwise. List each in your hand-off under "Kept words".
   - A design a player would know by sight (a card frame, a symbol, a creature's silhouette, an interface) is a `look`
     row with `match: []` and a `look` line. Say in `instead` which cues are the trope's or any game's and free.
   - Lint your own file alone: copy `belongs/own.txt` (shape H, as written here, if `house` has not written it yet) and
     your file into a `belongs/` folder in your scratch, and run `python3 -B yard/tools/research/belongs.py lint --dir
     <that folder's parent>`. Then lint the real folder. A problem in another unit's file while it writes is not yours.
   - A unit with no row to write writes no belongs file.
8. **What the game takes nothing of (LN2026, LN2027, B5.26-send-up).** Research names Magic's and Wizards of the
   Coast's property only to list it, and never proposes it for the game under that name or another. No unit fetches,
   saves or measures a picture of Magic: no card, card art, card frame, symbol, Arena or Magic Online screen, or
   Wizards' mark (D2). A page holding such pictures may be read for its words. No real person's face, and no company's
   mascot, is fetched as a picture. A real disaster at sea (the 2023 loss of a tourist submersible among them) is a
   fact to record, never a joke or a level: research proposes no use of it.
9. **Fetching (L55).** Try the page first. If it fails, try the site's own API: `api.php?action=parse&prop=wikitext`
   on a MediaWiki wiki, Steam's `appdetails` and `appreviews` with explicit parameters, Scryfall's API, Wikimedia
   Commons' API, the Wayback Machine's availability API. Pause between requests to one site, at least one second on
   Scryfall. Use the browser only after both, and only through the machine's slot: from the lane's `yard/`, `node
   packages/lock/bin/lock.ts --browser "<what>" -- <command>`. Close every browser you start. A source still out of
   reach goes under `## Not reached` with what the page, the API and the browser gave.
10. **No target numbers.** A target's number lives only in `yard/harness/targets.ts`. Name a limit by its id.
11. **Questions and seeds, not designs or names (D4).** No unit proposes a card, rule, number, relic or proper name for
    pelagic. Formulas and tables (`mana`) are research: they take the design's numbers as arguments and pick none.
    Each reader ends in questions for later stages (shape E). `deep` also gives story-frame seeds (shape F), with no
    names in them; `look` gives directions by letter. The owner's words stand in every question: the fight plays like
    Magic in rules a Magic player knows on sight (LN2003); a run starts from a starter deck (LN2004); the player pulls
    basic mana into the deck freely between fights (LN2005, LN2030); one button balances the deck's mana and says why in
    one line, and the player can overrule it (LN2006, LN2030); rewards lean to the deck's colours and never to nothing
    (LN2008, LN2031); the foe is an open fork (LN2029); Pelagic's colours, cards, names, symbols and frame are its own
    (LN2027).
12. **Check, then hand off.** Run `python3 -B yard/tools/research/tags.py --dir docs/yard/pelagic/research
    docs/yard/pelagic/research/<your file>.md` and fix every line it lists. Lint your belongs file (rule 7). If you
    wrote a titles file, run `titles.py lint --dir docs/yard/pelagic/research`. If you wrote code, run its tests. End
    your report with the hand-off (shape I), then what was done and what is open, with no follow-up automation offered
    (P17).
13. **Write the result.** Short, plain sentences. No story of the reading.

## Data shapes

### A. A reader file

```markdown
# <What it reads, in a line>

<One paragraph: what it reads, for which rows, the date, and what it adopts from earlier research. Tagged.>

## 1. Findings
- <strongest first; each a claim, tagged, citing this file's sections or ids>

## 2. ... <the unit's own sections, holding its shape D tables>

## <n>. Copy checks            (every reader but house and mana; shape G)
## <n>. Frames                 (deep only; shape F)
## <n>. Questions for later stages
- <shape E, one bullet a question>

## Not reached
- <source>: tried <the page>, <its API>, <the browser>: <what came back>

## References
| Id | Site | Title | Read | Used for |
```

tags.py reads everything but References, Not reached, "Belongs to one work" and fenced code. Copy checks, frames and
questions are read, and each carries a tag.

### B. A belongs row, its owner, and who holds which work

```ts
// belongs/<unit>.json, linted by yard/tools/research/belongs.py
type Kind = "name" | "person" | "character" | "creature" | "place" | "brand" | "logo" | "look" | "texture"
          | "interface" | "sound" | "phrase" | "mechanic";
type BelongsRow = {
  id: string;        // "<unit>-<n>", stable: "owned-12"
  name: string;      // as written or seen: "the tap symbol, a turned arrow in a circle, Magic's"
  kind: Kind;
  owner: string;     // exactly one of the formats or fixed strings below
  match: string[];   // lower case, specific to this row; [] for a mechanic, or a row checked by eye
  look?: string;     // a row checked by eye: what it looks like, in a line
  common?: string;   // a one-word dictionary match string kept: why it is this work's in a deep-sea card game
  instead: string;   // the trope, rule or generic idea the game may use; "" when nothing stands in
  why: string;       // tagged and cited: "[read R4]"
};
type Belongs = { unit: string; written: string; rows: BelongsRow[] };   // written: "2026-12-19"
```

**Owner formats** (belongs.py `OWNER_FORMS`):

| A work that is | Owner string |
|---|---|
| a video game | `a video game (<title as its store page heads it>)` |
| a board, card or tabletop game | `a board game (<title>)` |
| a film | `a film (<title>, <year>)` |
| a television series | `a television series (<title>)` |
| a song | `a song (<title>, <first performer>)` |
| a book, or a series of them | `a book (<title>, <author>)` |
| a short story | `a short story (<title>, <author>)` |
| a comic | `a comic (<title>, <publisher>)` |
| a brand, mascot, slogan or company's mark | `a company (<the company that holds the mark>)` |
| a real person | `a person (<name>)` |
| a club, institution or society | `an organisation (<name>)` |
| a site | `a site (<name>)` |
| one of this yard's games | `this yard's game (<title>)` |

**Fixed strings for works more than one unit meets.** Copy them exactly:

| Work | Owner string | Holds the name row |
|---|---|---|
| Magic: The Gathering: its cards, names, text, symbols, frames, colour pie, worlds, characters and coined words | `a board game (Magic: The Gathering)` | `owned` |
| Wizards of the Coast's own marks: its name, logos, the planeswalker symbol, its trade dress | `a company (Wizards of the Coast)` | `owned` |
| Magic: The Gathering Arena | `a video game (Magic: The Gathering Arena)` | `owned`; `magic` writes its interface and look rows |
| Magic Online | `a video game (Magic: The Gathering Online)` | `owned` |
| MicroProse's Magic of 1997 (Shandalar) | `a video game (Magic: The Gathering (MicroProse, 1997))` | `kin` |
| Duels of the Planeswalkers and Magic Duels | `a video game (<the release's title as its store page heads it>)` | `kin` |
| Forge, the open-source rules engine and its Adventure mode | `a video game (Forge)` | `kin` |
| Slay the Spire | `a video game (Slay the Spire)` | `kin` |
| Hearthstone | `a video game (Hearthstone)` | `kin` |
| Legends of Runeterra | `a video game (Legends of Runeterra)` | `kin` |
| Eternal | `a video game (Eternal Card Game)` | `kin` |
| Dominion | `a board game (Dominion)` | `growth` |
| Subnautica | `a video game (Subnautica)` | `deep` |
| Lovecraft's sea stories | `a short story (<title>, H. P. Lovecraft)`, with a line on its public-domain status as read | `deep` |
| Jules Verne's Twenty Thousand Leagues Under the Seas | public domain: no row unless a later stage could copy a modern edition's invention (say why) | `deep` |

**Who holds which other work** (writes its name row). A work missing here goes to the first unit, in `units` order,
that reads it. The join settles a clash.

| Unit | Holds |
|---|---|
| `kin` | single-player games that play like Magic or keep its combat (Shandalar, Forge, Duels of the Planeswalkers, Magic Duels, Hearthstone and its solo modes, Legends of Runeterra and Path of Champions, Eternal, Gwent and Rogue Mage, Mythgard, Shadowverse, The Elder Scrolls: Legends, Faeria, Inscryption), Slay the Spire, and any other deckbuilder it reads |
| `foe` | games read for their foes alone (Into the Breach, Monster Train, Wildfrost, Cobalt Core, Dream Quest, Griftlands, Darkest Dungeon), and any AI opponent or bot with a name of its own |
| `magic` | none of Magic's names; Arena's interface and look rows only |
| `owned` | Magic: The Gathering, Wizards of the Coast, Hasbro, Arena, Magic Online, and every name Magic holds (cards, worlds, sets, characters, coined keywords, creature types of its own) |
| `mana` | tools and sites it reads that have names a game could echo (a deck site, a data site), if any |
| `growth` | Dominion, Star Realms, Hero Realms, Ascension, Dicey Dungeons, and any other game it reads that no unit above holds |
| `deep` | deep-sea games, films, books, songs and comics; their creatures, places, vessels and characters; real submersibles and the institutions that run them; real persons of the deep's history |
| `look` | games and pictures read only for their look; look rows for any work, under the strings above |
| `house` | this yard's games (Her Mark, The King Below, Everybody Back In, Mothlight, Last Train, Only Skating) |

Real species, zones and phenomena of the sea are nature: no row. A work in the public domain (Verne, Melville, Andersen,
Haeckel's plates, a myth of a sea monster) needs no row unless a later stage could copy a modern work's own invention;
say why in a line when you write one.

### C. The references (`look`)

Two files: the list, kept by hand, and the measures, written by `refs.py measure`, never by hand. The gate verifies the
measures' seal.

```ts
// references/sources.json: the list, by hand (refs.py's own docstring says each field)
type Family = "the glow" | "the midnight" | "the floor" | "the vessel" | "the plates" | "the deep games" | "the table";
type Direction = "A" | "B" | "C" | "D" | "E";
type PictureSource =
  | { kind: "steam"; appid: number; id: number; file: string }   // a screenshot in appdetails' list, pinned by its file
  | { kind: "commons"; title: string };                          // "File:..."
type SourceRef = {
  id: string;                // a stable slug: "comb-jelly-okeanos"
  name: string;
  family: Family;
  directions: Direction[];   // the look directions that cite it; [] for none
  cite: string;              // its look.md References id: "R7"
  population: string;        // "the store's first six screenshots, as listed on 2026-12-19"
  medium?: "photographs" | "paintings";   // absent for a game; plates, prints and lithographs are "paintings"
  pictures: PictureSource[]; // a game usually 6; a Commons set 1 to 8 files
};
type Sources = {
  game: "pelagic";
  written: string;
  families: Family[];        // the closed list above, in this order: a reference of another family is refused
  directions: "ABCDE";
  hues: {                    // blue counted (D12): the sea pulls to it, and the yard's looks lead near it
    "yellow + lime": ["yellow", "lime"]; "green + emerald": ["green", "emerald"]; "cyan + azure": ["cyan", "azure"];
    "blue": ["blue"]; "violet": ["violet"]; "magenta + rose": ["magenta", "rose"];
  };
  refs: SourceRef[];
};
```

```
python3 -B yard/tools/research/refs.py measure  --dir docs/yard/pelagic/research --cache <scratch>/refs [-j 2]   # --only ID,ID rewrites the file with those alone: use it on a scratch copy
python3 -B yard/tools/research/refs.py verify   --dir docs/yard/pelagic/research
python3 -B yard/tools/research/refs.py table    --dir docs/yard/pelagic/research [--orange]   # look.md's measures table
python3 -B yard/tools/research/refs.py counts   --dir docs/yard/pelagic/research
python3 -B yard/tools/research/refs.py hues     --dir docs/yard/pelagic/research
python3 -B yard/tools/research/refs.py pictures --dir docs/yard/pelagic/research --only ID,ID
```

- `-j` is 2 or fewer: the sim workers are the sims'.
- No source is a picture of Magic or of Wizards of the Coast (rule 8, D2).

### C2. The yard's looks (`look`), measured beside the references

refs.py takes only store and Commons pictures (ask `T1-yard-looks`). Until the harness answers, `look` measures the
yard's looks with the art check's own `screen.py`, unchanged, on copies in its scratch, and keeps the numbers in look.md:

```
git ls-tree --name-only <commit> art-runs/yard-<game>/final/<style>/screens/        # the kept screens, by name
git show <commit>:<path> | git lfs smudge <path> > <scratch>/yard-looks/<game>/<file>  # one picture, from Git LFS
python3 -B yard/tools/art/check/screen.py measure <scratch>/yard-looks/jobs.json      # [{"path": ...}, ...]
```

Each yard game's style is its manifest's `art.style` (`yard/games/<id>/game.json`). The kept screens at planning:
beast `gloss` 5, delve `voxel` 12 and `print` 4, last-train `night-line` 5, only-skating `hot-rose` 5, at 1920 x 1080
[counted: `git ls-tree` of each `final/<style>/screens/` at `affc5a5ed`, names ending `1920x1080.png`]. Her Mark's look
is `art-runs/yard-noir`; Mothlight has no art run.

```
Y   look, a row a yard game (in look.md; no file of raw output is committed: it holds the scratch's paths):
| Game (title, id, style) | What was measured: n screens, at <commit>, the folder | Lead band | Bands at 5% or more | Hues held |
| Near-black | Chroma | Edges in the figure band | The kept finals' red plus orange and lead, as its T6 and G1 verdicts record them | Cite |
```

The last column reads `yard/runs/<game>/verdicts/T6.json` and `G1.json`, check `art.hue-spread` [read: path, check id].

### D. The units' tables

Each table sits under a tagged caption, or carries a tag in each row's last cell. Columns come as given and in this
order, so the join can lay the tables side by side. A unit may add columns at the right. Each row below is one table row,
broken to fit.

```
D1e  kin, a row a thing a player of the roguelike deckbuilder expects (last-train's D1e rows, cited, then one column):
| What a player of the kind expects (a verb, a step of the run, a screen) | Where the reference shows it |
| What a Magic-like fight changes about it | Cite |

D1  kin, a row a single-player game that plays like Magic or keeps its combat:
| Game (year; the release read) | The run: one fight, a ladder, a map, a campaign | The foe: a deck of its own, intents, scripted, mixed |
| Mana: sources in the deck, a count that grows each turn, other; kept or dropped | Colours: how many, what they gate |
| Creatures that stay: where, how many | Attack and block: who picks blockers, one or many, lanes |
| Instant speed: kept, cut or narrowed, and how | What it dropped of Magic, and the makers' reason |
| How its screen makes a block plain | How its screen makes a response plain | Cite |

D2  foe, a row a game:
| Game | The foe's kind: a deck of its own (how built), intents (how far ahead shown), scripted, mixed |
| What the player sees of the foe's next act | What the foe's AI must decide, and what is said of its play (population) |
| How difficulty rises: the foe's deck, extra resources, rules, more foes | The makers' reason | Cite |

D2f foe, a row a claim either way:
| Claim | Favours: a deck of its own, or intents | Evidence: read or counted, with its population | How strong (judged) | Cite |

D3r magic, a row a rule a Magic player knows on sight:
| Rule, in plain words (no Magic card text, no symbol) | Where Magic states it: the Basic Rules or the Comprehensive Rules, by section |
| Since when, and what changed (read) | The makers' reason (read: designers' columns, talks, the rules managers) |
| How Arena shows it: the parity row | Cite |

D3s magic, a row a named mechanic of a Limited set (LN177, LN2013):
| Set (code, year) | Mechanic | Cards that make it | Cards that read or pay it off | Of the set's cards | How counted (the search, as words, and its date) | Cite |

D3b magic, a row a way a Limited set joins its lines (LN2014):
| Set | The lines (two-colour pairs or themes) | The cards that join them: kind (signpost, bridge, other) and count | The makers' reason | Cite |

D4  owned, a row a thing a Magic player would know as Magic's:
| Thing | Kind (shape B's kinds) | Magic's own, or any card game's (judged) |
| Evidence: a registration, a patent, a coinage and its date, other games' use (population) | What any card game may hold instead |
| Belongs row id, or none | Cite |

D4k owned, a row a keyword Magic uses:
| Keyword | Coined by Magic, or an English word (dictionary; first printed use read) |
| Other card games' word for the same rule (population: which games) | Belongs row id, or none | Cite |

D5t mana, a row a published figure:
| Figure | Where: author, site, title, date | The deck it was for: size, format, mulligan rule | The reasoning behind it |
| Reproduced by table.py: yes, no, or how far | Cite |

D5k mana, a row a tool or rule that sets or smooths a deck's mana:
| Game or tool | What it answers: how many sources, which colours, the opening hand | How it decides (read) |
| What the player sees and can overrule | The makers' reason | Cite |

D5s, D5l mana: the coloured-sources table and the source-count table, as `table.py md` prints them from tables.json (shape K).

D6  growth, a row a game (beast's D5 columns, then two more):
| Game | Starter: size and what it holds | How weak: a starter card's output beside the reward cards (population) |
| What a card taken must beat | How a large deck is priced: remove, skip, upgrade, transform, other |
| Mana in the deck: the starter's sources, how a player adds or removes them, what a source taken must beat |
| How offered cards are chosen (class, colour, clan, rarity), how far they lean toward the deck, and whether they ever offer nothing outside it |
| The makers' reason | Cite |
    For beast's six games the first five columns are taken from beast's growth.md D5, cited, and only the rest is read.

D7z deep, a row a zone of the sea, as a source bounds it:
| Zone (depth bounds, as read) | Light | Pressure | Temperature | Life a player would know | Cite |

D7l deep, a row a creature or phenomenon:
| Creature or phenomenon | Zone and depth | What it does: hunts, lures, glows, hides, migrates, swarms | Cite |

D7w deep, a row a work of the deep (game, film, book, song, comic):
| Work (kind, year) | Its deep: what is down there, who goes, and why | The descent's shape: a dive, a base, a voyage, a run |
| What the player or hero fights, and how | Tone: dread, wonder, comedy; what is played straight | Public domain, or whose | Cite |

D7e deep, a row a thing a player of deep-sea games expects (a verb, a step of the run, a screen):
| What a player expects | Where the games show it | Cite |

D8  house, a row a kind (the kinds K1 to K13 are listed under the unit):
| Kind | Row | What it needs | What the engine has at this head (file, symbol) | What the client draws today | Size S, M or L | Cite |
```

### E. A question for later stages

```markdown
- **Q-<unit>-<n>** (<row ids>; <stage: T2, T3, T4, T6 or A3>): <the question>? <One line on what in the references
  raises it.> [inferred: from <this file's section or table, or its ids>]
```

Ids are stable: `Q-mana-1`, `Q-foe-4`. tags.py now holds both ways: an id research.md's "Questions" section lists that
no reader defines, and one a reader defines that research.md does not list.

### F. A story-frame seed (`deep`)

```markdown
- **F-deep-<n>** (<row ids>): <who the player is and what they want down there>; <what the deep holds against them,
  and why the way is down>; <where dread and wonder sit, and what is played straight>. [judged]
```

Each seed holds LN2002 (fighting through the deep sea) and LN2003 (the fight plays like Magic: say what the deck, the
mana and the creatures that stay are, in the seed's world). It names no person, place or vessel (rule 11).

### G. A copy check

```
| Game | Its defining thing | What this game shares with it | The line that keeps this game its own | Row |
```

The line is judged; the rest is read. Row is the `mechanic`, `look` or `name` row id in your belongs file. One row a
nearest work; the join makes one table of them. Magic: The Gathering itself is `owned`'s row, the standing check for
every stage: the game keeps the rules a Magic player knows and takes nothing that is Magic's own.

### H. `belongs/own.txt` (`house`), exactly these lines

```
# The owner's own words for pelagic (LN2001, LN2002, LN2004 to LN2006, LN2008; 2026-12-19). No match string is one of them (the architect's decision D5, 2026-12-19). "MTG", "Magic" and "the gathering" are Magic: The Gathering's (LN2003, LN2026), so they are not here.
pelagic
deep sea
the deep sea
starter deck
basic mana
mana
mana button
autobalance
mana colours
mana colors
card rewards
```

### I. The hand-off (the end of every unit's report)

```
## Hand-off to the join
### Findings          - <headline>: <bullets, each tagged, citing your file's sections or ids>
### Copy checks       - <your shape G rows' games, one line each>
### Frames            - <your F ids>, or none
### Questions         - <your Q ids, each with its rows and stage, one line each>
### Kept words        - <each one-word dictionary match string kept: its row id and its `common`>, or none
### Saved lists       - <each catalogue page saved for a titles list: site, page title, the scratch folder, and whether titles.py fill read it>, or none
### For later stages  - T2 | T3 | T4 | T6 | A3: <one line each that applies>
### Not reached       - <source>: tried <the page>, <its API>, <the browser>: <what came back>
### Asks filed        - <ask id>, or none
```

Write "none" under a heading with nothing in it.

### J. `parity.json` (`magic`), in the shape of `yard/harness/reference/parity.json`

```json
{ "meta": { "unit": "T1 magic", "written": "2026-12-19",
            "game": "Magic: The Gathering Arena (the screens of the game the theme names, LN2003; the architect's D1)",
            "population": "<the release, platform and modes read, and how and when>",
            "tags": { "read": "...", "inferred": "...", "judged": "..." },
            "note": "DESIGN 6.6: each line is marked ours, changed or absent with its reason at T2 and G2" },
  "screens": { "rows": [ { "screen": "...", "affordances": ["..."], "words_at_rest": "...",
                           "serves": "<why the screen is there, with its own tag: [read Rn], [inferred: from ...] or [judged]>",
                           "source": "<the site and page title, never an address>", "checked": "<the date or version read>" } ] } }
```

Load it with the harness's reader, from the lane's `yard/`: `node --input-type=module -e "import { parityTables } from
'./harness/reference/parity.ts'; console.log(parityTables('pelagic').map(t => t.rows.length))"`. Both tables print.

### K. The mana tables (`mana`)

`mana/table.py` is the research's own script, Python's standard library only, with its test. It computes; it fetches
nothing. `mana/tables.json` is written by it from the parameters the file records, never by hand.

```ts
// mana/tables.json
type Cost = { generic: number; pips: number };   // "2 + CC": two of any colour and two of one colour. No Magic symbol.
type Params = {
  decks: number[];        // deck sizes: every size from 15 to 40, and the published tables' sizes for the checks
  hand: number;           // the opening hand
  draws: number;          // cards drawn each turn after the first
  play: ("first" | "second")[];   // whether the player's first turn draws
  mulligan: string;       // "none", or the rule the published tables assume, as the script models it (read)
  consistency: number;    // the probability asked: the published writing's, read with its reason
  costs: Cost[];          // the cost shapes tabled
  meanCosts: number[];    // the average costs of the source-count table
  cheapDraws: number[];   // cheap card-draw spells in the deck, for the source-count table
};
type SourcesRow = { deck: number; cost: Cost; turn: number; play: "first" | "second"; sources: number; p: number };
type CountRow = { deck: number; meanCost: number; cheapDraws: number; sources: number; how: string };
type Check = { figure: string; cite: string; deck: number; ours: number; theirs: number; agrees: boolean };
type Tables = { written: string; method: string; params: Params; sources: SourcesRow[]; counts: CountRow[]; checks: Check[] };
// cite names mana.md's own id ("mana.md R3"); no address
```

```
python3 -B docs/yard/pelagic/research/mana/table.py build  --out docs/yard/pelagic/research/mana/tables.json [params...]
python3 -B docs/yard/pelagic/research/mana/table.py again  docs/yard/pelagic/research/mana/tables.json   # rebuilds from its params; exit 1 on any difference
python3 -B docs/yard/pelagic/research/mana/table.py md     docs/yard/pelagic/research/mana/tables.json   # mana.md's D5s and D5l
python3 -B docs/yard/pelagic/research/mana/table.py answer docs/yard/pelagic/research/mana/tables.json --deck N --demand "<cost shapes by colour>"
python3 -B -m unittest discover -s docs/yard/pelagic/research/mana -p test_table.py
```

- `answer` prints the sources by colour a deck needs, with the one line the button would show (LN2030's form: "N
  sources: a of one colour, b of another, for a curve of c"). It is a worked formula for T3, not the game's code.
- **Tests:** the hypergeometric function against brute-force enumeration on a deck small enough to list; each published
  figure the unit reads (D5t) reproduced within the source's own rounding, or listed as not reproduced with why;
  sources needed never fall as pips or turn rise at one deck size; `again` passes on the committed file and fails on a
  file with one value changed.

## The units

All nine run side by side. Eight fetch from the web; `house` reads the repository only. Every path is from the
repository's root.

### 1. `kin` (B5.25-kind, L5, L80, LN2003, LN2024's second half, LN2028)

- **Paths:** `docs/yard/pelagic/research/kin.md`, `docs/yard/pelagic/research/belongs/kin.json`
- **Reads first:** `docs/yard/last-train/research/genre.md` section 2 (D1e) and `docs/yard/only-skating/research/genre.md`
  section 2; `docs/yard/delve/research/deckbuilders.md` 2.1, 2.2, 2.4 and 3; `docs/yard/research/reference-parity.md`;
  `docs/yard/research/card-craft.md`; `docs/yard/research/reference-mechanic-share.md`.
- **Must:**
  - **The kind (D1e).** Take last-train's D1e rows, cited. Add only what a fight that plays like Magic changes about
    each: a map, rewards, relics, rest, shops and the boss read beside a deck that holds its own mana.
  - **The games that play like Magic alone (D1).** A row each, read for its makers' reasons:
    - MicroProse's Magic of 1997 (Shandalar), the first single-player run of Magic;
    - Forge and its Adventure mode;
    - Duels of the Planeswalkers and Magic Duels, their campaigns;
    - Arena's solo play, as one row, read only for what it keeps against a computer (`magic` reads Arena's screens);
    - Hearthstone's Dungeon Run and the solo adventures after it;
    - Legends of Runeterra's Path of Champions;
    - Eternal's Forge and Gauntlet;
    - Gwent's Rogue Mage;
    - Mythgard, Shadowverse, The Elder Scrolls: Legends and Faeria, their campaigns;
    - Inscryption, cited from delve where it holds;
    - any other found by the Steam store's searches and tag pages for single-player card games with mana sources in
      the deck, attackers and blockers (give the queries and the date).
  - **Kept and dropped.** For each: mana sources in the deck or a count that grows by itself, colours, creatures that
    stay, attackers and blockers and who picks the blocks, answers at instant speed, and what each dropped of Magic,
    with the makers' reason (L80).
  - **The screen.** For each, how a block is made plain (arrows, lanes, a drag, a declare step, a confirm) and how a
    response is made plain (a stack shown, a pass button, auto-pass, timers, a pause on the foe's act). These are the
    columns T3 reads for LN2028's "kept only if the screen can make them plain".
  - **The LN177 share.** Cite `reference-mechanic-share.md`; count nothing again.
  - **Copy checks:** Shandalar, Hearthstone's Dungeon Run, Path of Champions, Eternal's Forge, Inscryption.
- **Questions,** at least these subjects: which of Magic's fight a single-player roguelike fight keeps, and what the
  nearest games' cuts cost them; how the screen makes a block and a response plain on a phone's width (LN2009 is
  another kit's; the question is the fight's); what the kind's screens need beside a battlefield; what keeps this game
  from reading as Shandalar or Hearthstone's Dungeon Run.
- **Not:** the foe's kind as a fork (`foe`); Magic's rules and Arena's screens (`magic`); what is Magic's own
  (`owned`); the mana maths and the tools that set a deck's mana (`mana`); starters and rewards (`growth`).

### 2. `foe` (LN2024's first half, LN2029, L8, L80)

- **Paths:** `docs/yard/pelagic/research/foe.md`, `docs/yard/pelagic/research/belongs/foe.json`
- **Reads first:** `docs/yard/research/reference-parity.md` (the reference's enemies) and `spire-economy.md`;
  `docs/yard/delve/research/deckbuilders.md` 2.2 and 2.4 (Inscryption's queued cards, Wildfrost's counters);
  `docs/yard/research/llm-players.md` and `rl-player-feasibility.md` (what the yard knows of a computer that plays a
  card game); the ledger row L8 (`yard/harness/ledger/rows.json`).
- **Must:**
  - **The foe in each kind (D2).** A row each:
    - foes with shown intents: Slay the Spire (the makers' reasons for intents, from their talks and posts), Monster
      Train, Wildfrost, Into the Breach, Cobalt Core, Inscryption's queued cards, Dream Quest;
    - foes that play from a deck of their own: Shandalar's wizards, Forge's computer player, Hearthstone's Dungeon Run
      bosses, Path of Champions' bosses and powers, Eternal's Gauntlet and Forge opponents, Gwent's Rogue Mage, Arena's
      bot play;
    - mixed: a foe with a deck and a shown next act, where a game has one.
  - **What the foe's computer must decide** for each kind, and what is written of how well it plays: reviews with their
    query and date, forum and wiki pages, makers' posts. A foe with a deck must also be dealt bad draws: read what the
    games do about a foe's mana screw.
  - **Difficulty.** How each raises it: the foe's deck, extra mana or life, rules of its own, more foes.
  - **The evidence both ways (D2f).** For each claim, which way it points, its evidence, and how strong it is
    [judged]: readability (can the player see the threat and plan blocks?), fairness (does a foe's bad draw or the
    player's feel earned?), variety per foe, the cost to build and tune a deck per foe, how a shown intent sits beside
    creatures that stay and blocks, what players say. Then say which evidence favours which, in one paragraph, and what
    T5's probe would have to show to settle it (LN2029). L8 makes intents the default unless the design shows better.
  - **Copy checks:** Slay the Spire's intents, Hearthstone's Dungeon Run bosses, Inscryption's queued cards.
- **Questions:** what a foe with a deck must hold to read as a Magic opponent; what of its next act a foe shows when it
  holds creatures and answers; whether a foe with a deck can be dealt mana trouble the player does not resent; what each
  kind asks of the yard's pilot and tuning (house sizes it).
- **Not:** what each Magic-like game kept of Magic (`kin`); the engine's cost (`house`).

### 3. `magic` (B5.25-kind, LN2003, LN2028, LN177, LN2013, LN2014; the founder's screens)

- **Paths:** `docs/yard/pelagic/research/magic.md`, `docs/yard/pelagic/research/parity.json`,
  `docs/yard/pelagic/research/belongs/magic.json`
- **Reads first:** `yard/harness/reference/parity.json` and `yard/harness/reference/parity.ts` (the shape and the
  reader); `docs/yard/only-skating/research/parity.json` and `founder.md` (a founder's table done before);
  `docs/yard/research/reference-parity.md`; `docs/yard/research/reference-mechanic-share.md` (how the LN177 share was
  counted).
- **Must:**
  - **The rules a Magic player knows on sight (D3r).** Read from Wizards' Basic Rules and the Comprehensive Rules, and
    from the makers' writing on why: the deck that holds its lands and spells; one land a turn; coloured costs and
    colourless costs; the mana curve; the turn's steps (untap, upkeep, draw, main, combat, second main, end); tapping;
    creatures that stay, and the turn they cannot attack; attackers declared, blockers chosen by the defender, several
    blockers on one attacker, damage both ways, damage that wears off at the turn's end; instants and the stack, and
    priority; life, and losing by an empty library; the mulligan; the graveyard; the card types; the evergreen
    keywords read as rules (flying and reach as who may block whom). LN2028's list first. Say since when each holds and
    what changed, with the reason read (Garfield's own writing on lands and colours, Rosewater's columns, the rules
    managers' notes). Write each rule in plain words: no card text, no symbol.
  - **The founder's screens (`parity.json`, shape J).** Arena, Magic's digital release a player knows. One row a screen
    of its own: home, the deck builder (with its control that adds lands), the deck list, the collection, the
    mulligan, the play screen (its battlefield rows, the hand, the library and graveyard, life totals, the phase
    ladder, the stack, the pass and resolve button, full control, timers, the attack and block arrows, targeting), the
    game's end, the draft pick, limited deck building (basic lands added), events and queues, the store, and any other
    the game shows. For each: its affordances, its words at rest, `serves` (why it is there, read, with its own tag),
    its source by site and page title, and the date or version read. Routes: the MTG Wiki, Wizards' Arena pages and
    patch notes, the store page and its screenshots read for their words (no picture is fetched into a cache or
    measured: rule 8), the browser. The table must load with the reader (shape J's command).
  - **Arena's own interface** as belongs rows of kind `interface` or `look`, under Arena's owner string, `match: []`.
  - **A Limited set's share (D3s; LN177, LN2013).** On two recent Limited sets: each named mechanic, the cards that
    make it and the cards that read or pay it off, out of the set's cards, counted by Scryfall's search (the search as
    words, and its date). This gives the pool stage a Magic-native comparison beside the reference's share.
  - **How a set joins its lines (D3b; LN2014).** The two-colour signposts and other bridge cards of the same two sets,
    counted, with the makers' reasons read from their articles on draft archetypes.
  - **Copy checks:** Arena's play screen, Magic's turn and combat as rules (a line on what is the rule and what is
    Arena's look).
- **Questions:** which of Arena's screens a roguelike keeps, changes or drops; which rules a single fight against one
  foe needs and which it may drop without a Magic player missing them; how the stack and priority show when only one
  side is a person; what share of a pool acts on each mechanic in a Magic-like pool; which cards join the lines.
- **Not:** whether a thing is Magic's own (`owned` rules on property); the mana maths (`mana`); other games
  (`kin`).

### 4. `owned` (LN2026, LN2027, LN2003; B5.26-send-up; the titles)

- **Paths:** `docs/yard/pelagic/research/owned.md`, `docs/yard/pelagic/research/belongs/owned.json`,
  `docs/yard/pelagic/research/titles/**`
- **Reads first:** `docs/yard/only-skating/research/grimdark.md` and its belongs file (a whole setting's names, listed
  once before); `yard/tools/research/titles.py` and `belongs.py` (their docstrings); `docs/yard/harness/WORDS.md`.
- **Must:**
  - **Magic's own against any card game's (D4).** A row each, with the evidence: the name and its marks; the mana
    symbols and the tap and untap symbols; the five colours as Magic draws and names them, and the colour pie's
    wording (Rosewater's yearly "mechanical color pie" articles); the card frame's layout and its parts; the card back;
    card names and rules text; set, block and world names; characters, the planeswalkers among them; creature types of
    its own coinage; art. Then the rules any card game may hold, as LN2026 lists them: a deck that holds its own
    resources, costs, creatures with attack and health, attackers and blockers, responses. Read the patent on the
    trading card game method of play (who holds it, when it was granted and when it ended) and Wizards' trademark
    notices; give each mark's evidence, not a reading of the law.
  - **Keywords (D4k).** Each evergreen and common keyword Magic uses: coined by Magic, or an English word (the
    dictionary; the first printed use, read); the words other card games use for the same rule, with which games. Mark
    the coined ones as Magic's own with rows; mark the plain words as free, with the evidence. LN2011 makes every
    mechanic of Pelagic a keyword of its own words: this table is what those words avoid.
  - **The titles (D3).** Save Scryfall's search pages in their checklist view, every card of paper, Arena and Magic
    Online, ordered by name, one second between pages, in your scratch. Run `titles.py fill --dir
    docs/yard/pelagic/research --list magic-cards --site Scryfall --read <day> --of "Magic: The Gathering" --take table
    --column <the name's column> <pages>`. Do the same for the sets (`magic-sets`) and for the worlds (`magic-worlds`,
    from the MTG Wiki's list of planes). Read each file's head and tail: keep it only if every title is a name. Until
    `T1-titles-faces` is answered, list in owned.md each two-faced name's faces that a later stage could take, if any
    sea-themed ones stand out; do not edit the titles file by hand.
  - **The sea in Magic's pool.** Magic's own sea: its sea worlds, its sea creature types of its own coinage, and its
    best-known sea cards and characters, as belongs rows. The plain sea creatures (octopus, squid, shark, whale, eel)
    and the myths (kraken, leviathan, sea serpent) are nature or public domain: say so, no row.
  - **Copy checks:** Magic: The Gathering (the standing check), Arena's look.
- **Questions:** what Pelagic's colours are called and stand for, with no colour-pie wording; what its mana and tap
  marks look like; what its card frame holds and where; which keyword words are free; what the titles lists ask of
  every name a later stage proposes.
- **Not:** how a rule plays (`magic`); other games' names (each unit's own).

### 5. `mana` (LN2023, LN2007, LN2006, LN2030)

- **Paths:** `docs/yard/pelagic/research/mana.md`, `docs/yard/pelagic/research/mana/**` (`table.py`,
  `test_table.py`, `tables.json`), `docs/yard/pelagic/research/belongs/mana.json`
- **Reads first:** no research in the repository holds it (the count above). The repository's mana base picker,
  `src/decks/heuristics/manabase.py` (read with `git show HEAD:<path>`), as what the repository already does.
- **Must:**
  - **The published writing (D5t).** Read it, and quote its reasons: Frank Karsten's articles on how many coloured
    sources a spell needs on curve and on how many lands a deck needs (each version, its method and its assumptions:
    the deck sizes, the mulligan rule, what counts as a source, how cheap card draw and mana from creatures and
    artifacts are counted); Wizards' own guidance on land counts for 40- and 60-card decks; the designers' writing on
    why lands sit in the deck and on mana screw and flood (Rosewater's columns, Garfield's); other strong writers on
    the same question where they differ. A figure players quote is a direction until read (rule 6).
  - **The reasoning.** The hypergeometric reasoning behind both answers, in plain words and as formulas, with the
    conditions each published table puts on it.
  - **The tables (shape K).** `table.py` computes the coloured-sources table and the source-count table for every deck
    size from 15 to 40, with the hand, draws, play, mulligan and consistency as parameters, and reproduces the published
    40- and 60-card figures as its checks. mana.md prints the tables with `table.py md`.
  - **What changes.** With deck size (15 to 40, not 60); with cheap card draw; with mana from cards that are not basic
    sources (dual sources, creatures and artifacts that make mana); with two colours against three. Each from the
    tables and the reading, tagged.
  - **The tools that already answer it (D5k).** Arena's control that adds lands to a deck, and how it decides; Arena's
    opening hand for single games, which draws more than one and keeps one (Wizards' own notes); the add-basic-lands
    step of Magic Online, Arena and Forge in Limited; Eternal's rules for the opening hand's power; and why
    Hearthstone, Runeterra and Gwent dropped mana from the deck, where their makers say. For each: what it answers, how,
    what the player sees and can overrule, and the reason.
  - **The button's line (LN2030).** The formula that turns a deck's costs into "N sources: a of one colour, b of
    another, for a curve of c", worked on three example decks from the tables with `table.py answer`, and what the
    line leaves out that a player might ask.
- **Questions:** what consistency the button aims at, and whose reason that is; what the opening hand and draws are,
  since the tables move with them; how the button counts a non-basic source; whether it counts cheap draw; what the
  line says when the player overrules it; how a deck of 15 cards differs from a deck of 40 in what the button can
  promise.
- **Tests:** shape K's, run as `python3 -B -m unittest discover -s docs/yard/pelagic/research/mana -p test_table.py`.
- **Not:** starters and rewards (`growth`); what the Magic-like games dropped (`kin` says it in a column; `mana` reads
  only the makers' reasons for dropping mana from the deck).

### 6. `growth` (LN76, LN2004, LN2005, LN2008, LN2031)

- **Paths:** `docs/yard/pelagic/research/growth.md`, `docs/yard/pelagic/research/belongs/growth.json`
- **Reads first:** `docs/yard/beast/research/growth.md` whole (its D5 and its six games);
  `docs/yard/last-train/research/growth.md`; `docs/yard/research/spire-economy.md`; `docs/yard/research/reference-spikes.md`
  section 3; `docs/yard/BRIEF.md` 5.29 (the owner on thin decks).
- **Must:**
  - **beast's six games.** Take their first five D6 columns from beast's D5, cited, nothing read again. Read the last
    two columns for them (Dominion's treasures are resources in the deck).
  - **Games whose deck holds its own mana.** A full D6 row each: Magic's Limited (sealed and draft as a pool that
    grows; the forty-card minimum and its reason; basic lands free), Shandalar (its starter deck, how weak, how a deck
    grows, whether basic lands are free), Forge's Adventure mode, Eternal's Forge and Gauntlet, Hearthstone's Dungeon
    Run (its small starting deck and its picks), Path of Champions, Star Realms and Hero Realms, Ascension.
  - **LN76 with mana in the deck.** When a share of the deck is sources, what a thin deck gains and loses (fewer
    draws to find a spell, the same share of sources), what a card taken must beat (the weakest spell, or a source), and
    how the references keep a growing deck worth building. Reasons first.
  - **Basic mana pulled in (LN2005).** Which games let a player add and remove basic sources freely between fights,
    and what they cost or do not cost, with the reason.
  - **Rewards that lean to the deck (LN2008, LN2031).** How each game chooses the cards it offers: by class, colour,
    clan, theme or rarity; how far toward the deck; whether it ever offers nothing outside the deck's colours, and
    why. Hearthstone's Dungeon Run buckets, Slay the Spire's per-character pools, Monster Train's clans and Shandalar's
    rewards first.
  - **Copy checks:** Dominion's treasures, Hearthstone's Dungeon Run's picks.
- **Questions:** how weak Pelagic's starter is beside its first rewards; what a card taken must beat when a share of
  the deck is sources; what pulling in a basic source costs, if anything; how a deck's colours steer its rewards and
  where a second colour comes from (LN2031's "never to nothing"); how the deck's size between fights prices the button's
  answer.
- **Not:** the mana maths (`mana`); Magic's rules (`magic`).

### 7. `deep` (LN2002; B5.25-kind for the setting; B5.26-send-up)

- **Paths:** `docs/yard/pelagic/research/deep.md`, `docs/yard/pelagic/research/belongs/deep.json`
- **Reads first:** `docs/yard/research/leads-and-narrative.md`; `docs/yard/harness/WORDS.md`;
  `docs/yard/last-train/research/underworld.md` (a place to go through, read once before); `docs/yard/delve/research/genre.md`
  and `research.md` (The King Below goes down below ground: the yard's nearest spent descent; cite it, write no row,
  `house` holds it).
- **Must:**
  - **The deep as it is (D7z, D7l).** The zones by depth, as NOAA, the Woods Hole Oceanographic Institution, the
    Smithsonian's ocean portal, MBARI and their like bound them: light, pressure, temperature, and life a player would
    know. Bioluminescence (how much deep life glows, read with its population and source), lures and counter-light,
    marine snow, the daily vertical migration, vents and seeps, whale falls, the hadal trenches, gigantism. A figure is
    read with its source, or left out.
  - **The way down.** Expeditions and craft: the Challenger expedition, the bathysphere's dives, the bathyscaphe to the
    deepest trench, the research submersibles and the crewed dives since. Real persons and real named craft get belongs
    rows (rule 8 for the 2023 loss).
  - **The deep in games and fiction (D7w).** Subnautica and its sequel, Dredge, Iron Lung, Barotrauma, SOMA, Abzû, Dave
    the Diver, In Other Waters, Sunless Sea, Under the Waves, Silt, Beyond Blue, Narcosis, Diluvion; BioShock's sea
    city; The Abyss, Sphere, Underwater, The Meg; Verne and Melville (public domain); Lovecraft's sea stories (read
    their public-domain status); the kraken and the leviathan as myths. Then the Steam store's searches for deep-sea,
    ocean and underwater deckbuilders and card games: a row each one found, or "none" with the queries and the date.
  - **What a player of deep-sea games expects (D7e).** The descent, air and pressure limits, failing light, sonar and
    scans, the craft and its upgrades, the base, the leviathan, the unknown below. What a card fight could carry of it.
  - **Fighting through.** How these works stage a fight on the way down (craft against creature, diver against swarm,
    evasion against fight), and how depth works as the run's shape (zones as acts, pressure as a rising cost, light as
    a lost resource).
  - **Belongs rows** for every work above and its creatures, places, craft and characters; real persons; the real
    craft and the institutions that run them.
  - **Copy checks:** Subnautica, Dredge, Sunless Sea, Barotrauma, BioShock, and any deep-sea deckbuilder found.
  - **Frames:** two to four seeds (shape F).
- **Questions:** who the player is (a diver, a craft and its crew, a creature) and what they want down there; what the
  zones are in the run; what "fighting through" asks of each fight; what the deep holds against the player and why the
  way is down; where dread and wonder sit; how the setting gives Pelagic colours of its own (LN2027).
- **Not:** pictures and their measures (`look`); Magic's own sea (`owned`).

### 8. `look` (the gate's references; LN2025, LN2018, LN2034, LN2033)

- **Paths:** `docs/yard/pelagic/research/look.md`, `docs/yard/pelagic/research/references/**`,
  `docs/yard/pelagic/research/belongs/look.json`
- **Reads first:** `docs/yard/only-skating/research/look.md` and `docs/yard/last-train/research/look.md` (method,
  measures table, directions); `yard/harness/stages/T6.draft.md` and `T6.judge.md` (a treatment led by orange or
  near-black fails; the owner asked for vibrancy and disliked busy screens, L57); `docs/yard/research/art-lessons-local.md`;
  each yard game's T6 and G1 verdicts, check `art.hue-spread` (`yard/runs/<game>/verdicts/`).
- **Owes:**
  1. **`sources.json`** in shape C: at least the limit `research.references` in all, in the seven families, at least
     six a family, with spares so that none ends in `failed`. Candidates (check each against its source; rule 8 holds):
     - the glow: Commons photographs of bioluminescent jellies, comb jellies, siphonophores, firefly squid, glowing
       plankton by night;
     - the midnight: Commons photographs of the midnight and abyssal zones' animals (NOAA Ocean Exploration's dives are
       a United States government work);
     - the floor: vents and black smokers, brine pools, cold seeps, whale falls, deep coral and sponge gardens, marine
       snow in a light;
     - the vessel: submersibles and bathyspheres, their lights in the dark, remotely operated vehicles, pressure hulls;
     - the plates: Haeckel's Art Forms in Nature, the Valdivia and Challenger reports' plates of deep-sea animals, and
       other public-domain prints of the deep;
     - the deep games: Subnautica, Subnautica: Below Zero, Abzû, Dredge, Iron Lung, Barotrauma, SOMA, In Other Waters,
       Under the Waves, Silt, Beyond Blue, Narcosis, Diluvion;
     - the table: card games' fight screens, none of Magic (Slay the Spire, Inscryption, Monster Train 2, Wildfrost,
       Cobalt Core, Eternal, Gwent).
  2. **Measure** with `refs.py measure` (shape C) into `references.json`; `refs.py verify` passes.
  3. **The yard's looks** (shape C2): every kept screen at 1920 x 1080 of each yard game with an art run, measured with
     `screen.py`; the verdicts' cast measures beside them; Her Mark's and Mothlight's looks as far as their files allow,
     else under Not reached.
  4. **`look.md`**, with these sections:
     - method;
     - the measures table, as `refs.py table` prints it;
     - the references, looked at;
     - **the yard's looks** (table Y);
     - **the deep without the yard's blue**: the sea pulls to blue, cyan, azure and emerald, the bands the yard's kept
       screens already lead with (the probe). Which references carry the deep with a lead no yard game holds, measured;
     - **the deep without orange on black**: lures, vents, rust and a submarine's dark interior pull toward the owner's
       barred look (LN2018's standing fault). Which references carry them without red plus orange and near-black above a
       lead, measured with `table --orange`;
     - **four or five look directions** (A to E): each a dominant hue and a light, citing the references that carry it;
       none led by orange or near-black; each with its distance, measured, from the nearest yard look; each with how busy
       its references are, by edges;
     - **what this means for T6**: the look is built in code, in three dimensions, with no generated picture (LN2033,
       LN2035). Say which of each direction's cues code can make (glow, fog, particles for marine snow, light falling
       off with depth) [inferred], and which need a painter;
     - Not reached; References.
  5. **Belongs rows** for each game's look, under shape B's owner strings.
- **Not:** picking a style (T6); any picture in the repository; any picture of Magic (D2).

### 9. `house` (no web)

- **Paths:** `docs/yard/pelagic/research/engine-costs.md`, `docs/yard/pelagic/research/what-binds.md`,
  `docs/yard/pelagic/research/engine/**`, `docs/yard/pelagic/research/belongs/house.json`,
  `docs/yard/pelagic/research/belongs/own.txt`
- **Reads first:** `docs/yard/only-skating/research/engine-costs.md` (written at `4f39e6467`) and `what-binds.md`, and
  what they cite.
- **Must:**
  - **`engine-costs.md`.** The engine changed since that account: 200 commits touched `yard/packages/core`, `sim`,
    `mechanics`, `shell`, `players` or `protocol`; `core/src` has 33 files changed, 1,002 lines added and 133 removed
    [counted at planning: `git log --oneline 4f39e6467..HEAD -- <those packages>` and `git diff --shortstat 4f39e6467
    HEAD -- yard/packages/core/src`]. Read the delta and count it again at your head. Cite only-skating's file for what
    still holds. Give a D8 row for each kind, sized from the code:
    - K1 a deck that holds mana sources and spells, one source put down a turn (LN2003, LN2028);
    - K2 coloured costs and sources, and mana that empties (LN2003, LN2027);
    - K3 creatures that stay in play across turns, tapped and untapped, the turn they cannot attack (LN2028);
    - K4 combat: attackers declared, blockers chosen by the defender, damage both ways, damage that wears off (LN2028);
    - K5 answers at instant speed: a window in the foe's turn and in combat, and an order of answers (LN2028);
    - K6 a foe with a deck of its own that draws, pays and plays, and its computer player (LN2029);
    - K7 a foe with shown intents beside creatures that stay (LN2029, L8);
    - K8 between fights: basic sources added and removed freely (LN2005, LN2030);
    - K9 the mana button: sources set by a formula, a one-line answer, the player's overrule (LN2006, LN2030);
    - K10 rewards weighted toward the deck's colours by a stated weight, never to nothing (LN2008, LN2031);
    - K11 every rule word a term of the wiki's data, keywords that open a popout and a page (LN2011, LN2032): what
      `yard/packages/wiki` holds today, and what `docs/yard/coordinators.md` says the other kit builds;
    - K12 the pilot: the actions a Magic-like decision offers (put down a source, cast, attack with a subset, assign
      blocks, respond) and what that does to the search's cost, and a foe with a deck doubling the play the sim must
      make. Run delve's probe (`docs/yard/delve/research/engine/probe-search.ts`, dev seeds, one worker slot) only if
      the search itself changed after `4f39e6467`; its output goes in `engine/`;
    - K13 a look built in code (LN2033, LN2035): what the client and the shell draw in code today, and whether anything
      draws in three dimensions.
  - **Prior art in the repository.** The Python rules engine under `src/engine` plays Magic (mana, the stack, combat,
    priority), and `src/decks/heuristics/manabase.py` picks a mana base. Read them with `git show HEAD:<path>` and cite
    by file and symbol, as what K1 to K5 cost when built once already. They are not the yard's engine.
  - **The harness's measures that will read this fight.** Which checks and limits read fight length, one card far
    stronger, a turn's spike and the foe's threat (`routes.*`, `strength.*`, `bold.*`, `content.boss-threatens`,
    `fights.boss-acts`), and how creatures that stay, blocks and a foe with a deck would read on each [inferred]. Name
    limits by id; copy no number.
  - **`what-binds.md`.** Cite only-skating's section 1 for the every-game rows that still hold. Add: the rows that bind
    pelagic (LN2001 to LN2035; L5 kept beside LN2003 by intake, `run/decisions.tsv`); LN2019, LN2020 and LN2021 named
    and set aside as another trunk's (LN2022), with their lessons LN2013, LN2017 and LN2018 kept; every every-game row
    the ledger added after only-skating's account (`docs/yard/harness/owner-ledger.md`, `yard/harness/ledger/rows.json`).
    Then the yard's spent stories, turns and looks, as copy checks for T2, T3 and T6: Her Mark (`four-dollars`), The
    King Below (`delve`: a descent below ground, the nearest to a descent through the sea), Everybody Back In
    (`beast`), Mothlight (`mothlight`), Last Train (`last-train`) and Only Skating (`only-skating`).
  - **Belongs rows** for the yard's own games' names. Each `instead` says a reuse must be a choice.
  - **`belongs/own.txt`** exactly as shape H.
- **Tests:** `engine/` holds output only. Code you write there gets a test.

## The join (the integrator)

research.md, test_research.py and `names/` belong to no unit. The integrator does these things:

1. **Checkpoints** each unit's paths as its result lands.
2. **Searches the title.** `python3 -B yard/tools/research/names.py search --dir docs/yard/pelagic/research --proposed
   "the owner's title (LN2001)" "Pelagic"`, then `names.py taken --dir docs/yard/pelagic/research Pelagic --as "as
   proposed"` (the owner's title stands; any work found is a fact for T2). If a unit proposed a name after all, search
   it too and say so.
3. **Writes research.md:**
   - Head: the title, one paragraph (stage, date, what is adopted, how the theme is read), and the reader table:

     | Short name | File | Subject |
     |---|---|---|
     | `kin` | `kin.md` | the kind; the single-player games that play like Magic |
     | `foe` | `foe.md` | the foe both ways |
     | `magic` | `magic.md`, `parity.json` | Magic's rules; Arena's screens; a Limited set's share and bridges |
     | `owned` | `owned.md`, `titles/` | what is Magic's own; its titles |
     | `mana` | `mana.md`, `mana/` | the mana mathematics; the tools that answer it |
     | `growth` | `growth.md` | a growing deck that holds its own mana; rewards by colour |
     | `deep` | `deep.md` | the deep sea, as it is and as it is told |
     | `look` | `look.md`, `references/` | the measured references; the yard's looks; the directions |
     | `engine` | `engine-costs.md`, `engine/` | what the engine carries |
     | `binds` | `what-binds.md` | the rows that bind pelagic; what the yard has spent |
     | `belongs` | `belongs/*.json`, `belongs/own.txt` | what belongs to one work; the owner's own words |
     | `names` | `names/searched.json` | the names searched |
     | `tools` | `yard/tools/research` | the harness's research tools |

     Then the tags paragraph.
   - **The gate:** the counts, with the commands that made them.
   - **1. Findings that should change what later stages do.**
   - **2. The fight:** 2.1 Magic as a player knows it (magic D3r, the parity table); 2.2 the games that kept Magic's
     fight alone (kin D1e, D1); 2.3 the foe both ways, and which the evidence favours (foe D2, D2f; LN2024 asks it said);
     2.4 a pool's share of its mechanics and the cards that join its lines (the reference's share, magic D3s, D3b).
   - **3. The deck's mana:** 3.1 the mathematics, its formulas and tables, and the button's line (mana D5t, D5s, D5l);
     3.2 the tools that answer it already (D5k); 3.3 a growing deck with its sources in it (growth D6); 3.4 rewards that
     lean to the deck's colours.
   - **4. Story matter:** 4.1 the deep as it is (deep D7z, D7l); 4.2 the deep as games and fiction tell it (D7w, D7e);
     4.3 three or four frames from the F seeds, each holding LN2002 and LN2003; 4.4 every proper name or coined word the
     research uses for the game, in one list (D4 keeps it short), and the names table as `names.py table` prints it.
   - **5. What is Magic's own, and what any card game may hold** (owned D4, D4k; the titles lists and their counts).
   - **6. The look:** the families' measures, the yard's looks, the directions.
   - **7. What binds, what the yard has spent, what the engine carries** (D8).
   - **8. Copy checks:** one shape G table from every reader's rows and the yard's own.
   - **9. Questions for later stages,** grouped by stage, then row.
   - **10. Where readers disagree, and the forks** (the foe; how much of Magic's fight a single fight keeps; how many
     colours; the deep's palette against the yard's).
   - **11. What the readers could not reach.**
   - **Belongs to one work:** the table `python3 -B yard/tools/research/belongs.py table --dir docs/yard/pelagic/research`
     prints.
4. **Writes `test_research.py`,** stdlib unittest, run as `python3 -B -m unittest discover -s docs/yard/pelagic/research
   -p test_research.py`. Start from only-skating's. Each test holds a rule of this game the harness does not hold:
   - section 4.4 passes `belongs.py check --section "4.4"` and `titles.py check` on its names, and a Magic card name
     taken from `titles/magic-cards.json` and planted in 4.4 fails it;
   - no reference in `sources.json` is Magic's: `belongs.py check --items` over the sources' names hits no row owned by
     `a board game (Magic: The Gathering)`, `a company (Wizards of the Coast)` or Arena's or Magic Online's strings (D2);
   - `parity.json` loads with the harness's reader, and every row has a tagged `serves`, a `source` and `checked`;
   - `belongs/own.txt` holds shape H's lines and none of "magic", "mtg" or "the gathering";
   - every titles file lints, and `titles/magic-cards.json` holds a name the `owned` unit read on its own (one it names
     in owned.md), so an empty or misread fill fails;
   - `mana/table.py again` passes on the committed `tables.json`.
5. **Runs,** with exit codes in the report:
   - belongs lint; `belongs.py check ... research.md --section "4.4"`; `titles.py lint`;
   - `tags.py --dir docs/yard/pelagic/research`;
   - `refs.py verify`, and `refs.py measure --only` of one reference a family from an empty cache, run with `--dir` on
     a copy of the folder in the integrator's scratch (`--only` rewrites `references.json` with those references
     alone), compared with the committed `references.json`;
   - the mana tests; the parity load (shape J's command); test_research.py;
   - `names.py lint --dir docs/yard/pelagic/research --research`;
   - the gate, `pnpm yard check --stage T1 --game pelagic`;
   - the loop `pnpm game --game pelagic` (only documents change).
6. **Files** any ask a hand-off names that no unit filed.

## What the verifier can break

Each of these must turn a check red, or it is a finding:

- An untagged claim planted in each reader: tags.py and the gate list it.
- A reader's row taken out of research.md's table: `tags.py --json` no longer lists the file in `files`.
- `[read: mana R999]` planted: unresolved. `[read: nosuch R1]` in research.md: an unknown reader.
- A host written into a References row, `sources.json`, `parity.json`, a titles file or `mana/tables.json`: tags.py
  lists an address.
- A belongs row with the match string `basic mana` or `pelagic`: lint refuses it (own.txt). `mtg` added to own.txt:
  test_research.py fails.
- One match string in two rows: lint refuses it. `leviathan` alone as a match string with no `common`: lint lists it
  (it is in the dictionary; `kraken` is not, so it would pass lint and is no plant).
- An owner written `Wizards`: lint lists it off shape B's forms.
- A Magic card's name planted in section 4.4: the 4.4 checks and test_research.py fail.
- An Arena store screenshot added to `sources.json`: test_research.py fails.
- A `parity.json` row with no affordances: the harness's reader refuses it. A row with no `serves`: test_research.py
  fails.
- A value edited by hand in `references.json`: `refs.py verify` and the gate fail. A family outside the seven: refs.py
  refuses the list. A picture that cannot be fetched: `failed` names it and the gate fails.
- `refs.py measure` with neither `--cache` nor `$YARD_REF_CACHE`: it refuses.
- A value edited by hand in `mana/tables.json`: `table.py again` and test_research.py fail. A published figure changed
  in the mana test's data: the test fails.
- A Q id in research.md's questions section that no reader holds: tags.py lists it.
- `names/searched.json` removed: `names.py lint --research` and the gate fail.

The verifier also re-opens a sample of each reader's sources, re-measures one reference a family (on a copy of the
folder, as the join does) and one yard screen a game from an empty cache and compares, counts the untagged claims itself, and checks every name in 4.4 and every frame
against the belongs files and the titles files.

## Fetch load

Eight units fetch: `kin`, `foe`, `magic`, `owned`, `mana`, `growth`, `deep` and `look`. Each unit's writer and verifier
run in turn, so at most eight fetch at once: the cap `slots.fetching-agents`. `house` fetches nothing. The join's one
names search runs after the units. Shared sites:

- the Steam store: `kin`, `foe`, `growth`, `deep` and `look`;
- Scryfall: `owned` (about two hundred checklist pages, one second apart) and `magic` (search counts);
- the MTG Wiki and Wizards of the Coast's site: `magic`, `owned`, `mana` and `kin`;
- Wikimedia Commons and NOAA's pages: `look` and `deep`;
- the repository's Git LFS store: `look` (about 30 screens);
- English Wikipedia: every unit.

Each unit pauses between requests to one site. The browser goes one at a time, through the machine's slot (rule 9).

## Asks

- **Filed by the architect,** to the harness:
  - `T1-titles-faces`: `titles.py fill --of --take table` keeps a two-faced card's name "A // B" as one title, so a name
    equal to one face is not caught (the probe).
  - `T1-yard-looks`: no research tool measures or seals the yard's own looks, which LN2025 and LN2034 ask to compare
    with; refs.py takes only store and Commons pictures. Until it is answered, `look` measures them with `screen.py`
    in its scratch (D9).
- **Open, not this stage's to close:** `LN2013-holder`, `LN2017-holder` and `LN2018-holder`, which intake filed to the
  harness; `T1-questions-answered` (beast's run). No ask to the words lane is open.

## Decisions

- **D1. A parity table of the game the theme names, read from Arena.**
  - Alternative: no table, since Magic is a tabletop game, as only-skating had none for Warhammer 40,000; or
    Shandalar's screens.
  - Evidence: the theme names Magic, and B5.25-kind asks for a game of that kind in its verbs, its run and its look.
    LN2003 asks for rules a Magic player knows on sight, and Arena is where most players see those rules on a screen;
    its deck builder holds a control that adds lands, the nearest thing to LN2006's button. The parity reader takes one
    second table (`yard/harness/reference/parity.ts`), and T2 marks each line ours, changed or absent. Shandalar's run is
    read by `kin` as a D1 row.
  - Overrule: drop `parity.json` before T2, or name a different release in the `magic` unit.
- **D2. No picture of Magic is fetched or measured.**
  - Alternative: Arena's store screenshots in "the table".
  - Evidence: LN2026 and LN2027 take nothing of Magic's frames or art; the recorded references feed the art check
    (`yard/tools/art/check/record.ts`), so they would steer Pelagic's art toward Magic's look.
  - Overrule: a late note allowing them as measured references.
- **D3. Magic's card, set and world names are kept as titles lists,** filled by the harness's tool from Scryfall's
  checklist pages.
  - Alternative: belongs rows for the best-known names only.
  - Evidence: LN2027 takes none of Magic's card names, and Magic's pool holds many sea names. The probe filled 173 names
    from one page of about 175.
  - Overrule: drop `titles/magic-cards.json`; the names then rest on belongs rows.
- **D4. The research proposes no proper name for the game.** Frames are untitled, directions are lettered, and the join
  searches only the owner's title.
  - Alternative: frame and direction names.
  - Evidence: last-train's verifier found two frame names were existing works' titles; only-skating proposed none and
    passed. Naming is T2's.
  - Overrule: a late note.
- **D5. own.txt holds the owner's words: the title, the setting and his mana words. It holds none of Magic's.**
  - Alternative: own.txt with the title alone.
  - Evidence: a belongs row matching "mana" or "basic mana" would flag the owner's own rows (LN2005, LN2006); "MTG" and
    "Magic" are the names the game must not take (LN2026).
  - Overrule: change shape H's lines.
- **D6. No entries file.**
  - Alternative: an entries file for Commons pictures or wiki text.
  - Evidence: no picture is generated or committed (LN2033); references are measured and never shipped; wikis are read
    for facts. `research.entries` asks nothing of a game with no entries file.
  - Overrule: a later stage that takes a share-alike source writes the file then.
- **D7. Eight fetching units and `house`, split by what later stages read.** The foe's fork is apart from the games that
  play like Magic (`foe`, `kin`); Magic's rules and screens are apart from its property (`magic`, `owned`); the mana
  maths is apart from the growing deck (`mana`, `growth`); the deep, real and told, is one unit (`deep`).
  - Alternative: fewer, larger units; or a tenth unit splitting `deep`.
  - Evidence: LN2023 to LN2026 each ask for a brief of its own; the fetch cap is eight at once.
  - Overrule: merge or split in `units`.
- **D8. Slay the Spire stays the run's reference, and Magic is the fight's.**
  - Alternative: read Magic for the run too.
  - Evidence: intake kept L5 beside LN2003 (`run/decisions.tsv`).
  - Overrule: by intake's row, naming L5 and the word.
- **D9. The yard's looks are measured with `screen.py` on LFS copies in scratch, the numbers kept in look.md, while
  `T1-yard-looks` waits.**
  - Alternative: wait for the harness; or read only the verdicts' cast measures.
  - Evidence: LN2025 asks it of T1; the probe read one screen; the verdicts measure the cast, not the composed screen a
    look is judged on.
  - Overrule: answer `T1-yard-looks` before `look` runs; `look` then uses the harness's command.
- **D10. The mana tables are computed by the research's own script, with its test.** The consistency, the hand and the
  deck sizes are its arguments, and the published tables are its checks.
  - Alternative: transcribe the published tables.
  - Evidence: LN2023 asks for decks of 15 to 40 cards, which the published 40- and 60-card tables do not cover.
  - Overrule: drop `mana/table.py` and keep D5t.
- **D11. `house` runs the search probe only if the search changed.**
  - Alternative: run it on this game's scaffold anyway.
  - Evidence: the scaffold pack is a stand-in and measures nothing of this fight.
  - Overrule: tell `house` to run it.
- **D12. The hue groups count blue.**
  - Alternative: refs.py's default groups, which leave blue out.
  - Evidence: the deep sea pulls toward blue, and the yard's kept screens lead near it (the probe).
  - Overrule: drop `hues` from `sources.json`.
- **D13. The folder keeps its own test for this game's rules,** as last-train's and only-skating's did.
  - Alternative: leave them to the verifier's plants.
  - Evidence: no harness check holds D2, shape H's lines, `serves` in a parity row, or the mana tables' rebuild.
  - Overrule: drop test_research.py.

## Done and open

**Done:**

- Read the brief, the worker rules, the late notes (LN2001 to LN2035, unchanged at the last read), the run's record
  (run.json, STATUS, T0's result, decisions, asks), last-train's and only-skating's T1 contracts, the harness's research
  tools and their docstrings, the gate's code, the parity reader, and the research already in the repository.
- Ran the gate at the base (fail: no research.md), the research tools' tests (60, 38 and 6 pass), and three probes: a
  yard screen from LFS measured by `screen.py`; a Scryfall checklist page filled by `titles.py`; `names.py lint` with no
  searched title.
- Filed `T1-titles-faces` and `T1-yard-looks`.
- Wrote this contract: nine units with disjoint paths, shapes A to K, the join's steps and test, and the verifier's
  breaks.

**Open:**

- The research itself: every unit's file, the parity table, the titles lists, the mana tables, the measured references,
  the yard's looks, research.md and the folder test.
- A two-faced card's faces stay off the titles list until the harness answers `T1-titles-faces`.
- The yard's looks stay unsealed, measured in look.md alone, until the harness answers `T1-yard-looks`.
