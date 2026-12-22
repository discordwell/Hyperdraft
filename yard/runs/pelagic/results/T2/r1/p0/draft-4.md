# T2 r1 p0 draft-4: report

The story draft is `docs/yard/pelagic/story/draft-4.md` in the gameplay lane (940 lines). It is one whole blind draft
committed to one design. Notes are in `run/notes/T2-r1p0-draft-4.md`.

## The design in brief

- **The hook.** A famous fisherman is going down to the bottom of the sea to land the giant squid your town has
  talked to for as long as anyone remembers, and you're going down after him in a glass ball with your gran.
- **The title.** *Pelagic* is kept (LN2001, LN309). The two alternatives were checked: *Deep Calls Deep* (no work holds
  it, but it sits near Nauctis's "deepcalling") and *The Long Line* (a 1993 film).
- **The frame, this seat's own.** No frame was given. Jowan's town has callers: people born with light in their hands,
  whom the deep answers when they ask. Captain Ambrose Trigg, the most famous fisherman alive, was Gran's pupil and
  never could make his hands light. He comes back to land the Neighbour, a squid bigger than a fishing boat that lives
  in the trench below the town. Jowan (17) and Gran (Kerensa, 82) go down after him in the town's glass globe. The
  globe sinks by its weight and rises once, by dropping its ballast, so the ways above shut. That physics is why the
  run page dims the gullies not taken (B5.27-run-page).
- **The acts and bosses.** Each act is one of the sea's real zones (LN2002):
  - Act 1, *The Dim*: the Oarfish, staked across the Narrows by Trigg.
  - Act 2, *Midnight*: the Ghost Net, Trigg's trawl. He cut it loose with his deckhand Tobin still on it.
  - Act 3, *The Floor*: Trigg himself over the Well, with a lamp that copies Gran's call.

  The Oarfish and the Ghost Net are fought to be freed. Every boss's reason is said in spine scenes before its fight.
  The last fight is a duel against a man with a deck of his own (LN2003, LN2029).
- **The run between fights.** Gran's chart, drawn in glowing paint on sailcloth, is the canyon seen from the side.
  - Every stop shows its kind in plain key words: Fight, Hard fight, Unknown, Wreck, Ledge, Nettie, Boss.
  - Every fight is painted the colour of its water, so a lopsided deck can pick its fights (L23).
  - The services are stops on every act's chart, offered the same way in each (B5.14-office): the Ledge (rest or a
    lesson, one or the other) and Nettie's hatch (the shop and card removal).
  - Events have 2 or 3 options each, and none simply hands over a card (LN2015).
- **Pelagic's own colours (LN2027).** Four colours, each named for something the deep lives on: Glow, Drift, Murk and
  Vent. "Snow" is avoided because it is Magic's word.
- **The collectible (default 6).** The creatures Jowan cuts free come back round the globe at Trigg's fight. They are
  drawn as the creatures themselves, never as a count (LN2016). The fixed piece is the oarfish; the cap is three
  besides it; the floor is two.
- **The spine and pool.** Every scene has a way in and a way out (L111). The pools hold 17, 14 and 12 pieces, with
  follow-ups in each act. Three sample runs are told as a player would tell them.
- **Tone and structure.** There is no genre turn (defaults 2 and 7 not taken). Nobody dies, and no creature is killed
  on screen.
- **Screens.** The intro has three pictures, and each seam has its cutscenes with word counts. The ending is six
  pictures; the loss is one.
- **The screen list.** All 39 rows are marked: the reference's 15 and Arena's 24. The names were checked against both
  `parity.json` files by script, and all 39 match.

## Checks run, and what they found

- **The names search.** `python3 -B yard/tools/research/names.py search` ran over five sources on a copy of the
  research folder in this seat's scratch, so the research's own `names/searched.json` is untouched. It covered 33 names
  in all.
  - These names were rejected: Vell (Marvel's Mar-Vell), Jago (the real research submersible JAGO), Jory (a 1973 film,
    a novel and a Steam game) and Loveday (a lady detective's series). Several Cornish surnames were rejected too.
  - "The Freed" turns up chiefly in books on freed slaves. It is therefore a working word only, and the Act 3 call is
    *It Followed Us Down*.
  - MusicBrainz answered HTTP 503 for some names, and the other sources answered.
- **The titles check.** `python3 -B yard/tools/research/titles.py check --dir docs/yard/pelagic/research` ran over 96
  names and scene titles. The final run exits 0. Earlier runs caught three names, each now changed: "The Dark" (a set)
  became *Midnight*; "Salvage" (a card) is a common noun only; "Snowfall" (a card) became *It's Snowing*.
- **The belongs check.** `python3 -B yard/tools/research/belongs.py check --dir docs/yard/pelagic/research
  docs/yard/pelagic/story/draft-4.md --section "10.1"` exits 0 against the 299 belongs rows.
- **Rows read by hand.**
  - Mothlight's "Midnight Sound" (house-37) is near Act 2's *Midnight*. The name is kept as the sea's own zone word.
  - Nauctis's "deepcalling" (owned-30) is near the callers. The draft bars any compound of "deep" and "call".
- **Citations.** Every row and question id the draft cites was checked against `yard/harness/ledger/rows.json`, the
  research's belongs files and research.md 9.1, and the wrong ones were fixed. For example, "B5.13" became no
  citation, and Mothlight's foe names now cite house-38.
- **Targets.** `yard/harness/targets.ts` holds no word budget for a cutscene, so the draft states none. Its Words
  column only counts.
- **No story gate was run.** There is no bible yet; the synthesis writes `bible/story.ts` and `bible/screens.json`.

## Late notes

There are 40 rows, LN2001 to LN2040, read at the start, at each append to the notes, and before finishing.
- **Taken:** LN2001, LN2002, LN2003 (the story's part), LN2015, LN2016, LN2022, LN2026 and LN2027.
- **Given silhouettes to use:** LN2037 (T6). Section 12 gives the hero, the villain, an enemy of each act and a
  bystander each a silhouette.
- **Not mine:** the rest are placed in other stages, or are the King Below's.

## Done and open (P17)

**Done.**
- The whole story draft, in sections 1 to 14.
- Every proper name checked three ways.
- Both parity tables marked.
- The research's T2 questions answered (section 12).

**Open.**
- The synthesis must search its picked names into the research's `names/searched.json` (research.names-searched).
- The synthesis must write the screen marks to `bible/screens.json` (parity.screen-list).
- The bible's cutscene limit is unset. Act 2's close is the longest cutscene, at 40 words (story.seams).
- T3 decides what the freed do in Trigg's fight (story.collectible).
- T3 keeps the Neighbour's rise free of any announced turn (L75).
- A1 numbers the opening choice, the events' payouts and the stops.
