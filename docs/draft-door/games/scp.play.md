# SCP: Secure / Contain / Subvert — player's note (2026-12-12)

Played in headless Chromium (Playwright) with real clicks, drags and right-clicks
against the local copy (client 127.0.0.1:5273, server 127.0.0.1:8130, branch
`hd-bots`). No server API was called by me; the response bodies quoted below are
the page's own requests, saved by the driver. The machine's load average was 17–55.

| Game | Settings | Viewport | Result |
|---|---|---|---|
| 1 (`9d3d9590`) | "Open match — SCP: Subvert" with no changes: my Site-19 Containment (Site-19 Command) vs the bot's Black Queen Cell, Medium | 1440×900 | I won by Containment 6–3 on my turn 8. |
| 2 (`dc774bbd`) | Customize: my Black-File Bait (Overseer Council) vs Containment Breach (Sarkic Cult), Hard | 1024×768 | I won by burnout on the bot's turn 8 (Containment 3, Liberation 2, Breach 9). |
| 3 (`c719696e`) | Customize: I picked **Insurgency · Black Queen Cell** for me and Foundation · Site-19 for the bot, Medium | 1440×900 | I was seated as the Foundation anyway (break 5). I won 6–0 on my turn 6. |

I did not press Ultra. Choosing it for SCP starts an external agent process
(`src/server/routes/match.py:796-805`), and this run may not start long-lived processes.

Screenshots: `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/scp-play/shots/`
(84 files). Prefixes: `f-` front door and Draft page, `g1-` to `g3-` the three games
(`g2-` at 1024×768), `t-` the word count, `w-` Watch, `x-` the card viewer and `/scp`.
The page's own action responses are in `…/hd/scp-play/net/`. The game pages logged
no page errors, no console errors and no failed requests. The front door logged one
aborted request, for `/roguelike/games.json`.

## The first minute

- **Getting in.**
  - Front door → "Draft · ENTER" → the engine rack (`f01-draft.png`). The SCP row reads "SCP: Subvert · ASYMMETRIC · NETRUNNER-STYLE · FOG OF WAR · 2 factions · 4 decks".
  - Clicking it changes section 02 to "Configure SCP: Subvert. Asymmetric. Foundation contains anomalies; Chaos Insurgency breaks them loose." (`f03-scp-config.png`).
  - "OPEN MATCH — SCP: SUBVERT ↵" starts at once: me as the Foundation (Site-19) against the Black Queen Cell at Medium. No faction choice, no deck choice, no introduction (`g1-00-start.png`).
  - Deck and difficulty sit behind "Customize ↓" (`f04-scp-customize.png`). Both deck selects carry the label "Faction decks (you play the Foundation)" and both list the same four decks, two from each faction (`Home.tsx:834-843`). There are 10 decks in the engine.
- **What I had to guess.**
  - **What the numbers mean.** Hand cards show a name and a code: `5/3`, `4/2`, `B 4/4`, `S 2/2`, `⌑2`. The seat line is `⌑ 5 ◇ 4 ✋ 6 ⛁ 34`. Hovering gives a one-word native tooltip ("credits", "actions", "hand", "deck") or the card's text, which repeats the code: "Euclid 4/2." Nothing says that 4 is the advances needed to lock and 2 the points scored.
  - **Where a card goes.** Play has no target. I found out by watching: an anomaly opens a new cell, a layer lands on the newest cell (break 1).
  - **When Contain works.** The `contain` button shows on every installed anomaly from heat 0. Clicking it early does nothing visible (break 3).
  - **What the bot did.** Every bot turn finished before the page redrew (unclear, first item).
- **What told me how to play.** Almost nothing in the game.
  - The three goal bars, "Containment 0/6", "Liberation 0/7", "Total Breach 0/24", are the only statement of how to win.
  - In the game, `?` opens a sheet for a different, retired SCP game: Secrecy, Breach 12, Ethics Debt, Personnel, Paperwork Queue (`g1-03-rules-ingame.png`; `frontend/src/data/rulesSheets/scp.md`).
  - On the Draft page, the "? · rules sheet" label cannot be clicked (`f05-rules-label-click.png`), and `?` with SCP selected opens the Magic sheet (`f06-rules-key.png`).
  - `/scp-cards` (Library → "SCP Archetype Viewer") does explain the codes ("advance 4 → lock · value 2", "barrier · strength 4 · rez 4") (`x-00-scp-cards.png`). The game links to it nowhere.
  - There is no wiki and no introduction.

