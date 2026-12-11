# Harness unit HT, builder B: progress notes

Owns: `packages/discover` (not strength*.ts, lab.ts, harvest.ts), `harness/checks/{content,balance,bold,fights,players}`,
`harness/targets.ts`, `harness/jobs`, stage texts T1, T3, T5, A1, A2, A3, A4, A6, the ledger rows its checks hold.
Scratch: `yard-ht-scratch/b/` (outside every checkout).

## 2026-12-11

- Read harness-HS.md, harness-HS-check.md, harness-HS-b.md, BRIEF 5.24 and 5.29. HS's scratch (`yard-hs-scratch/`) is
  gone: the owner-board boss reading must be made again.

## Item 1: a boss threatens (LN74)

- Scratch `own/`: `yard/games/delve` and `yard/packages` at 2e351b611 (the build the owner played), node_modules linked
  to this branch's. The branch's core cannot replay his runs (3 of 5 refused at actions 400-500: the core moved);
  the build's own core replays all five with every state hash matching (`tools/owner-steps.ts`).
- **The owner's own Aldous Stowe fight** (run r-23b58354, fight 20; booked by the sim's AskBook from his own steps):
  t1 nothing, t2 nothing, t3 a Household's 30 taken whole by walls laid on his turn 1; won on turn 4 at 40 of 40
  health. That is "pauses for two turns and then he doesn't do stuff", exactly. HS's reading counted the walls'
  `walled` event as "a change on the board" and the raise of his strength as threats: the turn read busy.
- Data shape (before code): a foe turn keeps what it TOOK from the player who was there (health, Block he laid, his
  cards put out of play; health a status it gave takes before the next foe turn), what it would take BARE (had he
  ended his turn at once: health and cards; the core's `none` payload, one forked step), and what it SET UP (raised,
  arrived, status, card, board). A turn threatens when it took something or bare would have; a set-up turn counts when
  a turn within `boss.due-within` after it threatens (it came due); else it is idle. Standing defence that takes a hit
  whole takes nothing. Set aside: crediting a raise only to the raised foe's own hits (the sim books no foe by hit);
  a status's cost to the player's output (Weak); a bare reading of more than one turn.
- Theory before rebuilding: the owner's own fight reads 100% idle (1 of 1 turns after set-up); the strongest player
  on his boards reads most turns idle (walls hold the household; Stand in the Glare's raise never comes due because
  he dies first), so it fails; the trunk's bosses mostly pass (they hit every turn); a set-up-then-ramp pattern and a
  slow burn pass by construction.
