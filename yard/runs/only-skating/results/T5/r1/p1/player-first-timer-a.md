# T5 r1 p1: player-first-timer-a

Seat: a first-timer who has read only the front page. Two whole runs on Hard through `pnpm play:session`, no model runs. Run 1 was played blind on the built arms. After run 1 I read `bible/forks.json` (ids and arms only). Run 2 was played on `--arm step-720:curve`.

Run folders (scratch, outside the lane): `yard-trunk-lanes/only-skating/scratch/T5/r1/p1/player-first-timer-a/run1` (seed 17) and `run2` (seed 42). Line numbers are `[N]` log lines, prefixed r1 or r2. Each run's fight table is in `run1-encounters.txt` and `run2-encounters.txt` in that folder.

## Result

Both runs were won on Hard.

| Run | Arm | Fights | Health at the end | Act bosses (turns, health before → after) |
|---|---|---|---|---|
| r1 | built | 20 | 19/70 | Pay Wagon 11, 69→33; Gristle 6, 47→14; Lord Alabaster 7, 36→19 |
| r2 | step-720 curve | 21 | 52/70 | Pay Wagon 7, 63→50; Gristle 4, 59→48; Lord Alabaster 5, 59→52 |

Hard fights: r1 The Oathless (4 turns, 46→26). r2 The Walking Cathedral (3, 57→48), The Unbending (4, 44→42) and The Huntsman (3, 59→43). Fights won on turn 1: 2 in r1 and 3 in r2, all by a 540 or a 720.

## What the front page gives a new player

The title and hook only. `new` starts fight 1 at once, and `story` says "No story yet." No screen explains the line, Land, Ride on, bail, a trick, the spot, spins, Hold, debts or Bailiffs. I learned each one by losing to it or by reading it on the line's "Lands for" text:

- Once the line holds anything, End turn is replaced by "Land on X for N" and "Ride on". Ride on has no text.
- r1 [12]: my first ride ended "Bail: the line of 16 is lost." At [16] a ride with full Block did not bail. So a bail means a hit got past my Block while riding. No screen says so.
- Spins multiply the landing: 180 ×1.25, 540 ×1.75, 720 ×4 (r1 [86], [103]). This is shown only on the line's own "Lands for" text. Riding unwound a half turn (r1 [87]→[88]), which nothing states.
- A "trick" is a line card, and Brace is not one. Penance hit for 2 after I played 4 cards, 2 of them line cards (r1 [61]).
- Overkill spills to the next foe (r1 [8]). The order is not shown: at r2 [206] the spill skipped Crawler 3 and went to the Greedygut.
- The debt's cost first shows in the next fight ("While you owe, a turn of theirs that takes your health leaves you Winded", r1 [24]). The Bailiff first shows at the boss (r1 [119]).

## Mechanic actions used (measured from the logs)

| | r1 | r2 |
|---|---|---|
| Turn ends | 76 | 55 |
| Land | 69 | 51 |
| Ride on | 7 (9%) | 4 (7%) |
| Bails | 1 | 0 |
| Landings at 720 or more | 11 | 14 (10 at 720, 4 at 900) |
| Landings at 540 | 13 | 11 |
| Winded turns | 12 | 9 |
| Gifts taken | 3 (Luck, Air, Speed) | 5 (Luck, Nerve, Air, Speed, Grip) |
| Debts with no gift taken | 1 (Sign Here) | 3 (Ask Them twice, Borrowed Air) |
| Debts let go by a 720 | 2 | 8 |
| Bailiffs beaten (gift lost) | 2 | 0 |

I rode only when the incoming damage was 0 or fully blocked and the foe was about to gain Block or summon (r1 [36], [87], [152], [328]; r2 [12], [42], [90], [94]).

## Surprises (quoted)

- r1 [12]: "Wright's Ridden ends. Bail: the line of 16 is lost."
- r1 [1], [27], [42]: intents and Incoming add "(counts its Ridden +2 by then)" before I choose Land or Ride. When I landed, the hit was the plain amount (r1 [4]: the intent said 7 and the hit was 5).
- r1 [44], [79], [94], [308]: "Bayonet 6" hit 5, "Shakedown 8" hit 7 and later 6, and "Snatch the Bag 10" hit 9. Each Guard hit is 1 less for each ally that fell first, and the intent does not say so.
- r1 [104]: "A 720. The dark gods let a debt go … And I'm keeping it." Luck became "Yours for good" (r1 [108]).
- r1 [119]: "Every debt comes in at this boss: a Bailiff (30 health, hits 9) still to come, one a turn, and all at once if the room is cleared." This is the first word of it in the run.
- r1 [127]: "The Bailiff is beaten. The debt is paid, and he takes its gift with him."
- r2 [257]: "A 720. The dark gods let a debt go … Bailiff 2 flees." A 720 also sends a standing Bailiff away, and the gift stays.
- r1 [275]: playing Sign Here gave the Oathless Knight "Dues +3" at once (Great Swing 22 → 25).
- r2 [143]: "Lands for 49 (line 13 ×3.8125, a 720)", then "Spun 900."
- r1 [220]: "Walk on (nothing owed)" refused the gift and started the boss fight.

