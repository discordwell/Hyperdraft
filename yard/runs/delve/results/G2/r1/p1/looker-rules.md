# G2 r1 p1: looker-rules

Lens: the rules and the owner's rows. Does the page do what they say? I looked at the graphics lane of delve
(`yard-trunk-lanes/words`, branch `yard/delve/G2`) at `b63498bef` plus the p0 fixer's uncommitted changes, on the build
`packages/shell/dist/delve` (`b63498be-dirty`, newer than every source change in the lane). I served that build on a
port of my own, drove it with the mouse in the machine's browser slot, and changed no code. Scratch:
`yard-trunk-lanes/delve/scratch/G2/r1/p1/looker-rules/` (drivers `b1.ts` to `b7.ts`, shots in `out/`, logs `out-*.txt`).
Notes: `run/notes/G2-r1p1-looker-rules.md`. Paths below are from the lane's `yard/games/delve/` unless they start
with `run/` or `yard/`.

## What I ran

| What | Size | Result |
|---|---|---|
| Title, New run, Hard, Start, the intro's three screens, the first choice, the first fight, one Work (`b2.ts`) | 1440x900 | Every control tipped, Start's tip follows the choice, the run is Hard. Foe hovers name their moves. L143 holds. Drive Home drawn after the Work renders (LN107). |
| 38 frames loaded and used by mouse: map stops hovered, a stop plotted, a forge tile pressed, a card taken out at the trader, every page kind (`b3.ts`) | 1024x768 | Findings 1, 2, 3, 4, 5, 6, 7, 8 |
| The rest with too little ore for any raise (`b5.ts`) | 1440x900 | Finding 1 |
| Names on (setting `labels-on`) on names-faces, fight, hall-8, trader, reward and the boss's keepsakes (`b6.ts`) | 1024x768 and 1280x720 | No face's words stand past or are cut (LN168 holds here) |
| A Regular run by mouse from the title (`b4.ts`) | 1024x768 | Intro, first choice, fight, lift by click, ending. No page error. |
| A Lampstone, then a Drystone Wall, laid on the meadow's face; a laid card right-clicked (`b7.ts`) | 1440x900 | The face reads open under the Lampstone and covered under the wall (LN106 holds). A laid card shows its raised face. |
| Every frame's words and tooltips from the gate's facts (`words-1440.txt`) | 1440x900 | Read aloud against WORDS.md |

I did not run the gate. Its verdicts at this build (`scratch/checks/delve/verdicts/G2.json`): 20 of 21 pass,
`screen.clipping` fails on the three faces at 2560x1440 that LN168 leaves to the trunk's merge.

## What holds

- **B5.19, B5.23, no timer.** New run offers Regular and Hard alone. The obs says `difficulty: hard` after Hard. Undo is
  there and lifting a laid card by a click works. No clock anywhere.
- **L143.** With a card laid, opening and closing the draw pile, deck, "This run", settings and a hand card's peek left
  the state (`here()`) and the laid card unchanged. A peek also leaves `legal()` unchanged.
- **L74, L57, alive.** Intents are a glyph and a number, statuses are chips under the plate, and the sentences are in the
  hovers. On Work, Wren steps in, a "-5" floats and the wolf reacts. Every foe's hover names its pattern ("It picks its move
  at random from Bite, Tear and Howl", "Its moves go in order: Slam, then Gather, ...").
- **LN22, L20, B5.24 on the map.** Every stop's kind is drawn ahead, each hover says what it pays ("Hard fight: 30
  gold, a card and 3 bluesilver ore"), and the harder ways carry "Harder" and the ore they pay.
- **Standing affordances.** Right-click opens the raised face on the first choice, the reward, the hand, a laid card,
  the trader's cards and the forge. Every uncommon and rare carries its corner.
- **LN106, LN107, LN121, LN158, LN168.** These hold as listed under Late notes.

## Findings for a fixer

