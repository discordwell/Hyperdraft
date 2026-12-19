# A4 r2 p0 author-act-two: notes

- Start. Lane: the gameplay lane (from `pnpm yard stage where A4 --game delve`), branch yard/delve/A4 at f4e18c714, clean. Scratch: this seat's (from `pnpm yard stage scratch`).
- Late notes read: 228 rows, LN1..LN462. LN462 gives this seat: act two read once against the rows; the smith's road without 'worked' (LN449, LN445, LN450, LN451, LN456); the late offers (LN439, LN440, LN461). The preview function is author-act-three's (LN446, LN457): what my cards need of it goes in these notes.
- Reference player: `--bot t2 --policy games/delve/players/run-policy.json` (the fitted policy). Plain t2 with the sim's own table wins 0 of 16 Hard runs; with the fitted policy 4 of 24 (dev 0..23), 2.4 s a run.
- Base snapshot of the lane's yard tree (clean head f4e18c714) in my scratch (`base/yard`), for measures, so no other seat's half-written file reaches them.
- LN456's count, measured first: arms in the snapshot only (`temperBar` "every": every edge; "raised": an edge above stone, the old bar; `temperShape` "flat": per times k in place of rise(k); the card marks off under both new arms). 200 Hard runs each, Temper added, with drafting and with `--draft none`; beside the bare starter and the Drive Home and Raise the Fold firsts. Running (scratch `arms.sh`, `arms/summary.txt`).

## 22:50 the word "worked" is out of the code; the arms so far

- Done in the lane (not yet checkpointed): no `worked` op, field, count, keepsake point, keyword or glyph title. Temper,
  Edge on Edge and Bellows Chain count the edges (`counted`/`countedEdge`/`countedCard`, by `temperBar` "every" |
  "raised" | "place"); the Anvil `liftEdges` +2 to the edges to its right while it stands; Keld's Mark `tierKeep` +1 kept
  for every edge to its right; Keld's Heirloom `tierKeep` self +1 after each fire; Draw the Edge twice if the next is an
  edge (its tier dropped); Keld's Stamp: Picks fire a tier higher (point workStart) and dig no more, its face at that
  tier (`faceTiers`). Glyph "edge" titled "Edge". Two other meanings of "work" in player words went too: the keyword
  "Leaves its block" ("keeps working" -> "fires") and the keepsake offer's tooltip ("It works for the rest of the run").
