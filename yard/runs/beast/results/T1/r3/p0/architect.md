# T1 r3 p0, architect: the contract and the split

Stage T1 (research) of `beast`, round 3, shape `build`, sent back by the owner on 2026-12-12 (LN170 to LN180, LN187)
and briefed by the maintainer's LN188. The lane is words. `pnpm yard stage where T1 --game beast` prints its folder;
every path below is from that folder's root. `run/` is `yard/runs/beast/` in the trunk's checkout. "The folder" is
`docs/yard/beast/research/`.

## What this round replaces, and what it keeps

- **Replaced:** round 2's result. It planned one unit (`confirm`) that changed nothing, so the trunk holds round 1's
  research unchanged. This round is a new round of the whole stage, not a revision of round 2.
- **Kept whole (LN188 (1)):** the eight readers of round 1 (`genre.md`, `look.md`, `licence.md`, `format.md`,
  `comedy.md`, `capture.md`, `engine-costs.md`, `what-binds.md`), the measured references (41, none failed), the
  entries, the seven `belongs/*.json` files and research.md's sections 1 to 9. The owner faulted none of them: his words
  fault the mechanic's depth, not the theme. No unit rewrites them. The join edits research.md only where this
  contract says.
- **Carried from round 1's contract:** its rules on tags, sources named and never addressed, populations, reasons and
  not numbers (L80), belongs rows (shape B), the send-up's lines (LN12 (1)) and the order of fetching (L55).
- **Dropped:** round 1's shape C (the copied tools). The harness holds the one copy now, in `yard/tools/research`, and
  its notes say beast's copy goes (`yard/notes/harness-HL-a.md`, "The per-game copies"). Round 2's `confirm` unit:
  the lane fault it checked for is gone, and the gate passes at the base.

## The gate at the base

`pnpm yard check --stage T1 --game beast` in the lane at `0f4ef5a6b`: `research.tags` **pass**, examined 1419 (1,378
blocks over research.md and its eight readers, 41 references measured, 0 failed). After this round it must also read
the five new readers, which it does only when research.md's table names them (the join's step 2).

## What this round owes

| Owed | Source | Unit | Lands in the folder |
|---|---|---|---|
| How deckbuilders build depth on one core mechanic: its parts, and the relics that change how it plays | LN188 (3)(a); LN176, LN177 | `depth` | `depth.md`, `belongs/depth.json` |
| Mechanics of the pen's kind: a thing brought to a threshold, then taken out or turned, and what each game hangs on it | LN188 (3)(b) | `threshold` | `threshold.md`, `belongs/threshold.json` |
| How reference games price waiting, with what their players say | LN188 (3)(c); LN179, LN180 | `waiting` | `waiting.md`, `belongs/waiting.json` |
| How many counts a reference fight keeps on screen, and how a new player learns each; beast v0.5's beside them | LN188 (3)(d); LN171 to LN175 | `counts` | `counts.md`, `belongs/counts.json` |
| How the reference games make a growing deck worth more than a thin deck's consistency | LN76 (dated 2026-12-11, after this game's round 1 of 2026-12-10) | `growth` | `growth.md`, `belongs/growth.json` |
| The titles of the SCP entries; the hero's own word; the copied tools removed | the T1 role's usual gaps; `yard/notes/harness-HO.md` (ask T2-titles-list); `yard/notes/harness-HL-a.md` | `names` | `titles/`, `belongs/own.txt`, `tools/` (removed) |
| One research.md that joins them | T1 integrator | the join | `research.md` |

**Not owed, and why:**
- **The count LN178 asks for.** Another run makes it, with two counts and a referee, at
  `docs/yard/research/reference-mechanic-share.md` in the trunk's checkout (LN188 (2)). At planning it is there but
  uncommitted, and it has no "Checked" section at its end, so it is **not in hand**. No unit counts it again. `depth`
  reads it last and says what state it found it in; the join reads it again.
- **The same count on beast's own pool.** The same other run makes it after the reference count (BRIEF 5.33, "What
  the maintainer did with it").
- **References, entries, the founder's parity table.** The gate passes on the 41 references. No new SCP entry is
  proposed (rule 12). Round 1's decision D1 (no founder game) stands.
- **The genre reader (B5.25-kind).** `genre.md`, `capture.md` and delve's `deckbuilders.md` hold it.

## Rules every unit keeps

