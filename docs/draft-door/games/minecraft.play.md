# Minecraft: played in a browser

Played on 2026-12-12 against the local site (client http://127.0.0.1:5273, server :8130). I used real clicks, drags, selects and right-clicks in headless Chromium driven by Playwright. Driver: `step.js` in the scratch folder. It opens one browser per step and closes it at the end of the step. `st.py` reads the game state the page had just received, so I could check what happened behind the screen. It never sends an action.

Screenshots are in `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/minecraft-play/shots/`. The names below are files in that folder.

| Game | Settings | Viewport | Result |
|---|---|---|---|
| 1 (`g1-*`, match 7abb9167) | "OPEN MATCH — MINECRAFT" defaults: Medium, Builder Control (me) vs Raider Aggro | 1440×900 | I won on turn 17, my 9th turn, with an avatar hit. The bot ended at 0 HP. No end screen. |
| 2 (`g2-*`, match 6215e1e3) | Customize: Compleated Dominion (me) vs Ender Warboss Midrange, Medium (my click on Hard missed) | Draft and start screens at 1024×768. Turns 1–7 ran at 1440×900 by a driver slip. Turns 7–9 at 1024×768. | I won on turn 9, my 5th turn, with the bot at 8 HP. Nothing on screen said the game had ended. |
| 3 (`g3-*`, match c24541f3) | Customize: Hard, Raider Aggro (me) vs Tamed Trails | 1024×768 | I won on turn 13, my 7th turn. No end screen. |

I won all three games, with 20, 18 and 20 HP left. In game 1 I lost my Bed on turn 14 because my driver picked "No block" by mistake, not because of the game.

## The first minute

- **Getting in.** From the front door (`00-front.png`), "Draft → ENTER" opens the engine rack (`01-draft.png`). The Minecraft row reads "BIOMES · MINES · RAID THE END · 12 decks". Clicking it changes section 02 to "Configure Minecraft. Build the 3×3, mine the biomes, raid the End." (`03-draft-minecraft.png`). There is no End and no raid in the game. "OPEN MATCH — MINECRAFT ↵" starts at once: Medium, Builder Control vs Raider Aggro, with no deck screen and no mulligan screen (`07-open-match.png`). "Customize" lists the 12 starter decks by name only (`04-customize.png`).
- **What told me how to play.**
  - The Draft page says "No metas, no tutorial — read the rules and figure it out."
  - Its "? · rules sheet" label does nothing when clicked (`05-rules-label-click.png`).
  - The `?` key with Minecraft selected opens the **Magic** sheet (`06-rules-key.png`).
  - The game page has no rules button. Only the `?` key opens a sheet (`g1-02-rules-ingame.png`), and that sheet describes another game: an "End raid track", winning by "Raid the End and defeat the Ender Dragon", "no graveyard graveyard", and "creatures attack the column directly across from them". It does not mention mining limits, day and night bonuses, Infect or oil.
  - Inside the game, the only rule text is the sidebar's "BED RULE" sentence and the footer "Your turn: craft, mine, attack, then end turn." The footer sits below the fold: at y≈1405 of a 2185 px page at 1440×900, and at the bottom of a 3073 px page at 1024×768 (`g1-01-full.png`, `g2-03-start-full.png`).
- **What I had to guess.**
  - **Biome buttons.** "Avatar" on a biome means "mine it with your avatar", and only one avatar action is allowed per turn: the other buttons simply go grey. "Explore" upgrades the biome. I learned that only by pressing "Reveal" on the bot's biomes and seeing "Deep Cave L2" (`g1-21-reveal.png`).
  - **Day bonuses.** Day adds 1 to the first mine and takes 1 off the first grid card. Forest reads "wood 1" and gave 2 (`g1-07-mine-forest.png`). Crafting Table (W1) cost nothing. Cobblestone Wall (S2) cost 1.
  - **Front row.** The bottom row of each 3×3 is the front. Nothing says so.
  - **Placing a grid card.** Click the card, press Play, then click an empty cell **twice** (`g1-14-placed.png` shows the cell outlined after one click, `g1-16-click2.png` shows the card placed after the second).
  - **Mining with a Worker.** Pick the Worker in the "Select worker" dropdown, then press "Worker" on a biome.
  - **Mob attacks.** A mob attacks when you press its "Attack" button and then a "COL n" button over the opponent's grid. That button names what the column hits, such as "Avatar" or "Bed". This was the clearest thing on the board.

## Breaks, worst first

1. **No game ever ends on screen.**
   - In all three games the winning blow left the board live, with no winner shown. Game 1 showed "AI Opponent 0 HP" with End Turn and every Attack button lit (`g1-71-reload-gameover.png`). Game 2 showed "AI Opponent **8** HP" (`g2-27-reload-end.png`). Game 3 showed "AI Opponent 0 HP" (`g3-21-t13-after-7s.png`).
   - Pressing a button after the end shows "Game is finished" in the sidebar, nothing more (`g1-73-after-gameover-endturn.png`).
   - The winning action also hangs for about 5 s with no feedback. The request was sent at 20:23:51 and answered at 20:23:56.7. Screenshots at 1 s and 5 s still show 3 HP and a lit Avatar Attack (`g1-69-win-1s.png`, `g1-70-win-5s.png`).
   - Cause: `MCGameView.tsx` and `MCGameBoard.tsx` never read `is_game_over` or `winner`.
2. **Game 2 was lost to a rule the screen never shows.**
   - The bot lost at 8 HP on turn 9 after my Phyrexian Crusader ("Compleated. Aerial + Infect.") hit its avatar twice: 4 on turn 7 and 3 on turn 9.
   - The page's state says `has_lost: true` at life 8. The only rule that fits is 5 oil counters from Infect; that is an inference.
   - Oil counters appear nowhere on the board, the card or the rules sheet.
3. **Putrefy spends its cost and does nothing.**
   - Its dialog says "Destroy a target mob." (`g2-15-putrefy-dialog.png`). Play offers no target.
   - With two enemy Workers on the board, Play took W1 I1, the card left my hand, and the log said "Player crafted Putrefy." Both enemy mobs stayed (`g2-17-putrefy-after-top.png`, game 2, turn 7).
   - Enemy mobs are not drop targets: the hand card's valid zones are only my three columns (`MCGameBoard.tsx:330`).
4. **One bot blocker blocks several of my attacks in the same turn.**
   - The UI declares one attacker per click: Attack, then a column.
   - Game 3, turn 5: the bot's Bamboo Farmer blocked my Zombie, then blocked Alex's Scout in the next declaration. Both responses name the same `blocker_id` 2d13b0ee. The Scout died to it (`g3-08-t5-zombie.png`, `g3-09-t5-scout.png`).
   - The bot declares all its attackers at once, so each of my blockers blocks only once (game 3, turn 10, `g3-15-blocks-chosen.png`).
5. **The Worker button keeps a Worker that has already mined.**
   - Game 1, turn 11: after my first Steve's Helper mined Hills, the dropdown went back to "Select worker", but the "Worker" buttons on Forest and Cave stayed lit (`g1-52-t11-mined.png`).
   - Pressing Worker on Cave sent the tapped Helper. The server answered `success: true`, and nothing was mined.
   - The dropdown also listed my two Workers as "Steve's Helper", "Steve's Helper", with no way to tell them apart.
6. **The P/T on cards is not what they hit for.**
   - Wolf Pack showed 3/2 and hit for 5: the bot went 13 → 8 (game 1, turn 15, `g1-65-t15-wolf.png`).
   - Village Guard showed 2/3 and dealt 3 with Village Watchtower out (game 1, turn 9).
   - The block prompt showed a Creeper as 4/1, and at night it destroyed my 5-HP Watchtower (game 1, turn 12, `g1-55-turn13.png`, `g1-56-after-take.png`).
7. **The bot's weapon and its avatar's hits are invisible.**
   - Game 1, turn 10: the bot equipped a Diamond Sword. On turn 14 it swapped to a Bow. The board shows only my gear.
   - Its avatar destroyed my Crafting Table on turn 12 and the Cobblestone Wall in front of my Bed on turn 14. Each card simply disappeared between my turns (`g1-55-turn13.png`, `g1-62-turn14.png`).
8. **Card text can't be read or is wrong.**
   - Left-clicking any card on the board (mine, the bot's, grid or mob) opens nothing (`g1-49-click-creeper.png`). Only hand cards open a dialog.
   - Mob text is cut at two lines. The bot's Creeper reads "Hostile. Deathrattle: deal 3 to the frontmost in the" and the rest can't be reached. My Iron Golem in hand reads "When played, deal 2x your Worker count to" (`g1-51-rclick-grid.png`).
   - Grid cards show only name and P/T.
   - **Placeholder text:** every Tamed Trails animal reads "Tame support." (`g3-14-t11.png`). One of them, Frog Choir, healed the bot from 1 to 4 on game 3, turn 12. I verified its face on the board (`g3-23-frog-choir.png`); the heal comes from `tricky_trials.py:541`.
   - **Python dict as text:** "Worker. Mines with bonus {'iron': 1}." (Copper Miner, `g2-13-turn7.png`).
9. **The rules sheet is for another game** (`g1-02-rules-ingame.png`), and the Draft-page `?` shows Magic (`06-rules-key.png`). See the first minute.
10. **"Menu" in the game sidebar leaves the match with no confirmation.** It lands on the Draft page (`g1-03-menu.png`). The match came back only by typing its URL.
11. **Placing grid cards fights itself.**
    - After Play, the first click on a cell only outlines it, and the second places the card (`g1-14-placed.png`, `g1-16-click2.png`).
    - Dragging a Block onto a column does not place it. It arms the card ("Select an empty cell for Cobblestone Wall"), and you still have to click a cell (`g1-29-drag-drop.png`).
    - After playing a mob, the whole grid stays lit green as if a card were still armed (`g1-24-helper-played.png`).
12. **No mulligan was offered in three games.** A keep/mulligan modal exists (`MCGameView.tsx:110`). Guess: `session.py:2184-2188` offers it only if the human's socket is connected when the engine asks, and the page opens only after `/start` has run.
13. **The layout spreads the game over several screens.**
    - At 1440×900 the hand starts at y≈980, below the fold (`g1-01-full.png`).
    - At 1024×768 it is one column 3073 px tall. The first screen is only the bot's 3×3 grid (`g2-02-start.png`). The bot's mobs sit at y≈1000, my hand at ≈1780 and my base at ≈2100–2800 (`g2-03-start-full.png`).
    - You never see both bases at once. After an attack, the result is off-screen (`g3-08-t5-zombie.png`).
14. Minor:
    - The hand dialog repeats types: "STRUCTURE — CRAFTING · STRUCTURE", "ACTION — ACTION" (`g1-09-click-crafting-table.png`, `g2-15-putrefy-dialog.png`).
    - Placed cards read "0 / 3" where the same card in hand reads "- / 3".
    - Long names break mid-word on the grid: "Crafti ng Table", "Cobbl estone Wall".
15. **Art: every card shows a grey four-square placeholder.** `/api/card-art/minecraft/*.png` returns 404. This copy is a sparse checkout without `assets/`, and the repo holds 215 PNGs in `assets/card_art/minecraft`, so this is local only.

## What is not clear

- **The bot's turn.** End Turn returns with the bot's whole turn already played, and the turn counter jumps from 1 to 3 (`g1-20-log-after-bot.png`). The log lists only my actions, in vague words: "Player used an avatar action.", "Player attacked.", grouped as "Player crafted Crafting Table.(3) ▸". On turn 12 my block appears as "Turn 12 - Player · Player acted." Of the bot's moves, I learned that it explored only via "Reveal", and that it equipped weapons only by reading state. *Needs:* a step-by-step replay of the bot's turn and one log line per action for both sides, such as "Diamond Sword → Crafting Table, destroyed".
- **What a combat did.** Game 1, turn 7: my Village Guard attacked column 2, the bot's Steve's Helper vanished, and my Guard showed "Damage 1". Nothing said it was blocked (`g1-37-guard-attacked.png`). Turn 9: the Guard and the bot's Zombie both vanished and the bot went 20 → 19 (`g1-44-t9-guard-face.png`). *Needs:* "blocked by", the damage on each side, and the overflow to the target, shown with icons and numbers.
- **Why I lost life.** In game 2 my life went 20 → 19 → 18 → 15 → 13 at the start of my turns, from the Compleated upkeep, with no mark on screen (`g2-13-turn7.png`). *Needs:* a −N marker on each Compleated mob at upkeep.
- **Where my materials came from.** Furnace and Mycosynth Garden add materials at the start of the turn, and the day bonus and discount change amounts, all silently. *Needs:* a +N flash on the source and a "Day: +1 first mine, −1 first build" chip.
- **Whose turn it is.** The footer line is below the fold at both sizes. The header shows "TURN 12" during the bot's turn while I declare blocks. *Needs:* a turn banner near the board.
- **Why a move did nothing.** The tapped Worker "mined" with a success answer (break 5). The Bow dialog said only "Cannot play this card right now" when I had W1 and it needs W2 I1 (`g1-59-t13-avatar-click.png`). *Needs:* the reason, such as "Needs 1 more wood, 1 iron".
- **What a card does.** I could not open the bot's cards or any card on the board (break 8). "Phyrexian Crusader: Compleated. Aerial + Infect." does not say what Compleated or Infect do. *Needs:* a click or hover inspector on every card, and keyword tooltips.
- **Which row is the front.** *Needs:* a marker on the front row of both grids, plus the same "this column hits X" label on my own grid that the bot's grid has.
- **How the bot is doing.** Its hand size, library size, gear and oil are not shown. *Needs:* a short opponent strip.
- **What "MNR" means.** The game header reads "HYPERDRAFT · MNR · MATCH …", and the shortcut hint reads "⌥P · pipeline".

## Text

Counted from the page's visible text nodes, including text that the two-line card box clips.

- **Board at rest, 1440×900** (game 1, final position, `g1-74-rest-count.png`): 285 words on the page, 212 in the first screen.
  - Your mobs plus hand: 102. Your 3×3: 29. Biome panel: 27 (three "Avatar / Worker / Explore" button sets plus yields as words).
  - Opponent mobs: 24. Sidebar: 23 (mostly the Bed rule). Header: 14. Materials: 13. Life bar: 11. Opponent column buttons: 11. Gear: 10. Opponent biomes: 10 ("Hidden. Click Reveal to see exploration progress.").
- **Board at rest, 1024×768** (game 3, final position, `g3-22-rest-1024.png`): 224 words on the page, 73 in the first screen. The first screen holds only the header and the bot's grid.
- **Three typical card faces:**
  - Iron Golem in hand: 23 words (name, "3 / 4", 17 words of rules, "I1 R1"). About 12 are readable because the box cuts the third line.
  - Redstone Engine in hand: 11 words ("Redstone Engine - / 4 Start of turn: gain 1 Redstone. S1 R2").
  - Steve's Helper on the board: 10 words, counting its Attack button.
  - For comparison, a placed grid card is 4 words ("Crafting Table 0 / 3").
- **Longest:** on screen, Iron Golem: "When played, deal 2x your Worker count to opponent's avatar. When destroyed, summon a 0/4 Iron Block." (17 words). Across the 230 cards in the 12 starter decks, Blaze at 23 words: "Hostile. Ranged. When this attacks, deal 1 to the defender's avatar. Whenever you spend Redstone, Blaze gets +1 ATK until end of turn." The median is 4 words.
- **Flavor text:** never shown as flavor. Flavor-like or placeholder clauses sit inside the rules text instead:
  - "Cheap chump that dies for the cause." (Phyrexian Walker)
  - "Cheap wall." (Oak Planks)
  - "Durable door." (Iron Door)
  - "Tame support." (all Tamed Trails animals)
  - 25 starter cards carry placeholder or Python-dict text.
- **Right-click today:**
  - On a hand card: outlines the card (primes it) and highlights its text, with no menu (`g1-50-rclick-hand.png`).
  - On a bot mob: highlights its name text only (`g1-48-rclick-creeper.png`).
  - Left-click: opens the Play/Close dialog with the full text for hand cards only.

## What the bot did that a person would find stupid or unfair

- **The same opening in every game, at Medium and Hard.** On turns 2 and 4 the bot explored its Cave (Deep Cave, then Diamond Depths) and played nothing. Game 1 (Raider Aggro): first card on turn 6. Game 2 (Ender Warboss): two 1/2 Workers on turn 6. Game 3 (Tamed Trails, Hard): only Village Granary on turn 2, which the day discount made free. Hard looked no different from Medium.
- **Game 1, turn 6: it placed its Bed with nothing in front.** The Bed was the frontmost card in column 2. My Bow and a 2/3 Guard finished it by turn 9, and the bot played no second Bed all game.
- **Game 1, turns 10–16: it stopped mining for good once armed.** From turn 10 its avatar attacked every turn. Its materials stayed at 0 or 1 of each, with 5–6 cards stuck in hand.
- **Game 1, turn 14: it replaced its Diamond Sword with a Bow.** The Diamond Sword had just destroyed my 6-HP Cobblestone Wall in one hit; the Bow deals 3.
- **Game 2, turns 7–9: it never answered my 3/3 aerial Infect Crusader.** It had no Bed and no blockers. On turn 8 it mined once and played nothing, with 8 cards in hand. It lost on turn 9 to two hits.
- **Game 3, turn 10: it attacked my 4-HP Bed with 2/4 and 1/4 mobs into three untapped blockers.** That is 3 damage, which can't kill the Bed even unblocked, and I blocked and killed both.
- **Game 3: it never played a Bed.** It died on turn 13 with 4 stone, 4 iron and 4 diamond unspent and 2 cards in hand.
- **Unfair to me:** one bot blocker may block every attacker I declare in a turn (break 4, game 3, turn 5).
- **Not seen:** chump-blocking face damage while a Bed stands, or casting a sweeper into its own board.
