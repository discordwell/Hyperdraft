# Yu-Gi-Oh! — player's note (2026-12-12)

I played in a headless Chromium against the local copy (client 127.0.0.1:5273,
server 127.0.0.1:8130, branch `hd-bots`). I used real clicks, drags,
right-clicks and keys. I called no server API.

- **Game 1:** 1440×900, "Open match — Yu-Gi-Oh!". The deck was not named.
  The cards show Goat Control against a Dragon deck. I lost on turn 24, with
  the bot at 1500 LP.
- **Game 2:** 1024×768, "Customize → Hard → Monarch Control vs Chain Burn →
  Play vs AI". I won on turn 21, with my LP at 300.
- **Matches 3 and 4:** opened at 1440×900 to count words, test right-click,
  Concede and the Extra Deck, and to see a Normal monster's text. I conceded
  both.

The decks were picked with Playwright's `selectOption`, because keyboard
input does not open the native `<select>` in headless Chromium. Everything
else was a pointer or key event.

Screenshots: `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/yugioh/shots/`
(207 files). `a*` and `g1-*` are game 1, `g2-*` is game 2, `g3-*` and `g4-*`
are the extra matches. The machine's load average was 76 during play.

## The first minute

1. **Getting in.** Front door → "Draft — Enter" (`a00-front`) → engine rack →
   "Yu-Gi-Oh!" (`a01-draft`). The page scrolls to "Configure Yu-Gi-Oh!". Two
   things there are false: the rack line says "CHAIN · SPELL / TRAP / FLIP · 4
   decks", and the blurb says "Chain links, set traps, normal & special
   summons". The Customize panel offers 8 decks. "Open match" started a game at
   once (`a05-after-open-match`). It asked no question and showed no deck name,
   no difficulty and no word on who goes first.
2. **What I had to guess.**
   - Which deck I held. Nothing in the game names it.
   - That End Phase and End Turn exist. At 1440×900 the page is 957 px tall,
     so they sit below the fold (`a06-full`). At 1024×768 the page is 825 px
     tall, and most of the hand is below the fold too
     (`g2-005b-game-start-1024-full`).
   - That a monster attacks by dragging it onto a target. Clicking my monster
     in the Battle Phase shows no Attack button (`a40-battle-select-tomato`).
   - That the phase pills (DRAW … END) are labels, not buttons. Clicking
     BATTLE did nothing.
   - That "End Phase" means "next phase". On turn 5 it took me from Main 1 to
     Battle (`a39-after-end-phase-btn`).
   - That set traps can never be used by me (see Breaks 2).
3. **What told me how to play.** Nothing on the game screen. With Yu-Gi-Oh!
   selected on the Draft page, `?` opened the **Magic** rules sheet
   (`a04-question-key`). Inside a game, `?` opens a 181-word Yu-Gi-Oh! sheet
   (`g2-008-question-in-game`), but nothing in the game says the key exists.
   The sheet says chains resolve LIFO and that set cards are "the only way to
   interrupt the opponent's turn". Neither works here. There is no wiki and no
   introduction.

## Breaks

Worst first. "Steps" says what I did, and the screenshot shows the result.

1. **The game hung after End Turn and only a reload showed it had ended.**
   - Steps: game 1, turn 23, Battle Step. I clicked End Turn.
   - Result: after about 30 s a toast said "action timed out (>30s)"
     (`g1-047-t23-botdone`). The board stayed on "TURN 23 · BATTLE STEP ·
     YOUR TURN" for over two minutes (`g1-050-after-endturn-again`). Two more
     End Turn clicks drew HTTP 400 responses and showed nothing.
   - A reload showed DEFEAT on turn 24 (`g1-051-reloaded`).
   - The server gives up on the action after 30 s but the turn keeps going
     (`src/server/session.py:943-961`). The client never got the final state.
   - On other End Turns, the bot's turn had finished within about 1 s. For
     example, the turn-22 bot turn was over 1.2 s after I clicked
     (`g1-006-after-endturn-1s`, `g1-039-after-endturn-1s`). Why this one took over 30 s is not
     settled. A guess: the bot's turn runs inside the End Turn action, and the
     machine was heavily loaded.
