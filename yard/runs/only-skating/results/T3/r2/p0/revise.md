# T3 r2 p0 revise: the mechanic, revised

Stage T3 (mechanic) of `only-skating`, round r2, the revision. Written 2026-12-13.

The mechanic is the page `docs/yard/only-skating/mechanic/synthesis.md` in the gameplay lane ("the page"; section
numbers are its own). It is revised in place against the stage's verdict (`run/verdicts/T3.json`), the referee's
table (`run/results/T3/r1/p0/referee.md`) and late notes LN316 to LN327. Nothing else in the lane was written. No
code, harness path or draft was changed. One ask was filed, `T3-cans`. Nothing was committed.

## In brief

- **The gate's first part is mended on the page.** The offer lists Walk on and is ordered by a stated weighing, so a
  measuring player can leave it (G1). No member is used for what it does not carry (G2).
- **The owner's 720 did not move.** A bar that rises with each let-off was measured and is a fork's other arm.
- **The cruise was the gifts' size, not the let-off's rule.** One Speed or Nerve, free, won 101 and 105 runs of 200
  where refusing won 11. The five gifts are now each about a strong board part.
- **A debt costs something between bosses:** breath. While she owes, a turn of theirs that takes health costs her a
  card next turn.
- **The foes' unseen growth is gone,** and both waiters still pay.
- **The offer is the owner's (LN317 to LN325):** refusable, any number of the gifts shown, weighed by the measuring
  player. Given unasked was measured and is not built.
- **Every reading of round 1 was taken again** on the same seeds beside its old number, with the party table, the
  offer of one and two, *Owe It* on gifts and the spot's switch played.
- **The worst thing left open:** in the probe one route carries the runs. A deck that never holds five half turns
  wins 1 run in 130.

## The change list

No owner's number moved, so no row of `run/changes.tsv` is owed (LN264). The 720 is four half turns, as given, with
its dated comment; it lets the oldest debt go whenever she owes, as in round 1.

