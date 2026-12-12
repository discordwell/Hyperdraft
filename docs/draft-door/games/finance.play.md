# Finance — player's note (2026-12-12)

I played in headless Chromium (Playwright), using real clicks, drags and right-clicks, against the local copy (client 127.0.0.1:5273, server 127.0.0.1:8130, branch `hd-bots`). I made no server API calls. The driver did save the JSON responses to the page's own requests. I used them only to find causes. Two small Python probes each built one game without playing a turn, to explain a number I saw on screen (`probe_power.py` and `probe_tough.py`, a few seconds each). The load average was 157 at the start and 65 at the end.

| Game | Settings | Viewport | Result |
|---|---|---|---|
| 1 (`4be5a0d8`) | "Open match — Finance" with no changes: Medium. My deck was High Frequency (HF), the bot's was Quant. | 1440×900 | I won on turn 13 (my 7th turn), 28–0. On turn 11 I held back lethal so I could see the bot attack (break 1). |
| 2 (`a6248bb3`) | Customize. My click on Hard missed, so the game ran at Medium (`g2-01`). | 1024×768 | I won on turn 9 (my 5th turn), 30–0. |
| 3 (`1b8709f9`) | Customize, Hard (`g3-00`). | 1440×900 | I won on turn 9 (my 5th turn), 30–0. |
| — (`6b870a17`) | Defaults, opened only to test the in-game `?` key and ⚙ | 1440×900 | I left it at turn 1. The server's 300 s waits will end it. |

Turn numbers count both players' turns, as the screen shows them. My turns were the odd ones.

Screenshots: `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/finance-play/shots/` (109 files). The prefixes are:
- `f-`: front door and Draft page;
- `g1-` to `g3-`: the three games;
- `t-`: word counts;
- `u-`: rules key and settings.

Ignore `g1-15` (the driver's click missed) and `g2-01` (Hard was not selected). The game pages logged no page errors.

Every card image request returned 404: first `/api/card-art/finance/fina/<slug>.png`, then `/finm/`. The cause is local: this worktree's sparse checkout has no `assets/` folder, and `git ls-tree` shows 150 FINA PNGs on the branch. I do not count it as a product break. Every card showed the candlestick fallback.

## The first minute

- **Getting in.**
  - On the front door, "Draft → ENTER" opens a rack of 10 engines (`f00`, `f01`). The Finance row reads "YIELD · LEVERAGE · THE LONG SHORT · novel rules".
  - Clicking it changes section 02 to "Configure Finance. Yield, leverage, and the long short." (`f03`). "OPEN MATCH — FINANCE ↵" starts a Medium game at once.
  - "Customize ↓" offers only Your Name and Difficulty. It says "Finance TCG uses the default 40-card asset deck." (`f04`). The page offers no deck choice, deck name or opponent name. I was always HF, on the play, against Quant.
- **What I had to guess.**
  - **Where my hand was.** At 1440×900 the hand starts at y=830. Only the top art strip of each card shows; names, costs and text are below the fold (`g1-00-start`). At 1024×768 the hand starts at about y=905. The first screen there is the header plus four side panels (`g2-02-start-1024`).
  - **The words.**
    - Liquidity is the mana, shown as "1L" on cards.
    - Capital Reserve is life.
    - "Alpha Strike" appears on all 6 of my game-1 opening cards, with no explanation anywhere on the board.
    - "BOOK", "LIQUID'D" and "STRUCTR" in the Firm Status panel are the deck, the graveyard and the Structure count.
  - **How to attack.**
    - Click your own Trader. An "⚔ ATTACK DIRECT" button then appears inside the phase box (`g1-14`).
    - Clicking it adds only a feed line, "Player declared attackers.", and marks nothing on the board (`g1-17`).
    - Damage happens only when you press CLOSE MARKET.
    - The same button, with the same label, must then be pressed again to end the turn. Nothing says that the first press runs combat.
- **What told me how to play.** Three things, and only two of them are on the board.
  - Two one-line hints: "YOUR TURN — CLICK A CARD TO INSPECT, THEN PLAY", and, after selecting a Trader, "TRADER SELECTED — CLICK AN ENEMY TRADER OR "ATTACK DIRECT"". The second hint is wrong about enemy Traders (break 6).
  - **The rules sheet.**
    - In the game, the unlabelled `?` key opens a 149-word "FIN · RULES SHEET" (`u-01`). No button on the board points to it.
    - It lists zones, phases and the win condition. One paragraph covers Leverage, which I never met.
    - It never explains Alpha Strike, Arbitrage, the Dark Pool, how to attack or how to block.
    - It says Pre-Market will "pay interest". Nothing like that happened in three games.
  - **On the Draft page,** the "? · rules sheet" label does nothing when clicked (`f06`). Pressing `?` there with Finance selected opens the **Magic** sheet (`f07`).
  - There is no wiki and no introduction.

## Breaks, worst first

1. **When the bot attacks, the game freezes for about 6 minutes, and then I have lost the chance to block** (game 1, turn 12).
   - Steps:
     1. End your turn while the bot has a Trader with more power than your weakest Trader's toughness. In game 1 that was Market Maker 2/4 against my Spoofing Algo x/1.
     2. The bot plays four cards and taps Market Maker. Its tile tilts (`g1-41`).
   - Result:
     - The page then sits on "TRADING SESSION · TURN 12" with "AWAITING OPPONENT", and CLOSE MARKET is disabled. No block prompt appears. Nothing in the feed says that an attack happened.
     - I ended my turn at 20:18:38. The screen was still frozen at 20:24:19 (`g1-42` to `g1-47`). By 20:24:31 it was my turn 13, and my Capital had gone 30 → 28 with no feed line (`g1-48`).
   - Cause: the engine waits 300 s for the human's block (`src/server/modes/finance.py:129`, `src/engine/finance_turn.py:475-480`). The board draws its block panel only from a `finance_combat` field that the server never sends (reader's note §6, break 1).
