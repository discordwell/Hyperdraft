# The encounter screen, staged (design v2, stage-first)

The owner looked at the running game and said three things this design answers (BRIEF 5.4, 2026-12-04): the people on the stage must stand where what they are doing puts them, a person a step mentions is in the picture and plainly not a target, and "there are way too many words ... I want the combat to be visual. I don't want to read a bunch of language if I don't have to." This is one of three designs of the encounter screen. It starts from the stage: where everyone stands and how they move. Then it puts the case, the hand, the spend and END TURN under that stage with as few words as the game can carry. It builds nothing.

The mocks are photographs of static pages drawn from the finished art, in `art-runs/yard-noir/review/ui-v2/stage/`:

| File | What it shows |
|---|---|
| `1-first-case-turn-1.png` | The first case of a run, turn 1, staged so the talk comes before the fight. A lips card is staged to spend. |
| `2-elite-mid-fight.png` | The Peacoat and two Pickpockets (Twelve Dollars and a Watch, turn 3). Statuses are on both sides, the Peacoat's intent is a two-hit 2×9, Augie's drinks were read at 4 as the turn started, and one tooltip is open. |
| `3-bystander-and-arrival.png` | The wine cellar, turn 2. Bridget hides behind the barrels and two rats are about to come out from under the press. A Jab is aimed and Case File is staged. |
| `4-same-moment-as-today.png`, `4-side-by-side.png` | The moment of today's `B-encounter-1440x900.png` (seed 1, the landlady current, a Ragpicker hooking for 5), with today's screen and this design side by side. |
| `c-big-sal.png`, `c-boss.png`, `c-rain.png`, `c-crowded.png` | Today's other four skin-B moments in this design, drawn so their words could be counted. |
| `*-1024.png` | Mocks 1 to 4 and the crowded cellar at 1024 by 768. |
| `symbols.png` | Every symbol below at 48 and 20 pixels. |

`src/` holds the generator. `python3 src/build.py` writes the pages from `src/screens.py`, `node src/shoot.mjs` photographs them, `node src/words.mjs` counts their words, and `python3 src/palette.py` measures their colour. Every number on every mock is the rules' number for that state (rules 47, 65 and 154), checked by hand against the enemy and card data in `content-noir`.

## 1. Words today, and with this design

I counted every visible text node in the built client (`yard/packages/client/dist`, skin B) at the five moments of the skin-B shots, loaded through the same `__yard` fixtures the shots use. The count leaves out the cards' rules text. "Words" means tokens with two letters or more. Single key letters (D, X, S, H, O) and numerals are counted apart. Card furniture (name, type, PAIRED) is counted apart too. I counted this design's mocks of the same five moments the same way (`src/words.json`).

| Moment | Words today | Words, this design | Key letters today / this design | Card furniture words today / this design |
|---|---|---|---|---|
| The landlady, turn 1 (`B-encounter`) | 70 | 2 | 4 / 0 | 13 / 8 |
| Big Sal's back office | 96 | 2 | 4 / 0 | 18 / 10 |
| The Ledger Cage (boss) | 105 | 2 | 6 / 0 | 19 / 9 |
| A Truck off Pier Nine (rain) | 80 | 2 | 5 / 0 | 11 / 6 |
| Down in the Wine Cellar, six rats | 84 | 2 | 4 / 0 | 13 / 8 |

The two words left are END TURN. The owner kept that banner by name (BRIEF 5.1: "I like the more stylised End Turn banner and 3/3"). Card names stay. Each card's type word goes because the bar colour already says it. Numerals fall too: today shows 40 to 63 number tokens and this design shows 10 to 20. The two counts are not exactly alike, because today's client splits "70 / 70" into separate nodes, so read only the size of the drop. Words still appear in three places, and none of them is on the screen at rest. Hovering, tapping or focusing a symbol opens a tooltip (mock 2 has one open, at 17 words). The case's name appears as a title card for 1.2 seconds as the encounter starts. The log carries every sentence the engine narrates.

## 2. The stage

### S1. Three depths, not one line

**Decision.** The picture has three depths:

- **Upstage:** the people a step mentions and the tells of who is about to arrive, drawn 86 to 94% as large as the fight line with their feet up to 6% of the plate higher.
- **The fight line:** the 82% line from the art manifest. Augie and the enemies stand on it, each with a ground pool and a plate under the feet.
- **The front:** the interface.

**Replaces.** Today everyone stands on one line, with Augie fixed at 17% across and the enemies at 62, 77 and 92%. Nobody moves with the case.

**Why.** Depth separates "in the fight" from "in the scene" before the eye reads any mark. A figure on the fight line with a plate under its feet is in the fight. A figure upstage with no plate is not. That rule needs no word.

### S2. Augie stands at what the current step is about

**Decision.** Each step names its **subject**, and Augie's mark is that subject. A subject is one of three things:

- **A person.** Augie stands beside them, facing them, even when that turns his back to the fight.
- **A place in the painting**, such as the wine rack, the green door, the cab door or the ledger on the desk. Augie stands at it.
- **The enemies**, for a Defeat step, a Survive step or a step whose business is the fight itself ("Through the payday crowd"). Augie takes his fight mark at 17%.

A mark never puts him among the enemies. It is clamped to at least one figure's width left of the leftmost enemy. When the step changes, he walks to the next mark (0.6 seconds for half the screen). To play an Attack he lunges to the target and comes back to his mark. When hit, he takes the hurt pose where he stands.

**Checked against the cases.**