1. **The rest with too little ore is a page with one choice (worst 2).** At a rest, the bunk heals at once. If no raise
   is in reach, the page's only control is the next fight's glyph. The forge tiles stand greyed. `legal()` is
   `["travel:4a"]` alone. The player can reach this: a rest after two fights with no seam dug, or after the ore went on
   a raise. `screen.harder-way` passes only because the `rest` frame holds 4 ore.
   - See it: load the frame `rest` with `save.inner.run.mech.course.ore` set to `{}` or `{"2": 1}`
     (`b5.ts`; `out/b5-1440/02-rest-ore-0@1440x900.png`).
   - Rows: B5.24-harder-shown ("a page that offers one way is a page with one choice"), WORDS.md rule 8, LN117.
   - Mend: where the rest leaves only the way on, go straight into that fight and say the heal on its first frame or
     the bar. Or give the rest a real choice (bread, the house: asks A1-bread, G2-house). Add a frame of it.
2. **The bench's heading names the three cards it shows (worst 2).** "BENCH: A CAIRN, A DRYSTONE WALL OR A HONE." stands
   over a Cairn, a Drystone Wall and a Hone, each named on its face. The heading is the map stop's words
   (`client/views.tsx` `prizeWords`, used by `rewardHeading` for a prize).
   - See it: frame `bench`, every size (`out/b3-1024/15-bench@1024x768.png`).
   - Rows: L60 ("No label names what the screen already shows"), WORDS.md rule 5. The p0 fixer took the same words off
     the cache's page and left them here.
3. **The trader and the bench are plain lists, with no one at them (worst 2).** The screen list's Merchant line says
   "Tansy, at the house's door", and its rest line says "Keld's forge". The trader page is a heading, cards and Leave on
   the bare page colour. The bench page is the same. The cast stage's finals hold both people
   (`art-runs/yard-delve/final/voxel/bust.trader.webp`, `bust.smith.webp`), and no client file draws either.
   - See it: frames `trader` and `bench` at every size.
   - Rows: the screen list's Merchant and Rest site lines. The stage text says to build from "the cast stage's finals".
4. **In Acts 2 and 3 the run page is not a map of the act's place (worst 2; the base had it).** The upper rows stand on
   a flat band of colour (`grid.tsx` `RunSection` cover). The lower rows stand on Act 1's own section, with the same
   stair, windows and blocks. The King's Stair and the Old Country read as Act 1 with the sky painted over.
   - See it: frames `bar-full`, `bar-kit` and `forge-roots`
     (`yard/packages/shell/gfx/out/delve/shots/forge-roots@1440x900.png`).
   - Rows: B5.27-run-page (a line this stage carries), LN46. The art run needs a section for each act.
5. **A won fight's pay is never drawn on its reward (worst 1).** The page says "You won the fight." and "Take a card.".
   The 15 gold goes into the bar unseen, and so does the ore the fight dug. Only a harder fight's extra ore shows ("+3").
   Neither can be left.
   - See it: frames `reward` and `reward-one-way` (gold 99 on the fight, 114 on the reward).
   - Row: the screen list's Combat rewards line ("Coin, ore, bread, a keepsake and a card reward, each taken or left").