2. **Set traps never do anything for me.**
   - A set card has no Activate control. Clicking it only draws a ring
     (`a20b-click-set-trap-full`, turn 3; `a36-click-set-torrential-turn5`,
     turn 5).
   - No set trap fires on the bot's turn. Across both games I set Torrential
     Tribute, Solemn Judgment, Bottomless Trap Hole, Dimensional Prison,
     Magic Cylinder, Mirror Force and Sakuretsu Armor. All stayed dead.
   - Examples: on turn 22 of game 1 the bot attacked directly for 2400 + 2000
     with my Magic Cylinder set (`g1-040-t23-botdone`). On turn 2 it summoned
     Luster Dragon with my Torrential Tribute set.
3. **No Tribute Summon or Set for Level 5+ monsters.**
   - The message is "Level 6 monsters require 1 tribute(s). Tribute Summon not
     yet supported in UI."
   - I got it with no monster on the field (`g2-010-monarch-no-tribute`) and
     with D.D. Warrior Lady there to tribute
     (`g2-017-tribute-try-Thestalos_the_Firestorm_`). "Set" is refused the same
     way (`g2-062-settrap-Mobius_the_Frost_Monarch`). The cause is
     `src/server/modes/ygo.py:310-324`.
   - In game 2 my Monarch Control hand held 4 Monarchs from turn 7 to the end,
     out of 5-6 cards. The bot Tribute Summons freely: Armed Dragon LV5 on game
     1 turn 16, and a 3000/2500 by turn 24.
4. **Spells that need a target are spent without one.**
   - Monster Reborn (game 1, turn 3) asked for no target and went to the GY.
     No monster came back, and my D.D. Warrior Lady and their Luster Dragon
     were both in a GY (`a28-after-activate-mr`).
   - Mystical Space Typhoon (same turn) left both of the bot's set cards in
     place (`a31-after-mst`).
   - Brain Control (game 2, turn 11) took 800 LP with no opposing monster on
     the field.
5. **Card text the game does not apply.**
   - Swords of Revealing Light never stopped my attacks: game 1 turn 5
     (`a42-after-attack-drag`), game 2 turn 3 (`g2-018-attack`). It also never
     left the field. In game 2 it was still there on turn 21 (`g2-082`).
   - Level Limit - Area B left my Level 4 D.D. Warrior Lady in ATK, and it
     attacked directly (`g2-018-attack`).
   - Mirror Force ("when an opponent's monster attacks") destroyed my face-up
     monsters on the bot's own turn, with no attack declared. This happened on
     game 2 turns 4 and 12 (`g2-020-t5-botdone`).
   - Solemn Judgment took half the bot's LP (7700 → 3850) on its own turn with
     nothing to negate (`g1-007-t9-botdone`).
   - Breaker the Magical Warrior shows 1600 and hit for 1600 (3550 → 1950). Its
     card says "Gains 300 ATK on summon" (`g1-011-attack`).
   - Mystic Tomato and Masked Dragon died in battle and recruited nothing
     (`a42-after-attack-drag`).
6. **Hand cards cannot be dragged.**
   - No hand card is ever `draggable`. Dragging one selects page text instead
     (`g2-006-drag-monster-start`; `a10-dragging-trap`).
   - The client's zone props were `[]` at the start (React props:
     `myMonsterZones: [], mySpellTrapZones: []`). The server sends only the
     slots it has filled, because the engine grows the zone list as cards land
     (`src/engine/yugioh_turn.py:1044-1068`, `src/server/session.py:713-736`).
     The client finds no empty slot, so the card cannot be dragged
     (`frontend/src/components/game/YGOGameBoard.tsx:113-128`,
     `frontend/src/hooks/useHandCard.ts:62`).
   - Dragging a monster on the field to attack does work.
7. **A new match after Concede opens on the old match.**
   - Steps: concede match 3 → Draft → Customize → Yugi Starter vs Kaiba
     Starter → Play vs AI.
   - The new match showed match 3's hand: Magic Cylinder, Nobleman, Tribe-
     Infecting Virus, Book of Moon, Dimensional Prison. It put me in the wrong
     seat ("You · Deck: 0 · WAITING"), lost the opponent's bar, and stayed on
     "Waiting..." (`g4-001-state`).
   - A reload showed the right game: Dark Magician, Feral Imp, Celtic
     Guardian… (`g4-002-after-reload`).
