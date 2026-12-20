# T7 r1 p0 unit-7-words: the first minute, the game's words, the forms

The words unit of the slice, round 1, 2026-12-20, in the graphics lane of pelagic. Here `client/` means
`yard/games/pelagic/client/`. Built to the architect's contract (`run/results/T7/r1/p0/architect.md`, `client/shape.tsx`);
no change to `shape.tsx` is needed.

## What was done

- **`client/index.tsx`**: the client. `forms: ["desk", "phone"]` (LN2009). `words` is exported: the manifest's title and
  hook (the build's env first, the manifest itself in a test), the intro, the credits, and `words.ts`'s words. Gestures
  come from `gestures.tsx` and views from `viewsOf(DRESS)`. `audio` and `hooks` are null, and `clientWith(dress)` is kept.
  The title says the hook alone, "You are an octopus fighting your way down to a dead whale." (LN2064d, with a dated
  comment).
- **`client/intro.ts`**: three pictured screens (B5.24-intro-pictured), each line the bible's own sentences said by its
  speaker. The intro is 48 words, where the pack's is 63 (LN2045, LN2061a):
  1. Whisk: "Is it asleep?" Maren: "No, Whisk, it's dead. It's going all the way to the bottom."
  2. Old Hollis: "One of those feeds the bottom for years." Maren: "Then that's where I'm laying my eggs."
  3. Carmine: "That whale is for my pack, every bit of it." Maren: "It's a big whale." Carmine: "It's a big pack."

  Screen 3 is the villain as he first comes, from a1-call, which no page of the run plays. `who` and `doing` are the
  pack's. The pictures are `panel/intro_1..3` (`ART.intro`).
- **`client/words.ts`**:
  - `KEYWORDS`, the shell's keywords, read from `yard/games/pelagic/wiki/terms.ts`, which is read and never changed
    (LN2087). A word is a keyword when the wiki's matcher finds a term by it in the cards' text at every tier a run
    reaches, or in the keepsakes' text. Each meaning is that term's `short`, so a tip says what the popout says (LN2011,
    LN2061b). That makes 36 keywords.
  - Through is left out. The shell marks keywords in any case, so Through would mark "lives through the hunt's turn" on
    nine texts (ask T7-keyword-case).
  - `kindsOf`: the follower, trick and source tags say what their terms say. The Silt tag says what it does.
  - `DRAWERS`: The Gang, Map, Keepsakes.
  - `WORDS`: the one table. It reads the units' tables together: `SAY`, `ORDER`, `STOP_WORDS`, `GANG_WORDS` and
    `SHOP_WORDS`.
- **`client/hard.ts`**: HARD says only what Hard does with this pack. The template said "Harder fights.". On this pack
  no foe, no fight and no heal differs on Hard, so the line reads: "You start with a Silt card in your deck. It does
  nothing, and it can never be cleaned out." The line follows the pack by itself if gameplay gives Hard more (ask
  T7-hard-same).
- **`client/dress.tsx`**: no dress. The fight stands on the whole page, and END TURN keeps its plain words on the fight
  page's own control (L61, `screen.dress`). `Model` is now imported from `shape.tsx`.
- **`client/credits.ts`**: none. The bible holds no `credits/` string, there is no audio table, and the look is code.
  `pnpm yard check --check page.credits-shown --game pelagic` passes: nothing to credit.
- **`client/audio.ts`**: unchanged code. Its comment now says the ambient bed (LN202) is the audio stage's (J1, G5).
  Nothing is written under `yard/games/pelagic/audio/`.

## Tests

`client/test/words.test.tsx` (14 tests) and `client/test/intro.test.tsx` (6 tests) all pass. tsc is clean on
`client/tsconfig.json`. On `client/test/tsconfig.json` the only errors left are in the frames unit's
`frame-claims.test.tsx` and `tips.test.tsx`.

Two regression tests each fail without their fix. I checked this by undoing each fix and running them:

