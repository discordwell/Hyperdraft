# T3 r2 p0, looker-rules: Pelagic's mechanic held to the rules and the owner's rows

Seat `looker-rules` of the mechanic stage for `pelagic`, round 2 (look-fix), 2026-12-19. The object read is
`docs/yard/pelagic/mechanic/synthesis.md` in the gameplay lane, with the parts of `draft-2.md` it keeps (sections 9
and 11). Lens: does it do what the rules and the owner's rows say. Nothing was written in the lane. Outputs are in this
seat's scratch folder (`pnpm yard stage scratch T3 --game pelagic --round r2 --part p0 --seat looker-rules`).

**The result.** 22 findings for the fixer: one at worst 3, eighteen at worst 2, three at worst 1. Six are against the
gate's own words: five where the contract does not fit, and one where the L62 guard can be broken. The other sixteen
are places where the decided text goes against an owner row it carries. Several of these the r1 referee had already
named as tuning for later stages. They are raised again because the document's own text still contradicts the row,
and the mend is in this document.

## What was read and run

| What | Where | Result |
|---|---|---|
| The synthesis, whole; draft-2 sections 9 and 11 (kept by it) | `docs/yard/pelagic/mechanic/` | the object of this look |
| The contract, in code | `yard/packages/core/src/mechanic.ts`, `engine/damage.ts`, `engine/turn.ts`, `engine/triggers.ts`, `engine/statuses.ts`, `engine/encounter.ts`, `engine/waves.ts` | the facts behind R2 to R7 |
| The research's button tool on the example deck's 11 spells: `python3 -B docs/yard/pelagic/research/mana/table.py answer docs/yard/pelagic/research/mana/tables.json --demand "1b a 2*3 1 1*2 a 1b 1b"` | scratch `button-example.txt` | "7 sources: 4 of one colour, 3 of another, for a curve of 1.5"; Drift's two-drop on curve 89.0% (aim 91%) |
| The r1 synthesis seat's button (`sim/sim.mjs`, `button()`) | r1 synthesis scratch | every colour is given its whole need, so `short` is always empty |
| The r1 referee's saved probe outputs (`sim/out/probe-AED-asplayed.txt`, `probe-F.txt`) | r1 referee scratch | read, not re-run |
| The pool's 55 card, keepsake and source names against Magic's titles (`docs/yard/pelagic/research/titles/magic-cards.json`, 34,015 titles, spaces, punctuation and colour/color ignored) | printed | no name matches a Magic card. This closes the document's open item 10 |
| The example fight (section 9), turn by turn, against the rules of 3.2 to 3.4 | by hand | consistent: mana, draws, the bill, eating, Bold, the hunter's cycle, the fall and Maren's health all add up |

## The gate, part by part

The gate's words are T3's `gate` in `yard/harness/graph.ts`. No check is registered, so the session reads it by hand.

| Part | What holds | What does not | Where |
|---|---|---|---|
| The module's contract fits (6.1; `docs/yard/harness/X4-contract.md`) | Two modules, each member named. The turn's order is the contract's. `ink`'s halving fits `runBeforeBlock`, which passes each module the amount still passing. The hand's limit (r1's G1) now sits on members that do it | `secondWay` is never declared (R2). The counts' claims use moves, sources, an `on` and an `empties` the contract does not have (R3). A laid source's card has no place (R4). The kept hand's static has no carrier (R5) | section 6, 6.1, 6.2, 14.4 |
| Three or more growth systems (L9) | Six: sources, the floor, grown, the deck, practice, keepsakes. Three of them are across the run | none | section 7, 14.1 |
| The risk module writes none of the defining module's state (L62) | `ink` declares `["ink"]` and names no member of `fall` | The bill lands as a hit while `ink`'s turnStart runs. That hit runs `fall`'s `beforeBlock` inside the guard that compares `fall`'s state, and the document lets that `beforeBlock` write (R6). A hunter killed by Black Water, which is `ink`'s card, leaves the kin standing with no member that makes them flee (R7) | 5, 6.2 |

