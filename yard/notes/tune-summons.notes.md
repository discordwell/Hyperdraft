# tune-summons: a summoned person is lesser than whoever summons them, and the anchor for Hard (2026-12-06)

The owner (BRIEF 5.10, 2026-12-06): "there are scenarios where you could absolutely get overwhelmed by a crowd of
enemies. I'm not going to complain because this is fine as a design decision ... But enemies spawning their
equal-power-level enemies feels a little bit broken." The maintainer's reading: crowds stay; a summoned person is
lesser than whoever summons them, never their equal. And: "Hard's overall difficulty is right as the owner played it"
(a strong human lost close at the final boss on his second run), so later steps keep Hard near an anchor measured on
the build he played (yard-hub 17a6f39b).

## Start

- `git merge hyperdraft-yard-design-64a80661`: already up to date (2562539f holds 0dbed33b, BRIEF 5.10). The rulings
  file is the same in both trees.

## The anchor: Hard as the owner played it (yard-hub 17a6f39b, measured)

The tree the owner played (BRIEF 5.10), read only: its own sim (`packages/sim/src`), its own shipped run table, whole
three-act runs, dev[0..300), the expert and mid presets (mid: T2 with `--fallible 10`, the next preset down), Hard and
Regular. The tool is `notes/tune-summons-tools/` (`anchor.ts`, `anchor.sh`, `summarize.ts`): it calls the named
tree's own `playMeasuredRun` with its `FightLog` and also keeps each boss fight's boss HP as it ended; one row a run
is in `anchor-yard-hub-17a6f39b.tsv` beside them. Nothing in yard-hub was written (its `packages/sim/out` untouched; its one uncommitted file,
`client/public/audio/CREDITS.md`, is not mine). Wall time: about 2 minutes a configuration on 8 processes.

| dev[0..300) | expert Hard | mid Hard | expert Regular | mid Regular |
|---|---|---|---|---|
| runs won | 5 (1.7% [0.2, 3.1]) | 0 | 25 (8.3% [5.2, 11.5]) | 1 (0.3%) |
| deaths in Act 1 / 2 / 3 | 94 / 180 / 21 | 278 / 22 / 0 | 0 / 71 / 204 | 34 / 202 / 63 |
| survive Act 1 / Act 2 (of those reaching) / Act 3 | 68.7% / 12.6% / 19.2% | 7.3% / 0% / - | 100% / 76.3% / 10.9% | 88.7% / 24.1% / 1.6% |
| Act 1 deaths by kind | boss 52, elite 28, ordinary 14 | elite 145, ordinary 76, boss 57 | none | boss 27, ordinary 6, elite 1 |
| Act 2 deaths by kind | ordinary 116, elite 40, boss 24 | ordinary 18, elite 3, boss 1 | boss 58, ordinary 13 | boss 123, ordinary 71, elite 8 |
| Act 3 deaths by kind | ordinary 17, boss 3, elite 1 | - | ordinary 99, boss 86, elite 19 | ordinary 46, boss 13, elite 4 |
| fights that kill most | the Cage 32, Union Hall 39, the Deacon's Furnace 37 (elite), the Molly B 33, Big Sal 22, Sluice Gate Nine 24 | Big Sal 134, the Cage 40, the Jungle 25 | the Spur 70, Sluice Gate Nine 58, the Reading Room 37 | Sluice Gate Nine 123, the Cage 23, the Molly B 19 |
| HP into the Act 1 boss: mean, median (P10); reached | 38.8, 41 (13); 258 | 23.8, 21 (6); 79 | 64.6, 67 (55); 300 | 54.1, 57 (37); 293 |
| HP into the Act 2 boss; reached | 33.8, 31 (9); 50 | 13; 1 | 53.3, 56 (33); 287 | 41.1, 44 (12); 187 |
| HP into the Act 3 boss; reached | 39.5, 36.5 (22); 8 | -; 0 | 37.8, 39 (12); 111 | 27.4, 17.5 (13); 14 |
| elites a run, Act 1 / 2 / 3 | 1.10 / 0.69 / 0.88 | 0.94 / 0.32 / - | 0.00 / 0.49 / 1.04 | 0.00 / 0.36 / 0.72 |
| the final boss: reached, won, lost | 8, 5, 3 | 0 | 111, 25, 86 | 14, 1, 13 |
| its margin: HP left when won | 19, 13, 26, 13, 1 | - | median 19 (P25 7); 8 of 25 at 10 or less | 1 |
| its margin when lost | 2 of 3 with 3+ of 5 steps filled | - | 41 of 86 with 3+ of 5 steps filled; boss at 80 of 250 HP median, 33 under a quarter; median 8 turns | 4 of 13 with 3+ steps |
| Act 1 fight damage a run (mean) | 92.8 | 124.7 | 44.5 | 87.5 |

