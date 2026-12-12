# Pokémon TCG — player's note (2026-12-12)

Played in a headless Chromium driven by real clicks, drags and right-clicks
against the local copy (client 127.0.0.1:5273, server 127.0.0.1:8130, branch
`hd-bots`). No server API was called.

- Game 1: 1440×900, "Open match" (difficulty left at the default, medium).
  I had Fire, the bot had Water. I won 6 Prizes to 4 on turn 35.
- Game 2: 1024×768, "Customize → Hard → Play vs AI". Fire against Water again.
  I lost 1 Prize to 6 on turn 26.
- A third match was opened only to count words, test right-click and concede.

Screenshots are in
`/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/pokemon/shots/`
(184 files). `g0-*` is game 1, `g1-*` is game 2 and `g2-*` is the third match.
The console showed no page errors in any game, only React Router
future-flag warnings.

## The first minute

1. **Getting in.** The front door has two cards; I took "Draft → Enter"
   (`g0-00-front`). The Draft page lists ten engines. Clicking "Pokémon" shows
   "Configure Pokémon" with two ways in: "Open match — Pokémon" and
   "Customize ↓", which hides a second button, "Play vs AI"
   (`g0-04-customize`). "Open match" started a game at once without asking for
   a difficulty or a deck (`g0-05-after-open-match`).
2. **What I had to guess.**
   - Which of the two start buttons to use.
   - What the difficulty was.
   - Which deck I had. The page says "Charizard ex vs Mewtwo VMAX"; there is no
     Mewtwo, and the deck is dealt at random and never named.
   - Who went first.
   - That the attack buttons and End Turn exist at all. At 1440×900 they sit
     below the fold; at 1024×768 the whole hand is below it too.
   - That Energy is attached by dragging it onto a Pokémon. A red
     "Attach Energy" label appears only once a drag has started (`g0-09`).
   - That clicking a Trainer opens a Play/Close box (`g0-11`).
   - My opening Active was picked for me. In game 2 it was a Pidgey
     (`g1-07-game2-reloaded`).
3. **What told me how to play.** Nothing on the game screen. Hovering a card
   opens its rules panel, and that is the only help. The Draft page's
   "? · rules sheet" is a hint, not a link. Pressing `?` there with Pokémon
   selected opened the **Magic** rules sheet (`g1-02-question-key`). Inside a
   game, `?` opens the Pokémon sheet (`g2-11`), but nothing in the game says
   that the key exists. That sheet is about 180 words and says
   "You take one [Prize] each time you knock out an opposing Pokémon". In game
   2 the bot took 2 Prizes for my Charizard ex, going from 3 to 1
   (`g1-T21-after-bot` → `g1-T23-after-bot`).

## Breaks

Worst first. "Steps" are what I did; the screenshot shows the result.

1. **Attacks are not checked for Energy.**
   - Steps: game 1, turn 1. Attach one Fire to Growlithe and scroll to the
     action bar. Click "Flare (30)", which costs {R}{C}.
   - Result: Lapras took 30 (3 damage counters) from a 1-Energy Growlithe
     (`g0-17-flare-300ms`).
   - Every attack button is always red and enabled. Heat Tackle ({R}{R}{C}) is
     enabled with 2 Energy (`g1-27-boss-riolu-attach`).
2. **The bot's turn is invisible.**
   - Steps: end any turn.
   - Result: the bot's whole turn resolves before the next frame. In game 1,
     turn 4, my Growlithe vanished, a Prize disappeared from the bot's row, and
     its bench grew by three (`g0-26b-after-bot-turn4`).
   - The log lists only my own actions and "Turn N – Player's turn". No bot
     action, KO or Prize is ever logged in either game (`g0-48-log-t19`).
3. **The game-over box traps the player.**
   - Steps: win or lose.
   - Result: "Victory! You collected all your prize cards!" or
     "Defeat — Your opponent wins!" appears with no button. Escape and clicks
     outside do nothing. The overlay also covers "← Lab", and a click there
     lands on the overlay (`g0-64b-escape-victory`, `g0-65`, `g1-37`).
   - The browser's Back button is the only way out.
4. **A second match in the same tab shows an empty board.**
   - Steps: finish a game, press Back to /draft, start another Pokémon match.
     It made no difference whether I used "Play vs AI" or "Open match".
   - Result: a blank green board with "Waiting for opponent…". The sidebar
     still holds the previous game's 50 log lines, and the board was still
     blank after 21 seconds (`g1-04`, `g1-05`, `g2-00`, `g2-01`).
   - A page reload shows the new game (`g1-07`, `g2-02`).
5. **The controls do not fit the screen.**
   - At 1440×900 the page is 958 px tall. The attack buttons, Retreat and End
     Turn sit at y≈914–950, below the fold, whenever the page is scrolled to the
     top (`g0-05`, `g0-16`).
   - At 1024×768 the hand and the action bar are both below the fold. Scrolling
     down to them hides the opponent's Active (`g1-07`, `g1-08`).
