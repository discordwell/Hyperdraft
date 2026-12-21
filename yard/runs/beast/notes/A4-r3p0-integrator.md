# A4 r3 p0 integrator notes

## 06:35 UTC start
- Relayed owner request (ADDENDUM-34) is already in the ledger as LN731-LN740. Acts part: LN731/LN736/LN739, the integrator's by LN741.
- Lane: the beast gameplay lane (yard/beast/A4). Authors left 62 uncommitted paths; none committed. Head be843e2073.
- Scratch: the stage scratch for A4/r3/p0/integrator.
- Integrator units (LN741): antimemetic field (one rule, two strengths: grey 2, scp_3125 1), breakout rule LN704+LN717 with preview, LN731 check, LN710 foe ids/shapes (art tables, cast test), doc amendments (story + mechanic synthesis).

## 06:58 the authors' work committed
- Baseline: game suite 49 files 1324 pass; tsc clean. Client: 3 fail (cast x2 for new foes' figures, words belongs on the SCP-173 credit).
- Checkpoints: 8718ab1f2e act one, 894654695a act two, 7d615dfe29 act three and shared files.
- The lane's run-folder art handoff (authors' run) is copied to scratch and restored in the lane; the final handoff goes to run/ at the end.
- Plan: field (ThingData.field, per turn: every k-th card played this turn throws a random hand card to the discard; core rngKeys.field), breakout (burst keeps bars; breakers' hits spend bars first via beforeBlock; plan gains `taken`), LN731 check + hand card noise preview, LN710 subjects, cast test fallback, belongs row, act two titles, docs.

## 07:13 UTC: field and breakout checkpointed (a0516cb767)
- Field: cage/field.ts (pick by core rollFrom on rngKeys.handPick, so an example can state it; the event names the card taken).
- Breakout: burst keeps bars, sets `breaking`; index.ts beforeBlock breaks a bar a point of each hit of what got out, that things' turn only.
- Core: forecast `taken`, plan `taken` (absent at 0), Words.takenBeforeBlock ("into the bars" for beast).
- Client: EndOffer.hits.bars, barsLeft after a burst, breaksLine, a bars count beside the burst (VALUE.breaks), hitsLine with the bars' share.
- Examples redone: door bursts, dare-burst; worked-example replayed under the field (T2 turns 1,2,3,5; turn 4 plays Steel Bars); dare-after-slam and dare-last-fight state the field's picks.
- Tests: test/breakout.test.ts, test/field.test.ts, act3 strength 1, client loud.test.tsx (LN731), client cage burst preview.
- Dropped the dead `broken` cage event.
- Next: LN710 subjects; cast test fallback; words/belongs and act-two titles; docs amends; suites; runs; handoff.

## 07:40 UTC: suites, documents, asks
- Checkpoints: 70f747f186 the LN731 check (client test/loud.test.tsx); 2c80d66205 foes' ids and shapes (art tables, cast AWAITING list, act-two titles, licence-1 amend); 2d3dc671e1 the old burst tests (rules promise 7 and 24, words, probes-r8 F1) to the breakout; 4530662879 story and mechanic synthesis amended (Amends lines name LN696..LN719).
- Game suite (game-suite-1.txt in the stage scratch): 4 failed / 1330 passed, all four the old burst rule; fixed and passing (113 in those three files).
- Client suite running (client-suite-1.txt): facts.test 2 fail so far: the contract regex lacked `breaks:` (fixed); example-1-laid's five played is now played + field-thrown.
- Asks filed: A4-wiki-breakout (words), A4-doorman (harness; research.names on SCP-303's title).

## 08:35 UTC: loop, wiki, handoff; gate running
- pnpm game (game-loop-1.txt): killed at 2400 s in the fast tests under load (another game's sims hold 3 of 4 lock slots). Its red steps rerun alone: story check, art tool, screen check, harness (111 files), art check tests all pass alone; audio (Grey Man, five bosses) and client test types fixed (d5500fb35); wiki check: the manual named SCP-3125 through the cage.field rule text (fixed, d5500fb35) and the spider's Derealizing is not on its page (ask A4-wiki-besides, words).
- Client suite: facts/fight tests moved to the field (c4f4e45cc); 506 pass in the loop.
- Story doc: Ruth at the terminal, not Jean (LN727, LN728; 4a988440f).
- Art handoff written into run/ (88 added, 30 dropped, 1 reworded); its earlier path written from the repository root.
- Gate started 08:00 at d5500fb35; the boss harvest holds one lock slot.
- Next: gate verdicts; sim runs random/greedy with and without --hard; the loop again; report; result.

## 14:15 UTC: gate reruns; late rows LN742..LN747
- The gate was killed twice by my own time limits (3000 s, then 14400 s: the boss harvest waited about 70 min for lock slots behind another game's measure job, and fights.every-fight-ends takes hours). Third run started 13:00 with no limit at 19a44f3e1; it reused the boss harvest and is in fights.every-fight-ends since 13:33.
- Late notes now 214 rows: LN742..LN745, LN747 are A5/A6's; LN746 (A4) arrived 10:33 after the seats were cast; it names the act authors' things; recorded as open for the next A4 round.
- mechanic synthesis: the field stands while its thing is on the board (19a44f3e1).

## 15:45 UTC: gate-3 result and the trap probe
- Gate at 19a44f3e1: FAIL on fights.every-fight-ends alone (blocking): the Grey Man, first-time player's run, seed 1000059, fight 70, turn 2. Advisory fails: story.refrains, story.seams, words.cold-read-list (no frame facts).
- Probe (stage scratch tools/trap.ts, tools/margin.ts) reproduces it in 3 s. From the start the strongest player wins in 10 turns with 39 of 43 health lost. From turn 2 both players lose in 7 turns, with `why` empty. With the field off, the first-timer wins the fight and the seed has no soft lock. This is the A3-trap-race class: a lost race with less than a turn to spare. Size kept (LN716, LN432); filed A4-trap-race to harness.
- Late notes re-read: 214 rows, unchanged since 14:08.
- Next: four sim runs, pnpm game rerun, report.

## 17:00 UTC: sims, loop, report
- Sims (100 dev seeds each, 2 workers, at 19a44f3e1): every run ended. Greedy ended in Act 1 / 2 / 3 as 29/65/6 on Regular and 66/34/0 on Hard. The Grey Man killed 20 of 91 on Regular and 42 of 76 on Hard; O-5 killed 54 of 60 and 18 of 18. Random dies in Act 1's open fights.
- story.refrains (advisory) listed Augie's moth line in SCP-173's room and the Grey Man's. Reworded SCP-173's (ab2223f42). After that, the four text checks pass when run alone.
- pnpm game at ab2223f42: 2 red steps. The wiki check (A4-wiki-besides). The fast tests: packages/wiki map-game, 6 tests reading the old pack (ask A4-wiki-tests), and packages/sim runlog-read, slow (fails on the trunk too). The other timed-out steps pass alone.
- art:handoff rerun at ab2223f42: the same 522 keys.
- Late notes re-read: 214 rows. late.json regenerated (LN727, LN728 now taken).
