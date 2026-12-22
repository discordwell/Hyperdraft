# T7 r2 p0: looker-first-timer

Lens: a first-time player who has read nothing. What is unclear, what is hidden.

## What I played

- The lane's `--build` (`pnpm yard play --game pelagic --build`), served from the graphics lane with the trunk merged (explanations on demand, the in-game wiki). Played by mouse in Chromium (software GL).
- 1440x900: a whole Regular run. Title, difficulty, three intro screens, map, fight 1 (Stragglers, won on turn 5), reward, the sources strip and BALANCE, fight 2 (Lancetfish, won), a hard fight (the shark, won), a keepsake (Cracked Jar), a card reward, the rest stop's practise page, hard fight 2 (hydroids, lost), the lost ending. The wiki, its ASK box, the gang drawer and settings.
- 1024x768: a Hard run. The first fight (Pack Squid) was lost after about 17 turns, then the lost ending.
- Pages play did not reach, opened by the shell's frames (`?hooks=1`) at 1440x900: an Unknown stop (The Ghost Net), the shop and its clean-out, the boss keepsake, the won ending, both bosses' fights.
- Phone form: see "Phone" below.
- No page threw. No defect stops a player. Every finding is `worst` 2 or less.

## Findings

### 1. Deeds are never shown, so the pay never matches the map (worst 2)

- The map says a fight pays "15 catch". Fight 1 paid 25 (60 to 85). The hard fight's stop said 30 and paid 40 (100 to 140). Fight 2, where a follower died, paid 15.
- The extra 10 is a deed ("Bring everyone through", "Don't get touched"), paid at a fight's close. No fight, reward or map page names a deed, says which were done, or says why the money differs from the stop.
- A first-timer cannot explain the catch after a run.
- See it: note the money and the stop's pay, win fight 1 without losing a follower, read the money on the reward page.
- Files: `yard/games/pelagic/mechanics/fall/run.ts` (`close` pays `deedPays` a deed), `yard/games/pelagic/content/fights.ts` (the deeds). No file under `yard/games/pelagic/client/` names a deed.
- Owner rows: LN172, B5.29-page-says.

### 2. The hunter's intent shows a strike the turn's own plan holds off (worst 2)

- Fight 1, turn 2: the hunter's intent and plate say "Strike 3". With the Bite pressed, the preview says "2 of the hunt's 4". Bosun guarded and lived. The hunter struck 2.
- Fight 2, turn 4: the intent says "Strike 4". The preview says "the hunt's 3". Tripod Fish (4 health) guarded and lived.
- The intent counts Bold's rise; a plan that hurts the hunter (the Bite, a strike) stops that rise. The intent and the preview give two numbers for one strike, and the player cannot tell which to plan by.
- See it: on any turn with "The hunter is Bold" possible, press BITE and compare the intent's number with the preview's.
- Owner rows: B5.29-page-says, L74.

### 3. The block rule is said two ways on one screen, and neither says it whole (worst 2)

