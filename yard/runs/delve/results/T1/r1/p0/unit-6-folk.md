# T1 r1 p0, unit-6-folk: the story reader's gaps

Unit `folk` of the architect's split. One path: `docs/yard/delve/research/story-sources.md` in the words lane
(`yard-trunk-lanes/words`). Nothing is committed. Notes: `run/notes/T1-r1p0-unit-6-folk.md`.

## What was owed and where it is now

| Owed (architect, unit 6) | Done | Where in story-sources.md |
|---|---|---|
| Must: Nash on El Tío | Read through archive.org's full-text search passages of the 1979 and 1993 editions | F6, F11, F15; R78 |
| Must: Tedlock and Christenson, the Xibalba parts, names checked against signatures | Christenson 2007 read whole (Mesoweb PDF). Tedlock 1986 and 1996 read through full-text passages. 30 names searched in the 10 wikis that cover section 8's 12 genre games; uses outside the genre found | F24, F37, F49 to F52 and the names table; Belongs to one game, 5 rows; R89 to R95 |
| Must: James, Briggs, Sikes | Sikes read whole (Gutenberg). Briggs's mine entries read whole (archive.org open text). James: page 153 of the 1992 article (JSTOR preview, in the browser) and his own later summary (Exeter) | F1, F47, F2, F3, F9, F12, F29, F48; R79 to R82 |
| May: Culture.pl and the skarbnik's whistling | Whistling verified in three Polish sources. Culture.pl read at the Wayback Machine (a Silesian article; its own skarbnik entry not found) | F5, F15; R83 to R86 |
| May: Smithsonian canary; Seven Whistlers | Both read at the Wayback Machine | F14, F48; R87, R88 |
| May: Podgórscy | Not reached | Not reached |
| Rule 2: fold, rewrite "Not reached" | New facts placed in their findings; claims corrected (F24's hens, F9's counts, F37's count); "Not reached" lists only what is still open, each with page, API and browser | throughout; section 14 |
| Rule 5: population on every figure added | F9: 9 spirits, scored only on what the cited sources say. F15: 10 sources, one count each. F50: the 5 houses the twins pass. F52: 30 names, 10 wikis, quoted-phrase search, 2026-12-08 | as listed |
| Rule 7: Belongs to one game | 5 rows: *Tomb Raider: Underworld*; *Smite*, *Genshin Impact*, *Civilization VI*; *A Wrinkle in Time*, *Stranger Things*; Tedlock's names; Christenson's names | Belongs to one game |
| Rule 8: fetching | Page first, then the site's API (archive.org full-text search, Wayback availability and CDX, Crossref, the wikis' api.php, Google Books), then the browser for two items, under the lock | section 14 |
| Rule 11: tags.py | Run before and after. Before: 62 untagged blocks (intro, F9's lead, the captions of sections 3, 8 and 9, the 40 frame lines of section 10, "Not reached"). After: exit 0, nothing listed | whole file |

## The gate, part by part

The gate in `graph.ts`: every claim tagged read, counted, inferred or judged; 40 references with no stops.

- **Every claim tagged.** `python3 tools/tags.py story-sources.md` exits 0: no untagged block and no unresolved
  citation. Section 10's frames are covered by one section caption ("Caption for every list in this section").
  The file's opening scope paragraph now carries `[judged: this file's scope]`.
- **40 references.** This file's References table has 95 rows (77 before; R78 to R95 added). `tools/refs.py new`
  turns the 18 new rows into 18 new entries (514 to 531 at this reading), with no merge into an existing entry.
- **Population (the T1 row's third ask).** Each figure added states its population; see rule 5 above.
- **Reasons, not numbers (L80).** This unit adds no reference-game number for a later brief.

## Decisions

1. **F9's table grows from 7 to 9 spirits, and its ore column becomes "leads to ore or gives it".** Sikes adds
   the Wichtlein and Briggs adds Cutty Soams. Neither asks for a due, so the summary line changes from "all seven
   want payment" to "seven of nine; the two that want nothing are omens of death". Research.md's finding 14 copies
   the old counts. Alternative: keep round 0's seven rows and list the two new spirits apart. To overrule, drop
   the last two rows and the column rename; the join then keeps finding 14 as it is.
2. **Xibalba's lords fall under F11's rule for living devotions: use the shape, not the names.** Evidence:
   Christenson's notes 231, 235 and 243 record Xibalba and its lords in current K'iche' belief and prayer.
   Alternative: treat them as public folklore like the knockers. To overrule, delete that sentence in F11 and
   the matching clause in section 12's naming line.
3. **Nash and Tedlock are tagged `[read]` from archive.org's full-text search passages.** The passages are the
   book's own text, and each reference row says how it was read. Alternative: borrow the books, which needs an
   account and so was not done.
4. **Fork 9 is new: whether the ending clears the deep or gives it new terms (F51).** Section 9 now gives eight
   reasons for a fight, the eighth being noise above calling the deep up (F49). To overrule, delete fork 9 and
   reason 8.
5. **Colliery sources were read only for what is not scrip, a union or a flood (LN8).** The 1874 Bedworth strike
   in the Seven Whistlers article and the Smithsonian article's industrial strife are left out.

## Hand-off to the join

### Section 8: closed
- "The scholarly works behind several encyclopaedia pages (James, Briggs, Podgórscy, Sikes, Nash) were not read": Sikes read whole [read: story R81]; Briggs's mine entries read whole [read: story R82]; James's 1992 first page [read: story R80] and his own later summary [read: story R79]; Nash through archive.org's full-text passages [read: story R78]. Podgórscy stays open.
- "Culture.pl's skarbnik entry and the Smithsonian's canary article refused": the Smithsonian article read at the Wayback Machine [read: story R88]; a Culture.pl article on Silesian miners read there [read: story R86]. The entry itself stays open.
- "Folklore Thursday's Seven Whistlers page did not resolve": read at the Wayback Machine [read: story R87].
- "The skarbnik's dislike of whistling is unverified": verified in three sources, a salt-mine page, a study of a mining novel and a 1982 youth magazine [read: story R83, R84, R85].
- "The Tedlock and Christenson Popol Vuh translations were not read": Christenson read whole [read: story R89]; Tedlock's 1986 and 1996 editions read through archive.org's full-text passages [read: story R90, R91].

### Section 8: still open
- "Podgórscy's lexicon (2005)": tried the page (no online text found), the API (Google Books API refused for its anonymous daily quota; archive.org's full-text search finds only citations), the browser (Google's book search answered with a bot check).
- "Culture.pl's own skarbnik entry": tried the page (403), the API (the Wayback Machine's CDX index holds no culture.pl address with "skarbnik"), the browser not tried, since no address is known.
- "James's 1992 article past page 153": tried the page (bot check), the API (Crossref gives the citation only; the Wayback copy is an empty landing page), the browser (JSTOR's preview shows page 153 and asks for a library login).
- "Nash's and Tedlock's books whole": the page offers a borrow only; the API (archive.org full-text search) gives passages, which were read; the browser was not used, since borrowing needs an account.

### Findings
- finding 14: "Of nine mine spirits read, 7 want payment or respect, 6 lead to ore or give it, 5 warn of danger and 4 dress as miners; the two that ask nothing are omens of a death" [counted: story F9]. This replaces "Of seven mine spirits read, 7 want payment or respect, 4 lead to ore, 3 warn of danger and 4 dress as miners".
- finding 14: add "At Ransom Mine a father kept a bargain to leave the knockers a tenth of the best ore; his son cheated them, the lode failed and he died a beggar" [read: story R82].
- finding 14: the living-devotions bullet adds Xibalba's lords, still named in K'iche' belief and prayer [read: story R89; judged: story F11].
- new: **The underworld of the Popol Vuh is beaten by terms, not destroyed.**
  - Xibalba's lords summon two brothers because their ball game overhead is noisy and shows "neither honor nor respect" [read: story R89].
  - Of the five houses of trial the twins pass, two are passed by giving the house a new due (animals' flesh for the blades, bones for the jaguars) and one by a light that only looks spent [counted: story F50].
  - At the end Xibalba's offerings are cut to croton sap and worn-out pots, and it may take only the guilty [read: story R89].
- new: **Whistling below is forbidden in three countries' mines.**
  - Five of ten sources that forbid noise or bad speech below name whistling: Kentucky, Cornwall and Poland [counted: story F15].
  - In Poland the skarbnik punishes it, and one whistler brings the punishment on the whole crew [read: story R83, R84].
- new: **The folk sources carry their own plain covers.**
  - Knocking is settling timber or water moving loose stones; the Seven Whistlers are birds or escaping gas; the skarbnik's knock is answered by "set your props well" [read: story R79, R81, R84, R87].
  - In Grass Valley the tommyknocker tale covered stolen ore milled in cellars [read: story R80].
- finding 15: no change.

### Forks
- K7 (folklore names, story 6): the pass over 30 Popol Vuh names found no signature in the genre's wikis but found names taken by novels, a television series and other games (story F52), so the pass also searches beyond the genre and treats a translator's English wording as the translator's.
- new (story 9): the ending clears the deep or gives it new terms. The Popol Vuh's own ending limits the deep (story F51). Settled by T2's outline: its last cutscene and R3 rule 4's graph.

### Belongs to one game
- Xibalba as a level; a "Rattling House" key | the deep; a house of trial named our own way | [read: story R92]
- Xbalanque as a playable character (*Smite*, *Genshin Impact*); the Hero Twins as heroes (*Civilization VI*) | twins of our own, if any | [read: story R95]
- Camazotz as a dark planet ruled by IT (*A Wrinkle in Time*) and a realm's name (*Stranger Things*) | a death bat of our own, unnamed after the myth | [read: story R94]
- Tedlock's English names for the lords, reused by the *Jaguar Stones* novels | lords named our own way | [read: story R90, R91, R93]
- Christenson's English names for the lords and houses | lords and houses named our own way | [read: story R89]

### New references
- story R78: June Nash, *We Eat the Mines and the Mines Eat Us*. archive.org/details/weeatminesminese0000nash.
- story R79: Ronald M. James, "Knockers, Tommyknockers and the Question of Ghosts". exeter.ac.uk/research/centres/ics/research/cornish-diaspora/knockerstommyknockersandthequestionofghosts/.
- story R80: Ronald M. James, "Knockers, Knackers, and Ghosts", *Western Folklore* 51:2 (1992). jstor.org/stable/1499362.
- story R81: Wirt Sikes, *British Goblins* (1880). gutenberg.org/ebooks/34704.
- story R82: Katharine Briggs, *An Encyclopedia of Fairies*. archive.org/details/an-encyclopedia-of-fairies-hobgoblins-brownies-bogies-and-ot.
- story R83: Barbara Piaskowska, Bochnia salt mine, VisitMałopolska. visitmalopolska.pl/-/kopalnia-soli-w-bochni-dyskoteka.
- story R84: Jacek Okoń, on Gruszecki's *Krety*, *Górnik Polski* 8–9. archive.org/details/powiesc_krety_artura_gruszeckiego_jako_monografia_srodowiska_gorniczego_w_zagleb.
- story R85: *Świat Młodych*, 4 December 1982. archive.org/details/swiat-mlodych-1982-12-04-nr-120.
- story R86: Culture.pl, "Beneath the Surface" (Silesia's miner painters). culture.pl/en/article/beneath-the-surface-the-occult-inspirations-of-polands-legendary-naive-artist-coal-miners.
- story R87: Eilís Phillips, the Seven Whistlers, Folklore Thursday (2017). folklorethursday.com/halloween/ghosts-angels-death-omens-seven-whistlers-mining-folklore/.
- story R88: Kat Eschner, the canary, *Smithsonian* (2016). smithsonianmag.com/smart-news/story-real-canary-coal-mine-180961570/.
- story R89: Allen J. Christenson, *Popol Vuh* (2007). mesoweb.com/publications/Christenson/PopolVuh.pdf.
- story R90: Dennis Tedlock, *Popol Vuh* (1986 printing). archive.org/details/popolvuhmayanboo00tedl.
- story R91: Dennis Tedlock, *Popol Vuh* (1996). archive.org/details/popolvuhmayanboo0000unse.
- story R92: Stephen Stratton, *Tomb Raider: Underworld* guide (2008). archive.org/details/tombraiderunderw0000stra.
- story R93: J&P Voelkel, *The Jaguar Stones: Middleworld*. archive.org/details/middleworld00voel.
- story R94: Camazotz. en.wikipedia.org/wiki/Camazotz.
- story R95: Maya Hero Twins. en.wikipedia.org/wiki/Maya_Hero_Twins.

## Late notes

As read at 02:57Z: LN1 to LN10, no row added during the work.

| Row | Mark | How |
|---|---|---|
| LN1 | taken | Worked as the T1 unit in the harness's words lane, on the unit's one path. |
| LN2 | not mine | The turn is T3's. Section 12's hints avoid energy against intents. |
| LN3 | not mine | The mechanic is T3's. Section 12's hints avoid symbols filling steps. |
| LN4 | taken | Every source read serves a digging, crafting and surviving world's story, and none is the founder's lore. |
| LN5 | not mine | The first game's animations belong to its client. |
| LN6 | taken | Round 0's reading was not repeated. Only section 8's story gaps were read, and the results were folded into story-sources.md. |
| LN7 | taken | Five rows added to Belongs to one game. 30 names checked against the genre's wikis and beyond (F52). |
| LN8 | taken | Colliery sources were read only for what is not scrip, a union or a flood. F10, F47 and F51 give villain and ending shapes for T2. |
| LN9 | not mine | The look is T6's. Section 12 notes that the spirits show as light. |
| LN10 | not mine | The mechanic is T3's. F49's noise from above is listed as a hint, not judged against the bench. |

## What was done and what is open

**Done.** Every Must item was read: Sikes, Christenson and Briggs's entries whole; Nash and Tedlock through
full-text passages; James's first page and his own summary. Three of four May items were read. The Popol Vuh's
names were checked against signatures in and beyond the genre. Story-sources.md was folded and tags clean, with
18 new references, and the hand-off is above.

**Open, worst first.**
- Podgórscy's lexicon is unread, so the Polish scholarly source behind the skarbnik pages is still missing.
  Three other sources now carry the whistling rule.
- Nash's and Tedlock's books are read only through passages, and James's article only to its first page.
- Culture.pl's own skarbnik entry was not found.
- Research.md's finding 14 and section 8 still state round 0's counts until the join folds this hand-off.
