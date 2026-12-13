# T1 r1 p0, unit-1-skate: skating as players know it

Unit `skate` of the architect's plan, stage T1 (research) of `only-skating`, round 1. Lane: words. Written 2026-12-13.

## What was done

- Wrote `docs/yard/only-skating/research/skate.md`: twelve skating games in D1's columns, nineteen tricks in D1t's (the 720 first), the spin ladder from 540 to 1260 with first-landing dates, chains and bails with their makers' reasons, thirteen hostile-world works in D1w's, skating's real fights over ground, six kinds of skating in D1k's, skating's words, six copy checks, two frames and twelve questions. 73 references, each by site and title with its revision or date and route.
- Wrote `docs/yard/only-skating/research/belongs/skate.json`: 68 rows (games, films, books, brands, a slogan, trick names carrying persons' or companies' names, and real skaters). Owner strings match those other units already use for shared works (2000 AD, NHS, Inc., and the look unit's game strings).
- Sources: English Wikipedia and two Fandom wikis through their APIs, Wiktionary through its API, the Steam store through `appdetails`, two pages fetched plainly, and one page (GameSpot) through the browser, under the machine's browser lock, closed after.

## Checks

- `python3 -B yard/tools/research/tags.py --dir docs/yard/only-skating/research docs/yard/only-skating/research/skate.md`: exit 0; 123 blocks, 260 citations, nothing listed.
- `belongs.py lint` on a scratch copy holding only `own.txt` and `skate.json`: exit 0, 68 rows.
- `belongs.py lint --dir docs/yard/only-skating/research`: exit 0, 9 files, 540 rows.
- No single-word match string is in `/usr/share/dict/words` (30 single-word strings checked).
- No address, host or home path in either file (grep).

## Hand-off to the join

### Findings
- **The 720 was the top spin for fourteen years:** first landed by Tony Hawk in 1985, then nothing bigger until his 900 in 1999 (skate.md section 1, section 3.1). It came by accident, in under an hour, and was still rare enough that the first woman landed one in competition in 2023.
- **Every skating game read chains tricks into one line, cashed on landing and lost on a bail** (section 2). The founder adds a trick's points to a base and one to a multiplier; early games add 0.5 a half turn (section 3).
- **Makers tuned the bail, not the chain** (section 4): OlliOlli went from replaying the level, to losing most of the points, to losing speed and the combo. Rollerdrome removed the fall. The founder's makers kept the bail harsh and made the chain longer.
- **The arcade school is the one a deckbuilder can borrow:** a base, a multiplier, a meter and a bail. The simulation school (Skate, Session, Skater XL) lives in the thumbs (section 2, F1 and F2).
- **In every hostile-world work the skater keeps moving and tricking, and authority chases the skater** (section 5, F3). The nearest work is 2000 AD's Chopper: a board-rider hunted by a fanatic future city's Judges, about 1985 (F5).
- **"Off his ground" is skating's real history:** drained pools, owners, bans, anti-skate devices, Norway's ban from 1978 to 1989, and the Southbank Undercroft saved in 2014 (section 5.1). The founder's bail messages already include "Stay off my lawn!" (section 1).
- **"Skater" means an ice skater in British English,** by the founder's makers' account (section 1, section 6).
- **Many trick names carry persons', celebrities' or companies' names, and two carry insults** (section 3, section 7). The rows hold them; the sport's plain names are free.

### Copy checks
- Rollerdrome: tricks that reload guns in a corporation's blood sport (skate-17).
- Jet Set Radio: an inline gang tags a city while police chase (skate-11).
- Bomb Rush Cyberfunk: crews tag for REP while police escalate (skate-13).
- Skate Story: a demon skates the Devil's underworld on a deal (skate-15).
- OlliOlli World: skate gods and a skate wizard in a skate utopia, against the owner's dark gods (skate-5).
- 2000 AD's Chopper: a sky-surfer hunted by a future city's Judges (skate-37).

### Frames
- F-skate-1 (LN258 to LN261), F-skate-2 (LN258, LN262 to LN264).

### Questions
- Q-skate-1 (LN258; T2): which skating, and whether "skater" survives British readers.
- Q-skate-2 (LN258, B5.25-kind; T3, T4, A3): whether a trick is a card; which six kinds of trick the pool holds.
- Q-skate-3 (LN258; T3): what a chain risks and what a bail costs.
- Q-skate-4 (LN263, LN264; T3, T4): the 720 as four half turns, a count a card game can read.
- Q-skate-5 (LN263, LN264; T2, T6): how a landed 720 looks and sounds big.
- Q-skate-6 (LN258; T2, T3): what of a skating session the run carries.
- Q-skate-7 (LN259 to LN261; T3): what "after the skater" makes of a fight.
- Q-skate-8 (LN261; T2, T3): whether the collector's ground is a skate spot the owner keeps.
- Q-skate-9 (LN258; T3): what the meter that fills with tricks opens.
- Q-skate-10 (B5.26-send-up; T4, A3): which trick names cards may use.
- Q-skate-11 (LN258, LN269; T2): where the joke sits when the grim future chases a skater.
- Q-skate-12 (LN258; T2, T6): whether the places are skating's own concrete in the grim future's architecture.

### Kept words
- none. All 30 single-word match strings are outside the dictionary. "madonna" is a dictionary word, and the grim future's churches may use it, so skate-53 is a by-eye row (`match: []`).

### Saved lists
- none.

### For later stages
- T2: which skating (Q-skate-1); the collector's ground as a spot (Q-skate-8); the tone line (F4, Q-skate-11); the 2000 AD copy check (skate-37).
- T3: the chain, the multiplier, the meter and the bail as the turn's pieces, with makers' reasons for each bail's size (section 4); the 720 as four half turns (section 3.1).
- T4: the six kinds of trick (Q-skate-2); trick names carrying persons, companies or insults are not the game's (Q-skate-10, rows skate-39 to skate-68).
- T6: a big trick must look big (Q-skate-5); skating's places are drains, drained pools and brutalist undercrofts (section 1).
- A3: card names keep the sport's plain words and drop the named tricks (section 7).

### Not reached
- 720°'s makers' reasons for the timer and the bees: English Wikipedia's page (API) gives none; a web search for a designer interview found none; there was no page to open in the browser.
- Skate Story's maker on his reasons: the only interview found is a podcast with no transcript; the store page and English Wikipedia were read instead.
- OlliOlli World's Wireframe interview: the page answered 403, and so did its redirect; the same reasons were read in GameSpot's interview, through the browser.
- A first 720 on inline or quad skates: the pages on vert, aggressive inline and roller skating name none, and a web search found none.

### Asks filed
- none.

### For the join's other units
- `tony hawk` is skate-44's match string (a person). The founder's series rows should use the series' titles, not the bare name.
- "Stay off my lawn!" is a bail message of the founder's series (skate.md section 1). The founder unit holds the series' catchphrases.
- 2000 AD itself is style's (style-13); skate-36 and skate-37 use its owner string for Chopper. skate-40 uses style's `a company (NHS, Inc.)`.

## Decisions

- **The sport's plain trick names (ollie, kickflip, grind, manual and the spins by degree) get no rows. Only names that carry a person, a celebrity, a company or an insult do.**
  - Alternative: a row for every named trick.
  - Evidence: the sport's glossary defines the plain names as common terms (skate.md R56). A match on "ollie" or "720" would flag every skating line, and "720" is a line of `own.txt`.
  - Overrule: add rows to `belongs/skate.json`.
- **Figure skating's jumps named for skaters dead since the 1930s and 1940s (the Axel, Salchow and Lutz) get no rows.**
  - Alternative: person rows for them.
  - Evidence: they are the sport's standard terms, and the contract exempts public-domain material.
  - Overrule: add rows.
- **The Madonna is a by-eye row with no match string.**
  - Alternative: the match string `madonna`.
  - Evidence: it is a dictionary word, and a grim fanatic empire's churches may use it as a plain word.
  - Overrule: add the string and list it under kept words.
- **Skater XL's owner string is `a video game (Skater XL)`.**
  - Alternative: the store's full heading, "Skater XL - The Ultimate Skateboarding Game".
  - Evidence: the game's own short name, which is what the other units' game strings use.
  - Overrule: change the string in skate-8 and skate-9.
- **The browser was used once, for GameSpot's OlliOlli World interview.**
  - Alternative: leave the page under Not reached.
  - Evidence: rule 9 asks for the browser after the page and the API fail. The run went through the machine's browser lock, and the browser was closed after.
  - Overrule: none needed.

## Done and open

**Done:** `skate.md` and `belongs/skate.json`, both checked clean; the hand-off above.

**Open:**
- 720°'s and Skate Story's makers' own reasons, not reached.
- A first inline or quad 720, not found.
- research.md and the folder's test are the join's.
