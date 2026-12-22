# T7 r1 p1, looker-screen

Lens: the screen at every size of the size grid, every control and every state shown. I fixed nothing.

## What I looked at

- The `--build` of the fixer's final tree (commit f66165d0 plus the fixer's uncommitted changes), served from my
  scratch with the bundled play server. The server and the browser are closed.
- All 85 test frames swept at the five desk sizes and the four phone sizes, and five upright, with their layout facts
  (what lies outside the window, under another control, or overflows). Not every shot was looked at by eye.
- Played by mouse at 1024x768 (seed 31): title, NEW RUN, the Regular/Hard page, the three intro screens, the map, a whole
  fight (Lancetfish: a source by drag, Nip by press then press, END TURN, the foe's turn, Whisk's look at the pile), the
  reward, BALANCE, a card taken, back to the map. Resized live to 2560x1440, 1280x720, 900x620 and 700x500.
- Played by touch at 750x340 and 932x430: title, intro, map, a fight's turns. Turned the phone upright and back.
- The gate at the fixer's final tree: only screen.phone-fits blocks (175 faults). The art.screens band fails (56).

## Findings, worst first

No finding stops a player. Each has where it shows and how to see it again.

**3. Undo is under the piles column at every desk size once the out pile shows.** The hand limit box (`≤ 8`) sits over
the undo. At 1024x768 a press on the undo's centre hits nothing; only its bottom 6 px work. Seen on fight-played,
fight-ink, fight-aim, fight-scry, fight-followers, fight-statuses and every strike frame, at 1024x768, 1280x720,
1440x900 and 1920x1080 (34 frames each). Live: lay a source in any fight at 1024x768, then press the undo's middle.
The column is `data-region="piles"` in yard/games/pelagic/client/fight.tsx; the undo is placed at left 12, bottom 12
in the same file.

**3. Foe health bars run out of their plates in a crowd at 1024x768.** compose-fight-blue (seven foes): each bar
crosses into the next plate and covers its number, so "2/2" reads "?/2"; the last bar runs past the window's right
edge. 1280x720 touches; 1440x900 is clean. The shell's bar has a least width of 36 px
(yard/packages/shell/src/ui/plate/PlateParts.tsx); the client's kin plates shrink below what the bar and number need.

**3. The spend prompt is hidden under Maren's plate.** fight-spend at 1024x768, 1440x900 and 750x340: "SPEND N CARDS"
shows as "SP" or "RDS"; BACK floats beside the plate. The ON TOP / SET ASIDE prompt uses the same spot. The prompts are
placed at `l.hand.x` just above the hand band in yard/games/pelagic/client/fight.tsx.

**2. Whisk's question sits on the panel's edges.** fight-scry at 1280x720 and 1440x900, and live at 1024x768: the
question's first line rides the panel's top edge; TOP and BOTTOM straddle its foot.

**2. Resting hand cards are blank at 1024x768.** Cards drawn 113 to 120 px wide show only cost and name, or cost and a
dot; a hand of one (Glow Source) is blank too. 900x620 the same; 2560x1440 shows full faces. See fight@1024x768 or
start any fight at that size.

**2. Rockfish has no name in the hand.** Three are in the starter. At 1024x768 and at every phone size the spine shows
cost and a dot only (`nameInSight` in yard/games/pelagic/client/table.tsx hides the name). fight-hand-15 at 1440x900
shows 13 slivers with no name at all.

