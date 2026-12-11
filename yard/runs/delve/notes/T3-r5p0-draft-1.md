# T3 r5 p0 draft-1 notes

- 2026-12-10: started. No prior notes. Read worker.md, the brief, late-notes LN1..LN71.
- Lane: yard-trunk-lanes/gameplay
- Scratch: the seat's scratch folder (pnpm yard stage scratch T3 --game delve --round r5 --part p0 --seat draft-1)
- Read: r4 revise + referee, T5 r6 triage, T2 r3 synthesis (The King Below), mechanic synthesis.md (head, 2-12),
  module (kinds.ts, standing.ts, work.ts, tuning.ts), routes measure (packages/discover/src/routes.ts), targets routes.*.
- Key facts: routes "alone" = starter less scalers + scaler (up to 3 copies); filler = 4 draws x 3 random non-scaler
  pool cards; partners <= 3 searched; growth = late (t7-9) dmg/turn over BASE early (t1-3), stress x10, line 2.5.
  "rides" by holding: a starter-held scaler rides every deck (bold.one-route). LN71: mason + Temper routes win whole
  runs on Hard (strong player = notes/delve-balance/drive.ts --beam 60 --ore-share 3), DH count changed, damage shares.
- Plan: design (scalers read a count of their OWN partner kind, triangular/rising, nothing grows by itself);
  patch a scratch copy of the lane's yard/ (r4 recipe), run routes (seeds 1..12), drive.ts route decks, fm lines;
  random/greedy/search players on the same fights by a small driver.
- Scratch copy made (copy/yard, node_modules linked); probe switches via env T3R5_COURSE / T3R5_FELL / T3R5_PLACE;
  drive.ts records damage by card. probe/arm.py runs one whole-run arm (strong player, Hard).
- First readings (dev 100, Hard): as built bare 30% wins, A1 98%, DH 60% of dmg. Rule v1 (DH counts Cairns rising,
  Temper rising in 1+Hones, Fold rising in walls): bare A1 64%, A2 0%, wins 0. Route drafts weak (DH 14%, mason 10%,
  Temper 0; Temper-start A1 11%: Temper alone = +1 tier but a block and a ring). The game was sized round DH's free 3M.
- v2: DH = (driveBase 1 + rising Cairns) x M, so the starter's DH is 2M with its Cairn (flat, not a scaler alone).
- v3: Fold's extra mend = its own M x rising(walls). v4: Hones move beside the course after their Work (as the
  Lampstone does) and Temper counts them there: a Temper engine no longer eats the blocks its edges need.
- Routes measure v4 seed 1 (3:47 at 2 workers): DH 1.81/1.58/15.05 arranged (Cairn x3); Fold 2.40 [2.11,2.75] alone
  (at the line)/2.13/8.79 arranged (wall x3); Temper 1.23/1.40/11.03 arranged (Hone, Sledge, Hone). Light the Room and
  Struck Lode self-starting (LN71 leaves them). Whole runs: mason (Fold start) 36% wins dev100; Temper 0-2% (A1 75%).
- v5: under "walls" only drystone walls strike for their mend (the Fold mends, does not strike): margin for Fold alone.
- v5 whole runs (dev 200, Hard, strong player): bare 0.5% wins (A1 96.5%, A2 37%); DH route (cairns drafted) 30.0%
  (DH 71% of dmg); mason drafted 13.0% (mason 33%, edges 43%, DH 23%). Temper arms running. Tools written:
  probe/players3.ts (random/greedy/t2 over the 20 fights, three readings a route), probe/trace5.ts (example fight),
  out/probe-r5.diff (the rule's patch on the lane's module).
- v5 more: mason started 7.5% (A1 71.5%) — v5's "Fold does not strike" + no Cairns taken cost it (v3 36%). Temper
  drafted 1% (A1 67.5%): Hones racked beside the course are dead cards before a Temper is found. Next (v6): Fold
  strikes again but Folds do not stack (foldOnce); drafts take partners only once the scaler is held ("hone:3^temper",
  drive.ts patch); Hones standing vs beside, both measured.
