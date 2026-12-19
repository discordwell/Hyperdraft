# A4 r1, act one: the Long Meadow

The act-one author's result. Act 1 is written in its own files, staged, and ready for the integrator to join.

## What was done

- `yard/games/delve/content/act1/foes.ts`: five new foe kinds at draft numbers, each a fixed cycle a player can read.
- `yard/games/delve/content/act1/index.ts`: all 20 fights of Act 1, staged, with their openings, their people, the
  act and its leads, and the act's rows on the map. It exports `ACT_ONE` for the shared files to join.
- `yard/games/delve/bible/story.ts`, Act 1 only: every Act 1 fight's opening is now 12 words or fewer (ask
  G2-piece-lines). The content reads each opening from the bible, so the words stay in one place. The flock piece is
  titled Three Wolves (fight 5, a name the owner played). The Burrow's End names the house.
- `yard/games/delve/test/act1.test.ts`: 13 tests, green. They test the act alone and on a pack with the act in place.
- `yard/games/delve/client/art.tsx`: the five new kinds have their own inks in the client's drawn figures
  (`FOE_LOOK`), so none is drawn as a hashed stand-in. The client's typecheck is clean and its look tests pass.
- Ask `A4-seam-scenes` to the owner (below).

Paths written, for the checkpoint: `yard/games/delve/content/act1/foes.ts`, `yard/games/delve/content/act1/index.ts`,
`yard/games/delve/test/act1.test.ts`, `yard/games/delve/bible/story.ts` (Act 1's scenes only) and
`yard/games/delve/client/art.tsx` (`FOE_LOOK`, five lines).

The six kinds the probe pack tuned stay in `content/foes.ts` at their numbers: Starving Wolf, Risen Stone, Digger,
Woken Bear, The Thaw and The Great Tor (LN43: the owner approved Act 1's curve on Hard). The seven probe fights keep
their ids and their foes, so every client frame, fixture and measure that plays one still plays it.

## The act

Wren stands at the left of every fight, facing right. The foes stand at her right facing her, listed front first: the
front foe is the one her lamp lights and her row strikes first. A wave comes in at the back, by the way named. A
bystander stands where the mark puts them and is never in the fight. Each fight's picture is its own plate,
`bg/case/<id>`, a variant of the meadow's night plate. Every opening is the narrator's (narrated), except the boss's.

| Id | Name | Role | Foes, front first | Then | People | Lowest map row |
|---|---|---|---|---|---|---|
| delve_fight_1 | Wolves at the Door | cold open | Starving Wolf x2 | a wolf, turn 2 or when cleared, down the hill path | | 0 |
| delve_a1_open_rocks | Walking Rocks | cold open | Fieldstone x2 | a Fieldstone when cleared, from the field | | 0 |
| delve_a1_open_floor | Under the Floor | cold open | Digger | a Digger, turn 2 or when cleared, through the floor | | 0 |
| delve_fight_2 | An Old Tunnel | middle | Risen Stone | | Marl, cornered behind it (0.9) | 3 |
| delve_a1_rock | The Lone Rock | plain | Risen Stone | | | 1 |
| delve_fight_5 | Three Wolves | plain | Starving Wolf x3 | | the wild sheep, behind Wren (0.05) | 1 |
| delve_a1_orchard | The Orchard | plain | Great Digger | | | 1 |
| delve_fight_4 | Bear in the Hill | plain | Woken Bear | | | 1 |
| delve_a1_vein | Bluesilver | plain | Fieldstone x2; a seam of 6 bluesilver ore | | | 1 |
| delve_a1_rocks | More Rocks | plain, follows The Lone Rock | Fieldstone x3 | | | 2 |
| delve_a1_tinker | Caught Out | plain | Starving Wolf x2, Fieldstone | | the tinker, up a tree (0.86, lifted 0.3) | 2 |
| delve_a1_down | Straight Down | plain | Den Mother, Starving Wolf | | | 2 |
| delve_fight_3 | The Burrow | plain | Digger x2 | | | 2 |
| delve_a1_diggers | The Burrow's End | plain, follows The Burrow | Great Digger, Digger | | | 4 |
| delve_a1_diggings | Marl's Old Diggings | plain | Root Gnawer x3 | | | 4 |
| delve_a1_mule | Tansy's Mule | plain | Root Gnawer x2, Starving Wolf | | Tansy's mule, cornered (0.93) | 4 |
| delve_a1_late | The Bottom of the Hole | plain | Risen Stone, Fieldstone | | | 4 |
| delve_fight_6 | The Ice Cave | harder | The Thaw | | | 2 |
| delve_a1_ring | The Stone Ring | harder | Standing Stone x3 | | | 2 |
| delve_fight_7 | The Great Tor | boss | The Great Tor | | | the last |

Shapes: a lone brute, a pair, a three, a leader and its pack, a mixed room, a wave, and a rich seam. Every noise
arrival in the meadow is a Starving Wolf. A piece that names Marl stands below the middle, where he is met. A piece of
the story's day 7 or later also stands there.

## The new foes

Health and hits are final numbers at the meadow's size. The band of the kept kinds is a plain foe at 16 to 47 health
with hits of 8 to 17, the elite at 70 and the boss at 123.

| Foe | Health | Moves, in order | Night thing | What it asks |
|---|---|---|---|---|
| Fieldstone | 20 | Roll 8, batters walls; Roll 8; Settle: Guard 4, Rise 1 | yes | walls alone do not hold it; a Lampstone makes it shy; it grows if you wait |
| Standing Stone (elite, three in the ring) | 30 each | first Face In: Guard 6, Rise 1; then Lean 8; Topple 10, batters walls; Face In | yes | the ring moves as one: a set-up, then a hit the next turn, then walls broken |
| Den Mother | 28, snaps 6 | Snarl: every Starving Wolf gains 2 Rise; Bite 10; Tear 5x2 | yes | fell her first, or the wolves (the noise's too) bite harder for the rest of the fight |
| Great Digger | 44 | Heave 14; Dig Under 6x2, reaches past walls; Dig In: Guard 10 | no, blind | Guard, not walls, answers its dig |
| Root Gnawer | 16 | Gnaw 7, batters walls; Nip 3x2 | yes | three at once break walls fast |

The engine says them as: "Roll 8 (batters your walls twice as hard)", "Snarl: every Starving Wolf gains 2 Rise", "Dig
Under 6x2 (reaches past your walls)", "Face In: gains 6 Guard and 1 Rise".

For the art plan, each is its own figure. A Fieldstone is a small risen stone that rolls. A Standing Stone is a tall
standing stone; three stand in a ring. The Den Mother is a big grey she-wolf. A Great Digger is a Digger as big as a
cart, low and wide, with spade claws and no eyes. A Root Gnawer is a small pale burrowing beast with big front teeth.
The new people are the tinker (a pack, up a tree), the wild sheep (a small flock) and Tansy's mule (loaded). Marl
already has a figure. Plates: one a fight, `bg/case/<id>`, 13 of them new.

## For the integrator: the join

1. `content/index.ts`: add `ACT_ONE.enemies` to the enemies and `ACT_ONE.people` to the people.
2. `content/fights.ts`: drop the meadow's rows from `FIGHTS` and take `ACT_ONE.cases` into `CASES`.
3. `content/acts.ts`: Act 1 is `ACT_ONE.act`, and its leads are `ACT_ONE.leads`.
4. `content/map.ts`: the `open` kind takes `ACT_ONE.coldOpens` and the `middle` kind takes `ACT_ONE.middle`. `caseRows`
   takes `ACT_ONE.caseRows`. `ACT_ONE.follows` holds the two links (More Rocks after The Lone Rock, The Burrow's End
   after The Burrow). It works only where the plain fight's kind is dealt as it is entered (`dealt: "entered"`). Both
   ways pass map-made and board-ways on the joined pack, and each follow-up's opening reads alone.
5. Tests that pin the probe pack will change: `test/pack.test.ts` (17 foes, 20 fights; fight 2 is An Old Tunnel and
   fight 3 is The Burrow), `test/map.test.ts` (row 0 is one of three cold opens; the middle's name), and the
   first-minute and kit tests that read `FIGHTS`.
6. The client: fights 2 and 3 have new names. Fight 4's opening is now the content's own line, the one the client's
   `piece` fixture held, so the fixture can go. The content now has bystanders (Marl, the tinker, the sheep, the mule)
   that no page draws yet. `migrateSave` must reach the new content from each released hash (LN426).
7. After the join, write the art handoff (`pnpm art:handoff --game delve`). It reads the pack, so before the join it
   would not see the new foes, people or plates.

The scratch wiring that does this in one function is in this seat's scratch, `tools/wire-copy.py`. The test's `joined`
in `test/act1.test.ts` does the same in memory.

## Measures

These were read on the pack with act one joined: in memory, and in a scratch copy of the yard tree, never the lane.

- Data gates: content.map-made, content.board-ways, engine.player-text-words, story.pieces-read-as-intended,
  story.no-text-says-no-effect, story.spine-must and story.dates-agree pass. fights.harder-pays passes.
  content.act-seams fails on both seams, as it does at the lane's head (LN370).
- fights.boss-acts, on 24 Hard runs of the reference player: it fails on the King alone (act three's). The Great Tor
  is quiet on 33% of its turns, under the 45% line. The Ice Cave and the Stone Ring are not reached often enough to
  read.
- Whole runs, 100 each with random and greedy play on both difficulties, with and without the follow-ups: every run
  ends. All are lost, as on the base pack, where greedy play also loses in Act 1.
- The strongest player (t2 with the game's run policy) played 200 Hard runs on dev seeds from 1000000. On the base pack
  92 lost in Act 1 and 53 won the run. With act one joined, 76 lost in Act 1 and 66 won. At the Ice Cave it lost 28.4
  health a fight with 15% deaths, at the Stone Ring 22.9 with 12% deaths, and at the Great Tor 25% deaths on both. The
  cold opens cost about the same: Wolves at the Door 4.8 health, Walking Rocks 4.1, Under the Floor 4.2.
- Long fights: the strongest player played 100 Hard runs on each pack with every fight cut at 16 turns, past the
  game's ordinary fights, which end by turn 15. On the base pack 2 Act 1 fights ran past that, and with act one joined
  5 did. Played out, each ended: the Great Tor at 17 to 24 turns, An Old Tunnel at 16, the Ice Cave at 23, and the
  Stone Ring at 17, its last stone at 11 health with 6 Rise. Only the Ring is new, and it ramps while it lasts.
- fights.every-fight-ends was started on the scratch copy (`sim:ends`: 200 Hard runs of the lookahead player at 2
  workers, and 30 first-time runs). It was stopped unread after 45 minutes on a machine loaded to about 28, so the
  integrator's gate on the joined pack is its reading. Every whole run above ended, with no cap or stall.
- Advisories on the joined pack: content.summons-census passes (no Act 1 foe calls anyone in), and content.owner-numbers
  and story.optional-step-pays pass.

## Asks

- `A4-seam-scenes` (to the owner, filed): content.act-seams is a gate here, and LN370 says not to put the scenes back
  to pass it. The question to the owner is whether an act ends and the next begins on a short scene again.
- `T5-king-idles`: act three's author takes it (its notes).
- `A1-bread`: the house's larder is a shared map rule, so it is the integrator's.
- `G2-piece-lines` and `G2-piece-narrated` (to gameplay, not this stage's to close): Act 1's part is met. Every Act 1
  fight opens on its piece's line in 12 words or fewer, and the narrator's lines are marked narrated. The other acts'
  pieces are their authors'.
- `A3-arrivals-long`: Act 1's part is read here. The meadow sends Starving Wolves. Arrivals outgrow a fight only where
  a deck digs a rich seam in a long fight: in greedy play at Bluesilver, wolves came in with Rise 10 to 19 by turn 11.
  The strongest player lost 2 health there. The arrival's own size is the noise module's, shared, and the ask is closed
  by whoever changes it.

## Decisions

1. Three cold opens, where the probe pack had one. The alternative was one, as tuned in T5. The story's Act 1 has
   three, and LN332 and LN235 ask that runs differ. Each costs the strongest player about 4 to 5 health on Hard. To
   overrule, set `ACT_ONE.act.coldOpens` to fight 1 alone.
2. Under the Floor brings its second Digger on turn 2 or when the first falls, as the wolves bring their third. The
   alternative was the cleared room alone, but then the strongest player lost 0.4 health there against 4.8 at the
   wolves. This is the one rule of the act on an announced turn, and it follows the first fight T5 tuned. To overrule,
   drop `turn: 2` from its wave.
3. The kept kinds were not resized, and the new kinds were sized against the walls and Guard a meadow deck lays each
   turn (about 16) rather than against health alone. Foes whose hits all stayed under that took nothing from a greedy
   deck, so the new kinds batter walls, reach past them or grow.
4. The Stone Ring has three Standing Stones at 30 health each. At 26 health with Lean 7 and Topple 8, it cost the
   strongest player 13.7 health and killed 5%, under the Ice Cave. To overrule, change `ringstone` in
   `content/act1/foes.ts`.
5. The words stay in the bible, and the content reads each opening from it. The alternative was a copy in the content,
   which is how the join's boss lines live in `content/told.ts`. The Great Tor's opening stays the join's "Stay off my
   roof." (LN306).

## Open

- content.act-seams fails until the owner answers `A4-seam-scenes`.
- The find pieces Keld's Cottage and A Lampstone Seam are in the bible but not in the content: the map has no stop
  kind for a find. That is a shared map rule.
- The story's optional steps (a card, gold, healing, a tip) are not built. The engine's optional step takes symbols,
  which this game does not have. Bluesilver's richer seam is the one optional pay Act 1 holds, in ore.
- Act 1 is a little easier for the strongest player on Hard than the base pack (76 Act 1 losses in 200 runs against
  92), inside A6's tuning.

## Left

- The join into the shared files, the tests that pin the probe pack, and the client: the integrator's.
- The art handoff after the join, and the words cold read on the joined pack (it writes the graphics lane's reader
  cache).
