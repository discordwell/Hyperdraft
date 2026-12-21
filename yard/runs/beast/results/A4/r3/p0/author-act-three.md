# A4 r3 p0, the act-three author: the Doorman, Act 3's elites, and SCP-3125's room

I hold seat `author-act-three` of A4 (the acts, rough), round r3. LN741 gives me three parts:

- the Doorman in his two forms (LN696, LN709, LN714);
- act three's three elite places (LN703, LN729, LN730, LN738);
- the optional SCP-3125 fight, with its script and close (LN697 to LN699, LN705, LN711, LN715, LN723 to LN725, LN727,
  LN728).

My notes are in `run/notes/A4-r3p0-author-act-three.md`.

The relayed owner request (ADDENDUM-34) is already in the ledger as LN731 to LN740. Its acts-stage part is LN731, LN736
and LN739, and LN741 gives that part to the integrator. Act 3 adds no card and changes no card's upgrade.

## What a player sees now

- **The front gate is the Doorman alone (LN696).** He takes the Porter's place as the villain and as Act 3's boss, and
  he is our own figure (LN709). His fight has these steps:
  - The first form has 105 nerve and pushes 35. His moves are After You 8, Mind the Door 6 twice and Closing Time 16.
  - Once he is shut in, the room counts as cleared. He then unlocks his own cell and says the owner's line exactly. The
    log reads: He unlocks his own cell from the inside and says, "I am the key and guardian of the gate. Past, present,
    future, all are one in me." Then he changes.
  - His second form is "The Doorman Unlocked". It has 150 nerve, pushes 50, and its count grows by 2. Its opener calls
    in a gate guard and a fence walker. Its All Doors Open lets through the rooms the run walked past (the queue).
  - Following core rule 54, the second form sits out the turn it arrives on and acts on the turn after.
  - When the second form is shut in, the fight is over for good. Everything still loose flees, and nothing more comes
    through the gate.
- **The open door of SCP-3125's room (LN697, LN698).** It is a figure that stands aside: no card can aim at it and no
  rule reads it.
  - The end of the turn is the choice. END TURN walks away. A new **GO IN** control (key G) stands beside it and goes in.
  - In the text game the two choices are "End turn: walk away, and leave its door open" and "End turn: go into
    SCP-3125's room (each card you play there throws a card from your hand at random, and then five turns of what comes
    through)".
  - The door's trait gives the same cost in other words, so a player can read the cost before going in.
  - Walking away wins the fight and gives a whole ending (LN697).
- **SCP-3125's room.** Going in brings in SCP-3125's part: 125 nerve, pushes 45, moves 15, five fives, then 25. Once
  the part is shut in, the terminal comes in and the script runs by script turn (LN699, LN711, LN723, LN725):
  - T1: Ruth types at the terminal.
  - T2: his health goes back to full, his Block goes, and the portal opens. Its tooltip is the owner's line.
  - T3 to T7: a spider entity comes in at the start of each turn, five in all. Each turn shows a different spinner verb
    and the terminal's line.
  - T5's end has the cutscene.
  - At T7's start the portal goes, and T7 ends on the closing cutscene.
  - T8 is the free turn. Every spider still out shows Derealizing and hits nothing. As T8 ends the spiders vanish, the
    terminal goes, and the fight is won.
  - The run then gets the script's flag. If a spider is in a cell, it also gets the kept flag.
- **The ending (a3-end).** It has twelve slots and reads the two flags:
  - After the script, the SCP-3125 video lines play (LN197).
  - After walking away, the host says "I left that room's door open behind me. I can't remember why that matters."
  - With a spider kept, the host says "This one's staying. It's the only thing out of that room anybody remembers."
    This is my answer to LN715's question of what a caged spider is worth: a line in the ending.
  - Every slot ends on "Day one."

### LN705, read against the cage's rules

While SCP-3125 is contained, it does not attack. This needs no new rule.

- A thing acts only on the things' turn and only while it is loose. A door that shuts on it takes it off the board.
- A thing in the cage during the player's turn does not act until the door is judged at the turn's end.
- The cage has no aggro: no thing picks a target. So "gains no aggro" holds by itself.
- The breakout rule (LN704, LN717) is the integrator's and does not change this.