- The cellar crowded at turn 3 (`c-crowded`): "Calm her" is current, so Augie stands at the barrels, turned to Bridget, with six rats at his back.
- Mock 3: "Find the bottle" is current, so he crouches at the wine rack.
- Mock 2: "Through the payday crowd" is current, so he holds his guard at 17%.
- The rain moment: "The cab door" is current, so he stands at the truck's cab.

**Replaces.** The fixed 17%.

### S3. His pose is the symbol he is about to spend

**Decision.** With no card staged, Augie holds his idle pose, fists up. Once a card is staged to spend, he takes the pose of the first symbol the preview places on the current step:

| Symbol | Pose |
|---|---|
| Lips | Leaning in, hand open |
| Lens | Crouched with a struck match |
| Key | The hatpin in the lock |
| Book | The notebook |
| Boot | The punch |

The finished art draws all eight poses (art manifest). At END TURN he plays each placed symbol's pose at the subject for 0.35 seconds, in order, and then the enemy turn runs.

**Why.** The staged spend is a promise about the end of the turn, and the pose shows that promise on the stage before it happens. The ghost pips on the case rail (R3) show the same promise as numbers. In mock 1, the staged Shot of Rye puts him leaning in to the landlady, and that frame alone says what the turn is for. The pose is chosen by the preview's placement (rule 27), not by the card, so it never shows a symbol the case will not take.

### S4. The current subject is lit

**Decision.** A soft pool of paper-coloured light (26% at the centre, a screen blend) sits on the current step's subject. When the step changes, the light moves with Augie.

**Why.** It is the one place on the stage that says "the case is here". It works the same for a person, a place and a doorway, and it carries no word. It replaces the case band's yellow halo as the link between the case and the picture. The halo stays on the rail.

### S5. People in the picture are plainly not targets

This answers the owner: "If someone's mentioned in the background, like the maid or the landlady, they should have slight animation ... while still being clear that they're not interactable with."

**Decision.** A person a step mentions stands upstage at a mark the case gives, from the step that brings them in until the step that sends them off. They:

- have no plate, no ground pool, no ring and no intent;
- are drawn 10% darker than the fight line;
- stand behind the plate's own foreground where the plate has some: a polygon cut from the plate is drawn over them, so the bed hides the landlady's waist and the barrels hide Bridget's;
- breathe: their height grows 1.2% from the feet over 3.2 seconds, out of phase with the others;
- sway 1.5 pixels over 5 seconds;
- nod (6 pixels up and back in 0.25 seconds) when a symbol lands on their step;
- flinch 4 pixels away from a hit that lands within a figure's width of them;
- leave when their part ends, sliding 30 pixels toward the nearest edge and fading over 0.6 seconds.

When an Attack is aimed, every enemy gets a red ring (mock 3) and the people get none. An Attack dropped on a person springs back to the hand. Hovering a person gives their name and "Not in the fight".

**Checked against the cases.**

- Mock 3 and the crowded cellar: Bridget peers over the barrels while the rats, ringed, take the right side.
- Mocks 1 and 4: the landlady stands behind the bed, mid-stage, between Augie and the Ragpicker. She stays unringed while the Ragpicker is ringed when aimed at.

**Art.** The sixteen people have portraits only (bust, cut at the chest). The mocks stand a portrait behind the plate's foreground, which works where the plate has a bed, a counter or barrels, and is the stand-in. The landlady has no portrait at all, so the mocks use Ida Pruitt's in her place. Each person a step names needs one full-figure idle drawing, with the motion above done in code:

- the landlady (new)
- Bridget
- June Lacey
- Tuesday
- Lottie Brandt
- Stanley Kowalczyk
- Abe Sorkin
- the desk sergeant (Night Court)

### S6. The talk comes before the fight (the landlady)

The owner's note: "where they initially talk to the landlady, it might make sense to simply start the confrontation afterwards ... You go to the landlady and you're in a fight and you have to sweet-talk her."

**The sentence reads two ways.**

- **(a)** The talk stays a step of the case and the confrontation starts when it is done.
- **(b)** The talk happens off-screen, in the lead's text, and the case opens on the floorboard with the fight already on.

**Chosen: (a).** "Somebody's Been in Her Room" opens with Augie and the landlady in Dot's room and no enemy on the board. The landlady step's on-fill brings the first Ragpicker up the stairs, so the fight begins the moment the talk ends. Mock 1 shows turn 1. The Ragpicker's silhouette waits at the way in, and its badge carries the on-fill flash (S7). With the lips card staged, the screen already shows his first Hook and the 5 it will cost. Rule 54 has a Ragpicker who arrives during the player's turn act in the enemy turn that follows, so turn 1 is not a free turn: the player Blocks while talking.

**Why (a).** It keeps a real card decision (which lips card to spend, and whether to Block) on the first turn of a run. It makes the scene make sense without dropping the step. The landlady also gets her exit: she backs out of the door as he comes in. The second Ragpicker comes later, as the wave the case's own story brings (S7).

**Who carries it.** This is a change to the case's content, flagged here because the stage needs it. The content run owns the numbers.

### S7. The tell: who is coming, shown once, one turn ahead

**Decision.** An arrival the rules have decided shows as the arriving enemy's own shape, drawn as a flat ink silhouette with a thin yellow rim, at the case's way in (a door, the stairs, the press, the edge of the frame). The badge shows a person with a plus sign and the count.

