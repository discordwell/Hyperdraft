# T7 r2 p0, looker-screen

Lens: the screen at every size of the size grid, every control and every state shown. I fixed nothing and changed no
code. This is the first look at the slice on the merged shell (lane commit 1a80bc4c, the trunk's explanations on
demand in it).

## What I looked at

- The `--build` of the lane at 1a80bc4c (clean tree), served from my scratch by the bundled play server with my own
  run logs. The server and the browser are closed.
- All 85 scripted frames at the five desk sizes and the four phone sizes, and five frames held upright, each with its
  layout facts (what lies outside the window, under another control, or overflows). Not every shot was looked at by
  eye. I read contact sheets of title, intro, map, every fight frame, the crowd, spend, scry, statuses, reward, shop,
  removal, study, Unknown, rest, treasure, keepsake, the endings and the drawers.
- Played by mouse at 1024x768 (NEW RUN, REGULAR, three intro screens, the map, the first fight by drag and by press
  then press, 12 turns, lost) and at 1920x1080 (a second run, first fight, 12 turns, lost). Then, live at 1440x900
  from the reward frame on: BALANCE, a card taken, the map, the shop, Clean out and BACK, the next fight. Resized live
  to 1024x768, 1280x720, 2560x1440, 1920x1080 and 900x620.
- Played by touch at 844x390: title, the difficulty hold, intro, map, a fight's turns, a held card, the wiki, settings,
  turned upright and back.
- The shell's explanation walker (`yard/packages/shell/gfx/explain.ts` `explainFaults`) on the fight, the map and the shop
  at 1440x900.
- The gate's composed screens of this tree under the art run's `final/lime-mat/screens/`, and `run/verdicts/T7.json`.
  I did not run the gate.

## Findings, worst first

No finding stops a player. Each says where it shows and how to see it again.

**3. In a crowd, the far row's plates hide the near row's figures, and the intents stop belonging to anyone.** The
hunter calls a kin each turn, so the first fight reaches six kin by turn 8 and seven by turn 12: the crowd is the
normal middle of a fight, not an edge case. At 1024x768 and 1280x720 the far kin's plates, moved to a second line,
stand over the near row's squids, which show only tentacle tips and tails. The near row's intent rows are lifted
above the far row and stack in up to three rows (nine Guard-and-Strike pairs on turn 12) with nothing tying a row to
its foe. See compose-fight-blue at 1024x768 and 1280x720, fight-statuses at 1280x720, or play the Stragglers fight
at 1024x768 to turn 8. The second line is `crowdedKin` in yard/games/pelagic/client/table.tsx; the lifted rows are
`intentRows` in yard/games/pelagic/client/fight.tsx (both round 1's fixes). 1920x1080 and 2560x1440 read clean.

**3. A targeted card can land on a foe other than the one drawn where it was dropped.** Each foe's target is a column
round the middle of its figure (`dropRect`, yard/games/pelagic/client/fight.tsx). A squid's long body and tail run
into the next column. Live at 1024x768, Stragglers, turn 1: with Nip held, a press on the big top squid's tail
(about 850,335) played Nip on Pack Squid, the hunter, not on that squid. The outline drawn while the card is held is
that column, so the outline shows the hunter's column over the kin's tail. LN503, LN2061c.

**2. The hunter is drawn smaller than one of its kin.** Stragglers at 1024x768: Pack Squid, the hunter that must
fall to win, stands 80 px tall in the near row; the far-row kin beside it stands 113 px. The design gives the hunter
0.27 of the band and a kin 0.16 (`TALL`, yard/games/pelagic/client/table.tsx), but the stage fits each figure into
the room its neighbours leave (yard/games/pelagic/skin/theatre.ts `fitRow`), so the hunter's place shrinks it. A player reads the big
squid as the leader and aims at it.

**2. An intent row stands over another foe's head.** Stragglers at 1024x768, turn 2, three kin: the hunter in the
near row at the right has its Guard 1 and Strike 2 drawn at y 278, over the top-right kin, which has its own Block
mark beside it. A player reads both as the top squid's. Round 1's finding moved rows off other figures by lifting
them; lifted, they land over the next foe's head.

**2. The resting hand is blank at 1024x768 and 1280x720.** Round 1's finding, not fixed, and wider than it said. The
first fight's hand of seven at 1024x768: Rockfish twice, Whisk and Curl Up show only their cost marks, no name; the
sources show name and mark; only the last card shows a face. A hand of three (Curl Up, Rockfish, Glow Source) at
1024x768 shows no picture and no rule on any card, though each stands 120 px wide and nothing overlaps them. At
1280x720 every card shows its name and nothing else. 1440x900 and up show whole faces. On a phone, names only, and
Rockfish has none. See the fight frame at 1024x768, or any first turn at that size.

**2. There is no way into the wiki except holding a card.** The shell draws RULES on the title, the run bar and in
settings for a game that gives its terms; Pelagic's client gives none (`GameWords.terms`), so none of the three is
drawn at any size or on the phone. A held card's tip has a WIKI button, and it opens the shell's RULES panel inside
the game, on a desk and full screen on a phone. LN2010, LN2092, LN2094.

**2. A right click on an offered card shows no upgrades.** Reward at 1440x900: a right click on Vent Shrimp holds
"Take Vent Shrimp" and its rule, and nothing of its practised form. The walker finds the same on all three shop
cards (rule 7). The client gives no `upgradesOf`. LN528, LN2094.

**2. Most things on the page open no wiki page.** On the fight the walker reads 19 things; the cards carry wiki ids
(`c:rockfish`), but the fall, the sources, the mana, the ink, the Bite, the catch, the piles, the hand limit, the
colours and BALANCE carry the client's own names (`the-fall`, `mana`, `ink`, `catch`), which the wiki does not
know. Each foe's anchor is 0 by 0 px, so a foe's held tip has no WIKI (seen on a phone, Pack Squid). The shop's
heading "The cleaners" shows nothing on hover or on a right click. No rule word anywhere is a shell term
(`[data-term]`: none on any page). Hover tips and the right-click hold themselves work: the fall, the mana, END
TURN, the follower word, cards. LN496, LN536, LN537, LN2064a, LN2094.

**2. On a phone, the press that closes a held tip does nothing else.** 844x390: tap the fall's box to read it, then
tap END TURN; the tip closes and the turn does not end, and a second tap ends it. Ask `T7-tip-tap` stands under the
rewritten Tip.tsx. The shell's walker counts the opposite as a fault (rule 5: a click outside closes the chain and
does nothing else), so the shell keeps this on purpose; for a player it is a lost END TURN.

