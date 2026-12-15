# T5 r3 p0: looker-screen

Stage T5 (probes) of `only-skating`, round 3, a look-fix round. My lens is the screen at every size of the size grid,
with every control and every state shown. I changed no code.

- **Lane:** gameplay (`yard-trunk-lanes/only-skating/gameplay`) at `75273ad5e`, the trunk merged over the T5 r2
  checkpoint (`11551fe77`). No game file changed since that checkpoint. The tree was clean from start to end.
- **Scratch:** the seat's folder (`pnpm yard stage scratch T5 --game only-skating --round r3 --part p0 --seat
  looker-screen`), called `scratch/` below. Every command runs in the lane's `yard/` folder.

## What the screen is at T5

`game.json` still names no client (`node loops/facts.ts --game only-skating`: "only-skating has no client"), so the
size grid cannot be walked. T7 builds the client. The screen a player meets now is the text game, and I read that.

- **Whole runs.** 23 runs on dev seeds 1042003 to 1042178: greedy on Hard (10) and Regular (2), the search player t2
  on Hard (7), the first-time player on Hard (4), random on Hard (1). `scratch/runs/`. `scratch/lines.py` folds every
  line to its form.
- **A hand session.** `scratch/hand1` (dev seed 1042129, Hard): the intro, typed commands good and bad.
- **Chosen fights.** `scratch/fight.ts`: a 720 that lets a debt go, the Forewarned with hidden moves, the Huntsman's
  net, a bail while owing, and one deck of the rarer cards (Pressure Flip, Carve, Wind Up, Bail Out, Hang On, Scout the
  Spot, Mixtape, Late Flip, Stalefish).
- **Chosen stops.** `scratch/drive.ts`: the stash, a Rest with two gifts taken, Walk on, the fix list and its way back.
- **Checks over the runs.** `scratch/forecast.py` holds every "If you land" and "If you ride on" line against what
  that end then cost. `scratch/dealt.py` holds every unnamed fight stop against the fights its map names.

Every run held one worker-lock slot.

## Round 2's screen findings, as they stand

- **Mended:** S1 (each end of the turn is priced; see S1 below for the case it misses), S2 (a bail is told after its
  hit), S3 and S4 (taking a gift is told; Walk on says "take no more"; the price names the Bailiff's size and grows,
  20/6 then 30/9 at one Rest), S6 (a felled foe "is hit for 2 and it takes 2"), S8 (no scene key at a seam), S9 (the
  closing line is Scuff's), S10 (the seize names the Cathedral), S12 (the line's status says "has ridden 1 turn").
- **Holds on the screen:** every "If you land" line was right on all 1,641 landings, and every "If you ride on" line was
  right on all 122 rides, its bail, Hold or Marble Bearings save included, whenever the foes' moves were shown. Every
  "Land on X for N" landed N (1,416 of 1,416). A typed landing with a wrong number is refused ("its 99 is not in ...").
  The 720 lets the oldest debt go with the owner's line and lists "Yours for good: Nerve". No screen names a party or
  person that belongs to others.
- **Still open, as round 2 left them:** S5 (the stash's scene, with the gods' "Take the wrapped one", plays on the map
  after the stash, also after a gift was taken there); S11 (22 of 38 unnamed fight stops dealt a fight named elsewhere
  on the same map, 5b beside 5c "The Licensed" on seed 1042080); row 9's two to four Rests that all lead to the boss;
  the Ahead line's "Boss, 60 coin and a card" with no part; Penance's first hit has no number; a seized trick is filed
  under "Exhausted" (`show --all` lists Boneless, seized by Wright 1, under "Exhausted:").

## Findings

"Again" says how to see it. "Cause" names the path. "Test" says what the regression test must hold. Nothing here is
fixed.

**S1 (worst 3). With the Forewarned's moves hidden, the If-lines say the turn is free and the ride holds.**
- **Shows.** The Forewarned, turn 2, after a ride: both Long Masks read "intent hidden" and the screen says
  "Incoming: unknown, enemy intents are hidden". Below it: "If you land: you take nothing." and "If you ride on: you
  take nothing, and the line holds." She rides: "Long Mask 1 hits for 11: 5 into Block, and you take 6. Bail: the line
  of 12 is lost. ... Long Mask 2 hits for 7 and you take 7." Landing on Long Mask 1 instead takes 9. The same on dev
  seed 1000024, and on 4 screens of greedy run 1042038.
- **Why it matters.** The Forewarned's want is that a riding line cannot read them (B5.23-hidden), and it is the one
  place left where a ride's outcome is unknown (LN350). The screen fills that gap with a false price: it tells the
  player the ride is safe where it bails.
- **Again.** `node scratch/fight.ts a3-masks starter slate_grip_tape - 1000003 70 "play Brace;play Brace;play Ollie;Ride on;play Ollie;play Brace;Ride on"`.
  For the landing, end the script with `Land on Long Mask 1`.
- **Cause.** `games/only-skating/mechanics/line/observe.ts` `endsOf` reads core `forecastTurn`'s `pastBlock` and the
  copy's events. Core leaves a hidden foe's move unplayed on the copy (`unknown`), so both ends price it as nothing.
  This came with round 2's mend of S1; its test (`probes-t5-r2.test.ts`, the masks on turn 1) reads shown moves only.
- **Test.** With a Forewarned foe's move hidden, no If-line gives a number or "the line holds" for that move: it says
  the move is unknown, or the If-lines are left off.

**S2 (worst 2). One of Lord Alabaster's four moves does nothing while his Attendant stands, and the screen says so.**
- **Shows.** "Lord Alabaster: health 73/125, ...; “Call an Attendant: 1 Gallery Attendant arrives, up to 1 Gallery
  Attendant” does nothing now: it would change nothing", beside his one Gallery Attendant at 40/40. 28 of his 172
  turns in 13 fights (the first screen of each turn). The other two bosses never show a turn of nothing (0 of 281 and
  0 of 194).
- **Why it matters.** LN74: a boss that must act threatens the player on his own turns and never idles. The band
  `content.boss-threatens` passes (`run/lab/boss.md`: 0% idle) because it reads the whole foes' turn, the Attendant's
  hit included. On the screen it is his turn, and it is empty.
- **Again.** `scratch/runs/run-hard-greedy-1042038.txt`, the screens of "Lord Alabaster, turn 7".
- **Cause.** `games/only-skating/content/act3.ts`, the `lord` cycle: `summon("deep_attendant", 1)` with one Attendant
  at a time, and nothing else in the move.
- **Test.** Over a fight's cycle with his Attendant standing, every move of Lord Alabaster's intent does something now.

**S3 (worst 2). A card that opens a debt never says what the debt costs.**
- **Shows.** "Ask Them (0): You owe one more debt. Gain 2 energy. Draw 2 cards." Borrowed Air and Sign Here say the
  same. The gods' offer prices the same debt ("a Bailiff (30 health, hits 9) comes for it at the boss, or after a bail,
  and each other debt you owe makes every Bailiff half again bigger"). The fight screen says "You owe the gods 8 debts: 8
  with no gift" and nothing of the next Bailiff. The first-time player (seed 1042087) took Ask Them on day 1 and played
  it in every fight: 9 debts by the Act 1 boss, where "Debt's Bailiff (Bailiff): health 50/50, Dues +24 ... Hook 30"
  stood with "8 Bailiffs still to come". She went down on turn 2.
- **Why it matters.** LN262: the power always costs later. Round 2 put the price on the offer; a card that opens the
  same debt is played many times a run with no price at the moment of choice.
- **Again.** `scratch/runs/run-hard-first-1042087.txt` lines 3770 to 3810 and 4115 to 4140.
- **Cause.** The `owe` card operation's words, "you owe one more debt" (`games/only-skating/mechanics/debt/fight.ts`
  line 346), on Ask Them, Borrowed Air and Sign Here; the price is `debtCost` in `mechanics/debt/hub.ts`, used by the
  offer alone.
- **Test.** In a fight, a card in hand that opens a debt shows what that debt's Bailiff would be at what she owes now.

**S4 (worst 2). While she owes, the ride's If-line names a bail and not the Bailiff it brings.**
- **Shows.** Owing Speed and Luck: "If you ride on: you take 22, and the line bails at Trooper 1's hit of 8." She rides;
  next turn "You fell while you owe. A Bailiff is coming for it. Speed's Bailiff arrives (health 30)", and she is
  Winded while he stands. Nothing on the fight screen says a bail while owing brings him: the rule is written only on
  the gods' offer ("or after a bail").
- **Why it matters.** A bail is the ride's risk; owing makes it a 30-health foe in the same fight. The If-line prices
  the health and leaves out the larger cost.
- **Again.** `node scratch/fight.ts a1-sacks starter - speed,luck 1000003 70 "play Ollie;Ride on"`.
- **Cause.** `games/only-skating/mechanics/line/observe.ts`, the If-line's "meets" part; the Bailiff comes from
  `mechanics/debt/fight.ts`.
- **Test.** With a debt owed and a ride that would bail, the If-line says a Bailiff comes in after the bail.

**S5 (worst 1). The Incoming line is still the ride's, beside If-lines that differ from it.**
- **Shows.** "Incoming: 17, 4 after Block" above "If you land: you take nothing." The Incoming after Block was not what
  a landing then cost on 999 of 1,640 landings. It is right for every ride.
- **Again.** `python3 scratch/forecast.py scratch/runs/*.txt`.
- **Cause.** Core's Incoming is drawn for the payload `none`, which `line/payload.ts` `noneOf` makes the ride.
- **Test.** With a line open, the screen shows one price for each end of the turn and no unlabelled third.

**S6 (worst 1). "Walk on" walks nowhere, and the stash says "take one" twice.**
- **Shows.** At a Rest: "1. rest 2. fix a card 3. Walk on (nothing owed)". Walk on leaves her at the Rest with the same
  two choices; rest or fix also ends the offer. At the stash: "The stash under the rail. Take one:" then "Take a part,
  or leave them:", and "Walk on (nothing owed)" beside "leave them".
- **Again.** `node scratch/drive.ts hard 1042003 "you stand on [0-9]+[a-d], Rest\)" "Walk on;fix a card;go back;rest"`
  and `node scratch/drive.ts hard 1042003 "^The stash under the rail" "Walk on"`.
- **Cause.** `games/only-skating/mechanics/debt/hub.ts` `walkOf` (the name); `content/index.ts:204` (the stash's
  heading) under core's own.
- **Test.** The control that refuses the gods is named for what it does ("Refuse the gods" or the like), and the stash
  screen has one heading.

**S7 (worst 1). Wind Up shows nothing when it is played.**
- **Shows.** "[13] play Wind Up #7" is followed by no line of narration, the line's list does not hold it, and no note
  says a half turn waits for a spin. Only when a spin joins does "Lands for 17 (line 10 ×1.75, spin 540)" show it.
- **Again.** `node scratch/fight.ts a1-first-shrine wind_up,three_sixty,ollie,brace,ollie - - 1000003 70 "play Wind Up;play Ollie;play 360"`.
- **Cause.** `games/only-skating/mechanics/line/cards.ts` (`wind_up`) and the line's view in `line/observe.ts`.
- **Test.** After Wind Up is played, the screen says it is waiting on the line.

**S8 (worst 1). A targeted play names a foe the screen never names.**
- **Shows.** "play Carve #9 -> Sergeant 3" where the screen, the landings and the narration say "Sergeant". After
  Trooper 1 falls, "-> Trooper 2" plays at the foe the screen calls "Trooper", and the narration says "Trooper is
  Slowed." Typed as "play Carve -> Sergeant" it is taken; only the label is wrong.
- **Cause.** `packages/protocol/src/names.ts` lines 38 and 243 name a target `<name> <number>` and ignore the game's
  `foeNumbers: "twins"`. The harness's: ask `T5-target-names`.

**S9 (worst 1). The boss's Bailiff lines and the debt's sentence say one thing twice.**
- At a boss: "Clear the room and 8 Bailiffs come in." and "Every debt comes in at this boss: 8 Bailiffs still to come,
  one a turn, and all at once if the room is cleared." on every screen.
- At an offer of two gifts, each gift carries the same 230-character debt sentence; only the Bailiff's two numbers
  differ.
- Every fight screen while owing repeats "While you owe, a turn of theirs that takes your health leaves you Winded: one
  card fewer." (594 screens).
- Cause: `games/only-skating/mechanics/debt/observe.ts` line 80 says the cleared room again beside protocol's "Clear the
  room" line; `hub.ts` `debtCost` for the offer.

**S10 (worst 1). Smaller words.**
- Bail Out: "You gain 1 Block, to 1." and nothing of the line going from 3 to 2.
- The seize: "Wright seizes a trick from your discard pile until it falls." twice, once for Wright 1 and once for Wright
  2, never naming the trick; the screen says "held by Wright 1 until he falls" (it against he).
- A loot hit tells its coin twice ("-9 coin, 90 in all." and "Loot: 9 coin taken."), and after a bail the two lines
  come after the bail and the Ridden lines, apart from their hit.
- "Ask Them+ is upgraded." for Ask Them made Ask Them+.
- "Debt's Bailiff (Bailiff)" on the board for a debt with no gift.
- Grabbed, so a landing is the only end: "The line has ridden 1 turn: every hit on you is 2 more" above intents that
  read "(counts its Ridden +0 by then)" (62 screens). The two disagree, and "+0" says nothing.
- The 720's line puts the owner's words in straight quotes ("yeah, consequences are for other people.") where every
  other line uses curly ones.

**S11 (worst 1). Three lines of core's and protocol's text.**
- "Bless the Wheels: mends Wright 5" beside "Wright 1" and "Wright 2" reads as a foe named Wright 5 (it mends each
  Wright 5).
- S2's line: a summon at its cap says it arrives and that it does nothing.
- "Oathless Knight: Sign Here goes into your hand (it leaves at the end of the encounter)." where the game's word is
  fight.
- The harness's: ask `T5-intent-words`.

## Not this stage's

- The win and the loss are one line each ("The run is won.", "You go down on turn 2. The run is over.") with no run
  summary; `story` prints "No story yet." The manifest names no story (T7).
- The map shows no party or spot for a stop (asks `T2-party-mark`, `T4-follow-marks`; LN361 at A1).
- "Gristle the Cook" is still the name on screen (LN282, T7).

## Done and open

Done: the text game read in 23 whole runs, a hand session, 6 chosen fights and 3 chosen stops; round 2's 13 findings
checked; 11 findings with where they show and how to see them again; asks `T5-target-names` and `T5-intent-words`
filed to the harness.

Open: all 11 findings for the fixer (S8 and S11 wait on the harness), and the five round 2 findings still standing.
The size grid waits on T7's client.
