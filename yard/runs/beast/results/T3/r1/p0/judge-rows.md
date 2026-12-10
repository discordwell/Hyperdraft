# T3 r1 p0 judge-rows: the five mechanic drafts, through the owner's rows and the stage's checks

The drafts are in the stage's lane (`yard-trunk-lanes/harness`, branch `yard/beast/T3`), at
`docs/yard/beast/mechanic/draft-<seat>.md`. A line number below (l.N) is a line of that file. Every simulation number
is the draft's own, with the population the draft gives; I ran no simulation again. I ran both names tools on each
draft (section 4). `routes.line` is read where it lives, in `yard/harness/targets.ts`, and its number is not written
here.

## The ranking

1. **draft-2, One Door a Night.** The only draft whose simulation says yes three times and whose routes pass the
   stage's bands on its own numbers: the searching player beats the greedy one in every kind of fight, a turn holds a
   choice, and two routes clear `routes.line` with their partners and not without. It is the best on LN10, P1 and
   L27. Its hundred days are a payout nobody plays, and its things have a health bar under another name.
2. **draft-1, the pen and the door.** The same three yeses, and the best reading of the hundred days as something
   played. One route clears the line (the pot) and two fall short. A Safe thing held behind the door costs nothing,
   which feeds two of its counts for free. It keeps the reference's energy.
3. **draft-3, Quiet.** The turn most its own, with no damage anywhere and the class read as what holds a thing. Two of
   its three routes ask too little and are ranked down for it. The searching player beats the greedy one by little in
   single fights. Two kept rows have a hole: a thing can leave a won room uncaged, and the risk's bill can let a
   caught thing out.
4. **draft-4, One slam a turn.** Four named routes and the plainest send-up of the formats. Its simulation shows no
   gap between the searching player and the greedy one. The block's reputation grows by itself for the whole run, and
   a thing that bolts four times leaves uncaged.
5. **draft-codex, One Cage Mouth.** A turn that starts from caging and reads the class well. Nothing goes off: one
   route is sparse and the other never fired in 126 games. It makes the no-clock variant the default, against LN7.

No draft is another game's turn under new names, so none is ranked last on that ground. Draft-4 is the nearest: its
own copy check says "wear a thing down below a threshold, then catch it" is kept (l.296-298), and its simulation's
greedy player plays it as well as the searching one.

## 1. The simulations

| Draft | Population | Search over greedy | A real choice in a turn | A spike |
|---|---|---|---|---|
| draft-1 | 420 fights a cell (4 decks, 7 fights, 60 seeds) | Clear: 92.9% to 54.3% with the starter; 8 to 17 points with each route deck (l.486-492) | Yes: the door held on 35 to 49% of the turns it could be (l.494); greedy bursts the pen 1,523 times to 265 | One clears the line: the pot 6.46 with partners, 0.99 alone, 1.06 among random cards. The hundred days 2.15 and lockdown 1.46 fall short of `routes.line` (l.510-513). The lock fired in 137 of 420 fights (l.498) |
| draft-2 | 1,750 fights a player (7 fights, 5 decks, 50 seeds) | Clear in every kind: ordinary 100% to 84.9%, elite 93.8% to 50.2%, boss 53.2% to 4.4% (l.483-485) | Yes: a card held back on 79% of ordinary turns with every card free; three times the random player's share of fresh catches (l.492-494) | Two clear the line with partners only: The Reveal 3.18 (0.94 alone, 0.98 random), Coming to Find You 2.93 (0.94, 0.97). Lineup does not: 1.21 (l.241-243) |
| draft-3 | 6,000 fights on two pools; 360 act runs | Small in single fights: 100% to 97.6%, 12 of 500 paired (l.501, l.514). Large with health carried: acts cleared 100, 90, 70% to 70, 0, 0%, on 10 seeds a pool (l.512). Its greedy player plays every card in hand order (l.492) | Yes, the strongest of the five: a card held back in two turns of three; a thing let out 0.07 times a fight to greedy's 1.15 (l.506-509) | Three with partners, on both pools: Loud 3.72, Shut-in 6.36, Pile-in 4.51 in a crowd. Shut-in among random cards sits at the line (l.543, l.556) |
| draft-4 | 280 fights a row (players); 440 a reading (routes) | None: 100% to 100% with the starter, 96.4% to 94.6% with random cards; the random player wins 95% (l.378-383) | Thin: a careless player bolts half of what it pushes, but one ply of greed avoids it as well as the search does | One, and it is a flat card: the prize deck wins 90% of bosses to the baseline's 42.5%, most of it Grand Prize (l.414, l.417). The scalers are read as peak counts, never against `routes.line` (l.396-402) |
| draft-codex | 126 games a player (21 fights, 6 seeds) | 126 to 96 of 126, against a greedy player that fixes its mouth first (l.214) | Yes: the mouth changed the outcome in 303 of 319 search turns (l.212) | None: a spike in 6 of 126 games for search and for greedy alike; Keep the Prize's partner arm never fired (l.220-223) |

