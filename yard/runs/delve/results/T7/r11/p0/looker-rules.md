# T7 r11 p0: looker-rules

Stage T7 (the slice) of `delve` (*The King Below*), round 11, part 0, a look-fix round. My lens is the rules and the
owner's rows: the course module's rules list (`games/delve/mechanics/course/index.ts`), the owner's rows this brief
lists, and the late notes placed at T7. I changed no code. Paths are from the graphics lane's `yard/` folder
(`yard-trunk-lanes/words/yard`, branch `yard/delve/T7`, head `ceee15e20`). `<scratch>` is my seat's scratch folder,
`yard-trunk-lanes/delve/scratch/T7/r11/p0/looker-rules`: shots in `<scratch>/shots/`, run logs in `<scratch>/logs/`,
the replay in `<scratch>/report/`, the driver in `<scratch>/probe/`.

**The build I played.** The lane's `packages/shell/dist/delve`, stamped `7c811562` (the r10 checkpoint), content hash
`f0da7b7fc78dcf01`, the same as the last gate's. The head's later commits change only the harness (`packages/sim`
fight-pay, a type in core `mechanic.ts`, two checks), so this is the client the head builds. I cloned it into
`<scratch>/dist`, served it with the play server on a free port, and drove one headless browser with mouse moves, drags
and clicks only. No hooks.

**In one line.** The fight does what its rules say, and the forced day and the harder way's ore now show on screen. The
gate still fails `screen.harder-way`, because LN118's work is not done: the course module does not state `pays`. The
owner's map rule, the act seam and the boss's line are still absent, each on an open ask.

## What I did

- **Hard, by mouse, recorded** (run `r-fa09fed7`, seed 277345422).
  - At 1440 by 900: the title, the three intro screens, then three fights:
    - Wolves at the Door, won on turn 4 at 70 of 70.
    - Under the Floor, won.
    - The Ice Cave (the harder way), won on turn 7.
  - At 1024 by 768: Walking Rocks, then Bear in the Hill (a forced day), then the Great Tor, won at 6 health.
  - Into Act 2: Lake Eels, with Light the Room laid. I lost on purpose with empty Works, to see the loss ending.
  - I forged the Mattock, the Drystone Wall, a Pick, the Chisel and Drive Home. I took Swing Through, Brace, the Cairn,
    Drive Home, a Lampstone and Light the Room.
- **Regular, by mouse** (run `r-b1a9a4d7`): 10 cards, no Rubble, and the intro again. I played one Work, reloaded the
  page, and pressed CONTINUE. The fight came back in the same state.
- **The records.** `pnpm sim:runlog <scratch>/logs` read 2 runs and 162 decisions, with 0 refused. The replay refuses a
  run whose final state differs from the recorded one (`packages/shell/node/replay.ts`), so both runs replay to their
  final state.
- **One check at the head.** I ran
  `node harness/bin/yard.ts check --check screen.harder-way --game delve --runs <scratch>/runs` in the lane. It failed,
  with 10 pages examined. The lane's tree was clean before and after.
- **Two theories tested and dropped.**
  - *A told arrival says "next turn" one turn early.* The noise's first showing says "next turn or the turn after"
    (`noise/index.ts` `observe`). I had read the second showing as the first.
  - *A wolf lit by a laid Lampstone did not shy* (Walking Rocks, turn 2). The replay shows the Risen Stone fell to the
    Pick's first fire before the Lampstone was built. The wolf was then the front foe, which rule `light.fell-shy`
    exempts. The forecast showed no shy on it, which is correct.

## Findings, worst first

### 1. LN118 is not done, so the gate still fails `screen.harder-way` (worst 4, this lane)

The rows are B5.24-harder-shown, LN117 (1) and LN118. The page draws the pay, but the harness cannot read it.

**What the page does.** On the run page, the Ice Cave is marked "Harder" and draws `+3` with the ore's glyph. Its
tooltip says "A harder fight. The Thaw. Win it for 3 bluesilver ore on top of what you dig." (`027-run2-1440.png`).
The reward after it shows "Harder" and `+3`, and its tooltip says "The harder fight paid 3 bluesilver ore on top of
what you dug." (`036-ice-reward.png`). The engine paid it: the log says "The harder fight pays 3 bluesilver ore.", and
the ore went from 2, plus 4 dug, to 9.

**What the gate reads.** `screen.harder-way` fails at `ceee15e2` on `run-elite` at every size: "the harder way The Ice
Cave pays nothing beyond a plain way that a word could draw (card choices 1)"
(`<scratch>/runs/delve/verdicts/check.screen.harder-way.json`).

**The cause.** Core now has `Mechanic.pays` (`packages/core/src/mechanic.ts` line 282). The course module does not
state it: no `pays` in `games/delve/mechanics/course/`. The game's tests do not hold that the close pays what `pays`
says.

