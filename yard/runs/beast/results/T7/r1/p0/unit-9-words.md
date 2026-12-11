# T7 r1 p0: unit-9-words

The `words` unit of the architect's plan (`run/results/T7/r1/p0/architect.md`). Lane: graphics
(`yard-trunk-lanes/graphics`). Paths are from the lane's `yard/` folder. Nothing is committed.

## What I did

Three files, all mine by the plan:

- **`games/beast/client/intro.ts`**: `INTRO`, three pictured screens from the story's opening (`bible/story.ts`
  `a1-intro`, `a1-call`; story synthesis 8). Pictures are `ART.intro(1..3)`. Each screen has two lines. There is no
  narrator: every line has the speaker's name over it, taken from the bible's cast.
  1. The Beast: "Hi, everybody! I'm the Beast. My cell's got no lock, because I've never once wanted to leave it."
     The Beast: "That's ninety-nine days in here, and tomorrow makes a hundred!"
  2. The Beast: "Every door in the Site just opened at once, and there's a little old man holding mine." The Porter:
     "After you."
  3. The Beast: "No, no. After you." The Beast: "I had one day to go! Right, everybody back in."

  `who`: "the Beast, a monster who loves his cell". `doing`: "putting everything that broke out back in its cell
  instead of escaping".
- **`games/beast/client/index.tsx`**: the client. It is `clientWith(DRESS)` over the exports in `shape.tsx`'s table:
  engine, slice, cues, art, stage, skins, glyphs, gestures, facts, frames and `viewsOf`. It exports `words`:
  - title and hook from the build's env (no line holds them, LN12);
  - the drawers "Deck" and "Map";
  - the plate's shield: "Block", with "Hits take Block before health. It lasts until your next turn." (core
    `turn.ts`: Block goes as his next turn starts);
  - fifteen keywords, one for each game term on a card: Frighten, Loud, bar, Block, pen, loose, door, day, rattle,
    pot, Hype, dare, Exhaust, kind, status.

  Together, the keywords put the pen's rules on the first hand, each a hover away: a thing runs in when its Fright
  reaches its nerve, every point past the nerve pushes 1 harder, the bars must meet the push or the pen bursts, and a
  shut door takes the bars with it. This is the screen's half of M1 and M3 (LN43). The numbers in the rattle, day and
  dare lines come from the pen's and the dare's tuning, so they follow A6.
- **`games/beast/client/test/words.test.tsx`**, 10 tests.
  - The intro: three screens with the story's pictures in order, a line or two each; not the template's intro; every
    speaker is one of the story's cast; screen 1 says the name `who` gives; whole sentences, nothing from the workshop.
  - The words:
    - every keyword is marked on some card's text, by the shell's own matcher (`keywordsIn`);
    - every term the chassis capitalises on a card has a keyword;
    - the tooltips say the rules' numbers;
    - none of the game's own words holds a word from the voice page's period list (`harness/readers/voice.ts`);
    - no string matches the research's belongs list.
  - Each test fails on its fault. I checked four mutations: a keyword no card says, Hype dropped, "containment" in a
    tooltip, and "YouTube" in a tooltip. Each failed the right test, and the file was restored.

**Verification.**

- `tsc -p games/beast/client` and `tsc -p games/beast/client/test`: no error in my files. The 9 errors left are in
  `fight.tsx`, `pen.tsx`, `table.tsx` and `mechanics/pen/words.ts`, the work of other units still in progress.
- `node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/words.test.tsx`: 10 of 10 pass on
  the lane's client as it stands, with the fight unit's `gestures.tsx` in place.
- `python3 yard/tools/research/belongs.py check` finds nothing in `index.tsx` or `intro.ts`.

## Decisions the owner would have been asked

| # | What | The other way | Evidence | To overrule |
|---|---|---|---|---|
| 1 | The keywords are the terms the cards' text says. Terms only a plate says (nerve, push, panic, held, a class, Shaken, Riled) are left to the plates' own tooltips. Terms only a trophy says (burst, cell, forfeit, Safe, Euclid, Keter) wait on ask T7-trophy-keywords. | The architect's list of 21 terms | The shell marks a keyword only in a card's rules text (`ui/card/Card.tsx` `RulesText`, `ui/card/keywords.ts`). A trophy's text prints plain (`ui/Offer.tsx`). So a keyword no card says is never shown. Delve's client keeps the same rule. | Add the terms to `words.keywords` and drop the test "marks every keyword on some card's text" |
| 2 | Two lines a screen. Screen 1 leaves out Ruth's line, and his "Ninety-nine. One more day." becomes "That's ninety-nine days in here, and tomorrow makes a hundred!" Screen 3 leaves out the Counting Man's "One. Two. Three." (the picture shows him), and "Right. Everybody back in." becomes "I had one day to go! Right, everybody back in." | All the bible's lines, three to five a screen | The brief and `screen.intro-pictured`: "a line or two". WORDS.md rules 4 and 5: whole sentences, and fewer words. VOICE.md: the host talks in whole, cheerful sentences. | Edit the lines in `intro.ts` |
| 3 | Each of the Beast's lines has his name over it | His lines as the telling's own, with no name, as delve's narrator | VOICE.md: "There is no narrator"; he tells his own video. The dress's fight captions name "The Beast" the same way (`dress.tsx` `speakerName`). | Drop `by` from his lines |
| 4 | The day tooltip states the default variant's rule (the door locks at 100 days) | A line true under both variants | `GameWords` is fixed for a build, and the variant is picked at a new run. Only tuning mode offers count-up (`NewRun.tsx`). | Make the line variant-neutral in `index.tsx` |
| 5 | The dare tooltip says "prize money" | "gold" | It is the rules' word for the run's money (mechanic synthesis 5 and 10.2; `VALUE.prize`) | Change the word in `index.tsx` |

## Asks

- **T7-trophy-keywords** (to harness, filed): mark the game's keywords in a trophy's rules text (`ThingOffer`,
  `ThingHeld`) the way a card's text marks them.

## Open

Nothing of my own.

## Left

- The cold read (`node harness/readers/stage.ts --game beast --question words`) and the intro readers run on the
  integrator's build, after `pnpm gfx`.
- `panel.intro_2` is drawn as its stand-in until the packet unit's batch paints it.
- Under the count-up variant (tuning mode only), the day tooltip gives the default's lock.

## Late notes

Read at the start, at each append to my notes, and before finishing: LN6 to LN44.

- Taken: LN6, LN7, LN8 and LN9 (the intro: he is the Beast, who loves his cell, on day ninety-nine of a hundred; the
  Site breaks out, and he puts everything back in rather than leave), LN11 (the cheerful host over the Porter's quiet
  line), LN12 (no real names; the belongs test and the harness check are clean), LN18 (his video: he tells it, and his
  name is over his lines), LN24 and LN25 (the words stay plain; no site's name), LN43 (the keyword tooltips carry the
  screen's half of M1 and M3; the module half is the module unit's).
- Not mine: LN10 (card names, A3); LN13, LN14, LN31, LN32, LN33, LN35, LN36 and LN38 (the mechanic's and module
  stages'); LN15 (T2); LN16 (T6); LN17, LN26 and LN27 (the dress unit's); LN19 and LN28 (dress, packet, look); LN20 (the
  harness); LN21, LN22, LN23 and LN40 (pages, look, fight); LN29 and LN34 (the screens unit's); LN30 (A3); LN37, LN41 and
  LN42 (T5); LN39 (A1); LN44 (A2).
