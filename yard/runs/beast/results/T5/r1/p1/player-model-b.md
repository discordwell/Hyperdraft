# T5 r1 p1: player-model-b

Seat: a model player with the engine's tools, playing to win. I played three whole runs of the probe's Act 1 on Hard
through `pnpm play:session`, on the as-decided rules, and read the job's result (`run/jobs/T5/r1/p0/`) first.

- Run 1, seed 1000703 (dev index 100): a plain deck of 23. Won, 50/70 health left.
- Run 2, seed 1000710 (dev index 101): the Hype route (Megaphone, Hype Man x3, Crowd Barrier). Won, 39/70.
- Run 3, seed 1000717 (dev index 102): the hundred days (Tally, A Week Goes By x2, Jump Cut x2, the Tally Stick). Won, 49/70.

The turn-by-turn log (what I did each turn and why) is in `run/notes/T5-r1p1-player-model-b.md`. The runs and the
scripts that counted them are in my scratch folder (`yard-trunk-lanes/beast/scratch/T5/r1/p1/player-model-b/`:
`run1/` to `run3/`, `tools/stats.ts`, `tools/drift3.ts`). `play:session replay`, `summary` and `turns` cannot rebuild
these runs (ask `T5-out-shared`, below), so the counts come from `tools/stats.ts`, which rebuilds each run forward by
its logged keys.

## What I used, and how often

Over 60 turns, 26 fights, 3 bosses:

