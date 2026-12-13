# T1 r1 p0, architect: the contract and the split

Stage T1 (research) of `last-train`, round 1, shape `build`. The lane is words: `pnpm yard stage where T1 --game
last-train` prints its folder, and every path below is from that folder's root. `run/` is `yard/runs/last-train/` in
the trunk's checkout. "The folder" is `docs/yard/last-train/research/`. Today is 2026-12-13.

## What this round owes

No research for last-train exists: `docs/yard/last-train/` is absent at the lane's head (`97191afda`), and nothing was
done by hand before the run. Four bodies of earlier work are adopted, cited and not repeated:

- **The reference game and its pool** (`docs/yard/research/`): `spire-economy.md`, `reference-parity.md` (its screens
  and words at rest), `reference-spikes.md`, `card-craft.md`, `dual-use-systems.md` (cards with two uses), and
  `reference-mechanic-share.md` (the LN177 share, counted twice and checked; the Defect's orbs are 30 of 75 cards).
  L5's "one card pool is enough" is met by these.
- **delve's deckbuilders** (`docs/yard/delve/research/deckbuilders.md`): fifteen games, Monster Train, Balatro,
  Wildfrost, Cobalt Core, Backpack Hero and Battles and Loop Hero among them, with the kinds of turn decision.
- **beast's round 3 readers** (`docs/yard/beast/research/`): `growth.md` answers LN76 for six games (Slay the Spire,
  Dominion, Monster Train, Wildfrost, Dicey Dungeons, Inscryption); `depth.md`, `waiting.md` and `counts.md` bear on
  this game's engine; `engine-costs.md` and `what-binds.md` are the last account of the engine and the yard.
- **beast's reference script** (`docs/yard/beast/research/references/measure_refs.py`): copied and adapted, as beast
  copied delve's (shape C). Ask `T1-refs-tool` asks the harness to hold one copy.

| Owed | Source of the debt | Unit | Lands in the folder |
|---|---|---|---|
| The kind (a roguelike deckbuilder) a player expects, and the deckbuilders with placed pieces nearest an installed card | T1 usual gaps; B5.25-kind, L5, L80; LN214, LN212 | `genre` | `genre.md`, `belongs/genre.json` |
| Pieces that fire by themselves in order: what feeds what, what acts on the order, overload, the fight that plays itself, the turn beside it | LN215, LN216, LN217, LN223, LN224, LN212 | `order` | `order.md`, `belongs/order.json` |
| A growing deck against a thin one when installing thins it | LN76, LN218 | `growth` | `growth.md`, `belongs/growth.json` |
| The train game as players know it; foes that act on the train; the way ahead; the three bosses' kinds; the damned picked up | LN219, LN220, LN213, LN224; B5.25-kind | `rails` | `rails.md`, `belongs/rails.json` |
| Hell and the escape from it, the supernatural Western, the Devil, as story matter | LN210, LN220, LN221; B5.25-kind | `underworld` | `underworld.md`, `belongs/underworld.json` |
| The cow: its comedy, its escape stories, the brands that use it, and pun craft | LN210, LN211; B5.26-send-up | `cows` | `cows.md`, `belongs/cows.json` |
| The measured visual references, the look directions, the drawn train | the gate (`research.references`); LN221, LN222 | `look` | `look.md`, `references/`, `belongs/look.json` |
| What the engine carries at this head and what each piece of the train costs; what binds the game; what the yard has spent; the game's own words | T3.draft "engine size"; T2.draft "no story another game has spent"; B5.26-send-up | `house` | `engine-costs.md`, `what-binds.md`, `engine/`, `belongs/house.json`, `belongs/own.txt` |
| One research.md that joins them | T1 integrator | the join | `research.md` |

**Not owed, and why:**

- **The founder's parity table.** The theme names no game beyond the reference game. T2 marks its screens against
  `yard/harness/reference/parity.json` alone. `rails` and `look` write the train game's screens as prose (D1).
- **An entries file.** No unit proposes text or a picture taken under a share-alike licence. Sources the story may take
  from are public domain (Dante, Milton, folk tales). The references are measured in a cache and never shipped (D2).
  `research.entries` does not ask a game with no entries file.
- **A titles list.** The theme draws on no catalogue of named works (D3).
- **The LN177 share.** Counted and checked in `reference-mechanic-share.md`. `order` cites it; no unit counts it again.
- **beast's six growth games and delve's fifteen deckbuilders.** Cited, not read again (rule 2).

## The gate at the base

`pnpm yard check --stage T1 --game last-train` in the lane at `97191afda`: `research.tags` **fail**, examined 0,
"docs/yard/last-train/research holds no research.md". After the round it must read research.md, every reader its
table names, and at least the limit `research.references` of measured references (read the number in
`yard/harness/targets.ts`), none failed.

Dry runs on a scratch copy at planning: a path-form citation to `docs/yard/beast/research/growth.md R1` resolves; a
path cited with no id to `docs/yard/research/spire-economy.md` resolves; a sentence after a block's last tag is listed;
a belongs row with the match string `cow` is refused once `own.txt` holds it. `yard/tools/research/test_tools.py`: 50
tests pass.

## Rules every unit keeps

1. **Paths.** Write only your unit's paths (below), and your report and notes under `run/`. research.md is the join's.
   Write nothing under `yard/` and nothing in another unit's file. Every fetched page, log, cache and working copy
   goes in your scratch folder: `pnpm yard stage scratch T1 --game last-train --round r1 --part p0 --seat <your seat>`
   in the trunk checkout's `yard/`. Run Python with `TMPDIR` set to that folder, so nothing lands in the OS temp folder.
2. **Read what exists first.** Each unit's "Reads first" list is research already done. Cite it and add only what it
   lacks. Units run side by side: state a claim from your own reading, not from another unit's file.
3. **Tags.** Every claim carries one, as `yard/tools/research/tags.py` reads them: `[read Rn]` for your own References
   table; `[read: <repository path> Rn]` for another folder's reader (`docs/yard/beast/research/growth.md R3`);
   `[read: <repository path>, section <n>]` with no id for a file with no References table (`docs/yard/research/*.md`,
   the code, the ledger); `[counted: how, over what]`; `[inferred: from ...]`; `[judged]`. A table or list may sit under
   a caption that carries a tag. A block that holds a tag ends with one. A size S, M or L is always inferred.
   - Do not cite another reader of this folder by its short name: research.md's table does not exist while you write,
     and tags.py lists an unknown reader. The join links the readers.
