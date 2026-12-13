# T3 r1 p0, judge-bold: the five mechanic drafts, ranked

The lens: is it bold. A big payoff with a steep cost of its own, nothing averaged down.

Line numbers are lines of `docs/yard/last-train/mechanic/draft-<seat>.md` in the gameplay lane. Every number below is a
draft's own, from its own simulation. I checked two against the seats' output files (draft-4's `final-players.json`,
draft-3's `out-dev/players.txt`); both match their reports. I changed no file but this report and my notes.

## The ranking

1. **draft-4** (the red line). The only draft where the overload is a rule of the boiler that every deck can reach, the
   train that plays itself is a run's work and comes later act by act, and four separate things break the game.
2. **draft-2** (the train runs first). The widest margin between its players and the two largest spikes of the round. Its
   overload's own cost measures as close to nothing, and its strongest trains come in Act 1.
3. **draft-1** (the Consist, with Soot). Sound evidence, the largest population, and the least bold design: it names the
   bold reading twice and declines it.
4. **draft-codex** (the seam). The boldest payoffs on paper, with no cap. Both of its working routes stand on a count
   that rises by itself each turn, its searching player seldom installs anything, and its populations are thin.
5. **draft-3** (the steam line). The steepest cost of the round and no payoff to match it: the train and the hand eat
   from one boiler, so the train replaces the hand instead of adding to it. Its greedy player does as well as its
   searching one.

No draft is another game's turn under new names. draft-1 sits nearest the reference's Powers; draft-3 says of itself
that its short fights have "the reference's Powers' shape" (l.667-670).

## By the simulations first

| | Searching against greedy | A real choice in a turn | A spike that goes off |
|---|---|---|---|
| draft-4 | 108 against 68 runs won of 200; 4.3 against 7.0 health a fight in Act 1 (l.523-530) | hold Heat past the line or vent it; the greedy player highballs more and loses more | the herd route 5.42 with its partners against 1.7 alone; the Company Town felled in four turns for 5 health (l.371-404, l.547-555) |
| draft-2 | 9.2 against 20.4 health a fight; 23% of runs against none (l.668-684) | the highball: greedy never takes it, random takes it blind, both do worse (l.686-689) | the Works 91.5 against 33.5 alone, the Dining Car 70.9 against 24.3; largest turn seen 154 (l.740-757, l.794) |
| draft-1 | 11.4 against 19.0 health; bosses 96, 73, 69% against 81, 50, 52% (l.700-705, l.834-836) | play or couple on every card; 99% of late turns differ from doing nothing | about twice: Firebox 36.1 against 19.7, Shunting 39.4 against 18.9; Salvage none (l.716-727) |
| draft-codex | 78 against 64 of 84, and its beam reads the deck's order when it draws (l.343, l.347-353) | 10 of 11 turns, too few to read | peaks of 90 and 224 with partners, four games an arm (l.357-363) |
| draft-3 | none: greedy wins as many fights, and more at the Devil, 25 against 22 (l.651-665) | the mark and the hand; 19 of 23 turns | 3.23 and 3.13 with partners in the long stress fight only; the Shift is under the line (l.678-691) |

Two things the tables do not show:

- In draft-3 the better player uses the train less. The cars' share of the damage is lower for the searching player
  than for the greedy one through Acts 1 and 2 (its `players.txt`, Act 1: 5% against 7% in plain fights, 11% against
  27% in hard ones). A defining mechanic the stronger player leans away from is not the payoff.
- In draft-codex the searching player chose one Steam Hammer install, three Salvage Crews and no Double Shift, Dead
  Man's Switch, Dining Car or Coupling Rod in 84 games (l.367). Its ordinary full train against half is 42.10 against
  42.77 health (l.383). The install verb is priced so that it is seldom used.

## LN280's four numbers, side by side

Each draft defined the self-playing state its own way, so the rows compare shapes, not sizes.

| | Payback of a coupled card | The train that wins with nothing played | Turns after it that still differ | Full train against half |
|---|---|---|---|---|
| draft-1 | turn 2 for most, turn 3 for Coal Shovel; three cards only when arranged (l.746-755) | 25% of runs, in plain fights; never at a boss (l.781-784) | 99% | bosses 73% and 69% won against 0% (l.795-805) |
| draft-2 | turn 2 to 4; Salvage Crew 6 (l.698-709) | strict: 13% of fights; first in Act 1 for 62 of 80 runs; 0 of 73 Act 3 hard fights and bosses (l.787-791) | 84 to 86% | 1.6 to 4.3 health a fight (l.809-814) |
| draft-3 | makers 3 to 4; Steam Hammer and Coupling Rod never within 9 (l.706-715) | 23% of fights at any turn, 5% by the second (l.725-734) | 83% of 23 | from 9 worse to 9.5 better (l.749-756) |
| draft-4 | run 1 to 4 (l.576-588) | strict: 1, 5 and 15 runs of 200 in Acts 1, 2, 3 (l.599-605) | 43% of 37 | 9.4 against 14.3 in Act 2; runs won 112 against 39 (l.621-628) |
| draft-codex | turn 1 to 3 when planted (l.369-378) | 8 of 84, late in the fight (l.381) | 10 of 11 | 42.10 against 42.77 in ordinary play (l.383) |

Read for LN223 ("getting there is the challenge"): draft-4's rate rises with the act and reaches hard fights and
bosses. draft-1's rises too, in plain fights only, and never reaches a boss. draft-2's falls, and the draft says so
(l.796-801).

Read for LN224: draft-4's 43% is the weakest in the round and rests on 37 turns. It is the number to measure again
first if draft-4 is the base.

## Routes that ask nothing, and the count to arrange instead

A cap is not offered for any of these.

| Draft | The scaler | Why it asks nothing | The count the player should arrange |
|---|---|---|---|
| draft-4 | Steam Hammer on banked Heat (l.247-251) | the locomotive makes Heat every pass by itself (l.25-26) and Heat stays, so any common maker is its partner: 9 of 24 random hands clear (l.551, l.557-565) | Heat the cars ahead of it made this pass. Banked Heat then feeds only the red line |
| draft-4 | the herd: the caboose's kick, Stampede, Roof Riders (l.29-30, l.199-201) | arranged on the chart, but in a fight it keeps no place, fires every pass and doubles in a highball | heads riding cars that ran this pass: the herd sits on the carriages, and a boarded, loose or bare car's riders do not count |
| draft-2 | Bellows, "1 Heat for each car ahead of it" (l.218) | laid last behind whatever is in hand; the draft lists it as a synergy to find (l.938) | cars ahead of it that made Heat this run, as draft-4's Firebox reads the car ahead (draft-4 l.187) |
| draft-2 | Armour Plate, "2 Block for each car coupled"; Flywheel played, "3 for each car coupled" (l.230, l.224) | any cars feed them | Armour Plate: the cars a foe's intent brackets this turn. Flywheel played: repeat fires this turn, its coupled face's own count |
| draft-2 | Dining Car as worded: 1 energy every turn (l.207, l.725-727) | the opening draw pays it; the draft calls it the strongest jade car | cards the train drew past the hand, draft-1's reading (draft-1 l.258-259). The wording is the owner's, so this is his to say |
| draft-3 | Express, "2 for each car ahead" (l.244) | any free car feeds it; it sits at the spike line among random hands (l.345-346, l.897-898) | cars ahead that acted this run, the draft's own test |
| draft-3 | Dining Car at cost 0: 1 Heat every turn (l.231, l.710) | "for nothing", in the draft's words | cards the cars drew |
| draft-3 | Pressure Hammer, damage equal to Heat, read and kept (l.242) | the firebox raises Heat every run by itself; never read three ways | Heat made this run |
| draft-codex | Boil Pasture, 3g(g+1) on groups of banked Heat (l.178) | Heat has no limit and no cooling (l.111); one Coal car raises it every turn; a filler hand reached 60 and the waiter cashed 918 (l.363, l.387) | groups of Heat made this turn |
| draft-codex | Crosscut, 4b(b−1) on Brand (l.179) | one Brand Iron car adds a Brand every turn | Brand put on this turn, or Brand from different cars |
| draft-1 | Salvage (l.316-325) | the reverse fault: its partners do as well without the scaler, 32.1 against 24.7 (l.721-723) | none: the payoff is too small. Give it a cash-in that costs the hand, as draft-codex's Bill of Lading does (draft-codex l.180) |

Ways to break the game, counted: draft-4 several (the herd, the long train with Dead Man's Switch, overload, fitted
cars; Steam is pool-fed). draft-2 two large (the Works, the Dining Car) and two small. draft-1 two at about twice.
draft-codex two, both on self-raising counts. draft-3 two, one of which asks nothing.

## Each draft through the lens

### 1. draft-4

Take:
- **The red line** (l.54-55, l.67-72). Heat past it and the whole train runs twice. It is the owner's "overload the
  machine on purpose" as a rule every deck can reach, shown on the gauge all turn.
- **Fitted cars** (l.46-48, l.353-357). A Water upgrade also couples the card before every fight's first run, paid
  with the rest not taken and a carriage held in every fight. This is what makes the self-playing train a run's work
  (l.660-662: without it, 1 run of 60).
- **A hit on a car knocks it loose and Block does not stop it** (l.82). The train is never armour.
- **The Hold**: cards lost for the run if the Hangman falls first (l.110-116).
- **Dead Man's Switch inside a highball** (l.253-254), and the fittings that lean into the risk: Brass Gauge, Spark
  Arrestor (l.218-219).

Drop or change:
- **The scald's unit** (l.68-72, l.655-656). It bills 1 for every 2 Heat past the line, so a turn ended 1 past the line
  buys a doubled run for nothing. The searching player pays about 2 health a highball (its output: 1.32 and 1.94 scald
  a fight at 0.62 and 0.74 highballs). That is not steep. The bill should grow with what the highball bought: one for
  every car the second pass fired, draft-2's unit (draft-2 l.115). The Boiler's own clause stays as the owner wrote it.
- **The locomotive's free Heat** (l.25-26): the named cause of pool-fed Steam (l.561-565).
- **The herd's kick that holds no place** (l.29-30), as the table above.

### 2. draft-2

Take:
- **Cut Loose ahead of Dead Man's Switch** (l.226, l.305-307): the whole train twice a run for 1 energy and a card
  laid again each turn, stated on no card. The best hidden break in the round.
- **Drag that only a highball clears** (l.134, l.161): a reason on the battlefield to overload. Under draft-4's rule, a
  highball clears the torn line.
- **The hook's bait** (l.401-412, l.457-460), and a card lost for the run when the engine falls first. As built, 62 to
  67% of what the hook takes is a starter, so the loss is mostly a free removal (fork F6). The bold mend keeps the
  owner's rearmost carriage and makes bait cost something: the hook takes the place with the card, as draft-codex's
  does (draft-codex l.72), so each bait is a carriage gone for the fight.
- **The rules measured the other way** (l.826-831). The train run at the whistle wins three times the runs. That is a
  boss fitting, not a discarded rule: one that removes the constraint so a player can go all in (L21).
- The two scalers it caught and mended: Flywheel and Whistle Stop (l.768-770).

Drop:
- **Cinders as built** (l.115-121). A highball without them changes runs won from 17.5% to 22.5% (l.828-830, l.837):
  the 2 energy is the price and the Cinders are not. They have two exits (burn away after one whistle, or couple for 0)
  and the usual highball is a finisher whose bill never comes (l.405-410, l.688).
- Bellows, Armour Plate, Flywheel's played face and Dining Car as worded (the table above).

### 3. draft-1

Take:
- **Soot bites harder the more is coupled** (l.177-178). The overload's price grows with the engine. Keep the
  principle whatever the risk is called.
- **Runaway Boiler coupled costs twice the health** of it played, 20.3 against 9.9, for a run worth 32 (l.753). P1 as
  measured. Do not soften it.
- **Tally Car paid for agains**, after it was caught paying for being laid last (l.344-346).
- Foes that read the train: the Auditor's 3 for every full carriage, the Devil reaching for the car that hurt him most
  (l.165-168, l.544).

Drop:
- **The hook for the fight only** (l.943-945). The draft writes "the bold reading" and declines it.
- **Snowplow halved** (l.393-395). Averaged down. Let it spend the Block instead, as draft-4's Ram does (draft-4 l.202).
- **One overload card** (the Boiler) and Overdrive on two (l.234, l.250): the risk is in the pool, not in the rules, so
  most decks never meet it.
- Its spikes stop at about twice, and no train plays a boss (l.911-914).

### 4. draft-codex

Take:
- **Cash-ins that consume the whole stock, with no cap** (l.178-182): the right shape of payoff, once they read a
  count made this turn.
- **A destroyed car is gone for the fight**; nothing is picked back up (l.17). The Hangman's hook takes the place with
  its card (l.72).
- **Reopening the valve doubles again and the bill with it** (l.60).
- The planted train: 27.06 against 41.08 health (l.383). A train that starts built is worth a third of a fight. That
  supports draft-4's fitted cars.

Drop:
- **Bearing Wear** (l.90, l.117): a rising tax on every Block, with no payoff attached. A cost alone is not bold.
- **The cab Whistle** (l.19): an answer always in hand softens every loss the foes deal.
- **The stolen card always back after the fight** (l.405): take draft-2's and draft-4's loss for the run.
- **A starter installed for 2 energy** (l.23-26): the price that keeps the searching player off the train.

### 5. draft-3

Take:
- **A hit that passes Block hurts Daisy and knocks the car loose** (l.146-149).
- **Steam Whistle**: when the boiler scalds you, every foe takes three times as much (l.377). The risk turned into the
  payoff.
- **The upkeep reading as a measure** (l.693-695): with cars free to run, filler clears 58% of hands. Every other
  draft's train should be read for that.

Drop:
- **One boiler for the train and the hand** (l.80-82, l.110-111). It conserves a turn's output: a coupled Steam Hammer
  never pays back (l.712), the owner's three-card engine leaves the hand 1 Heat of the firebox's 3, a full train is as often worse as better
  (l.749-756), and the cars deal 5% of a plain fight's damage (l.667).
- **Scald as built**: turned off, nothing changes (l.804).
- Cowcatcher and Iron "kept below the line on purpose" (l.355-358): averaged down, in the draft's own words.

## For the synthesis, in four lines

- Base on draft-4: the red line, fitted cars, cars knocked loose through Block, the Hold.
- Bill the highball by the cars its second pass fired, and take Heat away from the locomotive (the starter's Whistle
  then needs its Heat from a card: draft-4 l.561-565 names that cost).
- Graft draft-2's Cut Loose and Switch, its Drag, and its train-at-the-whistle as a rare fitting.
- Every scaler reads a count made this pass or this turn, never one that a single car or the engine raises while the
  player waits.

## Late notes

Read at the start, at each append to my notes and before finishing: 23 rows, LN209 to LN225 and LN275 to LN280. None
was added while I worked. LN280 is newer than the brief's launch list; its four numbers are the table above.

## Done, and open

Done: the five drafts read in full, ranked by their simulations and then by the lens, with what to take and drop from
each by line, and each route that asks nothing with the count to arrange.

Open:
1. The drafts' self-playing states are defined five ways, so LN280's second and third numbers do not compare in size.
   The synthesis needs one definition (draft-4's strict one is the nearest to LN223) and one run of it.
2. Billing the highball by cars fired is not simulated in draft-4's rules. It is a recommendation to test, not a result.
3. Dining Car's "third card" is read three ways across the drafts. It is the owner's wording; draft-2's fork F5 holds it.
