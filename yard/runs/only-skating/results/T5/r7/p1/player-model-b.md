# T5 r7 p1: player-model-b

A model player with the engine's tools, playing to win on Hard, through `pnpm play:session`. Three runs, all on dev
seeds; logs and summaries are in the seat's scratch folder (`run1`, `run2`, `run3`). Notes: `run/notes/T5-r7p1-player-model-b.md`.

| Run | Seed | Arms | Plan | Result |
|---|---|---|---|---|
| run1 | dev 1000962 | built (session, lead, three, tricks) | the strongest deck I could find: spin | won, 59/66, 240 lines |
| run2 | dev 1001480 | `--arm bargain:codex` | the same, under the codex bargain | won, 49/52, 229 lines |
| run3 | dev 1002453 | built | Hands lead with a grind splash, every spin card refused | alive at Act 2's end, 28/70, 232 lines; stopped there |

## Findings

1. **The game is soft from the first 540 on (worst 3).** In run1, after Act 1 every fight but the last cost 0 health:
   12 fights in a row, each ended on turn 1 or 2. The Huntsman (120) fell on turn 1 to "16 × 6 + 6 = 102, a 720.
   Signature line, a fifth more: 122"; the Oathless (110) to "35 × 6 = 210, a 720. Signature line, three fifths more:
   336"; Suet (120) and Lord Alabaster (125) on turn 2. Run2 (codex) the same: Act 2 and Act 3 cost 4 health in all,
   both from rides I chose. Theory: Bell-Metal Bearings puts one more spin on the first spin trick, so a 540 is a 720
   alone; the 540+ fix makes it cost 1 (0 under Up the Sleeve); at a spin spot the 720 is × 4.67 and the signature
   adds up to three fifths, so 15 to 35 trick points become 100 to 400 while bosses hold 120 to 125. The job agrees: the
   starter plus one 540 and nothing after wins 199 of 200 (spin-on `tricks`), and the reference player wins 200 of 200
   in both bargain arms. LN504's line (no fault while it does not win a run alone) is crossed; LN512, LN296, LN601,
   LN602 and LN575 fail in play. Test: the census arm "starter + 540, Bell-Metal held" against "starter + 540" and
   "starter + 540 at cost 2"; Act 2 and 3 bosses' health against the run1 deck's per-turn damage (100 to 400).
2. **Kinds other than spin have no way to stack damage (worst 3).** Run3 played Hands with grind and flips and no spin:
   landings of 11 to 31 a turn; the Act 1 boss fell on turn 8 at 33/70 (run1: turn 3 at 49/70) and Suet on turn 6
   at 28/70 (run1: turn 2 at 67/70). Greedyguts mended and blocked faster than the line hit. Theory: in the session
   arm only spin multiplies; a Hands ride keeps the line and costs little (the closing-in hit falls a point a Grip at
   a Hands spot) but adds nothing to it, so riding is only delay; Hold Tight (+4 a Hands held with a Grip), Trench
   Wheels (+3 a paid ride) and Long Way Round (+8 a paid ride) are the only Hands-side growth I met, all small. The
   built game lacks LN665/LN666's multiplier for each trick and for kinds in a line, which would reach every kind.
   Hands' and grind's god tricks never showed: a lead needs four of a kind and more than any other, and my Hands bars
   held two or three. LN513, LN568, LN576, LN521 fail in play. The job's deck plans read the same order (strict spin
   100, grind 100, flip 89, Hands 56 of 100).