8. **Clicking my own monster on the field offers to summon it again.**
   - Steps: game 1, turn 5, Main 1. I clicked the Mystic Tomato I had just
     summoned.
   - A box titled "Monster" offered Normal Summon / Set / Cancel
     (`a37-select-tomato-main1`). Normal Summon gave "That card is not in your
     hand." (`a38-chooser-normal-summon-clicked`).
   - Guess: the zone's click handler plays the card still primed from the hand
     (`YGOGameBoard.tsx:248-255, 997-1015`).
9. **"Set" in the Battle Phase is logged but not done.**
   - Steps: game 1, turn 5, Battle Step. Bottomless Trap Hole → Set
     (`a43-bottomless-in-battle`).
   - The log says "Player set a card.", but the card stayed in my hand
     (`a44-turn7`).
10. **The card panel is cut off and covers the board.**
    - The hover/pin panel is fixed at the left edge.
    - At 1440×900 its bottom was at 990 px, and 1002 px for a pinned card. The
      rules text and "📌 Pinned · Click to dismiss" are off-screen and cannot
      be scrolled to (`a07-hover-4`, `g4-004-rightclick-dark-magician`).
      Escape does not unpin it; only a second right-click on the same card
      does. While pinned, it covers my LP.
    - At 1024×768 it covers my first two monster zones. On game 2 turn 9 the
      panel was over Treeborn Frog, and my drag to attack with it did nothing
      (`g2-048-attack`).
11. **"End Phase" goes to the next phase but logs "Player ended their turn."**
    (`a39-after-end-phase-btn`; `src/server/modes/ygo.py:253-254`). So every
    turn on which I attacked logged "ended their turn" twice.
12. **The Extra Deck count disagrees with its window.** The bar says "ED: 1"
    and the window says "Extra Deck is empty" (`g4-006-extra-deck-click`).
13. **Art comes from a third-party site, with no fallback.**
    - Every card image is hotlinked from `images.ygoprodeck.com` (10 of 10
      `<img>` on the board).
    - One request failed with `net::ERR_CONNECTION_CLOSED`. Messenger of Peace
      then showed as an empty frame with a broken-image icon and no name
      (`g2-082-t21-botdone`).
14. **The log is lost on reload, and the end screen covers it.** After the
    reload in Break 1 the Log tab was empty (`g1-053-log-after-reload`). So I
    could not read how I lost.

Concede (with its browser `confirm`) and "Return to Menu" both worked and
went to `/draft`.

## What is not clear

- **Which deck is mine.** The screen needed the deck name next to my LP.
- **The bot's turn.**
  - The board jumps from my End Turn to my next Main 1, and the turn number
    moves by 2.
  - The whole bot turn is one log line named after its first action, such as
    "AI Opponent activated Mountain! (6) ▸" (`a16-after-end-turn-5s`). Dark
    Hole, Luster Dragon and two sets were folded inside it.
  - The screen needed each bot action replayed on the board, one at a time,
    with the card shown.
- **What destroyed my monster, and how much LP was lost.**
  - Game 1 turn 2: my D.D. Warrior Lady vanished. Only the opponent's GY
    (Luster Dragon, Dark Hole; `a18-opp-gy`) explained it.
  - Game 2 turn 4: my LP fell 8000 → 6200 with only "activated Secret
    Barrel!" twice.
  - Game 2 turns 18 and 20: my LP fell 1000 each time with only "Flip
    Summoned Marshmallon!".
  - The screen needed "Dark Hole: destroyed D.D. Warrior Lady, Luster Dragon",
    "Secret Barrel: 900 damage", and a damage floater on my LP.
- **What my own set cards are.** Hovering my face-down trap shows nothing
  (`a21-hover-own-set`). The screen needed my own set cards to be readable by
  me.
- **The position of a set monster.** It is drawn upright like an ATK monster
  (`a33-set-dekoichi`). It needed to be sideways.
- **What a spell or trap in hand is.** Its face shows art only, with no name,
  so I had to hover or click each one.