- "leave out a word that would mark a plain word too", with "mark no word where the wiki finds no term": Through and
  "lives through".
- "says what Hard does with this pack, as the engine does it": the template's "Harder fights.".

The whole client suite: 160 of 164 pass. The 4 that fail are the template's frame, unclaimed and tips tests, which
belong to the frames unit. One of them, tips, fails on the fight unit's `end-turn` on the `fight-scry` frame, which
has no tip.

## For the integrator and the look unit

- `panel/intro_3` is now a1-call's picture: squid all round the gang, hundreds of them, flashing red and white, with
  the biggest close. It is not a1-intro's third picture.
- `panel/intro_2` is the shapes rising toward the whale, with the grey shark close by.
- `screen.intro-read` (G4) reads an intro picture as a stand-in when `art.picture` returns null (shell `introFacts`).
  So under LN2038 the art table should answer `panel/*` with the drawing made in code from `picture`, not from
  `standIn` alone.
- `facts.tsx` already scripts one intro frame for each screen from `INTRO`.

## Asks

- Filed:
  - `T7-intro-lines` (to gameplay): make the pack's intro these three screens, so the text game opens as the client does.
  - `T7-hard-same` (to gameplay): Hard changes only the Silt card. The bible's seams give Hard a heal of 0.9 against
    Regular's 1, and the economy gives 9000 to both.
  - `T7-keyword-case` (to harness): the shell's keyword marks ignore case, where the wiki's matcher holds a capitalised
    form to its case.
- None of the four T4 asks is this unit's. The integrator answers them.

## Decisions

1. **The third intro screen is Carmine's, from a1-call.** The other way was a1-intro's third picture, Bosun's warning
   and "Then stay close to me." The brief and the architect ask for the villain as he first comes, and no page plays
   a1-call. To overrule, replace `SAID[2]` in `client/intro.ts` with those a1-intro lines.
2. **Intro lines keep the bible's sentences whole.** They are cut by sentence and not reworded, so each is said as its
   speaker says it, and the text game can match it sentence for sentence. To overrule, edit `SAID` and the test "says
   each line as its speaker says it in the bible".
3. **Through gets no tip until the shell matches by case.** The other way puts Through's meaning on nine "lives through"
   texts. A shell that matches as the wiki does brings Through back with no edit here.
4. **Tend, and eat with the hunt's Eats, each have one meaning.** Each takes the meaning the texts use most, because
   the shell cannot tell the two cases apart (same ask).
5. **No dress, no sound.** The packet puts the fight on the whole page, and LN202 belongs to J1 and G5.
6. **The title and the hook fall back to `game.json`** through a JSON import, so a test reads what the build shows.
   vite builds that import. I checked this with a probe build in my scratch folder.

## Late notes

I read the file at the start, at each append to my notes, and before finishing. It holds 91 rows, LN2001 to LN2091,
and none was added while I worked. The rows I took are LN2001, LN2002, LN2003, LN2009, LN2010, LN2011, LN2022,
LN2027, LN2032, LN2033, LN2035, LN2038, LN2045, LN2046, LN2061 (a, b), LN2064 (d) and LN2087. Each is marked with how
in the result. The other rows are other units', other stages' or The King Below's.

## Open

- Through has no tip until T7-keyword-case lands. The hunt's Eats on Hollow Stone shows the eat order's meaning, and
  Cracked Jar's tend shows the Tend keyword's.
- The pack's intro still prints all of a1-intro and no villain (T7-intro-lines).
- On this pack Hard is Regular plus one junk card (T7-hard-same).
- The intro's pictures 2 and 3 are the template's stand-in until the look unit draws them, and they read as stand-ins
  until `art.picture` answers `panel/*`.

## Left

- The cold read (`node harness/readers/stage.ts --game pelagic --question words`) is the integrator's last step. I did
  not run it here.
- No sound: the ambient bed under the pages is J1's and G5's.
