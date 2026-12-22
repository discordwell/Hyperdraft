# T1 r1 p0, unit-1-kin: the kind, and the single-player games that play like Magic

Unit `kin` of the architect's plan, stage T1 (research) of `pelagic`, round 1. Written in the words lane. Files:

- `docs/yard/pelagic/research/kin.md`: the reader (shape A), with D1e (13 rows), D1 (15 games), the screen, the
  LN177 citation, the Steam searches, five copy checks and eight questions.
- `docs/yard/pelagic/research/belongs/kin.json`: 31 belongs rows (shape B).

## Checks run

- `python3 -B yard/tools/research/tags.py --dir docs/yard/pelagic/research docs/yard/pelagic/research/kin.md`: exit 0,
  68 blocks, 151 citations, nothing listed. A planted untagged bullet on a scratch copy is listed (exit 1).
- `belongs.py lint` on kin.json alone, with shape H's `own.txt`, in scratch: exit 0. On the real folder (kin.json
  and growth.json, 46 rows): exit 0. `belongs.py check` on a scratch sample with "dungeon run", "Hearthstone" and
  "spell mana" hits kin-11 and kin-15 (exit 1).
- No address, host or home path in either file (grep and the tools' own address reader).
- The gate was not run: it reads research.md, which is the join's.

## Hand-off to the join

### Findings
- Only Magic's own games and Eternal keep mana sources in the deck: 6 of 15 games read. 4 grow mana each turn by
  themselves, 4 use another route, 1 is not read [counted: kin.md section 3, D1's Mana column].
- Every game read that runs Magic's rules spent work on the wait for an answer: Shandalar's break-points, Duels'
  pausable timer, Arena's stops set by card, Forge's auto-pass. Arena's makers say earlier digital Magic was slowed
  "while waiting for an opponent to react". Hearthstone cut all play in the opponent's turn for the time it costs
  [read: kin.md section 1; R1, R5, R11, R14, R18].
- 7 of 15 keep blocks the defender chooses: the five games that run Magic's rules, Eternal and Runeterra. Runeterra's
  Jeff Jew: alternating attack gave "distinct windows of attack and defense" [counted: D1; read: kin.md R29].
- A Magic fight inside a run is not new: Shandalar (1997), Forge's Adventure, Dungeon Run, Path of Champions, and one
  game listed as coming soon that puts Spire's run around a duel [read: kin.md section 1].
- Duels of the Planeswalkers cut deck building to be an "arcade" game for newer players; Magic Duels restored it
  [read: kin.md R5, R9].
- Forge's Adventure already adds basic lands free from the deck builder, the nearest read to LN2005 [read: kin.md R17].
- Life between fights is a resource in every run read: Shandalar from 10, Forge 15 to 7, Dungeon Run 15 plus 5 a
  boss, Path of Champions carried [read: kin.md section 1].

### Copy checks
- Shandalar: Magic's rules and cards in a run of coloured terrains, ante and five wizards (kin-2, kin-5).
- Hearthstone's Dungeon Run: a 10-card class starter grown by bundles of three against eight bosses (kin-11, kin-12).
- Path of Champions: a levelling champion with powers and relics; the attack token and spell mana (kin-13 to kin-15).
- Eternal's Forge: a 25-card draft held to two factions, 15 power cards added, seven wins or two losses (kin-16,
  kin-17).
- Inscryption: blood by sacrifice, lanes fought across, the scale, the foe's queued row (kin-28, kin-29).

### Frames
- none

### Questions
- Q-kin-1 (LN2003, LN2028; T3): which of Magic's fight a single fight keeps.
- Q-kin-2 (LN2028, L80; T3): what the nearest games' cuts cost and bought.
- Q-kin-3 (LN2028, LN2009; T3, T7): how a block reads on a phone's width.
- Q-kin-4 (LN2028; T3, T7): how an answer reads when only one side is a person.
- Q-kin-5 (B5.25-kind, LN2003; T2, T6): what the kind's screens need beside a battlefield.
- Q-kin-6 (B5.25-kind, LN2002, LN2003, LN2027; T2, T3): what keeps Pelagic from reading as Shandalar or Dungeon Run.
- Q-kin-7 (LN2004, LN2028; T3): where life sits between fights.
- Q-kin-8 (L5, LN2003, LN2028; T2, T3): how many fights make a run when each plays a Magic game.

### Kept words
- kin-11 `hearthstone`: "a hearth's stone has no place in a deep-sea card game, so the word in Pelagic's text would
  name Blizzard's card game".

### Saved lists
- none

### For later stages
- T2: Shandalar and Dungeon Run are the nearest runs; Q-kin-6 and the copy checks hold what is theirs.
- T3: D1's columns are LN2028's list game by game; section 4 lists the five read ways to make an answer plain and
  three ways to make a block plain.
- T4: words like "attack token", "spell mana" and "mana shards" are other games' (kin-10, kin-15); LN2011's keywords
  are Pelagic's own.
- T6: Hearthstone's board look (kin-31) is a look row; a guard drawn on the guarding piece is free.
- A3: the copy-check lines name what each nearest game holds.

### Not reached
- Makers' reasons for dropping lands (Hearthstone, Runeterra, Shadowverse, The Elder Scrolls: Legends), for Eternal's
  power cards, Mythgard's burn, Faeria's tiles and Rogue Mage's dropped rounds: searched, none found.
- TouchArcade's 2018 Brode interview: page 403; the Wayback copy did not download; the browser was not tried.
- PC Invasion's Path of Champions interview: page 403; a mirror did not resolve; the browser met a bot check.
- How Shandalar, Duels, Magic Duels, Eternal, Mythgard, The Elder Scrolls: Legends and Faeria draw a block: no page
  reached says.

### Asks filed
- none

## Decisions

- **Forge counts with the four licensed games as "the five that run Magic's rules".** Alternative: count it apart.
  Evidence: its documentation calls it a rules engine for Magic, with over 99% of cards; its rules are Magic's (R13).
  Overrule: split it out in D1's counts.
- **Arena is one D1 row for solo play; its screens are left to the parity table.** Alternative: read Arena's screens
  here. Evidence: the contract gives Arena's screens to `magic`. Overrule: a late note.
- **Duels of the Planeswalkers' owner string is the 2012 release's store title.** Alternative: a row per release.
  Evidence: shape B asks for "the release's title as its store page heads it", and 2012 is the earliest release read
  on the store. Overrule: change kin-6's and kin-7's owner.
- **kin-2 matches "shandalar" under the MicroProse game's owner, though Shandalar is also a plane of Magic's.**
  Alternative: leave the word to `owned`'s titles. Evidence: shape B gives the MicroProse game's name row to `kin`.
  Overrule: the join moves the match string to `owned`'s row if both write it.
- **Astralight: Pilgrim's Duel is a D1 row though it is unreleased.** Alternative: set it aside with the others.
  Evidence: its store page alone describes Spire's run around a duel of units and mana, the nearest shape to the
  theme. Overrule: drop the row and kin-30.
- **No belongs row for Arena, Sparky or the Color Challenge.** Alternative: write them. Evidence: shape B gives
  Arena's names to `owned` and its interface rows to `magic`. Overrule: the join adds them.

## Done

- Read the brief, the worker rules, the architect's contract, the late notes (LN2001 to LN2035, unchanged at each
  read), last-train's and only-skating's tables of the kind, delve's deckbuilders, reference-parity, card-craft and the
  LN177 share.
- Read 48 sources (Wikipedia, the MTG Wiki, the Hearthstone, League of Legends, Eternal, Witcher and Shadowverse
  wikis through their APIs; the Forge documentation; six articles; Steam searches and store pages). One page was read
  in the browser through the machine's slot; the browser is closed.
- Wrote kin.md and belongs/kin.json; the tags and belongs checks pass.

## Open

- The makers' reasons for dropping lands are not found for any game read; the reasons read are for cutting answers
  (Hearthstone, Arena, Forge) and for alternating attack (Runeterra).
- How seven of the games draw a block is not read.