## Turns with one plain choice

- Lethal or near-free kills: r1 [20], [38], [54], [72], [104], [166], [216]; r2 [26], [126], [241], [249]. On a 720 turn the only choice was which foe to land on so that the spill took the rest.
- Days with no choice: r1 Act 1 days 3 and 7, and every boss day. In r2 Act 3, days 4 to 8 ran one way after one pick at day 3 (3c → 4b → 5b → 6c → 7d → 8b). The map showed this in advance, so it was my choice of route, but it left five days with nothing to decide.
- After the 720 came online (r1 day 6, r2 day 5), most turns were "find the 540 and a half turn, then play it". The rest of the hand was Block.

## Rules I read twice

- Ride on, bail, and "(counts its Ridden +N by then)". I could not tell whether Incoming assumed a land or a ride.
- Penance's "hits 1 more for each trick you played this turn and 3 damage". It is two hits.
- "trick" (never defined).
- Hold. Slate Grip Tape, Melon, Tail Grab, Stalefish and the Mummer's "Hold saves it" use it. Only Grip's text says what a Hold does ("a hit that spends a Hold is a third less"). After two runs I still could not explain it.
- "Organ-Blast 7x3 (counts its Ridden +4 by then)" with "Incoming: 13". It hit 3×3 (r2 [42]–[46]).
- "Into the Pot … (counts its Ridden +0 by then)" (r1 [224]).
- Speed: "a turn your line came through".
- The curve arm's numbers ×1.3125, ×1.75, ×2.3125, ×3 and ×3.8125.
- The Bailiff lines at the boss, and the different Bailiff sizes: 20 hp and 6 a hit (Act 1, 1 debt), 30 and 9 (Act 1 with 2 debts, and Act 2 with 1), 40 and 12 (Act 3, 1 debt), 60 and 18 (Act 3, 2 debts).

## Where a first-timer gets lost

1. **The offer.** "Luck (a debt): 1 more card each turn" names no cost. The real cost appears later, in pieces: Winded in the next fight, then a 20–60 hp Bailiff at the boss that turns the gift off and makes me Winded. A 720 lets the debt go and the gift stays. A beaten Bailiff takes the gift with it. A gift taken at the last rest before a boss never works until it is 720'd: its Bailiff stands from turn 1 (r2 [81]→[83]).
2. **Riding.** The ride is the game's named risk, but nothing describes it, and the first ride costs a whole turn (r1 [12]).
3. **Spins.** The 720 is the hook's promise, and the only way to learn what it does is to build one and read "×4".
4. **Hold.** It is never explained.

## Forks: the arm my play favours

Each reading comes from one or two runs. It gives a direction, not a size.

- **step-720: four.** Under curve (r2), the 540 alone rose from ×1.75 to ×2.3125. A spin card plus filler then won fights with no 720 at all (r2 [24] 32, [34] 37, [126] 64 for a turn-1 kill). More half turns always paid more (900 ×3.8125, r2 [143], [204], [249]), and Wind Up (0 cost) stacked. Curve raises the floor of any hand with a spin card, which the fork's direction rules out. It also prints numbers a person cannot read, and it calls a 900 "a 720". Under four, the cliff is sharp: 540 plus Kick Turn did 44 (11 ×4) and killed at r1 [104]. Under curve, 540 plus Frontside did 33 (11 ×3) and left the foe on 3 at r2 [73]. Neither arm let any route other than spin carry a fight.
- **unwind: no evidence.** I landed spins on the turn I played them. The one ridden spin (r1 [87]) lost its half turn, and I never rode a spin again. With Air held for good (r2 Act 3), I never needed to ride.
- **letoff-when: standing.** Under "owes", a gift is free once the deck can 720. In r2 eight debts went away, four of them in plain fights (r2 [144], [163], [241], [249]), and taking everything at the last rest cost nothing (r2 [252]–[265]). In r1, the Act 1 day-6 let-off (r1 [104]) kept Luck for the whole run. A let-off only while a Bailiff stands would make the debt's Winded turns between bosses a real cost.
- **gift-size: no evidence.** I played only the small gifts. Luck was the only one I felt. Speed and Grip did nothing for a player who seldom rides. Cracked Deck made the number of gifts held matter more than any one gift: +5 a trick at r2 [255].
- **breath: winded.** Winded changed my turns. I played full Block to keep the card (r1 [27], [33]–[36]), and 1 damage cost a card (r1 [44]). There were 12 and 9 Winded turns. This does not match LN353's "a nudge".
- **ride-pays: energy.** A ride earns nothing, needs Block above all incoming plus 2 a ridden turn, unwinds the spin, and most parties punish it: Polish, Floor Heaves, the Net, Grab, Whistle, Your Cue, Collect the Fee and Forewarned. I rode on 9% and 7% of turn ends, and nearly every ride was a Block turn I would have taken anyway.
- **hold-reader, quick-line, draw-grows: no evidence.** I never saw a Hold spent in my logs, never met a Quick Line, and never felt short of draw (Luck from Act 1).
- **scout-twice: no evidence.** I held two Scouts in r2 but never drew both in one turn. Scout picks for the player (finding 7).
- **offer: weighed.** I did weigh. In r1 I took 3 of the 9 gifts shown and refused 6: Speed at the first rest, Grip, Air, Nerve twice, and Speed again in Act 3. In r2, once 720s came every fight, taking was right every time. See the next section.

