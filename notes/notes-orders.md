# orders lane (branch pelagic/orders, worktree ~/wt/orders)
Text game files: ~/play/hand/or-*.json. Server port: (to pick, 5487).
## Progress
- 06:41 begun, read rules.md, round.ts, payload.ts, block.ts, turn.tsx, runs-52.json.
## Design
1. Hand limit: how many go = read off the end of the turn played out on a copy (payload.ts `mustSpend(es, orders)`); spend may name any held card up to that. Page: the spend step opens then too, the cards to come stand as backs at the end of the hand, marked by default (the newest go).
2. Guards: payload text keeps guards' order; block.ts guardsOn reads s.orders order.
