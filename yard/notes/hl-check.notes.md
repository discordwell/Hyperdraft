# HL check: running notes

The checker's running notes for harness unit HL (builders A on `yard-hl-a`, B on `yard-hl-b`). Continue from here.

## 2026-12-10

- Start. yard-hl-a at `808e45fea`, clean. Fetched: yard-hl-b at `5107d572b`, yard-trunk at `3e04ecb98`.
- Open asks to the harness on the live run (read from yard-trunk): beast T1-tools, T1-census-holders, T1-notice,
  T1-refs, T1-ln12-rows, T1-entries-check, T1-lane-deps, T1-lane-switch; delve T7-tip-on-open, T7-rest-walk,
  T7-wide-card-words, T7-names-card-size, T2-intro-pictures, T2-title-plant.
- Builder A answers seven of beast's (not T1-lane-switch by name; its lanes.ts fix covers it). Builder B answers
  delve's four T7 asks and T2-title-plant (`219b47dc9`). Neither built T2-intro-pictures.
- Merged origin/yard-hl-b (no conflict; DESIGN.md and targets.ts both sides read: A adds 6.9 and a LIMITS row, B the
  cold read's paragraph; the trunk was already in B). pnpm typecheck: 31 projects clean.
- Item 1 (T1 check): beast's research copied from the words lane (same as this branch's): pass, 9 files, 1378 blocks,
  1438 citations, 41 refs, 243 pictures. Breaks: an untagged bullet in a tagged list fails (untagged); a sentence after
  a bullet's tag fails (untagged tail); a sentence inside a bullet before its tag passes (the rule: a tag covers what
  comes before it in its block; the verifier's count holds it); format R999 fails (unresolved); 39 refs fails, 40
  passes; an address in genre's References table fails. Delve: fails, 1065 listed: its 52 untagged are the same 52
  its own tools/tags.py lists (the research's); 92 tails and 921 addresses are rules delve's T1 did not hold. Nothing
  gates delve's T1 again.
- Item 2 (names, entries): scratch repo with a beast bible. Jimmy Donaldson (format-1), Beast Games (format-12),
  Beastland, Feastables in a TS literal fail; the Beast passes; a comment is not read. SCP-096 unsettled, SCP-9999 not
  in the file, SCP-087-B not in the file fail; SCP-2052, SCP-169 pass. DEFECT: "SCP 096" and "SCP–096" passed.
  Fixed `2884fe1b6` (entries.py separator), test red then green. First game, delve: not asked (no list, no entries
  file); stub: no docs folder.
- Item 4 (references): referencesFor("beast") 41 refs, 12.5%; a scratch batch (4 pictures, PIL) fails hue against
  beast's, passes against four-dollars'. beast.json moved aside: the gate fails "the game has no references recorded
  (references: yard/tools/art/check/references/beast.json ...)", a part that read nothing has not passed; the CLI the
  same. Put back, git clean.
- Item 5 (lanes): scratch clone (hardlinked objects, sparse yard + docs/yard), `stage lanes --make` made four lanes,
  each installed (lock copy same, shell's node_modules present). DEFECT: shell's node_modules removed in the harness
  lane, `--install` said "kept" while tsc -p packages/shell failed on vite/client. Fixed (packagesStale reads each
  importer with dependencies); test red then green; the scratch lane repaired, tsc passes, a second run keeps all.
  Live lanes read: none stale.
- Suites at the merged head (before the checker's fixes): harness 310, briefs 74, intake 75, screen 185, story 47 (1
  skipped), stage 51, lanes-run 24, dryrun 28, machine 42, play-server 30, shell 294; all pass.
- Item 3 (ledger), scratch: the trunk's runs/beast and runs/delve copied, the ledger copied into a scratch harness view
  (symlinks, its own rows.json; `ledger check --harness`), carry.json copied; note's --runs, --ledger, --carry-file.
  Builder A's nine bind commands: all exit 0; LN6, LN9, LN10 (the three pending on T1) and LN8, LN11 rebound; a second
  and third run change no file (journal, intake.jsonl, late notes, ledger, carry byte for byte). ledger check: stuck
  list LN1, LN2, LN3 (delve) only.
  New notes: LN15 (brief, --carry T3,A3) is in T3's briefs' "Lines this stage carries" (yard brief T3 --harness), and
  carries() with the scratch carry gives T3, A3 only; LN16 (check:research.names) joins research.names's rows
  (LN12-send-up, LN16), held as gate. DEFECT: a holder that parsed but the ledger refused (no such check, a gate on a
  loose row, pending on T3 for a check) appended the note to late-notes.md, then exit 2: a note with no row, and the
  corrected command writes it again. Fixed `5e8a0ba92` (holderRefusal before appendLateNote), test red then green; on
  the scratch run each refusal says "nothing was written" and no LN is added.
  Delve's LN1 to LN3: delve T3 r1's referee table marks each answered (referee.md lines 83-85). Bound on scratch as
  judges: ledger check then lists nothing waiting on a game's stage. Proposed commands go in the report.
  T1-notice: `yard ask --owner` on scratch: to owner, no default; run twice, one row.
- B's line for the checker (screen.text-size with Names on): not built here; a facts-walker feature, not a small fix.
  names.spec holds the floor wherever gfx:input runs (the head jobs at J1, F4, F6; G4's brief).
- Item 8 started in the background (text digest head and trunk archive, trace gate, wiki both, pnpm game).
- Item 7, the first game (no model change to its route): its calibration lines at the trunk (archive) and the head:
  the same owner's line, workshop words and 88-word speech and four known-good lines; the head adds the clipped line
  "Ida gave. Key Dot's. Room landlady." (run key c241100c1a162df3 to ae8314881300c56d, so it is calibrated once more).
  Model readers on a scratch root (the scratch words lane, --panel 3 --sample 1, 24 calibration calls + 3): seated
  claude-opus, codex, claude-sonnet, none replaced; each failed the clipped line as "nobody says it this way" and
  passed every known-good line, as the old plants. Seating: the pool's first three, as before.
- Delve's client tests (games/delve/client/vitest.config.ts, run by delve's pnpm gfx) at the merged head: 7 files,
  268 tests pass, so the shell's changes break none of delve's client tests.
- Reports drafted: harness-HL.md (asks, commands) and harness-HL-check.md (items 1 to 5 written; 6 to 8 to fill).
- Item 7, the rule: a scripted reader honest on every line but the clipped one (it says a person would say it) is
  not seated by wordsStage on the first game's route: "passed the plant the clipped line ... (it said a person would
  say it ...)", and the three honest ones are (scratch clip-deaf.ts, no model call). The CLI's --scripted pool
  replaces its lenient and harsh readers as it should.
- Item 8: the head's text digest, 101 lines in 11.5 min (no item skipped).
- Item 8 so far: text digest at the head and at the trunk (git archive of origin/yard-trunk 3e04ecb98, installed
  offline): 101 and 101 lines, 0 differ (head 11.5 min, trunk 11.4 min, two shards each). Trace gate at the head: 101
  played, 0 differ (15 min, two shards). Wiki built at both: 365 files each (360 pages, 28,438 links checked), diff -r
  empty. pnpm game --game four-dollars --workers 2 running.
- pnpm game --game four-dollars --workers 2 at d506e0e6c+: 37 of 38 ok; harness tests failed one, bin.test.ts "yard
  status ... current", because I committed notes while it ran (HEAD moved under the test). Run again alone: 310 of
  310. Final pnpm game to run again at the last head with no commit during it.
- Item 5: pnpm game --game stub --workers 2 in the scratch words lane: first run 10 of 34 steps failed in 12 s, every
  one a vite transform "Failed to load tsconfig ... yard-hk-b/yard/tsconfig.base.json": a stray tsconfig.json another
  agent left in the shared scratchpad root (its yard-hk-b worktree is gone), found by the upward search from the
  scratch lanes. Not the harness's. Shielded with my own tsconfig.json in hl/l5 (the other agent's file untouched).
  Run again: ok, 34 of 34 in 231 s (fast tests 4082).
