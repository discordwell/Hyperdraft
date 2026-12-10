# HR-C, the runner: progress notes

Branch `yard-hr-c`, cut from the trunk at 1ef5f9e4e. Scratch: `yard-hr-scratch/c/` (outside every checkout).

## Items, in order

1. A job the session is told of: one command that waits for a game's running job.
2. `mechanic.scales` reads each statement against the card's data.
3. The balance read: a dozen short lines first, the rest behind; a tie says it was cut.
4. L26: bind to what holds it, or say it is told.
5. The waiting checks, nearest stage first.
6. `yard note` defaults in a report's commands; `yard back` refusing a maintainer's note.

## Log

- Read worker.md, poteto-mode SKILL.md, harness-HP.md, harness-HP-check.md. Open asks to the harness are the core's,
  protocol's, discover's, sim's and lock's (none in this unit's files): left to HR-A and HR-B.
- Item 1 done (420826e1a): `pnpm yard wait --game <id>` (harness/cmd/wait.ts); the start line, the launch's `then` and
  each later advance name it; the yard skill's row says to run it in the background. Tests: harness/test/job-wait.test.ts
  (6), the dry run's job-launch.test.ts. Read on the live runs (read only): "no job of beast is running".
- Item 2: new gate `mechanic.scales-said` (T4), not a change to `mechanic.scales`: the second game's own
  games/delve/test/scales.test.ts pins `mechanic.scales` passing its module, and every game's tests run in every lane's
  `pnpm game`, so a fail there would refuse every stage end. The statement is read against each card's words (cardText at
  every tier) by the plan's `scalesSaid` (harness Plan type, mine); core's Mechanic type is not this unit's. Set aside: a
  per-operation table (a second statement by the same hand, agreeing by construction) and reading from play (needs hit
  attribution and count readers per module). Three plants (missed, other-count, stray). On the trunk's delve (read only,
  scratch/c/scales/delve.ts): as built with no words, fail unsaid; with words read off its cards, pass; S01, S03, S04,
  S05 each fail; mechanic.scales passes all of them.
- Found and fixed on the way: `yard note --held check:<new check>` refused to write the row the new check names (the
  registry refuses a check until its row exists). holderRefusal now writes the row a check waits for alone; test in
  harness/intake/test/bind.test.ts, red at the base's apply.ts, green after.
- Item 3: the balance read opens on `balanceGlance` (at most 12 short lines; harness/stop/balance.ts), the rest under
  "---- The rest, run by run ----" in the command and folded on the stop page. Ties said by `cut`/`cutWords` in every cut
  list. The three phrases rewritten; "A reading, not a gate" and "the harness's" gone from the owner's text. On his five
  recorded runs of the second game (read only, --from the owner's runlogs): first screen 9 lines, 149 words (552 words
  were printed at once before); "and Struck Lode as often" in the rest. Tests: harness/stop/test/balance-glance.test.ts,
  balance.test.ts updated. The skill's "He says he played" row gives him the first screen.
- Item 4: L26 told while it waits on the band `stack.second-use` (pending harness), carried to T3, T4 and A1, by
  `pnpm yard note --bind L26 --held "pending:harness | then:check:band:stack.second-use | told:..." --carry T3,T4,A1` on a
  scratch run. engine.promise-examples holds a row of its own now, L52-examples (L52's quote, by the note tool). The
  beast's T4 brief from a scratch copy of its run says L26 "told until the check stack.second-use is built".
  Why told: no check reads that a second use of a game's deck manipulation adds to the first; a module's manipulation
  is the module's data, and the lab band that measures twice against once is not built.
- Item 5: L141 and L142 bound to the core's default (packages/core/src/engine/scry.ts, rules 86 and 87), each with its
  example in packages/core/test/scry.test.ts (the owner's own "scry 3, keep two, scry 3 again shows five cards"), by
  `pnpm yard note --bind`. Their checks (engine.one-panel-choice, engine.scry-property) would read core behaviour that is
  the same for every game, which the core's tests already hold in every `pnpm game`.
- Item 6: `yard note` has no default `--by` (it was "owner"): a note with none is refused and printed back whole with
  `--by maintainer` (harness/cmd/note.ts byRefusal). `yard back` on no note of the owner's names his notes placed at the
  stages it was asked to move, with the command, or intake when none (harness/cmd/back.ts notHisWords). go.ts's printed
  note line says `--by owner`. Tests red at the base, green after: bind.test.ts, back.test.ts. Callers in tests given
  `--by` (late-notes, runner, lanes-run, filed-twice). Found on the way: bindRow left a told row's carry entry when it
  was bound to a default (L141, L142 above), which apply.test's stage binding refuses; it drops it now (test in
  bind.test.ts). On a scratch copy of the beast's run: both refusals read as meant.
- The beast's late notes (trunk, read only) hold HP's two maintainer's steps (T3 hard rooms, T7 scenes' readings) as
  "by: owner": for the report, not mine to change.
- Text digest at the head of item 5: the same text (digest exit 0). Trace gate running in the background.
- End runs so far: harness suite 397 passed (2:57 at 2 workers); briefs 84; story 50 (+1 skipped; a first run under a
  load of 144 failed one file's setup and passed alone); intake+stop 127; typecheck clean but games/delve/client and its
  test. The stop page folds an older build's unread runs too (page.ts). Report drafted: notes/harness-HR-c.md.
- End runs done: dry run 31 (936 s), trace identical (1,795 s), digest the same, pnpm game ok for four-dollars (446 s),
  stub (557 s), stub-map (448 s), lanes-run.test 6. The trunk had not moved. Report's runs table filled.
