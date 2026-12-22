# From the living game of 2026-12-22

Two scripts that one session wrote for itself while many agents worked in one tree, kept as they were used. Only names of machines, private paths and the list of private words were taken out: they are settings now, and each script says its own when it is started without them.

- `land.sh`: takes a snapshot of one game as it lies in the tree, checks that snapshot on another machine, and only then moves the branch and pushes. It never touches the working tree.
- `alive.sh`: names each agent whose transcript has not grown for some minutes though its last line is a tool call. Silence is not a hang: it says "look", never "stop".
- `check.sh`: the check that `land.sh` calls. It is HOLD FAST's: `act.ts` (a test player that reaches a fight of the third act), `stand.mjs` (a picture of that fight) and `wikitry.mjs` (the wiki opened) know that game's names. Another game brings its own through `CHECK`.

Tried after the names were taken out: `land.sh` in a small repository of its own (a good landing, a held path, private words, a red check, a head that moved, the wrong branch, no message), `alive.sh` on made-up transcripts and on a real folder, `check.sh` once on the real game.
