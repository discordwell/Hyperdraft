# Cats — player's note (2026-12-12)

Played in headless Chromium (Playwright) with real clicks, drags and right-clicks
against the local copy (client 127.0.0.1:5273, server 127.0.0.1:8130, branch
`hd-bots`). No server API was called. The machine's load average was 84–139
throughout, so timings below are upper bounds.

| Game | Settings | Viewport | Result |
|---|---|---|---|
| 1 (`3cbf238e`) | "Open match — Cats" with no changes: my Couch Empire (Karen) vs the bot's Naptime Tyrants (Reginald), Medium | 1440×900 | **Hung at round 7.** I had 0 cards, the bot 1. By my count the bot led 19–6. |
| 2 (`a56b0417`) | Customize: my Shadow Cats (Gary) vs Naptime Tyrants, Hard | 1024×768 | Reached the end. I won 24–15. |
| 3 (`021fa2f5`) | Customize: my Naptime Denial (Gary) vs Naptime Tyrants, Medium. Played to test Moods, the Snack force and Commanders | 1440×900 | Reached the end. I won 20–4. |
| — (`392c8bc1`) | Defaults, opened only to count words | 1440×900 | Left at round 1. |
| — (`7ad6c64f`) | "Watch bot vs bot", Medium | 1440×900 | See break 6. |

My driver opened one Magic match by mistake (`0a408239`, a misclick on the
1024-wide rack). I did not play it.

I did not press "Play vs Claude Ultra". At Ultra the button changes to that
label and the model field defaults to `claude-opus-4-7`
(`u-01-ultra-selected.png`). The server would start an external agent process
for the match (`src/server/routes/match.py:796-821`), and this run may not start
long-lived processes.

Screenshots: `/private/tmp/claude-501/-Users-discordwell--paradev-worktrees-HYPERDRAFT-big-fluffy-claude-going-64a80661/a84d12b8-345a-48b5-b6c9-d4133a9b0dfb/scratchpad/hd/cats-play/shots/`
(97 files). Prefixes: `f-` front door and Draft page, `g1-` to `g3-` the three
games, `t-` the word count, `u-` Ultra, `w-` Watch bot. Two files come from a
drag attempt that did nothing, so ignore them: `g1-07-drag-tufts-400ms` and
`g1-08-drag-tufts-2s`. The game pages logged no page errors, console errors or
failed requests. The front door logged one aborted request, for
`/roguelike/games.json`.

## The first minute

- **Getting in.**
  - The front door (`f00-front.png`) has two doors. "Draft → ENTER" opens a rack of 10 engines (`f01-draft.png`).
  - Clicking "Cats" on the rack changes section 02 to "Configure Cats. Trick-taking, pile-building. Nine rounds. Cats committee." (`f03-cats-config.png`).
  - "OPEN MATCH — CATS ↵" starts a game at once. It shows no deck choice, no Commander choice and no introduction (`g1-00-start.png`).
  - The deck and difficulty choices sit behind "Customize ↓" (`f04-cats-customize.png`). The deck names carry archetype tags ("Snack Rush · Snack Forcing") and nothing else.
- **What I had to guess.**
  - **Where my hand was.** At 1440×900 the hand starts at y=942, below the fold. At 1024×768 it starts at y≈970 (`g1-01-full.png`, `g2-03-start-1024.png`). I only saw a 9 the bot had already played and four empty piles.
  - **Whose move it was.** The header said "Leading this round: YOU", but the bot had already played. In this game the "lead" plays second.
  - **How to play a card.** Clicking a card opens a dark dialog with Play and Close. Dragging the card to the middle also works.
  - **How to claim.** When I won a trick, I had to click one of my piles. Nothing on screen says so.
  - **What the four categories do.** The board shows only the rule of the current trick, as one line under "Tonight's mood".
- **What told me how to play.** Nothing on the board does.
  - The board has no rules button. With a hand on the table, the only buttons on the page are the hand cards. With an empty hand there are none (probe, `g1-24-click-trick-empty-hand.png`).
  - On the Draft page, the label "? · rules sheet" cannot be clicked (`f05-rules-label-click.png`). Pressing `?` there with Cats selected opens "MTG · RULES SHEET — Magic: The Gathering" (`f06-rules-key.png`).
  - In the game, `?` opens a 180-word Cats sheet (`g1-06-rules-ingame.png`). It lists the phases and the pile caps, but it never says what Sleek, Fluffy, Scrappy or Sneaky do. Its "one quirk to know" paragraph says the pile a card sits in gives it an ability. No card in my three games did that.
  - There is no wiki and no introduction.

## Breaks, worst first

