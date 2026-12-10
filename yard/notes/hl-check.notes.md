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