By the simulations alone: draft-2, draft-1, draft-3, draft-codex, draft-4. Draft-codex falls below draft-4 on the
brief's rule that a draft with no way to break the game ranks below one with several.

All five say the same thing about the measure: `pnpm discover:routes` reads health lost by enemies, and this game's
catches are not that. Each draft's route readings are its own stand-in. Draft-codex states the need most exactly
(l.183); draft-2's and draft-4's wearing cards are the only parts the measure reads today.

## 2. Routes that ask nothing

| Draft | The route or count | Why it asks nothing | The count the player should arrange instead |
|---|---|---|---|
| draft-3 | **Shut-in.** Last to Leave: the lock grows by one at each press while every door is chalked (l.192) | A chalked door stays shut against everything but the Porter (l.76-77). After two or three chalk cards the lock grows each turn by itself for the rest of the fight. The draft's own `scales` word for it is "turns behind chalked doors" (l.350-351). Among random cards it reads at the line (2.46 and 2.55, l.566). The trophy Doorstop (l.258) starts it from the starter's own cards. The lever the draft names, the lock's step (l.569), only averages it down | The cards he keeps in his hand at a press behind chalked doors: the lock grows by those, not by one a turn. It is the format (he outwaits them), it is this draft's own best decision (the card not played, l.447-449), and it stops growing the turn he spends his hand |
| draft-3 | **Pile-in.** Everybody Back In reads things caught this fight (l.193) | Every deck catches things: that is how a fight is won. Alone it reads 1.27 to 1.66, the highest alone arm of the draft; with a crowd of one it reads 1.81 among random cards against 2.03 with its partners (l.545-547) | Things that went in on this same press. The player then has to bring several to their nerve at once with cage room for all of them, which is the cascade of l.455-458 |
| draft-4 | **The block's reputation.** Every five things on the block raise every line by one (l.139-140) | A lasting effect that grows by itself across the run: every fight won feeds it whatever the deck. Three points of it moved one deck from 55% to 66% (l.427-428) | A count the route through the floor arranges: one line for each full set of Safe, Euclid and Keter cells, so the rooms a player chooses feed it. It also pays for variety (L28) |
| draft-4 | **Grand Prize** (l.119-120) | Not a scaler: a flat card that stops every thing's move for three promises, good beside any cards. It is most of the prize deck's 90% | Fork F1's second arm (l.467): one promise for each thing that waits. Not the third arm ("bosses do not wait"), which is a condition that exists to keep a card safe |
| draft-1 | **A Safe thing held.** The scarecrow (l.107-108) and the door's day a turn (l.31-32) | A Safe thing rattles nothing (l.29-30, l.78), so holding it costs no bars: "held, chair 1 costs nothing to keep" (l.262). The loose ones then gain Fright every turn, and the tally a day every turn, with nothing done. The draft's claim that none grows by itself rests on the rattle (l.210-211), and a Safe thing has none | Bars the rattle took. A held thing frightens the loose ones by its class's rattle, and a day is chalked for each bar rattled away. A free hold then gives nothing; a Keter held is the most frightening and the fastest clock, and costs the most bars |
| draft-1 | **Ten Thousand Years:** each fight's tally starts at fifty (l.224) | It hands over half the count; one Time Flies behind any hand then locks every pen of the fight | Drop it. The tally stick's ten (l.190) is start enough |
| draft-2 | **The hundred days at home:** ten days on every door for each fight won (l.150-151) | It grows by itself and pays by itself. What is caged after the middle of Act 2 never pays (l.155-158) | Days earned by the fight's fresh catches: a fight with no fresh catch chalks none. The push-your-luck of l.76-78 then feeds the block's count |
| draft-codex | none | Nothing self-starts. Nothing goes off either: fights end in 2.5 turns, before any mark can be laid (l.212, l.223) | Not a count: longer rooms, or a first pledge that can be laid on the turn a thing is led |

