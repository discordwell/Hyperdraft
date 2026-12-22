# T1 r1 p0 verifier: the research read again

Stage T1 (research), game `pelagic`, round r1, part p0, 2026-12-19. The words lane at `b77a9f0a8` (the join). Every path
below is from the lane's root, or `run/` for the run folder. Notes: `run/notes/T1-r1p0-verifier.md`. Every fetched page,
copy, cache and script of this check is in my scratch folder, outside every checkout.

## Verdict

The research holds up. Every claim I re-opened at its source says what the claim says it does, the measures repeat to
the last digit, and I count no untagged claim block. Nine things a fixer must take, none that stops a player: two gaps
in what the research reads of Magic's Nauctis set and its own belongs list, three test gaps that let a deliberate break
pass, and four small accuracy or tag faults.

## What I checked, and how

**The gate.** `pnpm yard check --stage T1 --game pelagic` in the lane: `research.tags` passes, examined 2,020; 58
references, 276 pictures, 0 failed. Mana tests 16 OK; `test_research.py` 10 OK.

**Untagged claims, counted myself.** I wrote my own block splitter (not `readers.py`), with a stricter tail rule: any
word after a block's last tag counts. Over research.md's numbered sections and the ten readers its table names: 0
untagged blocks. 1 untagged tail by the strict rule, `docs/yard/pelagic/research/look.md` line 611 (finding 9). The 11
bold headlines of research.md section 1 are covered by their bullets, as its head says.

**Sources re-opened, by unit.** Each by the site's page or API, as the reference row names it.

| Unit | Claims re-opened | Result |
|---|---|---|
| owned | Wizards' Planeswalker's Guide to Nauctis (Pratt, 2026-11-13): "Magic's first underwater plane", five whale gods, five magics, the barrier; Scryfall: 10 cards of the set and its Commander decks, release 2027-02-05; the MTG Wiki set page at revision 671773 (tiers, "the deeper it gets, the scarier", marine biologists, Dive, Flow, manta-ray symbol); Wiktionary: no entry for deathtouch, hexproof, lifelink and six more, "planeswalker" originated in Magic; Google Patents: US5662332A ceased, anticipated expiry 2014-06-22; Scryfall's total for the titles search, 34,065 | supported |
| kin | Hearthstone (Wikipedia): Dodds's "consume a great deal of time in a virtual space"; Arena (Wikipedia): "waiting for an opponent to react"; Duels of the Planeswalkers (Wikipedia): "excellent 99% of the time", the pausable timer; Astralight's store text (Steam, app 4804280); D1's Mana column recounted: 6 of 15 | supported |
| foe | Forge's enemies file at commit a12e69c30e: 465 foes, each with a deck, life 8 to 100; the Hearthstone Wiki's Dungeon Run: 42 bosses | supported |
| magic | MTG Arena Zone's interface guide (Wayback copy of 2025-06-22): the "least used cases" and Suggest Lands quotes, word for word; section 5 recounted on Scryfall's API today: SOS 266 cards, 86 commons, repartee 12 (3 common), opus 10, infusion 12, instant-or-sorcery faces 136 (43 common); ECL 268, 81 commons, vivid 14, convoke 15, Merfolk 21, blight 24 (9 common) | supported |
| mana | Karsten 2022 (TCGplayer's article API): the "89 + M %" aim and its reason; both tables, 133 cells, against `mana/published.json`: 114 figures, 0 mismatches; his counts for sources that are not basic (half, three quarters, 0.8, two thirds, a quarter) | supported |
| mana, the numbers | My own Monte Carlo of his mulligan model, written from his text: 5 rows of `tables.json` (40 cards: 9 for 1C, 8 for 2C, 12 for 1CC; 15 cards: 3 for 1C, 4 for 1CC) and the three `answer` examples (70.2%, 94.6%, 94.8%) agree within two standard errors | supported; see finding 6 for the land drops |
| growth | Rosewater's "Twenty Things That Were Going To Kill Magic" (Wizards' page): "allowed complete degeneracy", "some consistency"; the Hearthstone Wiki: 12 buckets in each of 9 classes; the Shandalar FAQ (Wayback copy of 2025-01-21): basic lands 20 gold at par, 10 at 50%, copies by deck size | supported |
| deep | Martini and Haddock 2017 (Europe PMC): 76%, more than 350,000 observations, even over depth; Fathom Reach's store text (Steam, app 4840010): released 2026-11-04, "chamber by chamber down to the Pressure-Heart", foes show their next move; Subnautica (Wikipedia): no lethal guns; Steam tags of three deep games; D7w's fight counts recounted (5, 3, 5 of 19) | supported |
| look | below | repeats |
| house | `cannotPlay` refuses outside the player's phase; `endTurnThroughEnemyTurn` runs the foes' turn in the same call; `rollOffer` filters by rarity only, `drawFrom` rolls each card alike, `rewardCards(game)` reads no deck | supported |

