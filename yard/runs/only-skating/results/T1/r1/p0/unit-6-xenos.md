# T1 r1 p0, unit-6-xenos: the outsiders

Unit `xenos` of the architect's plan, in the words lane of `only-skating` (lane head `4f39e6467`). Read on 2026-12-13.

## What I wrote

- `docs/yard/only-skating/research/xenos.md`: findings; the D5 cast table for sixteen parties (thirteen of Warhammer 40,000's alien side, three tropes no faction holds); "eat", "off his ground" and "kept" in play (sections 3.1 to 3.3); sixteen copy checks; frames F-xenos-1 and F-xenos-2; questions Q-xenos-1 to Q-xenos-10; 74 references.
- `docs/yard/only-skating/research/belongs/xenos.json`: 101 rows. Rows xenos-1 to xenos-57 are Warhammer 40,000's alien side, Trazyn in full among them (xenos-15 to xenos-23). Rows xenos-58 to xenos-101 are the works shape B gives this unit (Tolkien, Warcraft, The Terminator, Alien, StarCraft, Marvel's Collector, Gundam, Mad Max, Stargate) and the works I read first for eating, keeping ground and collecting.
- No `titles/xenos-*.json` (see Saved lists).
- One ask, `T1-titles-name-left`, to the harness.

## Checks run

