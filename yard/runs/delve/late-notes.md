# Late notes: delve

Rows the owner or a maintainer added while the run was going, oldest first, written by `pnpm yard note`.
Every brief says: read this file before you start, at each append to your notes file, and before you finish.
Its rows outrank the brief where the two differ, but a row adds work to a round and never narrows it: every finding
is still taken. List every row id in your result as `taken` or `not mine`.

## LN1

- at: 2026-12-08T02:15:59.438Z
- by: owner
- rule: This game is a roguelike in three acts, and it is built through the harness's own stages and tools.
- quote: I want to go ahead and make another roguelike three-act structure using the harness tools that you have.
- mark: instruction, kept
- placed: T0

## LN2

- at: 2026-12-08T02:15:59.438Z
- by: owner
- rule: A turn of this game plays differently from a turn of Slay the Spire; it is not a clone of it under new names.
- quote: This one should play differently from both SCS and the... It shouldn't just be a basic clone
- mark: instruction, kept
- placed: T3

## LN3

- at: 2026-12-08T02:15:59.438Z
- by: owner
- rule: This game's defining mechanic is not Four Dollars' symbols filling the steps of a case: no rule completes a typed list by playing matching cards.
- quote: it shouldn't have the same symbol mechanic as the detective one
- mark: instruction, kept
- placed: T3

## LN4

- at: 2026-12-08T02:15:59.438Z
- by: owner
- rule: The game's theme is a block world of Minecraft's kind: digging, crafting, building and surviving.
- quote: This one is going to be themed around Minecraft.
- mark: instruction, kept
- placed: T1

## LN5

- at: 2026-12-08T02:15:59.438Z
- by: owner
- rule: In Four Dollars, figures idle lightly, react when hit and move when they attack, so a fight feels more alive.
- quote: I'd like better animations for the detective game that I have: some light idle animations and reaction animations for when they're being hit. Make it feel a little bit more alive, and the same for attacking.
- mark: direction, kept
- placed: T0

## LN6

- at: 2026-12-08T02:18:02.181Z
- by: maintainer
- rule: Research was done by hand before this run existed and is on the trunk: docs/yard/delve/research/research.md with its eight reader files and check.md (the gate's three lines are met there). This stage adopts it: read it, do not repeat the reading, and do only what the T1 row still owes (hue, chroma and edge measures for 40 visual references; the parity table if a second reference game is named) plus the gaps research.md section 8 lists.
- mark: instruction, kept
- placed: T1

## LN7

- at: 2026-12-08T02:18:02.469Z
- by: maintainer
- rule: The maintainer's reading of the theme (BRIEF 5.16): the game is an original block world. It takes none of Minecraft's name, creatures, characters, places, textures, interface look or music, and nothing on the list 'Belongs to one game' at the end of docs/yard/delve/research/research.md. Every stage that names, draws or sounds a thing checks it against that list. The title is chosen here; delve is only the working id.
- mark: instruction, kept
- placed: T2

## LN8

- at: 2026-12-08T02:18:02.746Z
- by: maintainer
- rule: From research findings 4, 14 and 15: write the story whole (one villain met early, a recurring cast, a reason for every fight); do not write a colliery story (scrip, a union, a flood: Four Dollars' Act 2 spent them); and give the run its own layer between fights, not the first game's lead board under new words. Say what moving through this world is (down through layers, out from a centre, or three places) and what stays with the player between fights.
- mark: instruction, kept
- placed: T2

## LN9

- at: 2026-12-08T02:18:03.039Z
- by: maintainer
- rule: From research findings 7 and 13: a block world drifts to orange on black, which the owner has named as a fault of earlier work. Take each place's colour from sky, water, fog, stone and glow, print the share of red plus orange and of near-black for every treatment, and fail one led by them. Draw the terrain and item icons in code; generate only what has a face; build no creature from boxes (that is one game's signature) and describe creatures by silhouette, never by cube counts or the words blocky or voxel in a prompt.
- mark: instruction, kept
- placed: T6

## LN10

- at: 2026-12-08T02:18:03.332Z
- by: maintainer
- rule: The maintainer judges the mechanic. Every draft names in one sentence what is scarce in a turn, carries its engine size from docs/yard/delve/research/engine-costs.md, plays a whole example fight turn by turn in text, names three or more growth systems that multiply and one unconditional spike per archetype (BRIEF 5.10), and answers the two copy checks of research.md section 2. One draft must be 'the bench' as the maintainer sketched it, worked out honestly beside at least three drafts that owe nothing to it: no energy; the scarce thing is places on a bench, a row of slots that starts at three and grows over the run; each turn about five cards are drawn and set into free slots in a chosen order, and at Go the row fires left to right; cards change their neighbours by position (the next card fires twice; everything to the right gains a tier); a card's cost is its width in slots; a built thing (a wall with health, a torch that lights hidden intents at night, a furnace that improves the card beside it) stays in its slot for the fight, so every structure is one action fewer each turn; digging a fight's ore seam, the optional objective that always pays, also takes slots and its noise brings arrivals around a turn with a tell; material tiers raised at a forge between fights are the ladder, and the last tier's jump is the spike. Drafts are compared by a small throwaway simulation of each (random, greedy and a searching player over twenty fights), not by argument alone.
- mark: instruction, kept
- placed: T3

## LN11

- at: 2026-12-08T04:14:51.097Z
- by: maintainer
- rule: Round 1's research passed its gate by the session's judgment and failed only at the stage's end, where the push guard read a picture's title (a clock time, 16.11.00.50) as an IP address. The guard is fixed on the trunk. This round has no gap to fill: plan one unit that changes nothing but confirms the lane's tree is as round 1's fixer left it and its tools' tests pass; the integrator commits what the fixer left uncommitted; nobody rewrites a title to please the guard.
- mark: instruction, kept
- placed: T1

## LN12

- at: 2026-12-08T04:24:39.150Z
- by: owner
- rule: The story is decided before anything is built on it: this stage settles the hook, the title and the villain, each draft states its hook in one sentence and is judged on whether the hook's stakes fit the tone and carry the whole run, and no identifier in code or content carries the title or the hook, so changing either later is cheap. The theme stop's page shows the hook, the title and the villain first.
- quote: This is why we want to decide the story in advance because now the $4 theme is baked into everything and I think it's pretty weak.
- mark: instruction, kept
- placed: T2

## LN13

- at: 2026-12-08T04:52:49.515Z
- by: maintainer
- rule: What a story draft holds, since no stage text exists yet, written to docs/yard/delve/story/<your name>.md: (1) the hook in one sentence and in the ten words a player would say to a friend; (2) three titles, each checked against existing games, films and books, and the pick; (3) the villain, met in Act 1, and why each act's boss must fall, in words the player will read before that fight; (4) a recurring cast of about eight, each with a want, a fear and a line, and who introduces whom; (5) the world: three acts as three places or depths, each with its ground colour and its light (not wood, earth and flame), what lives there and why it fights; (6) the run between fights: what moving through this world is, what the home is, what the player carries and can lose, and how it differs from the first game's lead board and from the reference game's map; (7) the spine each act always shows and the pool of pieces around it, written so that any handful reads as intended, with three sample runs told as the player would tell them; (8) the cutscene at each seam and the ending; (9) the screen list against docs/yard/delve/research/parity.md and the reference game's fifteen screens, each marked ours, absent with a reason, or changed; (10) every proper name checked against the 'Belongs to one game' list. The synthesis also writes the winner as data, yard/games/delve/bible/story.ts, in the shape of yard/packages/lint/src/story/types.ts, so the story checks run on it. The drafts are blind and each takes a different frame from research.md section 4.1: draft-1 the warm frame, draft-2 the eerie one, draft-3 the grand one, draft-4 the comic one only if it can be played straight enough to carry a last boss and otherwise the frame it judges strongest, and draft-codex its own choice. The judges rank on the hook first: would the owner repeat it, do its stakes fit the tone, does it carry the whole run.
- mark: instruction, kept
- placed: T2

## LN14

- at: 2026-12-08T06:03:50.715Z
- by: maintainer
- rule: Round 1 is accepted as the base: the hook (somebody buried the sun, and the night will not end until you dig it back up), the title The Buried Sun and the villain Aldous Stowe stand. Its story checks all passed; the round was refused at the stage's end only because the gameplay loop ran past its time budget on the joined trunk, which a harness unit is fixing: change nothing to please that. This round fixes the referee's findings and takes the maintainer's readings of its four open ones. (1) Pip's thread closes on every run: a spine line or an ending panel for the runs that never find him, and the line about the one loss made true. (2) The pin agrees between Act 3's midpoint and the ending. (3) Building has a place: the home is built up over the run (one thing raised there each act that the player chooses and sees stand, the genre's base that grew), and section 13 hands T3 by name the built things of a fight (a wall, a light, a forge) with this world's own names and no flame: a pail of daylight, lampstone. (4) Crafting is more than a smith with a price: the story says what is made from what was dug (edges, lights, props) and leaves the rule to T3, with no typed recipe. (5) The night is one night for the whole run, above; below, each place has its own dark and its own light, and the story names what the dark does in each act so T3 can make light a thing the player spends. (6) The turn's scene stays at Act 1's close; add covered hints in Act 3 before its midpoint so the count holds without the statement. (7) The hook sentence gets one home a page can read, beside the title in game.json, and an ask to the harness for the theme stop's page to show title, hook and villain first.
- mark: instruction, kept
- placed: T2

## LN15

- at: 2026-12-08T09:18:27.877Z
- by: maintainer
- rule: What a style draft is, since no stage text exists yet. The game is The Buried Sun (docs/yard/delve/story/synthesis.md: sections 5.2 and 5.3 give each place's ground, dark and light; there is no flame anywhere, and the sun's own gold is an accent the story needs, never the lead). Each draft is one treatment, worked out whole under art-runs/yard-delve/style/<your name>/ with its document at docs/yard/delve/style/<your name>.md. draft-1 takes research.md 4.2's direction B (a print: deep blue inks on cool paper, bold flat organic creatures) as the myth told in prints; draft-2 takes direction A (a painted tabletop of sea-glass and stone, creatures as painted carved figures); draft-codex takes its own, differing from both in dominant hue and in light. All three stage the run between fights as direction E's cross-section, since the player digs their own tunnels down. A treatment holds: (1) the style paragraph and prompt blocks, written so the image tool returns one look across pictures, with no word that pulls one game's look (never blocky, voxel, cube or pixel in a prompt; creatures by silhouette, none built from boxes); (2) about twenty-five pictures made only through python3 yard/tools/art/codex_image.py (the owner's own login; batch with -j 3 or single gen calls; the three drafts share the tool, so check pgrep before every batch and wait your turn; never codex login or logout, never sr; a usage limit or a missing image tool is reported, not looped on): Wren in idle, attack and hit; Stowe; one enemy for each act in idle, attack and hit; a bystander; four card pictures across the three places; two relics; the intro's well with the splinter; one cutscene panel; (3) terrain, ground, item icons, frames, intent tokens and status chips drawn in code, not generated; (4) three composed screens built by a small script from the pictures and the drawn parts, at 1440x900 and 1024x768: a fight in each act's place with figures standing where a fight stands them, intents as a symbol and a number, a hand of cards with a rarity convention on the frame, and the run's cross-section; one screen of the home; (5) measures for every picture and each composed screen with the art check's own measure (yard/tools/art/check/measure.py): red plus orange, near-black, dominant hue, chroma, edge share in the figure band, printed beside the treatment's own references from docs/yard/delve/research/references/references.json; a treatment led by orange or by near-black fails, and so does one whose figures lose their outline on their ground; (6) one face a person: Wren and Stowe recognisable across their pictures; (7) the pose plan for motion from the start (idle, attack with a contact frame where a weapon is raised, hit, recover, defeat), as the first game learned late; (8) what the treatment costs at the full count of pictures and what the image tool did badly. Open every picture and look at it; a prompt is not evidence. The judges rank by eye first (does it look like its own game and like no existing one; would the owner, who loved vibrancy and disliked busy and orange-on-black, want to play it), then by the measures, then by cost. The synthesis picks one, says what it grafts, writes the style packet docs/yard/delve/style/packet.md, names the art run and the kept style in game.json, and writes the references file the art check needs in the shape of yard/tools/art/check/references/four-dollars.json to docs/yard/delve/style/references.json with an ask to the harness to record it (that folder is the harness's).
- mark: instruction, kept
- placed: T6

## LN16

- at: 2026-12-08T10:30:00.563Z
- by: maintainer
- rule: Round 1's pick stands: the print (draft-1), with the tabletop (draft-2) kept whole as the alternative the theme stop shows beside it. The maintainer's rulings on the referee's readings, for this stage's next round. (1) The world is made of blocks. The owner's theme is a block world, and the packet went too far the other way ('no cell is square', nothing in the look is a block). What belongs to one game is creatures built from boxes, its textures and its interface; a world cut and stacked in blocks is the genre's and is ours to draw. So: the cross-section is a dig grid of blocks in the print's finish (each block a carved, inked face with its material read at a glance: slate, salt, gem-rock, ore veins, lampstone), a dug cell is a block taken out, the home is raised in blocks, a fight's ground and anything built in a fight (a drystone wall, a prop) is stacked blocks, and material tiers read by the block. Creatures and people stay organic single silhouettes. Redraw the cross-section, the home and the three fight grounds this way in code and show them. (2) Each screen holds more than one hue. The Act 1 fight is blue figures on blue ground and the Act 3 fight violet on violet; the owner's word for what he loved was vibrancy, every thing in its own strong colour. A print has eight or nine inks: on any screen the cast takes inks its ground does not, the three places differ from each other in dominant hue (the Fell's night blue; the Salt's cyan and sea-green; the Noon Hall a white noon with gold at the sun and violet only in its shadows), and a warm ink (a rose or madder, the sun's gold) is allowed as an accent as long as no screen is led by red plus orange. Print each composed screen's hue spread beside the first game's accepted screens' and do not ship a screen below it. (3) The composed screens are what the owner judges, so they are measured: busyness in the figure band on each composed fight (the round measured only bare grounds), with the carved ground in place. (4) The fight screens' furniture is a placeholder for a turn that is not designed yet: say so on each screen's caption, draw no energy seal and no End turn as if decided, and leave the row free for T3 (which may want places on a bench). (5) The third treatment was never made (the seat ended before its tool ran). Do not make it now; say on the stop page that two treatments were made and both are cool, and offer the print at two strengths in its place: as picked, and one step further in colour, both as composed screens. (6) Ask T6-poses and the finals stand-in (keep.py) go to the harness as asks; the art check passing a batch it only partly read is a defect: file it with a plant.
- mark: instruction, kept
- placed: T6

## LN17

- at: 2026-12-08T15:18:05.061Z
- by: owner
- rule: The owner, 2026-12-08 (BRIEF 5.18): 'now that you have the harness I want to see how you do on a Minecraft deck builder roguelike.' Reading: this game is the showing of what the harness can do; every stage goes through the harness, and a stage stopped by a gap in the harness is unblocked by fixing the harness, never by doing the stage by hand. The game stays an original block-world game (5.16).
- mark: instruction, kept
- placed: T3

## LN18

- at: 2026-12-08T16:56:44.610Z
- by: maintainer
- rule: Name the style's own references by path in game.json (art.references: docs/yard/delve/style/references.json); write yard/games/delve/style/poses.json from packet section 8 and art-runs/yard-delve/plants.json ({"art.discarded-dull": "style/draft-2/raw"}); copy the picked composed screens into art-runs/yard-delve/style/print/screens/ (the theme stop's page reads them there; include the print at both strengths and the painted-tabletop alternative's screens under their own names); and take round 2's referee F2 to F5 (the Salt and Noon Hall fights over the busy line, the step further, the Salt's hue resting on the card row, Wren's health).
- mark: instruction, kept
- placed: T6

## LN19

- at: 2026-12-08T18:53:46.549Z
- by: maintainer
- rule: T3's five drafts each start from a different scarce thing, so they do not converge on one idea. Each is still a whole mechanic by the stage's own text, with its throwaway simulation, and each may leave its starting point where the working-out shows a better one (say where and why). draft-1: LN10's bench, worked out honestly (slots are scarce; a card's cost is its width; order and neighbours matter; built things stay in slots). draft-2: owes nothing to the bench. What is scarce is the night: a fight has a day and a night inside it, what you do by day decides what you can survive by night, and the turn is not 'spend a pool, end turn'. draft-3: owes nothing to the bench. What is scarce is material: the fight has a face of blocks you cut into, what you uncover is what you can make this turn, and making takes it. draft-4: owes nothing to the bench. What is scarce is ground: a small field of cells between you and what comes, where placed blocks and light decide where it can come from and what your cards reach. draft-codex: your own; avoid all four of those scarce things (slots, the night, material, ground). The judges compare all five on the same fights by their simulations (a random, a greedy and a searching player), on the rows, on what the engine costs to build, and on which is boldest with a real cost; the synthesis may graft. Whatever wins must play unlike the reference deckbuilder's turn and unlike the first game's symbols, and must fit the story's run layer (your own tunnels down, noise billed later) and the kit's jobs at the last fight.
- mark: instruction, kept
- placed: T3

## LN20

