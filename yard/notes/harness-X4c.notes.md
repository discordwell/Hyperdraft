# X4c notes (the delve T4 asks closed in the contract)

Progress log, appended as work goes. Continue from the last entry.

- 2026-12-09 start. Branch yard-x4c at b1e835e66. No prior notes. Read worker.md, mechanic.ts, X4-contract.md,
  harness-X4.md, harness-X4b.notes.md, harness-X4b-check.md, the five asks (T4-tier-word, T4-mend-enemy, T4-won-fight,
  T4-fold-scaffold, T4-fold-client), the T4 r2 verifier and fixer reports.
- Base full text digest (first game, 2 workers) recording at a sparse scratch worktree of b1e835e66 (scratchpad
  x4c-base; out x4c-text-base.txt), to compare at the head. Trace gate: compare the head with the record
  (packages/sim/test/trace/digest.txt) at the end, in lock-free shards if the lock is full.
- Item 6 done (10f409ac6): openStudy ends the day when studyUpgrades is 0; studyActions lists upgrades only while left > 0.
  Two regression tests in packages/core/test/run/off-duty.test.ts, both failing at the base.
- Item 4 done: template engine.tsx and bench engine.tsx fold with statusTableOf(game); client Timeline takes
  TimelineOptions.statuses (layoutReplay's last param, foldOne's third), the store passes statusTableOf(deps.game).
  Tests: packages/shell/test/fold-statuses.test.ts (vi.mock of the scaffold content with a status "rise"),
  packages/client/test/shared/fold-statuses.test.ts (Timeline and Store). Each planted away: fails.
- Item 1 built: Mechanic.tierWord?(tier) => string; core mechTierWord; observe.ts TierMark {word, plus}, tierMark(game,
  def, tier) (junk: none; word where a module words tiers; else plus = tier - starterTier), cardLabel(face) and
  cardOnScreen(game, def, tier, uid); CardFaceView.tierMark (required; 5 hand-built test faces given it). Readers:
  protocol names.ts (lookup, take, buy, handName), narrate.ts, text.ts (cardTextKey, cardHead, window), players
  (turns, screen, summary), the client template's faceOf (title by word; else "+" marks, the last the frame's own).
  Delve: course.tierWord = tierName (one line). Fixture cairn words tiers rough/dressed/carved. Tests X4c 1 (4);
  planted absence of the word and of the starting tier each fail. Delve shown (scratch tools/delve-tiers.ts): hand
  "Pick (slate) #1", forge "Raise Mattock #3 to bluesilver (4 bluesilver ore)", narration "Mattock (bluesilver) is
  upgraded.". Rejected: a `label` string on the face (the shell frame needs the + apart), a per-card tierWord(game,
  card, tier) (Junk is the chassis's rule; a word names a tier, not a card), "bluesilver Pick" (the synthesis's own
  screen lines read "Pick (slate)").
- Item 5 done: wiki CardFacts gains name/upgradedName (core cardLabel at the starting tier and one up) and tiers (a
  module-worded card's words at every tier 0..top, each named by label); text/upgraded read from the starting tier;
  cost null with no energy pool. Card page: no Cost row and a Tiers list; cards index: no cost filter/sort; manual: no
  cost column. Text check: cardFaces (exported) reads every tier of a module-worded card. The first game's built wiki
  is byte-identical to the base's (365 files; scratch wiki-base vs wiki-head). Tests: wiki module-words.test.ts (4),
  plants of the text check and the cost each fail.
