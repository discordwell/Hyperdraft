# T3 r1 p0 judge-buildable: notes

Lens: can it be built in this engine and proved by its checks. Report goes to `run/results/T3/r1/p0/judge-buildable.md`.

## Read so far

- worker.md, the brief, late-notes (LN1 to LN19 at first read).
- Lane: `yard-trunk-lanes/gameplay`, head c4aa686c. Drafts in `docs/yard/delve/mechanic/`.
- All five reports in `run/results/T3/r1/p0/`.
- `engine-costs.md` whole (the size scale: S under 300 lines, M 300 to 1,500, L more or a design decision first).
- The contract: DESIGN 6.1 and design-generic A.2. `core/src/mechanic.ts` (X4) does not exist in the lane.
  Hooks listed: turnStart, turnEnd, cardPlayed, cardDrawn, enemyDefeated. No enemy-turn hook, no damage hook.

## Facts that decide the lens

- `attack` always hits the player; the forecast counts a hit only on the player; Tier 0's view holds player and enemies.
- `play.target` is an enemy uid or null; a cell or block target is new.
- T2 search: one turn, beam 10, cap 120 expansions; answers choices outside its tree. Leaf is one turn.
- L75: no countdown, no rule on an announced turn.
- A 2D grid needs a new stage (L). A row of places fits the stage (M).

## Draft-1 (the course) read

- Sizes claimed: row M, built S, walls M, width S to M, tiers M, ore M, noise S to M, light S to M, forge M, spikes S.
- Staged arrangement then one Work: lay/lift are free until Work. Deterministic resolution.
- Needs a damage hook (walls before Guard): not in the contract's hook list. Not named as a gap by the draft.
- Arrangements a turn: median 151, p90 4,096, 5.9% at the 6,000 cap. Beam 10 will drop lines.

## Draft-2 (Dusk) read

- Sizes claimed: phase M, call list S to M, works S to M, hold S to M, one play a turn and hand kept S, pack M, noise S to M. Total M.
- No cell target, no structure health, no new stage. Wall is Block refreshed each hour; but leapers pass it and the Fold
  Wall strikes back, so the damage step still needs a wall-aware path (a flag on a hit, or a hook).
- Day is one long run of `mech` actions with no enemy turn; night is one play a chassis turn.
- Room is empty by day: the chassis's cleared-room win must not fire then (check engine/waves.ts).
- Pilot: the draft's own no-dial check (72% against 79%; the Tor 8% against 38%). One-turn leaf cannot price the cover.
- Stalls 31 of 8,800 greedy; L75 forbids a clock, so content lint only.
- LN re-read at this append: still LN1 to LN19.

## Draft-3 (the face) read

- Size claimed: L (the grid row), honest. Says the grid is a panel, not a stage: no figure stands on it.
- No card touches an enemy: every card is a `mech` cut with a cell; makes are `mech` actions with n and a target.
  So the chassis's card ops (attack, block, draw) are unused by the hand; all card text is module vocabulary.
- Wall = Block that does not clear; "over the wall" flag on a hit. S, credible.
- Makes are free actions in any number: branching per turn = cuts x makes x targets. Its sim ends each line in a best make
  (a solver for makes outside the tree). In the engine that is a chooser outside T2's tree: A2 risk.
- Contract gap named: play with a cell target; arrival hook for the Act 1 light (not in the hook list).
- Seeded face generation and columns to come: hidden info beyond the next column; publicSample must redraw it.
- Ran dev and confirm pools. One-ply 94 to 95%, search 98 to 99%: cut order adds little.
- LN re-read at this append: LN1 to LN19.

## Draft-4 (Ground) read

- Size claimed: L in all (2,500 to 3,500 lines), honest. Row M, moving creatures M, blocks as strike targets M to L.
- Names the contract gap itself: an enemy-turn hook (step creatures, land strikes on blocks).
- Cards resolve one at a time on a (card, pace) play: fits T2's tree as it is. Measured as a T2 model: plays at root
  median 6, p90 9; leaves median 24; beam 10 worse than 50 in 1.9%. The only draft that measured the search this way.