| Action | Count |
|---|---|
| Doors shut | 30 (every fight ends on one) |
| Door held with something in the pen | 19 of 49 presses with something in the pen (39%: 33%, 29%, 53% by run) |
| Bursts | 0 |
| A playable card kept in hand at the press | 44 of 60 turns (73%) |
| Dares (I Bet I Can) | 11 played, 11 won, 0 forfeits, 110 gold; played on 11 of the 14 turns one was in hand |
| Megaphone | 3 played, 1 useful (the boss at Hype 15) |
| Crowd Barrier | 2 played (20 and 15 bars) |
| Day cards | Tally 6, A Week Goes By 8, Jump Cut 6 |
| Most days on a door | 17 (the Hall Monitor), 56 (run 3's boss); the lock never fired |
| Damage taken from a boss | 0 in all three boss fights; each won on turn 3 |

Cards played most: Put Up Bars 65, Lean on It 61, Surprise! 56, Duck 28, Steel Bars 22.

## How it plays from this seat

Bars are the scarce resource, not Fright. Every card is loud, so Fright comes with any hand; the question each turn is
how many bars I can put up and how much panic my own noise adds. The turn is arithmetic I can do exactly from the
screen: each loose thing's Fright, its push, and the pen's forecast line ("At the press: two run in; the push will be
24 against 26 bars: it holds"). The forecast was right every time but one (the High Ceiling case below).

The lines that won every fight:

- **Land each thing exactly at its nerve.** Noise hits every loose thing; an aimed card adds its number to one. I
  solved for "loud total L plus aims" so the things I wanted landed at nerve and the rest stayed under it.
- **Hold the small ones, catch the big one.** In all three boss fights I put the two moths in on turn 1 and held the
  door: they lost every move, they frightened the boss 2 a turn, and the bars stayed up for him. Shutting them would
  have reset the pen to 0 bars. Each boss went in on turn 3 behind 63 to 99 bars.
- **Make the right card the quiet one.** With Indoor Voice, Steel Bars first is 10 bars with no noise.
- **Keep loud cards when things are already in the pen.** In the boss fights I kept I Bet I Can and Hello on turn 1:
  with two moths going in, each loud point is 2 more bars of moth panic.

## Surprises (the rules gave something other than what I expected)

1. "Night Guard 1 loses 5 to Bleeding." Every scare and every Loud number is told as Bleeding (ask `T4-fright-say`,
   open). Fright past a thing's nerve is not told at all: no line says panic went up, though it costs bars.
2. The enemy list says "Night Guard 1: nerve 2/14" (nerve left) while the pen says "Fright 12 of nerve 14" (Fright
   filled). The same bar is read in two directions on one screen.
3. "Indoor Voice: " and "Stunt Mat: ": every trophy offered, at a Hard fight or a Stores, has no words (ask
   `T4-relic-words`, open). I chose trophies from the synthesis, not from the screen.
4. Nan: "I've kept these for sixty years. Take one." No choice follows; the screen goes to the map. The synthesis
   (7.3) makes her three things the first choice of a run.
5. With The One with the High Ceiling and a short pen, the forecast said "the push will be 50 against 44 bars: it
   holds", and "End turn: shut the door" was offered. Taking it (on a copy of the run) held the pen instead, with no
   line saying the door did not shut, and the rattle took 12.
6. At Ruth's Read, "I Bet I Can+" is offered and is the same card: its face does not change (cards.ts `bet_i_can`).
7. "Four night guards have barricaded themselves in the boiler room": the room holds three.
8. "8 stops are unknown until reached" still showed at the guard post, when every stop ahead is known.
9. "+0 gold, 24 in all." after every fight (ask `T4-money-words`, open).

## Turns with one plain choice

- Every turn a thing stood at its nerve, the aimed cards had no target ("Hand (it needs a target, and none can be
  aimed at now)"). The turn was then bars only.
- The last turn of each boss fight: the boss started at his nerve, so the only play was quiet bars and Block, then shut.
- Run 1, Two Guards turn 2: a third Surprise! pushed one guard 5 past its nerve (push 21 against 16). Keeping it was
  the only play.

## Rules I read twice

- Panic: Fright from noise keeps landing on a loose thing after it reaches its nerve, but not on things already in
  the pen. Pen things are safe from my noise; things running in at this press are not.
- A day card chalks days only while someone is already behind the door when it is played. On turn 1 nobody is, so A
  Week Goes By on turn 1 is 2 bars and 4 Block and no days. I learned this in the Hall Monitor fight.
- "Held" lasts one press. To keep a thing from acting I had to hold again each turn, and it rattled each time.

## The forks

The job's numbers first, then my play. I could play only the as-decided arms: the text game cannot play an arm (ask
`T5-armplay`, open, filed by another seat). `session.ts` would play a content override from `YARD_BLIND_DIR`, but
planting one by hand is the harness's work (B5.18), so I did not.

### 1. hundred-days (the owner's; stays open to stop 1)

- Job: the tally changed the line in 1.3%, 11.9% and 5.6% of fights at Act 1, 2 and 3 as given, and 18.1%, 37.5% and
  29.4% under count-up. Fights won, bosses and health lost are level.
- My play: the tally changed my line in 0 fights. The most days on a door were 17 and 56. In run 3 I built for it on
  purpose (Week x2, Jump Cut x2, Tally, the Tally Stick) and the bars still caught the boss before the lock, at 56 days
  on turn 3. In an Act 1 run the lock needs two Jump Cuts, two Weeks and a door held for three turns. It is an Act 2
  and 3 route.
- My play favours: count-up on the fork's measure, since it changes more lines. Under count-up, 56 days would have
  been 5 bars in a fight where I had 76.
- Routes: as given leaves the days route a late, all-or-nothing count: it asks the player to hold a door three turns
  and play days cards only while someone is behind it. Count-up pays a little from the tenth day and never catches
  past the bars.

### 2. burst

- Job: the greedy-to-reference health gap is 3.08 as decided, 3.47 braver and 5.64 stays. Bursting twice running:
  0, 0 and 1.05% for the reference player. By its written direction, stays wins (widest gap, under 1 in 20). Stays
  also drops the days deck's acts cleared from 100% to 70%, and that deck bursts twice running in 5.6% of fights.
- My play: 0 bursts in 60 presses. The forecast shows "it bursts" before the press, so a careful player never presses
  into one, and this fork prices only a mistake.
- My play favours: none of the arms. Routes: as decided and braver leave all three route decks clearing every act for
  the reference player. Stays leaves the pot and Hype whole and takes 30 points off the days route, the route that
  holds doors.

### 3. strain

- Job: a card kept in hand on 74% of turns as decided, 66% strain-lower and 82% strain-higher. Strain-higher is
  outside the band of a third to four fifths. Plays-everything clears fewer acts than greedy under every arm.
- My play: kept on 73% of turns (44 of 60), the job's figure. Act 1 on Hard was easy: three wins of three, each boss
  fight taken with no damage, 20 to 31 health lost a run. Strain-lower would make it easier.
- My play favours: as decided on the strain axis. Strain-higher is the harder game the owner tunes for, but it breaks
  the band. I have no reading of the size axis: I played Act 1 only.
- Routes: as decided leaves all three. My Hype run shows what the route asks for: its bars come from Crowd Barrier.
  Until that card arrived (fight 6 of 9), Hype Man was loud 3 for nothing, and the Showers (three Drain Hands, push
  21 against 16 bars a cycle) cost 12 health.

### 4. rattle

- Job: the door was held on 10.7% of the turns it could be as decided, 10.3% safe-free and 11.2% flat. By deck: the
  starter, plain, pot and Hype decks 0%, the days deck 44%. Class spread 0.16 to 0.18 in all arms: flat.
- My play: held on 39% of those presses (19 of 49), inside the band of a fifth to a half, with plain, Hype and days
  decks alike. I held Safe and Euclid things for one or two turns and never a Keter; a Keter went in on the turn it
  was shut. My holds rattled 1 to 3 bars a turn.
- Theory of the gap: the reference player holds only when the days pay for it. It does not see what a hold buys the
  next turn: the held thing loses its move, frightens the loose ones 1 a turn, and the bars stay up for the big
  thing, where a shut resets the pen to 0 bars. Under LN90, the job's held share reads that player's habit, not the
  rule.
- My play favours: as decided (1, 2, 4). A held moth still costs a bar and earns a day, so the hold I made in every
  boss fight is a choice with a price; safe-free makes it free. Read this fork again with a player that holds.
- Routes: every arm leaves all three. The rattle sets how much the days route's door costs: rattle days a fight are
  0.29 as decided, 0.51 flat and 0.11 safe-free.

### 5. dare

- Job: as decided, played 48%, won 95%, 0.60 health a fight to forfeits, and a run ends level with the plain run
  (health -0.8, cards +0.15). Two-for-cards: won 59%, 3.8 health a fight to forfeits, 17.7 health poorer.
- My play: 11 played, 11 won, no forfeit, 110 gold, which bought about 5 more cards. Played on 11 of the 14 turns it
  was in hand (79%, near the band's top). I played it only on turns my plan already shut two, so the bet never bit.
- My play favours: as decided. Routes: dares feed every route's shop, and ask the player to plan a shut on two by next
  turn, which is the plain play in rooms of two or more.
- But see finding 5: I Bet I Can is the strongest noise card in the pool.

### 6. megaphone

- Job: as decided, the Hype deck won 100% with growth 0.77 [0.71, 0.83]; nearest won 41% with growth 0.18. Both read
  under the plain deck.
- My play: as decided, Megaphone is a boss card. At Hype 10, one aimed Surprise! put a 19-nerve rat 9 past its nerve,
  9 bars of panic, so I left it in hand. On the boss at Hype 15, two Surprise! did 42. Nearest would add Hype to every
  card's nearest thing: every small thing overshoots.
- My play favours: as decided. Routes: Hype's break is Crowd Barrier (bars by Hype), not Megaphone (Fright, which is
  never scarce).

### 7. hidden

- Job: 26% of a hider fight's intents hidden; found before acting 35% (starter 41%, plain 25%). This is under "more
  often than not", so the direction says Found You! gets cheaper and the fork is read again.
- My play: I met the hider twice (the Coat Rack's chair) and found it before it acted 0 times of 2. Its intent never
  mattered: a Safe chair hitting 4 to 6 into a hand of half the deck with Block in it. I caged the moths first both
  times.
- Theory: hiders go unfound because nothing they hide is worth finding, not because Found You! costs Loud 2. A cheaper
  Found You! will not move the share. Test: give a hider the room's biggest move (or hide an elite's), and read the
  share again.
- My play favours: as decided. The hide-and-seek joke costs nothing, but at Act 1 it tests nothing.

### The gate: "each fork has a named measure and direction; at most two forks stay open"

- Named measure and direction: `yard/games/beast/bible/forks.json` names both for all seven forks, written at T4 before
  the job. Above, for each fork, are the job's reading against them and my play's.
- At most two open: from my seat, fork 1 stays open (the owner's, to stop 1). Fork 4 should stay open until its player
  holds doors (finding 3); otherwise it closes on as decided with a flat measure. Forks 3, 5, 6 and 7 can close on as
  decided. Fork 2 closes on stays by its written direction, with the cost to the days route said beside it. The
  referee closes them.

## Findings

1. **core `step()` changes the state it is given** (ask `T5-out-shared`, open; found independently). In my scratch
   tool `tools/drift3.ts`, stepping the second card of a turn appends to the previous state's `enc.turnState.out`,
   because `engine/clone.ts:89` copies turnState's other lists but not `out`. Effects: `replay`, `summary`, `turns`
   and `check` fail at line 2 on all three of my runs, and a search that steps one state into several branches shares
   one `out` list across them.
2. **The boss does not threaten (LN74).** In 3 of 3 boss fights the Counting Man did 0 damage. His first moves (8 and
   10, softened to 6 to 8 by Shaken) fall into a turn's Block, his 24 comes on turn 4, and each fight ended on turn 3.
   His moths were held, so they lost every move.
3. **The reference player never holds the door outside the days deck (LN90).** The job's held share is 0% for four of
   five decks; mine is 39% under the same rule. Fork 4's measure is read on a player that misses the hold.
4. **The High Ceiling forecast is wrong for a short pen.** It says "it holds" and offers a shut that holds instead,
   with no line saying so. The player loses a turn believing he shut.
5. **I Bet I Can is far stronger than its neighbours (LN70).** It is Loud 6 plus a dare worth 10 gold, against
   Hello's Loud 4 and Lights Out's Loud 5, and its risk landed 0 times in 11. I play it only when the shut is already
   planned, so the bet adds money and no risk. Fixes to test: a bet that needs more than the plain plan (three heads,
   or this turn), or a forfeit that scales.
6. **Nan offers nothing.** Her line says "Take one" and no choice follows.
7. **Under the half-deck hand no card takes a place.** I never skipped a card or paid for a removal in three runs, and
   neither was ever right: a removed card only shrinks the hand. Hard's Dead Air nearly nets out: it adds itself to
   the deck and to the hand. It cost me only when a draw card drew it (3 of the 20 cards my draw cards drew). So LN79's dud measure and
   LN88's cost of a place can never fail a card, and Hard's junk is not a handicap.
8. **Hidden intent tests nothing at Act 1** (fork 7 above): nothing a hider hides is worth finding.
9. **A page on I Bet I Can does nothing**, and Read offers it.
10. **Words:** "Four night guards" for three; "8 stops are unknown" when none are; panic is never told; Fright told as
    Bleeding (`T4-fright-say`); trophies without words (`T4-relic-words`); "+0 gold" (`T4-money-words`).

## Strong, and flat

- Strong: the pen's arithmetic. The forecast shows every number, so a turn is a puzzle with an exact answer, and
  landing three things on their nerves in one press felt good every time. Holding the small ones to cage the big one
  is a real line. Crowd Barrier at Hype 10 to 15 (20 to 45 bars for one card) is the Hype route's pop. High Ceiling
  turns a short pen into zero damage for a turn or two, which is strong.
- Flat: the boss. Hype Man before Crowd Barrier. Days cards in an Act 1 run, since the lock is out of reach.
  Megaphone on small things. Mixed Company and Squeeze In on turn 1, when the pen is still empty: 0 bars for loud 1.
  The hider.

## Lines carried

- LN70: finding 5 (I Bet I Can); High Ceiling and Crowd Barrier+ are strong but are a trophy and a route payoff.
- LN74: finding 2.
- LN75: in this game a bigger deck is always stronger (finding 7), the opposite of the owner's model, and no route of
  mine failed for it.
- LN79, LN81, LN88: finding 7: no card lowers a deck under this hand, so these measures cannot fail a card.
- LN85, LN86: each weak card or route above has its cause written (Hype Man before Crowd Barrier, Megaphone's
  overshoot, the hider's empty threat, days cards on an empty pen), with a test where one applies.
- LN90: finding 3.

## Done and open

Done: three whole Hard runs on the as-decided rules, all won; every fork read against the job's numbers and my play;
ten findings, finding 1 traced to its cause in code.

Open: the arms other than as-decided (wait on `T5-armplay`); Act 2 and Act 3 sizes (the probe has one act); the
fixes for findings 2 to 10; and `T5-out-shared`, which keeps these runs from replaying.
