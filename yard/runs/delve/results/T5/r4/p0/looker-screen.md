# T5 r4 p0: looker-screen

Stage T5 (probes) of `delve`, round 4, the stage's last look round (LN35). My lens is the screen at every size of the
size grid, with every control and every state shown. I changed no code. I looked at the gameplay lane at `e79ffa93f`
(the trunk merged over the T5 r3 checkpoint `9ff3c5d77`). Its tree was clean from start to end.

## What the screen is at T5

delve still has no drawn screen. `game.json` names no client, and `node loops/facts.ts --game delve` stops with "delve
has no client: yard/games/delve/game.json names none, and the facts step needs one". No lane holds a delve client. So
the size grid (1024x768 to 2560x1440) cannot be walked; T7 builds the client.

The screen a player meets is the text game (`pnpm play:session`). I read it in these states:

- **By hand.** Wolves at the Fold with the bare starter: Hard dev seed 1000843 (session `h1`, then on into The Stones
  Get Up) and Regular dev seed 1000955 (`h2`). I typed 40 rows and commands against `act` and `forecast`, each refusal
  on a fresh copy of the state, and used `show --all`, `turns`, `story` and `summary`.
- **Whole runs.** The reference player (t2) played 24 runs on dev seeds: 12 on Hard (1000773 to 1000850) and 12 on
  Regular (1000857 to 1000934). That is 1,422 screens, each with the narration of the step before it.
- **Single fights.** Every Fell fight (1 to 7) alone with the starter and the four decks on Hard (seed 1000941); fights
  1, 3, 6 and 7 with each spike added and with the eight other kinds added (seed 1000948); fights 8 and 14 to 20 with
  the lamplight and mason decks (seed 1000962). That is 414 more screens.

Every run held one worker-lock slot. The tools are in this session's scratchpad, folder `t5r4-looker-screen/`
(`walk.ts`, `fights.ts`, `lines.py`). `act1-lines.txt` there holds every line form Act 1 printed, with its count.

## The gate, part by part

The gate is "each fork has a named measure and direction; at most two forks stay open".

- **Each fork has a named measure and direction.** `games/delve/bible/forks.json` holds nine forks at this head
  (fell-turn, fell-light, spike-bill, walls, won-fight, seam-pay, course-length, draw, dig-price). Each has a `measure`
  and a `direction`.
- **At most two forks stay open.** One is open: `spike-bill`, kept as the variant `ring-and-a-half`. The other eight
  are closed. My lens moves none of them.

## What round 3 fixed, read again at this head

- **S1.** A full course says so and marks each block "may be laid over"; rime and standing things together leave a way
  to lay. The empty Work is "Work, laying no card".
- **S3, LN32 (4).** `session forecast` prints a typed row's fires, hits, snaps, shies, digs and the health after it,
  and changes nothing. On `h1`, turn 1: wall, Cairn, Pick, Pick keeps 70 of 70; Pick, Pick, Mattock shows two snaps
  and 58 of 70. The order can be seen before it is paid for.
- **S5.** "You: Guard 0" and "Incoming: 8, 1 after your Guard and walls".
- **S10.** Only Rubble is marked "cannot play".
- **S11.** "Warmth, a piece of the morning: ..." (fight 16), and Song and Colour likewise.
- **S16, S17.** "Starving Wolf 1 snaps back at you." "Block 3: Drive Home fires at bluesilver." "Drystone Wall on block
  3 takes 8."
- **S18, S19, S20, S21, S23.** The dark line explains the shy. Drive Home counts fires. The wolf's move is "Tear". The
  Hall's foes stand "in the glare". The run line says what the forge asks for a raise.
- **S15.** A card not in the hand, and block 0, are answered in words.

## Findings

Every finding below is on a gameplay-lane path that only delve shows. "Again" says how to see it. "Test" says what the
regression test must hold. S24 onward are new; S28, S29 and S31 are round 3's F11, which its fixer left open.

**S24 (worst 3). The forecast drops the reason for every row the course refuses.**
- **Shows.** On `h1`, turn 2, `act` and `forecast` answer the same rows differently:

  | Row typed | `act` says | `forecast` says |
  |---|---|---|
  | `Work: Drive Home #8 on 2` | card #8 is 1 wide: block 2 is not free | cannot be done now. |
  | `Work: Drive Home #8 on 5` | ... it runs past the course's 4 blocks | cannot be done now. |
  | `Work: Drive Home #8 on 3, Pick #2 on 3` | block 3 is taken by card #8 | cannot be done now. |
  | `Work: Drive Home #8 on 3, Drive Home #8 on 4` | card #8 is laid twice | cannot be done now. |
  | `Work: Rubble #11 on 3` | card #11 is not in your hand (S25) | cannot be done now. |

