# T7 r1 p0: unit-1-module

Stage T7 (the slice) of `beast`, round 1, the architect's unit `module` (LN43). Lane: graphics
(`yard-trunk-lanes/graphics`, branch `yard/beast/T7`), on 27572b3a3. My changes are uncommitted. Paths below are from
the lane's `yard/` folder unless they start with `docs/`.

**In one line.** Each of LN43's items is mended at the cause T5 r4's reports name, in the game's module, with a
regression test that fails on the lane's base and passes now. S21 is mended by making each burst of a fight rile more
than the last; the fight from the S21 board now ends on its fifth turn.

## What changed, by item

| Item | Cause | Mend |
|---|---|---|
| S21 | Under `stays` a burst keeps the Fright, and the riled hit was the same at every burst, so a push past every hand plus Block covering that hit looped for ever | `burstPen`: the k-th burst of a fight riles by k halves of the shown hit (`PenState.bursts`, `PressPort.rile(uid, halves)`). `PenView.burstsSoFar`. `value.ts` prices the next burst's riled hit by the bursts so far. Rule `burst`, Riled's note and the burst note say it |
| S22 | `penView` read the walk-out from the rattle alone, and the scarecrow ignored it | `penView` takes the things' shown cuts off the bars before the rattle (`PenSeen.cuts`, from the intents that show). `scareNext` is 0 when the pen walks out. The walk words fit a pen of 0 bars. The Ceiling's words say "with its Fright kept" (`content/relics.ts`) |
| S23 | `endTurn.menu` did not check the lock | The menu offers the shut alone when the view says the door locks. The two payloads stay `hold` and `shut` |
| S24, M11 | Riled's note | "Riled: a burst at the press lets it out riled, and each of its hits that turn lands harder by the count; each burst of a fight riles more than the last" (`content/statuses.ts`) |
| S25 | The pen read four trophies by id and named none | `PressPort.emit` takes an optional `by` (words only). The Biscuit Tin, the Bullhorn, the Old Padlock and the Tally Stick name themselves in the line of the number they change. Double or Nothing is named in the dare's line. Mixed Bag is named just before the gold it doubled (new pen event `paid`, words only) |
| S26 | `TELLS.won` repeated the chassis's gold line | "Dare won." The chassis's line tells the gold |
| S28 | `penSayIn`'s count-up clause | Under ten days it says "every 10 days on it make a bar the rattle cannot take" |
| S29 | `endTurn.read` read only "hold" or "shut" | `read` takes "end turn" and "end" as the payload `end` (exported `END`), which the menu never lists. `problem` takes it while the menu offers one end and refuses it while it offers two, naming both. The press plays it as a hold. That matches the menu's one end: the shut alone is offered only when the door shuts or locks whatever is set |
| M1 | A loose thing's row gave its push with no panic. Every note but Loud's waited until a thing reached its nerve | The row says "N short of its nerve; at its nerve it would push P, and 1 more for each Fright past it". From the first screen a note gives the pen's rules: things at their nerve run in as the turn ends, the bars must meet the push, and Fright past the nerve pushes |
| M2 | Burst note "against no bars" | The note says it runs back in against only the bars put up by then |
| M3 | Nothing said that a shut takes the bars | The door's note says the bars come down with a shut. An unspent Old Padlock is said to keep them (`PenView.shutKeepsBars`) |
| M4 | Pot and Hype lines | The pot line says a thing it brings in pushes that much less. Both lines say the count starts each fight at 0 |
| M5 | Only the press was forecast | `PenView.cutNext`, `rattleNext`, `barsNext` and `pushNext`. The text game says: "If you hold the door, the things' moves take 2 bars down and the rattle takes 4, chalking 4 days, so your next turn starts with 13 bars against a push of 16." |
| M6 | The intent said "shuts the door". The forced line said "at this press" after that press, and showed only once something ran in | The intent says "shuts the door as your next turn ends, catching whatever is in the pen". The forced line says "as your next turn ends". The press line shows a forced shut with nothing in the pen |
| M10 | The dare card showed no stakes | `betText`: "...; won, it pays 10 gold; lost, a forfeit of 7 health, and 3 more for each dare open", at `DARE_TUNING`'s decided numbers, since a card's words are given no game |

Files: `games/beast/mechanics/types.ts`, `mechanics/pen/{index,press,port,value,words}.ts`, `mechanics/dare/index.ts`,
`content/statuses.ts`, `content/relics.ts`, `docs/yard/beast/mechanic/synthesis.md` (2.4: step 3 and the as-built
note for S21).

## S21: theory, readings, pick

