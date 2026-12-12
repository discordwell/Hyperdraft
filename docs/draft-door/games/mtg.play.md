# MTG — player's note (2026-12-12)

Played in a headless Chromium driven by real clicks, drags and right-clicks
against the local copy (client 127.0.0.1:5273, server 127.0.0.1:8130, branch
`hd-bots`). No server API was called. Difficulty was the default, medium.

- Game 1 (`ce7548b0`): "Open match — Magic" with no changes. I had Azorius
  Control, the bot had Mono-Red Aggro. I lost on turn 16, 18 life to −1.
- Game 2 (`0470781e`): Customize → my deck Mono-Red Aggro, the bot's Azorius
  Control. My driver's pass loop skipped my own turns after turn 1, so I
  played one land and one creature and lost on turn 14. It still shows the
  hand-ability exploit (break 3) and the bot's play with no pressure on it.
- Game 3 (`ced15a77`): the same pairing as game 2, played with care. I won on
  turn 9, 20 life to −3.
- A fourth match (`cc190fe1`) was opened only to count words, try
  right-click, the ⌥P overlay and Graveyard, then conceded.

Screenshots: `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/mtg/shots/`
(234 files). A name below such as `17-iceberg-confirm` is the file
`17-iceberg-confirm-1440.png`; files ending `-1024` are 1024×768. Steps 06–42
are game 1, 44–47 game 2, 48–60 game 3, 62–64 the fourth match.
The console showed no page errors. It showed React Router future-flag
warnings, a React "unique key" warning from `ChoiceModal`, and one HTTP 400 on
`/api/match/0470781e/action` (a click the server refused).

## The first minute

1. **Getting in.** On the front door I took "Draft" (`01-frontdoor`). On the
   Draft page Magic is already selected on the rack (`02-draft`).
   - "Open a match" only scrolls down to "Configure Magic." (`05-game-start`).
   - "Open match — Magic ↵" starts a game at once with Azorius Control against
     Mono-Red Aggro on medium. Neither deck is named or described anywhere
     before the game (`06-game-t0`).
   - "Customize ↓" shows two pickers of 46 decks each. Many names repeat:
     "Mono-Red Aggro · Aggro" appears five times and "UB · Midrange" four
     (`03-customize`).
2. **What I had to guess.**
   - Which deck I had and what it wants to do.
   - That "? · rules sheet" is a key hint, not a link. Clicking it does
     nothing; pressing `?` opens the sheet (`03-rulesheet`, `04-rulesheet-key`).
   - How to cast. Dragging works for lands and untargeted spells. A button
     click only selects the action; a second button, "Confirm Action", casts
     it. At 1440×900 "Confirm Action" sits half off the right edge
     (`17-iceberg-selected`).
   - What the "Activate Floodfarm Verge: {T}: Add {W}." buttons are for. They
     fill the action panel with one or two buttons per land.
   - That my hand of 6 was a mulligan the game took for me (break 8).
   - That my creatures attack by themselves (break 1).
3. **What told me how to play.** Two lines: the hand header "Drag cards to play
   lands or cast spells" and the footer tip "drag cards from your hand to play
   lands or target spells". The `?` rules sheet covers zones, turn
   structure, the win condition and the stack. It says nothing about how to
   cast, attack, block or pass, and says "Twelve real Standard sets". (149
   words by the counting rule under Text, headings included.) The
   Draft page says "No metas, no tutorial — read the rules and figure it out."

## Breaks

Worst first. Each line gives the steps and the screenshot.

1. **You cannot choose attacks or blocks.** In game 3, turn 3, I passed
   priority in Begin Combat. Hired Claw was tapped as an attacker and its
   attack trigger went on the stack; I was never asked (`52-zhao-resolved`).
   Every legal creature attacks every turn, and blocks pair the first blocker
   with the first attacker (`src/server/session.py:2122-2165`). In game 3,
   turn 9, the bot's 6/7 blocked my 1/2 while 7 damage killed it
   (`60-g3-now`). This is read from the result: Hired Claw went to my
   graveyard, and exactly Zhao's 2 plus Lynx's 5 reached the bot.