1. **Paths.** Write only your unit's paths (below), and your report and notes under `run/`. research.md is the join's.
   Write nothing in `yard/`, and nothing in another unit's file. Your scratch folder is printed by
   `pnpm yard stage scratch T1 --game beast --round r3 --part p0 --seat <your seat>`, with your seat as your prompt's
   second line names it. Every fetched page, log and working copy goes there.
2. **Read what exists first.** Each unit's "Reads first" list is research already done. Cite it and do not repeat it.
   Add only what it lacks.
3. **Tags.** Give every claim one tag, as `yard/tools/research/tags.py` reads them: `[read: <reader> Rn]` or `[read Rn]`
   for your own table, `[counted: how, over what]`, `[inferred: from ...]`, `[judged]`. A table or list may sit under a
   caption that carries a tag. A block that holds a tag ends with one.
   - Cite with an R id only a file whose `## References` table holds that id: your own file, another beast reader by
     its short name, or `docs/yard/delve/research/deckbuilders.md` by its path.
   - Cite files with no References table by path and section, with no R id: `docs/yard/research/*.md`, the share
     count, beast's `docs/yard/beast/mechanic/synthesis.md`, and the tag `beast-v0.5`'s files
     (`[read: beast-v0.5 yard/games/beast/client/pen.tsx]`). An R id there would be unresolved, and the share count is
     not in the lane at all.
4. **Sources are named, never addressed.** End with `## References`: `| Id | Site | Title | Read | Used for |`, ids R1
   upward. Site is a site's name ("the Slay the Spire Wiki", "Steam store, app 646570", "Wildfrost Wiki"), never a host.
   Read gives the date and the route (page, API or browser). No address, host, key or account goes in any document.
   A local path that holds a home folder is an account name: write paths from the repository's root.
5. **Population.** Every figure says what it was counted on: what, where, when, which version or patch. A store's
   review count gives its query and date.
6. **Reasons, not numbers (L80).** When a reference's number goes toward a later stage, write the reason its makers
   had beside it. A later stage takes the reason, never the number. A figure you remember and did not read is a
   direction: leave it out, or read it.
7. **Belongs rows (B5.26-send-up).** For each name, character, creature, place, interface or defining mechanic that is
   one work's, add a row to your `belongs/<unit>.json` (shape B). Before you add one, read the seven existing files: a
   work already listed keeps its `owner` string exactly as written there (`a video game (Slay the Spire)`), and a match
   string another row holds is not added again. No match string is `beast` or `the beast` (the hero's own word, in
   `belongs/own.txt`). Run `python3 -B yard/tools/research/belongs.py lint --dir docs/yard/beast/research`. A problem
   it lists in another unit's file while that unit is still writing is not yours; fix your own.
8. **The send-up's lines (LN12 (1), B5.26).** No unit fetches a picture this round. Name no real person's or company's
   mark for the game; research may name them only to list them.
9. **Fetching (L55).** Try the page first. If it fails, try the site's own API: `api.php?action=parse&prop=wikitext`
   on a MediaWiki or Fandom wiki, Steam's `appdetails` and `appreviews` with explicit parameters, BoardGameGeek's XML
   API, the Wayback Machine's availability API. Pause between requests to one site.
   Use the browser only after both, and only when `node packages/lock/bin/lock.ts` (from `yard/`) shows the machine's
   browser slot free. Then hold the stage's lock with `mkdir run/notes/T1-r3-browser.lock` (it fails while another
   unit holds it), close the browser when done, and `rmdir` the lock. When the slot is held, write the source under
   "Not reached" with what the page and the API gave, and name ask `T1-browser-hold`.
10. **No target numbers.** A target's number lives only in `yard/harness/targets.ts`.
11. **Questions, not designs (LN188 (3)).** Each reader ends in questions the mechanic stage answers (shape E). It
    proposes no rule, card, number or relic for beast. The pieces the owner did not fault stand in every question:
    Hype (LN175), the premise (things frightened into a pen whose door the player shuts), the answer to a thing past its
    nerve (LN152 to LN154), and the hundred days as given (LN7, an example built first and moved only on evidence). A
    question may ask whether the pot or the days keep a job of their own or go (LN174 allows both).
12. **No SCP entry by number.** This round reads other games, so no reader names an SCP entry. If one must, it is
    named through `python3 docs/yard/beast/research/entries/entries.py check <your file>` and the result is in your
    report.
13. **Check, then hand off.** Run `python3 -B yard/tools/research/tags.py --dir docs/yard/beast/research <your file>`
    and fix every line it lists. It reads your file whole, even before research.md names it. Run belongs lint. End your
    report with the hand-off (shape F).