## The gods' offer, read against the rows (LN317, LN319, LN323, LN324, LN348, LN351, LN373)

- LN317 holds. Several gifts can be taken at one stop (r1 [106] then [117]; r2 [252]–[253]).
- LN324 breaks in play. With a spin deck, taking everything was the best way to play: r2 kept all five gifts it took, and Cracked Deck plus Hook Bearings turned each gift and each standing Bailiff into +1 and +2 a trick. Without a 720, a debt is a real loss at the boss: r1 lost Air and Speed to Bailiffs (r1 [127], [136]), and r2's Act 3 Bailiffs were 60 hp hitting 18 (r2 [254]).
- My theory for LN373 (the weighing refuses nearly every gift): a gift is worth taking only if a 720 is likely before or at its boss. The Bailiff costs 20–60 health to beat, hits 6–18 a turn, turns the gift off and makes you Winded, and beating it loses the gift. So refusing is right for a deck with no 720 and wrong for a deck with one. The test: score the offer by the deck's 720 chance, and read whether a spin deck's weigher then takes gifts and a non-spin deck's refuses them.
- LN319: once a deck can 720, every gift is one I would always accept. The choice is real only before the 720 comes online.
- LN351: I took Nerve once (r2 [156]). Luck was the gift I wanted. It is the only gift whose value does not need a ride.

## Late-note rows placed on T5, read from play

- LN346: Bell-Metal Bearings is on sale in Act 3 shops at 300 (r2 [206], [242]). The content holds the built "second spin trick" form, not round 1's. I did not buy it.
- LN347 holds in my play. Every fight after Act 1 day 6 (r1) and day 5 (r2) was decided by a 540 or a 720. Block, grind, flip and grab cards were only filler and cover.
- LN348: see the offer section. In my play, taking everything beat refusing.
- LN350: rides were rare for the reasons under ride-pays. A bail happened once, on my first ride.
- LN352: the parties' wants are almost all aimed at a riding line. A player who never rides is not changed by them. The Greedyguts' Grab (r1 [189]) and Gristle's grab (land only on him) were the only ones that changed my landing.
- LN353: Winded was not a nudge for me (12 and 9 turns, and it changed my Block). Hold had no reader I could see.

## Defects and findings, worst first