1. **The game hangs at round 7** (game 1). The bot's piles were 8 cards in Territory and 2 in Snack; mine were 2 in Snack. With the round numbering below, that is 6 to 19, not 6 to 0.
   - Steps:
     1. Open the default match.
     2. Round 1: throw Lord Tufts. It loses and draws me a card.
     3. Round 2: Pounce The Bedraggled Earl.
     4. Round 3: Counter with The Yowling Stranger, which wins, and claim Snack.
     5. Rounds 4 to 6: play The Quiet Interrogation, Mittens and Aggressive Loafing.
   - Result: round 7 opens with 0 cards in my paw and 1 in the bot's. The bot Pounces, and the Counter slot reads "AWAITING PAW". The label still says "Your paw · click or drag a card to play" over an empty hand (`g1-23-loaf-3s.png`).
   - After 35 s and a reload, nothing had changed (`g1-25-softlock-35s.png`). The page has no Concede, Leave or Menu control. The only way out is the browser.
   - Cause: hands refill only when both are empty (`src/engine/cats.py:955-960`). Draws during the game left the two hands at different sizes.
2. **Moods do not do what they say** (game 3, round 1). The bot Pounced Biscuit 7 (Fluffy). I Countered with Knocking Things Off Tables, a Mood whose face reads "Lowest Value wins". Biscuit won, and both cards went to the bot's Territory (`g3-01-before-knocking.png`, `g3-03-after-knocking.png`). Within 100 ms the trick was gone (`g3-02-knocking-100ms.png`). Two other Moods I played, The Quiet Interrogation and Aggressive Loafing, lost in the same way, though there the rule on the card would not have changed the outcome.
3. **A claim lands in a pile I did not choose, at a cost** (game 3, round 7).
   - Steps: I won the trick with my own Snack card, Tuna Can, then clicked my **Territory** pile (`g3-13-tuna-claim-phase.png`).
   - Result: both cards went to my **Snack** pile, which moved from 4/5 to 6/5 (`g3-14-after-territory-click.png`).
   - Cost: that Snack pile scored 6 at the end, where it stood at 12 before the trick (`g3-18-final-1440.png`). Winning the trick cost me 6 points.
   - Before the click, nothing on screen said the claim was forced. After it, nothing said where the cards had gone or why.
4. **The end screen is broken and a dead end** (games 2 and 3).
   - Cards from the piles paint over the "Final scores" box at both sizes. At 1024×768, the bot's Yowling Stranger, Sunbeam and That One Thing cover the heading, the "You" labels and half of the bot's column (`g2-33-final-viewport.png`). At 1440×900, Sergeant Snuggles covers its top-left corner (`g3-18-final-1440.png`). In the full-page view my own pile fan covers my scores (`g2-32-final-3s.png`).
   - The box does not name a winner. It shows two totals.
   - The box has no button. Escape and clicks outside it do nothing (`g2-34-final-esc-click.png`).
   - Behind the box, the header reads "Round 10 of 9", "Leading this round: OPPONENT", and the phase bar is back on Pounce.
   - Cause: the overlay is `fixed inset-0` with no z-index (`frontend/src/games/cats.tsx:1419`). Pile cards are `position: absolute` with `zIndex: i` (`cats.tsx:1115`). The header prints `round_number` unclamped (`cats.tsx:324`).
5. **Card and Commander text that the game does not apply.** I saw these in play:
   - The bot's Commander, Sir Reginald Loafington, says "Your Nap pile cap is 8 (instead of 6)". The bot's Nap badge read "/ 6" in all three games (`g1-01-full.png`).
   - Mittens McSophisticated says entering Territory "also drop[s] a marker in your Attention pile". I claimed Mittens into Territory, and Attention stayed at 0 (`g3-16-r9.png`).
   - That One Thing Off The Counter says "Gain +2 score when claimed". I claimed it into Nap in game 3, and Nap scored exactly 6 cards × 2 = 12 (`g3-18-final-1440.png`). The bot claimed one into Snack in game 2 and scored 2 × 3 = 6 (`g2-33-final-viewport.png`).
   - Bartholomew says "enters your Nap pile, draw 2 cards". The Hard bot never put him there (bot section). I could not test it.
