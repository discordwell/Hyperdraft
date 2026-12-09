# T5 r1 p1: fixer

Stage T5 (probes) of `delve`, round 1. I fixed the nine findings the triage handed on (F1 to F9) at their causes, in
the gameplay lane (`yard-trunk-lanes/gameplay`, uncommitted, on `5af2e8b98` beside the triage's work). All twelve of the
triage's finding tests pass. I added seven tests for the parts of those findings its tests did not hold. I answered the
six T5 asks that were gameplay's paths, and filed three asks.

## The gate, part by part

The gate: "each fork has a named measure and direction; at most two forks stay open".

- **Each fork has a named measure and direction.** The triage did this. All nine forks in
  `yard/games/delve/bible/forks.json` keep T4's `measure` and `direction`, and each has a `settled` field with its arm
  and numbers. I changed no fork. Its report, `run/results/T5/r1/p1/triage.md`, has the table.
- **At most two forks stay open.** One stays open: `spike-bill`, kept as the variant `ring-and-a-half`
  (`yard/games/delve/variants/ring-and-a-half.ts`). `test/variants.test.ts` checks that at most two forks are open and
  that each open fork is a variant. It passes.

## The findings, fixed

| # | Cause | Fix | Where |
|---|---|---|---|
| F1 | An attack's hit words (`flags`) were read by the course but no module could word them, so an intent showed only "Spear 12x2". | A new contract member, `Mechanic.hitWords`. The course words reach, batter and rime. The attack's clause and an intent's short form put them in brackets after the number: "Spear 12x2 (reaches past your walls)". The hit part carries `flags`, so a screen can draw an icon. | core `mechanic.ts`, `ops/attack.ts`, `text/render.ts`, `parts.ts`; course `index.ts` |
| F2 | `boardActions` returned the forced lead before it added the hub. No board comes between the day-5 fight and the boss, or between acts. The board printed "name: price", but the action is typed "name (price)". | The hub is offered on every board day. It is also offered on the reward screen after every fight won, and the card choice stays open. So the ore from any fight can be spent before the next one. The board and reward lines print the action's own name, then the card's next face (`HubOffer.gives`). | core `run/days.ts`, `run/rewards.ts`, `observe.ts`; protocol `text.ts`, `names.ts` |
| F3 | Rule 121's elite windows were the first game's fixed days (2, 3 or 5). In a six-day act no lead arrives on day 5. A Hard elite due by day 5 fell on the midpoint's day, and the midpoint was dropped. | The elite days are drawn from the calendar's own lead days, so a twelve-day act rolls exactly as before. Hard's elite day is never later than the day before the midpoint's (`firstEliteBy`), and delve's economy now says 4. The "pushed off tomorrow" check read the same fixed days and now reads the calendar. | core `run/leads.ts`, `run/days.ts`; delve `content/index.ts` |
| F4 | The shy was judged after the Work. If the front wolf died in that same Work, the wolf behind was already the front when the shy was judged. | The light falls as it is built, before the cards to its right fire. | course `index.ts` `turnEnd` |
| F5 | The forge offered any card the course lays. Twelve kinds read no tier. The offer was named "Raise <card>", so Raise the Fold read "Raise Raise the Fold". | The forge offers a raise only when the card's words change a tier up. Offers are named "Forge X #N to metal" and carry the next face. One offer per card and tier stays, because copies at one tier are the same card between fights. | course `forge.ts` |
| F6 | `parseCommand` read only listed names and keys, and the list names one-card rows. `step` rejected a bad row with "illegal" and no reason. | A new `EndTurnPayloads.read` reads a typed name back to its payload. The course reads "Work: A on 1, B on 2" in any order, blocks from 1. `parseCommand` uses it when given the game, as the session and `play` now give it. `RejectReason.why` carries the module's `problem`, and the session prints it. | core `mechanic.ts`, `engine/step.ts`, `actions.ts`; protocol `names.ts`, `bin/play.ts`; players `session.ts`; course `row.ts`, `index.ts` |
| F7 | `observe` built `reach` from the hand without `faceOf`. | `reach` is empty with no face. The noise line no longer says "on the face". | course `index.ts`; noise `index.ts` |
| F8 | The board text held the first game's numbers and words. An `if` with an empty then-branch printed ", ;". | Must-follow lines name the lead's own day. A case that names no symbol has no hint (`caseHint`). "A relic" is promised only when the pack can give one. The elite tag is a game word, `Words.eliteLead`: the chassis keeps "red pencil", so the first game's text digest is unchanged, and delve's tag reads "elite". A game with no days off prints "Leads:". An empty then-branch reads "<else>, unless <cond>". | core `run/leads.ts`, `ops/if.ts`, `text/words.ts`, `observe.ts`; protocol `text.ts` |
| F9 | Width is the face's cost, which no screen shows with no energy pool. The pack's ore was on no screen. | A course card's words open with "Width N." The new `Mechanic.run.carried` puts "ore: 5 bluesilver" on the run line, beside the gold. | course `words.ts`, `data.ts`, `index.ts`; core `mechanic.ts`, `observe.ts`; protocol `text.ts` |

The mechanic's document (`docs/yard/delve/mechanic/synthesis.md`, the contract rows) now matches: when the shy happens,
the width in a card's words, the forge's offers and screens, `run.carried`, `hitWords` and `endTurn.read`.

Tests changed to the new behaviour:
- `course.test.ts`: the forge's names and offers, card words with width, and the Lampstone-and-Pail order. That test
  now has two cases: the Pail first, then the Lampstone, holds break S6.
- `pack.test.ts` and `noise.test.ts`.
- `packages/sim/test/contract/contract.test.ts`: the hub line.
- `packages/protocol/test/words.test.ts`: the optional word.

## Asks

Answered with `pnpm yard ask --answer` (their paths are gameplay's in `harness/run/lanes.ts`): T5-hub-days,
T5-must-follow, T5-board-words, T5-elite-day, T5-row-reason, T5-if-text.

Filed:
- `T5-client-forge` (graphics): draw the reward screen's hub, `RunView.carried`, `noDaysOff`, `gives`, and the hit
  part's `flags`.
- `T5-wiki-hint` (words): the wiki reads `caseHint` and `eliteLead`.
- `T5-contract-members` (harness): `X4-contract.md` names the new members and the run-layer changes.

## Decisions

- **The forge on the reward screen.** The alternative was a board before the boss and before each act's first fight,
  which needs a new screen or action. The reward screen follows every fight won, so it covers both gaps with no new
  screen. To overrule, drop the hub from `rewardActions`.
- **The elite tag is a game word.** The alternative was plain "elite" for every game. That changes the first game's
  text digest (about 40 lines a run). To overrule, set `eliteLead` in `CHASSIS_WORDS` to "elite" and record the digest
  again.
- **Hard's elite day is capped in core**, and delve's economy also says 4. The alternative was a content check that
  refuses an economy where both leads fall due on one day. To overrule, remove the `Math.min` in `firstEliteBy`.
- **Width opens every course card's words**, width 1 included. The alternative was to show it only on wider cards, or
  as the face's `cost`. Every face reads the card's words, so one change reaches every screen. To overrule, change
  `cardText` in `course/words.ts`.

## Verification

- The delve suite passes: 276 tests, 1 todo. `probes-findings.test.ts` passes all 20 of its tests. I checked each new
  test of mine with its fix turned off, and each failed.
- Core, protocol and players pass: 602 tests. Sim, content, wiki, discover, lint and loops: 2,992 tests passed,
  22 were skipped and 2 failed. Those two are the text digest and the contract's hub line. After the updates above I
  re-ran both files, and they pass. The first game's text digest is unchanged. `pnpm typecheck` and
  `tsc -p games/delve` pass.
- The client's suite fails 8 tests before any of them runs. Each fails to open `yard/loops/frames.jsonl`, a generated
  file this lane does not have. My changes did not cause these failures.

## Done, and open

Done:
- F1 to F9 are fixed at their causes. The triage's twelve tests and my seven pass.
- The six asks are answered and three new asks are filed.
- The mechanic's document's contract rows match the code.

Open, worst first:
1. **The forks' numbers predate these fixes.** F4 lets a light shy a foe more often, which favours `lamp-free` further.
   F5 stops the forge wasting ore on no-op raises, which makes ore worth more under `forge-cheaper`. Both changes favour
   the arms the triage picked. I did not re-run the job. A2 or the next fork job reads them on this tree.
2. **Not done here, all the triage's:** spike-bill (open as a variant), the broken promise LN20 (1) and LN23 (1), and
   O1 to O9.
3. **The `won-fight` fork's waiting arm still needs ask T4-won-fight.** T4-mend-enemy and T4-tier-word are open too.
   All three name gameplay paths.
4. **The client and the wiki do not draw the new fields yet** (asks T5-client-forge and T5-wiki-hint).
5. **A delve lead's text repeats its title** on the board ("The Woken Bear: The Woken Bear"). That is content for A1 or
   W1.