3. **Codex arm: 11 of its 12 blessings and its Dark God's Wheels do nothing (worst 3).** Taken at the stash for
   "6 health and 6 most health", Nerve ("Start every turn with 4 Block") gave no Block ("You gain 3 Block, to 3", Toe
   Caps alone) and Thorns ("Each landing deals 12 more for each trick in it") added nothing ("5 × 1.25 + 12 + 16 for 2
   in a row = 34"). The codex Wheels ("Gain 2 more energy on each fight's first turn") left turn 1 at "Energy 4/3"
   (Frenzy's 1). Cause: `blessingWorks` is called only with session ids; `mechanics/line/landing.ts` reads
   `gods_wheels` only when `arm === "session"`; the codex ids live only in `mechanics/debt/blessings.ts` (words) and
   `mechanics/debt/weigh.ts` (worth). Frenzy is the one that works (it shares the session id). T4 r4 unit-2 lists Echo
   and Thorns as not built; the offer still sells all eleven, and the job's `bargain-codex` chunk measured the owner's
   open fork with them (the reference player took Thorns 73 times, Nerve 65, Spite 95). The codex readings of
   questions 3 and 4 measure gifts that do nothing. Regression test for the fixer: each codex blessing, taken, changes
   what its words say in one fight.
4. **A debt taken in Act 2 or 3 cannot be paid in a fight (worst 2).** Act 2's feat (the 4x4) came up in about one hand
   in ten for my deck; an Act 2 debt carried into Act 3 asks the Groove, four of each kind, 16 symbols. A hand puts
   down 6 to 9; the counter never showed (it shows within 3). At run1's last Rest I took Blood In to try it: the
   Carver's Bailiff hooked 16, then 32, doubling, so riding three turns for the Groove is no line anyone takes. I
   felled him with the boss ("Fells Lord Alabaster and The Carver's Bailiff") and the unpaid debt cost "4 of your most
   health". Since the run ends at Lord Alabaster, a gift at Act 3's last Rest costs only that. So Act 1's offer is a
   live, priced choice (run1: Up the Sleeve, paid by a Hat Trick inside a 720 at the boss), and Acts 2 and 3 are solved:
   refuse (LN567, LN628). LN625's "usually a trap" holds, but LN628 asks for harder, scaling clears that can be met.
5. **The starter has no trick card and the line has no per-trick multiplier (worst 2).** The starter dealt was five
   Ollies, four Braces, Boneless and Pebble (LN661 asks a flip, spin, grind and Hands card in place of four of them);
   the multiplier was spin's alone (LN665, LN666). LN669 puts both in this stage's first fix round; I list them so the
   fixer's round carries them.
6. **Small (worst 1).** In the codex arm a let-go says "The Scab's blessing wakes. It is yours for good." though codex
   gifts work from the taking. Act 1 and Act 3 end on rows of three or four identical Rests (a chooser with one
   choice). Offers repeat inside a run: in run1 Scab Over was offered four times (three rewards and a shop), Handplant
   three times, Varial three times (LN332).

## What I used, and how often

| Run | Landings | Rides | Wipe-outs | 720s | Signature landings | Debts let go |
|---|---|---|---|---|---|---|
| run1 | 37 | 5 | 2 | 12 | 10 | 1 |
| run2 | 37 | 4 | 2 | 14 | 6 | 1 |
| run3 | 48 | 6 | 0 | 0 | 0 | 0 |

Each ride was a priced choice that paid: riding a foe's block turn (the Unbending's Plate Wall and the Pay Wagon's
Armour Plates are gone by my next turn), riding into a wipe-out at run1's boss to keep two spins and a grind for a
Hat Trick (9 health and an energy for a 302 landing), and Four Under keeping a flip-led bar at Lord Alabaster
(10 health for a 415 landing). LN501 and LN502 hold in play. Every other turn I landed.

## Surprises

- "Land on The Pay Wagon: 38 × 4.67 + 12 = 189, a 720. Signature line, three fifths more: 302. Fells The Pay Wagon and The Catch's Bailiff. The Catch lets one go." (run1, Act 1 boss, from a deck of ten starter cards and seven commons)
- "Ride on: you take nothing. Four Under keeps the bar."
- "The Catch lets the debt go. “yeah, consequences are for other people.”"
- Codex: "Land on The Pay Wagon: 29 × 3 + 312 for 6 in a row = 399, a 720." The length rule is the damage: 312 of 399.
- Codex: "Ride on: you take 2 and wipe out: 4 more, and 2 energy next turn." The closing-in hit passes Block there, so every ride without a Grip wipes out.
- "The Carver's Bailiff takes 4 of your most health for the debt you left unpaid. The run is won."

## Turns with one plain choice

From the first 540 on, every turn holding a 540 (or 360 with any other spin) was "play it, play what else fits, land".
Rows 9 of Act 1 and Act 3 (identical Rests). Card screens late in run1 and run2: skip (the deck already wins).

## Rules I read twice

- Codex "End turn: they close in for 2, and you take 2" with Block left over: the closing-in hit passes Block in the
  codex arm (`mechanics/line/ride.ts`), which the screen does not say.
- "Land 3 more to clear a debt": what counts (any three kinds, one the god's own, in the session arm).
- How a lead is reached for a god trick: four of a kind and more than any other; nothing on screen says so.

## The forks, by my play

- **bargain (open, the owner's):** session is the only arm I could play as designed. Its Act 1 offer is a live, priced
  choice; Acts 2 and 3 are solved refusals (finding 4). The codex arm cannot be judged until its blessings are built
  (finding 3): as built, its one working gift (Frenzy) is a flat price every player takes and the rest are a trap of
  words (LN319). Stays open.
- **god-tricks:** `lead`. Four Under was a choice I took twice and it decided run1's boss. Dead Hang and Last Rail never
  came up (a lead needs four of a kind), so `oneshot` and `off` were not played.
- **signature:** no arm separates in play. It added a fifth to three fifths to spin-led 720s that already won; I never
  picked a card for it. The job's splash over strict is +13.5 points and over the mix +0.75 (not apart), all at 99 to
  100 percent wins. It cannot be read until the acts are levelled (LN640).
- **spin-on:** `tricks`. Under it the Ollies stay flat (LN297); the lone 540 still carries under both arms (job 199 and
  196 of 200), so the 540 is A3's to mend, as the fork's direction says.

Routes: spin needs one 540 (or 360 and one spin card) and Bell-Metal, and then cruises. Hands and grind need many more
cards and still land 20-odd a turn; they reach Act 2's end hurt and lack an Act 3 answer (guess, run3 stopped there).
Flip carries through Triple Flip's 24 points and Four Under. The codex arm leaves the same spin route, scored by length.

## Carried and dropped

This seat writes no code. The last result (`run/results/T5/r4/`, a fix) is the base the trunk holds; I carried nothing
from it and dropped nothing. I filed no asks: finding 3 is in this lane's own paths.

## Done and open

Done: two whole runs won (built arms, codex arm) and run3 through Act 2's boss; six findings above with causes and tests.
Open: findings 1 to 6 for the fixer; run3's Act 3; the god-tricks `oneshot` and `off`, signature `two` and `off`, and
spin-on `all` arms in play; Act 4 and the secret ending (no whole run reaches them: ask T2-fourth-act).