6. **The log reports things that did not happen.**
   - Evolution: I dragged Wartortle onto Lapras (Wartortle evolves from
     Squirtle). The board did not change, Wartortle stayed in my hand, and the
     log said "Player evolved into Wartortle!" (`g2-12b`). No refusal was shown.
   - Attack: on turn 1 of game 2 I went first and had not drawn (deck 47). I
     clicked "Bite". The turn ended and the log said
     "Growlithe attacked with Bite for 10!", but both of the bot's Squirtles
     were still 70/70 (`g1-13b`, `g1-14`).
7. **The first-turn rules change from game to game.**
   - Game 1, my first turn ("Turn 1"): I had already drawn a card (deck 46).
     Professor's Research resolved and an attack landed (`g0-13`, `g0-17`).
   - Game 2, my first turn ("Turn 1"): I had not drawn, and the attack did
     nothing (break 6).
   - The screen never says who goes first or what the first player may not do.
     I could not find the cause from the screen.
8. **Cards are spent with no effect and no message.**
   - Rare Candy with no Stage 2 in hand: discarded, log says "played"
     (`g0-29c`).
   - Ultra Ball with only one other card in hand: discarded, no search, deck
     count unchanged (`g0-49b`, `g0-49c`).
   - Judge: the Supporter is used up, nobody's hand changes, and both decks
     stay the same size (`g0-53b`).
9. **Card text the screen shows but does not apply.**
   - Twin Cannons says "Discard 2 Energy from this Pokémon". After it knocked
     out my Charizard ex, Blastoise ex still had all 3 Water (`g1-T23-after-bot`).
     So the bot can fire 280 every turn.
   - Heat Tackle says "This Pokémon also does 30 damage to itself". The Info
     panel showed Arcanine at 130/130 after the attack (`g0-63c`). That attack
     ended the game, so this reading is weaker.
   - Icy Wind says the target "is now Asleep". My Growlithe took Icy Wind
     twice, showed no status either time, and attacked normally on my next
     turn (`g0-17`, `g0-18`). Waking up is a coin flip at checkup, so this is
     weak evidence on its own.
10. **The human never makes the choices the cards give.**
    - The opening Active (Pidgey, `g1-07`).
    - The Pokémon promoted after a KO (`g0-26b`, `g1-T21-after-bot`).
    - The Nest Ball target: it fetched a Pidgey when Charmander was the plain
      pick (`g0-51b`).
    - The three Super Rod cards (`g0-46c`).
    - Switch, Boss's Orders and Potion do ask (`g1-10`, `g1-21`, `g0-58a`).
      Each one renders two "Confirm" buttons, and one of them is hidden behind
      the other.
11. **Text that is wrong.**
    - The Draft page says "Charizard ex vs Mewtwo VMAX".
    - After the game ends, the header still reads "YOUR TURN" (after a win) or
      "OPPONENT" (after a loss), and the sidebar still says "Your Turn"
      (`g0-64b`, `g1-37`).
    - Knocked-out Pokémon in the discard view keep their damage badges (12, 20,
      20) (`g0-35-discard-view`).
12. **Smaller defects.**
    - The log keeps only the last 50 lines, and its counter stops at "50"
      (`g0-48`).
    - Every action is followed by a duplicate "Turn N – Player's turn." line.
    - A right-click pin is not cleared by Escape, by a click elsewhere, or by
      clicking "Pinned · click to dismiss" (`g2-07`, `g2-09`).

Concede works. It asks with a native `confirm()` and then returns to /draft.

## What is not clear

- **What the bot did.**
  - The board jumps and nothing names the bot's plays. In game 2, turn 14, my
    hand went from 1 card to 7 different cards. Only the bot's discard pile,
    two clicks deep, showed that it had played Iono (`g1-31`).
  - Boss's Orders, Switch, Super Rod and Potion were likewise visible only in
    the bot's discard (`g0-36`, `g0-39`, `g1-24`).
  - Needed: a log line per bot action, and the acting card highlighted.
- **Whose turn, and whether my click took.**
  - "Your Turn" sits in the centre strip and the sidebar. In game 1 I never
    saw "Opponent's Turn".
  - In game 2 one attack took more than 3 seconds to resolve, with no sign
    that the click had registered (`g1-T25-before-action` → `g1-36`).
  - Needed: a pending state on the clicked button, and a visible bot turn.
- **KOs and Prizes.**
  - A knocked-out Pokémon just disappears and one Prize box goes dark. There
    is no "KO" and no "+1 Prize" (+2 for an ex).
  - The end box does not say how many Prizes each side took.
- **Current HP.**
  - The card face shows maximum HP ("80 HP"). Damage shows as a red badge
    counting damage counters ("6" = 60 damage), and the badge covers part of
    the HP number (`g0-18`).
  - Needed: remaining HP as a number on the card.
- **Bench Energy.**
  - Benched Pokémon show only name and HP. Attached Energy appears only on
    hover (`g0-24`, `g0-27a`).
  - Needed: Energy pips on bench cards.
