# T4 r1 p0 unit-5-rival: notes

- Paths: `yard/games/pelagic/mechanics/fall/rival.ts`, `yard/games/pelagic/test/rival.test.ts`.
- Lane: the gameplay lane, branch `yard/pelagic/T4`. Late notes: 85 rows at first read (LN2001..LN2085).
- Task: under `foe: "rival"` the hunter plays a public hand from a small deck the case names; its ramp rides Bold, never a turn count (LN2081). Break: a ramp on a turn count.

## 20:58 UTC
- Read: architect report, synthesis 3, 4, 9, 10, 14; draft-2 9.3; draft-codex's rival; foes.ts (`drawHunt`/`showRivalPlay`), fixture, fight helpers, core intents, rng, publicSample.
- `showRivalPlay` (fall-hunt) shows the hunter's pattern action whose `effect` JSON equals the play: so a play is an action of the hunter's pattern, returned as `a.effect`.
- Design written in `mechanics/fall/rival.ts`: deck = the hunter's pattern plays x2; hand 3 face up; draws one a turn from turn 2; mana = `s.bold` (LN2081); cost: strike by rank among the deck's strike sizes, Grow N = N, else 0; play: Eat while food, else dearest payable, first drawn on a tie; never an Eat over an empty fall; nothing payable: smallest strike, no card. Deck kept sorted, each draw rolled at draw time from the run seed (publicSample re-seeds, so a search never reads the next draw).
- Contract gap: `FallState` has no field for the deck foe's state. Kept at `s.rival` through `rivalOf`; the integrator should declare `rival?: RivalState` in types.ts. Asked in the report.
- `rivalHand` hides a dark hunter's strike numbers until the floor glows (promise 24 under the rival arm). `RIVAL_RULES` exported for fall-words' rule lines under F1's rival arm.
- tsc clean in rival.ts. Late notes: 85 rows, none new.

## 21:05 UTC
- `test/rival.test.ts` written: the rule's example (dear cards wait on Bold, never on the turn) and its break (mana = turn / 3, draft-2's ramp) through `failsItsCheck`; in play under F1's arm (Strike 5 waits while Bold stands, comes the turn after it rises); deck, hand, draw, spent refill, conservation over 20 turns; no deck order in the save (draw follows the seed); Eat while food, never over an empty fall; nothing payable: smallest strike, cards kept; Grow waits on Bold; `rivalHand` play order, opening hand read-only, a dark hunter's numbers hidden until glow; `RIVAL_RULES` one a sentence; every test hunter shows a play of its own pattern for 8 turns.
- 16 of 16 pass on a scratch fixture (no ink, fall-run's members stubbed); on the lane's fixture all throw `not built: fallRunInit` until fall-run and the ink land. tsc clean.
- `yard check --stage T4`: fails only on promise-examples (15-18, 21, 27: other units) and mechanic.contract (pack still the scaffold's), as the architect said.
- Late notes: 85 rows, none new.

## 21:10 UTC
- fall-words already prints `RIVAL_RULES` under the arm (`words.ts`).
- Report written: `run/results/T4/r1/p0/unit-5-rival.md`. Final run on the scratch copy: 16 of 16. Late notes: 85 rows, none new.
