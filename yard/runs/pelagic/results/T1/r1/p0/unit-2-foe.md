# T1 r1 p0, unit-2-foe: the foe both ways

Unit `foe` of the architect's plan, stage T1 (research) of `pelagic`, round 1, for LN2024's first half, LN2029, L8
and L80. Written in the words lane. Files:

- `docs/yard/pelagic/research/foe.md`: the reader (shape A), with D2 (15 games: five with intents, two mixed, eight
  with a deck of their own), what the foe's computer must decide, a foe's bad draws, how difficulty rises, D2f (15
  claims) with the paragraph on which evidence favours which and what T5's probe must show, what each kind asks of
  the pilot and the tuning, four copy checks, eight questions, and References R1 to R36.
- `docs/yard/pelagic/research/belongs/foe.json`: 15 belongs rows (shape B).

## Checks run

- `python3 -B yard/tools/research/tags.py --dir docs/yard/pelagic/research docs/yard/pelagic/research/foe.md`: exit 0,
  80 blocks, 190 citations, nothing listed. On a scratch copy, a planted `[read R999]` is listed as unresolved and a
  planted untagged paragraph is listed as untagged (exit 1 each).
- `belongs.py lint` on foe.json alone, with shape H's `own.txt`, in scratch: exit 0, 15 rows. On the real folder
  (foe, growth, kin and mana): exit 0, 4 files, 75 rows.
- No address, host, account name or home path in either file (grep and the tools' own address reader).
- The gate was not run. It reads research.md, which the join writes.

## Hand-off to the join

### Findings
- Intents were chosen so the player can plan and the loss is the player's own: Into the Breach ("every death felt
  like your own fault"), Slay the Spire ("probably ten different versions"; text, then icons, then numbers), and the
  yard's own brief (scripted tables are "far easier to balance and evaluate") [read: foe.md section 1; R2, R3, R4].
- Every single-player game read that plays Magic itself gives the foe a deck: Shandalar, Forge and its Adventure,
  Arena's bot, and Dream Quest. Of 15 D2 rows, 8 give a deck (2 of them with a standing power), 5 show or fix the next
  act by rule, and 2 are mixed [counted: foe.md section 2, fifteen rows].
- A deck foe must attack, block and answer under hidden cards. Forge's player is heuristic and weak with combo, and
  Arena's bot "makes poor decisions". Research play samples the hidden cards [read: foe.md section 3.1; R22, R34, R36].
- Foes' bad draws are fixed out of sight. Forge's cheat shuffle puts seven lands at fixed places in the first sixteen
  cards, off by default; Arena's bot runs 28 to 30 basics of one colour; Dungeon Run's mana is a count [read: foe.md
  section 3.2; R20, R23, R34].
- A deck plus one rule is the cheap way to many foes: 42 Dungeon Run bosses, 52 Gauntlet bosses, 465 Forge Adventure
  foes [counted: foe.md section 1; R21, R23, R28].
- No game read gives the foe a shuffled deck and also shows its next play. Inscryption (script) and Mercenaries
  (abilities) show the next act of foes that stay on the board [counted: foe.md section 2; read: R35].
- Difficulty in the deck games rises through the foe's life, deck or rule, not through better play. Forge's
  hardest profile is the exception, and the player picks it [inferred: foe.md section 4].
- D2f: the evidence on readability, tuning cost and what the yard ships favours intents. The evidence on LN2003's
  "on sight", per-foe variety and a foe that blocks and answers favours a deck. The fairness evidence cuts both ways.
  My reading: paper does not settle the fork, and T5 should probe the mixed shape beside the two pure ones
  [judged: foe.md section 5].

### Copy checks
- Slay the Spire: the intent glyph set, the seven sizes by damage, the Runic Dome trade (foe-11).
- Hearthstone's Dungeon Run: eight bosses a run, each with its own hero power and a themed deck that grows (foe-12).
- Inscryption: the foe's cards set a turn early in a back row that feeds the lanes (foe-13).
- Into the Breach: shown blows on a grid, redirected by shoving foes (foe-3).

### Frames
- none

### Questions
- Q-foe-1 (LN2003, LN2029; T3): what a deck foe must hold to read as a Magic opponent, and what it may drop.
- Q-foe-2 (LN2029, LN2028, L8; T3): what a foe with creatures and answers shows of its next act, and what stays hidden.
- Q-foe-3 (LN2029, LN2003; T3, T5): how a deck foe gets mana trouble the player does not resent, and whether the help
  is shown.
- Q-foe-4 (LN2029; T3, T5): what each kind asks of the pilot and the tuning, and whether a foe player is within the
  engine's budget.
- Q-foe-5 (LN2029; T5): the probe's measures for intent, deck and mixed foes.
- Q-foe-6 (L8, LN2029; T3): how the foe's difficulty rises through the run.
- Q-foe-7 (LN2003, LN2028; T3): who chooses an intent foe's blocks, and when.
- Q-foe-8 (LN2002, LN2029; T2, T3): who the foe is in the deep, and which kind reads true for it.

### Kept words
- foe-14 `sparky`: "Arena's computer opponent is named Sparky; in a card game set in the deep sea the word would come
  as a name for a foe or a glowing, electric creature, and a foe so named would be Arena's practice bot".

### Saved lists
- none

### For later stages
- T2: Q-foe-8. In the read games, deck foes are mostly wizards, champions and named bosses, and intent foes are mostly
  monsters and machines. Dream Quest's monster decks are the exception.
- T3: D2f and Q-foe-1, 2, 3, 6 and 7 are the two designs' open questions. Section 6 says what each kind asks of the pilot
  and the tuning. Section 3.2 lists the read ways to keep a deck foe's mana fair.
- T5: section 5's last paragraph and Q-foe-5 name what the probe must show. A target for any of them lives in
  `yard/harness/targets.ts`, not in foe.md.
- A3: the copy-check lines name what each nearest game holds.

### Not reached
- Steam review summary counts (Dream Quest): tried the store's review API, which redirected to the store front twice.
  The reviews page answered and was read (R16), so the browser was not needed. No count of reviews stands in foe.md.
- The MTG Wiki's page on Arena's bot: tried the page (403), the wiki's parse API (403 behind a challenge; the title
  search answered), and the browser under the machine's lock (a headless shell timed out after 120 s, empty). Draftsim
  (R34) stands in.