4. **Sources are named, never addressed.** End with `## References`: `| Id | Site | Title | Read | Used for |`, ids R1
   upward. Site is a site's name ("the Slay the Spire Wiki", "Steam store, app 646570", "Wikimedia Commons",
   "BoardGameGeek"), never a host. Read gives the date and the route (page, API or browser). No address, host, key or
   account goes in any document. Write paths from the repository's root, never from a home folder.
5. **Population.** Every figure says what it was counted on: what, where, when, which version or patch. A store's review
   count gives its query and date.
6. **Reasons, not numbers (L80).** Beside any number a later stage might use, write the reason its makers had, read
   from their talks, posts, patch notes or designer diaries. A later stage takes the reason. A figure you remember and
   did not read is a direction: read it, or leave it out.
7. **Belongs rows (B5.26-send-up), shape B.** For each name, character, creature, place, brand, logo, look, texture,
   interface, sound, phrase or defining mechanic that is one work's or one real person's or company's, add a row to
   your `belongs/<unit>.json`. Write a work's `owner` exactly by shape B's formats. Write a name row (the work's title
   as a match string) only for a work your unit holds in shape B's partition; for a work another unit holds, write only
   look, mechanic or character rows, with match strings of their own. A match string is specific to its row, never a
   common word alone, and never one of `belongs/own.txt`'s lines.
   - Lint your own file alone: copy `belongs/own.txt` (when it exists) and your file into a `belongs/` folder in your
     scratch and run `python3 -B yard/tools/research/belongs.py lint --dir <that folder's parent>`. Then lint the real
     folder: a problem in another unit's file while it writes is not yours.
8. **The send-up's lines (B5.26-send-up).** Name no real person's, company's or product's mark for the game. Research
   names them only to list them. Fetch no picture of a real person or of a company's mascot.
9. **Fetching (L55).** Try the page first. If it fails, try the site's own API: `api.php?action=parse&prop=wikitext` on
   a MediaWiki or Fandom wiki, Steam's `appdetails` and `appreviews` with explicit parameters, BoardGameGeek's XML API,
   the Wayback Machine's availability API. Pause between requests to one site. Use the browser only after both, and
   only through the machine's slot: from the lane's `yard/`, `node packages/lock/bin/lock.ts --browser "<what>" --
   <command>`. Close every browser you start. A source still out of reach goes under `## Not reached` with what the
   page, the API and the browser gave.
10. **No target numbers.** A target's number lives only in `yard/harness/targets.ts`. Name a limit by its id.
11. **Questions and seeds, not designs.** No unit proposes a card, rule, number or relic for last-train. Each reader
    ends in questions for later stages (shape E). `rails`, `underworld` and `cows` also give story-frame seeds (shape
    F); `look` gives look directions. The owner's words stand in every question: a card is played or installed in a
    free carriage for the rest of the combat (LN214); carriages fire by themselves each turn from the locomotive to the
    caboose (LN215); an installed card leaves the draw for the combat (LN218); the hero is a cow who died in a
    slaughterhouse, went to Cow Hell and stole a train (LN210); the three bosses do what LN220 says. The pitch's Heat,
    cards and numbers (LN216, LN217) and "keep the boiler hot, pick up damned souls" (LN213) are examples, built first
    as given and moved only on evidence.
12. **Check, then hand off.** Run `python3 -B yard/tools/research/tags.py --dir docs/yard/last-train/research
    docs/yard/last-train/research/<your file>.md` and fix every line it lists. Lint your belongs file (rule 7). End
    your report with the hand-off (shape I).
13. **Write the result.** Short, plain sentences. No story of the reading.

## Data shapes

### A. A reader file

```markdown
# <What it reads, in a line>

<One paragraph: what it reads, for which rows, the date, and what it adopts from earlier research. Tagged.>

## 1. Findings
- <strongest first; each a claim, tagged, citing this file's sections or ids>

## 2. ... <the unit's own sections, holding its shape D table(s)>

## <n>. Copy checks            (genre, order, rails, underworld, cows, look; shape G)
## <n>. Frames                 (rails, underworld, cows; shape F)
## <n>. Questions for later stages
- <shape E, one bullet a question>

## Not reached
- <source>: tried <the page>, <its API>, <the browser>: <what came back>

## References
| Id | Site | Title | Read | Used for |
```

tags.py reads everything but References, Not reached, "Belongs to one work" and fenced code: copy checks, frames and
questions are read, and each carries a tag.

### B. A belongs row, its owner, and who holds which work

```ts
// belongs/<unit>.json, linted by yard/tools/research/belongs.py
type Kind = "name" | "person" | "character" | "creature" | "place" | "brand" | "logo" | "look" | "texture"
          | "interface" | "sound" | "phrase" | "mechanic";
type BelongsRow = {
  id: string;        // "<unit>-<n>", stable: "rails-3"
  name: string;      // as written or seen: "the Number Nine, Grim Fandango's train for the dead"
  kind: Kind;
  owner: string;     // exactly one of the formats below
  match: string[];   // lower case, specific to this row; [] for a mechanic, or a row checked by eye
  look?: string;     // a row checked by eye: what it looks like, in a line
  instead: string;   // the generic word or idea the game may use; "" when nothing stands in
  why: string;       // tagged and cited: "[read R4]"
};
type Belongs = { unit: string; written: string; rows: BelongsRow[] };   // written: "2026-12-13"
```

**Owner formats** (so two units writing rows for one work write the same owner string):

