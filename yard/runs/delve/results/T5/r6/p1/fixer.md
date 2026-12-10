# T5 r6 p1: fixer

Stage T5 (probes) of `delve`, round 6, after the owner's send-back (LN48). I fixed the triage's findings F1 to F9 at
their causes and closed the stage's forks on the triage's readings. The fixes are in the gameplay lane
(`yard-trunk-lanes/gameplay`) on `507ba8764` and are not committed. The changed files:
- `yard/games/delve/mechanics/course/{index,work,words,port}.ts`
- `yard/games/delve/mechanics/noise/{index,tuning}.ts`
- `yard/games/delve/mechanics/types.ts`
- `yard/games/delve/content/foes.ts`
- `yard/packages/core/src/run/leads.ts`
- `yard/games/delve/bible/forks.json`
- `yard/games/delve/test/{probes-r6,pack}.test.ts`
- `docs/yard/delve/mechanic/synthesis.md`

## The findings, each at its cause

| | Cause | Fix |
|---|---|---|
| F1 | The seam line's `reach` used the card's printed tier. A Cairn or Temper standing to the left raises a digger. | `work.ts` `tierAt` runs the Work dry on a copy of the course, with the digger laid alone on the face. The line uses the tier the Work fires it at. |
| F2 | `faceLine` read an empty `reach` with a digger in hand as a tier fault. | The view lists `blocked` diggers. The line says "Mattock needs blocks 3 and 4 free to reach the face", and it names a tier fault only for a digger that has room. |
| F3 | `nextEmpty` emits `alone` for a Temper with no edge to its right. The words then said nothing was there. | `alone`'s n is now the count of cards to the card's right. With n above 0, Temper's line says "no Pick, Mattock, Sledge or Chisel is to its right". |
| F4 | "1 noise" was a fixed string in the card text, the ring line and Struck Lode's text. The counter floored 1.5 to 1. | The words read the noise tuning: "It makes 1.5 noise at every Work", "rings: 1.5 noise". Struck Lode's text drops "as dug ore does" when the two differ. The noise view gains `heard`, and the count reads "Noise: 1.5 of 3". |
| F5 | The ladder line said every card's numbers grow with its tier. | The line names the cards in the hand or on the course whose numbers stay fixed: "A card's numbers grow with its tier, but False Dawn's do not." |
| F6 | Core's `drawLead` drew a street lead without the playability test it uses for pool leads. | The street draw skips a lead whose case cannot be played. The first game's street cases are always playable, so its draw is unchanged. Core and first-game tests pass (2,870). |
| F7 | No line said that a foe opens on its first move. | On a fight's first turn, while a hidden foe repeats its moves, the dark line adds: "A foe whose moves repeat starts every fight with the first of them." The chassis's "which is next is not seen" is ask `T5-moves-first-turn`. |
| F8 | T3 r4's meadow sizes, with the weaker scaler, tripled the strong player's losses at the Ice Cave. | The Thaw now has 0.9 of its health (70), and its hits are unchanged (below). |
| F9 | Synthesis 2.11 named the lamp-eater as the pack's only foe that picks moves at random. | The section names all six. It says a light or a wall answers the meadow's random foes, and it names F7's line. |

## F8: the Ice Cave, sized on dev seeds and confirmed on unseen seeds

The player is `drive.ts` as the triage named it (beam 60, ore share 3, no card taken, the forge order given, Hard).
I used a copy that stops after Act 1. It ran under the worker lock. On confirm seeds 500 to 1499 the copy gives the
referee's numbers exactly: 97.7% of Act 1 cleared, with 15 runs lost at the Ice Cave, 7 at the Tor and 1 at the Bear.
So this round's lead fix does not change Act 1.

**Dev seeds 0 to 5999 (6,000 runs each arm).**

| Thaw | Act 1 cleared | Lost at the Ice Cave | Lost at the Tor | Health lost there | Works |
|---|---|---|---|---|---|
| As T3 r4 left it (78 health; hits 7, 23, 7x3) | 98.1% | 45 | 62 | 21.9 | 4.11 |
| **0.9 health (70)** | **98.8%** | **23** | 50 | 17.3 | 3.39 |
| 0.8 health (62) | 99.1% | 12 | 40 | 12.9 | 2.75 |
| Hits 1.0 (6, 20, 6x3) | 99.1% | 15 | 38 | 17.0 | 4.04 |
| 0.9 health, hits 1.05 | 99.0% | 16 | 45 | 16.0 | 3.38 |

The losses at the Ice Cave were long fights: 5 to 9 Works, with one or two arrivals. I picked 0.9 health, the
smallest change that meets the aim: losses there at or under the old build's 0.5%, and Act 1 inside the noise of
98.9%. The Thaw keeps the force of its hits.

**Confirm seeds 1500 to 5499 (4,000 runs; no round has used them).**

| | Act 1 cleared | Lost at the Ice Cave, the Tor, the Bear |
|---|---|---|
| As T3 r4 left it | 98.1% | 26, 45, 5 |
| **The pick** | **98.7%** | **15 (0.38%), 34, 2** |

Paired by seed, the pick gains 30 runs and loses 5. The exact sign test gives p = 2e-5. The first minute's lines
still hold. With the pick, fell-turn as decided reads (a) 50.02% and (b) 4.56% at Regular, and 46.21% and 4.61% on
Hard. Before the pick it read 49.96% and 4.52%. Five blocks reads 58.21% and 2.43%. These are 700 fights each at 20
dev seeds.

