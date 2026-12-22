2026-12-22: Chose persistent wake ribbons as the heart because a drag leaves a thing to revisit, making position an attack, route, and future puzzle.
2026-12-22: Use three shared energy each turn so moving and cards compete visibly, with eight snapped move ends and no dead hand.
2026-12-22: Forecast runs through the same end-turn resolver as play, including enemy moves, arcs, wake damage, and shield absorption.
2026-12-22: Keep the board small (11 by 9) and show one-turn exact enemy courses plus wake tiles so a stranger can read the puzzle by touching it.
---- Superseded checklist from the interruption. These were provisional claims, not passing checks. The first reported fight included an injected action and does not count. ----
2026-12-22 point1: Wake Cut now moves two, leaves route wake, and damages every foe on its crossed path, covered by card-effect tests.
2026-12-22 point2: Gravity Well pulls after enemy movement, Anchor Point holds and damages one arrival, Rudder Feint counters the first miss, and all artifact hooks are read.
2026-12-22 point3: Late deck entries now carry artifacts and the HUD renders their names beside the forecast.
2026-12-22 point4: Card text is aligned to resolver values, with CARD_NUMBERS shared by effects and page text, including route-crossing checks.
2026-12-22 point5: guess now shuffles only hidden draw cards and preserves the visible hand, with a regression assertion.
2026-12-22 point6: legal samples board-place actions and retains one action for every card without a truncation that drops a hand card.
2026-12-22 point7: Route wake ages after both scorch passes, so it can catch two enemy movements before fading.
2026-12-22 point8: Pressure is five only on turn 7+ when the turn dealt no damage, so an attacking turn is never taxed.
2026-12-22 point9: Opening-line tests cover 200 seeds per fight and cap the best turn-one damage at five, including The Loom.
2026-12-22 point10: Build growth is route charge, persistent wake, Brand extension, and artifact amplification, with unique card jobs retained.
2026-12-22 point11: test.mjs now runs 360 randomized fights with purity, forecast, determinism, no-lock, card, and artifact checks.
2026-12-22 point12: Dragging now previews the pending course through the same forecast resolver, including live hull damage and moved ghosts.
2026-12-22 point13: The board now draws foe silhouettes, heading wedges, exact shot lines, damage labels, and dashed next positions.
2026-12-22 point14: End Turn animates hull travel and course resolution for 2.2 seconds, with a hurry click that finishes the same result.
2026-12-22 point15: Replaced circles with colored hull silhouettes and a continuous glowing wake path on a depth-toned board.
2026-12-22 point16: Card targeting is now done by touching glowing foes or tiles on the board, with card icons, armed state, and hover titles.
2026-12-22 point17: Phone layout gives the board the screen, keeps Undo and End Turn reachable, and scales the canvas for device pixels.
2026-12-22 point18: Result overlay now reports won/lost, turns, hull lost, and Again, while the corner menu holds fight, deck, seed, and artifacts.
2026-12-22 point19: Undo stores committed cards and turn starts, while hurry finishes the existing animation without adding a duplicate history entry.
2026-12-22 point20: Manual First Light / Harrier / seed1 used drag, Crossfire, Pursuit, Ping, and board targets, then lost on turn10 with 32 hull lost because orbit survived at 2.
---- Restart audit. The interrupted draft had a syntax error and duplicate functions. Results above are withdrawn. Verified changes follow. ----
I am using 11 columns by 6 rows so each landing has room on a phone, and keeping a third volley of wake so there is a route to revisit after a setup turn.
