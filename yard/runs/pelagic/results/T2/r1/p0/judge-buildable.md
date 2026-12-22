# T2 r1 p0, judge-buildable: the five stories, read for what this engine can build and its checks can prove

## Verdict

Ranked through this lens, best first:

1. **draft-3** (Maren the octopus, her gang, the whale). It fits core's map and the story lint almost as written.
2. **draft-2** (the colony, Speck, the Duchess). The cheapest fight and the fewest things to draw. Its pool lacks ways out.
3. **draft-codex** (Mottle, Tupp, the copied smile). The best seated for the checks. The dearest to draw, with a map of its own.
4. **draft-4** (Jowan, Gran, the glass globe, Trigg). Well laid out by row. Twice as many words, two races the board cannot hold, people and craft to draw.
5. **draft-1** (Wenna, the Kettle, Polgrain's lamps). Good lines. Its kit and its pool are not seated for the checks, and it needs the most new parts.

No draft is ranked last for taking another game's world or a story the yard has spent. I found none in reading. I did not run the drafts' belongs and titles checks again.

## How I read

- **Lines first.** I read every spoken line and caption of each draft aloud, as `docs/yard/harness/WORDS.md` asks. All five are written in whole sentences that their speakers would say. None is a run of clipped fragments. So no draft drops in rank for its lines alone. The lines that fail are listed under each draft, with what a person would say.
- **Hook and kind.** All five keep the title *Pelagic* (LN2001), go down through real zones (LN2002), and give the fight a deck with sources, creatures that stay, attackers and blockers (LN2003, B5.25-kind). The hook and the kind are other judges' to rank.
- **The lens.** Two questions. Can the story be built on the yard's engine as it stands? Can its checks prove it? I read the engine in `yard/packages/core/src/content.ts` and `run/kit.ts`, the story lint in `yard/packages/lint/src/story/`, the checks in `yard/harness/checks/story/`, and the research's `docs/yard/pelagic/research/engine-costs.md`.
- **Pictures count as code.** No picture is generated for Pelagic (LN2033, LN2037). Every picture a draft asks for is a scene drawn in code. A draft that leans on many single pictures costs more than one that says the same thing in a line.

## What the engine and the checks hold, for every draft

- **Stops.** Core has a fight (plain or harder, with its own pool), a rest, a study, a shop, a prize (gold, a choice of relics, a card), and one stop that offers a rest, a study or a shop. The map can name the fight behind a stop, hold rows of one stop that every route meets, and play a scene at a row with no fight.
- **No event stop.** No stop offers two or three priced options. LN2015's events need a new kind of stop from the harness, or a module's offers. This is true of all five drafts alike. T3 or T4 files the ask when a design takes it.
- **No potions.** Core has none. draft-1's jars, draft-3's snacks and draft-codex's kept food each need them built.
- **Follow-ups** are dealt as the player enters the stop. The map cannot name one before then.
- **The kit.** Core's own kit belongs to the last act and to the first game's kinds. Delve built its own in a module. The lint reads a kit's fixed piece and its finds only in scenes of the kit's act. A piece from an earlier act is written as carried.
- **The gate on pieces.** Every fight scene and pool piece needs a way in and a way out in the bible, or `story.pieces-read-as-intended` fails. A way out may be empty where a picture carries it, but it must be written.
- **Dropped defaults.** A dropped default reads as a pass with its reason. The rows behind the villain graph and the kit are loose, so dropping either lists no departure. Beast, Last Train and Only Skating all dropped the kit.
- **The foe.** A foe that shows its next act needs no core change. A foe with a deck of its own needs a module of the largest size and a core change to hide its hand (`engine-costs.md`, K6 and K7).
- **Optional steps.** Core's own step reads the first game's symbols. Every optional step here is a rule and a test in Pelagic's module.
- **The voice page.** A word on its list that also stands on a control fails by rule, with no reader asked.

## draft-3: first

`docs/yard/pelagic/story/draft-3.md`

**Why first.** Its act is laid out by row, 0 to 13 (section 6.3). That is the lint's own count of days and core's map: two rows every route meets, a row of rests before the boss, each pool piece on its lowest row. Its key (Fight, Hard fight, Unknown, Treasure, Shop, Rest, Boss, section 6.2) is core's stops one to one, the Unknown excepted. Every pool piece has a way in and a way out. Every foe is an animal. Nothing counts down, and section 5.1 says so.

**Take.**
- Section 6.3, the rows of an act, as the bible's days.
- Section 6.2, the seven families drawn on the map (flashes, threads, teeth, a lure, jaws, slime, legs). Seven marks serve L23 cheaply.
- Section 7, the three optional conditions: "Win with every follower still on your side", "Win without Maren losing any health", "Win with three followers or more on your side". Three rules, each tested once, used across the whole pool.
- Section 7, the Unknowns' priced options ("pay a little catch, and pick one of three Glow followers").
- Section 5.3, three colours, not four. A smaller pool to build and to balance.
- Section 6.5: followers are lost "in fights for that fight only". No card leaves the deck by force.
- Section 5.4, the voice list: bosun, broadbill, glim. None stands on a control.
- Section 7.5, no kit, with its reason.
- Section 8.5, the loss: one picture, no words.

**Drop or change.**
- The ways out that are one picture each. Most of the pool's are (*The Curtain*: "the gang through a gap, the threads swaying behind them"; *Slime*: "the gang shaking slime off their fins"). Keep the spoken ways out. For the rest, one leaving move a family.
- Section 6.5, snacks. Core has no potions.
- The third option that does nothing ("*Let them go up*: nothing", "*Leave them*: nothing"). It is no choice. Two real options meet LN2015.
- Auntie Glim is first named at row 10 of Act 2. Act 2's opening names neither her nor why she must fall, so the seams check lists it. Let Agnes name the canyon's light in the call.
- Section 7.4 lists one hint in Act 1, two in Act 2 and none in Act 3 before *The Garden*. `story.turn-teased` wants the count to rise act by act. Seat hints in Act 3's call and cold opens.
- Whisk is in Glim's mouth from row 10 and speaks in Act 2's pool. Seat the late scene on the last pool day, or the lint deals a Whisk piece after it.
- Whisk, Agnes and the three act names were not searched. "The Midnight" is near Mothlight's Midnight Sound.

**A line that fails.**
- Section 8.1, picture 2, Hollis: "But that whale's more food than the bottom sees in two thousand years, and every hunter in the sea is going after it." It is there for the plan. He would say: "Don't worry, Bosun, I'm not hungry yet. I'm saving myself for the whale. So is everybody."

## draft-2: second

`docs/yard/pelagic/story/draft-2.md`

**Why second.** It is written to the bible's own slots and keys (`a1.call`, `a1.cold-open`, `a1.office`, facts with ids in section 13). Every foe is a hunter that flashes before it strikes, which is the foe core carries today. One line opens each fight, said by the hunter. The hero is the deck: a reward is a member grown, and the colony is drawn at its length. It ranks below draft-3 because many pool pieces have no way out and its optional steps are names with no rule behind them.

**Take.**
- Section 8, the keys and slots, as the bible's.
- Section 13, the table of facts every run sees.
- Section 5.2: feeder, member, "goes dim", alarm. Each is a thing the engine already carries: a source put down, a creature that stays, a used card, an answer armed on the player's turn.
- Section 5.2, "The foe": a strike that "shows in its lights". It is the story's own reason for shown intents.
- Section 7.1: the colony "drawn at the top of the page, at its current length". A chain of like parts is cheap in code and shows the deck's size at a glance.
- Section 9.2, the intro: three pictures, one line each.
- Section 14: defaults 4 and 6 dropped, with reasons.

**Drop or change.**
- The pool's ways out marked "—" (sections 8.1 to 8.3). Each needs one, or the gate fails with `story.no-way-out`.
- Section 7.1: every stop "drawn as what is there", by shape in the bright and by light below. That is some forty hunters drawn twice at map size. Take the draft's own three classes: a school, a pack, one big animal.
- The optional steps that name an act and no rule (*Sting it on the lips*, *Don't look*, *Sink under the ball*). Give each one of draft-3's conditions.
- The options that do nothing (*The Duchess's Shawl*: "nothing lost, nothing gained"; *A Scrap of Shawl*; "go on").
- The cold opens that are also pool pieces "(if not the cold open)". The bible needs each as two scenes.
- Section 13, the voice list: catch, riders, a sinker and snow stand on the top bar and the map's legend. Take them off the list.
- Section 1: the hook's word is "stingers", and the colony's living stingers are named in many scenes. Narrow the object's words to the torn ones, or the hook check lists every such scene.
- Section 8.5: Act 3 holds one hint against Act 2's two. Tag Speck's light in `a3.cold-open` and `a3.boss`.
- Section 7.3: "A hunter can tear one off in a fight". Leave it to T3.

**A line that fails.**
- `a2.call`: Old Dregs says four lines in a row, some seventy words in one mouth. Drop "I know that glow. Your lot lives over the warm water, right down at the bottom of the dark." He points the way to the warm water again in `a3.call`. Of the rest he would say: "Everyone thinks it's blood. It's snow, little one." and "Mind those flashes on your way down. That's the reds."

## draft-codex: third

`docs/yard/pelagic/story/draft-codex.md`

**Why third.** It is the best seated for the checks. All ten defaults are taken and each is written the way its check reads it ("The method in DESIGN §6.2"). Hints are one, two and three by act. The fixed hold is at Act 3's safe opening and the earlier holds are carried. The object is the rod, with its words. No line states a date. Every pool piece has a way in and a narrator's line out. The story and its lines leave the foe open. But it is the dearest to build of the five, and what it means lives in fine drawing that no check reads.

**Take.**
- "The method in DESIGN §6.2", as the model for seating whichever story is kept.
- "Home and what travels": a shelter offers Rest, Upgrade or Shop, one job. Core has that stop today.
- "The pool": one narrator's line out of each piece ("You drop through the middle of the ring.").
- "What a detour buys": three optional jobs, each with a thing seen in the fight ("Show the straggler in the gap.").
- "Random events": two plain pays, food and shells, with a discount or a trade as the third. "A spell can change hands only in a trade that costs a spell."
- "What the player holds": the button's line, "For an average cost of 2.6, I'd use 6 sources, 3 Freckle and 3 Ripple."
- "The Ink Map": "A full run can meet three to seven fights an act." Shorter acts suit a long fight.
- "What changes in DESIGN §6.3": "Nothing counts down, including the hatch."
- "Words for the wiki": the table of terms and forms, in LN2039's shape.

**Drop or change.**
- "The Ink Map" as a map of its own: streams that spread at a touch, forks that fold, a fixed layout. The shell draws every game's map; this one is a large ask to the harness. Keep its marks and skin the shell's map with them.
- "Hard after Tin Sides", seated under its parent and shown from the start. Core deals a follow-up on entry and seats kinds by weight.
- The four endings by hold ("With the silver turn...", "With the double curl..."). One ending, and the hold shown in it.
- Beats that only a fine drawing carries: the dots at the nursery's edge matched across the intro's pictures, the tassel that is a tail, "The tassel unwinds a little." On a phone, in code, these may not read, and no check will say so.
- Three squid (Mottle, Tupp, Aunt Pleat) to tell apart by silhouette.
- "Keep the food", a remedy held for later. It is a potion.

**A line that fails.** None read aloud. One leans wholly on its picture: first seam, Threadjaw, "I want those lights put out." Only the drawing says whose lights.

## draft-4: fourth

`docs/yard/pelagic/story/draft-4.md`

**Why fourth.** Its structure is sound: rows as days (section 6.2), a spoken way in and out for every piece, a key that is core's stops, a kit close to the lint's shape, a list of dates. It falls on cost and on two races. It has about twice the words of any other draft. Its people and craft are the hardest things to draw in code.

**Take.**
- Section 6.2, each row with its reason, and "The bible's `day` is the row."
- Section 6.2: "the spine needs only rows 0, 1, 6, 10, 11 and 12". A shorter act if a fight runs long.
- Section 7: every way out is said from inside the globe ("They've gone back to hiding in the light."). No closing picture is drawn.
- Sections 6.1 and 7.4: a Hard fight is one of Trigg's stakes, and what is cut free follows. This is the lint's find from a harder fight.
- Section 7.4: the fixed piece seated at Act 3's call, *It Followed Us Down*.
- Section 6.1: each fight painted in the colour of its water. Four marks.
- Section 8: a word count beside each cutscene (18 to 40). It gives the bible its limit.
- Section 12, "The dates the lines state".

**Drop or change.**
- The two races. On one page, Act 2: "Tear open the Ghost Net before it reaches the bottom." Act 3: "Stop him before it reaches his hooks." The boss line: "A net like that keeps catching till it hits the bottom". Section 12 says no rule fires. Then the board never does what the words promise, and a rule that did would break L75. Say what the net holds, not when it lands.
- Some twenty optional steps that are an act with no rule: "Count how long it is as it goes", "Ask her husband nicely to let go", "Warm your hands on the glass". Use draft-3's three conditions.
- *Nettie's Box of Hooks*: "the next of Trigg's stakes on the chart is gone". It changes a map already made.
- *It's Snowing*: "the next fight starts with less light".
- Section 7.4: the Hard fights of Acts 1 and 2 are listed as finds. Write them as carried.
- The Oarfish harms nobody the player cares about, so the felt-reason check lists it.
- Section 8, the ending in six pictures. Three.
- Section 14, the voice list: call, brass, salvage, ledge, line and hook stand on controls.
- Section 13: "the last fight a duel against a man with a deck". Section 12 leaves it to T3. Keep it there.

**Lines that fail.**
- *Hatchetfish*, Gran: "They hide by lighting their bellies to match the light from above, and ours is coming from the wrong way." It is a lesson. She would say: "Hatchetfish. They don't like a light coming from underneath."
- *Pyrosomes*, Gran: "Every one's a tube made of hundreds of little animals, and they all light up together when you touch them." She would say: "Pyrosomes. Don't touch them, or the whole lot lights up."
- Act 2's close, Tobin: "And he's built a lamp that makes your call." It is added for the plan. He would stop at "He didn't even look to see who was on it." Act 3's opening already says the rest.

## draft-1: fifth

`docs/yard/pelagic/story/draft-1.md`

**Why fifth.** Its lines are as good as any, and it hands the bible ready data. But it needs the most new parts: a stop with a three-way choice, potions, optional steps with their own objects in the fight, and the most craft to draw. Its kit and its pool are not seated for the checks.

**Take.**
- Section 9, the facts every run sees; section 12, the objects traced through the seams; section 4.1, who is gone and away. Ready for the bible.
- Section 6.1: the Kettle "sinks by its weight" and cannot climb. The map's shut ways have a reason.
- Section 6.2: a small drawing on each fight's mark (a fish, a squid, a helmet, a pot).
- Section 7.1: *The Noonday* and *Molly's Arms* as scenes with no fight. Core plays those at a row.
- Section 8.5, the loss as a rise.
- Section 8.1, Gran: "Light what you need, and put it out after."

**Drop or change.**
- Section 7.6, the kit as seated. Its fixed piece is at Act 1's closing, and its finds are at Lamp stops, which are no scenes. The lint reads the kit's act only, so every route fails `story.kit-fixed`. Seat the fixed piece at Act 3's opening and write earlier pieces as carried.
- Sections 7.1 to 7.3: pool pieces have openings and no ways out. The gate fails on each.
- Section 6.3, the Lamp stop's three ways (*Open it*, *Take its light*, *Strip its brass*). No core stop does it.
- Section 6.5, jars. Core has no potions.
- Section 7.5, steps that need their own thing in the fight: *Cut their pot loose*, *Turn them on the lamp*, *Free the jars*, *Save the snailfish*.
- Take-or-leave Unknowns (*Gran's Weight*, *The Black Lumps*). One real choice each.
- Section 13, the voice list: "call" is also offered as a rule word, and fathoms stand on the top bar.
- The craft: the Kettle, the Bucket, the Noonday, Spargo's ball, the tenders' helmets, the tender boat, the pot-works, the jar barge. Eight to draw in code, beside the people.
- Section 13: tenders, Trudgeon and Polgrain as "a foe with a deck of its own". Leave the foe to T3.

**Lines that fail.**
- Section 8.1, picture 3, Gran: "I built the Kettle to go to the bottom of the Ditch, and nobody's ever taken it there." Nothing has shown the player the Ditch. She would say: "I built her to go right to the bottom, and nobody's ever taken her there."
- Section 8.2, *Into the Ink*, Spargo: "That's the pot-works. Trudgeon runs it for Polgrain, and everything his lamps catch ends up in a jar there." Three facts for the plan. He would say: "See that yellow light? That's Trudgeon's."
- Section 8.2, *The Big Lamp Goes Out*: eight spoken lines on one screen. Half would do.

## For the synthesis, whichever story is kept

- Lay the act out by row as draft-3 and draft-4 do, and seat each default as draft-codex does.
- Give every pool piece a spoken way out. A narrator's one line, as in draft-codex, is the cheapest.
- Use three or four optional conditions on the fight's end across the whole pool.
- Keep the foe open in every line, as draft-2, draft-3 and draft-codex do.
- Keep off the voice list every word that stands on a control.
- Seat a late scene that takes a friend away on the last pool day.
- In Act 2's opening, name the act's boss or why it must fall. Only draft-1 and draft-codex do.
- The events of LN2015 have no stop in core. Mark them as needing one.

## Done

- Read the late notes LN2001 to LN2040 at the start, at each append to my notes and before finishing.
- Read WORDS.md, the story lint, the story checks, core's stops and kit, and the research's account of the engine.
- Read all five drafts, their lines aloud first.
- Ranked them and named what to take and drop, by line.
- Notes are in `run/notes/T2-r1p0-judge-buildable.md`.

## Open

Nothing of this seat's.

## Not done

- No check was run. There is no bible yet.
- The drafts' belongs, titles and names checks were not run again.
- The parity tables and the names tables of draft-3, draft-4 and draft-codex were not read line by line.
- The other judges' reports were not read.
