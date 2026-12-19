# T1 r1 p0, unit-4-owned: what is Magic's own, what any card game may hold, and the titles a name must miss

Unit `owned` of the architect's plan, stage T1 (research) of `pelagic`, round 1. Written in the words lane. Files:

- `docs/yard/pelagic/research/owned.md`: the reader (shape A), with D4 (28 rows), D4k (31 rows), the titles, the sea
  in Magic's pool, three copy checks and seven questions.
- `docs/yard/pelagic/research/belongs/owned.json`: 37 belongs rows (shape B).
- `docs/yard/pelagic/research/titles/magic-cards.json`: 34,015 card names (Scryfall, 2026-12-19).
- `docs/yard/pelagic/research/titles/magic-sets.json`: 360 set titles (English Wikipedia's list), about ten of them the
  table's group labels (see Decisions).

## Checks run

- `python3 -B yard/tools/research/tags.py --dir docs/yard/pelagic/research docs/yard/pelagic/research/owned.md`: exit
  0, 96 blocks, 211 citations, nothing listed. A planted untagged bullet in a scratch copy is listed (exit 1).
- `belongs.py lint` on owned.json alone, with shape H's `own.txt`, in scratch: exit 0. On the real folder (7 files,
  193 rows when last run): exit 0.
- `belongs.py check` on a scratch list of 23 names: "The Abyss", "Kraken", "Leviathan", "Thermocline", "Hadal Zone",
  "Island", "Merfolk", "Sea Serpent", "Pelagic", "Deep Sea" and "Basic mana" pass; "Hexproof Eel", "Nauctis", "Boros
  Reef", "Fathom Knight", "Stranders", "The walking sea" and "Drowned World" are caught by owned-21, owned-26, owned-16,
  owned-28 and owned-29.
- `titles.py lint --dir docs/yard/pelagic/research`: "34375 titles, no problem", exit 0.
- No address, host or home path in owned.md, owned.json or either titles file (the tools' own address reader, 0 lines).
- The gate was not run: it reads research.md, which is the join's.

## Hand-off to the join

### Findings
- Magic's next premier set is a deep-sea set: Nauctis: The Sunken Realm, "Magic's first underwater plane", releases
  2027-02-05, with tiers of feel down to an Abyss lit by bioluminescence, five whale gods granting five sea magics, and
  Dive in place of flying [read: owned.md section 1; R4, R5]. Its names, places, peoples, magics, mechanics and symbol
  are owned-26 to owned-36.
- The patent on the method of play (US 5,662,332, reissued RE37957) has ceased; Google Patents gives its anticipated
  expiry as 2014-06-22. The rules still list the name, its logos and ten world names as marks, and the register holds
  live Magic: The Gathering, Dominaria and Zendikar marks [read: owned.md section 1; R2, R3, R22].
- Wizards' Fan Content Policy asks fans not to use its property "in other games ... regardless of whether it is
  distributed for free", and Wizards sued Hex: Shards of Fate as "nearly a clone" (settled 2015) [read: owned.md
  section 1; R29, R15].
- Of the one-word keyword abilities, 154 of 172 are in the system word list; of the actions, 53 of 60. Deathtouch,
  hexproof and lifelink are the only evergreen ones in neither that list nor Wiktionary [counted: owned.md section 3;
  read R36].
- The register holds no mark of Wizards' on HEXPROOF, TRAMPLE, LIFELINK, FLYING or DEATHTOUCH as searched; the coined
  words are Magic's by coinage and use [read: owned.md section 1; R22].
- Magic's colours are its own as arranged, named and meant; Eternal's five factions and Lorcana's six inks are colours
  meant otherwise [read: owned.md section 2; R7, R16, R35].
- "The Abyss", "Leviathan", "Undertow", "Lure", "Drowned" and "Island" are whole Magic card titles; "Pelagic",
  "Kraken", "Trench", "Benthic" and "Hadal" are not [counted: owned.md section 4].

### Copy checks
- Magic: The Gathering, the standing check: its rules are any card game's, nothing of its name, symbols, colour words,
  frame, back, coined keywords, worlds, characters or titles is taken (owned-1).
- Magic: The Gathering Arena's look: a digital fight with responses in a player's turn; its interface is listed apart
  (owned-4).
- Nauctis: The Sunken Realm: Magic's deep-sea set; no tiers, gods, peoples, gear or mark of its (owned-26).

### Frames
- none

### Questions
- Q-owned-1 (LN2027, owned-12 to owned-18, owned-33; T2, T3): what Pelagic's colours are called and stand for.
- Q-owned-2 (LN2027, owned-10, owned-11; T3, T6): what its cost marks and its used-card mark look like.
- Q-owned-3 (LN2027, owned-8, owned-9; T3, T6): what its card frame holds and where, and its back.
- Q-owned-4 (LN2011, owned-21, owned-22, owned-31, owned-32, owned-37; T3): which keyword words it uses.
- Q-owned-5 (LN2027, B5.26-send-up; T2, T3, T4, A3): what every proposed name must pass.
- Q-owned-6 (LN2002, LN2027, owned-26 to owned-36; T2): how its deep differs on sight from Nauctis.
- Q-owned-7 (LN2003, LN2026; T3, T6): whether its zones and actions take Magic's rule words or its own.

### Kept words
- owned-16 `boros` (and the other nine guild names): "the red-white guild of Ravnica, a name Magic players use for
  that colour pair; a deep-sea card game has no other use for it".
- owned-17 `bant` (and the other nine shard and wedge names): "the green-white-blue shard of Alara, a name Magic
  players use for that colour set; a deep-sea card game has no other use for it".
- owned-28 `stranders`, `ruiners` (and `desolators`): "Nauctis's surface peoples and its god-like desolators, each a
  faction name of the set; a deep-sea card game naming a faction either way takes the set's".