## Breaks, worst first

1. **You cannot choose where a card goes.** An anomaly always opens a new, empty cell, a layer always lands on the newest cell, and HQ, Research and Archives can never be walled.
   - Steps (game 1, my turn 2): Sealed Vault sits in Cell 1 behind a Blast Door. Advance it twice, contain it. Cell 1 is now "empty · Blast Door". Select Reality Bender, press Play.
   - Result: Reality Bender opens Cell 2 with "no layers" (`g1-16-t2-bender-newcell.png`). The bot freed it on its next turn: Liberation 0→3, Breach 0→2 (`g1-17-t3-start.png`).
   - Dragging a hand card onto Cell 1 sends no request; the card is not draggable (`g1-18-t3-drag-to-cell1.png`). Selecting a card and clicking Cell 1 does nothing (`g1-19-t3-select-then-click-cell1.png`).
   - By game 2 I had four cells, two of them empty and walled, two empty and bare (`g2-14-t7-start.png`).
   - Cause: Play sends only the card id (`frontend/src/pages/SCPGameView.tsx:234-238`). The engine then opens a cell (`src/engine/scp.py:546-550`) or picks the last one (`scp.py:571-572`).
2. **Refused moves are silent.** Buttons stay live when the move is illegal, and a refusal shows nothing.
   - Contain at heat 0 (game 1, turn 1): the server answered `{"success":false,"message":"Not enough advancement to contain"}`; the screen did not change (`g1-06-contain-heat0.png`).
   - Gain with ◇ 0 (game 1, turn 1): `"No actions left"`, screen unchanged (`g1-10-gain-at-0ap.png`). Gain, Draw, advance and contain all stay enabled at 0 actions.
   - Cause: the SCP branch returns before the only error banner (`frontend/src/pages/GameView.tsx:650-652`); `contain` renders on every anomaly (`SCPGameView.tsx:113`).
3. **Assets with an ability cannot be used.** Site Director reads "1 action, 1 Funding: draw a card." Its chip is a disabled button, and clicking it times out (`g2-02-t1-click-asset.png`, game 2 turn 1). No control anywhere sends Activate. Mobile Task Force would be dead the same way; I did not draw one.
4. **Picking an Insurgency deck for yourself is ignored without a word.** I chose "Insurgency · Black Queen Cell" for me and "Foundation · Site-19" for the bot (`g3-f00-pick-insurgency.png`). The game seated me as the Foundation with Site-19 against the Black Queen Cell (`g3-00-start.png`). The whole Insurgency side (runs, the rig) cannot be played. Cause: `src/server/modes/scp.py:57-61`.
5. **The rules sheets are wrong.** In the game, `?` teaches a retired game (`g1-03-rules-ingame.png`). On the Draft page, `?` opens Magic's sheet (`f06-rules-key.png`) and the "? · rules sheet" label does nothing (`f05-rules-label-click.png`).
6. **A card leaves your hand at random at end of turn.** Game 2, turn 1: I ended with 6 cards; Overseer Council's limit is 5. The page's own End Turn response moved my discard from 0 to 1 (`g2-03-t1-end.png` → `g2-04-t2-start.png`). The limit is shown nowhere, I was not asked which card, and nothing said a card had gone. Cause: `src/server/modes/scp.py:182`.
7. **"Watch an AI run" cannot show SCP.** With SCP selected it opens a lobby whose game list is Pokémon, Hearthstone, Yu-Gi-Oh! and Magic (`w-00-watch-3s.png`; `WatchLive.tsx:233`).
8. **`/scp` hangs.** Opened directly with no match, it shows "Loading containment site…" after 15 s (`x-01-scp-route-15s.png`). I found no link to it, so a player is unlikely to meet it.

The games themselves ran clean: all three ended, every End Turn returned in under
3 s, no page error, and the layout fits both widths with no sideways scroll
(scroll width 1440 and 1024).

## What is not clear

