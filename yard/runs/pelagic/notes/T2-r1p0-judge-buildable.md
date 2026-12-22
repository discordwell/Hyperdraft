# T2 r1 p0, judge-buildable: notes

- Started. Late notes LN2001 to LN2040 read. No earlier notes of this seat.
- Lane found by `pnpm yard stage where`; scratch by `pnpm yard stage scratch`.
- Plan: read WORDS.md, the story lint's types and checks, the engine's run and story types, then each draft whole.

## What the engine and the checks hold (read before the drafts)

- Bible type (`yard/packages/lint/src/story/types.ts`): slots intro, call, cold-open, office, midpoint, late, boss, cutscene, ending; pool, follow-up, elite, street. A boss is a cast person. Roles: detective, villain, boss, ally, recurring, minor.
- Gates: pieces-read-as-intended (every case slot needs opening and close; names introduced on spine or in scene; nobody speaks while `away`), spine-must (boss reasons stated in a scene every run sees; boss brought before the fight), dates-agree, parity.screen-list.
- Advisory: villain-graph (ties heard on spine from each boss up to the villain), boss-reason-felt (harm by the boss to a hero/ally/recurring person, stated before the fight on the spine), seams (closing brings the ended boss, opening brings the next boss or its why, heal, safe place, no forced fight), collectible (one act's boss spends it; fixed piece on a spine scene of that act; two finales), hook-object (object held at every seam; hook words only where carried), cast-wants, optional-step-pays (Pay kinds gold, heal, card, tip, piece), turn-teased, turn-on-spine.
- A dropped default against a kept row is listed as a departure: "build both variants".
- Engine (research `engine-costs.md`): Spire chassis. Nothing happens in the foe's turn. A foe with a deck is module L plus core S to M (hidden hand). Shown intents fit as is. Blocks against shown intents fit. The run layer has stops, a hub with offers, events.

## More engine facts (core at the lane's head)

- `StopDoes` in `yard/packages/core/src/content.ts`: fight (normal or elite, own case pool), rest, study, fence, prize (gold, a relic choice, a card), either. No stop with two or three priced options: LN2015's events need a new stop kind (an ask to the harness, T3 or T4's) or a module hub with forced offers. True of all five drafts alike.
- `StopKindDef.named`: the map names the case behind a stop. `MapRules.scenes`: row scenes with no fight. `through`: one-stop rows every path meets. `follows` with `dealt: "entered"`: follow-ups. A hidden kind shows "Unknown".
- Core's kit (`run/kit.ts`) is the last act's only and its kinds are Her Mark's (`PieceKind`). Delve built its own in a module; its bible seats `fixed` on an Act 3 scene and brings an Act 2 piece in as `carried`.
- The lint's `collectible` deal reads finds and the fixed piece only in scenes of the kit's act. A fixed piece seated in Act 1 fails `story.kit-fixed` on every route.
- B5.14-ritual and B5.14-villain are loose: dropping default 6 or 4 lists no departure. Beast, Last Train and Only Skating all dropped 6.
- Every case slot (cold-open, midpoint, late, boss, pool, follow-up, elite, street) needs `opening` and `close` or the gate `story.pieces-read-as-intended` fails (`story.no-way-in`, `story.no-way-out`). A close may be empty where the picture carries it, but it must be written.
- `turn-teased` wants the hint count to rise act by act.
- WORDS: a word on the voice page's list that also stands on a control fails by rule, with no reader asked.

## draft-1 (Wenna, the Kettle, Polgrain's lamps)