2. **Cards in your deck change your Traders' numbers, and the change is real damage.**
   - What I saw:
     - On turn 1 my first Retail Flow Chaser, printed 1/2, showed 3/2 (`g1-09`).
     - On turn 3 it attacked alone with Alpha Strike (+3), and the bot went 30 → 24, a loss of 6 where the rule gives 4 (`g1-18`).
     - The bot's Risk Manager, printed 1/4, showed 1/9. Its Correlation Traders, printed 2/4, showed 2/8 (`g1-30`, `g1-41`).
   - Probe (`probe_tough.py`, nothing on the battlefield):
     - every HF Trader is +2/+0;
     - every Quant Trader is +0/+2 to +0/+5. For example, Statistical Arb Clerk is 1/2 → 1/4, Mean Reversion Bot 1/4 → 1/9 and Drawdown Controller 2/5 → 2/10.
   - Cause:
     - `create_object` registers `setup_interceptors` in every zone (`src/engine/game.py:326-333`).
     - `get_power` and `get_toughness` apply every QUERY interceptor without checking where the source is (`src/engine/queries.py:28-42, 64-78`).
     - The Finance static filters never check that their own card is on the battlefield. For example, HFT Feed Colocation (`src/cards/finance/fina/high_frequency.py:2012-2020`) applies twice from the library, and it also boosts Traders without Alpha Strike. Quant's Portfolio Construction Desk, Correlation Trader and Risk Attribution Model behave the same way.
     - The shared helper `make_static_pt_boost` does check (`src/cards/interceptor_helpers.py:615`).
     - Probe (`probe_power.py`): 8 such interceptors are live at game start, all from LIBRARY or HAND.
     - Playing the Colocation changed nothing: my Traders stayed 3/2 and 4/1 after it entered (`g1-21`).
3. **The winning attack never shows.**
   - Steps:
     1. Attack for lethal.
     2. Press CLOSE MARKET.
   - Result:
     - In games 1 and 2 the board had not changed 4 s and 8 s after the click, when my driver closed the page (`g1-50`, `g2-18`).
     - In game 3 I stayed on the page for 45 s. After 30 s a red bar read "action timed out (>30s)". The board still showed the bot at 6 with CLOSE MARKET live (`g3-13`, `g3-15`).
     - In all three games only a reload showed the result (`g1-51`, `g2-19`, `g3-16`).
   - Cause: the 30 s action timeout (`src/server/session.py:944-961`) fires on the action that ends the game. Nothing arrived over the socket within the 45 s either. **Guess:** the finance action waits for a next human prompt that never comes once the game is over.