**Wanted, as LN118 words it.**
- The course states `pays`, read from the same `harderPay` its `run.close` pays.
- Its words are words the harder way already draws. "3 bluesilver ore" is in the way's tooltip now.
- A test in `games/delve/test/` holds that, for each place's harder fight, the close pays what `pays` says.
- `screen.harder-way` then passes on `run-elite`.

### 2. The map shows nothing ahead, and its gate reads nothing (worst 3, ask T7-map-ahead)

The rows are LN22 as this brief lists it (the owner's golden rule), L20 and B5.27-run-page ("a map to plot a course
on").

**How to see it.** Any run page (`019-run1-1440.png`, `037-run3-1440.png`).
- Only the row being dug shows its ways.
- The rows between Wren and the Great Tor are plain rock. Hovering them shows no tooltip.
- A way not taken comes back in the next row: Three Wolves and Walking Rocks came back twice.

So no route through the act can be planned. Delve declares no `MapRules`, so `screen.map-shows-ahead` examined 0 at
the last gate and passes. The ask has been open since round 9.

**Wanted.** The same as the ask. A suggested second ask to the harness: a gate should not pass with 0 pages examined
when the game's run page is a branching map, as `words.cold-read-list` already refuses under its least.

### 3. The act seam has no picture and no scene (worst 2, ask T7-act-seam)

The rows are LN47 ("each act's end gets a picture") and B5.14-scene-shown.

**How to see it.** Win the Great Tor and take a card.
- The reward says "Act one is over, and you get back 39 more health. Act two starts as soon as you take a card or
  skip." (`065-tor-reward.png`). The heal is right: 75% of the 52 missing is 39.
- The next page is Act 2's first fight, with an "ACT TWO / THE KING'S STAIR" card over it (`067-act2-1000ms.png`).
- There is no closing picture of Act 1, no scene and no house.
- `screen.scene-shown` examined 0.

### 4. The boss fight opens with its name and no line (worst 1, ask T7-boss-opening)

The row is LN46 ("the boss's day goes straight to its fight with its own opening"). The day does go straight on. The
fight opens with the card "ACT ONE'S LAST FIGHT / THE GREAT TOR" (`054-tor-open-700ms.png`). The story's opening, "The
Great Tor fills the hole." with Wren's "You're not walking over my house.", is not shown. Content still sets
`opening: null`.

### 5. The forge raises several cards in one visit (worst 1, ask T7-forge-one-piece)

The rule is synthesis 4.2: Keld works one piece a visit. After the Ice Cave, with 9 ore, I raised the Pick. The forge
then still offered the Pick, the Chisel and the Brace, and I raised the Chisel too. This ask has been open since round 6.

### 6. Set a Prop is offered on the meadow (worst 1, ask T7-prop-on-fell)

The rule is synthesis 13.6. Bear in the Hill's reward offered Set a Prop (`052-bear-reward.png`). Its words say the
course gains a block for the rest of the fight.

### 7. The reward's forge invites a raise it cannot make (worst 1, this lane)

The rows are B5.21-words and L60.

**How to see it.**
1. Hard, Wolves at the Door won, with 4 ore.
2. Raise the Mattock (`018-reward1-after-forge.png`). The ore drops to 1, and no offer is left.
3. The forge still reads "Raise a card with ore.", over the raised tile alone. Nothing says why no raise is offered.

On the run page, the same state shows "A raise here takes 3 bluesilver ore."

**The cause.** In `client/views.tsx` `Forge`, the price line `forgeShort` shows only when `tiles === 0`. A raised tile
makes `tiles` 1, so the line is hidden.

**Wanted.** When no offer is left, show the price line in place of the invitation.

**The regression test.** Render the reward after a raise that leaves less ore than a raise takes. It shows "A raise here
takes 3 bluesilver ore." and not "Raise a card with ore.".

## What holds

- **The first minute (B5.24-intro-pictured, LN43, LN47, LN48).**
  - The title and the hook come from `game.json`.
  - The intro is three voxel pictures, each with one line, the third with the King's line.
  - It plays on both difficulties, and SKIP works.
- **The turn (L74, LN31 (3)).**
  - Cards are laid by drag, several to a turn, and lifted by a press. Lifting and re-laying changed the forecast at
    once.
  - On the Tor's turn 5, Lampstone, then Chisel, then Pick shied both wolves, where Chisel, Pick, Lampstone shied one.
    The forecast drew each case before I pressed Work, so the order decides the turn and the page shows it.
  - Intents are a symbol and a number, statuses are chips under their owner, and sentences sit behind a hover. Batter,
    rime and snaps are drawn on the intent and the plate.
- **The rules, as played.** Every Work matched its forecast:
  - snaps;
  - a wall that stands before the hits;
  - the Cairn's tier to the right;
  - Drive Home at 16 with one Cairn;
  - a Pick that digs and then hits once the seam is empty;
  - a Mattock over the face that digs;
  - Light the Room moving beside the course with its number;
  - the first hand dealing built things;
  - draws of the course's blocks plus two;
  - Hard's heal of 12 and the boss's 75% heal.
- **LN117.**
  - (1) The harder fight pays 3 ore, drawn on its way and named on its reward.
  - (2) The forced day goes straight on. The reward says "Next: Bear in the Hill", and Skip opens the fight with its
    name over the first frame (`047-bear-t1.png`). No run page in my runs offered one way.
- **LN106, LN107, LN108.**
  - A Lampstone laid on the face leaves the face's ore shown.
  - Drive Home renders in the hand, on the reward and laid.
  - Light the Room beside the course is drawn apart from the Lampstone.
- **LN25, LN37, LN39, LN49, LN68.**
  - `engine.tsx` states `marks` and `opening`.
  - Facts state `figures`, and the content's block word is "Guard".
  - At OFF, `beats.tsx` holds 0 for a strike.
  - `game.json` names the screens tool.
  - `references.json` holds the voxel style's own screens.
- **L61.** Work is drawn in Wren's mustard, as the packet's "every button in Wren's mustard" says.
- **Recorded, and save and continue.** Both runs replay with 0 refused. A reload offered CONTINUE and returned to the
  same fight.
- **LN7, B5.26-send-up.** No name, creature or word I met is one of the "belongs to one game" list's.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I played the lane's existing build, cloned to scratch | Build the head again | Since `7c811562` the head changes only harness files, and the content hash equals the gate's | Build with `pnpm gfx:input` and play that |
| I ran one check, `screen.harder-way`, not the whole gate | Run `pnpm yard check --stage T7` | The last gate at this client is on disk, and only this check's reading changed with the trunk merge | Run the stage's gate with `--runs` set to a scratch folder |
| I filed no ask, and name the asks the fixer may file | File them in `run/asks.jsonl` | The brief limits my writes to my report and notes | File the map-gate ask from finding 2 |
| Finding 1 is a finding, though LN118 is this round's work | Leave it to the fixer unsaid | LN118 adds to this round's work, and the gate blocks on it now | Drop it from `found` |
| Findings 2 to 6 are listed again | Put them only in `left`, as routed | Each owner's row fails on screen, and each ask is still open | Move them to `left` |
| I ran one browser beside the other lookers | Wait for `slots.browsers` | No code holds the slot (ask T7-browser-slot), and I closed mine | Run the lookers one after another |

## Late notes

I read `run/late-notes.md` at the start, at each append to my notes, and before finishing. It held LN1 to LN114, LN117
and LN118 each time. No row came while I worked.

## Done and open

**Done.**
- A Hard run by mouse at 1440 and at 1024, from the title through Act 1 and its boss, into Act 2, ending in a loss.
- A Regular start, a reload and a continue.
- Both records replayed to their final state.
- `screen.harder-way` run at the head.
- Two theories tested and dropped.
- Seven findings for the fixer.

**Open, worst first.**
1. `screen.harder-way` fails: the course states no `pays` (LN118). This lane.
2. LN22: nothing ahead on the map, and its gate reads 0 (ask T7-map-ahead).
3. The act seam has no picture or scene (ask T7-act-seam).
4. The boss's opening has no line (ask T7-boss-opening).
5. The forge raises several cards a visit (ask T7-forge-one-piece).
6. Set a Prop is offered on the meadow (ask T7-prop-on-fell).
7. The reward's forge invites a raise it cannot make. This lane.

## Left

- **Stand-ins, the art run's.** The Digger, the Risen Stone, the Woken Bear and the Lake Eels are flat pictures beside
  the voxel cast (`020-fight2-t1.png`, `039-rocks-t1-1024.png`, `047-bear-t1.png`, `068-act2-f1-t1.png`).
- **The loss ending is one line**, with no picture: "You fall, and his things go on to your door." (LN40, A1.)
- **A boss fight runs on after the boss falls.** Two wolves fought on after the Tor fell, with Wren at 6 health (LN30,
  A3).
- **The cold read seats one reader** (ask T7-cold-read-seat-2). My reading is the only one of this round's words.
- **`page.look-alike`**, advisory: every card's words open "Width N." (ask T7-width-opening).
- **Shell controls with no tooltip:** NEW RUN, CONTINUE, SETTINGS, BACK, START, SKIP and the intro's CONTINUE (asks
  T7-tip-every-control, T7-tip-shell-more).
- **Not played this round:** a refused lay (ask T7-refusal-fit), and Act 2's harder way.
- **Light the Room's late notes.** LN99 and LN101 say it keeps its block. Since T5 r8 it leaves it, by gameplay's
  ruling (ask T4-lr-keeps, declined). The page follows the engine, so this is gameplay's to reconcile.