## Which SCP stands where (LN703, LN729, LN730, LN738)

The middle room is own row 5 (`content/map.ts`, through 5). A room's own row is its bible day less one.

| Act 3 place | SCP | Room | Own row | Its rule in the fight |
|---|---|---|---|---|
| Before the middle, 2 rows before | SCP-079 | The Machine Room (`a3_machine_room`) | 3 (day 4) | The old AI owns the locks: every move cuts 4 bars (Out. 7, Override the Lock 10, Slam Every Door 15). Nerve 50, with two crawlers. |
| After the middle | SCP-035 | The Mask (`a3_mask`) | 6 (day 7) | It puts itself on a guard, then on another (its opener calls two gate guards), then talks and corrodes (10; 7 twice). Nerve 50. |
| After the middle | SCP-682 | Hard to Destroy (`a3_reptile`) | 6 (day 7) | It grows back: each move mends 5 (Adapt 6, Hard to Destroy 10, Hatred 16). Nerve 58, with two crawlers. SCP-682 comes in Act 3 only (LN703). |

By act, the elites are:

- Act 1 (the act-one author): SCP-173 before the middle, SCP-096 and SCP-1048 after it.
- Act 2 (the act-two author): SCP-914 before the middle, SCP-049 and SCP-106 after it.
- Act 3 (mine): SCP-079 before the middle, SCP-035 and SCP-682 after it.

Each SCP has its scene (a way in and a close) and a credit in the SCP-3125 form, read off the wiki's licence boxes and
`docs/yard/beast/research/entries/entries.json`:

- SCP-079 "Old AI" by Unknown author;
- SCP-035 "Possessive Mask" by Kain Pathos Crow;
- SCP-682 "Hard-to-Destroy Reptile" by Dr Gears and Epic Phail Spy.

The There Is No Antimemetics Division credit now names SCP-3125 beside the Grey Man (LN709).

SCP-682 was 64 nerve with mends of 10 on my first try. At that size the frames' Act 3 player lost the room in 6 turns
and never reached the late frames. It is now at the fog's size: 58/22, mends 5, with two crawlers. LN712 says tuning
belongs to A6.

## The owner's exact words (LN714)

Every quote is in `yard/games/beast/content/act3/script.ts`, letter for letter. Each has a dated comment that names its
row, and Ruth stands where his words say Jean (LN727, LN728).

- The Doorman's line is also in `bible/story.ts` (a3-boss) and in the unlocked log line.
- The portal's tooltip is the owner's line.
- The T1 command line, the T2 exchange, the five terminal lines and both cutscenes are in the same file.

Three things in the script are my reading, and the file marks each one as ours:

- The two commands after `claude --dangerously-skip-permissions` are `/fast` and `/ultracode` (LN715: "what a person
  would type to start ultracode and fast mode").
- The five spinner verbs are Cogitating, Reticulating, Percolating, Clauding and Synthesizing.
- The terminal's logo is ✻.

## A bot defect I fixed: the greedy player held the Doorman forever

On Regular dev seed 1000017, the greedy player held the Doorman's first form at 2 nerve behind 80 bars for a hundred
turns. It laid Block every turn until the run stalled at the cap.

**Cause.** The leaf counted two things against shutting him in:

- his second form standing whole (150 nerve);
- the bars the door spends, which the leaf had been valuing at up to his push while they stood.

So the leaf scored holding him at 40.8 and shutting him in at 29.5.

**Fix.** It is in the cage's value, not in the sim:

- `CageState.brought` records what each clear brought in, and the push of the door's cell that cleared the room
  (`mechanics/cage/index.ts` `cleared.say`).
- `roomsBrought` (`mechanics/cage/value.ts`) credits what was brought as standing whole, a thing's standing price
  more, and those bars at a bar's price.

Shutting him in now scores 50.5. Only the gate's chain fills `brought`, because the gate is the only case with a queue.

**Regression test.** `test/act3.test.ts`, "is shut on the Doorman at his last nerve by the greedy player, not held
behind its bars". It fails with the bars credit taken out.

**After the fix.** Greedy, Regular, 20 dev seeds: 20 lost and none stalled. Three runs ended in Act 1, fifteen in Act 2
and two in Act 3 (one at the gate, one on day 8). Before the fix it was 19 lost and 1 stalled.

## Probes (dev seeds, scratch scripts; not tests)

- **The Doorman's first form.** I took a losing run's deck from the gate's first state (seed 1000017's 15 cards, 32
  health). It took 22 turns to frighten him from 105 to 2 and lost no health doing it. The second form, with its two
  calls, then killed the run by turn 26.