2. **Mana stays in the pool from turn to turn.** In game 1, turn 11, I tapped
   my three lands. "Cast Day of Judgment" ({2}{W}{W}) appeared and resolved
   (`30-tapped-all`, `31-doj-cast`). On turn 13 I did it again with three
   lands (`33-t13-tapped`). The bot cast Marang River Regent ({4}{U}{U}) on
   four lands in game 3, turn 8. No floating mana is shown anywhere.
3. **A creature in hand makes mana.** In game 2, turn 1, the action panel
   offered "Activate Zhao, the Moon Slayer: As long as Zhao has a conqueror
   counter on him, nonbasic lands are Mountains…", which is his static text,
   from my hand. I confirmed it. "Cast Burnout Bashtronaut" then appeared,
   and Bashtronaut was cast with no land in play (`45-zhao-activate`,
   `46-bash-no-land`). The offer comes back in every priority window of every
   game with Zhao in hand.
4. **Aang's Iceberg does not exile, and its choice hangs.** In game 1, turn 7,
   I cast it from the action panel.
   - The first prompt was "Scry 2" over two rows labelled `f44db5a4` and
     `08ff27bd`. Scry belongs to its Waterbend ability, not its ETB
     (`17-iceberg-confirm`).
   - After Confirm the modal closed. The panel then showed "Waiting for
     pending choice; use /choice" with no modal and nothing to click
     (`18-after-scry`).
   - Only a page reload brought up "Select Target: Exile up to one other
     target nonland permanent" (`19-reload`).
   - I picked Hexing Squelcher and confirmed. Squelcher stayed on the
     battlefield, and my life went 14 → 11 with nothing shown
     (`21-after-exile`).
5. **Seam Rip does nothing.** In game 1, turn 9, I cast it. Both the spell and
   its ETB trigger resolved with no target prompt, and nothing was exiled
   (`24-seamrip`, `26-seamrip-trigger`).
6. **Spree is uncastable.** Three Steps Ahead is the example.
   - With three untapped lands, clicking it says "Not playable right now"
     (`29-click-tsa`).
   - Once the lands are tapped it is offered. The mode chooser then shows
     three empty rows numbered 1–3 (`38-tsa-cast`). The server sends each
     mode as `text` (`src/engine/spree.py:652-655`); the modal prints
     `option.label` (`frontend/src/components/actions/ChoiceModal.tsx:590`).
   - Picking row 2 (draw three) and confirming drops the spell. On the
     second try it also passed my main phase: the step moved to Begin Combat
     with the card still in hand (`39-after-spree`, `40-after-spree2`).
7. **Warp is not offered.** Nova Hellkite with three lands in play (warp
   {2}{R}) says "Not playable right now" and gives no reason
   (`54-hellkite-click`).
8. **The game mulligans for you, and badly.** Two of the three default-deck
   openings handed me 6 cards with one land, and I was never asked
   (`06-game-t0`, `62-g4-opening`). After a mulligan, the card put on the
   bottom is scored land = 5 and spell = 10 − number of `{` in its cost. A
   kept two-land hand of Azorius spells therefore bottoms a land
   (`src/engine/game.py:1019-1034`). The bot went to 5 cards in game 3
   (`48-g3-start`).
9. **Spells with no legal target are cast.** The bot cast Sear (creature or
   planeswalker only) at me with no creature on my side, in game 1, turn 4
   (`12-pass-10`). It cast No More Lies in its own upkeep with an empty stack
   in game 3, turn 6 (`56-pass-1`).
10. **A refused action counts as your pass.** "Activate Zhao" moved the step
    from Upkeep to Main. The failed Spree cast moved Main to Begin Combat.
    No message is shown.
11. **The pinned card covers the Pass button.** After a right-click on a
    battlefield card, the pinned panel sits over "Pass Priority". Five
    clicks on Pass timed out until I dismissed it (`11-pass-1`).
12. **The board does not fit the screen.**
    - At 1440×900 the page was 1542 px wide on turn 1, and the action panel
      was cut off at the right (`07-game-t0-full`).
    - The hand is below the fold, so dragging a card from hand onto an
      opponent's creature cannot be done. In game 1, turn 7, the hand card was
      at y = 1223 and Hexing Squelcher at y = 203 on a 900 px screen; the drag
      failed (`15-iceberg-drag`, `16-after-verge-top`).
    - At 1024×768 the page is 1424 px wide. The action panel is entirely off
      screen, and the hand starts about 1,330 px down (`32-t13-main-full-1024`).