- **A Scene arrival** puts the badge on the silhouette, because the Scene has no body (mocks 3 and 4).
- **An enemy's summon** puts the badge in the summoner's intent. The silhouette at the door then has none (the Ragman's Open the Ledger in `c-boss`).
- **An arrival a step's filling brings** carries the yellow flash (the on-fill mark) in front of the plus. It shows from the moment the step can fill (mock 1).

When they come, they walk from the way in to their slot in 0.6 seconds, and the line re-spaces.

**No timer.** Nothing counts down, and nothing hints before the rules have decided. The silhouette appears exactly when the Scene's or the enemy's intent shows (rules 48 and 49), which is one enemy turn ahead, like any intent. The owner's "around turn 5, more or harder enemies show up" belongs to each case's Scene pattern, and the screen shows the wave the turn before it comes. The turn track, "HEAT ON 5" and Stalling go (BRIEF 5.4).

**Why the silhouette.** An arrival is the one threat with no body on the stage yet. A shape says who is coming: a Ragpicker's sack, a Yard Bull's lantern, a rat. A count says how many. Both show before the player commits the turn.

**Borrowed from Slay the Spire, and why.** Spire shows every enemy's next action, so the randomness lives in the player's draw and not in the enemy. A loss then reads as a misplay or a bad hand, never as an ambush. Spire puts no turn counter on a fight. Our reading of why: a counter turns a fight into a race against it. That is the owner's "I don't want a timer".

### S8. A background can change mid-case

**Decision.** A step may name a new plate. When the step before it fills, the picture changes with a diagonal wipe in the skin's slate (0.5 seconds, like turning a comic panel). Enemies on the board keep their slots, because they followed. The old plate's people stay behind and the new plate's people appear at their marks. The step's roundel on the rail (R2) is cut from the new plate, so the player sees where the case is going before it goes.

**Checked against a case.** In "Somebody's Been in Her Room", "Down the stairs" moves to the street (the Flats district plate, `bg.district.flats`, until a stairwell plate is drawn). The last step's "Defeat all, or 3 of boot or key" then reads as fighting your way down and out. In mocks 1 and 4 its roundel is already the street.

## 3. The case rail

### R1. One compact rail, top left, symbols and pips only

**Decision.** The case is a row of step chips under the run bar, anchored at the top left. Each chip holds:

- a roundel showing the subject (R2);
- the accepted symbols, separated by a slanted rule that reads as "or";
- one pip per symbol needed;
- for a two-way step, the other way after a taller slanted rule (the crowd struck through, then boot or key).

**Chip colours (skin B's step colours, unchanged):**

| State | Colour |
|---|---|
| Done | Yellow with a check |
| Current | Cream, in a red ring with a yellow halo |
| Waiting | Slate |

**Replaces.** The case band's 240-pixel cards with numbers, names, "1 of", "or" and "Defeat all enemies, or 3 of". The step's name goes to the chip's tooltip (which starts with the case's name) and to the log.

**Why top left.** The rail is the plan, read once a turn. Anchored left and kept short (5 steps fit in 650 pixels), it leaves the right half clear for the enemies' intents, including the Peacoat's, whose head reaches the run bar.

### R2. Each chip shows its subject

**Decision.** The roundel is the subject's picture:

- **A person:** a crop of their portrait.
- **An enemy:** a crop of its head, struck through in red for Defeat.
- **"Defeat all enemies":** a crowd silhouette, struck through.
- **A place:** a crop of the plate at the mark, brightened as if under Augie's match.

**Why.** It ties the rail to the picture without a word: Bridget's face on "Calm her" and "Get her out", the green door on "The locked door", Big Sal's head struck through on "Defeat Big Sal". The crops are data (an image, a centre and a span) and need no new art.

**Where it fails.** A dark corner of a plate makes a dark roundel: the cellar's wine rack, and the truck's cab at night. For those the chip still reads by its symbols, and a later art pass can point the crop somewhere better.

### R3. Ghost pips are the preview

**Decision.** When cards are staged, the pips they will fill on each step show in yellow with a dashed ring. In mock 3, Case File fills both pips of "Find the bottle".

**Replaces.** "fills 0 steps · −5 HP" under END TURN.

**Truth.** The ghost pips come from the existing spend preview (`forecast.ts`, the core's own step on a public sample), never from the client's guess, so placement (rule 27), Hunch and the Floor are what the engine says.

### R4. In order, or open together

The owner: "For each case you have to decide also whether the actions need to be done concurrently or they can be done in parallel." I read that as "in order, or open at once" (BRIEF 5.4's reading).

**Decision.**

- **Steps in order** are separate chips joined by a cream chevron, which turns yellow once the step before it is done.
- **Steps open together** share one slate plate, joined by a plus sign and with no chevron. Every chip in it lights as current at once.

Mock 2 shows "Defeat the Peacoat" and "Who paid him" as an open pair. Ruling 11 makes this the default for an elite's Defeat step beside its symbol steps.

### R5. On-fill and optional steps

**Decision.**

- A step that does something when it fills wears a small yellow flash at its corner. The sentence ("When it fills, every Debtor flees and the Ragman's Call in a Debt becomes Count It Twice") moves to the chip's tooltip. It is acted out on the stage when it happens (the Debtors walk out) and written to the log.
- An optional step hangs under the rail on a dotted line as a dashed chip: its roundel, its symbol and pip, an arrow to the reward (a coin and 10), and a pin toggle. The pin, pushed in, means "fill this first" (key O). Its tooltip carries the words.

## 4. Intents, statuses and health

### I1. An intent is a symbol and a number

**Decision.** An attack is a red jagged burst holding the weapon, then the hit. One hit reads "5". Several read "2×9": hits × damage, in the owner's order ("2x10"). The weapon is one of five: fist, blade, club (and bottle), bite, bullet. Each attack action in the content names its weapon.

The other parts of an intent follow left to right in the order they happen:

| Part | How it shows |
|---|---|
| Block | A slate shield with its number |
| A status put on Augie | The status symbol and its stacks in a chip ringed red |
| A status an enemy gives itself | A chip ringed yellow |
| A summon | A yellow person with a plus sign and the count |
| Fire or cold water | Their own symbol in a dashed badge placed where the hazard is in the picture (the rain moment: a wave and 4 over the wet pier) |
| Junk, pour, advance, rewrite, flee, hesitate, hidden | Their own symbols (section 7) |

**Truth.** Every number is rule 47's: the hit as it will land if the turn ends now, after statuses. Today's "by then: your Exposed 1" note moves to the tooltip.

### I2. The weapon is one frame now, with room for meaning later

The owner: "We can have different symbols ... and we can decide whether to make them unified or significant later."

**Decision.** For now, the red burst is the one thing that says "attack", and the weapon inside it is flavour. No rule reads it. If a weapon ever carries a rule (a bullet that pierces Block), that rule gets a mark on the frame itself, not only a different weapon. The burst stays the one shape to scan for.

**Why.** A player reading a turn asks "how much is coming", and the burst answers that for every enemy at once. The weapon tells them what kind of man is swinging. That costs nothing to read and gives the art direction a voice.

### I3. The debuff an intent will inflict is shown, not hidden

The owner: "No, Slay the Spire, they don't tell you exactly what it is. I'm fine with, if it's not a super complicated thing, showing what the debuff will do."

**Decision.** The intent shows the exact status and its stacks.

**Spire, and why.** Spire draws one generic "debuff" intent. Our reading of why: it has about twenty debuffs, and a single icon keeps the intent row small. Leaving the player unsure which debuff is coming is also part of its texture. This game has four statuses, so naming the status costs one chip and spares the player a hover each turn.

### I4. "Does nothing now" is a dimmed symbol and its true number

**Decision.** When an action would do nothing (rule 155), its intent shows its symbol dimmed and the number that will happen. Big Sal's Call the Boys reads as a dimmed summon and 0, because two Goons are already up. The tooltip names the action and why.

**Replaces.** "Call the Boys: 1 Goon arrives, up to 2 Goons" in a dotted box.

### I5. Statuses sit under each character, fighting-game style

The owner: "I just want to do it Street Fighter style, where you have your status conditions under your character."

**Decision.** Each figure's plate sits under its feet: its health bar, then a row of status chips. A chip is the status symbol and its stack count. The count is how many turns are left for the statuses that drop one a turn (Exposed, Shaken), how much is left for Bleeding, and the amount for Grit.

The chip's ring says whose side it helps: yellow when it helps its owner (Grit), red when it hurts its owner (Exposed, Shaken, Bleeding). The rule is the same under Augie and under an enemy. In mock 2 the Peacoat has Grit 2 (yellow) and Exposed 1 (red), and Augie has Grit 3 (yellow).

The drinks Augie has had are a glass chip with the count. The ring is neutral up to 2 and red from 3. While a drink bill is in force, a red chip beside it shows both chances, the miss and then the dead symbols ("20% · 20%"), as BRIEF 5.3 asks ("a debuff that says both numbers").

**Replaces.** "EXPOSED 2 | SHAKEN 1 | BLEEDING 2" in words, and the DRUNK glasses in the spend panel.

**Borrowed from Slay the Spire, and why.** Spire puts buffs and debuffs as icons with numbers under each health bar, with the words on hover. That puts the status next to the body it changes, which is where the eye already is when it reads that body's intent or health. The owner's Street Fighter reference asks for the same place.

### I6. Health, Block and what is coming in, on one bar

**Decision.** Augie's bar shows current over maximum ("44/70"), left-aligned so the forecast cannot cover it.

- His Block is the skin's shield, with its number, on the bar's left end.
- The HP the coming enemy turn will take after Block is the end of the red fill, hatched cream and dark red, with a red tag of the number ("−16") just past the bar.
- When something before the enemy turn ends cannot be counted, the tag gains "+?". Today's "SHOWN THREATS ONLY" means the same.

Enemy bars are the same, smaller, with their Block shield. Names go to hover.

**Replaces.** "AUGIE HP 70/70" and "INCOMING 5 · 5 PAST BLOCK", the enemy plates' names ("RAGPICKER", "Sewer Rat 4", "a yard man Debtor"), and the numbered rats.

**Spire, and why.** Spire shows no incoming total, so its players sum the intents in their heads every turn. Mods that add the total back are common (from memory, not checked). The sum is busywork, not a skill. The hatched bar puts the answer where the player looks to see whether they can afford it.

## 5. The bottom: hand, spend, END TURN

### B1. Cards flow left to right

**Decision.**

- The draw pile sits at the bottom left: a card-back icon and its count.
- The window, meaning the seen cards on top of it (rule 85), fans out beside it as small face-up cards. When nothing has been seen, nothing shows.
- The energy burst (owner-kept, "3/3") stands above it, at the hand's left.
- The hand is in the middle.
- The spend slots, undo and END TURN are to the hand's right.
- The discard pile (with the exhaust pile above it, shown only when not empty) sits at the bottom right.

**Replaces.** The left column's "ENERGY", "WINDOW nothing seen", "DRAW 5 UNSEEN D" and "DISCARD 0 X", and the right column's framing words.

**Borrowed from Slay the Spire, and why.** Spire puts the draw pile bottom left and the discard bottom right, the energy at the hand's left end and End Turn at its right. Cards then move one way across the screen, from draw to hand to discard. The eye checks its resources before the cards and finishes on the button that commits.

### B2. Spending is two card-shaped slots

**Decision.** The spend limit is drawn as that many dashed card outlines next to END TURN, each holding a faint case-tag symbol. A staged card sits in its slot as a small card showing its art and its symbols, with a yellow edge. The number of empty slots is the number of spends left.

**Replaces.** "SPEND AT END OF TURN", "0 OF 2 SPENDS", "SPEND 1", "SPEND 2", the S key letter, "THEN 5 DISCARDED" and "THEN EXPOSED +2". The status line goes because the Goon's intent shows it.

**Why next to END TURN.** Spends happen when the turn ends (rule 21), so they sit with the button that ends it. What they will do shows in two places at once: on the rail as ghost pips, and on the stage as Augie's pose.

### B3. Cards lose their type word and keep their name

**Decision.**

- The type word ("ATTACK", "SKILL") goes. The red or slate bar already says it, and the inspect panel names it.
- A Paired card's tab becomes a yellow paper clip clipping the two cards together at the top.
- The hand's 1 to 5 badges show only while the keyboard is in use.
- Drinking's rolls show on the card: an Attack that will miss wears a red rubber stamp of the miss symbol, and a card with dead symbols has its symbols greyed with the red dead mark at the footer's end (mock 2: the Jab, and Index Cards).

Card rules text is not this design's subject.

### B4. The run bar is icons

**Decision.** The run bar holds:

- the act as a roman numeral in a yellow disc;
- the twelve day boxes;
- a coin and the gold;
- a deck and its size;
- buttons for the casebook (a folder), the log (a notepad) and the menu.

The act's name ("The Pruitt Girl") and "Day 4 of 12" are the act disc's tooltip.

### B5. The case's name is a title card, then the log

**Decision.** As the encounter starts, the case's name stands over the plate in League Gothic for 1.2 seconds, then goes. It stays as the first line of the log and of every step chip's tooltip. The turn number goes from the screen. The log marks each turn.

**Spire, and why.** Spire shows no turn number in a fight. Our reading of why: nothing in an ordinary fight depends on it. Showing one would suggest a clock, which the owner does not want.

## 6. Where every sentence went

Every text node on today's encounter screen at the five moments, and where it goes in this design. "Tooltip" means hover, tap or keyboard focus (section 9).

| Today | This design |
|---|---|
| ACT 1 THE PRUITT GIRL | "I" disc. Tooltip: "Act 1, The Pruitt Girl. Day 4 of 12." |
| DAY and its boxes | Boxes only. Tooltip on the act disc. |
| GOLD 99 | Coin and 99 |
| DECK 10 | Deck symbol and 10 |
| CASEBOOK, LOG, ≡ | Folder, notepad and menu buttons, each with a tooltip |
| The case's name ("Somebody's Been in Her Room") | Title card for 1.2 seconds at the start, then the log and the chip tooltips |
| TURN 1 · HEAT ON 5 and the turn boxes 1 to 4, H | Gone: no clock (BRIEF 5.4). The turn goes to the log. |
| A step's number ("1", "2", "3") | Gone: the chevrons show the order |
| A step's name ("The landlady", "The loose floorboard") | The chip's tooltip and the log. The roundel shows the subject. |
| "1 of [lips]", "2 of [lens] or [book]", "3 of …" | The symbols with slanted rules between them, and one pip per symbol needed |
| "Defeat all enemies, or 3 of [boot] or [key]" | Crowd struck through, a tall slanted rule, boot and key, three pips |
| "Defeat Big Sal" (shown twice, as name and goal) | His head struck through on the roundel |
| "When it fills, every Debtor flees and …" | A flash on the chip. The sentence is in the tooltip and acted on the stage. |
| OPTIONAL · The glovebox · 1 of [book] · TAKE SYMBOLS FIRST (O) · IF FILLED: gain 10 gold | A dashed chip under the rail: roundel, book and pip, coin and 10, a pin toggle. Tooltips: "Optional: The glovebox. Fill it and gain 10 gold." and "Fill this first (O)". |
| The Scene plaque's name ("Dot's Room", "The Cellar", "The Back Office", "The Ragman's Loft") | Gone: the picture is the place. It is the first log line. |
| "1 Ragpicker arrives" | The Ragpicker's silhouette at the way in, with a plus-person and 1 |
| "Cold water: 4 damage to you" | A wave and 4 where the water is. Tooltip: "Cold water: 4 damage to you at the enemy turn. Block stops it." |
| "Hook 5", "Punch 5", "Shove 3", "Bite 2" | A burst holding the weapon, and the number |
| "by then: your Exposed 1" | The intent's tooltip ("5: Punch 5, your Exposed 1 by then, his Shaken 1") |
| "Grab: 3 damage and 2 Exposed on you" | Fist burst and 3, then a red-ringed Exposed and 2 |
| "Call the Boys: 1 Goon arrives, up to 2 Goons" (does nothing now) | Dimmed summon and 0. Tooltip: "Call the Boys: a Goon would come, but two are here. Nothing this turn." |
| "Open the Ledger: 1 Debtor arrives" | Summon and 1 over the Ragman, and the Debtor's silhouette at the way in |
| AUGIE | Gone: he is the man in the coat. The name is in the hover card. |
| HP 70/70 | The bar with 70/70 |
| INCOMING 5 · 5 PAST BLOCK | The hatched end of the bar and the −5 tag. Block is the shield at the bar's start. |
| EXPOSED 2, GRIT 1 (Augie) | Chips under his bar |
| "RAGPICKER 14/14", "Big Sal", "Goon 2", "Sewer Rat 1" to "Sewer Rat 6", "a yard man Debtor" | Bar with numbers. The name and cast are in the hover card ("A yard man. Debtor."). Rats need no numbers: you point at one. |
| EXPOSED 2, SHAKEN 1, BLEEDING 2 (Goon) | Chips under its bar |
| 3/3, ENERGY | The burst with 3/3. "ENERGY" goes to its tooltip. |
| WINDOW nothing seen | Seen cards fan on the draw pile. With none, nothing shows. The draw pile's tooltip says "Seen on top: none". |
| DRAW 5 UNSEEN, D | Draw pile and 5. The key goes to the tooltip and the keyboard overlay. |
| DISCARD 0, X | Discard pile and 0. The key goes to the tooltip and the keyboard overlay. |
| The card badges 1 to 5 | Shown only while the keyboard is in use |
| SPEND AT END OF TURN, 0 OF 2 SPENDS, SPEND S, SPEND 1, SPEND 2 | Two dashed card slots. Tooltip: "Spend: these cards' symbols go to the case when you end your turn." |
| DRUNK and its glasses | The glass chip under Augie, and the bill chip with both chances |
| THEN 5 DISCARDED | Gone: unspent cards always go to the discard (rule 21). It goes to the log. |
| THEN EXPOSED +2 | The Goon's intent shows it |
| UNDO | A curved-arrow button |
| END TURN | Kept, as the owner's banner |
| fills 0 steps · −5 HP | Ghost pips on the rail and the hatched bar |
| SHOWN THREATS ONLY | "+?" on the incoming tag |
| ATTACK, SKILL (cards) | The bar colour. The type is in the inspect panel. |
| PAIRED (cards) | The yellow paper clip |
| MISS (stamp as it lands), and the retired BLURRED and REELING | The miss symbol stamped in red. Blurred and Reeling are retired by drinking's third design. |

## 7. The symbols

All symbols are flat silhouettes on a 24 by 24 grid, drawn in code (`src/symbols.py`). Each has a charcoal (#26272B) hard offset of 1.3 pixels down and right, which gives the pulp-cover look. Colours are from `skin-b.ts`:

| Colour | Hex | Used for |
|---|---|---|
| Cream | #F3ECDA | The symbols themselves |
| Pulp red | #D2312B | Attacks and what hurts |
| Lemon yellow | #F2D03C | What helps, what is new, what is done |
| Slate | #3E5268, #253140 | Plates and panels |
| Deep red | #7E2420 | The card back and the hatch |

The card symbols reuse `glyphs.ts`'s solid drawings unchanged. `symbols.png` shows them all.

Each tooltip opens with its name in yellow League Gothic and then at most one sentence. A tooltip on a specific instance adds that instance's numbers ("Exposed 2 …").

| Symbol | Where it shows | Drawing brief | Tooltip |
|---|---|---|---|
| boot, lens, lips, key, book, wild | Cards, steps, spend minis | As `glyphs.ts`: a work boot facing right; a lens with a heavy handle; parted lips; a skeleton key; an open book; a diamond with four ticks | "Boot: brute strength." / "Lens: investigation." / "Lips: talking to people." / "Key: gaining access." / "Book: knowledge." / "Wild: counts as any one symbol." |
| Hit burst | Every attack intent | A 10-point red jagged star, about 34 pixels, holding the weapon in cream | The action: "Punch 5", "Two Swings: 2 hits of 9" |
| fist | Inside the burst | A clenched fist, knuckles to the left (toward Augie), wrist cuff to the right, thumb cut across the fingers | "Punch." |
| blade | Inside the burst | A curved knife blade, tip up and right, with a short guard and handle | "Blade." |
| club | Inside the burst | A thick round-ended baton on the diagonal, with a grip band near the low end | "Club or bottle: a blunt hit." |
| bite | Inside the burst | Two jaws of zigzag teeth, top and bottom | "Bite." |
| bullet | Inside the burst | A cartridge standing up: a round nose, a straight case and a rim | "Gunshot." |
| shield | Block on bars and intents | The skin's guard: a slate heater shield with a cream rim | "Block: absorbs damage. Gone when its owner's turn starts." |
| exposed | Status chip, intent part | The same shield, cracked top to bottom by a zigzag | "Exposed: takes 50% more attack damage. Drops 1 each turn." |
| grit | Status chip, intent part | A flexed arm, the biceps up | "Grit: +1 damage to each hit of its owner's attacks. Lasts the encounter." |
| shaken | Status chip, intent part | Three stacked zigzag tremor bands | "Shaken: deals 25% less attack damage. Drops 1 each turn." |
| bleeding | Status chip, intent part | A single drop | "Bleeding: loses that much HP as its turn starts, then drops 1. Block does not stop it." |
| glass | Augie's drinks chip | A tumbler with the liquid's top line cut out | "Drinks: read as your next turn starts, then down 1. From 3 an Attack may miss; from 4 a card's symbols may go dead." |
| miss | Bill chip, card stamp | A fist's arc arrow sweeping over and past a small ring target | "Misses this turn: no damage; the rest of its text still happens." |
| dead | Bill chip, card footer | The wild diamond's outline with a slash through it | "Dead symbols: no symbols this turn, so it cannot be spent. It can still be played." |
| Bill chip | Under Augie | Red-ringed chip: miss and its %, then dead and its % | "Drunk: this turn each Attack had a 20% chance to miss and each card a 20% chance of dead symbols; the cards show what came up." |
| summon | Intents, arrival badges | A head and shoulders with a plus sign to its left, in yellow | "Arrives: 1 Ragpicker. It acts in the next enemy turn." (names and count) |
| Arrival silhouette | The way in | The arriving enemy's own sprite as flat ink, at 84%, with a 1.6-pixel yellow rim | "Coming: 2 Sewer Rats, at the enemy turn." |
| flash | Step chips, arrival badges | An 8-point star burst in yellow | "When this step fills: a Ragpicker comes up the stairs." (the step's own sentence) |
| flee | Intent part | A door frame with an arrow leaving it | "Leaves the fight." |
| junk | Intent part | A card with torn, crumpled edges and two text bars | "Puts a Bruise into your discard pile." |
| pour | Intent part | The glass with a small plus at its top right | "Pours you a drink: +1 to your drinks." |
| advance | Intent part, rival meter | Three boxes in a row, the first filled | "Fills a box on the Butler's meter. Full: the letter burns." |
| rewrite | Intent part | A pencil on the diagonal | "Rewrites step 3 to 3 of book." |
| hesitate | Intent part | Two upright bars (pause) | "Hesitates: does nothing this turn." |
| hidden | Intent part | A question mark | "Hidden: you cannot see what it will do." |
| fire | Scene badge | A flame with an inner tongue cut out | "Fire: 2 damage to you at the enemy turn. Block stops it." |
| wave | Scene badge | Two stacked wave bands | "Cold water: 4 damage to you at the enemy turn. Block stops it." |
| crowd | Defeat steps | Three heads and shoulders, the middle one in front | "Defeat all enemies." |
| strike | Over a Defeat roundel or the crowd | A red bar corner to corner | "Defeat Big Sal." |
| survive | Survive steps | The shield with its right half cut back | "Survive 1 enemy turn: one pip per enemy turn you live through." |
| pip (empty, full, ghost) | Step chips | A 13-pixel ring; filled yellow; filled yellow with a dashed slate ring | "2 of 3 placed; the staged cards add 1." (on the chip) |
| Slanted rule | Between symbols on a chip | A 2-pixel bar skewed 18 degrees | Part of the chip's tooltip ("2 of lens or book") |
| chevron | Between chips | A heavy right chevron in cream, yellow once the step before is done | "Then: steps in order." |
| plus | Inside an open group | A heavy plus | "Together: these steps are open at once, in any order." |
| check | Done chips | A heavy check in a slate disc | "Done." |
| coin | Run bar, optional rewards | A coin with a dollar sign cut through | "Gold." / "Fill it: gain 10 gold." |
| pin | The optional step | A pushpin; pushed in, it shows yellow on slate | "Fill this first: this turn's symbols go to the optional step before the case. (O)" |
| drawpile | Bottom left | The card back (deep red, yellow diamond) over the edge of a second | "Draw pile: 5 unseen. Seen on top: Case File." |
| discard | Bottom right | Two face-down slate cards, the top one tilted | "Discard pile: shuffled into the draw pile when it runs out. (X)" |
| exhaust | Above the discard, when there is one | A card with a flame cut in it | "Exhausted: out of your deck until the encounter ends." |
| slot | Empty spend slots | A paper evidence tag with its string hole | "Spend: these cards' symbols go to the case when you end your turn. (S)" |
| undo | Beside the slots | A curved arrow back to the left | "Undo the last thing you did this turn. (Z)" |
| deck, casebook, log, menu | Run bar | A stack of three cards; a manila folder; a lined notepad; three bars | "Your deck: 10 cards." / "Casebook: leads, flags, the story so far." / "Log: everything that happened, as sentences." / "Menu." |
| nextturn | Under Augie, when an effect waits | A card with a chevron to its right | "Next turn: draw 1 card." |
| clip | Between paired cards | A yellow paper clip standing over the two cards' top edges | "Paired: shares a symbol with the card to its left." |
| Energy burst, END TURN | Kept as drawn | B's star and pennant | "Energy: 3 of 3. Unused energy is lost." / "End your turn: spend the staged cards, then the enemies act. (E)" |

## 8. What the rules engine must tell the screen

Today the observation gives most of this as sentences (`IntentView.text`, `StepView.text`, `EnemyView.idle`), which a symbol screen cannot read. The asks:

1. **Intents as parts.** `IntentView.parts` would be a list, in the order the action does them:
   - `{hit, perHit, hits, weapon}`
   - `{block, n, on}`
   - `{status, id, stacks, on: player | self | allEnemies}`
   - `{summon, enemy, count, entry}`
   - `{flee}`
   - `{junk, card, to}`
   - `{drink, n}`
   - `{advance, n}`
   - `{rewrite, step, to}`
   - `{hesitate}`

   Every number is rule 47's. `summon.count` is what would come if the turn ended now, after rule 55's "up to N". Today only `attack {perHit, hits}` is structured.
2. **The idle action as parts with its true effect** (count 0), not only the printed sentence in `EnemyView.idle`.
3. **Content: `weapon` on every attack action** (fist, blade, club, bite, bullet) **and `hazard` on Scene damage** (fire, water). The observation passes them through.
4. **Steps as goals.** `StepView.goals` would hold `{symbols, accepts: Sym[], size, placed}`, `{defeat, target: all | EnemyId | cast name}` or `{survive, turns, survived}`. Today the accepted symbols live only inside `text`. `onFill` would also come as parts (flee X, summon X at an entry, rewrite, set flag) beside its sentence, so the chip can flash and the stage can place the silhouette before the step fills.
5. **Open-together steps.** The case would become a sequence whose items are a step or a group of steps open at once. This is a rules change (rules 30 and 31, and rule 27's placement across several current steps). Ruling 11's Defeat beside the symbol steps is its first user.
6. **Staging, as content the observation carries:**
   - the plate, and the step from which each plate holds;
   - each step's subject: a person, a mark on the plate as x and y fractions, or "the enemies";
   - the people present: a person id, a mark, an occluder polygon, and the first and last step they are there for;
   - the ways in, each with a mark and the side it faces;
   - for every summon, the way in it uses.

   The observation names the current plate, the people present and the current subject.
7. **Arrivals forecast.** "What comes before the enemy turn ends", for the stage and the incoming tag: the Scene's arrivals, the summoners', and those a step's on-fill brings if the staged spend fills it. Each comes with counts and, where the pattern fixes it (a cycle's opener, such as the Ragpicker's Hook), the first intent. Today the spend preview stops at an arrival (`then: "someone arrives"`).
8. **`incoming.unknown`**, true when an arrival's or a hidden intent's damage cannot be counted. The screen shows "+?". Today the client infers it from `intentsHidden` and the preview's cut.
9. **The preview's placement by step key.** `forecast.ts` already counts the symbols the spend places on each step, by name. Keying it by `StepKey` makes the ghost pips exact.
10. **Drinking's third design on the hand:** `HandCardView.misses` and `HandCardView.symbolsDead` (rolled as the card is drawn, per BRIEF 5.3), and on the bill, this turn's and next turn's miss and dead chances. Blurred and Reeling go.
11. **Retire `heatTurn`, `stalling` and the turn track** (BRIEF 5.4). `turn` stays for the log.

The rest is the client's alone: poses from the preview, roundel crops, the light, the people's motion, tooltips, the title card and the legend.

## 9. At 1024 by 768, and without hover

**1024 by 768.** The layout scales to 74% from the 1440 layout, with these changes (`*-1024.png`):

- The plate is the screen's width and the feet sit at 478 pixels.
- Cards are 118 by 166 with a 5-pixel gap.
- Chips are 86 by 50 with 32-pixel roundels.
- The spend slots are 74 by 104.
- END TURN is 170 by 44.

A five-step boss rail is about 480 pixels and still leaves the right half for intents. Six rats fit in one row with plates at 72% width. The smallest text in the mocks at this size is the health numerals and the cards' rules text, at 10 pixels; both should get a 12-pixel floor. Intent and status numbers stay at 13 pixels or larger. Hit areas grow to 44 by 44 pixels around every chip and symbol, without being drawn.

**Touch, and no hover at all.**

- **Tap** any symbol, chip, pip, pile, intent, person or roundel: its tooltip opens pinned beside it. The next tap anywhere closes it. Tapping the same thing again closes it too.
- **Long-press** a hand card for the inspect panel (it exists). Long-press an enemy or a person for their name card: name, cast and, for an enemy, its pattern sentence with a link to its wiki page.
- **Legend mode.** A "?" button opens the legend, which labels every symbol on the screen with its one-or-two-word name ("Exposed 2", "Punch", "Arrives") until closed. Words come back only when the player asks, and a new player can read the whole screen once.

**Keyboard.**

- **Tab order:** the rail's steps left to right, then enemies left to right (each focus opens its intent's tooltip), Augie, the people, hand cards 1 to 5, the spend slots, undo, END TURN.
- **Arrows** move within a group.
- **Keys:** today's keys keep their jobs (1 to 9 select, P or Enter plays, S stages, O toggles the optional step, E ends the turn, Z undoes, D and X open the piles). They show as small key caps on their controls while the last input was a key, and the "?" overlay lists them.

## 10. Colour

I photographed each page with every painting hidden, once on black and once on white. Only pixels that matched in both counted: these are opaque interface. Across all eight pages:

- The interface covers 25 to 28% of the screen.
- 50 to 57% of its pixels are saturated (HSV saturation of at least 0.35 and value of at least 0.25).
- Of those saturated pixels, 77 to 80% are slate blue, 13 to 16% pulp red, 4 to 8% yellow and 1 to 2% orange. The orange is the anti-aliased edge where red meets yellow in the burst and the pennant.
- 3% of the interface's pixels are near black.

The numbers are in `src/palette.json`.

The first version had a charcoal bottom band, and a third of the interface's pixels came out near black. The band now uses the skin's slate panel (`panel: SLATE_DARK`), as today's client does. The interface is the skin's: slate first, red for harm, yellow for help and for what is new. It is not orange and black.

## 11. What is left open

- **The bystander art.** A full-figure idle drawing for each person a step names (S5). Until then, portraits stand behind the plate's foreground, which only works where the plate has some.
- **The landlady's staging** (S6, reading (a)). The content run decides the numbers. This design needs the on-fill arrival and an exit for her.
- **Place roundels.** Crops of dark corners read poorly (the wine rack, the cab at night). Either the crops get pointed better or those steps go without a roundel.
- **The legend mode's words.** These are the one-or-two-word names in section 7's first column. They are the only words this design adds, and they appear only on request.
