# T1 r1 p0, unit-5-underworld: Hell, the escape, the supernatural Western, the Devil

Unit `underworld` of the architect's plan, in the words lane of `last-train` at `97191afda`. Read 2026-12-13.

## What was written

- `docs/yard/last-train/research/underworld.md`: findings; a D5 table of 28 Hell and afterlife works; a D5 table of 13 supernatural Westerns; a table of 9 Devils of folk and song; comedy in Hell; cattle in the underworld; the owner's name "The Devil Himself"; 8 copy checks; 3 frames; 11 questions; Not reached; 78 references.
- `docs/yard/last-train/research/belongs/underworld.json`: 65 rows.

## Checks run

- `python3 -B yard/tools/research/tags.py --dir docs/yard/last-train/research docs/yard/last-train/research/underworld.md`: exit 0; 116 blocks, 228 citations, nothing listed.
- Plant on a scratch copy: an untagged sentence and `[read R999]` were both listed (exit 1).
- `belongs.py lint` on my file with `own.txt` in scratch: exit 0, 65 rows. On the real folder: exit 0, 8 files, 343 rows.
- The gate `pnpm yard check --stage T1 --game last-train` in the lane: `research.tags` fail, "holds no research.md". research.md is the join's, so the gate fails until the join writes it. The base fails the same way.

## Sources and routes

Wikipedia's API answered for about 15 articles. After that it returned 429 to every call, because other readers share the address, so the rest came by the page route. Public-domain texts came from Project Gutenberg: Lomax 1910, Milton, Hawthorne, Irving, and Rudwin's 1921 anthology. Each catalogue page says "Public domain in the USA". Apollodorus 2.5.12 came from Perseus. Steam appdetails and storesearch came through the API. Steam `appreviews` returned 302 on every call. The Steam Community's top-rated review page answered instead, at 10 reviews a game. Open Library came through its search API. The Final Fantasy Wiki came through `api.php` wikitext. No browser was used. Every fetched page and the scripts are in the seat's scratch folder.

## Hand-off to the join

### Findings
- **The Devil's railroad is in the public domain.** "The Hell-Bound Train" (Lomax, 1910) has "the devil himself was the engineer", an imp shovelling bones for fuel, and chained passengers. Hawthorne's "The Celestial Railroad" (1843) has Apollyon as chief engineer and Hell's mouth as a forge making railroad iron [read R16, R15; underworld.md section 1].
- **Cowboy song made the afterlife a cattle operation.** "The Cowboy's Dream" makes Judgment a round-up and the end "the great, final sale". "Hell in Texas" has "the devil's own brand". Myth has the kine of Hades, and Gugalanna, whom some scholars take to be the Bull of Heaven. The one modern image to keep clear of is the Devil's herd in "Ghost Riders in the Sky" (Stan Jones, 1948) [read R16, R9, R12, R52; sections 1 and 6].
- **Comedy in Hell sits with its staff.** In 6 of the 14 funny works out of 28, the joke sits with Hell's staff or its administration. None jokes at the damned's suffering. Makers cut torture (Cult of the Lamb) and graphic deaths (Beetlejuice) [counted: section 2; read R23, R34].
- **Games and folk beat the ruler differently.** Games beat their ruler by force in 7 of 12. In folk, 3 of 9 tales beat the Devil by a trick or a contest, 1 puts him on trial, and none uses force [counted: sections 2 and 4].
- **The rider who keeps pace is public domain.** Irving's Horseman on a black horse matches pace in silence. Tom Walker's Devil comes with a black horse. Death rides a pale horse. The Wild Hunt is called "Ghost Riders" in North America [read R59, R60, R61, R53; section 4].
- **Leaving costs something.** Persephone stays below part of each year. Inanna is freed only when her husband takes her place. Zagreus dies soon after he reaches the surface. LN220's stolen rear carriage is a price of that kind [read R8, R11, R18; section 1].
- **The supernatural Western's known fault is Native lore used as a monster source.** Deadlands and West of Dead do it. Weird West brought an Anishinaabe and Métis writer onto its team. Two works already make poker hands the source of power: Deadlands and Hard West 2 [read R40, R48, R44, R41, R43; section 3].
- **Some public-domain lines must not be taken.** The 1910 songs list the damned by race and use a slur. Irving's Devil is "a black man" [read R16, R60; section 1].

