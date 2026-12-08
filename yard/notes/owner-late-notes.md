# Late notes for the join run (appended by the maintainer while it runs)

These outrank the brief you were started with where the two differ.

## 2026-12-07, from the maintainer: the trunk moved, and its new screen checks found three client faults

While this run was going, three harness units landed on the branch yard-trunk
(now at 47025553, pushed): the run controller, the standing screen checks on
frame facts with a live resize sweep (a step of `pnpm gfx:input`), and the art
check. They touch `yard/harness/**`, `yard/loops/resize.ts`, `yard/tools/art/**`,
script lines and `harness/ledger/rows.json`. Read
`yard-trunk/yard/notes/harness-wave-2a.md`.

**For the merge stage (trunk:merge-b), before you finish:** merge
`origin/yard-trunk` into yard-join (the paths are disjoint from the retune's;
resolve script-line conflicts by keeping both), and get `pnpm game` green with
the harness steps in it. `yard ledger check` must still exit 0.

**For the client stage (trunk:client-b):** if the merge stage did not do the
merge above, do it first. Then fix these three faults the new screen checks
found on the trunk, each at its cause with the check going green
(`pnpm yard check --stage G4`, and the resize sweep inside `pnpm gfx:input`):

1. The owner (BRIEF 5.13): "it'd be nice to handle resizing much more
   gracefully because right now it just kind of awkwardly pops in." The card
   reward and Study still pop their cards' size in one frame at 1280 px wide (a
   reward option goes from 200x273 to 241x331; a Study card from 208x286 to
   170x233). The glide eases moved centres, not size steps. `screen.resize-sweep`
   fails on it; make sizes ease or scale continuously across that width.
2. On the case file (Act 3, day 11, every size) a lead's FOLLOW is disabled and
   the reason is only in its tooltip. The owner reads by eye and found the same
   class of thing before (a disabled control with no visible cause).
   `screen.pending-choice` fails on it: show the cause at rest in a few words or
   a symbol.
3. One fight page at 1024x768 shows 31 words at rest against the 30 the fight
   screen is held to (a topdeck choice with 9 cards uncovers a card name).
   `screen.words-at-rest-fight` fails on it.

**For the check stage (trunk:check-b):** confirm all three by eye at 1280 and
1024 wide, and that `pnpm yard check --stage G4` passes except `first-look`
(which waits on a reader stage and is expected to be untrusted).

## 2026-12-07 14:05, from the maintainer: the trunk moved again (now 10950ab5)

Six more harness units landed on `origin/yard-trunk` after your merge of
47025553: lanes and stage end, the stage shapes and briefs, `yard advance` in
lanes, intake and the stop page, proof tools, and one worker lock for the
machine. Read `yard-trunk/yard/notes/harness-wave-3a.md` and
`harness-wave-3b.md`. Three things in them touch your work:

1. **A real engine bug, fixed on the trunk** (`packages/core/src/engine/clone.ts`:
   `cloneState` shared `turnState.bothDead`, so `step` changed the state it was
   given and bot searches wrote into the real state; the client's undo is hit
   too). The fix moved one line of the trunk's trace. The joined game needs the
   same fix and its trace recorded again.
2. **The worker lock** (`packages/lock`): both pools and the loops' test steps
   now share the machine's slots, so two sessions' sims no longer stack. Keep
   it when you resolve `packages/sim/src/pool.ts`.
3. **A client fault for the graphics loop**, found by the new picture diff: on
   some fights a chip (the wave's tell chip, a status chip, the Block chip)
   lands 2 to 4 px off from one page load to the next (examples: greedy hard
   1056836 action 51; careless hard 1056192 action 135). Find the cause (a
   layout read before a font or a measure settles is the likely class) and fix
   it with a test; the picture diff (`loops/picture-diff.ts`) should then list
   no unsteady frame.

**Whichever stage reads this first** (client, check or fix): merge
`origin/yard-trunk` into yard-join before you finish, keep both sides of
script-line conflicts, record the trace again for both tunings, and leave
`pnpm game` green and `yard ledger check` at exit 0. If you are the check
stage and change no code, say so in your result and leave the merge to the fix
stage. Old frame records that the joined content refuses are recorded again
with `pnpm game:frames`, not patched.

## 2026-12-07 20:45, from the maintainer: the teeth's independent check is done (yard-core2 dbcf30b5, yard/notes/teeth-check.md)

Merge yard-core2's head (docs only since the 22981b76 you already hold). Then, on this branch, with tests, before the
build to play is made:

1. **Extra loose is no longer a step beyond loose on the spike.** A power card is played by the boss in 49% of the
   expert's loose runs and 46% of its extra-loose runs, because on extra loose the powers are uncommon and so the
   elite's take (three rares) never offers one. Ruling: on extra loose the take's first card is always one of the
   power cards (drawn from them, whatever their rarity) and the other two are rares as now. Measure power-by-the-boss
   on both tunings after it; extra loose must lead.
2. **Rule 100 promises the take for every elite case, and only Act 1's three have it.** Ruling: every elite case in
   every act gives the take. The elite-take test reads the elite cases from the content, not from a list of three.
3. **The text game shows the take as a bare "Choose a card:" and no card's rarity anywhere.** Name the take in the
   text game and show rarity there, since the model players read it.
4. **The client's asks from the teeth** (yard-core2's teeth notes list them: the loft's countdown and interest chip,
   the elite's lead and its take screen, rule 90's sentence for the scry branch) go into the client stage's list.