- **Why a move was refused.**
  - The tribute message names a missing feature, not a rule.
  - Set in Battle says it worked.
  - Monster Reborn, MST and Brain Control gave no refusal at all.
- **What I can do now.** No card is marked playable. "ACTIONS: Normal Summon
  (available)" is the only hint, and it sits in the sidebar.
- **Whose turn it is.** After the bot's turn an "It's Your Move!" banner shows
  for a moment (`g1-006-after-endturn-1s`). Otherwise the signs are the "YOUR
  TURN / WAITING" chip and "Your Turn / Waiting..." in the sidebar. Since the
  bot's turn is never shown, "Waiting" is never on screen long enough to read.

## Text

- **The board at rest.** At 1440×900, turn 1, with the Info tab open, I
  counted 79 words and numbers (`g3-002-words-at-rest-info`):

  | Region | Count |
  |---|---|
  | Header | 16 |
  | Opponent bar | 10 |
  | Phase pills | 8 |
  | My bar | 9 |
  | One monster face in hand (ATK / DEF) | 2 |
  | Sidebar Info tab | 34 |

  The sidebar repeats the LP, the phase and the deck and GY counts already
  shown on the board.
- **Card faces.**
  - A spell or trap in hand or on the field shows 0 words.
  - A monster shows 2 numbers.
  - The hover panels count 12 words (Nobleman of Crossout), 13 (Magic
    Cylinder) and 23 (Tribe-Infecting Virus). The click box repeats the same
    text plus buttons: 15, 15 and 27 words (`g3-010…014`, `g3-020…024`).
  - The longest card text I met: "When Tribute Summoned: Discard 1 random card
    from opponent's hand. If it was a Monster, inflict 100 x its Level as
    damage." (Thestalos, `g2-009-click-monarch`).
- **The log is the wordiest part.** At the start of game 1 turn 5 it held 31
  entries and 136 words. 11 of the entries (46 words, 34%) were "Turn N -
  Player's turn." This line is written again after each of my actions
  (`src/server/modes/ygo.py:113-118`; `a14-log-tab`).
- **Flavor text.**
  - A Normal monster's text is its flavor, for example "The ultimate wizard in
    terms of attack and defense." (Dark Magician).
  - It shows in the same hover panel and click box as rules text
    (`g4-003-hover-dark-magician-flavor`, `g4-005-dm-modal`). There is no
    separate flavor field.
  - **Right-click** pins that same panel. It adds nothing, and its dismiss
    control is off-screen at 900 px (`g4-004`, `a23`).

## What the bot did that a person would find stupid or unfair

- **Game 1, turn 2:** it summoned Luster Dragon (1900), then cast Dark Hole,
  which killed its own Luster Dragon along with my 1500 monster. It emptied a
  6-card hand that turn (`a18-opp-gy`, `a19-log-expanded`).
- **Game 1, turn 4:** it activated Bottomless Trap Hole and Mirror Force on
  its own turn. My only monster was face-down, so both hit nothing
  (`a35-turn4-expanded`).
- **Game 1, turn 8:** it paid half its LP (3850) for Solemn Judgment with
  nothing to negate (`g1-007-t9-botdone`).
- **Game 1, turn 20:** it activated Sakuretsu Armor on its own turn
  (`g1-036-t21-botdone`).
- **Game 2, turn 8:** it activated Magic Cylinder on its own turn, and nothing
  happened.
- **Game 2, turns 16-20:** it Flip Summoned Stealth Bird (700 ATK) and two
  Marshmallons (300 ATK) into attack position at 1400 and 700 LP, against my
  face-up 1000-ATK Sangan. That gave me the game on turn 21 (`g2-070`,
  `g2-076`, `g2-090-victory`).
- **Match 4, Easy, turn 2:** it cast Cost Down with nothing in hand to
  discount (`g4-010-cost-down-log`).
- **Unfair:**
  - The bot Tribute Summons (Armed Dragon LV5, game 1 turn 16) and I cannot.
  - Its traps fire on its own turn as removal (Mirror Force, game 2 turns 4
    and 12), while mine never fire.
  - Its Mirror Force kills without an attack.