- **SCP-3125's room.** Without health to spare, the greedy player loses to the part before the script starts. With the
  starter deck it dies in 5 turns, with the run's deck in 15 to 17, on three seeds each. This is with no antimemetic
  field, since the integrator has not built that rule yet.
- **The script with health to spare.** Given 3000 health, the greedy player plays the whole script to T8 and wins with
  the script's flag. T2's reset puts health back to full. The spiders take about 280 health from T3 to T8.

LN724 asks that five spiders over five turns be survivable by a deck built for them. At the owner's example sizes
(125 nerve, 25 a hit growing by 5, 55 push), an ordinary deck cannot survive them. I kept his numbers as given, with
their dated comment, for A6 to change on evidence.

- **Bots always walk away** at the open door, because walking away wins at once. So whole-run sims never play
  SCP-3125's room.

## Files (lane, `yard/games/beast/`)

- **Mechanics:**
  - `mechanics/cage/gate.ts` (new): the chain's stages.
  - `mechanics/types.ts`: `GateData`, `GateState`, `ThingData.aside`, `CageState.gate` and `CageState.brought`, and
    the gate's events.
  - `mechanics/cage/data.ts`: the gate's data and its checks.
  - `mechanics/cage/port.ts`: aside things are left out of the cage's things.
  - `mechanics/cage/index.ts`: `aimable` less the aside things; the `enter` end; hooks; `cleared`; words; observe.
  - `mechanics/cage/words.ts` and `mechanics/cage/value.ts`.
  - Stale "Porter" comments in these files are updated.
- **Content:**
  - `content/act3/script.ts` (new).
  - `content/act3/things.ts`: 079, 035 and 682; the Doorman's two forms; 3125's part; the spider; the door, terminal and
    portal.
  - `content/act3/index.ts`: the pieces, the chain, the flags and the ending's choices.
  - Comments in `content/intro.ts` and `content/things.ts`.
- **Bible:**
  - `bible/story.ts`: the Doorman, a3-boss, a3-end, three elite scenes, `dread-5` as SCP-035, and the credits.
  - `bible/plan.ts`: enemies `8 + 10 + 16 + 19`, which is Act 3's 19 kinds and Act 2's 16 as the act-two author left it.
