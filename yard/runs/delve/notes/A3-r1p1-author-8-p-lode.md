# A3 r1 p1, author-8-p-lode (part P-lode)

- Start. Lane yard-trunk-lanes/gameplay; scratch yard-trunk-lanes/delve/scratch/A3/r1/p1/author-8-p-lode. Late notes read (LN1..LN168).
- My paths: content/pool/lode.ts, mechanics/course/ops/dig.ts, client/ops/dig.tsx, test/pool/lode.test.ts.
- Builds: the 15 lode cards; dig; faceAt, digAll, seamAdd, oreExtra, oreTwice; deep, onFace; ore beyond (LN167 R5).
- Decided (the ore's books, family dig): `c.dug` the seam's ore dug (Dowsing's too; paid; progress); `c.loose` loose ore (paid);
  `c.beyond` (oreBeyond) = loose ore + seam ore dug past what the seam held at the fight's start (Dowsing's, after the seam's own)
  + one more count per Mother Lode standing for each seam ore dug; `c.extra` Ore Cart's ore (paid by P-rules, counted by none).
  For P-counts: oreDug = min(c.dug, c.seam.start) + c.beyond; oreBeyond = c.beyond. dig.ts exports `oreDugOf(c)`, `oreBeyondOf(c)`.
- Mother Lode copies add (1 + k counts a seam ore; R3 copies add). Ore Cart copies add (n each).
- Needs from P-roads/integrator (work.ts, words.ts): the Work fires a digger's `onFace` ops after its dig (S31);
  words.ts line 270 says deep/onFace through dig.ts `digWords`. P-rules: close pays `c.extra`; text game's diggers read `canDig`.
- Built: dig.ts (5 ops, take/books, canDig, digWords, faceOps), lode.ts (15 cards), client/ops/dig.tsx (5 lines), lode.test.ts
  (34 tests; 33 pass, S31 waits on work.ts firing faceOps). tsc clean on my files (game and client).
- Breaks in others' tests from Burst's count/size (LN167 R5, cap 6): work.test.ts promise 22 ([3,3] -> 15s), scales.test.ts
  "22 course cards" (burst oreDug -> oreBeyond), course.test.ts:1292 Burst words, client rendered.test.tsx F4 (dug 3 -> needs beyond).
- Probe (scratch probe.ts; strong player, meadow's first fight, 30 seeds, Hard): Burst alone never laid (count 0: arranged);
  +Mother Lode 8/8 laid, Burst 354 dealt; +Dowsing 33/28 laid, Burst 917; +Shake Loose 45/39, Burst 1284 (picks ~nothing);
  +Struck Lode 30/26, lode 611 burst 311; Follow alone 2 of 30 fights. Later decks failed: P-keepsakes mid-edit (module missing).
- Wired keepsake points `dig` (Pick Strap) and `digs` (Keld's Stamp) in dig.ts; the Work's rules carry no `held` yet
  (types.ts WorkRules is the contract's): dig.ts `heldBy` reads it when the integrator adds it. 4 tests.
- Probe 2 (30 first fights each): Mother Lode alone 24/30 won (laid 8; no Burst reads it), Ore Cart alone 24/30, Shake
  Loose alone 26/30 (laid 112: an ore source), Dowsing alone 29/30; bare 30/30. Leaf share 0 for Cart/Mother: never laid,
  Burst+Mother route dead (Burst 0). Cause: oreTwice's worth cannot see the deck (Reading holds none) -> needs a
  deck-aware lode term in value.ts (as TEMPER_TERM). Kept DIG_SHARE 0.5, BURSTS_AHEAD 2.
- Follow the Vein laid 1-4 of 30 in every deck tried: weak (theory in the report).
- Contract test: my 15 cards match their skeletons; no stub left on them.
- 10:3x Changed the books: Hammer and Gad's ore and a dig along Follow the Vein count all as beyond (synthesis 10.1 lists
  Gad; Follow retuned from its cause). oreDugOf = dug + loose (P-counts imports it; their test holds 7 for dug 6 loose 1).
  Mother Lode's worth is 0; its price and the count's are dig.ts `lodeTerm` (deck-aware via burstShare).
- Probe-term (scratch probe-term.ts, the strong player's leaf + lodeTerm, meadow first fight, 30 seeds): weight 0: Mother
  never laid, Burst+Mother dead; 0.25: Mother alone never laid (30/30 won), Burst+Mother 20/20 laid, Burst+Follow 19/22,
  Burst+Gad 21/24, all won; weight 1: 2-5 of 30 lost. Recommend LEAF.lodeTerm 0.25, outside the mend's cap.
- JOINS FOR P-ROADS / THE INTEGRATOR (each one line):
  1. work.ts fire(): after `dig(...)`, fire `faceOps(s.data)` as the card's ops (S31; test/pool/lode.test.ts S31 waits on it).
  2. words.ts courseText: the dig sentence is dig.ts `digWords(data, data.digs * digAt(t, tier), digCondition(t), (o) => opText(o, tier, t, say))`
     (Auger says any metal; Plug Drill's onFace said).
  3. value.ts courseValue: `stands`-free add `leaf.lodeTerm * lodeTerm(c, t, data, b, drawShare(es, c, t, (cd) => cd.ops.some((o) => o.op === "hitPer" && o.count === "oreBeyond")), horizon)` with LEAF.lodeTerm 0.25.
  4. types.ts WorkRules gains `held?: readonly string[]` and data.ts/index.ts fill it from es.run.relics (dig.ts `heldBy` reads it: Pick Strap, Keld's Stamp).
  5. index.ts/data.ts row view: a hand card digs by dig.ts `canDig(data, tier, t, metal, digsOf(card, data, held))`.
- Report written: run/results/A3/r1/p1/author-8-p-lode.md. Final: lode.test.ts 39 of 40 pass (S31 waits on join 1); tsc clean on my
  files. Late notes at the end: 144 rows, LN168 last, none new.