- Unit fixture (test/helpers/fake-port.ts) moved from bar "worked" to "raised" (the same arithmetic, the old metal bar).
- Arms (200 dev seeds 0-199, Hard, reference player, Temper added at the start; take = drafting, none = no card after):
  starter 20.0%; + Drive Home 16.0%; + Fold 15.0%; card bar step 2 (A3's shipped) take 12.5%, none 2.0%;
  raised step 1 take 6.5% none 9.5%; raised step 2 take 21.5% none 36.0% (none beats take: the cruise LN297 named);
  every step 2 take 32.0%; every step 1 take 12.0%; flat steps 1 (1,2,3) every 2.0%, raised 2.5% (act-1 losses 151, 159:
  a weak Temper is laid as a trap by the player). Waiting: every2-none, every1-none, then every2flat (2,4,6) take/none.

## 23:25 the count chosen; checkpoint; the late offers built

- Count chosen (LN456): bar "every" (every edge to Temper's right, whatever its metal), steps flat 2 (2, 4, 6). Dev:
  every 2 rising (2, 6, 12) take 32.0% none 47.5% (losses by act 13/33/90, then 1/1/103: strong); every flat 2 take
  18.5% none 22.0% (27/58/78), beside the starter 20.0% (70/58/32). Raised 2 take 21.5% none 36.0% (84/20/53: hard
  first, then the forge's cruise LN297 named), so the edges raised at the forge keep the free feed metal had. Confirm
  seeds (200, Hard): every flat 2 take 17.5% (37/52/76); every 2 rising 29.0% (19/29/94). Dev and confirm agree.
- Late offers (LN439, LN440, LN461) built as given: core `Economy.offerTierByAct` (tier and below-share by act;
  rewards.ts `offerTier`, rares included, never below the found tier; fence.ts uses it with its own roll); delve
  economy tier = seam metal by act (2, 3, 4), below 5000 each, dated comment quoting LN440. Old saves: no card or
  relic dropped, and offers already rolled are kept in the save.
- Checkpoint c02839283 (60 files). Shared files carry other seats' edits as they stood (index.ts, keepsakes.ts,
  words.ts, skeleton.ts, ops/counts.ts, client course/table/turn/shape/index).
- What my cards need of act-three's preview function (LN446, LN457): nothing more than its one rule. Anvil's gain,
  the kept tiers (Mark, Heirloom), Stamp's workStart tier and Bellows Chain's extra fires all happen inside work(), so
  `preview` sees them; their hits go through the port's `hit`. Twice If and Times Per are in its later-fires list.
- Act two read once against the rows (content/act2/*): no row since LN438 names it; no "work" word in it but none
  that means the Work; its fights' numbers are A6's to tune (LN438). Nothing to change.
- Remaining "worked" in source are dated history comments, act-three's forecast.ts comment, and client/facts.tsx's
  "the worked example" (a capture's name, not shown). Reworded: examples/row.ts first-hand-shuffle title, seeds.ts and
  types.ts comments, forks.ts fork descriptions ("raised at the forge"), words.ts variable.
- Next: offer arms on the checkpointed tree (scratch `head/`): as given, old rule, act 1 kept at the found tier.

## 23:55 offers measured; Act 1 moved; Temper's opening being read

- Offer arms (bare starter, Hard, reference player, dev 0-199, on the checkpointed tree in scratch `head/`): old rule
  (approximated: Act 1 stone, Act 2 a quarter up, Act 3 half up) 18.0% (67/59/38); LN440 as given 34.5% (53/43/35);
  LN440 with Act 1 at stone 30.5% (67/43/29). Confirm: as given 41.5% (55/29/33); others running.
- Moved (LN461, LN438): Act 1's share below 5000 -> 10000 (content/index.ts, dated comment; test/late-offers.test.ts).
  Checkpoint 18b47970e. The late offers raise Hard wins a lot (18 -> 30.5); A6's to tune the later acts (LN438).
- Client tests (words, engine, fight, preview-is-the-fight) pass on the lane: 182 + 2 expected fails, 897 s.
- Temper's opening: on the head with offers as given, Temper whole 30.0% (26/37/77), fewer 26.5% (43/42/62), waits
  19.5% (47/58/56), the bare starter 34.5% (53/43/35). Running: Drive, Fold, Temper whole/fewer/waits with Act 1 kept.
- Ask A4-edge-mark (to graphics): the style packet's "a worked edge (a bluesilver blade)".

## 00:45 done; report written

- Confirm, offers (bare starter): old 26.5% (71/42/34), as given 41.5% (55/29/33), Act 1 kept 38.5% (71/24/28); paired
  old -> kept +12.0 [+6.9, +17.1] won; given -> kept Act-1 losses +8.0 [+4.2, +11.8]. run/changes.tsv: one row (the
  offers), shaped for balance.proposal-gate (target hard.beatable, rung reference, paired interval, power up, eases).
- Seeds on the lane's economy (dev): Drive 28.0% (72/40/32), Fold 27.5% (72/41/32), Temper whole 29.5% (26/40/75),
  fewer 27.0% (47/41/58), waits 18.0% (52/52/60). Kept "whole" (LN167 R1); the opening against LN438 is A6's.
- Confirm, Temper: A3's card bar 18.0% (81/42/41) vs every flat 2 17.5%: paired -0.5 [-7.4, +6.4]. No changes.tsv row
  for Temper (a design LN456 set, its wins unmoved).
- Tests fixed after the shipped flat steps and the Stamp's tier: course.test, probes-r10, pool/lode, fake-port fixture
  (rising 1, 3, 6). room-waves: 180 s a arm (the run goes 12 fights, not 10); its planted break fails before my
  checkpoints too. Checkpoints bf5e7ce51, 38f207b74.
