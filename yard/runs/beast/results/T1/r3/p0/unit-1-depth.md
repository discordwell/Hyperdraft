# T1 r3 p0, unit-1-depth: the `depth` reader

Stage T1 (research) of `beast`, round 3, unit `depth` of the architect's contract (LN188 (3)(a), LN176, LN177),
2026-12-12. Lane: words. Paths written, from the lane's root:

- `docs/yard/beast/research/depth.md`: the reader, shape A, with five D1 tables, the D1s table and 12 questions.
- `docs/yard/beast/research/belongs/depth.json`: 8 belongs rows, shape B.

Nothing else in the lane was written. research.md is the join's: it does not name `depth.md` yet.

## What the reader holds

- **Five mechanics, each by its five parts.** The Silent's Poison and Shivs and the Ironclad's exhaust, with share
  roles read from the share count's section 5 and parts judged. Two more: Wildfrost's Snow, chosen as the held
  door's nearest kin (it stops a foe's counter and reactions, without killing it), and Slay the Spire 2's Stars,
  chosen as the pot's nearest kin (a bank kept between turns and spent by choice). Neither is a threshold take-out.
- **Pools counted for the two new mechanics, with populations.** Snow: 10 of the Snowdwellers' 89 cards and 2 of
  their 50 charms, from the Wildfrost Wiki's card data (revision of 2025-12-15, game 1.2.3). Stars: 33 of the
  Regent's 84 cards strict, 34 wide, 5 of his 9 own relics, 0 of 261 shared, from the Slay the Spire 2 Wiki's card
  and relic tables (matching V0.111.1).
- **For each:** the relics that change how it plays, what the foes take away, and why it is deep, as a reason from
  its sources (L80). The makers' own words: Giovannetti on combos and on foes built against each strategy (Game
  Developer, 2020), on Dead Branch and Corruption (PC Gamer, 2018); Wildfrost's makers on simplicity and consistency
  (MCV/DEVELOP, 2023) and on boss immunity to Snow made a resistance (Chucklefish, 2022).
- **Beast v0.5 beside them**, through the share count's section 9.1 and not counted again.

## Findings, in short

- Depth is in the parts. Makes leads in four of the five; protects never holds more than one card and one relic;
  every mechanic has a cash-in.
- Every reference count pays from its first point, and the player times the cash-in. None waits for a fixed number,
  and none is spent by a rule alone. Beast v0.5's pot is spent by the press's rule and its days pay at a hundred.
- A relic changes how a mechanic plays by changing which maker is best, when to cash in, or what counts as fuel.
- The reference's makers build foes against each mechanic (Artifact, debuff removal, Time Warp, Curiosity, Resist
  Snow).
- The deepest mechanics are read by cards that are not about them (Shivs as cards played; exhaust as a price).

## The share count

At planning it had no "Checked" section. At this unit's last read it is committed on the trunk (cf07609d5) and ends
in "Checked", dated 2026-12-12: **in hand, checked.** `depth.md` section 2 cites it as checked, and section 9 adopts its
section 9.1 for beast's side. The check notes four roles a reader could give otherwise; `depth.md` keeps section 5's.

## Runs

| Run | Exit | What it said |
|---|---|---|
| `python3 -B yard/tools/research/tags.py --dir docs/yard/beast/research docs/yard/beast/research/depth.md` | 0 | 186 blocks, 128 citations, nothing listed |
| `python3 -B yard/tools/research/belongs.py lint --dir docs/yard/beast/research` | 0 | 9 files, 282 rows |
| `python3 docs/yard/beast/research/entries/entries.py check docs/yard/beast/research/depth.md` | 0 | no SCP entry named |
| `titles.py check` on 19 reference names in the file | 1 | "Black Hole" (a Slay the Spire 2 card the file reads) is the SCP title "The Black Hole". The file names it only as a reference card; no name is proposed for beast |
| `pnpm yard check --stage T1 --game beast` (in the lane's `yard/`) | 0 | `research.tags` pass, examined 1419; it reads `depth.md` once the join names it in research.md's table |

## Carried, dropped

- **Carried:** round 1's readers, untouched; the share count's lists and roles, read and not re-judged; beast v0.5's
  pieces as the synthesis and the tag hold them.
- **Dropped:** nothing of round 1. Round 2's result made no change to this unit's subject.

## Hand-off to the join

### Findings
- Parts: makes leads in four of five; protects holds at most one card and one relic in any; scales at most two
  cards; every mechanic has a cash-in [counted: depth section 8].
- Every count pays from its first point and the player times its cash-in; none is spent by a rule alone [inferred:
  depth sections 3, 6, 7].
- Relics change play by changing which maker is best, when to cash in, or what is fuel (Snecko Skull, Mini Regent
  against Galactic Dust, Pengu Charm, Medical Kit, Dead Branch) [read: depth R7, R31, R20, R3, R17].
- Snow, the held door's kin, buys turns and never wins alone; the strongest foes hold one Snow at a time [read:
  depth R18, R19, R27].
