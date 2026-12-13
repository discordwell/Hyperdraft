# T1 r1 p0, architect: the contract and the split

Stage T1 (research) of `only-skating`, round 1, shape `build`. The lane is words: `pnpm yard stage where T1 --game
only-skating` prints its folder, and every path below is from that folder's root. `run/` is `yard/runs/only-skating/`
in the trunk's checkout. "The folder" is `docs/yard/only-skating/research/`. Today is 2026-12-13.

The theme, as the owner wrote it (`run/run.json`): "In the grim darkness of the far future there is only Skating: the
Imperial Guard wants your booty, the Orks want to eat you, Trazyn wants you off his lawn, and you can choose the power of
Chaos, which never ends well, unless you can do a 720." Its number, 720, stays as he gave it (LN264, an example built
first as given).

How the theme is read (BRIEF 5.39, LN266, LN272, LN274): the session declined to build Warhammer 40,000's names,
characters, designs, art or look, under those names or others. The owner's parties are built as their roles and wants:
an empire's conscript army after the skater's loot, brutes who want to eat the skater, an ancient collector who wants
the skater off his ground, and dark gods whose power costs later unless a big enough trick lands. Each party gets a name
and a design of the game's own. The research lists Warhammer 40,000's names among the names that belong to others. The
reason is the session's limit (BRIEF 5.39). It is never Games Workshop's possible objection, which the owner gives no
weight (LN265).

## What this round owes

No research for only-skating exists: `docs/yard/only-skating/` is absent at the lane's head (`4f39e6467`), and nothing
was done by hand before the run. These bodies of earlier work are adopted, cited and not repeated:

- **The reference game and its pool** (`docs/yard/research/`): `spire-economy.md`, `reference-parity.md` (its screens
  and words at rest), `reference-spikes.md`, `card-craft.md`, `dual-use-systems.md` and `reference-mechanic-share.md`
  (the LN177 share, counted twice and checked). L5's "one card pool is enough" is met by these.
- **delve's deckbuilders** (`docs/yard/delve/research/deckbuilders.md`): fifteen games and the kinds of turn decision.
- **beast's round 3 readers** (`docs/yard/beast/research/`): `growth.md` answers LN76 for six games; `depth.md`,
  `waiting.md` and `counts.md` bear on a chain turn.
- **last-train's readers** (`docs/yard/last-train/research/`): `genre.md` (the kind's expectations, placed pieces),
  `order.md` (pieces that act in order, builds that nearly play themselves), `growth.md` (cards that leave the draw),
  and `engine-costs.md` and `what-binds.md`, the latest account of the engine and the yard. No commit has touched
  `yard/packages/core` or `yard/packages/sim` since that account (at `97191afda`) [counted at planning: `git log
  --oneline 97191afda..HEAD -- yard/packages/core yard/packages/sim`, 0 commits].
- **last-train's reference script** (`docs/yard/last-train/research/references/measure_refs.py`, with its seal, its
  batched Commons requests and its refusal to run without a named cache). It is copied and adapted (shape C). The
  harness has not yet answered `T1-refs-tool`, which asks it to hold one copy.

| Owed | Source of the debt | Unit | Lands in the folder |
|---|---|---|---|
| The skating game as a kind: its verbs, tricks, chains, run and screens; the 720 as a trick; which skating | B5.25-kind; LN258; LN263, LN264 | `skate` | `skate.md`, `belongs/skate.json` |
| The founder of the skating kind: its screens as a parity table | T1 usual gaps (the founder's screens); B5.25-kind; D1 | `founder` | `founder.md`, `parity.json`, `belongs/founder.json` |
| The roguelike deckbuilder as a kind, and the deckbuilders nearest a turn that chains tricks; LN76 for a chain | T1 usual gaps; L5, L80, LN76, LN177 | `genre` | `genre.md`, `belongs/genre.json` |
| Power taken now and paid later, unless a feat lands; the dark gods as figures; Chaos's parties | LN262, LN263, LN264, LN269, LN273, LN274 | `chaos` | `chaos.md`, `belongs/chaos.json`, `titles/chaos-*.json` |
| The grim dark far future as a kind; the fanatic empire's parties; Warhammer 40,000's and Games Workshop's setting-level names | LN258, LN259, LN265, LN266, LN269, LN273, LN274; B5.25-kind; B5.26-send-up | `grimdark` | `grimdark.md`, `belongs/grimdark.json`, `titles/grimdark-*.json` |
| The outsiders: the brutes, the collector and his metal dead, and every other alien trope | LN260, LN261, LN269, LN270, LN273, LN274 | `xenos` | `xenos.md`, `belongs/xenos.json`, `titles/xenos-*.json` |
| The two style candidates' sources: the fan film's finish, and 1980s British punk-gothic science fiction and skate-zine ink | LN267, LN271, LN272, LN266 | `style` | `style.md`, `belongs/style.json` |
| The measured visual references and the look directions | the gate (`research.references`); LN267, LN271; L57 | `look` | `look.md`, `references/**`, `belongs/look.json` |
| What the engine carries for the candidate pieces; what binds the game; what the yard has spent; how many parties the game can carry; the game's own words | T3.draft "engine size"; T2.draft "no story another game has spent"; LN273; B5.26-send-up | `house` | `engine-costs.md`, `what-binds.md`, `engine/**`, `belongs/house.json`, `belongs/own.txt` |
| One research.md that joins them, and the folder's own test | T1 integrator | the join | `research.md`, `test_research.py` |

**Not owed, and why:**

- **A parity table for Warhammer 40,000.** The theme names that game through its factions. But it is a tabletop game
  with no screens to mark, and LN266 and LN274 bar its interface looks and layouts (D2).
- **An entries file.** No unit takes text or a picture under a share-alike licence. The setting's wikis are read for
  names only, and the references are measured in a cache and never shipped (D3). `research.entries` asks nothing of a
  game with no entries file.
- **The LN177 share.** It is counted and checked in `reference-mechanic-share.md`. `genre` cites it; no unit counts it
  again.
- **A new reading of the growth games, delve's fifteen deckbuilders or last-train's ordered pieces.** These are cited,
  not read again (rule 2).

## The gate at the base

`pnpm yard check --stage T1 --game only-skating` in the lane at `4f39e6467`: `research.tags` **fail**, examined 0,
"docs/yard/only-skating/research holds no research.md". After the round it must read research.md and every reader its
table names, and at least the limit `research.references` of measured references (read the number in
`yard/harness/targets.ts`), none failed. `yard/tools/research/test_tools.py`: 50 tests pass at this head.

Probes at planning, in the architect's scratch:

- The Warhammer 40k Wiki (Fandom) answers `api.php?action=parse`. Lexicanum answers scripted requests to its
  `api.php` with a browser challenge. Lexicanum is a browser source (rule 9).
- `titles.py fill` on the Warhammer 40k Wiki's page "List of Space Marine Chapters", saved as HTML, wrote 28 titles.
  Every one was a line of the page's sources list. It wrote none of the roughly 480 chapter names, which sit in the
  first cell of the page's table rows. Many are plain words ("Adulators", "Widowmakers", "Yellow Jackets"), which no
  match string can hold. Ask `T1-titles-table` is filed to the harness (D4).

## Rules every unit keeps

1. **Paths.** Write only your unit's paths (below), and your report and notes under `run/`. research.md and
   test_research.py are the join's. Write nothing under `yard/` and nothing in another unit's file. Every fetched page,
   log, cache and working copy goes in your scratch folder: `pnpm yard stage scratch T1 --game only-skating --round r1
   --part p0 --seat <your seat>` in the trunk checkout's `yard/`. Run Python with `TMPDIR` set to that folder, so
   nothing lands in the OS temp folder.
2. **Read what exists first.** Each unit's "Reads first" list is research already done. Cite it and add only what it
   lacks. Units run side by side: state a claim from your own reading, not from another unit's file.
3. **Tags.** Every claim carries one, as `yard/tools/research/tags.py` reads them:
   - `[read Rn]` for your own References table.
   - `[read: <repository path> Rn]` for another folder's reader, such as
     `docs/yard/last-train/research/order.md R7`.
   - `[read: <repository path>, section <n>]` with no id, for a file with no References table
     (`docs/yard/research/*.md`, the code, the ledger).
   - `[counted: how, over what]`, `[inferred: from ...]` or `[judged]`.
   A table or list may sit under a caption that carries a tag. A block that holds a tag ends with one. A size S, M or L
   is always inferred.
   - Do not cite another reader of this folder by its short name, and put no word before an R id that is not a
     reader's short name (`[counted: rows of R19's table]` is read as a reader called "of"). research.md's table does
     not exist while you write, so tags.py does not list an unknown reader yet. The join does. The open ask
     `T1-tags-no-map` covers this.
4. **Sources are named, never addressed.** End with `## References`: `| Id | Site | Title | Read | Used for |`, ids R1
   upward. Site is a site's name ("the Warhammer 40k Wiki", "Lexicanum", "Steam store, app 646570", "Wikimedia
   Commons", "English Wikipedia"), never a host. Read gives the date and the route (page, API or browser). No address,
   host, key or account goes in any document or data file. That includes `references/sources.json`, `parity.json` and
   `titles/*.json`, which the gate does not read for addresses (open ask `T1-sources-address`). Write paths from the
   repository's root, never from a home folder.
