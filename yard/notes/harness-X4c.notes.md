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
- Item 2 done: core op `mend` {amount: Amount, target: self | named} (ops.ts MendOp, ops/mend.ts, intent slot), verb
  healEnemy (engine/damage.ts; event hp cause "heal" on the enemy), PartView "mend" {amount landing (capped by missing
  HP), who, name}, zeroed; narration "<enemy> mends N, to H."; template chip (health glyph), wiki chip (heal), the
  first game's client partSymbol case (type-forced, one line). Fixture: Tender mends the dummy 5 (case "tend"). Tests
  X4c 2 (4): forecast on the intent (and noEffect at full HP), the turn's mend capped with its event and narration,
  self mend, T2's leaf worth less after a mend. Plants: execute gone -> 4 fail; part gone -> 1 fails.
  Delve: dew made real. The document (synthesis 12 + its sim.ts `stowe.mends: 12`, applied each foes' turn, unresized,
  unless dew) says what it is: Stowe's moves end with `unless(dew, mend self 12)` (foes.ts; appended, not prepended:
  forks.json's arm four-four-five sets Stowe's effect paths by index, and his parts read nothing of his health).
  kit.test's todo is now "promise 17: dew" [12, 0]. Delve tests 246 pass, no todo.
- Item 3 done: Mechanic.cleared {most, say(es, s)} (ClearedSay), CLEARED_MOST 3, runner runCleared (defining then risk,
  risk under L62, only while held < most; a say that brings no one is not counted); EncounterState.held (absent until
  a module holds a room; replaced whole). waves.ts checkCleared calls it once no written wave is left, before the room
  ends (victory, or the last wave again). The screen's ifCleared reads it through the engine's own kill path. Tests X4c
  3 (4): told arrival comes at once and the screen says so; nothing told / no say ends as before; the bound (most 2:
  held 1, 2, then won); L62. Plants: call gone -> 3 fail; bound gone -> 1 fails. Delve's won-fight arm: no switch in
  forks.json, so not wired; the report says the next stage's steps.
- Item 7 done: Words.pass/passed/ruleNumbers (chassis "win"/"won"/false; the first game's noirWords "pass"/"passed"/true;
  PROBE_WORDS "win"/"won"/false, a typed table). core clearedBy says `the <fight> is <passed>`; the text game's room
  lines (Not in the fight, Waiting to come in, Clear the room, The last of them are in, just in, the tell) cite a rule
  only under ruleNumbers. ChassisPart "window" when no card face scries (cached per content); the text game hides the
  Window line then. Tests X4c 7 (4): room lines, no window, a module value 1000 HP apart stays 1000 apart at an open
  leaf (the won target holds it), hub acts after walkBeat. Each planted away: fails. Two X4b expectations updated (the
  fixture's unused gains "window"; its cleared room is "won"). Delve: course.test and pack.test pinned the unused list
  exactly; now arrayContaining the three parts promise 2 names (two lines).
- Item 8 (gate) built: contract.check.ts newMemberFaults (tier word non-empty at every tier 0..top; cleared.most a whole
  number 1..CLEARED_MOST; every enemy's or Scene's mend names the actor (an enemy) or an enemy the game has), notFunctions
  covers tierWord and cleared.say, and the probe fells the room of every fight state it reaches on a copy (waves spent,
  tier normal) up to modules x CLEARED_MOST + 1 times, under the L62 guard. Gate tests (harness mechanic-contract.test.ts,
  6 new): pass with a bounded say; fail an empty tier word, an unbounded or zero or fractional or over-ceiling most, a
  bound that reads differently at run time (only the felling sees it), a risk say writing the defining state (L62), a
  mend naming an enemy the game lacks or no target. Each hold planted away: its test fails. Delve passes the gate.
- Item 3 refined: the say takes `heard` (the defining module's events of the turn end that cleared the room, so far;
  empty outside one). Found writing the next stage's steps: the room clears mid-Work, before the risk module's turnEnd
  hears that Work, so without it a dig on the winning turn could never be billed (the fork's whole point; the design's
  sim.ts counts the winning Work's noise before its win check). Test "the say hears the Work that cleared the room";
  planted to [] it fails.
- Full text digest at ccd50c7c1 (every code change but the say's `heard` and the gate) against the base b1e835e66: "the
  same text", 101 items in 1035.1 s on 2 workers (base recorded in 1060.2 s). Trace gate next, in two lock-free shards
  (the worker lock is 8 of 8 held), at 219012dbd.
- Trace gate at 219012dbd (the final engine code): `bin/trace.ts --workers 2`: 101 items, 0 differ, identical (877.3 s).
  Ledger check ok. Harness tests 179 pass; shell tests: one failure, pre-existing at the base (no-game.test.ts: "the
  title Her Mark" in packages/shell/src/stage/effects.ts:225); the first game's client tests: 597 pass, 8 fail at the
  head and the same 8 at the base, each for want of the generated loops/frames.jsonl (pnpm game:frames).
  Next: pnpm game at 2 workers.
- Merged origin/yard-trunk ec376b7d1 (harness HD, one tuning on screen; no engine file but core manifest.ts) at
  fb4ffc5a7. There: typecheck clean; shell tests 220 pass (the trunk fixed the title match); pnpm game --workers 2 ok in
  286.6 s, 38 steps (after `git lfs pull` of the three accepted screens the art check reads: the worktree held LFS
  pointers); T4 gate on delve pass (scratch runs); full text digest the same text as the base (952.1 s). Recording
  frames (pnpm game:frames --workers 2) to run the first game's client tests whole.
- pnpm game:frames --workers 2 ok in 2541.3 s (three rounds on a loaded machine); the first game's client tests then
  605 pass, 1 skipped (90 files). Done but the trunk's last fetch.