## The round's two triggers

- The routes claims are read with the simulation's own shape. The harness's measure cannot read Pelagic until asks
  `T3-stress-hunter`, `T3-routes-board-growth` and `T3-wait-first-strike` are built. LN2066 (placed at T4) makes these
  three the maintainer's, built on the trunk before T5 reads them. Nothing at T3 waits on them. Listed under open.
- Ask `T3-hand-kept` is now `declined` in `run/asks.jsonl`, and LN2066 says so. That trigger is closed.

## Findings

Each finding names the row it fails, the place in the document, and how to see it again.

**R1. The last boss is the easiest fight of the run (LN74).** Worst 3.
- The document: Carmine's fight opens with 20 in the fall (section 12). Maren's side eats at step 6a of every round,
  and the hunt eats at 6f (3.2). The kit stands on her side when the fight opens (section 12; draft-2 11.4).
- Seen: in the r1 referee's `probe-F.txt` Carmine is won 99.5% with the whale and the crowd, on the dev and confirm
  pools. In `probe-AED-asplayed.txt`, 43 of 43 and 37 of 37 runs that reached him won, in about 7 turns. He costs 22.7
  health, against 34.4 for Broadbill and 33.1 for Glim. With the whale at 0 he is won 19.0%. The whale's food goes to
  Maren's side: 19.4 bites to the hunt's 7.9.
- Why it fails LN74: the row asks a last boss to threaten the player on his own turns. A boss won 199 times in 200 does
  not. The cause is in this document's rules: the order of eating, the whale's number, and a kit that is ready on turn 1.

