# A4 r1 p0, author-act-two: act two, the King's Stair

Act two is written in its own files, every foe and fight at draft numbers, its words in one place, and checked by
joining it to the pack in a scratch copy. It is not joined to the lane's pack: the shared files are the integrator's.

## What was done

New files in the gameplay lane:

- `yard/games/delve/content/act2/foes.ts`: the act's foes, in content/foes.ts's shape, built to EnemyDefs.
- `yard/games/delve/content/act2/fights.ts`: the act's 15 fights as CaseDefs.
- `yard/games/delve/content/act2/scenes.ts`: the act's story pieces, a drop-in for the bible's `act2` list. Each fight reads
  its way in and its way out here, so its words live once.
- `yard/games/delve/content/act2/index.ts`: `ACT_TWO` (enemies, cases, act, leads, the map's cold opens and middle) and
  `ACT_TWO_SCENES`.
- `yard/games/delve/test/act2.test.ts`: 12 tests of the act's rules, green. It joins the act to the pack itself, so it holds
  before and after the integrator's join.

Changed: `yard/games/delve/client/art.tsx`, three stand-in looks for the act's new foes (FOE_LOOK).

### Foes (draft numbers, as a player meets them in the caves)

| Kind | Role | Health | Night | Moves |
|---|---|---|---|---|
| Lake Eel | plain | 50 | yes | picks: Bite 12; Coil, Guard 10 and Rise 2; Lash 6 twice |
| Coiled Shell-Beast | plain | 100 | yes | Close Up, Guard 16; Snap 20; Spines 7 three times |
| Crawler | plain | 38 | yes | picks: Bite 10; Skitter 5 three times |
| Stair Watch | plain | 65 | no | Strike 14; Thrust 8 twice, past walls; Hold the Stair, Guard 12 |
| Hod-carrier (new) | plain | 50 | no | Shore Up, each Stair Watch gains 10 Guard; Tip the Hod 11, battering walls |
| Ravine Climber (new) | plain | 33 | yes | Grab 7 past walls; Claw 6 twice |
| Lake Serpent | harder | 225 | yes | Coil, Guard 12 and Rise 3; Strike 29; Thrash 12 twice, battering; Lunge 16 past walls |
| The Foreman (new) | harder | 188 | no | Heft the Hammer, Guard 10 and Rise 3; Drive 22, battering; Sweep 11 twice; Bellow, a Stair Watch comes |
| The Mason | boss | 375 | no | Set a Stone first, Guard 16 and Rise 3; then Break 31, battering; Spear 14 twice past walls; Call the Watch, a Stair Watch comes and 7 past walls; Stand and Jab, Guard 24, Rise 4 and 7 past walls |

The six kept kinds keep the probe pack's numbers, except the Mason. Two of the King's people come up the stair and are
act three's kinds, stated there: the Horn-blower (`delve_hornblower`, 70 health, calls a King's Miner, never two at once,
never a third while two stand) and the King's Miner (`delve_household`). Act two uses them by id. Night things are
Ravenous in the caves' dark until a light settles them. The watch, the crew, the foreman and the Mason carry their own
lamps.

### Fights

| Slot | Fight | Foes | Waves | The noise wakes |
|---|---|---|---|---|
| cold open | Out of the Lake (`delve_fight_8`) | 2 Lake Eels, then 1 | in order | eel |
| cold open | Crawlers (`delve_fight_10`) | 2 Crawlers, then 1 | in order | crawler |
| cold open | Watch on the Shelf (`delve_fight_11`) | Stair Watch, then another | in order | crawler |
| middle | Marl's Lamp (`delve_a2_lamp`) | Stair Watch and Crawler, then a Crawler | in order | crawler |
| pool | The Shell-Beast (`delve_fight_9`) | Coiled Shell-Beast | together | eel |
| pool | Shell and Eel (`delve_fight_12`) | Shell-Beast and Lake Eel | together | eel |
| pool | The Still Lake (`delve_a2_lake`) | 2 Lake Eels, then the Shell-Beast | in order | eel |
| pool | Glow Moss (`delve_a2_moss`) | 2 Crawlers, then 2 | in order | crawler |
| pool | The Horn-blower (`delve_a2_horn`) | Horn-blower alone, calling | together | crawler |
| pool | The Ravine (`delve_a2_ravine`) | 2 Ravine Climbers, then 2 | in order | crawler |
| pool | Lake-iron (`delve_a2_iron`) | Crawler and Lake Eel, then an eel; a seam of 9 ore, not 6 | in order | eel |
| pool | The Scaffold (`delve_a2_scaffold`) | Stair Watch in front, Hod-carrier behind | together | crawler |
| harder | The Thing in the Lake (`delve_fight_13`) | Lake Serpent | together | eel |
| harder | The Foreman (`delve_a2_foreman`) | The Foreman | together | crawler |
| boss | The Mason (`delve_fight_14`) | The Mason | together | crawler |

