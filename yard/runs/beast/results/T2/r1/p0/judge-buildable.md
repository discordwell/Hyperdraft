# T2 r1 p0, judge-buildable: the five drafts, by what can be built and proved

Lens: whether a draft can be built in this engine and proved by its checks. The drafts are in the gameplay lane at
`docs/yard/beast/story/`. Line numbers below are lines of those files.

## The ranking

| Rank | Draft | In one line |
|---|---|---|
| 1 | draft-3, *A Cell for Everything* | Nothing in it waits on the engine. Its one new rule is already in core. What it lacks is writing. |
| 2 | draft-2, *Everybody Back In* (the Porter) | The only draft proved by the checks, and the proof holds when run again. Its map is the second dearest to build. |
| 3 | draft-4, *Everybody Back In* (the Bellhop) | A light map and a kit the dealer can read. Its villain's own move is a count to a rule, and one line binds the mechanic. |
| 4 | draft-1, *Everybody In* | Every line is written to a slot, so it is the nearest to data after draft-2. Its map needs the board changed, and no story check can prove its one promise. |
| 5 | draft-codex, *One Cage Per Customer* | The dearest map of the five, and the least written. |

The first two are close. Draft-2 has done its proving and draft-3 has none. Draft-3 needs nothing built and draft-2
needs a new map. I put the build first: a build gap is engine work for a later stage, and a proof gap is writing the
synthesis does anyway when it writes `bible/story.ts`.

No draft's lines fail the read-aloud so badly that it drops below the others, so the lens decides the order. I found
no name that belongs to a game, so no draft is ranked last on that rule. One name is a wiki entry's title (draft-1,
below).

## What the lens was held against

Read in the lane, at its head.

- **A fight ends by its room.** A caged thing leaves the board, and that is small (`research/engine-costs.md` section
  3, rows 1 and 4). Every draft ends its fights this way. No draft asks for caged things standing on the board.
- **The run layer is the lead board.** It brings leads in a day at a time under a cap. A new map is run-layer work.
- **The board already makes a passed lead cost something.** This is not in the research. A lead that goes cold can set
  a run flag, and the board says so before it happens (`ColdOutcome`, `consequence`, in `core/src/content.ts` and
  `run/leads.ts`). An enemy slot can be in a later case only when a flag is set (`EnemySlot.ifFlag`). Flags last the
  whole run (`run.flags`). So "a door you pass, its thing turns up later" is content today, inside an act or across
  acts.
- **A flag can switch a boss's move off.** A condition reads a flag set or unset (`ops.ts`), intents may call
  `summon`, `mend`, `applyStatus` and `if`, and delve's kit is flags. So a kit piece that takes one tool off a boss is
  content.
- **`fights.boss-acts` gates at A4.** A boss turn that brings someone in, or changes the module's board, asks
  something of the player. A turn that only waits asks nothing.
- **The story checks read `bible/story.ts`.** Every case needs a line in and a line out. The dealer plays the kit over
  sampled routes. No check reads a map.
- **The introduction.** All five open on pictures. The shell's introduction holds lines only (delve's open ask). It is
  the same cost for every draft, so it does not move the order.

## What was run

From the scratchpad, with nothing written in the lane.

1. **Draft-2's Appendix B, all fifteen story rules.** Nothing found by any rule. The kit deals 38, 263, 474 and 225
   routes of 1,000 at one, two, three and four pieces, with eight finales. The draft's report is true as written.
2. **The kits of draft-3 and draft-4.** A skeleton of each (scene keys, acts, slots, days, follow-ups, the kit as its
   section 7.4 states it), the `collectible` rule only. Both pass. Both deal top-heavy:

   | Pieces at the finale, of 1,000 routes | 1 | 2 | 3 | 4 | 5 |
   |---|---|---|---|---|---|
   | draft-3 as written | 1 | 16 | 112 | 417 | 454 |
   | draft-4 as written | 1 | 27 | 125 | 392 | 455 |
   | draft-3, only the two elites and the Act 2 piece give | 47 | 303 | 474 | 176 | |
   | draft-4, only the two elites and the Act 2 piece give | 47 | 260 | 553 | 140 | |

   As written, most runs take most of the last boss's tools off, and the thin run each draft tells in its 7.6 is one
   route in a thousand. Draft-2 met the same fault in its first rule and cut it (line 427). A cap of three alone does
   not help: 871 and 847 routes then sit at the cap.

These are the lint's dealer on sampled routes, not a player's choices.

