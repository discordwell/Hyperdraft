# T5 r7 p1: player-first-timer-a

Seat: a first-timer who has read only the front page. I played the draft pack's text game through `pnpm play:session`
in the gameplay lane, on Hard, with no code, bible or wiki read before or during run 1. After run 1 I read
`yard/games/only-skating/bible/forks.json` to name the arms, and I read code only to explain two findings (marked).

## Result

| Run | Arm | Seed (dev pool) | Played | End |
|---|---|---|---|---|
| 1 | defaults: bargain session, god-tricks lead, signature three, spin-on tricks | 1029480 (index 4211) | whole run, 247 actions, 21 fights | **won**, 27/42 health |
| 2 | bargain codex | 1029487 (index 4212) | Act 1 to day 4, 45 actions, 3 fights | stopped: the arm's offer was read |

The session logs are in this seat's scratch folder (`pnpm yard stage scratch T5 --game only-skating --round r7 --part p1 --seat player-first-timer-a`), folders `run1` and `run2`. Model runs started: 0.

A blind first run on Hard won. I drafted whatever spun, because by Act 1's boss spin was the only kind that multiplied
a landing. From Act 2's first fight on, no fight lasted more than four turns, and 12 of the 14 ended in one or two.
The only thing that hurt me after Act 1 was a gift I took to learn the debt: one asleep blessing cost 28 most health
(70 to 42) and put a Bailiff in seven fights. Nothing on screen said how to pay it.

## What the front page gives a new player

The run prints four lines: "Everybody in this city is at war. Scuff would rather be skating.", the Deep End, "I'm
going to skate it", and "If something in the dark offers to help you, say no." Then it drops into a fight. Nothing says
what the line, the bar, a trick, landing, riding, closing in, Grip or decay is. I learned each by trying it:

- turn 1: a landing hits one foe and spills the rest onto the next (`[11]`: "Wright 2 is hit for 22 ... Wright 1 is hit for 4");
- turn 2: riding with nothing incoming is free (`[7]`);
- turn 3: closing in doubles by turns since I landed ("the next hit is 4, 1 turn since you landed");
- fight 4: a spin multiplies the trick points (`[50]`: "24 × 1.25 + 6"); flips, grinds and Hands add flat;
- the Act 1 boss, turn 3: decay takes symbols off the bar and keeps the line's points (`[101]`, line still "11 in tricks", bar empty).

## Mechanic actions used (run 1, from the log)

| Action | Count |
|---|---|
| cards played | 135 |
| landings | 45 (16 a 720, 7 with "Signature line") |
| rides | 5, every one priced "you take nothing" |
| ends of turn with an empty line | 0 |
| fights won on turn 1 / 2 / 3 / 4 / 6 | 6 / 7 / 4 / 3 / 1 |
| cards taken / skipped | 16 / 4 |
| parts chosen | 10 (2 more given at random) |
| shop buys / removes | 5 / 1 |
| rests / fixes | 2 / 1 (540 to 540+) |
| gifts taken / shown | 1 / 8 (run 2: 1 / 2) |
| hand back | 1 |

## Surprises (quoted)

- `[11]` "Land on Wright 2: 0 + 26 = 26. Fells Wright 2." then "Wright 1 is hit for 4". The spill is in the preview only when it fells the next foe.
- `[30]` Bayonet: "whatever your Block doesn't stop, you lose in coin". It took 4 health and 4 coin. I read it as coin in place of health.
- `[92]` to `[96]` "Closing in: the next hit is 1", then 0, with Grip on a gap. Never said why.
- `[133]` "The bar: four spins. Spins lead." and "10 × 4 = 40, a 720" off one 540 with Bell-Metal Bearings, turn 1 of an Act 2 fight.
- `[153]` "Signature line, a fifth more: 100." and later "two fifths more". Never explained.
- `[170]` A 720 landed on the Scab's Bailiff: "The Scab's Bailiff is out for this fight." The header still said "owes 1: the Scab". After the boss: "takes 4 of your most health for the debt you left unpaid."
- `[176]` Act 3, first fight: "The Scab's Bailiff arrives (health 120)". He came to every fight after.
- `[240]` Act 3's last rest: "Hand back Regrowth (you lose Regrowth): The debt to the Scab goes with it." The first word anywhere that a debt can end without a feat.
- Run 2 `[17]` "Echo costs you 6 health and 6 most health." Then `[23]` "7 × 1.13 + 12 + 10 for 1 in a row = 29": Echo's "+12 for each symbol of its longest kind" is not in it.

## Turns with one plain choice