14. **Write the result.** Short, plain sentences. No story of the reading.

## Data shapes

### A. A reader file

```markdown
# <What it reads, in a line>

<One paragraph: what it reads, for which rows (LN188 (3)(x), LN...), the date, and what it adopts from earlier
research. Tagged.>

## 1. Findings
- <strongest first; each a claim, tagged, citing this file's sections or ids>

## 2. ... <the unit's own sections, holding its shape D table(s)>

## <n>. Questions for the mechanic stage
- <shape E, one bullet a question>

## Not reached
- <source>: tried <the page>, <its API>, <the browser or why not>: <what came back>

## References
| Id | Site | Title | Read | Used for |
```

tags.py reads everything but References, Not reached and fenced code, so "Questions for the mechanic stage" is read
and every question carries a tag.

### B. A belongs row (as round 1's, linted by the harness's `belongs.py`)

```ts
// belongs/<unit>.json
type Kind = "name" | "person" | "character" | "creature" | "place" | "brand" | "logo" | "look" | "texture"
          | "interface" | "sound" | "phrase" | "mechanic";
type BelongsRow = {
  id: string;        // "<unit>-<n>": "depth-1"
  name: string;
  kind: Kind;
  owner: string;     // as an existing row writes the same work, verbatim; else "a video game (<title>)"
  match: string[];   // lower case, specific to this row; [] for a mechanic or a row checked by eye
  look?: string;     // a row checked by eye: what it looks like, in a line
  instead: string;   // the generic idea the game may use; "" when nothing stands in
  why: string;       // tagged and cited: "[read R4]"
};
type Belongs = { unit: string; written: string; rows: BelongsRow[] };   // written: YYYY-MM-DD
```

A `mechanic` row is the copy check for one game's defining mechanic (Wildfrost's counters, Persona's hold-up). It has
no match strings. Write one for every mechanic you read that a later stage could copy whole.

### C. The five parts of a core mechanic (LN188 (3)(a))

`depth` and `threshold` sort what acts on a mechanic into these five parts, one part a card or relic, the one that does
more where it fits two (as the share count does with its roles).

```ts
type Part =
  | "makes"       // puts the count into play from nothing: applies Poison, adds a Shiv, exhausts a card
  | "scales"      // makes later makes or cash-ins bigger, or multiplies what is there, making none itself:
                  //   Catalyst, Accuracy, Snecko Skull
  | "converts"    // turns the count, or the act of making it, into something else the deck spends: a card, energy,
                  //   Block, another count (Dark Embrace, Feel No Pain, Sentinel)
  | "protects"    // keeps the count or its engine from being lost, cleared or outpaced, or buys the turns it needs
                  //   (Strange Spoon; what a foe's Artifact takes away is what protecting answers)
  | "cashes in";  // spends or reads the built count to win the fight (Bane, Corpse Explosion)

// The share count's own roles, its words (reference-mechanic-share.md section 4). Read, never re-judged, for the
// three mechanics it counts; judged by its definitions for any other.
type ShareRole = "makes" | "pays" | "both" | "bears" | "leans";
```

The examples above are the share count's own cards as its section 6 reads them. A unit that finds an example sits
better in another part moves it and says why in a line.

### D. The units' tables

Each table sits under a tagged caption, or carries a tag in each row's last cell. Columns are as given, in order, so the
join can lay them side by side. A unit may add columns at the right.

```
D1  depth, one table a mechanic:
| Card or relic | Card, or relic own or shared | Part | Share role | What it does to the mechanic | Cite |

D1s depth, the five side by side:
| Mechanic | Game and character | Pool counted (what, where, when, version) | Makes | Scales | Converts | Protects |
| Cashes in | Relics that change how it plays | Why it is deep, in a line |

D2  threshold, a row a work:
| Work | Kind | What fills, against what bar | What happens at the bar | Hung on it: n of what pool, by part |
| What the player decides at the bar | Past the bar: what overfilling does | In capture.md |
  Kind: capture | charm | stun-to-kill | marks at a count | other

D3  waiting, a row a game and safe state:
| Game | The safe state a player can reach | Price kind | How it bites: when, by how much | What players say | Cite |
  Price kind: foes grow | a clock | a rising cost | the hand clogs | a supply runs out | the hold breaks | none | other
D3s waiting, counted: | Price kind | Games | n |

D4  counts, a row a count:
| Game and character | The fight read | Count | Whose: player, foe, room | Raised by the player | Core mechanic |
| How a new player learns it: tutorial, tooltip, first-fight script, glossary, nothing | Cite |
D4s counts, a row a game: | Game and character | Counts at once | Raised by the player | Core-mechanic counts |
| Taught by a script | By a tooltip | By nothing |
D4v counts, beast v0.5, a row a count:
| Count | Where the fight screen draws it | What raises it | What it does for the player |
| What the screen says of it, at rest and in its tooltip | The owner's word (LN171, LN173, LN175, or none) | Source |

D5  growth, a row a game:
| Game | Starter: size and what it holds | How weak: a starter card's output beside the reward cards (population) |
| What a card taken must beat | How a large deck is priced: remove, skip, upgrade, transform, other | The makers' reason |
| Cite |
```