| A work that is | Owner string |
|---|---|
| a video game | `a video game (<title as its store page heads it>)` |
| a board, card or tabletop game | `a board game (<title>)` |
| a film | `a film (<title>, <year>)` |
| a television series | `a television series (<title>)` |
| a song | `a song (<title>, <first performer>)` |
| a book, comic or series of them | `a book (<title>, <author>)` |
| a brand, mascot or slogan | `a company (<the company that holds the mark>)` |
| a real person | `a person (<name>)` |
| a club or society | `an organisation (<name>)` |
| one of this yard's games | `this yard's game (<title>)` |

**Who holds which work** (writes its name row). A work missing here goes to the first unit, in `units` order, that
reads it; the join settles a clash.

| Unit | Holds |
|---|---|
| `genre` | Slay the Spire (its characters, places and cards), Monster Train, Monster Train 2, Star Realms, Hero Realms, Ascension, Aeon's End, Dominion, Cobalt Core, Wildfrost, Inscryption, any other deckbuilder it reads |
| `order` | Balatro, Super Auto Pets, The Bazaar, Backpack Battles, Backpack Hero, Luck be a Landlord, Hearthstone Battlegrounds, Vampire Survivors, Frostpunk, Factorio, the Zachtronics games |
| `growth` | Trains (the deckbuilding board game), and any other game it reads that no unit above holds |
| `rails` | train games (Last Train Home, The Final Station, Choo-Choo Charles, Unrailed!, Sunless Skies, Metro Exodus, Colt Express, Ticket to Ride), FTL, Into the Breach, Marvel Snap, Mortal Engines, Howl's Moving Castle, Mad Max, Snowpiercer, Train to Busan, Thomas & Friends, The Polar Express, Harry Potter's train, Galaxy Express 999, Hell on Wheels, the titles of train songs and films |
| `underworld` | Hades and Hades II, Afterparty, Cult of the Lamb, Grim Fandango, Spiritfarer, Helltaker, Hell Yeah!, Dante's Inferno (the 2010 game), Diablo (all but its cow level), Doom, Coco, The Good Place, Beetlejuice, the supernatural Westerns (Weird West, Hard West, Hard West 2, West of Dead, Hunt: Showdown 1896, Evil West, Blood West, Deadlands, Red Dead Redemption's Undead Nightmare, The Dark Tower, Ghost Rider), Hellboy, Hells Angels, the titles of Hell songs and films (Ghost Riders in the Sky, The Devil Went Down to Georgia, Highway to Hell, Bat Out of Hell, Hell's Kitchen) |
| `cows` | cow brands, mascots and slogans, cow characters (The Far Side, Cow and Chicken, Barnyard, Home on the Range, Clarabelle Cow, Ermintrude), Diablo II's cow level, Moo Moo Meadows, Minecraft's cows, the animal-escape stories (Chicken Run, Babe, Charlotte's Web, Okja, Animal Farm, Shaun the Sheep), the pun works (Discworld, Paper Mario, Undertale, Monkey Island, Wallace & Gromit) |
| `look` | games and artworks it reads only for their look (Darkest Dungeon, Blasphemous); look rows for any work, under the owner string above |
| `house` | this yard's games (Her Mark, The King Below, Everybody Back In, Mothlight) |

A work in the public domain (Dante, Milton, Doré, Turner, Irving, a myth) needs no row unless a later stage could copy
a modern edition's own invention; say why in a line when you write one.

### C. The references (`look`)

Two files: the list, kept by hand, and the measures, made from the list. The measures keep beast's shape exactly, so
the harness's `record.ts` reads them at the gate (`references.ts` `isMeasured`: `refs` with pictures, and a `summary`).

```ts
// references/sources.json: the list, by hand
type Family =
  | "the engine"      // steam locomotives side-on: builder's photographs, lithographs, paintings
  | "the furnace"     // industrial Gothic: foundries, mills, furnaces, train sheds, by night and day
  | "the pit"         // Hell in art: engravings, panels, watercolours of the underworld
  | "the range"       // the Western: cattle, drives, stampedes, plains, trestles, rail photographs of the frontier
  | "the weird west"  // games of the supernatural Western and of Gothic horror
  | "the line"        // train games: how a train you run is drawn
  | "the table";      // the nearest card games' fight screens
type Direction = "A" | "B" | "C" | "D" | "E";
type PictureSource =
  | { kind: "steam"; appid: number; id: number; file: string }   // a screenshot in appdetails' list: its place when
                                                                  // written, and its file name ("ss_<hash>"), which pins it
  | { kind: "commons"; title: string };                          // "File:...", fetched 1920 px wide, or the original if smaller
type SourceRef = {
  id: string;                // a stable slug: "rain-steam-and-speed"
  name: string;
  family: Family;
  directions: Direction[];   // the look directions that cite it; [] for none
  cite: string;              // its look.md References id: "R7"
  population: string;        // "the store's first six screenshots, as listed on 2026-12-13"
  medium?: "photographs" | "paintings";   // absent for a game; prints and engravings are "paintings"
  pictures: PictureSource[]; // a game usually 6; a Commons set 1 to 8 files
};
type Sources = { game: "last-train"; written: string; refs: SourceRef[] };

// references/references.json: written by measure_refs.py measure, never by hand. beast's shape, unchanged:
// { game, method, measured, refs: RefMeasure[], summary, failed }   (beast's measure_refs.py says each field)
```

```
python3 references/measure_refs.py fetch   references/sources.json --cache DIR
python3 references/measure_refs.py measure references/sources.json --out references/references.json --cache DIR [-j 2] [--only ID,ID]
python3 references/measure_refs.py table   references/references.json [--orange]   # look.md's measures table
python3 references/measure_refs.py counts  references/references.json              # per family: n, dominant bands, near-black
python3 references/measure_refs.py hues    references/references.json
python3 -B -m unittest discover -s references -p test_measure_refs.py             # from the folder
```

- Start from a copy of `docs/yard/beast/research/references/measure_refs.py` and its test. Change only: the game id;
  the seven families; `medium` may also be `"paintings"`; the user agent names this game's script with no person or
  host; the cache comes from `--cache` or `$LAST_TRAIN_REF_CACHE` and the script refuses to run with neither (no
  temp-folder default: rule 1). Point both at your scratch folder.
- The script runs `yard/tools/art/check/measure.py` unchanged, as a subprocess. A second run fetches nothing the cache
  holds. `-j` 2 or fewer: the sim workers are the sims'.
- Public API endpoints stay in the script as code (D8). No address goes in look.md or sources.json.

### D. The units' tables

Each table sits under a tagged caption, or carries a tag in each row's last cell. Columns are as given, in order, so the
join can lay them side by side. A unit may add columns at the right. Each row below is one table row, broken to fit.

```
D1  genre, a row a deckbuilder with placed pieces:
| Game | The placed piece, in its own word | How it is placed: cost, from where | Where it sits: slots, cap, order |
| When it acts: by itself or by hand, each turn or on an event | Leaves the draw: when, and when it comes back |
| What a foe can do to it | The makers' reason | Cite |

D1e genre, a row an expectation of the kind:
| What a player of the kind expects (a verb, a step of the run, a screen) | Where the reference shows it | What play-or-install changes about it | Cite |

D1d genre, a row a game where most cards have two uses:
| Game | The two uses | What keeps both live for most cards | How often players take the second (population) | Cite |

D2  order, a row a system of pieces that act by themselves:
| Game | Pieces and slots: cap, how it grows | Order rule: what acts first; may the player change it | What feeds what: makers, spenders, payers |
| What acts on the order: again, copy, swap, on loss, double at a price | Overload on purpose: gain, risk, how it shows |
| What the player decides each turn once it runs | The makers' reason | Cite |

D2p order, a row a build that nearly plays itself:
| Game | The build | How rare, and how reached (population) | What players say | What the makers did: left it, capped it, a foe against it | Cite |