## draft-3, first

**Lines.** The best said of the five. "Morning. Same rules as always. No boxes, no locks, and no counting." "That's a
big dog. I've got a big cage." "Putting people in cells is my job." "Don't tell anyone." One line reaches: Ruth,
line 418, "She shut the door on me on the first night. I'm not letting her do it to everyone." Opening the lid is not
shutting a door on everyone. A person would say: "She shut me out on the first night. She'd do it to all of them."

**Hook.** The owner's own, said plainly, and the cell with no lock carries it from the first picture to the last.

**Through the lens.**

- Its map is the built board, and it says why the board fits (line 281). That answers the research's warning that a
  third game on the board is a reskin unless the story says why.
- Its own rule, a passed door's thing joins a later fight (lines 268 to 269), is the board's cold consequence and
  `ifFlag`. The draft sizes it as a small ask. No ask is needed.
- The Director fights with guards she calls, gas, a medic's patching and the lid (lines 101 to 103). Each is an
  operation core has. A head's card is a flag that switches one off.
- One home, the same cell in every act.
- Not proved. The 35 pool pieces and nine cold opens have one cell, "what is behind the door", and no closing line, so
  `story.pieces-read-as-intended` would find `story.no-way-out` on each until they are written. The kit was not dealt
  (line 449); dealt, it is top-heavy (above).
- `story.refrains` would list its best lines: Ruth's rules, the rule from the book, Nan's draught and "This is the
  Director." are each said in two scenes or more. The check is advisory.

**Take.**

- The run layer whole: section 6.1, and line 281's reason.
- The last fight's four tools and the cards that take them off (7.4's table).
- The cell with no lock, and the ending's panels 4 to 6 (lines 531 to 535).
- The care with who is in which piece (lines 376, 392, 435): it is what lets any handful read.

**Drop, or change.**

- The dealing rule (lines 444 to 447). Let only *Sick Bay*, *The Observation Room* and Act 2's *The Security Office*
  give a card. The gas then has no source: keep it on every run, or cut it.
- Keep the refrains. Drop default 12 in the bible with that reason. Do not cut the lines to quiet the list.
- Write the closes. A phrase that describes a room is not a line.
- Not my lens, one line: Act 2 turns on Ruth held in the Captain's cell and let out (lines 387 to 390, 520), and the
  research lists a rescue, and a cage as the villain's prison for the hero's friend, as spent by the earlier games
  (`research/what-binds.md` section 4). I did not rank on it.

## draft-2, second

**Lines.** Said, in "you" narration. "Keter means it gets out. You keep putting things in." "Bad dog. In the box."
"That's just rude." Three lines fail.

- The Director, line 366: "It promised me every door in the world, if I kept you down there." Nobody can tell what was
  promised or why holding the Beast earns it. It is the only line that ties him to the Porter. A person would say:
  "He said he'd open any door I wanted. I only had to keep you locked up." Better, cut it: the signed order at the
  midpoint already shows whose man he is.
- Okoro, line 317: "That was the Porter who let you out, and the dog is his. They built this whole Site to keep him
  in." A woman hiding in a locker would say: "That was the Porter. That's his dog out there."
- Moss, line 390: "Bring me anything that shuts without a lock, and I'll build him a room with no door." A person
  would say: "Locks are no use on him. Bricks, cement, a welder. Bring me that sort of thing."

**Hook.** The same premise as draft-3's. The file crossed out at every seam carries it in pictures.

**Through the lens.**

- Proved. It is the only draft written as data, run through every rule, tested with a planted fault and tuned on the
  dealer. I ran it again and it holds.
- Its floor plan is a new run layer: doors by adjacency, a marker, three acts at a door (lines 240 to 247). The draft
  sizes it as the largest class (line 299). No check proves a map, so the proof it has does not cover this.
- "Walk past, and it waits at the gate" is the board's cold consequence across acts. It is built. "Shut it" is a new
  act on a lead: small. The draft's own fallback, the plan's words on the board (line 655), therefore costs one small
  thing.
- The Porter's three tricks (lines 101 to 103): calling things is built, opening your cages is the module bringing
  caught things back, and stepping out of reach is not built. An enemy that leaves the row and returns with its
  health kept is module work.
- A cellblock where caught things get out (lines 281 to 284) is run state and arrivals at the next fight: small.
- 37 pool pieces, nearly every one its own thing. It is the most pictures of the five.

**Take.**

