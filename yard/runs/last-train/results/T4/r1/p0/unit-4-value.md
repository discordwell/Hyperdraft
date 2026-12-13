# T4 r1 p0 unit-4-value: the train's worth and its counts

Lane: `yard-trunk-lanes/last-train/gameplay` (from `67cd867a0`, nothing committed). Paths written, all under
`yard/games/last-train/`: `mechanics/train/value.ts`, `mechanics/train/counts.ts`, `test/value.test.ts`,
`test/counts.test.ts`. Outside the lane: one line in `run/asks.jsonl` (`T4-counts-reading`) and my notes.

## What was built

### `value.ts`: the train at a search's leaf

`trainValue(es, s, runWorth)` prices what lies past the leaf by playing the train's own next runs on a copy, through
the run's real rules (`run.ts` `runTrain`, `acts.ts` `hear`, `foes.ts` `settleFoes`, `aim.ts` `aimOf`), over a port
that reads the fight and writes nothing. Each run starts as the module's `turnStart` and `afterDraw` start one.

- **Damage.** The runs go on, the hand's damage a turn dealt between them, until no foe stands or 12 runs (the T3
  simulation's horizon). The health they take is priced at the leaf's 0.6 a point, never more than the foes have, so a
  hit never lowers the leaf. A foe the next run fells sheds the leaf's 4 for standing.
- **Drag, boarders, the hook.** Priced by the runs themselves: a stopped car does not fire, a felled foe takes its Drag
  and boarder with it. Past the next run, free flatcars take that much Drag (3.7: what is laid at the back sits out).
- **Heat.** Spent by the train's spenders in the runs, and by the hand's spenders at the share of turns each is played.
  None where nothing in the fight spends it.
- **Energy and cards a run brings.** Extra plays of the hand's average card; their damage counts as the train's.
- **Block.** The share of the foes' hits the train's Block meets, applied to the leaf's price of the foe health the runs
  leave. The share is the mean of the next turn's (against the shown hits) and a later turn's (against the foes'
  average hits), read on a copy whose foes never fall, so it belongs to the train and not to the foes' health.
- **Costs.** A run's health loss and Runaway Boiler's clause, capped at Daisy's health.
- **`runWorth`.** Multiplies only the hooked cards' worth to the deck under fork F6's arms `run` and `flatcar`: the
  shop's price for the card's rarity, and a starter at the removal price as a gain. Under `flatcar`, also the run's
  flatcar at the scrip a Pick-up pays at the cap. Nothing under the built arm.

`runsWorth` and `playRuns` are pure over a `TrainCtx`, so they are tested on the fake port. A call costs about 41 µs on
the probe pack, and a T2 turn about 58 ms.

### `counts.ts`: eight counts

`heat`, `drag`, `free`, `repeats`, `drawn`, `hook`, `built`, `hardest`, as the architect's table lists them. Each `set`
leaves a state the rules can reach:

- Free flatcars taken away are the free ones at the back. The cars behind them move up, and so does every record keyed
  by a flatcar.
- A repeat fire or a draw also moves this turn's tally.
- The hook takes cards by its own enemy word. Taken away, its cards drop to the discard pile and the engine's Strength
  goes back.
- `hardest` is read only while the Devil stands, the one foe that reads it (LN174).

I read every claim in play with sim `readCounts`, the reading `content.counts-explained` uses: greedy and the
first-time player on 12 dev seeds, then again with the heat, works and dining cards in the deck. Corrected claims:

| Count | Table's claim | Built, because play shows |
|---|---|---|
| heat | hurts at turn-start and card; costs at turn-end | **+ hurts at turn-end**, play's most frequent move (a laid Hammer's first fire, a highball) |
| drag | keeps, count at turn-start | **costs at turn-start**: the Block a stopped car would give. keeps and count showed in 1 fight of 48 and 0 of the 44 plain fights. loweredBy **+ card** (Open Her Up) |
| free | hurts, count at turn-end | **hurts, guards at turn-end**. count showed in no plain run |
| repeats | hurts at turn-start and card | **hurts at card**: each run starts its tally afresh |
| drawn | hurts, hand at turn-start | **hurts at turn-end and at card**: each turn starts afresh. Whistle Stop reads it, played or laid |
| hook | raised by the foes; lowered by turn and card; costs in the foes' turn | raised by the **turn**. **costs and hand at turn-end**: the copies part at the whistle. loweredBy **none**: the count leaves with its car |
| built | costs in the foes' turn | **keeps and hurts in the foes' turn**: it sizes the next model's health, not the shell |
| hardest | spurs in the foes' turn | **count in the foes' turn**: the Devil's Reach is made either way, and only which car goes changes |

## Tests

- `test/value.test.ts` (18 pass). On the fake fight, each part is priced as the header says. Through the engine:
  - The next run `playRuns` prices equals the engine's own next run, in damage and Block, over five turns of section 9's fight.
  - The value is finite and changes nothing at every state the greedy player reaches.
  - Turn 1: the reference player lays Coal Shovel ahead of Steam Hammer.
  - Turn 2: with the value it lays a car behind the Hammer to take the Drag. Without it, the Hammer sits out.
  - Under Drag 2 on a full train, it highballs. Without the value it does not.
  - It lays a card on some turns and not on others.
  - `runWorth` prices the hooked cards under the F6 arms only.
- Breaks:
  - `break: a value that writes the state it reads, caught by mechanic.contract's probe`. The pack itself has no `mechanic.value` fault.
  - `break: a value of 0, caught by the behaviour examples`: no car laid to take the Drag, and no highball.
- `test/counts.test.ts` (12 pass):
  - Shape, and each count against the screen's view at every greedy state of four fights.
  - Each `set` reads back and leaves a reachable state.
  - The sources play shows equal the claims exactly.
  - Each claimed move shows at its gate when the count is taken away, read as `counts.ts` reads it, including the retry of a refused end.
- `pnpm yard check --stage T4 --game last-train` in the lane: all 10 checks pass, against the siblings' work as it stood.
- `belongs.py check` on the counts' words: no hits.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| The value's discriminating behaviour is section 9's turn 2 (a car laid behind the Hammer for the Drag) and Drag 2 on a full train. "Lays Shovel ahead of Hammer" stays as a plain example | The brief's "lays them where it plays them without" | The plain T2 (value removed, or 0) also plays a Brace and lays 11@1,12@2 on turn 1: both lines tie at its leaf (scratch probe2) | `value.test.ts` examples |
| Past the next run, free flatcars take the Drag | Drag in every priced run | With Drag in every run, two cars under Drag 1 were worth nothing, and T2 laid two Braces and a Shovel on turn 1 | `value.ts` `runOf`, the `k === 1` line |
| Block as a share of the foes' hits, applied to the leaf's price of the foe health left. The share is the mean of the next and a later turn, read on a copy whose foes never fall | Block at 1 HP a point over each run left | A longer fight would pay more Block, so a hit could lower the leaf. With a next-run share only, a Brace taking the Drag next run counted for nothing | `playRuns` `share` |
| The hand spends the train's Heat at each spender's share of turns. The hand's own Heat is not priced | Heat through the train's spenders only (the header's draft) | A lone Coal Shovel was then worth 0, and T2's payload growth dropped it before it reached the pair | `HandRates.spend`, `blast` |
| A hooked starter under F6's `run` arm is priced as a removal given (+75 scrip) | 0 | The economy charges 75 for a removal. F6's measure asks whether bait has a price | `hooked` |
| `hardest` is read only while the Devil stands | Read in every fight | It then stood in 18 of 24 fights and did nothing (moved 0 of 319 steps) | `counts.ts` `devilStands` |
| HORIZON 12, from the T3 simulation's lookahead | Another cap | Bounds a fight neither side can end | `value.ts` `HORIZON` |

## Open, worst first

1. **`content.counts-explained` (T5) will likely list three counts.**
   - `built` showed nothing in plain play. Its effect lands when a train meets the bigger model, past the next turn's start.
   - `hardest` was never met in 12 plain runs: none reached the Devil.
   - `free`'s true card source reads as a false claim, since the plain drafter never takes Cut Loose.

   Ask `T4-counts-reading` to the harness.
2. **The screen does not show three declared counts.** `words.ts` `trainObserve` has no field for repeat fires, cards
   drawn past the hand, or each car's last-run damage. LN286 asks for the last; 12.4 says the tallies are drawn on the
   cars. This is the words unit's path, a contract note for the integrator.
3. **`ash.cinders`'s claims do not match play** (the ash unit's). The same reading shows "hand at turn-start" never
   moving, and its cost at turn-end, not at turn-start.