(D1s, D2, D4, D4v and D5 are one table row each, broken here to fit the page.)

### E. A question for the mechanic stage

```markdown
- **Q-<unit>-<n>** (<row ids>; <the v0.5 piece, or "every count">): <the question>? <One line on what in the
  references raises it.> [inferred: from <this file's section or table, or its ids>]
```

Ids are stable: `Q-depth-1`, `Q-waiting-3`. The join groups them by row and cites them by id. Each names the piece of
the game as the owner played it, in these words, with the synthesis section it is in (`docs/yard/beast/mechanic/synthesis.md`)
or the tag `beast-v0.5`'s file:

| Piece | Where it is |
|---|---|
| the pen, the bars, the push (strain) | synthesis 2.3, 2.4; `mechanics/pen/press.ts`, `fright.ts` |
| Fright, nerve, Shaken, panic | 2.1; `content/statuses.ts` |
| Loud | 2.2 |
| the press, the held door, the shut door, a burst, Riled | 2.4, 2.5; `content/statuses.ts` |
| the days on the door (the tally; the hundred days, LN7) | 2.4 step 2, 2.5, 4 |
| the pot (the prize) | 2.4 step 1, 7.1 |
| Hype | 7.1; `mechanics/pen/words.ts` (`hype`, `megaphone`) |
| the calm (Duck), nothing rattles (`still`) | `mechanics/pen/words.ts` (`calm`, `still`) |
| dares, trophies | 5, 7.3 |
| the hand of half the deck, no energy | 2.2 |

Files in the right column are under `yard/games/beast/` at the tag `beast-v0.5`; read them with
`git show beast-v0.5:<path>`.

### F. The hand-off (the end of every unit's report)

```
## Hand-off to the join
### Findings          - <headline>: <bullets, each tagged, citing your file's sections or ids>
### Questions         - <your Q ids, each with its rows, one line each>
### For later stages  - T3 | A3 | A4 | T2: <one line each that applies>
### Not reached       - <source>: tried <the page>, <its API>, <the browser>: <what came back>
### Asks filed        - <ask id>, or none
```

Write "none" under a heading with nothing in it.

### G. The names unit's files

- `titles/scp-entries.json`: written by `yard/tools/research/titles.py fill`, never by hand, in its shape
  (`{list, from, read, titles: [{title, of}]}`).
- `belongs/own.txt`: exactly these three lines, as `yard/notes/harness-HL-a.md` gives them:

```
# LN6 (owner, 2026-12-10): "You are the Beast". The hero's own word is never a match string; its brand compounds are (the architect's decision D5).
beast
the beast
```

## The units

All six run side by side. Five fetch from the web; `names` reads the repository and saved pages only. Every path is
from the repository's root.

### 1. `depth` (LN188 (3)(a), LN176, LN177)

- **Paths:** `docs/yard/beast/research/depth.md`, `docs/yard/beast/research/belongs/depth.json`
- **Reads first:**
  - the share count, `docs/yard/research/reference-mechanic-share.md` in the trunk's checkout (not in the lane):
    sections 2, 4, 5 and 6. Its roles and its lists are the source for the three Slay the Spire mechanics. Do not
    count them again.
  - delve's `docs/yard/delve/research/deckbuilders.md` section 2, for the other games' basics.
  - beast's synthesis sections 2, 3, 6 and 7, for what the pieces are.
