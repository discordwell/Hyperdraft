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
