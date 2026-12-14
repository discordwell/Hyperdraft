# T4 r1 p0 unit-1-line-turn notes

- Lane: yard-trunk-lanes/only-skating/gameplay. Scratch: yard-trunk-lanes/only-skating/scratch/T4/r1/p0/unit-1-line-turn.
- Late notes read at start: LN257 to LN361 (50 rows).
- Paths: mechanics/line/{data,state,landing,cardop,payload,index}.ts, test/helpers/fixture.ts, test/{landing,payload,cardop,data}.test.ts.
- Built data.ts (parse + check), state.ts (init, freshLine), landing.ts (spinTimes, counts, landingOf, land), cardop.ts (trick, windUp, bailOut, scout, drawIfRidden, canPlay, draw, afterDraw), payload.ts (menu, problem, name, read, turnEnd), test/helpers/fixture.ts. tsc clean on my files.
- Choices: landed/spun emitted before the hits; a landing on the grabber frees her; Scout's best = rarest, then dearest, then topmost (ask T4-pick-shown to file); Rattled removed by the landing that reaches it; curve arm = quadratic to x3 at the 720.
- Late notes re-read: 50 rows, none new.
- Siblings built ride/foes/words/counts/debt while I worked. Took line-ride's ask: lineTurnEnd ends Roped beside Whistled. Grab freeing on a landing left to foes.ts settleFoes (it reads landedOn). index.ts: rules and counts now plain members; check = lineCheck + foesCheck.
- Tests: data (8), landing (19), payload (8), cardop (15): 50 pass; every break fails by an expectation (failsAsExample in fixture.ts).
- Found: mechanic.contract does not read endTurn.cards on listed payloads; my promise 2 example is what catches a payload that lists a card.
- Late notes re-read: 50 rows, none new.
- mechanic.contract on the fixture (scratch contract-on-fixture.ts) failed mechanic.read: the probe ends turns on `none`, which must be taken in every state. none is now "" (empty line), "ride" (a line), a landing (Grabbed/Whistled). Contract passes on the fixture (1.5 s); added as a test with its break.
- Consequence: core's intents and Incoming come from the forecast on `none`, so with a line open they show what riding on costs (ridden+1). ride.test promise 8 expects ridden-now: its shown[2] should be after(3) and shown[1] should equal taken[1]. Reported, not mine to edit.
- trickWorth now reads the step through scales.ts readerAt (fork quick-line seven arm): scales.test passes.
- ride.test grabHolds fails on foes/ride interplay (lineTurnStart settles before resetting landedOn). Reported.
- Report written: results/T4/r1/p0/unit-1-line-turn.md. Asks: T4-pick-shown. Late notes at finish: 50 rows, none new.