- **Cause.** `games/delve/mechanics/course/forecast.ts:45` returns `null` when `rowProblem` names a problem, and
  `packages/players/src/forecast.ts:25` prints "cannot be done now." with no reason. Round 3's test ("a row the course
  refuses is not forecast, and says why") types block 0, which the protocol refuses before the module is asked, so it
  passes without the module's path.
- **Test.** For each row in the table, the forecast says the reason `act` gives.

**S25 (worst 3). Rubble's refusal is false.**
- **Shows.** Hard, `h1` turn 2: the hand shows "Rubble #11: ... [cannot play: Rubble is never laid]", and `act "Work:
  Rubble #11 on 3"` answers "rejected by the game: card #11 is not in your hand".
- **Cause.** `games/delve/mechanics/course/row.ts:42` reads the row view's hand, which leaves out dead cards
  (`data.ts` `rowView`, `handOf`). `Words.junkRefused` ("Rubble is never laid") is not used there.
- **Test.** A row that lays Rubble is refused with "Rubble is never laid", by `act` and by `forecast`.

**S26 (worst 2). Refusals speak in ids and do not name what is in the way.**
- **Shows.** "card #8 is 1 wide: block 2 is not free" (the Cairn holds block 2). "card #2 on block 3: block 3 is taken
  by card #8". "card #8 is laid twice". "card #8 is 1 wide: from block 5 it runs past the course's 4 blocks". This
  breaks WORDS rule 7.
- **Cause.** `games/delve/mechanics/course/row.ts:42-51`.
- **Words a person would use.** "Block 2 holds the Cairn." "Drive Home is already on block 3." "Drive Home is in the
  row twice." "Drive Home does not fit past block 4."
- **Test.** Each refusal names the card by its name and, for a held block, what holds it.

**S27 (worst 2). A card that changes "every card to the right", with nothing to its right, does nothing, and no line
says so.**
- **Shows.**
  - On `h2`, `forecast "Work: Read the Grain+ #6 on 4"` prints only "Block 4: Read the Grain fires at slate." Chisel
    and Swing Through in the same place do say it: "Chisel on block 3: nothing is in the next block for it to change."
  - In the single fight `fight-1-starter+temper-1000948` (Hard), the reference player laid Temper on block 4. It rang
    at each of 12 Works, changed nothing, covered the face, and the run was lost. No line on any of those screens says
    that Temper had nothing to change.
- **Cause.** Promise 3's line covers only "next" (`course/work.ts`). The Cairn, Read the Grain and Temper are not
  covered.
- **Test.** A to-the-right card with no card to its right gets a line in both the Work and the forecast, as a "next"
  card does.

**S28 (worst 2). Still present: a battered wall's two numbers disagree.**
- **Shows.** The boss's Batter reads "Drystone Wall on block 2 takes 24." and then "The Great Tor: you take 19: 0 into
  Guard, 12 taken by your walls, 7 off your HP." The wall took 24, and the hit line says 12.
- **Again.** `walk.ts out hard 1000773`, the Great Tor's Batter (line 1584 of `run-hard-1000773.txt`).
- **Cause.** The course reports the hit's share for the walls (`taken`) before Batter doubles it. The wall's line
  comes after the doubling.
- **Words.** "The Great Tor batters your wall for 24, twice its 12. 7 gets through to you."
- **Test.** Under Batter, the wall's line and the hit line agree on what the wall took, or the hit line says that it
  was doubled.

**S29 (worst 2). Still present: the noise lines use words the screen never shows.**
- **Shows.**
  - "Noise: ...; the next mark wakes Starving Wolf at noise level 1 (20 health)." The meter ("...", "o..", "oo.") has
    no legend. "Mark" and "noise level" are never explained.
  - Right after "The dark has heard: noise level 1." the meter reads "...", because it counts toward the next mark and
    starts again.
  - "Something stirs past the light: Starving Wolf at noise level 1 (20 health), in a turn or two after its tell." The
    tell is this line itself.
  - "The dark has heard: a tell shows as the next turn starts, ..." uses "tell", a workshop word.
