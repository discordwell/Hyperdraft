# T3 r3 p0 revise: the pen, with panic

Round 3 of beast's mechanic, a revise round. The work is LN32's and LN33's: the six findings of round 2's referee
(`run/results/T3/r2/p0/referee.md`), keeping the pen, its door, the cage as the only way out of a fight, the
hundred days as given, the dares and the map of section 10.6. The mechanic is in the gameplay lane of `beast`
(branch `yard/beast/T3`, uncommitted): `docs/yard/beast/mechanic/synthesis.md`, with its simulation in
`docs/yard/beast/mechanic/synthesis/`. Section numbers below are the document's; its section 25 is this round's
change list.

**In one paragraph.** One rule now keeps quiet scarce for every deck: **Fright past a thing's nerve is strain**
(panic). One rule for each route says what it gives that plain cards do not, and the routes are three. In fights
beside a plain deck of each route deck's own size, at Act 2's and Act 3's sizes and on both seed pools, the player
who plays every card loses with every deck, each route deck wins more fights and more bosses than the plain deck,
no one card lifts the starter far above the next, a held room earns less than the same room caught at once, and
a card that draws is worth more than a card that does nothing. One thing is not proved and is said plainly: at
twenty-four cards a plain deck is level with the route decks at Act 3's size as drafted.

## What changed

