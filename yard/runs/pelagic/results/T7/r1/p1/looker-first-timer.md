# T7 r1 p1: looker-first-timer

Lens: a first-time player who has read nothing. What is unclear, what is hidden.

## What I played

- The lane's `--build` (`pnpm yard play --game pelagic --build`), served from the graphics lane with the p0 fixer's work in it. Played by mouse in Chromium (software GL).
- 1440x900: a whole Regular run. Title, difficulty, three intro screens, map, fight 1 (won in 9 turns), reward, the sources strip and BALANCE, fight 2 (won), an Unknown stop (Hatchetfish, three ways), the practise page, fight 3 (lost), the lost ending.
- 1024x768: a Hard run to its first fight (Silt in the gang, Curtain of Threads), two turns.
- Pages play did not reach, opened by the shell's frames (`?hooks=1`): the shop, its clean-out, the keepsakes drawer.
- Phone form: three turns by touch at 844x390, and the upright turn. See "Phone" below.
- No page threw. The console held only software-GL warnings.

No defect stops a player. Every finding below is `worst` 2 or less.

## Findings

### 1. The undo button cannot be pressed once a card has left the fight (worst 2)

- Where: the fight desk, bottom left. The piles column (`data-region="piles"`) grows when the "out of the fight" count appears and its box covers the undo button. The hand-limit box overlaps it by 8 px too.
- At 1440x900 a click at the button's centre does nothing; only its bottom 4 px answer. At 1024x768 the whole button is covered.
- See it: lay a source, then click the centre of the undo button.
- Owner rows: L140 (no control clipped), B5.4-tip-every-control (its tip never shows).
- Files: `yard/games/pelagic/client/fight.tsx` (the undo button, the piles region).

### 2. A card's tip names the wrong shortfall (worst 2)

- Bosun costs 1 mana + 1 Drift. With no source laid, its tip says "1 Drift short". After a Drift source it says "1 mana short". The first tip hid half the cost.
- Cause: `payProblem` in `yard/games/pelagic/mechanics/fall/mana.ts` returns only the colour shortfall when a colour is short and drops the plain-mana part. This is the gameplay lane's file.
- Owner rows: B5.29-page-says, B5.21-words.

### 3. Scry says "put it at the bottom" but the card is discarded (worst 2)

- Whisk's look at the deck asks "Keep it on top, or put it at the bottom?". The card says the same. The BOTTOM button's tip says "discard Bosun". Core's scry discards the rest (`yard/packages/core/src/observe.ts`, "the rest are discarded"; `yard/packages/protocol/src/names.ts` names it "discard").
- A player who reads the prompt expects to see the card again. The page and the engine disagree.
- Files: `yard/games/pelagic/client/fight.tsx` (ScryPanel and its words). Owner row: B5.29-page-says.
- The prompt's first line also starts 10 px above its panel at 1440x900.

### 4. The turn's preview hides the losses that matter (worst 2)

- "IF YOU END THE TURN NOW" shows damage, but not that a guarding follower dies, nor that a blocked striker dies. I lost Bosun and Rockfish guarding, and Whisk striking into a kin's block, with no warning.
- It never says Bold will rise this turn, which is the price the mechanic is built on (LN2061, LN502).
- Bite's own health price is not in the preview.
- A first-timer learns these by losing followers.

### 5. Ink is never explained, and the game spends it for you (worst 2)

- The INK tip gives its price only. The INKED tip says "the next bill". Neither says ink halves strikes that reach Maren this round. That is only in `yard/games/pelagic/content/terms.ts`.
- The game inks on its own at the end of turn 1 (LN2069). On turn 2 the draw is skipped. No line says why.
- The outcome tip after the hunt's strike credits "guards" with the halving.

### 6. Kin blocks and follower orders are unexplained (worst 2)

- A kin blocks a striker it can kill. The screen shows a line and a plate tip ("Squid blocks its strike"). Nothing says the rule, so the player cannot plan around it.
- A follower's order changes by itself from turn to turn (guard, eat, strike). A new follower was set to guard into a strike that killed it.
- Owner row: LN2003 (a Magic player knows attackers and blockers; here the blocker is chosen by a rule the player is never told).

### 7. BALANCE gives no reason and moves the page (worst 2)

- The strip's line says "You hold 6 sources; the button says 5." It names no colours and no curve. LN2030 asks for colours ("a of one colour, b of another").
- Pressing BALANCE removed a Drift. Then the button and its line vanished and the strip jumped about 220 px. Nothing said what changed.
- Judged against LN2005 and LN2006: basics can be added and removed, and the button exists. Its one line does not explain its answer.

### 8. The run feels the same three times, and a win has no moment (worst 2, dull)

- All three plain fights of my run were "Stragglers": the same pack squid with the same opening intents. Turn 1 of each fight looked the same.
- Map row 1 draws the three cold opens with one mark and one tip, so the choice reads as one stop. The fight names and the cold-open lines (`yard/games/pelagic/bible/story.ts`, each with an opening and a close line) are never drawn.
- A win: the plates vanish and the page cuts to REWARD in about 2 s. No line says the hunt broke. The catch (+15) is not said.
- Fight 2 was won by pressing END TURN alone. Fight 3 was lost the same way. The turn rarely asked me to think.

### 9. Small cards at 1024x768 (worst 1)

- With seven cards in hand, the second card (Curl Up) shows only its cost; its name sits under its neighbour.
- The hover tip covers the name of the card it lifts.

### 10. Laying a source is two presses with a faint mark (worst 1)

