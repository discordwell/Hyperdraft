# Clankers: played in a browser

Played on 2026-12-12 against the local site (client http://127.0.0.1:5273, server :8130), with real clicks, drags and right-clicks in headless Chromium driven by Playwright.

Screenshots are in `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/clankers-play/shots/`. Names below are files in that folder. The drivers are the `.js` files one folder up.

| Game | Settings | Viewport | Result |
|---|---|---|---|
| 1 (`g1-06…g1-24`, match 9e2d723a) | Draft-page defaults: FORGE-Δ (me) vs ETHOS-7, Medium | 1440×900 | I lost on turn 5 (the bot's 3rd turn). I was at 0, the bot at 11. The screen never said so. |
| 2 (`g2-*`, match 41c70b02) | MIRTHBOT-1 (me) vs BULWARK-9, Hard | 1024×768 | I won on turn 8 (my 5th turn). The bot was at 0, I was at 1. The screen never said so. |
| 3 (`g3-*`) | Defaults, for right-clicks and word counts | 1440×900 | Left at turn 0. |
| 4 (`g4-*`) | Defaults, to test Combat with no chassis | 1440×900 | Stuck on turn 0 (break 5). |
| 5 (`g5-*`) | Defaults, to test a play trigger | 1440×900 | Left at turn 0. |

`g1-03…g1-05` come from a first defaults match (931e0ecb) opened in a throwaway browser. Its connection was lost on reload (break 6).

## The first minute

- **Getting in.** On the front door (`00-front.png`), "Draft → ENTER" opens a rack of 10 engines. Clankers is the last row: "CHASSIS + PARTS · COMPUTE POOL · WORKSHOP WARS" (`02b-draft-clankers-full.png`). Clicking it changes section 02 to "Configure Clankers." "OPEN MATCH — CLANKERS ↵" starts a game in about 3.7 s, with no deck screen. The default is FORGE-Δ against ETHOS-7 at Medium. "Customize" (`g1-03-customize.png`) offers a name, Easy/Medium/Hard/Ultra, and "YOUR CORES" / "OPPONENT CORES" lists such as "FORGE-Δ · Brick (welds straight)" with no description.
- **What I had to guess.**
  - Where my hand was. The board is 1241 px tall at both sizes. At 1440×900 the hand and the only button start at y≈1054, below the fold. At 1024×768 the first screen shows only the opponent's half (`g2-03-start-top.png`).
  - What 1W·3A, RF ○, HND 7/7, WSH, COMP and "7/7 FLOOR" mean. Only native hover titles explain some of them.
  - How to put a weapon on a chassis. It cannot be done (break 1).
  - That ATTACK fights at once and ends combat.
  - That "pass phase" in Reassemble ends my turn and plays the bot's whole turn.
- **What told me how to play.** Nothing on the game screen except "TAP A CARD TO INSPECT, THEN PLAY".
  - Pressing `?` in the game opens a "CLAN · RULES SHEET" (`g1-16-rules-ingame.png`), but nothing on the screen says that `?` exists.
  - On the Draft page, "? · rules sheet" with Clankers selected opens the **Magic** sheet (`g1-04-rules-key-draft.png`).
  - The Clankers sheet is wrong in four places I could check:
    - It says "Build chassis first, slot parts into them", which the screen does not allow.
    - It gives Workshop Integrity as "from 25". The starts were 25, 22, 23 and 27.
    - It says FORGE-Δ discounts weapons. In play, Bolt-Driver (printed 2) took 2, while Plant Foreman (3), Ironclad Foreman (4) and Apex Hulk (7) each took 1 less.
    - It says "Reassemble … burn leftover Compute for scrap". My leftover compute never became scrap.

## Breaks, worst first

1. **A person cannot build a robot.** The game's own mechanic, a chassis carrying weapons and add-ons, is closed to the player.
   - Dropping Bolt-Driver Mk-II on my Plant Foreman spent 2 compute and put it on the floor as "SOLO · WEAPON 1/1 +3P* *bonus only when attached" (`g1-11-drag-bolt-onto-foreman.png`). Joybuzzer dropped on Magenta Buzzer did the same (`g2-06-drag-joy-onto-magenta.png`). The inspector's Play also plays a part solo.
   - A solo part cannot be moved afterwards. Dragging it onto the chassis or clicking either card does nothing (`g1-12-drag-solo-onto-chassis.png`, `g1-13-click-solo.png`, `g1-14-click-chassis.png`).
   - Meanwhile the bot built 8/8 and 5/12 robots (`g1-20c-t4-top.png`, `g2-25-t8-top.png`).
   - Cause: `playFromHand` sends no host (`frontend/src/games/clankers.tsx:1774-1791`), and no control sends an attach.
2. **A person cannot block.** The bot attacked on all 7 of its turns over the two games. I was never asked to block, and untapped chassis of mine stood unused:
   - Plant Foreman 2/5 on game 1, turn 5, when the bot's 14 damage took me from 14 to 0 (`g1-23b-t6-top.png`).
   - Magenta Buzzer on game 2, turn 3; two Hum-Swarm Alphas 4/4 on turn 5; Magenta Buzzer 4/3 on turn 7.
3. **Only one chassis attacks per turn.**
   - The first ATTACK click fights at once and moves the phase to Reassemble. The other ATTACK buttons disappear (2 → 0 in `g1-22-hulk-attack-b-2s.png`, 3 → 0 in `g2-19-magenta-attack-b-2s.png`).
   - Game 2, turn 6: I had three untapped 6-power chassis after two Swarm Surges. The bot was at 15, and both its chassis were tapped. All three attackers would have dealt 18, which is lethal. The screen allowed one (`g2-23-t6-combat-lethal-on-board.png`).
   - **Two fast clicks get two attackers through.** Clicking two ATTACK buttons back to back took the bot from 15 to 3 (`g2-24-two-quick-attack-clicks.png`). The server accepts an attack in any phase: `src/server/modes/clankers.py:364` sets the phase to combat unconditionally, even in Reassemble.
4. **No game reaches an end screen, and the page has no way out.**
   - Game 1, lost: my Core reads 0/25, the header reads "Turn 5 · ETHOS-7 is computing…", "ACTIVE: OPPONENT" stays lit, and there is no button. It was unchanged after 10 s and after a reload (`g1-24a-gameover-10s-top.png`).
   - Game 2, won: the bot's Core reads 0/25 and nothing happens (`g2-28b-lethal-attack-top.png`). Pressing "pass phase" then sends a request that gets `400 {"detail":"Game is finished"}` and shows nothing (`g2-30-pass-again.png`).
   - The game page has no concede, back or menu control at all. The only buttons are hand cards, ATTACK and "pass phase".
5. **Combat can lock the game.**
   - "pass phase" is drawn only in Assemble and Reassemble (`clankers.tsx:683`).
   - Game 4: I passed Assemble with no chassis on the floor. In Combat the screen offered no button at all, and stayed that way for 10 s (`g4-02-combat-no-chassis-10s.png`).
   - The same rule means a player with an eligible chassis cannot decline to attack. The only way out of Combat is to attack.
6. **A game link opened in another browser shows a fake game.** Opening `/game/<id>/clankers` in a fresh browser showed "Turn 5" with Iron Frame, Plasma Cannon and Resonant Anvil, cards that are not in the game, instead of the match or an error (`x-reload-fresh-browser-mock.png`, `r-03-game-url-fresh-browser.png`). `/clankers` shows the same board (`r-02-clankers-route.png`). A reload in the same browser restores the real match (`g1-06-reload-same-browser.png`).
7. **A targeted transient does nothing.** Big Swing ("Target chassis you control deals damage equal to its effective power to a chassis or Core") asked for no target. It took 4 of my 5 compute and went to the scrap heap (heap 0 → 1). The bot stayed at 20, and its Bulwark Frame stayed 3/6 (`g1-19a-inspect-bigswing.png`, `g1-19c-bigswing-top.png`).
8. **A play trigger does nothing.** Ironclad Foreman ("When this enters the floor, gain 2 scrap") took 3 compute. SCRAP stayed at 0 (`g5-02-ironclad-played.png`).
9. **Player 1 attacks on turn 1.** The engine skips player 1's first combat, but the screen let me attack on my first turn both times: 22 → 20 in game 1 (`g1-17d-attack-top.png`) and 27 → 24 in game 2 (`g2-09-t2-top.png`).
10. **Numbers on screen are wrong or contradict each other.**
    - A chassis carrying parts shows two stat lines. Bulwark Frame showed 8/8 in large type and 13/10 in its small pill (`g1-20c-t4-top.png`). Bastion Frame showed 5/12, with "9/18" in the pill and the hover "Effective 9/18 (after attachments)" (`g2-28b-lethal-attack-top.png`). The bonuses are counted twice.
    - BULWARK-9's integrity showed 27/27 at the start and 24/25 after taking 3 (`g2-03-start-top.png`, `g2-09-t2-top.png`).
    - Card faces show the printed cost, but FORGE-Δ chassis cost 1 less: Plant Foreman 3 → 2, Ironclad Foreman 4 → 3, Apex Hulk 7 → 6. The hand dims and blocks cards by the printed cost (`clankers.tsx:1697`). So, as a guess, a FORGE-Δ chassis printed 1 above your compute is blocked although the server would accept it. I did not meet that case in play. Once a card is on the floor, its cost badge reads 0.
    - Joybuzzer's text says "While unattached, Joybuzzer is a 2/1." On the floor it shows 1/1 with "*bonus only when attached", and it gets no ATTACK button (`g2-06-drag-joy-onto-magenta.png`).
11. **Core abilities never appear.** The Core panel shows only a face, the name and Integrity (`g1-06-reload-same-browser.png`), and it has no hover text. I learned FORGE-Δ's discount only from the compute counter.
12. **No card art.** Every card shows a generic glyph by type: a robot for a chassis, a gun for a weapon, a shield for an add-on, a bolt for a transient. No request failed. The game never asks for art.
13. **No wiki.** `/draft/clankers/wiki` is a blank page (`r-01-wiki.png`). The Library section has no Clankers entry.
14. **Tapped chassis spill out of their slots.** A rotated chassis overlaps its empty frame and the next card (`g1-17d-attack-top.png`, `g2-24-two-quick-attack-clicks.png`). This is cosmetic.

At 1024×768 neither the Draft page nor the board scrolls sideways (scrollWidth 1024).

## What is not clear

- **What the bot did.**
  - What the screen showed: one "pass phase" click in Reassemble, and 200 ms later the bot's whole turn was over (`g1-23a-pass-200ms.png`). New chassis and parts appear and my integrity jumps, for example 25 → 22, 22 → 14 and 14 → 0 in game 1. The combat lane reads "COMBAT LANE · IDLE" throughout. There is no log.
  - What it needed: each bot play and each attack shown in order, with the damage on the Core as icon plus number, and a log line per action.
- **What my own attack did.** After ATTACK, the attacker turns sideways and the opponent's number drops (22 → 20). No damage number or arrow appears. During Combat the lane reads only "no attackers declared" (`g1-15-after-pass1-bottom.png`), and after the attack it returns to "COMBAT LANE · IDLE".
- **Why a card cost less than its face.** Plant Foreman's face says 3, and compute went 4 → 2. The cause, FORGE-Δ's passive, is shown nowhere (break 11).
- **What happened to my weapon.** The screen called it "SOLO" with "*bonus only when attached" but gave no way to attach it and no reason why (break 1).
- **What Big Swing did.** It took compute and showed nothing. No target prompt, no effect and no refusal message appeared.
- **Why the other attack buttons vanished,** and why the phase jumped to Reassemble after one attack. No message.
- **Whose turn it is.**
  - The "ACTIVE: YOU / OPPONENT" badge is clear.
  - The status line is MTG jargon: "FORGE-Δ has priority." After game 1 ended, it stuck on "ETHOS-7 is computing…".
  - The turn counter counts half-turns from 0, so my turns read 0, 2, 4.
  - The phase strip never shows Boot, Allocate or Cleanup happen. It jumps from Reassemble to the next Assemble.
- **Whether I was dead.** The Core face switches to `[ >X< ]` below 5 integrity (`clankers.tsx:943`), so it looked the same at 1/25 while alive (`g2-26-t8-bottom.png`) as at 0/25.
- **Who won.** Neither game said who had won (break 4).
- **What a card on the floor does.** Floor cards cannot be clicked to inspect. Their text shows only as a native hover title, and on the card the P/I pill covers the clipped rules text, for example "When a chassis you…" (`g1-10-played-foreman.png`).
- **What a built robot's numbers are.** Two P/I values sit on one unit (break 10).
- **Labels with no legend.**
  - 1W·3A (weapon and add-on slots, explained only by a hover title).
  - RF ○ (refill), WSH, HND, COMP.
  - Two different scraps: the SCRAP chip is the pool, and the SCRAP pile is the heap.
  - "7/7 FLOOR" on the hands, where "floor" means the minimum hand size, not the Assembly Floor.
  - "EXHAUSTED" in the text where the board shows a sideways card.
  - The ARM 3 chip on Tungsten Carapace.
- **Why a move was refused.**
  - The client dims a card and its inspector says "Costs N · you have M", computed from the printed cost.
  - A refused server action shows nothing, for example the `400 Game is finished`.
  - A drop onto the floor with too little compute is ignored silently (`clankers.tsx:1094`).

## Text

Counts are of words, meaning tokens with a letter. "Visible" means not clipped by its card.

- **At rest, turn 0** (empty floors, 7 cards in hand, 1440×900): **160** visible words on the page, or 168 counting clipped text.
- **At rest, late game** (game 2 at the end: 3 chassis a side, 3 attached parts, 1 solo part, 7 cards in hand): **219** visible words, 133 of them on the first screen without scrolling. By region:
  - Hand: 69.
  - Opponent floor: 44.
  - My floor: 36.
  - Interface chrome: 70, for example "CLANKERS workshop session", "has priority.", "COMP SCRAP RF HND WSH" twice, "Structures no fixtures installed" twice, "COMBAT LANE IDLE" and "tap a card to inspect, then Play actions: pass phase".
- **Three typical hand faces** (printed words / visible words):
  - Hum-Swarm Alpha, 12 / 9: "Hum-Swarm Alpha Chassis 3/3 2W·2A Synchronize. Other Synchronize chassis…"
  - Swarm Surge, 14 / 8: "Swarm Surge Transient Each chassis you control with…"
  - Plant Foreman, 17 / 12: "…When a chassis you control with integrity…"
  - A floor chassis shows its name, CHASSIS, P/I, the slot code and 2-4 clipped words under the P/I pill.
- **Longest rules text seen on a card:** Iron Spire, 27 words: "When this enters the floor, scrap a card from the top of your library; if it was a Chassis, you may put it onto the Assembly Floor." Next are Bastion Frame (20): "If an add-on attached to Bastion Frame would be exhausted, you may pay 1 scrap; if you do, don't exhaust it." and Big Swing (20).
- **Text that is not rules text:**
  - Foundryman prints a code identifier: "Attached weapons on Foundryman have +1 power_bonus."
  - Design notes printed as rules: "Vanilla heavyweight." (Heavy Assembly), "Vanilla apex — turn-7 lockout body." (Apex Hulk), "Vanilla; cannot equip weapons." (Embankment).
- **Where flavor appears today:**
  - On card faces as rules text, for example Bulwark Frame's "A patient tank with deep add-on stacking." on the bot's floor in game 1.
  - In the phase strip's hover titles: "Spinning up cores. Exhausted parts ready." … "After-action repairs. Burn leftover Compute." The second of these is false.
  - In the status line, "X has priority.", and in the empty-zone lines "// workshop floor empty — nothing assembled yet" and "// no fixtures installed".
  - The Core's own flavor never appears.
- **What a right-click does today: nothing in the game.**
  - On a hand card it only lifts the card, as hover does (`g1-09-rclick-bolt.png`).
  - On a floor chassis the browser selects the word under the cursor (`g3-03-rclick-floor-chassis.png`).
  - On the Core nothing happens (`g3-01-rclick-core.png`).
  - A left click on a hand card opens an inspector with the full text and Play/Close (`g1-08-inspect-foreman.png`). A left click on a floor card does nothing (`g3-04-click-floor-chassis.png`).

## What the bot did that a person would find stupid or unfair

- **Game 2, turn 7 (Hard, BULWARK-9).** At 3 integrity, the bot played Bunker Cradle and Foreman's Watch, then attacked with all three chassis: 5 + 1 + 4 = 10 into my 11. That was 1 short of lethal, and it left no untapped unit against my three chassis. My next attack killed it (`g2-25-t8-top.png`, `g2-28b-lethal-attack-top.png`). It never kept a defender back in either game.
- **Unfair in every bot turn, through no choice of the bot:**
  - It attacks with every chassis, while I may attack with one.
  - Its attacks can never be blocked.
  - It attaches parts, while mine all become 1/1s.
  - Game 1 shows the result: with Medium ETHOS-7 it curved Bulwark Frame (hit for 3), then a weapon and an add-on on it (8), then a second armed Bulwark Frame (8 + 6 = 14). It won on its third turn while my untapped Plant Foreman watched.
- **Game 1, turn 3 onward.** The bot's units hit harder than their numbers say: the board showed "13/10" on an 8-power Bulwark Frame (break 10). A player cannot tell what is about to hit them.
- **Its turn is invisible** (see "What the bot did"). To a player, the integrity drops look unexplained.
