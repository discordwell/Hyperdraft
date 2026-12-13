# T3 r4 p0 draft-3: The cage

Stage T3 (mechanic) of `beast` (*Everybody Back In*), round 4, draft-3, 2026-12-12. A blind draft, drafted fresh from
the owner's words of 2026-12-12 (LN170 to LN180, LN187) and LN189, LN194, LN195, LN199. Work is in the gameplay lane's
checkout (`yard-trunk-lanes/harness`, branch `yard/beast/T3`), uncommitted. Paths are from that lane's root unless they
start with `run/`.

- The draft: `docs/yard/beast/mechanic/draft-3.md` (it replaces round 1's draft-3 at that path).
- The simulation and its outputs: this seat's scratch folder (`pnpm yard stage scratch T3 --game beast --round r4
  --part p0 --seat draft-3`): `sim.py`, `example.py`, `lease.ts` (runs a command under a lease of the worker lock),
  `run-all.sh`, `run-more.sh`, `run-stays.sh`, the specs `spec-*.json` and the results `out-*.json`, `out-*.txt`,
  `example-12.txt`.
- Notes: `run/notes/T3-r4p0-draft-3.md`.

## The mechanic in one line

What is scarce in a turn is bars at the moment things bolt: every scare is loud and frightens the whole room, a thing
bolts into the cage the moment its Fright reaches its nerve, and whatever is already behind the bars rattles at every
loud card after it. Five cards a turn, no energy; the press shuts or holds the cage; a short cage breaks; things in the
cage still act.

## The gate, part by part

The words of T3's gate in `yard/harness/graph.ts`, each with what was done and where.

| Part | Done | Where |
|---|---|---|
| The module's contract fits (6.1; `docs/yard/harness/X4-contract.md`) | Two modules, `cage` (defining) and `dare` (risk). Every member named is the contract's own: `atZero: "stays"`, `defeatEnemies(..., "caged")`, `cardOp` with targets, `scales`, `value` priced above the room (all HR-A), `endTurn` with two payloads (shut, open), `enemyOp` (cut, shut, open), `intentHidden`, `progress`, `run.close` and `carried`. Fright is the cage's own event through core's `loseHp` with the card as source (LN36, LN115). No new ask of core | draft 12.1, 12.2, 12.3, 13 |
| Three or more growth systems (L9) | Four: the deck, Ruth's pages, trophies, prize money at Nan's hatch, with how each multiplies the others and one worked chain | draft 7 |
| The risk module writes none of the defining module's state (L62) | `dare` keeps only its own state, reads the cage's public `shut` events (heard), bills by a chassis hit a turn later, pays prize money; its `writes` names nothing of the cage's; the contract's comparison guards every member it runs | draft 6, 12.2, 12.3 |

## The brief's asks of every draft

| Ask | Where |
|---|---|
| What is scarce in a turn, in one sentence | draft 1 |
| Engine size, from the research's account of what each kind of engine costs | draft 13 (`engine-costs.md` section 3 and research 5.2): the cage off the board and things staying on it are built (HR-A); the module M, the dares S; no core ask |
| A whole example fight, turn by turn | draft 10 (*A Thousand Eyes*, `example.py 12`) |
| Three or more growth systems that multiply; routes, each with its scaler and what is arranged; each archetype's route breaks the game a little; none reaches its height alone or beside any cards | draft 7, 8.1, 8.2 |
| The research's copy checks, each in a line | draft 14 |
| Hidden intent only with a visible answer, named (B5.23) | draft 9 |
| A place for the built things of a fight and for what is made from what was found | draft 11.1, 11.2 |
| The map: kinds and what each does, rows and widths, spacing; a harder fight pays more | draft 11.6 |
| A small simulation of random, greedy and searching players over the same fights, with populations; each route's scaler alone, with partners, among random cards | draft 15, 8.2 |

## What the simulation says

All populations are in the draft's tables; each cell is 8 fights by 20 seeds (160 fights, 20 bosses) unless it says
otherwise. Dev seeds, with the confirm seeds' readings for the route tables.

- **The players spread.** With the starter on Act 1: random 13.1%, greedy 96.9%, searching 99.4% of fights; the
  player who plays every card 71.9%; the safest slow line 86.9%. At Act 2's size the gaps widen with every deck
  (draft 15.3).
- **Routes beside the strongest plain decks of their size.** Loud (Hype) beats the boss at Act 3's size 7 times of 20
  where the strongest plain deck beats it once (3 and 0 on confirm seeds), and falls to 0 with its scalers swapped.
  Quiet (Jitters) is level with the plain decks in fights and its scalers add nothing there. The Crowd is under them
  (draft 8.2).
- **Routes in the long room.** With each thing's nerve ten times (the measure's shape for other games, and how v0.5 was
  read): Loud 4.60 with its partners against 0.89 alone and 2.06 among random cards (3.46, 0.73, 1.82 on confirm);
  Quiet 3.66 against 0.95 and 1.45 (3.65, 0.77, 1.25). In the measure's own shape for a game whose things stay at 0
  (the room refilled as it clears): no route clears the line (Loud 1.46, 1.14 on confirm; Quiet 1.12; the Crowd 0.90).
  The cause, tested: the cage's bars a turn bind first; with every push at 0 Loud reads 2.39 (draft 8.2).
- **No safe wait.** The safest slow line wins 17 to 33 points fewer fights than the searching player and loses 9 to 18
  more health; under v0.5's held door it comes within 4 to 13 points (draft 15.4).
- **No soft lock.** None of 36,800 fights in 214 cells reached the turn cap, under every rule tried (draft 15.5).
- **Draws.** Two cards that draw lift the starter's Act 1 act runs from 3 of 40 to 33; one to 12; two dead cards cost
  27 bosses of 40 (draft 15.4).

## Carried from round 3, dropped, and why

The draft's section 17 holds the table. In short: carried the premise the owner did not fault (frighten things into a
cage whose door he shuts; Fright against nerve; Shaken; bars against push; Hype; dares; the map; trophies that lift a
limit or lean on the risk). Dropped what his words fault: the pot (LN173), the days on the door and their lock (LN171),
a held door that stops the held things' moves (LN179), panic and a burst that keeps its Fright (LN152), the hand of half
the deck (v0.5's own finding that size was most of a deck's power). The owner's hundred days are now a card that does
what he said: lock one thing in a cage for a hundred days (draft 5, dated comment).

## Changes to the owner's example (P8, for `run/changes.tsv`)

LN7's hundred days: rounds 1 to 3 built them as a tally on the pen's door that locked at a hundred. This round builds
the example as the owner said it: A Hundred Days, a card that locks one thing in a cell of its own, whatever the bars,
with a hundred days on its door. The hundred is unchanged. Cause: the owner could not say what the tally did (LN171),
its scalers were dead slots in six fights of eight (v0.5 7.1, T5 r4), and no reference count pays only at one far
number (research 10.1, 10.4). The integrator adds the row; this seat writes only its report and notes.

## Done

- A complete draft of one mechanic with its rules, cards (52 kinds), trophies (17), counts by their parts and shares,
  routes, example fight, map, contract, engine size, copy checks and owner's rows (`docs/yard/beast/mechanic/draft-3.md`).
- A throwaway simulation with five players, the route readings in two long-room shapes, the decks beside the
  strongest plain decks at Act 2's and Act 3's sizes on dev and confirm seeds, decks of 24, draws, the safest slow
  line, every rule tried the other way, and three theory probes for the weak routes.
- Every card and trophy name checked with `belongs.py check` and `titles.py check`; one renamed (Last Call, an entry
  title, is Doors Closing).

## Asks filed

- `T3-refill-line` (to the harness, about `yard/harness/targets.ts`): the growth line's controls were read with ten
  times their health; for a game whose things stay at 0 the measure refills the room, and no control was read there.

## Open

1. No route clears the growth line in the measure's own shape for this game (the room refilled). Cause tested: the
   cage's bars a turn bind before the Fright does (with every push at 0, Loud reads 2.39 [2.23, 2.56]). The line was set
   on controls read with ten times their health; none was read in the refilled shape. Filed: ask `T3-refill-line` to
   the harness. The lever on the game's side is each route's bars a turn (A3).
2. Quiet's scalers (Double Take, Right Behind You) add nothing in fights at Act 2's and Act 3's sizes. Tested: not short
   of bars, the edge costs it little, one retune within the noise. Left: fights end by turn 4 and its scalers are dead
   until Jitters are set. A3's.
3. The Crowd reads under the plain decks in fights. Tested: its price is the held things' moves (LN179's own price);
   with them free it wins 90.6% and 16 bosses. A3 deepens it under that price, or strikes it to pool support as v0.5's
   held-door cards were.
4. Hype's partners are handed out by the pool: among random cards the hands that drew a pool Hype maker clear the line
   in the stress shape (4 of 8, 3 on confirm). A3 sets how often the pool offers Hype makers (`bold.spike-proved`).
5. No deck of 17 clears an act at Act 2's or Act 3's size with health carried through seven fights; at Act 1 the draw
   deck clears 20 act runs of 20, Loud 19, Quiet 4, the Crowd 1. Act sizes and the act's content are A4's and A6's.
6. The contract probe's walks never read a held cage on v0.5's pack (ask `T4-probe-held`, open to the harness). Under
   this draft a careful player holds things on many turns, so the probe may reach them; T4 reads it.
