# A4 r1 p0, integrator: the three acts joined

The three acts the authors wrote are one pack in the gameplay lane, and the client draws it. A boss's fight now ends
with him, and the players fell the last foe of a fight's first wave. `pnpm game --game delve` is green. Every gate of
the stage passes but `content.act-seams`, which waits on the owner (LN370, ask `A4-seam-scenes`).
`fights.every-fight-ends` failed on the stage's first full gate. It was mended and passes when read again.

## What was done

Eight checkpoints in the lane, each naming its paths:

| Unit | Commit | What |
|---|---|---|
| act one | 49479be36 | The act-one author's files as written: `yard/games/delve/content/act1/`, `test/act1.test.ts`, Act 1's scenes in `bible/story.ts`. |
| act two | d3dc8d672 | The act-two author's files: `content/act2/`, `test/act2.test.ts`, and `client/art.tsx` (both acts' stand-in looks). |
| act three | 218d42229 | The act-three author's files: `content/act3/`, `test/act3.test.ts`. |
| the join | ad37afecc | The shared files (below), the tests that pinned the probe pack, the examples, the fork's sized arm. |
| the client | cb2a945d5 | The client brought to the joined pack (below). |
| a boss fight ends with him | 5964f7b23 | Core's `bossFallEnds`, stated by delve, with its regression test. |
| the client frames named | 4892eed5a | Frame comments that named fights by their old names. |
| the last foe of a room is felled | 748b4a873 | The pack states `roomWaves`, with its regression test (the gate's failure). |

### The join

- `content/foes.ts` keeps the meadow's six kept kinds and its sizing. `ENEMIES` is now every act's: the six, act one's
  five new kinds, act two's nine and act three's ten, 30 in all. `FoeKey` names any of them. Act two's kinds are
  resized for a shorter caves course as the meadow's are (`sizedTwo`); act three's are written at their size.
- `content/fights.ts` is every act's cases (20, 15 and 12). `content/acts.ts` is every act's `ActDef` and leads.
  `content/act3/act.ts` is new: act three's act and leads, each lead naming its foes (LN27 (2)). Act three's
  `compose.ts` is deleted, and `test/act3.test.ts` plays the pack itself.
- `content/map.ts`: the `open` kind takes each act's three cold opens and the `middle` kind each act's middle fight.
  `caseRows` takes act one's rows and act three's late fight. A first run meets Wolves at the Door (the profile's first
  cold open), so the first minute T5 tuned is still the owner's first fight.
- `bible/story.ts` reads acts two and three from `content/act2/scenes.ts` and `content/act3/scenes.ts`, so each act's
  words live in one place. Act 1's stay in the bible, where `content/act1/index.ts` reads them.
- Every fight of every act now opens on its piece's line, narrated and 12 words or fewer, and closes with its line in
  the log (`told`). Act three had an opening only for the King. Five of its lines were cut to 12 words or fewer: the
  Keystone, the Horn Hall, the Dry Fountain, the Lamp-thief and the Shield-bearer.
- `content/index.ts` adds the people act one stages (Marl, the tinker, the wild sheep, Tansy's mule) and
  `narration: "marked"` (LN227). Hard's heal between acts is now 0.9 of the missing health, as the story's seams say;
  it was 0.75.
- `content/words.ts`: `hitOnce` (LN227, ask A1-foe-hit-words) and `heldParts: "stopped"` (LN157).
- The foe "The Foreman" is now "Foreman". His fight is The Foreman, and its lead repeated its own title (LN27 (2)).
- 14 examples were restated for the new foes, each number read through the real `step` and its reason written beside
  it. The Mason now opens on Set a Stone (16 Guard) and breaks walls second. The Old Country hits a fifth harder.
  Crawlers and Watch on the Shelf come in two waves, and the King stands behind two Hall Miners.
- `bible/forks.json`: the closed fork course-length's arm four-four-five sets the foes' sizes that `sizeSets` now
  gives. Act three's foes have no draft-1 size, so that arm plays them as written.

### A boss's fight ends with him

On whole Hard runs of the reference player, the Great Tor's fight ran on up to 5 turns after it fell, against the
wolves the noise woke, and the Mason's ran on up to 3. T5 found this, LN30 listed it, and ask A3-arrivals-long carried
it here. Core now has the content switch `bossFallEnds` (`packages/core/src/content.ts`, `engine/encounter.ts`
`settle`): in a boss's case, once a boss has fallen and none stands, every foe left flees. Delve states it. Act
three's own triggers, which made the King's rank flee, are removed, since the rule does their job.
`test/boss-ends.test.ts` holds it for the Tor, the Mason and the King, and fails on a pack without the switch. Other
games do not state it and are unchanged.

### The last foe of a room is felled

The stage's first full gate failed `fights.every-fight-ends` on one fight. On Crawlers (act two's cold open, two
crawlers and then one as the room is cleared), Hard run seed 1000773, the strongest player and one 5 times as wide
held a last crawler (10 health, Blinded 100) behind walls of 678 and 341 for 100 turns. To the searching players'
leaf, felling it brought in a fresh crawler and read as a loss. Delve's own course term for a wave still to come (T3
r6) did not change that alone. Ask T3-wave-leaf's answer gives every game the chassis's `roomWaves` for this, and
delve had not stated it. The acts gave 12 fights such a wave, where the probe pack had one. The pack now states it, and the fight ends in 25 turns.
`test/room-waves.test.ts` plays that seed's run as the gate does and fails on a pack without it.

