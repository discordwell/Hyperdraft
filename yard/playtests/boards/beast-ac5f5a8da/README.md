# Boards of the Beast ac5f5a8da for the added-cards measure

277 runs of the strongest test player on Hard (15 won), and every boss's and the Doorman's board they brought: Act 1's boss 260, Act 2's boss 161, the Doorman 60. The player's fights are searched narrower than its best (`--beam 3 --max-steps 5000`). Seeds: `dev` from 8000 (20 runs), 8100 (57) and 8250 (200). `arms.jsonl` holds the 204 board-and-arm rows played so far, six shuffles each.

Made with, from `yard/`, on a tree of ac5f5a8da with `packages/sim/bin/added-cards.ts` in it (06bef8029):

    P="--bot p4 --policy games/beast/players/run-policy.json --la-kinds hub --la-beam 4 --la-samples 2 --la-horizon 0 --probes 1 --distinct 1 --beam 3 --max-steps 5000"
    node packages/sim/bin/added-cards.ts boards --dir DIR --minutes 14 --workers 7 --game beast --hard --seeds dev --from 8250 --runs 200 $P
    node packages/sim/bin/added-cards.ts play --dir DIR --cases beast_a3_gate --minutes 14 --workers 7 --game beast --hard --seeds dev $P
    node packages/sim/bin/added-cards.ts read --dir DIR --game beast

A board is a saved state of that build: it plays only on a build whose Beast content and core read it. `play` skips the rows `arms.jsonl` has, so to measure a changed rule on the same boards, start with an empty `arms.jsonl`.
