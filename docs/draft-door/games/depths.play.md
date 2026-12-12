# Depths: the player's note (2026-12-12)

I played in headless Chromium (Playwright) with real clicks, drags and right-clicks against the local copy (client 127.0.0.1:5273, server 127.0.0.1:8130, branch `hd-bots`). I made no server API calls. Line numbers refer to the `hd-bots` worktree.

| Game | Settings | Viewport | Result |
|---|---|---|---|
| 1 (`d0976d17`) | "Open match — Depths" with no changes. My Wolfpack against the bot's Silent Hunter, Medium. | 1440×900 | **Lost** in the bot's turns 16–18. I dealt 0 damage all game. |
| 2 (`f714fe61`) | Customize. My Silent Hunter against Deep Strike, Hard. | 1024×768 | **"Won" on turn 52** because the bot drew from an empty library. Neither Flagship took damage. The bot played no card all game. |
| 3 (`b071889d`) | Defaults. I opened it to count words, read the rules sheet and press "← Lab". | 1440×900 | Conceded on turn 1. |
| — (`4ef12b50`) | A Magic match I opened by mistake when my rack click at 1024 wide missed Depths. | 1024×768 | Not played. |

**Screenshots:** `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/depths-play/shots/` (127 files).
- `f-` is the front door and the Draft page.
- `g1-` to `g3-` are the three games. `-L-`, `-M-` and `-N-` are turn-by-turn runs: `a` is the start of my turn and `b` is after my plays.
- `t-` is the word counts.

**Page errors:** none. The page logged no console errors except 404s for card art:
- Card faces: the sparse checkout has no `assets/`, so this is local only and not counted. The repo has the PNGs.
- Flagships: `player_flagship.png` and `ai_opponent_flagship.png` are not in the repo at all, so they 404 everywhere. The client asks for every image twice, under `submarine_fleet/` and then under `abyssal_expanse/`.

## The first minute

- **Getting in.**
  - The front door (`f00-front`) has "Draft · ENTER →". It opens a rack of ten engines (`f01-draft`).
  - Clicking "Depths" changes section 02 to "Configure Depths. Five bands of pressure, silent torpedoes, sonar." (`f03-depths-config`).
  - "OPEN MATCH — DEPTHS" starts a game at once. You get Wolfpack against Silent Hunter on Medium, with no deck choice and no introduction (`g1-00-start`).
  - Decks and difficulty sit behind "Customize ↓". The deck names are "Wolfpack · Fast Aggro", "Silent Hunter · Stealth Control", "Carrier · Drone Swarm" and "Deep Strike · Ambush" (`f06-customize`). Nothing says what they do.
- **What I had to guess.**
  - **What T and S are.** Two coloured pills read "T 1 / 10" and "S 1 / 10" and nothing names them.
  - **What a card costs.** Every card in every hand says "Free" (`g1-00-start`).
  - **How to play a card.** Clicking it opens a dialog with Play and Close. Dragging it onto a band also works.
  - **Why Play did nothing.** I chose Coastal Raider and pressed Play. It stayed in hand, and the log said "T1 Player acted." (`g1-02`, `g1-03`). It costs 2T and I had 1T. The screen never says so.
  - **How to end the turn.** It is "Surface (End)". "↑ Surface" also moves a Vessel up, and SURFACE is also a band.
  - **How to attack.** You select your Vessel, read "Click an enemy Vessel or the enemy Flagship to fire", and click a target. This does nothing (break 1).
- **What told me how to play.** Nothing on the board does.
  - The game page has no rules button. The `?` key opens a 210-word "Submarine Fleet: Depths" sheet (`g3-01-rules-key`), but nothing on screen says the key exists.
  - On the Draft page, the label "? · rules sheet" does nothing when clicked (`f04`). Pressing `?` there with Depths selected opens the Magic sheet (`f05-rules-key`).
  - There is no wiki and no introduction.

## Breaks, worst first