### The client

- `client/art.tsx`: own inks for act three's five new kinds, so no foe is drawn from a hashed look.
- The `piece` fixture is gone. Fight 4 opens on the pack's own narrated line, and `fight.tsx` reads core's
  `Line.narrated` instead of the fixture's state.
- Every fight now opens with its name over its line. This is the client's own rule for a fight whose stage holds a line;
  the run-page and one-way tests now expect it.
- `test/look.test.tsx`: A4's 13 new kinds stand in from their own inks until G3 paints them. The list is held so that
  a kind that is painted must be taken off it.
- In the King's fight at 1024x768, no stretch 200 wide is clear of the four figures, so his line stands across his
  rank's legs. It is held as a known failure (`it.fails`) and filed as ask `A4-king-line-room` to graphics.
- The suite: 561 passed and 2 expected failures. `migrateSave` still opens every released hash's save (LN426).

### Asks

- `T5-king-idles`: closed by the act-three author. His King is joined here, and `fights.boss-acts` passes.
- `A3-arrivals-long`: answered (measure below).
- `A1-bread`: declined. A rest is a stop of the map that costs an encounter, so a bread count that a rest spends would
  be a second count for the same job (LN174). The owner is asked as `A4-bread`. Until he answers, the run carries ore
  and no food.
- `A4-king-line-room`: filed, to graphics.
- `A4-seam-scenes`: the act-one author's, to the owner, still open.

### The art handoff

`run/art-handoff.md` and `run/art-handoff.json` were written from the joined pack. Since the last handoff, 96 keys
were added and none dropped:

- 27 plates: `bg.case.delve_a1_*` (13), `bg.case.delve_a2_*` (8), `bg.case.delve_fight_301` to `306`;
- 4 busts: `bust.delve_surveyor` (Marl), `bust.delve_tinker`, `bust.delve_flock`, `bust.delve_mule`;
- 13 new foes, each in idle, attack, hit, recover and defeat: `char.delve_` pebble (Fieldstone), ringstone (Standing
  Stone), dam (Den Mother), delver (Great Digger), gnawer (Root Gnawer), hod (Hod-carrier), climber (Ravine Climber),
  foreman (Foreman), hound (Stone Hound), hornblower (Horn-blower), thief (Lamp-thief), bearer (Shield-bearer),
  hallminer (Hall Miner).

What each one looks like is in its act's foes file: `ACT3_CAST`, and the headers of act one's and act two's files.

## The pack as joined

| Act | Fights | Cold opens (a run meets one) | Middle | Harder | Boss | New kinds |
|---|---|---|---|---|---|---|
| 1 The Long Meadow | 20 | Wolves at the Door, Walking Rocks, Under the Floor | An Old Tunnel | The Ice Cave, The Stone Ring | The Great Tor | 5 |
| 2 The King's Stair | 15 | Out of the Lake, Crawlers, Watch on the Shelf | Marl's Lamp | The Thing in the Lake, The Foreman | The Mason | 3 |
| 3 The Old Country | 12 | The Miners, A Mender at the Wall, Lamp-eaters | The Keystone | The Lamp-thief, The Shield-bearer | The King | 5 |