D2k order, a row one of LN217's kinds:
| Kind: again, copy, swap, on loss, double at a price | Games that have it, with the piece | What it costs there | Cite |

D3  growth, a row a game (beast's D5 columns, then one more):
| Game | Starter: size and what it holds | How weak: a starter card's output beside the reward cards (population) |
| What a card taken must beat | How a large deck is priced: remove, skip, upgrade, transform, other |
| A card that leaves the draw for the fight: how, how many in a fight (population), what it costs | The makers' reason | Cite |
    For beast's six games the first five columns are taken from beast's growth.md D5, cited, and only the sixth is read.

D4  rails, a row a game or work:
| Game | The vehicle or base | The foe's act: boards, targets a part, damages the way ahead, runs alongside, takes a part, other |
| How the player sees it coming | What the player can do | What a lost part costs | Cite |

D4w rails, a row a game: | Game | What changes ahead | How it is shown before it lands | What it asks of the player | Cite |

D4t rails, a row a train game: | Game | The train's verbs | The run: the line, the stops, what lies ahead | The screen: side-on, map, cutaway | Cite |

D4b rails, a row a boss kind and a work:
| The owner's boss (LN220) | Work | What the like does in its fight | What the fight asks of the player | Cite |

D5  underworld, a row a work:
| Work | Kind: game, film, book, song, folk tale | Its Hell: who goes, why, what it is like, who runs it |
| The escape or journey's shape | Tone: what is played straight, where the joke sits | Public domain, or whose | Cite |

D6  cows, a row a work or brand:
| Work or brand | Kind | The cow: who she is, what she wants, how she is drawn | The joke or the stakes | What is the work's own | Cite |

D6p cows, a row a pun work:
| Work | Where its puns sit: names, lines, titles, rules text | How dense (counted, population) | What keeps them landing, or makes them grate | Cite |

D7  look, a row a game that draws a vehicle or base built from parts:
| Game | How it draws it: side-on, top-down, cutaway; painted or rendered | How an added part shows on it |
| Parts at once, and how each reads at the screen's size | Cite |

D8  house, a row a kind (the kinds K1 to K14 are listed under the unit):
| Kind | Row | What it needs | What the engine has at this head (file, symbol) | What the client draws today | Size S, M or L | Cite |
```

### E. A question for later stages

```markdown
- **Q-<unit>-<n>** (<row ids>; <stage: T2, T3, T4, T6 or A3>): <the question>? <One line on what in the references
  raises it.> [inferred: from <this file's section or table, or its ids>]
```

Ids are stable: `Q-order-1`, `Q-cows-4`. The join groups them by stage and row, and cites each by id.

### F. A story-frame seed (`rails`, `underworld`, `cows`)

```markdown
- **F-<unit>-<n>** (<row ids>): <who the cow is and what she wants>; <what Cow Hell is and why it holds her>; <where
  the joke sits and what is played straight>. [judged]
```

Each seed holds LN210 (the plot as the owner said it) and reads the pitch's thief, Devil and damned through it (BRIEF
5.37, the maintainer's reading).

### G. A copy check

```
| Game | Its defining thing | What this game shares with it | The line that keeps this game its own | Row |
```

The line is judged; the rest is read. Row is the `mechanic` or `look` row id in your belongs file. One row a nearest
work; the join makes one table of them.

### H. `belongs/own.txt` (`house`), exactly these lines

```
# The owner's own words for last-train (LN210, LN220, LN216, LN217; the run's title from the pitch, BRIEF 5.37). No match string is one of them (the architect's decision D7).
cow
cows
cow hell
the last train out of hell
last train
the hangman express
hangman express
the company town
company town
the devil himself
coal shovel
steam hammer
salvage crew
double shift
dead man's switch
runaway boiler
dining car
coupling rod
```

### I. The hand-off (the end of every unit's report)

```
## Hand-off to the join
### Findings          - <headline>: <bullets, each tagged, citing your file's sections or ids>
### Copy checks       - <your shape G rows' games, one line each>
### Frames            - <your F ids>, or none
### Questions         - <your Q ids, each with its rows and stage, one line each>
### Owner's names     - <each of the owner's names you checked, and what you found>, or none
### For later stages  - T2 | T3 | T4 | T6 | A3: <one line each that applies>
### Not reached       - <source>: tried <the page>, <its API>, <the browser>: <what came back>
### Asks filed        - <ask id>, or none
```

Write "none" under a heading with nothing in it.

## The units

All eight run side by side. Seven fetch from the web; `house` reads the repository only. Every path is from the
repository's root.

### 1. `genre` (B5.25-kind, L5, L80, LN214, LN212)

- **Paths:** `docs/yard/last-train/research/genre.md`, `docs/yard/last-train/research/belongs/genre.json`
- **Reads first:** `docs/yard/delve/research/deckbuilders.md` sections 2 and 3; `docs/yard/research/reference-parity.md`;
  `docs/yard/research/dual-use-systems.md` (F2, F5, F6); `docs/yard/research/card-craft.md`;
  `docs/yard/beast/research/depth.md` section 1 and its D1s table.
- **Must:**
  - **The kind.** What a player of a roguelike deckbuilder expects: its verbs, its run, its screens. A D1e row each,
    from the files above, with what play-or-install changes. Name anything the kind expects that a train could lose.
  - **Placed pieces in deckbuilders.** A D1 row each: Slay the Spire's Powers (per character: which stay for the fight
    and act each turn); Monster Train and Monster Train 2 (units on floors; what becomes of a unit's card when it dies;
    capacity); Star Realms and Hero Realms (bases and outposts, which foes must attack first, and where a destroyed base
    goes); Ascension's constructs; Aeon's End (spells prepped into ordered breaches; a deck never shuffled); Dominion's
    Durations and set-aside cards; Cobalt Core (ship parts and position); Wildfrost (add only what delve lacks).
  - **Play or install (LN214).** Games where most cards have two uses, a D1d row each, starting from the dual-use
    brief. What keeps both uses live, and how often players take the second, where a source counts it.
  - **The price of a piece that acts every turn (LN212).** For each D1 game, the makers' stated reason for what such a
    piece costs against a one-shot card.
  - **Copy checks:** Monster Train first (a train, Hell, cards placed that then fight by themselves), Slay the Spire's
    Powers, Star Realms' bases, Cobalt Core.
- **Questions,** at least these subjects: what a card must be worth as played and as installed so both stay live; what
  the kind's screens need beside a train; how the references price a piece that acts every turn against one that costs
  only a carriage; what keeps this game from reading as Monster Train.
- **Not:** the Defect's orbs and ordered firing (`order`); starters and deck size (`growth`); foes on the train (`rails`).

### 2. `order` (LN215, LN216, LN217, LN223, LN224, LN212)

- **Paths:** `docs/yard/last-train/research/order.md`, `docs/yard/last-train/research/belongs/order.json`
- **Reads first:** `docs/yard/research/reference-mechanic-share.md` sections 2, 5 and 6 (the Defect's orbs: do not
  count them again); `docs/yard/delve/research/deckbuilders.md` 2.3 and 2.8; `docs/yard/beast/research/waiting.md`
  (how games price a player who has made himself safe); `docs/yard/research/reference-spikes.md` section 2.
- **Must:**
  - **Pieces that act by themselves in a set order.** A D2 row each. The reference game first: the Defect's orbs
    (each acts every turn; a new orb into full slots pushes out the front one; Focus; the slot count). Then Balatro
    (jokers scored left to right, its copy and again jokers, the slot cap); Super Auto Pets (front to back, faint
    triggers); The Bazaar (items in a row, cooldowns, neighbours); Backpack Battles; Luck be a Landlord; Hearthstone
    Battlegrounds (attack order); and one machine built while it runs outside card games (a Zachtronics game, or
    Factorio).
  - **What acts on the order (LN217's kinds).** A D2k row each kind: act again, copy a neighbour, swap two, act on
    loss, double a count at a price.
  - **What feeds what (LN216's shape).** Each game's known chains: a maker, a spender, a payer that reads another
    piece's act; how many pieces the shortest chain takes, counted from the pool with its population.
  - **Overload on purpose (LN224).** Games where a player pushes a machine past safe for a gain (Frostpunk's
    generator overdrive and its stress first): what the push gains, what it risks, how the risk shows.
  - **The fight that nearly plays itself (LN223), and the turn beside it (LN224).** A D2p row each such build: how rare
    and how reached, what players say (reviews through `appreviews` with explicit parameters, forums, wiki talk pages),
    and what the makers did. For each D2 game, what the player still decides each turn once the engine runs.
  - **The makers' reasons** for the cap on pieces and for the order rule (LN212).
  - **Synergies named on no card:** one line a game on which chains its pieces never name.
  - **Copy checks:** the Defect's orbs, Balatro's joker row, Super Auto Pets, The Bazaar, Backpack Battles.
- **Questions:** what acts first, and whether the player may change the order; what in a turn stays the player's once
  the train runs; how a train that plays itself stays rare and hard to reach but reachable (LN223); what overloading the
  train should risk and show; which of LN217's kinds the references price, and how.
- **Not:** placed pieces in other deckbuilders (`genre`); foes acting on pieces (`rails`).

### 3. `growth` (LN76, LN218)

- **Paths:** `docs/yard/last-train/research/growth.md`, `docs/yard/last-train/research/belongs/growth.json`
- **Reads first:** `docs/yard/beast/research/growth.md` whole (its D5 table and its six games);
  `docs/yard/research/spire-economy.md`; `docs/yard/research/reference-spikes.md` section 3;
  `docs/yard/research/reference-mechanic-share.md` (the exhaust count); `docs/yard/BRIEF.md` 5.29 (the owner: small
  decks are more consistent; weak starter cards are what a deck is built over).
- **Must:**
  - Take beast's six games' first five D3 columns from its D5, cited, with nothing read again.
  - **Cards that leave the draw for the fight (LN218).** Read the sixth column for those six, then for Slay the Spire's
    Powers and exhaust (how many of each character's cards leave the draw when played, counted from the wiki's card
    list with its population), Star Realms and Hero Realms' bases, Aeon's End, Dominion's Durations and set-aside cards,
    and Trains (the deckbuilding board game, whose deck fills with waste as the railway grows). For each: how many leave
    in a fight where a source counts it, what a shrinking deck does to a large deck's worth, and the makers' reasons.
  - **Two bars.** For each game where a card can be used or placed, what it must beat as played (the starter's card in
    its slot) and as placed (an empty slot, or the piece it displaces).
  - The D3 table.
- **Questions:** when installing thins the deck in every fight, what keeps a large deck worth building over a thin one
  (LN76); whether a starter's weak card makes a good carriage; what a card taken must beat as played and as installed;
  how the deck's size between fights and the carriages inside one price each other.
- **Not:** a starter for last-train; any recount of beast's six games.

### 4. `rails` (LN219, LN220, LN213, LN224; B5.25-kind for the train)

- **Paths:** `docs/yard/last-train/research/rails.md`, `docs/yard/last-train/research/belongs/rails.json`
- **Reads first:** `docs/yard/research/leads-and-narrative.md` (FTL's sectors and the fleet behind the player);
  `docs/yard/delve/research/deckbuilders.md` 2.1 and 2.5 (Monster Train and Cobalt Core: cite, write no name row).
- **Must:**
  - **The train game as players know it.** What makes a game read as a train you run: its verbs, its run, its screen.
    A D4t row each: Last Train Home (2023), The Final Station, Choo-Choo Charles, Unrailed!, Sunless Skies, Metro
    Exodus, Colt Express.
  - **Foes that act on a vehicle or on placed pieces (LN219).** A D4 row each: boarding (FTL's boarders, Colt Express),
    a chosen part targeted (FTL's rooms, Star Realms' outposts, Cobalt Core), the way ahead damaged, running alongside
    (Mad Max: Fury Road's war party, Red Dead Redemption 2's train robberies), a part taken.
  - **The way ahead as a battlefield that changes (LN224).** A D4w row each: track, bridges, tunnels, junctions,
    weather in train games; Into the Breach's environment; Marvel Snap's locations; FTL's hazards.
  - **The three bosses' kinds, as fights (LN220).** A D4b row each work: a rival train that takes the rearmost carriage
    (rival trains in games and film; The General, 1926, is public domain); a moving factory city that makes ever
    stronger foes (Mortal Engines' traction cities, Howl's Moving Castle, deckbuilder bosses that summon); a rider who
    keeps pace beside the train (the staging only: `underworld` reads the Devil as a figure).
  - **The damned picked up (LN213, loose).** Passengers picked up on a line, what they give and cost (The Final
    Station, Last Train Home's crew).
  - **The owner's names.** Check "The Last Train Out of Hell", "The Hangman Express" and "The Company Town" against
    existing works (store, film and book listings). Report each hit as a fact. They are own words: never a match string.
  - **Belongs rows** for the train works above and the train song and film titles a train-and-Hell pun would echo.
  - **Copy checks:** Last Train Home, Sunless Skies, FTL, Colt Express, Choo-Choo Charles.
  - **Frames:** one or two seeds from the train's side.
- **Questions:** how a foe shows which carriage it will hit; what losing the rearmost carriage costs, and whether a
  stolen carriage comes back; how the way ahead changes from fight to fight; what a factory's growing foes ask of a
  train; what picking up the damned gives a run.
- **Not:** the Devil as a character (`underworld`); Monster Train (`genre`).

### 5. `underworld` (LN210, LN220, LN221; B5.25-kind for the supernatural Western)

- **Paths:** `docs/yard/last-train/research/underworld.md`, `docs/yard/last-train/research/belongs/underworld.json`
- **Reads first:** `docs/yard/research/leads-and-narrative.md` (Hades' telling); `docs/yard/harness/WORDS.md`.
- **Must:**
  - **Hell and the afterlife as places to leave.** A D5 row each: Dante's Inferno (which English translations are in
    the public domain), Milton's Paradise Lost, myths of a return from the dead, folk songs and poems of a hell-bound
    train (which are public domain), Hades and Hades II, Afterparty, Cult of the Lamb, Grim Fandango (its train for the
    dead), Spiritfarer, Helltaker, Hell Yeah!, Diablo, Coco, The Good Place, Beetlejuice.
  - **The supernatural Western.** Weird West, Hard West and Hard West 2, West of Dead, Hunt: Showdown 1896, Evil West,
    Blood West, Deadlands, Red Dead Redemption's Undead Nightmare, The Dark Tower, Ghost Rider; the songs Ghost Riders in
    the Sky (cowboys driving the Devil's herd across the sky: the nearest work to cattle in a Western Hell) and The
    Devil Went Down to Georgia. What the genre's players expect of its fiction.
  - **The Devil as a character:** in Western and folk fiction (a bargain at a crossroads, a gambler, a rider, a
    landlord), the public-domain figures (Faust, the Headless Horseman, Death on a pale horse), and who owns which
    modern take. How fiction stages a figure that rides beside you and talks (LN220's third boss).
  - **Comedy in Hell:** where works make Hell funny and what they play straight.
  - **The owner's name** "The Devil Himself": check against existing works; report hits as facts.
  - **Belongs rows** for the works above, and the Hell song and film titles a pun would echo.
  - **Copy checks:** Hades, Cult of the Lamb, Grim Fandango, Hard West 2, Afterparty.
  - **Frames:** two or three seeds.
- **Questions:** what Cow Hell is and who runs it; what the escape's shape gives the run's acts; what the Devil wants
  with his train back; what is played straight.
- **Not:** cows in fiction (`cows`); the bosses as fights (`rails`).

### 6. `cows` (LN210, LN211, B5.26-send-up)

- **Paths:** `docs/yard/last-train/research/cows.md`, `docs/yard/last-train/research/belongs/cows.json`
- **Reads first:** `docs/yard/harness/WORDS.md`; `docs/yard/beast/research/comedy.md` (devices, and where comedy
  fails).
- **Must:**
  - **Cows in comedy, cartoons and games.** A D6 row each: The Far Side's cows, Cow and Chicken, Barnyard, Home on the
    Range (cows in a Western, with a train), Clarabelle Cow, Ermintrude, Diablo II's secret cow level and what grew from
    it (cows in a game's Hell before this one), Moo Moo Meadows, Minecraft's cows.
  - **The animal's escape from death.** Chicken Run, Babe, Charlotte's Web, Okja, Animal Farm, Shaun the Sheep: how
    each plays the threat of slaughter, and where it turns cruel or preachy. The tone line for a hero who has already
    died in a slaughterhouse (LN210).
  - **Brands, mascots and slogans with cows (B5.26-send-up).** Chick-fil-A's cows and their sign, The Laughing Cow,
    Milka's lilac cow, Elsie the Cow, "Got Milk?", "Where's the beef?", and the real meat and dairy companies a pun would
    reach for. A row each, with `instead`.
  - **Pun craft (LN211).** A D6p row each: Discworld, Paper Mario, Undertale, the Monkey Island games, Wallace &
    Gromit, Chicken Run. Where puns sit, how many on a screen (counted, population named), where they grate or hide what
    a thing does. Every example line holds to `docs/yard/harness/WORDS.md`.
  - **Cow words.** The words a cow pun draws on (moo, udder, herd, heifer, steer, bull, cud, hoof, horn, pasture,
    stampede, brand, milk, beef and the rest), marking any that carry a work's or a company's mark. What "cow" means
    strictly, and how works handle a hero's sex.
  - **The owner's name** "Cow Hell": check against existing works; report hits as facts.
  - **Copy checks:** Diablo II's cow level, Home on the Range, Chicken Run.
  - **Frames:** one or two seeds.
- **Questions:** the hero's name and sex; how thick the puns run and where (names, lines, rules text); what the
  slaughterhouse is on screen; which jokes are off limits.
- **Not:** Hell as a place (`underworld`).

### 7. `look` (the gate's references; LN221, LN222)

- **Paths:** `docs/yard/last-train/research/look.md`, `docs/yard/last-train/research/references/**`,
  `docs/yard/last-train/research/belongs/look.json`
- **Reads first:** `docs/yard/beast/research/look.md` (method, the measures table, directions);
  `yard/harness/stages/T6.draft.md` and `T6.judge.md` (a treatment led by orange or near-black fails; the owner asked
  for vibrancy and disliked busy screens); `docs/yard/research/art-lessons-local.md`.
- **Owes:**
  1. **`sources.json`** in shape C: at least the limit `research.references`, in the seven families, at least 6 a
     family, with spares so that none ends in `failed`. Candidates (check each against its source):
     - the engine: builder's photographs of 4-4-0 and larger locomotives, side-on; A. J. Russell's photographs of the
       Union Pacific; Currier & Ives railroad lithographs; Turner's "Rain, Steam and Speed".
     - the furnace: Menzel's "The Iron Rolling Mill"; Loutherbourg's "Coalbrookdale by Night"; Wright of Derby's
       forges; William Bell Scott's "Iron and Coal"; Bessemer converters; Victorian train sheds.
     - the pit: Doré's Inferno engravings; John Martin's "Pandemonium" and "The Great Day of His Wrath"; Bosch's hell
       panels; Bruegel's "The Fall of the Rebel Angels"; Blake's Dante watercolours; Botticelli's map of Hell.
     - the range: Remington's stampedes and nocturnes; Charles M. Russell; Moran and Bierstadt; frontier trestle and
       cattle-drive photographs; Texas Longhorn photographs.
     - the weird west: Hard West 2, Weird West, West of Dead, Hunt: Showdown 1896, Evil West, Darkest Dungeon.
     - the line: Last Train Home, Choo-Choo Charles, The Final Station, Unrailed!, Sunless Skies, Train Valley 2.
     - the table: Monster Train, Monster Train 2, Slay the Spire, Balatro, Wildfrost, Cobalt Core, Inscryption.
  2. **`measure_refs.py`** and its test, to shape C; run; `references.json` written.
  3. **`look.md`**, with these sections: method; the measures table, as `table` prints it; the references, looked at;
     **fire without orange on black** (the theme's fire, furnaces and Hell pull toward the owner's barred look: which
     references carry fire and Hell with red plus orange and near-black below a lead, measured); **four or five look
     directions** (A to E), each a dominant hue and a light, citing the references that carry it, none led by orange or
     near-black; **the drawn train (LN222)**: a D7 row each game that draws a vehicle built from parts (Sunless Skies,
     Last Train Home, FTL, Spiritfarer, Monster Train, Cobalt Core), and how many carriages fit side-on across the
     screen's width and what one carriage can show at that size [inferred]; **"fully rendered"** (LN221): painted or
     rendered side-on, as a fork with references for each; what this means for T6; Not reached; References.
  4. **Belongs rows** for each game's look, under shape B's owner strings.
- **Tests,** `references/test_measure_refs.py`: beast's checks kept (the method hash equals pixels.ts's; Spread matches
  rules.ts; the summary weighs references alike; an unfetchable picture lands in `failed`; a source of another kind is
  refused; synthetic pictures of known colour and edges give known values; look.md's table equals `table`'s output
  line for line), and two new: a family outside the seven is refused, and the script refuses to run with neither
  `--cache` nor `$LAST_TRAIN_REF_CACHE`.
- **Not:** picking a style (T6); any picture in the repository.

### 8. `house` (no web)

- **Paths:** `docs/yard/last-train/research/engine-costs.md`, `docs/yard/last-train/research/what-binds.md`,
  `docs/yard/last-train/research/engine/**`, `docs/yard/last-train/research/belongs/house.json`,
  `docs/yard/last-train/research/belongs/own.txt`
- **Reads first:** `docs/yard/beast/research/engine-costs.md` (written at `61ce7382b`) and `what-binds.md`;
  `docs/yard/delve/research/engine-costs.md` for what beast cites.
- **Must:**
  - **`engine-costs.md`.** The delta since beast's account: 89 commits touched `yard/packages/core` after `61ce7382b`,
    44 files of `core/src` with 3,007 lines added and 270 removed [counted at planning: `git log --oneline
    61ce7382b..HEAD -- yard/packages/core`, `git diff --stat 61ce7382b HEAD -- yard/packages/core/src`]. Read it, and
    `packages/mechanics`, `packages/sim` and `packages/client` where a kind needs them; cite beast's file for what still
    holds. A D8 row each kind, sized from the code:
    - K1 play or install: a second verb on every card in hand (LN214)
    - K2 carriages: ordered slots for one fight, with a cap that can grow (LN214, LN215)
    - K3 an installed card out of the draw for the fight, and back after it (LN218)
    - K4 each carriage acting by itself each turn, locomotive to caboose, at a set point in the turn (LN215)
    - K5 a count the carriages make and spend across turns, such as Heat (LN216, an example)
    - K6 a carriage that acts on another carriage's act ("whenever a carriage deals damage"; LN216)
    - K7 acts on the train itself: the one before again, swap two and act, all on a loss, double a count at a price (LN217)
    - K8 a carriage a foe can hit and destroy (LN219; LN217's Dead Man's Switch)
    - K9 a foe that boards, runs alongside, or damages the track ahead for a later turn (LN219)
    - K10 a foe that takes the rearmost carriage (LN220)
    - K11 a foe that makes new foes, each stronger (LN220)
    - K12 the damned picked up: a count kept across the run (LN213, an example)
    - K13 the drawn train: each installed card seen in its carriage (LN222)
    - K14 the pilot: the actions a decision offers once each card may be played or installed in one of k free
      carriages, read from the protocol and the search's root, and what that does to the search's cost, from beast's
      probe output. Run delve's probe again (`docs/yard/delve/research/engine/probe-search.ts`, dev seeds, one worker
      slot) only if `packages/sim`'s search changed after `61ce7382b`; its output goes in `engine/`.
  - **The harness's measures that will read a train (LN212).** Which checks and limits read growth over a fight, one
    card far stronger, and a fight's length (`routes.*`, `strength.*`, the `bold.*` checks), what each measures, and how
    carriages that act every turn would read on each [inferred]. Name limits by id; copy no number.
  - **`what-binds.md`.** Cite beast's section 1 for the every-game rows that still hold. Add: the rows that bind
    last-train (LN209 to LN225, and the every-game rows the ledger added after beast's account, LN76 and LN177 among
    them; `docs/yard/harness/owner-ledger.md`, `yard/harness/ledger/rows.json`); the yard's spent stories and turns, as
    copy checks for T2 and T3: Her Mark (`four-dollars`), The King Below (`delve`), Everybody Back In (`beast`), and
    Mothlight, read with `git show yard-moth-pool:<path>` and never checked out.
  - **Belongs rows** for the yard's own games' names, with `instead` saying a reuse must be a choice.
  - **`belongs/own.txt`** exactly as shape H.
- **Tests:** `engine/` holds output only. Code you write there gets a test.

## The join (the integrator)

research.md belongs to no unit. The integrator:

1. **Checkpoints** each unit's paths as its result lands.
2. **Writes research.md:**
   - Head: the title, one paragraph (stage, date, what is adopted), the reader table
     `| Short name | File | Subject |` with the rows `genre` `genre.md`; `order` `order.md`; `growth` `growth.md`;
     `rails` `rails.md`; `underworld` `underworld.md`; `cows` `cows.md`; `look` `look.md`, `references/`; `engine`
     `engine-costs.md`, `engine/`; `binds` `what-binds.md`; `belongs` `belongs/*.json`, `belongs/own.txt`; `tools`
     `yard/tools/research`. Then the tags paragraph.
   - **The gate:** the counts, with the commands that made them.
   - **1. Findings that should change what later stages do.**
   - **2. The kind, and the train as a machine** (genre, order, growth: D1, D1e, D2, D2p, D3 side by side).
   - **3. The train as a battlefield** (rails: D4, D4w, D4b).
   - **4. Story matter:** 4.1 three or four frames, from the F seeds, each holding LN210; 4.2 tone and puns; 4.3 the
     owner's names, as checked; 4.4 every proper name the research proposes, in one list.
   - **5. The look:** the families' measures, the directions, the drawn train.
   - **6. What binds, what the yard has spent, what the engine carries** (D8).
   - **7. Copy checks:** one shape G table from every reader's rows and the yard's own.
   - **8. Questions for later stages,** grouped by stage, then row. Every Q id in section 8 is in a reader and every
     reader's Q id is in section 8 (`grep -o 'Q-[a-z]*-[0-9]*'` both ways; give the counts).
   - **9. Where readers disagree, and the forks.**
   - **10. What the readers could not reach.**
   - **Belongs to one work:** the table `python3 yard/tools/research/belongs.py table --dir docs/yard/last-train/research` prints.
3. **Runs,** with exit codes in the report: belongs lint; `belongs.py check --dir docs/yard/last-train/research
   docs/yard/last-train/research/research.md --section "4.4"` (each hit is removed from 4.4 or answered there);
   `tags.py --dir docs/yard/last-train/research`; the reference script's tests; `measure_refs.py measure` once from an
   empty cache in the integrator's scratch, compared with `references.json`; the gate; the loop `pnpm game --game
   last-train` (only documents change).
4. **Files** any ask a hand-off names and no unit filed.

## What the verifier can break

Each of these must turn a check red, or it is a finding:

- An untagged claim planted in each reader: tags.py and the gate list it.
- A reader's row taken out of research.md's table: `tags.py --json` no longer lists the file in `files`.
- `[read: order R999]` planted: unresolved. `[read: nosuch R1]`: an unknown reader.
- A host written into a References row: listed as an address.
- A belongs row with the match string `cow hell`: lint refuses it (own.txt).
- One match string in two rows: lint refuses it.
- A source of kind `page` in `sources.json`, a family outside the seven, and a picture that cannot be fetched: the
  script refuses the first two, and `failed` names the third.
- `measure_refs.py measure` with neither `--cache` nor `$LAST_TRAIN_REF_CACHE`: it refuses.
- A changed `measure.py` hash: `method` differs and the test fails.
- A Q id in section 8 that no reader holds: the join's grep, run again.

The verifier also re-opens a sample of each reader's sources, re-measures three references from an empty cache and
compares, counts the untagged claims itself, and checks every name in 4.4 against the belongs files.

## Fetch load

Seven units fetch: `genre`, `order`, `growth`, `rails`, `underworld`, `cows`, `look`. Each unit's writer and verifier run
in turn, so at most seven fetch at once, under the cap `slots.fetching-agents`. `genre`, `order` and `growth` all read
the Slay the Spire Wiki, and `look` and `rails` both read the Steam store: each pauses between requests. The browser
goes one at a time, through the machine's slot (rule 9).

## Asks

- **Filed:** `T1-refs-tool`, to the harness: the reference script is copied per game (delve's, beast's, now
  last-train's); hold one copy in `yard/tools/research`, taking a game's folder, with no temp-folder cache default.
- **Open, not this stage's to close:** the fourteen `LN*-holder` asks intake filed to the harness (rows waiting on
  checks no stage of this game writes). No ask to the words lane is open.

## Decisions

- **D1. No founder's parity table.** The theme names no game beyond the reference game; the train and the
  supernatural Western are kinds, not a game with screens to mark. Alternative: take Monster Train as the founder and
  write `parity.json`. Evidence: the theme and LN209 to LN225 name no game. Overrule: a late note naming a founder game;
  a gap-brief round then writes the table.
- **D2. No entries file.** No unit takes text or pictures under a share-alike licence; story sources are public domain,
  and the references are measured and never shipped. Alternative: an entries file for Commons pictures. Evidence:
  `research.entries` asks nothing of a game without one (its `none` line). Overrule: a later stage that proposes a
  share-alike source writes the file then.
- **D3. No titles list.** The theme draws on no catalogue. The owner's own names are checked against existing works by
  `rails`, `underworld` and `cows` instead. Alternative: a titles list of train or Hell songs. Overrule: a late note.
- **D4. Eight units, split by what later stages read.** `genre`, `order` and `growth` feed T3; `rails` feeds T2 and T3;
  `underworld` and `cows` feed T2; `look` feeds T6; `house` feeds T2 and T3. Alternative: one genre unit for the whole
  machine, as beast's round 1 had. Evidence: the owner names six separate mechanic rows (LN214 to LN218, LN223, LN224)
  and asks for more balance care than usual (LN212). Overrule: merge units in `units`.
- **D5. Adopt, do not repeat.** delve's deckbuilders, beast's growth and the share count are cited. `growth` reads only
  what installing changes. Alternative: a fresh growth reading. Overrule: tell `growth` to read the six games again.
- **D6. The reference script is copied once more, changed only where shape C says.** Its cache moves out of the OS temp
  folder (the brief's scratch rule), and `paintings` joins `photographs` as a medium. Alternative: wait for the harness
  to hold one copy. Evidence: no shared script exists at this head (`yard/tools/research` has none). Overrule: answer
  `T1-refs-tool` before `look` runs.
- **D7. own.txt holds the owner's words, not only the hero's name.** The hero has no name yet. The owner's words are the
  plot (cow, Cow Hell), the run's title, the bosses and the example cards. Alternative: leave own.txt empty until T2
  names the hero. Evidence: beast's own.txt held its hero's word; a row matching "cow" would flag every line of the game.
  Overrule: drop lines from shape H.
- **D8. Public API endpoints stay in the fetch script as code.** No address goes in any document. Carried from beast's
  round 1 (its D2). Overrule: a late note reading the Public rule to cover code.
- **D9. The owner's names are checked, never renamed.** A hit is reported to T2 as a fact. Alternative: propose
  replacements. Evidence: the maintainer's reading in BRIEF 5.37 (the bosses' names may take the cow plot; what each is
  stays). Overrule: none needed.
- **D10. `house` runs the search probe only if the search changed.** beast ran it at `61ce7382b`; the scaffold pack
  here is a stand-in and would measure nothing of the train. Alternative: run it on last-train's scaffold anyway.
  Overrule: tell `house` to run it.

## Done and open

**Done:**
- Read the brief, the late notes (LN209 to LN225, unchanged at the last read), BRIEF 5.37, T0's result, the T1 seat
  briefs, beast's round 1 and round 3 contracts, the harness's research tools and checks, and the research already in
  the repository.
- Ran the gate at the base (fail: no research.md) and dry runs of tags.py and belongs lint on a scratch copy; the
  research tools' 50 tests pass.
- Wrote this contract: eight units with disjoint paths, shapes A to I, the join's steps, the verifier's breaks.
- Filed `T1-refs-tool`.

**Open:**
- The research itself: every unit's file, the measured references and research.md.
- The reference script stays copied per game until the harness answers `T1-refs-tool`.
