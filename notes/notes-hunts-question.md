# Hunts, from her decks (designer 2 of 3). Goal: 15 hunts, 5 an act, >=1 hard each act. Output = StructuredOutput of the workflow step.
Read: rules.md, foes.ts, fights.ts, keys.ts, pool/*, story.ts, block.ts, round.ts, foes.ts (engine), learn.md (animals), notes-hand-run-*.md.
Baselines (Hard): A1 plain 20-22 hp, hard 34-36; A2 plain 51-58, hard 75-80; A3 plain 78-82, hard 102-114. Frenzy at turn 6 (5 for Fangtooth).

## Habit -> hunt in which it is wrong
- strike with all that can -> Thresher (tail hits those that struck), Mother octopus (one strike back per striker), Bigfin (strikers stick a turn)
- guard the heavy with the smallest -> Moray (second jaws take the guard that lived), Goblin shark (heavy goes at the biggest), Swallower (grows by power of what it sinks)
- biggest body first -> Pram bug (first strike each turn only breaks barrel), Dolphins (only oldest and newest can guard)
- strike from turn 2 -> Sperm whale asleep
- kill / chip the kin -> Jelly (two for one), Pack (eats its wounded), Hermits (shells move up)
- let food lie -> Amphipods
- play every card at once -> Barracuda (one trick a turn draws off its light strike)
- walls guard, power strikes -> Whipnose (power and toughness trade places every other turn)
## Build -> its best hunt
Shoal: goblin, pram bug. Gulp/Big One: thresher, mother, penguin. Glow/tricks: barracuda. Rise: bigfin, dolphins. Bones: ring/wonderfish. Sting+Vent: pram, amphipods. Guests: ring. Shells: moray, whipnose, swallower.

## Chosen (16:50 UTC), five an act, first numbers on paper; hunters Grow 1 on turn 1 so each printed strike lands +1
A1 plain a1-whitetip (hurt Maren last turn -> one strike more), a1-thresher (tail hits those that struck), a1-barracuda (a trick draws off its light strike); hard a1-eel (only what guards strike 1 can guard strike 2: stack, do not split), a1-whale (sleeps to turn 4 or until hurt)
A2 plain a2-flashes (eats its wounded kin, grows 1), a2-pram (first strike each turn only breaks its barrel), a2-penguin (every third turn it breathes: strikes hit triple); hard a2-goblin (jaws go past guards to your biggest), a2-bag (Deepstaria: a place less each turn, down to three)
A3 plain a3-amphipods (food left lying as your turn ends brings another), a3-rattails (strikes 1 harder per card in your spent pile), a3-mother (one strike more per follower that struck); hard a3-bigfin (what strikes it is stuck through your next turn), a3-whipnose (every other turn power and toughness trade places)
Seen in the bot's games: ghosts (Drift ink) and dead cards inked each turn are the universal answer -> rattails, eel, whipnose, goblin are aimed at it.
Dropped: swallower (chumps grow it; +1 changes nothing, +2 snowballs), dolphins (only oldest/newest guard: indifferent, not wrong), cookiecutter (same question as goblin), wonderfish (same as pram), hermits (same as pack), colossal squid hooks (old Grabbed).
Eel's first form (guard that lives takes strike 2) FAILED on paper: chump the second and take the first was still best. Penguin's double FAILED: strike now 4 + later 8 beats eat; triple turns it for power < 6.

## 17:05 Paper turns done, all fifteen kept. Numbers are paper only; nothing simulated, nothing in the repo touched.
Facts looked up today: sperm whales asleep did not react until a drifting boat touched them (Miller 2008); thresher overhead slap, 3.5 sardines a hit (Oliver 2013); emperor penguin 564 m and 32.2 min (two studies, not one dive); Deepstaria has no tentacles, its bell shuts like a bag, Anuropus isopod inside (feeding from secondary sources); whipnose filmed upside down near the bottom since 1999 (Moore 2002); bigfin arms sticky, reported stuck to submersibles (popular sources). The other nine are from memory and learn.md.
Pack paper turn moved to T4: a kin that struck is tapped in her next turn, so T1 and T2 squids first block together on T4.
New kin: barracudina, whalesucker, pram young, amphipod. Story scenes that exist for these keys: a1-eel, a2-flashes, a3-rattails; the rest need one.
