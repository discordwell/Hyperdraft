# T7 r1 p0: unit-6-frames (the frames unit)

- Started. Paths: games/delve/client/facts.tsx, games/delve/client/test/facts.test.tsx (lane yard-trunk-lanes/graphics).
- Late notes read at start: LN1 to LN35. Mine: LN33 (the intro frame), LN34 (strings), LN31 (3) (opening fight frames), LN25 (none of mine; engine's).
- engine.tsx is still the template's at start: code against shape.tsx `Engine<Shape>`.
- 08:05 facts.tsx and test/facts.test.tsx written; engine.tsx (engine unit) landed meanwhile, so the frames run through it. tsc clean on my two files; 17 tests pass in under 1 s; the whole script builds 48 frames in ~150 ms, 139 KB of JSON. Mutation check: dropping the spike field and the fire count fails two tests.
- Frames: the opening (fight, intro, aim, deck drawer, Hard), the full row (compose:fell, told, lit, broken, reward with forge, raised, run with forge = compose:run), 9.1 turn by turn, rime (fight 2), 9.2's deck at the Tor, Temper + Raise the Fold (flat, stood), Salt row (compose:salt), Hall row (compose:hall-6), Hall at 8 blocks/10 cards by Set a Prop (compose:hall-8), endings lost and won, 20 first turns (staging).
- Late notes re-read at this append: LN1 to LN35, no new rows.
- 08:20 Reordered (forge reward first for the resize sweep), branched the run layer off the reward with ore kept (forge on the board), Hard frame waits for Rubble in hand, added hall-8-row. 49 frames, 17/17 tests, tsc clean on my files. Report written: results/T7/r1/p0/unit-6-frames.md. Late notes re-read: LN1 to LN35, no new rows.