- Fixed a probe bug: "hone:3^temper" parsed the cap as NaN; syntax is "hone^temper:3" (v6a-temper-d first run took no
  Hone; kept as -broken). v6a (Fold strikes, Folds don't stack, Hones stand) arms rerunning.
- First minute (fell-turn runner, Hard, dev 20): as built a 46.2% b 4.6%; rule A a 41.6% b 4.1% (starter deck 50.0 ->
  44.0, meadow mason deck 45.9 -> 35.5): DH no longer reads walls, so one order constraint is gone. Under LN30's line.
- v7 (dev 200): mason started 19.0% wins (A1 98%), mason drafted 28.5% (A1 95.5%, A2 68.5%; mason 37.6% of dmg, DH
  19%). Temper still ~0: Temper on the course costs a block for the fight; laid by the leaf it drops A1 from 88% (never
  laid) to 57%. Fix tried: Temper sets beside the course after its Work and tempers every edge on it (rule C): Temper
  alone A1 97%, A2 53% (bare 37%). Per block it still lost to Drive Home (Pick +7 tiers = 74 vs DH 7M = 238), so
  Temper gives two tiers a step (temperPer 2: 2, 6, 12, 20): the Temper deck then wins the Act 2 boss 5 of 6 traces.
- Rule F = cairns DH (base 1) + Fold walls by M, strikes, once + Temper beside, x2, Hones stand. Routes A s1: DH
  1.81/1.58/15.05; Fold 1.70/2.13/8.79; Temper(A) 1.46/1.54/8.63 [Hone, Sledge, Prop]. Running: F routes s1-12, F arms.
- Rule F traces at the Act 2 boss (Hard, seed-matched): mason road wins turn 4 (walls strike 56 each); cairn road
  238 x2 on turn 2; smith road (Temper set, two Hones) 270 + 124 on turn 2. Mason drafted (v7a) 28.5% wins, 52 of 57
  wins with Drive Home under a quarter of the damage.
- Document written in the lane (docs/yard/delve/mechanic/draft-1.md, sections 1-12, 14); 13, 15, 16 wait on the F
  numbers (routes s1-12, batch8 arms, three-player sim, first minute F). Late-notes table drafted in scratch.
- F-temper-s (Temper started, Hones after it): A1 90%, A2 65.5%, wins 4.5%: it races (2-3 Works an Act 3 fight) and
  bleeds ~30 health a fight with no defence. Queued: the same with Braces and walls drafted, and temperPer 3.
- players3 bug: the engine's "greedy" bot plays delve exactly as t2 (one endTurn action); greedy is now t2 beam 1,
  search t2 beam 60. Rerunning F3 and B3.
- F routes s1: Temper SELF-STARTING (alone 3.25, filler 3.66): two tiers on every edge with no Hone is a lasting
  effect that pays alone (edges are most of the base's damage). Rule H = F with temperSelf 0, temperPer 3, Tempers do
  not stack: Temper gives 3, 9, 18 tiers for 1, 2, 3 Hones and nothing alone. Running: rH routes s1-12, H arms,
  confirm arms (batch11), H3 three-player sim.
- F whole runs (dev 200): bare 0.5%, cairn road 30.0%, mason drafted 28.5%, smith drafted 8.0% (started 4.5%),
  random 4-kind drafts 1.0%. Three-player sim F3/B3 (single fights): as built Drive Home deals 51-61% of the damage in
  the mason's and Temper's decks; under F 22.5% and 11.4%.
- Decided rule H (out/H.json). Routes s1: DH 1.81/1.58/15.05, Fold 1.70/2.13/8.79, Temper 1.30/1.39/10.85: three
  arranged roads. Whole runs dev 200: bare 0.5, cairn 30.0, mason 28.5 (confirm 22.0), smith 4.5 (confirm 4.0),
  random 1.0; as built same lists: mason 45.0 (DH 36%), smith 15.0 (DH 42%). First minute confirm 100: 40.5% / 4.2%
  (as built 46.9 / 5.0). H3 sim done. Doc assembled (17 sections); report written with placeholders for the filler
  seeds 2-12 (running, --partners 0) and confirm arms (Hc-dh, Hc-bare, Bc-bare) and H-temper-d2.
- Confirm: mason 22.0%, cairn road 27.5%, smith 4.0%. Filler seeds 1-2 read (DH 1.58/1.41, Fold 2.13/1.74, Temper
  1.39/1.25), 3-12 running. Waiting on Hc-bare, Bc-bare, H-temper-d2 (Hones drafted before Temper). Doc fixed for H
  (13.6 step 9 = the two-tier Temper that read self-starting). Scratch README and final probe diff written.
- Seeds 1-12 read: alone under the line everywhere; filler under at 10/11/10 seeds, over only at seed 3 (Hone, 2 Cairns,
  wall drawn) and seed 7 for Temper (3 Hones drawn). Filed ask T3-filler-partners (harness). Confirm: bare 3.0%
  (as built 32.0%), cairn road 27.5%, mason 22.0%, smith 4.0%; Hones before Temper 1.0%. All filled in doc and report.
- Done. Draft: docs/yard/delve/mechanic/draft-1.md (lane, uncommitted). Report: results/T3/r5/p0/draft-1.md. Ask filed:
  T3-filler-partners. No process of this seat left running; no lock slot held. Late notes at the last read: LN1-LN71.
