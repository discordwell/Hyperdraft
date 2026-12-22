# T3 r1 p0 judge-rows: the five mechanic drafts, read against the owner's rows

Lens: the owner's rows the brief names, and the stage's checks. Nothing else was weighed.

Every draft is in the gameplay lane at `docs/yard/pelagic/mechanic/draft-<seat>.md`. A line number below is a line of
that file. Every number below is a draft's own, from its own throwaway simulation. I ran no simulation. A target is
named by its id only.

## The rank

| Rank | Draft | Its defining mechanic | Why it stands here, in one line |
|---|---|---|---|
| 1 | draft-2 | What dies sinks as the fall; a follower gives up its act to eat it, and the hunt eats too | The only draft whose simulation shows the mechanic carrying the game: take it out and no run is won |
| 2 | draft-codex | A follower goes after the deck's face-up top card and the hunter's guard follows it out of the fight | Three spikes, none of which starts alone; but the thinnest margin of skill, and the mechanic moves wins by few points |
| 3 | draft-4 | Only a follower in a place of light can strike or guard | Three spikes over controls; but fights do not separate the players, and it is the turn a Magic player knows least |
| 4 | draft-3 | Scraps on the floor: eat one or the hunters eat it | A clear margin of skill; but a scrap falls each turn by itself, so half its scalers ask nothing, and the waiter wins 81% |
| 5 | draft-1 | Whatever kills, eats | The greedy player beats the searching one on two decks of three, and the fight is the same with Eat off |

No draft is another game's turn under new names. All five keep sources laid one a turn, mana in colours, followers that
stay, and strikes and guards. None is ranked last for that.

## The simulations, first

| Question | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| Does the searching player beat the greedy one by a clear margin? | No. Act 2: greedy wins 67 and 61% where search wins 54 and 50% (lines 636 to 638). Its own open item says those readings are not trusted | Yes, by run: 24.5 and 24.0% against 0 and 0%; fights won a run 15.6 against 8.2 (lines 682 to 687). By fight: 8.8 and 7.8 health (line 792) | Yes, by fight: 97.7 and 98.6% against 78.6 and 80.1%; health lost 16 against 37 (lines 779 to 780). No run was played | By run, yes: 23 and 30% against 5 and 6% (lines 703, 705). By fight, no: 80 against 78%, and the random player wins 60% (lines 631 to 633) | By a small one that holds: 70.0 against 63.7%, paired gain 6.25 and 6.60 points, intervals off zero (lines 448 to 452). Fights only, from 25 health |
| Does a turn hold a real choice? | Not shown. Eat on against Eat off: 89 against 88% on Heat, and the Drift deck does better with it off (lines 644 to 647) | Yes. Feeding off: 0% of runs. The fall off: 0% (lines 747 to 748, 752 to 753) | Yes. With hunters never eating the greedy player wins 98.9% (line 793). Search eats on 37.9% of follower-turns | Partly. The light binds in 66% of turns (line 633), but no arm turns the light off. Ink off halves the runs won (line 708) | Yes, a small one. Following off costs 5.6 points (lines 459, 465). Search goes down 1.5 times a fight |
| Does a spike go off? | One. Heat arranged 84 and 90% against 42 and 46% alone (line 653). Glow and Drift do not | One clean, one half. Shoal 3.26 with partners against 1.10 alone and 1.16 random. Gorge 1.98 against 1.34 and 1.42 (lines 715 to 718) | Not in the result. Two counts rise with partners (lines 807 to 808), but health lost rises too, and no route out-damages a plain eater deck (lines 814 to 818) | Three. With partners 2.65, 2.90, 2.72 against a starter control of 1.35 (lines 665 to 675). School reads under `routes.line` on confirm seeds | Three. Ratio 3.2 to 3.9 with partners against 1.7 alone; the scaler's own bonus is exactly zero alone and when blanked (lines 481 to 491) |

draft-2 answers the first two questions more firmly than any other draft, and it is the only one that played whole
runs with each part removed in turn. That puts it first. draft-codex answers the third best and the first two least
firmly of the four that answer them, so it is second.

## Routes that ask nothing

