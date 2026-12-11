# T4 r1 p0 unit-8-docs: the mechanic document as built

The lane is `yard-trunk-lanes/harness`. My one path is `docs/yard/beast/mechanic/synthesis.md`. Nothing is committed:
the integrator commits.

## What changed

Five "As built (T4)" notes, each a blockquote at the head of its section. The diff adds lines only. No number, rule,
promise or table row was changed.

| Section | The note says |
|---|---|
| 2.1 | One sentence. No card can be aimed at a thing at its nerve (core's `aimable`), so after the card that brings it there, only noise, the scarecrow, Day One Hundred and Everybody Back In drive it further past. The simulation let a card aim at it. |
| 11 | Where the section and `mechanics/types.ts` and `pen/cards.ts` differ, the files hold. A scare and a Loud number are the pen's own events. The pen lowers nerve through `loseHp` and keeps panic in `PenState.past` (LN36). `aimed` leads, and the four target readers carry `target: chosen`. `loud` is last. Hype and Hiding are pen state, and the probe's statuses are Shaken and Riled. The press reads three trophies as `PressRules`, and the module reads the rest at named points. Never Seen Anything Like It reads `frightByStatuses`. The Hall Monitor shuts and the guard cuts. Smaller items: `power` is now `megaphone` and `chain`, the press's eight events, `writes` names the hand, `endTurn.name` uses 2.4's words, and `endTurnPlan` keeps `about`. The harness has closed every ask in 11.4 except `T3-map-rules`. Graphics' three asks stay open. |
| 12 | Fright and noise go through `loseHp`, not `damage`. Core still gains nothing for them. |
| 19.1 | The asks are answered. The port is built on core's own verbs, so no stand-in is needed. The pure press stays on `PressPort`, with a fake room for its tests. The contract files were written first. |
| 20 | The plan is `yard/games/beast/bible/plan.ts`, and the file holds where the table differs. It adds `scalesSaid`. On the statuses row: the probe pack has Shaken and Riled, Hype and Hiding are pen counts, a held thing loses its move by `hesitate`, and Jumpy, Jitters and Netted are A3's. |

Each fact was checked against the files and the asks, not taken from the architect's report alone:

- `types.ts`: `PEN_CARD_EVS`, `AIMED_EVS`, `PEN_EVENTS`, `PressPort`, `PressRules`
- `pen/cards.ts` `opOf` and `faceOf`
- `pen/index.ts` `writes`
- the comments of `pen/words.ts` `doorName`, `pen/data.ts` `penCheck` and `pen/port.ts`
- `bible/plan.ts` and `bible/forks.json` (7 forks, 19 arms)
- core `aimable` (`packages/core/src/engine/encounter.ts`: under `atZero: "stays"` it keeps only foes with health above 0)
- X4-contract, "What HR-A added"
- the status of each ask in `run/asks.jsonl`

No check reads this file. I searched `harness/checks`, `packages` and `tools`, and the research names checks scan the
bible, the pack, the wiki and the client, not `docs/`.

## Decided in this seat

| Choice | The alternative | Evidence | How to overrule |
|---|---|---|---|
| A one-line note in section 12 as well as the architect's four | Only 2.1, 11, 19.1 and 20 | Section 12's Fright row names `damage`, which the LN36 build makes untrue. The brief's rule is "change only what T4's build makes untrue" | Delete the note in 12 |
| Section 11's note also lists the smaller things the contract files contradict: `power`, the press's events, `writes`, the door's name, `about`, and the asks' state | Only the architect's six items | `types.ts`, `pen/index.ts`, `pen/words.ts` and `asks.jsonl` say otherwise than 11.1 and 11.4 as written | Trim the "Smaller" and "11.4's asks" bullets |
| Section 23 is left as round 3's record. Its item 4 ("T4 builds behind a port") is covered by 19.1's note | A note in 23 too | Section 23 is the T3 round's dated report of what was done and open | Add a note at the head of 23 |
| Notes are blockquotes at each section's head, and the T3 text stays under them | Rewrite the T3 text in place | The architect's "say each change in a short note at the head of the section", and "change no number and no rule" | Fold the notes into the text |

## Done

- Read `worker.md`, the brief, the architect's report, the late notes, sections 2, 3, 7.3 to 7.5, 11, 12, 19, 20, 22
  and 23, the contract files, X4-contract HR-A, core's `aimable` and the asks.
- Wrote the five notes in `docs/yard/beast/mechanic/synthesis.md`.

## Open

- Each note describes the contract as the architect wrote it. If a unit's body differs from its stub's comment (for
  example the words of `doorName`, or what `penCheck` refuses), the integrator corrects the note at the join.