| Command (from the lane's root) | Exit | Result |
|---|---|---|
| `python3 -B yard/tools/research/tags.py --dir docs/yard/only-skating/research docs/yard/only-skating/research/xenos.md` | 0 | 96 blocks, 187 citations, nothing listed |
| the same, on a copy with an untagged bullet planted in section 1 | 1 | the plant is listed as untagged |
| `python3 -B yard/tools/research/belongs.py lint --dir <scratch copy with own.txt and xenos.json>` | 0 | 101 rows |
| `python3 -B yard/tools/research/belongs.py lint --dir docs/yard/only-skating/research` | 0 | 9 files, 540 rows, beside chaos, founder, genre, grimdark, house, look, skate and style |
| every single-word match string checked with `grep -qix` against `/usr/share/dict/words` | | 162 single-word strings; 2 are dictionary words, both kept below |
| `titles.py fill` on nine saved catalogue pages, into a scratch folder | 0 each | 473 rows written, none clean; no file kept |

Every claim was checked again against the cached pages before the hand-off. Five were corrected: the Gingerbread Man's source has no trick in it; cabinets of curiosities keep objects, not living things; the Cybermen were not read as skeletal; Galactus's eating comes only from his title; and three counts were redone.

## Decisions

- **No titles file.** The alternative was to keep `fill`'s output. On all nine pages, fill puts the name in `of` and a sentence of description in `title`, and it mixes in timeline and source lines. So none of its 473 rows is a name from the catalogue. The best-known names are belongs rows instead. To overrule, answer `T1-titles-name-left` and fill the lists from the saved pages.
- **`warcraft` and `starcraft` are kept as match strings although both are dictionary words.** The alternative was to make both name rows eye rows. A name row needs the title, and a game about grim far-future war reads either word as Blizzard's title. To overrule, leave them out of test_research.py's kept set and empty the matches of xenos-60 and xenos-70.
- **Name rows only for works shape B gives this unit.** For works outside the partition that I read first, I wrote only character, creature, place, look and mechanic rows: Doctor Who, Predator, Star Trek, Galactus, D&D's drow, Toy Story 2, Untitled Goose Game, HITMAN™, Darkest Dungeon®, The Legend of Zelda, Pac-Man and Deep Rock Galactic. Fowles's The Collector and Alien have name rows with no match string, checked by eye, so they cannot clash. To overrule, the join moves any of these to the unit it prefers.
- **"Eldar" is held under Warhammer 40,000, though Tolkien coined it (R35).** The alternative was to hold it under Tolkien's row. In this game's setting the word reads as the space elves. To overrule, move the string to xenos-59.
- **Dictionary-word faction names are left to the eye, not to match strings.** These are Squats (xenos-55), Mork, Hellion, Farseer, Lictor, Carnifex, Termagant, Patriarch, Magus and Ethereal. To overrule, the join adds them to the kept set.
- **A cue counts as the trope's only when two works not by Games Workshop show it.** So I did not count green skin (only Warcraft was read), a metal skeleton (only The Terminator) or Egyptian gods worn by aliens (only Stargate). The alternative was to count cues from memory, which L80 bars. To overrule, a later reading adds a second work.

## Hand-off to the join

### Findings
- **The setting's nearest things to a skater are on its alien side:** the Drukhari Hellions ride bladed trophy "Skyboards", "flip and jink" and fight "aerial turf wars"; the Harlequins leap on flip-belts; the Ork Kult of Speed says red "goes fasta" (xenos.md section 1; xenos-10, xenos-11, xenos-39 to xenos-44). [read R11, R10, R12, R2]
- **The alien factions are older tropes moved into space:** orcs, elves, dwarves, Giger's alien, the Terminator's cyborgs and Egypt, samurai and mecha (section 1, section 2). [read R73, R19, R35]
- **LN260's "eat" is Tolkien's orc and the folk tales', not Games Workshop's Ork,** which fights for the fight (section 1). [read R22, R1, R73]
- **LN261's "off his ground" is the setting's frame for its Necrons**, who wake to reclaim lands from those who "squat amongst the ruins". Trazyn keeps things and pushes no one off, so the game's collector needs his own reason to push (section 1, Q-xenos-3). [read R3, R4]
- **Skating's own keepers of ground change the ground:** LOVE Park's bans, fines, rebuilds and new lawns; skatestoppers (section 3.2). [read R61, R60]
- **In folk tales the meal escapes by a trick, a run or a friend; in games, eating is a capture that hitting undoes** (section 3.1). [counted: section 3.1, 10 rows]
- **Pac-Man's makers gave each pursuer its own chase and colour so the game was neither boring nor impossible. Games Workshop dropped the Squats for lacking "a clear identity"** (section 1; bears on LN273). [read R62, R19]

### Copy checks
- Warhammer 40,000's Orks (xenos-13)
- Warhammer 40,000's Necrons (xenos-29)
- Trazyn (xenos-22)
- the Drukhari Hellions (xenos-40)
- the Harlequins (xenos-44)
- the Kult of Speed (xenos-10)
- Warcraft's orcs (xenos-62)
- The Terminator (xenos-66)
- Marvel's Collector (xenos-73)
- Alien (xenos-69)
- StarCraft's Zerg (xenos-71)
- Mad Max 2 and Fury Road (xenos-81, xenos-84)
- Darkest Dungeon's Hag (xenos-98)
- The Legend of Zelda's Like Like (xenos-99)
- Pac-Man (xenos-100)
- Untitled Goose Game (xenos-96)

### Frames
- F-xenos-1 (the collector's side), F-xenos-2 (the brutes' side).

### Questions
- Q-xenos-1 (LN260; T3): what eating means in a fight.
- Q-xenos-2 (LN261; T3): what the collector's ground is in a fight, and how he moves the skater on.
- Q-xenos-3 (LN261, LN270; T2): why the collector wants the skater gone rather than kept; where his ground sits on the map.
- Q-xenos-4 (LN269, LN273; T2): each outsider's want.
- Q-xenos-5 (LN273; T4, A3): which tropes are cut first.
- Q-xenos-6 (LN258, LN266, LN274; T2, T6): keeping the board, the leaps and a speed gang clear of the Hellions, the flip-belts and the Kult of Speed.
- Q-xenos-7 (LN260, LN273; T3): how the brutes and the swarm eat differently.
- Q-xenos-8 (LN270; T2): the collector's name, clear of "the Collector" and of Trazyn's names.
- Q-xenos-9 (LN260, LN266; T6): whether green-skinned brutes are the setting's look.
- Q-xenos-10 (LN269, LN273; T3): each party chasing in its own way.

### Kept words
- `warcraft` (xenos-60): the title of Blizzard's series. Its dictionary sense (the art of war) is rare, and in a grim far-future war game the word reads as the title.
- `starcraft` (xenos-70): the title of Blizzard's series. Its dictionary sense is rare, and in a far-future game the word reads as the title.

### Saved lists
Each page is saved in this seat's scratch folder: from the trunk's `yard/`, run `pnpm yard stage scratch T1 --game only-skating --round r1 --part p0 --seat unit-6-xenos`, then look under `pages/warhammer40k-html/`. All are from the Warhammer 40k Wiki, saved 2026-12-13 through its API. `titles.py fill` read each page and wrote the rows shown, and no row is clean.

| Page | File | Rows fill wrote |
|---|---|---|
| Necrons (dynasties, C'tan) | `Necrons.html` | 42 |
| Craftworld | `Craftworld.html` | 12 |
| Hive Fleet | `Hive_Fleet.html` | 34 |
| Orks (clans) | `Orks.html` | 39 |
| T'au Empire (septs) | `T_au_Empire.html` | 55 |
| Leagues of Votann | `Leagues_of_Votann.html` | 56 |
| Genestealer Cult | `Genestealer_Cult.html` | 75 |
| Drukhari (kabals) | `Drukhari.html` | 74 |
| Harlequin (masques) | `Harlequin.html` | 86 |

### For later stages
- **T2:** the collector needs a reason to push the skater off rather than keep him, and a name clear of "the Collector" and of Trazyn's names (Q-xenos-3, Q-xenos-8). Fourteen of the sixteen parties' wants are my seeds (Q-xenos-4). The joke can sit in how each party sees the skater, with the dread played straight (F-xenos-1, F-xenos-2).
- **T3:** eating and ground are both open as rules. Folk tales free the meal by a trick or a run, games by hitting the eater fast, and the keepers curse, chase, push or change the ground (sections 3.1, 3.2). Each party can chase in its own way (Q-xenos-10).
- **T4 and A3:** cut first the tropes whose cues rest on one source or none, if the pool cannot carry all sixteen (Q-xenos-5).
- **T6:** no skyboard, flip-belt or red-paint speed. Green skin, metal skeletons and Egyptian gods worn by aliens each rest on one non-GW work read, so they are not yet counted as the trope's (Q-xenos-6, Q-xenos-9). The ankh, glyphs and green-lit pyramids are the setting's (xenos-29).

### Not reached
- English Wikipedia's API answered 429 to every request on 2026-12-13. Each page answered instead, so every Wikipedia source was read from its page and nothing cited is missing. I did not need the browser.
- The Darkest Dungeon Wiki has no page "The Hag" (its API said so). The page "Hag" answered.
- Lexicanum: not tried, because the Warhammer 40k Wiki answered every page I needed.

### Asks filed
- `T1-titles-name-left` (to the harness): `titles.py fill` reads a catalogue item "<name> - <description>" with the name as the work and the description as the title. It also takes in timeline and source lines.

## Done and open

**Done:** I read the brief, the architect's contract, BRIEF 5.39, WORDS.md and the late notes (LN257 to LN274, unchanged at every read). I fetched and read 21 Warhammer 40k Wiki pages, 47 English Wikipedia pages, 5 pages on other Fandom wikis and Steam's appdetails for four games. Then I wrote xenos.md and belongs/xenos.json, tried the titles fill on nine catalogue pages, and filed one ask.

**Open:**
- The xenos side's catalogues are not titles lists until `T1-titles-name-left` (or `T1-titles-table`) is answered.
- Five faction rows rest on one source or none for their cues: the star gods, the space elves, the clown troupe, the bird-headed hirelings and the minor aliens.
- research.md and test_research.py are the join's. The join takes my Q and F ids and my two kept words.
