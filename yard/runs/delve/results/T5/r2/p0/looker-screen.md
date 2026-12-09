# T5 r2 p0: looker-screen

Stage T5 (probes) of `delve`, round 2, the screen lens: "the screen at every size of the size grid: every control and
every state shown". I changed no code. I looked at the gameplay lane at `b53f57e11`, with a clean tree.

## What the screen is at T5

delve has no drawn screen yet. `game.json` names no client, and `node loops/facts.ts --game delve` refuses with
"delve has no client: yard/games/delve/game.json names none, and the facts step needs one". So the size grid
(1024x768 to 2560x1440, `SIZE_GRID` in `harness/targets.ts`) cannot be walked at this stage. T7 builds the client.

At T5 the screen a player meets is the text game (`pnpm play:session`). I read that screen in every state I could reach:

- I played one session by hand on dev seed 1000059, Hard: one whole fight and the start of a second, a reward, the
  forge, the board, and nine typed rows (eight refused).
- I played 33 whole runs with the reference player (t2), on dev seeds 1000066 to 1000178, Hard and Regular. I wrote
  every screen with the session's own `sessionScreen`. No run got past Act 2, day 5 (O2).
- I played 4 Regular runs with the four spikes and eight other kinds added to the starter (`RunOptions.cards`), on dev
  seeds 1000185 to 1000206.
- I played each Hall fight, Maren and Stowe alone, with `players/record.ts` `fightStart` and the edge and lamplight
  decks.
- I held the worker lock with one slot for every run.

That came to 3,049 screens, plus the two capped runs' 40,000, of which I read the first 10,000 lines. The longest screen
had 94 lines and the longest action list 48. I counted every line form the screens use (362 forms).

## The gate, part by part

The gate: "each fork has a named measure and direction; at most two forks stay open".

- **Each fork has a named measure and direction.** `yard/games/delve/bible/forks.json` has nine forks at this head.
  Each has a `measure` and a `direction`, and each has a `settled` field. My lens changes none of them.
- **At most two forks stay open.** One fork is open: `spike-bill`, as the variant `ring-and-a-half`. Eight are closed.
  Finding S3 below bears on `fell-turn`, the Fell's first minute (LN27). The text screen shows no forecast of a row, so
  a player cannot see what one order does that another does not.

## Findings

Every cause is on a gameplay-lane path: `packages/core`, `protocol` and `players`, and `games/delve`. "Again" says how
to see the defect again. "Test" says what the regression test must hold.

**S1 (worst 4). A fight that never ends once built things fill the course.**
- **Shows.** Act 2's first fight, Salt-Eels, on Regular seeds 1000185 and 1000199, with the four spikes added. The
  course was full by turn 10 (and by turn 4 on 1000199): Raise the Fold, Temper, Struck Lode, Lampstone and Light the
  Room. From then on the only action listed was `1. Work an empty course`. Every card in hand read "[cannot play: a
  card is laid on the course ...]", and no line said that no block was free. Arrivals came every Work. At the 20,000
  action cap the fight was at turn 19,966. The eels had 399,230 health and Rise 53,224, and the Fold's wall had 370
  million health. The run cannot end, and the player cannot leave the fight.
- **Cause.** A built thing keeps its block for the fight. Raise the Fold lies flat and keeps its block. Topple needs a
  free block. Struck Lode rings at every Work, so arrivals keep coming. This is the same family as O1 (arrivals outgrow
  long fights; routed to A3), but it is a new way in: a full course leaves no legal play.
- **Again.** Call `playMeasuredRun(game, 1000185, makeBot(game, {bot: "t2"}), emptyStats(), {...RUN_DEFAULTS, difficulty: "regular", cards: ["temper","fold","lode","lightroom","sledge","hone","prop","pail","topple","dazzle","muffle","burst"].map(k => "delve_" + k)})`.
  It returns capped.
- **Test.** A Salt fight whose five blocks all hold built things either ends or offers a row that frees a block. The
  empty Work's name does not say "empty" when things stand.

**S2 (worst 3). The Hall shows "Incoming: 0" when the glare hides every intent.**
- **Shows.** The Household, turn 1: "Incoming: 0, 0 after Block, and what the hidden intents bring". That Work, three
  Households hit for 14 each (42 health). Every turn of Stowe's fight shows the same 0.
- **Cause.** `packages/protocol/src/text.ts:240` prints "unknown" only for the chassis's whole-board hiding
  (`v.intentsHidden`). A module that hides each foe's intent (`intentHidden`) still gets a number.
- **Again.** Start any Hall fight, for example `fightStart` on `delve_fight_15`.
- **Test.** When every foe's intent is hidden, the Incoming line prints no number.