What the anchor says (inferred):

- **The simulated expert is far weaker than the owner on the three-act build.** The owner, a strong human, reached the
  final boss on Hard on his second run and lost close; the simulated expert reaches it in 8 of 300 Hard runs (2.7%)
  and in 111 of 300 Regular runs (37%). Its run policy was fitted on Act 1 alone, and Acts 2 and 3 there are first
  pass. So "keep Hard near the anchor" is read in the sim's own currency: the later steps compare their Hard numbers
  to these, paired by seed and preset, not to the owner's single run.
- **Hard is decided in Act 1 for the expert's simulated self**: 94 of its 295 deaths are in Act 1 (Regular: 0), most at
  the Cage (32) and Big Sal (22; the forced first elite, in that build two Goons and Call the Boys up to 2). Mid on Hard
  dies at Big Sal in 134 runs of 300: the "equal-power" summons are where the weaker player falls.
- **Each act costs more than the last on Regular** (expert: Act 1 44.5 fight HP, Act 2 88.7, Act 3 103.4), and Act 3's
  ordinary cases kill (99 deaths). Mid pays about twice the expert in Act 1 (87.5 against 44.5) and survives it 89%.
- The next steps rerun `TREE=<their yard> OUT=<dir> notes/tune-summons-tools/anchor.sh` on their own tree and read
  each configuration with `summarize.ts`, paired with the TSV by seed.

## Every summon, and the rule they are held to

