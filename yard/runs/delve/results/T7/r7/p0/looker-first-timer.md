# T7 r7 p0: looker, first-timer

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 7. Lens: a first-time player who has read nothing. I fixed
nothing. Paths are from the graphics lane's `yard/` folder. `ft7/` is my scratchpad folder,
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/ft7/`.
Pictures are in `ft7/shots/`.

**In one line.** Round 6's fixes hold on screen. The new "you fall" mark on Wren teaches a newcomer to trust it, and it
counts only the hits that can be seen: I laid a wall, the mark went away, and a wolf in the dark killed her. Smaller
things: the Pail's stone does not show during the Work, the ore dug in a fight is shown nowhere, Guard is never
explained, and the forge's offers do not say what they cost.

## What I played

The lane head 3842eef27 (round 6's checkpoint; clean tree). I built it with the shell's vite build
(`YARD_GAME=delve`) into `ft7/build`, served it with `node tools/play-server/serve.ts --dir <build> --game delve --port
<port> --logs <folder>`, and drove one headless Chromium by mouse: drags, click-then-click, a press to lift a laid card,
hovers on the chips and cards I met, the W key, Escape, and the piles' drawers.

- **Hard, 1440x900.** Title, intro, Wolves at the Fold (won on Work 5, 4 ore dug), forge Drive Home, The Ice Cave
  (Work 3), forge Drystone Wall, The Bread Store (Work 3), forge Sledge, The Woken Bear (Work 2), Three Wolves (Work 2),
  The Great Tor (Work 3), forge Pick, Temper taken, then Act 2's Salt-Eels.
- **Regular, 1024x768, Names on.** A new run. Three empty Works brought Wren to 6, then a wall, then the loss: "The
  night goes on."
- **Regular, 1024x768, Names on.** A second run: a resize sweep with a card held, through 1280, 1920, 800, 2560, 1440
  and 1024; a Work with motion off; the first fight won; the reward, the forge, the run page and the deck drawer.
- **Recorded.** The Hard run's 83 acts replay through delve's engine to the browser's saved state (d5cc1b8af77001cc on
  both). The lost run's 5 acts replay to its end row's hash (ab9f36b94d755b47). Scripts: `ft7/tools/replay.ts`,
  `ft7/tools/endcheck.ts`.

## Findings

Worst runs from 1 to 4, higher is worse. Each finding says where it shows and how to see it again.

### F1. The "you fall" mark goes away while a foe in the dark can still kill (worst 2)

- **Where.** Regular, 1024, the first fight. Wren 6. The lit wolf bites for 8. Two wolves stand in the dark with "?".
  - Before anything is laid, Wren's tag says "6 health left. Then the foes act, and their hits take 8, so you fall."
    (`h06-low.png`).
  - I laid a Drystone Wall (10 health). Wren's tag went away (`h07-wall.png`).
  - At Work the wall took the bite's 8 and 2 of a dark wolf's Tear, and its second 4 killed her (`h08-sheet.png`): "You
    go down. The run is over."
- **Why it matters.** Round 6 added the mark so a newcomer can read a killing turn. Once a newcomer sees it, a Wren
  with no mark reads as safe. The dark wolves' chip says "only a wall stops its hits", and a wall was laid, so nothing
  on screen said she could still fall.
- **Cause.** `heroFalls` in `client/fight.tsx` (line 132) and the forecast's `afterBlock` count only the moves that can
  be seen. Round 6's fixer chose that on purpose ("Wren's killing-turn mark counts only the shown hits").
- **Regression test.** A rendered fight with Wren at 6, a lit foe telling 8, a wall of 10 laid and one unread foe:
  Wren's tag, or the unread foe's, says that a hit from the dark can still reach her. With no unread foe, no such words
  appear.

### F2. The Pail's stone does not show during the Work (worst 1)

- **Where.**
  - The Ice Cave, Hard, 1440, turn 2 (`b06-sheet.png`, frames `b06-w-1` to `b06-w-9`). The Pail fires and the live line
    says "The Thaw 1 turns to stone and loses its next move." For the rest of the Work, the Thaw still wears "Shards 3×8"
    and nothing on it looks like stone. Then it does nothing when the foes act.
  - Three Wolves, 1440 (`e03-sheet.png`). The front wolf is turned to stone and keeps its "8" chip. The two wolves the
    Lampstone made shy show the lost-move chip at once.
- **Why it matters.** The card says "turns to stone". The newcomer sees a brief stamp, and then the foe keeps its
  attack chip. Before Work, the tag did say "It loses its move", so the screen tells a different thing before and
  during the Work.
- **Where to fix.** The intent drawn during a replay (`intentOf` in `client/table.tsx`, fed from the step's first page).
  Round 6 fixed a light's fire the same way (`lightFired`, `Outcome.foes[].seen`).
- **Regression test.** On a replay page after a Pail fires on a lit foe that tells a hit, that foe shows the lost-move
  chip, not its hit.

### F3. The ore dug in a fight is shown nowhere (worst 1)

- **Where.** Wolves at the Fold, Hard, 1440. Pick dug 3 ore on turn 1 and 1 on turn 3 (`a12-t2.png`, `a20-t4.png`). The
  seam's chip counts the ore left (4, then 1, then gone). The top bar stays at 0 until the reward, where it reads 4.
  The forge then asks for 3.
- **Why it matters.** Digging is the theme's first verb. The newcomer cannot see what a dig earned, or whether they
  have enough for a raise yet, until the fight ends. Round 6 fixed this for Burst the Vein's own words only.
- **Where to fix.** The seam's chip or the top bar's ore (`client/course.tsx`, `client/bar.tsx`): "3 dug" or "+3".
- **Regression test.** After a Work that digs 3 ore, the fight screen shows 3 as dug this fight.

### F4. Guard is never explained (worst 1)

- **Where.**
  - Brace's words are "Width 1. Guard 6." The Guard glyph's hover repeats them.
  - Wren's tag with Brace laid says "68 health and 6 Guard left." (`f02-laid.png`), although she had no Guard before.
  - The first Guard a player sees is a foe's: the Noonman's "Stand Firm: gains 6 Guard" and the Great Tor's "Gather".
- **Why it matters.** WORDS.md and LN34 say a newcomer must understand each string from what the game has shown. Nothing
  says what Guard does: that it takes a hit before walls and health (the live line says so), or whether it lasts past
  the turn.
- **Where to fix.** The words of Wren's tag (`afterLine` in `client/fight.tsx`: "6 Guard", not "6 Guard left"). Brace's
  text is content, so a line on what Guard does is the gameplay lane's.
- **Regression test.** The words for Wren with Guard from the row name what Guard does, and they never say "left" for
  Guard she did not have.

### F5. The forge's offers do not say what they cost (worst 1)

- **Where.** Every reward page and the run page (`a25-reward.png`; at 1024 with Names on, `j08-reward1024.png`). An offer
  reads "PICK [tier] 2 [ore] 3". Its hover says "It will read: ..." and says nothing of the 3 ore. With Names on, the
  offer's symbols have no names, though the card faces above them do. Only the screen reader's label says "for 3
  bluesilver ore".
- **Where to fix.** The forge offer's tooltip and its Names (`client/views.tsx`).
- **Regression test.** A forge offer's hover names the ore it costs, and with Names on its symbols carry names.

### F6. The run page's choices are three identical icons (worst 1)

- **Where.** "Choose where to dig." at 1440 (`a27-run.png`, `c08-run3.png`) and at 1024 with Names on
  (`k01-run1024.png`). Each choice is the same crossed-picks icon. Only a hover says "Three Starving Wolves", "A Risen
  Stone" or "A Woken Bear". On Hard, the one difference on screen is a small star on the hard fight.
- **Why it matters.** It is the run's only choice between fights, and a newcomer makes it blind.
- **Where to fix.** The cell (`client/views.tsx` and `client/grid.tsx`), or the run layer (A1, LN28).

### F7. No fight names itself, and the act's boss starts like any fight (worst 1)

- **Where.** No fight screen shows the fight's name. Only the live line and the run page's hover do. The Great Tor's
  reward said "The Great Tor starts as soon as you take a card or skip.", and then the fight opened on a plain standing
  stone with "143/143" (`f01-tor.png`). Nothing says this is the act's last fight. Act 2 at least gets "ACT TWO / THE
  SALT" (`g00-seam-0.png`).
- **Where to fix.** The fight's opening (`client/fight.tsx`), the way the act's title card is drawn.

### F8. "Salt-Eels starts as soon as you take a card or skip." (worst 1)

- **Where.** The Great Tor's reward (`f10-boss-reward.png`). A fight named for its foes makes this read like a broken
  sentence. This line is also the only thing that says Act 1 is over.
- **Rule.** B5.21-words: a line a person would say aloud. For example: "The next fight starts as soon as you take a card
  or skip."
- **Where to fix.** `nextWords` in `client/views.tsx`.

## Round 6's findings, checked

- **Held.**
  - F1: a killing turn from shown hits is marked: "Then the foes act, and their hits take 8, so you fall." (`h06-low.png`).
    The gap left is F1 above.
  - F2: "The Great Tor starts as soon as you take a card or skip." (`e06-reward.png`). After the Great Tor's reward:
    "Use the forge before that."
  - F5: the wall's chip now says "A foe's hit strikes it before it reaches you. It gains health at each Work."
  - F8: the Lampstone lights the dark wolf when it fires, and the wolf's lost move shows at once (`a15-sheet.png`).
  - F9: the Pail is thrown from where Wren stands, for one foe and for three (`b06-sheet.png`, `e03-sheet.png`).
  - F10: "You get back 12 health." is on the reward. A press on the draw pile opens a drawer of its cards
    (`c02-drawpile.png`).
- **Not met.** Burst the Vein was never offered (round 6's F4). The run page before the boss offered two places, not
  one (round 6's F3).

## What works for a first-timer

- The first fight shows the order before Work. "→0" on the front wolf, "Changes nothing" on a Cairn with nothing to its
  right, "Digs 3 ore" and "This Work wakes something" on the seam all show before a block fires.
- A two-wide Mattock shows two width marks, and dropped on the last block it lays itself one block to the left.
- The second fire of a Pick on an empty seam says "Its other fire hits, as its words say."
- Resizing mid-turn with a card held relays the page at every size, keeps the card held, and never scrolls.
- With motion off, Wren strikes in place.
- It is not dull. Drive Home with two tier cards to its left hit the Thaw for 96 on the first turn. Three Wolves fell to
  one Dazzle fired twice. The row reads as a turn you set up and then watch go off. Whether the Fell is too easy is
  A2's and A3's: LN42 records that the owner's own first run on Hard died at the Great Tor.

## Left

- Still open, each on an ask, seen again with nothing new.
  - Tooltips open by themselves under a still pointer after every resize. At 1280 the Lampstone's tooltip covered
    Work (`i-rs-sheet.png`, `T7-tip-on-open`).
  - The Thaw and the Great Tor stand at 0 and vanish. Wren stands at 0/70 and the end page cuts in with no fall
    (`b08-sheet.png`, `f08-sheet.png`, `h08-sheet.png`, `T7-fall-cut`).
  - A laid Sledge prints "2 18 all" at 11 px on a card 340 px wide (`c03-sledge.png`, `T7-wide-card-words`).
  - With Names on, card names are 6.82 px on Chisel and Drive Home at 1024 (`T7-names-card-size`). The "?" stamp has no
    name (`T7-unread-name`).
  - The live line names a felled foe as the one that strikes: "Noonman 1 is defeated. ... Noonman 1: you take 6."
    (`T7-narrate-felled`).
  - Undo at a fight's start says "Nothing to take back: the last step showed something new." (`T7-undo-start`).
  - The Lampstone names "the Fell" in the first hand. Light the Room is offered at the Act 1 boss's reward and also
    names the Fell (`T7-lamp-place`, `T7-lamp-words`).
  - Set a Prop is offered on the Fell (`T7-prop-on-fell`). Temper, Raise the Fold and Light the Room are 50 to 60 words
    each (`T7-spike-words`).
- A1's (LN28, LN40). The ending is one line, "The night goes on." The Act 1 to Act 2 seam is a title card with no scene.
  The live line says "day", "lead" and "goes cold", and "HP" where the screen says health. Gold is counted only in the
  live line (289 by the Salt).
- Stand-ins (G1, G3, LN22). The Thaw, the Noonmen, the bear and the Great Tor are plain silhouettes. The title page has
  no picture.
- The seam's noise rings never changed in my play. Every dig of 3 or 4 ore woke something at once, and the rings were
  drawn the same before and after. The "This Work wakes something" chip said it first, so I list this as unclear, not
  as a defect.
- I did not reach the Hall, a pending choice, a hand of ten cards, Burst the Vein, a refused lay, or a won run.
- I did not run the stage's gate or the loops. That is the fixer's job.
- I filed no asks. F4's card text and F6's run layer name their lanes above.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I played a fresh build of the lane head in my scratchpad | Play `packages/shell/dist/delve` | The save names contentHash bcb6d3d98d2a7de2, as the gate's verdict does | Rebuild with `pnpm gfx --game delve` and replay my steps |
| I ran one headless Chromium while another looker's was open | Wait for theirs (`slots.browsers` is 1) | The slot has no lock, and the lookers start together. Mine was one process, now closed | Give lookers' browser work a lock |
| I graded F1 worst 2, against round 6's choice to count only shown hits | Leave it, since the dark chip says only a wall stops its hits | A wall was laid, the mark went away, and the run ended on that Work | Move F1 to worst 1 or drop it |
| I lost a Regular run by empty Works | Lose in play | A killing turn and an ending were owed, and a long run was out of reach | Play a run to its end |
| I read the owner's run 1 (LN42) with `pnpm sim:runlog` | Copy the log to my scratchpad first | The reader wrote its report into the session worktree's `yard/playtests/runlogs/report/`. I restored the four tracked files with `git restore`, removed the new file, and checked `git status` | Read owner logs only from a copy |
| I filed no asks | Write lines to `run/asks.jsonl` | The brief lets me write only my report and notes | File them from this report |

## Late notes

I read LN1 to LN41 at the start. LN42 was added while I worked (placed A2). I read it and the end of the owner's run 1.
My last read was LN1 to LN42.

## What was done, and what is open

Done: I played the slice by mouse at 1440x900 and 1024x768, on Hard and on Regular, with Names on and with motion off.
That covered Act 1 to its boss and into Act 2, one run lost, and a resize sweep with a card held. Both recorded runs
replay to their end states. My browser, driver and play server are closed, and the lane tree is untouched at
3842eef27.

Open: F1 to F8 above, for the fixer. The items that wait on asks are under Left.
