# T4 r1 p0 unit-2-foes: the foes on the train

The lane is `yard-trunk-lanes/last-train/gameplay`. Every path below is under `yard/games/last-train/` there. Nothing is
committed.

## What I wrote

| Path | What it is |
|---|---|
| `mechanics/train/aim.ts` | `aimOf`: a played Semaphore's foe while it stands, then the weakest (a coupled Semaphore), then the boarder on the car nearest the locomotive, a foe Ahead, the first foe Alongside, any foe Aboard; `past` skipped. |
| `mechanics/train/foes.ts` | `enemyOpApply` (`drag`, `board:<car>`, `hook`, `pull`, `town`, then `settleFoes`), `enemyOpText`, `carHit`, `hitWords`, `smoked`, `settleFoes`, and `flatcarNamed` (exported: the car a foe's word names). |
| `test/aim.test.ts` | 6 tests: the aim's order, a boarder on a free flatcar, Semaphore played and coupled, `past`, none standing. |
| `test/foes.test.ts` | 24 tests: promises 12, 15, 18 (the train's half), 19 and 20, the four breaks, and the words' and rules' cases. |

`tsc -p games/last-train` shows nothing in these files. The 30 tests pass with the fire unit's `run.ts` and `acts.ts`
landed, in about 0.2 s.

## Promises and breaks

| Test | Shows |
|---|---|
| promise 12 | A hit of 8 on the rear car at Block 8 leaves the car; at Block 7 it is knocked loose to the discard pile; Daisy takes none. Under `carHit: "hold"` the car holds its Hold, then goes. |
| break: Daisy taking a car hit's overflow | The same example on a planted step fails. |
| promise 15 | The Town's words say both ways ("builds a model while fewer than 2 stand, or shells you and your rear car for 8"); no foe's word or hit word counts down. |
| promise 19 | The Drovers are hidden until hit this turn, hidden again the next turn, and the Headlamp shows them. |
| break: the smoke kept after a hit | Fails. |
| promise 20 | The Town felled while two models stand: the settle sends them off and the fight is over. |
| break: models left when the Town falls | Fails. |
| promise 18 (train half) | A hooked card drops into the discard pile when the hook car falls, and the engine loses its Strength for it; a boarder takes the train's hits first and his fall frees his car; the hook takes the rearmost car, and the engine gains Strength for each card held; Drag 2 is cleared by a highball (`runTrain` "highball"). |
| break: the hook's Strength kept after its car falls | Fails. |

Each break expects an assertion failure (`/expected/`), so a stub that throws cannot pass it.

## What the contract needs (for the integrator)

`TrainCtx` and `TrainPort` lack two things the header's rules read. `foes.ts` names them as `FoeReads` and `FoeHit` and
reads them through one accessor each, so it compiles and works on a context that carries them:

1. **`TrainCtx.foe: (key: string) => FoeData | null`**: a foe kind's train data, read the way `data` reads a card's.
   The Drovers' `smoke` and the Town's `town` (model, health, step) are on `FoeData`, and nothing in `TrainCtx` reaches
   them. In `index.ts` `ctxOf`: `foe: (key) => foeDataOf(es.game, enemyId(key))`. Without it, `smoked` hides nothing and
   the Town's word throws "no town data", so `a2_town` fails until this lands.
2. **`TrainPort.foeHit: (foe: number, n: number, flags: readonly string[]) => number`**: a foe's hit on Daisy, the
   Town's shell. In `port.ts`: `dealHit(es, { src: "enemy", enemy: foe }, enemy(foe), player, n, true, flags)`, so Block,
   Strength and the train's `beforeBlock` (the `car:rear` hit) meet it. Without it, the Town's shell throws.
3. When both are in `types.ts`: delete `FoeReads`, `FoeHit`, the cast in `foeData` and `foeHitOf` in `foes.ts`. Then
   add `foe` to `fake-port.ts` `fakeCtx` (a table option) and `foeHit` to `fakePort`, and add `foeHit` to `value.ts`'s
   dry port. `test/foes.test.ts` `ctxOn` then shrinks to the fake's.
4. `port.ts` `namesOf` brackets a boarding with its own `namedCar`. A boarder goes to the nearest free car when the
   named car is taken or missing (the header's rule), so the bracket can miss where he lands. Use `foes.ts`
   `flatcarNamed(s, op.ev, e.uid)` for both the `car:` flags and `board:` words, and drop `namedCar`. For car hits the
   two functions already agree.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| Drag is 0 once no foe Ahead or Alongside stands | The header's: once no foe Ahead stands | The pack's Drovers ("Turn the Herd") and the Devil ("Hand on the Brake", 10.3) lay Drag from Alongside. Under the header's rule the settle that follows the word takes it off, so the shown Drag never holds. The test "Drag laid from Alongside ... stays" fails under the header's rule (checked by mutation). The pack has no fight with a foe Ahead beside a foe Alongside that lays no Drag, so both rules agree on every other probe fight. | `settleFoes` last line. For an exact rule, add `TrainState.dragBy` (the foes that laid it) and clear Drag once none of them stands. |
| A hit on `car:third` with fewer than three cars lands on Daisy; a boarding of the third car goes to the rearmost | The simulation's: both go to the rearmost | The header: "With no such car it lands on Daisy"; boarding: "with no car there, on the nearest coupled car". `port.ts` reads hits the same way. | `flatcarNamed` |
| Under `hook: "flatcar"` the flatcars come back when the hook car falls | They stay gone for the fight | The flatcar went with its card. When the hook car falls the card comes round again, so the flatcar returns too. | `dropHook` |
| Under `hook: "run"` and `"flatcar"`, the engine's fall with the hook car standing sends the hook car off with what it holds (kept on `s.hook` for the run's close) | The fight goes on against the hook car, which drops the cards when it falls | 12.3 F6: "cards still held when the engine falls are lost for the run". Without this the arm never loses a card. The built arm `fight` is unchanged. | `settleFoes` |
| The Town's words read `townModels` from `TRAIN_TUNING` | The game's tuning | `enemyOp.text` is given no game. `townModels` is no fork. | A core change that gives `text` the game |
| The Devil's reach words: "pulls off your car that hit hardest last run" | "the car that hurt him most" | `s.lastRun` is the damage each car dealt last run, to any foe | `enemyOpText` |

## Late notes

As `late-notes.md` stood at my last read: 30 rows, LN209 to LN225 and LN275 to LN290.

| Row | | How, or why not |
|---|---|---|
| LN209 | not mine | The session's: who builds the game. |
| LN210 | not mine | The story's hero and plot (T1, T2). |
| LN211 | not mine | Names are the pack's and the story's. My words are rules text, which takes no puns (VOICE.md); checked with `belongs.py`. |
| LN212 | taken | Every foe rule has an example and a break; the hold arm, the hook arms and the town arm apply as written for T5's forks. |
| LN213 | not mine | Heat, the Pick-up and the highball are the fire and module units'. |
| LN214 | not mine | Play or lay is the payload and fire units'. |
| LN215 | not mine | The run's order is the fire unit's. |
| LN216 | not mine | The owner's three are the fire and words units'. |
| LN217 | not mine | The owner's five are the fire and words units'. |
| LN218 | not mine | The draw's thinning is the module unit's. |
| LN219 | taken | Foes board cars (`board:<car>`), hit named cars (`carHit`, `car:` flags), lay Drag on the line ahead (`drag`), and hook and pull cars alongside (`hook`, `pull`), each with a test. |
| LN220 | taken | The Hangman's hook and its engine's Strength, the Town's models by the number built, and the Devil's reach and brake (`foes.ts`; promises 18 and 20). |
| LN221 | not mine | T6's look. |
| LN222 | not mine | The drawn train (T6, T7). |
| LN223 | not mine | The forks unit and T5 measure it. |
| LN224 | taken | The foes change the train every fight (boarders, Drag, car hits, the hook, the reach), and each state has an answer (promise 18). |
| LN225 | not mine | The owner's verdict. |
| LN275 | not mine | T7's story pieces. |
| LN276 | not mine | T7's words. |
| LN277 | taken | Drag and growing hits make the races. No foe word counts turns (promise 15's scan of the foes' words). |
| LN278 | not mine | A4's Act 3 names. |
| LN279 | not mine | T7's style faults. |
| LN280 | not mine | The forks unit's four numbers. |
| LN284 | taken | A felled Town sends its models off through `sendOff` in `settleFoes`, which ends the fight (promise 20 and its break). The Berth is the module unit's. |
| LN285 | taken | Fork car-hit's `hold` arm (`knocked`, promise 12) and fork town's arms (the aim's `past`). The hook fork's other arms work in a fight. |
| LN286 | taken | The hook's cards, the models built and the last run's damage are the state the counts read (`s.hook`, `s.built`, `s.lastRun`), kept by `hook`, `town` and the Devil's `pull`. |
| LN287 | not mine | T5's reading. |
| LN288 | not mine | T5's. |
| LN289 | not mine | T5's. |
| LN290 | not mine | T7's paint and train length. |

## Done

- Built `aim.ts` and `foes.ts` to their headers, except the Drag rule and the arms above.
- Wrote 30 tests on the fake port, all passing, with the four breaks the architect named. Each break fails its promise's
  example on a planted copy.
- Checked the intents' words against the research lists: clean.

## Open, worst first

1. **The Town fight throws until the contract carries `TrainCtx.foe` and `TrainPort.foeHit`**, and the Drovers show
   their intent until `TrainCtx.foe` is given (items 1 to 3 above). This is the integrator's contract change.
2. **`port.ts` brackets a boarding with its own reading** (item 4), so the bracket can miss the car a boarder lands on.
3. **Drag from a foe Alongside beside a foe Ahead** clears only when both are gone or a highball runs. No probe fight
   has that mix; an exact rule needs `TrainState.dragBy`.