- **Cause.** `games/delve/mechanics/noise/index.ts:146-148` and `:288-290`.
- **Words.** "Noise: 1 of 3. At 3, a Starving Wolf (20 health) wakes." "A Starving Wolf (20 health) is coming. It gets
  here in a turn or two."
- **Test.** The meter's line gives its count and what reaching it does. No noise line says "mark", "level" or "tell"
  unless the screen has shown what it means.

**S30 (worst 2). Card words nobody would say (LN35 (1); WORDS rules 1, 4 and 5).** These come from
`games/delve/mechanics/course/words.ts` `courseText`, lines 56-92.

| Card | Its words now | Words a person would use |
|---|---|---|
| Pick, Mattock | "On the seam's face, dig 2 in place of the rest." | "Laid on the face, it digs 2 ore instead." |
| Drystone Wall | "Stands. When it first fires it stands as a wall with health 10; each time it fires after that it mends 5. Hits on you meet your Guard first, then walls. At no health it goes to the discard pile." | "Becomes a wall with 10 health and mends 5 at each Work after. It breaks at 0." The Guard-then-walls rule belongs on the Incoming line, not on every wall. |
| Drive Home | "Hit 5, and 5 more for each fire before it this Work, things that stand and second fires included." | "Hit 5, plus 5 for every card that fired before it this Work, standing ones and second fires too." |
| Lampstone | "On the Fell ..." twice. The same text shows in the Salt and the Hall. | "Lights every foe. A night thing in the dark loses its next move when this light first reaches it. On the Fell it leaves the course after this Work and shines beside it." |
| Rubble | "Hard puts it in your deck. It takes a place in your hand and is never laid. It is never removed. [cannot play: Rubble is never laid]" | "It takes up a place in your hand. You can't lay it, and you can't get rid of it." The bracket repeats the card. |
| The four spikes | "At each Work its number grows by 1, with no top", and "Rings: one noise at every Work, which the dark hears." | "Its number grows by 1 at every Work, with no limit." "Makes 1 noise at every Work." |
| Struck Lode | "one ore is shaken loose into the pack", and "Its ring is that ore falling: one noise, heard as ore is." | No screen calls the ore a pack. "Shakes 1 ore loose. That ore makes 1 noise, as dug ore does." |
| Set a Prop, Pail of Daylight | "Used up." | Say what happens to it: "Once laid, it is gone for the rest of the fight." |

- **Test.** Each card's words, as the screen prints them, contain none of these phrases.

**S31 (worst 2). Still present: Temper's "edge" is never defined.**
- **Shows.** "every edge to the right fires that many tiers higher". No card on any screen is called an edge. An edge is
  a Pick, Mattock, Sledge, Chisel or Drive Home (`kinds.ts`, `kind: "edge"`).
- **Cause.** `games/delve/mechanics/course/words.ts:56`.
- **Test.** Temper's words name the cards it raises in a way the hand shows.

**S32 (worst 2). Fight-screen lines that say too much or the wrong word.** These come from `course/words.ts`
(`faceLine`, `foeLine`, `DARK`) and `content/statuses.ts`.
- **Seam line.** "#3, #1, #2 reach it (block 4, the face)" uses ids, and "#2 reach it" is not grammatical. Words: "The
  Mattock and both Picks can dig it on block 4."
- **Foe line.** "Foes, front first: Starving Wolf (front, lit, night thing, snaps back 6 when a card you lay hits it
  and no wall stands); Starving Wolf (... the same clause ...)". The snap clause repeats for every wolf, three times on
  one line in Three Wolves. The foes have no numbers, while the Enemies list just above numbers them. Number them and
  say the snap once.
- **Dark line (the Fell).** "their intents are unread". The Enemies list on the same screen says "intent hidden".
  Words: "The foes behind the front are in the dark. You can't see what they'll do, and their hits get past your Guard,
  though walls still stop them."
- **Rise note.** "Rise adds 1 to each of its owner's hits a stack, for the fight". Ravenous reads the same way. Words:
  "Each Rise adds 1 to every hit it makes, for the rest of the fight."
