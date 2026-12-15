# T5 r2 p0 looker-first-timer: only-skating

Lens: a first-time player who has read nothing. I played the text game through `pnpm play:session` and read only what
it showed. After each run I checked what I could not explain against the rule text (`mechanics/line/words.ts`,
`mechanics/debt/`) and the owner's rows. I changed no code.

The lane is `yard-trunk-lanes/only-skating/gameplay` at `78c6c7500`, clean. The runs and probes are in
`yard-trunk-lanes/only-skating/scratch/T5/r2/p0/looker-first-timer/`. `[N]` is a line of that run's `log.jsonl`. A probe is
a copy of the run with one more action.

## The runs

| Run | Seed (dev pool) | How I played | Result |
|---|---|---|---|
| run1 | 1000430, Hard | Curious: took Speed at the stash and Luck at a Rest, played Borrowed Air twice, one 720 | Lost at the Act 1 boss, turn 5, from 67 health [94] |
| run2 | 1000619, Hard | Careful: refused gifts until Act 3, then took Nerve | Won. Lord Alabaster fell on turn 3 to a 900 [279] |

Run 1 died to the debt. At the Pay Wagon three Bailiffs came in, each with 40 health and a hit of 12. Luck was off. I was
Winded from turn 1 without a hit [74]-[94]. Nothing I was shown before that told me a debt could cost this much.

## Where a first-timer is lost, worst first

### 1. The offer hides what a debt costs and how it goes away (worst 3; LN262, LN263, promise 25, LN172)

- **What the offer says.** "Luck (a debt): 1 more card each turn. The debt: its Bailiff comes for it at the boss, or after
  a bail, and while you owe, a turn they hurt you leaves you Winded, a card short." (run1 [34]). Borrowed Air and Ask Them
  say only "You owe one more debt."
