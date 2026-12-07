# discover-verify: working notes (append-only)

The independent check of `@yard/discover`. The result is `notes/discover-verify.md`.

## 2026-12-07

- Read the tool (src, bin, tests), its notes and its noir report. Base: `yard-meta` 317ef965.
- Wrote `packages/content-probe` (a second generated game: a pair by enabling, a three-copy card, a trap, a dominant
  day off) and `bin/probe-truth.ts` (the plants measured without the tool), `bin/probe-check.ts`, `src/probe.ts`.
- Truth, seeds 1 and 2 (24 shuffles, 60 runs): lock pair beyond its two cards +11.9 / +12.8 HP, +9.4 / +9.7 damage a
  turn; the lock alone -9 / -10; trio x2 +3.7 / +6.5, x3 +15.1 / +14.7; trap -4.1 / -2.6 HP with +3.6 / +4.1 damage a
  turn; always Study against the reference's mix: leaving build +5.7 [2.5, 8.9] / +4.9 [1.4, 8.3], survival +1.7.
- Tool on probe 1, before any fix: lab mode found the lock pair, missed the trio, and flagged the lock "nobody should
  take it" in the same report. Whole-run mode found the lock and the day off, missed the trio, and flagged the trap
  as a pair with the energy card (by damage a turn).
- Two fixes, each with a test (`test/claims.test.ts`): `cardsNobodyTakes` leaves out the half of a held pair;
  `pairClaims` asks that a pair be worth having (together above zero, not below its better card alone).
- Noir checks by `test/verify/noir-claims.ts` (own loops, own seeds). Outputs in `packages/discover/out/verify/`
  (not committed; the numbers are in the report).
- Noir, each claim another way (own loops, fresh seeds): Spit spent text +6.4 [3.5, 9.4] (six cases), +12.6 (the
  report's four at its HP), +5.8 (wider beam); never upgrading -15.0 points [-22.2, -7.8] on 100 runs; best build
  +19.5 [12.7, 26.4] over the shell, above all 25 fresh reference builds; held through 25 acts it ends at 69.4 HP.
- Second noir run, seed 2, shell-level stages (27 min on 3 workers): Spit flagged again; loose_thread, haymaker and
  talk_him_down not; card values Spearman 0.63 with the builder's run, upgrades 0.31, relics 0.88.
- Planted seeds 7 to 10: all plants found. Ladders at 12, 24 and 48 fights an arm on planted 2 and probe 1.
- A third guard after the ladders: a card with a held upgrade finding is no longer "nobody should take it" (planted
  seeds 2 and 10). A pair claimed by the outcome must be worth more than its better card alone.
- A false pair left on probe 1 (a dead card with a plain card) is a habit of the turn-search pilot: gone with the
  rollout pilot. Reported as a limit, not fixed.
- Final acceptance chain: planted 1 to 6, probe 1 to 4, the two soak tests.