- GameSpot's 2017 article on Dungeon Run: tried the page (403). The API and browser were not tried because R23 and R25
  cover its facts.
- Into the Breach's GDC 2019 postmortem: found in a search, slides not opened. R3 and R4 give the reasons.
- Inscryption's makers' reason for the foe's queued row: searched; not found. R14 gives the jam origin only.

### Asks filed
- none

## Decisions

- **Inscryption and Hearthstone's Mercenaries are D2's mixed rows.** Alternative: look further for a game that gives
  the foe a shuffled deck and shows its next play. Evidence: none of the fifteen games read does both. Searches found
  no such game, and these two come nearest (R35; delve's deckbuilders R6). Overrule: a later unit adds the game if one
  is found.
- **foe-14 (Sparky) is a character row under `a video game (Magic: The Gathering Arena)`, with `common`.**
  Alternative: leave it to `owned`, which holds Arena's name row. Evidence: shape B gives `foe` "any AI opponent or bot
  with a name of its own". Lint rejected the lone word without `common`. Overrule: the join moves it to `owned`.
- **foe-12 and foe-13 overlap kin-12 and kin-29 (Dungeon Run's shape; Inscryption's fight).** Alternative: drop them
  and point the copy checks at kin's rows. Evidence: these are mechanic rows with no match strings, so they cannot
  clash. They hold the foe's side (the bosses, the queued row) that the copy checks name. Overrule: the join folds them
  into kin-12 and kin-29.
- **No rows for Arzakon or Leshy.** Alternative: write them as named foes. Evidence: kin-3 holds Arzakon, and Leshy is
  Inscryption's (kin holds Inscryption's name). Overrule: the join adds them.
- **No reviewer or account names. Player quotes are dated and placed by page, not by person.** Alternative: name the
  Steam reviewers. Evidence: the brief forbids account names in a public repository. Overrule: none needed.
- **Steam review counts are replaced by dated critic and player quotes.** Alternative: read the counts in the browser.
  Evidence: the counts would weigh no D2f claim, and the API redirected. Overrule: a later stage reads them.

## Done

- Read the worker rules, the brief, the architect's contract and the late notes (LN2001 to LN2035; unchanged at each
  read, last read before this report), plus the reads-first list, the yard's intents engine, BRIEF section 3 and
  ledger row L8.
- Read 36 sources, mostly through site APIs (MediaWiki wikitext, Steam appdetails, GitHub contents), plus pages and one
  archived page. One browser try ran under the machine's lock, and no browser or server is left running. Source
  addresses are kept in scratch only.
- Wrote foe.md and belongs/foe.json, made an accuracy pass over counts and quotes, and checked that the tags and
  belongs checks pass.

## Open

- Steam review counts, the MTG Wiki page on Arena's bot, Into the Breach's GDC slides, and Inscryption's reason for
  its queued row were not reached (see Not reached).
- No source read measures how strong a deck foe plays against people, or whether players resent a foe's mana trouble.
  Q-foe-3 and Q-foe-5 carry both questions to T3 and T5.