- A second wave comes in as the room is cleared (core rule 180). No turn brings it and nothing counts down.
- Every fight opens on its piece's line over the stage (narrated, 12 words or fewer) and closes on its piece's close in the
  log (`told`). The Mason opens on the line the join kept, from `content/told.ts`.
- The Horn-blower gives the King's horn (`delve_song`) as it closes, and its map stop says "The King's horn", as act
  three's kit fights do.
- Every fight's optional step is its seam: digging it pays ore. Lake-iron's seam holds half as much again.
- The twelve plain fights come in six shapes. The largest, a pair then one, holds four (a third; the line is 40%).

### Words (`scenes.ts`)

The bible's act two is kept piece for piece. Lines over 12 words are said again with their sense kept: The Still Lake,
The Horn-blower, The Ravine, Shell and Eel, Watch on the Shelf. No piece names the Mason before Marl's chalk names him at
the middle fight, which every route runs through: the Scaffold says "a crew", and the Foreman reads alone. The Foreman is
the act's second harder fight, not the Scaffold's follow-up. The Shell-Beast is added as a piece, since the probe pack's
fight 9 had none. The act's cutscenes, its home and its late scene stay as the bible has them, for the record. No story
page is put back (LN370).

## For the integrator

1. Enemies: take `ACT_TWO.enemies` in place of the caves' six kinds in content/foes.ts (same ids, the Mason changed).
   pack.test.ts's probe tables (`SIM_FIGHTS`, `SIM_HP`, `SENDS`) then hold the other acts, or name act two's.
2. Cases, leads and the act: take `ACT_TWO.cases`, `ACT_TWO.leads` and `ACT_TWO.act` in place of acts.ts and fights.ts's act 2.
   `MIDPOINT.salt` (11) becomes Marl's Lamp. The noise's kind is stated on each fight.
3. The map (map.ts): add `ACT_TWO.coldOpens` to the `open` kind's cases, and put `ACT_TWO.middle` in the `middle` kind's
   cases in place of fight 11.
4. The bible: in bible/story.ts, `scenes: [...act1, ...act2, ...act3]` takes `...ACT_TWO_SCENES` for `...act2`.
5. The Horn-blower and the King's Miner must be in the pack, from act three's file. Act two's test takes them from
   `content/act3/foes.ts` until then.
6. The client: `client/art.tsx` FOE_LOOK now has a stand-in look for `delve_hod`, `delve_climber` and `delve_foreman`
   (their inks, until G3 paints them), beside act one's. Its type check and look tests pass.
7. Run the art handoff after the join. On the scratch copy, since the run's handoff, it lists 28 keys added and 0 dropped:
   `bg.case.delve_a2_` foreman, horn, iron, lake, lamp, moss, ravine and scaffold, and `char.delve_climber`,
   `char.delve_foreman`, `char.delve_hod` and `char.delve_hornblower` in attack, defeat, hit, idle and recover.

## Measures

All on dev seeds, Hard, with the reference player (t2 with the fitted run policy). Act two was joined in scratch: the pack
for whole runs, and a scratch copy of the yard tree for the checks.

- **Whole runs**, 96 seeds: the base won 33, act two as it stands 26. Runs that ended in act two: 25 and 29. The Mason took
  42.6 and 42.2 health on average, and the player lost 28% and 33% of the fights with him. The Thing in the Lake took 14.2
  and 13.2, with 8% and 10% lost; the Foreman, met 49 times, 13.3, with 10% lost. Marl's Lamp, every route's middle
  fight, took 6.4, with none lost, where the probe pack's middle fight (Watch on the Shelf) took 16.0, with 2% lost. The gap
  in wins is inside this game's run-to-run spread.
- **Fight bench**: each act-two fight played from the decks the reference brought into act two, 32 runs (20 at the act's
  first fight, 18 at its boss). Health lost on a win, from the act's first fight: plain fights 1.9 (The Shell-Beast) to
  11.8 (Marl's Lamp) and 11.3 (The Scaffold); the Thing in the Lake 6.7 and the Foreman 9.9, each losing 25% (the weak
  entering decks); the Mason 42.9, losing 60%. From the boss's start: the Mason 32.8, losing 28%.
- **The first turn**, laid bare: no harder fight or boss hits on turn 1. Plain fights cost 0 to 33.5 on average, worst
  48 (two crawlers unlit). The probe pack's Crawlers, three at once, cost up to 61 of 70.
