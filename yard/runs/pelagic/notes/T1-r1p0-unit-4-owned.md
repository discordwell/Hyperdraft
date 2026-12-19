# T1 r1 p0, unit-4-owned: notes

- 2026-12-19: started. Read worker.md, the brief, the architect's contract (unit 4, `owned`), late notes LN2001 to LN2035.
  Lane: the words lane. Paths: docs/yard/pelagic/research/owned.md, belongs/owned.json, titles/**.
- Scratch: pnpm yard stage scratch ... --seat unit-4-owned. Scryfall checklist pages (195, 34,065 cards, query
  "(game:paper or game:arena or game:mtgo)", unique cards, by name) fetching in background into scratch pages/cards/.
- Fetched EN Wikipedia: Magic: The Gathering (rev 1388459172; patent passage, colours, name-trademark story), Hex: Shards
  of Fate (rev 1357984392; Wizards' 2014 suit, settled 2015), Wizards of the Coast, Mana, MTG rules, Arena, MTGO, CCG,
  Garfield, List of sets. Wikipedia gave 429 once: slow down to >= 2 s.
- Fetched MTG Wiki batch (mtg.json in scratch fetch/): Color, Tap, Untap, Card frame, Card back, Evergreen, Keyword
  ability/action, Deciduous, Planeswalker, Plane, Creature type, Merfolk, Cephalid, Homarid, Kraken, Leviathan,
  Serpent, Octopus, Squid, Thassa, Kiora, Shard, Wedge, WUBRG, Basic land, Color identity, Allied/Enemy color.
- Read: Google Patents US5662332A (inventor Garfield, assignee WotC, filed 1995-10-17, priority 1994-06-22, issued
  1997-09-02, reissue RE37957, status ceased, anticipated expiry 2014-06-22; claim 1 = construct library + rotate to
  bring into play). CR 2026-11-06 (Wizards' rules page): trademark notice line 9443 lists WotC, Magic: The Gathering,
  Magic, logos, Mirrodin, Kamigawa, Lorwyn, Zendikar, Innistrad, Ravnica, Khans of Tarkir, Magic Origins, Conspiracy,
  Ixalan, Unfinity, Dominaria, Ikoria, Kaldheim, Baldur's Gate, The Brothers' War, Planeswalker Decks; "U.S. Pat. No.
  RE 37,957". 701.2-701.72 = 71 keyword actions; 702.2-702.196 = 195 keyword abilities.
- USPTO search API (405), Justia, uspto.report, trademarkia (Cloudflare 403): trademark registrations not reached by
  page or API. Browser left as the last route.
- Other games' keyword words read: Hearthstone wiki (wiki.gg), LoR (League fandom tip data), Eternal (fandom),
  TES Legends (UESP Legends:Card Effects). Runeterra data dragon host did not resolve.
- MTG Wiki Mana: "mana" in games credited to Larry Niven's The Magic Goes Away; Polynesian concept. Tap page: tapping
  patented; untap symbol Shadowmoor. Card back: Deckmaster, colour wheel, logo; trademark notes.
- KEY: Magic's next premier set is Nauctis: The Sunken Realm (NAU), release 2027-02-05, "Magic's first underwater
  plane" (Wizards' Planeswalker's Guide, Laurel Pratt, 2026-11-13; MTG Wiki rev 671773/667538). Water column: surface,
  shallow ocean, the Grand Marine, the Abyss (bioluminescence, pressure), Bulwark Thermocline, Hadalmaw, Drowned World.
  Five whale gods = five magics (air Cambra, tide Salinae, brine Lodea, sonic Ruptra, algae Ethuo). Peoples: merfolk
  (Diluvian League, Halsia, Revenist Front/Morgriff Reven), pinneon (Catamarine, Hulldown), chordatans (Armada,
  Kalekao), decalids (Porifera), homarids, Stranders (Aribamar, Ferroan, fathom knights, Hyper-Ox), desolators,
  ruiners (Tecton). Mechanics: Dive (evasion, replaces flying), Flow (cycling + counter), Descend returns, Blood tokens,
  "sea monsters" typal. Commander decks: Terror of the Abyss, Blood in the Water, Merfolk Regiment, Seal the Deal.
  Set symbol: a manta ray. Mechanical Color Pie 2021 (Rosewater, 2021-10-18). Colour mottos on MTG Wiki Color.
- Titles trial in scratch: magic-cards from 195 Scryfall pages -> 34,015 titles (34,065 rows; dropped "_____" and
  "70,000 Light-Years from Home" (starts with a digit); 48 repeats by normalised name). File 2.5 MB. Tool reads the
  page title as "...SearchShape" (an SVG <title> joins it) and repeats it 195 times in "from": ask to harness.
- magic-sets: Scryfall's sets page puts the code in the name cell ("Nauctis: The Sunken Realm NAU"): not names.
  Wikipedia's list (parse API, rev 1390096721) -> 360 titles, ~8 group rows not names (Pre-cycle sets, Three-and-One
  Model, Four-set Model, Six-set Model, TBA, Unnamed Universes Beyond Set, International sets, Other sets, Un-sets...).
- Keyword census (kwcensus.py, CR 2026-11-06 vs wamerican 2020.12.07-2): 71 actions (60 one-word, 53 in dict), 195
  abilities (172 one-word, 154 in dict). Coined by dictionary: deathtouch, hexproof, lifelink, landwalk, soulshift,
  gravestorm, soulbond, fateseal, planeswalk, eternalize, compleated, daybound/nightbound; bending verbs are Avatar's.
- MTG Wiki API began returning a Cloudflare challenge (403) after ~3 batches: wait and retry.
- Copyright Office circ33 PDF saved; no text extractor reads it (Not reached).
- Browser slot works: Chromium 1260 at its cache path (playwright 1.65 expects 1254; pass executablePath). MTG Wiki
  Plane and Set pages saved by the browser. Plane page as `--take items` gives 125 items, ~40 not names (nested
  "Formerly ..." notes, the unnamed planes' descriptions, footer). Set page has no list of set names.
- USPTO trademark search through the browser (type the word, Enter): PLANESWALKER serial 77729113 dead/abandoned;
  PLANESWALKER DECK 87489307 dead/cancelled; both Wizards of the Coast LLC. Eleven more searches running.
- Wrote belongs/owned.json (37 rows; generator in scratch bin/make_belongs.py; lints alone with shape H own.txt).
- Wrote titles/magic-cards.json (34,015) and titles/magic-sets.json (360, ~10 group labels kept, see decisions);
  no magic-worlds file: Plane page items lose an item's own name when it has a nested list (Arcavios, Avishkar,
  New Phyrexia) and add sub-notes and the unnamed planes' descriptions. Worlds held as belongs row owned-23 instead.
- USPTO (browser): MAGIC THE GATHERING live regs 85790239, 88024538, 74469311, 76065170, 87191209, 87020910;
  DOMINARIA live 87516268/70/77; ZENDIKAR live 77682178; DECKMASTER WotC dead 74469310, 74613121; MTG DECKMASTER
  pending 50057317; HEXPROOF 2 results not WotC; LIFELINK 54 (first 12 not WotC); TRAMPLE 7 not WotC; DEATHTOUCH
  INC. 85246789 abandoned; NAUCTIS none.
- Scryfall API e:nau or e:nac: 10 cards (Noble Serpent, Xeketh, Crucible of Worlds, Calmwater Mentor, Salinae,
  Tecton, Goramou, Abyssal Lotus, Ring of Unity, Shimmering Citadel). Sea types by EDHREC: 637 cards; top Hullbreaker
  Horror, Thassa's Oracle, Tatyova, Emry, Chasm Skulker, Talrand, Aesi.
- Filed asks T1-titles-from and T1-titles-items-scope (to harness, titles.py).
- Wiktionary (API): no entry for deathtouch, hexproof, lifelink, landwalk, planeswalk, fateseal, soulshift, gravestorm,
  daybound, nightbound, the bending verbs, cephalid, vodalian, viscerid; entries for scry, surveil, soulbond (fandom),
  compleated (form of compleat), homarid (zoology: lobster family), planeswalker ("originated in Magic"). Dropped
  soulbond and homarid(s) from match strings. Fixed owned-12's why (the colour pie articles are 2017 and 2021, not
  yearly), owned-8's why (no "since 1993"), and reworded instead fields that read as designs. Added "the gathering" to
  owned-1 and the sea characters Tatyova, Talrand, Aesi, Koma, Emry to owned-25 (R34).
- Wrote docs/yard/pelagic/research/owned.md (sections 1 to 7, Not reached, References R1 to R37). tags.py: 96 blocks,
  211 citations, nothing listed. belongs.py lint on the folder: pass. titles.py lint: 34,375 titles, no problem.
  belongs.py check on sample names: plain sea words pass, coined and Nauctis names are caught.
- Next: the report run/results/T1/r1/p0/unit-4-owned.md, then the result.
- Wrote the report run/results/T1/r1/p0/unit-4-owned.md (hand-off shape I). Planted-tag test: tags.py lists the plant.
  No browser or fetch process left running. Late notes unchanged (LN2001 to LN2035). Done; returning the result.
