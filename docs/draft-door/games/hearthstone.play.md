# Hearthstone: played in a browser

Played on 2026-12-12 against the local site (client http://127.0.0.1:5273, server :8130), with real clicks, drags and right-clicks in headless Chromium driven by Playwright.

Screenshots are in `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/hearthstone/shots/`. Names below are files in that folder.

| Game | Settings | Viewport | Result |
|---|---|---|---|
| 1 (`g1-*`, match 31957cda) | Draft-page defaults: Riftclash, Medium, Pyromancer vs Cryomancer | 1440×900 | I won on turn 18 (my 9th turn). The bot ended at −5. |
| 2 (`g2-*`, match 5a734744) | Vanilla HS, Hard; the game dealt me Mage and the bot Warrior | 1024×768 | I lost on turn 13. I was at 16 and took 18. |
| 3 (`g3-*`) | Defaults, for word counts and the in-game rules sheet only | 1440×900 | Conceded on turn 2. |

## The first minute

- **Getting in.** From the front door (`00-front.png`), "Draft → ENTER" opens a rack of 10 engines (`d-01-draft.png`). Clicking "Hearthstone" changes section 02 to "Configure Hearthstone." "OPEN MATCH — HEARTHSTONE ↵" starts a game at once, with no deck or class screen and no mulligan (`g1-00-start.png`). The default is the custom Riftclash variant at Medium with the Pyromancer class, not plain Hearthstone. On the front door, the Roguelike door's picture shows only its alt text "Roguelike", and `/roguelike/games.json` is aborted.
- **What I had to guess.** Under "Customize" (`d-04-customize.png`), the options Riftclash, Stormrift, Frierenrift, Vanilla HS, Pyromancer and Cryomancer have no description. In the game, I had to guess these:
  - Clicking a hand card opens a Play/Close dialog. Dragging it to the board also plays it.
  - A minion attacks when you drag it onto a target, or when you click it and then click the target.
  - The round "Ember Volley 2" button at the bottom right is the hero power.
  - A red border marks a playable card. A dashed border marks a minion that cannot attack yet.
- **What told me how to play.** Nothing in the game. The Draft page says "No metas, no tutorial — read the rules and figure it out." Its only pointer to the rules is "? · rules sheet", a label that cannot be clicked (`Home.tsx:504-516`). Pressing `?` there with Hearthstone selected opens the **Magic** sheet (`d-03b-rules-key.png`). In the game, `?` opens a 180-word Hearthstone sheet (`g3-01-rules-ingame.png`). That sheet names a "secrets area" that the board does not have, and it says nothing about Riftclash, the default variant.

## Breaks, worst first

1. **The hero power never works.** Clicking it shows a red panel, "Converting circular structure to JSON … 'HTMLSpanElement' … closes the circle", and no mana is spent. This happened in both games and both variants (`g1-17b-heropower-after.png`, `g2-09a-fireblast-click.png`). Dragging it onto the enemy hero does nothing either.
   - Cause: `HSHeroPortrait.tsx:140` passes the click event to `onHeroPowerClick`. The event reaches `useHSGame.ts:84-87` as `targetId` and is put into the request body.
2. **A human Mage pays 2 more for every card, and refusals are silent** (Vanilla, game 2).
   - With 1 mana, The Coin (0) did nothing when I pressed Play: the dialog closed and the coin stayed in hand (`g2-06a-coin.png`).
   - With 2 mana, Kobold Geomancer (2) did the same (`g2-08b-kobold-play.png`).
   - With 3 mana, The Coin took 2: mana went 3 → 2 after its +1 (`g2-11b-coin.png`).
   - Mirror Image (1) took 3 of 4 mana (`g2-13a-mirror.png`).
   - The client still marks these cards playable (red border).
   - Cause per the code note: a Sorcerer's Apprentice in the library adds a cost modifier, and the human cost path ignores card type (`hearthstone_turn.py:357-360`).
3. **Fireball spends its mana and does nothing** (Vanilla).
   - Click → Play offers no target. With 6 mana, Fireball took all 6, left the hand, and changed no life total or minion (`g2-16a-fireball-dialog.png`, `g2-19b-fireball-result.png`).
   - Dropping Fireball on an enemy minion does nothing: the card stays in hand (`g2-18a-fireball-drag-drop.png`).
4. **Mirror Image tokens have no Taunt.**
   - The board and the hover show no TAUNT chip and "No ability text" (`g2-14-hover-mirror.png`).
   - On turns 9 and 11 the bot hit my hero for 4 each time (30→…→20→16) while a Mirror Image stood (`g2-15-t10.png`, `g2-17b-t12.png`).
   - Cause: `mage.py:25-46` puts `keywords: {'taunt'}` in the token. `pipeline/handlers/zone.py:688` and `:699-714` read only `abilities`.
5. **The Riftclash Throne makes every human card 2 cheaper for the whole turn.** Its text says only "each turn's first spell costs (2) less".
   - After Rift Conflagration (7, charged 5), I played Ember Channeler (2), two Riftlings (0) and two Storm Acolytes (2). Mana stayed 3/8 through all of them (`g1-31b-conflag.png`, `g1-32a-played.png`, `g1-33b-acolyte.png`, `g1-34a-acolyte2.png`).
   - The client still blocked Nexus Guardian (printed 4) with "Insufficient mana or no valid target", although the server would have charged 2 (`g1-35a-guardian-dialog.png`).
   - Same cause as item 2: `hearthstone_turn.py:357-360` applies every modifier to every card and never uses up `uses_remaining`.
6. **The end screen is a dead end.** "Victory!" and "Defeat" are overlays with no button. "← LAB" and Concede cannot be clicked through the overlay, and Escape does nothing. Behind the overlay the status still reads "Your Turn" or "Waiting for opponent…" (`g1-43b-victory-8s.png`, `g1-44b-escape.png`, `g2-20b-after-end-4s.png`). The only way out is the browser.
7. **The winning attack did not appear.**
   - I dragged Ember Channeler (9) onto the bot's hero at 4. Over the next 3.1 s the board did not change: still 4, no Victory (`g1-41a-lethal-600ms.png`, `g1-41b-end.png`).
   - After a reload, Victory showed with the bot at −5 (`g1-42a-chan-selected.png`).
   - Guess: in `src/server/modes/hs.py:191-197` the server waits up to 5 s for an action-processed event. Once the game is over, nothing sets that event.
8. **The hand limit is not enforced.** The Throne returned the bot's dead minions to its hand, and the screen showed "Hand: 12" with 12 card backs (`g1-31b-conflag.png`).
9. **A returned minion keeps its buffs.** Ember Channeler (printed 2/4) died with +6 Attack, went back to my hand, and was replayed as 8/4 (`g1-32a-played.png`).
10. **The layout overflows the window.**
    - At 1024×768, a hand of 7 or more cards makes the page 1079–1207 px wide. The sidebar with Mana, Status and Concede moves partly or fully off-screen (`g2-07-t4.png`, `g2-10-t6.png`, `g2-12b-t8.png`).
    - At 1440×900, a 10-card hand makes the page 1463 px wide and clips Concede and Log (`g1-31b-conflag.png`).
11. **The Log tab is always empty.** It read "No events yet." on every turn of both games, including after plays, attacks, deaths and whole bot turns (`g1-05b-log.png`, `g1-06d-log.png`).
12. **The Draft-page rules key opens the wrong game.** `?` with Hearthstone selected shows "MTG · RULES SHEET" (`d-03b-rules-key.png`).
13. **Art fails to load or loads the wrong picture.**
    - Most Riftclash cards show a text placeholder in the art box ("Elemental", "Card Art", "Elemental Demon"), and the hover shows "No art" (`g1-00-start.png`, `g1-03-imp-hover.png`).
    - Loading one game page with 6 hand cards made 24 local requests that returned 404 (`/api/card-art/custom/{riftclash,stormrift,frierenrift,hearthstone}/*.png`) and 24 requests to Scryfall, an MTG card site, which the browser blocked (`ERR_BLOCKED_BY_ORB`).
    - Some Riftclash art appeared later in the same game (Pyroclasm Drake, Volatilerift Mage).
    - A Mirror Image token showed Azure Drake's art (`g2-16b-fireball-5mana.png`).

## What is not clear

- **The bot's turn cannot be seen.**
  - What the screen showed: 300 ms after End Turn, the bot's whole turn was already over and it was my turn again (`g1-11b-t+300.png`). New minions appear, minions vanish, and life totals jump. Legendary cards get a "LEGENDARY" splash. The splash covers the mana bar and End Turn for at least 3 s (`g1-23b-t12.png`, `g1-26b-t14.png`). The Log is empty.
  - What it needed: each bot action shown in turn with an arrow or floating number, and one log line per action.
- **Damage to my hero is never explained.**
  - What the screen showed: during the bot's turns my hero went 30→29, 29→28 and 28→26 with no clue why (`g1-06c-my-turn.png`, `g1-11d-t+3000.png`, `g1-14b-after-bot.png`). From the code, the causes are Convergence Riftlings that attack the turn they appear and Spell Edge ("first spell each turn deals 1 to the enemy hero"). Neither appears on screen.
  - What it needed: a hit marker on the hero showing the source.
- **1/1 Riftlings appear on both boards at the start of turns.** Their hover says "No ability text" (`g1-18b-rift-rift.png`). The Convergence rule that makes them is shown nowhere. The sidebar shows only "RIFTCLASH".
- **Unlabelled numbers and side effects.**
  - The badge "1" on the bot's portrait is armor, with no label or tooltip (`g1-07-hover-aibadge.png`). It disappeared when I cast The Coin (Spell Edge) with no sign why (`g1-08b-coin-played.png`).
  - After my Inferno Wave, the bot's deck dropped by 2 and its hand rose (Frozen Tribute). The screen does not say why (`g1-22a-wave.png`).
- **The opponent is unknown.** The screen says only "AI Opponent". No class or hero is shown, and the bot's hero power is never shown. I learned that game 2 was Warrior from Frothing Berserker on turn 5.
- **Refused moves give no reason.**
  - When the server refuses a play, the dialog closes and nothing happens: The Coin, Kobold and Fireball in game 2.
  - Dragging my frozen Channeler onto a target did nothing, with no "frozen" message (`g1-28b-chan-archive.png`).
  - The only reason the client ever shows is its own "Insufficient mana or no valid target", which it computes from the printed cost.
- **What a card will do is hard to read.**
  - Hand faces cut the rules text at about 60 characters, under the stat badges. For example, "Battlecry: If you control another Elemental, gain 2 A…" hides that the A is Armor.
  - Terms are not defined anywhere: "priority enemy", "Rift Storm", "bury", "Spell Damage", "Exhausted".
  - Some cards say what they do not do:
    - Cinder Lance says "the highest-Attack enemy minion" but opens a target picker (`g1-15b-lance-cast.png`). Its mana and Spell Edge were spent before I picked.
    - Inferno Golem and Ember Channeler refer to Rift Storm, which Riftclash does not have.
  - Cinder Charge resolved with no target and no visible effect. I could not tell what it hit (`g1-25c-charge.png`).
- **Turn and playability signals are odd.** Whose turn it is reads clearly ("Your Turn" in green, "Opponent's Turn"). The counter counts half-turns: my first turn was "Turn 2". The header shows no turn number. Playable cards get a red border. The dashed "cannot attack" border is explained only by "Exhausted" inside the hover.

## Text

- **At rest.** On turn 2 at 1440×900, with a 6-card hand and empty boards, the screen showed **128 words**, counting tokens that contain letters and leaving out bare numbers (`g3-00-rest.png`).
  - The 6 hand faces carried **87** of them.
  - Header, portraits, turn bar and sidebar carried **41**: "MATCH D7E6A9EA", "⌥P pipeline", "Connected", "Show animations", "Info/Log", "Status", and so on.
  - A board minion shows only its name, a keyword chip and two numbers.
- **Three typical Riftclash card faces:**
  - Ember Tactician, **14 words**: "MINION Ember Tactician Elemental Battlecry: Deal 1 damage to all enemy minions. Any it destro…"
  - Inferno Wave, **15 words**: "SPELL Inferno Wave Card Art Deal 3 damage to all enemy minions. Freeze any minions damag…"
  - The Coin, **11 words**.
  - The longest face is The Riftclash Throne, at **19 words**.
  - Vanilla faces are shorter. Fireball has 4 words ("SPELL Fireball Deal damage").
- **Longest rules text.** Cinder Lance and Ember Volley, Unchained have 33 words each in the hover panel: "Deal 3 damage to the highest-Attack enemy minion. If it would die, add a Cinder Charge to your hand; otherwise Freeze it. If none, hit the enemy hero and bank a Cinder Charge."
- **Flavor text.** None appears anywhere. Hearthstone card data has no flavor field. Some rules text carries flavor instead, for example Rift Watcher's "…before the Rift can widen".
- **Mouse actions today.**
  - Hovering opens a large panel on the right with the full rules text, art or "No art", and stats. At 1024×768 it covers part of the board.
  - Right-click pins that same panel ("PINNED · CLICK TO DISMISS", `g1-03-imp-rclick.png`).
  - Left-click opens a dialog with the same text plus Play/Close. With all three open, one card's text is on screen three times (`g1-04-click-imp.png`).

## What the bot did that a person would find stupid or unfair

- **Game 2, turn 13 (Hard, Warrior).** Its Cruel Taskmaster's battlecry hit my Mirror Image, which went from 0/2 to 2/1. The bot gave my minion +2 Attack (`g2-20b-after-end-4s.png`). Per the code note, the card picks its target at random.
- **Game 2, turns 9 and 11.** The bot attacked my hero past Mirror Images whose card says "with Taunt" (break 4). To a player this looks like cheating.
- **Game 2, throughout.** Unfair through no choice of the bot: Hard Warrior faced a human Mage who could not play The Coin, a 2-drop or the hero power, and whose Fireball did nothing. The bot curved Frothing Berserker, Kor'kron Elite, two Azure Drakes and Cruel Taskmaster and won on turn 13 without taking any damage (30 + 2 armor at the end).
- **Game 1, turns 11–17 (Medium, Cryomancer).**
  - Voidfrost Dragon drew it to 10 cards on turn 11, and it held 9–12 cards to the end. The draws from the Throne, Rift Watcher and Frozen Tribute after that were mostly burned or wasted.
  - On turn 15, at 13 life, it played The Riftclash Throne, whose return-to-hand and discount effects let me rebuild my whole board for free on turn 16 (break 5). It lost two turns later.
  - Whether the Throne play was a bad choice or only bad luck with the engine bug is a judgment call. The 12-card hand is a rule break, not a bot choice.
- **Game 1, turn 13.** It traded Voidfrost Dragon (5/4) into my 3/2 Ember Tactician. That left a 5/1 that my Inferno Wave killed next turn. This is a defensible trade, listed only because it threw away the bot's largest body.