A scaler that reaches its height alone or beside any cards, one laid last behind whatever is in hand, or one that grows
each turn by itself. Each is ranked down, and each gets the count the player should have to arrange instead. None of
these is a cap.

| Draft | The route or card that asks nothing | Evidence | What the player should have to arrange instead |
|---|---|---|---|
| draft-3 | **The scrap that falls each turn** (line 78). It feeds Warm silt (+1 attack a scrap that falls, line 355), Tube worms (1 damage a scrap that falls, line 350) and Hot water (3 a scrap, line 349) with no act by the player | Hot water reads 3.23 alone and 3.64 with partners; Eaters 3.66 alone, 3.92 among random cards (lines 806, 809). Warm silt goes from 2/3 to 6/3 in the example fight with no order given (lines 476 to 484) | Scraps the gang made this turn: a death it chose, a Fall card it played, a foe it killed. The drip goes, or stays out of every scaler's count |
| draft-1 | **Warm Stone** (line 376): the biggest shell is warmed each turn as if it ate. **Bone Eater** (line 354): Graze 2 each turn, and the hunter's own scraps fill the Floor (lines 85 to 86). **Yeti Crab**: the Heat deck wins 82 and 81% with its partners and no scaler (line 653) | The Heat route's height is the shells' own; the scaler adds nothing to it. Never striking still wins 66 and 56% with Heat (line 164) | Eats the player set up: a kill by a named follower in a fight the player chose. A scrap counts for a grazer only when the gang's own play put it there |
| draft-4 | **Vent Mussel** (line 285): +1 Shell each turn to the strongest lit follower. **Brittle Star** (line 284): sheds an arm that falls in the dark each turn, so a Settles follower beside it grows with no act, in the dark where no foe can reach it (line 24). **Hunger** (lines 110 to 112): every foe hits 1 harder each round whatever the player does | Shell's share of random hands over the line is at `bold.spike-proved`'s bar (line 675). The draft already mended two of this kind: School reads made places past the first, and Fall counts only dark falls after reading 3.16 alone (lines 805, 283) | Shell earned by a guard that took a hit this turn (Chimney Crab's own rule, line 285). Falls in the dark that cost a card or a follower's act. Hunger that fires on a round in which the gang struck nothing |
| draft-2 | **Pelican Eel** (line 313): doubles every bite any other follower eats. **Wring** (line 329): once played, pays 2 an arm at every turn's end for the rest of the fight | Gorge reads 1.34 alone, 1.42 among random cards, 1.98 with partners (line 717). The draft names it open and names the fix (lines 938 to 940). Wring is weak, not broken (1.38, line 721) | The eel doubles only Gulp bites, the draft's own fix: the count is Gulp strikers fed before the hunt eats. Wring reads arms put out this turn, not arms left out |
| draft-codex | None alone. **Heavy Claw** draws on Shells any Heat common makes | Zero bonus alone for all three (line 485). The draft names the claw its worst card risk (line 497) | Shells banked beyond what a rescue spent this fight: the claw's count is what the gang chose not to use |

## Ways to break the game

| Draft | Ways that go off | Reading |
|---|---|---|
| draft-codex | Three: Lights into Pearl Eel, faces behind the fall into Basket Star, Shells into Heavy Claw | Several, and each is zero alone. But all three are one shape: bank a count, and one card cashes it at 6 each. That is three names for one way to play (LN137, L25) |
| draft-4 | Three: School, Fall, Shell | Several. School wins 84% of runs against 32 and 32% (lines 700 to 702), so in play there is one |
| draft-2 | Two: Shoal, and Gorge. Vent and Eight Arms do not go off | Shoal asks for its partners. Gorge wins the most runs (30 of 49, line 692) and asks too little. Counted as two, with Gorge marked down |
| draft-3 | None that pays: the heights are reached and cost more health than they save (lines 429 to 432) | None |
| draft-1 | One: Heat's shells | One, and it is defence turned into offence that still protects (LN141) |

By the rule that one way or none ranks below several, draft-3 and draft-1 stand below the other three. I counted
draft-2 as having two. A reader who counts Gorge out puts draft-2 third, behind draft-4. That is the one judgment in
this rank that could go the other way, and it is in my result as a decision.

## The owner's rows, where the drafts differ

A row all five meet the same way is left out. "Unread" means the rule is written and no simulation shows it working.

| Row | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| LN2003, B5.25-kind: a turn a Magic player knows on sight | Met. The hunter bites through guards | Met most plainly. The hunt blocks by a shown rule; several guards may meet one strike | Met. Adds Ready tricks, an armed answer the screen must make plain (LN2028) | Least. Most followers cannot attack or block (66% of turns); a strike picks a foe, never the leader; two followers start on the floor | Met for escorts. The hunter's own strike cannot be blocked (line 25, and the term Strike at line 345) |
| L17, LN2057a: one defining mechanic, more than the button | Eat. The foe eats 1.5 to 5 times as often as the gang (lines 680 to 684) | The fall. Carries the game | Scraps. Carries the fight | The light. Binds, not shown to carry | The chase. Worth 5.6 points |
| LN2004, LN77: a starter deck of weak basics | 6 Glow sources, 9 spells | 3 Glow and 3 Drift sources, 8 spells. Its first version had a one-colour starter, and one route rode 87% of wins (line 806) | 8 Glow sources, 13 spells | 6 colourless spells and "4 sources" of no stated colour; Bosun and Whisk are not cards (lines 455 to 458, 388) | 7 Glow sources, 12 spells, four of them Short Jet, a 4-damage shot (line 73). Not a weak basic |
| LN2008, LN2031, LN2041: the lean, never zero; Heat reachable | 1 + W × share. Heat offered from Act 1 | Weights 3, 2, 1. The cleaners always show a missing colour | A lean to the deck and a smaller lean to the act's colour | 1 + 2 × share + 0.5 for the act's colour | 4 + 3 held + 4 for the depth's colour, with the odds worked out (lines 102 to 104) |
| LN2059a: a splash beats one colour and an even mix | Not read: the row came after the draft closed | Not read | Not read | Not read. Its runs lean the wrong way: one colour, Glow, wins 84% | Read. Says what each second colour buys and prices the splash in the mana base (lines 173 to 177). Measures nothing |
| LN2059b: a risk a strong player still pays | Murk: search takes 0 to 0.2 a fight (line 206) | The arms: turned off, wins do not move (lines 749, 754) | Seen: little change; seeing a hidden bite costs more than it saves (lines 254 to 257) | Ink: paid about once a fight, and never inking halves the runs won (lines 245 to 246). The only risk that is paid | Pressure: paid 70 and 78 times in over 2,100 chances (line 467). Rarely |
| L75: no timer | Hunger fires when no follower struck the hunter | Bold fires on a turn that hurt nothing while a follower could strike | A scrap falls "from the second turn on": a rule on a turn number, a small one | Hunger rises every round whatever the player did. A ramp by the clock in all but name | Scent fires on a round that did not hurt the hunter |
| LN180: no safe wait | Met with the starter (3% won). Not with Heat: never striking wins 66 and 56% | Costs little on turns 1 and 2, more from turn 3 (lines 771 to 776). An ask is filed on the measure's window | Not met by its own reading: the waiter wins 81 and 80%, more than the greedy player (line 779) | Met: waiting wins no run (line 707) | Met in part: a forced wait cuts wins from 70 to 45% (line 463) |
| LN154: every fight ends | The Arm, always held; no stall in 24,240 fights | No stall count given, and the hunter heals 3 a bite it eats (line 110). The answer the player always holds is not named | Not stated | Shell on a foe cracks; the waiting player still stalls 4 of 350 | Maren's Bite, always held; a written lock test (line 471) |
| LN141: defence into offence | A Shell that guards deals its body (line 82). Pays twice, and it is the one route that breaks | Found in its own sim and mended: a guard never wounds the hunter (lines 259 to 261) | Guards hit back | Chimney Crab strikes with twice its Shell. Named and read as a scaler | Shells save a fish, then the claw cashes the rest. Named as the worst card risk |
| L26: deck manipulation twice beats once | Sound sees one more each time. Unread | No rule for it anywhere in the draft | Pick through draws on a second look. Unread | Look Again: read, and it changed nothing (lines 734 to 737) | Look ahead twice sees six cards, and a route is built on it. The only draft where it is structural. Unread |
| LN172, LN174: counts a person can explain; no two on one job | 4 of its own. Clean | 4 of its own. Clean | 4 of its own. Clean | 5 of its own | 6 of its own. Lights and Shells do near one job: keep a fish alive, then cash at one rate |
| LN319: what a player always takes is given | A fair deal, no mulligan | A free redeal, shown | A smoothed deal | An ordered deal | One fresh deal, shown, with its odds |
| LN325: mostly-upside things behind a hard fight or picked among a few | Hard fight: a choice of two keepsakes | Hard fight: a keepsake. Den: two, or a better one at a price | Treasure: one of three | Boss: a choice of three | Treasure, hard fight and boss are each a pick among a few, one at a price (lines 233, 236) |
| LN2015, LN2043: events drawn from a pool, never fixed | Two Unknowns a page | Two a page | Up to four a page, so Act 3's three are fixed; asks the story for more (lines 588 to 591) | One fewer than the pool | Two a page in set windows, with the pool left at each draw counted (line 242) |
| LN2011, LN2046: every mechanic a keyword with a page | A word table | A term table with each popout line | A term table with each line | A popout table | The full table: popout and page for every word, one rule a sentence (lines 315 to 369) |
| LN2013: makers among commons | Named for each mechanic | Named, and every death is a maker | Named, and a scrap comes with no card at all | Two or more common makers each | Three common starts each |
| LN2014: cards made to join the lines | Three joiners, three dual sources | Three bridges and a keepsake | Two joins | Three joiners and a keepsake | Three joins |
| LN2057b: the smallest engine change | Two core S | Three core S | One core S | Three core S | One core S and three core M (lines 411 to 427). The heaviest |

Rows LN2058, LN2059 and LN2060 were added at 16:01Z. Drafts 1 to 4 had closed by then. Only draft-codex answers them.
That is a gap for the synthesis to fill, not a fault of those four.

## LN2062, added at 16:41Z after every draft had closed

No draft was written to this row, so nothing here moves the rank. This is what each happens to hold, for the synthesis,
which the row says takes all five parts.

| Part of LN2062 | What the drafts hold | Left for the synthesis |
|---|---|---|
| (a) Cards per colour, for the slice and the full game, and why; sources beyond the basic ones | Only draft-4 names a number: 96 cards, 28 a colour, 6 joiners, 6 plain (line 275), with no reason and no number for the slice. The others give samples: draft-1 53 spells, draft-2 37 kinds and "about twice this" (line 288), draft-3 32, draft-codex 53 with 21 plain stand-ins (line 166). Only draft-1 has a source that is not basic: three dual sources (line 370). Drafts 2, 3 and codex rule them out | The two numbers and their reason; a count at each cost and of each kind in every colour; whether a source beyond the basics exists |
| (b) A shop with a wider stock than a reward, leaning by its own stated weight | No draft sizes the shop. draft-1 and draft-2 make it always show a card of a colour the deck lacks (draft-1 line 411, draft-2 lines 467 to 468). draft-codex stocks it at equal colour weights (line 104), which is a stated weight but no lean | The shop's size and its own weight |
| (c) Catch as a range, more for a hard fight, more again for a boss | draft-4 alone gives ranges: 12 to 17, 30 to 35, 50 for a boss (lines 433 to 435). draft-2 gives 15 and 30 flat (line 504), draft-codex 12 and 22 flat (lines 230 to 231) | Ranges checked on the reference game's wiki by the seat that sets them |
| (d) An upgrade changes what the card does | Every draft's practise is one number up by one: draft-2 line 220, draft-4 line 335, draft-codex line 112, draft-3 lines 364 to 366. draft-3 has the one exception worth keeping: a practised Pelican eel joins already Fed | An upgraded form for each card that changes how it is played |
| (e) The button's class and the lean's class, each built whole, each with where it stops | The button stands on the gang page and at a reward in draft-1 (lines 396 to 397), draft-3 (lines 597 to 598) and draft-codex (line 80). No draft names the shop or a removal. The lean covers rewards in all five; no draft says it covers the shop and an Unknown's pick, or says where it stops | Both classes written out, with their edges |

## Each draft: what to take, what to drop

### 1. draft-2, the fall

Take:

- **The definer as written**: deaths sink as one number; eating costs the follower's act; the hunt eats what is left, on
  a shown Feed intent (lines 8 to 9, 145 to 155). It is the only definer measured as the game.
- **Bold** (lines 120 to 122). It fires on what the player did, so it is no timer (L75).
- **A guard never wounds the hunter** (lines 259 to 261). The draft found the LN141 fault itself and removed it.
- **The two-colour starter and its reason** (lines 437 to 441, 806). It is the best evidence in any draft on LN2059a.
- **The free redeal, shown** (lines 77 to 79), and **the list of synergies left unnamed** (lines 588 to 590, LN238).
- **Its method**: whole runs with each count removed (lines 744 to 755), and each scaler as dealt and assembled.

Drop or change:

- **The arms as the risk** (lines 169 to 185). Turned off, nothing moves. LN2059b calls that no decision. draft-4's ink
  is the risk to put in its place.
- **Pelican Eel as written** (line 313): take the draft's own fix.
- **Vent** (line 322): it reads under the starter as dealt. Give its tenders a second job or drop the route.
- **The hunter healing 3 a bite** (line 110) until the answer the player always holds is named and a stall count is
  read (LN154).
- Add what it lacks: a rule for L26, and the splash and one-card readings of LN2059.

### 2. draft-codex, the chase

Take:

- **How its routes are built and proved**: a maker, a reader, a doubler and a cash-in for each, the scaler read alone,
  blanked, with partners and among random cards (lines 477 to 491). Every other draft's routes should be read this way.
- **Scent** (line 30) and **Maren's Bite** (line 28): a wait that costs by what the player did, and a way on that is
  always held.
- **"What the second colour buys"** (lines 173 to 177) and **the lean with its odds** (lines 102 to 104).
- **The terms table** (lines 315 to 369), **the Unknowns' windows** (line 242), and **every gift as a pick among a few**
  (lines 233 to 236, 252).
- **Look ahead that stacks** (line 132): the one answer to L26 that a route stands on.

Drop or change:

- **Three routes of one shape.** Lights, faces and Shells are each banked and cashed at 6 each by one card (lines 123,
  139, 155). Keep one; give the other two a different thing to arrange (LN137, L25).
- **Lights and Shells as two counts** (lines 300, 302): one job under two names (LN174).
- **The hunter's strike that no follower can block** (line 25). In a game sold as attackers and blockers the main
  threat should meet a blocker (LN2003).
- **Short Jet in the starter** (line 73): the draft itself says it crowds out later plays (line 495). LN77 asks for
  weak basics.
- **Pressure at its drafted price** (line 23): a strong player almost never pays it.
- **The three core M asks** (lines 423 to 427) are the story's and the run's, not the fight's. Weigh them apart from
  the mechanic.

### 3. draft-4, the light

Take:

- **Ink and its rising bill** (lines 234 to 246): the one risk in five drafts that a strong player pays.
- **"Past the first"** on a payer (line 283) and **falls counted only in the dark** (line 805): two mends that made a
  scaler ask for partners. The same mend is owed to Vent Mussel and Brittle Star.
- **The control for a board that stays** (lines 665 to 666, 679 to 682): the starter itself, read in the same window.
  draft-2 filed an ask about the same fault of the measure.
- **Win in a crowd counted so that it is not free** (line 482).
- **The lean's bump to the act's colour** (lines 464 to 467).

Drop or change:

- **Light as who may act.** It is the rule a Magic player will not know: a board where most followers stand idle
  (LN2003, B5.25-kind). And a dark follower is safe from every foe (line 24), which is a safe wait for that body.
- **Hunger by the round** (lines 110 to 112). Make it fire on what the player did, as drafts 1, 2 and codex do.
- **Bosun and Whisk off the deck** (line 388) and a colourless starter (lines 455 to 458). LN2004 and LN2005 ask for a
  starter deck with its own mana.
- **School as tuned**: 84% of runs against 32% is one colour alone winning, the opposite of LN2059a.

### 4. draft-3, scraps

Take:

- **The hunters eat what the gang leaves** (lines 110 to 112) and its control (line 793). It is draft-2's race, with
  the price of leaving the food said most plainly.
- **Broadbill's bill sticks in a guard of toughness 4** (lines 230 to 232): a boss rule that eating answers, and no
  card says so (LN238).
- **The lean to the act's colour** (lines 454 to 456), and **Pick through** for L26 (line 346).

Drop or change:

- **The scrap that falls each turn** (line 78). It is the cause of every asks-nothing reading above and of the
  waiter's 81%.
- **Warm silt and Tube worms as written** (lines 355, 350).
- **Seen** (lines 131 to 134): it changes little and sight is a loss.
- **Up to four Unknowns a page** (line 583): Act 3's draw is then fixed (LN2015).

### 5. draft-1, Eat

Take:

- **Hunger as written** (lines 98 to 99), with its line on the screen: the cleanest price on waiting, and it reads 94%
  against 3% with it off and on (lines 160 to 161).
- **The reward weight as a formula** (lines 407 to 409), **Rainbow Wrasse** for L28 (line 369), and **the counts table
  with the decision each asks** (lines 135 to 144).
- **Its honesty about the search** (lines 676 to 679): the reading is named untrusted until the player is mended (LN90).

Drop or change:

- **Eating by killing as the definer** (lines 43 to 44). The bigger side eats, the foe is the bigger side, and the
  fight reads the same with it off.
- **Shell that deals its body when it guards** (line 82), **Warm Stone** (line 376).
- **The kit at the whale** (lines 481 to 484): it moves Carmine from 2% to 100%.

## The gate, part by part

The words are the `gate` of `T3` in `yard/harness/graph.ts`. This says what each draft did and where. A draft that is
not picked still has to be true here, since the synthesis takes parts from it.

| Part | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| The module's contract fits | Section 17, member by member | Sections 13 and 14, member by member | Section 17 | Section 14 | Section 8, with the payload and the search |
| Three or more growth systems (L9) | Seven named (section 9) | Four (section 6) | Four (section 10) | Six (section 9) | Three (section 4): recruitment, practice, keepsakes. The fewest. All three are between fights; its three counts inside a fight are not named as growth systems |
| The risk module writes none of the defining module's state (L62) | Murk writes only `murk` (section 17.2) | Stretch writes only its arms (lines 187 to 189) | `seen` has `writes: []` (section 16) | `ink` writes `["ink"]` (section 14.2) | `pressure` writes its own bill, and health and events through the chassis (line 397) |

I found no draft that fails a part on its own words. One thing to watch in the pick: draft-1's defining module lists
the hero's health among its writes (line 514) and draft-codex's lists eleven chassis parts (line 388); T4's
`mechanic.contract` is where that is tested.

## What no draft settles

- **L26.** No simulation shows a second use of deck manipulation paying. draft-4 looked and found no change.
- **LN2059a.** No draft measures one colour, a splash and an even mix.
- **A risk worth taking beside a definer worth keeping.** The definer that carries the game (draft-2) has a dead risk;
  the risk that is paid (draft-4) sits on the weakest definer.
- **LN2062.** The pool's size by colour, the shop's stock, catch as ranges, upgrades that change a card, and the two
  classes: no draft was asked, and none answers more than a part.
- **The measures on a board that stays.** Two drafts found, apart, that `routes.line` reads the starter as growing
  when followers stay. draft-2 filed `T3-routes-board-growth` and `T3-wait-first-strike`; draft-4 built its own control.

## Done

- Read all five drafts whole, their five reports, and `run/late-notes.md` at the start, at each append to my notes and
  before finishing. It held LN2001 to LN2061 through the reading and LN2001 to LN2065 at the last read; LN2062 is read
  above, and LN2063 to LN2065 are placed at T4, T7 and T5.
- Ranked them by their simulations, then by the owner's rows, with what to take and drop from each by line.
- Read every route for one that asks nothing, and named the count to arrange in place of each.
- Notes: `run/notes/T3-r1p0-judge-rows.md`.

## Open

- The rank of draft-2 over draft-4 rests on counting Gorge as a way that goes off. Counted out, draft-4 is second or
  third and draft-2 one place lower.
- I checked no draft's numbers against its simulation's files. Each is taken as the draft states it.