- A first turn whose land preview fells every foe: six fights were that one turn and nothing else (Greedygut `[119]`, the Licensed `[135]`, the Flyover `[153]`, the Teeming Grown `[161]`, the Ditch `[205]`, A Long Way for a Bag `[238]`).
- Every "Ride on: you take nothing" with spins on the bar: the free ride keeps the spins and the next turn's tricks are multiplied by them (`[139]` then 213 on the Huntsman; `[245]` then 186 on Lord Alabaster).
- Every card reward after Act 1: the spin card, or skip.

## Rules I read twice

- "The bar" against "the line": which one lands, which one decays.
- Decay: "Decay takes two flips" with a spin, a Hands and two flips on the bar (after `[59]`); "Decay takes a flip" with a spin and two flips (after `[49]`). The symbols it picks follow no rule I could see.
- "mends Wright 5": both Wrights mended Wright 1 (`[7]`).
- "It wakes when the debt is paid." Paid how? Velvet says "They only let you off if you show them something good, like a seven-twenty." A 720 did not.
- Late Grab and Hold Tight: "for each other Hands on the bar you hold a Grip for".
- Codex counter "Land 3 more to clear the debt": three more of what (it meant a third kind).

## Where a first-timer gets lost

1. **The debt (session arm).** The offer says "It wakes when the debt is paid" and nothing more. The fight says "You owe the gods a debt: the Scab's. The Scab's Bailiff is here for it. Asleep until paid: Regrowth." No line ever names the feat that pays, and the counter under the bar never appeared in my run. From the code (`mechanics/feats.ts`, read after the run): a debt asks the feat of the act it is paid in, led by its god's kind: an Ultimate or Hat Trick in Act 1, a 4x4 in Act 2, four of every kind in Act 3. My spin deck could never pay a grind god's debt, and once in Act 3 almost no deck can. Hand-back was the only way out, shown only at a rest.
2. **What the bar and decay are.** Learned at the Act 1 boss, ten fights in.
3. **Why spin is different.** Only by reading the land rows' numbers.

## Forks: the arm my play favours