### Saved lists
- Scryfall, the card search for every card of paper, Arena or Magic Online, unique, by name, checklist view: 195
  pages in this unit's scratch, `pages/cards`; titles.py fill read them (magic-cards).
- English Wikipedia, List of Magic: The Gathering sets (its parse HTML): in this unit's scratch, `pages/sets`; titles.py
  fill read it (magic-sets).
- The MTG Wiki, Plane (saved by the browser): in this unit's scratch, `pages/worlds` and `browser`; titles.py fill
  read it in a trial; no file kept (see Decisions).

### For later stages
- T2: Nauctis is the nearest work and releases seven weeks after this research; Q-owned-6 and the copy check say what
  is its. The planes, characters and peoples are match strings (owned-23 to owned-30).
- T3: D4's rules rows are any card game's; D4k gives other games' words for each keyword and marks the coined ones.
  Dive and Flow are Nauctis's.
- T4: every keyword word and card name a stage writes is checked by `belongs.py check` and `titles.py check`; plain sea
  words that are whole card titles are listed in owned.md section 4, and the faces of two-faced cards there are
  checked by hand until `T1-titles-faces` is answered.
- T6: the card back, frame, mana and tap symbols, Nauctis's tiers and its manta-ray symbol are look and logo rows
  (owned-6, owned-8 to owned-11, owned-34, owned-35).
- A3: the copy checks are the standing line for every judge.

### Not reached
- The US Copyright Office's circular on works not protected by copyright: tried the page (the PDF saved, no text
  extractor reads it) and the factsheet's other address (404); no API; the browser not tried.
- Justia's, uspto.report's and Trademarkia's trademark pages: each page answered Cloudflare's challenge (403); no API;
  the browser not tried, since the USPTO's own search answered through it.
- The USPTO's trademark search API: a POST answered 405; the browser read the search.
- Legends of Runeterra's Data Dragon: its host did not resolve; the League of Legends Wiki's tip data used instead.
- The MTG Wiki's API after its third batch: Cloudflare's challenge (403) to curl and to the browser; its Trademark,
  Patent and Mechanical color pie pages were not read.
- Rosewater's Mechanical Color Pie after 2021: 404 for 2022 to 2026 at the addresses tried; the browser not tried.
- Lorcana's word for exerting a card: the Lorcana Wiki's Exert page does not exist (its API); its Keywords page lists
  words with no rules; the browser not tried.

### Asks filed
- T1-titles-from
- T1-titles-items-scope

## Decisions

- **magic-sets.json is kept with about ten group labels among 360 titles.** Alternative: the contract's "keep it only
  if every title is a name", which deletes it. Evidence: 350 are set names, and no later name will be "Six-set Model"
  or "Other sets"; Scryfall's sets page puts each code in the name cell, so it gives no clean list either. Overrule:
  delete the file, or refill it once `T1-titles-items-scope` is answered.
- **No magic-worlds.json; the planes are belongs row owned-23 (77 match strings).** Alternative: keep the fill of the
  Plane page. Evidence: it gives 125 items, about 40 not names, and loses Arcavios, Avishkar and New Phyrexia. Overrule:
  fill it once the ask is answered.
- **The USPTO's own trademark search was read through the browser.** Alternative: leave registrations under Not reached.
  Evidence: three mirror sites answered 403 and the search API 405; the browser went through the machine's slot and is
  closed. Overrule: drop R22's figures.
- **Nauctis is listed as Magic's own (owned-26 to owned-36) though it is not yet released.** Alternative: leave it to a
  later round. Evidence: Wizards' guide and the set's MTG Wiki page give its names, mechanics and date; Scryfall lists
  ten of its cards. Overrule: delete those rows.
- **The bending verbs on Magic's Avatar cards are a row under the series, not Magic.** Alternative: count them as
  Magic's coined keywords. Evidence: the rules name Avatar: The Last Airbender as Viacom's trademark. Overrule: change
  owned-37's owner.
- **No plain sea word, myth or real creature is a match string**, and soulbond (a fandom word) and homarid (zoology's
  word for a lobster of its family) were dropped. Alternative: list "the abyss", "kraken", "leviathan", "merfolk" as
  Magic's. Evidence: the contract calls them nature's or public domain; Wiktionary holds soulbond and homarid apart from
  Magic. Overrule: add them to a row.
- **"the gathering" is a match string and "magic" alone is not.** Alternative: match "magic" too, as `own.txt`'s head
  names it. Evidence: "magic" is the plain word for what a spell does and would catch every sentence about it.
  Overrule: add "magic" to owned-1 with a `common` field.

## Done

- Read the worker rules, the brief, the architect's contract, the late notes (LN2001 to LN2035, unchanged at each
  read), grimdark's names and titles sections, and the research tools' docstrings.
- Read 37 sources: the Comprehensive Rules, Wizards' guide to Nauctis, Mechanical Color Pie 2021 and Fan Content
  Policy; Google Patents; the USPTO's search (browser); Scryfall's pages and API; the MTG Wiki (API and browser);
  English Wikipedia; Wiktionary; the Hearthstone, League of Legends, Eternal and Lorcana wikis; UESP. No picture of
  Magic was fetched. The browser is closed.
- Wrote owned.md, owned.json and the two titles files; tags, belongs and titles checks pass. Filed two asks to the
  harness about titles.py.

## Open

- No magic-worlds titles list; owned-23 holds the planes meanwhile.
- magic-sets.json holds about ten group labels.
- The faces of two-faced card names are not checked by titles.py; owned.md section 4 lists 30 sea faces by hand.
- The first printed use is read only for the evergreen keywords.
- Only Dominaria and Zendikar were searched on the register among the planes, and none of the non-evergreen coined
  keywords.
