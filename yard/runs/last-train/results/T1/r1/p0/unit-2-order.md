# T1 r1 p0, unit-2-order: pieces that act by themselves in a set order

Unit `order` of the architect's plan, words lane of `last-train`, 2026-12-13. Rows LN215, LN216, LN217, LN223, LN224,
LN212.

## Written

- `docs/yard/last-train/research/order.md`: the reader. Sections: findings; the Defect's orbs and the D2 table (nine
  systems: the Defect, Balatro, Super Auto Pets, The Bazaar, Backpack Battles, Luck be a Landlord, Hearthstone
  Battlegrounds, Vampire Survivors, Factorio); D2k (the five LN217 kinds); what feeds what, with counted shares; overload
  on purpose (Frostpunk, Dicey Dungeons' Robot, Cobalt Core, Backpack Battles, Factorio); D2p (six builds that nearly
  play themselves) and the turn beside them; the makers' reasons for caps and order; synergies named on no card; six
  copy checks; Q-order-1 to Q-order-14; Not reached; 52 references.
- `docs/yard/last-train/research/belongs/order.json`: 27 rows (name rows for the works `order` holds; mechanic and
  character rows for Slay the Spire, Cobalt Core and Dicey Dungeons, which other units hold).
- Fetched pages, counts and scripts are in the seat's scratch folder only.

## Checks