- **Must:**
  - Five mechanics: the Silent's Poison, the Silent's Shivs, the Ironclad's exhaust, and two from other deckbuilders.
    Of the two, at least one holds or stalls a foe without killing it (the held door's nearest kin), and neither is a
    threshold take-out (that is `threshold`'s). Candidates to check against their sources: Wildfrost's Snow,
    a Monster Train status that stops a unit acting, Slay the Spire 2's characters' mechanics if the sources reach
    them. Say why each was chosen.
  - For each mechanic, a D1 table of every card and relic of that character's or clan's pool that acts on it, each with
    its part (shape C) and its share role. For the three Slay the Spire mechanics, read the share role from the share
    count's section 5 lists; give the part yourself.
  - For each, which relics change how it plays, not only how much: as Snecko Skull changes which Poison maker is best.
  - For the two other games, count the pool with its population (the list page, its date, its version).
  - For each, why it is deep, as a reason from its sources (L80): what makes the many small parts read as one plan.
  - The D1s table of the five.
  - Read the share count again at the end. If it has its "Checked" section, cite it as checked. If not, cite it as
    unchecked on that date, and say in your report it was not in hand.
- **Questions** (shape E), at least these subjects: which of beast's counts could be a core mechanic in this sense and
  what each part would be for it; what the pot and the days would need in order to be one (LN173, LN171); which
  relic kinds change how a count plays; how many cards a core mechanic needs before it reads as one (LN177's share is
  the pool stage's measure, not this file's).
- **Not:** a recount of any Slay the Spire share; a share target.

### 2. `threshold` (LN188 (3)(b))

- **Paths:** `docs/yard/beast/research/threshold.md`, `docs/yard/beast/research/belongs/threshold.json`
- **Reads first:** `capture.md` whole (its 20 works, its typology in section 4, its copy checks in section 6, what a
  cage fight needs in section 7); the share count's section 6; beast's synthesis section 2.
- **Must:**
  - Works of four kinds: capture, charm (turned to the player's side, persuaded or spared), stun-to-kill (a gauge
    filled, then a finishing blow or a window), and marks at a count (a count on a foe that pays out or removes it at a
    number). At least three works a kind, and at least four deckbuilders among them all.
  - Candidates to check against their sources: Slay the Spire's Watcher (Mark and the card that pays it), Slay the
    Spire 2 (whether a character removes a foe at a count), Library of Ruina's stagger, Persona 5's knock-down and
    hold-up, Sekiro's posture, Final Fantasy VII Remake's stagger, Honkai: Star Rail's break, Octopath Traveler's break,
    Hades' Doom, Darkest Dungeon's mark, Monster Hunter's knock-out and capture, Pokémon's catch with the moves and
    items hung on it.
  - A work `capture.md` already read is not read again for what it has. It is read for what it lacks: what is hung on
    the threshold. Write "yes, section n" in the D2 table's last column.
  - For each work, the hang: how many of the game's cards, skills, items or relics build toward the bar, read it, or pay
    after it, each sorted by part (shape C), with the pool it is counted in.
  - What the player decides at the bar (finish now, wait, spend), and what going past the bar does. That is the
    reference for beast's panic.
  - The D2 table.
- **Questions:** what in beast's pool v0.5 hangs on a thing at its nerve; what a player decides when a thing reaches
  its nerve; how other games price going past the bar; what a thing shut in gives back.
- **Not:** a second capture typology.

### 3. `waiting` (LN188 (3)(c), LN179, LN180)

- **Paths:** `docs/yard/beast/research/waiting.md`, `docs/yard/beast/research/belongs/waiting.json`
- **Reads first:** delve's `deckbuilders.md` section 3.4 (fight and run lengths); `docs/yard/research/reference-spikes.md`
  and `spire-economy.md` (Slay the Spire's fight lengths); beast's synthesis 2.3 (the quiet line, "Settled"), 2.5 and
  14.10 (a held room earns nothing by waiting); LN179's reading in `run/late-notes.md`.
- **Must:**
  - At least eight games, at least five of them deckbuilders. Slay the Spire first: every way it prices a player who
    has made themselves safe (foes that grow, Status cards that clog, the bosses and the last act built against stalls
    and endless loops), each read from its pages.
  - A state that stops a foe's threat without ending the fight (stun, freeze, sleep, a held foe): how each game that
    has one prices holding it (immunity after, a breakout chance that grows, a cost each turn, a limit).
  - For each game, what its players say of the price, quoted short and cited: store reviews through `appreviews` with
    explicit parameters and the query in the cite, the game's forums or wiki talk pages, the press. Darkest Dungeon's
    answer to stalling is a known case to read.
  - The D3 table and the D3s count.
- **Questions:** what v0.5's held door costs the longer it is held (LN179 says nothing); which price kinds are open to
  a game under L75 (the ledger: no timer, nothing counts down, no rule fires on an announced turn), and which fits a
  cage; what the player should feel pressed by; how the harness's players should name the safest slow line (LN180).
- **Not:** a rule for beast; any reading of the owner's runlogs (that is the mechanic stage's).

### 4. `counts` (LN188 (3)(d), LN171 to LN175)

- **Paths:** `docs/yard/beast/research/counts.md`, `docs/yard/beast/research/belongs/counts.json`
- **Reads first:** `docs/yard/research/reference-parity.md` section 5 (Slay the Spire's screens and words at rest);
  beast's `genre.md` (the SCP games' screens); beast's synthesis 2.8 (what the player reads at a glance).
- **Must:**
  - Slay the Spire, the Silent and the Ironclad: one fight each as the screen shows it, every count on screen at once,
    the player's and the foes'. A D4 row a count, then a D4s row.
  - Three more games, at least two of them deckbuilders (Wildfrost, Monster Train, Balatro, Inscryption; Into the
    Breach for how a game teaches what it shows).
  - How a new player learns each count: the first fight's script, a tooltip on a card or a power, a glossary, nothing.
    The makers' stated reasons for what they show and how they teach, from their talks, interviews and posts.
  - Where two counts sit on one thing (Block and health; Poison and health; Strength and Vigor), what different
    decision each asks (LN174).
  - Beast v0.5 beside them: every count its fight screen keeps, read from the tag `beast-v0.5`
    (`client/pen.tsx`, `client/fight.tsx`, `mechanics/pen/words.ts`, `content/statuses.ts`, under
    `yard/games/beast/`), with what raises it, what it does for the player, what the screen says of it, and the owner's
    word on it: the days not understood (LN171), the pot read as bars (LN173), Hype understood (LN175). The D4v table,
    and its n beside the references'.
- **Questions:** which of v0.5's counts a first-timer could explain, and what the references teach about the rest;
  what made Hype read; what the days and the pot would need to read; how many counts a fight can keep.
- **Not:** a screen design. The screen is a later stage's.

### 5. `growth` (LN76)

- **Paths:** `docs/yard/beast/research/growth.md`, `docs/yard/beast/research/belongs/growth.json`
- **Reads first:** `docs/yard/research/spire-economy.md` sections 2, 3, 6, 7 and 8; `docs/yard/research/reference-spikes.md`
  section 2 (what winning decks carry); delve's `deckbuilders.md` section 2; `docs/yard/BRIEF.md` 5.29 (the owner's own
  reasoning: small decks are more consistent, and weak starter attacks and blocks are what any deck is built over).
- **Must:**
  - Slay the Spire's four starters: size and contents; each starter card's output beside the commons a reward offers
    (counted from the wiki's card lists, population named); what removing a card costs at a shop and how that rises;
    skipping a reward; the curse a high Ascension adds. The makers' stated reasons.
  - At least four more games: Dominion (its starting deck and trashing, with its designer's reasons), Monster Train,
    Wildfrost, and one of Balatro, Griftlands, Inscryption or Dicey Dungeons.
  - For each, what a card taken must beat to earn its slot, reasoned (L80): the starter's output a slot, and what the
    card dilutes.
  - The D5 table.
- **Questions:** in v0.5 a hand is half the deck and there is no energy (synthesis 2.2), so a card found costs no
  draws: what does a card taken cost then, and what must it beat; what is the starter's weak card; what makes a
  large deck worth building over a thin one. The ledger's LN75 stands: a small deck being stronger than a large one is
  no fault.
- **Not:** a starter for beast.

### 6. `names` (the usual gaps; no web)

- **Paths:** `docs/yard/beast/research/titles`, `docs/yard/beast/research/belongs/own.txt`,
  `docs/yard/beast/research/tools` (removed)
- **Must:**
  1. Write `belongs/own.txt` as shape G gives it. Run belongs lint: 7 files, 263 rows, no problem.
  2. Fill the titles list from the saved series pages of the story stage's round 4 seat `draft-1`, at
     `T2/r4/p0/draft-1/series/` under the game's scratch (four levels above the seat folder `pnpm yard stage scratch`
     prints for you, the folder that holds `T1/`), as `yard/notes/harness-HO.md` gives the command, from the
     repository's root:
     `python3 -B yard/tools/research/titles.py fill --dir docs/yard/beast/research --list scp-entries --site "the SCP Wiki" --read 2026-12-10 <series>/scp-series.html <series>/scp-series-{2,3,4,5,6,7,8,9,10}.html <series>/joke-scps.html`,
     then `titles.py lint --dir docs/yard/beast/research`. A dry run at planning read 11 pages and 10,425 titles, and
     lint passed. If the pages are gone, fetch the same eleven pages again into your scratch and pass today's date
     as `--read`.
  3. Run `titles.py check --dir docs/yard/beast/research` on every name in research.md section 4.4. Report each hit; do
     not edit research.md.
  4. Remove `docs/yard/beast/research/tools/` (`rm -r`; the join's checkpoint commits it). First run
     `python3 -B yard/tools/research/tags.py --dir docs/yard/beast/research`: exit 0. Then run it again after the
     removal, and `pnpm yard check --stage T1 --game beast` in `yard/`: pass.
  5. Name in your report every file outside your paths that names the copy: research.md (the join edits it) and
     `docs/yard/beast/story/draft-2.md` line 957 (the story stage's, left as it is).
- **Tests:** none new; the tools are the harness's and their tests are its own.

## The join (the integrator)

research.md belongs to no unit. The integrator:

1. **Checkpoints** each unit's paths as its result lands. `names` removes `tools/`: commit it with
   `--shrinks docs/yard/beast/research/tools=the harness holds the one copy (yard/notes/harness-HL-a.md)`.
2. **research.md's head.** Add one line under the title: round 3, 2026-12-12, adds five readers and the titles list on
   LN170 to LN180 and LN188, and rewrites none of round 1's. In the table of short names and files, add `depth`
   `depth.md`, `threshold` `threshold.md`, `waiting` `waiting.md`, `counts` `counts.md`, `growth` `growth.md`, and
   `titles` `titles/scp-entries.json`; change the `tools` row's file to `yard/tools/research`.
3. **The gate section.** Change its commands to `python3 yard/tools/research/tags.py --dir docs/yard/beast/research`
   and `pnpm yard check --stage T1 --game beast`, drop "No check is registered for this stage", and give the check's
   evidence line at the join.
4. **Every other line that names the copy** (lines 35, 44, 45, 59, 60, 416, 431, 509, 589 and 590 at the base):
   `tools/tags.py` and `tools/belongs.py` become `yard/tools/research/<x>.py --dir docs/yard/beast/research`. Line 59's
   count for `tools/test_tools.py` goes: those tests are the harness's now. No other words of sections 1 to 9 change.
5. **A new section, `## 10. Round 3: depth, threshold, waiting, counts and growth`,** after section 9 and before "Belongs
   to one work":
   - 10.1 to 10.5: each reader's findings and its D1s, D2, D3s, D4s with D4v, and D5 tables, cited.
   - 10.1 also gives the share count's state as the join reads it ("Checked" or not) and, when checked, its section 2
     table cited by path and section.
   - 10.6 **Questions for the mechanic stage**, grouped by row: LN171 and LN172 (a count a person can explain; the
     days), LN173 and LN174 (the pot beside the bars), LN176 and LN177 (depth and share), LN179 and LN180 (waiting),
     LN76 (growth), and the rest. Each cites its Q id and reader. Every Q id in 10.6 is in a reader, and every reader's
     Q id is in 10.6 (`grep -o 'Q-[a-z]*-[0-9]*'` both ways; give the counts).
   - 10.7 what round 3 could not reach, from the readers' Not reached.
6. **The belongs table.** Regenerate "Belongs to one work" with
   `python3 yard/tools/research/belongs.py table --dir docs/yard/beast/research`.
7. **Runs, with exit codes in the report:** belongs lint; `titles.py lint`; `titles.py check` on research.md 4.4's
   names; `belongs.py check --dir docs/yard/beast/research research.md --section "4.4"`;
   `entries/entries.py check` on the five new readers; the game's own script tests
   (`python3 -B -m unittest discover -s entries -p test_entries.py` and
   `python3 -B -m unittest discover -s references -p test_measure_refs.py`, from the folder); the gate; the loop
   `pnpm game --game beast`.
8. **Asks** the hand-offs name and no unit filed.

## What the verifier can break

Each of these must turn a check red, or it is a finding:

- An untagged claim planted in each new reader: the gate lists it.
- A new reader's row taken out of research.md's table: `tags.py --dir docs/yard/beast/research --json` no longer lists
  the file in `files`. The verifier confirms all five are there without the plant.
- `[read: depth R999]` planted: unresolved.
- A host written into a new reader's References row: listed as an address.
- A belongs row with the match string `beast`: lint refuses it (own.txt).
- A belongs row whose match string another owner holds: lint refuses it.
- A name equal to one title in `titles/scp-entries.json`: `titles.py check` lists it; "the Beast" is not listed.
- A Q id in section 10.6 that no reader holds: a finding (the join's grep, rerun by the verifier).

The verifier also reopens a sample of each new reader's sources, checks the Slay the Spire share roles in `depth.md`
against the share count's section 5, and checks every proper name the new readers propose against the belongs files
and the titles list.

## Fetch load

Five units fetch: `depth`, `threshold`, `waiting`, `counts`, `growth`. `names` fetches only if the saved pages are gone.
The cap is 8 fetching agents. The browser goes one at a time, by rule 9. At planning the machine's one browser slot was
held by another game's `pnpm gfx`.

## Asks

- **Filed:** `T1-browser-hold`, to the harness: an agent has no command to hold the machine's browser slot for an
  interactive fetch; `withBrowser` is a function a loop calls, and `bin/lock.ts` only prints the holders.
- **Open, not this stage's to close:** `T1-credits` (graphics), `T1-notice` (owner). No ask to the words lane is open.

## Decisions

- **D1. Six units, not four.** LN188 names four subjects. `growth` answers LN76, which this stage carries and this
  game's research lacks (LN76 is dated 2026-12-11; this game's round 1 ran on 2026-12-10). `names` fills two of the
  role's usual gaps the folder lacks (the titles list, `own.txt`) and removes the copy the harness's notes say goes.
  Alternative: the four LN188 names. Overrule: drop `growth` or `names` from `units`.
- **D2. New readers; no reader of round 1 is rewritten.** `threshold` reads `capture.md` and adds only what is hung on a
  threshold. Alternative: extend `capture.md`. Evidence: LN188 (1), "rewrites none that its words do not touch".
  Overrule: a note asking for one capture reader.
- **D3. The share count is read, not made, and is not in hand.** At planning it has no "Checked" section. `depth`
  reads it last; the join reads it again. Cited by path and section, since it has no References table and is not in
  the lane. Alternative: wait for it before starting. Evidence: LN188 (2). Overrule: hold `depth` until it is checked.
- **D4. `counts` reads beast v0.5's fight screen beside the references.** It is the one unit that reads the game. LN188
  (3)(d) serves LN171 to LN174; LN171 and LN173 are about this game's own counts (the days, the pot), and the
  comparison is what turns them into questions.
  Alternative: references only, and the mechanic stage compares. Overrule: drop D4v from `counts`.
- **D5. The copied tools go.** `yard/notes/harness-HL-a.md` says "Beast's copy goes" and the lane must do it;
  `harness-HL.md` allowed either. The dry run passes the gate without them. Alternative: keep them as round 1's
  record. Overrule: drop step 4 of `names`.
- **D6. The titles list is filled from the saved pages, read 2026-12-10.** Those are the pages `harness-HO.md` names, and
  the dry run gave 10,425 titles with lint passing. Alternative: fetch the series pages again today. Overrule: tell
  `names` to fetch again.
- **D7. The browser only when the machine's slot is free.** At planning another game held it. Alternative: the stage's
  lock folder alone, as round 1 did, which ignores the machine's slot. Overrule: answer `T1-browser-hold`.
- **D8. Questions, not designs.** Each reader ends in questions with ids, and research.md groups them by row for the
  mechanic stage. LN188 (3) says each part "ends in what it means ... as questions the mechanic stage answers, not as a
  design". Overrule: none needed.

## Done and open

**Done:**
- Read the brief, the late notes to LN188, round 1's contract and reports, round 2's plan, the gate at the base, the
  share count's state, the harness's research tools and its notes on this lane.
- Dry-ran the `names` unit on a scratch copy of the folder: `own.txt` with belongs lint (263 rows, pass), the titles fill
  (11 pages, 10,425 titles, lint pass), and the tag check with `tools/` removed (exit 0).
- Wrote this contract: six units with disjoint paths, shapes A to G, the join's steps and the verifier's breaks.
- Filed `T1-browser-hold`.

**Open:**
- The share count LN178 asks for is not in hand (no "Checked" section at planning).
- The machine's browser slot has no holder an agent can use (`T1-browser-hold`).
- `docs/yard/beast/story/draft-2.md` names the removed copy of the tools; it is the story stage's, and it follows this
  round.