13. **Floodfarm Verge offers its blue ability unconditionally.** "Activate only
    if you control a Plains or an Island" was offered on turn 1 with no Plains
    or Island in play (`08-after-drag-land`). I did not prove that it then
    produced {U}.
14. **The "Live now" match is fake.** "LIVE NOW · Currently at turn 4 of
    HD-8F4A" on the Draft page opens "SPECTATING · FAILED · Game not found",
    and the console shows three 404s (`04-livenow`).
15. **The end screen is a dead end.**
    - "Defeat · Your opponent has won the game." gives no cause and no button
      to play again or to leave, except "← LAB" in the header.
    - The action panel still says "Auto-passing · Waiting for opponent…", and
      CONCEDE stays (`42-end-full`).
    - On "Victory!" the panel still offers "Cast Lightning Strike" and
      "Pass Priority" (`60-g3-now`).
16. **The Game Log is always empty.** It reads "No events yet." in every
    game. ⌥P opens "The cards are an event stream." filled with made-up
    events about "Bob" and "Alice" ("Bob casts Lightning Bolt targeting
    Alice"), footnoted "Demo events — match log is empty." (`63-pipeline`).
17. **Developer text reaches the player.** "Waiting for pending choice; use
    /choice" appears in a red box (`src/server/session.py:1081`,
    `18-after-scry`).
18. **Wrong "LEGENDARY" banner.** The banner played when the bot's Marang River
    Regent entered, though its type line is "Creature — Dragon"
    (`47-pass-14`).
19. **Escape does not close the Graveyard modal.** The rules sheet opened on
    top of it (`63-rules-in-game`).

## What is not clear

- **The bot's turn happens out of sight.** When my lands are tapped, "Smart"
  auto-pass runs the bot's whole turn in one click. It is on by default.
  - Game 1, turn 2: life 20 → 18. Turn 4 upkeep: 18 → 16. Turns 7–8:
    14 → 11. Turn 12: 5 → 2 as Sunspine Lynx entered.
  - Game 3, turn 8: the opponent went 7 → 5 on its own turn and a 6/7
    appeared.

  In each case the screen showed only the new numbers (`31-doj-cast`). It
  needed a log line per bot action, and a pause or a recap before my turn
  starts.
- **Where life went.** Life totals change with no source shown. My own total
  is in the bottom-left bar, which is often below the fold. The screen needed
  a floating number on the player with the source card.
- **Combat.** An attacker shows only "TAPPED" and a faint outline. There is no
  arrow, no defender, and no damage number. Tapped cards rotate and overlap
  until their names cannot be read (`55-pass-5`, `27-pass-11`). The screen
  needed attack arrows, damage numbers, and readable tapped cards.
- **What the bot cast.** The stack shows "Sear (spell) Controlled by:
  Opponent" with no text and no target. The priority toast "YOU HAVE PRIORITY
  · Respond / Pass" covers the stack (`12-pass-10`, `34-doj2-resolved`). The
  opponent's graveyard is not shown anywhere, so a resolved spell is gone. The
  screen needed card text and target on the stack, and the opponent's
  graveyard.
- **Why a move was refused.** "Not playable right now" never says why
  (`29-click-tsa`, `54-hellkite-click`). A refused action passes silently.
  The screen needed the reason, such as "needs {U} and 2 more" or "warp not
  supported".
- **What the scry cards are.** The scry rows are raw ids (`17-iceberg-confirm`).
  The client labels an unknown option with its id
  (`ChoiceModal.tsx:80-82`). It needed card names.
- **Turn and priority are confused.** "Your Turn to Act" also shows during the
  bot's turn whenever I hold priority. It needed separate "Your turn" and
  "Your priority" marks.
- **Floating mana.** It is never shown, though it carries over (break 2).
- **Decks.** Nothing says what a deck is or how it plays. The two pickers have
  46 rows with duplicate names.