**1.** At 1280x720 (fight-statuses) a kin plate's second chip row runs out of the plate's foot onto the preview
strip.

**1.** A hovered hand card rises and its tip covers its own name and cost, and Maren's plate (1024x768, Curl Up:
"CURL UP / 1 mana short").

**1.** A playable card's tip in the hand says "Play Rockfish (plain)", and the wiki's card page says "Rockfish
(plain):". "(plain)" is a workshop word. Ask `T7-spoken-names` holds the tip's half.

**Still as round 1 left them** (re-seen, unchanged): the boss keepsake page draws one keepsake and no other control
(`T7-boss-one`); phone pages give their content about 190 px of 340, so reward, shop, study and removal cut every
card at its rule; the phone map shows four rows of twelve and no legend; a picked card on a phone covers Maren and
her plate; at 1024x768 a picked card's head rises under Maren's plate; a loss in The Blue ends on the Bottom's ribs;
the map's YOU label (`T7-you-label`); the bare title page (art.screens); the run opens on the same Stragglers fight
(`T7-same-fight`: two of my three runs).

## What holds

- Round 1's fixes on screen: the undo stands clear at the stage's top left; the spend prompt and its BACK stand at
  the stage's top; Whisk's question and its answers sit inside the panel; BALANCE stays in place once pressed,
  disabled, and its tip says the sources match, with each colour and the curve.
- Clean out shows the deck on a click, and BACK leaves the shop with the catch untouched (75 before and after). LN539.
- Live resize across the desk grid and to 900x620: nothing outside the window, no sideways scroll, no blank.
- Phone: a hold on HARD shows its words without choosing it; a source and a targeted Nip played by tap then tap; the
  targets are outlined while the card is held; upright shows "Turn the phone." and turning back keeps the fight as it
  was.
- The intro's three pictured screens cover the map's controls; nothing under them takes a press.
- No page errors in play; the console holds WebGL warnings only.
- Not dull through this lens at 1920x1080. At 1024x768 the first fight stops reading by about turn 8, when the crowd
  comes (the first finding).

## Late notes

94 rows, LN2001 to LN2094, read at the start, at each append to my notes and before finishing; none was added while I
worked. The rows for T7 and the judge rows naming T7's lookers are taken above or in the result. Rows placed at other
stages are not mine; LN2019 to LN2021 are another game's (LN2022).

## Done and open

Done: every frame swept at every size and its facts read; the pages above looked at by eye; two runs played by mouse
at 1024x768 and 1920x1080, the stop pages live at 1440x900, a fight by touch at 844x390; the walker on three pages;
the findings above, each with where to see it.

Open: every finding above, since I fix nothing. I filed no ask: each new finding is in the graphics lane's own client.
I did not run the gate, measure frame time (LN2048) or try the flat stage without WebGL (LN2049). The gate's standing
faults are round 1's (screen.phone-fits, the art.screens band).