5. **Population.** Every figure says what it was counted on: what, where, when, which version or patch. A store's review
   count gives its query and date.
6. **Reasons, not numbers (L80).** Beside any number a later stage might use, write the reason its makers had, read
   from their talks, posts, patch notes or interviews. A later stage takes the reason, not the number. A figure you
   remember and did not read is a direction: read it, or leave it out.
7. **Belongs rows (B5.26-send-up, LN274), shape B.** For each name, character, creature, place, brand, logo, look,
   texture, interface, sound, phrase or defining mechanic that is one work's or one real person's or company's, add a
   row to your `belongs/<unit>.json`. Write a work's `owner` exactly as shape B's formats and fixed strings give it.
   Write a name row (the work's title as a match string) only for a work your unit holds by shape B's partition. For a
   work another unit holds, write only look, mechanic, character or phrase rows, with match strings of their own.
   - A match string is specific to its row. It is never one of `belongs/own.txt`'s lines. It is never a single
     dictionary word, unless the word is tied to its work in a card game about skating in a grim far future. A tied
     word is listed in your hand-off under "Kept words", with the reason. Test a word with
     `grep -qix '<word>' /usr/share/dict/words`. Lint does not refuse a common word (open ask
     `T1-lint-common-word`). The join's test does.
   - A design that a player would know by sight (a helmet, a badge, a silhouette, a glyph) is a `look` row with `match:
     []` and a `look` line. Say in `instead` which cues are the trope's and free to use.
   - Lint your own file alone. Copy `belongs/own.txt` (shape H, as written here, if `house` has not written it yet) and
     your file into a `belongs/` folder in your scratch, then run `python3 -B yard/tools/research/belongs.py lint --dir
     <that folder's parent>`. Then lint the real folder. A problem in another unit's file while it writes is not yours.
8. **What the game takes nothing of (LN266, LN270, LN272, LN274; B5.26-send-up).** Research names Warhammer 40,000's
   and Games Workshop's names, characters, designs, art, text and look only to list them. It never proposes them for the
   game, under those names or others. No unit fetches, saves or measures a picture made by or for Games Workshop, or a
   frame of the fan film Astartes, or a picture of a real person as its subject or of a company's mascot. A page
   with such pictures may be read for its words. No unit gives Games Workshop's possible objection as a reason for
   anything (LN265). No unit proposes a copyright notice or a line saying a character is someone's (LN268, LN270).
9. **Fetching (L55).** Try the page first. If it fails, try the site's own API: `api.php?action=parse&prop=wikitext` on
   a MediaWiki or Fandom wiki (the Warhammer 40k Wiki answers it), Steam's `appdetails` and `appreviews` with explicit
   parameters, BoardGameGeek's XML API, the Wayback Machine's availability API. Pause between requests to one site. Use
   the browser only after both, and only through the machine's slot: from the lane's `yard/`, `node
   packages/lock/bin/lock.ts --browser "<what>" -- <command>`. Lexicanum needs the browser (probe above). Close every
   browser you start. A source still out of reach goes under `## Not reached` with what the page, the API and the
   browser gave.
10. **No target numbers.** A target's number lives only in `yard/harness/targets.ts`. Name a limit by its id.
11. **Questions and seeds, not designs or names (D6).** No unit proposes a card, rule, number, relic or proper name for
    only-skating. A party is called by its trope in plain words: "the conscripts", "the brutes", "the collector", "the
    dark gods". Each reader ends in questions for later stages (shape E). `skate`, `chaos`, `grimdark` and `xenos` also
    give story-frame seeds (shape F), with no names in them. `look` gives look directions by letter and plain
    description. The owner's words stand in every question:
    - the player skates in a grim dark far future (LN258);
    - the conscripts want the skater's loot (LN259);
    - the brutes want to eat the skater (LN260);
    - the collector wants the skater off ground he counts as his, not a literal lawn (LN261);
    - Chaos's power is taken by choice and always costs later (LN262);
    - a big enough trick skips that cost (LN263);
    - the 720 and the dark gods' "consequences are for other people" are his example, built first as given (LN264).
12. **Check, then hand off.** Run `python3 -B yard/tools/research/tags.py --dir docs/yard/only-skating/research
    docs/yard/only-skating/research/<your file>.md` and fix every line it lists. Lint your belongs file (rule 7). If
    you wrote a titles file, run `titles.py lint --dir docs/yard/only-skating/research`. End your report with the
    hand-off (shape I).
13. **Write the result.** Short, plain sentences. No story of the reading.

## Data shapes

### A. A reader file

```markdown
# <What it reads, in a line>

<One paragraph: what it reads, for which rows, the date, and what it adopts from earlier research. Tagged.>

## 1. Findings
- <strongest first; each a claim, tagged, citing this file's sections or ids>

## 2. ... <the unit's own sections, holding its shape D tables>

## <n>. Copy checks            (every reader but house; shape G)
## <n>. Frames                 (skate, chaos, grimdark, xenos; shape F)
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
  id: string;        // "<unit>-<n>", stable: "xenos-3"
  name: string;      // as written or seen: "Trazyn the Infinite, a Necron collector of Warhammer 40,000"
  kind: Kind;
  owner: string;     // exactly one of the formats or fixed strings below
  match: string[];   // lower case, specific to this row; [] for a mechanic, or a row checked by eye
  look?: string;     // a row checked by eye: what it looks like, in a line
  instead: string;   // the trope or generic idea the game may use; "" when nothing stands in
  why: string;       // tagged and cited: "[read R4]"
};
type Belongs = { unit: string; written: string; rows: BelongsRow[] };   // written: "2026-12-13"
```

**Owner formats:**

| A work that is | Owner string |
|---|---|
| a video game | `a video game (<title as its store page heads it>)` |
| a board, card, miniatures or tabletop game | `a board game (<title>)` |
| a film | `a film (<title>, <year>)` |
| a television series | `a television series (<title>)` |
| a song | `a song (<title>, <first performer>)` |
| a book, comic or series of them | `a book (<title>, <author>)` |
| a brand, mascot, slogan or company's mark | `a company (<the company that holds the mark>)` |
| a real person | `a person (<name>)` |
| a club, band or society | `an organisation (<name>)` |
| one of this yard's games | `this yard's game (<title>)` |

**Fixed strings for works that more than one unit meets.** Copy them exactly:

| Work | Owner string | Holds the name row |
|---|---|---|
| Warhammer 40,000: every faction, character, place, design, phrase and look of its setting | `a board game (Warhammer 40,000)` | `grimdark` |
| Games Workshop's own marks: its name, logos, trade dress, typefaces | `a company (Games Workshop)` | `grimdark` |
| Games Workshop's other games (Blood Bowl, Necromunda, Space Hulk, Epic, Adeptus Titanicus, Kill Team, Warhammer Fantasy Battle, Age of Sigmar, Gorkamorka, Speed Freeks, Dark Future) | `a board game (<title>)` | `grimdark` |
| Video games set in Warhammer 40,000 | `a video game (<title as its store page heads it>)` | `grimdark` |
| The fan film Astartes | `a film (Astartes, <the year of its first part, as read>)` | `style` |
| 2000 AD and its characters | `a book (2000 AD, Rebellion)` | `style` |
| Michael Moorcock's Law and Chaos, Elric and Melniboné | `a book (the Eternal Champion books, Michael Moorcock)` | `chaos` |
| Tolkien's orcs | `a book (The Lord of the Rings, J. R. R. Tolkien)` | `xenos` |
| Starship Troopers | `a book (Starship Troopers, Robert A. Heinlein)`; `a film (Starship Troopers, 1997)` | `grimdark` |
| Dune | `a book (Dune, Frank Herbert)` | `grimdark` |
| The Terminator | `a film (The Terminator, 1984)` | `xenos` |
| Alien | `a film (Alien, 1979)` | `xenos` |
| StarCraft | `a video game (StarCraft)` | `xenos` |
| Slay the Spire | `a video game (Slay the Spire)` | `genre` |
| Hades | `a video game (Hades)` | `chaos` |

**Warhammer 40,000's names are split by side.** Each unit writes the rows of its side, all under `a board game
(Warhammer 40,000)`:

- `grimdark`: the setting as a whole (its title, its tagline, its millennium, its Emperor, its Imperium, its Horus
  Heresy, its "grim darkness") and every Imperial faction. These are the Space Marines and their chapters, the Imperial
  Guard (Astra Militarum) and its regiments and commissars, the Adeptus Mechanicus, the Adepta Sororitas, the Adeptus
  Custodes, the Grey Knights, the Inquisition, the Imperial Knights and Titans, the Officio Assassinorum, the
  Ecclesiarchy, the navy and the Rogue Traders.
- `xenos`: the Orks and their clans, the Necrons and their dynasties (Trazyn among them), the C'tan, the Aeldari, the
  Drukhari, the Harlequins, the Tyranids and their hive fleets, the Genestealer Cults, the T'au and their auxiliaries,
  the Leagues of Votann and Squats, and the minor alien races.
- `chaos`: the Chaos gods, their daemons, the Warp and its realms, the Chaos Space Marines and their legions and
  warbands, the cults, the Chaos Knights, and the Lost and the Damned.

**Who holds which other work** (writes its name row). A work missing here goes to the first unit, in `units` order,
that reads it. The join settles a clash.

| Unit | Holds |
|---|---|
| `skate` | skating games other than the founder's series (Skate, OlliOlli, Session, Skater XL, Jet Set Radio, Bomb Rush Cyberfunk, Skate Story, 720°, Skate or Die!, SSX, Rollerdrome, Skate Bird); skating films and fiction (Rollerball, Thrashin', Gleaming the Cube, Lords of Dogtown, Back to the Future's hoverboard); real skaters and the tricks named for them |
| `founder` | the founder's series, every title of it: its characters, interface, sounds and catchphrases |
| `genre` | Slay the Spire, Balatro, Fights in Tight Spaces, Neon White, Cobalt Core, Shogun Showdown, Monster Train, Wildfrost, Inscryption, Hearthstone, Magic: The Gathering, any sports deckbuilder it finds, any other deckbuilder it reads |
| `chaos` | Hades, The Binding of Isaac, Risk of Rain, Dead Cells, Diablo, Darkest Dungeon, the folk and song bargains with a modern owner (The Devil Went Down to Georgia), Lovecraft's modern derivatives, Moorcock |
| `grimdark` | Warhammer 40,000 and Games Workshop (above); Dune, Starship Troopers, Helldivers, Halo, Fallout's Brotherhood of Steel, Doom, Judge Dredd's films and games (2000 AD itself is `style`'s), Mork Borg, Dead Space |
| `xenos` | Tolkien, Warcraft, The Terminator, Alien, StarCraft, Marvel's Collector, Gundam and other mecha, Mad Max, Stargate |
| `style` | Astartes and its maker; 2000 AD, its characters and artists; 1980s British punk graphics and their makers; skate zines; skateboard companies' graphics and their artists; Games Workshop's 1980s artists, as persons |
| `look` | games and pictures read only for their look; look rows for any work, under the strings above |
| `house` | this yard's games (Her Mark, The King Below, Everybody Back In, Mothlight, and last-train's game) |

A work in the public domain (Faust, Dante, Beowulf's orcneas, Egyptian tombs, Gothic cathedrals, the seven deadly sins,
the four horsemen, Napoleon's Imperial Guard as history) needs no row. Write one only when a later stage could copy a
modern work's own invention, and say why in a line.

### C. The references (`look`)

There are two files: the list, kept by hand, and the measures, made from the list. The measures keep last-train's
shape exactly, so the harness's `record.ts` reads them at the gate (`references.ts` `isMeasured`: `refs` with
pictures, and a `summary`). The seal is kept as well.

```ts
// references/sources.json: the list, by hand
type Family =
  | "the finish"     // cinematic grit and heavy light: sparks, haze, smoke, backlight, steel (LN267's finish, found elsewhere)
  | "the eighties"   // 1980s British punk-gothic science fiction and skate-zine ink: line, hatching, photocopy black, spot colour (LN271)
  | "the cathedral"  // the grim far future's places in real architecture: Gothic naves, ossuaries, brutalist blocks, furnaces, cooling towers
  | "the bowl"       // skating's places: skateparks, concrete bowls, empty pools, vert ramps, half-pipes, street spots
  | "the skate game" // the kind's look: skating games' screens
  | "the table";     // the nearest card games' fight screens
type Direction = "A" | "B" | "C" | "D" | "E";
type PictureSource =
  | { kind: "steam"; appid: number; id: number; file: string }   // a screenshot in appdetails' list: its place when
                                                                  // written, and its file name ("ss_<hash>"), which pins it
  | { kind: "commons"; title: string };                          // "File:...", fetched 1920 px wide, or the original if smaller
type SourceRef = {
  id: string;                // a stable slug: "durham-cathedral-nave"
  name: string;
  family: Family;
  directions: Direction[];   // the look directions that cite it; [] for none
  cite: string;              // its look.md References id: "R7"
  population: string;        // "the store's first six screenshots, as listed on 2026-12-13"
  medium?: "photographs" | "paintings";   // absent for a game; prints, posters, zines and drawings are "paintings"
  pictures: PictureSource[]; // a game usually 6; a Commons set 1 to 8 files
};
type Sources = { game: "only-skating"; written: string; refs: SourceRef[] };

// references/references.json: written by measure_refs.py measure, never by hand. last-train's shape, unchanged:
// { game, method, measured, refs: RefMeasure[], summary, failed, seal }
```

```
python3 references/measure_refs.py fetch   references/sources.json --cache DIR
python3 references/measure_refs.py measure references/sources.json --out references/references.json --cache DIR [-j 2] [--only ID,ID]
python3 references/measure_refs.py table   references/references.json [--orange]   # look.md's measures table
python3 references/measure_refs.py counts  references/references.json              # per family: n, dominant bands, near-black
python3 references/measure_refs.py hues    references/references.json
python3 -B -m unittest discover -s references -p test_measure_refs.py             # from the folder
```

- Start from a copy of `docs/yard/last-train/research/references/measure_refs.py` and its test. Change only these:
  the game id; the six families; the user agent, which names this game's script with no person or host; and the
  cache variable, `$ONLY_SKATING_REF_CACHE`. The script still refuses to run with neither `--cache` nor the variable.
  Point both at your scratch folder.
- The script runs `yard/tools/art/check/measure.py` unchanged, as a subprocess. A second run fetches nothing the cache
  holds. `-j` is 2 or fewer: the sim workers are the sims'.
- Public API endpoints stay in the script as code (D10). No address goes in look.md or sources.json.
- No source is a picture made by or for Games Workshop, a Warhammer 40,000 game's screenshot, or a frame of Astartes
  (rule 8, D5).

### D. The units' tables

Each table sits under a tagged caption, or carries a tag in each row's last cell. Columns come as given and in this
order, so the join can lay the tables side by side. A unit may add columns at the right. Each row below is one table row,
broken to fit.

```
D1  skate, a row a skating game:
| Game (year; the release read) | What is ridden | The verbs: tricks by kind (air, flip, grab, grind, lip, manual, spin), and how one is put in |
| How tricks chain: what links them, the multiplier, what ends a chain (landing, bail) | What fills as the player skates, and what it opens |
| The run: a session's length, its goals, the parks, what unlocks | What a bail costs | The makers' reason | Cite |

D1t skate, a row a trick a player of the kind knows (the 720 first, then the spins around it, the flips, grabs, grinds and manuals):
| Trick | What it is: rotation, board, body | Who named it or first landed it, if a person (belongs row id) | How D1's games score or show it | Cite |

D1w skate, a row a work where skating meets a hostile world:
| Work (kind, year) | The world, and who runs it | Who is after the skater, and what they want | What skating does against them: flee, outscore, defy, fight |
| Tone: what is played straight, where the joke sits | Cite |

D1k skate, a row a kind of skating:
| Kind (skateboard, inline, quad roller, ice, a board of the far future) | Its tricks, and whether it has a 720 | Games and works that hold it |
| What a far future could ride, and whose that image is | Cite |

J   founder: parity.json, in the shape of yard/harness/reference/parity.json and delve's (docs/yard/delve/research/parity.json):
{ "meta": { "unit": "T1 founder", "written": "2026-12-13", "game": "<title> (the skating kind's founder; D1)",
            "population": "<the release, platform, mode, and how and when it was read>",
            "tags": { "read": "...", "inferred": "...", "judged": "..." },
            "note": "DESIGN 6.6: each line is marked ours, changed or absent with its reason at T2 and G2" },
  "screens": { "rows": [ { "screen": "...", "affordances": ["..."], "words_at_rest": "...",
                           "serves": "<why the screen is there, with its own tag: [read], [inferred] or [judged]>",
                           "source": "<the site and page title, never an address>", "checked": "<the revision or date read>" } ] } }

D2e genre, a row a thing a player of the roguelike deckbuilder expects:
| What a player of the kind expects (a verb, a step of the run, a screen) | Where the reference shows it | What a skating turn changes about it | Cite |

D2  genre, a row a deckbuilder whose turn builds a chain:
| Game | What chains in a turn: cards, hands, moves, positions | The count the chain builds (multiplier, combo, momentum) and what resets it |
| What a broken chain loses | What ends a chain on purpose | Movement in the turn: dodge, push, lanes, distance | The makers' reason | Cite |

D2s genre, a row a card or dice game about a sport or a stunt:
| Game | The sport | How its cards are the sport's moves | What a run is | Cite |

D3  genre, a row a game (beast's D5 columns, then one more):
| Game | Starter: size and what it holds | How weak: a starter card's output beside the reward cards (population) |
| What a card taken must beat | How a large deck is priced: remove, skip, upgrade, transform, other |
| When the turn is a chain: what a long chain asks of the deck's size and its draw (population) | The makers' reason | Cite |
    For beast's six games the first five columns are taken from beast's growth.md D5, cited, and only the sixth is read.

D4  chaos, a row a game or work where power is taken now and paid later:
| Work | What is taken, and from whom | What it costs, and when it comes due | How the player sees the debt before it lands |
| What skips or cancels the cost (a feat, a threshold, an item), and how often players do it (population) | The makers' reason | Cite |

D4g chaos, a row a work or tradition of dark powers that sell power:
| Work or tradition | The powers, and what each sells | Their price | How a buyer gets free | Public domain, or whose | Cite |

D4f chaos, a row a tale or work where a feat beats the bargain:
| Work or tale | The bargain | The feat that voids it | Who judges the feat | Public domain, or whose | Cite |

D5  grimdark, xenos and chaos, a row a party of the setting (each Warhammer 40,000 faction of the unit's side, and any trope no faction holds):
| Trope, in plain words | The Warhammer 40,000 faction that holds it (belongs row id) | Roots outside Warhammer 40,000: works or history, dated; public domain or whose |
| What a player knows it by at a glance: silhouette, material, palette, gait, sound | Cues the trope holds: each seen in two or more works not by Games Workshop |
| Cues that are Games Workshop's own (belongs row ids) | Its want of the skater: the owner's (row id) or a seed [judged] | Cite |

D5c grimdark, the census: Warhammer 40,000's factions as Games Workshop lists them today, one row a faction:
| Faction | Side (grimdark, xenos, chaos) | Where the list was read, and when | Cite |

D6  grimdark, a row a work of the grim dark far future as a kind:
| Work (kind, year) | Its far future: who rules, what is worshipped, what the common soldier is | Its look, in a line |
| Its tone: satire played straight, horror, war | What is the work's own | Cite |

D7  style, a row a source of one of the two style candidates:
| Source (a work, a body of work or an artist) | Candidate: the finish (LN267) or the eighties (LN271) | What it does: light, line, colour, texture, weight, composition |
| What a still card picture can carry of it | What is the source's own (belongs row id) | Public domain, licence or whose | Cite |

D8  house, a row a kind (the kinds K1 to K12 are listed under the unit):
| Kind | Row | What it needs | What the engine has at this head (file, symbol) | What the client draws today | Size S, M or L | Cite |
```

### E. A question for later stages

```markdown
- **Q-<unit>-<n>** (<row ids>; <stage: T2, T3, T4, T6 or A3>): <the question>? <One line on what in the references
  raises it.> [inferred: from <this file's section or table, or its ids>]
```

Ids are stable: `Q-skate-1`, `Q-xenos-4`. The join groups them by stage and row, and cites each by id.

### F. A story-frame seed (`skate`, `chaos`, `grimdark`, `xenos`)

```markdown
- **F-<unit>-<n>** (<row ids>): <who the skater is and what they want>; <the far future, and who is after the skater
  and why>; <where the joke sits and what is played straight>. [judged]
```

Each seed holds LN258 to LN264 as roles and wants, read through LN274. It names no party, place or person: each is
called by its trope (rule 11).

### G. A copy check

```
| Game | Its defining thing | What this game shares with it | The line that keeps this game its own | Row |
```

The line is judged; the rest is read. Row is the `mechanic`, `look` or `name` row id in your belongs file. One row a
nearest work; the join makes one table of them. Warhammer 40,000 itself is a row of `grimdark`'s, the standing check
for every stage: the game takes nothing of it.

### H. `belongs/own.txt` (`house`), exactly these lines

```
# The owner's own words for only-skating (LN258, LN259, LN261, LN263, LN264; BRIEF 5.39), the trope words his rows use (LN269, LN274) and the maintainer's working title. No match string is one of them (the architect's decision D7, 2026-12-13). The theme's Imperial Guard, Orks, Trazyn and Chaos, and its opening line, are Warhammer 40,000's (LN274), so they are not here.
only skating
skating
skate
skater
skaters
skateboard
skateboarding
720
booty
lawn
dark gods
the dark gods
consequences are for other people
grimdark
grim dark
grim dark far future
far future
the far future
```

### I. The hand-off (the end of every unit's report)

```
## Hand-off to the join
### Findings          - <headline>: <bullets, each tagged, citing your file's sections or ids>
### Copy checks       - <your shape G rows' games, one line each>
### Frames            - <your F ids>, or none
### Questions         - <your Q ids, each with its rows and stage, one line each>
### Kept words        - <each single dictionary word kept as a match string: its row id and why it is tied to its work>, or none
### Saved lists       - <each catalogue page saved for a titles list: site, page title, the scratch path, and whether titles.py fill read it>, or none
### For later stages  - T2 | T3 | T4 | T6 | A3: <one line each that applies>
### Not reached       - <source>: tried <the page>, <its API>, <the browser>: <what came back>
### Asks filed        - <ask id>, or none
```

Write "none" under a heading with nothing in it.

## The units

All nine run side by side. Eight fetch from the web; `house` reads the repository only. Every path is from the
repository's root.

### 1. `skate` (B5.25-kind, LN258, LN263, LN264, L80)

- **Paths:** `docs/yard/only-skating/research/skate.md`, `docs/yard/only-skating/research/belongs/skate.json`
- **Reads first:** `docs/yard/research/reference-parity.md` (what a run is in the reference); `docs/yard/harness/WORDS.md`.
- **Must:**
  - **The skating game as players know it.** A D1 row each: the founder's series in one row only (the founder unit
    reads its screens), Skate (EA), OlliOlli World, Session, Skater XL, Jet Set Radio, Bomb Rush Cyberfunk, Skate
    Story, Rollerdrome, SSX and Atari's 720°. Say what makes a game read as skating in its verbs, its run and its look,
    and which of those a card game can keep.
  - **The tricks (D1t), the 720 first.** What a 720 is, on which boards and ramps. Who first landed it, read and not
    remembered. How the games score spins in steps. Why a 720 is hard and how players know it is big. Then the spins
    around it, and the flips, grabs, grinds, lips and manuals a player names on sight. Mark the trick names that carry
    a real person's name.
  - **Chains and bails.** How a combo is built, linked, multiplied and landed, and what a bail throws away, with the
    makers' reasons (L80).
  - **Skating against a hostile world (D1w).** Rollerball (1975), Rollerdrome, Jet Set Radio and Bomb Rush Cyberfunk
    (skaters against an authority), Skate Story (a skater in an underworld), and skating's own outlaw culture (the
    empty-pool and street eras, skaters moved on by owners and police: the nearest real ground to LN261's "off his
    ground"). For each: who is after the skater, what they want, and what skating does about it.
  - **Which skating (D1k).** Skateboard, inline, quad roller, ice, and a board of the far future (fiction's hoverboards
    and grav-boards, and whose each image is). Record which kinds have a 720. This is a fork for T2. The research does
    not settle it.
  - **Skating's words.** The lingo a player knows (stoked, sick, bail, slam, gnarly, shred), and which words are
    one work's or one brand's. Every example line holds to `docs/yard/harness/WORDS.md`.
  - **Belongs rows** for every game and work above (but the founder's series), real skaters, and the trick names
    that are persons' names.
  - **Copy checks:** Rollerdrome, Jet Set Radio or Bomb Rush Cyberfunk, Skate Story, OlliOlli World.
  - **Frames:** one or two seeds from the skater's side.
- **Questions,** at least these subjects: which skating; what a trick is as a card, and which kinds of trick the pool
  needs; what a turn's chain risks and what a bail costs; what the 720 is as a count a card game can read; what in a
  skating session the run can carry; what "after the skater" makes of a fight (flee, outscore, outlast).
- **Not:** the founder's screens (`founder`); deckbuilders (`genre`); the dark gods' bargain (`chaos`).

### 2. `founder` (B5.25-kind, L80; D1)

- **Paths:** `docs/yard/only-skating/research/founder.md`, `docs/yard/only-skating/research/parity.json`,
  `docs/yard/only-skating/research/belongs/founder.json`
- **Reads first:** `yard/harness/reference/parity.json` and `yard/harness/reference/parity.ts` (the shape and the
  reader); `docs/yard/delve/research/parity.json` and `docs/yard/delve/research/research.md` (a founder's table done
  before); `docs/yard/research/reference-parity.md`.
- **Must:**
  - **Pick the release.** The founder of the skating kind is Tony Hawk's Pro Skater (1999). Read its current release:
    Tony Hawk's Pro Skater 1 + 2 (2020). If that cannot be read, use Tony Hawk's Pro Skater 3 + 4 (2025). Name the
    release, platform and mode in `meta.population`, and say why it stands for the founder [read].
  - **`parity.json` to shape J.** One row a screen of that game's own: the main menu, career and its goal list, skater
    select, board or deck select, park select, the skating screen's display (score, combo line, multiplier, special
    meter, balance meter, timer), the trick-slot editor, stat points, the end-of-session tally, pause, gaps, the
    create modes, and any other screen the game shows. For each: its affordances, its words at rest, `serves` (why it
    is there, read for reasons, with its own tag), its source by site and page title, and the revision or date read.
    Routes, in order: the Tony Hawk's Games Wiki through `api.php`; the store's page and screenshots through
    `appdetails`; the browser.
  - The table must load with the harness's reader. From the lane's `yard/`, run `node --input-type=module -e "import
    { parityTables } from './harness/reference/parity.ts'; console.log(parityTables('only-skating').map(t =>
    t.rows.length))"`. Both tables must print.
  - **`founder.md`.** Method and population; the screens in prose, grouped; what each screen is for, read; which
    screens the series added over its titles, and why; and the series' own interface: its display's layout, type,
    sounds and call-outs (belongs rows of kind `interface`, `sound` or `phrase`).
  - **Belongs rows** for the series' titles, characters, interface and sounds.
  - **Copy checks:** the series, one row.
- **Questions:** which of the kind's screens a deckbuilder keeps, changes or drops; what the trick-slot editor and the
  stat points become; what the combo line on the display becomes in a card turn; what a session's timer becomes.
- **Not:** the verbs and tricks as play (`skate`); marking the lines ours or absent (T2's).

### 3. `genre` (L5, L80, LN76, LN177, B5.25-kind)

- **Paths:** `docs/yard/only-skating/research/genre.md`, `docs/yard/only-skating/research/belongs/genre.json`
- **Reads first:** `docs/yard/delve/research/deckbuilders.md`; `docs/yard/last-train/research/genre.md` (its D1e
  table) and `order.md`; `docs/yard/beast/research/growth.md` and `depth.md`; `docs/yard/last-train/research/growth.md`;
  `docs/yard/research/card-craft.md`, `reference-spikes.md` and `reference-mechanic-share.md`.
- **Must:**
  - **The kind (D2e).** Take last-train's D1e rows, cited. Add only what a skating turn changes.
  - **Deckbuilders whose turn is a chain (D2).** Slay the Spire's Silent (shivs and the cards that read cards played)
    and Watcher (stances), Balatro (a hand scored by chips and mult), Fights in Tight Spaces (a combo counter and
    position), Neon White (cards that are movement), Cobalt Core (a ship that moves in a lane), Shogun Showdown
    (position on a line), Hearthstone's Combo, and Magic's storm. Give each its makers' reasons.
  - **Sports and stunt card games (D2s).** Search the Steam store and BoardGameGeek for skating, skateboard, sport and
    stunt deckbuilders and card games. Give a row to each one found. If none is found, say so with the queries and the
    date.
  - **Growth (LN76), D3.** Take beast's six games, cited. Read the sixth column for them and for the D2 games: what a
    long chain asks of the deck. Does a thin deck find its chain more often? How do the references keep a large deck
    worth building when the turn is a chain?
  - **The LN177 share.** Cite `reference-mechanic-share.md`. Count nothing again. Say what share of the D2 games'
    pools act on their chain, where a source counts it, with its population.
  - **Copy checks:** Balatro, Fights in Tight Spaces, Neon White, and the Silent's and Watcher's chains.
- **Questions:** what a chain must risk; what a card taken must beat when the turn is a chain (LN76); how the kind's
  screens hold a skating turn; what keeps the game from reading as Balatro or Fights in Tight Spaces; what share of the
  pool should act on tricks (LN177).
- **Not:** skating games (`skate`); the bargain (`chaos`).

### 4. `chaos` (LN262, LN263, LN264, LN269, LN273, LN274)

- **Paths:** `docs/yard/only-skating/research/chaos.md`, `docs/yard/only-skating/research/belongs/chaos.json`,
  `docs/yard/only-skating/research/titles/chaos-*.json`
- **Reads first:** `docs/yard/research/spire-economy.md` (Slay the Spire's curses and boss relics);
  `docs/yard/beast/research/waiting.md`; `docs/yard/last-train/research/underworld.md` (the Devil as a figure, and the
  bargain tales it read: cite, write no row it holds).
- **Must:**
  - **Power now, pay later (D4).** Slay the Spire's boss relics with a drawback and its events that add curses;
    Hades' Chaos boons (a curse for some encounters, then a blessing); The Binding of Isaac's devil deals; Risk of
    Rain's Lunar items; Dead Cells' cursed chests (a curse lifted by kills without a hit, which is a feat that ends a
    cost); Darkest Dungeon's afflictions; Diablo's shrines; Balatro's jokers with a drawback; Monster Train's pact
    shards, if it has them. For each: what is taken, what it costs, when the cost comes due, how the debt shows before
    it lands, what skips it, and the makers' reason.
  - **Dark gods who sell power (D4g).** Faust and the crossroads bargain; the seven deadly sins and the four horsemen
    (public domain structures); Lovecraft's old gods; Moorcock's Law and Chaos (the root of the Chaos the theme names,
    and of its eight-arrowed sign); and Warhammer 40,000's four Chaos gods, listed only. Record which structure is
    Games Workshop's own: four gods, each with a domain, a number and a colour.
  - **Feats that beat the bargain (D4f).** Folk tales where a trick or a contest voids a deal (Stingy Jack, the devil
    cheated of his due, the fiddle duel), and games where a skill feat cancels a cost. This is the ground of LN263 and
    LN264: the 720 as the feat, and the dark gods shrugging it off. Read for what makes a feat a fair escape. Is it
    rare, is it seen coming, and who judges it?
  - **Chaos's parties (D5).** Rows for the traitor knights, the cultists, the daemons of each god, and the mutants,
    each with its roots and cues. Write belongs rows for Chaos's side of Warhammer 40,000 (shape B's split).
  - **Titles.** Save the Warhammer 40k Wiki's list pages of Chaos legions, warbands and daemons in your scratch. Run
    `titles.py fill --list chaos-<what>` on each. Keep a titles file only if every title in it is a name from the
    catalogue: read it whole. Otherwise write no file, and name the page under "Saved lists". Ask `T1-titles-table` is
    filed for the table pages.
  - **Copy checks:** Hades' Chaos, The Binding of Isaac's devil deals, Dead Cells' curses, Warhammer 40,000's Chaos
    gods.
  - **Frames:** one or two seeds from the dark gods' side.
- **Questions:** what the dark gods sell and what each price is; when the cost comes due and how it shows; what the feat
  is in a card game and how often it should land; whether one feat skips one cost or all; what the dark gods sound like
  (LN264's line, built first as given); whether the dark gods are one party or several.
- **Not:** the 720 as a trick (`skate`); the Imperium's or the aliens' parties (`grimdark`, `xenos`).

### 5. `grimdark` (LN258, LN259, LN265, LN266, LN269, LN273, LN274; B5.25-kind; B5.26-send-up)

- **Paths:** `docs/yard/only-skating/research/grimdark.md`, `docs/yard/only-skating/research/belongs/grimdark.json`,
  `docs/yard/only-skating/research/titles/grimdark-*.json`
- **Reads first:** `docs/yard/BRIEF.md` 5.39; `docs/yard/harness/WORDS.md`; `docs/yard/beast/research/comedy.md`
  (where comedy over dread works and fails).
- **Must:**
  - **The grim dark far future as a kind (D6).** What "grimdark" means and where the word came from. The works that
    hold the kind apart from Warhammer 40,000: Dune, 2000 AD's fanatic states (Nemesis the Warlock's Termight, Judge
    Dredd's Mega-City One; cite `style` for the comic, write character rows only), Starship Troopers as novel and film,
    Helldivers, Dead Space, Mork Borg, Doom, Halo and others. Say what a player of the kind expects in its look and its
    tone, and which works play its satire straight.
  - **The census (D5c).** Warhammer 40,000's factions as Games Workshop lists them today, one row each, with its side,
    where and when it was read. Give the count, with its population.
  - **The fanatic empire's parties (D5).** The armoured knights, the conscripts (LN259: they want the skater's loot),
    the commissars, the machine priests, the warrior nuns, the inquisitors, the golden guard, the giant walkers, and
    the throne-bound god-emperor. For each: its roots (Heinlein's powered armour, Napoleon's Guard and the trench armies
    of 1914 to 1918, the Holy Roman Empire and the Church, Dune's Imperium, the Inquisition of history) and the cues
    a player knows it by. Say which cues are the trope's and which are Games Workshop's own. Give its want of a skater:
    the owner's (LN259), or a seed [judged].
  - **"Booty."** LN259 reads it as loot. Record what else the word carries in English, from a dictionary, and how
    works play a double meaning, without proposing a line.
  - **The setting's own names (LN274).** Belongs rows for the title, the tagline ("in the grim darkness of the far
    future", "there is only war"), the Imperium's factions and chapters and regiments and characters, the setting's
    phrases and war cries, the double-headed eagle as Games Workshop draws it, and Games Workshop's company marks,
    other games and Warhammer 40,000's video games. Each design a player would know by sight is a `look` row (rule 7),
    such as the armoured knight's helmet, shoulder guards and badges as Games Workshop draws them.
  - **Titles.** As `chaos` does, for the Imperium's catalogues (chapters, regiments, characters), into
    `titles/grimdark-<what>.json`. The architect's probe already shows the chapters page does not fill.
  - **Copy checks:** Warhammer 40,000 (the standing check: the game takes nothing of it), Blood Bowl (Games Workshop's
    own violent sport in its own setting, the nearest work to a sport in a grim world), Helldivers, Starship Troopers.
  - **Frames:** one or two seeds from the pursuers' side.
- **Questions:** how many parties a run shows, and how each is known at a glance; what the conscripts take, and how far
  the "booty" pun goes; what the armoured knights want of a skater; what of the grim far future is played straight;
  what the setting is called (T2).
- **Not:** the aliens and the collector (`xenos`); the dark gods (`chaos`); the finish and the 1980s style (`style`).

### 6. `xenos` (LN260, LN261, LN269, LN270, LN273, LN274)

- **Paths:** `docs/yard/only-skating/research/xenos.md`, `docs/yard/only-skating/research/belongs/xenos.json`,
  `docs/yard/only-skating/research/titles/xenos-*.json`
- **Reads first:** `docs/yard/BRIEF.md` 5.39; `docs/yard/harness/WORDS.md`.
- **Must:**
  - **The outsiders' parties (D5),** each with roots, cues, the trope's cues against Games Workshop's own, and a want:
    - the brutes (LN260: they want to eat the skater): orcs from Beowulf's orcneas to Tolkien to Warcraft, and
      Mad Max's scrap raiders;
    - the collector and his metal dead (LN261: he wants the skater off ground he counts as his, not a literal lawn;
      LN270: he has a name and a design of the game's own). Read the skeletal machine (The Terminator's endoskeleton),
      the tomb and the mummy (public domain), the collector who keeps living things in a gallery (Marvel's Collector,
      museum and menagerie keepers in fiction), and the land-holder who moves trespassers on;
    - the space elves and the dark elves (Moorcock's Melnibonéans, Tolkien's elves);
    - the clown troupe;
    - the devouring swarm (Alien, Starship Troopers' bugs, StarCraft's Zerg) and the hidden cult;
    - the tech-diplomats (mecha, Gundam);
    - the space dwarves (Norse myth).
    Give each a want of the skater: the owner's (LN260, LN261) or a seed [judged].
  - **"Eat" and "off his ground" in play.** How games and fiction stage a foe that wants to eat the hero (a grab, a
    swallow, a chase) and a keeper who wants an intruder gone (a push, a trespass count, a ground the hero holds or
    loses). Read for reasons, and give no design.
  - **Belongs rows** for the alien side of Warhammer 40,000, and Trazyn in full: his names, his titles, his gallery's
    name, and his look. Its `instead` names the trope only. Also rows for the other works above.
  - **Titles.** As `chaos` does, for clans, dynasties, craftworlds, hive fleets and septs, into
    `titles/xenos-<what>.json`.
  - **Copy checks:** Warhammer 40,000's Orks and Necrons (look rows), Warcraft's orcs, The Terminator, Marvel's
    Collector.
  - **Frames:** one or two seeds, from the collector's or the brutes' side.
- **Questions:** what eating means in a fight; what the collector's ground is, in a fight and on the map; each
  outsider's want; which tropes are cut first if the pool cannot carry them all (LN273).
- **Not:** the Imperium (`grimdark`); the dark gods (`chaos`).

### 7. `style` (LN267, LN271, LN272, LN266)

- **Paths:** `docs/yard/only-skating/research/style.md`, `docs/yard/only-skating/research/belongs/style.json`
- **Reads first:** `docs/yard/research/art-lessons-local.md` and `art-pipeline.md`; `yard/harness/stages/T6.draft.md`
  and `T6.judge.md` (what the style stage shows and how it is judged; a treatment led by orange or near-black fails;
  the owner asked for vibrancy and disliked busy screens, L57).
- **Must:**
  - **The finish (LN267), D7 rows.** The fan film Astartes: who made it, when, in how many parts, with what tools and
    how many hands, read from its maker's interviews and the press. Read it for its finish: weight, grit, light
    (backlight, haze, sparks, practical and emergency light), its colour grade, its camera, its sound, its pace. Say
    which of these a still card picture can carry. Then the films and games that share that finish and are not
    Warhammer 40,000's, as sources for the finish on the game's own designs.
  - **The eighties (LN271, LN272), D7 rows.** The punk-gothic science-fiction illustration of 1980s Britain: 2000 AD
    and its artists, the gamebook illustrators, and the punk graphics of the time (collage, stencil, photocopy). Then
    the skate-zine ink of 1980s Britain (its skate magazines and zines). Then the American skateboard graphics they
    drew on, where a source says so. Read for line weight, hatching, solid black, spot colour, lettering and grotesque
    humour. Read what Games Workshop's own 1980s look was and who drew it, only to list it as belongs rows: no
    Games Workshop picture or design is copied (LN272).
  - **Where each candidate's palette goes.** Does it fall to orange or near-black? Where does it stay vibrant? Measure
    nothing here: `look` measures. Cite what sources say of colour.
  - **Belongs rows** for Astartes and its maker, 2000 AD's characters and artists, the punk makers, the zines, the
    skateboard companies' graphics and artists, and Games Workshop's 1980s artists and look.
  - **Copy checks:** Astartes (its designs are Warhammer 40,000's: the finish is taken, the designs are not); 2000 AD.
- **Questions:** which parts of the finish a still card picture carries; what the eighties candidate's palette and line
  are; how both stay vibrant and not busy (L57) and off orange on black; which one suits a skater's speed.
- **Not:** measured pictures (`look`); picking a style (T6).

### 8. `look` (the gate's references; LN267, LN271, L57)

- **Paths:** `docs/yard/only-skating/research/look.md`, `docs/yard/only-skating/research/references/**`,
  `docs/yard/only-skating/research/belongs/look.json`
- **Reads first:** `docs/yard/last-train/research/look.md` (method, measures table, fire without orange on black,
  directions); `yard/harness/stages/T6.draft.md` and `T6.judge.md`; `docs/yard/research/art-lessons-local.md`.
- **Owes:**
  1. **`sources.json`** in shape C. It holds at least the limit `research.references`, in the six families, at least 7
     a family, with spares so that none ends in `failed`. Candidates (check each against its source; rule 8 holds):
     - the finish: Commons photographs of steelworks, foundry pours, welding sparks, smoke and haze, and backlit
       dust; Steam games with a cinematic grim finish, none set in Warhammer 40,000 (Dead Space, The Callisto
       Protocol, Helldivers 2 and others).
     - the eighties: Commons files under a free licence of punk posters, flyers, zines, stencils and photocopy art,
       and of 1980s British skateboarding; Steam games drawn in ink or zine style.
     - the cathedral: Commons photographs of Gothic naves, ossuaries (Sedlec), brutalist blocks, cooling towers,
       gasholders and blast furnaces.
     - the bowl: Commons photographs of skateparks, concrete bowls, empty pools, vert ramps and street spots, with no
       named skater as the subject.
     - the skate game: the founder's series, Skate Story, OlliOlli World, Session, Skater XL, Rollerdrome, Bomb Rush
       Cyberfunk.
     - the table: Slay the Spire, Balatro, Monster Train 2, Inscryption, Cobalt Core, Fights in Tight Spaces.
  2. **`measure_refs.py`** and its test, to shape C. Run it, and write `references.json`.
  3. **`look.md`**, with these sections:
     - method;
     - the measures table, as `table` prints it;
     - the references, looked at;
     - **grim without orange on black**: the theme's gothic dark, rust and fire pull toward the owner's barred look.
       Which references carry grit and dread with red plus orange and near-black below a lead? Measured;
     - **the two candidates measured**: the finish family against the eighties family, in hue spread, chroma,
       near-black and edges;
     - **four or five look directions** (A to E). Each gives a dominant hue and a light and cites the references that
       carry it. At least one carries the finish (LN267) and one the eighties (LN271), as the two candidates T6 shows
       (BRIEF 5.39). None is led by orange or near-black. Each says how busy its references are, by edges;
     - what this means for T6;
     - Not reached;
     - References.
  4. **Belongs rows** for each game's look, under shape B's owner strings.
- **Tests,** `references/test_measure_refs.py`: last-train's checks kept. These are the method hash against
  pixels.ts's, Spread against rules.ts, references weighed alike, an unfetchable picture landing in `failed`, a source
  of another kind refused, synthetic pictures giving known values, look.md's table equal to `table`'s output, a family
  outside the list refused (now the six), no run without a named cache, and the seal.
- **Not:** picking a style (T6); any picture in the repository.

### 9. `house` (no web)

- **Paths:** `docs/yard/only-skating/research/engine-costs.md`, `docs/yard/only-skating/research/what-binds.md`,
  `docs/yard/only-skating/research/engine/**`, `docs/yard/only-skating/research/belongs/house.json`,
  `docs/yard/only-skating/research/belongs/own.txt`
- **Reads first:** `docs/yard/last-train/research/engine-costs.md` (written at `97191afda`) and `what-binds.md`;
  beast's and delve's files for what last-train cites.
- **Must:**
  - **`engine-costs.md`.** No commit touched `yard/packages/core` or `yard/packages/sim` after `97191afda` (counted
    above). Cite last-train's file for what holds. Read `packages/mechanics` and `packages/client` where a kind needs
    them. Give a D8 row for each kind, sized from the code:
    - K1 a trick chain within a turn: a count that grows with each card played and is cashed at the turn's end or on
      a landing card (skate);
    - K2 a bail: the chain lost when a condition breaks (a hit taken, a wrong card, an over-reach);
    - K3 spin: a count added in steps by tricks, read by a threshold such as 720 (LN263, LN264);
    - K4 power taken now with a cost that comes due later, across fights (LN262);
    - K5 a cost skipped when a threshold feat lands (LN263);
    - K6 many parties: enemy kinds by party, per act and per run, and what the pack and the art budget carry (LN273);
    - K7 a foe that takes the player's loot: gold, a card, a relic (LN259);
    - K8 a foe that eats: takes a card or the hero, grabs, swallows (LN260);
    - K9 ground: a state of the fight's place that a foe owns, and pushing or trespass (LN261);
    - K10 pursuit: distance between the skater and the pursuers, and escape as a way to end a fight;
    - K11 the run as sessions: a skating session's shape (a timer, goals) inside the map;
    - K12 the pilot: what a chain turn does to the search's action space and cost, from beast's and last-train's
      probe outputs. Do not run the probe again: the search has not changed (D11).
  - **How many parties the game can carry (LN273).** The yard's limits that bound it, by id from
    `yard/harness/targets.ts` (pool sizes, enemies, art). The reference's enemy kinds per act
    (`yard/harness/reference/parity.json`, `enemies_by_act_and_type`). The owner's rule that no enemy's art is reused.
    From these, how many parties a run can show at two to four enemy kinds a party [inferred]. Copy no target's
    number.
  - **The harness's measures that will read a chain turn.** Which checks and limits read one card far stronger, a
    turn's spike and a fight's length (`bold.*`, `strength.*`, `routes.*`)? How would a chain that multiplies read on
    each [inferred]? Name limits by id.
  - **`what-binds.md`.** Cite last-train's section 1 for the every-game rows that still hold. Add the rows that bind
    only-skating: LN257 to LN274, and every every-game row the ledger added after last-train's account
    (`docs/yard/harness/owner-ledger.md`, `yard/harness/ledger/rows.json`). Add the yard's spent stories and turns, as
    copy checks for T2 and T3: Her Mark (`four-dollars`), The King Below (`delve`), Everybody Back In (`beast`),
    Mothlight (read with `git show yard-moth-pool:<path>`, never checked out), and last-train's game at its latest
    commit.
  - **Belongs rows** for the yard's own games' names. Each `instead` says a reuse must be a choice.
  - **`belongs/own.txt`** exactly as shape H.
- **Tests:** `engine/` holds output only. Code you write there gets a test.

## The join (the integrator)

research.md and test_research.py belong to no unit. The integrator does these things:

1. **Checkpoints** each unit's paths as its result lands.
2. **Writes research.md:**
   - Head: the title, one paragraph (stage, date, what is adopted, how the theme is read under BRIEF 5.39), and the
     reader table `| Short name | File | Subject |` with these rows:

     | Short name | File(s) |
     |---|---|
     | `skate` | `skate.md` |
     | `founder` | `founder.md`, `parity.json` |
     | `genre` | `genre.md` |
     | `chaos` | `chaos.md` |
     | `grimdark` | `grimdark.md` |
     | `xenos` | `xenos.md` |
     | `style` | `style.md` |
     | `look` | `look.md`, `references/` |
     | `engine` | `engine-costs.md`, `engine/` |
     | `binds` | `what-binds.md` |
     | `belongs` | `belongs/*.json`, `belongs/own.txt`, `titles/` |
     | `tools` | `yard/tools/research` |

     Then the tags paragraph.
   - **The gate:** the counts, with the commands that made them.
   - **1. Findings that should change what later stages do.**
   - **2. The kind:**
     - 2.1 skating as players know it (skate D1, D1t, D1k);
     - 2.2 the founder's screens (founder);
     - 2.3 the deckbuilder and the chain (genre D2e, D2, D2s);
     - 2.4 a growing deck when the turn is a chain (D3);
     - 2.5 power now, pay later, and the feat (chaos D4, D4f).
   - **3. The parties after the skater:**
     - 3.1 the census (D5c);
     - 3.2 the cast map (D5 from grimdark, xenos and chaos, side by side);
     - 3.3 the four wants the owner gave, and the seeds for the rest;
     - 3.4 how many parties the game can carry (house K6).
   - **4. Story matter:**
     - 4.1 three or four frames from the F seeds, each holding LN258 to LN264 read through LN274;
     - 4.2 tone: satire played straight, and the "booty" pun;
     - 4.3 what the game takes nothing of: Warhammer 40,000, Games Workshop, Astartes' designs, Games Workshop's 1980s
       look, real skaters;
     - 4.4 every proper name or coined word the research uses for the game, in one list (D6 keeps it short: trope
       words, direction letters).
   - **5. The look:** the two candidates (style D7), the families' measures, the directions.
   - **6. What binds, what the yard has spent, what the engine carries** (D8).
   - **7. Copy checks:** one shape G table from every reader's rows and the yard's own.
   - **8. Questions for later stages,** grouped by stage, then row.
   - **9. Where readers disagree, and the forks** (which skating; one dark-god party or several; how many parties).
   - **10. What the readers could not reach.**
   - **Belongs to one work:** the table `python3 yard/tools/research/belongs.py table --dir
     docs/yard/only-skating/research` prints.
3. **Writes `test_research.py`,** stdlib unittest, run as `python3 -B -m unittest discover -s
   docs/yard/only-skating/research -p test_research.py`. Start from last-train's. Each test holds a rule the harness
   does not hold yet:
   - section 4.4 passes `belongs.py check --section "4.4"`, and "Trazyn" planted in 4.4 fails it;
   - no single-word match string is a dictionary word, but for a kept set built from the units' "Kept words", each
     with its reason in a comment (`T1-lint-common-word`);
   - no address in `references/*.json`, `parity.json` or `titles/*.json` (`T1-sources-address`);
   - no reference in `sources.json` is a Warhammer 40,000 work: `belongs.py check --items` over the sources' names
     hits no row owned by `a board game (Warhammer 40,000)` or `a company (Games Workshop)`, and no row for a video
     game set in it (D5);
   - `parity.json` loads with the harness's reader, and every row has a tagged `serves`, a `source` and `checked`;
   - every Q id in section 8 is in a reader, and every reader's Q id is in section 8;
   - `belongs/own.txt` holds shape H's lines and none of "imperial guard", "orks", "trazyn" or "chaos" (LN274).
4. **Runs,** with exit codes in the report:
   - belongs lint;
   - `belongs.py check ... research.md --section "4.4"`;
   - `titles.py lint`, if a titles file exists;
   - `tags.py --dir docs/yard/only-skating/research`;
   - the reference script's tests;
   - `measure_refs.py measure` once from an empty cache in the integrator's scratch, compared with `references.json`;
   - the parity load (founder's command);
   - test_research.py;
   - the gate;
   - the loop `pnpm game --game only-skating` (only documents change).
5. **Files** any ask a hand-off names that no unit filed.

## What the verifier can break

Each of these must turn a check red, or it is a finding:

- An untagged claim planted in each reader: tags.py and the gate list it.
- A reader's row taken out of research.md's table: `tags.py --json` no longer lists the file in `files`.
- `[read: skate R999]` planted: it is unresolved. `[read: nosuch R1]` in research.md: an unknown reader.
- A host written into a References row: listed as an address. An address in `sources.json` or `parity.json`:
  test_research.py fails (the gate does not; `T1-sources-address`).
- A belongs row with the match string `skate` or `720`: lint refuses it (own.txt). `trazyn` added to own.txt:
  test_research.py fails.
- One match string in two rows: lint refuses it. `warp` alone as a match string: test_research.py fails (lint does
  not; `T1-lint-common-word`).
- "Trazyn" or "Space Marine" planted in section 4.4: the 4.4 check and test_research.py fail.
- A Steam screenshot of a Warhammer 40,000 game added to `sources.json`: test_research.py fails.
- A `parity.json` row with no affordances: the harness's reader refuses it. A row with no `serves`: test_research.py
  fails.
- A source of kind `page` in `sources.json`, a family outside the six, and a picture that cannot be fetched: the
  script refuses the first two, and `failed` names the third.
- `measure_refs.py measure` with neither `--cache` nor `$ONLY_SKATING_REF_CACHE`: it refuses.
- A changed `measure.py` hash: `method` differs and the test fails.
- A value edited by hand in `references.json`: the seal test fails.
- A Q id in section 8 that no reader holds: test_research.py fails.

The verifier also re-opens a sample of each reader's sources, re-measures one reference a family from an empty cache
and compares, counts the untagged claims itself, and checks every name in 4.4 and every frame against the belongs files,
the titles files and the saved catalogue pages.

## Fetch load

Eight units fetch: `skate`, `founder`, `genre`, `chaos`, `grimdark`, `xenos`, `style` and `look`. Each unit's writer and
verifier run in turn, so at most eight fetch at once. That is the cap `slots.fetching-agents`. Shared sites:

- the Warhammer 40k Wiki: `chaos`, `grimdark`, `xenos` and `style`;
- the Steam store: `skate`, `founder`, `genre`, `chaos` and `look`;
- Wikimedia Commons: `look`, which asks for 50 titles a request;
- English Wikipedia: every unit.

Each unit pauses between requests to one site. The browser goes one at a time, through the machine's slot (rule 9).

## Asks

- **Filed by the architect:** `T1-titles-table`, to the harness. `titles.py fill` reads only "<work> - <title>" list
  items, so a catalogue kept as a wiki table gives none of its names (the probe above).
- **Open and carried, not filed again:**
  - `T1-refs-tool` (one reference script in the harness);
  - `T1-refs-batch` and `T1-refs-seal` (what its copy needed);
  - `T1-sources-address` (the gate reads no data file for addresses);
  - `T1-lint-common-word` (lint takes a common word);
  - `T1-tags-no-map` (an unknown reader passes a unit's own run).
  test_research.py holds the second and fourth for this folder until the harness answers.
- **Open, not this stage's to close:** the sixteen `LN*-holder` asks that intake filed to the harness. No ask to the
  words lane is open.

## Decisions

- **D1. A founder's parity table for the skating kind,** read from Tony Hawk's Pro Skater's current release.
  - Alternative: none, since the theme names no game beyond the reference, as last-train did for its train.
  - Evidence: the theme names a genre, skating. B5.25-kind asks for a game that is unmistakably of that kind in its
    verbs, its run and its look. T2's synthesis marks every line of both parity tables, and the parity reader takes a
    game's own table (`yard/harness/reference/parity.ts`). A table makes "of the kind" a line-by-line mark at T2 and G2,
    not a judge's impression.
  - Overrule: drop the `founder` unit, or delete `parity.json` before T2.
- **D2. No parity table for Warhammer 40,000.**
  - Alternative: a table of a Warhammer 40,000 video game's screens.
  - Evidence: the tabletop game has no screens. LN266 and LN274 bar its interface looks and layouts, and its video
    games are many, with none the founder.
  - Overrule: a late note naming one.
- **D3. No entries file.**
  - Alternative: an entries file for Commons pictures, or for the setting's wikis.
  - Evidence: nothing is taken under a share-alike licence. The wikis are read for names, and the references are
    measured and never shipped. `research.entries` asks nothing of a game with no entries file.
  - Overrule: a later stage that takes a share-alike source writes the file then.
- **D4. The setting's catalogues of names are tried as titles lists.** A file is kept only where `titles.py fill`
  reads a page cleanly. The saved pages are named in the hand-offs, and the best-known names go on the belongs list
  meanwhile.
  - Alternative: titles files written by hand from the tables.
  - Evidence: the probe (above). The stage's own rule says what the harness should do is an ask, never done by hand
    (B5.18-harness-gap).
  - Overrule: answer `T1-titles-table`; a gap-briefs round then fills the lists from the saved pages.
- **D5. No picture of Warhammer 40,000, Games Workshop or Astartes is fetched or measured.** The finish and the eighties
  are measured on other works.
  - Alternative: measure Warhammer 40,000 games' screenshots for the finish, as colour statistics only.
  - Evidence: LN266 takes none of its look, and LN272 copies no Games Workshop picture. The recorded references feed
    the art check, so they would steer the game's art toward that look.
  - Overrule: a late note allowing them as measured references.
- **D6. The research proposes no proper name for the game.** Parties are called by their trope, frames are not titled,
  and directions are lettered.
  - Alternative: frame and direction names, as last-train had.
  - Evidence: last-train's verifier found two of its frame names to be existing works' titles. LN270 gives the
    collector a name of the game's own, which is T2's to make. The setting's catalogue holds hundreds of plain-word
    names that no check can yet read (D4).
  - Overrule: a late note.
- **D7. own.txt holds the owner's skating words, the 720, his lines, the trope words his rows use, and the working
  title. It holds none of the theme's Warhammer 40,000 names.**
  - Alternative: leave own.txt empty until T2 names the hero.
  - Evidence: LN274 lists the theme's Imperial Guard, Orks, Trazyn, Chaos and opening line as names belonging to
    others. A row matching "skate" or "720" would flag every line of the game.
  - Overrule: change shape H's lines.
- **D8. The parties are split into three units by side of the setting:** `grimdark` (the setting and its empire),
  `xenos` and `chaos` (with the bargain).
  - Alternative: one cast unit.
  - Evidence: LN273 asks for as many factions as possible. One unit would carry every faction's trope row and every
    belongs row of the setting's names.
  - Overrule: merge them in `units`.
- **D9. The reference script is copied once more,** from last-train's copy, changed only where shape C says.
  - Alternative: wait for the harness to hold one copy.
  - Evidence: `T1-refs-tool` is open, and `yard/tools/research` holds no reference script at this head.
  - Overrule: answer `T1-refs-tool` before `look` runs.
- **D10. Public API endpoints stay in fetch scripts as code.** No address goes in any document or data file. This is
  carried from beast and last-train.
  - Overrule: a late note reading the Public rule to cover code.
- **D11. `house` does not run the search probe again.**
  - Alternative: run it on this game's scaffold.
  - Evidence: no commit touched the core or the search after last-train ran it, and the scaffold pack measures nothing
    of this game.
  - Overrule: tell `house` to run it.
- **D12. The folder keeps its own test for gaps the harness has not closed,** as last-train's fixer added one.
  - Alternative: leave the gaps to the verifier's plants.
  - Evidence: last-train's verifier found an address in sources.json and a common word as a match string, and both
    passed the gate.
  - Overrule: drop test_research.py once the asks are answered.

## Done and open

**Done:**

- Read these:
  - the brief;
  - the late notes (LN257 to LN274, unchanged at the last read);
  - BRIEF 5.39 and the ledger's rows for this stage;
  - T0's result and the T1 seat briefs;
  - last-train's and beast's T1 contracts and asks;
  - the harness's research tools, checks and parity reader;
  - the research already in the repository.
- Ran the gate at the base (fail: no research.md), the research tools' tests (50 pass), and two probes: the 40K wikis'
  routes, and `titles.py fill` on a catalogue table.
- Filed `T1-titles-table`.
- Wrote this contract: nine units with disjoint paths, shapes A to J, the join's steps and test, and the verifier's
  breaks.

**Open:**

- The research itself: every unit's file, the parity table, the measured references, research.md and the folder test.
- The setting's catalogues stay off the titles lists until the harness answers `T1-titles-table`.
- The reference script stays copied per game until the harness answers `T1-refs-tool`.
