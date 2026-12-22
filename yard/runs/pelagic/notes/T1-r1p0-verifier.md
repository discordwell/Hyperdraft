# T1 r1 p0 verifier notes

- Started. No prior notes. Late notes read: LN2001-LN2035 (LN2022-LN2035 added after launch list).
- Lane: the words lane of pelagic. Scratch: scratch/T1/r1/p0/verifier (outside checkouts).
- Lane head b77a9f0a8 (join). T1 work is docs/yard/pelagic/research/ (38 files).
- Gate at b77a9f0a8: research.tags pass, examined 2020; 58 refs, 276 pictures. Mana tests 16 OK; test_research 10 OK.
- Own untagged count (my own splitter, stricter tail rule, scratch tools/mycount.py): 0 untagged blocks in 11 files;
  1 untagged tail by strict reading, look.md:611 "keep the ground lit" (a directive after ":"), nit. Section 1's 11
  headlines are covered by their bullets (contract).
- research.md 1.11 / what-binds item 3: "Her Mark's Diver" said to use the word "deep"; the foe that does is the Deep
  Shift (content-noir act2 enemies.ts). Count of three holds; the example is wrong. Nit.
- owned sample: Wizards' Planeswalker's Guide (Pratt, 2026-11-13) says "Magic's first underwater plane", five whale
  gods, five magics, Bulwark Thermocline barrier: supported. Scryfall e:nau or e:nac unique cards = 10 today:
  supported; release 2027-02-05 per Scryfall sets: supported. MTG Wiki API answers a Cloudflare challenge; its page route answers.
- kin sample: Hearthstone (R18) Dodds "consume a great deal of time in a virtual space", no play in opponent's turn:
  supported. Astralight (R44, Steam 4804280): coming soon, three acts, branching map, relic forge, shop, camps, boss
  shown from start, basic deck or 12 drafted, fire/water/forest starters: supported.
- foe sample: Forge enemies.json at a12e69c30e = 465 entries, each with a deck, life 8 to 100: supported. Hearthstone
  Wiki Dungeon Run bosses table: 42 distinct bosses: supported.
- magic sample: Arena Zone guide (Wayback 2025-06-22, R25): "least used cases" quote and Suggest Lands quote exact:
  supported.
- mana sample: Karsten 2022 (TCGplayer article API, uuid of the 2022 update): aim "89 + M %", "deck building
  experience and reviews of successful tournament decks": supported. Both tables (133 cells) typed into
  published.json: 114 k22 figures, 0 mismatches (60-card 25-land column duplicates the second table). My own Monte
  Carlo of his mulligan model (tools/mc.py) on 5 rows of tables.json (40/9/1C, 40/8/2C, 40/12/1CC, 15/4/1CC, 15/3/1C):
  all within 2 se on 3 to 4 seeds. Checks: 374, 355 agree; misses are 15 Commander rows (declared) and three margins.