| Finding | What changed on the page | Why | Where |
|---|---|---|---|
| G1 (worst 3); LN321 to LN324, LN326, LN327 | `debt.hub.menu` lists **Walk on** beside the gifts and lists first what the module's own weighing answers; the weighing is written out in health; a tuning switch gives the always and never arms | the run policy, the lookahead and the gate's probe take what a hub lists, which was every gift | 2.5, 11.2, promise 29 |
| LN317 | either, both or neither of the two gifts at a Rest | the owner's row | 2.5 |
| LN318 to LN320, LN322 | three offer arms measured on the same seeds; given unasked is not built | the weighing player refuses more than half its offers in every act | 15.1 |
| LN325, LN327 | each growth system says how it is reached; a Stash shows two parts and she takes one | nothing mostly upside is take-or-leave | 6, 10 |
| G2 (worst 2) | no `forecast` member (the landing's number is `observe`'s and `endTurnPlan(...).mech`'s); `endTurn.cards` returns none; `landed` and `spun` are two events of one number; a debt opened at a boss brings its Bailiff as it is opened | each member is used for what it carries; promise 17 no longer rests on `cleared` alone | 11.1, 11.2, promises 3, 14 |
| T1 (LN296) | the five gifts resized; fork `gift-size` holds both arms | 15.2: Speed and Nerve were the run | 2.5, 7, 15.1 |
| T2 | breath; a Bailiff at two thirds the size; fork `breath`, whose other arm is a Bailiff at every hard fight | a counting player never bails, so a debt landed only at a boss | 2.5, 15.3 |
| T3 | riding read by deck; fork `ride-pays` | the starter asks land-or-ride in one fight in five | 15.6 |
| T4 | the stash shows one wrapped gift and a Rest two, drawn at random and played so; *Plinth Bearings* cut; Grip is no longer a part with a debt | which gift was never a choice in round 1's probe | 2.5, 8, 15.2 |
| T5 | the party table, *Owe It* on gifts held, the offer and the spot's switch played, then kept | they were decided on paper | 4.1, 15.4, 15.5 |
| T6 | cans: a rule (2.7) and ask `T3-cans`; the stash is the story's; the map is the story's rows, 6 and 10 crossed by every road; what Act 2's home must keep of her board | the story's built things had no place | 2.7, 10 |
| T7 | every act of a boss takes health or brings someone in; each boss grows by an act that shows its number | the Pay Wagon took no health on three acts of five | 4.1 |
| T8 | the foes' growth of 1 an act is gone; Hold spent is the declared count `held` | a count no screen showed, doing Ridden's job | 3, 4, 13.6, promise 30 |
| T9 | the Bargain's late decision; plain is no kind; *Bell-Metal Bearings* turns the second spin trick; *Indy* is *Tail Grab*; the probe repeats exactly; the L62 notes on *Owe It* and on Air | small things | 2.2, 5, 7, 8, 15.0 |

The page now holds 30 promises (28 to 30 are new; 14 and 15 reworded), 10 forks (three new: `gift-size`, `breath`,
`ride-pays`), 12 board parts and the same 31 cards.

## The gate, part by part

No check is registered for T3; the session judges by hand against the gate's words in `yard/harness/graph.ts`.

| Part of the gate's words | What was done | Where |
|---|---|---|
| The module's contract fits | **G1:** the offer is a `hub` menu with Walk on as a listed act, ordered by the module's weighing (worth of the gift over the fights it works in, against its Bailiff and breath), so "the first listed until none" plays the weighing, "one while any is listed" ends at Walk on, and the probe that takes each act ends every offer. A person's screen does not show the order. Ask `T3-hub-refuse` stays open for a policy that weighs by itself; the page says what T4 builds until then. **G2:** no `forecast`; `cards` empty for every payload; two events of one number each; a debt opened after the room's last hold brings its Bailiff as it is opened. The rest fits as the referee read it | Page 2.5, 11.1 to 11.4 |
| Three or more growth systems | Four, unchanged, each now with how it is reached | Page 6; 13.1 |
| The risk module writes none of the defining module's state | Unchanged: `debt`'s `writes` names `debt`. New this round and inside it: breath is `debt`'s own `draw`, read from her health; Speed is `debt`'s `energy`, reading whether the line came through; Air and Grip are read by `line`; *Owe It*'s number is `line`'s. The one place a bill touches a riding line (Air's Bailiff arriving late in a boss fight) is named, with its test | Page 5; 11.2; promise 18 |

## The numbers, beside the last round's

The simulation is round 1's, with a switch for each rule touched (`sim7.py` in this seat's scratch folder; `R2=on` is
the decided rule set). 200 runs an arm, dev / confirm seeds, the same seeds every arm, one worker slot a job.

Three faults of round 1's simulation were found and mended, and each moved its numbers: the Cook's cleaver had no
effect; the probe's pack was not the page's; the player priced a debt at 6 health where a Bailiff took 17. A fourth
made it unrepeatable (a set's order), and is fixed. So round 1's shape was run again on this round's fights, and
that row is the fair comparison.

| Reading | Round 1's page | Round 1's shape on this round's fights | Decided |
|---|---|---|---|
| Runs won: judged / never / take all (dev) | 29 / 11 / 19 | 22 / 11 / 10 | 26 / 14 / 10 |
| The same, confirm seeds | 34 / 11 / 20 | 31 / 18 / 20 | 31 / 18 / 12 |
| Runs that let a debt go in Act 1: won | 16 of 24 / 24 of 25 | 13 of 24 / 21 of 31 | 12 of 19 / 15 of 26 |
| The other runs: won | 13 of 176 / 10 of 175 | 9 of 176 / 10 of 169 | 14 of 181 / 16 of 174 |
| Their plain fights, health lost in Act 1 then Act 2 | 3.8, 2.7 / 3.9, 3.0 | 4.4, 3.9 / 3.6, 2.5 | 5.4, 5.3 / 5.2, 4.6 |
| Offers refused by the judging player | 50% / 50% | 52% / 50% | 76% / 74%; by act 77%, 72% to 77%, 57% to 59% |
| Bailiffs outside a boss / at one | 2 and 7 / 323 and 330 | 4 and 5 / 413 and 426 | 4 and 0 / 291 and 315 |
| Turns she owed outside a boss, and Winded after | none | none | 2,818 and 2,518; a fifth of them |
| Health a Bailiff takes | 17 | 17 and 16 | 8 |
| Routes with partners: Long Line, 720, Quick Line, Bargain, Held Line (dev) | 4.31, 3.22, 2.79, 6.34, 1.26 | | 4.14, 3.43, 3.02, 4.30, 2.33 |
| The same, confirm | 3.52, 3.41, 2.35, 6.36, 1.52 | | 3.92, 3.47, 2.50, 3.19, 2.30 |
| Share of turn ends that ride, whole runs | 12% | 11% to 12% | 14% |
| Waiters, health a waited turn, plain and hard cells | 4.6 to 11.4 (with the growth) | | 2.8 to 9.1 (without it) |
| Waiters at the Pay Wagon, the Cook, the lord (cover / build) | 3.3, 1.0, 0.0 / 2.3, 0.1, 0.0 | | 5.5, 1.6, 0.0 / 3.1, 0.9, 0.0 |
| Parties that change the end of the turn | not read on the page's table | | 5 of 15 on a fifth of turns, both pools; 4 under a tenth |

The fork arms, all on the decided fights (judged / never / take all, dev then confirm; these five are judged by the
round's first rule, one gift only with five half turns in the deck):

| Arm | Dev | Confirm | What it says |
|---|---|---|---|
| Decided | 28 / 14 / 13 | 29 / 18 / 20 | |
| Round 1's gifts in place of the resized | 40 / 14 / 21 | 41 / 18 / 20 | Act 1 let-off runs win 11 of 15 and 16 of 23, and their plain fights get 1.3 and 0.5 cheaper |
| Round 1's gifts and Bailiff with a bar that rises a half turn each let-off | 11 / 6 / 2 | 20 / 12 / 5 | taking is no better than refusing was; the debts a fight opens become unpayable |
| A Bailiff at round 1's size | 24 / 13 / 10 | 22 / 18 / 14 | with smaller gifts he costs more than they give |
| No breath | 28 / 13 / 14 | 31 / 18 / 20 | breath costs the taker little; she is hit on 38% and 36% of owed turns without it, 31% and 30% with |
| A Bailiff at every hard fight | 15 / 14 / 13 | 21 / 18 / 16 | 112 and 140 Bailiffs land between bosses, and taking is then no better than refusing |
| The foes' unseen growth kept | 13 / 6 / 10 | 15 / 10 / 14 | the fights are too hard to read, which is why round 1's were |

LN320's three offer arms, decided rules, the weighing player (dev / confirm): one gift or none 28 / 32; any number
shown 26 / 31, both taken 19 and 24 times; a gift given unasked at every offer 13 / 17, with 173 and 169 runs lost
in Act 1.

## LN315's five readings, on the decided rules

The same fights and seeds for every arm; the searching player first shown to make its plain plays (every killing
landing taken, 3,231 of 3,231 and 3,269 of 3,269; Wind Up before its spin 22 of 24 and 48 of 49).

1. **How often a run lands the trick that lets a debt go, and in which act.** 52 and 61 runs of 200. The first is in
   Act 1 in 19 and 26, Act 2 in 28 and 25, Act 3 in 5 and 10.
2. **The share that takes the power, and what it wins.** The weighing player takes a gift in 136 and 140 runs of
   200, and those win 25 and 30. It wins 26 and 31 in all; refusing wins 14 and 18; taking everything shown wins 10
   and 12 and loses 188 and 188 in Act 1.
3. **What a debt costs when it lands, against what the power gave.** A Bailiff takes about 8 health and takes the
   gift back for 116 of 257 gifts and 118 of 282; she is Winded on a fifth of the turns she owes. A gift saves 4 to
   8 health a fight while it works.
4. **Whether a route, once online, is a cruise or counts what a deck starts with.** Smaller, not gone: an Act 1
   let-off run wins 3 in 5, and its Act 2 plain fights cost 0.1 and 0.6 less than its Act 1's (0.5 and 1.1 less in
   round 1's shape), where the rest pay 2.7 more. No reader counts a starter card (promise 5).
5. **How many parties' fights differ in what they ask.** Five of fifteen on a fifth of turns or more, on both pools:
   the Sisters, the Unbending, the Greedyguts, the Teeming, the Mummers. Four ask almost nothing: the Attendants, the
   Licensed, the Forewarned, the Bailiffs. Every party but the Owing differs in the health it takes.

## For the bible and the story (not this lane's to write)

- The story's Stash stop reads "a board part, taken or left". By LN325 the page shows two and she takes one. The
  bible's line wants the same.
- Act 2's home breaks her board (LN283, A4's). The page says what the mend keeps: every crack she owes and every
  part she holds.
- The Cook's cleaver "with the gods' gift in it" now has its rule: it is 4 more each swing.

## Late notes

38 rows, as the file stood at my last read, after this report was written.

| Row | Status | How, or why not |
|---|---|---|
| LN257 | not mine | T0's: the game exists |
| LN258 | taken | every verb of the turn is skating's; unchanged from round 1 |
| LN259 | taken | the Levy, the Licensed and the Pay Wagon take coin, and every act of the wagon now also hits (page 4.1) |
| LN260 | taken | the Greedyguts grab and bite; the Cook's pot and cleaver (4.1) |
| LN261 | taken | the Attendants rope and close the spot; the lord's floor, sand and line (4.1) |
| LN262 | taken | chosen and refusable, given first, breath while she owes, a Bailiff at the boss; taking everything is the worst way to play (2.5, 15.1) |
| LN263 | taken | a 720 lets the oldest debt go, as built in round 1; a bar that rises was measured and is not built (2.3, 15.1) |
| LN264 | taken | four half turns and the owner's line as given, with the dated comment; no number moved |
| LN265 | not mine | a verdict; no rule of the mechanic |
| LN266 | taken | no name, character or design of the theme's setting is on the page |
| LN267 | not mine | the style's finish |
| LN268 | not mine | no screen's words are written here |
| LN269 | taken | each party is its trope under the story's name, and its act was played (4.1, 15.5) |
| LN270 | taken | the collector is Lord Alabaster |
| LN271 | not mine | a style candidate |
| LN272 | not mine | a style candidate |
| LN273 | taken | fifteen parties, each played against a matched neutral foe; five of fifteen ask a different end of the turn (15.5) |
| LN274 | taken | parties are read as roles and wants under the game's own names |
| LN281 | not mine | a picture |
| LN282 | taken | the stash on the page is the story's (two things, one taken, and one wrapped gift), so there is no third telling; the boss is named only "the Cook" |
| LN283 | not mine | A4's; the page says what the mend must keep (10) |
| LN314 | not mine | the style's open findings |
| LN315 | taken | the five readings, on the same fights and seeds every arm, on a player shown to play its plain plays (above; page 15) |
| LN316 | taken | T1, T2, T4 to T6 and T8 each have a row in the change list; LN296 is read on the decided rules and written on the page (7, 15.1) |
| LN317 | taken | either, both or neither at a Rest; played (2.5, 15.1) |
| LN318 | taken | measured as the third offer arm and not built (15.1) |
| LN319 | taken | its test applied: the searching player refuses more than half its offers in every act, so nothing is given unasked |
| LN320 | taken | the three arms on the same seeds, each with runs won, breath and the cruise reading (15.1, 15.3) |
| LN321 | taken | the offer stays one she may leave |
| LN322 | taken | the share refused is 77%, 72% to 77% and 57% to 59% by act; the weighing is written (2.5) |
| LN323 | taken | the measuring player weighs; the round's first rule, which refused 95% in Act 1, was replaced |
| LN326 | taken | Walk on is a listed act and the menu is ordered by the weighing, with a test (promise 29); ask `T3-hub-refuse` stays open for the policy itself |
| LN324 | taken | taking everything shown wins 10 and 12 of 200, the worst arm |
| LN325 | taken | page 6 says for each growth system whether it stands behind a hard fight or is picked from a couple shown |
| LN327 | taken | the same, and the page's own rule for a measuring player until the ask is answered |
| LN329 | not mine | T7's: the 3D stage |
| LN331 | not mine | T7's: the 3D stage's beats |
| LN343 | not mine | T7's: the 3D stage's checkout |

## Decisions made where the owner might have been asked

| Choice | The alternative | Evidence | To overrule |
|---|---|---|---|
| The five gifts are resized to about a strong part each | keep round 1's gifts and make the let-off rarer | round 1's Speed or Nerve alone, free: 101 and 105 runs of 200 against 11; resized: 15 to 37. With round 1's gifts an Act 1 let-off run's plain fights get 0.5 to 1.3 cheaper | fork `gift-size`'s other arm |
| The 720 stays flat: every let-off asks a 720 | each let-off asks a half turn more | with the rising bar judging wins no more than refusing at either gift size | the same fork |
| Breath is what a debt costs between bosses | a Bailiff at every hard fight | the hard-fight arm reads 15 and 21 against never's 14 and 18 | fork `breath` |
| A Bailiff is two thirds of round 1's | round 1's size | at round 1's size judging reads 24 and 22 against never's 13 and 18 | the tuning's Bailiff numbers |
| The foes' growth is taken out | show it as a count with its sentence | both waiters still pay in every plain and hard cell; it did Ridden's job | name the count, and read the waiters again |
| The measuring player's rule is a weighing inside `hub.menu`, with Walk on a listed act | rest on ask `T3-hub-refuse` alone | LN326 and LN327 ask for the page's own rule until the ask is answered | `debt.offer`; answer the ask |
| Given unasked is not built | give the stash's gift unasked | LN322: only if a searching player takes nearly every time; it refuses 57% to 77% | build the arm; it reads 13 and 17 |
| *Bell-Metal Bearings* turns the second spin trick | the first | on the first it doubled 720s a run and lifted wins by half | the part's words |
| *Plinth Bearings* is cut | keep it beside Air | it was Air with no debt | add it back |
| Cans are a rule and an ask, and not in T4's first build | cut cans from the story | the story sells, pays and counts them; core has no carried one-use thing | decline `T3-cans`; the bible then drops cans |
| A Stash shows two parts and she takes one | the story's "taken or left" | LN325 | the story's line |
| The party table is kept as played | sharpen the four thin parties now | the thin asks bite a riding line, and riding is one turn end in seven; fork `ride-pays` is the cause to test first | a second act for each |
| Riding is left to pay nothing by itself | Speed's rule made the game's | a base rule, and not asked by a finding; a deck holding Speed rides on 25% to 36% of turn ends | fork `ride-pays`'s other arm |
| *Indy* is renamed *Tail Grab* | leave it for A3 | the research ties the name to a company | A3 names the pool |
| The readings are taken at the page's foe health with no growth | cut foe health to read | the growth was the hardness; without it Act 1 is lost by 10 runs of 200 | `RAMP=on` in the probe |

Readings the referee listed for the owner, still built as round 1 read them: a bail loses the whole line (L62); a
720 lets a debt go whenever she owes (LN263); a 720 is four half turns in the line as it lands, over cards and
turns (LN264); a gift not let off is a loan, never a lasting loss (LN262); counts that go up are not a clock (L75);
debts are a third core mechanic (LN177). The sixth, the offer at the stash, is the story's now. One new one: a
gift is off while its Bailiff stands, so Air's Bailiff arriving on a later turn of a boss fight costs a riding line
one half turn (page 5).

## Done

- Revised the page in place; filed ask `T3-cans`; wrote this report and the notes.
- Ran the simulation again on what changed: whole runs at 200 an arm for every arm named above, the party table on
  both pools, each gift by deck, riding by deck, the routes three ways on both pools, the three players and both
  waiters, five parts, and the example fight (seed 3038).
- Files: this seat's scratch folder (`pnpm yard stage scratch T3 --game only-skating --round r2 --part p0 --seat
  revise`): `sim7.py`, `r2.py`, `parties.py`, `giftfit.py`, `ridedeck.py`, `example5.py`, `run.sh`, `lease1.sh`,
  `final.sh`, `out/`.

## Open, worst first

1. One route carries the probe's runs: a deck that never holds five half turns wins 1 run in 130 (page 15.8).
2. A let-off in Act 1 still marks the run: 3 wins in 5 (fork `gift-size`).
3. Five parties of fifteen ask a different end of the turn, and four ask almost none (fork `ride-pays`).
4. Random hands with a spin card clear the growth line 9 times of 48 on dev seeds, just under
   `bold.spike-proved`'s share.
5. Nerve is over half of the gifts the weighing player takes.
6. The Held Line is under `routes.line` (2.33 and 2.30); the Quick Line sits on it on confirm seeds (2.50).
7. *Marble Bearings* and the built *Bell-Metal Bearings* do not pay yet.
8. The Cook and the lord do not make a waiter pay.
9. The measuring player's weighing is the module's until ask `T3-hub-refuse` is answered.
10. Cans wait on ask `T3-cans`.
11. Debts are under LN177's floor in the sample pack.
12. The probes are on draft-3's fights, seeds and road (ask `T3-fixture`).

## Left

- Cans, the Stash's pick of two, *Hook Bearings*, *Everybody Falls* and *Scout the Spot*'s second use were not
  simulated apart.
- How often a run drafts *Owe It* was not counted; the Bargain's reader is read in stress fights only.
- The fork arms other than the offer's were judged by the round's first rule, not the weighing.
- The weighing's numbers were set on these fights; T4 sizes them again by the refusing share.
- The L76 exploit (holding a won fight open for a 720 hand) was read in round 1 and not again.
- The probe's road is twelve stops, two more than the story's rows.
- The `energy` member, the modules and the plan are T4's.
