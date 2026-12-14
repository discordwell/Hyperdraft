# A3 r1 p0 judge-sameness: notes

- Started 2026-12-12. Late notes read: LN1..LN164 at launch plus LN166 (new since launch: pilot findings for the pool).
- Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/gameplay
- Scratch: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/delve/scratch/A3/r1/p0/judge-sameness
- Read all three drafts whole (draft-1 95 cards/54 keepsakes/7 statuses; draft-2 98/52/6; draft-codex 100/52/6) and the built kinds.ts (22 kinds), statuses.ts.
- Plan: script extracts each draft's card/keepsake tables, strips numbers and sizes, groups by signature (exact), then a hand pass for near-clusters (same op, one rider). Script and output in scratch.
- Asks T5-pool-copies/-first-minute/-lightroom-want/-p34-kind: the synthesis lands the pool; a judge's report answers none. Leave open, list in left.
- Late notes re-read at this append: no row added since LN166.
- Lever: scratch extract.py (rows.tsv: 95/54/7, 98/52/6, 100/52/6 rows, matching each draft's own counts) and near.py (coarse verb grouping). Exact-signature pass finds only Rise/Ravenous (d2); the rest is the hand pass.
- Measured staple: cards that gain Guard beside a different main op (hand-checked list): d1 2/95, d2 8/98, codex 36/100. Cards whose op is "the next card fires again": d1 3, d2 6, codex 10 (8 conditional on a road's keyword).
- Verified in core: statuses.ts hitBonusStatus — gainGrit gives the player the first hitBonus status, which is Rise in delve. So Heft (d1, d2) and Sure Hand (codex) are Rise under a second name, and need no new status.
- Built pool: Light the Room (as built) = Struck Lode's spike (hitPer every own, grows 1) with a light for the ore: the built sameness behind LN78. All three drafts rebuild it; codex's new one is still hitPer(all, count, 3), Struck Lode's own op and number, with flashes as the count.
- Clusters drafted by hand: d1 ~21, d2 ~24, codex ~32 (cards and relics). Ranking by lens: d1 > d2 > codex.
- Report written: run/results/A3/r1/p0/judge-sameness.md. Clusters d1 20 (24 items go), d2 21 (23), codex 31 merging + 1 edit (46). Codex Guard staple: 36 cards; 11 go in clusters, Low Sill and Loose Stack keep Guard, 23 drop it.
- Cross-draft tables: same act two names (28 rows), same name two acts (18, from collisions.txt).
- Late notes re-read before finishing: still LN1..LN166, 142 rows; none added.