- growth sample: Rosewater "Twenty Things" (Wizards' page): "allowed complete degeneracy", "some consistency", "always
  drawn every game": supported. Hearthstone Wiki Dungeon Run: 12 buckets a class (width 8.33%), 9 classes: supported.
- deep sample: Martini and Haddock 2017 (Europe PMC abstract): 76%, more than 350,000 observations, uniform over
  depth: supported. Fathom Reach (Steam 4840010): released 2026-11-04, "chamber by chamber down to the
  Pressure-Heart", shows next move, Energy: supported. Subnautica (Wikipedia): no lethal guns, Sandy Hook: supported.
- look re-measure: refs.py measure --only on a scratch copy, empty cache, -j 1: glow-comb-jellies, floor-black-smokers,
  vessel-alvin, plates-verne, mid-dumbo, deep-848450, deep-1562430, table-1284410, table-2179850 (9 refs, 45 pictures,
  none of the integrator's 7): 0 failed, every field equal to references.json. Steam screenshot counts in 4
  populations match appdetails today. No reference is a Magic app or picture (the table family: 10 non-Magic games).
- look yard row: beast gloss 5 screens from Git LFS at afd7a92af, screen.py measure unchanged: lead azure 38, bands
  emerald 9 cyan 29 azure 38 blue 11, held 4.9, black 0.1%, chroma 18.9, edges 14.7%: equal to table Y. Distances to
  beast (half L1 of band shares): Subnautica 0.20, Faeria 0.23, seeps 0.27, smokers and Under The Waves 0.28, Beyond
  Blue and Below Zero 0.32: equal to look section 6.
- house sample: cannotPlay refuses outside phase "player" (encounter.ts); endTurnThroughEnemyTurn calls runEnemyTurn
  in the same call (turn.ts); rollOffer filters by rarity only, drawFrom is a uniform roll per item, rewardCards(game)
  reads no deck: supported.
- kin count: D1 has 15 rows; lands or power in the deck = Shandalar, DotP, Magic Duels, Arena, Forge, Eternal = 6:
  supported.
- names: 4.4 lists only the owner's title as a proposed name; belongs.py check 4.4 exit 0; titles.py check of every
  4.4 term exit 0 (and it does catch Leviathan, The Abyss, Deep-Sea Kraken). searched.json: Pelagic, 5 sources,
  Steam 0 (my own storesearch: 0), taken "as proposed". Scryfall total for the titles query today 34,065 = owned's.
- FINDING (worst 2): Wizards' guide says Nauctis's whale demigods, "when they die, their fallen carcasses create
  pockets of divinity across the ocean floor". The research's Nauctis copy check (owned-26, research section 8) and
  4.3's "what the frames must clear" omit it, while F-deep-3 frames the run as a race to a sunk great body and
  Q-deep-6 / finding 9 offer a whale's fall as one of the deep's energies for Pelagic's mana colours.
- Breaks (scratch mut/ mini repo, tools/mutate.py; the folder's own tests run on each copy):
  caught: one draw too many; literal six-card reading (brute-force test); `again` always 0; aim without its step;
  consistency unconditioned; 3.1 excerpt cell; Magic card in 4.4 look directions; Nauctis god in 4.4; parity serves
  untagged; mtg in own.txt; a Nauctis card in the title bullet.
  STILL PASS: answer ignores a second pip; answer drops the gold spell's extra source; answer orders colours smallest
  first; answer fixes 17 sources whatever the demand (Answer tests check the line's shape only). A Steam picture of
  Magic 2014 - DotP (app 213850, 9 screenshots in appdetails) or DotP 2013 (97330) under a plain name passes the D2
  test (MAGIC_APPS holds 3 apps). A Magic card title in 4.4's frames bullet passes (names_4_4 reads 5 bullets only).
- answer's numbers today are right: my MC gives 70.2% (39/16/8, 1aa), 94.6% (15/6/3), 94.8% (25/11/5); counts match
  the regression. Literal six-card reading changes 3 of 1026 rows (30/3CC... on the draw, by one): mana.md scopes its
  "same tables" claim to 40/60/80, true.
- magic D3s recount on Scryfall API today: SOS 266 / 86 commons; repartee 12 (3 common); opus 10; infusion 12;
  instant-or-sorcery faces 136 (43 common); ECL 268 / 81; vivid 14; convoke 15; Merfolk 21; blight 24 (9 common):
  all equal to magic section 5.
- more owned: Wiktionary API: no entry for deathtouch, hexproof, lifelink, landwalk, fateseal, soulshift, gravestorm,
  daybound, nightbound; planeswalker "Originated in ... Magic": supported. Google Patents US5662332A: Ceased,
  anticipated expiration 2014-06-22, Garfield, Wizards: supported.
- more kin: Wikipedia Arena "slow down the game while waiting for an opponent to react": supported.
- more deep: Steam tags Subnautica and DREDGE carry Horror, ABZU none and Relaxing: consistent with deep section 5.
  Fight counts in deep's D7w: fights 5, evades 3, none 5 of 19: recount equal.
- more growth: GameFAQs FAQ (Wayback 2025-01-21): basic lands 20 gold at 100%, 10 at 50%; copies by size 1-19 one,
  20-39 two, 40-59 three, 60+ four; padding with basics: supported.
- MTG Wiki page route answers (rev 671773): release 2027-02-05, manta ray symbol, tiers, "the deeper it gets, the
  scarier", bioluminescence in the Abyss, marine biologists, Dive, Flow, Descend: owned R5 supported.
- FINDING (worst 1): land drops in mana 5.1 / research finding 6 (15/6: 93.1, 75.6, 48.5; 40/16: 89.6, 71.6, 51.3)
  hold only under table.py's "four or more" six-card reading; Karsten's text read literally gives 93.1, 76.2, 49.3 and
  89.6, 72.3, 52.4 (my MC, 400k a row; table.py's reading reproduces its own numbers). mana.md 229-231 says the two
  readings "give the same 40-, 60- and 80-card tables": true of R1's coloured checks, not of the land drops, and 3
  cells of the 15-39 coloured tables move. test_london's brute force uses the same reading.
- FINDING (worst 1): kin finding "The computer plays a Magic fight well enough most of the time" and foe/research
  finding 4 "the computer players read do it weakly" lean opposite; research 10.2 does not list it.
- Late notes re-read: 35 rows, LN2001 to LN2035, none new.
- FINDING (worst 2): LN2026 lists card art and card text among what the belongs list names. owned.md D4 gives "Card
  art | ... | none (no picture fetched)"; no belongs row holds Magic's card art or its rules text wording. research.md
  section 5 says "owned's 37 belongs rows hold them", "its art" among them: not supported by belongs/owned.json.
- Gate tools probed on the copy: refs.py verify fails a hand-edited value (seal); tags.py lists an address in
  sources.json and an untagged bullet; it passes a lowercase claim after "; " following a tag (by its own rule).
- No open ask to words. 4.4 terms against each face of 870 two-faced card titles: no hit.
- Report written: run/results/T1/r1/p0/verifier.md. Nine findings (three worst 2, six worst 1). Late notes re-read
  before finishing: 35 rows, none new.
