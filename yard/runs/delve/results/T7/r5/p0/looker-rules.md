# T7 r5 p0: looker-rules

Stage T7 (the slice) of `delve` (*The Buried Sun*), round 5, part 0. My lens is the rules and the owner's rows: the
mechanic's rules (`docs/yard/delve/mechanic/synthesis.md`, sections 2 and 3), L74, L100, L140, B5.13-resize,
B5.21-words, B5.22-period-talk and the late notes placed at T7. I changed nothing. Paths are from the graphics lane's
`yard/` folder unless they start with `docs/`. `<scratch>` is this session's scratchpad folder; my screenshots are in
`<scratch>/lr5/shots/`.

**The build I played.** The lane at 2e351b611 (round 4's checkpoint 8da5ff084 with the trunk merged in). The tree is
clean. I built that head into `<scratch>/lr5/dist` with `YARD_GAME=delve vite build` and served it with the play server.
The recorded run names the build `2e351b61`.

**In one line.** Round 4's fixes hold in play, and every Work matched its forecast. Five things on screen still say
something other than what happens: two are new to this round's looks (findings 1 and 4), two the first-timer also
found (2 and 3), and one is small (5).

## What I did

- **Hard, by mouse, no hooks (recorded).** At 1440x900: the title, the intro, Wolves at the Fold (won on turn 3), The
  Bread Store (turn 2), Three Wolves (turn 2). Then I resized to 1024x768 and played on: The Ice Cave (turn 5), The
  Woken Bear (turn 2), The Great Tor (the Tor fell on turn 3, the last wolf on turn 6), the seam into Act 2, Salt-Eels
  (turn 2), and the first Work of Road-Crawlers. I forged Drive Home, Mattock, a Drystone Wall and Chisel, and took Swing
  Through, Drystone Wall, Sledge, Light the Room, Drive Home and Raise the Fold.
- **Resize during a Work.** In Road-Crawlers' first Work I went 1024 → 1440 → 1280 → 1920 → 1024, with shots at 0,
  120 and 500 ms at each size (`69-rs-sheet.png`).
- **Regular, 1024x768, by mouse.** From the title with the Hard run saved: New run shows "Starting a new run gives up
  the run you have saved." I started Regular, played the Fold's first Work, then set Motion to Off and played the second
  (`90-off-sheet.png`). A lay on the Cairn's block was refused with "Cairn stands on block 2".
- **Frames under `?hooks=1`**, for what I could not reach by play: `hall-8` at 1024, both endings, the deck drawer, and
  Salt-Eels' first turn at 1440 (for finding 2).
- **The record.** `pnpm sim:runlog <scratch>/lr5/logs` read 1 run and 111 decisions, with 0 refused. The replay checks
  the final state against the recorded hash (`packages/protocol/src/runlog/replay.ts` line 107). The Regular run sent
  nothing: the recorder closes a chunk at a fight's end, and I left it mid-fight.
- **The client's own checks at this head.** `tsc -p games/delve/client` and `tsc -p games/delve/client/test` are clean.
  The client's vitest passes 222 of 222.
- **The gate at this head.** I read `verdicts/T7.json` (22:44, commit 2e351b611). I did not run the gate.

## Round 4's findings, checked again

| r4 | Now |
|---|---|
| 1. A light in the Salt showed two bites of 6 as one hit of 12 | Fixed. Salt-Eels turn 2: Lash "2×9", a Lampstone laid, the after tag reads "→50 2×6" and "Its move then hits you 2 times for 6" (`63-salt-lamp.png`). |
| 2. Ten cards at 1024 overlapped | Fixed. `hall-8` at 1024: ten 80 px cards edge to edge, none over its neighbour (`80-hall8-1024.png`). |
| 3. LN37's client items not made | Made. `facts.figures` is stated (`screen.truth`: 565 figures held to the state); `words.block` is Guard; a hidden intent is the shell's unread stamp ("What it will do cannot be seen from here."). |
| 4. The cold read never ran | Still examined 0: one reader seats of the two needed (ask `T7-cold-read-seat`). See Open. |
| 5. A winning row said "The foes act after that." | Fixed for Wren's tag and the wall's chip. The noise rim is not (finding 1). |
| 6. The boss's opening card covered its intent | Fixed. "THE GREAT TOR" and "ACT TWO / THE SALT" stand clear of every intent at 1024 (`47-map-tor.png`, `59-seam-sheet.png`). |
| 8. Two "Changes nothing" lines | Fixed: "Nothing is to its right, so what this card gives the cards on its right goes to waste." |

## Findings, worst first

### 1. A row that wins the fight still says its noise wakes something (worst 2)

Rule 2.10 says that when the room is cleared, what the noise woke and had not brought in never comes. Rule 2.3 says
what is shown before Work is what happens.

How to see it: Hard, The Woken Bear, turn 2, at 1024 (`45-bear-t2-laid.png`). Lay Read the Grain, Swing Through, a
Pick and Light the Room. The bear's tag reads "It falls, and the fight is won." The rim's chip reads "THIS ROW WAKES
SOMETHING: Its noise wakes a Starving Wolf (20 health) past the light. It comes in a turn or two." After the Work the
live line says "The dark heard you. What stirred in the dark never came. Fight won."

A player can turn down a winning row because the screen says it wakes a wolf.

Where: `games/delve/client/fight.tsx` line 269 draws the rim's chip from `after.noise.owed` and never reads `won`
(line 252 has it). `course.tsx` line 294 draws the same words on the face when a dig is laid, also without `won`. The
told arrivals already take `won` (`waitingWords`, line 224).

The regression test: a row that wins the fight while its noise passes a mark. Neither the rim nor the face says that
something comes in.

### 2. In the Salt, the face says a slate Pick digs, and it hits instead (worst 2; same as the first-timer's F1)

Rule 2.9: a card digs only when its tier is no more than one below the seam's metal.

How to see it: Salt-Eels, turn 1, 1440 (`94-salt-pick-face.png`). Lay the slate Pick alone on block 5. The front eel's
tag reads "→45", so the Pick hits for 5. The face's chip reads "6 SALT-IRON ORE: The seam's face. A Pick or a Mattock
laid here digs ore instead of hitting." The Pick's own words say "Laid on the seam's face, it digs 2 ore instead."
Nothing on screen says this Pick is too soft for salt-iron.

Where: `course.tsx` line 158 (`SeamChip`) and line 178 (`blockWords`). The card's words are the gameplay lane's.

The regression test: a card on the face that cannot dig its seam. The face says so, and does not say it digs.

### 3. Salt-Eels' third eel is never drawn before it comes in (worst 2; same as the first-timer's F2)

Rule 2.13: a fight is won when every foe is down and no written arrival is still to come. Rule 2.3: the Work is
public.

How to see it: Hard, Salt-Eels, turn 2. Only the eel in the room and the noise's told eel (→50) are drawn. After the
Work the live line says "The room is cleared: more come in. Salt-Eel 3 arrives (HP 50)." Here the second fire of Drive
Home happened to fell it, so the forecast's "the fight is won" held.

Where: `content/fights.ts` line 50 gives the fight a wave with no turn. `client/table.tsx` `waitingOf` (line 359) draws
a wave only from the scene's tell, and the tell names a wave only on the turn it is due.

The regression test: a fight whose wave waits for a cleared room. The wave is drawn waiting from the first turn.

### 4. A night thing's mark says the light misses a foe it reaches (worst 1)

Rule 2.11: a night thing in the dark loses its next move when a light first reaches it.

How to see it: Hard, Three Wolves, turn 1, 1440. Lay Lampstone, Pick, Swing Through, Drive Home. Wolf 2's mark reads "The
light in your row won't do that." The live line after the Work says "Starving Wolf 2 shies from the light and loses its
next move", and then the second fire of Drive Home fells it.

Where: `fight.tsx` line 572 passes `lost: next?.lost === true`, and `turn.tsx` line 96 sets `lost` false for a foe the
row fells. `marksOf` (`table.tsx` line 612) then picks the "won't" line.

The regression test: a light first in the row, before a blow that fells a night thing in the dark. Its mark does not
say the light won't take its move.

### 5. A told arrival's reason names the act's noise when this fight's own dig woke it (worst 1)

How to see it: Hard, The Great Tor, turn 2, 1024 (`50-tor-t2-laid.png`). The Tor opened with a carried tell (20
health). My turn-1 Pick dug 4 ore, and a second wolf (26 health) is told. Both chips end "The noise of your earlier
fights in this act still carries here." The second was woken in this fight.

Where: `fight.tsx` line 253 computes `carried` once for the fight, and line 229 adds the sentence to every told
arrival.

The regression test: a fight that opens on a carried tell, then wakes one of its own. Only the carried arrival gives
that reason.

### 6. A wall laid and fired twice shows no health it will stand with (worst 1)

How to see it: Hard, The Ice Cave, turn 1, 1024 (`32-ice-laid-1024.png`). Swing Through, then a Drystone Wall. The
wall's chip says it fires 2 times at slate, and its face says "10 +5". It stands with 15, and nothing shows 15. A
standing wall shows its after health ("⛫10 →18"), and a foe struck twice shows its total.

Where: `course.tsx` line 194 draws the after health only for a wall already built (`Built`).

The regression test: a wall laid this Work and fired twice. Its block shows the health it stands with.

## What holds

- **The first minute.** The title and the hook come from `game.json`. The intro (`client/intro.ts`, LN33) says who
  Wren is and what she is doing, and names Aldous Stowe. Regular and Hard are both offered, each with a hover.
- **The turn by its own gestures.** A card is laid by drag (a two-wide card dropped on the last block takes the last
  two), lifted back by a click, and the row fires on Work or the W key. A refused lay says why. On a full course with
  two blocks under rime, Drive Home laid over a standing wall sent the wall to the discard pile as the Work started.
- **The rules, as played.** These matched their forecast in every Work:
  - width as cost, and the draw of blocks plus two (6 on the Fell, 7 in the Salt);
  - up to two built things in every first hand;
  - tiers from the Cairn, Read the Grain and the Chisel, up to roots-metal;
  - Swing Through before a Cairn, which fired the Cairn twice for two tiers;
  - Drive Home's count, double fires and the front foe;
  - snaps, which a standing wall stops and a felling blow does not draw;
  - Guard on the Tor's plate, batter and rime on the intent;
  - the face, digs, a dry seam, and a slate Pick that cannot dig salt-iron (finding 2);
  - the Fell's dark, shy and the moved Lampstone;
  - the Salt's Ravenous and a light ending it;
  - heavier arrivals (26 health, 2 harder);
  - the act's count opening the Tor with a tell;
  - a won fight cancelling what was told;
  - the forge capped at the place's metal, with "It will read:".
- **L74.** Intents are a symbol and a number. Statuses and marks are chips under their owner. Sentences sit behind a
  hover. Findings 1, 4 and 5 are wrong words behind a hover, not words at rest.
- **L100.** Delve has no pending choice. `screen.pending-choice` passes.
- **L140.** No control was cut off on any page I saw at 1440 or 1024. `screen.clipping` passes; it allows the deck
  drawer's scroller.
- **B5.13-resize.** No frame was blank and nothing jumped during the Work's resize. The dark double behind Wren
  showed at 1440 (ask `T7-keyline-walk`, Left).
- **Alive.** Figures step in, swing and react; a foe falls with its number. At Off, Wren takes still poses, every
  number shows, and the last wolf moves to the centre without a slide.
- **B5.22-period-talk.** The names keep the game's talk: Drive Home, Raise the Fold, Struck Lode, Drystone Wall, the
  Thaw, Salt-Eel, Road-Crawler, the Great Tor.
- **The endings.** "The night goes on." and "You dug the sun back up.", each with Back to the title (frames).
- **Recorded.** 1 run, 111 decisions, replayed to its recorded final state.
- **The gate at this head** (`verdicts/T7.json`): every gate passes, and so does `screen.covered`. `art.screens` (band)
  is out on 14 of 20. `words.cold-read-list` examined 0.

## Open, worst first

1. **The cold read has not run** (worst 2; B5.21-words, LN34). One reader seats of the two that must decide. Waits on
   ask `T7-cold-read-seat`. My own read of every string I met is in findings 1, 2, 4 and 5 and in Left.
2. **`art.screens` (band) is out on 14 of 20 screens** (worst 2; `art.busyness`, an owner target). It is the band
   round's work, and my lens does not judge it.
3. **I did not run the gate.** It writes the lane's verdict, which is not my path. I read the 22:44 verdict at this
   head (worst 1).
4. **Not played:** the Noon Hall, a prop in a fight, a foe that reaches past walls, and an ending by play (worst 1).

## Left

- **Routed to other stages or lanes, seen again this round:**
  - **The run page with one choice** (WORDS rule 8, LN34). On Hard, day 4 offered only The Ice Cave and day 5 only The
    Woken Bear. This is the run layer (A1, LN28).
  - **The first game's words in the live line:** "HP", "Act 1, day 2", "New lead", "goes cold and is gone" (A1, LN28;
    ask `T5-chassis-text`).
  - **The live line names a felled foe as the one that bites:** the Fold turn 2, the Tor turn 5 (ask
    `T7-narrate-felled`).
  - **The boss fight runs on after the Tor falls:** two wolves were left (A3, LN30).
  - **The Fell on Hard is easy:** The Bread Store and Three Wolves were won on turn 2 after one forge (A3, LN30).
  - **Set a Prop offered on the Fell**, after The Woken Bear (ask `T7-prop-on-fell`).
  - **The spike cards' text** (ask `T7-spike-words`).
  - **The dark double** behind a walking figure (ask `T7-keyline-walk`).
  - **The stand-in foes:** the Noonmen, the Thaw, the bear (G1, G3, LN22).