Draft-2's two scalers and draft-4's four read a count only their own partners raise, and both drafts fixed a
self-feeding count in their own simulation before reporting (draft-2 l.251-253; draft-4 l.482).

Ways to break the game, after ranking those down:

- **draft-2:** two that clear the line and are arranged (Prize, Fear). They are one shape twice: stack a status on
  one thing, then play its reader. A third (Lineup) is honest and short.
- **draft-1:** two that go off and are arranged (the pot by growth; the hundred-day lock by what it does to a boss,
  l.283-287, l.531), one of them over the line. Lockdown is short.
- **draft-3:** one clean (Loud), two that need the counts above.
- **draft-4:** four named and arranged; none read against the line; the one that wins is a flat card.
- **draft-codex:** none proved.

## 3. Through the rows

| Row | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| LN12-cage (kept): starts from caging; a fight is won by a cage, never a kill | Met in full. No damage; nerve fills (l.64-67); only a shut door wins | Met by the letter. Fight is "drawn as the health bar is drawn" and worn by cards; a floor of 1 and the door are all that part it from health (l.38-40). The starter is four wearing cards and four guards (l.121-123) | No damage (l.19-20). **A hole:** a thing that ran out is "gone up ahead" once every door is chalked, and the room is won without it (l.93-95, l.339-340) | The slam wins, and fight is the chassis's health worded (l.44). **A hole:** a thing that bolts a fourth time "is let go" (l.80-81), against its own promise 1 (l.442) | Met in full. No damage, no weakening bar (l.13) |
| LN7 (loose): the example built first as given, dated, the variant beside it | As given, dated (l.116-119). Played: days on the door, a lock at a hundred. Both arms simulated (l.511-512) | As given, dated (l.144-146). At home, not played, not simulated; the default is as given (l.173) | As given, dated (l.116-122). A caged Keter's days. Nearly inert: live in 11 to 14% of Keter fights, no win changed (l.129-133) | As given, dated (l.94-97). Played: marks the player adds, never turns (l.100). Fires in 29% of its deck's fights and wins no more than the variant (l.424-426) | **Not met.** The variant is "played by default" (l.33, l.35) with no evidence; the example is a replay of a hundred presses that pays the player nothing (l.31) |
| LN10 (loose): most abilities send up a format | The weakest: the dares and prizes do; Put Up Bars, Steel Bars, Weld and Duck do not, and the draft calls its names stand-ins (l.563) | **The best:** every card has the format it sends up beside it (l.119-136) | Good: the host's own shouts and the formats (l.184-197) | Good: each archetype is a format (l.268-273); the plain cards are Shove, Tackle, Brace | Good: game-show cues (l.164-177) |
| B5.25-kind (kept): unmistakably of the kinds the theme names, in its verbs | Containment's verbs are the best here: bars, strain, a class that rattles, a burst. The video's: the dare, the pot, the hundred days | The video's verbs are the best here: a house, a car, a box, a reveal, a contestant. The Site's: a class as a number added (l.44) | The class as what holds a thing (l.142-146) is the Site's own idea of a class. The host who cannot be quiet is the rule | The video's verbs throughout (sign here, count them in, last to leave). The Site's: a class as how deep a line sits | Contestants and cues; the class as a procedure (l.21) |
| L17 (kept): one defining mechanic | The pen | The door. The hundred days stand apart from it | The cage and its doors | The slam | The crossing |
| L13-story, L13-style | Built on both. Nan's three are one trophy a route (l.186-191). The Porter caught by walking in last (l.297) | Built on both. Nan's three are one trophy an archetype (l.428). Screen notes in the kept style (l.430-439) | Built on both; the story's doors become the mechanic (l.298). Nan's three are not named | Built on both; the tin of chalk holds the slam (l.58-59). Nan's three are not named. The Copier opens a cage (l.111), where the story gives that to the Porter alone | Built on both. Nan's three are a card, money and a heal (l.142). It writes the run layer again (l.134-142), which is the story's |
| L5, L80: the reference read for its reasons | Through delve's reading of it: what is scarce, and where systems multiply (l.555) | The research's finding on overkill, and the format's jump of days (l.78, l.150-151) | The reference's turn named and the reason cited (l.51-55) | Thin: one sentence on the reference's turn (l.32) | Two reasons in a line, with their sources (l.114) |
| L21 (loose): relics lift a constraint | Three (l.221-225); the first lifts the burst and keeps a cost | One: two doors every night (l.261) | Three (l.257-259); Doorstop is the one that starts the lock for free | One: two slams (l.69-70) | Two: Double Latch, Doorstop (l.78) |
| L25 (loose): a few archetypes | Three different shapes, and dares | Three; two are one shape | Three | Four | Two, one dead |
| L27 (loose): buffs and debuffs, applied and read | Thin: four statuses, "A3 writes them" (l.235-239) | A table of five, each with its appliers and readers (l.82-88) | **The best:** a table of eight (l.201-210) | Eight in a paragraph; some have no reader (l.281-285) | Three (l.70-74) |
| L28 (loose): something pays for variety | Mixed Company, Odd Couple (l.242-243) | One of Each (l.229-230) | Never Seen Anything Like It, Mixed Bag (l.212-214) | Variety Hour (l.286-288) | Two Kinds of Prize, a fixed rider (l.76) |
| L133 (loose): snowballing stays | The scarecrow; crowding pays the square (l.307) | Fresh catches pay double, which buys more (l.270-272) | One catch can empty a room (l.455-458) | A slam's scare brings the next to its line | Little: nothing carries from turn to turn |
| P1 (kept): a large upside with a steep cost of its own | The pot lures everything, ready or not, and loses the boss alone (l.205, l.533). The tally's cost is thin | **The best:** a prized thing hits harder all fight; a scared thing braces and hides (l.225-226) | Loud's builders are loud; a short cage corners the rest. Shut-in pays once and then nothing (l.241) | Each route's deck pays; the hundred deck pays the most (l.413) | Steep enough that the payoff never fired (l.68) |
| B1.4-risk-relics (kept) | Three: one softens, one raises, one leans in (l.167-169) | Three (l.190-191) | Three (l.263-265) | Two and a card (l.124-126) | One (l.78) |
| B5.14-office (kept) | The story's Rest and Shop rooms; no act of its own (l.314-317) | The same; the block pays with no act (l.445-448) | The same (l.314-318) | The same (l.144-145) | The same, in the most detail (l.140) |
| LN13 (kept): the routes named, each with what it asks | Three, each with its count and its cost (l.203-207) | Three, with one honest failure reported (l.249-257) | Three, with the partners-without-the-scaler arm too (l.540, l.544, l.548) | Four (l.268-273) | Two, with the failure reported (l.223) |
| P17: the report ends with done and open, and offers nothing more | Yes | Yes | Ends on what is open; what was done is in its tables | Yes | Yes |