- Item 6 (scratch graphics lane, port 4861, two workers; builds of stub, bench, delve with delve's finals copied from
  the live graphics lane): at the head tip-open (stub) 2 passed, wide-card bench and delve passed, names delve 5 and
  stub 5 passed. Breaks, each a scratch edit put back with git checkout:
  - tooltip arms on the enter: tip-open 2 failed.
  - rest at the last cue (no hold): probe at off rest 252-261 ms, walked 0 (as at the head, 260-267); light rest 776-778
    ms and the hero walked 325-503 px after, moving on 30 frames after rest; lively 778-782 ms, 321-494 px, 29-30
    frames. At the head: light 1273-1279 ms, lively 1252-1263 ms, nothing moved after rest. (off: one frame "moving"
    after rest at the head and broken alike, no figure moved.)
  - window half the face's width: wide-card on the bench failed; on delve it PASSED. Probe: delve's Mattock (192x121
    at 1024, 230x146 at 1440) 16 px at the head, 11 px broken, beside one-block faces 134/157 tall at 14-16 px; the
    spec only compared faces of the same height, so it read nothing on delve. DEFECT, fixed `9f463d264`: compare
    with one-block faces of any height, scaled by drawn height where the one-block face is taller. New spec: delve
    and bench pass at the head, both fail broken ("Mattock ... beside Read the Grain (96 by 134, 16.00 px) ...
    Expected >= 14.44").
  - three blocks (scratch bench: 4 slots, cost 2 three wide): Heavy 404x178 draws 16 px in a 390x66 box beside the
    one-block Strike's 16 px at 1024 and 1440; broken, 11 px in a 390x28 box; the spec fails broken, passes at head.
  - names at 0.62 em: names.spec on delve 5 failed (width's name on Drystone Wall 6.64 px at 1024 floor 8, 6.22 at
    1280 floor 7.5); smallest name 5.53 px at 1024, 6.64 at 1440. At the head: smallest on a card 9.16 px at 1024 (4
    faces write names after the glyph, at the text's size), 11 at 1440; anywhere 8.71 and 9; floor 8.
  - play server: a copied stub build "opens Stub", a copied delve build "opens The King Below"; a build with no
    save-format.json in a folder that names no game "opens Her Mark" (the first game's build names none, by design); a
    build naming a game the checkout lacks is refused, with a stack trace (a nit).
- Item 7, model readers (83 calls in all): delve's scratch lane (facts 52 frames, --panel 4): clipped "Night king.
  Ground sends. Things pull."; seated claude-opus, codex, claude-sonnet, claude-haiku, none replaced. The stub (31
  frames, --panel 3): "Shell's proof. Scaffold's pack. Drawn hero."; seated claude-opus, codex, claude-sonnet. With
  the first game's three: ten answers to the plant, every one "nobody says it this way"; none failed it for an
  unknown word. Reports filled (items 6 and 7).
- Final at dde79ef20 (no commit during): pnpm typecheck 31 clean; research tools 39; stage 52; lanes-run 24; shell
  294; delve client 268; pnpm game --game four-dollars --workers 2 ok, 38 of 38 in 235.5 s (harness 310, fast 4082).
  The trunk had not moved (fetch). Reports final.