The stat line (measured from the content, `content-noir/test/summons.test.ts`; also `tune-summons-tools/inventory.ts`,
which runs on any tree): HP, the largest hit one action lands before statuses (amount times hits), and
the most stacks of a status one action puts on you. "Clearly lesser" as built: a person who summons gets someone with
at most half his HP, a smaller largest hit and no more stacks on you, and below every ordinary person of the act who
fights in HP (an enemy an ordinary case of the act brings in its waves, that nothing summons and that attacks: in Act 1
the least is 18 HP, the lightest hit 3). The room (a Scene, a step, a rival's result) is no person: what it brings is
below every ordinary fighter of the act in HP and in its largest hit. Spire for orientation: Gremlin Leader's gremlins,
the Collector's torch heads, Reptomancer's daggers and the Automaton's orbs are each 10 to 20% of the summoner's HP.

**Act 1 (this branch), before:**

| summoner | its line | summoned | its line | verdict |
|---|---|---|---|---|
| Big Sal (elite) | 36 HP, hits 8, 0 on you | Goon, up to 1 (Call the Boys) | 18 HP, hits 7, 2 Exposed | an ordinary enemy of the act; Sal's equal but for HP, and more on you |
| The Professor (elite) | 44 HP, hits 8, 2 Shaken | Pickpocket, up to 2 (Class Is in Session) | 18 HP, hits 5 | an ordinary enemy of the act |
| Nightbird (caller) | 8 HP, no hit, 2 Exposed | Mack shown as Leon Hatch, up to 1 (Whistle), and another Mack after he fell (Whistles Again) | 18 HP, hits 6, 2 Bleeding | greater than her |
| The Ragman (boss) | 150 HP, hits 14 | Debtor, up to 3 / up to 2 | 8 HP, hits 3 | lesser (5% of his HP) |
| the wine cellar, the Gray Homburg's pier, the coal cellar (the room) | | Sewer Rat | 5 HP, hits 2 | lesser than any ordinary fighter (18 HP, hit 3) |

**Acts 2 and 3 (yard-acts 3854f4b8, read only), for the whole-run job.** Act 2's ordinary fighters: least 18 HP,
lightest hit 5; Act 3's: least 38 HP, lightest hit 9.

| act | summoner | its line | summoned | its line | verdict |
|---|---|---|---|---|---|
| 2 | Picket Captain (caller) | 24 HP, hits 8 | Sandhog, up to 2 (Call the Line) | 30 HP, hits 9 | greater |
| 2 | Bookkeeper (rival of a step) | 18 HP, hits 5 | Bootlegger, up to 1 (Send for the Boys) | 26 HP, hits 8 | greater |
| 2 | Benny Lusk (elite) | 84 HP, hits 12, 2 Shaken | Flatfoot on the Take, up to 2 (Call It In) | 20 HP, hits 9 | lesser than Benny, an ordinary person of the act |
| 2 | Harlan Dunne (boss) | 210 HP, hits 16 | Sandhog, up to 1 (Men in the Water) | 30 HP, hits 9 | an ordinary person of the act |
| 2 | the Tunnel Mouth (the room) | | Bootlegger, up to 3 (Up the Tunnel) | 26 HP, hits 8 | an ordinary person of the act |
| 3 | Masked Guest (support) | 32 HP, no hit | Lamplighter, up to 2 (Ring for the Staff) | 34 HP, hits 9 | greater |
| 3 | the Long Stair, the Spur, the Reading Room, Every Death in Harrow (the room: the Landlord's Tenant, the lamps' rivals) | | Guest from Below, up to 1 | 26 HP, hits 7 | lesser than any ordinary fighter (38 HP, hit 9) |
| 3 | the Long Stair and the Spur (the Long Night, a rival's result) | | Hale's Shadow (role boss) | 70 HP, hits 16, 3 Exposed | Hale's second body, counted with the boss (bible section 5); the acts job decides whether a boss's own form is a summon |
| 3 | the coal cellar (the room) | | Sewer Rat | 5 HP, hits 2 | lesser |

On yard-acts Act 1 is the older one (Big Sal's Call the Boys up to 2, the Ragman 140 HP). When Acts 2 and 3 join this
branch, `summons.test.ts` fails on each "greater" and "ordinary person" row above until it is made lesser.

## What changed, per summoner (built)

- **Big Sal**: Call the Boys brings his **Bagman** (new, 8 HP; Sap 3, then Cover for Him: 6 Block to the enemy on his
  left, who is Sal when Sal called him), not a Goon. His identity holds: put Sal down first, or his boy, whom he calls
  back while he stands; the bagman now also covers for him, so putting him down opens Sal up. The Goon at his door and
  his collectors (a Goon and a Mugger, the last wave) are the office's own people and stay.
- **The Professor**: Class Is in Session brings a **Greenhorn** (new, 8 HP; Bump: 2 damage and 1 Exposed on you, every
  turn), and the School's last wave, "the class letting in", is two Greenhorns (up to 3), not two Pickpockets. The three
  lookouts (Stanley and two dips) stay Pickpockets. "A dip put down is replaced", by a lesser one now.
- **The Nightbird**: she summoned a Mack that outweighed her, and a second when he fell. Leon Hatch is now Night Court's
  own second wave, with no turn of his own (`wave(..., null)`); her Whistle is a `call` (the case's next wave comes in),
  which an enemy's intent may now hold (core `OPS_ALLOWED_IN.intent`, bible section 8's op list, rule 176: "when a
  step's on-fill effect or an enemy calls it"); her third action is a second Distract (2 Exposed), so she is never a
  free turn (lint 16), and no second Mack ever comes. Silencing her first still keeps him out, until the room clears.
- **Unchanged**: the Ragman's Debtors and the rooms' rats, already lesser.
- Rules: rule 176's sentence (its number kept). The manual stayed under 12,000 words (11,997) by cutting its own prose
  (manual.ts's cut list). Bible: sections 5 (the count table), 6.4 (Big Sal), 6.5 (his office), 8 (the ops), 11.24
  (new changelog entry); story: Night Court, the School, the roster's Nightbird, Bagman and Greenhorn, the Professor.

## Probes (case bench, paired by board and shuffle; measured)

- Boards: the expert's every-elite runs (`--run elite=1000`), dev[0..300): Regular (Big Sal 300, Twelve 297, the Cage
  285) and Hard (Big Sal 297, the School 231, Twelve 221, the Cage 110); the expert's own Regular route's ordinary
  boards (Night Court 106); mid's every-elite Regular boards (Big Sal 300, Twelve 229).
- Big Sal, Goon -> Bagman 10 HP, Sap 4 / Cover 6 (2 shuffles): expert Regular +0.2 [-0.7, 1.1] HP, +0.5 turns; Hard
  -3.5 [-4.7, -2.4], +1.2 turns; mid Regular +2.3 [1.0, 3.7] HP, +0.8 turns, deaths 16% -> 20%. Cover or no Cover moved
  nothing for the expert (+0.1 [-0.2, 0.3]) and 0.5 HP for mid. Why mid pays more (inferred from the damage table): "up
  to 1 Bagman" counts Bagmen, so the Goon at the door no longer keeps him out and Sal brings a second body more often;
  a weaker player's fight runs longer and the collectors' Mugger, who grows, swings more (mid's Mugger 8.7 -> 11.0 HP).
- Bagman at 8 HP and Sap 3 (kept): expert Regular -0.8 [-1.7, 0.1], +0.2 turns; Hard -5.8 [-7.1, -4.6], deaths 12% ->
  5%; mid Regular +0.6 [-0.8, 1.9], +0.6 turns.
- The Professor, Pickpocket -> Greenhorn (Hard boards): up to 2 +1.1 [0.5, 1.7] HP; up to 1 +0.9 [0.3, 1.6]; Bump 3
  and no Exposed +1.2 [0.6, 1.8]; up to 2 with the last wave Greenhorns too +0.3 [-0.5, 1.2] (kept). Each Greenhorn
  variant alone is a little harder because the Professor now calls whether or not his Pickpockets stand: more bodies,
  each lesser. The class letting in as Greenhorns pays it back.
- Night Court (expert's boards, 4 shuffles): old against new +0.0 [-0.1, 0.1] HP, 80% clean both: the expert silences
  her on turn 1 and Leon never comes either way.

## What it moves (measured; whole runs, paired by seed, dev[0..300), B - A with 95% intervals)

A is this tree with every summon restored as it was at 2562539f by content overrides (`tune-summons-tools/old-all.mjs`:
Big Sal's Goon, the Professor's Pickpockets and his class's last wave, the summoning Nightbird, Night Court's one later
wave); it reproduces HEAD's numbers exactly (the every-elite expert: won 287, act damage 71.8, as a HEAD run before the
change). B is this change. The shipped run table, not refit. `sim:fights`.

**The expert first.**

| | its own route, Regular | every elite, Regular | its own route, Hard | every elite, Hard |
|---|---|---|---|---|
| won | 297 -> 297, +0.0 | 287 -> 290, +1.0 [-1.4, 3.4] | 245 -> 247, +0.7 [-2.3, 3.6] | 82 -> 99, +5.7 [1.3, 10.0] |
| act damage | 56.0 -> 56.0, +0.0 [-0.1, 0.1] | 71.8 -> 68.5, -3.3 [-4.8, -1.8] | 86.5 -> 85.3, -1.1 [-2.2, -0.1] | 88.8 -> 91.0, +2.2 [0.5, 3.9] |
| Big Sal: HP (turns median), deaths | 4 elite fights in all | 14.9 -> 13.4 (4 -> 4), -1.5 [-2.6, -0.4]; 3 -> 4 | 12.3 -> 10.0 (4), -2.3 [-3.1, -1.5]; 3 -> 0 | 29.9 -> 24.7 (7), -5.4 [-7.1, -3.7]; 34 -> 12 |
| The School (Hard only) | - | - | 13 fights: 19.2 -> 18.9 | 21.8 -> 22.6 (9), +1.2 [-0.1, 2.5]; 59 -> 59 |
| Twelve Dollars | - | 17.8 -> 16.6, -1.1 [-1.8, -0.3] | 18 fights | 24.8 -> 25.4, +0.7 [-0.5, 2.0] |
| the boss (the Cage) | 21.6 -> 21.6 | 19.3 -> 18.8 | 25.4 -> 25.4 | 15.6 -> 15.5 |
| Night Court | 1.0 -> 0.9, -0.1 [-0.1, 0.0] | 1.0 -> 0.9 | 3.0 -> 3.7, +0.6 [-0.1, 1.4] | 3.0 -> 3.7 |

(The own-route Regular column was played with the Bagman at 10 HP and Sap 4; the expert met him in 4 fights in 300
runs, so the 8 HP Bagman cannot move it.)

- Big Sal stays in the elite band for the expert (10 to 18 HP, 5 to 6 turns): 13.4 HP over a median of 4 turns and a
  mean of 5.7 (he was 14.9 over 4 and 5.5). Where his HP went (damage by source, every elite, Regular): the Goons 5.2
  -> 3.7 a fight, the Bagman 0.3. On Hard: Goons 10.4 -> 4.6, the Bagman 0.8; 22 fewer deaths in 300.
- The School is unchanged within its interval: the Professor's Pickpockets 13.3 -> 9.7 a fight, his Greenhorns 2.7, and
  his Rap 8.4 -> 10.3 (each Greenhorn's Bump leaves 1 Exposed for the Rap after it: "his betters can work"). It is out
  of the elite band as it was before this step (22.6 HP over 9 turns, 59 deaths in 256 fights at 43.6 HP going in,
  on the every-elite Hard route), never resized (tune-fights' open item 5); it is the Hard step's to size. Big Sal on
  that route runs longer (mean 7.4 -> 8.2 turns), each fight cheaper.
- The expert's own route never takes an elite on Regular (0.01 a run), so nothing it plays there moves; on Hard its
  forced first elite is Big Sal, 2.3 HP cheaper and no longer a death (3 -> 0).

**Mid, the check that skill pays** (every elite, Regular): won 107 -> 98, -3.0 [-7.7, 1.7] points; act damage +1.4
[-1.4, 4.3]; Big Sal 32.1 -> 34.0 HP, +1.9 [-0.1, 3.9], turns 6 -> 7, deaths 47 -> 52. Mid pays more at Sal and the
expert less: "up to 1 Bagman" counts Bagmen, so Sal now calls his bagman while the Goon at the door stands and a second
body is in the room more often; a weaker player's fight runs a turn longer, and the collectors' Mugger, who grows,
swings more (mid's Mugger 8.7 -> 10.8 a fight). Crowds stay (the owner: "fine as a design decision"); each person in
them is lesser. Mid still pays about 2.5 times what the expert pays at Sal.

**The build each leaves with**: not read again. The change moves no card, relic or reward, and the expert's own route
meets no elite on Regular; on its Hard route Big Sal costs 2.3 HP less, which is a Rest or a Study at most.

**Refit: not run.** No card, relic, day or reward changed; an elite's fight costs the expert 1.5 HP less on Regular
(2.3 to 5.4 on Hard), inside the label noise the economy step found, and fight-level numbers do not depend on the
policy. Run-level numbers above are read on the shipped table.

## Done (2026-12-06)

- `pnpm game` and `pnpm game:soak` green; the trace re-recorded (101 of 101 items differ: two enemy types were added
  to the content, so random encounters draw differently, and every Night Court and elite fight); `pnpm game:frames`
  written. `pnpm sim:coverage`: every action of the Bagman, the Greenhorn and the Nightbird shown, no problems, no
  stalemates (the Act 3 Chorister's two actions are never shown, as before).
- Tests: `content-noir/test/summons.test.ts` (new): every summon in the content is lesser than its summoner and below
  the act's ordinary fighters, and the check catches the three replaced summons on the old content. The old tests that
  held the old summons now hold the new (the Nightbird's pattern and her whistle's call, Night Court's Leon only on a
  cleared room when she is silenced, the Professor's Greenhorns and their cap, Big Sal's Bagman and his cap at turn 6,
  the School's tell, lint 14's callers, lint 20's office of five, the 4a enemy sentences, the wiki's rule 155 and the
  exposed-rounds-down example).
- Client: `notes/gameplay-client-asks.md` (two figures, the Nightbird's call in the enemy turn). Art:
  `notes/art-topup-2.md` (`char.bagman.*`, `char.greenhorn.*`).

## Open

- **The School on Cable Street** (Hard's third elite) was never sized: 22 HP over 9 turns at about 40 HP going in, a
  quarter of its fights lost on the every-elite Hard route. The Hard step sizes it.
- **Acts 2 and 3**: six summons there fail the rule (table above); `summons.test.ts` fails on each when those acts join
  this branch. Hale's Shadow, the boss's second body, needs a call: a boss's own form, or a summon.
- **The anchor says the simulated expert is far weaker than the owner on three acts** (2.7% reach the final boss on Hard
  against the owner's close loss there on his second run), so "keep Hard near the anchor" reads in the sim's own
  currency, paired; Hard on this branch is now easier for the expert's risky route (+5.7 points, every elite) and the
  same on its own route (+0.7).
- The manual stands at 11,997 words.
