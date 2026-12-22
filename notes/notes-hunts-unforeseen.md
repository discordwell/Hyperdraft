# Hunts from the unforeseen end (design only, nothing in the repo changes)
16:40Z read: rules.md, foes.ts, fights.ts, story.ts, pool, engine (foes/round/block/turn/ahead), hand notes. Rules copy is reference/design/rules.md; the worktree named in the brief has no docs/yard/pelagic/anew.
Facts of the engine that bind: one hunter a hunt (foes.ts foesCheck fall.hunter); kin heal at round's end; a hunter's fall = win; tapped strikers are safe; guards never hurt the hunter; hunter's food = +1 on every strike from next round; kin -> follower exists (Open Arms), follower -> kin does not; `second` body exists.
Story pages with no hunt yet that can be used: a1-flashes jellies barracudinas eel cloud mackerel; a2-gulper dragon flashes viper swallower; a3-rattails isopods wavers flashes.
LONGLIST (what it turns over -> animal)
 A "one strike for each X": its own health/5 -> barracudinas A1; food in the fall -> amphipods A3; your strikers -> bigfin squid A3
 D "goes away when": full of food -> tiger shark A1; out of breath at turn N -> beaked whale A2; belly bursts -> black swallower A2 (story page exists)
 B sides change: pilotfish of the whitetip A1; Phronima wears what it sinks A2; carrier crab holds one of yours A3
 C two hunters: mahi-mahi pair A1; whale and squid at each other A3
 E asleep: elephant seal falling like a leaf A2
 F each hit turns it to its next move: Atolla's ring of light A2
 G floor closes: humpback bubble net A1 hard
 H only guards reach it: deep-sea lizardfish in the sand A3
 I shell breaks, comes back soft: terrible-claw lobster A3 hard
 J pieces that grow back unless all sink at once: ribbon worm A3
17:00Z CHOSEN FIFTEEN (engine jobs in brackets: 3 families + 5 singles)
 A1 barracudinas plain [once for each: health/4] | tiger plain [goes away: eaten 8] | pilots plain [sides] | pair HARD [two hunters] | bubbles HARD [floor size]
 A2 swallower plain [goes away: belly 12] | barrel (Phronima) plain [kin on a sinking] | asleep (elephant seal) plain [sleep] | crown jelly HARD [ring turned by hits] | breath (goosebeak) HARD [goes away: after T7]
 A3 sand (lizardfish) plain [guards hit hunter] | swarm (amphipods) plain [strikes + food] | ribbon worm plain [two hunters, threshold] | bigfin HARD [once for each: strikers] | cachalot+squid HARD [two hunters, foe hits foe]
 Dropped: Deepstaria bag (whoever strikes is shut in: same answer as the seal), carrier crab (only a tax), moulting lobster (= Giant Isopod's question), worm in pieces that all must sink at once (switches off one big), blood in the water (chumps feed it: good spare)
 Learned: foes.ts numbers show 1 higher from T2 (turn 1 grow(1)). Starter tempo in engine: T2 1-3 dmg, T3 3-6, T4 6-8; 24 health = T5-6.
 The word "whale" is the story's goal: hunters are named Humpback, Goosebeak, Cachalot.
17:25Z Paper turns done on real boards from the hand tool (files hunts-unf-1..4: starter seed 7 T4; mid-2.1 seed 7 T3; shoal seed 11 T3; gulp-late seed 7 T3). Through sums checked by script. Engine places named from code: action variants swapped like `_dry` (drawHunt), hunterFalls/defeatEnemies, blocksNow/meets/lands, fallTuning.floor read in 6 places, theHunter single in 9 places.
My order of merit: bigfin, swallower, barracudinas, sand, crown jelly, asleep, old enemies, swarm, ring, pilotfish, goosebeak, ribbon, tiger, pair, barrel.
