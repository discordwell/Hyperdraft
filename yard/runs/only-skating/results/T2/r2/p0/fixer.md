# T2 r2 p0, fixer: the referee's three findings, mended

Stage T2 (story, cast and world) of `only-skating`, round 2. Lane: gameplay. Written 2026-12-19. Paths are from the
lane's root or the run folder.

I took the three findings the referee gave the fixer (`run/results/T2/r2/p0/referee.md`, section 3). They were against
the gate's own words. I took nothing else: the seven items of section 4 are later stages', and section 5's readings
are the owner's.

Files changed: `yard/games/only-skating/bible/story.ts`, `docs/yard/only-skating/story/synthesis.md`,
`yard/games/only-skating/test/story.test.ts`. No file shrank.

## Finding 1: the lord's staff (worst 2)

- **Changed.** Synthesis section 4: Lord Alabaster keeps the frock coat, the lens and the gloves, carries no staff
  (research row xenos-22), and fights with nothing in his hand. Section 12, to T6 and G1: "The Attendants carry
  staves with a blade lit cold white, never green ... Their lord carries no staff (xenos-22)." No line or picture of
  the bible gave him one, so the bible needed no change for him.
- **The Attendants' light.** The referee asked to say their lit cores are not green (row xenos-29). The bible's glance
  now reads "a blade with a core lit cold white", with a comment naming both rows. The synthesis says the same in 5.3's
  table and bullet, and twice in section 12: in the light of each place and in the hand-off on the look. The gods' light stays black and violet, so the two do not mix.
- **Test.** `test/story.test.ts`, "the collector's design": "gives the lord no staff, in the plan or in a picture of
  the bible" reads every sentence and table cell of the synthesis and every line and picture note of the bible.
  "lights the Attendants' blades in a colour of the game's own, never green" reads the glance. Both failed before the
  mend.

## Finding 2: a test that pinned Velvet's wording (worst 1)

- **Changed.** The test "has the salesman name the way out of a debt by an example, at the first home" is gone. It
  passed only while a line held "something good, like a seven-twenty". Three tests replace it, and they read no
  line's wording:
  - "gives the 720 as the only way out of a debt in no line or string": no sentence names the 720 with "only", "just",
    "nothing but", "unless" and the like tied to it, or calls it the only way. "like", "such as" or "say" before the
    720 marks it as an example.
  - "tells the 720 alone from one of a class, on sentences of its own": proves the detector catches four faulty
    sentences and passes three good ones.
  - "states the way out at the first home, before she can owe, as the class of Ultimates (LN509)": the first home's
    `states` holds `price.later`, and that fact names the class. A picture may carry it.
- **Velvet's line is unchanged.** T7's cold read may now say it again without failing a test.

## Finding 3: eight small faults in lines and picture notes (worst 1)

Each line was changed in the bible and in the synthesis's tables.

| Where | Was | Now | Test that failed before the mend |
|---|---|---|---|
| `gods/offer/act-2` | "we can give you a little more air. we'll take it out of you later." | "we can give you a little more. we'll take it out of you later." | "names no gift in a line of the gods, since a stop shows only some of them" (reads the gift names from `mechanics/debt/hub.ts`) |
| `a1-boss` | Scuff: "All I've got is a board and a zine." | The base's "I've got a board and a zine." | "has her claim to own nothing but what she names in no line" |
| `a3-ditch`, way in | The zine: "This concrete ditch is older than any skatepark." | Cut. The way in is a picture: "A long concrete ditch of a lost age on its plinth, roped off on brass posts." | "has the zine tell no history" |
| `a3-ledges`, way in | The zine: "This plaza has a hundred ledges. Skaters used to get thrown out of it every day." | "This plaza has a hundred ledges. Grind every one." A dare, and the same thing the trick asks | "has the zine tell no history" |
| `a1-bells` | The zine: "... Ring one on your way down." The trick: "Ring every bell on the way down" | The zine: "... Ring them all on your way down." The trick is unchanged | "has a zine dare ask for no less than its spot's trick" |
| `a2-late` | The Cook: "Bring her here and there's a leg in it for you." | "Nibs! Bring her here and you can eat first." | "has no brute name a cut of her" |
| `a2-late`, picture notes | The Cook calls "through cupped hands, from the camp", then picks Nibs up by his bib | He stands "on the old highway in front of his camp ... with Nibs beside him" | "puts no speaker both far off and at hand in one scene" |
| `a2-pots`, picture note | "cooks stirring them with shovels" | "cooks stirring them with long spits" | "puts no broom, cloth, mop, fork or shovel in a party's hands or in a picture" (shovel added to the list) |