6. **A hidden foe's hover says two opposite things on the opening turn (worst 1).** On the Menders' first turn the
   hover says "You can't see what it will do from where you stand." and then "Next is Hammer.". The core marks the
   first move as known (`firstMoveShown`, LN94). Both Menders still wear the unread stamp ("Its next move is
   hidden."). Either the intent shows the known first move, or the words stop saying it cannot be seen.
   - See it: frame `hall-elders`, hover either Mender (`out-b3-1024.txt`, "foe hover").
   - Code: `client/table.tsx` `foeSaid`, which builds the line from `intentLine` and `movesLine`.
   - Rows: B5.29-page-says (the page says what the engine does), WORDS.md rule 1.
7. **The trader tells the player to buy when nothing can be bought (worst 1).** After the removal, with 39 gold, the
   heading reads "BUY A CARD WITH GOLD." over three cards priced 75, 50 and 50, none a control. Leave is the only control.
   - See it: frame `trader`, take out any card by its press (`out/b3-1024/14-trader-removed@1024x768.png`).
   - Code: `client/views.tsx` `traderLine`.
   - Rows: B5.29-page-says, WORDS.md rule 5.
8. **A stop ahead on the map plots a course, and its tooltip says only what the stop is (worst 1).** Pressing a stop
   ahead marks it and draws the plotted course between marked stops. Its tooltip reads "Fight: 15 gold and a card", the
   same as the stop's own tooltip, and never says that a press marks the stop.
   - See it: frame `run`, press `plot-3b`, `plot-4a` and `plot-5c`
     (`out/b6/14-plotted-three@1024x768.png`).
   - Code: the shell's `RunMap` `Stop` (`yard/packages/shell/src/ui/RunMap.tsx`). The mend is an ask to harness.
   - Row: B5.4-tip-every-control ("a tooltip that says what it does").
9. **The rest's frame shows numbers no run reaches (worst 1).** The frame `rest` draws 61/70 health beside "+21" rested,
   both in the bar and on the house. In a real run the heal is the health got back (`slice.tsx` `restedOf`), so 61 and
   21 cannot stand together. The composed screen and the gate read this frame.
   - Code: `client/facts.tsx`, the `rested:21` tag on a save at 61 of 70.
   - Row: B5.29-page-says. Scripted frames are judged as what a player sees.
10. **Work is the same mustard button as Skip, Leave and Continue (worst 1).** It is larger, but nothing else gives the
    control a player presses most a look of its own. The skin has no entry for it (`client/skin.tsx`, `button`). The
    shell has no slot for one either.
    - Row: L61 ("drawn in this game's own character").
    - This is a judgment. The style's composed screens drew Work in mustard, and a mend may need an ask for a skin
      slot.

## Open (each waits on a filed ask)

- "This run" shows only the depth the bar already shows (L60). Waits on G2-run-counts and G2-dug-count.
- The map has a key of its kinds, where the screen list says "no legend of room icons". Waits on G2-map-key.
- A boss's keepsakes have no "none". Waits on G2-keepsake-leave.
- No seed on New run (G2-seed). No run history (G2-run-history). Hints come back on a new run on the same device
  (G2-device-flags).
- No house built on the rest page or the ending (G2-house). The pack holds no keepsakes, so a real run never offers the
  keepsakes the fixtures show (G2-keepsakes).
- The screen list's Neow line still says the first choice comes after the first fight (G2-neow-words). A pool piece's
  narration rests on the client's stand-in (G2-narrated-line, G2-piece-narrated, G2-piece-lines).

## Left

- `screen.clipping` at 2560x1440 (Drystone Wall, Burst the Vein, Read the Grain, 1.33 px) waits on the trunk's merge of
  623728783 (LN168). I did not run the gate again.
- I filed no asks: a looker writes only its report and notes. Findings 1, 8 and 10 name the ask a fixer files.

## Decisions

1. **I used the lane's built page as it stood and did not rebuild it.** The alternative was a fresh `pnpm gfx:input`
   build. The dist stamp `b63498be-dirty` is newer than every source file in the lane, and a rebuild would hold the
   machine's one browser slot for minutes. To overrule, rebuild and run `b2.ts` to `b7.ts` again.
2. **The one-choice rest was probed on a changed save** (ore set to 0 or 1 on the `rest` frame). The alternative was
   playing a run to a rest by hand. The state is reachable: any rest reached without 3 ore. To overrule, play a run with
   no dig to the row-3 rest.
3. **A common or starter card with no corner is no finding.** The shell's rarity convention gives those the plain
   frame, and LN121 makes the frame the metal. To overrule, ask the harness for a common's mark.
4. **A forge raise and a removal taking effect on one press is no finding of mine.** The hover says the price and the
   result, and right-click shows the raised face, so each can be read and left first. looker-screen's finding 2 takes
   the trader's look. To overrule, list it here as a scarce action with no confirm.
5. **Figures missing right after a live load of a mid-fight save is no finding.** They walk in within 1.5 s
   (`out/b6/01..03-names-faces-*`). A player meets this only on a reload.

## Done, and open

**Done:** I used the built page at 1440x900 and 1024x768, and with Names on at 1280x720, against the owner's rows and
the screen list. There are 10 findings above. L143, LN106, LN107, LN121, LN158 and LN168 hold on this build.

**Open:** findings 1 to 10 for the fixer, and the asked-for items listed under Open.