- **Checks on the scratch copy**: story.pieces-read-as-intended, story.spine-must, story.no-text-says-no-effect,
  story.dates-agree, fights.harder-pays, content.board-ways, content.map-made, engine.player-text-words and
  content.owner-numbers pass. fights.first-turn: the Mason hits on turn 1 in 0% of hands, where the probe pack's hit in
  every one. fights.boss-acts: the Mason is quiet on 36% of turns for the reference and 28% for random play, under the
  45% line. It fails on the King alone, act three's. content.boss-threatens reads untrusted, because the harness's measuring
  player beats its own play on 3.2% of turns, over its 2.0% line. Its boss reading (`discover:boss`) first found the Mason
  idle against wall roads: walls took his Break whole, and a watch he called died before it struck. Those were 29% of 24
  turns against Raise the Fold, and 25% of 142 overall with Stand's jab alone. With a jab on Stand and on his call too, he
  does nothing on 13% of 142 turns and no route is over the 25% line. The harder fights, read in the lab, do nothing on
  0%. Advisory story.seams and gate content.act-seams fail as on the base (LN370).
- **Every fight ends** (`sim:ends` on the copy, lighter than the gate's: the reference without rollouts, 48 confirm runs on
  Hard, 12 first-time runs): 432 fights, none that cannot end, no soft lock; the 4 slow ones (past turn 15) are act one's
  Great Tor and Ice Cave. No act-two fight runs past turn 15. The gate's own run (200 runs with rollouts) was stopped
  unfinished: at the machine's load that day (load average over 100) it would have taken hours.
- **Whole runs complete**: random and greedy, 100 runs each on both difficulties, all end (in act 1, as on the base).
- **Reference ratio**: act two over the base's act one. Plain foe median health is 1.7 (the reference about 2). Plain
  fight median health is 2.9 (about 2). Harder fight median is 2.9 (1.6). Boss is 3.0 (1.6). The kept kinds keep the probe
  pack's measured sizes. This game's player grows faster across acts than the reference's: a block more of course each act,
  and forge tiers. A6 tunes from here.

## Decisions made in the owner's place

1. **The Mason sets up once, then threatens every turn and ramps.** The probe pack opened him on two spear thrusts past
   every wall, and every opening hand was hit on turn 1. To overrule, drop `opener` and `order` from `FOES_TWO.maren` in
   `content/act2/foes.ts`, and take the jabs and Stand's fourth Rise out.
2. **The Foreman is act two's second harder fight, not the Scaffold's follow-up.** Story 12 leaves the second harder
   fights to this stage. A follow-up needs a map kind dealt as it is entered, in the shared map.ts. To overrule, give it
   the slot "pool" in fights.ts, add the follow-up to map.ts, and mark it `follows` in scenes.ts.
3. **The King's Horn-blower and Miner are act three's kinds, used here by id.** That is one figure each. Act three states
   `delve_hornblower`, and the pack refuses an id stated twice. To overrule, state an act-two kind of its own under
   another id.
4. **Two cold opens come in order.** Crawlers is two, then one: three at once cost up to 61 of 70 health on a bare first
   turn. Watch on the Shelf is one, then one: two at once cost the reference 24.7 health as the act's first fight, and 2
   of 14 runs ended there. To overrule, drop `then` and list the probe pack's foes in fights.ts.
5. **Numbers stay at the probe pack's sizes for the caves, not cut to the reference game's ratio.** The ratios are printed
   above. At these sizes the reference wins about a third of Hard runs and loses about 30% of its fights with the Mason.
   To overrule, scale `hp` in `FOES_TWO`.
6. **The noise wakes crawlers on the stair and the walls, and eels at the water.** Story 5.2 puts eels in the lake. A long
   fight's arrivals grow from a lighter kind (A3-arrivals-long). To overrule, set `sends: "eel"` on every fight.

## Asks

None is this seat's to close alone. T5-king-idles is act three's. A1-bread is the house's larder in the shared map and
economy, the integrator's. A3-arrivals-long is the noise module's rate and every act's foes. Act two's part: its stair
and wall fights wake crawlers (38 health), not eels (50).

## Left

- The join into the pack's shared files, the bible swap and the art handoff after it (above).
- The cold read (`words.cold-read-list`) was not run: the reader stage calls model readers and writes the graphics lane's
  readers.
- The story's two finds without a fight, Marl's Chalk and An Old Camp, have no fight and no stop kind. They stay in the
  bible.
- Marl tied up behind the Mason is not staged as a bystander. Act two is written, not staged.
- Hard heals 75% between acts (economy `bossHealMissing.hard`), where the story asks near-full (90%). That is the shared
  economy's.

## Open

Nothing of act two's own is open. What the joined pack still fails is the shared files' and the other acts': the King
(fights.boss-acts, act three's), the seams (LN370), the Hard heal, and the content.boss-threatens band that the
harness's measuring player leaves untrusted.