**Measures re-run from an empty cache.** `refs.py measure --only` on a copy of the folder, -j 1, nine references none
of the integrator's seven: glow-comb-jellies, floor-black-smokers, vessel-alvin, plates-verne, mid-dumbo, deep-848450,
deep-1562430, table-1284410, table-2179850. 45 pictures, 0 failed, every field equal to `references/references.json`.
Four Steam populations ("first 6 of 9", "of 13", "of 10", "5 of 5") match appdetails today. Everybody Back In's five
kept screens, from Git LFS at `afd7a92af` and measured with `screen.py` unchanged, give table Y's row exactly (azure
38, emerald 9, cyan 29, blue 11; 4.9 hues; 0.1% near-black; chroma 18.9; 14.7% edges). The distances of look section 6
repeat: Subnautica 0.20 from that look, Faeria 0.23, the seeps 0.27, the smokers and Under The Waves 0.28, Beyond Blue
and Below Zero 0.32. No reference is Magic's: the table family holds ten other games.

**Names.** Section 4.4 proposes one name, the owner's title. `belongs.py check` of 4.4: no hit. `titles.py check` of
every 4.4 term: no hit (it does catch Leviathan, The Abyss and Deep-Sea Kraken). No 4.4 term is a face of the 870
two-faced card titles. `names/searched.json` holds Pelagic, searched in the five sources (Steam 0; my own store search
also 0) and judged "as proposed". `belongs.py check` of 4.3, 9, 3.1 and 6 hits only works cited or compared, none
proposed.

**No address, no home path,** in any file of the folder, the 136,067-line titles list included.

**Deliberate breaks.** Each on a fresh copy in a mini repository in my scratch, with the folder's own tests run.

| Break | Caught by |
|---|---|
| one draw too many each turn; the aim without its step by cost; consistency not conditioned on M sources | `test_table.py` (100 to 250 failures) |
| the six-card hand read literally | `test_table.py`, the brute-force London test |
| `again` always exits 0 | both test files |
| a cell of research.md 3.1's excerpt | `test_research.py` |
| a Magic card in 4.4's look directions; a Nauctis god among the sea's words; a Nauctis card beside the title | `test_research.py` |
| a parity row's reason untagged; "mtg" in `own.txt` | `test_research.py` |
| a hand-edited value in `references.json`; an address in `sources.json`; an untagged bullet | the gate's tools (`refs.py verify`, `tags.py`) |
| `answer` ignores a spell's second pip; drops the gold spell's extra source; orders colours smallest first; prints 17 sources whatever the demand | **nothing: all pass** (finding 3) |
| a screenshot of Magic 2014 - Duels of the Planeswalkers (Steam, app 213850) under a plain name; a Commons file titled with a card's name | **nothing: both pass** (finding 4) |
| a Magic card title in 4.4's frames bullet | **nothing: passes** (finding 5) |

## Findings

1. **The Nauctis copy check misses the guide's whale falls** (worst 2). The guide (owned R4) says Nauctis's whale
   demigods, "when they die, their fallen carcasses create pockets of divinity across the ocean floor". No owned row,
   the Nauctis copy-check row (owned.md section 6, research.md section 8) or 4.3's "What the frames must clear" names
   it. The research offers that very thing as Pelagic's: F-deep-3 is a race down to "a great body ... sunk from the
   surface", and finding 9 and Q-deep-6 give "a whale's fall" as one of the deep's energies for Pelagic's mana colours.
   T2 and T3 would be checked against a Nauctis that lacks the nearest overlap.