- **What it leaves out.**
  - How big the Bailiff is. He has 20, 30 or 40 health and hits 6, 9 or 12, by act. Each other debt makes him half again
    bigger, and it makes every other Bailiff bigger too (`debt/fight.ts` `bailiffSize`). Run 1 owed three debts at the
    Act 1 boss, so each Bailiff had 40 health and hit 12. That is twice the size of a lone Act 1 debt's Bailiff.
  - That a 720 lets a debt go. The hook's way out (LN263) is not on the offer. The only word of it is Velvet's story line,
    and that line plays after the first offer (run1 [15]).
  - That a standing Bailiff turns the gift off and leaves her Winded every turn, hurt or not (run1 [74]: "Luck's Bailiff
    stands: Luck does not work while he does, and you are Winded", on turn 1 before any hit).
  - Which debts she owes. Outside a fight, the header shows "debts: 3" and no screen names them (`show --all` lists the
    parts and the deck only).
- **Why it matters.** LN262 asks that the power costs later, and it does. But a first-timer cannot weigh that cost at the
  offer, because the size, how it grows and the way out all appear only at the boss. The offer screen also has three
  headings ("The stash under the rail. Take one:", "Take a part, or leave them:", "Before you choose you can also:").
- **See it again.** Run1 [13], [34], [48], [69], then [74] (the boss screen). Probe3 [74] shows the same boss screen
  reached by "Walk on".

### 2. Incoming and the intents price a ride, and the screen does not say so (worst 2; promise 8)

- The fight's Incoming and each "(counts its Ridden +N by then)" read core's forecast on the `none` end, which is the ride
  (`line/payload.ts`). So the number assumes she rides on, and it includes the bail that ride would cause. Nothing on the
  screen says this.
- Run1 [1]: one Ollie in the line, and Incoming rose from 21 to 23. Only Trooper 1 got "(counts its Ridden +2 by then)".
  I landed, and took 8, not the 19 shown after Block [4].
- Run1, screen after [26]: Wright 2 shows "Ridden +4" and "intends Censer 6 (counts its Ridden +0 by then)". The +0 is
  correct by rule 47 (the first hit bails, and the bail ends Ridden). Read cold, it contradicts the +4 on the same row.
- Run1, screen after [29]: Incoming 18, though landing the 49 in the line kills both Wrights.
- The rule that says intents show the ride's number (`line.closing`) is never shown in the text game.

### 3. The run opens cold: no introduction (worst 2; LN258 to LN262)

- The session prints the pack's `content.intro` before the first screen (`players/bin/session.ts`). only-skating sets
  none, so a run starts on "Boots on the Stair, turn 1" and `story` says "No story yet."
- The story has the opening: `a1-intro` ("The Zine": the Deep End, the 720 scrawled on it, and Wheels's "if something in
  the dark offers to help, don't take it. It never ends well") and `a1-call` (the Guard's order for her "booty").
  Neither is played. A first-timer meets the gods' offer on day 1 with no warning, and learns the goal (the Deep End)
  only at the Act 2 close.
- The act seams play now (round 1's finding 2 is mended: run2 [119], [208]).
- The pack says "The story's other voices are A1's to place" (`content/act1.ts`). So this one may belong to A1. I list it
  because the first-timer's whole first act depends on it.

### 4. The debt's progress is hidden in the fight (worst 2)

- **A let-off does not say which debt it freed.** Run1 [71]: "A 720. The dark gods let a debt go: ..." names no debt. The
  oldest one goes (`letOffPick`). That it was Speed shows only in the next fight ("Yours for good: Speed.", run1 [74]).
- **No foe row says whose debt a Bailiff collects.** Run1 [78]: Bailiff 2 and Bailiff 3 each read "health 40/40, Dues +6".
  Below them: "Luck's Bailiff stands" and "A Bailiff stands for a debt". Killing Luck's Bailiff loses Luck. Killing a
  Bailiff of a debt with no gift loses nothing. The player cannot tell which is which.
- **The Bailiffs fight does not say its Bailiffs are not hers.** In the Act 3 fight "The Bailiffs" (run2 [257]), killing
  them paid no debt, and the screen said nothing of that.

### 5. An unnamed "Fight" on the map is a different kind, and it repeats named fights (worst 2; the owner's see-ahead rule, LN361)

- Map stops of kind `again` are worded "Fight", the same as a plain fight. They are dealt as she enters, from the act's
  follow-ups and its plain pieces (`content/map.ts`). In my runs every one I entered dealt a fight that another stop on
  the same map already named:
  - Run1: 6b → The Nave (6a "The Nave") [54], 8a → Wrights (8d "Wrights") [63].
  - Run2: 3c → Wanted (3d "Wanted") [27], 6b → The Bell Tower (5b) [69], 7b → Spoken For (8a) [85], 5b → The Licensed (2b) [143].
- A player who takes the bare "Fight" to avoid a named one can walk into that same fight. The marks are the harness's
  (ask `T4-follow-marks`). The word "Fight" for an unknown stop is the pack's.

### 6. The fight screen never says what spin, Hold or a trick's kind do (worst 2; LN172)

- The spin multipliers (x1.25, x1.5, x1.75, x4, x4.5) show only on the "Lands for" line once the spin cards are in the
  line. A card says "A spin of three half turns" and nothing about what half turns do. A first-timer cannot plan a 720.
  I found it by chance with Bell-Metal Bearings (run1 [70]).
- Hold shows as "Hold: 1 left." with no sentence (run1 [83], run2 [214]). Only Grip's offer text mentions what a spent
  Hold does. Statuses get a "Note:" line on screen. Hold gets none.
- "Trick" and the four kinds (flip, grind, grab, spin) are never listed. Patchwork Deck ("all four kinds") and Mixtape
  ("each kind of trick") rely on that list. Ollie and Boneless have no kind.
- The module's rules (`lineRules`: `line.spin`, `line.hold`, `line.bail`) say all of this. The text game shows none of
  them. The wiki is W1's. The fight screen's own lines are this lane's (`line/observe.ts`).

### 7. The gift has no giver on screen, and taking it prints nothing (worst 2; round 1's finding 15, open)

- At the stash the gift is listed under "Before you choose you can also:" with no speaker. Then "The dark gods: “Take the
  wrapped one. You can pay us later.”" plays after the stash, at day 2 (run1 [15], run2 [23]). No screen ever shows a
  wrapped one. The theme's "power of Chaos" has no face when the player chooses it.
- Taking a gift prints nothing: run1 [14], [35]; run2 [243].

### 8. Smaller words and log order (worst 1)

- **Status line reads as a preview.** "Rides on with 31 in the line: Ridden 1, every hit on you is 2 more." sits under
  "Lands for 31" and reads as what Ride on would do. It is the state now. Run1 [29] said "Ridden 2, ... 4 more", and the
  ride in probe1 [31] made Ridden 3, +6.
- **Effects print before their cause.**
  - Probe1 [31]: "Bail: the line of 49 is lost." comes before "Wright 1 hits for 12", the hit that caused the bail. Before
    that line: "Wright 1: Wright 2's Ridden ends."
  - Run2 [214]: "Hold keeps the line" comes before the hit that spent it.
  - Run1 [4] and run2 [73]: "Loot: N coin taken" comes before the hit that took the coin.
- **Unattributed lines.**
  - "You can keep the stairs." (run1 [12]) and "They're still on my board." (run1 [71], run2 [50]) are Scuff's closing
    lines and print with no speaker. The pack does not set `words.toldBy: "hero"`; beast and last-train do.
  - "Stay out of sight of the Greedyguts' kitchen." has no speaker (run2 [151]).
- **"Walk on (nothing owed)" misleads.**
  - It stays on the list after a gift is taken, still saying "nothing owed" (run1 [35], run2 [244]).
  - At a Rest with one way on, it starts the boss fight (probe3 [74]). At a Rest with several ways on, it only closes
    the offer (probe2 [35]).
- **Speed's words hide its condition.** "1 more energy on a turn your line came through" pays only on a turn after a ride
  (`cameThrough`): Energy 4/3 after a ride (run1 [20]), 3/3 after a landing [42].
- **Landing numbers do not add up.**
  - The landing breakdown leaves out Rattled's half again. Run2 [149]: "Lands for 33 (line 13 ×1.75, spin 540)" is 22
    times 1.5. Run2 [165]: "Lands for 30 (line 20)".
  - The let-off says "A 720." of a 900 (run2 [279]).
  - Overkill reads "takes 49" on 22 health (run1 [30]).
- **Gun Crew's words do not match play.** "Its cannon hits 2 more each time round its moves" was followed by Cannon 10
  twice (run2 [104], [114]). A round is five moves with two cannons (`content/act1.ts` `wagonRound`).
- **Small wording faults.**
  - "Take a Bite: 10 damage and mends 3" names no one (run2 [178]).
  - "Grab for the Pot ... you land only on it", said of a he (run2 [186]).
  - Foes are numbered from 2: Crawler 2 and 3 (run2 [175]), Bailiff 2 and 3 (run1 [78]).
  - The Strongbox note has no name: "its hits are 1 more for each stack" (run1 [86]).
  - The actions say "The Pay Wagon 1" while the foe list says "The Pay Wagon" (run1 [74]).
- **The riding line lists cards that are elsewhere.** It lists Boneless while Boneless #10 is back in the hand (run2,
  screen after [16]). After a Seize, it still lists Boneless and Boardslide while the screen says both are seized (run2,
  screen after [43]).
- **Story lines lean on pictures the text game does not show.** "Nibs: Sorry." / "Wheels: I'll make you one out of a
  door." (run2 [128]; the scene of LN283, A4's). "Scuff: You sold him that." (run2 [151]). "Wheels: That's mine." (run2
  [219]).