6. **"Watch bot vs bot" plays no Cats.** About 25 s after the click, the spectate page showed "Game over · Draw · total turns: 101". Behind that, the board still read "Round 1 of 9" with every pile empty and the last action "Bot 1 END_TURN" (`w-02-watch-25s.png`).
7. **The highest card's Value is cut off.** On the trick card, The Magnificent Bartholomew's "10" shows as "1(" at both sizes (`t-00-rest-top.png` at 1440×900, `g2-03-start-1024.png` at 1024×768). The best card in the bot's deck reads as a 1.
8. **The rules sheet contradicts the game on Snack.** The sheet says "Snack 3/card but only if the pile has under 5" (`g1-06-rules-ingame.png`). The pile caption says "1 pt over (greed)". The game scored my 6-card Snack at 6, which is 1 per card (`g3-18-final-1440.png`).
9. **The rules key opens the wrong game on the Draft page.** Pressing `?` with Cats selected shows the Magic sheet (`f06-rules-key.png`).
10. **Layout.**
    - Pile fans spill out of their boxes and over the "Your paw" label (`g2-28-penumbra-150ms.png`, `g3-14-after-territory-click.png`).
    - Long names run past the card edge, for example "McSophisticated" on the Pounce card (`g1-25-softlock-35s.png`).
    - Fluffy cards print their Value in a pale pink that is hard to read: Sergeant Snuggles' 8 (`g3-01-before-knocking.png`) and Biscuit's 7 (`g2-06-r2.png`).
    - The page does not scroll sideways at either width: 1440 and 1024 px wide.

**Not counted as a break:** my driver's raw mouse-step drag did nothing twice at 1024×768 (`g2-04-scrolled.png`). Playwright's `dragTo` worked on the same card and slot, and the browser logged dragstart, dragover and drop. The fault is the driver's.

## What is not clear

- **What happened in a trick the bot won.**
  - What the screen showed: when the bot wins, it resolves the trick, claims the cards and Pounces the next card before the page redraws. 100–300 ms after my card left my hand, the screen already showed the next round:
    - `g1-10-earl-300ms.png`: my Earl 5 lost to the bot's 3 under Scrappy.
    - `g1-07-drag-tufts-500ms.png`: round 1 was already over.
    - `g3-02-knocking-100ms.png`: my Mood lost.
  - The only trace is two new cards in a bot pile. The Resolve step on the phase bar never lit in any screenshot.
  - What it needed: the finished trick held on screen with both cards labelled "you" and "bot", the rule, the winner, and the pile the cards went to (for example "Scrappy: lowest wins. Their 3 beats your 5 → their Snack").
- **Whose move it is.**
  - What the screen showed:
    - "Leading this round: YOU" appears when the bot has played first and I play second (`g1-00-start.png`).
    - When I play first, the middle reads "the cats are thinking — tail flicks", which sounds like waiting for the bot (`g1-08-drag-tufts-3s.png`).
    - The Pounce and Counter slots swap sides between rounds (`g1-08-drag-tufts-3s.png`).
  - What it needed: "Your move: play a card" or "Bot is choosing", and slots fixed as "you" and "them".
- **That I won and must pick a pile.**
  - What the screen showed: "Claim" lit on the phase bar, a glow on the trick cards (on both cards in `g2-09-after.png`), and the hand label changed to "tap to inspect". Hovering a pile changes only its border tint (`g1-14-hover-snack.png`).
  - What it needed: "You won: pick a pile", with the points each pile would add. A forced Snack claim needs saying before the click (break 3).
- **Why a card won.**
  - Ties are never explained. In game 3, round 2, my Alley Phantom 2 tied the bot's Tabitha 2 under Scrappy, and I won the claim. The rule line said only "Lowest Value wins" (`g3-04-after-phantom.png`). In game 2, round 7, my Biscuit 7 tied the bot's Whiskers 7 under Sleek, and I won. The line said "Highest Value still wins, but with poise".
  - The Fluffy line "ties go to whoever has less" does not say less of what.
  - Sneaky says "Values hide; the unseen tag decides", but the hidden values never appear, before or after a trick.
  - My Commander, Gary, says my Sneaky cards use their printed Value. Nothing showed whether that applied.
- **The score.** No running score appears anywhere until the final box. I could not check Pomf's "gain 2 score", the Snack penalty or the Territory bonus while playing.
- **What the bot has done.** There is no log and no trick history. To see a past trick, I had to fan out a pile by hovering it.
- **What a card will do.**
  - Card faces mix rules and jokes in one italic paragraph and cut it off. In the at-rest hand, 3 of 5 texts are clipped (word count below). The Mittens face hides its own rule ending ("…drop a marker in your Attention pile. The couch…").
  - Trinkets show the word "TRINKET" and no Value. Only by losing did I learn that one plays as a 0 (`g2-19-r5-trinket.png`).
- **Small labels.** "1 CARDS IN PAW". Rounds 1 and 2 are both "Morning". The header still reads "Round 10 of 9" after the game.

## Text

