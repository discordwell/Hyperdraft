# G2 r2 p0: looker-rules

Lens: the rules and the owner's rows. Does the page do what they say? I looked at the graphics lane of `beast` at
`a3eed3557` (r1's checkpoint `03111ddb8` with the trunk merged in, a clean tree), on the lane's own client build
(`build.json` `a3eed355`; the facts' build `5a160c37101a`). I served a copy of that build from this seat's scratch and
drove it by mouse in the machine's browser slot at 1440x900 and 1024x768. I changed no code. Scratch: `pnpm yard stage
scratch G2 --game beast --round r2 --part p0 --seat looker-rules` (shots in `shots/`, every frame's words and
tooltips in `facts-1440.txt` and `facts-1024.txt`). Notes: `run/notes/G2-r2p0-looker-rules.md`. Paths below are from
the lane's root unless they start with `run/`.

**In one line.** r1's findings hold mended. The fight, the plan, the hatch and Ruth's page say what the engine does.
Two faults are left. What a won fight pays is told only to a screen reader. The book leaves out what Cut the Bars does
to the cage.

## What I ran

| What | Size | Result |
|---|---|---|
| A new run by mouse: New run, Regular, the intro, fight 1 (Hall Moths) won with a door on three, the reward, Nan's opening, the home scene, the plan, a course plotted | 1440x900 | Finding 1; the rest holds |
| Fight 2 (the laundry) with I Bet I Can: a door on two lost the dare, then a door on one won the fight | 1440x900 | The dare's chip, its forecast and its forfeit (63 to 52) match synthesis 6 |
| The draw pile's drawer mid-turn, with a card played; a right-click on a card in it | 1440x900 | L143 holds; the piles open (r1 F2 mended) |
| Frames by mouse: `shop`, `run-11a` into Ruth's page, `rested`, `marks`, `guard-cut`, `boss-2`, nine encounters, `run-6a`, `run-8a`, the book | 1440x900 | Finding 2; the rest holds |
| Frames by mouse: `shelf-run`, `fight-choice`, `burst-forecast`, `deck-run`; `marks` resized 1440, 1300, 1180, 1024 | 1024x768 | Holds; no blank or jump |
| Every frame's words, controls and tooltips (title and line), from this build's gfx facts | 1440, 1024 | Read against `bible/screens.json`, synthesis 2, 5 to 7 and 12, and the rows |

I did not run the gate. Its verdicts at this tree are `run/verdicts/G2.json` (02:23 UTC, `a3eed3557f60`). 20 of 23
pass. `screen.clipping`, `screen.glyphs` and `screen.installed-card-seen` fail on the faults their harness asks name.

## What holds

- **L74, LN172.** Each intent is a glyph and a number. A guard's Cut the Bars shows its hit and "cuts 2 bars". Statuses
  and marks are chips with a hover. Every count hovered says what raises it and what it does.
- **2.5 to 2.7, B5.29.** END TURN and HOLD DOOR say what each end costs. The prices match the rules. Holding is 2 health
  a bar short (take 4, 8, 12, 16, 18 on the frames looked at). A burst of three Cornered moths was forecast at 27, the
  rules' 6 times 1.5 each. The dare's forecast said "its forfeit is 7 health, at the start of your next turn", and it
  was.
- **The standing affordances.** Every figure's hover names its moves in order (nine encounters and the boss). The
  piles open a drawer sorted by name with copies (r1 F2). A right-click shows a card's better face in hand, in a pile
  drawer, on Ruth's page and in the deck drawer. A card picked at the hatch says "Click it to pick it for Take out". The
  kept Hello, Everybody! is greyed under "Greyed cards stay in: every deck needs them" (12.3).
- **Ruth's page (r1 F1).** It is headed "Make three cards better", then "Make two more better". SKIP THE REST says "Go
  on without making the last two better". The Rest choice's hover says "Pick three cards of your deck, one at a time, and she makes each better."
- **L143, L100.** A Put Up Bars played stays played through the draw drawer (`here()` unchanged). The pending choice
  leaves the hand in sight. Its prompt stands where END TURN stood ("ON TOP 1 / First card next turn"), with a hover.
- **One cell for a door on two (r1, first-timer 1).** It is drawn as one cell on the stage.
- **LN17, LN24, LN27, L61.** END TURN is the play triangle with its plain words, and LIKE & SUBSCRIBE stands by it.
- **LN22, LN23, B5.24, B5.27, L20.** Every stop's kind is drawn ahead with a key. Each Hard room carries its trophy mark.
  An open room says how many Hard rooms going there walks past (`run-6a`, `run-8a`). A press ahead plots a course in
  chalk.
- **LN294, B5.19, B5.15.** The money stays in sight at the bar's left, under the deck drawer too. New run offers Regular
  and Hard alone. A pile drawer marks nothing about shuffles.
- **B5.13.** `marks` resized from 1440 to 1024 in three steps: no blank, no jump.

## Findings for the fixer

1. **What a won fight pays is told only to a screen reader (worst 2).**
   - **What shows.** A fight's cells pay as it closes: the square of each cell's head count (synthesis 7, 12.2). On fight
     1 the money in the bar went from 20 to 29 between the door and PICK A CARD. Nothing drawn said why. The words
     "Your cells pay 9 prize money: each pays the square of its head count. +9 prize money, 29 in all." are only in the
     page's live region, an `sr-only` element 1 px wide. Fight 2 paid 5 (a cell of two and a cell of one) the same way.
   - **See it.** New run, Regular. Win fight 1 with a door on more than one, then look at the reward page and the bar
     (shots `11-shut-0` to `11-shut-2`, `20-reward2`).
   - **Why it matters.** The square is the reason to shut a crowd in one cell: a cell of three pays 9, three cells of
     one pay 3. The money's hover says only "more the more it holds". A sighted player cannot learn the rule from the
     page.
   - **Rows.** The screen list's Combat rewards line (`bible/screens.json`, ours: "Prize money, a trophy and a card
     reward"). LN172: a count a player can explain after a run.
   - **Where.** `yard/games/beast/client/views.tsx`, the reward page, which draws "Pick a card" alone. The words already
     exist as the step's line (`mechanics/cage/words.ts`, "Your cells pay ..."). A regression test: the reward page
     after a fight that shut a cell of two draws +4 and the square.
2. **The book's Cut the Bars leaves out the bars it cuts (worst 1).**
   - **What shows.** The Site's book gives the Night Guard's second move as "Cut the Bars: It hits for 9." The move also
     cuts 2 bars off the cage (`content/things.ts`, guard, `{ ev: "cut", n: 2 }`). The fight's own intent says so ("Cut
     the Bars: cuts 2 bars off the cage.").
   - **See it.** Title, THE BOOK, hover the Night Guard's second chip (shot `38-book`).
   - **Rows.** B5.29-page-says.
   - **Where.** `yard/games/beast/client/history.tsx` `moveLine`, which reads a move's hit and times alone. A regression
     test: the book's line for a move with a cage operation says it.

## The carried rows

- **LN399.** Starstruck is a chip under its owner with its words behind a hover and no count (the game's words state it
  on or off). `screen.glyphs` fails 5 faults on it. Waits on `T7-onoff-starstruck` (harness).
- **LN400.** `screen.hand-veiled` passes at this tree.
- **LN401.** `screen.installed-card-seen` fails 85 faults, all on frames held at a step's moment. A card played by mouse
  lands in the played pile. Waits on `T7-moment-installed` (harness).
- **LN402.** `screen.words-at-rest-fight` passes (most 25 words against 30). The five-word names are renamed in the A3
  pool (`T7-name-five`, closed), which this lane does not hold.

## Open (each waits on a filed ask)

- Nan offers her three things before her scene says who she is, and her "Take one." plays after the take (seen live).
  Waits on `T4-nan-order`.
- A cell's days say how they rise and not what they are for ("You chalk a day on its door for each row of the plan you
  climb", seen live; LN171). Waits on `T7-days-job`.
- The three failing gate checks: `screen.clipping` (`T7-name-slack`), `screen.glyphs` (`T7-onoff-starstruck`),
  `screen.installed-card-seen` (`T7-moment-installed`).
- Ruth's SKIP THE REST keeps the engine's spoken name "Leave without making a card better" (`G2-finish-word`).
- New run has no seed (`G2-seed`). An Unknown room is a fight, where the screen list's Event line has nobody to fight
  (`A1-optional-steps`). The Stores offers two trophies, where the Treasure line says one (`G2-stores-one`). The book
  gives moves and no page in the file's voice (`G2-book-lines`).

## Decisions the owner would have been asked

| What | Not chosen | Evidence | To overrule |
|---|---|---|---|
| A thing in the cage keeps its line where it stood, under no figure, and I did not raise it | A finding under L74 ("a status is a chip under its owner") | T7 r10 chose it on purpose, with the in-cage mark "Its numbers stay here, where it stood" (`client/cage.tsx` `IN_CAGE_TIP`); its intent moves over the cage (`marks`, `guard-cut`) | Take it as a finding: the line stands under the cage |
| The "You slept" panel, one GO ON over the page, is not raised again | A finding under WORDS.md rule 8 | It is the harness's answer to `T7-rest-seen` (closed, HX-c) and r1's decision; it draws the heal and his health | File an ask to the harness |
| Finding 1 is worst 2 | Worst 1, a words fault | The square is what makes a crowd in one cell pay, and no drawn word says it | Set it to 1 |
| The gate was not run again | A gate run of my own | `run/verdicts/G2.json` is this same tree, `a3eed3557f60` | Run `pnpm yard check --stage G2 --game beast` |

## Done, and open

**Done:** I played two fights and the pages between them by mouse at 1440x900. I used the frames named above by mouse at
1440x900 and 1024x768, and read every frame's words and tooltips at both sizes against the rules and the owner's rows.
Two findings are above. r1's looker-rules findings 1, 2, 4, 5, 6 and 8 hold mended on this build. Findings 3, 7 and 9
wait on their asks. I filed no asks: a looker writes only its report and notes.

**Open:** findings 1 and 2 for the fixer, and the items under Open. I played Regular only, and two of Act 1's rooms
live. The rest came from frames. I did not read the fallen staff's hover this round. I did not look at motion levels
other than the default. I did not check r1's other carried asks again (`G2-tip-stuck`, `G2-card-squash`,
`G2-plate-row`, `G2-map-fan`, `G2-cell-act`, `G2-curse-nan`, `G2-boss-trophies`).