- Stars, the pot's kin, ask bank-or-spend every turn, on prices of 1 to 7 and X [read: depth R28, R29; counted:
  depth R30].
- Foes are built against each mechanic [read: depth R16, R12, R13, R15, R19].
- D1s table: depth section 8, ready to lay beside the other readers' tables.

### Questions
- Q-depth-1 (LN176, LN177, LN189): which counts are core, which support.
- Q-depth-2 (LN173, LN174): who decides when the pot is spent, and on what.
- Q-depth-3 (LN171, LN172, LN7): what the days do before the hundredth.
- Q-depth-4 (LN176, LN177): each kept count's makers by shape, multiplier, converter, cash-in and trophies.
- Q-depth-5 (LN176): what reads the bars and pays for the Fright a Loud number makes.
- Q-depth-6 (LN177): which trophy kinds change how a count plays.
- Q-depth-7 (LN179, LN180, LN152 to LN154): what turns a held thing into the player's gain.
- Q-depth-8 (LN176, LN177): which things are built against which count.
- Q-depth-9 (LN177): how many cards and trophies a core count needs at its pool size, and why.
- Q-depth-10 (LN174): what decision each count asks that no other does.
- Q-depth-11 (LN176): which cards join two counts.
- Q-depth-12 (LN175): what in Hype's parts made it read.

### For later stages
- T3: read each draft count by its five parts and by who times its cash-in (questions 1 to 12); the D1s table is the
  reference beside it. Take reasons, not the figures (L80).
- A3: when the pool is written, the share is the pool stage's (LN177); this reader gives the parts and the trophy
  kinds that change play.
- A4: the things built against a count are the foes stage's (Q-depth-8).
- T2: none.

### Not reached
- PC Gamer, "The timeless power of Shiv": tried the page (standfirst only), the Wayback Machine's availability API
  (a copy with no article paragraphs); the browser was not used, since the Shiv page and the share count cover it.
- The Slay the Spire 2 Wiki's text search: the API gave no results; its Cargo tables were read instead.
- Monster Train's statuses that stop a unit acting: not read; Snow was chosen for the hold.

### Asks filed
- none

## Decisions

- **D1. Snow and Stars as the two other mechanics.** Snow is the commonest stall in a reference deckbuilder and the
  held door's nearest kin; Stars is the nearest kin of the pot (LN173) and Hype. Alternative: Monster Train's stall
  status, or a Slay the Spire 2 mechanic that removes a foe at a count (the threshold reader's). Evidence: depth.md
  sections 2, 6 and 7. Overrule: name two others, and the unit reads them.
- **D2. Beast's side read from the share count's section 9.1, not counted again.** The checked count already sorts
  beast v0.5's 32 cards and 10 trophies by role and names what pays, converts and cashes in each count. Alternative:
  a separate parts table of v0.5 here. Evidence: the count's "Checked" section. Overrule: ask for a v0.5 parts table
  in depth.md.
- **D3. Damage is a cash-in, not a convert.** Converts is kept for Block, cards, energy and another count, as the
  contract's shape C lists them; so A Thousand Cuts, Kobonker and Charon's Ashes cash in. Alternative: count any
  pay-off per act as converts. Evidence: shape C's examples. Overrule: a note, and the D1 rows move.
- **D4. Corpse Explosion cashes in and Second Wind converts,** though the share count's role for both is makes:
  Corpse Explosion's point is the blast on the foe's death (shape C's own example), and Second Wind turns the hand
  it exhausts into Block. The share roles stay as section 5 gives them.
- **D5. No name rows for generic words.** Card names that are ordinary English (Catalyst, Bane, Wallop, Black Hole,
  Seven Stars, Divine Right) have no match string; only coined names do. Alternative: list them all. Overrule: add
  them to `belongs/depth.json`.

## Done and open

**Done:**
- Read the brief, the contract, the late notes to LN189, the share count (sections 1 to 9 and "Checked"), delve's
  section 2 and beast's synthesis sections 2, 3, 4, 6 and 7, and beast v0.5's cards and trophies at its tag.
- Fetched 34 sources through each wiki's API or the page, with the Wayback Machine for one; no browser.
- Wrote `depth.md` and `belongs/depth.json`; every check above passes but the titles hit, which is a reference name.

**Open:**
- `depth.md` is not in research.md's table, so the gate does not read it yet; the join adds it.
- No foe that takes Stars away was found in the pages read.
