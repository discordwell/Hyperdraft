# T7 r4p0 looker-rules notes

- 2026-12-09T21:12:39Z started. Lane: /Users/discordwell/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/graphics. late-notes LN1..LN38 read.
- Lane at 8052d0be5 (merge of trunk HG into lane, on top of checkpoint T7 r3 d8d0d258d), clean. Verdict T7.json 21:11 on 8052d0be: every screen gate "examined 0" (stale facts, LN37(6)); art.screens 3.54 band out.
- Built head into <scratch>/lr4/dist (vite, YARD_GAME=delve), play server :4985 logs lr4/logs, driver :4986.
- 1440 Hard by mouse: title, intro, Wolves at the Fold (won t4, 70/70), Stones (won t1!), Ice Cave (won t3), Bear (t2), Three Wolves (t2), Great Tor (t4), Act 2 opening card, Salt-Eels t1-t3.
- r3 findings rechecked: F2 unfired mark OK; F3 not yet seen at rest; F4 act card OK; F5 frozen words OK; F6 flat Fold ->13 OK; F7 carried-noise reason OK; F1 Salt light: NEW defect -- after tag "hits you for 12" (total 2x6) beside intent "2x9" (per hit) reads as a bigger hit (turn.tsx hitOf sums perHit*hits; fight.tsx after tag one hit glyph).
- New: winning row: Wren tag/wall chip still say "The foes act after that." (worst 1).
- New: narration names a felled foe as the actor (protocol narrate.ts actingNames includes foes felled during the Work): "Salt-Eel 1 is defeated ... Salt-Eel 1: you take nothing of 12". Harness's.
- New: boss opening card covers the boss's intent chip 3.2 s (worst 1).
- LN37 (1)(2)(3) not done in client: facts.tsx no figures; GuardShield still delve's; hidden intent delve's own chip (unread:false).
- 1024 Regular: new-run warns about saved run; first fight won t3; resize sweep during a Work 1440/1280/1920/1024: no blank, no pop.
- sim:runlog lr4/logs: 2 runs, 98 decisions, 0 refused.
- Late notes reread: LN1..LN38, unchanged.
- Hooks page (index.html?hooks=1&variant=as-decided): hall-8 at 1024: 10 hand cards 84 px wide at 79 px spacing (5 px overlap) -> LN37(5). ending-lost/ending-won one line + Back to the title. Settings has Off/Light/Lively.
- games/delve/readers/ absent: cold read never run (words.cold-read-list examined 0).
- Client tsc (client, test) clean; client vitest 207/207 at 8052d0be5.
- Browser, driver, server closed. Lane clean. Late notes reread: LN1..LN38 unchanged.
- 2026-12-09T21:40:59Z report written to results/T7/r4/p0/looker-rules.md. Late notes reread before finishing: LN1..LN38 unchanged.