Five fights give a piece of the kit, each marked on its stop: the Horn-blower on the stair, and four in the Old
Country.

## Measures

Each reading is on the joined pack at the lane's head unless it says otherwise. The scratch tools are in this seat's
scratch folder.

- **Whole runs**, 100 each on dev seeds: random and greedy play, Regular and Hard. All 400 runs end and none is capped.
  All are lost in Act 1, as on the base pack.
- **The reference player** (t2 with the fitted run policy), 100 Hard runs on dev seeds 0 to 99: 16 won. Runs ended in
  Act 1: 37, Act 2: 27, Act 3: 36. On the lane's pack before the join, the same player and seeds won 34 (the act-three
  author's reading). The ledger's band for Hard is 25 to 50% (`hard.band`, advisory). By fight:

  | Fight | Met | Lost there | Health lost |
  |---|---|---|---|
  | The Stone Ring (harder, act 1) | 62 | 23% | 25.5 |
  | The Ice Cave (harder, act 1) | 60 | 15% | 26.9 |
  | The Great Tor | 77 | 18% | 19.0 |
  | The Foreman (harder, act 2) | 49 | 14% | 16.6 |
  | The Mason | 53 | 32% | 41.3 |
  | Lamp-eaters (cold open, act 3) | 10 | 0% | 29.8 |
  | The Shield-bearer (harder, act 3) | 20 | 10% | 28.6 |
  | The King | 31 | 48% | 53.4 |

- **Arrivals** (ask A3-arrivals-long; 60 Hard runs of the reference player, dev seeds from 1000000): arrivals come at
  0.21 to 0.26 a turn in every act, and at 0.22 to 0.34 a turn in fights of 8 turns or more. In such a fight, the
  strongest arrival has 0.24 to 0.39 of the health of the fight's own foes on average, and 0.75 at most. Every fight
  ends. Every boss fight won (59 of 59) ends on the turn its boss falls. Before the switch, the Tor's ran on up to 5
  turns and the Mason's up to 3.
- **The loop**: `pnpm game --game delve` passes at the lane's head, 748b4a873, in 689 s with every step green. The
  fast tests: 7,309 passed and 2 expected failures. The client: 561 passed and 2 expected failures.

## The gate

`pnpm yard check --stage A4 --game delve`, run in the lane at 5964f7b23 (1 h 41 min):