- Lines: said as people say them. Long between fights: the call's close, The Noonday and The Big Lamp Goes Out run six to nine spoken lines each.
- Fits: roles, ties, harms, away spans and objects are given as bible data (sections 9, 12, 13). Midpoint and late are row scenes with no fight. Map marks name the fight (`named`). Bosses 2 and 3 are people with lamps: a foe with a deck (K6: core S to M, module L, sim M). Boss 1 is an animal: shown intents.
- Faults for the checks: (1) the kit's fixed piece sits at Act 1's closing and its finds are in all three acts and at Lamp stops, which are no scenes: `story.kit-fixed` as written. Seat `fixed` at Act 3's opening; list Act 1 and 2 pieces as `carried`. (2) Pool pieces have openings and no closes. (3) "call", "fathom", "pot" are on the voice list and also proposed as rule words or shown on the top bar. (4) take-or-leave Unknowns (Gran's Weight, The Black Lumps) are one real choice.
- Cost: a craft, three human-crewed craft kinds, a chandelier craft, a barge: more to draw in code than animals (LN2037). Lamp stop is a prize with a three-way choice: not a core stop today.

## draft-2 (the colony, Speck, the Duchess)

- Lines: shortest of the five so far; one line a fight, said by the hunter. Intro three screens, one line each.
- Fits: written to the bible's own slots and keys (`a1.call`, `a1.cold-open` group, `a1.office`, facts with ids). Every foe is an animal that shows its strike: K7, core none. Alarm is the armed answer (K5 narrow, module M). Deck is the hero: life is its length, a reward is a member grown. Defaults 4 and 6 dropped; both rows loose; three built games dropped 6.
- Faults for the checks: (1) many pool closes are "—": `story.no-way-out` unless each gets a close. (2) `turn-teased`: Act 3 holds one hint against Act 2's two; tag Speck's light lines in Act 3. (3) voice list holds catch, riders, sinker, snow, which stand on the top bar and the legend. (4) cold-open members double as pool pieces: two entries each in the bible. (5) two stirs have an option that does nothing. (6) hook word "stingers" is said of the colony's living stingers too: every such scene must carry the object, or the hook's words narrow to the torn ones.
- Cost: the run page draws each hunter itself at map size, twice (by shape, by light): take three classes (school, pack, one big animal), not forty portraits.

## draft-3 (Maren the octopus, the gang, the whale, Carmine)

- Lines: plain and said; two or three to a piece. One line carries a figure for the plan (Hollis, intro picture 2, "two thousand years").
- Fits best so far: an act laid out by row 0 to 13, which is the lint's own day model and core's map (`through` rows at 6 and 10, a rest row before the boss, `caseRows`, `follows`). The key (Fight, Hard fight, Unknown, Treasure, Shop, Rest, Boss) maps one to one onto core's stops, the Unknown excepted. Every pool piece has a way in and a way out: no `story.no-way-out`. Optional steps are three plain conditions on the fight's end (every follower kept, no health lost, three followers standing): one test each, reused. Events are priced options. Three colours, not four. Animals only. Voice list holds three names and no control word. Villain graph, harms and turn all sit on spine scenes. Defaults 6 dropped (row loose).
- Faults for the checks: (1) `turn-teased`: Act 3 holds one hint against Act 2's two. (2) Whisk is in Glim's mouth from row 10 and speaks in Act 2 pool pieces: seat the late scene on the last pool day or the lint deals a Whisk piece after it. (3) names not searched: Whisk, Agnes, the act names. "The Midnight" is near Mothlight's Midnight Sound.
- Cost: about fifty ways in and out are "Picture:" of one animal or one moment; with no generated picture (LN2033, LN2037) each is a frame drawn in code. Keep the spoken ones; make the rest one leaving move a family (seven families). "Snacks" are potions: core has none.

## draft-4 (Jowan, Gran, the glass globe, Trigg, the Neighbour)