**2. Intent chips float over other foes.** Moved off each other, a chip lands on another body: fight-statuses (the
bottom-middle squid's intent on the top-left squid), compose-fight-blue (near-row intents on far-row figures), the
hunter's chip far above it.

**2. BALANCE gives no answer when pressed.** reward at 1024x768: the button and its line vanish, the strip re-centres,
Drift's + lands under the pointer, and nothing says the deck is now balanced. The Unknown page has no BALANCE for the
same reason.

**2. On a phone, the middle of the stage is the fall's box.** 750x340, a source picked by tap: a tap on the stage's
middle opens THE FALL tip and lays nothing. Open water works. The stage control's centre is under the fall box.

**2. Phone pages give their content about 190 px of 340.** The top bar and the bottom bar (more-chevron and LEAVE,
SKIP or BACK) take the rest. On the run page the map is a 164 px window on 634 px of stops. On reward, shop and study
the fold cuts every card in half: the rule text is below it, so each page must be scrolled to read what a card does.
See run-1, reward, shop, study at 750x340.

**2. The boss keepsake page draws one keepsake and nothing else.** boss-relic at 1440x900 and at every phone size: one
tile, no other control. Ledger row B5.21-one-way-board names this class.

**2. The title page is bare.** Plain green, system font, no picture; the packet's home has the gang on the ledge and
drawn letters. Known to the art.screens band.

**1.** The mana cup's big number sits on the cup's rim, at every size.

**1.** The drawer map's YOU label is lime on light green and half under the next stop (fight-map at 1440x900; also
run-keepsakes and run-walked).

**1.** A picked card at 1024x768 rises with its head (cost, name) under Maren's plate.

**1.** Phone: the undo is drawn over Maren's head; a peeked card covers Maren and her plate.

**1.** A loss in The Blue ends on the Bottom's ribs (ending-lost). The packet gives the ending the ribs; for a loss
before the Bottom it reads as if the gang reached the floor.

**1.** The balance line names totals only ("You hold 6 sources; the button says 5."), not colours and curve (LN2030).
The first-timer and rules lookers saw this too.

**1.** The attacking foe is drawn under the fall's box during its strike (live, the first foe turn at 1024x768).

**1.** Below the smallest desk size (900x620, 700x500) the page scales down and says nothing about it.

## What holds

- The three intro screens, pictured, at every size and on the phone.
- Tips are anchored to their controls and stay in the window: title, stops, BALANCE, intents, END TURN.
- Upright on a phone shows "Turn the phone."; turning back keeps the run where it was.
- Touch lays a source and plays a targeted Nip; END TURN by tap.
- Live resize from 2560x1440 to 1280x720 keeps the fight whole; 2560x1440 is clean.
- Reward, shop, study, rest, treasure and Unknown pages read whole at 1440x900; shop at 1024x768.
- No page errors in play; the console holds only WebGL warnings.
- Not dull through this lens: the first fight's turns read. The dullest thing on screen is the blank resting hand at
  1024x768, turn 1 of the Lancetfish fight.

## Late notes

93 rows, LN2001 to LN2093, read at start, at each append and before finishing. The T7 rows I took through the screen
lens: LN2009 (phone, touch, no hover-only: held, with the fall-box tap above), LN2016 (keepsakes shown as held: held on
run-keepsakes), LN2035 and LN2038 (no picture made; the stage is the look's code: held), LN2045 (boss keepsake page:
the one-tile finding), LN2048 (frame time: not measured beyond play feeling smooth on software GL), LN2049 (no flat
stage: not met, this browser has WebGL2), LN2052, LN2054 and LN2088 (cost marks and one mark per thing: no second mark
seen), LN2056, LN2061, LN2064, LN2086, LN2087, LN2092 and LN2093 (read; looked within what the lane holds), LN2089
(the removal list on a click: left as the row says), LN2090 (the integrator's timing: not mine to write). LN2010
(the in-game wiki) and LN2055 (Codex's browser setting) are not mine through this lens. Rows placed at T1 to T6, A3,
G1 and W1 are not mine; LN2019 to LN2021 are another game's, per LN2022.

## Done and open

Done: every frame swept at every size and its layout facts read; by eye, the fight, spend, scry, aim, statuses,
crowd, map, reward, shop, study, keepsakes, intro and ending frames at several sizes each; a fight played by mouse at 1024x768 and by touch on two phone sizes; the
findings above, each with where to see it.

Open: every finding above, untouched, since I fix nothing. The gate's one blocking check, screen.phone-fits (175
faults: rule text under 12 px on six pages, clipping on run-keepsakes and run-harder, small text on study), and the
art.screens band's 56 faults are open too. I did not judge the in-game wiki, the popouts or the right-click upgrades
(LN2093), and did not measure frame time. Not every swept shot was looked at by eye; the rest are judged by their
layout facts alone.