The Cook's reward is "you can eat first", not the referee's "the first bowl": "bowl" is a skate word on the voice
page's list, and Act 2 has a bowl fight.

Synthesis section 7's counts now read: 124 lines and 11 story strings, 1,064 words, and four spots that keep a zine
note. Section 15 now reads "Four zine notes are kept and ten cut". Every changed line was read for "and" chains and
for sayings. The round's test of those holds.

## Checks run, at my head

| Check | Result |
|---|---|
| `test/story.test.ts` | 73 pass. The 9 new tests failed on the base for the faults above |
| The game's tests, `games/only-skating/test/` | 33 files, 560 pass |
| Typecheck, `games/only-skating/tsconfig.json` | No error |
| `pnpm yard check --stage T2 --game only-skating`, in the lane | 16 of 17 pass, and all five gates pass. `story.seams` (advisory) fails on the pack's seams, as at the referee's read (its tuning 1, T4's) |
| `belongs.py check` over the bible and the synthesis | None in the bible. In the synthesis, founder-19 twice: the founder table's own row names, as in round 1 |

## Decisions

- **The blade's colour is cold white.** The alternatives were to name no colour, or to write only "not green". The
  evidence: row xenos-29 gives the green to the theme's setting, the referee asked for the cores to be called not
  green, and naming a colour gives T6 something to draw. The gods' crack is black and violet, and the places' lights
  are warm, so white stands apart from both. To overrule: change the glance in `bible/story.ts` and the colour list in
  the test.
- **a3-ledges keeps its note, as a dare.** The referee offered to keep the first sentence or cut the note. The first
  sentence alone is neither a warning nor a dare, which the voice page requires, so a dare that matches the trick
  follows it. Cutting it would make a sixth fight that is a picture both ways. To overrule: cut the note in the bible.
- **a1-bells changes the dare, not the trick.** Asking for every bell keeps the trick's size and its tip. To overrule:
  set the trick to "Ring a bell on the way down" and the dare to match.
- **a3-ditch is cut as the referee asked.** That makes five fights that are pictures both ways: `a1-pilgrims`,
  `a1-walker`, `a2-pots`, `a2-road` and now `a3-ditch`. Until something draws a fight's way in, those five open and
  close on nothing (the referee's tuning 2, T4's). To overrule: give the Ditch a warning the picture cannot give.

## Done and open

**Done.** All three findings are mended at their cause, in the bible and in the synthesis. Each has a test that failed
before the mend. Finding 2's test is replaced by three that read no line's wording.

**Open.** None of my own. Still open from the referee, and not this seat's:

- The gameplay loop's client step is red in this lane (asks `T2-lane-art`, `T2-client-pins`). The client's tests pin
  none of the lines changed here.
- `story.seams` lists the pack's seams until T4 places the page before each act's first fight (ask `T7-act-seams`).
- 35 ways out and 5 ways in are pictures that nothing draws yet (ask `T2-close-picture`, tuning 2).
- The graphics lane's `art/tables.ts` still gives the Attendants a broom and a cloth. T6 draws in code this round
  (LN526), from the synthesis's section 12, which now gives the right hands.