- **bargain: codex's words, session's teeth; neither is ready to close.** Codex names the price before I take it ("6 health and 6 most health") and shows a counter ("Land 1 more to clear the debt"): a first-timer can weigh it. But 11 of its 12 blessings do nothing (finding 2), and its judge line is unbuilt (ask T3-judge-line), so its debt costs nothing after the price and clearing it buys nothing (run 2 `[41]`: I landed rather than ride 14 health for the counter's "1 more"). The session arm's debt bites before the boss in Act 3 (a 120-health Bailiff in every fight, 15/50 after "The Bailiffs") but cannot be read or paid. Fork stays open (LN636). Either arm needs: the price and the feat named on the offer, and the counter shown whenever a Bailiff stands.
- **god-tricks: no evidence.** I never saw a god trick act by name except "A 720: spin's Ultimate". "Spins lead" is the only trace of `lead` I met.
- **signature: three.** It fired on 7 of 45 landings, each four or more spins plus one or two other kinds ("a fifth more", "two fifths more"). It was the only reward I saw for splashing. It stacks on a spin line that already wins, so it needs the levelling (LN640) before it is read.
- **spin-on: tricks.** Plain points were not multiplied (`[106]`: "23 × 1.33 + 10"), and spin still carried every fight. Under `all` my five Ollies would have multiplied too.

## What felt strong

- 540 with Bell-Metal Bearings: four spins off one 2-energy card, a 720 on turn 1 (`[133]`); 540+ costs 1.
- A free ride on a spin line: Block from Brass Kicktail, Toe Caps and Wire Pads covered every hit after Act 1, so I rode at no cost and landed 213 and 186.
- Carve on a spin bar: "+3, plus 3 for each other spin" read 22 by Act 3.
- Mixtape and Scout: free cards that found the spins.

## What felt flat

- The starter: Ollie and Brace only, no trick card (LN661 not built yet).
- Flips, grinds and Hands in the session arm: flat points with no growth inside a line.
- Parts that count awake blessings (Cracked Deck, The Dark God's Wheels, Owe It) for a player who refuses gifts: dead in the session arm.
- Trench Wheels: I never paid a ride, so it paid nothing.
- Hard fights: The Provost cost me 3 health; the plain Pressed Men fights cost 4 to 15.

## Defects and findings, worst first

1. **The session arm's debt cannot be read or paid by a first-timer (3).** Seen above. Cost in run 1: 28 most health and seven Bailiff fights for one asleep blessing, with every rest healing less (21, 13, 12: rest heals 30% of most health). The client's offer adds "Land the feat its god asks while he stands to let it go" (`client/offer.tsx` `debtMeans`), which the text game does not show and which still names no feat. Theory: the feat grows by act and must be led by the god's own kind, so a debt taken late is a run-long tax that only hand-back ends. Test: a seat that takes one gift at Act 2's last rest, per deck plan, counts debts paid, let go and handed back.
2. **Ten of the codex arm's twelve blessings have no reader (3).** Echo in play: 29 dealt with no Echo bonus (run 2 `[23]`). A search of `yard/games/only-skating` (mechanics, content, client, players) finds no reader for hunger, spite, nerve, shelter, bone, luck, echo, thorns, air, silk or wings outside their own data; frenzy is read (`mechanics/debt/blessings.ts`, `mechanics/state.ts` `blessingWorks`). No open ask covers it. A player pays 6 health and 6 most health for nothing. Regression test: each codex blessing changes a landing, a turn or a fight against a dead stand-in.
3. **Hard is easy for any drafting player (3).** A blind first run won. After Act 1 no fight took more than four turns, and 12 of 14 took two or fewer (the other two held a Bailiff): both Act 2 hard fights in 1 and 2 turns, Suet (120) in 2, the Oathless Knight with a Bailiff in 2, Lord Alabaster (125) in 2. The job's growth reading agrees: the strongest player taking the first offer wins 96.3% of 80 whole runs, random and table drafters 10 of 10 (`run/lab/growth.md`). Theory: a spin bar multiplies trick points by 4 at four spins and 6 at six, and one card plus a part reaches four, while Act 2 and 3 foes stand at 30 to 125. LN601, LN575, LN296.
4. **Spin is the one kind that multiplies (2).** By Act 1's boss a first-timer reads spin as the damage kind and drafts nothing else. Flips, grinds and Hands add flat. The kinds bonus (LN665) and the starter's trick cards (LN661) wait for this stage's first fix round (LN669). LN558, LN568, LN576.
5. **A ride is free or never taken (2).** All 5 rides cost nothing. I never paid health to ride. A free ride keeps the spins, so it is the strongest play whenever Block covers the hit. LN180, LN502, LN562.
6. **Counts and words on the fight screen are not explained (2).** "Spins lead", "Signature line, a fifth more", closing in falling with Grip, decay's choice of symbols. LN172.
7. **Bayonet's intent says coin and takes health too (2).** `[30]`, `[42]`, `[60]`.
8. **The pool repeats and holds a twin (2).** Act 1's first three rewards showed 5 different cards in 9 offers. Varial and Body Varial are the same card (+5, a spin and a flip, 1 energy, common). LN332, LN542, LN546.
9. **Act 1 line-ups repeat (1).** Two Troopers and a Sergeant (13, 13, 28) in Pressed Men, The Bell Tower and Pressed Men Again. Carried from round 1.
10. **Words (1).** "There. you won't feel the next one." (lower case after a stop, run 1 `[165]`). "mends Wright 5" names no Wright.
11. **Story seams (1).** "I'll make you one out of a door." (Act 2 day 2) answers nothing said. Lord Alabaster's Attendant opens "Pressed Men Again", a Guard fight. The won run ends on "The run is won." with no closing scene (Act 4 is not built: ask T2-fourth-act). LN578.
12. **Session driver (1, harness).** "Land on Wright", "Land on Sergeant" and "Land on The Scab's Bailiff" (one foe left) are refused as unknown commands; "Land on Wright 1" and the full row are applied. Filed as ask `T5-land-unnumbered`.

## Carried from round 1's first-timer report, and dropped

Carried: the pool repeats; the Act 1 line-ups repeat; "I'll make you one out of a door"; the offer hides its cost (session arm still; the codex arm now names it); spin's rules learned only from the land rows. Dropped as fixed in this build: act seams now play scenes (both seams); a beaten Bailiff no longer takes the gift; a ride keeps the line and no longer bails; Hold, Winded and Breath are gone. The last T5 result (round 4) was a fixer's work, not a seat's; nothing of it is a play finding of mine.

## Late notes

Read at start, at each notes append and before finishing: 239 rows, LN257 to LN669. Each is listed in my result.

## Done and open

Done: one whole run on the defaults (won), one partial run on bargain codex, an ask filed (`T5-land-unnumbered`).
Open: every finding above is the fixer's. I changed no code. Not played: god-tricks `oneshot` and `off`, signature `two` and `off`, spin-on `all`, Regular, and any run that takes several gifts in Act 1.
