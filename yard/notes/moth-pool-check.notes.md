# Mothlight pool: the checker's progress notes (2026-12-13)

Independent check of the pool at f0cbd8b34 (branch yard-moth-pool). Scratch:
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/moth/check/`
(called `check/` below).

## Seeds

Fresh seeds: the frozen pool (`--seeds frozen`), which no earlier seat used (grep of every seat's notes and scratch
scripts: only dev and confirm[100..300)). Old pool runs come from a copy of yard with games/mothlight at b7823f0ca
(`check/old/yard`); packages are byte-identical between the base and HEAD (`git diff --stat b7823f0ca HEAD --
yard/packages` is empty).

## Progress

- 07:55 started; read the map (head), plan (skimmed), build and tune reports in full; read cards.ts, index.ts, wick.ts.

## Claim 1: wins by act, old against new, on frozen seeds

Theory, written before the runs (07:58):
- c3 Hard frozen[0..200): new and old within 8 points of each other, each 44 to 56%; paired seeds not significant.
  If the new pool is more than 8 points under the old, the tuner's "difficulty is back" claim fails.
- expert Hard frozen[0..200): new and old both 30 to 42%, within 8 points.
- c3 Regular frozen[0..100): both 97 to 100%.
- Winning-deck likeness: new about 0.32, old about 0.52 (the tuner's numbers on two seed sets).
- Where runs end: new deaths mostly at the Act 2 and Act 3 bosses, as old; more Act 3 normal-fight deaths new.
Runs: `check/qa.sh` (new, this worktree) and `check/qb.sh` (old, `check/old/yard`), 2 workers each, outputs in
`check/runs/`.

## Claim 1b: five unstated synergies, together against apart, on fresh fight seeds

Chosen: Relight + Bell Buoy, Candle End + Spark Shower, Lamp Oil + Dawn Chorus, Kindling + Soot (with two Live
Embers), Ember Pot + Candle Stub; and Candle End + Moth Swarm, the pair the tuner found but measured only before Candle
End's raise. The tuner's tool (`check/tools/pairs.ts`, its `pairs.ts` with the build ids moved from 5000 to 7000, so every
fight is dealt from new seeds), its mid deck, c3, Hard, 100 fights a cell (the tuner: 60), Act 2 elite and Act 1 boss.
Theory (07:59): Relight + Bell Buoy and Lamp Oil + Dawn Chorus hold on the elite at two se; Candle End + Spark Shower
holds on the elite and not on the short Act 1 boss; Kindling + Soot holds at about one and a half se; Ember Pot + Candle
Stub is borderline; Candle End + Moth Swarm holds on the elite (Candle End now gives 3, so the pair is larger).

## Results so far (08:15)

**c3 Hard, frozen[0..200): theory refuted.** New 83/200 (41.5%, Wilson 34.9-48.4); old 106/200 (53.0%, 46.1-59.8).
Paired: only old won 58, only new won 35, exact McNemar p = 0.022. Acts cleared 1/2/3: new 200/178/83, old 200/167/106.
Deaths: new Act 2 boss 22, Act 3 boss 79, Act 3 Broken Pier 13, Act 3 elite 2, Act 3 Tide Pools 1; old Act 2 boss 33,
Act 3 boss 61. Normal fights won on turn 1: new 37.3%, old 83.5%; HP a normal fight 2.4 against 0.4.
Pooled with the tuner's two seed sets (600 seeds): only old 157, only new 132, p = 0.16. The four-card reward was chosen
on dev and confirm; on the one set no seat tuned on, the new pool is 11.5 points harder for c3.
Sameness (frozen): winning-deck likeness new 0.304, old 0.543; relic trio 5/83 against 106/106; distinct top-5 sets 63 of
83 against 49 of 106; kinds: new Lamp 30%, Ash/Lamp 24%, Lamp/Trail 16%, Ash/Trail 14%, Ash 11%, Lamp/Wick 4%; old
Ash/Trail 60%, Ash 25%. Lantern: Slow Match 200/200 (old: Twin Flint 200/200). The sameness claim holds.

**Client: a crash.** Drawing every face alone in an eight-card hand (seven Cocoons) at 1024x768 and 1280x720
(`check/tools/faces-browser.ts`, `check/solo.log`): 16 faces crash the page at 1024x768 with React error 185 (maximum
update depth), after which the page is blank: Kindling, Lamp Oil, Moth to the Flame, Gutter, Smoke Signal, Relight,
Salt Fog, Ship's Bell, Salt the Wound; upgraded Kindling, Moth to the Flame, Hatch, Smoke Signal, Shatter, Ship's Bell,
Salt the Wound. None of the old 23 faces does, on the old client or the new. 1280x720: no fault at all.
Root cause (dev build, logged): `fitText` in packages/shell/src/ui/card/Card.tsx sets the picture window's height for
each step it tries but not its bottom margin, which the drawn state sets (6 px, 0 when the window is cut to nothing).
Drawn at art step 4 (margin 0), step 3 measures as fitting and is chosen; drawn at step 3 (margin 6), it measures as not
fitting and step 4 is chosen; and so on forever.
**Words past the face** at 1024x768 in an eight-card hand (clipped, since the text box hides overflow): Pyre 38.8 px,
Sea Fire 35.3, Lantern Swing 20.1, Kingfisher 17.5, Tide Mark 15.2, Echo Chamber 12.6 (its new words), Ebb Tide up 7.4,
Lamp Wick 2.6, Ebb Tide 2.6, Lamp Oil up 2.6, Relight up 0.8. Old client, old faces: none. Title cuts at 1024x768
are the walker's and pre-exist on the old client (18 old faces).
**Echo Chamber's hand number is lost.** The wick's card words (wick.ts WORDS) replace a face's text everywhere, the hand
too, where every other face shows what it would deal now. Old: "Deal 6 damage 3 times." after two plays; now: "Three
times: deal 2 damage, plus 2 for each card you played this turn." whatever was played and whatever the Grit.

## Mends (08:30)

- a61cbdf47: packages/shell Card.tsx `fitText` tries each step with its own gap (`windowGap`); test
  packages/shell/test/card-fit-steady.test.ts fails without it (art 3 against 4). Shell suite 364/364. Redrawn at
  1024x768: all 146 faces load with 8 cards, 0 errors; the 130 frames that loaded before read the same faults as before.
- c0fe9701a: Echo Chamber's words removed (live hand number back: "Deal 8 damage 3 times." after two plays with 2 Grit);
  Pyre worded "Exhaust up to 2 cards from your hand. Gain 1 Grit for each Exhausted card. Exhaust." (0.8 px at 1024
  against 38.8); Lantern Hook says "At the end of your turn, your leftmost card stays in your hand. Soot does not."
  Game tests 342/342, client 7/7.

## Synergies on fresh fight seeds (c3, 100 a cell; `check/syn-out.txt`)

| Pair | Elite (se) | Act 1 boss (se) | Tuner's claim | Holds? |
|---|---|---|---|---|
| Relight + Bell Buoy | -6.7 (1.8) | -1.5 (0.8) | -6.8 / -2.9 real | yes |
| Candle End + Spark Shower | -2.9 (1.3) | -1.0 (0.9) | -6.2 / +2.8 | yes on the elite, smaller; the boss pull is not there |
| Lamp Oil + Dawn Chorus | -0.6 (1.9) | -2.1 (1.0) | -9.3 / +0.4 real | refuted on the elite; borderline on the boss |
| Kindling + Soot (Live Ember) | -6.8 (1.5) | -0.5 (0.9) | -4.5 / -4.2 real | yes on the elite; not on the boss |
| Ember Pot + Candle Stub | -2.1 (1.3) | -2.1 (0.9) | -4.7 / -0.5 real | borderline on the elite, yes on the boss |
| Candle End + Moth Swarm | -4.3 (1.3) | -0.9 (0.8) | -10.3 (Candle End at 2) | yes on the elite |

Wait-in-safety plant: `check/wait.json` (the tuner's wall, its full stack, and both with Grit banking: Pilot Light,
Glass Chimney, Bellows, two Plumb Lines, Tallow and Last Drop) at the Act 2 and 3 elites (no tide) and the Act 3 boss,
turn cap 40. Theory: at the elites, where nothing grows, the Grit wall lasts longer than the plain wall and loses no
more, so a wait in safety lives there; at the boss the tide stops it.

## More results (08:55)

- expert Hard frozen: new 71/200 (35.5%), old 83/200 (41.5%); paired 38/50, p = 0.24. Within the theory.
- c3 Regular frozen[0..100): new 100/100 (old run pending at writing).
- Census over 500 new-pool runs (c3 Hard, expert Hard, c3 Regular): every card offered; 12 never taken and never played
  (Last Drop, Brine Lash, Driftwood, Tallow, Hatch, Shatter, Relight, Corposant, Ship's Bell, Bellows, Salt the Wound,
  Sea Fire); 15 more taken under 5%. Relics never held at a run's end: Coral Crown, Storm Glass, Long Night. Slow Match
  500/500, Star Chart 445/500, Tide Clock 380/500.
- No fight in any whole run went unfinished: longest 7 turns (old 9).
- Art at 1024x768, eight-card hand: 34 of 146 new faces drawn with no picture (window cut to nothing; the 17 longest
  texts at both tiers), against 0 of 46 old faces on the old client. At 1280x720 and 1440x900: none, and no fault.
- Wait plant (`check/wait-out.txt`, 30 a cell): at the Act 2 and 3 elites every built deck kills in 3 to 6 turns for 0
  to 2 HP: no waiting there (theory refuted). At the Act 3 boss: the wall 29.5 HP over 9.1 turns (tuner: 28.2 over 9.3),
  its full stack 11.7 over 10.2 (tuner 9.8 over 10.1), the wall with Grit banking 10.9 over 5.8 (Grit 19), the full stack
  with Grit banking 5.3 over 6.6 (Grit 22). The safest deck measured is the Grit wall, and it is faster than the wall:
  safe, not long.
- Beast and delve client tests: the same failures with and without the Card.tsx fix (art outside the sparse checkout:
  beast 7 failed / 250 passed both ways; delve 11 files fail to import art-runs both ways).
- 09:05 Slip: `node loops/game.ts --game mothlight --dry-run` has no dry run; it started the gate on 8 workers for about
  two minutes before the pipe closed it. What it ran at c0fe9701a: every tsc, screen check tests 257/257, mothlight
  client 7/7, harness 520/520, fast tests 5703 passed with 2 failed (beast and delve story hooks, failing at the branch's
  base too, as the tuner found). The full gate is rerun below on 2 workers.
- Relics: every relic drawn offered (7 frames of four) and held (all 27 in one fight) at 1024x768 and 1440x900: no
  error, no cut. Pictures: 40 distinct badges for 73 cards (old: 17 for 23); five cards share one (Spark Shower, Signal
  Rocket, Ash Flurry, Lantern Swing, Hatch). Brine Barrel and Fog Lamp look the same.
- Route-level sameness (cosine of winning decks' route vectors): c3 0.944 old, 0.897 new; expert 0.949, 0.899.
- 09:20 Fire census at c0fe9701a: every card played in whole runs, 0 stalemates, 0 problems; Fog Lamp fired in no whole
  run (sampled fights only; the tuner's census had it fire). Reports written: moth-pool-check.md, moth-pool.md. Gate on
  2 workers running (`check/gate.txt`).
- 09:35 Gate on 2 workers: 37 of 38 steps; fast tests fail only on the beast and delve story hooks (base). Play copy rebuilt at the final head.