- **Rime.** The intent "rimes the 2 rightmost free blocks" is shown when no block is free; the thing then re-rimes the
  rimed ones. The narration says "2 blocks of the course freeze", and the course line says "rime". Use one word, and
  say "the 2 rightmost blocks not built on".

**S33 (worst 1). Reward and forecast lines that read as workshop words.**
- **Hub lines.** "Between fights (the choice stays open):" and "Between fights (does not end the day):" come from
  `packages/protocol/src/text.ts:349` and `:368`. Only delve has a hub, so no text of the first game changes. Words:
  "The forge:".
- **Forecast header.** "Forecast: Work: ... Nothing is changed; the foes' turn is not in it." comes from
  `packages/players/src/forecast.ts:30`. Words: "If you Work this row, before the foes act:".

**S34 (worst 1). The forge's controls are stricter than the course's.**
- **Shows.** A Work row is read from a short name ("Work: Pick on 1"). A forge is read only from its full name or its
  number: "Forge Drive Home" and "forge pick" are each "unknown command". A card the forge does not offer, typed as an
  offer ("Forge Cairn #7 to bluesilver (3 bluesilver ore)"), is also "unknown command". Nothing says why the Cairn,
  Read the Grain, Swing Through and the Lampstone are never offered.
- **Test.** "Forge <card>" naming one offer takes it. A card that cannot be raised is answered with the reason.

## Seen outside my lens

- On Hard, the reference player lost 7 of 12 walked runs in Act 1. On Regular, all 12 were lost in Act 2. This is A2's,
  by LN29 (1).
- With Temper added, fights 1 and 3 were lost on Hard: Temper on the last block rang at every Work. The noise is A3's
  (O1); the missing line is S27.

## Done, and open

Done:
- I read the text screen in every state I reached:
  - all seven Fell fights, the elite and the Great Tor, with each deck and each spike;
  - full courses, rimed faces and standing walls;
  - told, owed and arrived foes;
  - the reward with the forge, and the board with the forge and on a forced day;
  - the seam into Act 2, fights in the Salt and the Hall, and the end screens.
- I read every Act 1 line form (`act1-lines.txt`) against `docs/yard/harness/WORDS.md` (LN35 (1)).
- I tried about 55 typed rows and commands against `act` and `forecast`.
- Round 3's fixes hold (the list above). S24 to S27 and S30 to S34 are new; S28, S29 and S31 are still present.

Open, worst first. These are this lane's and are for this round's fixer:
- S24, S25
- S26, S27, S28, S29, S30, S31, S32
- S33, S34

Not looked at: the size grid. delve has no drawn screen until T7's client.

Left. These were read against WORDS.md and are routed by LN27, LN28, LN31 and LN35 (2), so they are not open here:
- **The chassis's text, shared with the first game's pinned record (LN35 (2): one ask to the harness).** All three named
  items are still present:
  - "The last of them are in: beat the 3 standing to pass the fight (rule 181)." beside a told arrival.
  - "Starving Wolf: Starving Wolf 2 has 2 Rise." names the foe twice.
  - The first game's furniture: "Scene: The Fell; does nothing", "Window: empty", "Exhausted: N" counting standing
    things, rule numbers 54, 120, 132, 179, 180 and 181, "The Great Tor 1", one-line end screens, the `turns`
    record's "B0 E0/0 D0" and "nothing placed", `show --all`'s "Flags set", and `story`'s "No story yet: it starts
    when the first case closes".

  Two lines of the same narration family belong in that ask:
  - A foe's hit names its kind without its number: "Starving Wolf: you take 8: ..." with three wolves standing.
  - "you take 4: 0 into Guard, 4 taken by your walls, 0 off your HP" says "you take 4" when nothing came off.
- **A card's tier on its face (ask T4-tier-word, X4c).** After the forge, the hand reads "Drive Home+ #8: ... Hit 8"
  and the actions read "Drive Home++ #8". The forge narrates "Drive Home+ is upgraded." The Work lines name tiers
  ("fires at slate", "bluesilver", "salt-iron", "roots-metal") that no screen introduces.
- **The run layer (A1, LN28).** Days, "Cold: vanishes", "must be followed (rule 120)", the forced day with one choice
  (WORDS rule 8), gold with no use, and the forge left behind at the act's seam with ore unspent (S22).
- **The client (T7, LN31 and LN33).** The size grid, `screen.text-size` and `screen.hand-veiled`. The client's
  forecast is ask T5-forecast-member.
