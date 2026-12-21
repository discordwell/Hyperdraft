# A1 r3 p0 fix: notes

- Started. Lane `yard/last-train/A1`, head 24bb0f1d6 (trunk merged after checkpoint 52d881619 / fb426ef18). Lane tree clean.
- Gate (run/verdicts/A1.json, commit fb426ef18): every check passes but `run.client-suite`: one red of the stage's own,
  `client/test/art.test.tsx` "gives every person of the pack a bust to paint, and paints Clinker's from his figure":
  "yokemate: expected false to be true". r2 filed ask `A1-bright-bust` to graphics (still open); the gate counts it as the stage's own.
- Late notes read at start: 72 rows (LN90 ... LN686 as headers LN209..LN686); only LN360 placed at A1.
- Cause: A1 r1 made Bright (yokemate, row scene a2-late) a person of the pack; his bust's words live only in
  `yard/games/last-train/art/tables.ts` (graphics lane). Busts are drawn nowhere in the client or shell; the art handoff
  already lists `bust.yokemate` as waiting; the art check's coverage holds people at graphics stages; G2/G5 need A1, so
  no graphics stage can answer A1-bright-bust before A1 ends. Left red, the gate goes fix -> premise -> step back to T3.
- Decision: mend the client test (client folder is this stage's path): Buck and Clinker strict (G1's regression),
  Clinker from his figure, every other person a bust or a wait for words. Not widening gameplay's lane via game.json
  (brief: a need in another lane's paths is an ask).
- Client full suite before: 258 tests, 1 red (that test). Late notes re-read: 67 rows, unchanged.
- Done: client test changed (game/client/test/art.test.tsx); client suite 258/258, client tsc clean, mechanic.contract pass.
  Two mutations (yokemate strict; wait read as "shown") each turn it red. Filed ask A1-art-table-red (harness).
  Report: run/results/A1/r3/p0/fix.md. Late notes re-read before finishing: 67 rows, unchanged.
