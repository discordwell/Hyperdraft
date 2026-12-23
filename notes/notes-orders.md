# orders lane (branch pelagic/orders, worktree ~/wt/orders)
Text game files: ~/play/hand/or-*.json. Server port: (to pick, 5487).
## Progress
- 06:41 begun, read rules.md, round.ts, payload.ts, block.ts, turn.tsx, runs-52.json.
## Design
1. Hand limit: how many go = read off the end of the turn played out on a copy (payload.ts `mustSpend(es, orders)`); spend may name any held card up to that. Page: the spend step opens then too, the cards to come stand as backs at the end of the hand, marked by default (the newest go).
2. Guards: payload text keeps guards' order; block.ts guardsOn reads s.orders order.
- 07:14 landed efb2204f75: items 2, 3, 4, 5 and the rules' side of 1. Left: the page part of 1 (fight.tsx, hand.tsx) on top of pelagic/onehand; then the final report.
- 07:36 landed 2def4437c2: the page part of 1 on today's hand (branch pelagic/orders-page). pelagic/orders b0aeb9b731 = pelagic/onehand af205cf567 + the screen + the same on the shared hand's shape, for the hand lane to merge; not landed. Live server stopped. The lane is done.