The change is in `content/foes.ts` `FELL_SIZE.thaw`, with a dated comment. The pack test's pin moved with it. The
synthesis records the change in its round-5 summary, in 13.13, in the meadow's sizes, in the table row and in open
items 4 and 5. Those lines had said that Act 1 was about a point harder and that sizing the Ice Cave was T5's job.

## The gate, part by part

The gate: "each fork has a named measure and direction; at most two forks stay open".

- **Each fork has a named measure and direction.** All nine forks in `yard/games/delve/bible/forks.json` keep the
  `measure` and `direction` that T4 wrote before anything was measured. No arm, measure or direction changed. The
  triage's table holds this round's job against each fork. `test/forks.test.ts` passes.
- **At most two forks stay open.** One fork is open: spike-bill, as the variant `ring-and-a-half`. Its
  `settled.settles` says what would settle it. The other eight are closed on their picks. `test/variants.test.ts`
  checks the count and passes. Under the variant the ring is now said at its real price (F4).
- **The forks I closed.** I adopted the triage's readings, with their numbers. They are in `decisions`. fell-turn's
  `settled.why` now records its re-read after the new Thaw size: no line and no arm moved.
- **Write-back.** No fork changed the module's state, so `plan.ts` and the draft pack need no write-back. Promise 27
  ("the dark hides a foe's next move and never the order of its moves") holds, and the screen now says it on the
  first turn.

## Promises play broke

The triage's list stands:
1. fell-light's direction.
2. spike-bill's direction on the meadow.

Synthesis 2.11's aim, "a first turn in the dark can be answered by a player who looks", now has its line (F7) and its
true scope (F9). Where the foes pick at random (the meadow's wolves and stones behind the front) nothing can be
counted, and a light or a wall is the answer. Promise 17 (the King) and promise 26 (the noise spiral) held only to the
letter. They are A4's and A1's.

## Kept from the base, and why

I kept round 5's result and the triage's readings. That covers every closed pick, the open variant, `plan.ts`, and
the starter and foes except the Thaw. This round's change came from names and Drive Home's count (T3 r4, T4 r3), and
no fork's switch moved past its interval except fell-turn's fifth block. That block stays out by the owner's rows
(LN43, LN20 (2)) and by the routes rule.

## Checks

- `probes-r6.test.ts`: 18 pass. These are the triage's 13, retitled from "(fails now)" to regression tests, and 5 I
  added. Each new one fails without its fix.
- `games/delve`: 414 tests pass in every project.
- Core, protocol, the first game and the probe pack: 2,870 tests pass.
- Sim, players, wiki, lint and the other games: 887 tests pass.
- `tsc` is clean for `games/delve`, core, protocol, sim, the tests and `packages/client`.
- Problems the base already has:
  - delve's client fails 47 tests, the same 47 with and without my change. The causes are stale tier names, Drive
    Home's op missing from `opLine`, art missing from this lane and the Maul's hit.
  - delve's client has 4 `tsc` errors in `table.tsx` from the op "follow". The client is the graphics lane's.
- I did not run the whole-game loop. The integrator runs it.

## Asks filed

- `T5-alone-line` (graphics): the client's idle mark reads `alone`'s n.
- `T5-ring-half` (graphics): the seam's rings show the half ring under the variant, from `heard`.

## Left

- Drive Home as the one route: A3's (LN44, LN51, LN58, LN63). The harness check is LN70's (ask `LN70-holder`,
  harness unit HQ).
- First Works and hidden intent: A2 and A4 (LN45 (2), LN52, LN53).
- Turn 1's moves line: ask `T5-moves-first-turn`.
- The King with the whole kit: A4 (LN45 (1), LN54).
- Arrivals that outgrow fights, and the spiral under the variant: A1 and A3 (LN55, LN30).
- spike-bill's run in order, fell-light's unmet direction, and the reference player's gaps: A2 (LN29).
- won-fight's waiting arm: A1 and A2 (LN36).
- The board's stand-in words: A1 (LN28, LN46, LN40), with ask `T5-chassis-words-r6`.
- The open asks to gameplay placed at A1: `T7-variant-titles`, `T7-prop-on-fell`, `T7-lamp-words`, `T7-spike-words`,
  `T7-dig-words`, `T7-lamp-place`, `T7-forge-one-piece`, `T7-wall-mend-words`.
- False Dawn offered in Act 3: A3's pool.
- The wiki: W1.
- The shipped newcomer and expert get a softer Ice Cave too. A3 sizes the meadow for them; I did not measure them.
- Nothing is committed, and the whole-game loop has not run.

## Done, and open

**Done:**
- F1 to F7 and F9 are fixed at their causes, each with a regression test or a document correction.
- F8 is sized on dev seeds and confirmed on 4,000 unseen confirm seeds, and the first minute's lines hold.
- The forks are closed as the triage read them: eight closed, one open as a variant.
- Two asks are filed.

**Open:** one minor defect of my own:
- Under ring-and-a-half, the noise module's rule `noise.heard` still says a spike "rings one noise", while the cards,
  the ring line and the count say 1.5. The rule's text is the decided game's, word for word as synthesis 2.10 states
  it, and `Mechanic.rules` is static, so a variant has no rule text of its own. I kept the decided wording, because
  dropping the number would make the rules page vaguer for the game as decided. It goes when A2 settles spike-bill.
