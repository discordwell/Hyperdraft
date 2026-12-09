# Harness HG-A: the loops and the gate

2026-12-09. Branch `yard-hg-a`, cut from `origin/yard-hf`, with `origin/yard-hf` merged again at `81150eda1` (the HF
check's resize fix; `origin/yard-trunk` had nothing newer). This unit answers the asks the second game's slice (T7)
filed against the loops and the gate. The harness names no game: every change is a rule, measured on the slice and on
the fixture. Running notes: `harness-HG-a.notes.md`.

## The seven items

| Item | Ask | What changed | Proof |
|---|---|---|---|
| 1 | T7-plants-no-choice | `loops/facts.ts`: each shell plant names the page it needs, a play turn or a choice. A kind the game never shows is carried by the fixture (`stub`, built from this tree and served beside the game). The step prints, per game, which plants its own frames proved and which the fixture carried, and why. The fixture itself carries nothing: a kind it lacks fails. | `loops/facts-plants.test.ts`. On the slice: 14 of 14 on delve's frames, 10 of 10 carried (the five choice plants at two sizes) |
| 2 | T7-play-off-still, T7-play-first-fight, T7-play-loses-first | `play.spec.ts`: every settings press waits for the page to be still. The runs come from `loops/play-plan.ts`, which the spec derives and prints (below). The motion checks sample the plan's own turn ends. At OFF no figure glides: a figure may be set in a new place in one frame, when a foe falls and the line closes up. | On the slice `pnpm gfx:input` is green, 11 of 11: seed 15 reached title, newRun, fight, reward, run and ending |
| 3 | T7-client-tests, T7-delve-typecheck | `loops/client.ts gfxPlan`: for a shell game, every `tsconfig.json` in its client folder is typechecked, and its `vitest.config.ts` is run. Both are found by rule. `pnpm typecheck` is `loops/typecheck.ts`: the named projects, plus every `tsconfig.json` under `games/`. | `loops/client.test.ts`. On the slice: delve client typecheck, its test project and its tests run (80 pass) |
| 4 | T7-screen-truth | `screen.truth` (gate; T7, G2, G4, J1, F1, F6). It compares what the state holds with what the page draws (below). | 6 plants, `truth.test.ts`. Floors measured on the fixture, the slice and the first game (below) |
| 5 | T5-test-timeout | `loops/steps.ts rerunTimeouts`: in `pnpm game` and `game:soak`, a failed vitest step whose every failure is a timeout has those files run again alone, on one lock slot, after the other steps. It passes if they pass. The graphics loop's vitest steps do the same, once. | `loops/steps.test.ts` |
| 6 | T7-stop-play, T7-play-chooser | `pnpm yard play --game ID [--variant NAME] [--text]` (`harness/cmd/play.ts`) builds the client by its manifest and serves it. Stop 1 names `pnpm yard play --game <id>`. `straightIn`: a game not in tuning opens its default variant. The 2026-12-09 comment and tests are kept. | `server.test.ts`, `page.test.ts` (every yard command the page names exists). On the slice: `/` returns 302 to `index.html?variant=as-decided`; `?variant=ring-and-a-half` returns 200 |
| 7 | (look-fix loop) | `state.ts afterGate`: an open item that names a filed, open ask opens no round and is listed with its ask. An item that names an ask never filed fails the round. An item naming no ask, or a closed ask, goes round as before. An item names an ask by an `ask` field, by "ask <id>" in its words, or by a filed id in backticks. | `harness/test/open-asks.test.ts` (5 cases) |

### The play plan (item 2)

The rule is that seeds 1 to 20 are played on the engine alone, in Node, by the sim's expert. This is the player
`pnpm full` uses. Each run is on Regular, the default variant and a fresh profile, which is what the page plays from a
fresh browser with `&seed=N`.

A seed is listed when its run wins its first fight and ends within 600 actions. At most 3 are listed, fewest actions
first. The spec plays each listed run's actions by their gestures. When a run ends before every page kind was seen, it
plays the next listed seed. It fails naming any page kind that no listed run reached.

On delve, the expert wins the first fight on every seed from 1 to 20. Seed 8 runs past 600 actions. Seeds 15 (63
actions), 14 and 2 were listed, and seed 15 alone reached every kind. On the stub, seeds 20, 12 and 19 were listed.

The progress rule (`gfx/input/policy.ts`) no longer chooses the spec's actions. It stays because COPY.json and the bench
fixture name it (see "For the integrator").

### Screen truth (item 4)

The facts step reads the state beside each page (`loops/held.ts`):

- the page's legal keys, from `__yard.legal()`;
- on the first game's client, each figure's statuses and intent, from the chassis's observation.

A shell page's game states its figures through `facts().figures`. That is a contract member for the integrator to add
(below). Until it lands, a shell game's figures are not compared, and the check counts them (0 figures).

There are three faults:

- a status the state holds that is not drawn under its figure, or is drawn with another count;
- an intent that is not drawn, or whose numbers, values or times differ; on a shell page, also a chip glyph the state
  does not hold, or a held chip that is not drawn;
- an enabled control whose `data-action-key` is not legal.

The plants are `screen.truth-status-dropped`, `-intent-off` and `-dead-control`, on the first game's exhaust choice, and
the same three `v2-` plants on the contract page. The contract page now holds its figures and legal keys, and the v2
base was taken again from it.

**Floors.** Each is measured as no fault, so the gate's floor is zero faults. On the first game the record of its
frames (`pnpm game:frames`) needs up to ten rounds of about 20 minutes each on this machine. I stopped it after two, and
read one whole expert run instead. All five sizes were read for the fixture and the slice.

| Game | Pages | What was compared |
|---|---|---|
| Fixture (stub) | 155 | 285 figures, 645 action controls. Measured with the contract lines applied in a scratch copy |
| Slice (delve, committed T7) | 245 | 480 action controls (delve states no figures yet) |
| First game (its frozen client, built at this head) | 103 (one expert run, seed 3, every 6th state, at 1440x900) | 86 fights: 245 figures (102 statuses, 156 intents) and 185 action controls |

**What it does not catch, measured.** The verifier's M04 (no lift is ever legal) passes `screen.truth` on the slice:
345 action controls, no fault. The shell's `ActionButton` disables a control whose key is not legal and drops the key,
and the legality is the client engine's own `legalOf`, which the hooks read too. A page cannot be held to legality that
its own engine gets wrong. On the committed slice, M04 also passes the client's 80 tests. The fixer's uncommitted
tests (109) hold it, and the graphics loop now runs them (item 3).

## For the integrator

These are lines in files I do not own. Each is needed for an item to work in full.

1. **The contract member for screen truth** (builder B: `packages/shell/src`, the template). The patch I measured the
   fixture with is `notes/harness-HG-a.contract.patch` (`git apply` takes it at this branch's head).
   - `page.ts`: `export type FigureFacts = { figure: string; statuses: Record<string, number>; intent: { unread: boolean; chips: { glyph: string; n: number | null; times: number }[] } | null }`, and `figures?: readonly FigureFacts[]` on `GamePageFacts`.
   - `game.ts FactsTable`: `figures?(obs): readonly FigureFacts[]`, read from the observation and never from the views.
   - `hooks.ts facts()`: on a fight, `figures: game.facts.figures?.(obs)`.
   - `harness/scaffold/client/facts.tsx`: `figures`, with each intent part mapped to the glyph `table.tsx chipOf` draws
     (hit, guard, the status id, arrive, flee, act, health).
   - An ask to delve's graphics lane: the same `figures` in `games/delve/client/facts.tsx`. Its statuses come from
     `o.inner.screen`, and its intent from the raw parts, mapped as `intentOf` draws them. Without it, delve's statuses
     and intents are not compared.
2. **Fixers naming their asks** (`harness/brief/roles.ts` FIX, and the shapes' `ITEMS` schema). Add to FIX: "An item
   only another lane or the harness can fix: file its ask and name it in the item, `ask <id>`." Add an optional `ask`
   string to `ITEMS` in the nine shapes.
3. **The progress rule's files.** `packages/shell/COPY.json` lists `gfx/input/policy.ts` and `gfx/test/policy.test.ts`,
   and `packages/shell/test/bench/index.tsx` line 6 names the rule. Delete the two files and their COPY.json entries, or
   keep them. The play spec no longer uses them.
4. **Later stops' play items.** Stops 2 and 3 still name `--variant base` and `--variant bold-1`. `yard play` refuses a
   variant the game lacks and names the ones it has. Those stops are later stages' concern.

## The runs at the end

RUNS_AT_END

## What is still red on the slice, and whose

SLICE_RED

## How the first game was shown unchanged

FIRST_GAME_SAME
