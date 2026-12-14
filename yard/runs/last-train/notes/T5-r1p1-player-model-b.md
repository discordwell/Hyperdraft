# T5 r1 p1 player-model-b notes

- Lane: yard-trunk-lanes/last-train/gameplay (head f4a2596dd). Scratch: yard-trunk-lanes/last-train/scratch/T5/r1/p1/player-model-b.
- Late notes read at start: LN209..LN371 (47 rows, last LN371). No row added since launch list.
- Lens: model player with the engine's tools, playing to win. Tool: `pnpm play:session`.

## Run 1: seed 101, Hard, built arms (scratch run1). Lost: Act 1 boss, turn 7, Express at 11/83.
Log lines and why:
- [1-3] Yard Bull T1: Headbutt, Brace vs 5, lay Ear Tag on flatcar 3 as a rear dead car (soaks Drag, thins the dead card). Bull lays Drag 2 then 4: every lay after is idle, so the fight is a hand fight.
- [4-16] 3 Headbutts a turn; bull left at 2 when a 5-Brace hand came [12]; killed T5. 65/80.
- [17] Reward: took Coal Shovel over Armour Plate/Open Her Up (engine seed; Steam Hammer is common).
- [18-26] Heelers: lay Brace [20] then Brace [23] so the rear car takes Nip the Heels (9) with Block 9 and holds. Took 10 total.
- [27] Steam Hammer taken. [28-30] Day 3: shop (Mail Car, remove Brace). Mistake in hindsight: water tower (22) skipped; the act gives no other heal before the boss.
- [31-44] Brand Inspector (elite): T1 laid Brace on flatcar 1 as a decoy; he boarded it; T3 "Brand the Car" 16 on the car he stands on knocked the Brace loose and Daisy took 0 [38]. Shovel@2 + Hammer@3 fired 12 a turn from T4. Took 28 in the fight. 33/80.
- [45] Fitting: Long Siding over Brass Boiler (no Runaway Boiler). Screen header keeps "train: 3 flatcars" while fights show 5.
- [46-58] Rustlers: Ear Tag laid at the rear; Rustler boarded it; Pry the Coupling knocked it loose for 0 to Daisy. Took 11. 25/80. Took Dining Car [59].
- [60-83] Hangman Express at 25/80: killed Hook Car by T2 (no car hooked). Shovel@1 + Hammer@2 from T3 (12 a turn). At 3 HP: two Braces, then highball at 3 HP [80] to get a second Brace fire (+2 Block) and 12 damage: survived at 2 but 4 Cinders = whole next hand. Died T7.
Mechanic actions: lays 9 (Ear Tag x2, Brace x4, Coal Shovel x2? no: Shovel 1, Hammer 1, Mail Car 1), highball 2, plays ~45.

## Run 2: seed 202, Hard, built arms (scratch run2). In progress at Act 3 day 1 (line 183), 73/80.
- [1-14] Bull: 2 HB + Brace a turn, took 5. [15] Steam Hammer over Bellows/Armour Plate.
- [16-45] Inspector on day 2 at 75: decoy Brace under the opener's boarding absorbed Brand the Car 16 [26]; the opener never repeats, so later Brand the Car lands on Daisy (18 [30], 20 [34]). Ear Tag laid at [26] as a second decoy did nothing. Elite cost 40 (75 -> 35). Starter-only elite fight: 8 turns.
- [46-47] Third Berth (Steam Hammer on flatcar 3) + Bellows. Berth is flatcar 3 = the rear car of a 3-flatcar train.
- [49] water (35->61). [50-65] Rustlers: Rustler boards the rear car = the berthed Hammer; Pry/Nip both bracket it; held it once with 10 Block [58].
- [66] Hot Box. [67] water (60->80). [68-92] Hangman: hook took the berthed Hammer on turn 1 [71] (+3 Strength). Killing Hook Car [79] returned the Hammer and took the Strength back. Hot Box@1 + Bellows@2 (5 Heat a run) + Hammer re-laid@3 [88]; highball [90] and [92] (24 a turn with 3 cars) won at 51/80.
- [93] skipped rares (Steer Into It, Dead Man's Switch, Runaway Boiler). Act 2 start healed to 77.
- [94-113] Rail Gang (Ahead): Drag 1-2 idles the berthed rear Hammer every run; only highballs fire it [107]. Hand fight, took 18.
- [114-123] Committee: front-car hits; decoy Brace@1 absorbed [117]. Rivet Gun+ taken.
- [125-129] shop: Steam Hammer, Pressure Valve, Semaphore, remove Brace.
- [130-151] Repossession: Serve Papers boards car 3 (the Hammer); Ear Tag laid on car 3 after it was knocked loose did not take Tag the Car: 10 went to Daisy [136]. 59 -> 28. Hot Box+ taken.
- [153] water 28->54. [154-182] Company Town: Semaphore on the Town [164]; killing Model 3 [168] made the Town build instead of shell; then 2 models = 30 incoming a turn (Town shells Daisy and rear car 8+8, Crush 7, Stamp 7). Won at 11 HP with lay Steam Hammer + highball = 24 in one whistle [182]. Logged action reads "endTurn:12@2:hb", not its name.
- [183] Act 2 boss rares again Stoker's/Steer/Dead Man's Switch: skipped. Act 3 start healed 14 -> 73.
- Run 2 ended: Devil at 20/187, turn 8 ([268]). Act 3: Outriders, Drovers (Ear Tag took Crack the Whip 26 [223]), Coyotes, water x2, Devil (Sixty MPH 22x2 on turn 8).
- Line numbers in this file before run 2's end are approximate; the report uses the logs' numbers (run1 lay pair is [70]).

## Probes and filings
- Arm replays of run2 by keys (scratch probe-*): first-fire:next-run parts at [82], Express left at 5/83 on turn 9; car-hit:hold parts at [122], saves 10 at [136]; highball:one-energy, hook:for-run, dining-car:past-hand replay every line.
- Pick-ups: the pack grants none (3 flatcars all run); players/record.ts PICK_UPS grants 4 to the forks runner. Asks T2-scene-stop, T2-herd-count (harness) open.
- Filed ask T5-typed-whistle-name (harness, packages/players/src/session.ts).
- report.json for run1 and run2 pass `play:session check`.
- Report written: results/T5/r1/p1/player-model-b.md. Late notes re-read at the end: 47 rows, LN209..LN371, none added.
