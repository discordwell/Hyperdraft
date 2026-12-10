# Harness unit HK-A: the evidence

What the runs printed, kept for a reader. The report is `yard/notes/harness-HK-a.md`. Folders of the machine the runs
were made on are left out.

## 1. A fixture run, sent back (`harness/test/lanes-run/back.test.ts`)

`yard new` starts the game `probe` in a scratch repository (a bare remote, the four lanes, the runs folder inside it).
`advance` runs every stage in its lane. Each workflow is the real shape script in the stub runtime with stub agents;
the checks are the dry run's scripted registry. Written by the test with `YARD_BACK_REPORT=<file>`.

## yard new

    The player stands nowhere yet: players.go is registered but has never been read; this run will end complete, untuned unless it reads go first.
    the disk plan for probe:
        7.6 GiB  the pictures, 458 of them, held twice (the tree and the art store) (Four Dollars' art run: 4.06 GB for 458 finished pictures)
        3.8 GiB  the art run in 1 lane that holds it (the same run, checked out)
         273 MB  the kept builds, 3 of them (DESIGN 2.4's largest build)
          18 kB  four lanes' checkouts, sparse (measured: tracked bytes under yard, docs/yard)
        1.3 GiB  four lanes' modules (estimate)
          50 MB  sim output, the last two rounds of every job (estimate: 50 MB)
       12.9 GiB  in all, and the floor of 5.0 GiB above it
    probe's disk plan: 12.9 GiB and the floor of 5.0 GiB need 17.9 GiB; a made-up volume of 100.0 GiB has 100.0 GiB free
    run: yard/runs/probe/ (stops: 1, 2, 3; started 2026-12-07T00:00:00.000Z)
    written yard/games/probe/game.json
    written yard/games/probe/brief.md
    written yard/games/probe/tsconfig.json
    written yard/games/probe/content/index.ts
    written yard/games/probe/test/pack.test.ts
    intake: read as
      A mine toward a buried sun.
      LN1 · example, loose · Probe · a brief line, seen in: changes.tsv rows on its paths, which head the change list · "A lantern-lit mine where a miner digs toward a buried sun." → The game's theme is a miner digging toward a buried sun.
    intake: 1 rows in the ledger and late-notes.md; the message is in the inbox, outside git
    art lines added: 2 to .gitignore, 15 to .gitattributes
    test picture art-runs/yard-probe/lfs-test.png: staged as an LFS pointer (size 70); removed
    ok   the pack compiles: a stand-in
    ok   the pack plays in the text game: a stand-in
    T0's result: yard/runs/probe/results/T0/r1/p0.json
    committed: 420302f95ae7 on main (yard/games/probe, yard/runs/probe, .gitignore, .gitattributes)
    lanes: this machine has them; kept
    yard new: probe started. Next: pnpm yard advance --game probe

## Through the first stop

    T1 r1 p0 build (first): architect:architect, integrator:integrator, verifier:verifier
    T2 r1 p0 several (first): draft:draft-1, draft:draft-2, draft:draft-3, draft:draft-4, draft:draft-codex, judge:judge-rows, judge:judge-buildable, judge:judge-bold, synthesis:synthesis, referee:referee
    T6 r1 p0 several (first): draft:draft-1, draft:draft-2, draft:draft-codex, judge:judge-rows, judge:judge-buildable, judge:judge-bold, synthesis:synthesis, referee:referee
    T6 r1 p1 job (first)
    T3 r1 p0 several (first): draft:draft-1, draft:draft-2, draft:draft-3, draft:draft-4, draft:draft-codex, judge:judge-rows, judge:judge-buildable, judge:judge-bold, synthesis:synthesis, referee:referee
    T4 r1 p0 build (first): architect:architect, integrator:integrator, verifier:verifier
    T5 r1 p0 job (first)
    T5 r1 p1 play (first): player:player-model-a, player:player-model-b, player:player-model-c, player:player-model-d, player:player-first-timer-a, player:player-first-timer-b, triage:triage
    T7 r1 p0 build (first): architect:architect, integrator:integrator, verifier:verifier
    T7 r1 p1 look-fix (first): looker:looker-rules, looker:looker-screen, looker:looker-first-timer

## Intake

    Read as:
      The game should be the block-world sandbox itself, with figures built of cubes; the buried-sun tale goes.
      The mechanic stands: it plays as a decent roguelike.
      LN2 · instruction, kept · Probe · census content.block-world-census (pending T2) · "I thought this would be more of a block world. I expected the sandbox, less of you're underground chasing down the sun." → The theme and the look are redone as a block-world sandbox; the buried-sun tale goes.
      LN3 · verdict, kept · Probe · band balance.mechanic-stands (pending T3) · "It's like a decent roguelike." → The mechanic stands as it is.
    Written: 2 rows to the ledger and late-notes.md. The message is in the inbox, outside git.
    LN2 (instruction, kept) and LN3 (verdict, kept) bear on stages already done: T2, T6, T3. The earliest is T2. A done stage reads no new note, so these words reach nothing there unless the run goes back. On the owner's word, the session runs: pnpm yard back --game probe --to T2,T6,T3 --note LN2 --note LN3 (with --keep <stage> for a stage his words say stands; --dry first prints what it would do).

## yard back --dry

    Back to T2, T6 on the owner's words (LN2, LN3), keeping T3:
      T2  story, cast and world: again: round 2 replaces round 1 (done). A new round of the whole stage, drafted fresh; its brief holds his words, round 1's result as what is replaced, and what he did not fault.
      T6  style: again: round 2 replaces round 1 (done). A new round of the whole stage, drafted fresh; its brief holds his words, round 1's result as what is replaced, and what he did not fault.
      T3  mechanic: following, kept: round 2 builds on round 1 (done). Its last result is its base: it changes what follows from the change and keeps the rest; no drafts: its synthesis seat revises the standing synthesis and its critics read the revision; his words keep its result.
      T4  mechanic in text: following: round 2 builds on round 1 (done). Its last result is its base: it changes what follows from the change and keeps the rest.
      T5  probes: following: round 2 builds on round 1 (done). Its last result is its base: it changes what follows from the change and keeps the rest.
      T7  the slice: following: round 2 builds on round 1 (done). Its last result is its base: it changes what follows from the change and keeps the rest.
      T8  page: following: round 2 builds on round 1 (done). Its last result is its base: it changes what follows from the change and keeps the rest. Stop 1 is reached again.
      Not run yet, left as they are: A1, A2, A3, A4, A5, A6, A7, G1, G2, G3, G4, G5, W1, J1, J2, F1, F2, F3, F4, F5, F6, F7, F8. Their briefs carry his rows when they launch.
      Untouched: T0, T1.
    Launch order, as the graph's needs say: T2; then T6; then T3; then T4; then T5; then T7; then T8.
    Dry: nothing was written.

## yard back

    Back to T2, T6 on the owner's words (LN2, LN3), keeping T3:
      T2  story, cast and world: again: round 2 replaces round 1 (done). A new round of the whole stage, drafted fresh; its brief holds his words, round 1's result as what is replaced, and what he did not fault.
      T6  style: again: round 2 replaces round 1 (done). A new round of the whole stage, drafted fresh; its brief holds his words, round 1's result as what is replaced, and what he did not fault.
      T3  mechanic: following, kept: round 2 builds on round 1 (done). Its last result is its base: it changes what follows from the change and keeps the rest; no drafts: its synthesis seat revises the standing synthesis and its critics read the revision; his words keep its result.
      T4  mechanic in text: following: round 2 builds on round 1 (done). Its last result is its base: it changes what follows from the change and keeps the rest.
      T5  probes: following: round 2 builds on round 1 (done). Its last result is its base: it changes what follows from the change and keeps the rest.
      T7  the slice: following: round 2 builds on round 1 (done). Its last result is its base: it changes what follows from the change and keeps the rest.
      T8  page: following: round 2 builds on round 1 (done). Its last result is its base: it changes what follows from the change and keeps the rest. Stop 1 is reached again.
      Not run yet, left as they are: A1, A2, A3, A4, A5, A6, A7, G1, G2, G3, G4, G5, W1, J1, J2, F1, F2, F3, F4, F5, F6, F7, F8. Their briefs carry his rows when they launch.
      Untouched: T0, T1.
    Launch order, as the graph's needs say: T2; then T6; then T3; then T4; then T5; then T7; then T8.
    Sent back. Next: pnpm yard advance --game probe

Run again:

    Already sent back on these words (LN2, LN3) to T2, T6: nothing to do. Next: pnpm yard advance --game probe

## After yard back, to the first stop again

    T2 r2 p0 several (again): draft:draft-1, draft:draft-2, draft:draft-3, draft:draft-4, draft:draft-codex, judge:judge-rows, judge:judge-buildable, judge:judge-bold, synthesis:synthesis, referee:referee
    T6 r2 p0 several (again): draft:draft-1, draft:draft-2, draft:draft-codex, judge:judge-rows, judge:judge-buildable, judge:judge-bold, synthesis:synthesis, referee:referee
    T6 r2 p1 job (again)
    T3 r2 p0 several (following): synthesis:revise, referee:critic-rows, referee:critic-buildable, referee:critic-bold, referee:referee
    T4 r2 p0 build (following): architect:architect, integrator:integrator, verifier:verifier
    T5 r2 p0 job (following)
    T5 r2 p1 play (following): player:player-model-a, player:player-model-b, player:player-model-c, player:player-model-d, player:player-first-timer-a, player:player-first-timer-b, triage:triage
    T7 r2 p0 build (following): architect:architect, integrator:integrator, verifier:verifier
    T7 r2 p1 look-fix (following): looker:looker-rules, looker:looker-screen, looker:looker-first-timer

## The briefs

### T2 draft-1

    ## Sent back: this stage is done again
    
    The owner sent the run back to `T2` and `T6` with these words. They are why this round runs, and they outrank the last result:
    
    - `LN2`: "I thought this would be more of a block world. I expected the sandbox, less of you're underground chasing down the sun." Read as: The theme and the look are redone as a block-world sandbox; the buried-sun tale goes.
    - `LN3`: "It's like a decent roguelike." Read as: The mechanic stands as it is.
    
    What this round replaces: this stage's last result, `run/results/T2/r1/`, and what it merged, which the trunk holds now. Read it before you start: it is what is being replaced, not your base.
    
    What he did not fault:
    - the intro's length
    - the result of `T3` (mechanic): his words keep it, and it only follows.
    - whatever in the last result his words do not name. Carry it over where the change allows, and say in your report what you carried, what you dropped, and why.
    
    This is a new round of the whole stage, drafted fresh from his words, not a revision of the last one. The stages after it go round once it is done, each from its own last result, on what you change here.

### T3 revise

    ## Sent back: this stage follows
    
    The owner sent the run back to `T2` and `T6` with these words, and this stage is after them, so it goes round again on what changed:
    
    - `LN2`: "I thought this would be more of a block world. I expected the sandbox, less of you're underground chasing down the sun." Read as: The theme and the look are redone as a block-world sandbox; the buried-sun tale goes.
    - `LN3`: "It's like a decent roguelike." Read as: The mechanic stands as it is.
    
    What changed before it:
    - `T2` (story, cast and world), done again: its last result was `run/results/T2/r1/`; its new one is `run/results/T2/r2/`.
    - `T6` (style), done again: its last result was `run/results/T6/r1/`; its new one is `run/results/T6/r2/`.
    
    Your last result stands as your base: `run/results/T3/r1/`, and what it merged, which the trunk holds. Change what follows from the change, keep everything else, say in your report what you kept and why, and show your gate again: this round is gated as any round is.
    
    The owner's words keep this stage's result: it stands. Change only what the change before it forces, and name each change and what forced it.
    
    No drafts are drawn: the synthesis seat revises the standing synthesis, and the critics and the referee read the revision.

### T3 critic-rows

    ## Sent back: this stage follows
    
    The owner sent the run back to `T2` and `T6` with these words, and this stage is after them, so it goes round again on what changed:
    
    - `LN2`: "I thought this would be more of a block world. I expected the sandbox, less of you're underground chasing down the sun." Read as: The theme and the look are redone as a block-world sandbox; the buried-sun tale goes.
    - `LN3`: "It's like a decent roguelike." Read as: The mechanic stands as it is.
    
    What changed before it:
    - `T2` (story, cast and world), done again: its last result was `run/results/T2/r1/`; its new one is `run/results/T2/r2/`.
    - `T6` (style), done again: its last result was `run/results/T6/r1/`; its new one is `run/results/T6/r2/`.
    
    Your last result stands as your base: `run/results/T3/r1/`, and what it merged, which the trunk holds. Change what follows from the change, keep everything else, say in your report what you kept and why, and show your gate again: this round is gated as any round is.
    
    The owner's words keep this stage's result: it stands. Change only what the change before it forces, and name each change and what forced it.
    
    No drafts are drawn: the synthesis seat revises the standing synthesis, and the critics and the referee read the revision.

### T7 architect

    ## Sent back: this stage follows
    
    The owner sent the run back to `T2` and `T6` with these words, and this stage is after them, so it goes round again on what changed:
    
    - `LN2`: "I thought this would be more of a block world. I expected the sandbox, less of you're underground chasing down the sun." Read as: The theme and the look are redone as a block-world sandbox; the buried-sun tale goes.
    - `LN3`: "It's like a decent roguelike." Read as: The mechanic stands as it is.
    
    What changed before it:
    - `T2` (story, cast and world), done again: its last result was `run/results/T2/r1/`; its new one is `run/results/T2/r2/`.
    - `T6` (style), done again: its last result was `run/results/T6/r1/`; its new one is `run/results/T6/r2/`.
    - `T3` (mechanic), following: its last result was `run/results/T3/r1/`; its new one is `run/results/T3/r2/`.
    - `T4` (mechanic in text), following: its last result was `run/results/T4/r1/`; its new one is `run/results/T4/r2/`.
    - `T5` (probes), following: its last result was `run/results/T5/r1/`; its new one is `run/results/T5/r2/`.
    
    Your last result stands as your base: `run/results/T7/r1/`, and what it merged, which the trunk holds. Change what follows from the change, keep everything else, say in your report what you kept and why, and show your gate again: this round is gated as any round is.

## A stage caught running

    Back to T5 on the owner's words (LN5):
      T5  probes: again: round 4 replaces round 3 (done). A new round of the whole stage; its brief holds his words, round 3's result as what is replaced, and what he did not fault.
      T7  the slice: following: round 4 builds on round 3 (running). Its last result is its base: it changes what follows from the change and keeps the rest. It was running: its result is not read (stop its workflow wf_held-T7 if this session launched it).
      T8  page: following: round 4 builds on round 2 (pending). Its last result is its base: it changes what follows from the change and keeps the rest. Stop 1 is reached again.
      Not run yet, left as they are: A1, A2, A3, A4, A5, A6, A7, G1, G2, G3, G4, G5, W1, J1, J2, F1, F2, F3, F4, F5, F6, F7, F8. Their briefs carry his rows when they launch.
      Untouched: T0, T1, T2, T6, T3, T4.
    Launch order, as the graph's needs say: T5; then T7; then T8.
      T7: what round 3 left in its lane is committed on its branch (f453381e298b), and round 4 starts from it.
    Sent back. Next: pnpm yard advance --game probe

## 2. The second game's run, on a scratch copy (never the live one)

The copy is of `yard/runs/delve/` at the trunk's 45dadb5fb, where the run waits at stop 1. LN48 is the row intake
wrote for the owner's words of BRIEF 5.25. `--repo` names a folder that is no repository, so no lane is touched.

    pnpm yard back --game delve --runs <copy> --repo <not a repository> --to T2,T6 --keep T3 --note LN48 --dry

    Back to T2, T6 on the owner's words (LN48), keeping T3:
      T2  story, cast and world: again: round 3 replaces round 2 (done). A new round of the whole stage, drafted fresh; its brief holds his words, round 2's result as what is replaced, and what he did not fault.
      T6  style: again: round 4 replaces round 3 (done). A new round of the whole stage, drafted fresh; its brief holds his words, round 3's result as what is replaced, and what he did not fault.
      T3  mechanic: following, kept: round 3 builds on round 2 (done). Its last result is its base: it changes what follows from the change and keeps the rest; no drafts: its synthesis seat revises the standing synthesis and its critics read the revision; his words keep its result.
      T4  mechanic in text: following: round 3 builds on round 2 (done). Its last result is its base: it changes what follows from the change and keeps the rest.
      T5  probes: following: round 6 builds on round 5 (done). Its last result is its base: it changes what follows from the change and keeps the rest.
      T7  the slice: following: round 8 builds on round 7 (done). Its last result is its base: it changes what follows from the change and keeps the rest.
      T8  page: following: round 2 builds on round 1 (done). Its last result is its base: it changes what follows from the change and keeps the rest. Stop 1 is reached again.
      Not run yet, left as they are: A1, A2, A3, A4, A5, A6, A7, G1, G2, G3, G4, G5, W1, J1, J2, F1, F2, F3, F4, F5, F6, F7, F8. Their briefs carry his rows when they launch.
      Untouched: T0, T1.
    Launch order, as the graph's needs say: T2; then T6; then T3; then T4; then T5; then T7; then T8.
    Dry: nothing was written.

Then the same without `--dry` on the copy, and the briefs the moved stages would get at their launch, generated from
the copy with the harness's real index and stage texts (`numbers restated` is `numbersIn` on the whole brief):

### T2 r3 p0 several (again): draft-1; seats draft-1, draft-2, draft-3, draft-4, draft-codex, judge-rows, judge-buildable, judge-bold, synthesis, referee; numbers restated: 0

    ## Sent back: this stage is done again
    
    The owner sent the run back to `T2` and `T6` with these words. They are why this round runs, and they outrank the last result:
    
    - `LN48`: "Also I kind of thought this would be more like Minecraft. Maybe we should have the characters look like the visual voxel style. I don't know what the best way to do that would be. You have to render them in Blender or something. It's like a decent roguelike. I just expected more Minecraft reference and less like, "Oh you're underground and chasing down the sun."" How they were read is the row's rule, in `run/late-notes.md`.
    
    What this round replaces: this stage's last result, `run/results/T2/r2/`, and what it merged, which the trunk holds now. Read it before you start: it is what is being replaced, not your base.
    
    What he did not fault:
    - the result of `T3` (mechanic): his words keep it, and it only follows.
    - whatever in the last result his words do not name. Carry it over where the change allows, and say in your report what you carried, what you dropped, and why.
    
    This is a new round of the whole stage, drafted fresh from his words, not a revision of the last one. The stages after it go round once it is done, each from its own last result, on what you change here.

    [task] ## The story, one draft

### T6 r4 p0 several (again): synthesis; seats draft-1, draft-2, draft-codex, judge-rows, judge-buildable, judge-bold, synthesis, referee; numbers restated: 0

    ## Sent back: this stage is done again
    
    The owner sent the run back to `T2` and `T6` with these words. They are why this round runs, and they outrank the last result:
    
    - `LN48`: "Also I kind of thought this would be more like Minecraft. Maybe we should have the characters look like the visual voxel style. I don't know what the best way to do that would be. You have to render them in Blender or something. It's like a decent roguelike. I just expected more Minecraft reference and less like, "Oh you're underground and chasing down the sun."" How they were read is the row's rule, in `run/late-notes.md`.
    
    What this round replaces: this stage's last result, `run/results/T6/r3/`, and what it merged, which the trunk holds now. Read it before you start: it is what is being replaced, not your base.
    
    What he did not fault:
    - the result of `T3` (mechanic): his words keep it, and it only follows.
    - whatever in the last result his words do not name. Carry it over where the change allows, and say in your report what you carried, what you dropped, and why.
    
    This is a new round of the whole stage, drafted fresh from his words, not a revision of the last one. The stages after it go round once it is done, each from its own last result, on what you change here.

    [task] ## The style, picked

### T3 r3 p0 several (following): revise; seats revise, critic-rows, critic-buildable, critic-bold, referee; numbers restated: 0

    ## Sent back: this stage follows
    
    The owner sent the run back to `T2` and `T6` with these words, and this stage is after them, so it goes round again on what changed:
    
    - `LN48`: "Also I kind of thought this would be more like Minecraft. Maybe we should have the characters look like the visual voxel style. I don't know what the best way to do that would be. You have to render them in Blender or something. It's like a decent roguelike. I just expected more Minecraft reference and less like, "Oh you're underground and chasing down the sun."" How they were read is the row's rule, in `run/late-notes.md`.
    
    What changed before it:
    - `T2` (story, cast and world), done again: its last result was `run/results/T2/r2/`; its new one is not written yet: this stage launches after it.
    - `T6` (style), done again: its last result was `run/results/T6/r3/`; its new one is not written yet: this stage launches after it.
    
    Your last result stands as your base: `run/results/T3/r2/`, and what it merged, which the trunk holds. Change what follows from the change, keep everything else, say in your report what you kept and why, and show your gate again: this round is gated as any round is.
    
    The owner's words keep this stage's result: it stands. Change only what the change before it forces, and name each change and what forced it.
    
    No drafts are drawn: the synthesis seat revises the standing synthesis, and the critics and the referee read the revision.

    [task] ## The mechanic, revised

### T3 r3 p0 several (following): critic-bold; seats revise, critic-rows, critic-buildable, critic-bold, referee; numbers restated: 0

    ## Sent back: this stage follows
    
    The owner sent the run back to `T2` and `T6` with these words, and this stage is after them, so it goes round again on what changed:
    
    - `LN48`: "Also I kind of thought this would be more like Minecraft. Maybe we should have the characters look like the visual voxel style. I don't know what the best way to do that would be. You have to render them in Blender or something. It's like a decent roguelike. I just expected more Minecraft reference and less like, "Oh you're underground and chasing down the sun."" How they were read is the row's rule, in `run/late-notes.md`.
    
    What changed before it:
    - `T2` (story, cast and world), done again: its last result was `run/results/T2/r2/`; its new one is not written yet: this stage launches after it.
    - `T6` (style), done again: its last result was `run/results/T6/r3/`; its new one is not written yet: this stage launches after it.
    
    Your last result stands as your base: `run/results/T3/r2/`, and what it merged, which the trunk holds. Change what follows from the change, keep everything else, say in your report what you kept and why, and show your gate again: this round is gated as any round is.
    
    The owner's words keep this stage's result: it stands. Change only what the change before it forces, and name each change and what forced it.
    
    No drafts are drawn: the synthesis seat revises the standing synthesis, and the critics and the referee read the revision.

    [task] ## The mechanic, judged

### T7 r8 p1 look-fix (following): looker-rules; seats looker-rules, looker-screen, looker-first-timer, fixer; numbers restated: 0

    ## Sent back: this stage follows
    
    The owner sent the run back to `T2` and `T6` with these words, and this stage is after them, so it goes round again on what changed:
    
    - `LN48`: "Also I kind of thought this would be more like Minecraft. Maybe we should have the characters look like the visual voxel style. I don't know what the best way to do that would be. You have to render them in Blender or something. It's like a decent roguelike. I just expected more Minecraft reference and less like, "Oh you're underground and chasing down the sun."" How they were read is the row's rule, in `run/late-notes.md`.
    
    What changed before it:
    - `T2` (story, cast and world), done again: its last result was `run/results/T2/r2/`; its new one is not written yet: this stage launches after it.
    - `T6` (style), done again: its last result was `run/results/T6/r3/`; its new one is not written yet: this stage launches after it.
    - `T3` (mechanic), following: its last result was `run/results/T3/r2/`; its new one is not written yet: this stage launches after it.
    - `T4` (mechanic in text), following: its last result was `run/results/T4/r2/`; its new one is not written yet: this stage launches after it.
    - `T5` (probes), following: its last result was `run/results/T5/r5/`; its new one is not written yet: this stage launches after it.
    
    Your last result stands as your base: `run/results/T7/r7/`, and what it merged, which the trunk holds. Change what follows from the change, keep everything else, say in your report what you kept and why, and show your gate again: this round is gated as any round is.

    [task] ## The slice

## 3. Intake of the owner's words, replayed on another copy

The message is BRIEF 5.25's words; the reading has two remarks (the block world on T2 and T6, kept; "a decent
roguelike" on T3, a verdict). Its ledger, carry file and inbox were copies too.

    Read as:
      The game should be the block-world sandbox itself, its figures and world built of cubes and rendered; the buried-sun tale goes.
      The mechanic stands: it plays as a decent roguelike.
      LN49 · instruction, kept · Delve · census content.block-world-census (pending T2) · "Also I kind of thought this would be more like Minecraft. Maybe we should have the characters look like the visual voxel style. [...] I just expected more Minecraft reference and less like, "Oh you're underground and chasing down the sun."" → The theme and the look are redone as a block-world sandbox of its own, with figures and world built of cubes and rendered; nothing that is Minecraft's own. Or: Or an example: "Maybe" is in the words. Read so, it is loose, built first as given, with no check.
      LN50 · verdict, kept · Delve · band balance.mechanic-stands (pending T3) · "It's like a decent roguelike." → The mechanic stands as it is.
    Written: 2 rows to the ledger and late-notes.md. The message is in the inbox, outside git.
    LN49 (instruction, kept) and LN50 (verdict, kept) bear on stages already done: T2, T6, T3. The earliest is T2. A done stage reads no new note, so these words reach nothing there unless the run goes back. On the owner's word, the session runs: pnpm yard back --game delve --to T2,T6,T3 --note LN49 --note LN50 (with --keep <stage> for a stage his words say stands; --dry first prints what it would do).