## 4. The gate, part by part, and the names

The gate's words are T3's in `yard/harness/graph.ts`. No check is registered; this is what each draft's document says
against each part, read against `docs/yard/harness/X4-contract.md`.

| Part | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| The module's contract fits | Section 11 (l.413-455), member by member. Needs two things core lacks: a card's `mech` operation, and a "caged" defeat | Section 11 (l.361-403). Needs a floor on a thing's health and the `cardPlayed` hook the contract left out | Section 13 (l.320-373). Needs a cage verb, `cardPlayed`, and enemy health unused. `secondWay` is "not declared" (l.322); the contract's type asks for a boolean | Section 4.2 (l.168-188). Needs `cardPlayed`, a scare that passes Block, a "caged" defeat, Block that stays | l.144-158. The only one that needs no `cardPlayed`: every card resolves in the payload. Both earlier games resolve their cards there too |
| Three or more growth systems (L9) | Four (l.176-183): the deck, pages, trophies, the block | Four (l.196-207): the same four | Three over the run (the deck, better faces, trophies, l.228); the four it leads with are counts inside one fight, and the block does nothing (l.309) | Five (l.244-252); one is inside a fight, and the block's is the reputation of section 2 above | Three (l.60-64), with the deck and its better faces counted as one and one that is marks inside a fight |
| The risk module writes none of the defining module's state (L62) | Dares: their own list, a hit a turn later, a draw (l.164-166, l.438-440). Holds | Promises: billed in prize money after the fight (l.186-189). Holds; no fight of its simulation ever pays the bill (l.516) | Prizes: holds by the contract's letter (l.164-165, l.356-360). Not by the row's words: what comes for a prize opens a shut door, "and a caged Euclid can get out by it" (l.162-163). That is progress taken by the drawback | Promises: their own count, a hit at the next turn's start (l.127-128). Holds | Overtime: its own bill, with the test named (the defining JSON equal across the risk hook, l.188). Holds |