- at: 2026-12-08T21:49:34.913Z
- by: maintainer
- rule: The maintainer's judgment of T3 round 1. The base stands: the course (a row of blocks; a card's width is its cost; one Work fires the row left to right; built things keep their block; spikes stand and grow with no top; the seam's face; the noise). It stands on its play, not only on what is cheap to build: a row that fires in order with tiers, doublers and standing things multiplying is a turn a player watches go off, and the reference player can play it, which every later tuning gate needs. Dusk (draft-2) is the named alternative for the theme stop: keep one paragraph on it in the mechanic's document under 'the other way', with what a round on it would owe. The revise round owes these, each measured in the simulation, none argued: (1) The first minute. Act 1 is what the owner plays first and he asked for a game that is not a clone of the reference: the starter deck holds at least one card that changes the card to its right and one thing that stands, so the first fight's first turn already shows the row. Measure it: the share of the Fell's turns a sequenced budget turn could stand in for (the referee's count: 16.5%, the bare starter 18.9%) comes under 8%, and say what moved it. (2) The row grows over the run, as the sketch said and the synthesis lost: measure four, five, six (fork F5's third option) against four, four, five, and props inside a fight; keep growth the player feels between acts unless the measure says it breaks the Fell. (3) A spike's own bill (referee finding 1): the three quiet spikes pay next to nothing and the loud one is a trap. Find the setting between, measured as health lost to what a spike woke beside the lift it gave, in the arms and in the act in order; rings carried to the act's count is the first to try. Keep every spike's upside as it is. (4) The dig's payoff (finding 2): play the forge in the act in order (ore into tiers between fights), then read the dig and the Lode deck again; the first verb of the theme must be a choice a strong player sometimes takes and sometimes refuses, and say the share. (5) Light on the Fell (finding 3): the dark of Act 1 costs something a light answers, so that the searching player lays a light in a real share of the Fell's several-foe fights; no light that nobody would ever lay. (6) Findings 4 to 7 as the referee words them (the open rules, the probes' comparator and unit, the noise module's check, tuning and rules, the colliding words; the story's 'whetstone' becomes the hone). (7) The ladder's last step is a jump, steeper in ratio than the steps before it. (8) Keep the three limits the referee lists only with their job and number stated for A3, and look once more for a cost in place of each. The contract's eight gaps (ask T3-contract) are being built in the harness beside this round as unit X4: write section 6 so that a builder of X4 can read exactly what each of the eight is, with the smallest signature that serves this mechanic and would serve another game's.
- mark: instruction, kept
- placed: T3

## LN21