### Copy checks
- Hades: escape run after run, back to the ruler's House (underworld-1).
- Cult of the Lamb: a sacrificed animal raised by a chained god (underworld-5).
- Grim Fandango: noir afterlife bureaucracy and the Number Nine express (underworld-8).
- Hard West 2: a posse robs the demon Mammon's ghost train; poker hands (underworld-33).
- Afterparty: out-drink Satan to leave Hell (underworld-4).
- Final Fantasy VI: the Phantom Train, a talking train of the dead fought at its locomotive (underworld-28).
- Spiritfarer: a growing vessel that picks up the dead; it was first set on a train (underworld-13).
- Ghost Riders in the Sky: the Devil's red-eyed, steel-hooved herd across the sky (underworld-52).

### Frames
- F-underworld-1: the Devil's railroad hauls the slaughtered to his works; the cow steals the engine at the stockyard.
- F-underworld-2: Cow Hell as the round-up and the final sale; the Devil rides after her on a black horse.
- F-underworld-3: Cow Hell as a company works ("Sixteen Tons", Mammon's foundries).

### Questions
- Q-underworld-1 (LN210, LN220; T2): who runs Cow Hell, a king or a firm.
- Q-underworld-2 (LN210; T2): why a cow is in Hell at all.
- Q-underworld-3 (LN220, LN213; T2): what the Devil wants with his train back.
- Q-underworld-4 (LN220, LN212; T2, T3): is the Devil beaten by force, or out-raced and out-played inside the fight.
- Q-underworld-5 (LN220; T2, T6): how the rider behaves beside the train.
- Q-underworld-6 (LN210; T2): how the slaughterhouse death is shown.
- Q-underworld-7 (LN213; T2, T3): who the damned picked up are, and what each wants.
- Q-underworld-8 (LN210, LN211; T2, A3): does the line out pass through named regions, one an act.
- Q-underworld-9 (B5.25-kind; T2, T6): which Western staples to take and which to leave.
- Q-underworld-10 (B5.26-send-up, LN211; T2, A3): which Hell titles a pun may echo.
- Q-underworld-11 (LN210; T2): does death in a run move the story.

### Owner's names
- "The Devil Himself" is no game on Steam. Books carry the title: Low 1978, Pope 1987, Hughes 1996, Gates 2001, Dezenhall 2011, Easton 2024. A Netflix series is titled "The Bastard Son & The Devil Himself" (2022). Cow and Chicken's Red Guy is called "the Devil himself". The phrase is in the public-domain 1910 song and in a 1660 pamphlet title. It is reported, not changed, and no match string uses it.

### For later stages
- T2: The Devil's railroad, the round-up, the brand, and the black-horse rider are all public domain (Lomax, Hawthorne, Irving). Drop the racial lines in those sources. Keep the slaughterhouse death plain and played straight, and put the jokes on Cow Hell's staff.
- T3: For the third boss, folk offers a race, a bet, or a trick at the bridge, inside the fight. Myth's price of leaving fits the stolen rear carriage.
- T6: Draw no calaca or altar look (Grim Fandango, Coco). Draw no flaming-skull rider (Ghost Rider). Draw no sky stampede of red-eyed cattle (Ghost Riders in the Sky).
- A3: Do not name poker hands as power (Deadlands, Hard West 2). See `belongs/underworld.json` for the Hell titles.

### Not reached
- Steam `appreviews` (the API): every call returned 302 to the store front. The Steam Community page route answered instead. The browser was not needed.
- Wikipedia's API returned 429 after about 15 articles. The page route answered for the rest.
- "West of Dead", "Blood West", "Little Black Train", "Inanna's Descent to the Netherworld" and "The Waste Lands (novel)" on Wikipedia: the page and the API returned 404 or missing. West of Dead and Blood West were read from Steam. The others are left out.

### Asks filed
- none

## Decisions

- **Cattle in the underworld is read here.** I read it as Hell's matter. Cows as characters are the `cows` reader's. The alternative was to leave all cattle to `cows`. The evidence is that the kine of Hades and the Devil's herd are underworld matter, and "What Cow Hell is" is this unit's question. To overrule, move section 6 to `cows`.
- **One character row for Cow and Chicken's Red Guy (underworld-65).** The row uses `cows`' work under the owner string `a television series (Cow and Chicken)`. I found him while checking the owner's name. The alternative was to leave him to `cows`. If `cows` also writes `the red guy`, lint flags two rows for one owner, and the join keeps one. To overrule, delete underworld-65.
- **No rows for public-domain works:** Dante, Milton, Hawthorne, Irving, Lomax, Faust, the Wild Hunt and the myths. This follows the architect's shape B note. To overrule, add rows for a modern edition's inventions.
- **No match string for a common word or a public-domain name.** That covers "Afterparty", "Coco", "Hades", "Diablo", "Lucifer", "Mammon" and "ghost train". Their rows are mechanic, look or character rows with specific strings, following the architect's rule 7. To overrule, add the word to a row.
