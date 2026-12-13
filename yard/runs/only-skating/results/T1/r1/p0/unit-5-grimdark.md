# T1 r1 p0, unit-5-grimdark: the grim dark far future and the fanatic empire's parties

Unit `grimdark` of the architect's plan, in the words lane of `only-skating` (head `4f39e6467`), 2026-12-13.

## What was done

- Wrote `docs/yard/only-skating/research/grimdark.md`: the kind (D6, 16 works), the census (D5c, 34 entries), the empire's parties (D5, 18 rows, 17 tropes), "booty", the setting's names, the titles tries, five copy checks, two frames and twelve questions. 92 references: English Wikipedia (by API, with revisions), the Warhammer 40k Wiki (by API), Warhammer Community, the Steam store, One Page Rules, Cambridge Dictionary and Wiktionary.
- Wrote `docs/yard/only-skating/research/belongs/grimdark.json`: 97 rows. Warhammer 40,000's setting and Imperial side (rows 1 to 39, nine checked by eye), Games Workshop's marks and games, the setting's video games as the Steam store heads them, and the kind's other works (Dune, Starship Troopers, 2000 AD's Mega-City One and Termight, Helldivers 2, Halo, Doom, Fallout's Brotherhood of Steel, Dead Space, Mörk Borg, Event Horizon, Blame!, BattleTech, Warrior Nun Areala, Monty Python's inquisition line, One Page Rules' Grimdark Future).
- No titles file is kept (section 7). Both files are rendered by a script in my scratch from one source each, so R ids and row ids stay in step.

Checks, run in the lane:

- `python3 -B yard/tools/research/tags.py --dir docs/yard/only-skating/research docs/yard/only-skating/research/grimdark.md`: exit 0, 124 blocks, 239 citations, 0 listed.
- `python3 -B yard/tools/research/belongs.py lint`, my file alone with `own.txt` (scratch copy): exit 0. The real folder (7 files, 371 rows): exit 0 at my last run. The first real run found four strings that style also holds for 2000 AD (`judge dredd`, `nemesis the warlock`, `torquemada`, `blitzspear`); I removed them from my rows, since style holds 2000 AD's characters.
- Every single-word match string was tested with `grep -qix` against `/usr/share/dict/words`: 87 single words, 0 dictionary words.
- No address in either file.

## Hand-off to the join

### Findings
- The theme's opening line is Warhammer 40,000's tagline with its last word changed. "Grimdark" comes from that tagline. The match `grim darkness of the far future` (grimdark-3) catches the owner's line. [grimdark.md section 1, section 6]
- Every Imperial trope is older than the setting, and the setting's maker names his sources (Dune, 2000 AD, Leto II, World War I Germany). What is Games Workshop's is the drawing and the names. [section 4]
- The kind plays its satire straight. Its maker called it "ironic". Starship Troopers (1997) and Helldivers 2 keep the state's voice straight, and the film was misread as the thing it mocked. [section 2.4]
- Census: Games Workshop's site lists 34 armies (13 Space Marine, 6 other Imperial, 7 Chaos, 8 xenos). Its December 2026 update heads 28 of them. On the Imperial side, section 4 finds 17 tropes. [section 3, section 4]
- One Page Rules' Grimdark Future already names Warhammer 40,000's tropes in plain words (27 factions: Human Defense Force, Machine Cult, Blessed Sisters, Robot Legions...). A plain-trope party name must be checked against grimdark-80 too. [section 6]
- "Booty": the word's oldest sense is an army's plunder. Crabb (1818) pairs the soldier's booty with the carnivore's prey, which matches the owner's conscripts and brutes. Its second sense is vulgar slang. [section 5]
- Blood Bowl's turnover (one failed action ends the turn) is the nearest Games Workshop rule to a bail (grimdark-44). [section 8]