| Class | Pass | Fail |
|---|---|---|
| gate | board-ways, map-made, owner-numbers, player-text-words, boss-acts, harder-pays, dates-agree, no-text-says-no-effect, pieces-read-as-intended, spine-must | act-seams (the owner's: LN370, `A4-seam-scenes`); every-fight-ends (mended since, below) |
| band | count-twice, safe-wait | core-share and counts-explained, as at A3 (LN421, LN422; the harness's readings, asks `A3-share-laid` and `A3-counts-later`); boss-threatens untrusted (the measuring player is the cause: a search 5 times as wide beat its play by more than 1 health in 3.0% of turns, over 2.0%) |
| advisory | first-turn, rare-pity, summons-census, entries-list, names-list, boss-reason-felt, cast-wants, collectible, hook-object, optional-step-pays, refrains, turn-on-spine, turn-teased, villain-graph | story.seams (no closing, opening or safe place before the next act's cold open: LN370); words.cold-read-list (no frame facts: the graphics lane's) |

The boss reading itself (the strongest rung, 24 confirm runs): no boss or elite does nothing on more than 7% of its
turns after set-up, against a line of 25%. Those are the King at 7%, the Stone Ring at 5% and the Tor and the Mason at
3%. Every elite was read in the lab, since no run reached one often enough.

`fights.every-fight-ends` read again alone at 748b4a873, after the mend (29 min): pass. It read 2,111 fights of the
strongest rung's 200 Hard runs: none of them the game's that cannot end, 26 that end slowly and 3 the player's. In 30
first-time runs there were no soft locks. Of the 26 slow fights, 14 are the Great Tor's, 7 the Ice Cave's and 2 the
Thing in the Lake's; the longest is 63 turns. The stage's gate verdicts (`run/verdicts/A4.json`) are the runner's to write
at the lane's head.

## Decisions made in the owner's place

1. **Act one's two follow-ups are not linked on the map.** The alternative was to deal plain fights as they are entered
   (`hollow.dealt: "entered"`) and join `ACT_ONE.follows`. A stop dealt as it is entered shows no case's marks before it
   is chosen (core `run/map.ts`), and act three's kit is a road read by those marks. Both follow-ups read alone. To
   overrule, set `dealt: "entered"` on `hollow` in `content/map.ts` and add `follows: ACT_ONE.follows`.
2. **Hard heals 0.9 of the missing health between acts**, where it healed 0.75. The alternative was to keep 0.75 for A6.
   The story's seams say 0.9 (B5.14-seams: "heals fully or nearly"). To overrule, set `bossHealMissing.hard` in
   `content/index.ts`.
3. **A boss's fight ends with him, by a core switch.** The alternatives were to leave each boss's foes to content
   triggers, as act three did for the King, or to leave it. The Tor's and the Mason's fights ran on up to 5 turns, and
   LN30 names it. To overrule, drop `bossFallEnds` from `content/index.ts`.
4. **The pack states `roomWaves`** beside the course's own wave term, so the two price a wave still to come together.
   The alternative was to mend the fight's rules, such as a cap on Blinded or on a wall's growth, which belong to the
   pool. With the course's term alone, the strongest player still held the last crawler. To overrule, drop `roomWaves`
   from `content/index.ts`; `test/room-waves.test.ts` then fails.
5. **Every fight opens on its piece's line**, act three's too, each 12 words or fewer, with its close in the log. The
   alternative was act three as written, with no line but the King's. L111 asks for an opening, and acts one and two
   have one. To overrule, set `opening` to null in `content/act3/fights.ts` `caseOf`.
6. **"Foreman", not "The Foreman"**, for the foe. The alternative was to rename the fight "The Mason's Foreman", which
   names the Mason before a run meets him. To overrule, change `FOES_TWO.foreman.name`.
7. **The read's trace in `test/value.test.ts` is played at the hits it was recorded with** (`asRead`), not at act
   three's. The alternative was to drop the trace's half of the break, which no longer catches its plant on the new
   numbers.
8. **Food is not built.** Ask A1-bread is declined, and the owner is asked as `A4-bread`.

## Found

1. The joined run is harder for the reference player on Hard than the ledger's band. It won 16 of 100 runs, against 34
   before the join and 25 to 50% in `hard.band`. The King ends 48% of the runs that reach him, the Mason 32% and the
   Stone Ring 23%. These are draft numbers, and A6 tunes them.
2. `content.act-seams` fails until the owner answers `A4-seam-scenes`. `story.seams` (advisory) also finds no safe place
   between a boss and the next act's cold open, which every road runs through: only the heal and the act's card come
   between them (B5.14-seams).
3. A safe place to wait: a foe the Moonstone has Blinded without a top (100 stacks), behind walls that grow without a
   top (678), hurts no one. Only the players' choice to fell it ends such a fight (LN180, LN291). This is the pool's,
   for A6.
4. The King's line at 1024x768 stands across his rank (ask `A4-king-line-room`).

## Open

1. `content.act-seams` (gate) and `story.seams` (advisory): the owner's (`A4-seam-scenes`).
2. The run is harder than `hard.band` for the reference player (A6).
3. `content.core-share` and `content.counts-explained` fail on the harness's readings, as at A3 (LN421, LN422; asks
   `A3-share-laid`, `A3-counts-later`).
4. `content.boss-threatens` is untrusted: the measuring player is the cause (as LN427 to LN429).
5. The King's line at 1024x768 (`A4-king-line-room`).
6. Food (`A4-bread`, the owner's).

## Left

- The cold read of the words (`words.cold-read-list`, advisory) was not run. It needs the graphics lane's frame facts
  and writes `games/delve/readers/`, which is the graphics lane's.
- The story's finds with no fight (Keld's Cottage, A Lampstone Seam, Marl's Chalk, An Old Camp, A Laid Table, The Low
  Sky) have no stop on the map. Their optional steps (a card, gold, healing, a tip) are not built, since a fight here
  has no step. Each fight's optional step is its seam, which pays ore.
- LN136, the Cairn route late in a run: the acts add no rule for it. It is the pool's and A6's.