2. **The belongs list does not hold Magic's card art or rules text** (worst 2). LN2026 names card names and text and
   art among what the belongs list names. owned.md's D4 row "Card art" gives "none (no picture fetched)" as its belongs
   row; a look row needs no picture. No row holds rules-text wording. research.md section 5 (lines 630 to 634) says
   "owned's 37 belongs rows hold them", art among them; `belongs/owned.json` does not support it.
3. **`answer`, the button's worked formula, is not tested for its numbers** (worst 2). `mana/test_table.py`'s Answer
   tests check the line's shape only (N = a + b, the words). Four breaks of `cmd_answer` pass all 16 tests. Its numbers
   are right today (my Monte Carlo agrees), but T3 builds LN2030's line from it, and mana 7.2 and research.md finding 5
   quote it.
4. **The D2 test knows three of Magic's Steam apps** (worst 1). `test_research.py` names Arena, Duels 2012 and Magic
   Duels. Magic 2014 - Duels of the Planeswalkers (app 213850, 9 screenshots) and Duels of the Planeswalkers 2013 (app
   97330, 5) still answer appdetails with screenshots; a reference to either under a plain name passes, against the
   test's own name ("under any name"). So does a Commons file titled with a card's name ("File:Black Lotus.jpg"): the
   test holds picture titles to the belongs rows, not to the titles list. The data holds none of these today.
5. **4.4's names check reads five of its bullets** (worst 1). `names_4_4` skips the frames bullet, so a Magic card
   title written there as a frame's name passes the titles test.
6. **The land drops depend on a reading of Karsten that is not his text** (worst 1). For a six-card hand his text
   bottoms a spell at three or more spells; `table.py` at four or more, which mana.md (lines 229 to 231) discloses,
   saying the two readings "give the same 40-, 60- and 80-card tables". That holds for R1's coloured checks only. Read
   literally, the land drops of mana 5.1 and research.md finding 6 move: 15 cards 76.2% and 49.3% (printed 75.6% and
   48.5%), 40 cards 72.3% and 52.4% (printed 71.6% and 51.3%); and 3 of 1,026 coloured cells for 15 to 39 cards move by
   one source. The findings' direction holds. `test_london`'s brute force uses the same reading, so it checks the code
   against itself, not against the text.
7. **"Her Mark's Diver" does not use the word "deep"** (worst 1). research.md finding 11 (line 193) and what-binds.md
   item 3 (line 35) give the Diver as Her Mark's "deep". Her Mark's act 2 foe that carries the word is the Deep Shift
   (what-binds R7's own file). The count of three holds.
8. **Two readers lean opposite on how well a computer plays a Magic fight** (worst 1). kin: "The computer plays a Magic
   fight well enough most of the time"; foe and research.md finding 4: "the computer players read do it weakly". The
   foe fork (LN2029) turns on it, and research.md 10.2 does not list it.
9. **An untagged directive** (worst 1). look.md line 611 ends "...[counted: table Y]: keep the ground lit." The gate
   passes it because its tail rule reads only a sentence that opens with a capital.

## Late notes

Read at the start, at each note and before finishing: LN2001 to LN2035, none added while I worked. LN2002, LN2003 and
LN2007 are judge rows for this seat: the research holds the deep fought through (the frames each go down), keeps
Magic's rules and lists what is Magic's own (with finding 2's gap), and reads Magic's mana from published writing
(Karsten re-read and recomputed). LN2023 to LN2026 are T1's: checked as above. LN2019 to LN2021 are The King Below's
(LN2022).

## Done

- The gate and both test files run at this head.
- Untagged claims counted with my own splitter.
- A sample of every unit's sources re-opened, and five of mana's figures recomputed by my own simulation.
- Nine references and one yard look measured again from an empty cache.
- 4.4's names and `names/searched.json` checked.
- Eighteen breaks of the folder's code and data, and four of the gate's tools.

## Open

- The nine findings above, for the fixer.
- Not re-read: foe R22, R34 and R36 (the computer players' weakness); the parity rows beyond Arena's deck builder and
  pass button; the five directions' distances and delve's 0.29, which need the other yard looks' screens.