- Appendix B as the form of the bible: the helpers, the role keys, the way a pool row is written.
- The method: a planted fault, and the kit dealt before the rule is kept.
- The kit's shape: one fixed piece, elites always give, one piece carried from Act 2.
- The file with its class crossed out at each seam (line 496).

**Drop, or change.**

- The adjacency plan, unless A1 is to build a new map. Keep open, shut and walk past on the board.
- "Steps out through the gate, out of reach", or hand it to T3 as an ask with its size.
- The three lines above.

## draft-4, third

**Lines.** Said, with the best set-up and pay-off of the five: "No, no. After you." at line 335, and "After you." at
the box. "Okay. Last one to wake it up wins." The file read aloud at line 385. Three lines carry facts for the plan.

- Hollis, line 338: "A little bellhop woke up the Lump, the big one in the last cell, and laid it down across the
  gate." A man just locked in a cell would say: "There's a bellhop out there. A little old bellhop. He's got the big
  one lying across the gate."
- Okafor, line 369: three facts in one speech. A person would say: "He let the Hands out first. They're holding the
  vault door for him." Her next line, "We kept him in a room with no door. Tonight it had one.", stays.
- The Director, line 400: "That's the key to the top door. Don't you dare." Nobody tells the thief which key it is. A
  person would say: "Leave that drawer alone."

**Hook.** The same premise, and the Bellhop's manners carry it from the first exchange to the last.

**Through the lens.**

- The ring sounds new and costs little. It is the chassis's twelve days as twelve stops (line 283), a door at each,
  never back, closets as the days off. A passed door costs only the tally. Only "either way round" (lines 271 to 273)
  and the windows are new. On the board as it stands, it builds today.
- Its kit is four doors on the last landing, and a key keeps one shut. That is four flags and four `summon`s: built.
  The dealer reads it. Dealt, it is top-heavy (above).
- The villain's own move is "the last door opening a little more each turn" (line 441). That is a count down to a
  rule, which the owner's no-timer line bars as a default. The draft leaves it to T3. Without it the Bellhop has no
  move of his own.
- A line a player reads makes a promise: "Whatever it shuts in stays shut" (line 385), with "nothing he has locked
  comes open again" (line 309). T3 has not yet decided whether a hold can break, and the spine itself lets Hollis out
  (line 339).
- The Lump opens its fight asleep (line 340). Turns asleep are turns that ask nothing, which `fights.boss-acts` fails.
- The nine cold opens are a phrase each, with no line in or out, and no boss has a closing line.
- Passing a door costs nothing later, so the board's built consequence goes unused.

**Take.**

- "No, no. After you." and its return in the ending.
- The kit as doors on the landing: it is the simplest kit to build and to show.
- The stops as the chassis's days, and the closets as its days off.
- The file's four lines, without the third.

**Drop, or change.**

- The dealing rule (lines 426 to 429). Let only the two elites and Act 2's *The Freight Lift* give a key. The canteen
  key then has no source.
- "Whatever it shuts in stays shut", until T3 says whether it is true.
- The opening door as written. Give T3 the Bellhop's move as a question, not a count.
- "Either way round", unless A1 wants it.

## draft-1, fourth

**Lines.** Said, and funny where the Beast speaks: "I had one day to go!" "One hundred! Found you!" "Oh, I'm not going
anywhere." Two places fail.

- Act 1's call, line 324, is a briefing: five lines from Lund in a row, and a screen of text before the first fight.
  Its last, "I saw the Doorman on the cameras. He opened Nine before anything else.", is there for the plan. She would
  say: "He let that one out first. I watched him do it." Keep two of the five.
- Act 3's midpoint, line 396: Lund tells forty years of the villain in three lines. The last is the fact the ending
  needs. She would say: "Forty years on that door, and nobody ever saw him go through it first."

**Hook.** The same premise. The Beast caged with the Doorman by choice is the boldest ending of the five.

**Through the lens.**

- Every case has its line in and its line out, written to a named slot. After draft-2 it is the nearest to data.
- "What he leaves open goes up ahead" (line 260) is the board's cold consequence carried across acts, and the last
  fight's crowd (line 114) is `ifFlag` slots. Both are built.
- "Every door on the level at once, from the first day" (lines 249 to 251) is not built: the board brings leads a day
  at a time under a cap. That is a change to the board. With leads arriving as they do today, this is draft-3's map.
- It drops the kit (line 416) and says two routes meet two last fights. No story check can prove that: the dealer
  does not play leftovers. The fights lab can, at A4.