**S3 (worst 3). The text screen has no forecast of a row.**
- **Shows.** A row is typed and fires in one step, with no undo. Nothing shows what it will do before Work.
- **Cause.** `endTurnPlan` in `packages/core/src/plan.ts` returns the course's events for a payload (`mech`). No session
  command and no line of the text screen reads it. Promise 3 says the forecast says when an empty next block does
  nothing. Its test (`test/work.test.ts`, `promise3`) checks the Work's fired calls, not any forecast a player sees.
- **Why it matters now.** LN27 makes the first fight one where order decides. In the first game, a text player saw each
  card's effect before choosing the next card. In delve the player sees nothing until the whole row has fired.
- **Test.** A forecast is printed for a typed row. Its fires and tiers match what Work then does, and a Swing Through
  before an empty block reads nothing.

**S4 (worst 3). A card's tier cannot be read.**
- **Shows.** Any tier above bare shows as one "+". After "Forge Mattock #3 to bluesilver" the deck still reads
  "Mattock+ #3", the same mark as a slate card. In a Hall hand, "Pick+ #15: Hit 24" sits beside "Pick+ #1: Hit 12". The
  forge names metals, but no card shows its metal. The narration says "Mattock+ is upgraded.", which is the first game's
  word.
- **Cause.** `text.ts:27`, `:104` and `:278`, and `players/src/screen.ts:30`, print `c.upgraded ? "+" : ""`. Core's
  own namer gives "+" per tier (`core/src/observe.ts:1197`). The narration is at `narrate.ts:495`.
- **Test.** Two copies of one card, at slate and at bluesilver, read differently in the hand and the deck. A raise is
  narrated in the course's words.

**S5 (worst 3). Guard is called "Block", on a screen where "block" also means a place on the course.**
- **Shows.**
  - The status lines: "You: Block 0" and each foe's "Block N".
  - The Incoming line: "Incoming: 16, 9 after Block". That number counts walls (O8).
  - The narration: "You gain 6 Block (6)" for Brace's "Guard 6", and "your Block stops all 8".
  - The narration "7 taken before Block, 1 into Block". This puts the walls before Guard, which the closed fork
    `guard-first` reversed ("Hits on you meet your Guard first, then walls").
  - The next lines read "Course (the Fell, 4 blocks)".
- **Cause.** research.md "Belongs to one game" named this hazard: "X3's word table is where delve renames it".
  `Words` (`core/src/text/words.ts`) has no entry for it. The fixed text is at `text.ts:240`, `narrate.ts:328`, `:330`
  and `:465`.
- **Test.** delve's fight screen and narration never say "Block" for Guard.

**S6 (worst 2). "Scene: The Fell; does nothing" sits beside the place's dark.**
- **Shows.** This line is on every fight. It sits next to "Dark: the foes behind the front stand in the dark: their
  intents are unread". The Salt pairs it with Ravenous and the Hall with the glare.
- **Cause.** `content/fights.ts:83` gives the scene `pattern: null`, and `text.ts:236` prints that as "does nothing".
- **Test.** No fight screen says that a place whose dark acts does nothing.

**S7 (worst 2). The status notes do not name their status.**
- **Shows.** Sea Serpent, Hard seed 1000122, Act 2 day 4: "Rise 3, Ravenous 3", then "Note: each hit deals 1 more a
  stack" and "Note: unlit in the Salt's dark: each hit deals 1 more a stack". The reader cannot tell which note is which.
- **Cause.** `games/delve/content/statuses.ts:18-19`. The first game's notes open with the status's name ("Grit adds
  ...").
- **Test.** Each note names its status.

**S8 (worst 2). A rimed face is still listed as reached.**
- **Shows.** Hard seed 1000073, The Stones Get Up, turn 3: "4 rime (the face)" with "Seam: ... #2, #3 reach it". No
  action lays a card on block 4. The next turn reads "#3, #1, #2 reach it" while blocks 3 and 4 are rimed.
- **Cause.** `mechanics/course/index.ts:186` empties `reach` only when there is no face. It does not check
  `free[face]`. This is the same class as r1's F7.
- **Test.** With the face rimed, no card reaches it.

**S9 (worst 2). "The last of them are in" is printed while an arrival is told.**
- **Shows.** Seed 1000059, Wolves at the Fold, turn 3. The screen has "The last of them are in: beat the 2 standing to
  pass the fight" and also "Something stirs past the light: Starving Wolf ... in a turn or two after its tell".
- **Cause.** `text.ts:174`. Core's `fightThrough` does not read the noise's told arrivals. r1 listed this in O8, and it
  is still here.
- **Test.** No fight screen says the last are in while an arrival is told.

**S10 (worst 2). Every card in hand is marked "cannot play".**
- **Shows.** Each card carries "[cannot play: a card is laid on the course and fires when you Work (rule
  course.width)]". That is 6 to 8 times a screen, on every fight, so the hand reads as unplayable. When no block is
  free (S1), the same text hides the real reason.