- Lines: said, warm, but the most of the five: nearly every way in is Gran telling what the animal is. Cutscenes are counted (18 to 40 words). Intro three captions.
- Fits: rows 0 to 13 as the lint's days ("The bible's `day` is the row"). Every pool piece has a spoken way in and way out, so no closing frame is drawn. Key maps one to one on core's stops (Fight, Hard fight, Unknown, Wreck = prize, Ledge = either, Nettie = fence, Boss). Fight colour on the chart is four classes. Kit: fixed piece seated on Act 3's call (lint-shaped); Hard fights feed it, which is the lint's `elite: true`. Chronology written out.
- Faults for the checks: (1) L75: Act 2's boss sinks "before it reaches the bottom" and Act 3's hook is "before it reaches his hooks": two story clocks with no rule behind them, or a rule that breaks L75. (2) `boss-reason-felt`: the Oarfish harms nobody the player cares about. (3) Hard fights of Acts 1 and 2 are listed as finds; the lint reads finds in the kit's act only: write them as `carried`. (4) voice list holds call, brass, salvage, ledge, line, hook, which stand on controls. (5) most dated lines of the five: thirty years, ages, a hundred years.
- Cost: about twenty optional steps each its own made-up act ("Count how long it is", "Ask her husband nicely"): each needs a rule and a test. Events that change the map (a stake removed). Three craft and five people to draw in code. Trigg "a man with a deck" is K6 (core S to M, module L, sim M) if taken as written; section 12 leaves it to T3. Six ending pictures.

## draft-codex (Mottle the squid, Tupp, Threadjaw and the copied smile)

- Lines: few and said; pool pieces are a title, an act and one narrator's line out. The meaning rides on the pictures (two matching rows of dots, a tail unwinding).
- Fits: written to the lint: all ten defaults taken and seated (hints 1, 2, 3 by act; fixed hold at Act 3's safe opening; earlier holds carried; object the rod with its words; no dates; every piece with a way in and out). Shelters are core's `either` of rest, study, fence. Three optional jobs, each with a seen object. Events pay food, shells, a discount or a trade. Foe left open in story and lines. Says nothing counts down, the hatch included. Shorter acts for long fights. A wiki word table in LN2039's shape. The mana button's line written out.
- Faults for the checks: none found on paper. One-face-one-person is foreseen.
- Cost, the dearest: the Ink Map is a new map drawing with gestures of its own and a fixed layout with a hard fight seated under a named parent and shown from the start (core's follow-ups are dealt on entry; the generator seats kinds by weight). Four ending variants. Fine-detail beats no check proves. Three squid to tell apart by silhouette on a phone. "Keep the food" is a potion.

## Shared across drafts

- Seams check: Act 2's opening names the next boss only in draft-1 and draft-codex. Advisory.
- A late scene that takes a friend (Speck, Whisk, Spargo, Tobin): seat it on the last pool day so no pool piece is dealt after it.
- No open ask to gameplay in `run/asks.jsonl`. Late notes: still LN2001 to LN2040 at this append.
- Rough count of quoted lines before each draft's screen list (scratch `count.py`): draft-1 116 lines, 961 words; draft-2 131, 1258; draft-3 168, 1267, with 75 "Picture:" marks; draft-4 220, 2283; draft-codex 102, 980. The counts include each draft's hook and its three told runs.

## Ranking through the lens

1. draft-3. 2. draft-2. 3. draft-codex. 4. draft-4. 5. draft-1.
- None ranked last for another game's world: no such thing found in reading; the drafters' belongs and titles checks were not run again.
- Decisions: counted pictures as frames drawn in code (LN2033, LN2037); read draft-4's two races as a fault though it says no rule fires; filed no ask for an event stop; did not read the other judges.

## Close

- Late notes read again before finishing: 40 rows, LN2001 to LN2040, none new.
- Report written to `run/results/T2/r1/p0/judge-buildable.md`. Its quotes were checked against the drafts; four were corrected (draft-3 picture ways out counted as most of the pool, draft-3 hints 1, 2, 0 by act, draft-codex "The tassel unwinds a little.", draft-2 Old Dregs keeps the reds line whole in the draft).
- No check run, no code changed, no ask filed, nothing committed.