- **The opponent's mulligan to 5** is not mentioned anywhere.
- **Why I lost.** The Defeat screen names no cause. Sunspine Lynx's ETB had
  dealt the last 3.

## Text

Words are counted as whitespace-separated tokens that hold a letter or digit,
from the rendered DOM at 1440×900 with the page scrolled to the top.

- **Board at rest.**
  - Turn 1, opening hand of 6 (fourth match): 285 words on the page, 276 of
    them inside the viewport.
  - Game 3, turn 9 (6 permanents against 5, 4 cards in hand): 368 on the
    page, 160 inside the first viewport.
  - The action panel adds one or two buttons per untapped land: 6 words for
    "Add {W}", 16 for Floodfarm Verge's blue ability. With two Verges and an
    Anchorage that is 53 words of buttons.
- **Card faces in hand** (name, cost, type, full rules text with reminder
  text, P/T):
  - Day of Judgment: 10 words.
  - Hexing Squelcher: 30.
  - Marang River Regent: 47.

  Others seen in play: Lightning Strike 13, Get Lost 35, Burnout Bashtronaut
  53, Aang's Iceberg 53, Nova Hellkite 60.
- **Longest face seen in play** (Nova Hellkite, 60): "Nova Hellkite 3 R R
  CREATURE — Dragon Flying, haste When this creature enters, it deals 1 damage
  to target creature an opponent controls. Warp {2}{R} (You may cast this
  card from your hand for its warp cost. Exile this creature at the beginning
  of the next end step, then you may cast it from exile on a later turn.)
  4/5". At 1440×900 the bottom of every hand card is cut off by the fold, so
  most of that text is not readable without scrolling.
- **Flavor text.** None appears anywhere: not on faces, not in the detail
  panel, not in the click modal.
- **What right-click does today.**
  - On a battlefield card it pins a parchment panel at the right: name, cost,
    art, type, the same rules text, P/T and "PINNED · CLICK TO DISMISS". The
    panel covers the Pass button (`11-rightclick-lantern`, break 11).
  - On a hand card it does nothing (`08-rightclick-tsa`, `63-rightclick-hand`).
  - Left-click on a hand card opens a modal with the full text and CAST /
    CLOSE (`29-click-tsa`).
  - Hovering a hand card only lifts it (`08-hover-doj`). I did not test hover
    on a battlefield card.

## What the bot did that a person would find stupid or unfair

- **Game 1, turn 4 (bot Mono-Red).** It cast Sear, which hits only creatures
  and planeswalkers, while I had neither. Both its Mountains were already
  tapped for Hexing Squelcher (`12-pass-10`). It spent a card on nothing,
  using banked mana.
- **Game 1, turns 2 and 4.** It burned my face for 2 twice before it had a
  creature in play. That is defensible for a burn deck, but it left nothing
  for the Squelcher-and-Lynx turns.
- **Game 3, opening (bot Azorius).** It mulliganed to 5 (`48-g3-start`).
- **Game 3, turn 6.** It cast No More Lies in its own upkeep with nothing on
  the stack, throwing away its counterspell (`56-pass-1`).
- **Game 3, turn 8.** At 7 life against my attacking board it lost 2 life on
  its own turn, going 7 → 5. Hallowed Fountain arrived that turn untapped,
  so my guess is that it paid 2 for the shockland; the screen did not say.
  It then cast Marang River Regent, a 6-drop, on four lands using
  carried-over mana.
- **Game 3, turn 9.** At 4 life it blocked Hired Claw (1/2) with its 6/7 and
  let Zhao (2) and Sunspine Lynx (5) through for lethal. Blocking the Lynx
  would have left it at 2 (`60-g3-now`). The blocks come from the server's
  first-blocker-to-first-attacker rule, not from the AI (break 1).
- **Unfair, both ways.** The carried-over mana pool (break 2) lets either side
  cast spells it cannot pay for this turn. The bot used it in game 1 (Sear)
  and game 3 (Marang); I used it for both Day of Judgments in game 1.
- **Not stupid.** In game 1 the bot cast Sunspine Lynx twice into my three
  nonbasic lands, on turns 12 and 16, which is the deck's best line against
  Azorius, and the second one killed me.