- at: 2026-12-08T22:16:35.168Z
- by: owner
- rule: The owner, 2026-12-08 (BRIEF 5.20): "continue until both games are finished". Reading: no stop waits for him. Each stop still writes its page and leaves a build to play; the maintainer leaves the stop with `pnpm yard go` and reports it. Choices that waited on him (title, hook, villain, the mechanic, the style's strength) are the maintainer's, reported and reversible; every stop page still names the alternative and how to overrule.
- mark: instruction, kept
- placed: T8

## LN22

- at: 2026-12-08T22:44:49.525Z
- by: maintainer
- rule: The image tool runs on the owner's plan, recorded as ending 2026-12-12 (BRIEF section 6). Paint ahead: G1 paints the whole recurring cast and every boss, not only a pilot; G3 paints every key the rough acts name for all three acts (the acts stage writes every enemy and encounter of all three acts), not Act 1's alone, so the finish stage's batch is what changed after tuning and nothing else. One batch at a time through the art tool, three at once inside a batch. If the date passes with keys unpainted, the stage reports the list and the game carries stand-ins in the packet's palette until the owner renews the plan: it does not stop.
- mark: instruction, kept
- placed: G3

## LN23

- at: 2026-12-08T23:37:04.721Z
- by: maintainer
- rule: The maintainer's judgment of T3 round 2: the course passes, and the referee's findings go on as forks that T4 builds as switches and T5 settles on the real module, each with its measure written before anything is measured. (1) The Fell's turn (finding 1; the owner plays the Fell first). Arms: the Fell's course at four blocks or five; the first hand dealing none, one or two built things; a flat wall keeping its block, leaving, or open to be laid over. Measure, for the searching player on the Fell's fights under one leaf: the share of turns where the chosen order beats an order taken at random by 5 health (higher is better, and not below round 1's 44.8%), with the share of turns a sequenced budget turn could stand in for, a flat wall not counted as standing, under 8%, and the mean of free blocks at a turn's start reported beside both. (2) Light on the Fell (finding 2; the story's house line is Keep a light by you). T4 writes at least two bolder arms of its own beside round 2's rule (the light not costing a course block on the Fell is one to try; lit foes taking more from the row is another). Measure: health lost a several-foe fight with the light laid, against never laid and against a Brace in its slot (lower with the light is better in both controls), for a player that does not lay a wall and a light on one turn. (3) A spike's bill (finding 3; P1 asks for a steep cost of its own, and the owner's rows say never to lower the spike). Arms: one setting between one and two noise a Work, and one cost of another kind that T4 names; Struck Lode measured against a truly silent arm. Measure: health lost to arrivals an act with the spike, less the same with a Pick in its place (above zero is the bill being real), beside acts cleared, which must not fall. (4) Finding 4: read sections 6.1, 6.4, 16.1 and 16.2 of the mechanic's document against the contract as built (docs/yard/harness/X4-contract.md on the trunk) and use its names; a thing the document leans on that the contract lacks (a module's act between fights for the forge, a count of a card's tier for the chassis's operations, a told arrival) is an ask to the harness with the promise it blocks, never a way round. (5) Finding 5's words are corrected in the document as the module is built. The referee's ten readings stand as read unless a fork above reopens one; reading 9 (the course, with Dusk named as the other way) is the maintainer's and goes on the theme stop's page.
- mark: instruction, kept
- placed: T4

## LN24

- at: 2026-12-09T02:52:25.868Z
- by: maintainer
- rule: The contract is on the trunk (docs/yard/harness/X4-contract.md; yard/notes/harness-X4.md is this stage step by step; yard/notes/harness-X4-check.md is its independent check). The check wrote a rough first cut of the course and the noise against the contract, in yard/notes/x4-check-tools/: read it as one reader's attempt, not as the module; the mechanic's document is the specification. A harness unit is closing, now and beside this stage, what the check found the contract cannot say yet: a module's value at the search's leaf (until it lands the searching player never digs), a module's action between fights (the forge), the text of a card a module fires, and a fight screen free of the first game's energy, Drunk, spend limit and steps, with the small verbs (an operation that speaks to a module without a hit, hesitate, an arrival's weight, module data on content definitions, a starting tier, a module's words for its events). Build the modules, the pack and the examples on the contract as it stands; where a promise needs one of those, write the module's side to the shape harness-X4-check.md gives as the smallest change, mark the promise's example as waiting on it by name, and do not work round it by hand: the gate is read again when the unit lands. The forks file names for each dig fork that it reads nothing until the leaf value lands.
- mark: instruction, kept
- placed: T4

## LN25

- at: 2026-12-09T04:59:30.766Z
- by: maintainer
- rule: The game's client keeps the template's two reader hooks: Engine.marks (each fight, each card played, each fight's end) and Engine.opening (the fight a run begins in, which no step opens). pnpm yard runs tables the game's fights from them; a client that drops either has its runs counted with fights missing. If the game's fight says its plays through events the chassis does not write (a module's own), the client's marks names those plays too.
- mark: instruction, kept
- placed: T7

## LN26

- at: 2026-12-09T06:35:20.906Z
- by: maintainer
- rule: X4b is on the trunk since 2408503d (Mechanic.value, hub, cardText, enemyOp, hesitate, Arrival.hp, starterTier, tell, unused screen parts): T4 is not done while mechanics/x4b.ts holds a stand-in, so each stand-in is wired to the contract's real member as docs/yard/harness/X4-contract.md and 'A game's T4' in yard/notes/harness-X4.md say, each example that WAITS names becomes a real example, fork dig-price's waiting chunk files are deleted, and the forks' waits lines are read again; yard/notes/x4b-check-tools/cut is a worked port to read, never to copy as the game.
- mark: instruction, kept
- placed: T4

## LN27

- at: 2026-12-09T09:35:00.566Z
- by: maintainer
- rule: T5 round 2 has one piece of work of its own and the rest of round 1's open list is routed, so do not reopen it: (1) THIS ROUND'S WORK is the Fell's first minute, the promise play broke (triage.md, promises 1): with the closed picks the fork runner reads fell-turn (a) 17.9% (order beats a random order) and (b) 17.5% (a budget turn could replace it), against the plan's at least 44.8% and under 8%; the slice the owner plays first is built from this pack, and a first fight where the row's order does not matter is the course played as a hand of costs; fix it in the probe pack, at the starter deck and the Fell's first foes and never at the measure: the starter holds cards that read where they stand (what lies to their left or right, the block's place, what fell earlier in the same Work), and the first foes ask for an order (a front foe that must fall before the one behind can be reached, a wall wanted before a hit lands); measure it with the fork's own runner on 20 dev seeds under the worker lock, before and after, and report (a), (b), the Fell's fights won and health lost; reach the plan's two lines or say what the best reached was and what stands in the way; closed forks stay closed unless the change moves one past the job's interval, and then say so; (2) also this round's: a lead's text repeats its title on the board; (3) ROUTED, not this round's: asks T4-won-fight, T4-mend-enemy, T4-tier-word and T5-contract-members are harness unit X4c's, in flight on branch yard-x4c and merged into the lane at the gate; T5-client-forge is T7's; T5-wiki-hint is W1's; the forks' numbers on the fixed tree and spike-bill's run-in-order population are A2's; O1, O3, O4, O5, O6 are A3's and A6's; O2 is A2's; O7 is W1's; the run layer of the game's own is A1's. List a routed item in your report's left, not its open, unless you found something new about it.
- mark: instruction, kept
- placed: T5

## LN28

- at: 2026-12-09T09:35:00.914Z
- by: maintainer
- rule: A1 builds the run layer the story decided and the probes played without: the player's own tunnels down through one layer an act, the Hanging House as home, food and ore between fights, noise billed later as one count an act; T5's six players all met the first game's board in its place (days, leads, cases, a must-follow day), and T5's fixer only made that board's words stop lying; what A1 keeps from T5: the forge reachable after every fight won, the ore shown on the run line, a card's width in its words, a hit's flags worded where the intent is read; gold has no use yet (350 to 550 unspent a run): give it one or remove it.
- mark: instruction, kept
- placed: A1

## LN29

- at: 2026-12-09T09:35:01.266Z
- by: maintainer
- rule: A2 reads three things T5 left to it before the tuning gates lean on the reference player: (1) the reference player cleared 0 of 20 Fell acts with the starter and a Pick where the model players cleared Act 1 in 10 of 10 runs, its row is within 5 health of a four-times-wider beam in only 63.5% of Hall turns, and nothing lets it hold ore back between fights (the run policy takes the first hub act): close that gap or the bands are tuned to a weak player; (2) the forks' numbers were read before T5's nine fixes (the light shies more often, the forge no longer offers a raise that changes nothing): re-read every closed fork on the fixed tree and say if one moved past its interval; (3) spike-bill stays open as the variant ring-and-a-half and is settled on the run in order over all three acts, each spike against a Pick, by health lost and Works added to arrivals per run and acts cleared.
- mark: instruction, kept
- placed: A2

## LN30

- at: 2026-12-09T09:35:01.621Z
- by: maintainer
- rule: A3's pool answers what T5's players found in play, each with its measure: arrivals outgrow long fights once the act's count passes about 10 (one arrives every Work; Hall fights ran 10 and 13 turns and ended only when the roll skipped; the two boss fights ran on after the boss fell); the Hall's first turn can be unanswerable (the glare hides every intent: 47 hidden damage on turn 1); the Fell costs a strong player nothing (two runs left Act 1 at 70 of 70); night things are not marked, so the Pail and the shy silently do nothing to other foes; the Hall's dig is right in only 4 to 5% of the best policy's turns, so the top tier rarely lands in a run; the Fell's first minute keeps T5 round 2's lines (order beats a random order in at least 44.8% of turns, a budget turn could replace under 8%) as a measure the pool must not lose.
- mark: instruction, kept
- placed: A3

## LN31

- at: 2026-12-09T09:35:42.827Z
- by: maintainer
- rule: T7 reads three things the stages before it left: (1) delve's style stage ran before the one packet format, so its packet is docs/yard/delve/style/packet.md and no packet-print.md exists: write docs/yard/delve/style/packet-print.md in the format of yard/tools/art/packets.ts from packet.md's words (the catalog finds it by art.style), keep packet.md as the record, and prove the art tool reads it; (2) the open asks to graphics are this stage's: T3-course-screen and T3-course-screen-r2 (the course on the fight screen), T4-fold-client where harness unit X4c has not already closed it, and T5-client-forge (the forge on the reward screen, the ore on the run line, a game with no days off, a raise's next face, a hit's flags as a mark on the intent); answer each with pnpm yard ask; (3) the encounter the slice opens on is one where the row's order decides the turn (T5 round 2 measures the Fell's first minute; its report names the hand and the foes), and a first-timer's surprises from T5 are the slice's checklist: a card's width is seen on its face, a hit that passes or batters walls or leaves rime says so on the intent, several cards are laid by gesture and then one Work, a refused row says why, and nothing on screen uses the first game's words.
- mark: instruction, kept
- placed: T7

## LN32

- at: 2026-12-09T11:07:48.535Z
- by: maintainer
- rule: T5 round 3 is the stage's last round of work and takes round 2's open list in this order: (1) the Fell is a walkover with the new starter (100% of fights won, 8.2 health a fight, some fights won on turn 1) and the build the owner plays first is the Fell on Hard, so size the Fell's foes now and not at A3: start from round 2's own probe (about 1.5 times health and 1.3 times hits read 46.5% and 2.1%, 97% won, 20.9 health a fight), hold the first minute's two lines (at least 44.8%, under 8%) on the fork's runner on 20 dev seeds under the worker lock, no first fight won on turn 1 by the reference player, and the Fell's boss a fight a careless row loses; report before and after; (2) a fight that never ends once built things fill the course (screen S1, the Salt with four spikes added) is fixed at its cause in the module with a test: a full course always leaves a way to end the fight or to clear a block; (3) the words: one word for Guard on every screen of this game (a game word in core Words, the first game's text unchanged), Hard's Rubble named and explained where it is first seen, the pieces of the morning by their names and not flag ids, a row naming a card not in the hand answered in the module's words; (4) the text game shows the forecast of the row as laid, from mechanics/course/forecast.ts, and a Work's lines name the card and its block; lookers read the new first minute as a first-timer (Wolves at the Fold with the bare starter) and say whether the order the fight asks for can be seen before it is paid for. In the result, open holds only a defect this stage could have fixed and did not; anything that is a later stage's by LN27 to LN31 goes in left.
- mark: instruction, kept
- placed: T5

## LN33

- at: 2026-12-09T11:26:22.603Z
- by: maintainer
- rule: The trunk now gates a shell game's intro (harness unit HE, on the trunk since b867ab76): the client declares it in client/intro.ts (the lines, and who the player is and what they are doing as a newcomer should say them), the shell draws it over a new run, and screen.intro-read fails a game that kept the template's intro; write this game's from the story's first scene when the slice is built, and read harness/stages/G4.wire.md for what the declaration holds. Two more checks read every page from now on: the smallest drawn text at each size (screen.text-size) and what lies over the cards in reach (screen.hand-veiled).
- mark: instruction, kept
- placed: T7

## LN34

- at: 2026-12-09T11:59:24.863Z
- by: owner
- rule: Every string a player of this game reads is held to docs/yard/harness/WORDS.md (the owner on the first game's opening line, 2026-12-09, BRIEF 5.21): a person would say it aloud in that moment; a newcomer who has seen only what the game has shown understands it; no line exists to carry a fact for the plan or to pass a check; whole plain sentences, never a run of clipped fragments each ending on a turn; far fewer words, the picture and the board first; the screen is budgeted, never the sentence; nothing from the workshop (a build's state, a stage's name, a rule number, an id) reaches the player; and no page or step with one choice stands before the game. The story stage's lines in the bible (the hook as shown, each person's voice lines, the seams' panels, the hints) were written before this rule and are rewritten to it by the stage that first puts each on a screen, judged by a reader who has not seen the game's documents and is shown the line with only what a player has seen before it.
- quote: my guy these words are absolutely insane and you added a whole bunch of claudeslop text as well. Excess "unmeasured" a whole selection screen at the beginning
- mark: instruction, kept
- placed: T7, A1, A4, F1, W1

## LN35

- at: 2026-12-09T12:19:39.104Z
- by: maintainer
- rule: T5's last look round (round 4) ends the stage, so it leaves nothing in open that this lane cannot fix: (1) lookers read every string the text game shows in the first act against docs/yard/harness/WORDS.md (LN34) as a newcomer would: the foes' and cards' names and words, the leads' text, the forecast's lines, the reward and forge lines: a line nobody would say, a term used before it is shown, a rule number or id, or a line the screen does not need is a finding with the words a person would use; the first-timer plays Wolves at the Fold through the Great Tor on Hard using the forecast and says whether the sized Fell is a fight worth playing or a chore; (2) the fixer fixes what is this lane's (delve's content, its modules, its words), and round 3's three open items are routed now: the stage line that says the last of them are in while an arrival is told, the status line that names a foe twice, and the first game's furniture on the text screen are the chassis's text, shared with the first game's pinned record: file one ask to the harness lane for the three with pnpm yard ask and list them in left; (3) open holds only a defect in this lane's own paths that the round did not fix, and a defect in another lane's paths is always an ask and goes in left.
- mark: instruction, kept
- placed: T5

## LN36

- at: 2026-12-09T15:51:58.163Z
- by: maintainer
- rule: From harness X4c (yard/notes/harness-X4c.md, harness-X4c-check.md): (1) the forge's offer names the card bare ('Forge Mattock #3 to salt-iron' for a bluesilver Mattock): name it with core cardOnScreen. (2) Delve's text still cites '(rule course.width)' in canPlay: no rule ids in player text (WORDS.md rule 7). (3) The won-fight fork's second arm (what the noise told still comes in when the room is cleared) can now be wired through Mechanic.cleared: the four steps and the job chunk are in harness-X4c.md item 3. On a scratch copy it cut digs on the winning turn from 9.2% to 1.3% and every room still ended; A2 measures it on the whole run and decides, since free digs on the winning turn are a dominant line as the fork stands.
- mark: instruction, kept
- placed: A1

## LN37

- at: 2026-12-09T20:13:44.135Z
- by: maintainer
- rule: From harness unit HG, now on the trunk (yard/notes/harness-HG.md, 'what delve's lanes must change'; yard/notes/harness-HG-check.md): the graphics lane takes these when it next takes the trunk. (1) games/delve/client/facts.tsx states figures(o): each figure's statuses and its intent's parts by the glyphs the table draws, or unread; until then the gate screen.truth compares delve's controls and not its figures. (2) words.block = { word: 'Guard', line } and the shell's own plate shield, in place of delve's GuardShield. (3) The hidden intent goes back to the shell's unread stamp, which now draws the game's unread glyph. (4) pnpm gfx now runs the client's own tests and their typecheck, and its plants a game cannot show are carried by the fixture; pnpm gfx:input plays listed seeds. (5) The hand at eight blocks and ten cards at 1024x768 fails screen.hand-veiled: the layout is delve's. (6) After the lane takes a trunk whose facts module changed, the lane's facts are stale and every screen gate reads 'examined 0': run pnpm gfx --game delve in the lane before the gate reads them (a harness defect a follow-up unit is mending).
- mark: instruction, kept
- placed: T7

## LN38

- at: 2026-12-09T20:13:44.409Z
- by: maintainer
- rule: From harness unit HG (yard/notes/harness-HG.md): the gameplay lane, in delve's modules: the course's endTurn states the contract's forecast member (EndTurnPayloads.forecast; builder B's report gives the code) in place of its plain function; port.ts emitAbout passes its About as emitMech's sixth argument; the noise module states coming (told plus owed); content words state hesitates: 'loses its next move'; no rule reads limits.panelWords any more (WORDS.md: a screen has a budget, a sentence does not). The variants' titles 'As decided' and 'Ring and a half' are workshop words a player can reach at stops 2 and 3 (ask T7-variant-titles); and Set a Prop is offered on the Fell against synthesis 13.6 (ask T7-prop-on-fell).
- mark: instruction, kept
- placed: A1

## LN39

- at: 2026-12-10T00:05:20.665Z
- by: maintainer
- rule: From harness unit HH, now on the trunk (yard/notes/harness-HH.md and harness-HH-check.md, 'what delve's lanes must change'): the graphics lane, once the lane holds the trunk. (1) With motion off a turn's replay is now brisker (the maintainer's ruling on ask T7-off-pace): client/beats.tsx mechBeats holds { beat: 'hold', ms: at.level === 'off' ? 0 : HOLD.strike }, and in client/test/beats.test.tsx, at OFF a blow's and a bite's 'at' is at least their attack's; until then two of the client's tests are red and the stage's end refuses. (2) client/fight.tsx's own useGlide after a walk can go (the shell's stage now waits for a figure on its way). (3) The gate now remakes records that are not of the lane's tree by itself (yard check --record): LN37's item 6 no longer applies. (4) The shell's card text now fills its face and the keyline follows a walk: look at the hand and a blow again at 1024 and 1440 before measuring the band.
- mark: instruction, kept
- placed: T7

## LN40

- at: 2026-12-10T00:05:20.954Z
- by: maintainer
- rule: From harness unit HH (yard/notes/harness-HH.md): the gameplay lane, in delve's content and modules: content words state health 'health', foeNumbers 'twins', notesOnIntent true and storyStarts (when its story first speaks); the course module states standing (what is built on the course) so the chassis's 'Exhausted' count is not said of it; the game needs ending panels, since its end screen is one line. The r4 slice's asks to gameplay are open and placed here: T7-lamp-words, T7-spike-words, T7-sleep-words, T7-dig-words, T7-lamp-place (read each in runs/delve/asks.jsonl).
- mark: instruction, kept
- placed: A1

## LN41

- at: 2026-12-10T00:05:21.247Z
- by: maintainer
- rule: From harness unit HH: the cold read of a game's words now reads the game's voice page, docs/yard/delve/words/VOICE.md, section '## Period and trade' (the words of the game's own world that a person in it would say: readers are told them, and a period or trade word in a person's mouth or in a name is no fault; on a button, label, note or tooltip it fails by rule). Delve has no voice page: write it (docs/yard/harness/WORDS.md, 'A game's voice'), keeping the game's own button words off the list, then run node harness/readers/stage.ts --game delve --question words. Until then delve's cold read tells its readers the game states no period.
- mark: instruction, kept
- placed: A4

## LN42

- at: 2026-12-10T01:42:56.599Z
- by: maintainer
- rule: The owner played the T7 slice himself on 2026-12-10 (the snapshot of lane head 2e351b61, Hard, mouse, 1728x923): four recorded runs in yard/playtests/runlogs (r-ff54ee30, r-533aafbe, r-dc17964d, r-23b58354; read them with pnpm sim:runlog). Run 1 lost at the Great Tor (Act 1's boss) after 21 minutes and 16 Works; run 2 lost at Watch on the Shelf in Act 2 (26 minutes); run 3 reached Act 3 and lost at Two Cage-Tenders (33 minutes, 58 Works); run 4 was in Act 2's boss when read. He never pressed Undo in 1,240 actions, lifted a laid card about once for every three lays, and hovered a block's tooltip more than any card's (875 times), then Swing Through, Pick, Drive Home, Mattock and Read the Grain. These are a strong human's first runs on Hard: read them before the reference player is judged (BRIEF 5.10 and 5.12: tune on Hard against the best play; a self-evaluation must find what a strong human finds). The lookers' reading that the Fell on Hard is a walkover is a careful later-run reading; his first run died at its boss. A3 reads them too, for sizing: where each run ended, how long a Work takes a person, and that Undo went unused.
- mark: instruction, kept
- placed: A2

## LN43

- at: 2026-12-10T02:17:10.157Z
- by: owner
- rule: The owner, after four runs of the T7 slice on Hard (BRIEF 5.23, 2026-12-10). The intro stays. Act 1's curve on Hard is right as it stands: a blind first run loses and a player who knows the game walks through it, so no stage hardens Act 1 for the expert (A3: the lookers' 'the Fell is a walkover' is not a finding to fix). A fight needs no Undo button while a laid card can be lifted until the row is committed: its going unused is not a defect. Hidden enemy intent annoyed him and he allows it may be the point: it is kept and judged (A2, A3): how much of each fight is hidden, what lifting it costs the player, and whether the player can see that he has the means; hiding that has no answer the player chooses is cut back. He wants the balance read reported to him.
- quote: Intro is fine. [...] I think Act One being a pushover when you know what you're doing. The first, I literally jumped right in so I did not know what I was doing. I kind of got my shit kicked in, which is as it should be. I think the balance there, at least, is fine. As long as you can undo that turn, I think not needing an undo button is fine because of clicking it: being able to click something and pull it back up until you commit. I'm curious to see what you find from the balance. [...] Blocking out enemy intent is really annoying. Maybe that's kind of the point.
- mark: instruction, kept
- placed: A2

## LN44

- at: 2026-12-10T02:56:44.197Z
- by: owner
- rule: The owner after five runs of the slice (BRIEF 5.24, 2026-12-10). The pool gives the player more than one way to break the game, and each way has to be arranged. Drive Home (it grows with what fired before it) reaches its height with any cards before it: it stays strong and stops being free: its count comes from something the player must build or choose (a kind of card, things standing on the course, a tier, turns invested), never from any card laid before it. At least two more routes are raised to stand beside it and Temper, each needing different partners, so two strong decks do not look alike. A scaler is proved with its partners and fails if it clears the growth line with filler alone. The harness is being given the measure for this (routes, what each needs, one route's share of the strongest player's wins): use it, and until it lands measure by hand with the lab.
- quote: The drive home, the card that scales off of how many actions happen before it, is really good. There are two ways of mega scaling: Temper and that guy, and that guy just kind of scales by itself. This feels a little bit like it's solved. [...] You want the player to feel like they're breaking the game a little bit but you want them to have more than one way of doing that. And you don't want something where it's just "use it by itself" or like the card that gets more powerful when you just place it at the end. [...] It just kind of happens. You just put it at the end. That's all the strategic decision-making and then press this button to kick ass.
- mark: instruction, kept
- placed: A3

## LN45

- at: 2026-12-10T02:56:44.536Z
- by: owner
- rule: The owner (BRIEF 5.24). (1) The last boss acts: every turn of his changes something the player must answer. His examples are directions, not the design: ranks of the Household called down in front of him that the row has to cut through before it reaches him; the buried sun as the fight's clock or weapon. (2) The first turn: measure how often a fight hits on turn 1 against an opening hand with no defence and what it costs; answer it in the opening hand (the module's init after the first shuffle) or in the fights' first moves, whichever the measure favours, without making Act 1 harder for one who knows the game. (3) A harder fight pays more than a plain one, and the pay is the reason to choose it.
- quote: if you don't get defense, that's in your first turn and they're attacking the first turn. That's really rough mostly because it can take a couple of turns to get your scaling all set up. [...] The final boss just kind of sits around and does nothing. I feel like if he summoned a fuck ton of dudes, that would be kind of cool: summon a bunch of dudes in front of him and force you to chomp through them, or something with the sun. [...] It's cool that you have some fights that are harder than others but does that give you any reward? Because generally if you're fighting tougher enemies, you get something for it.
- mark: instruction, kept
- placed: A4

## LN46

- at: 2026-12-10T02:56:44.854Z
- by: owner
- rule: The owner (BRIEF 5.24). The run layer is the game's own (LN28) and reads at a glance as what it is: Wren digging down, three ways on, the rock to either side shut. The harder way is marked as harder and shows what it pays before it is chosen. No page with one choice (WORDS.md rule 8): the boss's day goes straight to its fight with its own opening.
- quote: this can use a visual pass, like the fact that you can only select from the three options. I don't know what the hard fight is. [...] You can just pick from one of the three. Show that the side walls are all blocked off and make it visually obvious, kind of, what you're doing.
- mark: instruction, kept
- placed: A1

## LN47

- at: 2026-12-10T02:56:45.154Z
- by: owner
- rule: The owner (BRIEF 5.24). The intro becomes two or three pictured screens with few words (the text intro's four paragraphs told by pictures: the well filled with light, Stowe climbing out and the village going down, Wren digging with the splinter), and each act's end gets a picture. Paint them with the cast in this stage, before 2026-12-12 while the image plan lasts (LN22), with the run page's pictures: the three ways down, the shut walls, the mark of the harder way. No painted words.
- quote: Give me an actual intro, a little bit of story (or maybe not story), or a couple of screens for cutscenes. [...] this can use a visual pass [...] Show that the side walls are all blocked off and make it visually obvious, kind of, what you're doing.
- mark: instruction, kept
- placed: G1

## LN48

- at: 2026-12-10T03:00:05.774Z
- by: owner
- rule: The owner after playing the slice (BRIEF 5.25, 2026-12-10): the mechanic stands; the theme and the look are redone. The game is the block-world sandbox itself: gather, mine, craft, build, last the night, go deeper for better ore; the tale of a buried sun goes or shrinks to a line (with 5.24: an intro of two or three pictured screens, little story). The figures and the world are voxel-built (models of cubes rendered to pictures, not painted). LN9's rule against any creature built from boxes and against the words blocky and voxel is withdrawn: a voxel look is a kind of game. LN7's line stays: nothing that is Minecraft's own (its name, creatures, characters, textures, interface look, music, its own place and item names): the game's creatures, names and blocks are its own. The style stage shows the asked step (voxel figures) and one beyond (the whole screen voxel-built). Placed at the story stage; the style stage, the mechanic's stages (names and the starter only: the rules stand, with LN44's scaling) and the slice read it when they go round again.
- quote: Also I kind of thought this would be more like Minecraft. Maybe we should have the characters look like the visual voxel style. I don't know what the best way to do that would be. You have to render them in Blender or something. It's like a decent roguelike. I just expected more Minecraft reference and less like, "Oh you're underground and chasing down the sun."
- mark: instruction, kept
- placed: T6

## LN49

- at: 2026-12-10T03:33:36.682Z
- by: maintainer
- rule: From harness unit HI, now on the trunk (yard/notes/harness-HI.md): the graphics lane names its screens tool in the game's manifest ("screens": "yard/games/delve/art/screens.ts" in game.json's art block) so a gate remakes the composed screens itself; client/beats.tsx HOLD.lastFall can go, since the shell's cut now waits for every falling figure. Open items now carry two fields, ask (filed asks' ids) and band (a band check's id). Four shell asks stay open for a later harness unit: T7-tip-on-open, T7-rest-walk, T7-wide-card-words, T7-names-card-size.
- mark: instruction, kept
- placed: T7

## LN50

- at: 2026-12-10T06:14:51.099Z
- by: maintainer
- rule: When the mechanic stage follows the owner's send-back, it keeps its rules, gives its cards and terms the new world's names, and changes the starter's scaler as LN44 asks.
- mark: instruction, kept
- placed: T3

## LN51

- at: 2026-12-10T06:27:46.322Z
- by: maintainer
- rule: The balance read (yard/notes/delve-balance/READ.md, its check beside it) measured the starter's scaler on the owner's five Hard runs and on 200-seed pools: it dealt about 70% of his damage with overkill counted (44 to 63% of the health taken off foes), its damage grows with the square of the row's length for being laid last, and the engine's best player wins about 64% of Hard runs taking no card, with no drafted card lifting it. The read's change 1 is one option, not a decision: the stage decides, and shows at least two drafted decks that beat the bare starter for the best player.
- mark: instruction, kept
- placed: T3,A3

## LN52

- at: 2026-12-10T06:27:46.644Z
- by: maintainer
- rule: The balance read measured the first Work: 60% of the health the owner lost came on a fight's first Work, half of it with a wall standing. A first hand that holds the deck's built things from the second act on lifts the best player's Hard wins by about 12 points and leaves Act 1's curve as he approved it; if the stage takes it, Hard is tuned again after it.
- mark: instruction, kept
- placed: T3,A2

## LN53

- at: 2026-12-10T06:27:46.968Z
- by: maintainer
- rule: The balance read measured hidden intent: a foe that cycles always opens with its first move, the screen never shows a foe's order of moves, every point the owner lost in the last act came from foes whose intent was hidden (189 of 249 on a first turn), and a light was laid in at most 1.2% of those fights by any player and twice in 40 Works by him. The dark needs an answer a player can see and would use: the read's change 3 and its check's correction are the evidence.
- mark: instruction, kept
- placed: T3,A1

## LN54

- at: 2026-12-10T06:27:47.286Z
- by: maintainer
- rule: The balance read measured the last boss: every run reaches him holding the whole kit, so none of his moves is ever live; he dealt 0 in both of the owner's wins and under 3 health to the best player. The owner's own ideas for him are LN45; the read's change 4 (one piece of the kit given up, chosen by the player) is a second option.
- mark: instruction, kept
- placed: A4

## LN55

- at: 2026-12-10T06:27:47.632Z
- by: maintainer
- rule: A fight can run for ever: walls that mend and standing spikes hold five of six blocks while a larger arrival comes in every Work (yard/notes/delve-balance/players.md, 'A fight that never ends': Hard, seed 1000927, fight 10; 5 of 500 runs drafting the owner's picks). Every fight ends: fix the cause, with a regression test from that seed, and say what the fix does to noise as a price for spike decks (the read's check: a cap of four arrivals is passed in 8% of such fights).
- mark: instruction, kept
- placed: A1

## LN56

- at: 2026-12-10T06:27:47.947Z
- by: maintainer
- rule: The balance read's standing: on the build the owner played, none of the eight shipped players wins on Hard (0 of 500 each) while he won 2 of 5 and a wider search that digs every seam and raises the scaler first wins about 64%; the tuning target is measured against a player that can find his line, never against the shipped expert as it stands (yard/notes/delve-balance/READ.md section 3).
- mark: instruction, kept
- placed: A2

## LN57

- at: 2026-12-10T07:34:29.922Z
- by: maintainer
- rule: The mechanic module states what each card it fires grows with (the contract's scales member, docs/yard/harness/X4-contract.md 'What HJ added'), so the routes measure can read the pool and mechanic.scales passes: the card laid last reads the fires before it in the Work, the vein card the ore dug, the toppling card the health of the walls to its left, each standing spike the turns. yard/notes/harness-HJ-a/delve-scales.ts is the measure's stand-in and missed the toppling card.
- mark: instruction, kept
- placed: T4

## LN58

- at: 2026-12-10T07:34:31.828Z
- by: maintainer
- rule: The routes measure (pnpm discover:routes; yard/notes/harness-HJ.md) reads every card at the starter's tier, so it cannot see the owner's own case, one copy of the starter's scaler raised at the forge. Until the lab reads a card at the tier a run reaches, the pool stage shows that case by whole runs of a player strong enough to win (yard/notes/delve-balance/READ.md section 3 says which player and how): the scaler's share of damage, and two drafted decks that beat the bare starter. Cutting the scaler's size until three copies read under the line is not an answer.
- mark: instruction, kept
- placed: A3

## LN59

- at: 2026-12-10T07:34:32.800Z
- by: maintainer
- rule: Act 3 is read on people's runs as well as the sim's: the owner's five Hard runs are in the session's worktree under yard/playtests/runlogs (untracked), read with YARD_HUMAN_RUNS; no shipped sim player reaches Act 3 on this game.
- mark: instruction, kept
- placed: A2

## LN60

- at: 2026-12-10T07:59:43.628Z
- by: maintainer
- rule: For this round's draft by the other model family only: its codex run shared its scratch files (codex-events.jsonl, codex-last.md, codex-exit.txt, codex-stderr.log, codex-start.txt in the session scratchpad) with another game's codex draft that started two minutes earlier and ended at 01:58 local. An exit file or a last message seen around then was the other run's. Take the run as ended only by its own process id and its own thread's turn.completed; read only its own thread's lines, or its own session rollout; a draft that speaks of another game is not filed. Scratch files carry the prefix delve-T6-r4- from here on.
- mark: instruction, kept
- placed: T6

## LN61

- at: 2026-12-10T09:58:26.713Z
- by: maintainer
- rule: T6 round 4's gate failed on one fault only, and it was the maintainer's: the stage's measuring job was recorded as launched while its launcher shell was still open, so the stage end counted that shell as a process the stage left running. Nothing in the packet answers it. Round 5's work is the seven findings of round 4's referee (run/results/T6/r4/p0/referee.md, 'Findings for a fixer'), and nothing else changes. Start no process that outlives your seat, and run the gate's check with --runs set to your scratch folder so no verdict file is left in the lane.
- mark: instruction, kept
- placed: T6

## LN62

- at: 2026-12-10T12:26:55.784Z
- by: maintainer
- rule: Round 4's work is the five findings of round 3's referee (run/results/T3/r3/p0/referee.md, 'Findings for a fixer'), worst first, and nothing else changes: above all finding 1, where the starter's scaler must read under the line among filler and over it with a partner by pnpm discover:routes run under the rule and printed in the document, with more than one arranged route (the owner on Drive Home, LN44: 'It just kind of happens').
- mark: instruction, kept
- placed: T3

## LN63

- at: 2026-12-10T17:01:00.248Z
- by: maintainer
- rule: Drive Home's reading by pnpm discover:routes holds at every one of the tool's seeds 1 to 12 on the written pool and not at its first draw alone (run/results/T3/r4/p0/referee.md finding 1), and the second and third arranged routes of LN44 are built here.
- mark: instruction, kept
- placed: A3

## LN64

- at: 2026-12-10T17:01:00.770Z
- by: maintainer
- rule: The reference player's leaf is built with the mend and the term the mechanic document's 16.1 lists, the document's three overstated sentences are corrected as run/results/T3/r4/p0/referee.md finding 5 lists them, and no other reading of round 4 is reopened.
- mark: instruction, kept
- placed: T4

## LN65

- at: 2026-12-10T17:01:01.319Z
- by: maintainer
- rule: The first minute's order line is read again on confirm seeds 100 to 299 with the leaf as T4 built it and, where it is under LN30's line, the first foes ask for an order; and the Ice Cave is sized on dev seeds and confirmed on seeds not used to find it (run/results/T3/r4/p0/referee.md findings 3 and 4).
- mark: instruction, kept
- placed: T5

## LN66

- at: 2026-12-10T17:01:01.871Z
- by: maintainer
- rule: LN52's first hand, which holds every built thing below the meadow, is measured under round 4's rule and taken where the measure favours it, with Hard tuned after it (run/results/T3/r4/p0/referee.md reading 8).
- mark: instruction, kept
- placed: A2

## LN67

- at: 2026-12-10T17:52:07.851Z
- by: maintainer
- rule: The game's content sets movesShown true, as its rule light.order asks, so that the text game lists each foe's moves in order (yard/notes/harness-HO.md, the second game).
- mark: instruction, kept
- placed: T4

## LN68

- at: 2026-12-10T17:52:08.346Z
- by: maintainer
- rule: Before the slice's art check is read, the graphics seat records the kept style's own floor of strong colour with node yard/tools/art/check/record.ts --style-screens art-runs/yard-delve/style/voxel/screens into docs/yard/delve/style/references.json, as yard/notes/harness-HO.md gives the command, and the intro is written as two or three Intro.screens.
- mark: instruction, kept
- placed: T7

## LN69

- at: 2026-12-10T17:52:08.840Z
- by: maintainer
- rule: Before any picture is made, the seat runs python3 yard/tools/art/paths.py fix art-runs/yard-delve so that no provenance file holds an absolute path (64 do), as art.public-paths asks.
- mark: instruction, kept
- placed: G1

## LN70

- at: 2026-12-10T19:05:52.485Z
- by: owner
- rule: A harness check finds any one ability that is much more powerful than the game's other abilities, a starter's card included, and fails the build before a person plays it.
- quote: So a better request might be: do we not have a harness check that would detect for something like drive home that's just much more powerful than the other abilities?
- mark: instruction, kept
- placed: T5

## LN71

- at: 2026-12-10T20:13:32.475Z
- by: maintainer
- rule: Round 5 raises the mason's route and Temper's route until each wins whole runs on Hard in the strongest player's hands, and changes Drive Home's count so that a run is won without it and a deck not built round it does not get most of its damage from it, proved in whole runs with each route's share of the damage printed and every other rule left as it stands, because in the sixth play round all five winning runs were Drive Home's at 69 to 91% of the damage and every run on another route lost (run/results/T5/r6/p1/triage.md).
- mark: instruction, kept
- placed: T3

## LN72

- at: 2026-12-11T00:36:35.508Z
- by: maintainer
- rule: Round 6 of the mechanic keeps round 5's three counts and their proofs and settles in whole runs on Hard, each arm printed beside its road's first-morning seed alone and paired by seed, that a road is built during the run and not won by its seed (the seed alone wins markedly less than the road built on it, and each further card of the road's own kind up to the third gains more seeds than it loses, read with a player that plans the road so the pilot is ruled out as the cause), that Light the Room and Struck Lode each either win runs with their partners or stop being offered as rewards that lower a run, and that no road fells any boss on its first Work in more than a few runs of a hundred, with every sentence the referee's finding 7 lists corrected.
- mark: instruction, kept
- placed: T3

## LN73

- at: 2026-12-11T01:50:34.329Z
- by: owner
- rule: The mason's and the smith's routes winning beside Drive Home's answer the ask for more than one way to break the game: rival routes that win are what is wanted, and no further count of them is asked.
- quote: Okay that's totally fine to have Mason and Smith. If you have other roots that are winning, rival roots that are winning, that's acceptable.
- mark: verdict, kept
- placed: T3

## LN74

- at: 2026-12-11T01:50:34.329Z
- by: owner
- rule: A boss that must act is a boss that threatens the player on his own turns (he starts at once, or gives a short time to set up and then ramps his damage, burns slowly or raises the danger, and never idles), and a very strong deck may still fell him on the first turn, which is rare and welcome: no rule or check forbids a first-turn kill.
- quote: When I said the last boss must act, if you have a super powerful deck and you're able to win first turn, awesome. It should be rare but awesome. It means that he should be doing something. Instead he basically pauses for two turns and then he doesn't do stuff. He can give you time to get set up and then he just starts ramping up the damage. Or better yet he just starts. Maybe he's like a slow burn, maybe he increases the danger, or he just does final boss things. If you're kicking the rule that he must act, it does not mean that he can't die first turn. It means that he has to do things to threaten you, the player.
- mark: instruction, kept
- placed: T3

## LN75

- at: 2026-12-11T01:50:34.329Z
- by: owner
- rule: A small deck being stronger than a large one, and a second copy of a card adding less than the first, is how a deckbuilder plays and no fault: a route is never failed because more copies of its own cards do not lift it.
- quote: That's drafting more of Roots' own cards. That's actually totally fine. If you look at Slay the Spire, I don't know. You might want to do research on this but generally small decks are stronger because they are more consistent. It's better to have one copy of each card than two copies of each card.
- mark: philosophy, kept
- placed: T3

## LN76

- at: 2026-12-11T01:50:34.329Z
- by: owner
- rule: The research on the reference games reads how they make a growing deck worth building against a thin deck's consistency.
- quote: You might want to do research on this
- mark: guideline, loose
- placed: T1

## LN77

- at: 2026-12-11T01:50:34.329Z
- by: owner
- rule: Growing a deck is made worth it by design: the starter's cards are weak basic attacks and blocks that any deck could hold, so a card taken is better than the cards it sits among, and the game holds a means that lessens what a larger deck costs.
- quote: To compensate for this and to force players to do things, this is why you have empty rubbles so the effect is lessened when you increase your deck size. This is also why the starter cards, at least inspired, are weak attacks and blocks that are sort of the basic for any deck.
- mark: philosophy, kept
- placed: T3

## LN78

- at: 2026-12-11T01:50:34.329Z
- by: owner
- rule: Light the Room is too weak to be worth taking and is made a card a deck wants.
- quote: Light the Room just kind of sucks. Light the Room is a shit card.
- mark: complaint, kept
- placed: T3

## LN82

- at: 2026-12-11T01:50:34.329Z
- by: maintainer
- rule: Fix the instance the owner named: Light the Room is too weak to be worth taking and is made a card a deck wants. (from LN78).
- placed: T3

## LN79

- at: 2026-12-11T01:50:34.329Z
- by: owner
- rule: No card offered to the player is a dud: a measure adds each offered card to the decks it is meant for and fails the build when a card lowers every one of them.
- quote: Light the Room just kind of sucks. Light the Room is a shit card.
- mark: complaint, kept
- placed: T5

## LN83

- at: 2026-12-11T01:50:34.329Z
- by: maintainer
- rule: Fix the instance the owner named: Light the Room added to the second game's starter won 0 of 200 Hard runs where the bare starter won 14%, and lowered Act 1 (from LN79).
- placed: T5

## LN80

- at: 2026-12-11T01:50:34.329Z
- by: owner
- rule: Struck Lode stays as it is: weak in a fight and sound as a source of ore, a card to play when ahead so that cards can be raised.
- quote: Struck Load is weak but it's okay because it gives you a source of ore so it's kind of a play when you're ahead, to be able to upgrade your cards.
- mark: verdict, kept
- placed: T3

## LN81

- at: 2026-12-11T01:50:34.329Z
- by: owner
- rule: A card that is weak in a fight is sound when it gives the run a resource and is a play for a player who is ahead: a measure of weak cards counts what that resource buys before it calls the card a dud.
- quote: Struck Load is weak but it's okay because it gives you a source of ore so it's kind of a play when you're ahead, to be able to upgrade your cards.
- mark: philosophy, kept
- placed: T5

## LN84

- at: 2026-12-11T01:50:50.416Z
- by: maintainer
- rule: LN72 is changed by LN73 to LN81 and round 6 works to this in its place: the mason's and the smith's routes stand as accepted (LN73); no test asks that more copies of a route's own kind lift it (LN75); what is read in whole runs instead is that a deck which takes rewards beats the same route's first-morning card with no reward ever taken, by cards other than copies, for each of the three routes, with the starter's cards weak enough that a card taken is better than the cards it sits among (LN77); Struck Lode stays as it is and is not withdrawn (LN80); Light the Room is made a card a deck wants and is proved in whole runs (LN78); a boss felled on the first Work is allowed and stays rare, read and printed for each route with no cap that forbids it, and what a boss does on its own turns to threaten is the content stages' (LN74); and the sentences of the referee's finding 7 are corrected.
- mark: instruction, kept
- placed: T3

## LN85

- at: 2026-12-11T01:52:13.535Z
- by: owner
- rule: A card found weak in play or by a measure is data: the card is retuned and the cause of its weakness is found, and the round that found it is kept, never thrown out for it.
- quote: So here's the thing. Maybe when you're playing and you notice that a card is bad, that's good data. It doesn't mean throw the round out. It means maybe that card needs retuning or, more importantly, maybe you should figure out why it's bad.
- mark: instruction, kept
- placed: T3

## LN86

- at: 2026-12-11T01:52:13.535Z
- by: owner
- rule: The harness's players play smart, and a finding that a card or a route is weak or strong comes with a theory of why (what it costs, what it gives, where its play goes wrong) that is then tested, not with the number alone.
- quote: Play smart. Try to figure out a theory for why this stuff does it.
- mark: instruction, kept
- placed: T3

## LN87

- at: 2026-12-11T01:52:13.535Z
- by: owner
- rule: Light the Room sometimes did not go away when it should have, which is found and held by a test, and when it works it still does little for the place it takes in the row.
- quote: For example, Light the Room seemed kind of broken. It didn't disappear sometimes and even when it did it's still largely a dud. It's still not doing that much and it's taking up space. Something that's taking up space is not great.
- mark: complaint, kept
- placed: T3

## LN91

- at: 2026-12-11T01:52:13.535Z
- by: maintainer
- rule: Fix the instance the owner named: Light the Room sometimes did not go away when it should have, which is found and held by a test, and when it works it still does little for the place it takes in the row. (from LN87).
- placed: T3

## LN88

- at: 2026-12-11T01:52:13.535Z
- by: owner
- rule: A card that takes up a place (a slot of the row, the hand or the board) is weighed against what else that place would have held: a card that holds a place and does little is a fault.
- quote: It's still not doing that much and it's taking up space. Something that's taking up space is not great.
- mark: philosophy, kept
- placed: T3

## LN89

- at: 2026-12-11T01:52:13.535Z
- by: owner
- rule: The harness's players lay a Cairn in the first place of the row.
- quote: Also when you're playing Cairn, that had better fucking be in the very first position because otherwise what are you even doing?
- mark: instruction, kept
- placed: T3

## LN90

- at: 2026-12-11T01:52:13.535Z
- by: owner
- rule: The harness's players make the play a person sees at once (a card that lifts everything after it goes first), and a measure taken by a player who misses such a play is not trusted until the play is mended.
- quote: Also when you're playing Cairn, that had better fucking be in the very first position because otherwise what are you even doing?
- mark: instruction, kept
- placed: T3

## LN92

- at: 2026-12-11T02:36:25.655Z
- by: maintainer
- rule: The module stage builds round 6's document with five changes, since the round ended three minutes before LN73 to LN91 were filed: Struck Lode is offered again as round 5 built it (LN80); Light the Room is offered again, and whether it keeps its block for the fight or leaves it as a Lampstone does is settled against LN88 and held by a test (LN78, LN87); promise 34 becomes LN84's test (a deck that takes rewards beats its road's first card alone, by cards other than copies) and no test fails a road because copies do not lift it (LN75); Temper's wait, which forbids a kill on the first Work, is one arm of a fork whose other arms lie between never and often, with no rule that forbids the kill (LN74); and the leaf gains by behaviour the example that with two Cairns and a Drive Home in hand and three blocks free the row is Cairn, Cairn, Drive Home (LN89).
- mark: instruction, kept
- placed: T4

## LN93

- at: 2026-12-11T02:36:26.535Z
- by: maintainer
- rule: The slice's play rounds take findings 1, 3, 5 and 7 of round 6's referee (run/results/T3/r6/p0/referee.md) as tuning data, each with its theory tested before a number moves (LN85, LN86): almost no reward card is worth taking and a deck that takes every first offer wins 0% to 1%, the theory being that the starter already holds the row's movers so a card taken is a second copy, which is read by trying a starter of weak basic hits and guards (LN77); Raise the Fold taken alone on the first morning wins 72% of Hard runs where the other first cards win 24% and 0%, so the Fold is given a cost of its own and never a cap; Temper's size is set between felling a boss on the first Work in 43% of fights and never, so that it is rare (LN74); Light the Room is retuned from its tested cause (LN78); and no number of the cairn road is trusted until the players lay a Cairn in the first place of the row (LN89, LN90).
- mark: instruction, kept
- placed: T5

## LN94

- at: 2026-12-11T03:15:53.425Z
- by: maintainer
- rule: Set firstMoveShown: true in games/delve/content/index.ts with games/delve/test/course.test.ts's unlit case changed to the first move marked on the opening turn (ask T5-moves-first-turn), and give the plan's scalesSaid for mechanic.scales-said, read off the cards as they stand after T3 round 6.
- placed: T4

## LN95

- at: 2026-12-11T04:46:15.959Z
- by: maintainer
- rule: The mechanic's document says the run grows at the forge and not in the deck: the strong player raises the starter 16.55 times a run and wins 61.0% of Hard runs, the same player pricing ore at 1 raises it 4.74 times and wins 3.0%, and with the insertion search any one card added costs 14 to 15 points of runs won, so a reward card has to buy back a deck place before it can lift a road (LN77, LN84, LN86).
- placed: T5

## LN96

- at: 2026-12-11T04:46:16.296Z
- by: maintainer
- rule: The mechanic's document says the starter is the row's engine and not weak basics, since five of its ten cards raise, double or count the others and one added card cuts the Act 3 Works in which the Cairn, Drive Home, Read the Grain and Swing Through meet from 59.9% to 41.3%, so LN77's 'a card taken is better than the cards it sits among' cannot hold until the starter or the draw changes (LN75, LN77, LN84).
- placed: T5

## LN97

- at: 2026-12-11T04:46:16.641Z
- by: maintainer
- rule: LN89's Cairn first is written in the mechanic's document as the wider play LN90 names, a card that lifts the cards to its right laid before them, because forcing only the Cairn first changed 138 Works and 0 of 200 runs for the strong player, while letting the search lay any card on any free block gained 55 runs and lost none (LN89, LN90).
- placed: T4

## LN98

- at: 2026-12-11T04:46:16.983Z
- by: maintainer
- rule: The first hand that T4 builds from round 6's 2.12 ('two built things, a spike first') does not deal Light the Room or Struck Lode first, because with the insertion search Light the Room dealt into the opening hand by the trunk's rule costs the starter 14.5 and 18.0 points of Hard runs won on two seed sets and dealt like any other card costs 0.0 and 5.0, Struck Lode gets 11.5 points back the same way, and a spike-first rule would deal them into every opening hand they reach (LN78, LN88, LN92).
- mark: instruction, kept
- placed: T4

## LN99

- at: 2026-12-11T04:46:17.623Z
- by: maintainer
- rule: LN92's question whether Light the Room keeps its block or leaves it as a Lampstone does is answered by measure against LN88: moved beside the course after its first Work it wins the same 74.0% of Hard runs with the insertion search as when it keeps its block (+0.0 [-3.4, +3.4]), so its block is not what it costs, and it keeps its block (LN78, LN87, LN88, LN92).
- placed: T4

## LN100

- at: 2026-12-11T04:46:17.961Z
- by: maintainer
- rule: The course module's turn search grows a row by laying the next card on any free block, before, between or after the cards laid (grownInto in yard/notes/delve-why/insertion-search.patch), since growth along one order prunes a set-up card before the cards it lifts are laid; with the strong player on Hard it takes the starter from 61.0% to 88.5% of runs won (55 gained, 0 lost) and leaves a deck with no set-up card as it was, and its regression test is that on dev seeds 1000234, 1000360 and 1000374 the run's first Work lays the Cairn on block 1, where the search as built keeps it in hand (LN89, LN90).
- mark: instruction, kept
- placed: T4

## LN101

- at: 2026-12-11T04:46:18.481Z
- by: maintainer
- rule: The Lampstone's words stop opening with 'Stays on its block and fires at every Work', the sentence Light the Room's words open with, since the Lampstone leaves its block after the Work it is laid, and Light the Room's words say that it keeps its block for the fight (LN87).
- placed: T4

## LN102

- at: 2026-12-11T04:46:18.824Z
- by: maintainer
- rule: Light the Room is retuned from its measured cause (LN78, LN85, LN86, LN88): with the insertion search, dealt into the opening hand it costs the starter 14.5 and 18.0 points of Hard runs won on two seed sets, a second Rubble's cost, and dealt like any other card it costs 0.0 and 5.0, while moving it off its block and starting its count at 3 or 4, dealt either way, change nothing, so its retune starts from the opening-hand rule and then gives it something that saves health in Act 3's regular fights, where its runs are lost.
- placed: T5

## LN103

- at: 2026-12-11T04:46:19.154Z
- by: maintainer
- rule: Struck Lode stays as built (LN80) and the weak-card measure counts its ore by the raises it buys (LN81): a player that digs makes 16.55 raises a run without it and 15.29 with it, so with the insertion search it costs 14.0 points of Hard runs won, a second Rubble's cost and 11.5 of them from the opening hand, while the same player pricing ore at 1 goes from 4.74 raises and 3.0% to 16.02 raises and 56.0% with it, so its worth is the digging a player does not do.
- placed: T5

## LN104

- at: 2026-12-11T04:46:19.489Z
- by: maintainer
- rule: LN93's trial of a starter of plain hits and guards is read with the insertion search, because with it one added card of any kind costs the starter 14 to 15 points of Hard runs won and taking every first offer drops it from 88.5% to 9.0%, so a deck place's price is the game's and not only the player's (LN75, LN77, LN93).
- placed: T5

## LN105

- at: 2026-12-11T04:46:19.812Z
- by: maintainer
- rule: No card or road number from the shipped expert, or from the strong player as built, is carried into tuning until it is read again with the insertion search and ore priced at 3, since those two alone move the starter from 3.0% to 88.5% of Hard runs won, halve the cost of every added card, and turn Struck Lode from the shipped expert's best card into a second Rubble's equal (LN86, LN90).
- placed: T5

## LN106

- at: 2026-12-11T04:46:20.139Z
- by: maintainer
- rule: The fight page reads what will stand on the seam's face from the forecast's own Work, through a new Outcome.onFace, and keeps no copy of which light leaves its block, so Light the Room laid on the meadow's face is said to cover it and a Lampstone laid there in any place is said to leave it open; the fix is yard/notes/delve-why/fix-face-cover.patch and its regression test is client/test/light-leaves.test.tsx from yard/notes/delve-why/test-light-leaves.patch, red 3 of 6 on the trunk and green 6 of 6 with the fix (LN87).
- mark: instruction, kept
- placed: T7

## LN107

- at: 2026-12-11T04:46:20.646Z
- by: maintainer
- rule: The fight page renders a hand that holds Drive Home again: client/table.tsx opLine has no case for the hitStanding op that T4 round 3 gave Drive Home (bbf921057), so the page goes blank whenever Drive Home is drawn, and 44 of the delve client suite's 268 tests fail on the trunk at 9cbd0289a, those 44 being its regression test.
- mark: instruction, kept
- placed: T7

## LN108

- at: 2026-12-11T04:46:21.163Z
- by: maintainer
- rule: A built Light the Room is drawn as a light that keeps its block, not as the crystal Temper and Struck Lode wear, and the laid lamp glyph is no longer shared by the light that stays and the light that leaves, so a player tells the two apart at a glance (LN87).
- placed: T7

## LN109

- at: 2026-12-11T06:31:58.553Z
- by: maintainer
- rule: The slice's rounds meet bold.far-stronger, which on the game as built fails Drive Home at 55% of the health the starter takes off foes for 29% of the effort, because the starter itself holds the scaler and the Cairn it counts; this is one cause with LN93's and LN96's finding that no reward is worth taking, so the first arm tried is a starter of plain hits and guards with Drive Home, the Cairn, Read the Grain and Swing Through moved to the rewards and the first morning's choice, read with the insertion search (LN100) for both the check's reading and whether a deck that takes rewards then beats one that takes none; Drive Home's height is not cut (LN44, LN70, LN77).
- mark: instruction, kept
- placed: T5

## LN110

- at: 2026-12-11T09:40:25.135Z
- by: maintainer
- rule: The ruling round 8's fixer asked for: LN109's plain starter stands, and the first minute's two lines of LN30 and LN65 (the maintainer's measure of LN2) are no longer read on the bare starter, whose plain hits and guards cannot care for their order, but on the deck a player holds from the second fight on, the starter with each road's first-morning card and its first reward not a copy, with the bare starter's reading printed beside it as information; first-minute.test.ts and its soak are rewritten to that deck with the reason in a dated comment, and if order still beats a random order in under 44.8% of turns there, that is said with its cause and goes to A3 by a filed ask and stays no open item of this stage; the smith winning more with no card taken than with any (promise 34) and Light the Room's reading are tuning for A2 and A3, each filed as an ask assigned to that stage with its numbers and its tested cause and named in the item's ask field, so that this stage's open list holds only what another round of it can mend (LN85, LN86).
- mark: instruction, kept
- placed: T5

## LN111

- at: 2026-12-11T11:51:41.811Z
- by: maintainer
- rule: Round 10 has one defect: a second Raise the Fold drops the mason from 78.0% to 21.5%. A second copy need not lift a road (LN75), but a fall that large is a rule working against itself or the player misplaying it, so the fixer tests the cause directly (the Fold the Work does not count holding a wall's block, against the deck place's cost, against the player's order of play) with a probe per theory before any change, and changes the one thing the probe names; if the cause is the player's search, it is filed as an ask and the item waits.
- placed: T5

## LN112

- at: 2026-12-11T14:05:58.183Z
- by: maintainer
- rule: The course's value passes the run's price to its ore (value: (es, s, runWorth) => courseValue(es, s, runWorth ?? 1)) and the content sets tuning.runWorth to 3, so every harness player prices ore as the lane's strong player does: with it the census's player wins 25 of 200 bare Hard runs, where it wins none.
- placed: A1

## LN113

- at: 2026-12-11T14:05:58.518Z
- by: maintainer
- rule: Tuning data from the harness's census, to be read beside T5 round 10's own probes before any change: the first-hand rule deals Raise the Fold first in every fight, where an even deal gives 52%, and the census reads it 0.87 fights a run under a dead card dealt so and 0.50 over one dealt as any other card; the census's player is still far weaker than the lane's strong player, so the reading is held and no card moves from it alone.
- placed: A3

## LN114

- at: 2026-12-11T14:05:58.857Z
- by: maintainer
- rule: The fight page declares what it says with the shell's claim attributes (cost marks, the forecast's words, what stays or leaves), the engine gives pack.enter and its facts a where for laid and standing cards, and client/test/pages.test.tsx comes from the template, so page.says-true and page.every-card-renders can read the page, which today declares no claim and throws on every Drive Home page; both checks gate this stage from this round's gate on.
- placed: T7

## LN117

- at: 2026-12-11T17:56:00.989Z
- by: maintainer
- rule: From round 10 on: the gate's one red check, screen.harder-way, fails on two things the content decides (asks T7-elite-pay and T7-hard-one-way), and both are mended in this stage and not left to A1 and A4, since the page a person plays at the stop must not show them. The round names in games/delve/game.json's lanes the content and module paths it needs for the graphics lane, as the third game's T7 did for its module, and mends each at its cause with a test: (1) a harder fight pays something a player sees and wants beyond a plain one (LN45 (3)): ore worth about one working at the forge, named on the reward and on its way before it is taken, a first number that A2 tunes; if the harness's reading of a fight's pay cannot count the game's own run resource, that is an ask to the harness and the item waits on it. (2) No page offers one way on and nothing else (WORDS rule 8): where the design has a second thing to do it is offered, and where the day is forced, as before a boss, the run goes straight on with the fight's name over its first frame. Neither is a cap or a skipped fight, and each keeps every earlier note's work.
- placed: T7

## LN118

- at: 2026-12-11T19:33:01.073Z
- by: maintainer
- rule: From round 11: the harness now reads a module's own pay for a fight (trunk 9e543a8a3; ask T7-pay-module is answered). The course module says what a harder fight pays in Mechanic.pays (core mechanic.ts, type ModulePay: what 'ore', n, words), read from the same harderPay its close pays so the two cannot drift, and the game's test holds that the close pays what pays says. Its words are words the harder way already draws on the run page where a player reads them (its tile, label or tooltip), so screen.harder-way passes on what a player sees and not on words added for the check. This adds to the round's work; every other finding of the round is still the round's.
- placed: T7

## LN120

- at: 2026-12-12T00:57:40.193Z
- by: maintainer
- rule: The game's words state hits 'reached' and statusEnds 'ends', so a hit says what reached health and a status at 0 is said as over, as its asks T5-take-partial and T5-status-zero asked (harness HT b81bbda9f).
- placed: A1

## LN121

- at: 2026-12-12T00:57:40.499Z
- by: maintainer
- rule: The game's skin sets card.frame 'game', so each card is drawn in its metal, as its ask T7-card-metal asked (harness HT 5dc433953).
- placed: G2

## LN122

- at: 2026-12-12T00:57:40.798Z
- by: maintainer
- rule: The run opens on the first morning as the chassis's own first choice: content.firstChoice at start names content/seeds.ts's three cards and Words.opening gives its title line, so every harness player, the sims and the text game take it as any reward (ask T5-first-morning; harness HT 9310b95c1, 0dcc15118).
- placed: A1

## LN123

- at: 2026-12-12T00:57:41.101Z
- by: maintainer
- rule: The reward page draws a view marked opening as the run's own first choice, under the game's opening title and before the first fight, never as a fight's reward (harness HT 9310b95c1).
- placed: G4

## LN135

- at: 2026-12-12T02:18:26.827Z
- by: owner
- rule: The block world is fun to play as its slice stands, and what makes it so is kept through tuning.
- quote: Okay so Block World, fun actually.
- mark: verdict, kept
- placed: A3

## LN136

- at: 2026-12-12T02:18:26.827Z
- by: owner
- rule: Stacking Cairns is too one-dimensional, most of all near the end of a run: the Cairn route is given more than one thing to decide and something to do late, without being made weak.
- quote: The problem with Karen stacking is that it's too one-dimensional although it's not necessarily a bad strategy. I think it is, especially near the end.
- mark: complaint, kept
- placed: A3

## LN143

- at: 2026-12-12T02:18:26.827Z
- by: maintainer
- rule: Fix the instance the owner named: Cairn (from LN136).
- placed: A3

## LN144

- at: 2026-12-12T02:18:26.827Z
- by: maintainer
- rule: Fix the instance the owner named: Drive Home (from LN136).
- placed: A3

## LN137

- at: 2026-12-12T02:18:26.827Z
- by: owner
- rule: A route that wins by doing one thing again and again is a problem even when it is strong enough: each route gives the player more than one decision, and still has something to decide late in a run.
- quote: The problem with Karen stacking is that it's too one-dimensional although it's not necessarily a bad strategy. I think it is, especially near the end.
- mark: guideline, loose
- placed: T3

## LN138

- at: 2026-12-12T02:18:26.827Z
- by: owner
- rule: Temper is far too strong by its size and not by its idea: every attack card (the Picks and Mattocks the run starts with, and Drive Home) gains a great deal from it and, unlike a Cairn, it holds no place after its Work, so its gain comes down or it pays a cost as a Cairn's place is one, and its idea stays.
- quote: Holy hell, Temper is just way OP. It's basically Temper and then all of your picks turn into win conditions and since you have picks in Maddox to start off with, it's not really a sacrifice.
- mark: complaint, kept
- placed: A3

## LN145

- at: 2026-12-12T02:18:26.827Z
- by: maintainer
- rule: Fix the instance the owner named: Temper (from LN138).
- placed: A3

## LN139

- at: 2026-12-12T02:18:26.827Z
- by: owner
- rule: A power-up is priced with what holding it costs: one that lifts the cards a deck already has by a great deal and keeps no place is too strong, where one that keeps a place is paid for by the place; lifting the starting cards is no fault in itself.
- quote: It's basically Temper and then all of your picks turn into win conditions and since you have picks in Maddox to start off with, it's not really a sacrifice.
- mark: guideline, loose
- placed: T3

## LN140

- at: 2026-12-12T02:18:26.827Z
- by: owner
- rule: Raise the Fold looks very strong to the owner, unplayed, because it makes walls hit while they still defend: its strength is measured in the decks built for it before its numbers move either way.
- quote: I didn't play the wall card. That seems really powerful too just because it's like, "Well this turns your defense into offense and you're all still benefiting from the defense."
- mark: verdict, kept
- placed: A3

## LN141

- at: 2026-12-12T02:18:26.827Z
- by: owner
- rule: A card that turns defense into offense while the defense still protects pays twice for one play, and is measured as carefully as a card that scales.
- quote: this turns your defense into offense and you're all still benefiting from the defense.
- mark: guideline, loose
- placed: T3

## LN142

- at: 2026-12-12T02:18:26.827Z
- by: owner
- rule: The owner asks when the third game can be played.
- quote: when can I play the Beast?
- mark: question, loose
- placed: docs/yard/BRIEF.md

## LN146

- at: 2026-12-12T02:42:01.033Z
- by: owner
- rule: Temper's idea is kept: a one-time power-up for the attack cards the run starts with, which the player cannot remove, fits the game.
- quote: The aforementioned fact that it upgrades your cards that you're beginning with (and since you have no way to remove them) and the fact that it upgrades them a lot mean that, thematically, it's not bad.
- mark: verdict, kept
- placed: A3

## LN147

- at: 2026-12-12T02:42:01.033Z
- by: owner
- rule: Temper and Cairn are priced against each other with the Cairn's place counted: a Cairn's lift is paid for by the place it keeps, and Temper keeps none.
- quote: It's a one-time-use thing that powers you up, which is stronger than Cairn, for example, because Cairn powers up your other cards but you have one fewer slot. It kind of compensates because of that.
- mark: complaint, kept
- placed: A3

## LN149

- at: 2026-12-12T02:42:01.033Z
- by: maintainer
- rule: Fix the instance the owner named: Temper (from LN147).
- placed: A3

## LN150

- at: 2026-12-12T02:42:01.033Z
- by: maintainer
- rule: Fix the instance the owner named: Cairn (from LN147).
- placed: A3

## LN148

- at: 2026-12-12T02:42:01.033Z
- by: owner
- rule: The owner asks what it means that the simulated player reads a card as paying nothing.
- quote: What is the simulated player currently reading it as: paying nothing? What does that mean?
- mark: question, loose
- placed: docs/yard/BRIEF.md

## LN157

- at: 2026-12-12T06:42:21.867Z
- by: maintainer
- rule: The game's words state heldParts 'stopped', so the King's intent says what lands and then the part a held piece stops, as its ask T5-unless-held asked (harness HU-c ca10a9c3b).
- placed: A4

## LN158

- at: 2026-12-12T06:42:22.220Z
- by: maintainer
- rule: The client anchors a tooltip on every control it draws, which screen.tip-every-control now gates, gives its plates' lines through PlateModel.tip in place of its figure-hover copy, and lets its tips test read the shell's title and new-run pages, which carry tooltips now (harness HU-c 7c7175c60, 2b602e8fd, 91df39c42).
- placed: G2

## LN159

- at: 2026-12-12T06:42:22.561Z
- by: maintainer
- rule: content.card-words reads 20 card faces over the 40 words a card holds (Raise the Fold 79, Temper 78 and Light the Room 67 at tier 1): each says its numbers and its one rule, and a rule every card of its kind follows goes to the rules and the keyword's tooltip (harness HU-b 0a4601119).
- placed: A3

## LN162

- at: 2026-12-12T06:42:23.599Z
- by: maintainer
- rule: Round 1's gate passes, and the stage's end fails on the game's own client: 115 of its tests are red at the merged head, because this stage made the run a map with an opening choice and the client still starts a run on a fight and draws a board of leads. A trunk that holds a client which cannot play the game is refused, rightly, so the fix round brings the client along. It names yard/games/delve/client/** in game.json's gameplay lanes (the graphics lane is free until G2, which needs this stage), and mends the client to the game as built: a run opens on the first morning's choice, drawn by the shell's reward page marked opening; the run page draws the map from run.map with the shell's RunMap, every stop's kind and what it pays shown ahead so a route through the act can be planned (LN22, LN46), the harder way marked with its ore; the row scenes, each act's closing and opening panels and the ending are drawn with the shell's ScenePanel; a boss's opening line is said as its fight opens; the client's own step past a day with one way goes where the map makes it needless. The client's suite is green and its scripted frames cover the map, the opening choice, a seam and the ending; asks A1-client-start, A1-client-map and A1-client-suite are answered by it. How these pages look is G2's: this round makes them work and say true things. The harness merged while round 1 ran: the gate now reads content.board-ways and the recorded runs of fights.every-fight-ends, and the shell anchors tooltips and draws RunMap's inks by part. This adds to the round's work; every other finding of the round is still the round's.
- placed: A1

## LN164

- at: 2026-12-12T11:30:44.904Z
- by: maintainer
- rule: The job's pilot, read by the session: of 100 Hard runs it wins none, takes no card of some 600 offered (every reward skipped), and dies at fight 6 in 75 runs. Its card counts were first written as nothing played, because the job did not count a card the turn's end lays; that is mended on the trunk and the result made again (Wall laid 92 percent of draws, Pick 37). The round before measured the sim's expert at 21 percent against the Great Tor where the build before the map stood at 49, with two causes found (the sim's route on the map skips fights, ask A1-route-carry; runWorth 3 digs into arrivals) and about 15 points unexplained. This stage's seat finds the rest with a probe for each theory before it fits anything, takes cards by a policy fitted to this game, and reads its pilot beside the measuring player the harness now has (harness-HT.md: the run search over the forge's acts), saying which of the two a later stage should measure with. This adds to the round's work; every other finding of the round is still the round's.
- placed: A2

## LN166

- at: 2026-12-12T13:33:28.584Z
- by: maintainer
- rule: What the pilot stage found that the pool is measured by (run/results/A2/r1/p1/solo.md). (1) The run policy sees a card by a fitted weight of its own (games/delve/players/run-policy.json): a card added or renamed here has no weight until pnpm sim:fit is run again, and until then the players read it as nothing, so fit again before any measure of a new card. (2) The fit prices each card alone: a card that is worth its partner (Drive Home with its Cairns, fitted at -13.6 and never taken in 229 offers, though it carried about 70% of the damage in the five recorded Hard runs) is measured as a pair, in a deck that holds the partner. (3) Both fitted players took Temper on 343 of 343 offers, the first morning included, at +73 health an act over a skip: this is LN138's size, read again. (4) Measure with the measuring player (measuringRung) where the bill allows, and name the job's pilot where a sweep cannot pay it. This adds to the stage's work; every other finding of the stage is still the stage's.
- placed: A3

## LN167

- at: 2026-12-12T15:03:43.006Z
- by: maintainer
- rule: Rulings on the referee's readings of the decided pool (run/results/A3/r1/p0/referee.md, sections 4 and 5), for the part that builds it. R1, Temper: the fault LN138 names is its size, and LN147's block for the fight is its price. Build 'no wait' and 'every Temper counts' as switches of their own beside temperPer, so each lift is read apart, and state Temper's most a Work beside the health of the act's boss. The default is the strongest setting at which bold.far-stronger passes, the fitted measuring player no longer takes Temper on every offer, and the smith's best deck wins whole Hard runs no more often than the cairn's best deck beyond the interval; step temperPer to 1 before any other lift is taken away, and report every arm read. R2, Light the Room: build it as decided and measure the lamplight best deck in whole runs beside the cairn's; where it does not win within the interval, take the referee's other way (beside the course after its Work, a count that needs no block). The smith test of ask T5-lightroom-want is read on a deck with lights. R3 stands: copies add (LN111). R5: take the lode's fix now, its count is ore beyond the seam's own, so the starter's Picks on the face feed none of it. R4, R6, R7 stand as the synthesis has them, and LN30's arrivals go to A4 by an ask. Findings 1 to 16 of section 5 are all this part's, each at its cause; finding 15 is measured (can a run reach each best deck at the door's rising price). This adds to the part's work; every other finding of the stage is still the stage's.
- placed: A3

## LN168

- at: 2026-12-12T15:40:33.256Z
- by: maintainer
- rule: Asks G2-fit-subpixel and G2-fit-input are answered on the trunk (623728783): the shell's card fit reads the words' line boxes as the checks do, and fill.spec uses the fit's own rule. This lane does not hold that commit until the stage's end merges the trunk, so screen.clipping at 2560 by 1440 and the two fit specs still read red here on Drystone Wall, Burst the Vein and Read the Grain; work round none of them in the client. What the fit does not mend, and is this lane's: with Names on at 1024 by 768 and 1280 by 720, a face whose named glyphs make a run no line breaks inside, wider than its box (on the trunk's build before this stage, names-faces drew Sledge 55 px and Raise the Fold 37 px past sideways, the box 86 px wide). Read names-faces and the Names-on fight at those two sizes on this lane's build, and where a face still stands past, mend it at the face (the names under their glyphs, or dropped where they cannot stand), with a frame that holds it. This adds to the part's work; every other finding of the part is still the part's.
- placed: G2

## LN190

- at: 2026-12-12T18:14:54.357Z
- by: maintainer
- rule: A count made today for every game's pool (docs/yard/research/reference-mechanic-share.md; section 9.2 is this game): the share of a reference character's cards and relics that act on its core mechanics, and the same count on the decided pool of 106 cards and 54 keepsakes. By its floors (per road: 8 cards that make or pay the road's count, 13 with the cards that bear or lean on it, 3 keepsakes of which 1 makes or pays): the edge road is 3 short of the cards that make or pay worked edges (5: 2 make, 3 pay); lamplight is 1 short wide and 2 keepsakes short; quarry is 1 short wide; mason is 1 keepsake short; cairn and lode meet every floor. The note's section 6 says what makes a reference mechanic deep is its parts: makers in different shapes, one multiplier, a cash-in, keepsakes that each change which maker is best. Hold each road to that as it is built, say in the result which floors each road meets, and where a road is left short say why. This adds to the stage's work; every other finding of the stage is still the stage's.
- placed: A3

## LN191

- at: 2026-12-12T19:11:56.451Z
- by: maintainer
- rule: For round 2. The lane now holds the trunk's card fit (623728783) and the gate's screen.clipping passes on it. (1) The one defect this round was opened on: read pnpm gfx:input's fill.spec and names.spec again on the merged lane, at every size; where one still fails, say whether it is the fit's measure or the face (a face too narrow for its named glyphs is this lane's). (2) Ask G2-names-art says the fit squeezes a card's picture to a strip with Names on at 1024 and 1280. With the new fit a face whose words stand 0.3 px past their box gives the words the picture's height, so look at every Names-on face at those two sizes on this build and say which pictures are cut and by how much; where the cause is the names' length on a narrow face, mend it at the face (the names under their glyphs, shorter names, or none where they cannot stand) and keep the picture whole. (3) The lookers play the merged build whole: the shell changed under it (the fit, tooltips that close when their anchor leaves, a recorded-run rule). This adds to the round's work; every other finding of the round is still the round's.
- placed: G2

## LN226

- at: 2026-12-13T06:23:09.679Z
- by: maintainer
- rule: Each of the game's modules declares every count a fight shows in counts (core CountDef: how to read and set it, the sentence a player would say of it, what it claims, and the core mechanic it belongs to), which content.counts-explained, content.count-twice and content.core-share now read at A3's gate, and the plan names Struck Lode in kept with LN80, so the bold checks read it apart (harness HV-b 99332b64c, 985ce2ebc). This adds to the round's work; every other finding of the round is still the round's.
- placed: A3

## LN227

- at: 2026-12-13T06:23:10.257Z
- by: maintainer
- rule: The stage brings the client along in the same round (its lane holds games/delve/client and its gate runs the client's suite); the content states narration 'marked' and marks the narrator's lines narrated, so Wren's own words keep her name; and the words state hitOnce, with the probe test's line taken from games/delve/test/probes-r3.test.ts (asks A1-client-follows, G2-narrated-line, G2-scene-narrated, A1-foe-hit-words; harness HV-a f24d392eb, HV-b e21cb2685, HV-c 726b9ec18).
- placed: A4

## LN228

- at: 2026-12-13T06:23:10.834Z
- by: maintainer
- rule: The client gives audio as the shell's GameAudio (sounds from PATCHES drawn by the shared Synth seeded as renderPatch seeds them, beds from audio/built, event answering null for the game's own row event before soundOf, which throws on it, beat beatSound, at read from the observation's inner, bed bedFor), its words.credits from audio/credits.ts with each bed's page, which page.credits-shown gates at G4; the audio table states bedBuild (offline: node games/delve/audio/build.ts --offline, online: node games/delve/audio/build.ts); its own map copies give way to RunMap's direction, legend, under and mapGeometry, its hints to Slice.device, and its fight's opening and scene lines read narrated (harness HV-a 3de26368e; HV-c cce8a0d78, 95176e649, dfadb46ca; the HV check d7a72b32d).
- placed: G4

## LN233

- at: 2026-12-13T06:23:18.377Z
- by: owner
- rule: A game's card pool is broad enough that a player does not feel its limits within a few runs.
- quote: I do feel like a lot of the games, not so much Hermark but some of the other games, suffer from a limited card pool.
- mark: complaint, kept
- placed: A3

## LN241

- at: 2026-12-13T06:23:18.377Z
- by: maintainer
- rule: Fix the instance the owner named: block world's card pool in the builds played by 2026-12-13 (from LN233).
- placed: A3

## LN242

- at: 2026-12-13T06:23:18.377Z
- by: maintainer
- rule: Fix the instance the owner named: the Moth game's card pool (from LN233).
- placed: A3

## LN243

- at: 2026-12-13T06:23:18.377Z
- by: maintainer
- rule: Fix the instance the owner named: Her Mark less so (from LN233).
- placed: A3

## LN234

- at: 2026-12-13T06:23:18.377Z
- by: owner
- rule: Block world's pool, as played, is well balanced and too small.
- quote: Especially now, in the Miner game, the card pool is tight. You can definitely tell it's well balanced but you can tell that it's limited.
- mark: verdict, kept
- placed: A3

## LN235

- at: 2026-12-13T06:23:18.377Z
- by: owner
- rule: Runs of one game do not feel alike: a pool whose runs feel the same is a worse fault than a pool that is only small.
- quote: The same for the Moth game. The Moth game feels a lot more samey though.
- mark: complaint, kept
- placed: A3

## LN244

- at: 2026-12-13T06:23:18.377Z
- by: maintainer
- rule: Fix the instance the owner named: the Moth game's runs feel alike (from LN235).
- placed: A3

## LN236

- at: 2026-12-13T06:23:18.377Z
- by: owner
- rule: A game's pool has a lot more breadth than the builds so far: more cards, of more kinds.
- quote: Honestly we just need to have a lot more breadth
- mark: direction, kept
- placed: T3

## LN237

- at: 2026-12-13T06:23:18.377Z
- by: owner
- rule: A card is added to a pool for how it works with the cards already there, and the harness's players measure that it does.
- quote: this is where you really need to use that game-playing harness because as you add more cards, the trick is to add cards that work with existing cards in synergistic ways.
- mark: instruction, kept
- placed: A2

## LN238

- at: 2026-12-13T06:23:18.377Z
- by: owner
- rule: Many of a pool's synergies are left for the player to find, with no keyword or card text that names them.
- quote: Not everything has to be a super obvious synergy. Not everything has to be spelled out as a synergy.
- mark: guideline, loose
- placed: T3

## LN239

- at: 2026-12-13T06:23:18.377Z
- by: owner
- rule: The Mattock, which takes two spaces, fired twice by a card that takes one, is a strong synergy and a good one, as nothing on either card names it.
- quote: For example the Matic and the Strike Twice: that's a strong synergy because you're playing a car that costs 2 spaces twice with a 1-space card. It's a good synergy because you're not explicit. There's no explicit mechanic that says, "Hey this is a synergy. Come look at me."
- mark: example, loose
- placed: A3

## LN240

- at: 2026-12-13T06:23:18.377Z
- by: owner
- rule: The card selection of block world, the Beast and the Moth game is looked at and improved now.
- quote: I want you to look at the three non-Hermark games and improve the card selection.
- mark: instruction, kept
- placed: A3

## LN245

- at: 2026-12-13T06:23:31.212Z
- by: maintainer
- rule: Rows LN233 to LN240 are said of the builds played before this stage's 102 cards, and they are this stage's measure: the pool is judged by breadth a player feels, not by its count; each card added or kept is shown to work with cards already there by the harness's players, a pair or a three played together against apart in a fixed deck and in whole runs; most of those synergies are named on no card (LN238; the Mattock fired twice by Swing Through is the model, LN239); and the winning runs' decks are of several kinds, with the share of each reported (LN235). The round's report lists at least fifteen unstated synergies with their measurements. This adds to the round's work; every other finding of the round is still the round's.
- placed: A3

## LN291

- at: 2026-12-13T15:44:11.865Z
- by: maintainer
- rule: The gate's growth measure stood for five hours on dev seed 1001200 of its random-draft arm, where a rollout met a fight that could not end: one King's Folk at 99 health behind a Drystone Wall grown to 113,127 by turn 183 (Wall 48, +24 each fire, with no top), which the trunk now cuts at 100 turns (c69ec3dc5), and the wall itself is this round's finding, since a wall that outgrows every foe is a place to wait in safety that fights.safe-wait must read and the pool must not offer: find why no foe of the Hall answers it, mend it in the rules (what repeats costs more each time, or a foe that grows to meet it), never with a turn limit, and hold it with a test. This adds to the round's work; every other finding of the round is still the round's.
- placed: A3

## LN292

- at: 2026-12-13T15:44:12.190Z
- by: maintainer
- rule: The trunk's reference player now plays a boss's fight by a search over the next four turns (the sim's expert, --boss-c3 4,6,4, c69ec3dc5), so every lab measure of this game read before 2026-12-13 was read on a weaker player at the bosses and is read again on this one before a number moves. This adds to the round's work; every other finding of the round is still the round's.
- placed: A3

## LN294

- at: 2026-12-13T16:09:00.587Z
- by: owner
- rule: The run's money is on screen at every point of a run.
- quote: I can't see my money anywhere so I have no idea how much money I have at any point in time, given that money is fairly important.
- mark: complaint, kept
- placed: T7

## LN299

- at: 2026-12-13T16:09:00.587Z
- by: maintainer
- rule: Fix the instance the owner named: block world as played on 2026-12-13, the build pinned at 82c364ec4 with Codex's changes: no page showed gold (from LN294).
- placed: T7

## LN295

- at: 2026-12-13T16:09:00.587Z
- by: owner
- rule: Temper, as the three-act game has it, is overpowered, and more so than in the slice he first complained of.
- quote: The temper becomes incredibly OP. I think I complained about the power of temper but in the new retuned version it becomes even more overpowered.
- mark: verdict, kept
- placed: A3

## LN296

- at: 2026-12-13T16:09:00.587Z
- by: owner
- rule: No pick turns the rest of a run into a cruise: a route that is hard for its first fights still asks something of the player in every fight after it comes online.
- quote: Basically as soon as you can start getting upgrades, the first couple of fights are hard if you pick Temper and then it's just cruising.
- mark: complaint, kept
- placed: T5

## LN300

- at: 2026-12-13T16:09:00.587Z
- by: maintainer
- rule: Fix the instance the owner named: block world's Temper route once the forge's upgrades start (from LN296).
- placed: T5

## LN297

- at: 2026-12-13T16:09:00.587Z
- by: owner
- rule: A scaler does not pay for what a deck starts with or would take anyway, such as the starter's attacks and their upgrades: what it counts is something the deck must go out of its way to have.
- quote: Like, having something that rewards you so much for picking all of the offensive items that you're going to have anyways, that you basically start with: all the picks and chisels and mattocks. Picking more of those is just very, very, very strong.
- mark: complaint, kept
- placed: T3

## LN301

- at: 2026-12-13T16:09:00.587Z
- by: maintainer
- rule: Fix the instance the owner named: Temper counts worked edges: the starter's Picks, Chisel and Mattock once forged, and every edge taken after (from LN297).
- placed: T3

## LN298

- at: 2026-12-13T16:09:00.587Z
- by: owner
- rule: Set a Prop is close to required to win, which he reads as a fault of how the deck scales against the course's width and not of the card.
- quote: Set a prop becomes almost necessary if you want to have a chance at winning. But that's more about deck scaling. I don't feel like the card itself is broken in the same way.
- mark: verdict, kept
- placed: A3

## LN302

- at: 2026-12-13T16:09:16.398Z
- by: maintainer
- rule: Rows LN295 to LN297 are this round's first work on a card: Temper gives 2 times rise(k) tiers for k worked edges with no top (2, 6, 12, 20, 30), and a worked edge is any edge forged above the starter's tier, so the starter's own three Picks, Chisel and Mattock feed it as soon as the forge raises them and every edge taken after feeds it more, which is why the run is hard until the first raises and a cruise after; the lab reads Temper as dead (routes.md: 0.84 alone and 0.84 with partners, no hand starts it) because its fights hold no forged edge, and T5 closed the fork temper-step with the smith's route winning 97.5% of Hard runs, so first build a measure that plays Temper as a run plays it (a deck forged as the measuring player forges by each act's boss), write the theory of the cause, and test mends by forks before any number moves: what it counts is something a deck must go out of its way to have (not the starter's edges, not every raise), or it keeps a place and pays for holding it, with the test player's Hard win rate on the Temper route read against the other two first choices. This adds to the round's work; every other finding of the round is still the round's.
- placed: A3

## LN303

- at: 2026-12-13T16:09:16.723Z
- by: maintainer
- rule: Row LN298: before Set a Prop is touched, measure why it is close to required, with the theory written first that a deck's cards and their widths outgrow the course's blocks by Act 2 so a Work lays a falling share of the hand: the share of a hand a Work lays by act with and without a Set a Prop in the deck, and the Hard win rate of runs that never take one, and mend the scaling (the course's own growth across a run, or what widths cost) and not the card. This adds to the round's work; every other finding of the round is still the round's.
- placed: A3

## LN306

- at: 2026-12-13T16:21:14.279Z
- by: owner
- rule: Block world as Codex changed it and block world as the harness built it are joined into one game that keeps the better of each and plays whole.
- quote: Yeah you should combo the Blockworld Codex's stuff. You should combine that work with your work. Take the best of both and make sure that it all plays together nicely.
- mark: instruction, kept
- placed: A3

## LN332

- at: 2026-12-13T20:06:15.642Z
- by: owner
- rule: A run does not show the player the same cards again and again: a game's pool is wide enough for the number of cards a run offers.
- quote: a weakness of the games that are not her mark is that they simply don't have enough card variety. Therefore we're seeing the same cards throughout the course of a run.
- mark: complaint, kept
- placed: T3

## LN336

- at: 2026-12-13T20:06:15.642Z
- by: maintainer
- rule: Fix the instance the owner named: Mothlight (from LN332).
- placed: T3

## LN337

- at: 2026-12-13T20:06:15.642Z
- by: maintainer
- rule: Fix the instance the owner named: the Beast (from LN332).
- placed: T3

## LN338

- at: 2026-12-13T20:06:15.642Z
- by: maintainer
- rule: Fix the instance the owner named: block world (from LN332).
- placed: T3

## LN333

- at: 2026-12-13T20:06:15.642Z
- by: owner
- rule: Each game's pool is measured by how many cards of each rarity a run shows and what share of that rarity's pool that is, and the shares are held beside the reference game's.
- quote: how many of your cards of each type are you likely to see in the course of a given run? How many rares, how many of the rares, how many of the uncommons, and how many of the commons? Compare that proportionately to our games.
- mark: instruction, kept
- placed: T5

## LN334

- at: 2026-12-13T20:06:15.642Z
- by: owner
- rule: A pool is wide enough when a player cannot count on a given card appearing in a run, and it need be no wider than that.
- quote: The thing is you don't need a huge amount of variety. You just need enough variety where people feel like, "Okay they can't count on a given card appearing."
- mark: guideline, loose
- placed: T3

## LN335

- at: 2026-12-13T20:06:15.642Z
- by: owner
- rule: Block world's pool is widened until a player cannot count on a given card appearing in a run.
- quote: That is very much not true for Mothlight, kind of not true for the Beast, and I do think that one of the worst sufferers is the Minecraft game.
- mark: complaint, kept
- placed: A3

## LN339

- at: 2026-12-13T20:06:15.642Z
- by: maintainer
- rule: Fix the instance the owner named: block world: 'one of the worst sufferers' (from LN335).
- placed: A3

## LN340

- at: 2026-12-13T20:13:43.311Z
- by: owner
- rule: What holds for a game's cards holds for its relics: a run does not show the same relics again and again, the pool is measured by what a run shows of it beside the reference game, and it is wide enough when a player cannot count on a given relic appearing.
- quote: Relics too
- mark: complaint, kept
- placed: T3

## LN341

- at: 2026-12-13T20:13:43.311Z
- by: maintainer
- rule: Fix the instance the owner named: Mothlight: 'Mothlite also has variety issues' (from LN340).
- placed: T3

## LN355

- at: 2026-12-13T22:11:16.173Z
- by: maintainer
- rule: The client draws the run's money with the shell's BarItem marked valueOf gold on every page of a run, which screen.money-always-shown gates (LN294) (harness HW-c f33c7e94d).
- placed: G4

## LN359

- at: 2026-12-13T22:11:21.535Z
- by: maintainer
- rule: The quarry may state tuning.tickCredit "stacks", the seeds firstChoice.draw and the keepsakes leaveRelics "any"; cards may call core loseBlock, moveEnemy and keepsBlock; the Trader and the forge go on by themselves after a step that leaves one way, which the client draws (harness HW-b e116d0262, 34d565493, 95b9d7a5c, 606e24875, a31de7be7).
- placed: A4

## LN362

- at: 2026-12-13T22:37:51.829Z
- by: maintainer
- rule: Measured for rows LN333 to LN335 (yard/notes/pool-seen/status.md): the lane's 96-card pool shows a given common, uncommon and rare in 42, 33 and 43 percent of runs, under the reference game's 92, 62 and 50, so the pool needs no more cards for width and its commons may even be too unsure to build on; what a run still shows every time is the opening's three named cards (Drive Home, Raise the Fold, Temper) and the Bench's (Cairn, Drystone Wall, Hone), in 96 to 100 percent of runs, so the opening and the Bench draw from a longer list; and the boss relics are 10 where 11 is the least at which one cannot be counted on (row LN340). This adds to the round's work; every other finding of the round is still the round's.
- placed: A3

## LN365

- at: 2026-12-14T02:22:33.831Z
- by: maintainer
- rule: The join of Codex's block world line is on the trunk (266f88ae5, yard/notes/combo.md): before this round's work, merge the trunk into the lane and settle its 9 conflicted files (combo.md, Open, first item), teach migrateSave every released content hash (the guard from 175b1d3f4), and keep block world without story pages and with the money bar (LN306).
- placed: A3

## LN366

- at: 2026-12-14T02:22:34.630Z
- by: maintainer
- rule: After a buy or a removal that leaves the trader (the one-way fence, ask G2-fence-one-way), the page the run comes to names nothing: draw the card bought or taken out (the client keeps it in Local.removed) on the page it arrives at; found by the join's play, combo.md Open.
- placed: G2

## LN370

- at: 2026-12-14T02:22:42.721Z
- by: maintainer
- rule: Block world has no story pages since the join (Codex's 6664a59af, kept by LN306): intro, row scenes, act-seam and ending cutscenes are out, so screen.intro-read, screen.intro-pictured, content.act-seams and screen.scene-shown do not describe this game until a row says whether that holds; do not put the pages back to pass them.
- placed: G4

## LN376

- at: 2026-12-14T11:11:51.868Z
- by: maintainer
- rule: The lane now holds the trunk (merge cbe23ad53): typecheck is red in packages/shell/test/bench and games/stub-frame/client because packages/sim/src/coverage.ts imports node:fs, so move censusT2 into a Node-only sim module and keep the census's reach; the trunk's stand-in keepsakes fixture is retired once the pool's 47 hold its frames; the pool's 14 new course events get a sound each; the glossary's lit line says foes in the dark get past Guard.
- placed: A3

## LN417

- at: 2026-12-18T00:58:45.147Z
- by: maintainer
- rule: content.fire-census still failed at A3's gate after its one fix round (round 2), and its failure leaves the game playable: delve_muffle: a card no player played in 300 random and greedy runs and 500 turn-search runs. It was carried here (LN385), not sent round again at A3: take it with this stage's work, or say why it stands.
- placed: A5

## LN418

- at: 2026-12-18T00:58:45.147Z
- by: maintainer
- rule: page.says-true still failed at A3's gate after its one fix round (round 2), and its failure leaves the game playable: Lift Drystone Wall off block 1 changes free 3 to 4, after-hit:hero 0 to 8, card:9 from block:0 to hand, and no claim on the page says so. It was carried here (LN385), not sent round again at A3: take it with this stage's work, or say why it stands.
- placed: G4

## LN419

- at: 2026-12-18T00:58:45.147Z
- by: maintainer
- rule: balance.pool-seen still failed at A3's gate after its fix round (round 2, a band): the stop:bench shows the same cards in every run it comes up (Cairn, Drystone Wall, Lampstone), in 68% of runs, over the line of 67% (pool.count-on-line†): a player counts on what it names. It was carried here as open tuning (LN377), not sent round again at A3: take it with this stage's tuning, or say why it stands.
- placed: A6

## LN420

- at: 2026-12-18T00:58:45.147Z
- by: maintainer
- rule: bold.spike-proved still failed at A3's gate after its fix round (round 2, a band): delve_drive: its partners are any of the pool's cards: hands of three drawn at random from the pool take it over the line pooled (2.65, against 2.50), and 1 of 24 hands do by themselves (4%); alone 0.93. It was carried here as open tuning (LN377), not sent round again at A3: take it with this stage's tuning, or say why it stands.
- placed: A6

## LN421

- at: 2026-12-18T00:58:45.147Z
- by: maintainer
- rule: content.core-share still failed at A3's gate after its fix round (round 2, a band): cairn: 0 of 106 card kinds make or pay it (0.0%; makes 0, pays 0 (multiplies 0, converts 0, cashes in 0)), under 8 cards and 6.7%. Its cards: none. It was carried here as open tuning (LN377), not sent round again at A3: take it with this stage's tuning, or say why it stands.
- placed: A6

## LN422

- at: 2026-12-18T00:58:45.147Z
- by: maintainer
- rule: content.counts-explained still failed at A3's gate after its fix round (round 2, a band): Cairns standing (course.cairns): nothing raised it in 24 runs (80 fights), and no card of the pool makes it. It was carried here as open tuning (LN377), not sent round again at A3: take it with this stage's tuning, or say why it stands.
- placed: A6

## LN426

- at: 2026-12-18T06:55:03.247Z
- by: maintainer
- rule: A3's end at the merged head (2026-12-18) passed its paths and failed on seven tests of games/delve/client alone, which this round mends before anything else and which are the whole of what holds the stage (every failing check was carried, LN417 to LN422, so no card is retuned and no measure is run again for them): (1) test/map-run.test.tsx, three tests: a save of a released content hash (791f722418d71e91, 5669ff00d7cf546b, and the variant's 31d4ef022bec6d89, 25074b7df50055ca) opens as stale on the pool's content, so migrateSave reaches the head's content from each released hash and a run saved on the shelf, a won one too, still opens; (2) test/engine.test.tsx, two tests: Temper's reading of the worked edges to its right gives count 0 and tiers 0 where 1 and 2 are expected, so find whether the pool changed Temper's rule (then the test and the page follow the rule) or the client's observe lost it (then the client is mended); (3) test/fight.test.tsx, two tests: Rise's note now says 'its holder' where the tests expect 'this foe', so the tests read the game's own note. Run node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts on those three files alone until green, then the client's suite once.
- placed: A3

## LN427

- at: 2026-12-18T07:41:55.875Z
- by: maintainer
- rule: balance.growth-pays still failed at A3's gate after its fix round (round 3, a band): the growth measure runs/delve/lab/growth.json (190 runs, 1.075 thread-hours; the table: the census's pay for strongest, ../../../yard-trunk/yard/runs/delve/lab/census.json); untrusted: the measuring player is the cause (a search 5 times as wide, scored by the same leaf, beat the play made by more than 1 HP in 107 of 3943 turns (2.7%, over the line of 2.0%), by 35.28 HP on average; runs/delve/lab/p. It was carried here as open tuning (LN377), not sent round again at A3: take it with this stage's tuning, or say why it stands.
- placed: A6

## LN428

- at: 2026-12-18T07:41:55.875Z
- by: maintainer
- rule: balance.no-cruise still failed at A3's gate after its fix round (round 3, a band): the dud census runs/delve/lab/census.json; untrusted: the measuring player is the cause (a search 5 times as wide, scored by the same leaf, beat the play made by more than 1 HP in 107 of 3943 turns (2.7%, over the line of 2.0%), by 35.28 HP on average; runs/delve/lab/player-cause.json); the lines: runs won at or over 75% (cruise.wins-line†) and a cost curve at or under 0.33 of the starter's climb . It was carried here as open tuning (LN377), not sent round again at A3: take it with this stage's tuning, or say why it stands.
- placed: A6

## LN429

- at: 2026-12-18T07:41:55.875Z
- by: maintainer
- rule: content.dud-census still failed at A3's gate after its fix round (round 3, a band): the dud census runs/delve/lab/census.json (1450 runs, 4.073 thread-hours); census: all 376 arms made on this content: the engine changed (79c2c6a8ed8fb392 to 9f6f288c3c6c6ff9); the measuring player wins 0 of 10 runs, a sample of the full 200 too small to say it wins under 5 of 200 (measure.least-wins): faulted nowhere; untrusted: the measuring player is the cause (a search 5 times as wide, scored . It was carried here as open tuning (LN377), not sent round again at A3: take it with this stage's tuning, or say why it stands.
- placed: A6

## LN430

- at: 2026-12-18T07:41:55.875Z
- by: maintainer
- rule: page.look-alike still failed at A3's gate after its fix round (round 3, a advisory): 107 card kinds read from the engine's words, 0 played by the chassis's own play; 107 card kinds drawn, 106 with their place once the turn has ended; 200 look-alike pairs. It was carried here as open tuning (LN377), not sent round again at A3: take it with this stage's tuning, or say why it stands.
- placed: A6

## LN431

- at: 2026-12-18T07:41:55.875Z
- by: maintainer
- rule: players.growth-use still failed at A3's gate after its fix round (round 3, a advisory): untrusted: no reading at runs/delve/lab/growth-use.json: pnpm sim:growth --game delve --hard --out runs/delve/lab/growth-use.json (with the measuring player's flags). It was carried here as open tuning (LN377), not sent round again at A3: take it with this stage's tuning, or say why it stands.
- placed: A6

## LN433

- at: 2026-12-18T17:02:57.712Z
- by: maintainer
- rule: This round was taken up on a second machine on 2026-12-18 at 17:00 UTC, with new agents that continue from the notes files. Only what the lane's head 748b4a873 holds came across, with the reports in run/results/A4/r1/p0 and the notes. Every change a notes file describes that was never committed is gone and is made again from the notes: the fixer's Lamp-eaters order in content/act3/fights.ts, its test in test/act3.test.ts and pack.test's first-wave table. Scratch files are gone too. Check the tree before trusting a notes line. A seat whose work is all in the lane returns its report as written and repeats no long measure the lane's tree still stands for; the fixer makes its lost change again, runs its tests and the game's loop, and repeats no bench.
- placed: A4

## LN438

- at: 2026-12-18T22:05:43.147Z
- by: owner
- rule: On Hard, block world still asks something of the player once a run is rolling: the later acts are measured and tuned against the build that leaves Act 1 strong, and the tricky opening is kept as it is.
- quote: it's tricky to get started (in hard mode) but very easy once you get a run rolling. Perhaps this is simply me being greedy; I'll try another run where I really conserve because in general in these games I tend to play greedy.
- mark: guideline, loose
- placed: A6

## LN439

- at: 2026-12-18T22:05:43.147Z
- by: owner
- rule: An upgradeable card offered late in a run arrives near the tier the deck has reached, so that a card offered in Act 3 can be worth taking over what the deck already holds.
- quote: it's rarely worth taking upgradeable cards later on because they all start at tier 1 and if you've done a good job of keeping up most of your deck is going to be at the current tier.
- mark: instruction, kept
- placed: A4

## LN440

- at: 2026-12-18T22:05:43.147Z
- by: owner
- rule: Of the upgradeable cards offered, half arrive at the current tier and half one tier below, so that Act 3's offers are tier 3 or tier 4.
- quote: maybe make half of them the current tier and half a tier below, so like your available selections for Act 3 are either T3 or T4.
- mark: example, loose
- placed: A4

## LN441

- at: 2026-12-18T22:05:43.147Z
- by: owner
- rule: A new card that is very strong stands as it is: Rain of Stones is checked only for whether it wins a run by itself.
- quote: some of the new cards, e.g. rain of stones, are incredibly powerful.
- mark: guideline, loose
- placed: A6

## LN442

- at: 2026-12-18T22:05:43.147Z
- by: owner
- rule: The rare light card that lifts the level of everything with a light leaves, when it moves to the side, a light that stays lit for the rest of the fight; that light counts as a light, and the card's reminder words say so.
- quote: the light the way IDK what it's called but it's the rare light card is supposed to bump the level of everything with a light but 1) because it moves to the side it only activates once per battle and 2) it should, itself, count as a light source. / I think it should create a persistent light if it's going to "move to the side"
- mark: instruction, kept
- placed: A4

## LN443

- at: 2026-12-18T22:05:43.147Z
- by: owner
- rule: Every card's and trophy's reminder words in block world's pool say what the engine does, and each mismatch is mended at its cause with a test.
- quote: some others don't seem to work properly. / stuff like the reminder text being off makes me wonder about how well it's coded.
- mark: complaint, kept
- placed: A4

## LN448

- at: 2026-12-18T22:05:43.147Z
- by: maintainer
- rule: Fix the instance the owner named: the reminder words of every card and trophy of block world's pool are read against what the engine does, by test where a test can read it, and each mismatch is mended at its cause; the count of mismatches is reported (from LN443).
- placed: A4

## LN444

- at: 2026-12-18T22:05:43.147Z
- by: owner
- rule: Block world has one count for light, the lights lit this turn: every card that makes a light or reads lights uses it, nothing else counts light, and the fight screen shows the count on its left.
- quote: we should probably have a single system for light, if cards are starting to reference light sources. So, like, how many lights do you have going at any given turn. / show this on the left
- mark: instruction, kept
- placed: A4

## LN445

- at: 2026-12-18T22:05:43.147Z
- by: owner
- rule: Worked edge is said in a few words and seen in the damage preview, so that a player understands it after playing, or it is cut or replaced.
- quote: also the whole "worked edge" I don't understand and the implementation seems jank.
- mark: instruction, kept
- placed: A4

## LN446

- at: 2026-12-18T22:05:43.147Z
- by: owner
- rule: A damage preview shows exactly what the fight then deals: for every card, trophy and status that changes a hit, the number previewed equals the number dealt.
- quote: it isn't showing up in the damage preview, which I really expect to be as accurate as actual combat implementations.
- mark: instruction, kept
- placed: A4

## LN447

- at: 2026-12-18T22:05:43.147Z
- by: owner
- rule: An effect that promises to fire more than once fires every time it promises: when an earlier firing removes what it was aimed at, the later firing lands on what stands next and is never lost.
- quote: Things that promise firing twice should, if the first fire would mine the ore out, fire after that as well
- mark: instruction, kept
- placed: A4

## LN449

- at: 2026-12-18T22:05:44.945Z
- by: owner
- rule: Block world drops the word 'worked': no card, rule, tooltip, glyph title or wiki page says 'worked edge', no edge carries a mark the player cannot see, and 'Work' keeps one meaning, the Work, the turn's act.
- quote: yeah that was my confusion. We are overloading the word "work" / I thought it was an upgraded card
- mark: instruction, kept
- placed: A4

## LN450

- at: 2026-12-18T22:05:44.945Z
- by: owner
- rule: A rule term's root is used for one thing in a game's words, and a mark a card counts is something the screen shows.
- quote: yeah that was my confusion. We are overloading the word "work"
- mark: complaint, kept
- placed: A4

## LN451

- at: 2026-12-18T22:05:44.945Z
- by: maintainer
- rule: Fix the instance the owner named: block world uses 'work' for two things, the Work (the turn's act) and a 'worked' edge: 'worked' goes (from LN450).
- placed: A4

## LN452

- at: 2026-12-18T22:05:46.651Z
- by: owner
- rule: Block world's pool holds enough cards that put Cracks on a foe that has none, at more than one rarity and on more than the front foe, so that a player offered a card that reads Cracks can expect to find a starter.
- quote: how do I give a foe cracks? not seeing a lot of cards that do it
- mark: complaint, kept
- placed: A4

## LN453

- at: 2026-12-18T22:05:46.651Z
- by: maintainer
- rule: Fix the instance the owner named: few cards put Cracks on a foe that has none (Wedge on the front foe, Plug Drill when laid on the face), against eight things that read Cracks: more starters are added, at more than one rarity and on more than the front foe (from LN452).
- placed: A4

## LN456

- at: 2026-12-18T22:07:11.053Z
- by: maintainer
- rule: The designer's decision on LN449 and LN445 (the smith's cards, with no 'worked' mark): they count what stands on the row. Temper counts edges; Draw the Edge and Edge on Edge read edges, not a mark; Anvil, Keld's Mark and Hone do something a player can see (lift tiers, or another plain act of the round's choosing); Keld's Heirloom needs a new reason to be a rare; Bellows Chain follows Temper. Choose between two counts on measurement and say which and why: every edge to the right, or the edges raised at the forge (an edge above its starting metal, which shows on the card and is what LN449's second sentence took the word to mean, and which gives the smith a reason to take and raise edges late, beside LN439). Read why the earlier rounds ruled metal out before choosing. Every edge counting makes the count larger, so set the steps on measurement, down from strong. Whatever these cards add shows in the damage preview through the same function as the fight (LN446).
- placed: A4

## LN457

- at: 2026-12-18T22:07:12.272Z
- by: maintainer
- rule: How LN446 is met in this game: the damage preview and the fight's resolution are one function, and a test over the whole pool holds it: for every card, trophy and status that changes a hit, on many seeded positions, the number previewed equals the number dealt. It fails before the mend on the instance LN445 names.
- placed: A4

## LN458

- at: 2026-12-18T22:07:13.457Z
- by: maintainer
- rule: How LN447 is met in this game: decide what a later firing lands on when an earlier one mines the ore out (the designer's reading: the next ore), say it in the card's words where it needs saying, and test every repeat effect in the pool, not one card. The test fails before the mend.
- placed: A4

## LN459

- at: 2026-12-18T22:07:14.659Z
- by: maintainer
- rule: How LN442 and LN444 are met: one count, the lights lit this turn; the rare light card, when it moves to the side, leaves a light that stays lit for the fight and counts in that one count; every card that makes a light or reads lights uses the count and nothing else counts light; the fight screen shows the count on its left; each fault of LN442 has a regression test that fails before its mend.
- placed: A4

## LN460

- at: 2026-12-18T22:07:15.884Z
- by: maintainer
- rule: How LN452 is met: the quarry road gets more cards that start Cracks on a foe that has none, at more than one rarity and on more than the front foe; A3 round 2's rule that Quarryman's Bar and Brittle Ground add only to a foe already cracked is kept if its reason still holds, with starters added beside them; names and numbers are set on measurement. The round also reads the other statuses and roads for the same shape (few starters, many readers) in the pool's own table and reports what it finds.
- placed: A4

## LN461

- at: 2026-12-18T22:07:17.111Z
- by: maintainer
- rule: How LN439 and LN440 are met: LN440's split (half of the upgradeable cards offered at the current tier, half one tier below) is built first as given, with a dated comment; its numbers may then move on measurement, toward LN439's principle that a card offered in Act 3 can be worth taking over what the deck holds. Old saves still open.
- placed: A4

## LN462

- at: 2026-12-18T22:10:44.106Z
- by: maintainer
- rule: Round 2's parts, by seat. The three acts as round 1 wrote and joined them are in the lane (its head holds them, with the Lamp-eaters fix) and are carried over whole, as the send-back's own list of what was not faulted says: each author reads its act once against the rows below and changes in it what they need. Beside its act, author-act-one takes the light (LN442, LN444, LN459) and the starters of Cracks (LN452, LN453, LN460); author-act-two takes the smith's road without the word 'worked' (LN449, LN445, LN450, LN451, LN456) and the late offers (LN439, LN440, LN461); author-act-three takes the preview that is the fight (LN446, LN457) and the later firings (LN447, LN458), and owns the one function the preview and the fight share: the other seats write what their cards need of it in their notes files and leave its file to that seat. The integrator joins the three, then reads every card's and trophy's reminder words against the engine over the whole pool (LN443, LN448) and reports the count of mismatches mended, writes the art handoff again, and runs the whole-game loop. Each fault a person reported gets a regression test that fails before its mend. Seats work in one lane at once: checkpoint your own paths often, and run only your own tests until the integrator's join.
- placed: A4

## LN463

- at: 2026-12-18T22:13:43.294Z
- by: maintainer
- rule: The harness can now read a count whose work shows steps later (ask A3-counts-later, answered): in mechanics/noise/counts.ts the count 'toward' states lands: 4 and claims does: [{ move: 'spurs', when: 'foes' }], with the comment above the claims brought up to date; 4 is the module's own timing. content.counts-explained is read again after it.
- placed: A6

## LN464

- at: 2026-12-19T01:19:48.552Z
- by: owner
- rule: Block world offers its Cairn cards to a deck that holds no Drive Home: a card that is good by itself is offered by itself, and no road's cards wait on that road's scaler being in the deck.
- quote: we should offer cairns without drive home because cairns are often pretty good.
- mark: instruction, kept
- placed: A4

## LN465

- at: 2026-12-19T01:19:48.552Z
- by: owner
- rule: Block world's common cards include several that put Cracks on a foe that has none, and one of them is a common that hits and cracks in one card.
- quote: Crack needs more common cards that add some crack, because of how many cards there are devoted to adding crack where crack exists but so few that create crack, so we need a common that does damage and cracks.
- mark: instruction, kept
- placed: A4

## LN466

- at: 2026-12-19T01:19:48.552Z
- by: owner
- rule: A trophy or card whose words give something to every foe as a fight opens gives it to a foe that enters the fight later too.
- quote: Artifact that makes everything cracked doesn't fire on new entrants.
- mark: instruction, kept
- placed: A4

## LN467

- at: 2026-12-19T01:19:48.552Z
- by: owner
- rule: Block world holds one to three cards or trophies made to join two of its main roads (Cairns, lights, Cracks, walls), so that a deck built across two roads is not worse than a deck built on one.
- quote: it's also good to have like 1-3 cards or some artifacts that are intentionally synergistic with the main strategy lines, because otherwise it's too incentivized to go mono-strat.
- mark: guideline, loose
- placed: A4

## LN468

- at: 2026-12-19T01:19:48.552Z
- by: owner
- rule: Lamp Niche gives the walls beside it a light that stays, in place of standing itself.
- quote: Something like, lamp niche makes it that adjacent walls gain a persistent light (instead of staying).
- mark: example, loose
- placed: A4

## LN469

- at: 2026-12-19T01:19:48.552Z
- by: owner
- rule: Block world's events are drawn at random from a pool, each offers two or three choices, and no event simply hands over a card: a choice costs something or bets something.
- quote: events kinda suck, there should be a random pool, each with like 2-3 options. guaranteed getting a card really loses its luster in the end.
- mark: instruction, kept
- placed: A4

## LN470

- at: 2026-12-19T01:19:48.552Z
- by: owner
- rule: The Deep King's assistants' items carry no counter: each item is shown as it is gained, since a run gains one or two of the four.
- quote: if there are 4 items on the deep king's assistants, we shouldn't have a counter; we should simply show the items when they're acquired as you can only practically get one or two per run.
- mark: instruction, kept
- placed: A4

## LN471

- at: 2026-12-19T01:19:48.552Z
- by: owner
- rule: Block world is drawn in real voxels: the room, the blocks, the tools, Wren and every foe are built from cubes on a grid with low-resolution pixel textures, drawn in code, and the game does not look like the other games.
- quote: the graphics need to be more minecraft-like; these aren't really voxel they look too similar to the other Astra slop. Spin up an astra agent for this.
- mark: instruction, kept
- placed: G4

## LN476

- at: 2026-12-19T01:24:53.332Z
- by: maintainer
- rule: How LN466 is met: Bag of Wedges gives its Cracks to a foe that enters the fight later, as it gives them to every foe when the fight opens; the same is read over every trophy and card in the pool whose words give something to every foe as a fight opens, and each one that misses a later arrival is mended the same way. One regression test fails before the mend: a fight where a foe enters on a later turn while the trophy is held.
- placed: A4

## LN477

- at: 2026-12-19T01:24:54.828Z
- by: maintainer
- rule: How LN464 is met: the offer no longer ties Cairn cards to Drive Home; a deck without Drive Home can be offered them. The other roads' offers are read for the same tie (a road's cards offered only once its scaler is held), and each tie found is removed unless the card truly does nothing without the scaler, which the round reports card by card.
- placed: A4

## LN478

- at: 2026-12-19T01:24:56.070Z
- by: maintainer
- rule: How LN465 is met, with LN452 and LN460: several commons start Cracks on a foe that has none, and the first is a common that hits and puts Cracks on the foe it hits, in one card. Names and numbers are set on measurement; the starters round 2 added are counted toward this, not doubled.
- placed: A4

## LN479

- at: 2026-12-19T01:24:57.493Z
- by: maintainer
- rule: How LN467 and LN468 are met: one to three cards or trophies are made to join two of the four roads (Cairns, lights, Cracks, walls). His example is built first as given, with a dated comment: Lamp Niche gives the walls beside it a light that stays, in place of standing itself. The round then measures, with the game's own players at a small seed count, that a deck built across two roads on a bridge is not worse than either road alone, and reports the three numbers; the tuning stage measures it in full. A road that stays strong but one-dimensional is still a fault (his standing rule).
- placed: A4

## LN480

- at: 2026-12-19T01:24:59.005Z
- by: maintainer
- rule: How LN469 is met: events are drawn at random from a pool, each with two or three choices, and no choice simply hands over a card: a choice costs something (health, gold, a card, a light, a block of the course) or bets something (a draw from a few outcomes the words name). The events the acts hold today are rewritten into the pool, old saves still open, and the round reports the pool's size, how many events a run meets, and that the players' policy chooses among the choices.
- placed: A4

## LN481

- at: 2026-12-19T01:25:00.446Z
- by: maintainer
- rule: How LN470 is met: the Deep King's assistants' four items carry no counter. Each item is shown when it is gained, with its name and what it does, and the items held are shown where the player can read them in a fight. The words, the tips and the wiki say nothing of a count out of four.
- placed: A4

## LN482

- at: 2026-12-19T01:25:01.745Z
- by: maintainer
- rule: Round 3's parts, by seat. Round 2's work is in the lane and is carried over whole: nothing it built is taken out. Each author reads its act once against the rows below. Beside its act, author-act-one takes the fight-opening effects that must reach a later arrival (LN466) and the commons that start Cracks (LN465); author-act-two takes the Cairns' offer without Drive Home and the other roads' ties (LN464) and the bridges between roads (LN467, LN468); author-act-three takes the events (LN469) and the assistants' items, the client's drawing of them included (LN470). The integrator joins the three, reads the new cards' and trophies' reminder words against the engine, writes the art handoff again, and runs the whole-game loop. The fault a person reported (LN466) gets a regression test that fails before its mend. The look (LN471) is not this round's: another agent redraws the scene on its own branch, so no seat changes how the room, the blocks or the figures are drawn. Seats work in one lane at once: checkpoint your own paths often, and run only your own tests until the integrator's join.
- placed: A4

## LN490

- at: 2026-12-19T05:51:53.321Z
- by: maintainer
- rule: The graphics loop (pnpm gfx --game delve) is red on the lane on one thing: the title screen holds 31 words against its budget of 30 (client/facts.tsx budgets.title), since the hook in game.json was reworded on the trunk (ce99a7eac). The hook's words stand as they are. Round 3's integrator makes the title fit without touching the hook (the budget or the other words on the title), so the graphics loop is green.
- placed: A4

## LN491

- at: 2026-12-19T08:04:56.992Z
- by: maintainer
- rule: The voxel look (LN471) is in the lane since f8be7de73: the rooms, blocks, tools, Wren, every foe, the cards' pictures, keepsakes and marks are drawn in code from grid models under client/skin (voxels.ts, cast.ts, land.ts, rooms.ts, cards.ts, keepsakes.ts, tools.ts), with no picture file. Round 3 builds on it: a new card, trophy, event or assistant's item gets its drawing from those models, never a picture file or art.tsx's old file table; a new foe or thing gets a model. The palette check of LN9 (client/test/palette.ts, look.test.tsx: no screen led by red plus orange or by near-black) and voxels.test.tsx hold over what round 3 draws.
- placed: A4

## LN670

- at: 2026-12-20T17:31:33.155Z
- by: owner
- rule: Block world's title is DELVE, in capitals, everywhere a player or visitor reads the game's title (the title page, the page's title, the shelf, the wiki); the title is set in one place; the game's id, address and save keys stay, and the King Below stays the name of the person in the story.
- quote: I would like to rename King Below to DELVE!
- mark: instruction, kept
- placed: A5

## LN671

- at: 2026-12-20T17:31:33.155Z
- by: owner
- rule: Wherever block world names its mountain to the player, the mountain is Slop Mountain.
- quote: The mountain can be named "Slop Mountain"
- mark: instruction, kept
- placed: A5

## LN672

- at: 2026-12-20T17:54:11.548Z
- by: owner
- rule: Block world's title is Delve! (capital D, lower case, with the exclamation mark), in place of DELVE in LN670; the title lives in one place, and a test holds only that the places a player reads it read that one string, since he expects to change it again.
- quote: Let's compromise and make the title "Delve!" I will probably change it a couple more times :-/
- mark: instruction, kept
- placed: A5

## LN678

- at: 2026-12-20T19:36:37.515Z
- by: maintainer
- rule: content.act-seams still failed at A4's gate after its one fix round (round 4), and its failure leaves the game playable: act 1 ends and act 2 begins with no scene: no closing, no opening, no scene on the next act's first row. It was carried here (LN385), not sent round again at A4: take it with this stage's work, or say why it stands.
- placed: F1

## LN679

- at: 2026-12-20T19:36:37.515Z
- by: maintainer
- rule: content.core-share still failed at A4's gate after its fix round (round 4, a band): cairn: 0 trophies act on it (none), 0 of them making or spending it; at least 3, one making or spending it. Its payers are unread, not none: course.cairns stood on no card's or trophy's probe (none held it and its count's set builds none), so nothing could be seen to pay it. It was carried here as open tuning (LN377), not sent round again at A4: take it with this stage's tuning, or say why it stands.
- placed: A6

## LN680

- at: 2026-12-20T19:36:37.515Z
- by: maintainer
- rule: content.counts-explained still failed at A4's gate after its fix round (round 4, a band): noise toward the next mark (noise.toward) (read on runs whose deck holds delve_mattock, delve_temper, delve_fold): it stood in 79 fights of 24 runs and showed what it does in 0 (taken away on 574 steps, the step went otherwise in 0 fights): a person plays a run and does not see what it is for. It says: "Digging and the cards that ring fill it. When it reaches the mark the dark hears me, and someth. It was carried here as open tuning (LN377), not sent round again at A4: take it with this stage's tuning, or say why it stands.
- placed: A6

## LN687

- at: 2026-12-20T20:57:17.395Z
- by: maintainer
- rule: content.boss-threatens still failed at A4's gate after its fix round (round 4, a band): the boss reading runs/delve/lab/boss.json (180 fights); untrusted: the measuring player is the cause (a search 5 times as wide, scored by the same leaf, beat the play made by more than 1 HP in 61 of 1631 turns (3.7%, over the line of 2.0%), by 34.03 HP on average; runs/delve/lab/player-cause.json); the line: after 2 turns of set-up (boss.setup†), at most 25% of a boss's turns do nothing to the pla. It was carried here as open tuning (LN377), not sent round again at A4: take it with this stage's tuning, or say why it stands.
- placed: F3

## LN688

- at: 2026-12-20T20:57:17.395Z
- by: maintainer
- rule: story.seams still failed at A4's gate after its fix round (round 4, a advisory): story rule default 8 (a default of this story's method; advisory: a list, it blocks nothing): Every seam between acts has a closing that names what ended, a heal, an opening that names the next boss or goal, and no fight before the next safe place. bible: examined 2, found 0 seam 1-2: boss-close > rewards > closing > heal 100%/90% of missing HP > act-card > opening > safe > case seam 2-3: boss-clo. It was carried here as open tuning (LN377), not sent round again at A4: take it with this stage's tuning, or say why it stands.
- placed: A6

## LN689

- at: 2026-12-20T20:57:17.395Z
- by: maintainer
- rule: words.cold-read-list still failed at A4's gate after its fix round (round 4, a advisory): nothing examined: the gate could not make the frame facts for the tree it gates: the facts are of client build 7071fca4a19d, the client under the root is be02b73a7282: run `pnpm gfx`. It was carried here as open tuning (LN377), not sent round again at A4: take it with this stage's tuning, or say why it stands.
- placed: A6

## LN748

- at: 2026-12-21T11:22:01.570Z
- by: maintainer
- rule: This round's measuring job stands at 26 of 30 chunks and its result (run/results/A5/r2/p0.json) says complete false, because the top rung's runs on confirm seeds 106, 108, 113 and 117 on Hard (pnpm sim:runs --game delve --bot c3 --policy games/delve/players/run-policy.json --hard --seeds confirm --from 106 --runs 1 --workers 0) do not end in 15 minutes where the other 46 of seeds 100 to 149 take 9 to 509 seconds, and the chunk took 391 seconds before the rollouts player was changed to take the best ends as candidates (sim encounter-search and turn-search): before anything else find on one of those seeds with one thread why the run is that slow, mend the cause with a test that bounds the work of a turn, then start the job again from the lane (it keeps its chunks) and read the whole measure, never a part of it, and while the job runs start no other heavy command
- placed: A5

## LN749

- at: 2026-12-21T15:21:33.323Z
- by: maintainer
- rule: content.fire-census still fails after A5's one fix round (19 cards no player plays and the keepsake Lucky Coin never held; section 4 of run/results/A5/r2/p1/solo.md gives the lab's reading and the drafter's weight of each) and it does not stop play, so by LN385 it is this stage's first work: make each of the 20 worth taking with a change the lab backs or say why it stands, read the census again (pnpm sim:coverage, then the check content.fire-census), and say in your report whether it passes; the reference level was closed at A5 for this failure alone while the ladder passes (the reference wins 153 of 300 on Hard, 58 points over the rung below on reaching the final boss), so read A5 r2's report as the certificate and tune by it.
- placed: A6