1. **The 720 makes the gods' power free (3).** Under both step-720 arms, a spin deck lets every debt go, keeps every gift, and sends Bailiffs away (r2: 8 let-offs, 0 gifts lost). Taking everything was the best line in r2 (LN324, LN262, LN347).
2. **The offer hides its cost (3).** "Luck (a debt): 1 more card each turn" does not mention the Bailiff, its size, Winded, the gift being off while he stands, the 720 let-off, or that a beaten Bailiff takes the gift (r1 [21], [106]; first stated at r1 [24] and [119]).
3. **Ride on and bail are never explained (3).** The first ride lost a 16 line (r1 [12]). Intents and Incoming add the Ridden bonus before the player chooses (r1 [1]–[4], [27]).
4. **Spin rules appear only on the "Lands for" line (2).** No card or screen says what a 180, 540 or 720 multiplies, or that a ride unwinds a half turn (r1 [86]–[88]). Under curve, the numbers are ×2.3125 and the like, and a 900 is printed as "a 720" (r2 [143]).
5. **Guard intents overstate hits after allies fall (2).** Each hit is 1 less for each ally killed first (r1 [44], [79], [94], [308]).
6. **Act seams play no scene (2).** "ACT TWO: NO MAN'S LAND." and "ACT THREE: THE DEEP END." are single lines followed by a fight, and `story` reprints the previous day (r1 [163], [242]). The content has `opening: null` (content/act1.ts:208, act2.ts:231). There is no ending scene ("The run is won.", r1 [343]). Gate: content.act-seams.
7. **Scout the Spot picks for the player (2).** "You draw Boardslide." The three cards are never shown (r2 [43], [70]). Ask T4-pick-shown.
8. **Hook Bearings does not count the Bailiffs of the fight "The Bailiffs" (2).** r2 [228] landed 21 where the part promises +2 a trick "while a Bailiff stands".
9. **Riding is almost never right (2, tuning).** See ride-pays.
10. **Story lines come before their referents or without them (2).** Day 1's "The stash is under the rail. Take one" plays after the stash is taken. "Take the wrapped one" refers to no wrapped thing (r1 [23]). "Velvet's been selling" plays when nothing was bought (r2 [80]). Act 2's "Nibs: Sorry. / Wheels: I'll make you one out of a door." means nothing to a new player (r1 [167]).
11. **"Walk on (nothing owed)" also moves on (2).** At a rest with one way on, it started the boss (r1 [220]). The label reads as "leave the stop".
12. **Penance reads as one hit, and "trick" is undefined (2)** (r1 [57]–[61]).
13. **Hold is unexplained (2, LN172).** I could not say what it does after two runs.
14. **Sign Here raises the current foe's hits at once (2).** Dues +3 with no word on the card (r1 [275]).
15. **The pool repeats (2, LN332, LN340).** r1 was offered 540 in 7 card rewards and Everybody Falls in 6 offers. Trench Wheels was shown 3 times and Brass Kicktail twice. Act 1 r1 had Troopers with a Sergeant three times ("Pressed Men", "The Bell Tower", "Pressed Men Again").
16. **An elite idles (2, LN74).** The Unbending Captain "does nothing" on turn 3 (r2 [69]).
17. **Wording (1).** "until its Wright falls" is said of the Walking Cathedral (r2 [42]). Foes are numbered from 2 (Bailiff 2 and 3, Crawler 2 and 3) and listed as "Sergeant 3" in actions. Patchwork Deck's quarter is missing from the landing breakdown (r1 [336]). The Strongbox note says "its hits" without naming whose. "The Floating Man" is a fight of Owing Skaters.

## What felt strong

- 540 plus any half turn: ×4 under four, ×3 under curve. Wind Up at 0 cost makes any 540 a 720 (r2 [144], [171]).
- Ask Them and Borrowed Air. Their debts paid for the 720 that let them go, in the same landing (r2 [241], [249]).
- Cracked Deck with gifts held, and Hook Bearings with a Bailiff standing.
- Shrine Nose on every turn.
- Spill-over: one landing cleared rooms of three (r1 [166], r2 [126]).
- Every boss threatened every turn or built toward a bigger turn: Armour, summons, a growing cannon, a cleaver and Patience (LN74).
- Waiting was never safe. Ridden +2 per turn and the bail rule made every ride a gamble (LN180).
- Hard fights paid 30 coin, a choice of 2 parts and a card, against 15 coin and a card. The map's "Ahead" line showed this before I chose (B5.24-harder-pays, B5.24-harder-offered).

## What felt flat

- Riding.
- Brace and Pebble.
- Hold cards: Slate Grip Tape, Melon, Tail Grab, Stalefish.
- Everybody Falls and Hang On (I never bailed on purpose).
- Trench Wheels, and Speed for a player who does not ride.
- r2 Act 3's five one-way days.
- After the 720 arrived, every fight played the same way.

## Late notes

I read the file at the start, at each notes append and before finishing: 53 rows (LN257 to LN373), unchanged. My result lists every row.

## Done and open

Done:
- Two whole Hard runs, one on the built arms and one on step-720 curve. Both were logged turn by turn in `run/notes/T5-r1p1-player-first-timer-a.md`.
- Every fork read from play, or marked as having no evidence.
- 17 findings.

Open:
- Every finding waits for the fixer. Scout's pick waits on ask T4-pick-shown.
- The offer's weighing waits on the holder asks LN323-holder and LN324-holder.
- Unwind, gift-size (round-1 arms), hold-reader, quick-line, draw-grows and scout-twice have no play evidence.
- No run lost, so nothing here measures how hard the game is for a deck with no 720.
