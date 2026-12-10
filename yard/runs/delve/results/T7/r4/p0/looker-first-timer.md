# T7 r4 p0: looker, first-timer

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 4. Lens: a first-time player who has read nothing. I fixed
nothing. Paths are from the graphics lane's `yard/` folder. `ft4/` is my scratchpad folder,
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/ft4/`.

**In one line.** The first fight teaches the row well, and round 3's fixes hold. What still misleads a newcomer: a
night thing's mark promises a lost move that the row's order can cancel, the last foe of a fight never falls on
screen before the page cuts away, and once Drive Home is raised every fight of the Fell, the boss included, ends the
same way in one or two Works.

## What I played

The lane head 8052d0be5 (round 3's checkpoint with the trunk and HG merged in; clean tree). I built it with the
shell's vite build (`YARD_GAME=delve`) into `ft4/build` and served it with
`node tools/play-server/serve.ts --dir <build> --game delve --port <port> --logs <folder>`. One headless Chromium,
driven by mouse: drags, clicks, hovers on every chip I met, the W key and Ctrl+Z.

- **Hard, 1440x900.** Title, intro, Wolves at the Fold (won on turn 4, a dig of 4 ore on turn 2), the forge (Drive
  Home raised) and Read the Grain, The Ice Cave (won on turn 2), The Bread Store (won on turn 3).
- **Hard, 1024x768**, the same run, the window resized in place: The Stones Get Up (won on turn 1), The Woken Bear
  (won on turn 3), The Great Tor (won on turn 2), the boss's reward and forge, the first Salt fight's opening. A resize
  sweep mid-fight: 1024, 1280, 1920, 800, 2560, 1440, 1024.
- **Regular, 1440x900**, a new run (the shell warned it gives up the saved one), Names on: Wolves at the Fold turn 1
  with the Lampstone first, then empty Works at Instant until the run was lost. Back to the title.
- **Regular, 1440x900**, a third run at Lively and Normal speed: Wolves at the Fold won on turn 3, to watch the win.
- **Recorded.** The Hard run's 70 acts replay through delve's engine to the browser's saved state (20e99cdeeaccb278 on
  both). The lost run replays to its end row's hash (01867fb9c809bb44). Scripts: `ft4/tools/replay.ts`,
  `ft4/tools/endcheck.ts`.

## Findings

Worst is 1 to 4, higher is worse. Each says where it shows and how to see it again.

### F1. A night thing's mark promises a lost move that the row's order cancels (worst 2)

- **Where.** Wolves at the Fold, Hard, turn 1. The second wolf stands in the dark. Its mark says: "A night thing.
  Something the dark woke. The first time a light you set down reaches it, it loses its next move." The Lampstone's
  text says the same. I laid Wall, Cairn, Drive Home, Lampstone. Drive Home killed the front wolf, and the light fell
  after. The second wolf did not shy: it bit the wall for 8. The wolf that came in shied instead.
- **Why it matters.** It is the first fight's first choice, and the mark says a light costs that wolf its move, with no
  condition. The forecast is right (no lost-move tag on the second wolf; with the Lampstone on block 1 the tag reads
  "→20 ⏸ It loses its move"), but a newcomer reads the mark and not the absence of a tag.
- **Cause.** The rule shies only a foe behind the front at the moment the light is built
  (`mechanics/course/index.ts` `shy`, lines 36 to 48). Once Drive Home kills the front wolf, the second wolf is the
  front. The mark's words are `client/table.tsx` `NIGHT.fell` (line 578). The card's words are
  `mechanics/course/words.ts` line 56 (the gameplay lane's).
- **How to see it.** `ft4/tools/shy.ts` plays turn 1 from my Hard run's seed both ways: "as played" says "takes 8 |
  shies" (one shy), "Lampstone left of Drive Home" says "shies | shies".
- **Regression test.** On the Fell, a night thing's mark and the Lampstone's text never promise a lost move to a foe
  the forecast does not show losing one; and the mark says the condition ("unless it is in front when the light
  comes").

### F2. After one raise, every fight of the Fell ends the same way, the boss in two Works (worst 2)

- **Where.** Hard. The first forge raised Drive Home to bluesilver. From then on each fight was "tier-raisers, then
  Drive Home": The Ice Cave's Thaw (112 health) fell on Work 2 to Cairn, Read the Grain, Swing Through, Drive Home
  (96). The Stones Get Up fell on Work 1 (72 against 47). The Great Tor (143) fell on Work 2 to two Cairns (one standing
  from Work 1), Chisel and Drive Home at tier 5 (136 and 12).
- **Why it matters.** The brief asks for a slice that is played, not watched, and LN32 for a boss that a careless row
  loses. Here the boss asked nothing the second fight had not. The row's tiers reach roots-metal (tier 4, the
  ladder's jump) in Act 1 without the forge, since Cairn and Read the Grain are in the starter.
- **Where to fix.** Balance and the ladder: the gameplay lane (A3, LN30). Not the graphics lane's.

### F3. The last foe never falls on screen before the page cuts to the reward (worst 2)

- **Where.** Every won fight. At the default motion ("Match system setting", which is Light here), the Ice Cave's
  Thaw stands at 0 of 112 for at least 0.5 s after the blow; the reward page replaces the fight about 2.1 s after
  Work, with no frame of it falling (`ft4/shots/m-icewin.png`). At Lively the last wolf fades for about 0.4 s, then
  the cut (`ft4/shots/m-win-lively.png`).
- **Why it matters.** There is no moment that says the fight is won. The ore dug is added to the top bar with no word,
  and "Fight won", the heal and what never came are said only in the screen reader's line.
- **Where to look.** Delve's `client/beats.tsx` gives a `defeat` beat with `fall` (line 273); at Light it does not
  play before the page changes. The page change is the shell's step player or delve's `slice.tsx`.
- **Regression test.** At Light and Lively, a won fight's last foe is drawn falling before the reward page shows, and
  the fight page stays until the fall ends.

### F4. Spike card texts are chains of clauses around "its number" (worst 2)

- **Where.** The boss's reward at 1024: Struck Lode ("Its number goes up by 1 each time it fires, with no limit;
  every foe takes 3 for each point of its number; it shakes 1 ore loose, yours when the fight is won. While it
  stands, …"), Temper, Raise the Fold (five sentences).
- **Why it matters.** WORDS.md rules 3 and 4: "its number" is never shown as a thing on the card, and the text runs
  clauses together with semicolons. A person would say "It hits harder every time it fires."
- **Where to fix.** The card text is the module's (`mechanics/course/words.ts`): an ask to the gameplay lane.

### F5. Words a newcomer has not been shown (worst 1)

- **Guard.** From turn 1 the marks say "your Guard meets its hits" and "its hits get past your Guard". No card of the
  Hard starter gives Guard, and Wren's plate shows none until a Brace is taken. Wren's tag then says "41 health and
  13 Guard left" when she had no Guard before.
- **The course and the Fell.** The first hand's Lampstone says "On the Fell … it moves off the course", and the lamp
  beside the blocks says "It stands beside the course". The Work button calls the same thing "your row". The run
  page first names the Fell after the first fight.
- **The Salt's light.** "A light you set down puts it back to sleep" (`client/table.tsx` lines 572 and 579; the rule
  text in `mechanics/course/index.ts` line 260). The light only takes away Ravenous; a newcomer reads that the eel
  will sleep.
- **A stone that bites.** The Great Tor's snap mark says "it bites back at once".

### F6. The opening card covers the first foe's intent for its 3.2 s (worst 1)

- **Where.** 1024x768. "THE GREAT TOR" lies over the Tor's "Slam 26" chip, and "ACT TWO / THE SALT" over the first
  eel's Guard and Rise chips (`ft4/shots/b12-run-boss.png`, `ft4/shots/m-act2.png`).
- **Where to fix.** `client/fight.tsx` `OpeningCard`: stand it clear of the intent row.
- **Regression test.** At each size of the grid, the opening card's box meets no intent chip.

### F7. The run page offers one choice (worst 1)

- **Where.** Hard, after The Stones Get Up: the page shows one lead, The Woken Bear, and the player must click it
  (`ft4/shots/b04-run-1024.png`). WORDS.md rule 8.
- **Where to fix.** `client/grid.tsx` (go straight on, as the boss's day already does), or the run layer (A1, LN28).

### F8. Things the screen does not say (worst 1)

- **The forge's cap.** After the boss, the raised Drive Home is not offered again; only the unraised copy is. Nothing
  says bluesilver is as high as the Fell's forge goes.
- **The noise rings.** "When the rings close, the dark wakes a Starving Wolf". The rings are two dashed circles round
  the seam's block and one pink ring inside after a dig. Nothing says how much more closes them.
- **Undo at a fight's start.** Its tooltip says "Nothing to take back: the last step showed something new." A person
  would say "Nothing to undo yet." This is the shell's (`packages/shell/src/ui/UndoButton.tsx` line 12): an ask to
  the harness. No open ask covers it.

### F9. The screen reader's line gives a dead foe's name to the next one (worst 1)

- **Where.** The live region, in the foes' turn: "Starving Wolf 1 is defeated. … Starving Wolf 1: you take nothing of
  8" (it was the second wolf). The same in The Bread Store: "Noonman 1 is defeated. Noonman 1: you take 11." In the
  row's part of the line the names hold ("Starving Wolf 2 takes 60").
- **Where to fix.** The narration (`packages/protocol/src/narrate.ts`): an ask to the harness. Only a player on a
  screen reader meets it.

### F10. Carried from round 3 (worst 1 each)

- The lost run ends on one line, "The night goes on.", with one button and nothing of the run.
- Drive Home, Dazzle and Sledge wear the same pick glyph; on the course a laid card shows only its glyph.
- Act 1's boss falls, a card is taken, and the next page is a Salt fight under "ACT TWO / THE SALT". No line says why
  Wren goes on or where the story stands.

## Round 3's findings, checked

- **Held.** The front wolf's mark no longer promises a lost move (F3). Names stay inside the plates at 1024 and 1440
  (F4). The written wave stands at the rim and says it comes this turn (F6). The face speaks of digging and noise, fire
  marks name their tier and say a tier raises the numbers, the forge says a card "stays raised", and Wren's tag counts
  snaps ("Foes snap back at you 2 times") (F8). A boss and a new act open with their names (F10). The Hard button has
  its tooltip. After a loss the title shows no Continue. The served page opens straight into the game.
- **Not met this round.** A "hits you for 0" intent (F1), Light the Room on the course (F2), two told arrivals at once
  (F5), a click on a full block (F7).
- **Still open.** Shared glyphs (F9), the one-line ending (F10), Undo not announced (`T7-undo-said`), the dark double
  behind Wren as she walks back at Normal and Lively (`T7-keyline-walk`).

## What works for a first-timer

- The intro says who Wren is, what happened and what she wants, in plain sentences, and names Stowe.
- The first fight teaches the row. Lay the wall first and the snaps stop. Put Drive Home last and its number climbs on
  the card. Every plate's tag says what the row leaves before the foes act ("It falls before the foes act", "20
  health left. It loses its move").
- Digging is a real choice: the seam's chip says what it digs, and a chip at the top says "This row wakes something …
  It comes in a turn or two". Winning first cancels it, and the told wolf's tooltip says so.
- Every gesture I tried works: drag, click on card then block, press a laid card to lift it, W, Ctrl+Z and Undo.
- Resizing mid-fight relays the page at once at every size, with nothing blank and no page scroll.

## Open

1. F1: the night-thing words (graphics `client/table.tsx`; the card's words are the gameplay lane's).
2. F2: the Fell is solved by one raise (gameplay lane, A3).
3. F3: the last foe never falls (graphics `client/beats.tsx`, `client/slice.tsx`, or the shell).
4. F4: the spike texts (gameplay lane, `mechanics/course/words.ts`).
5. F5: Guard, course, the Fell, "back to sleep" (graphics `client/table.tsx`; rule text gameplay).
6. F6: the opening card over the intents (graphics `client/fight.tsx`).
7. F7: the one-choice run page (graphics `client/grid.tsx`, or A1).
8. F8: the forge's cap and the rings (graphics); the Undo words (harness, shell).
9. F9: the screen reader's foe names (harness, protocol).
10. F10: carried items; Undo not announced waits on `T7-undo-said`, the dark double on `T7-keyline-walk`.

## Left

- I did not reach Act 3 or the Hall, a pending choice, a hit that passes or batters walls, or a whole won run.
- The run page is still the first game's board under new words until A1 (LN28): the screen reader's line says "lead",
  "day" and "goes cold"; leads vanish with no word on screen; every lead wears one glyph; gold is counted only in that
  line ("189 in all") and has no use.
- Stand-ins and pictures (G1, LN22): the Thaw, the Noonmen and the bear are plain silhouettes beside painted wolves,
  stones and eels; 15 of the 19 cards I met show a glyph on navy, 4 a painting.
- Harness asks met again: `T7-card-text-fill` (the deck drawer's empty lower halves), `T7-shell-words` ("ELSEWHERE"),
  `T7-keyline-walk`, `T7-undo-said`.
- I did not run the stage's gate or the loops: that is the fixer's.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I played a fresh build of the lane head in my scratchpad | Play `packages/shell/dist/delve` | The build names commit 8052d0be, the lane's clean head | Rebuild with `pnpm gfx --game delve` and replay my steps |
| I ran one headless Chromium while another looker's was open | Wait for theirs (`slots.browsers` is 1) | The slot has no lock, and the three lookers start together; mine was one process, closed when done | Give lookers' browser work a lock |
| I changed size in place with the page's viewport | Relaunch the browser at each size | One connection kept the run and the settings; the resize sweep needed it | Play each size from a fresh launch |
| I gave up the Hard run in Act 2 to start Regular | Finish the Hard run first | Two difficulties and an ending were owed; the shell warned before it gave the run up | Play Regular in a second browser profile |
| I lost on purpose by empty Works at Instant | Lose in play | The ending was the point; Instant also tried that setting | Play a run to a real loss |
| I confirmed F1 and the replays through delve's engine | Show them by eye only | The screen shows the effect, not the cause | Run `ft4/tools/shy.ts` and `ft4/tools/replay.ts` |
| I filed no asks; each finding names its lane | File them to `run/asks.jsonl` | This brief lets me write only my report and notes | File them from this report |
| I did not read the other lookers' round 4 reports | Read them to avoid repeats | The brief asks for an independent look | Merge duplicates at the fixer |

## Late notes

I read LN1 to LN38 at the start, at each append to my notes, and before finishing. No row was added while I worked.

## What was done

I played the slice by mouse at 1440x900 and 1024x768, on Hard and Regular, through eight fights (the Act 1 boss among
them), the first Salt fight's opening and a lost ending, and swept the window across the grid mid-fight. I replayed both recorded runs to
their end states and checked F1's cause through the engine. Ten findings are above. The browser, my driver and the
play server are closed, and the lane tree is untouched.
