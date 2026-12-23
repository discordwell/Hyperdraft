First pass chooses a continuous 18x12 board with persistent velocity, a central gravity well, and side-gun damage so position multiplies every turn.
Movement is an always-legal velocity impulse and costs one of three action points, while cards share the same action pool.
Enemy movement is printed and deterministic during a turn, with one hidden next-turn tendency only through their target choice.
Torpedoes and mines persist across turns so a good launch can pay off on the following turn.
Starter cards each have one job: thrust, brake, side fire, torpedo, mine, shove, tether, flare, pivot, and wake shot.
Late builds are Wake (speed), Minefield (persistent hazards), and Wellrunner (gravity slingshots), with bridge cards joining pairs.
The first page will be canvas-free SVG so drag ghosts, arcs, paths, and touch targets stay readable at both required sizes.
Late deck objects now carry artifacts so each build has a visible persistent multiplier instead of artifacts existing only in code.
The side panel will name equipped artifacts so the player can understand why a mine, wake or gravity shot is stronger.
Artifact effects were audited against code. Seed now boosts every mine, Echo boosts launched torpedoes, Keel starts each turn with guard, and their text names those exact effects.
Minefield's build identity is the chain and wider trigger, so its cards keep printed base damage instead of hiding a build-only number.
The first desk fight showed the hull nose clipping at the outer frame after a pivot. Board bounce now keeps hull centres inside x ±8.6 and y ±5.6 so the ship and its drag handle remain visible.
Desk play first/Crossing starter seed 1 ended turn 6 with 26 hull lost 10. The moving ghosts, mine hit, side wedges and result panel were clear; no reading blocker remained after the inner edge margin.
Desk play hard/Three currents wake seed 2 ended turn 8 as a loss with 36 hull and 12 foe hull left. The intent list and forecast volleys were legible, but the run taught that drifting to the upper edge without a return course wastes a turn.
Phone play showed the 844px viewport missed the mobile breakpoint and put the action row under the hand. The phone layout now activates through 900px, gives the board the full upper field, hides nonessential intent rows, and pins Undo/End inside the panel.
The corrected phone screenshot keeps cards and action buttons separate, but the end-now pill was hidden behind the readout and its heading crowded the turn label. Phone CSS now centers the pill over the board and shortens the panel heading to Readout.
Phone play boss/The Anchor wellrunner seed 3 ended turn 8 with 0 hull and 3.4 foe hull left. The compact phone board, centered end-now pill, artifact strip, and reachable 44px buttons worked; the fight was tense but the boss arc plus turn clock punished a late escape.
A drag previously changed only the guide line while the forecast stayed on the old course. Pending helm now runs through the same step/forecast path under the finger, and projected hit labels are drawn beside their target on the board.
Card hover now repeats the card's plain action text in the bridge hint so the hand teaches by touch as well as words.
The contract test now checks projected ordnance coordinates and each equipped artifact's observable effect, in addition to the existing forecast, purity, seed and no-lock checks.