- Costly parts: enemy movement and reach (a second intent kind: step), blocks as attack targets (attack always hits
  the player; forecast, Tier 0 fold), the press, ways in. Six rule defects found by its own sim: the rule set is
  interaction-heavy (seal, plug, press) and each is a stall risk the true-loop gate must hold.
- Win rule: plan spent and room clear. Written plan with one-turn jitter.
- LN re-read at this append: LN1 to LN19.

## Draft-codex (Held Stroke) read

- Size claimed: M for the fight module; honest that X3, X4 and the run layer are L and that it needs a multi-turn search.
- One action a turn (Use, Wind, Lean, Release, Ring), three fresh cards, one held card with a force number. Small state.
- Its own line 51: a one-turn search values a Lean too late and a Ring too early.
- Sim: 160 fights a player, 8 seeds; search 3 turns deep, perfect information inside a sample. 0 of 8 at Maren; no
  player cut a seam; Wide Lamp fired in 0 of 8 alone. The real-choice measure reads 73 to 75% for all players, random too.
- Squares noise waves with rule 180 (line 26). Promises come with proof fixtures (120 to 126).

## Engine facts checked in the lane (head c4aa686c)

- `core/src/mechanic.ts` absent: X4 not built. `statuses.ts` is a table now (X3's part): four behaviours, ticks never/sideEnd/afterHurt.
- `actions.ts` line 17: `endTurn` carries `spend: CardUid[]`. `sim/src/turn-search.ts` header: every node's leaf takes
  "the best spend of what is left in hand", outside the tree. Draft-1's Work and draft-3's makes fit that slot.
- `engine/waves.ts` `checkCleared` (rule 180): an empty room brings the first wave still to come in at once; an ordinary
  case passes only when none is left. Hits draft-2's empty day and drafts 1 and 3's "won first, nothing comes".
- `ops.ts`: `changeIntent` to Hesitate is a card op today, so "skips its move" is content. `addCard` is not in the card
  slot's list (draft-4 line 181 says it is). No static keeps Block across turns.
- `sim/src/encounter-search.ts` (C3): rollouts across turns exist, "for audits ... may be slow".
- DESIGN 5.5: a spike in data is a lasting effect that fires every turn with no further act and adds to a scaling stat;
  by play, the starter plus that one card clears the growth line. Drafts 3, 4 and codex have that shape. Draft-1's four
  are one-time statics; draft-2's Edge spike is a tier, not a card.
- mechanic:check: `progress` never falls on a penalty. Draft-1 (built things standing), draft-2 (changes meaning at
  dusk) and draft-4 (noise adds to the denominator) would fail it as written.

## Replays (stdout only, nothing written in the lane)

- draft-codex `sim.mjs`: byte-identical to `output.txt`.
- draft-3 `--example`: identical to `example.txt`.
- draft-1 `--trace 12 --deck edge`, draft-2 `--trace 4 act1 2`, draft-4 `--trace "The Frozen Spring"`: each ends as its
  document says (6 turns lost 39; 70 of 70 after 5 and 5 hours; 9 turns at 50 health).
- draft-4 `results.json`: tools lead every deck's damage in the base table; cut leads walls+spike (48.3 against 36.7)
  and Stone leads lights+spike (62.3 against 35.4).
- draft-1 `sim.json`: search = top 5 by leaf of up to 6,000 arrangements, reranked by 6 rollouts each (leaf weight 0.3).
  No leaf-only figure.

## Ranking decided

Sims: 1 draft-1, 2 draft-2, 3 draft-3, 4 draft-4, 5 codex. Lens: 1 draft-1, 2 draft-3, 3 draft-2, 4 draft-4, 5 codex.
The one move: the face over Dusk, because Dusk's margin is a rollout player's and its own no-dial check shows the loss.
No open ask to gameplay in asks.jsonl. LN re-read at this append: LN1 to LN19.

## Report written

`run/results/T3/r1/p0/judge-buildable.md`. Final order: draft-1, draft-3, draft-2, draft-4, draft-codex.
Late notes at the last read: LN1 to LN19, none added.