4. **Board cards show no name and no numbers, only art.**
   - Every Trader, Asset and Structure tile on both floors is 81 px tall. The art box takes 77 px of it and pushes the name, P/T and TRADER/FRESH/COMMITTED below the tile's clipped edge.
   - Measured with `tile.js` (game 1, turns 1 and 5): the art box's computed position is `relative`, and the content starts 2–3 px above the tile's bottom edge. Everything in it except that sliver is clipped.
   - You cannot tell an Asset from a Trader, or one Trader from another, except by right-clicking each one (`g1-14`, `g1-24`, `g1-41`).
   - Cause:
     - `CardArt`'s root has the class `relative` (`frontend/src/games/finance.tsx:225-226`).
     - The tiles pass `absolute inset-0` (`finance.tsx:391, 459`).
     - In Tailwind's output, `.relative` comes after `.absolute`, so it wins.
   - This does not depend on art loading.
5. **Only one attacker per turn** (game 1, turn 5).
   - Steps: select Retail Flow Chaser and press ATTACK DIRECT, then select Spoofing Algo and press ATTACK DIRECT.
   - Result:
     - The feed showed "Player declared attackers." twice (`g1-23`).
     - After CLOSE MARKET only Spoofing Algo was COMMITTED. It struck alone as 7/1 with the Alpha Strike bonus, and Retail Flow Chaser stayed untapped (`g1-24`). The bot went 24 → 17.
   - Cause: each click sends a one-attacker list, and the engine replaces the list (`finance.tsx:1017, 1023`; reader's note §6, break 4).
6. **"Click an enemy Trader" does nothing different.** The hint offers it, and clicking an enemy tile sends the same one-attacker declaration with `target_id` set (`finance.tsx:1015-1019`). The engine ignores the target. Nothing on screen says that Traders cannot be attacked.
7. **Cards whose text did not happen.** Each was seen in play:
   - **Dark Pool Flash Order** (game 1, turn 7). I paid 1L, and the feed said "played", "cast", "resolved". The card went to LIQUID'D. The Dark Pool panel stayed "▯ VACANT", and no damage was ever dealt (`g1-28`, `g1-29`). My deck holds 4 copies.
   - **Momentum Ignition** (game 1, turn 7): "Each of your Traders attacks this turn if able." It resolved and gave +2/+0 (5/2, 6/1, 5/2). I then declared no attackers and pressed CLOSE MARKET. Nobody attacked, and the bot stayed at 17 (`g1-27`, `g1-29`).
   - **Front-Running Algo** (game 3, turn 5): "When this deals unblocked damage to Capital Reserve, draw a card." It hit alone for 7 (23 → 16). My hand stayed at 5 and BOOK at 32 (`g3-07`).
   - **Latency Arbitrageur** (game 2, turn 7): "it deals 1 additional damage." Shown 5/2, plus Quote Stuffing Burst +3, plus Alpha Strike +3, makes 11; the text adds 1 for 12. The bot went 17 → 6, so 11 (`g2-16`).
     - Cause for this card and Front-Running Algo: both listen for a DAMAGE event with `target_player` (`high_frequency.py:466-470, 576-579`). Unblocked combat damage to a player is a LIFE_CHANGE (`src/engine/finance_combat.py:474-476`).
   - **Ticker Tape Derivative doubles Alpha Strike** (game 3, turn 7). Flash Crash Bot, shown 4/1, carried the Derivative and attacked alone for 10 (16 → 6): 4 + 3 + 3 (`g3-11`).
     - The card says the Trader "gains Alpha Strike", and it already had it.
     - The guard against doubling reads `target.characteristics.text` (`high_frequency.py:2296-2302`). `Characteristics` has no `text` field, so the guard never applies.
8. **A played Derivative disappears.** Ticker Tape Derivative (game 1, turn 11; game 3, turn 7) left my hand and cost 2L. It is not shown on either floor, and the Derivatives Desk still reads "— EMPTY —" (`g1-38`, `g3-10`).
   - The page's own state lists it on the battlefield as `FIN_DERIVATIVE`.
   - The board draws only Traders, Assets and Structures (`finance.tsx:1373-1413`).
   - The only sign that it attached was the doubled damage in break 7.
9. **The target picker shows different numbers from the board.** In game 1, turn 9, Quote Stuffing Burst asked me to pick among "Retail Flow Chaser P/T 1/2", "Spoofing Algo P/T 2/1" and another Retail Flow Chaser 1/2 (`g1-32`). The board showed 3/2, 4/1 and 3/2.
10. **A card you cannot play gives no reason.**
    - Clicking an unaffordable card does nothing (game 3, turn 1: Front-Running Algo, 2L, with 1L available; `g3-02`). The hand card is a disabled `<button>` (`finance.tsx:638`).
    - The inspector's reason, "Need 2L (have 1)" (`finance.tsx:1038-1041`), can therefore never appear.
11. **At 1024×768 the attack button is off-screen.** After I selected a Trader, the hint bar said to click "ATTACK DIRECT". That button sat 275 px above the top of the viewport, in the header's phase box (`g2-06`).
12. **Escape does not close the right-click card box** (`g1-03`). Clicking outside it does. Escape does close the left-click inspector (`g1-07`).
13. **The type line reads "TRADER — TRADER"** in the right-click box (`g1-02`), because the type label and the subtype are printed together (`finance.tsx:539-540`).

The page does not scroll sideways at either width.

## What is not clear

- **What the bot did.**
  - What the screen showed: the feed prints one to three lines per card, such as "AI Opponent played Quant Signal." / "cast Quant Signal." / "Quant Signal resolved." It never says what a card did: whether Quant Signal drew, what Liquidity Provision or Information Advantage did, or where a Derivative went.
  - A bot turn with no plays leaves no line at all. In game 3, after turn 8, the newest line was "T7 Player ended the turn." (`t-02`).
  - The bot's one attack (break 1) shows only as a tilted, nameless tile and my Capital moving 30 → 28.
  - What it needed: one line per event with an icon. For example: "⚔ Market Maker → you · 2", "🂠 Quant Signal: drew 1", "turn passed".
- **What my attack did.**
  - What the screen showed: before combat, "Player declared attackers." and no mark on the attacker. After combat, a tilted tile and the opponent's number changed, with no damage line. Damage of 6, 10 and 11 had no breakdown, so I could not see the extra +2 from break 2 or the doubled bonus from break 7.
  - What it needed: the attackers marked while declared, then "Spoofing Algo 4 + Alpha 3 = 7 → them".
- **Whose turn it was and what the game was waiting for.**
  - What the screen showed: the phase box glows green on my turn, and the hand header says "AWAITING OPPONENT" on the bot's turn. During break 1 it said "AWAITING OPPONENT", but the engine was waiting for me.
  - "TURN 13" counts both players' turns.
  - What it needed: "Your turn: play, attack, end" or "Bot's turn", and a block prompt when the engine waits for me.
- **What CLOSE MARKET will do.**
  - What the screen showed: the same label for two different steps. The first press resolves combat and moves to Settlement. The second ends the turn.
  - What it needed: "Attack" or "Skip combat", then "End turn".
- **What a card does.**
  - What the screen showed: keywords with no reminder text, glossary or tooltip: "Alpha Strike.", "Dark Pool.", "Arbitrage 1" (only Statistical Arb Clerk spells it out). The only hover text is the native tooltip "Right-click to inspect".
  - What it needed: a keyword icon with a tooltip ("Alpha Strike: +3 power when it attacks alone").
- **Which card is which on the board.** Because of break 4, the only way to read a board card is to right-click it, or to select it as an attacker. The right rail's "SELECTED TRADER" panel is the one place a board Trader's name shows without a right-click.
- **Where a card went or why nothing happened.**
  - What the screen showed: Dark Pool Flash Order said "resolved" while the Dark Pool panel stayed VACANT. Ticker Tape Derivative vanished.
  - Rebalancing Halt ("Target Trader cannot attack this turn. Draw a card.") never asked for a target, and nothing said which Trader it stopped (`g3-09`). Quote Stuffing Burst did ask (`g1-32`).
  - What it needed: a target prompt for every "target" card, and a "staged in the Dark Pool" state.
- **The numbers do not agree.** The same Trader is shown in four ways:
  - hand face "1 / 2";
  - left-click inspector "1 AGG / 2 DEF";
  - board (hidden) and right-click "3/2";
  - target picker "P/T 1/2".
- **The hand count over its limit.** "HAND 8 / 7" in game 3, turn 9, after a Tick Data Archive draw. Nothing said that a card would be discarded at Market Close, or how. The reader's note says the discard is random for a human. I won before it happened.
- **The end screen.**
  - What the screen showed: "MARKET DOMINANCE" and a "NEW TRADE" button that goes back to `/draft`. It gives no "you won", no final Capital and no turn count.
  - A loss reads "BANKRUPTCY" (`FinanceGameView.tsx:121`).

## Text

- **At rest, mid-game** (game 3, turn 9, 1440×900, my turn; `t-02`, `t-03`). Counted as visible text tokens that contain a letter, with clamped text counted by its visible share:
  - **310 words** on the whole page. Of these, 16 are board-tile labels that break 4 hides, so **about 294 are readable**.
  - **About 200 readable words on the first screen** (216 minus the 16 hidden). **None of them is the name of a card in play or in hand:** the board tiles show only art, and the hand's names are below the fold.
  - The page total breaks down as follows:
    - hand: 105 (159 if the clamped text were shown in full);
    - market feed: 81 (16 lines);
    - fake price ticker: 46 ("HFT ALGO ▲ +3.2% · DARK ARB ▼ −1.8% …", scrolling);
    - header and phase: about 35;
    - side rails: 16;
    - floor labels: about 22.
  - At the start of game 3 the counts were 203 on the page and 130 on the first screen.
- **Three typical hand faces** (name, cost, type, P/T, text):
  - Dark Pool Flash Order, **17 words**. The face shows "DARK POOL FLASH…" and cuts the text at "…deal 2 damage…".
  - Spoofing Algo, **19 words**. It cuts at "Alpha Strike. When this attacks alone, opponent…".
  - Tick Data Archive, **23 words**. It cuts at "At the start of your Pre-Market, if any of your…".
  - In the turn-9 hand, all 8 faces had their text clipped, and 6 of 8 had their names clipped.
- **Longest text.**
  - In my deck: Tick Data Archive and Momentum Ignition, 18 words of rules text each.
  - The longest card I could face is the bot's Monopoly Position, **48 words**: "Alternate win: at the start of your Pre-Market, if your Portfolio Value counter total is 20 or greater, you win the game. When this enters, place 5 Portfolio Value counters on it. Each other Trader you control with Arbitrage places 1 Portfolio Value counter on this each Pre-Market."
  - The median card text is 13 words in both decks. I read this from `FINANCE_DECKS`.
- **Flavor text.** There is none: 0 cards in either deck have a flavor field, and all card text is rules. The flavor on screen is board decoration: the 46-word fake ticker, "HOSTILE FIRM", "— awaiting first transaction —", "─── TRADING FLOOR ───", "V S", and a CRT scanline overlay.
- **Right-click today.** It opens a full card box on any card: hand cards (including dimmed ones), my board and the bot's board (`g1-02`, `g1-05`, `g1-09`, `g2-10`).
  - The box shows art, name, cost, "TRADER — TRADER", the current P/T, the full text, status chips (FRESH, COMMITTED, damage) and the line "RIGHT-CLICK ANY CARD TO INSPECT".
  - Clicking outside the box closes it. Escape does not.
  - Left-click on a hand card opens a second, different box: name, cost, "TRADER 1 AGG / 2 DEF", the same text, and PLAY / CLOSE.

## What the bot did that a person would find stupid or unfair

- **It never blocked.** I made 12 attacks across three games, and the bot blocked none of them. In 11 of the 12 it had at least one untapped Trader, and sick Traders may block. Two cases stand out:
  - **Game 1, turn 9 (Medium).** My Spoofing Algo was 11/1 (Quote Stuffing Burst, plus Direct Market Access's +4 Alpha Strike). The bot had Statistical Arb Clerk 1/4 and Risk Manager 1/9 untapped. Either one would have killed my Spoofing Algo and taken no damage. It took 11 and went 17 → 6 (`g1-36`).
  - **Game 3, turn 7 (Hard).** My Flash Crash Bot was a 1-toughness attacker that hit for 10. The bot had Factor Model Analyst 1/4 and Correlation Trader 2/8 untapped. It took 10, 16 → 6 (`g3-11`).
- **Game 3 (Hard): it barely played.**
  - Turn 2: nothing, with 1/1 Liquidity unspent.
  - Turns 4 and 6: one Trader each.
  - **Turn 8: nothing** at 6 Capital facing two attackers, with 4/4 Liquidity and 7 cards in hand (`g3-12`).
  - It lost to a first-time player on my 5th turn, without dealing any damage.
- **Game 2, turn 4 (Medium).** It cast Liquidity Provision and nothing else, and ended the turn with 2/2 Liquidity still unspent (`g2-09`). Turn 6 was Quant Lab only. On turn 8, at 6 Capital, it cast Correlation Matrix and added no Trader.
- **Game 1, turn 12 (Medium).** It was at 6 Capital, facing four Traders that could kill it the next turn. It attacked me with one 2-power Trader into my four untapped ones. That attack is what froze the game (break 1).
- **Results.** Medium lost 0–28 and 0–30, and Hard lost 0–30, all on my 5th to 7th turns. In three games the bot dealt me 2 damage in total.
- **Unfair:** nothing I could see. Break 2 helps both sides: my power rose and its toughness rose. Its toughness gains did not matter because it never blocked.