- **Cause.** `text.ts:250` prints the chassis's play-action refusal for a game in which cards are laid, not played.
- **Test.** The hand does not mark a layable card as unplayable. A card with no free span says so.

**S11 (worst 2). The pieces of the morning show only as flag ids.**
- **Shows.** Winning A Cage-Tender narrates "Flag set: *delve_warmth*: The kit holds warmth: Stowe's first blow does
  nothing." The id `*delve_warmth*` is printed raw. Neither the run line nor Stowe's fight screen says which pieces
  Wren holds. Only `show --all` lists them, under "Flags set:" (promise 17).
- **Cause.** `narrate.ts:429` and `players/src/screen.ts:38`. The run line carries no kit.
- **Test.** The run line names the pieces held. Narration names a piece without its flag id.

**S12 (worst 2). No foe is marked front or lit.**
- **Shows.** The cards aim by "front", "the farthest foe" and "every lit foe". The enemy list marks none of these, so
  the front is only implied by the order of the list.
- **Cause.** The course's view holds `foes[].lit` and `night`. `courseLines` (`mechanics/course/words.ts`) prints
  neither. LN27's first foes ("a front foe that must fall before the one behind can be reached") need the front shown.
  The night mark is O6's (routed to A3).
- **Test.** The fight screen marks the front foe, and marks each lit foe when some are lit and some are not.

**S13 (worst 2). A lead's text repeats its title (LN27 item 2, still present).**
- **Shows.** "Three Wolves: Three Wolves" and "The Ice Cave (elite): The Ice Cave", on every board.
- **Cause.** `text.ts` `board` prints `title: text`, and delve's lead text is the title.
- **Test.** No board line repeats a lead's title.

**S14 (worst 1). Dead lines and the first game's words on every fight.**
- "Window: empty": nothing in delve fills the window.
- "Exhausted: N" counts standing things with used-up cards ("Exhausted: 2" with a wall standing and a Lampstone beside
  the course; O8).
- "Rubble ... [cannot play: Junk cannot be played (rule 9)]": Junk is on research.md's owned list.
- "Clear the room".
- The noise meter "Noise: o..;" has no count and no legend, and "noise level" is a second number with the same name.
- "A card stands on the course." and "A spike rings." name no card.
- Named bosses are numbered: "Maren 1", "Aldous Stowe 1", "The Great Tor 1".
- "The run is won." is the whole end screen.
- LN31's first-timer checklist asks for none of the first game's words.

**S15 (worst 1). Two refusals give the wrong reason.**
- A row with a card not in hand reads "unknown command ... type an action's number, its name, or its key".
- A row with two cards on one block reads "card #4 on block 1 is not to the right of the card before it", not "block 1
  is taken".

## What holds

The first-timer checklist in LN31, read on the text screen:

- A card's width is on its face ("Width 2.").
- A hit that passes walls, batters them or leaves rime says so on the intent: "(reaches past your walls)", "(batters
  your walls twice as hard)", "(rimes 2 blocks of the course)".
- Several cards are typed as one row and fire in one Work. The listed form, the forms with and without "+", and the
  form without a space after the comma are all read.
- A refused row says why: past the course's end, overlapping, or not to the right. S15 has the two that do not.

The forge is offered on every board and every reward after a won fight. A forced day still offers the forge. The run
line shows the ore held. The Hall's light shows the intents it lights.

No owned name from research.md's list is on a fight screen except Junk (S14). The board's "Leads" and "Cold" are on
that list, and they are A1's (LN28).

## Seen outside my lens

Reward cards are offered bare in every act. Act 3 offers "Sledge, uncommon: Hit every foe 8" beside the deck's
"Sledge+ #18: Hit every foe 26" (`upgradedOfferByAct: [0, 0, 0]`). This is for whoever tunes the offers.

## Done, and open

Done:
- I read the text screen in every state I reached: fights in all three places (dark, lit, rime, walls, spikes, beside
  the course, told and just-in arrivals, bosses and an elite), the reward with the forge, the board (normal and forced),
  and the end screen won and lost.
- I tried nine typed rows against the controls.
- I checked the owned-name list against every screen line.
- I wrote S1 to S15 for the fixer, each with where it shows, its cause and the test its fix needs.

Open:
- The size grid is not looked at. There is no drawn delve screen until T7's client.
- S1 to S15, for the fixer. S1's cause is in the rules, and it belongs with O1 in A3's pool if this round does not take
  it.