Rules (each with its switch in the pen's tuning and its reading the other way in 14.4):

- **Panic** (2.1, promise 24). A thing in the pen pushes with its strain and with every point of Fright past its
  nerve. So every card played after a thing has reached its nerve, and its noise, costs bars, for any deck.
- **What a thing takes of the prize, it does not push with** (2.4, promise 25). The pot's things come in below
  their nerve, so they never panic, and a prize as big as a thing's strain pens it with no bars.
- **The hand goes by count** (2.2, promise 22): half his deck every turn, the bigger half then the smaller. A card
  that draws adds to this hand and takes nothing from the next.
- **Nothing is paid for the days on a door or for a turn passing** (section 6, promise 19). The trophy for an
  act's first hundred-day cell is gone. The hundred and its lock are as given.
- **Three routes** (7.1, 7.4): the pot, the hundred days, Hype. The cards of a held door stay in the pool and are
  no route.

Numbers (drafts, as every number is):

- Six cards (section 3): Found You! 9, Steel Bars 10, Take Cover 9 (were 12, 13, 12); Read Me the Rules is quiet;
  A Week Goes By also gives Block 4; Day One Hundred reads the whole count (was a quarter); Crowd Barrier puts up
  twice his Hype (was his Hype).
- Sizes (10.5, 14.1): Act 1's things are 0.85 of round 2's; Act 2 is three times Act 1's and Act 3 four times
  (were half again and twice), with hits a quarter harder and half again.
- The map (10.6): Hard rooms from the story's row 7 at weight 16; the two bunk rooms worded Rest and Read.

The simulation: `sim.py` at these rules; `beside.py`, a pool runner under the worker lock's grant, with its specs
(`specs/beside.json`, `otherway.json`, `finds.json`, `draws.json`, `stall.json`); the result files of both seed
pools; the example fight. A route's deck is now the plain deck of seventeen with five finds swapped for the
route's three scalers and two adders (7.2), where round 2's were seven route cards.

## The five proofs LN32 asks for

Fights of the eight rooms at each act's size, each from full health, 320 fights and 40 bosses a deck; an act is
seven in order with health carried. Dev seeds, confirm in brackets. Round 2's column is that round's own reading,
on its sizes and its decks.

| What is asked | Round 2 | Round 3 | Where |
|---|---|---|---|
| The player who plays every card loses with any deck | Won 99.1% of Act 2's fights and 95.0% of Act 3's with the plain deck of seventeen | With the plain deck 5.9% (6.6%) and 2.8% (1.9%); with any of the five decks, aiming either way, 0% to 40.3%; 0 acts cleared of 800 | 7.2, 14.8 |
| Each route deck beats the plain deck of its size | Plain 100% and 40 bosses at both sizes; every route deck fewer | Fights won and bosses of 40. Act 2: plain 95.9% (95.3%) and 27 (25). Pot 99.7% (99.7%) and 39 (39). Days 99.7% (100%) and 39 (40). Hype 99.1% (99.4%) and 37 (38). Act 3: plain 91.6% (89.7%) and 13 (7). Pot 97.2% (97.5%) and 31 (32). Days 99.1% (98.1%) and 39 (38). Hype 94.4% (91.6%) and 22 (14). Acts of 20 at Act 2's size: plain 14 (15); 19 (18), 15 (19), 16 (16) | 7.2 |
| No one card lifts the starter far more than the next | Steel Bars 5.95 fights of 7, the next 4.45, a card that does nothing 1.55 | Fights won of 320 at Act 2's size: A Week Goes By 248 (240); Hold the Door 235 (233); A Prize Nobody Asked For 232 (231); Steel Bars 230 (232); Take Cover 230 (218); the starter 144 (151); a card that does nothing 145 (151) | 14.9 |
| A held room earns nothing by waiting | A trophy in 40 rooms of 40 | No pay reads days or turns. The held room clears 143 (136) plain rooms of 200 in about 32.3 turns, loses 16.8 (13.8) health where the search loses 6.3 (6.3), and its prize money is 4.49 (4.14) a room against 4.75 (4.62) | 14.10 |
| A card that draws is worth more than a card that does nothing | Read Me the Rules 11, 14, 13 acts of 20 against 18, 19, 19 | Fights won of 320 at Act 2's size, one, two, three copies: Read Me the Rules 201 (202), 246 (253), 298 (301); Tally 172 (182), 209 (208), 220 (226); cards that do nothing 145 (151), 142 (136), 150 (143). Health left after Act 1: 41.8 (40.1), 54.9 (53.9), 62.4 (61.8) against 26.2 (27), 26.8 (17.8), 26 (19.7) | 14.9 |

What stands against a clean reading, said here and in the document:

- **Decks of twenty-four** (7.2). At Act 3's size the plain deck wins 99.7% (100%) of fights, the pot 100% (100%), the days
  100% (100%), Hype 100% (100%). A plain deck that keeps finding is level with the routes: under a hand of half the deck,
  size is still most of a deck's power. Panic binds the careless player there (14.1% (14.4%) with plain) and not this.
  It is left to the sizes (A4, A6; fork 3's second axis) and to the owner's overrule of the hand.
- **The days deck is kindest to the careless player**: 24.7% (31.6%) of Act 2's fights, 36.6% (40.3%) with the better aim, and
  45.3% (46.9%) at twenty-four cards, since the lock forgives a panic. With the decks of seventeen that player
  clears no act; acts were not played with the decks of twenty-four.
- **Hype's margin over plain is the thinnest** at Act 3's size (94.4% (91.6%) and 22 (14) against 91.6% (89.7%) and 13 (7)).
- **Some single finds cost the starter acts** at Act 1's size where a card that does nothing costs none; the
  worst are Everybody Back In 9 (9) of 20, Found You! 10 (11) of 20, Room for One More 14 (11) of 20, where the starter clears 18 (17). Each is a card the simulation's
  player plays when it should keep it, or a draw it cannot plan around (14.9).
- The sizes and the route decks are not round 2's, so the two columns are two readings of one question.

## More than one answer, read before picking (LN32)

For what keeps quiet scarce, on dev seeds (14.4, 14.6; the probes are in my scratch folder, `out/`):

| Answer | Reading | Taken |
|---|---|---|
| A hand of five with unplayed cards kept (size is not volume) | On round 2's sizes the route decks fell to or under the starter: a find made the deck worse again (LN31) | no |
| Panic: all Fright past the nerve is strain | Plays-everything 85.9% with plain at Act 2's size without it, 5.9% (6.6%) with it; the search still wins with plain cards | **yes** |
| Panic from noise alone | Plays-everything 37.2% with plain and 75.9% with Hype at Act 2's size | no |
| Noise that reaches the held | Plain 78.1% and 2 bosses at Act 3's size, the days 95.3% and 28 and Hype 91.6% and 13: it taxes every held door, and parts no decks of twenty-four | no |
| A count's Fright that stops at the nerve | Plays-everything 66.2% with Hype at Act 2's size | no |
| The din (Loud past five a turn makes loose things hit harder) | Alone it does not bind; with panic it moves little and parts no decks of twenty-four | no |

For the pot: the leaf mended (it burst as often); a prize that waits for the bars (95% and 26 bosses at Act 3's
size); a prize that is not pushed with (97.2% (97.5%) and 31 (32); round 2's pot under panic 66.9% and 0). For a held room: the
referee's trophy for a lock past the bars, and no pay for days (14.10). For the starter under panic: his health
at 80, hits a tenth softer, panic from noise alone, and Act 1's things resized (11 acts of 20 on round 2's things,
18 (17) resized). For the full house: Squeeze In as written, by the strain held, and a chain by nerve.

## The gate, part by part

The gate's words are T3's in `yard/harness/graph.ts`; no check is registered, so this is for the session's
judgment by hand.

| Part | What was done | Where |
|---|---|---|
| The module's contract fits (6.1; `X4-contract.md`) | Round 2's fit stands, on the same six open asks of core. Round 3 adds nothing core lacks: panic and the prize's share are the pen's own count of what each thing pushes with, shown by `observe` and priced by `value`; the hand by count is the contract's `draw(es, s, chassis)`, reading the two piles' sizes and the turn's number, and it keeps no state; `run.close` pays the cells' squares and no trophy. `scales` gives a word to eleven cards and the plan counts eleven | 11.1, 11.4, section 20 |
| Three or more growth systems (L9) | Four, as before: the deck, Ruth's pages, trophies, the block. The block no longer pays a trophy for days; it pays prize money by the square of a cell's head count | section 6 |
| The risk module writes none of the defining module's state (L62) | Unchanged: `dare` keeps its own list, its bill is a hit and its pay is prize money; promise 18's test is T4's | 5, 11.2, 11.3 |

## The findings, one by one

| # | Finding | Done | Where |
|---|---|---|---|
| 1 | Plain cards outran every route; the price did not bind; one card stood out; the sizes were short | Panic; a rule for what each route gives; three routes; decks read beside plain decks of their size; sizes moved; Steel Bars 10. Open: decks of twenty-four | 2.1, 2.4, 7.1, 7.2, 10.5, 14.8, 14.9 |
| 2 | Lingering earned a trophy; the cap hid it | No pay for days or turns; the held room is a player; the cap is 120 and what it hid is said | section 6, promise 19, 14.7, 14.10 |
| 3 | A card that draws added nothing | The hand by count; Read Me the Rules quiet; L26 named and met | 2.2, 14.9, section 21 |
| 4 | The two bunk rooms shared a word | Rest and Read | 10.6 |
| 5 | Nothing rode Fright over time | Said what Jitters is under panic and whose partner; its cards are A3's; not simulated | 7.5 |
| 6 | Small things | Nan's three match three routes; `scalers` 11; boss counts turn on the pilot; the full-house line at the gate is gone | 7.3, 20, 14.7, 10.6 |
| LN33 | A hard room on row 4 or 5 held no piece | Hard rooms from the story's row 7 (`from: { hard: 6 }`); 300 plans on the lane's own maker with no fault, 2.6 Hard rooms a plan, none with none. 10.6 also takes up what the map's rules gained since round 2: Stores as a prize, Fight and Unknown dealt on entry, a piece's lowest row, follow-ups, scenes by row | 10.6 |

## The simulation, beside round 2's

- The starter at Act 1's size: the search wins 100% (99.1%) of fights and clears 18 (17) acts of 20 (round 2: 100% (99.7%); 20
  (19)); greedy 96.3% (95.9%) and 4 (5) (96.9% (95.6%); 2 (4)); plays-everything 5.3% (3.4%) and 0 (0) (69.4% (65.6%); 0 (0)).
- Round 2's rules on round 2's things, run again through this simulation, give round 2's readings, but for the
  greedy player's fights, a half point off with the mended leaf (14.2).
- The long room (7.2): the pot 3.81 [3.55, 4.08] with partners and Hype 3.53 [3.42, 3.65] (round 2: 4.61 and 5.83); alone 1.3 and
  1.17; the plain deck of seventeen 1.72. The days are not read there.
- The dares (14.5): 3.3 (3.9) health lost in a won fight against 1.6 (1.7) for the same cards with no bet
  (round 2: 5.2 against 1.9).
- A fight has no cap of turns now. With the old cap of 25 the plain deck read 94.7% and 24 bosses at Act 2's size:
  twelve of its seventeen losses there were fights the pilot had not ended, which the rules do not call lost.
- Every part was run on both pools at these rules (40 seeds). The example fight is printed from the lane's
  `sim.py` and section 9 follows it.

## Asks

One filed in round 3: `T3-pen-push`, to graphics, which adds to `T3-pen-screen` what panic and the prize's share
ask of the fight's screen (a nerve bar that runs past its end; each thing's push; bars over the push on the pen's
plate). Of round 2's, `T3-map-rules` is narrower: the core as merged now stands a kind on its spine
row alone and gives a piece its lowest row and its follow-up (`T2-plan-settled`, closed), so the ask's parts 1 and
4 are answered and parts 2 and 3 stand (a Rest room's choice in one stop; a least count of a kind). The document's
11.4 says so; I did not rewrite the ask's line. 11.4 also notes on `T3-routes-shape` that the routes are three and
that the hundred days are the one its long room cannot read. The eleven other asks of rounds 1 and 2 stand as
they were. None is to the gameplay lane.

## The checks besides

- **Names.** `belongs.py check` and `entries.py check` exit 0 on the document, `sim.py`, `beside.py` and this
  report. No card, trophy or status was named in round 3.
- **Numbers.** No target's number is written in the document, the simulation or this report; `sim.py` stops
  without `YARD_TARGETS`.
- **The lane.** Its changes are under `docs/yard/beast/mechanic/` only. Nothing is committed.
- **Workers.** Every pool ran under a lease of the worker lock; no process of mine is left running.

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN34, 29 rows. LN33 and LN34 were added
after the brief was made and before I started; none was added while I worked.

| Row | Status | How, or why not |
|---|---|---|
| LN6 | not mine | T1's. The mechanic keeps it: he cages |
| LN7 | taken | The hundred days are kept as given, the hundred unmoved (section 4); only what a day pays changed: nothing |
| LN8, LN9, LN11 | not mine | T2's and T1's |
| LN10 | taken | No card was named this round; every name keeps its format (section 3) |
| LN12 | taken | (3): a fight is still won only by a shut door, and LN32 keeps it. (1), (2): both names tools exit 0 on what I wrote. (4) is not T3's |
| LN13 | taken | Three routes, each with what it asks, what it gives and its cost; none pays for being played last (7.1). The measure the note names has still not read the game |
| LN14 | not mine | T4's. 11.1's `scales` and the plan's count now agree at eleven |
| LN15, LN16 | not mine | T2's round 3; T6's. My scratch files are in my seat's own folder |
| LN17, LN18, LN19, LN20 | not mine | T6's, T2's, the harness's. 2.4's play triangle is unchanged |
| LN21 | taken | 10.6 is rewritten on the map's rules as merged: scenes by row, Stores as a prize, Fight and Unknown dealt on entry, each piece's row and its follow-ups |
| LN22 | taken | The two bunk rooms have two words on the plan (10.6). The drawing is T6's and T7's |
| LN23 to LN30 | not mine | T6's, T7's and A3's |
| LN31 | taken | Round 2's work is kept: a card that does nothing still costs the starter nothing (14.9) |
| LN32 | taken | The round's work: what is kept, the answers tried, the two rules, the five proofs (above) |
| LN33 | taken | Hard rooms from the story's row 7, `spacing.from` `hard: 6` (10.6) |
| LN34 | not mine | T7's |

## Decided in my seat

| What | The alternative | Evidence | To overrule |
|---|---|---|---|
| Panic is the rule that keeps quiet scarce | A hand of five with unplayed cards kept; panic from noise alone; noise that reaches the held; the din; energy | 14.4: each other answer leaves the careless player winning or takes the careful one down | `panic: "off"` in the pen's tuning; section 18, "Energy" |
| The hand of round 2 stays (half the deck), counted by the deck and not the pile | Change the hand, which LN32 does not list among the things to keep | LN31 asks that a find never cost by size, and a hand of five broke that again in the probes. The cost: size is still most of a deck's power at twenty-four cards | `hand: "five"`; fork 3's second axis |
| Three routes: the cards of a held door are no route | Keep four and report one under plain | 7.4: under a plain deck of their size at every size and number tried | Put `full-house` back in `plan.archetypes` |
| A route's deck is the plain deck with five finds swapped for the route's | Round 2's seven route cards | Seven route cards carry none of the plain finds' Block, so that reading compared Block | `specs/beside.json`; any deck reads as "+A|B|C" |
| The sizes moved: Act 1's things to 0.85, Act 2 to three times, Act 3 to four | Keep round 2's and report plain decks winning all | 10.5, 14.4 | A4 and A6; fork 3 |
| Six card numbers moved, and A Week Goes By guards him | Round 2's numbers | 14.4, a row each | A3 writes the pool |
| The prize is not pushed with | A prize that waits for the bars; the leaf mended alone | 14.4 | `prize: "pushes"` |
| Nothing is paid for days | The referee's trophy for a lock past the bars | 14.10: both pay the held room nothing; the first cannot be waited for | Name the trophy in 7.3 |
| Hard rooms from the story's row 7, weight 16 | Hard pieces for rows 4 and 5 | 10.6: no fault in 300 plans; the story's pieces stay where it put them | A1 changes the content; or T2 writes the pieces |
| The simulation's cap on turns is lifted, and every reading run again | Keep the cap of 25 and report it | Twelve of the plain deck's seventeen losses at Act 2's size were fights at the cap | `TURN_CAP` in `sim.py` |
| Fork 8 (`full-house`) is taken out and no fork is added for the din | A fork on a rule that reads a grown hand | 7.2: with fights let run, nothing parts decks of twenty-four | Add it with `DIN_FREE` as its arm |
| I did not rewrite `T3-map-rules`'s line, though two of its four parts are answered | Close it and file a narrower one | The answer came with another ask; 11.4 says what stands | `pnpm yard ask --answer` |

## Done and open

Done: the six findings and LN33, each with its change and its reading beside round 2's; the five proofs on two
seed pools; six answers to what keeps quiet scarce read, and one taken; the simulation at round 3's rules
with every reading run again; the document's sections 2, 3, 4.1, 6, 7, 9, 10.2, 10.5, 10.6, 11, 12, 14, 15, 19 to
23 and a new 25; this report.

Open, worst first:

1. A plain deck of twenty-four is level with the route decks at Act 3's size as drafted (7.2; section 23, item 1).
2. Hype's margin over plain is the thinnest of the three (section 23, item 2).
3. The harness's routes measure has not read this game, and cannot read the hundred days (`T3-routes-shape`,
   `T3-routes-size`).
4. Six asks of core stand between T4 and the engine (`T3-caged`, `T3-zero-say`, `T3-card-mech`, `T3-card-aim`,
   `T3-played-out`, `T3-plan-about`).
5. The simulation's player misplays some single finds at Act 1's size (14.9), and boss counts turn on it.
6. A Rest room's choice and a least count of Hard rooms wait on `T3-map-rules`.
7. The gate has no check. Its judgment is by hand.

Not done: I did not run round 1's and round 2's older comparisons again (burst, rattle, Megaphone, the variant,
strain); their rows in 14.4 are round 2's prints and say so. Pages, trophies, the shop, hiders, Jitters, the
Director and the Porter are not simulated, as before. I did not run the harness's own routes measure: the game's
pack is still the scaffold's. I fetched nothing from the web.
