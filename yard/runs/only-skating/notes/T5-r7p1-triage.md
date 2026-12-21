# T5 r7 p1 triage notes

- Lane: yard-trunk-lanes/only-skating/gameplay. Scratch: lanes' scratch/T5/r7/p1/triage.
- Read worker.md, brief, all six player reports (model a-d, first-timer a-b).
- Late notes read at start: LN257..LN669, 1934 lines (last row LN669).
- Job r7 p0 read (scratch chunks.txt): every arm wins 200/200; level (starter alone) wins 3/100, died early 24/100 -> LN640 fails.
  god-tricks oneshot == off to every figure (unbuilt?). lead waiters both pay (heldNeverPaid 0). signature three==two except Act 2 feat damage.
  spin-on: 540 census tricks 199/200 (2.99 acts) vs all 196/200 (2.94); 540 two spins 125 vs 150; dead card 3/200; starter 7/200.
  bargain session: offers refused 98.9/100/100% by act; weighed=never=200, always 1. codex: 11 blessings in byBlessing, all 200/200.
- Lab read: census (budget-ended, 119 arms not settled; Lean On It/Dig In/Owe It/Long Way Round not settled), strength (no carry), growth (growing pays), boss (Suet 4 turns read, Alabaster 0: die in 2 turns), pool-seen (rare 4, relic 11), player-cause trusted, fight-ends ends.
- Code verified: codex blessings 11/12 no reader (only frenzy); codex gods_wheels no energy reader (landing.ts reads session only);
  Blood In cost via loseHp after hits -> skipped once outcome set (core damage.ts:132); oneshot: rideTrickOf null unless lead, no landing deed -> oneshot == off;
  Dead Hang unpaid on fight-ending landing is the rule (promise 14), job waiter pays; Walk on price "nothing owed" (hub.ts:215); loot words "you lose in coin" but effect takes coin as well (types.ts:174).
- Cheap checks at aea93f0b5: act-seams, board-ways, harder-pays, card-words pass; count-twice FAILS (spin~line, Hands~flip). counts-explained running.
- Plan: test file test/probes-t5-r7.test.ts (codex blessings, Blood In, debt.feats rule, forks closed, LN661 starter, LN665 multiplier, loot words, walk-on words).
- Wrote yard/games/only-skating/test/probes-t5-r7.test.ts: 20 tests, all fail at aea93f0b5 for their reasons; tsc clean.
  (codex blessings x11 + codex Wheels; Blood In; debt.feats; forks file; LN661 starter; LN665 additions; twins; loot words; Walk on words)
- counts-explained band fails (7 faults: Hands shows little, flip sentence, closing in never costs, hanging/debts/blessings unmade).
- Filed ask T5-count-twice-multiplier (harness): spin~line is the check reading a multiplier as its base's stand-in.
- Fork picks: god-tricks -> lead; spin-on -> tricks; signature open (three, step to rise after LN669 + levelling); bargain open (owner).
- No step back: LN669 routes the owner's mend to this stage's fix round; non-spin decks win on Hard (model-c r2, model-d r2).
- Report written: run/results/T5/r7/p1/triage.md (16 findings, 2 forks closed, 2 open, no step back).
- Late notes at final read: 239 rows, LN257..LN669, unchanged. 105 taken, 134 not mine (placed elsewhere).