- **At rest.** A round-1 frame at 1440×900: the bot has Pounced, I have 5 cards and the piles are empty (`t-00-rest-top.png`, `t-01-rest-bottom.png`). Counted as visible tokens that contain a letter:
  - **280 words** on the whole page.
  - **166 words** in the first screen, without the hand.
  - **242 words** when scrolled down to show the hand.
- **Flavor share.** About **106 of the 280** (38%) are flavor, by my count:
  - the header "A day in the life of a cat" and "Morning · the sunbeam crawls in" (12);
  - eight empty-pile captions such as "no couch claimed yet" and "ignored… for now" (30);
  - "tonight… but with poise" in the rule line (4);
  - the two Commanders' jokes (15);
  - the flavor sentences on the six visible card faces (45).
- **Text for effects that never happened.** Another **25 words** describe effects I never saw: Reginald's Nap cap, Karen's "holds up to 3 Trinkets", "+2 per Trinket" in both Territory captions, and "Gain +2 score when claimed".
- **Three typical faces** (name + Value + chips + text):
  - Duchess Velvet, **17 words**: "Duchess Velvet / 6 / Sleek / Cat / When Duchess Velvet wins a trick, draw a card. Velveteen is a lifestyle." The rule is 9 of the 17.
  - Biscuit, **11 words**: "Biscuit / 7 / Fluffy / Cat / Biscuit kneads the air. Biscuit IS the bakery." It has no rule at all.
  - That One Thing Off The Counter, **23 words**: "… / 3 / Snack / The cat planned this. The cat has been planning this for HOURS. Gain +2 score when claimed." The face cuts it at "Gain +2 score wh…", and the rule does nothing (break 5).
- **Longest face.** Sitting In The Box, **24 words**: "The box is small. The cat is also small, now. Whoever has fewer cards in hand wins this trick." Its rule is the last clause, and as a Mood it does nothing (break 2).
  - Across all 60 cards, the text field has a median of 13 words and a maximum of 21 (Greg, a Commander). This was read from `src/cards/cats/CATS/*.py`.
- **Where flavor appears today.** Flavor shares the rules text field everywhere it appears:
  - every hand and trick card face, in 10 px italic, clipped;
  - both Commander cards, in full;
  - the hover tooltip, a native `title` with the full text (DOM read in `g1-02-hover-tufts.png`);
  - the click dialog, with the full text plus Play and Close (`g1-04-click-tufts.png`);
  - board-level flavor: the header, the time of day, the empty-pile captions, the rule line, the "cats are thinking — circling / tail flicks / low slow blink" quip under an empty trick, and "The day curls up." on the end box.
  - Cards inside piles show only name, Value and chips.
- **Right-click today.** It does nothing in the page. No handler exists. A dispatched `contextmenu` event came back not cancelled, and the screen did not change (`g1-03-rclick-tufts.png`). In a real browser the browser's own menu would open.

## What the bot did that a person would find stupid or unfair

- **Game 3, round 7 (Medium).** The bot Pounced The Yowling Stranger 8, a Scrappy card. That set "lowest wins" with its own 8, and my Tuna Can 1 took the trick (`g3-12-r7-yowl-pounce.png`).
- **Game 3, round 9 (Medium).** With 3 cards in hand, the bot Pounced The Stolen Hair Tie, a Trinket that plays as 0, under Sleek, where the highest card wins. My value-0 Mood tied it, and the tie went to me (`g3-16-r9.png`). In game 2, round 5, the Hard bot also Pounced a Trinket (Window Perch), but that was its last card (`g2-19-r5-trinket.png`).
- **Game 2, round 1 (Hard).** The bot won with The Magnificent Bartholomew and put him in Territory. His own text says "When Bartholomew enters your Nap pile, draw 2 cards" (`g2-06-r2.png`).
- **Medium sends every free claim to Territory.**
  - Game 1: rounds 1, 4, 5 and 6 went to Territory. Round 2 was forced to Snack. Territory was full at 8/8 by round 7, while the bot's Nap stayed empty all game (`g1-23-loaf-3s.png`).
  - Game 3: both of its unforced claims went to Territory.
- **Game 1, rounds 4 and 6 (Medium).** The bot spent Duchess Velvet 6 and Sir Reginald Loafington II 5 to beat my value-0 Moods, which any card beats. This is a small overpay.
- **Game 2, round 9 (Hard).** It Pounced That One Thing Off The Counter 3 under Sleek and lost to my 5 (`g2-29-after-penumbra.png`).
- **Results.** On the two games that finished, the Medium bot lost 4–20 and the Hard bot lost 15–24, both to a first-time player. On fairness, I saw nothing unfair from the screen. The reader's note (`cats.md` §3) found that the Hard bot reads the human's hidden hand (`src/ai/cats_adapter.py:784`). A player cannot see that.
