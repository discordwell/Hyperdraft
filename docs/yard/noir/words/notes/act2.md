# Act 2 notes

The act2 section of Her Mark's words (2026-12-09): 393 rows in `sections/act2.keys.json` (358 built, 35 planned).
Output files: `sections/act2.words.json`, `act2.read.md`, `act2.pictures.md`, `act2.facts.md`.

## Progress

- [x] Read worker.md, WORDS.md, VOICE.md, voice-decision.md, first-run.new.md, sections/README.md, the 393 keys.
- [x] Read STORY.md sections 1 to 11 (Act 2: 5.2, 6.2, 7.2, 9, 10).
- [x] Read bible/story.ts (Act 2), the built Act 2 content (cases, leads, hooks, people), the client's LineBubble,
  story-v2/BUILD.md C2 to C7 (the plan's Act 2 lines, which v3 keeps except where its 5.2 and 6.2 say).
- [x] Write act2.words.json from a scratch table (scratchpad decisions.py, index + old-text prefix asserted per row):
  393 rows (193 kept, 90 changed, 110 cut) and 27 new strings.
- [x] act2.read.md (79 screens: 54 on the route, 25 for the rest), act2.pictures.md, act2.facts.md.
- [x] Read aloud: fixed Rosa's Last Call close (gave her a reason now: "Get that out of my bar"), the shift boss's
  "That's five tapping" (now "five of them tapping"), Dot's Section Four line (names Number Nine in her mouth).
- [x] Counts (census word rule): per row 3927 -> 1687; each string once 3805 -> 1495 (tally.ts on act2.read.md agrees,
  1495). Route (Part 1, tally.ts): 750 words each once, 400 in sentences; the built walk's Act 2 rows met (screens
  115-212) were 923 words, 750 in sentences.
- [x] Checked against the committed seams and chrome sections: the Fish Trucks' arrival is the evening paper (its card
  now has no line); the seams' handbill says GORSKI FOR MAYOR (the Rally's banner words dropped); Feld in his apron;
  chrome's names (Hired Gun, Miner, the union man, Mayor Hale) used in the italics. Final counts: per row 3927 -> 1663;
  each string once 3805 -> 1471 (769 in sentences, 129 painted, 573 labels); 193 kept, 89 changed, 111 cut, 27 new.
- [x] Committed and pushed: 54e9a234d on yard-words.

## Decisions (2026-12-09)

- Route for act2.read.md: the plan's Act 2 on the owner's walk, Hard: day 1 Section Four, 2 Last Call, 3 off,
  4 Down Number Nine, 5 Benny's Envelope, 6 off, 7 The Sergeant's Game (Rosa Hears Things), 8 Pour Night, 9 off,
  10 The Deacon's Furnace, 11 The Last Rally, 12 Sluice Gate Nine. Every other case in part 2.
- Row rules: case openings (case card) cut; lead text (turned over) cut; leadHooks become the bringer's one speech or
  null when title + picture say it; hands lines cut (pin); closes become one speech by the portrait, or picture-only
  where no portrait; fights keep at most an opening line and one beat line.
- Bringers (the seams writer pictures the arrival; these faces go in the lead card's corner): Section Four Dot;
  Last Call Rosa; Hill Account Dot; Benny's Envelope Benny; Sergeant's Game Rosa; Rosa Hears Things Rosa; Bag Man Rosa;
  Pour Night a painted note; Deacon's Furnace Gorski; Down Number Nine Nell; Steward's Report Nell; Glass Plates the
  receipt from the Steward's close; Molly B., Fish Trucks, Wake: Feld the cobbler; Rye Under the Bread Doc;
  Numbers Man, Pit Mouth, Raid Wagon, Coffee, Trolley: none (title and picture).
- Coyle is named only where the line says who he is (Gorski's Furnace lead) or painted (COYLE BROS.).
- The midpoint lead's rows (a2_midpoint_union_hall_thursday_night) become Down Number Nine's (story-v2 BUILD C4);
  the Last Rally is fixed, no lead card, named "The Last Rally" over its first frame.
- Casebook meanings: exhibits as noun phrases (they are inlined after "Writes in the casebook:"), events as sentences.
- Slot duplicates (a planned row replacing a built row's slot): the string sits on the built key; the planned row is
  null with "replaced: on <key>", so words count once.
- [ ] Write act2.read.md, act2.pictures.md, act2.facts.md
- [ ] Read aloud; tally before/after; commit and push (only my paths).