### Copy checks
- Warhammer 40,000: the standing check; the game takes nothing of it (grimdark-1).
- Blood Bowl: the turnover against a bail (grimdark-44).
- Helldivers 2: a satirical empire played straight (grimdark-87).
- Starship Troopers, novel and film: powered armour; the newsreels and "Would you like to know more?" (grimdark-83, grimdark-84).
- Grimdark Future: trope-named factions (grimdark-80).

### Frames
- F-grimdark-1, F-grimdark-2.

### Questions
- Q-grimdark-1 (LN273, LN269; T2): how many of the 17 Imperial tropes a run shows.
- Q-grimdark-2 (LN269; T2, T6): which trope cue carries each party at a glance.
- Q-grimdark-3 (LN259; T2, T3): what the conscripts take.
- Q-grimdark-4 (LN259; T2): how far the "booty" pun goes.
- Q-grimdark-5 (LN269, LN273; T2): what the armoured knights want.
- Q-grimdark-6 (LN258; T2): what is played straight, and where the joke sits.
- Q-grimdark-7 (LN258, LN274; T2): what the setting is called.
- Q-grimdark-8 (LN258, LN274; T2): whether the owner's opening line appears.
- Q-grimdark-9 (LN273, LN274; T2, A3): every party name checked against Grimdark Future's.
- Q-grimdark-10 (LN269; T3): whether a bail ends the turn, and how it avoids reading as Blood Bowl's turnover.
- Q-grimdark-11 (LN269, LN267, LN271; T6): which public-domain looks carry the empire.
- Q-grimdark-12 (LN259, LN273; T4, A3): whether the conscripts are many weak bodies.

### Kept words
- none

### Saved lists
- The Warhammer 40k Wiki, "List of Space Marine Chapters" (revision 449470), `lists/List_of_Space_Marine_Chapters.html` in my scratch. `titles.py fill` read 28 titles, all from the page's sources list. Not kept.
- The Warhammer 40k Wiki, "List of Astra Militarum Regiments" (revision 450283), `lists/List_of_Astra_Militarum_Regiments.html`. `fill` read 20, all from the sources list. Not kept.
- The Warhammer 40k Wiki, "Imperial Titans (List)" (revision 394823), `lists/Imperial_Titans__List_.html`. `fill` read 6, all from the sources list. Not kept.
- Scratch folder: `yard-trunk-lanes/only-skating/scratch/T1/r1/p0/unit-5-grimdark/` (the lane root's sibling `scratch/`).

### For later stages
- T2: party names are checked against grimdark-1 to grimdark-39 and grimdark-80. The setting's name avoids the tagline, "41st millennium", "Grimdark Future" and "Dark Future". The owner's opening line is caught by grimdark-3.
- T3: a bail is skating's own, not a turnover (grimdark-44).
- T4, A3: the conscripts' trope is mass ("weak but plentiful"). The other tropes' seeds are in section 4's want column.
- T6: the trope cues (section 4, fifth column) against Games Workshop's own (sixth column, the nine look rows): no eagle, shoulder badge, cog-and-skull, fleur-de-lis crest or death's-head cap.

### Not reached
- Works that play both senses of "booty": tried TV Tropes' page (403, a browser challenge), Merriam-Webster and Etymonline (403), and English Wikipedia's search API (20 results, none stating the pun). The browser was not tried, because no claim needs such a work.
- Games Workshop's downloads page and shop: the downloads list is drawn in the browser, and the shop answered 202 with no body. The site's menu and three of its articles were read instead.
- Lexicanum: not tried. The architect's probe found a browser challenge there, and the Warhammer 40k Wiki's API was enough.

### Asks filed
- none. `T1-titles-table` already covers the catalogue pages.

## Open

- The `xenos` unit had not written `belongs/xenos.json` at my last lint, so a clash between its match strings and mine (for example over Grimdark Future's alien factions, which grimdark-80 holds) is still possible. The join's lint will show it.
- In section 4, eight of the 18 rows have one non-Games Workshop source or none for their cues: the commissars, privateers, assassins, street judges, church, skull-servants, abhumans and psykers. More reading could raise them to two.