Theory, written before any change: a fight closes only on a cage or on his fall. Under `stays`, Fright never falls. So
on the S21 board the push (19, plus 2 for each loud bars card) stays past every bar one hand can raise (20). The burst's
hit was the same every turn, and this deck's Block covered it. "Hits harder" grows that hit without limit, so his Block
is overrun and he falls. "Holds harder" (each burst adds a point to the push of what it lets out: synthesis 2.1, "class
is how hard a thing is to hold") changes nothing on a push already past every hand.

Readings (my scratch, `sim.ts`, `s21-arms.txt`, `fights-*.txt`; each arm was a temporary switch, and the switch is
gone):

| Reading | No change | Hits harder | Holds harder |
|---|---|---|---|
| S21 board, reference player, 30 turns | unended, 30 bursts | lost on turn 5, 6 bursts | unended, 30 bursts |
| 8 fights x dev seeds, Hard: reference player (48 fights), greedy (120) | 0 bursts | identical | identical |
| Same, plays-everything (64 fights) | 5 won, 2 unended at 60 turns, 740 turns | 5 won, 0 unended, 254 turns | same as no change |

Picked: hits harder. The first burst of a fight is unchanged, so a fight with one burst plays as before. No fork moves.
`burst` stays closed on `stays`.

## Tests

Each test below fails on a copy of the lane's base (`git archive HEAD` into my scratch `base/`, with these test files
copied in) and passes now. The exceptions are three board checks, which hold on both.

- `games/beast/test/probes-t7.test.ts` (29 tests, fast): S21 (the rule on a fake room, the real port's Riled stacks
  3 then 6, `burstsSoFar`, the leaf's price after two bursts), S22 (the forecast, then the press: the guards walk out and
  the loose guard takes no Fright; the Ceiling's words), S23, S24/M11, S25 (six trophies), S26, S28, S29 (one end
  played, two refused naming both), M1 (first screen, row), M2, M3, M4, M5 (forecast, then the press: 13 bars and
  4 days), M6 (intent, forced line), M10.
- `games/beast/test/fight-ends.soak.test.ts` (soak, about 10 s): from the S21 board, the reference player ends the fight
  within eight of its turns. At base it is still in the fight after eight turns (26 s).
- `games/beast/test/helpers/t7-boards.ts`: the S21 board, built from the run's numbers (it is not a replay, so content
  changes before step [123] do not break it). `helpers/fake-room.ts` now records the halves a burst riled by.
- Six older tests checked the old words. Each now checks the mended line (`words.test.ts`, `dare.test.ts`,
  `probes-r2.test.ts`, `probes-r3.test.ts`).

Runs on the final code, each holding one lock slot: beast's fast tests, 364 passed and 2 expected fails (22 files);
beast's soak tests, 5 passed; `tsc -p games/beast`, `tsc -p games/beast/client` and `tsc -p games/beast/client/test`,
all clean. I did not run `pnpm game` or `pnpm gfx`, which belong to the integrator.

## The contract with the client

`PenView` and `DareView` keep every field they had. `PenView` gains `burstsSoFar`, `cutNext`, `rattleNext`,
`barsNext`, `pushNext` and `shutKeepsBars`. `Door` stays `"hold" | "shut"`. The pen's events keep their names; `paid` is
added. `shape.tsx`'s `PenShown` can drop its optional `burstsSoFar`, since `PenView` now has it. That is the
integrator's call, and nothing breaks if it stays.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | S21: hits harder, the k-th burst riling by k halves of the hit | Holds harder | The S21 board ends only under hits (table above). Ordinary fights are unchanged | Change the halves `burstPen` passes to `port.rile` |
| 2 | "Holds harder" read as a point more push for each burst, the thing harder to hold | Some other reading | Synthesis 2.1: class is "how hard a thing is to hold", its strain | Read a new arm with scratch `sim.ts` |
| 3 | S29 through an unlisted payload `end` that `problem` judges against the menu | An ask that the harness hand the menu to `read` | `read` is given no fight. Core takes unlisted payloads `problem` accepts. The two door payloads stay as they are | Drop `END`, and file the ask |
| 4 | S25 by an optional `by` on `PressPort.emit`, which changes the words alone. Mixed Bag added beside the four named | One event for each trophy | The risk module, the client and the motion cues read the events by name, so the names stay | Remove `by`, and emit trophy events |
| 5 | M10's stakes at `DARE_TUNING`'s numbers | Numbers read from the game | Card words are rendered with no game, and the dare's rules already quote `DARE_TUNING` | Hand the game to the card words, in core |
| 6 | M5 counts the cuts only of intents that show | Count hidden intents too | A hidden intent's cut would show what is hidden | `seenIn` in `words.ts` |
| 7 | S21's played test is a soak test, built from the board's numbers | A fast test that replays the run's 123 keys | The reference player takes about 10 s. A replay breaks whenever content before step [123] changes | Move it into `probes-t7.test.ts` |

## Late notes

Read at the start, at each append to my notes and before finishing: LN6 to LN44, with no row added while I worked.
LN43 is taken (the module half). The rest are listed in the result.

## Done

LN43's module half: S21, then S22 to S26, S28, S29, M1 to M6, M10 and M11, each mended at its cause and each with a
regression test. Also the as-built note for S21 in synthesis 2.4.

## Open

- Nothing of my own.
- S27, M9's chassis half and M12 wait on the architect's asks T7-draw-separator, T7-unknown-ahead and T7-junk-words.
- LN44's tuning data belongs to A2.