- **What the bot did.** The bot's whole turn runs inside the End Turn request. 300 ms after the click the board already shows my next turn (`g1-11-endturn-300ms.png`). The only trace is changed numbers. Game 1 examples:
  - After my turn 1, my deck went 34→30, though I draw only 1 per turn (`g1-12-t2-start.png`). By the card list, a Sabotage trashed my top 3. Nothing named it.
  - After turn 2, Reality Bender was gone, Liberation went 0→3 and Breach 0→2 (`g1-17-t3-start.png`). Nothing said "freed", and nothing explained 3 Liberation for a value-2 card (Black Queen Cell's +1).
  - After turn 3, Breach went 2→4 with no visible cause (`g1-22-t4-start.png`). By the card list, Leak to the Press.
  - After turn 5, two cards left my hand, Surveillance Grid and an Anomalous Specimen (`g1-26-t6-start.png`). After turn 7, the Worldspine Wurm left it (`g1-30-t8-start.png`). These were HQ runs. Nothing on screen says a run happened.
  - Game 2, after my turn 6: Liberation 0→2, Breach 7→9, both bare cells emptied, the Insurgency's hand 4→0 (`g2-14-t7-start.png`). That was a free plus my Honeypot trap firing for 3 damage. Nothing said either.
  - The game log the client receives holds only my own actions; `_run_ai_turn` logs nothing (`src/server/modes/scp.py:273-278`), and the view renders no log anyway.
  - Needed: a short list of the bot's moves after each turn, read by eye, e.g. "Ran Cell 2 → freed Reality Bender (+3 Lib, +2 Breach)", "Sabotage: trashed your top 3", "Ran HQ: trashed Surveillance Grid", "Honeypot: 3 damage".
- **Whose turn it is.** The header always read "YOUR TURN". "OPPONENT'S TURN" never appeared, and the opponent's ◇ always read 0.
- **What a card does.**
  - Codes are never explained on the board: `5/3` (advances to lock / points), `B 4/4` (strength / rez cost), `p2+2` (power, +1 power per 2 Cells), `⌑1` (install cost, which on Containment Budget reads like income).
  - `S` means both Sentry and Sensor (`S 2/2` on Sniper Nest and on Surveillance Grid), and both the sentry and the sensor breakers (`S p2+2` Saboteur, `S p1+1` Ghost) (`g2-00-start-1024.png`, `g1-12-t2-start.png`).
  - An anomaly's install cost is not shown: Containment Leviathan costs 2, Honeypot Cell 1, and their faces show only `5/3` and `TRAP 4/0`.
  - One resource has three names: the ⌑ tooltip says "credits", Foundation cards say "Funding", Insurgency cards say "Cells". "Cell" also names the Foundation's containment cells.
  - Hand names are cut at 150 px: "SCP-169 Containment Lev…", "SCP-0863 Anomalous Sp…", "SCP-2998 Reliquary of B…" (`g2-14-t7-start.png`).
- **How close an anomaly is to locking.** A cell shows "heat 2" and dots, but not the threshold. The threshold is only on the hand card, which is gone once installed (`t-01-rest-mid-1440.png`).
- **The score.** A contained anomaly vanishes; its cell reads "empty" and only the bar moves (1/6→3/6 in `g1-23-t4-contained.png`). Freed anomalies and sprung traps vanish the same way. Discard counts are sent to the client (12 for me at the end of game 1) and never shown.
- **The layers.** Installed layers show a name in grey, with no type, strength or rez cost. "Rez" is never explained. No layer was rezzed in any of my three games, so I never saw the ⚡ state.
- **Why a move was refused.** See break 2.
- **The ending.** The header says "GAME OVER · BURNOUT" and the banner "You win — burnout" (`g2-17-t8-start.png`). "Burnout" appears nowhere else in the game. Game 1 and 3 say "You win — containment" (`g1-31-win.png`). The only way on is "← Home".

## Text

- **At rest**, counted as visible tokens that contain a letter, with numbers and symbols counted apart:
  - Game start, 1440×900 (`t-00-rest-start-1440.png`): **49 words** and 33 number or symbol tokens. 14 native tooltips hold 35 more words.
  - Mid-game, 1440×900, game 3 my turn 4: 2 cells, a 5-card rig, 1 asset, 3 cards in hand (`t-01-rest-mid-1440.png`): **69 words** and 35 number or symbol tokens. 18 tooltips hold 52 more words.
  - Most of the words are names: card names, "Cell 1", "no layers", "empty", button labels. The problem here is the opposite of Cats: too few words, and codes in their place.
- **Three typical faces** (what the card shows / its tooltip):
  - SCP-0863 Anomalous Specimen: "SCP-0863 Anomalous Sp… / 4/2", **3 tokens**, name clipped. Tooltip: "Euclid 4/2." (1 word).
  - Blast Door: "Blast Door / B 4/4", **3 words** and one code. Tooltip: "Barrier 4/4. End the infiltration." (4 words).
  - Enhanced Interrogation: "Enhanced Interrogation / ⌑2", **2 words** and one code. Tooltip: "Deal damage to the Insurgency equal to how exposed they are (minimum 1)." (12 words).
- **Longest.** The longest card text in the pool is Containment Recovery's, 28 words, read from `src/cards/scp/foundation.py`. All 54 card texts have a median of 6 words. The longest text that can show on the board is the collapse banner, 25 words (`SCPGameView.tsx:280-286`). It never appeared in my games, because reachable Containment stayed at 14 or more.
- **Flavor text.** Cards have no flavor field. A few rules texts carry a flavor clause in line, seen only in the tooltip: Honeypot Cell's "Dressed as a fat Euclid", Black Lodge Cell's "(deny the Foundation its containment supply)". The board has none beyond its title.
- **Right-click today.** Nothing in the page. Right-clicking a hand card selects the word under the pointer ("Sealed", highlighted in `g1-01-rclick-vault.png`). A dispatched `contextmenu` event came back not cancelled, so there is no handler; a real browser would open its own menu.

## What the bot did that a person would find stupid or unfair

Across 19 bot turns in three games, the Insurgency never ran a cell that had a
layer on it (inferred: no layer was ever rezzed, my Funding never dropped during a
bot turn, and no walled anomaly ever left its cell). The rez/break exchange that is
the heart of the game never happened. A first-time player beat it 3 out of 3.

- **Game 1 (Medium, Black Queen Cell), bot turns 4–7.** It did little but Gain: its Cells went 2→10→14→22→28, with three HQ runs along the way. On turn 7 my Specimen sat at heat 1 behind an unrezzed Blast Door. Its Field Infiltrator breaks that door for 2 Cells, it held 22, and the free would have put it at Liberation 6 of 7. It left it, and I locked it the next turn to win (`g1-29-t7-end.png`, `g1-31-win.png`). It ended the game holding 28 Cells.
- **Game 3 (Medium, Black Queen Cell).** It built two Saboteurs and a Veteran Saboteur, three breakers for sentries, against Site-19, a deck of barriers (`g3-02-t2-start.png`). On turn 3 my Keter Leviathan, worth 4 Liberation to this deck, sat at heat 2 behind one Surveillance Grid, a sensor. Its rig held Ghost in the Machine, which breaks sensors. It did not run. It never ran a cell all game, banked 16 Cells and lost 0–6 on my turn 6 (`g3-10-t6-start.png`).
- **Game 2 (Hard, Sarkic Cult), bot turns 6–7.** I played Overseer Council, the identity whose deck holds the traps. On turn 6 the bot ran a bare, unadvanced cell, my Honeypot, and took 3 damage; its hand ended the turn at 0. On turn 7 it drew to 1 card and, as its first move, ran another bare cell at heat 1, my Reliquary of Bad Ideas. The 2 damage burned it out with 17 Cells and 3 actions unspent (`g2-16-t7-end.png`, `g2-17-t8-start.png`). Gaining or drawing first, or skipping a bare cell against a trap deck, would have kept it alive.
- **Game 2, the deck's plan.** Containment Breach exists to rush Total Breach to 24. It reached 9 in 7 turns.
- **Unfair.** Nothing I could see. HQ runs that trash your hand are within the rules. They felt unfair only because they are invisible. The bot's rez policy spending my Funding during its runs (`src/ai/scp_adapter.py:386`) never came up, because it never ran a walled cell.