| Command (from the lane's root) | Exit |
|---|---|
| `python3 -B yard/tools/research/tags.py --dir docs/yard/last-train/research docs/yard/last-train/research/order.md` | 0 (97 blocks, 208 citations, nothing listed) |
| `belongs.py lint` on a scratch copy of `own.txt` and `order.json` | 0 (27 rows) |
| `python3 -B yard/tools/research/belongs.py lint --dir docs/yard/last-train/research` | 0 (3 files, 90 rows, while house and look were also written) |

The stage gate needs research.md, which is the join's; it was not run here.

## Hand-off to the join

### Findings
- **The order is a place, and the player owns it for free**: in Balatro at any time, in Super Auto Pets, Hearthstone
  Battlegrounds and Backpack Battles between fights; no source prices a move [read: order.md section 1, R15, R24, R37, R44].
- **No piece swaps two others** in Balatro's 150 jokers, Super Auto Pets' 61 Turtle pets, The Bazaar's 635 items or Luck
  be a Landlord's 145 symbols; the only order-wide act read is a foe's (Amber Acorn) [counted: order.md section 3].
- **Act again is the most used kind, and every case is limited** by a count a turn, a place or a kind of piece; doublers
  do not stack with themselves (Hearthstone Battlegrounds' 2020 fix) [read: order.md section 3, R45].
- **Chains are two pieces** in every reference; the share of a pool reading another piece runs 7.3% (Balatro) to 35.9%
  (The Bazaar), and the Defect puts 40.0% of its cards on orbs [counted: order.md section 4].
- **Overload on purpose shows a meter and a threshold** (Frostpunk's stress, the Robot's CPU); Cobalt Core's Heat of 3 at
  end of turn costing hull is the nearest rule to the owner's Runaway Boiler [read: order.md section 5].
- **Self-playing fights**: autobattlers move every decision before the fight and their makers end long fights and cut
  "instant" loops (The Bazaar 0.1.3); in turn-based games the near-self-playing build is rare (25 Focus: 5.4% of Slay the
  Spire's Steam players) and called boring once it runs [read: order.md section 6, R7, R9, R34].

### Copy checks
- Slay the Spire, the Defect's orbs (order-1).
- Balatro's joker row (order-2).
- Super Auto Pets (order-6).
- The Bazaar (order-9).
- Backpack Battles (order-12).
- Cobalt Core's Heat, beside the owner's Runaway Boiler (order-27).

### Frames
- none

### Questions
- Q-order-1 (LN215; T3): is the order fixed by where a card is installed, and may the player change it.
- Q-order-2 (LN215, LN224; T3): when in the turn the carriages fire.
- Q-order-3 (LN217; T3, A3): what a swap that fires both costs.
- Q-order-4 (LN217; T3, A3): how act-again is limited so two do not multiply.
- Q-order-5 (LN217, LN219; T3): what counts as a loss for act-on-loss.
- Q-order-6 (LN216; T3, A3): how many carriages the shortest working chain takes.
- Q-order-7 (LN216, LN177; A3): what share of the pool reads another carriage.
- Q-order-8 (LN223, LN212; T3, A3): how a self-playing train stays rare and hard but reachable.
- Q-order-9 (LN223, LN219, LN220; T3): which foes answer a self-playing train.
- Q-order-10 (LN224; T3): what the hand decides once the train runs.
- Q-order-11 (LN224, LN217; T3, T6): what overloading risks and how it shows.
- Q-order-12 (LN216, LN217; T2, T3): how far the owner's Heat is from Cobalt Core's.
- Q-order-13 (LN214, LN215; T3): how carriages grow within a fight.
- Q-order-14 (LN222, LN224; T6): how the drawn train shows which carriage fires next.

### Owner's names
- none checked by this unit. Its belongs rows hold no line of `own.txt`; the owner's Heat is named in order-27 only as
  his word, beside Cobalt Core's rule.

### For later stages
- T2: Q-order-12; Heat stays the owner's word, but its end-of-turn price sits close to Cobalt Core's.
- T3: the order rule, the timing in the turn, the prices of LN217's kinds (section 3), the turn beside the engine.
- T6: the drawn train should show which carriage fires next and what it fed (Q-order-14); overload needs a meter.
- A3: the share of the pool that reads another carriage (section 4); how often act-again and copy pieces appear.

### Not reached
- Steam's review API (`appreviews`): tried with every parameter given and with an age cookie; every call redirected to
  the store's front page. `appdetails` and the community discussion search answered instead; the browser was not needed.
- Steam's discussion search: a run of 429 answers, then it answered after a pause.
- The makers' reasons for the slot caps of Slay the Spire, Balatro, Super Auto Pets and Hearthstone Battlegrounds: not
  in the patch notes, news feeds and wiki pages read; the browser was not tried.
- A Zachtronics game: not read; Factorio stands in.

### Asks filed
- none

## Late notes

Read at start, at each notes append and before finishing; 17 rows (LN209 to LN225), unchanged.

| Row | Status | How |
|---|---|---|
| LN209 | not mine | the session-wide build instruction placed at T0 |
| LN210 | not mine | the plot is `underworld`'s and `cows`' under the architect's split; order.md proposes nothing that touches it |
| LN211 | not mine | puns are T2's and `cows`' |
| LN212 | taken | section 7 (the makers' reasons for caps and order), the D2 reason column, Q-order-4 and Q-order-8 |
| LN213 | taken | the boiler kept hot is read as overload (section 5, Q-order-11); the damned are `rails`' |
| LN214 | taken | play-or-install stands in Q-order-1 and Q-order-13 |
| LN215 | taken | the order rules of D2 and section 2.1; Q-order-1 and Q-order-2 |
| LN216 | taken | section 4 (makers, spenders, payers, shortest chains, shares); Q-order-6, Q-order-7, Q-order-12 |
| LN217 | taken | section 3 (D2k, one row each kind); Q-order-3, Q-order-4, Q-order-5, Q-order-12 |
| LN218 | not mine | `growth`'s |
| LN219 | taken | Q-order-5 (a stolen carriage as a loss) and Q-order-9; foes on the train are `rails`' |
| LN220 | taken | Q-order-9 reads the bosses only as foes that answer a self-playing train; the bosses are `rails`' and `underworld`'s |
| LN221 | not mine | `look`'s |
| LN222 | taken | Q-order-14 (the drawn train shows which carriage fires next) |
| LN223 | taken | section 6 (D2p) and Q-order-8 |
| LN224 | taken | sections 5 and 6; Q-order-2, Q-order-10, Q-order-11 |
| LN225 | not mine | the owner's verdict at T0 |

## Decisions

- **Shares counted by text search over each wiki's data**, with the words searched and the population named (Balatro's
  150 infoboxes, Super Auto Pets' Turtle rows, The Bazaar's item table, Luck be a Landlord's symbol module). Alternative:
  sort every piece by hand, as `reference-mechanic-share.md` did. Overrule: a recount by reading in a later round.
- **Factorio as the machine outside card games**, not a Zachtronics game: it is built while it runs, and its wiki states
  how overload shows. Overrule: add a Zachtronics row.
- **Vampire Survivors added as a ninth D2 row**: it is on `order`'s list of works and its weapons fire by themselves.
- **Mechanic rows for works other units hold** (Slay the Spire's orbs, Cobalt Core's Heat, Dicey Dungeons' Robot), with no
  name rows, by shape B. Overrule: the join moves them.
- **`the bazaar` as a match string**: the title, though it may flag the plain phrase. Overrule: drop it to a row checked by
  eye.
- **Super Auto Pets' Cow as a row checked by eye** (`match` empty): `cow` is the owner's own word.

## Done and open

**Done:** read the brief, the contract and the reads-first files; read nine systems from their wikis, data modules, patch
notes, Steam statistics and discussions; counted four pools; wrote order.md and order.json; tags.py and belongs lint pass.

**Open:**
- The makers' reasons for slot caps (Slay the Spire, Balatro, Super Auto Pets, Hearthstone Battlegrounds) were not
  found; the browser route was not tried.
- No rarity population for Super Auto Pets, The Bazaar or Hearthstone Battlegrounds builds; none publishes statistics read
  here.