4. **`drawn`'s "hurts at card" showed in one of three readings.** T5's reading may see it miss.
5. **A free flatcar is worth nothing in itself** (LN88, keeping a flatcar for a better card), so the search fills
   flatcars with whatever pays now.

## Not done

- The share of turns with a lay is measured over three fights, not a whole run. My paths hold no soak file.
- No run on confirm seeds.

## Late notes

As `late-notes.md` stood at my last read: 36 rows, LN209 to LN225, LN275 to LN280, LN284 to LN290, LN304, LN305 and
LN307 to LN310.

| Row | | How, or why not |
|---|---|---|
| LN209 | not mine | The session's: who builds the game. |
| LN210 | not mine | The story's hero and plot. |
| LN211 | not mine | Names and lines are A3's and T7's. The counts' words are the architect's table's, checked against the research lists. |
| LN212 | taken | The value prices the train from its own runs under the real rules, checked by behaviour and never by win rate. Every count's claims are read in play. |
| LN213 | not mine | A loose example for the story and the pack. |
| LN214 | taken | A coupled card is priced by its runs, so the reference player lays (turns 1 and 2; laying on some turns, not all). |
| LN215 | taken | The value fires the cars through `run.ts`, flatcar 1 to the last. The next run it prices equals the engine's. |
| LN216 | taken | The Shovel feeding the Hammer is priced by the runs: Heat at what the spenders make of it. |
| LN217 | taken | The owner's cards act in the priced runs through `acts.ts`. Runaway Boiler's clause is a cost of the runs. |
| LN218 | taken | The hand's rates read only the cards off the train, so laying thins the priced hand. |
| LN219 | taken | Drag, boarders and the hook are priced by the runs. Counts `drag` and `hook` are declared. |
| LN220 | taken | Each boss has a declared count: the hook (the Hangman), models built (the Town), the hardest car (the Devil). |
| LN221 | not mine | T6's look. |
| LN222 | not mine | T6's and T7's drawn train. |
| LN223 | not mine | T5's measure (fork plays-itself). |
| LN224 | taken | With a running train the value leaves real choices: a car laid at the back for Drag, and the highball as the overload (value.test). |
| LN225 | not mine | The owner's verdict. |
| LN275 | not mine | T7's Act 1 story. |
| LN276 | not mine | T7's words. |
| LN277 | not mine | The pack's races. |
| LN278 | not mine | A4's Act 3 names. |
| LN279 | not mine | T7's style. |
| LN280 | not mine | The forks unit's four numbers. |
| LN284 | not mine | The module and foes units. |
| LN285 | taken | The value plays each fork arm through the real rules and tuning, so every LN285 arm is priced as built. |
| LN286 | taken | Its three counts are declared with their sentences and claims read in play. Its three rules are the module unit's. |
| LN287 | not mine | T5. |
| LN288 | not mine | T5. |
| LN289 | not mine | T5. |
| LN290 | not mine | T7. |
| LN304 | not mine | T2's naming (CowTrain). |
| LN305 | not mine | T7's logo. |
| LN307 | not mine | T7's title and wiki words. |
| LN308 | not mine | T2's title and the CowTrain and CowTrans names. |
| LN309 | not mine | The session's rule on titles. |
| LN310 | not mine | T7's correction of LN307. |
