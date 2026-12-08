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

---

# The owner's correction (BRIEF 5.13, 2026-12-06): counts, not stat lines

The owner: "Okay it doesn't have to be a test-enforced rule. The summons weaken their summoner. Honestly being able to
call in one guy is fine. It's okay if you have somebody who's very easy to kill and he calls in a very hard person so
then you want to kill him quickly. It's more like there was one guy who was calling two dudes and that's kind of crazy.
It just feels like the numbers are getting out of hand." What is held now is the count: one call brings one person, and
no room's head count runs away. The "lesser" rule above is withdrawn.

## Start (17:05)

- `git merge hyperdraft-yard-design-64a80661`: already up to date (f06d5578 is in HEAD). Rulings: the same in both
  trees. No `owner-late-notes.md` in either tree.
- The census agent's uncommitted files (sim damage.ts, damage-table.ts, damage-census.test.ts,
  notes/tune-damage-census.notes.md, notes/tune-research-bold.md) are left as they are and never staged.
- Measurement runs from snapshots in the scratchpad (git archive of a commit, or an rsync of the working tree, with
  node_modules linked), so an edit in the tree never lands under a running sim: `cur` = HEAD 2c7d6248 (Bagman,
  Greenhorn, the calling Nightbird), `rest` = the working tree with e999d9f6's content reversed, `hub17` = yard-hub
  17a6f39b, the build the owner played.
- New tools: `tune-summons-tools/headcount.ts` (+ `headcount.sh`, 8 slices; `headcount-summary.ts`): on any tree's own
  sim, each fight's people standing as each of your turns starts (all, and those a summon brought), the most at once,
  the most of each type at once, and arrivals by kind (opening, wave, summon). Fight rows carry seed, act, day, HP in
  and out, turns, result.
- e999d9f6's content, tests, wiki, bible, story, art and client-ask lines reversed by reverse patch (its notes and
  tools kept). The Nightbird and Big Sal carry the owner's 5.13 words.

## Do the Bagman and the Greenhorn stay? (measured, 17:12-17:26)

`sim:fights`, the expert on Hard, every elite (`--run elite=1000`), dev[0..300), paired by seed, on `cur` (HEAD 2c7d6248,
the economy back where the owner played it). A = the old summons restored by `old-all.mjs`'s overrides (Big Sal's Goon,
the Professor's Pickpockets and his class's last wave, the summoning Nightbird, Night Court's one later wave), B = e999d9f6
as built. B - A, 95%:

| | A (old) | B (e999d9f6) | B - A |
|---|---|---|---|
| Act 1 won | 110 | 115 | +1.7 [-3.0, 6.3] points |
| Act 1 fight damage | 92.1 | 93.3 | +1.2 [-0.8, 3.1] |
| Big Sal's office: HP, turns (mean), deaths | 30.6, 7.0, 31 | 25.9, 7.0, 16 | -4.8 [-6.7, -3.0] HP; +0.9 [0.6, 1.2] turns; -4.7 [-8.2, -1.3] points |
| the School: HP, turns, deaths | 21.8, 8.0, 44 | 22.9, 9.0, 54 | +1.2 [-0.2, 2.6] HP; +0.1 turns; +2.7 [-2.4, 7.8] points |
| Night Court: HP | 3.0 | 3.7 | +0.6 [-0.1, 1.4] |
| what the called man dealt a fight | Big Sal's Goon: Punch 9.5 (all Goons) | Bagman: Sap 0.8 | |

Read (inferred):
- **The Bagman makes Big Sal's fight cheaper and longer, not better.** He deals 0.8 HP a fight: a speed bump that adds
  most of a turn (the elite band is 5 to 6 turns; Sal on Hard is at 7 either way), and Sal's office is cheaper because his
  call stopped bringing a threat. Both versions are far over the Hard elite band (10 to 18 HP): that is the Hard step's
  sizing, done on Sal's own numbers, and needs no new enemy. Restored: the Goon. "Honestly being able to call in one guy is
  fine."
- **The Greenhorn makes the School no better** (+1.2 HP, +2.7 points of deaths, both inside noise, the wrong way).
  Restored: the Pickpocket, and the class letting in are Pickpockets again.