- **The seam's cutscene.** The trunk's merge lets an act declare opening and closing panels (`core/src/run/days.ts`
  `panelsOf(next.opening)`; `narrate.ts` `actStarted`, `actEnded`). Delve declares none, so the seam is the act card
  alone. The story's seam lines wait for the stage that puts them on screen (LN34).
- **Asks.** I filed none. My brief lets me write only my report and my notes. The fixer files any ask the findings
  need.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| I built the head into the scratchpad. | Play the lane's `packages/shell/dist/delve`. | Building into the lane writes its outputs. | Play the lane's dist. |
| I played both sizes in one browser, by resizing it mid-run. | Two browsers, or two separate runs. | `slots.browsers` is 1, and other lookers were running. | Play 1024 in its own run. |
| I listed findings 2 and 3, which the first-timer also found. | Leave them to the first-timer. | My lens reads them against rules 2.9 and 2.13, and they are worst 2. | Merge them in the fixer's list. |
| Finding 1 is worst 2. | Worst 1, since it costs no health. | It can talk a player out of the winning row. | Change the level in the fixer's list. |
| I used `?hooks=1` frames for the Salt's first turn, `hall-8`, the deck drawer and the endings. | Play to them. | Act 3 and the endings are past one session's play. | Play them. |

## Late notes

I read LN1 to LN38 at the start, at each append to my notes, and before finishing. The file did not change while I
worked.