The bands LN13 names, on each draft's own readings: `bold.spike-proved` would pass draft-1 and draft-2 and is at risk on
draft-3 (Shut-in among random cards). `bold.routes` would pass draft-2 and draft-3, and fail draft-1 with one route over
the line. `bold.one-route` is at risk on draft-4 (the prize deck) and on draft-1 (the pot is three times the next
route). None can be read on draft-codex. None of this is the harness's reading: the measure does not read a cage yet.

**Names (LN12 (1) and (2)).** `entries.py check` exits 0 on all five. `belongs.py check` exits 0 on draft-1 and
draft-codex; on draft-2, draft-3 and draft-4 it lists only lines of their copy-check sections, which name the works
on purpose (draft-2 l.297-322, draft-3 l.397-413, draft-4 l.292-315). One name to change: draft-2's seat checked its
names against the wiki's entry titles and found Mystery Box is one (its report, "Faults found and fixed"); draft-4
uses that name (l.120). I did not run that check myself: the titles list is in draft-2's scratch, not the lane.

## 5. Each draft: what to take, what to drop

### draft-2 (first)

Take:
- **One door a night as the end-turn payload**, with tonight's Pull against a need shown on the thing (l.52-63).
- **The fresh catch** (l.76-78): the reason not to wear a thing down, paid in the run. It is why the searching
  player holds a card back (l.289-293).
- **Each route's cost in its own kind** (l.225-226): the prize that makes it hit harder, the fear that makes it
  brace and hide.
- **The card table with a format beside every card** (l.119-136), and the check of every name against the wiki's
  entry titles.
- **The status table** (l.82-88), and promises billed after the fight with a walkout for an unpaid one (l.177-185).
- **Guests counted, not every catch** (l.95-97, l.251-253): a boss's callers feed nothing the player did not arrange.

Drop:
- **Ten days a fight by themselves** (l.150-158). Keep the cells and their chalk as the story's dress; take the
  played hundred days from draft-1 or draft-4, or the count in section 2.
- **Fear as Prize's twin** (l.226). Give Fear a count of another shape: the things scared at once across the room,
  since Lights Off already scares every thing (l.127).
- **A bar that reads as health.** Take draft-1's nerve that Fright fills (draft-1 l.64-67), so nothing in the game
  has health to lose and the floor of 1 (l.39) is not needed.
- **Brace as the class** (l.44): a number added to a number. Draft-3's and draft-codex's classes say what holds a
  thing.

### draft-1 (second)

Take:
- **The pen that must hold what runs into it**: bars against strain, the burst, hold or shut (l.71-95). It is the
  decision the greedy player fails.
- **The hundred days as a lock on the door** (l.116-122), with both arms measured, and the boss caught by it
  (l.283-287).
- **The pot and its cost in one fact** (l.126-129): it lures everything near enough, ready or not.
- **Dares** (l.156-166): the format's own bet, billed only when lost, with three relics that lean in (l.167-169).
- **Crowding pays the square of a cell's head count** (l.307): a large upside whose cost is the bars to hold them.
- **The High Ceiling** (l.221-222): it lifts the burst and keeps a cost.
- **Nan's three as one trophy a route** (l.186-191).

Drop:
- **The free hold of a Safe thing** (l.29-30, l.78), by the count in section 2.
- **Ten Thousand Years** (l.224).
- **Three sticks of chalk as energy** (l.20, l.133, l.594), unless the synthesis finds the pen needs a price: three
  of the five drafts run with none, and with it the turn's frame is the reference's.
- **The stand-in names** (l.563): take draft-2's way of naming.
- **A day for each stick left unspent** (l.86): the draft's own fork doubts it (l.585).

### draft-3 (third)

Take:
- **Every card makes noise, and the strongest card in hand is the one he does not play** (l.12-18, l.447-449). It
  is LN19 as the rule of the fight.
