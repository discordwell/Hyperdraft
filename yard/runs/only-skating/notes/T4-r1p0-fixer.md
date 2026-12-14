# T4 r1 p0 fixer notes

## 2026-12-13 start
- Read worker.md, brief, verifier (22 findings), integrator, late notes (LN257..LN369, 51 rows).
- Lane: yard-trunk-lanes/only-skating/gameplay. Scratch: yard-trunk-lanes/only-skating/scratch/T4/r1/p0/fixer.
- Plan: fix every verifier finding at its cause, each with a regression test.

## Finding 1 (map repeats) - done
- Core: MapRules.once (content.ts); makeMap binds a case no road to the stop met; mapFaults names a road repeat under once;
  dealOnEntry avoids cases met on the road (dealt or bound on taken stops) and cases bound ahead (tiers).
- only-skating MAP once: true. Roads with a repeat: 49.7% -> 0.77% (dev 1-200 every road), the rest where the act's pieces
  at that row run out (forced). Other map games byte-identical (probe repeats.ts: beast 0, delve 481, stub-map 199 unchanged).
- Tests: core map.test.ts "MapRules.once" (3); game map.test.ts "meets each fight once on a road".

## Finding 2 (weighing) - diagnosis, deferred until quick ones are done
- probe weigh.ts (t2, dev 1000-1019, after map fix): act 1 94/102 left, act 2 65/66, act 3 24/24. p is pBlind (0.05) at
  every offer: t2's decks never hold five half turns. Row-8 Rests (every road) price a gift at share*p*(boss+later) ~ 0,
  cost a Bailiff: refusing there is right for a blind deck. Mid-act offers: Nerve ~ break-even in Act 1, below in 2-3.
- Plan: size debt.weigh by behaviour (page 2.5/14 step 8), test per act. Lookahead p4 refuses 99% by rollouts.

## Done so far (2)
- F22 tricksLastTurn removed. F6 Owe It/Cracked Deck count gifts held (giftsYouHold). F18 a landing on a felled grabber
  carries on. F21 net's mark read off the foes (no state), sand declared a count (objective at turn-end). F19 core
  HubOffer.forced + boardActions; unasked gift forced. Tests: core one-way-steps (2), hub.test (forced), counts.test (sand).
- Next: F20 rulesAt, tests-only findings, F2, docs, report.

## Done so far (3)
- F20: core Mechanic.rulesAt + rulesOf (rules-file reads it); line/debt rulesAt; debt rules word unasked and scaled Bailiff.
  The wiki's packBook (words lane) still reads m.rules: ask to words.
- New test file test/edges.test.ts (17 tests) + weigh.test (W05, W11) + counts (sand on screen) + landing/observe updated
  to the carry-on rule. Break runner scratch/fixer/mutate.py + breaks.py: all 29 breaks caught (F12, S21 after fixes).
- Next: promise 22 debt states (F5), F2 weighing, docs, report.

## Done so far (4)
- F5: promise 22's debt half in foes.test.ts (Bailiff standing, Winded every turn, empty energy).
- F2 measured (probes gifts.ts, weigh2.ts, decks.ts): the weighing's terms hold for t2 (shares Nerve .37, Luck .17,
  Speed .12, Air .08, Grip 0 on starter Act 1; bare debt < 1 health a fight). t2 drafts no spin and takes Ask Them; by
  Act 2 runs owe foes' bare debts. Spin deck: 77/98/94% left. Decision: weighing kept (not fudged); left open with ask
  T4-forks-lift and LN348 (T5 sizes gifts and Bailiff). Page 2.5 as-built note says so.
- Gate 10/10 pass (dirty tree). Core/map games/wiki tests pass; sim runlog-read timeout under load, passes alone.
- Docs: as-built notes at top, 3, 10, 11.2, 11.3, 12, 13.6, 17.

## Finish
- Soak 10/10, offer sweep passes. Report written: results/T4/r1/p0/fixer.md. Ask T4-wiki-rules-at filed to words.
- Late notes re-read: 51 rows, LN257..LN369, unchanged.