- A source needs a press on the card, then a press on the stage. While held, the stage's mark is a thin line. Dragging shows no drop mark.

### 11. Words a first-timer cannot read (worst 1)

- END TURN's tip names itself. WAIT's tip says "It waits." STRIKE's tip says the word twice. MANA's tip says "seam". BITE says "for 2 health", which reads as either side's. GLOW SOURCES' tip is circular. GLOWS' tip says "At glow".
- "OUT OF THE FIGHT" counts sources laid and followers standing ("Cards out of this fight: the followers standing and the sources laid"), which are in the fight.
- Four names for the deck: deck, pile, gang, "still to draw". Five for the shop: Shop, The Cleaners, "the cleaners take it", clean out, remove.
- The event page's heading changes from HATCHETFISH to UNKNOWN.
- "SCRY" and "(PLAIN)" show in tips: Magic's own word (LN2026, LN2027) and a protocol word.

### 12. Things with a meaning that say nothing (worst 1)

- Figures (Maren, the hunter, the kin) have no tip; only their plates do. LN2064 asks every foe to carry one.
- The hunter is drawn the same size as its 2/2 kin.
- Rarity pearls on cards have no tip.
- Light Up and Flashlight Fish share one picture.
- The sources strip sits under every page between fights (map, reward, event, practise) with no heading.
- A right click on an offered card shows nothing (LN528). A click on a keyword opens no wiki page (LN2011, LN496). LN2093 says both wait for the trunk's kit to reach this lane, so I list them, not as the fixer's.

### 13. Pictures (worst 1)

- The title has no picture.
- The lost ending shows a place the run never reached, with no figure and two plain lines.
- The reward and event pages draw an empty floor as a stand-in.

## What works

- The map shows every stop's kind and its pay ahead, with a legend.
- A held card outlines its targets. Click-then-click and drag both play a card.
- A pending scry keeps the hand in view and END TURN disabled, with a tip that says why (L100).
- Keyword tips exist on card text.
- The shop's clean-out opens on a click, and BACK removes nothing and charges nothing (LN539).
- Keepsakes show as the things held, not a count (LN2016).
- Money is on every page (LN294).
- The intro's three screens are pictured and short.

## Judges

- LN2003: sources and spells share a deck, mana has colours, followers stay, and there are strikers and blockers. A Magic player knows the shape. What breaks it is the hidden block rule (finding 6) and the scry that discards (finding 3).
- LN2005: basics are added and removed between fights. Met.
- LN2006: the button exists and works. Its line does not explain its answer (finding 7).
- LN2009: the phone form plays by touch, and every word I looked for opened by a tap or a hold. A pinned tip eats the next tap (finding 14).
- LN2010, LN2011: keyword popouts exist; the click to the wiki waits on the trunk (LN2093).
- LN2016: met.

## Phone

Played by touch at 844x390 (a touch browser): title, difficulty, intro, map, three turns of the first fight. Then upright at 390x844 and back.

What works on the phone:

- The page fits: no sideways scroll, no word under 12 px.
- A tap on a word anchor (a plate, an intent, the fall, a counter) opens its words, pinned, with a close mark. A hold on a button opens its words without pressing it.
- A tap on a hand card opens its whole face at the stage's left. Targets are outlined. Two taps lay a source or play a card.
- The undo button sits clear at the top left (finding 1 is the desk's alone).
- Held upright, the page says "Turn the phone." Turned back, the fight is where it was.

Phone findings:

### 14. After reading a tip, the next tap does nothing but close it (worst 2)

- Tap Maren's plate to read it, then tap Nip: Nip is not picked; the tip just closes. The same tap on END TURN does not end the turn. My turn 2 took three presses of END TURN.
- A first-timer reads tips all the time, so presses fail often and silently. It can look as if END TURN is broken.
- The rule is the shell's (`yard/packages/shell/src/ui/Tip.tsx`, a tap that closes a pinned tip does nothing else), so this is an ask to `harness`.

### 15. A resting card can lose its name (worst 1)

- On the phone each hand card rests as its cost and name. Rockfish shows only "2" and a dot: its name is drawn hidden (`visibility: hidden`). Nip and Bosun keep theirs.
- A tap opens the whole face, so it can be learned, but the hand cannot be read at a glance.

### 16. What a phone player is never told (worst 1)

- Nothing says a hold opens a button's words. Hard's meaning (a Silt card) is reached only by a hold on HARD.
- The map box shows three rows. Its legend sits at the foot of the scrolled map, under the boss, so the stop marks have no key until the player scrolls.
- The preview again said "1 of the hunt's 2 reaches you past your guards" with no follower on the floor (finding 5).
- Bosun and Rockfish both died guarding on turn 3; the preview had said only "4 of the hunt's 10 reaches you" (finding 4).

## Done and open

Done: one whole run by mouse at 1440x900, a Hard start at 1024x768, the shop, clean-out and keepsakes through frames, and three turns by touch in the phone form with the upright turn. Every browser and server I started is closed.

Open: every finding above is the fixer's. Three touch paths outside the graphics lane, so the fixer files those asks: finding 2 (`yard/games/pelagic/mechanics/fall/mana.ts`, gameplay), finding 3 if the scry's discard is to become a bottom (core, gameplay), finding 14 (the shell's tip rule, harness). I filed none: this brief lets me write only this report and my notes.

Not looked at: the won ending, a Hard fight past turn 2, the shop by play (I opened it by frames), a phone run past the first fight, the motion levels.