**R2. `secondWay` is not declared (the gate's first part; DESIGN 6.1 and its T3 row).** Worst 2.
- `secondWay` is a required member of every module (`mechanic.ts` line 212). DESIGN's T3 row asks the document to say
  "whether the mechanic alone can finish an encounter". No section of the synthesis names it.
- Why it matters: `engine/waves.ts` line 158 ends an elite or boss fight at once only when `secondWay` is false. When
  it is true, the fight's last wave is brought back, up to 40 times. The document's own words invite the wrong value:
  Maren's Bite "ends a fight that nothing else can" (3.4). Pelagic's fight ends when the hunter falls, so it is `false`
  for both modules. It must be written so.

**R3. The counts' claims do not fit the contract (14.4, 6.1, 6.2; `mechanic.ts` CountDef and CountMove).** Worst 2.
- `keeps` in the contract means "it keeps a foe in; taken away, the foe leaves". The document uses it three times for
  something else:
  - Mana: "`keeps` at card: taken away, nothing is cast". That is `play`.
  - Inks: "`keeps` at the foes' turn (strikes halved)". That is `guards`.
  - Grown: "`keeps` ... at the foes' turn (its guard)". That is `guards`.
- `foes` is given as a source in "Raised by" and "Lowered by" for the fall and for Grown. A `CountSource` is only
  `card` or `turn`.
- Grown is "on each body", followers included. `CountDef.on` is `fight` or `foe`, and followers are not foes.
- `empties` "at the fight's end" (6.1, 6.2) is not a value. The only value is `turn-end`. A count that empties at the
  fight's end leaves the member out.
- How to see it: put 14.4's claims beside `mechanic.ts` lines 456 to 535. The counts reading (`sim counts.ts`) holds a
  claim that play never shows as a contradiction. Built as written, these claims would be read as false.

**R4. A laid source's card has no place (6, 6.1 `standing`).** Worst 2.
- The document makes sources `fall`'s state. It says a follower's card is `standing` in the exhausted pile. It does not
  say where a laid source's card goes, and `standing` lists each follower's card only.
- How it breaks either way:
  - If the card goes to the spent pile, then an empty deck "takes the spent pile, shuffled" (3.2 step 2). Sources still
    on the floor are then dealt again and laid again. The 19-card deck of section 9 runs out in about thirteen turns.
  - If the card goes to the exhausted pile without being `standing`, the screen counts the floor's sources as
    exhausted. That is the fault ask HH's `standing` was made for.
- Draft-codex had `standing` hold the ids of live sources and followers. The synthesis dropped the sources.

**R5. The kept hand's static has no carrier (6, "Where things live").** Worst 2.
- The document keeps the hand with "the static `endOfTurnKeep` with `which: "all"` and `to: "hand"`".
- Core reads a static only from a relic the run holds, or a Habit card in play (`engine/triggers.ts` `forEachPassive`,
  lines 149 to 152). Without one, `engine/turn.ts` discards the hand after the modules' turn end, as Slay the Spire
  does. That is the turn LN2057a rules out.
- The document must name the carrier, for example a relic every run starts with. It must also say whether that relic
  shows as a keepsake and whether it counts in 14.5's keepsake count.
- The fixer's test (`yard/games/pelagic/test/mechanic.test.ts`) never sets the static, so it does not cover this.

**R6. Ink's bill runs `fall`'s `beforeBlock` inside the L62 guard, and the document lets that member write (5, 6.1, 6.2, 8.4).** Worst 2.
- How the code runs it:
  - The bill is "a hit on Maren flagged `ink`", landed in `ink`'s `hooks.turnStart`.
  - `dealHit` on the player runs every module's `beforeBlock`, `fall`'s first (`engine/damage.ts` line 110,
    `mechanic.ts` lines 711 to 722).
  - `guardedAt` compares `fall`'s state before and after the whole of `ink`'s turnStart (`mechanic.ts` lines 606 to 613).
    So any write `fall`'s `beforeBlock` makes there throws `L62: the risk module ink wrote the defining module fall's
    state`, in the middle of a fight.
- The document's `fall.beforeBlock` writes: it routes damage to guards and "Jet Away stops one hit". 6.4 item 3 adds
  that `fall` "reconciles the dead at each member call that writes".
- Jet Away's own words fail either way. The card says "Stop the next hit on Maren this turn", and 8.4 lists Away as
  "this turn".
  - If Away is a chassis status that ticks at the player's side end (`engine/statuses.ts` `decayStatuses`), it is gone
    before the hunt strikes, and the card does nothing.
  - If Away is `fall`'s state and lasts until `fall`'s turnStart, it is still set when `ink`'s turnStart lands the bill
    (`ink` starts first). `fall`'s `beforeBlock` then spends it on the bill, which throws L62.
- Two rules the bill leaves open:
  - **Don't get touched** ("no hit reaches Maren", section 12) does not say whether the bill, a hit, loses the deed.
  - **The refused ink** (5): the document does not say whether "an ink whose bill would take her to 0" is judged on her
    health now or after the hunt's turn. If it is judged now, the bill can still kill her after the hunt strikes.
- One mend: land the bill with core's `loseHp`, as Maren's Bite does. `loseHp` meets no module's `beforeBlock`. Then
  say Away lasts through the hunt's turn and ends before the next turn starts.

**R7. A hunter killed by `ink`'s card leaves its kin standing (3.2 step 7, promise 12, 6.2).** Worst 2.
- Black Water is `ink`'s `cardOp` ("`dealHit` on the hunter"). A hunter brought to 0 there is removed by core's
  `settle`, and no member of `fall` runs.
- A fight is won only when no enemy stands (`engine/waves.ts` line 145). So the kin stay: they block and act until
  the player kills each one. This goes against "the hunter at 0: the hunt breaks, the kin flee".
  The same happens to any card that deals damage to the hunter outside `fall`'s own path.
- The other two cards that read inks, Out of the Cloud and Long Jet, are `fall`'s. Moving Black Water to `fall` (it
  reads the Inked status like them) makes the kin flee at once.

**R8. The button is not the research's mathematics, and its example line is not what the research's tool prints (LN2006, LN2007, LN2023, LN2030; 11.2, section 9, promise 20).** Worst 2.
- The document's rule gives each colour "at least what its hardest card needs", so the count rises above the fit until
  every need is met. The research's rule (`docs/yard/pelagic/research/mana.md` 7.1) keeps the fit's count. When the
  needs exceed it, the research splits the count in proportion, and the short colour is named.
- The example deck's spells, run through `table.py answer`, print "7 sources: 4 of one colour, 3 of another, for a
  curve of 1.5", with Drift's spells on curve 89.0% against an aim of 91%. The document prints "8 sources: 4 Glow, 4
  Drift", and promise 20's test holds that line.
- As written, the document's rule can never print the "short" fact ("Heat is 2 short of casting Hot Plume ...").
  Every colour gets its need, and the r1 synthesis seat's `button()` returns `short` empty every time. So the line
  never shows what an even mix costs in the mana base, which LN2059a asks the button's line to show.
- The departure may be a good choice, but it must be stated and argued against the research. The example and promise
  20 must then print what the built rule prints.

**R9. Win in a crowd pays for lingering, in every fight (L76; section 12, draft-2 11.3).** Worst 2.
- The deed is won with "five followers or more at the win, read in every fight". The story pays it with "an extra card
  pick" (`docs/yard/pelagic/story/synthesis.md` 7.5).
- Followers stay, and the Bite holds Bold off for 2 health. So a player who could kill the hunter now gains a card pick
  by guarding and playing followers until five stand. L76: "Lingering in a fight earns nothing."
- LN2042 found the deed used once. The synthesis answered by reading it in every fight, which spreads the fault to
  every fight. The simulation paid no deed but "Bring everyone through" (r1 synthesis scratch, `run.mjs`), so this was
  never measured.

**R10. The deck foe's hunter grows on a turn count (L75; section 10).** Worst 2.
- "Its hunter strikes for 1, and 1 more every third turn". That is a rule that fires on an announced turn.
- Its mana that "rises one a turn to four" is a schedule by turn number too.
- F1 builds this arm behind a switch for T5 to play. It must ramp on what the player did, as Bold does.

**R11. The Pelican Eel pays for what every deck does (LN297; 8.1).** Worst 2.
- "Each bite your other followers eat gives +2/+2". Eating is the defining mechanic, so every deck eats, the starter
  too. The fall fills in any fight from deaths on either side.
- The document says so itself (8.1; 17 item 1). The r1 referee marked LN297 contradicted. F5's second arm (bites
  gulped while striking) still counts eating.
- A Gorge scaler must count something a deck goes out of its way to have: food that Maren's side made (Settle, Tend,
  Rich), as 17 item 1 proposes.

**R12. Two practised forms raise one number (LN530, LN2062d, promise 27; 11.6).** Worst 2.
- Jet Away: "It stops the next two hits": one hit becomes two.
- Lantern Shark: "The fry joins when two or more Shoal followers strike": three becomes two.
- Whisk's "Look at the top two" is close to the same: one card becomes two.
- Promise 27's own test, "a scan for a practised form that differs by one number only", fails on the first two.

**R13. Maren's Bite on a quiet turn is always taken, so Bold is a tax and not a choice (LN319, LN172; 3.4).** Worst 2.
- Seen in the r1 referee's `probe-AED-asplayed.txt`, section E: on the turns Bold would rise, the searching player
  bites on 98.8% (318 of 322) and 96.1% (296 of 308). Bold is met in 2.3% and 2.1% of fights.
- LN319: a thing a player would always accept is not put as a choice. LN172: a count a first-time player cannot
  explain after a run is a fault, and Bold is one he will almost never see.
- The rule needs a price that a strong player sometimes declines, such as a Bite whose price rises each time. Or the
  game takes the Bite by rule and the player deals with its cost.

**R14. The first ink is taken at no price (LN319, LN502, LN2059b; 5, section 13).** Worst 2.
- Seen in the same file: 93.8% of fights hold an ink, and the first is on turn 1 in 77% of them.
- The document names the reason: "a first ink on an empty floor costs a draw you could not have played" (section 13,
  kept unnamed). A push-your-luck choice whose price is nothing on turn 1 is no decision. The first ink is a thing
  always accepted, so LN319 says the game gives it.
- What a strong player decides should start at the second ink.

**R15. The plan names core mechanics the pool does not act on (LN177; 14.1).** Worst 2.
- 14.1 names four core mechanics: mana, the fall, "the hunt's nerve (Bold)", and the ink.
- No card or keepsake makes, reads or pays Bold. The ink has three cards that read it and three keepsakes, and no card
  makes it.
- `content.core-share` reads the share of the pool for each name in `plan.core`, so a plan written as 14.1 fails it by
  the plan's own naming. Name as core only what the pool acts on, or give Bold and the ink their cards.

**R16. One card manipulates the deck, so a second use cannot be better than the first (L26; F9, 8.1).** Worst 2.
- The pool's only look at the deck is Whisk's, and Whisk is a starter follower that looks once a fight. F9's built
  arm is "Whisk's look alone". The second look (Look Ahead or Pick Through) sits behind a switch.
- The game as built cannot do what L26 says: using deck manipulation twice is better than once (with DESIGN 6.3's
  default: a second use opens everything the first arranged). Both looks belong in the first pool, so F9 can be read.

**R17. The plan tells T4 to build 32 cards, against the slice of 56 the document sets, and no card joins Glow and Heat (LN2063a, LN2062a, LN2014; 11.4, 14.5, 14.7).** Worst 2.
- 11.4 sets the slice at 14 a colour, six bridges ("two a pair of colours") and eight of Maren's own: 56 cards.
- 14.5 says "The probe pack T4 writes is the pool the simulation played. The game's pool is A3's". 14.7 step 6 builds
  "the pool of 8.1", which is 32 cards. LN2063a asks T4 to build T3's number whole.
- 8.2 holds three bridges: Slime Eel (Glow and Drift), Hairy Crab (Drift and Heat), Long Jet (Heat and ink). None joins
  Glow and Heat. A Glow deck that turns to Heat, the colour every run turns to (11.1), has nothing made to join them.

**R18. Rule words without a term or a popout sentence (LN2011, LN2032, LN2039; section 13).** Worst 2.
- Missing from section 13:
  - the three colours of mana, Glow, Drift and Heat, and mana itself;
  - the orders strike, guard and wait (only Eat has a line);
  - Away (a status in 8.4);
  - the tier word "practised" (11.6);
  - the fry (named on three cards).
- Seventeen terms have a pointer ("section 3.2, step 3", "section 3.1") where the popout's sentence should be: the
  intent marks, the five intents, and follower, trick, source, kin, hunter, new, rested and spent pile.
- "Strike" and "Guard" are each both a hunt's intent and a follower's order, with one entry between them.
- The kinds "order", "intent marks", "intents" and "terms" are not the kit's (`status | keyword | symbol | term`).

**R19. The keepsake pool is not sized (LN340; 8.3, 11.4).** Worst 2.
- 11.4 sizes cards for the slice and the full game. No section sizes keepsakes.
- The pool is ten, and two from bosses. The r1 referee read a winning run holding 4.6 and 5.2 of the ten, and it is
  shown more than that (a Treasure shows three). A player can count on meeting most of them, which LN340 says a pool
  must not allow.
- Give the keepsake pool's size for the slice and the full game, with why, as 11.4 does for cards.

**R20. Unknowns: "an Unknown's pick of three" beside "None hands over a card" (LN2015; 11.3, section 12).** Worst 1.
- 11.3 lists an Unknown's pick of three among the offers that lean. Section 12 keeps draft-2 11.2, which says "None
  hands over a card".
- The story (7.5) gives the way that is meant: a card comes only for a card given up, or at the cleaners' price.
  Say that 11.3's member is that priced exchange and never a free pick. LN2066 also names "an Unknown's pick of cards"
  among the offers the weight reaches.

**R21. Numbers and rules the document leaves unsaid (LN540, LN541, LN77, LN88; 3, 11.5, 6.1).** Worst 1.
- Maren's health: 60 in section 9 and 80 in the runs (r1 synthesis scratch, `run.mjs`). It is never given as a rule.
- The floor's limit: `canPlay` refuses "a follower with the floor full", with no number. Kin have six. This limit
  sets Shoal's height (LN88).
- A boss's catch is "about 100", where LN540 asks a range.
- No prices for uncommon and rare cards or for keepsakes (11.5 gives a common and the clean-out).
- No starting catch, and no heal at the acts' seams. The simulation played 60 catch and nine tenths of her health.
- Who takes a card's mana when it is played, given `economy.energy` 0 (`chassis.ts` `hasEnergyPool`) and mana in
  `fall`'s state: `canPlay` refuses a cost, but no member is said to pay it.
- The means that lessens what a larger deck costs (LN77) is not named.

**R22. Power-ups that keep no place, and defence that pays twice, have no measure (LN139, LN141; 8.3, 11.6).** Worst 1.
- Hollow Stone (strikers and guards eat up to 2 as they act) lifts every follower a deck holds, the starter's too, and
  keeps no place. Lantern Shard doubles Shoal's bonus and keeps no place.
- Practised Sea Cucumber gulps as it guards, and practised Lanternfish guards and still counts as a Shoal striker.
  Hollow Stone's guards grow as they guard. Each turns defence into offence while the defence still protects.
- No promise or fork names a measure for any of them, and the simulation did not read them apart.

## Checked and holding

- LN2002: the fight is the deep sea's (hunts, the fall, three depths). LN2004: a starter of fourteen (11.1). LN2005: free basic sources
  (11.2). LN2008, LN2031: weights 3, 2, 1, never 0 (11.3). LN2013: each count many cards read has commons that make it
  (8.1). LN2028: 3.5's table, row by row. LN2041: Heat offered from Act 1, and about half of the referee's runs end
  with a Heat source. LN2043: one page an act, at most two Unknowns a page, so Act 3 draws two of three.
  LN2057: one sentence, and the fight asks no core change. LN2062b and LN538: seven cards in the shop against three in
  a reward, with its own lean. LN2062e and LN523: both classes built (11.2, 11.3). B1.4-risk-relics: Old Shell,
  Squirt, Blot. L21: Hollow Stone. L28: Comb of Light. L133, P1: nothing capped. LN154, LN180: the Bite, and the slow
  line is not safer (the referee's probe D). B5.14-office: services are stops.
- LN2003: the pool's titles clash with none of Magic's. The renamed table words are the owner's reading, raised in r1
  (reading 2), and not a finding here.

## Late notes

Read at the start (65 rows), at each append to `run/notes/T3-r2p0-looker-rules.md`, and before finishing (66 rows,
LN2001 to LN2066). LN2066 came after the brief. It is placed at T4, and it closes trigger 2 of this round. The result
lists every row.

## Done

- The mechanic held to the gate's three parts against the contract's code, and to every owner row the brief lists.
- The button checked against the research's tool, the pool's names against Magic's titles, and the example fight
  against the rules.
- 22 findings for the fixer, each with where it shows and how to see it again.
- No file written but this report and the notes.

## Open

- The routes claims (8.1, 15.3) are read with the simulation's shape. The harness's measures cannot read them until
  asks `T3-stress-hunter`, `T3-routes-board-growth` and `T3-wait-first-strike` are built. These are the maintainer's,
  built before T5 (LN2066).

## Left

- The simulation and the referee's probes were not run again. Their saved outputs were read.
- Drafts 1, 3, 4 and codex were not read whole.
- `yard/games/pelagic/test/mechanic.test.ts` was not run. It was read: it never sets the kept-hand static (R5).
- Slay the Spire's economy was not checked on its wiki.
- No measure of Hollow Stone, Lantern Shard or the practised forms was taken (R22).
