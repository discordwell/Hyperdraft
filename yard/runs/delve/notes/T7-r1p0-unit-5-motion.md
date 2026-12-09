# T7 r1 p0: unit-5-motion (notes)

- Started 2026-12-09. Lane: yard-trunk-lanes/graphics. Paths: games/delve/client/beats.tsx, games/delve/client/test/beats.test.tsx.
- Late notes read: LN1 to LN35. LN5 (idle, hit, attack motion) is mine in part; LN34 (words) applies to any string (beats carry none read by a player).
- Read: architect report, shape.tsx, template beats, bench beats, shell timeline/timing/director/fx, core events, course work/port/index, noise.
- Probe (scratchpad motion/probe.ts): a Work's log is [endTurn] fired, (cardMoved hand>resolving>exhausted, built), fired, hit(enemy), hp, snapped, hit(player)... then hand>discard moves; [enemyTurn] [enemyAct <def name>] ...; arrivals; [turnStart].
- Finding: the template puts an attack beat in the same cue as its hit, so the stage has no wind-up (director.hit clears the coil at once). Delve puts the attack on an earlier cue: Wren's on the `fired` cue of the fire that hits; a foe's on its enemyAct start; a snap's on the `snapped` cue.
- Finding: template `blocked` (amount === 0 && absorbed > 0) is never true (absorbed <= amount). Delve: through = amount - taken - absorbed.
- Finding: at.obs is the post-step observation, so a foe killed in the step has no def there; the boss's fall timing would be a man's (400 vs 800). Fallback + ask.
- Finding: playerEvents drops the hesitate intent event during a Work, so `shied` in a Work names no foe; `stoned` is followed by the stone op's hit on its foe.
- Late notes re-read at this append: LN1 to LN35, no new rows.
- Wrote games/delve/client/beats.tsx and test/beats.test.tsx. tsc clean for both; 10 tests pass.
- Proved each regression test fails without its fix (scratch revert of beats.tsx, restored, diff clean): same-cue attack -> wind-up test fails; template blocked -> blocked test fails; medium fallback -> boss-fall test fails.
- Laid-out replay of seed 1 (Cairn, Pick, Chisel) reads in order: holds 280 a fire, Wren's raise on the fire's cue, hit 280 later, snap's bite after she is home, act brace for Howl, bite with wall hold before the blow. About 6 s at Normal.
- Finding for the fight/engine units: the Pick discarded at the Work's end is drawn again at turn 2's start in the same replay while view.row still holds it.
- Filed asks T7-template-beats and T7-mech-about (to harness).
- Late notes re-read: LN1 to LN35, no new rows.
- Finished: report at run/results/T7/r1/p0/unit-5-motion.md. Late notes LN1 to LN35 at last read.