- A kin's Guard intent tip: "steps in front of your biggest striker this round, even a striker it cannot kill".
- Whisk's plate tip after a block: "Squid blocks its strike: a kin blocks a striker it can kill" (fight 1, turn 4: Whisk 3/4 against a 2/2 kin).
- The engine's rule (`yard/games/pelagic/mechanics/fall/round.ts`, and the wiki's `block` line in `mechanics/fall/words.ts`): every ready kin, biggest first, blocks a striker it can kill and live through, else one it can kill; a Guard kin takes the biggest striker only when it blocks no other.
- So every kin blocks, not just one that shows Guard, and nothing at rest says so. A Magic player expects to choose blockers or to see them chosen; here a striker is blocked by a rule told in two halves.
- Files: `yard/games/pelagic/content/terms.ts` (the Guard intent row), `yard/games/pelagic/client/fight.tsx` (the plate's blocked line).
- Owner rows: LN2003, B5.29-page-says.

### 4. BALANCE contradicts itself (worst 2)

- After a press it took out a Drift (3 to 2). Its tip then said "Drift is 1 short of casting Bosun on turn 2 nine times in ten." The button made the shortage it names.
- On an Unknown stop the button is disabled and says "Your sources already match the button's answer. 6 sources: 2 Glow, 2 Drift, 2 Heat". The strip beside it shows 3 Glow, 3 Drift, 0 Heat.
- Cause of the second: the fall module offers no button at an Unknown stop (`menu` in `yard/games/pelagic/mechanics/fall/gang.ts` returns only the ways), and the client reads "no button" as "already match" (`Balance` in `yard/games/pelagic/client/gang.tsx`, the `line === null` case).
- See it: frame 27 of `?hooks=1` (`unknown`), or reach an Unknown stop in play.
- Owner rows: LN2006, LN2030, B5.29-page-says.

### 5. The proposed orders send each new follower to guard where it dies (worst 2)

- Every new follower (Whisk, Bosun, Rockfish, Glass Shrimp, Tripod Fish) came up set to guard against a strike that killed it, in every fight. A first-timer who ends the turn as offered loses the follower he just paid for.
- The preview names the death, but the offered plan is the game's own advice.
- Cause: the proposed plan is `guardPlans` in `yard/games/pelagic/mechanics/fall/payload.ts`, shown by `shownOrders` in `mechanics/fall/observe.ts`. Gameplay lane's files.

### 6. The wiki is hidden, and rule words open nothing (worst 2)

- The wiki opens only from a held explanation (right click, or a hold), then its WIKI control. Nothing on any page at rest opens it.
- Once found it works: Tripod Fish's page shows plain and practised; the eat page reads cleanly; ASK answered "Bold" with the rule.
- No element on the page carries `data-term`. A card's keywords are old `span.kw[data-keyword]`; a click on one opens nothing. The fight's own tips (the preview, BITE, INK) hold "Bold", "hunter" and "kin" as plain words, so no tip nests and no word opens a page.
- Inside a held explanation, a word ("follower") opens a nested explanation, but that one has no WIKI control, so the word's page is not reached from it (LN537 asks that a click on the word opens its page).
- The wiki holds the whole block rule (the Block page, reached by ASK "which kin blocks"). The fight's tips never lead there (3).
- `yard/games/pelagic/client/index.tsx` gives the shell no `terms`, `wiki` or `upgradesOf` (`yard/packages/shell/src/game.ts`). LN2094 names this work for the fixer.
- The ASK answer showed two "Bold" buttons side by side (worst 1).
- Owner rows: LN2010, LN2011, LN496, LN536, LN537.

### 7. A right click on an offered card shows no upgrades (worst 2)

- On the reward page a right click holds the card's explanation. It does not show the practised card. The practise page does show each card beside its practised form.
- Owner row: LN528. Same cause as 6 (no `upgradesOf`).

### 8. An eating follower's figure is drawn large and off its plate (worst 2)

- Fight 1, turn 5: a 2/2 Rockfish on Eat is drawn about 2.5 times the height of the 4/4 Rockfish and raised above the floor. The small figure then stands over the other card's plate, so the player reads the wrong numbers for each.
- See it: give a follower the Eat order while another of the same kind stands.

### 9. At 1024x768 the hand cannot be read (worst 2)

- A fanned card shows only its cost. Rockfish and Bosun could not be told apart without lifting each.
- The lifted card's hover tip covers its own name.
- A lone card in hand rests as a blank face (name and cost; its picture, text and band hidden) with room to spare beside it (the Hard fight).
- The phone at 844x390, seven cards in hand: Rockfish's name is `visibility: hidden` and the card shows only its cost. With six cards the name shows.
- Owner rows: B5.13-resize (a size where the hand reads at 1440 and not at 1024).

### 10. Kin crowd their own figures (worst 2)

- 1024x768, three or more kin: the plates wrap to a second line and cover the kin figures' bodies. Intent rows sit on other squids.
- 1440x900 with three or four kin: intent rows sit on other figures.
- Owner rows: L74 (combat read by eye), L61-dress.

### 11. The hunter does not read as the hunter, and figures have no tip of their own (worst 2)

- The hunter is drawn no bigger than its kin. At 1024x768 the biggest squid figure is a 2/2 kin. On the phone at 667x375 the 10/10 hunter is smaller than a 4/4 kin.
- Hovering a figure's body shows nothing, or only the order help. Its plate is the only way in.
- Owner rows: LN496, L57-figure-size.

### 12. A win has no moment (worst 2)

- On the last kill the plates vanish and the page cuts to REWARD in about 2.8 s. No line is said; the catch and the deeds are not shown.
- The won ending reads "THE RUN IS WON." over the Bottom, with no figure and no word of the story's end. The lost ending, in The Blue, shows the Bottom's chimneys and ribs with "MAREN'S HEALTH RAN OUT. THE RUN IS OVER."
- The title has no picture (worst 1).

### 13. Nothing says how to reach a hunter behind its kin (worst 2, dull)

- The Hard first fight (Pack Squid) and hard fight 2 (hydroids): "The hunter loses 0" nearly every turn. Every striker met a kin. Nothing on the page says what gets past a block (Through, or striking with more than the kin can meet).
- 17 turns of the same result made the Hard fight dull, then lost.

### 14. Words (worst 1)

- "(PLAIN)" in play tips and controls ("PLAY ROCKFISH (PLAIN)", "Play Glow Source (plain)"): the tier word of an unpractised card (`tierWord` in `yard/games/pelagic/mechanics/fall/words.ts`). A player never sees "plain" anywhere else.
- BALANCE's tip at the run's start: "You hold 6 sources; the button says 5. 5 sources: 3 Glow, 2 Drift, for a curve of 1.5." "Curve" is never explained.
- Bosun says "1 Drift short" with no source out; it costs 1 mana + 1 Drift (r1's T7-pay-short, still).
- "the cleaners take it" against "Shop" on the map.
- "Power/toughness" on follower plates against strike and health elsewhere.
- "6 of the hunt's strikes reaches you".
- "Flashlight Fish and Fry and Fry die".
- The Ghost Net's way: "Costs 4 health; gives they will come to the whale." It is a broken sentence and a vague gain (`wayTip` in `yard/games/pelagic/client/stops.tsx` with the bible's `gives`). Owner row: B5.24-harder-shown.
- GULP and VENT tips say "N" for their number.
- Hard's tip uses "Silt" and "cleaned out" before the player has met either.
- A cost pill has no tip of its own.
- Owner rows: B5.21-words, LN494.

### 15. Tripod Fish's picture is a strip in hand (worst 1)

- 1440x900: its two-line name leaves the picture about 10 px tall.

### 16. One keepsake is the only press (worst 1)

- The keepsake page (and the boss's) offers one keepsake. LN379 allows one way on, but the page draws it as a choice. Owner row: B5.24-harder-shown (r1's T7-boss-one).
- The reward and Unknown pages stand on plain green or an empty floor.

### 17. The map's YOU label is lime on green (worst 1)

- It is hard to find at a glance (r1's T7-you-label).

## What works

- The intro: three pictured screens, short.
- The map shows every stop's kind and pay, with a legend.
- A held card outlines every target. Click then click, and a drag, both play it (LN503).
- Scry's TOP and BOTTOM tips say "bottom of your pile".
- The preview names the followers that die, Bold's rise and the Bite's price.
- Status chips (Bold, Grown, Inked) stand under their owners.
- The shop's clean-out shows the deck on a click, and BACK costs nothing (LN539).
- Keepsakes show as the things held (LN2016).
- Money shows on every page.
- The practise page shows each card beside its practised form.
- The wiki and ASK work once found.
- INK's tip now says the halving and that the first ink is given (r1's finding 5).
- On the phone, every control and tip I tried works by touch, and the upright turn keeps the run.
- Settings has NAMES (off by default).
- The fights differ (Stragglers, Lancetfish, the shark, hydroids, both bosses read as bosses). r1's "every fight is the same" is mended.

## Judges

- LN2003: the turn is shaped like Magic (sources, a curve, followers, strikes). The block rule told in halves (3) and an intent that disagrees with its preview (2) break "a Magic player knows on sight".
- LN2005: met. Basics are added and removed between fights.
- LN2006: the button exists. Its line contradicts itself (4).
- LN2009: met for what I played (see "Phone").
- LN2010: the wiki is inside the game and explains a mechanic cleanly, but nothing at rest leads to it (6).
- LN2011: a held explanation exists; a keyword opens no popout and no page (6).
- LN2016: met.

- LN2088 (one mark for one thing): strike, guard, the fall, Bold and ink wear the same mark on intents, the order ring, chips and the preview. I saw no second mark.
- LN2089: the shop's clean-out shows the deck on a click and BACK removes nothing.
- LN2061 (c) and LN503: met. LN2061 (b) and LN2064 (a): not yet (6, 7).

## Phone

- 844x390 by touch: title, difficulty, intro, map, and four turns of the first fight. A tap plays. A hold gives a tip (I sent touch pointer events for the hold).
- Every control I tried works by touch: lay a source (tap the card, tap the stage), Nip (tap, then tap a kin; the targets are outlined), Rockfish, and the order ring (tap a follower: strike, wait, each guard).
- Every tip I tried opens by a hold: HARD, a map stop's pay, the intents, the preview, the fall, BITE, INK, the plates. A hold presses nothing.
- A tap on a card you cannot play holds its explanation with WIKI. On a card you can play, a tap lifts it and a hold gives its explanation ("PLAY ROCKFISH (PLAIN)") with WIKI. The wiki fits the phone.
- A word inside a held explanation ("follower") opens its own explanation with a back arrow. That one has no WIKI (6).
- Upright, the page says "Turn the phone." Turned back, the fight is where it was (LN4014).
- 667x375 fits with no sideways scroll.
- Faults seen on the phone: with seven cards in hand Rockfish's name is hidden and the card shows only its cost (9); each new Rockfish was set to guard and die (5); a hold on a figure's body gives nothing (11); at 667x375 the 10/10 hunter is drawn smaller than a 4/4 kin (11).
- LN2009: met for what I played. Every control and fact I tried is reached by touch.

## Done and open

- Done: a whole Regular run at 1440x900, a Hard fight at 1024x768, the pages play did not reach (by frames), and four turns of a fight on the phone by touch at 844x390, with a look at 667x375 and the upright turn.
- Open: findings 1 to 17. I filed no asks: this seat writes only its report and notes.
- In the graphics lane (the fixer's): 3, 4 (the Unknown stop's line), 6, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, and the drawing of 1.
- In the gameplay lane (asks for the fixer to file): 1 (the deeds done, if the client cannot read them), 2 (the intent's number), 4 (the press that leaves Drift short), 5 (the proposed guards) and 13.
- Not done: the shop, the Unknown stop and the won ending in play (seen by frames only); a second Hard fight; a whole run on the phone.
- The play server and every browser I started are closed.