- It names its fighters by kind, a handful an act, grown from act to act (line 213). That is the fewest things to
  define and paint, and the shape a pack is built in.
- The Counting Man counts and then looks. Turns spent counting ask nothing. The fight opens at ninety-nine (line
  330), which is the right place to open it.
- "The Doorman" is the title of an entry on the wiki. Draft-2 and draft-4 each found that in the title lists and
  dropped the name. `belongs.py` and `entries.py` pass it, so no check holds it. The bible's keys are roles, so the
  name is one string.

**Take.**

- Leftovers at the gate as the last fight (lines 114 to 116, 260 to 265). It is built, and it makes the map cost
  something with no kit to track.
- Fighters by kind, grown by act (5.2's table).
- Its case lines as the model for a line in and a line out.
- The ending (lines 506 to 515).

**Drop, or change.**

- The name "the Doorman". Draft-2's "the Porter" and draft-4's "the Bellhop" are both clear of the title lists.
- "Every door open from the first day", unless A1 is to change how leads arrive.
- Three of Lund's five lines in the call.

## draft-codex, fifth

**Lines.** Few and plain, and the Beast's are good: "Do you think it wants to see what it won?" "You can keep the
building." "Could you move it back a bit? You've cut the sign off." But the world is not understood cold. A player
must learn a freight line that ships rooms, receiving doors, the Crimper and the Fitting before the first joke lands.

- Mina, line 33: "Get it away from the door before it puts a room through the next one." Nobody who has seen only the
  game knows what that means. She would say: "That's my flat. That's my actual flat."
- Mina, line 32: "I can get to the brake if you get it away from there." It gives the player the objective. She would
  say: "It got my hand. Get it off that brake."

**Hook.** "I cage the monsters, then I cage the whole Foundation." Sayable, and the ribbon round the yard pays it.

**Through the lens.**

- The turntable is the dearest map of the five: rooms on rails, a long room that sweeps several, parking that changes
  what can dock (line 65). Nothing in the run code, the run policy or the client holds a layout. The draft says so
  (line 284). Its smaller version (line 278) is still a layout.
- Passing a room costs nothing.
- A hold that fails shows at the next docking (line 69): arrivals at the next fight, built.
- No kit and no midpoint or late case, with pools of eight, five and four. Little to prove and little to deal.
- Several spine scenes are described, not written. The ties are Kett's orders in "fixed approach" scenes (line 36),
  and the draft asks that facts go "on the pictures". The checks could read it once someone writes it.

**Take.**

- A hold that fails is seen at the next fight the player chose, never at home (line 69).
- The loss line (line 173).
- A lost run keeps only the rooms it saw (line 173): a summary that claims nothing the run did not do.

**Drop.**

- The turntable.
- The freight world's words, unless the pictures can teach them before the first line.

## For the synthesis: what builds today

A story made of these parts needs nothing new from core and can be proved by the checks as they stand.

1. Draft-3's run layer: the board, with its reason, and a passed door's thing in a later fight.
2. Draft-1's leftovers at the gate, by the same flags across acts, if the last fight is to be the run's own.
3. A last boss whose tools are called fighters, a status, mending or a door: draft-3's four, or draft-4's four doors.
4. A kit of one fixed piece, two elites that always give and one piece carried from Act 2: draft-2's rule, dealt
   before it is kept.
5. Draft-2's Appendix B as the form, and draft-1's habit of a line in and a line out for every case.

Three things would each need a later stage to build first: a map that is not the board (draft-2, draft-codex, and
draft-1's every door at once), a boss that steps out of reach (draft-2), and caged things that stay on the board
(nobody asks for it).

## Done

- Read all five drafts whole, lines first, and the engine and the checks they would meet.
- Ran draft-2's data through the fifteen rules, and dealt the kits of draft-3 and draft-4.
- Ranked the five through the lens, with what to take and drop by line.

## Open

- Draft-1, draft-3, draft-4 and draft-codex are not data, so every rule but the kit's is unrun on them. What I say
  they would find is from reading the rules, not from a run.
- The size of "every door at once" and of a shut door on a lead are my reading of `run/leads.ts`, not a build.
- The dealer samples routes. It does not choose as a player does.
- No check holds a name against the wiki's entry titles: the research's entry list has 107 entries and not the one
  draft-1's villain is named for. Filed to the harness as ask `T2-entry-titles`. Until it is answered, the synthesis
  reads the title lists by hand for every name it keeps.