- **Audio:** `audio/cues.ts`, with sounds for the unlocked, entered, script and derealized events.
- **Client:**
  - `shape.tsx`: the `enter` payload, the `fade` glyph and the go-in control.
  - `turn.tsx`, `gestures.tsx`, `glyphs.tsx`, `table.tsx` (the fade chip), `cage.tsx` (GO IN), `beats.tsx`.
  - `dress.tsx`: the gate's captions by stage and script turn.
  - `acts.ts`, `art.tsx` (the villain's role art), `grid.tsx` (the boss page names the Doorman; `gateNumber` removed),
    `facts.tsx`.
- **Tests:**
  - `test/act3.test.ts`: the gate chain, the door choice, the script by turn, T8, the flags, the greedy regression and
    whole runs.
  - `test/story.test.ts`: the villain, plus the Act 3 credits and SCP-3125's Antimemetics Division credit.
  - `test/map.test.ts`, `test/probes-r8.test.ts`.
  - Client tests: `acts`, `ahead`, `cast`, `dress`, `facts`, `fight`, `look`.

## Art handoff (`pnpm art:handoff --game beast`)

The lane's file had already been refreshed at 05:33 today, so this run's own list says nothing changed since then.
Against the run's committed handoff of 2026-12-19, Act 3's change list is:

- **Added:**
  - `bg.case.beast_a3_{machine_room,mask,reptile}`;
  - `char.beast_a3_{gate_one,gate_two}.{idle,attack,hit,defeat,contact}`;
  - `char.beast_a3_{scp_079,scp_035,scp_682,spider,door,terminal,portal}.{idle,attack,hit,defeat}`.
- **Dropped:** `bg.case.beast_a3_{fog,motor_pool,still}` and `char.beast_a3_{fog,tall,van}.*`.
- **Renamed:** `bust.beast_villain`, the Porter to the Doorman.

Every new `char` key waits with "no figure in the art tables". The foes' ids and shapes in the art tables are the
integrator's (LN710, LN741). Here is one line on each, for that table, in words only:

- Doorman (`gate_one`): a tall, formal hotel doorman in a long dark livery coat with brass buttons and braid, a peaked
  cap and white gloves, a heavy ring of keys at his belt, holding a door of his own by its handle. He is our own figure
  (LN709).
- Doorman Unlocked (`gate_two`): the same livery split open on something shoggoth-like, a heaving dark mass of eyes and
  mouths far bigger than the coat, with keys and doors caught in it.
- Spider Entity: a huge, pale, many-jointed spider-shape that is hard to look at, coming through a tear in the air.
- The Open Door: a grey steel containment door standing open on darkness.
- The Terminal: an old desk computer whose screen shows ✻ and a command line.
- The Portal: a tall rip in the air with pale light behind it.
- SCP-079: an old boxy microcomputer with a small screen and cables running out to the locks.
- SCP-035: a white porcelain mask, half smiling and half crying, weeping black corrosive fluid.
- SCP-682: a huge scarred reptilian creature, half regrown.

## Checks and tests I ran

- tsc is clean for the game and for the client.
- Game suite (`vitest run games/beast/test games/beast/audio`): 1324 passed.
- Client suite: 500 passed and 3 failed. None of the three is in my part:
  - Two 3D cast tests fail because every act's new foes have no figure yet. That is LN710 and the integrator's.
  - The words test's belongs list fails on act one's SCP-173 credit, which matches "scp 173".
- `pnpm yard check --check <id> --game beast` passed for each of these:
  - content.owner-numbers (examined 0);
  - story.spine-must, story.dates-agree, story.pieces-read-as-intended, story.no-text-says-no-effect;
  - content.act-seams, content.map-made, content.board-ways;
  - engine.player-text-words.
- I did not run the long fight checks. The integrator runs `pnpm game --game beast`.

## Dropped, and why

- **The Site Van, the Tall Thing and the Fog**, with their rooms (the motor pool, Very Still, Fog Over the Yard). They
  are replaced by the three famous SCPs (LN703).
- **The Porter as a Scene in the gateway.** The Doorman is the fight (LN696). `SCENE_ART` is empty, and the client's
  Scene-aside code now stands nobody at the gate.
- **The `before` flag and KINDS' `hardBefore`/`hardAfter` copies in `content/act3/index.ts`.** Nothing read them.

## For the integrator

- **The antimemetic field.** `content/act3/things.ts` `ACT_THREE_FIELDS = { scp_3125: 1 }` holds its strength by kind.
  The door's words say each card played "throws a card from your hand at random until its part is shut in". If the rule
  runs for some other span, the words in `things.ts` (door trait) and `words.ts` (`gateEndName`) need to say so.
- **The art tables (LN710).** They need the new Act 3 foes listed above. The 2D stand-in for the villain's bust is still
  the Porter's small blue-violet figure (`client/art.tsx` `PORTER`). LN709's tall hotel doorman waits on the art.
- **Doc amendments.** The story and mechanic synthesis documents still name the Porter, the old Act 3 elites and the
  Porter's gate scene.

## For A6 (tuning, on evidence)

- Spider sizes (LN724) and SCP-3125's part, as in the probes above.
- How long the Doorman's first form lasts. A weak deck took 22 turns to wear him down at no cost in health.
- Stage two shows a hold like the gate's. With health to spare, the greedy player kept SCP-096 at 2 nerve behind 74 to
  98 standing bars while taking up to 150 a turn. The cage's leaf values standing bars up to the loose push, and a door
  spends them all. I priced this only for the gate's clears.