5. **Trunk moved again:** origin/yard-trunk now holds X1 (a game argument on every sim command, both loops and the
   wiki and players commands: `parseFlags` takes `--game`, and your `--tuning` goes beside it), Y1 (`yard new`), and
   the second game's scaffold under yard/games/delve and yard/runs/delve. Merge it before finishing; wave new's
   record (yard/notes/harness-wave-new.md, "For the join branch") names where the two meet. Do not edit
   yard/games/delve or yard/runs/delve.

Not for this branch (recorded so nobody starts them here): Regular is +12.3 over Hard on loose and needs the core
change of the teeth design's item 4b; no sim line ever Rests, so elite routes read 6 to 23 points too low.

## 2026-12-07 22:55, from the maintainer: art top-up 4 is in final/B (76 pictures), and the client must take it

The art set the client builds from (the main worktree's art-runs/yard-noir/final/B, frozen copy final/B-frozen-topup4)
changed. Full list and manifest fields: the main worktree's yard/notes/art-topup-4.notes.md and
yard/notes/art-topup-4-look.md. For the client stage:

1. The six unpainted cards now have pictures (airtight_case, dead_to_rights, method, on_the_payroll, rub_salt_in,
   throw_the_book): drop their stand-ins.
2. Own figures now exist: characters.runner and characters.debtor (no `shows` field any more, so DERIVED_ENEMY's two
   rows go), characters.hales_shadow (idle, attack1, attack2, hit, defeat; ART_OF hales_shadow -> hale goes),
   characters.benny_lusk (files char.benny_lusk.*; ART_OF benny_lusk -> benny goes), people.old_sandhog and
   people.trapped_sandhog (replacing DRAWN_AS_ENEMY and PAINTED_IN for them). The art coverage check must then pass
   with no key shown by another's painting.
3. characters.yard_bull and characters.sandhog have new canvas sizes: read canvas, baseline and anchor from the
   manifest, never from a constant.
4. The five district plates are repainted to the bottom edge; backgrounds['bg/district/narrows'].raining is now true.
5. New pose names exist and are NOT yours to wire: contact, guard, stagger, defeat (for two heavies), attack2 (Ashworth).
   The motion branch (yard-anim) teaches the stage those. Only make sure an unknown pose name in the manifest does not
   break the catalog or a test.
6. Story v2's panels, people and pieces are painted ahead of the story's build; the catalog must tolerate keys no
   content names yet.
Re-run the graphics loop's pictures after taking the set, and say which pictures changed and why.


## 2026-12-08 11:40, from the maintainer, for unit HA and the integrator: what the second game's style stage showed

The style stage (T6) has run its first round. Add these to HA's list, each with a test, or say which you leave:

1. **T6 has no job.** The stage's second part is a measuring job and `pnpm yard job T6` said "no job is defined for T6".
   The maintainer ran it from a spec: the art check on the kept style's finals against the style's own references,
   parts hue, vibrancy, busyness, written as JSON. Write `harness/jobs/T6.job.ts` so the job reads the game's kept
   style and references from its manifest. The spec used: {  "what": "the kept style's pictures measured against its references: hue, vibrancy, busyness",  "arms": 1,  "seeds": 31,  "interval": "none: 31 fixed pictures measured, not a sample of seeds",  "chunks": [   {    "id": "style"   }  ],  "cmd": [   "pnpm",   "-s",   "yard",   "art",   "check",   "../art-runs/yard-delve/final/print",   "--game",   "delve",   "--refs",   "../docs/yard/delve/style/references.json",   "--parts",   "hue,vibrancy,busyness",   "--workers",   "{workers}",   "--json",   "{out}"  ],  "chunkThreadSeconds": 60,  "workers": 2,  "wallBudget": 600 }
   A job that measures fixed pictures had to claim "seeds: 31" to pass the spec's parser: let a spec say it measures
   a fixed set.
2. **The references to record are the style stage's.** Its synthesis wrote `docs/yard/delve/style/references.json`
   (in the graphics lane, uncommitted until the stage ends; ask T6-refs), the picked direction's own 23 pictures. That
   file, not T1's 43 measured references, is what `tools/art/check/references/delve.json` records once the stage has
   merged. Until then keep T1's as you built it, and make the re-record one command.
3. **An open ask to a lane blocks that lane's next stage end.** T6 was refused on `T1-art-poses`, an ask to graphics
   from two stages earlier that no stage owned: the art check's `wantedFromContent` wants one picture an enemy where a
   game needs idle, attack and hit. Answer that ask in the art check (your paths), and make `advance` say at launch
   which open asks a stage must close, so a stage is not surprised at its end.
4. **Judgment seats on the strongest model** (ledger L139; both referees named it): `harness/brief/cast.ts` gives
   STRONGEST to the premise attack alone. Give it to the judge, synthesis and referee seats of T2, T6 and T3.
5. **The art check passed a batch it only partly read** (T6's referee, finding F1; its report is
   yard/runs/delve/results/T6/r1/p0/referee.md in the trunk's checkout, yard-trunk). Find it there, fix it, plant it.
6. `pnpm art:finals` reads only the first game's catalog, so the style stage stood in a copy script (keep.py). Say what
   M2 left for finals to read a game's tables, and do it if it is small.


## For wave 4b's integrator (2026-12-08, the maintainer)

HA did not wait for you. Its files were committed on this branch as efde838c (paths added by name; Q4a's files were
left alone) and pushed, because the second game's style gate needs them now. A follow-up unit, HA2, is being built
and checked on the branch yard-ha (cut from efde838c with the trunk merged in) and will be merged into yard-trunk
before you start. So:

1. Do not commit HA again and do not rerun its plants: yard-ha's checker does both. Integrate Q4a only.
2. When you merge origin/yard-trunk, it brings HA2 on top of efde838c. A conflict in a harness or art-check path
   takes the trunk's side.
3. The six items above this section are HA2's, not yours.
