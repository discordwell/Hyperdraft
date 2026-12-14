# T4 r1 p0 unit-9-acts: notes

- Lane: yard-trunk-lanes/only-skating/gameplay. Paths: content/{act2,act3}.ts, test/acts.test.ts.
- Scratch: yard-trunk-lanes/only-skating/scratch/T4/r1/p0/unit-9-acts.
- Late notes read at start: LN257..LN361 (50 rows), none new.
- 18:50 Wrote content/act2.ts (builders, 9 foes, 14 fights, leads, act) and content/act3.ts (6 foes, 12 fights). tsc clean
  on my files. Lead ids underscore the page key (content ids hold no hyphen). Marks capitalised as act1's ("The Levy",
  "Stairs"). Act 2's boss pays a part on close, as act1's Pay Wagon. Boss growth: unrolled swings + a trait (as act1's wagon).
- CONTRACT DEFECT (known to pack/forks): keys.ts fight(k) = caseId(k) throws on hyphenated page keys. Local runs use a
  patched copy (scratch patch-keys.sh, redirect.mjs, vitest.config.ts).
- Not expressible in the contract: Oathless/Bailiffs "N harder per debt owed" (no core count of a module's count); the
  Cook's pot "22 if Grabbed" (no line word). Built at the sim's base numbers; asked in the result.
- The pack's cards need debt's SIGN_HERE_DEF (debtCheck "sign-here") now that the Oathless sign.
- Late notes re-read 18:50: 50 rows, none new.
- 19:05 test/acts.test.ts: 21 pass through the keys patch (data: asks by party, the break, marks, bosses' acts, growth;
  engine: each of the 15 parties planted once in its own fight on the pack's game). Known exception: a1-walker (the
  pack's Walking Cathedral seizes nothing). Debt-fight built Dues (per-debt growth by party): act3 header corrected, tests
  added (Oathless 22 -> 28 owing two; case Bailiffs +2 owing one).
- Gate in the lane with the patch: every check passes. Whole suite (no soak) with the patch: 387/391; the 4 failures are
  siblings' (Tier 0 incoming on Act 1 fights too, ride.test x2, hub.test load), none from my content.
- Names searched in scratch research copy: none hits a work but the common words Crawler and Patience.
- Late notes re-read 19:05: 50 rows, none new. No open ask to gameplay.