- **The class as what holds a thing** (l.142-146): a cage; a cage with the doors shut; a cage for a hundred days.
- **The room's doors** (l.73-79): the story's own built thing, and the Porter's verb.
- **The Porter's way in, After You** (l.284-288).
- **The status table** (l.201-210) and the three risk trophies (l.263-265).
- **The simulation's method**: two pools, health carried through an act, and each route read with its partners and
  without its scaler (l.526-557). The next round's readings should be made this way.
- **Loud**, the one route that is clean (l.191, l.240).

Drop:
- **The lock that grows by itself, and Doorstop** (l.192, l.258), by the count in section 2. Do not take the lock's
  step as the lever (l.569).
- **Things caught this fight as Pile-in's count** (l.193), by the count in section 2.
- **"Gone up ahead"** (l.93-95, l.339-340). A thing that ran out waits at a chalked door and comes in when the last
  loose thing is caged, so the room is not won around it.
- **A prize's arrival leaving a shut door open** (l.162-163). Let it come in and shut the door behind it; the bill
  is the thing itself.
- **In-fight counts listed as growth systems** (l.222-227): name the run's.

### draft-4 (fourth)

Take:
- **Marks that only play adds** (l.92-93, l.100): the hundred days driven by cards, never by waiting.
- **Sign Here and Count Them In** (l.270): the count is things that signed, fixed on evidence (l.482).
- **Last to Leave reading Block kept** (l.273), a route no other draft has.
- **The slam that scares the room by the caged thing's class** (l.65-67): a Keter going in frightens more than a
  moth.
- **The play button that names its slam** (l.56-57), and two answers to hidden intent (l.332-335).

Drop:
- **The reputation of one line for every five caught** (l.139-140), by the count in section 2.
- **Let go after a fourth bolt** (l.80-81).
- **Grand Prize at a flat three promises** (l.119-120), by fork F1's second arm.
- **The name Mystery Box** (l.120).
- **The Copier opening a cage** (l.111): the story gives a broken hold to the Porter.

### draft-codex (fifth)

Take:
- **The class as a procedure** (l.21): a crossing; a led crossing; a led crossing and a braced latch. A Safe hold
  can come with a heavier hit than a Keter one (l.23).
- **What the routes measure needs for a game that deals no damage** (l.183): extra cages made and health saved,
  against the same fight with the count flattened.
- **The test for L62** (l.188): the defining module's JSON equal across the risk hook.
- **Nothing hidden** (l.82), as the simplest answer to B5.23.
- **Padded Harness** (l.78): one trophy that raises the risk's upside and halves its bill.

Drop:
- **The variant as the default** (l.33, l.35): LN7's example is the default until evidence moves it.
- **The hundred presses of Next day** (l.31): a count that changes nothing in a fight or a run.
- **Keep the Prize as written** (l.68): its own simulation never reached it.
- **The shop refusing the last direction card** (l.45, l.140): a rule that exists because a deck can strand itself.
- **The run layer** (l.134-142): it is the story's.
- Its prose: the turn is the hardest of the five to follow cold (l.15-19).

## 6. Late notes, as the file stood at my last read (LN6 to LN28)

- Taken, as rows this report judges by: LN7 (section 3), LN10 (section 3), LN12 (its third line in section 3, its
  first two in section 4's names), LN13 (sections 2 and 4).
- Not mine, placed at other stages: LN6 and LN9 (T1), LN8, LN11, LN15, LN18, LN19 and LN21 (T2), LN14 (T4), LN16,
  LN17, LN22, LN23 and LN25 (T6), LN24 (T6 and T2), LN20 (the harness), LN26, LN27 and LN28 (T7). Where a draft
  touches one (LN19's fear as draft-1's and draft-3's rule), section 3 says so under the row it bears on.

## 7. Done and open

Done: the five drafts ranked by their simulations and then through the owner's rows and the stage's checks; every
route read for one that asks nothing, with the count to arrange instead; the gate's three parts read on each draft;
both names tools run on each; what to take and drop from each, by line.

Open, worst first:

1. No draft's routes can be read by `bold.spike-proved`, `bold.routes` or `bold.one-route` today: the measure reads
   health lost, and a cage is not that. No ask holds it. Every draft leaves it to T4, and this seat writes no ask.
2. No draft is whole through the rows. The one ranked first has no played hundred days and a bar that reads as
   health; the synthesis has to lay draft-1's pen or draft-3's fright on it, and that pairing has no simulation.
3. Draft-4's Mystery Box was found against the entry titles by draft-2's seat, not checked by me.