1. **A player cannot fight.** You cannot attack, detect or intercept. Each control looks like it worked and does nothing. Neither Flagship I attacked ever lost a point.
   - **Fire.**
     - Steps (game 1, turn 3): click my U-Boat Wolf-cub. The panel offers "↓ Dive (1S)", "↑ Surface" and "Click an enemy Vessel or the enemy Flagship to fire." Click the enemy Flagship.
     - Result: the log says "T3 Player declared attackers." The enemy stays at 25/25 and the Wolf-cub never shows FIRED (`g1-10-select-wolfcub-t3`, `g1-11-fire-at-flagship`).
   - **Ping.**
     - Steps (game 1, turn 7): press Ping, click the SILENT Snorkel Stalker, then "Confirm Pings (1S)".
     - Result: the log says "T7 Player resolved detection." The Stalker still reads SILENT and my Sonar is still 2 (`g1-20`, `g1-21`, `g1-22-ping-confirmed`).
   - **Defence.** No Detection Window or Declare Interceptors panel ever appeared.
     - The bot took my Flagship from 25 to 21 on turn 8, to 11 by turn 13, and to 0 by turn 18.
     - It sank all four Vessels I deployed (`g1-15-end-1s`, `g1-26-end-t7-1s`, `g1-29-t13-start`, `g1-36-after-t15-end`).
   - Cause:
     - The turn manager has no dispatch entry for attacks or detections, so it returns "Unknown Depths action" (`src/engine/depths_turn.py:867-900`). It then discards that message (`:743`).
     - The server has already written the log line (`src/server/modes/depths_mode.py:245`) and answers "Action accepted" (`:273`).
     - ENGAGEMENT asks only AI seats (reader's note `depths.md` §6, break 1).
2. **"Surface (End)" eats your next turns.** On each three-turn cycle you lose one whole turn and the first main phase of another. The game skips them in under 300 ms with no message.
   - Steps (game 1): turn 1, deploy and press Surface (End). Turn 3 opens in POSTCOMBAT_MAIN, not PRECOMBAT_MAIN (`g1-07-end-300ms`). Press Surface (End) on turn 3. One second later the header reads TURN 7 (`g1-15-end-1s`). Turn 5 ran its draw and income, and I never saw it.
   - The same jumps came in both games: 9→13 and 15→19 in game 1, and 3→7, 9→13 and 15→19 in game 2. Game 1's loss came in the bot's turns 16–18 because my turn 17 was skipped.
   - It stopped happening only when my hand held 9 cards: the discard step used up the last auto-skip (game 2 from turn 25, `g2-M-*`).
   - Cause: the "end turn" flag answers END_TURN to the next two requests for a human action, whatever phase or turn they come from (`src/server/modes/depths_mode.py:112-123`). After an End in MANEUVER, those two requests are this turn's REGROUP and next turn's MANEUVER. After an End in REGROUP, they are both main phases of the next turn.
3. **The Hard bot never plays a card.** In game 2 the bot deployed nothing in 26 turns. Its header read "FLEET 1 + FLAG", and from turn 21 its pools sat at T 10 and S 10 (`g2-L-7-a-start`, `g2-M-5-a-start`). So with a Hard bot neither side can deal damage, and the game can end only by deck-out (break 4).
   - Cause: the Hard tier copies the state with `copy.deepcopy`. The copy fails on the `state._game` back-reference, and the bot then answers Done. The adapter's own comment says so (`src/ai/depths_adapter.py:1840-1858`).
4. **The end screen names the wrong win.**
   - Game 2, turn 51: both Flagships read 25/25 HULL (`g2-N-2-a-start`). After I pressed Surface (End), the page showed only "ENEMY FLAGSHIP SUNK" and a SURFACE button (`g2-N-final`).
   - The bot had drawn from an empty library on turn 52. Depths uses the default "draw from an empty library and you lose" (`src/engine/mode_adapter.py:152-164`, `src/engine/types.py:1624`).
   - Neither the rules sheet nor anything on screen mentions this rule. Library count was the only warning.
   - The end screen shows one line and one button: no winner name, cause, hulls or turn (`src/pages/DepthsGameView.tsx:98-118` in `frontend/`). Game 1 ended the same way: "FLAGSHIP LOST" (`g1-36-after-t15-end`).
5. **Every card says "Free", and a refused play says nothing.**
   - Coastal Raider (2T) with 1T, and Type-VII Veteran (3T) with 0T: each Play leaves the card in hand.
   - The log adds "Player acted." for each attempt. In game 1, turn 13 left seven of these lines (`g1-L-1-a-start`).
6. **Actions and Doctrines cannot be played.**
   - Game 1, turn 13, with T 3: Wolfpack Doctrine (3T) → Play. It stayed in hand, T stayed 3, and the log said "T13 Player acted." (`g1-30-doctrine-dialog`, `g1-31-after-doctrine-play`).
   - In game 2, Sonar Jammer (1S) was refused the same way on every turn I tried it, with 2 to 7 Sonar in the pool (`g2-L-*` runs).
   - The dialog's subtitle reads "DOCTRINE — DOCTRINE".
7. **A drag deploys at any depth for free.**
   - Game 1, turn 7: drag Coastal Raider (2T, default SURFACE) onto the DEEP band. It lands at DEEP. T goes 2→0 and S stays 2 (`g1-18-drag-raider-deep`, `g1-19-after-drag-top`).
   - Diving two bands with "↓ Dive" costs 2S.
8. **Every Vessel on the board shows power 0.**
   - Wolf-cub 2/1 reads "0/1", Snorkel Stalker 3/1 reads "0/1", and Bottom-Crawler Probe 1/4 reads "0/4" (`g1-15-end-1s`).
   - The Selected Vessel panel says "0 power · 1 hull".
   - Cause: board power is sent only for creatures, Minecraft structures and Finance traders (`src/server/session.py:2306-2311, 2344`). The client prints `power ?? 0` (`frontend/src/games/depths.tsx:292`).
9. **Wrong numbers on screen.**
   - My charge pills read "/ 10" from turn 1, when the cap is 1.
   - The bot's pills read "/ 51" on turn 51, when the cap is 10 (`g2-N-2-a-start`; `depths.tsx:772-773`).
   - "FLEET 1 + FLAG" shows before the bot has deployed anything, so the count is always one too high.
   - Both Flagship tiles read "0/25" while the header reads "21/25 HULL" or "11/25 HULL" (`g1-29-t13-start`).
   - The PERISCOPE band says "PING +0S", and the ping batch priced a PERISCOPE target at 1S (`g1-21-ping-selected`). The engine's table charges PERISCOPE the same as MID (`src/engine/depths_combat.py:166-172`, against `frontend/src/games/depths.tsx:69-75`). No label gives the base cost of 1.
10. **"⌥P · pipeline" does nothing on this page.** Alt+P and a click on the label left the page unchanged (`g3-02-alt-p`, `g3-03-pipeline-click`). The shortcut is wired only in the Magic view (`frontend/src/hooks/useAltP.ts`, used by `pages/GameView.tsx`).
11. **The rules sheet states false rules and leaves one out.** It says:
    - you win if the opponent has no Vessels left (the reader's note shows this cannot fire);
    - oxygen ticks down (no card uses oxygen);
    - "a depth charge that fires at Mid can't reach Crush at all".

    It leaves out the empty-library loss that decided game 2 (`g3-01-rules-key`).
12. **Layout.**
    - At 1024×768 the board is one column. On turn 1 the hand starts about 370 px below the fold, so the first screen shows no cards. The page is 1,314 px tall and the hand starts at y≈1,136 (`g2-02-start-1024-full`).
    - At 1440×900 the hand starts at y≈790, so each card's rules text and cost are cut off. The hand moves further down as the ladder fills (`g1-00-start`, `g1-15-end-1s`).
    - Long names are cut short: "AI Opponent Flag…", "Bottom-Crawler P…".
    - After a Play from the dialog, the drop highlight on all five bands stays lit (`g1-05-after-wolfcub`, `g1-14-after-scout`).
    - The page does not scroll sideways at either width: the full-page shots are exactly 1440 and 1024 px wide.

I did not press "Watch an AI run" or Ultra. Ultra starts an external agent process, and this run may not start long-lived processes.

## What is not clear

- **What the bot did.**
  - What the screen showed: the bot's whole turn resolves before the next frame. 300 ms after I pressed End, the turn number had already moved on (`g1-07-end-300ms`). Its deploys, attacks, sinkings and spells leave no line in the "Detection Log". That log holds only my own clicks, refused ones included.
  - Between my turns 7 and 9:
    - my hull went from 25 to 21;
    - my Coastal Raider vanished;
    - Wreckage went from 1 to 2;
    - three hostile tiles gained "FIRED" (`g1-26-end-t7-1s`).
  - Nothing said which Vessel shot which, or for how much.
  - What it needed: one line per event, for example "Snorkel Stalker (PERI) → your Flagship −3" and "Stalker Sub sank your Coastal Raider", with the bot's turn kept on screen or replayable.
- **Where my Sonar went.**
  - What the screen showed: turn 1 ended at S 1. Turn 3 began at S 1, when income should have made it 2 (`g1-07-end-300ms`).
  - A guess: the bot cast Sonar Jammer, which drains 1 Sonar (`src/cards/depths/submarine_fleet/silent_hunter.py:402-407`), while its face says "Opponent's detection attempts cost +1 Sonar EOT."
  - What it needed: a log line and a card that says what it does.
- **Whose turn and which phase.**
  - What the screen showed: the phase box shows raw engine names, PRECOMBAT_MAIN or POSTCOMBAT_MAIN. It never shows the bot's turn, because that turn is never on screen. "YOUR TURN — DEPLOY / DIVE / ENGAGE." sits under the hand, below the fold.
  - What it needed: "Your turn: Maneuver" and "Bot's turn", the turn number per player, and a line when a phase or turn is skipped.
- **Why a move was refused.**
  - What the screen showed: nothing, apart from "Player acted." in the log.
  - What it needed: the reason, for example "Needs 2T, you have 1T", "Deployed this turn: can't move yet" or "Doctrines can't be played yet".
- **Why my new Vessel can't be selected.** A Vessel deployed this turn is a disabled button. Its hover text is "U-Boat Wolf-cub — SURFACE" (`g1-06-select-wolfcub`).
- **What a Vessel in play does.**
  - A board tile has no rules text and no inspect action. Its hover title gives only the name, the band and "· detected" (`g3-04-hover-flagship`).
  - Once deployed, a card's text cannot be read again.
- **What the keywords mean.** "Silent Running", "Homing", "Crush-Dive", "Wolfpack 2", "Bottom-crawler" and "EOT" appear on faces with no glossary or tooltip.
- **What the side panels claim.**
  - "Hostile vessels marked SILENT are untargetable until pinged." Ping does nothing, so this cannot be tested from the screen. The reader's note says any Vessel can be targeted.
  - "No active Doctrines." shows all game, whatever is in play.
- **"← Lab" concedes.** In the top bar it reads like a way back. Clicking it opens a browser "Concede?" box. Accepting returns you to the Draft page with no result screen (`g3-05-after-lab`; `DepthsGameView.tsx:71-80`).
- **The end.** See break 4: one line, no cause, no final state.

## Text

**Counting rule.** I counted visible tokens that contain a letter. I took each count from the DOM and checked it against the screenshot.

**At rest, turn 1, 1440×900** (`t-10-rest-g3-1440`): **153 words** on the page and **148** in the first screen.
- Chrome, 115 words:
  - site bar 14;
  - fleet header 20;
  - left panels 30, including two standing sentences of 8 and 14 words;
  - ladder labels 33: five band names, five "PING +nS" and eight "EMPTY";
  - right panels 12;
  - the hand label line 6.
- Five card faces, 38 words.

**Mid-game, turn 7 of game 1** (`t-00-rest-1440`): **206 words** on the page and **156** in the first screen.

**1024×768, turn 1** (`g2-02-start-1024`): **151 words** on the page and **87** in the first screen. None of the 87 is on a card.

**Three typical faces** (name, stats, glyph, rules text, cost):
- U-Boat Wolf-cub, **6 words**: "U-Boat Wolf-cub / 2/1 / Cheap pack body. / Free". The text is a design note, not a rule. Surface Skirmisher's "Vanilla aggressor." is the same kind of note.
- Type-VII Veteran, **9 words**: "Whenever this attacks, gain 1 Torpedo Charge. / Free". The reader's note says the gain never arrives.
- Pack Leader U-99, **11 words**: "Wolfpack 2: your attacking Submarines get +1 power EOT. / Free". "Wolfpack 2" and "EOT" are not explained anywhere on screen.

**Longest face I saw:** Sea Wolf Scout, **12 words**: "When this attacks alongside another attacking Submarine, draw 1." Across the four player decks (47 distinct cards, read from `src/cards/depths/submarine_fleet/decks.py`), rules text has a median of 5 words. The longest is Fleet Admiral Yamamoto at **20 words**: "When this enters, create three Drones. At your end step, create three more Drones. Your Drones get +0/+1 and have homing."

**The worst offenders are the standing sentences, not the cards:**
- "Hostile vessels marked SILENT are untargetable until pinged." It is false, per the reader's note.
- "Click one of your vessels in the depth ladder to pick a firing platform." It leads to a control that does nothing.
- "No active Doctrines." It is always shown.
- "PRECOMBAT_MAIN".

The in-game rules sheet adds another 210 words.

**Flavor text.** No Depths card has any. The 47 player-deck cards have no flavor field. The only flavor is theme wording in the chrome: "SONAR LOCK", "Bridge Status", "Wreckage", "Detection Log", "No contact events yet.", "Diving to depth...".

**Right-click today.** Nothing in the page handles it. A right-click on a hand card (Pack Leader U-99) and on a board tile (Coastal Raider) left the screen unchanged, and the `contextmenu` event was not cancelled (`g1-23-rclick-hand`, `g1-24-rclick-board`). In a real browser the browser's own menu would open.

**Left-click and hover.**
- Left-click on a hand card opens the dialog with name, "Free", type line, stats, text, Play and Close.
- Hover on a hand card shows a native tooltip with the rules text.
- Hover on a board tile shows "name — band · detected".

## What the bot did that a person would find stupid or unfair

- **Game 2, turns 2–52 (Hard, Deep Strike).** It played no card in 26 turns, with T 10 and S 10 banked from turn 21 on. It lost by drawing from an empty library on turn 52 (`g2-L-*`, `g2-M-*`, `g2-N-*`; break 3). A person would think the bot had crashed.
- **Game 1 (Medium, Silent Hunter).** I saw nothing stupid.
  - It sank every Vessel I deployed within one or two of its turns: the Wolf-cub by turn 6, Coastal Raider on turn 8, and Sea Wolf Scout and Type-VII Veteran on turn 14.
  - It put the rest of its damage into my Flagship: 4 on turn 8, 10 over turns 10–12, and the last 11 over turns 16–18.
  - It kept its two Bottom-Crawler Probes (1/4) at DEEP and its silent attackers at PERISCOPE.
  - It looked unfair only because I could not answer it (breaks 1 and 2). A first-time player loses to Medium with no way to deal a point of damage.
- **Game 1, turn 2 (guess).** The bot's Sonar went from 1 to 0 and mine did not rise on turn 3. That fits a Sonar Jammer that drained me while its face promised something else. Nothing on screen showed the card.
