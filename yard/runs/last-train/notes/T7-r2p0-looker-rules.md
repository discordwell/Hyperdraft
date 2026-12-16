# T7 r2 p0 looker-rules: notes

- Started 2026-12-16. Lane: yard-trunk-lanes/last-train/graphics. Read run/late-notes.md (LN209..LN405, 59 rows).
- Built the lane head 0ffc3a445 with pnpm yard play --build; server pid 29169 port 50381 (logs to scratch).

## Play 1440x900 Regular (driver in browser slot)
- Title: logo still lightning bolt (r1 f11 open, Codex). CowTrain/CowTrans tips present. HARD tip now names Ear Tag (r1 f7 fixed).
- Intro: 3 screens. 1 owner's line verbatim over cows-in-line; 2 desk stand-in (flat code shapes, no Devil drawn) + "Name?" "Daisy." "lot nine hundred and four" (r1 f2 fixed); 3 engine + Devil, rose vest/saddle under rose sky (r1 f10 open). No CowTrain mark on the engine.
- Yard Gate: lay/couple/fire, Drag 2 switches both cars off on turn 2 (r1 f6, tuning, unchanged). Highball works. LN218 holds (12-2-2=8 draw). Closing line "DAISY: Tell him it was open." drawn on reward (r1 f2 fixed).
- Day 2 went straight into Heelers ("the one way on today"): no chart page between fight 1 and 2 (LN379 ok).
- Double Shift on flatcar 2 re-fires car 1: page holds. Heeler plate tip names "on your rear car"; intent chip does not (T7-early-named).
- Day 3 chart: days 4/5 say "can still hold ... a stop (2 left this act)". Took shop day 3 -> day 4 "Stops shut today: No stopping two days running", Rustlers appear fixed to day 5. Day 3 never warned that a stop shuts tomorrow's stops (r1 f4 still, L20/LN22).
- Rustlers (midpoint, day 4): no Devil Rides Up scene (T7-scene-days still open; content declares no scenes). Rustler boards car 1, car sits out, Pry the Coupling knocks it loose (tooltip says so). Closing line drawn.
- Day 5 water: its panel stands over the boss fight's first page. No Back Car scene before boss.
- NEW: Hangman boss: Hook Car's intent says only "hooks your rear car off the train"; the step also gave the Hangman +3 Strength (hangmanStep, mechanics/train/foes.ts:202). No page says a held card strengthens the engine; flatcar 2 "car lost" tip and the Strength chip don't either. B5.29-page-says / LN172 / LN286.
- NEW: Open Her Up's face links "Highball" to the gloss train.highball (mechanics/train/words.ts:257): "pay 2 energy as you end your turn ... Each car that ran throws a Cinder". Played: cost 1, turn went on, car 1 fired, no Cinder (draw 9). Gloss on the card says a cost and a throw the play does not have. B5.29-page-says.
- Won the Hangman at 6 hp (Runaway Boiler taken). Boss close line "That'll be 'empty'. He's never had to write that before." reads cold as nothing (no ledger ever shown) - words.
- NEW (scene family): act seam 1->2: reward page then straight into The Rail Gang. No closing (a1-close "Till the Cows Come Home"), no act card (narration only: "ACT TWO: THE STEERWORKS"), no opening (a2-open), no chart. bible story.ts:582 lists boss-close, rewards, closing, heal, act-card, opening, safe (chart pinned up), case. core actStarted carries the act name with 0 panels; client draws only panels (engine.tsx:195, facts.tsx:237). B5.14-scene-shown.
- Browser closed after 1440 Regular (Act 1 won, into Act 2 day 1) and 1024 Hard (intro CONTINUE ended turn 1 again; lost; losing ending).
- Play server 29169 stopped.

## Offline reading (after the browser)
- Late notes re-read: 59 rows, LN209..LN405, unchanged.
- Lane since r1: only core changes for other games' asks and release.json; last-train content, mechanics, bible, client unchanged. So r1 f3 (Coupling Rod) and f5 (still train) stand by construction.
- Act seams: content/fights.ts ACTS declare no closing/opening; panel.act3_open is painted and unused; panel.a1_close/a2_close keys in art tables.
- Hook: client writes the intent clause "hooks your rear car off the train" (T7-cold-words says so); tuning hangmanStep 3 (mechanics/train/tuning.ts:30). No rule text (words.ts rulesAt) names it either.
- Chart: day-ahead line is the client's own (client/chart.tsx daysAhead/waysLine); it knows "No day off two days running" (chart.tsx:750) but day 3's choices and day-ahead line do not say it.
- Handoff: logo.last_train has a final (bolt) and is listed only as Added; Still to paint omits it; char.engine.idle words name no CowTrain mark.
- LN275/LN276 mended in bible (test/story.test.ts); LN357 holds (refs.py, sources.json families); LN368: no Theatre note, renderer slot open; LN375 ash #BCA2FA holds.
- Recorded frames (r1 p1): a3_devil still rose waistcoat, no frock coat; winning ending drawn.
- Report written: run/results/T7/r2/p0/looker-rules.md (12 findings, worst 2 at most). Late notes at last read: 59 rows, LN209..LN405, unchanged. No ask filed.
