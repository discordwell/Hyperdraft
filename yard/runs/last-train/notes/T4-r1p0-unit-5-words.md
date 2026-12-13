# T4 r1 p0 unit-5-words notes

- 2026-12-13T15:58:19Z start: read worker.md, brief, architect report, late notes (LN209-225, LN275-290; 30 rows). Lane: yard-trunk-lanes/last-train/gameplay. Unit paths: mechanics/train/words.ts, scales.ts, test/words.test.ts, test/scales.test.ts.
- Read: words.ts/scales.ts stubs, types.ts, cards.ts, plan.ts, index.ts, synthesis 3-12, scales-said / scales / card-words / look-alike checks, beast's words+scales tests (pattern), VOICE.md. Late notes unchanged (30 rows).
- Plan: words read a card through data.ts `cardData` (module unit's stub; contract says nothing else reads `mech`). Pure renderers of acts (testable now on KINDS); gate-shaped tests via cardTextAt + checks run once data.ts lands (verify meanwhile in scratch copy with a stand-in cardData).
- Vocabulary: Played faces car/fire (synthesis 4); Coupled train acts + listeners use the owner's activate/carriage so his eight come out exactly; plan's scaler phrases fixed. "Play or couple:" when both faces equal. Cinder words from ash tuning.
- Contract gaps to report: train event names (tell) are in no contract file; trainObserve's cards record lacks a tier (added optional `tier`); fittingWords takes optional tunings for fork arms.
- 10:12 Built words.ts (cardWords via data.ts cardData, faceWords/dataWords, cinderWords, rulesAt/trainRules, TRAIN_TELLS/trainTell, trainObserve/trainNarrate with optional tier, fittingWords with optional tunings) and scales.ts (dataScales, trainScales). Tests words.test.ts + scales.test.ts: 36 pass (module unit's data.ts/index.ts already landed). belongs.py check over 129 items: no hits. Longest card 30 words (Scalding Jet, Spark Shower) under cards.words 40.
- Late notes re-read: unchanged (30 rows).
- Requests for integrator: index.ts cardsOf should pass `tier` (chip numbers); event names live only in words.ts TRAIN_TELLS (run.ts/whistle.ts emit couple, fire, loose, uncouple, hook, highball, throw: all worded).
- 2026-12-13T16:13:59Z Report written: results/T4/r1/p0/unit-5-words.md. Four checks pass in lane (scales, scales-said, card-words, look-alike). Late notes re-read at finish: 30 rows, unchanged.