### 9. Rewards a first-timer cannot use or see (worst 1)

- The Provost's hard-fight part was Cracked Deck or Brass Kicktail. Both pay nothing in a deck with no gift and no spin
  (run2 [67]). "A part" was the hard fight's pay in name only. Round 1 saw the same with Hook Bearings and Bailiff's
  Receipt.
- Each boss also gave "Part, drawn at random" (run2 [118], [207]). The map's Ahead line says only "Boss, 60 coin and a
  card".
- Row 9 of every act is two or three identical Rests, a choice with nothing in it (round 1's finding 18, open).

## Checked and not a defect

- "One buy ends the shop": the shop closes by itself when nothing is left that she can afford (run1 [33] at 46 coin;
  run2 [25] stayed open at 64).
- The Cook's Incoming of 22 while she was grabbed: it reads the end of the turn as it stands. With an empty line that end
  keeps the grab. Once a trick is in the line, the only end is a landing on him, which frees her, and Incoming said 8
  (run2 [205]).
- A Rattled single foe: the landing does apply the half again. Only the breakdown leaves it out (item 8).

## The owner's rows, read in play

- **LN317.** Several gifts can be taken at one stop: run1 [35] took Luck, and Nerve stayed on offer.
- **LN319, LN321, LN324.** For a first-timer the gift is a real choice. Taking two gifts and playing two debt cards lost
  run 1. Refusing until a 900 was in the deck won run 2. Taking everything was the worst way to play, as LN324 holds.
- **LN325.**
  - A Stash's parts are two to pick from.
  - A hard fight's part can be two dead picks (item 9).
  - A gift has no fight in front of it. That is by design, since the gift carries a cost.
- **LN347.** Run 2 won its Act 1 fights with plain lines, grinds and rides. From the Act 1 boss on, every boss fell to a
  540 or more: the Wagon to a Rattled 720, the Cook to 540s and a 360, Lord Alabaster to a 900.
- **LN350.** I rode when the hits could not get past my Block, which was often free (the Wrights' mending turns, the
  Provost, the Pay Wagon). One ride without cover bailed (probe1). Marble Bearings stopped one bail and a Hold stopped
  another (run2 [205], [214]). A first-timer cannot see the ride's cost, because Incoming is not labelled (item 2).
- **LN352.** These changed how I ended a turn:
  - the Provosts' whistle forced a landing;
  - the Greedyguts' and the Cook's grab forced a landing on them;
  - the Huntsman's net kept my riding line under 25;
  - the Attendants' rope barred grinds;
  - the Long Masks hid their moves while I rode.
- **LN353.** With debts, Winded was not a nudge. It hit every turn of the run 1 boss, and most turns after Nerve in run 2.
- **Fork `letoff-when`, still open.** Under the built `owes`, run 1's 720 freed Speed in a plain Act 1 fight [71]. Under
  `standing` it would not have, because no Bailiff stood. The let-off at the run 2 boss would have happened under either
  arm.

## Not this stage's, noted

- **The rule book and front page (W1).** They are where the line, the ride, bail and Hold get explained at length.
- **The ending scene.** "The run is won." ends the run with no scene (run2 [279]). That waits on ask `T2-ending-by-fact`.
- **Scout the Spot.** It picks for her (ask `T4-pick-shown`).
- **Mistyped landings.** A landing typed with a wrong number runs the listed one (ask `T5-land-match`).
- **Story placements.** The name "Gristle the Cook" is LN282's (T7). The board-breaking seam is LN283's (A4). Party and
  spot marks on the map are LN361's (A1).
- **The pool, for A3 (LN332, LN340).**
  - Both runs' Act 1 stash showed Shrine Nose and Slate Grip Tape.
  - Every rare a boss or hard fight offered was 540 or Everybody Falls (run2 [68], [118], [207]).
- **The `[scene/a1-close]` tags.** They print a picture's key on each seam line in the text game (harness `narrate.ts`).

## Late notes

53 rows at my last read, unchanged since the start (LN257 to LN373). Each row's status is in the result.

## Done

- Two whole Hard runs on dev seeds, logged turn by turn, with three probes.
- Each defect checked in the rule text or the code.
- Nine findings, worst first.

## Open

- Every finding above, for the fixer. Item 3 may be A1's. Item 5 waits in part on ask `T4-follow-marks`.
- I did not run the gate, wrote no test (a looker changes no code), and played no Regular run.