- **The Nightbird** summons her Mack again, as the owner asked (BRIEF 5.13's "very easy to kill and he calls in a very
  hard person").
- So the `call` in an enemy's intent (core `OPS_ALLOWED_IN.intent`), rule 176's "or an enemy" and section 8's twelfth
  enemy op go with it: nothing uses them.
- Act 1 on Hard, every elite, is brutal for the simulated expert as it stands: 37% of runs survive it (deaths: 134 of
  764 elite fights, 35 of 145 boss fights). That is the Hard step's (sizing), reported here as the baseline.

## Act 1's summons and calls, by count (17:30; `rest` = e999d9f6 reversed)

Static (`tune-summons-tools/counts.ts <yard>`): each source, what one action brings, its cap (rule 55: "up to N" counts
that type, the room's own included), how often, and the case's largest row (killing nothing over 8 turns, every version
by flags; lint 20's reading). In practice (`headcount.ts`, the expert on Hard, every elite, dev[0..300), 1969 fights): the
called type at once (mean/P90/max over fights), and the room's head count as each of your turns starts, mean/P90.

| source | one action brings | cap | how often | room, largest row | in practice: summoned a fight; called type at once | head count by turn (mean/P90) |
|---|---|---|---|---|---|---|
| Big Sal, Call the Boys | 1 Goon | 1 Goon | every 3rd turn from turn 2 of his | the office, 4 | 1.1 (P90 2, max 3); Goons at once 1.6/2/2 | 1/1, 2/2, 1.3/2, 2.9/4, 3.4/4, 3.0/4, 2.9/3 |
| the Professor, Class Is in Session | 1 Pickpocket | **2** Pickpockets | every 3rd turn | the School, 4 | 1.3 (P90 3, max 6); Pickpockets at once 3.0/3/3; **called at once max 2** | 3/3, 3.5/4, 2.8/3, 3.3/4, 3.7/4, 3.1/4, 2.5/4 (a 9.6-turn mean fight) |
| the Nightbird, Whistle and Whistles Again | 1 Mack (Leon Hatch, then a Mack) | 1 Mack | her 1st and 3rd actions, then she leaves | Night Court, 5 | 0.2 (P90 1): the expert silences her first | 2/2, 1.3/3, 1.8/3, 2.4/3 |
| the Ragman, Open the Ledger | 1 Debtor | **3** Debtors | his opener | the Cage 3, the Roofs 3, Sorkin's Vault 5 | the Cage: 0.8 a fight; Debtors at once 1.1/2/2; called at once max 1 | the Cage: 2/2, 2/3, then 1/1 (Read the debts sends them out) |
| the Ragman, Call in a Debt | 1 Debtor and 1 Grit | **2** Debtors | every 3rd turn till the debts are read | as above | as above | |
| the wine cellar's drain (the owner's: "1 to 2 more arrive every turn") | 1 or 2 rats, even odds | 6 rats | every turn | **8** (9 met) | 2.7 (P90 4, max 6); rats at once 4.4/**6**/6; summoned at once max 5 | 3.6/5, 3.4/5, **4.8/7, 5.7/7, 5.7/7** |
| the coal cellar's chute | 1 rat | 4 rats (and its last wave, 3 rats up to 6) | every turn till the chute is blocked | 9 | 1.0 a fight; rats at once 4.0/6/6 (7 fights) | 3.3/4, 2.7/5, 3.6/6 |
| the Gray Homburg's pier | 1 rat | 4 rats | every turn | 8 | 2.8; rats at once 2/2/2 (4 fights) | 2.5/3, 2/2, 2/2 |
| step on-fill calls (Big Sal's Talk terms, Sorkin's tickets) | the case's next wave | | once | | | |

Rooms with no summon but many people (rule 185's calendar arrivals and the waves), in practice: Sorkin Writes Everything
Down 4.6/7/7 at its peak, Ninth Street 3.4/5/7, Chalk on the Water Tower 3.4/5/7. Largest rows killing nothing: the coal
cellar and Coffee in the Jungle 9 with both calendar flags, the wine cellar, the Gray Homburg and Sorkin 8.

Read (inferred):
- **Every action already brings one person**, but the wine cellar's two-rat roll, which is the owner's own words (BRIEF
  1.4, 2026-12-02: "Three hostile rats at the start, and 1 to 2 more arrive every turn.") and stays.
- **The one guy who keeps two dudes in Act 1 is the Professor**: up to 2 Pickpockets, and twice in practice two he
  called stand beside him at once; his fight runs 9.6 turns on average (the elite band is 5 to 6).
- **The Ragman's caps allow 3 and 2**, but in practice he never has more than one Debtor he called (the debts are read
  by turn 3); the vault's three are the vault's own guards.
- **The one room whose head count climbs every turn is the wine cellar**: a mean of 3.6 people on turn 1 and 5.7 by turns
  4 and 5, P90 7, max 9 (rats at their cap of 6 in more than a tenth of fights, plus rule 185's Goons). Spire's Act 1
  rooms hold at most 5 (Lots of Slimes; the Gremlin Gang 4).
- Big Sal and the Nightbird keep one at a time already.

## The counts decided (18:00-18:25)

A probe arm on `rest` (`headcount.ts`, the expert on Hard, every elite; overrides: the Professor up to 1, the Ragman's
both calls up to 1, the cellar's drain and backup up to 4, the coal's backup up to 4) was cut to 38 runs by a queue
fault of mine (two copies of the arm ran and the slower merged over the faster); read on those 38 paired runs only
(measured, small): the School -2.7 [-4.5, -0.9] HP on 33 pairs, turns +0.1, the Professor's calls 1.3 -> 0.5 a fight and
never two of his own at once; the cellar's most at once -1.1 [-1.5, -0.6], rats at once 3.7/4/4, its head count by turn
3.9/5, 3.8/5, 4.4/7; the Cage +0.1 HP on 21 pairs. (Also found: `headcount.ts` read HP out after the case's heal; fixed
at 17:58, so HP lost from the first three files is under by the heal, and fight costs below come from `sim:fights`.)

Decided, in the content:
- **The Professor: up to 1 Pickpocket** (was 2): the one person in Act 1 who kept two he called.
- **The Ragman: Open the Ledger up to 2** (was 3), Call in a Debt stays 2. Not 1: lint 8's boss band reads his first
  turns as two Debtors' shoves and Foreclose counting two (3, 16, 14 over turns 1 to 3); at 1 the Cage would show 3, 13,
  7, under the band's average of 10, and in practice he never has two he called at once anyway (the debts are read by
  turn 3). So a boss keeps two, a job that is not safety. 3 -> 2 moves only Sorkin's Vault, whose three are its guards.
- **The wine cellar: the drain and its backup up to 4 rats** (was 6, the judges' cap, not the owner's), the owner's
  "1 to 2 more arrive every turn" kept; **the coal cellar's backup up to 4** (was 6; its chute already 4). The cellar was
  the one room whose head count climbed every turn (3.6 -> 5.7 mean, P90 7, max 9).
- Big Sal (Goon up to 1), the Nightbird (Mack up to 1), the Gray Homburg's rats (up to 4): unchanged.
- Not changed, measured and reported: the rooms that crowd by rule 185's calendar arrivals and waves, not by any call
  (Coffee in the Jungle holds 9 killing nothing with both flags; Sorkin Writes Everything Down 7 at its P90 peak). Crowds
  stay (BRIEF 5.10: "this is fine as a design decision").

Tests: `content-noir/test/summons.test.ts` rewritten as counts (one call brings one person, the owner's cellar the one
exception; every arrival has a cap; a person keeps at most 1 of the called type, a boss 2; Act 1's largest row, killing
nothing, at most 9; each check caught on a changed copy: Big Sal bringing 2 and keeping 2, the Nightbird uncapped, the
Professor at his old 2, the Ragman at his old 3, the cellar's drain uncapped). The old tests follow the caps: lint 8's
cellar top (12 -> 8), lint 20's rows and the redraw list (row 6 -> 4), the Professor's class, the Ragman's ledger, the
coal cellar's board and tell, the cellar's backup tell (now "up to 4 Sewer Rats on the board", rule 179), the
publicSample cellar, verify-4a's caps, the wiki's Scene and wave sentences. Bible 6.5 (the cellar), 11.24 (new), story
(cellar, Professor, Ragman, Night Court's Nightbird). `pnpm game` green at 18:30; manual 11,999 words.

## What the counts move (measured, 18:18-18:33)

`sim:fights` on `rest` (e999d9f6 reversed), the expert on Hard, every elite (`--run elite=1000`), dev[0..300), paired by
seed; A = `rest` as it stands (it reproduces the first A/B's A exactly: won 110, act damage 92.1), B = the counts by
override (`final.flags`: the Professor up to 1, Open the Ledger up to 2, the cellar's drain and backup up to 4, the coal's
backup up to 4), which is the content committed at 5b18dbed. B - A, 95%:

| | A | B | B - A |
|---|---|---|---|
| Act 1 won (every elite) | 110 | 118 | +2.7 [-0.1, 5.4] points |
| Act 1 fight damage | 92.1 | 92.6 | +0.4 [-0.4, 1.2] |
| HP as the boss starts / as it ends | 35.8 / 18.8 | 36.0 / 18.9 | +1.0 [-0.3, 2.3] / +0.8 [-0.3, 1.9] |
| the School: HP, turns (median), deaths | 21.8, 8, 44 of 236 | 19.8, 8, 35 of 237 | -1.9 [-2.6, -1.3] HP; -0.5 [-0.8, -0.3] turns; -3.8 [-6.5, -1.1] points |
| Big Sal: HP, turns, deaths | 30.6, 7, 31 of 298 | 30.8, 7, 30 of 298 | +0.2 [-0.1, 0.6] |
| Twelve Dollars | 24.2, 7, 59 of 230 | 24.2, 7, 62 of 239 | +0.2 [-0.5, 0.9] |
| the Ledger Cage (boss) | 17.3, 8, 32 of 131 | 17.2, 8, 37 of 142 | -0.1 [-0.8, 0.7]; deaths -2.3 [-7.3, 2.7] points paired |
| Sorkin's Vault | 15.1, 12, 2 of 13 | 15.5, 11, 2 of 14 | +0.6 [-0.9, 2.1] |
| the wine cellar | 4.2, 3 | 3.9, 3 | -0.3 [-1.0, 0.3] |
| the coal cellar | 5.9 | 5.0 | -0.9 [-2.3, 0.6] (7 fights) |

Read (inferred): only the School moves, and the right way: a Professor who never keeps two of his own is 1.9 HP and half
a turn cheaper, with 4 points fewer deaths. The cellar's cap cuts its crowd (most at once -1.1, measured on the probe)
for 0.3 HP. The Ragman's 3 -> 2 moves nothing measurable. No band is reached or left by this step: on Hard every elite is
over the elite band (10 to 18 HP, 5 to 6 turns) as it stood (Sal 30.8 over 7, Twelve 24.2 over 7, the School 19.8 over
8), the boss inside the boss band on HP and turns (the Cage 17.2 over 8); Act 1 survival on the every-elite route 39%.
Those are the Hard step's sizing. Refit: not run (no card, relic, day or reward changed; one elite 1.9 HP cheaper).

## Head counts after (measured, `headcount.ts` on `rest` + `final.flags`, the expert on Hard, every elite, dev[0..300), 2013 fights)

| room | before: most at once (mean/P90/max); by turn (mean/P90) | after |
|---|---|---|
| the wine cellar | 5.0/7/9; 3.6/5, 3.4/5, 4.8/7, 5.7/7, 5.7/7; rats at once 4.4/6/6 | **4.3/5/7**; 3.6/5, 3.4/5, 3.9/5, 4.3/6, 4.0/5; rats at once 3.7/4/4 |
| the School | 4.0/4/4; the Professor's calls 1.3 a fight (P90 3, max 6), **two of his own at once** | 3.9/4/4; his calls 0.5 (P90 1, max 3), **one at a time**; 9.6 -> 9.1 turns (mean) |
| the coal cellar | 4.4/6/6; rats at once 4.0/6/6 (7 fights) | 4.0/5/5; rats 3.6/4/4 |
| Big Sal's office | 3.5/4/4; Goons at once 1.6/2/2, his own at once 1 | the same |
| the Ledger Cage | 2.1/3/3; Debtors at once 1.1/2/2, his own at once 1 | the same |
| Night Court | 2.6/3/4; Leon called in 0.2 a fight | the same |

Every Act 1 caller now has at most one of his own up at once in practice, and no room's head count climbs turn on turn.
The rooms still holding 6 or 7 at their P90 peak do so by rule 185's calendar people and their waves, not by a call:
Sorkin Writes Everything Down (7 at turn 3, 20 fights), Chalk on the Water Tower (6 at turn 3), Ninth Street (5). Crowds
stay (BRIEF 5.10); the Hard step reads them against the band.

## Acts 2 and 3, and who called two dudes (measured on yard-hub 17a6f39b, read only; 18:13-18:25)

`headcount.ts` on an export of yard-hub 17a6f39b (the build the owner played) with its own sim, the expert on Hard, its
own route, dev[0..300): 3651 fights, 206 runs reach Act 2, 26 Act 3. The table and the fixes are in
`notes/acts-growth-targets.md`. In short (inferred): the likeliest "one guy calling two dudes" is **Big Sal on yard-hub**
(two Goons at his door, Call the Boys up to 2, two of his own up at once in practice; the forced first elite on Hard, so
met in both of the owner's runs), which yard-core2 had already cut (tune-fights); then, in Acts 2 and 3, **the Picket
Captain at Union Hall** (every run's Act 2 midpoint; calls a 30-HP Sandhog to the one there on his first action; 39
deaths in 144 Hard fights), **Benny Lusk** (Flatfoots up to 2, two of his own at once) and **the Masked Guest**
(Lamplighters up to 2, two of his own at once). Also found: the story's Harlan Dunne says "up to 2" where the content
says up to 1.

## The strongest line (measured, 17:35-17:49)

The census step's "owner's deck" (its forced build, the strongest line it found on the expert's own route: 96.3% Act 1
survival on Hard against 91.7%) on the every-elite route, against the expert preset, `rest`, paired: died in Act 1 210
against 190 (+6.7 [0.5, 12.8] points), Big Sal +5.4 [3.4, 7.4] HP with 55 deaths against 31. Forced into the first elite
before its draw and Block come online, it is weaker than the expert there. So the elites' bands are read on the expert
first, and the owner's deck on its own route (below).

## The strongest line on its own route, Hard (measured, 18:33-18:50)

The owner's deck (`--prefer` its 29 cards, `--upgrade-first` its five and Attacks; the census step's flags), the expert's
run policy, Hard, its own route, dev[0..300), `rest` against `rest` + `final.flags`, paired. B - A, 95%:

| | A | B | B - A |
|---|---|---|---|
| Act 1 won | 288 (96.0%) | 289 | +0.3 [-0.8, 1.5] points |
| Act 1 fight damage | 66.3 | 65.6 | -0.7 [-1.4, -0.0] |
| HP into the boss / out of it | 54.7 / 34.4 | 55.1 / 34.7 | +0.4 [-0.0, 0.9] / +0.4 [-0.1, 0.9] |
| elites (345 fights, 1 death) | 9.9 HP over 4 turns (median) | 9.7 | -0.3 [-0.8, 0.1] a run |
| Big Sal (299, taken by day 10 when the build is on) | 8.9, 4 turns | 8.7 | -0.2 [-0.7, 0.2] |
| Twelve Dollars (33) / the School (13) | 17.1, 7 / 15.3, 8 | 16.4 / 15.8, 9 | -0.3 / +0.5 [-2.8, 3.9] |
| the boss: the Cage (210) / the Vault (72) / the Roofs (16) | 20.3, 9 / 20.1, 11 / 22.0, 9; 10 deaths of 298 | the same | +0.1 [-0.4, 0.5] / -0.2 / +0.4 |
| the wine cellar (233) / the coal cellar (11) | 4.9 / 7.7 | 4.2 / 5.5 | -0.7 [-1.1, -0.2] / -2.3 [-4.0, -0.5] |

Read (inferred): on the strongest line's own route the counts move only the two rat rooms (0.7 and 2.3 HP cheaper) and
nothing in the elites or the boss. Its elites are cheap (Sal 8.7 over 4 turns: it takes him late with its deck online);
its boss sits in the boss band (20.3 over 9, 3% deaths). Its Act 1 is easy on Hard at 96%: the Hard step's.

## The check that skill pays: mid, Hard, every elite (measured, 18:50-19:05)

`rest` against `rest` + `final.flags`, mid (T2, `--fallible 10`), dev[0..300), paired: Act 1 won 1 and 1; act damage
81.7 -> 81.7 (-0.0 [-0.7, 0.7]); Big Sal 48.1 -> 48.3 HP with 183 -> 187 deaths of 291 (+0.3 [-0.6, 1.1]); Twelve Dollars
29.1 -> 30.3; the School 29.5 -> 28.7 (-0.2 [-1.6, 1.3]; deaths -4.5 [-9.5, 0.5] points); the wine cellar 5.6 -> 4.2
(-1.4 [-2.2, -0.6]), the coal cellar 9.2 -> 4.0 (5 fights). Mid pays clearly more than the expert at every elite (Sal 48
against 31, the School 29 against 20) before and after: skill pays. Mid dies at Big Sal in 63% of its every-elite runs on
Hard: the Hard step's, as the anchor found (yard-hub: mid's 134 deaths of 300 at Sal).

## Done (2026-12-06, 19:15)

- 5b18dbed: the correction (e999d9f6's content, tests, wiki, bible, story, art and client lines reversed; the counts;
  summons.test.ts as counts; the old tests following the caps; Acts 2 and 3's list; trace re-recorded, 101 of 101 items,
  the content changed). `pnpm game` green (the three random-encounter truth tests timed out once under a load of 150
  and passed on the next run), `pnpm game:soak` green, `pnpm game:frames` written.
- Fire census (`coverage.ts 1500 150 300`, 19:05): problems 0, stalemates 0; every enemy action shown in whole runs but
  the Act 3 Chorister's two, as before; every Scene action shown.
- No refit: no card, relic, day or reward changed, and the one fight that moved (the School, -1.9 HP for the expert)
  is the Hard-only third elite.
- Art: nothing new; `art-topup-2.md` withdraws `char.bagman.*` and `char.greenhorn.*`. Client:
  `gameplay-client-asks.md` withdraws the Bagman, Greenhorn and call ask (no protocol type changed; SCHEMA 10).
- `owner-late-notes.md` (BRIEF 5.14) read at the start of the finish: nothing in it is about summons; its heal between
  acts, optional steps that pay and rarity are other steps'.

## Open

- **Hard's elites are over the elite band for the expert on the every-elite route** (Sal 30.8 HP over 7 turns, Twelve
  Dollars 24.2 over 7, the School 19.8 over 8; Act 1 survival 39%), and under it for the strongest line on its own route
  (Sal 8.7 over 4; Act 1 96%). The boss sits in the boss band (the Cage 17.2 over 8 for the expert, 20.3 over 9 for the
  owner's deck). The Hard step sizes them.
- **Rooms that crowd by the calendar, not by calls**: Sorkin Writes Everything Down (P90 7 at turn 3), Chalk on the
  Water Tower (6), Coffee in the Jungle (9 killing nothing with both flags). Crowds stay; read against the band.
- **Acts 2 and 3**: the list in `notes/acts-growth-targets.md` (the Picket Captain, Benny Lusk and the Masked Guest to up
  to 1; the Tunnel Mouth; Hale's Shadow's missing cap; the Act 3 coal cellar; the story's Harlan Dunne "up to 2").
- `summons.test.ts` lets one room bring two at once, the owner's cellar ("1 to 2 more arrive every turn", BRIEF 1.4); if
  the owner meant 5.13's "one call brings one" for rooms too, that is the one line to change.