- **What an attack will do.**
  - The buttons show cost pips but not whether the cost is met. The Fire pip
    is a red ring on a red button and hard to read (`g0-42a`).
  - No damage after Weakness is shown. Water doubles against every Fire
    Pokémon here.
  - The Active card face leaves out attack effects. Icy Wind's "Asleep" is
    only in the hover panel (`g2-10-hover-Lapras-active`).
- **Why a move was refused.**
  - A second Energy drag simply does not drop (`g0-25c`).
  - Wrong evolutions, Rare Candy and Ultra Ball fail silently (breaks 6 and 8).
  - Needed: a short reason at the drop point.
- **Where a card can go.**
  - Dragging Charmeleon lights up every Pokémon I have, Growlithe included
    (`g0-28a`).
  - Retreat lights up the bench with no instruction (`g1-19`).
- **Jargon.**
  - "W: Lightning", "R: Fighting" and "RC: 2" on card faces.
  - "Type R" and "Type W" in the choice boxes (`g1-10`).
  - "SUPPORTER" with no word that it is one per turn.
- **Who goes first, and the first-turn rules.** Never stated (break 7).

## Text

Counted from the DOM, as visible text nodes inside the viewport, with the mouse
parked off the cards.

- **Board at rest** (1440×900, my turn 1, 6 cards in hand, no panel open):
  154 words. 119 are in the play area and header, and 35 are in the sidebar
  (`g2-03-rest-1440`). Scrolling to the action bar adds about 8 more.
- **Three typical card faces:**
  - Active Pokémon (Lapras): 13 words: "130 HP Lapras Icy Wind 30 Splash Arch
    100 W: Lightning RC: 2". Charizard ex has 14.
  - Supporter in hand (Professor's Research): 10 words: "SUPPORTER Professor's
    Research Discard your hand and draw 7 cards."
  - Pokémon in hand (Wartortle): 3 words: "100 HP Wartortle". An Energy in hand
    has 1 word ("Water"), and a bench card has 2 ("Charmander 70/70").
- **Worst offenders:**
  - Rare Candy in hand: 40 words, 37 of them rules text in 7 px type, clipped
    at the card's bottom edge: "Choose 1 of your Basic Pokemon in play. If you
    have a Stage 2 card in your hand that evolves from that Pokemon, put that
    card onto the Basic Pokemon to evolve it, skipping the Stage 1."
  - Iono's face carries 21 words in the same 7 px type.
- **Hover panels:** Wartortle 13 words, Growlithe 13, Lapras 22, Rare Candy 39.
  Charizard ex adds "Worth 2 prize cards when KO'd".
- **Flavor text:** none, anywhere. No card face, hover panel or discard view
  shows any.
- **Right-click today** pins the same rules panel that hovering already opens,
  marked "📌 Pinned · click to dismiss" (`g2-05`). That pin then sticks
  (break 12). Hovering any card opens the full panel, so the rules text
  appears without a right-click.

## What the bot did that a person would find stupid or unfair

Game 1, medium, bot playing Water:
- **Turn 10:** played Switch and Super Rod. It ended with a Riolu in front and
  attached no Energy to it. Riolu's only attack needs {F}, and the Water deck
  has no Fighting Energy. A Squirtle holding a Water Energy stayed on the
  bench, and the bot did not attack (`g0-38c`, `g0-39`).
- **Turns 12–16:** each turn it retreated a damaged Pokémon and paid a Water
  Energy to do it. It put Riolu or Pidgey in front and mostly did not attack.
  By turn 17, four Water were in its discard (`g0-43b`, `g0-45`, `g0-46c`).
- **Turn 20:** my Charmeleon had 20 HP left, and its Active Squirtle had Water
  Gun (40) paid for. Instead of taking the free KO and Prize, it retreated the
  Squirtle and passed (`g0-50b`).
- **Turns 22–32:** six turns with no attack while my damaged Charmeleon stayed
  in front. It evolved Blastoise ex on turn 26, then took until turn 34 to give
  it the 2 Energy that Surf needs (`g0-51b` … `g0-61`). It lost 4–6.

Game 2, hard, bot playing Water:
- **Turns 2 and 4:** it used both Boss's Orders to drag my Pidgey, which had no
  Energy, into the Active spot, then attacked with nothing either turn. On
  turn 4 it also used Potion on a Riolu with 10 damage that can never attack
  (`g1-13b`, `g1-17`, `g1-23`, `g1-24`).
- **Turns 10–18:** after I pulled its Riolu into the Active spot with Boss's
  Orders on turn 9, it left the Riolu there for five turns. It never retreated
  it, even while stacking Water on a benched Lapras (`g1-28`, `g1-30`,
  `g1-T13-after-bot`).
- **By turn 20:** it had stacked 6 Water on one Lapras. It needs 3
  (`g1-T19-after-bot`).
- **Unfair (rules, not judgement):** on turn 24, Twin Cannons did 560 to my
  Charizard ex, and the bot kept the 2 Energy the card says to discard
  (break 9). On top of that, the bot's turn is never shown, so I could not
  see how it built the attack.
- It won 6–1. It won because Water's damage doubles against Fire and because
  of Twin Cannons, not because of anything it planned. Its first eighteen
  turns produced one KO.
