# A1 r1 p0: unit-2-story

Stage A1 (rules and engine) of `beast`, round 1, the architect's unit **story**. Lane: the gameplay lane of `beast`
(branch `yard/beast/A1`). Paths are from the lane's root. Nothing is committed.

**In one line.** The story's lines now say what each Act 1 room deals and what is always true when it is won. The
intro is one source, two lines a screen, with Ruth named on the first. The Beast speaks through core's `HERO`. Seven
asks are answered, and one is filed to graphics.

## What changed

| File | Change |
|---|---|
| `yard/games/beast/bible/story.ts` | The lines below. `CHALK` is gone, since no pool line says chalk now. `villain.first` is stated in *Cell One*, where Nan and the Beast say it. |
| `yard/games/beast/content/fights.ts` | `HOST` is core's `HERO`, not a literal `{ by: "augie" }` (LN161). The name stays because `test/map.test.ts` imports it, and that file belongs to the core unit this round. |
| `yard/games/beast/content/intro.ts` | Three screens, two of the bible's lines each. |
| `yard/games/beast/client/intro.ts` | The client draws the pack's intro, and its round-one copy is gone (ask T7-intro-lines). |
| `yard/games/beast/test/story.test.ts` | Five regression tests (below). |
| `docs/yard/beast/story/synthesis.md` | The rows these lines changed in 4 (the Counting Man), 7.1 and 8 are amended and marked "A1 r1". |

### The lines

| Scene | Was | Now | Why |
|---|---|---|---|
| intro, picture 1 | his line; Ruth; "Ninety-nine. One more day." | "Hi, everybody! I'm the Beast, and this is day ninety-nine in a cell with no lock. I've never once wanted to leave it." Ruth: (unchanged) | T7-ruth-cold, T7-intro-lines |
| call, picture 3 | "No, no. After you." / the count / "I had one day to go!" / "Right. Everybody back in." | The Counting Man: "One. Two. Three." "I had one day to go! Right. Everybody back in." | two lines a screen |
| *Shut Out* | Ruth: "She shut the shelter with me outside it." | "The Director shut the shelter with me outside it." | T7-ruth-cold |
| *Cell Nine* | "...It's been counting in here for years. I like it already." Ruth: "The Counting Man. Do not hide from it." | "...Whatever counted in here has gone, and rats and grey hands have moved in." Ruth: "This was the Counting Man's cell. Its page says, do not hide from it." | T7-cell-nine-line |
| *The Tenant* (a Hall Moth) | "This man's been in his cell for eleven years. He's reading the paper, and he says he's not going out in that." / "I've shut his door for him, and he waved." | "This man's been reading the paper in his cell for eleven years. A moth as big as a dog just got in." / "The moth's in a cage. I've shut his door for him, and he waved." | T7-tenant-moth, T5-room-story |
| *The Coat Rack* (an Office Chair hiding, two moths) | "There's a coat rack following me down the block, one step behind." / "It's in its cell, ..." | "There's an office chair following me down the block, one step behind, with a pile of coats on it. The coats are full of moths." / "The chair's in a cell, standing one step back from the door." | T5-room-story |
| *The Gym* (rats, a guard) | "Something in the gym is doing push-ups..." / "...I've chalked its count on the door." | "There's a night guard in the gym doing push-ups, and a swarm of rats doing them with him." / "They're shut in, and they're still doing push-ups." | T7-room-lines, T5-room-story, T7-close-true |
| *One Wish* (one Drain Hands) | "There's something very old in a cell lined with gold..." / "...It's back in its cell, holding the door shut." | "There's a cell lined with gold. Grey hands are reaching up out of its drain." / "It has to give me what I wished for. Its hands have gone back down the drain, and the grate's shut." | T7-room-lines |
| *Ten Thousand Years* (hands, a moth) | "...something's sitting very still in it." / "I've chalked its first day on the door..." | "...older than the Site. Long grey hands are reaching out through its bars." / "Its hands are back inside, and it's sitting very still." | the same class; T7-close-true |
| *The Mirror* (two moths) | "...I'm already locked in a cell." / "Whatever's in there has gone to hide behind my reflection..." | "...I'm already locked in a cell, and there are moths all over the glass." / "The moths are shut in, and I've turned the mirror round to face the wall." | the same class |
| *Two Guards* | "That's two guards in one cell, with a chalk mark on the door for each of them." | "Both guards are shut in, and one of them wants his net back." | T7-close-true |
| *The Drains* | "They're all in one cage, ..." | "The whole swarm's in a cage, and not one rat in it will keep still." | T7-close-true |
| *Two Chairs* | "They're in a cell with the door shut." | "Both chairs are shut in, and they've stopped rolling." | T7-close-true |
| *The Barricade* | "They've each got a cell of their own, ..." | "All three are shut in, and one of them wants to keep his helmet on." | T7-close-true, T5-barricade-close |
| *Side by Side* | "They're shut in together, ..." | "They're both shut in, and they seem happier." | T7-close-true |

The rooms keep what they deal, because T5 tuned the fights on them. Only the lines change. No room's name changed, so
the art handoff is not written again, and no picture is new (LN193, LN200).

## Tests

- `test/story.test.ts`, "a way out ... is true however the fight is won": no close of a room the pack deals claims a
  cell shared or kept apart, chalk, or days on a door.
- `test/story.test.ts`, "a room's lines name no kind of thing their room does not deal".
- `test/story.test.ts`, "a room's lines name a thing their room deals, in every room a reader found naming someone
  else".
- `test/story.test.ts`, "the intro and the first scenes": the pack's intro has a line or two a screen, with Ruth's line
  under her name on the first; Ruth's shelter line names the Director; the Beast speaks through `HERO`.
- Each test fails on the base bible. A scratch script read the base and the lane with the tests' own checks:
  - base: closes `guards, drains, chairs, barricade, pair, gym, years`; names `cell_nine: counting`; seven rooms name
    nothing they deal; screens `3, 2, 4`; the shelter line names no one.
  - now: every list is empty, and the screens are `2, 2, 2`.
- `client/test/words.test.tsx` "each a line or two" now reads the pack's intro. `test/probes-r8.test.ts` S2 still
  passes: the Beast, Ruth, the Porter and the Counting Man each speak before the first fight.

## Checks run

| What | Result |
|---|---|
| `tsc` on `games/beast`, `games/beast/client`, `games/beast/client/test` | clean |
| beast fast tests (`vitest --project game games/beast/test`) | 28 files, 575 tests pass |
| the 15 story checks (`story.*`) | 15 pass, the same as at the base |
| `page.every-card-renders`, `page.says-true` | pass, examining 25,931 and 59,923 |
| `engine.player-text-words`, `content.board-ways` | pass |
| client suite (`games/beast/client/vitest.config.ts`) | 256 of 259 pass |
| `pnpm play --game beast` | the intro reads as three two-line screens (below) |

- **The client suite.** The 3 failing tests (`fight.test.tsx`: two of the fallen's layout, one cell drawn round a
  painted thing) and `look.test.tsx` fail because the lane is a sparse checkout with no `art-runs/`. `look.test.tsx`
  stops on `ENOENT art-runs/yard-beast/final/gloss`. The lines do not cause them.
- **A failure that was mine.** My first cut of *The Tenant*'s and *Ten Thousand Years*' ways in broke into four
  captions, over the client's `CAPTION_LINES` (3; `dress.test.tsx`). Each is now two sentences of three captions at
  most.

The text game's intro:

```
The Beast: "Hi, everybody! I'm the Beast, and this is day ninety-nine in a cell with no lock. I've never once wanted to leave it."
Ruth: "Morning. Same rules as always. No boxes, no locks, and no counting."

The Beast: "Every door in the Site just opened at once, and there's a little old man holding mine."
The Porter: "After you."

The Counting Man: "One. Two. Three."
The Beast: "I had one day to go! Right. Everybody back in."
```

## Asks

- **Answered:**
  - T7-tenant-moth, T7-close-true, T7-ruth-cold and T7-cell-nine-line, the four this stage must close.
  - T7-room-lines, T5-room-story (every room it names is mended), T5-barricade-close and T7-intro-lines.
- **Filed:** `A1-nine-crowd`, to graphics. *Cell Nine*'s words now name the rats and grey hands that moved in. Until it
  is painted, its picture draws the tally marks, Ruth and the Beast, and no thing. The lockers' scene already stands
  its crowd (`CROWD`), so this asks the same of Cell Nine.

## Decisions

- **The intro drops "No, no. After you."**
  - The alternatives were to drop the Counting Man's count or to give screen 3 three lines.
  - Evidence: the shell and `client/test/words.test.tsx` allow a line or two a screen. `probes-r8` S2 needs the
    Counting Man to speak before the first fight, and the call is the title's words. Nan's scene says it: "That was
    the Porter at your door. Never tell him to go first." "I told him to go first."
  - To overrule: put the line back at the head of `a1-call` and choose which line on screen 3 goes.
- **One intro, in the bible's words.** The client's round-one copy is gone.
  - The alternative was to name Ruth in both copies.
  - To overrule: restore `ROUND_ONE` in `client/intro.ts`.
- **The lines change, not the deals.** The fights were tuned on these deals (T5).
  - To overrule: deal what the old lines named in `content/fights.ts` `PIECES`.
- ***The Mirror* and *Ten Thousand Years* are mended too.** No ask names them, but they are the class: their lines
  named a thing the room does not deal.
  - To overrule: restore their lines, and drop them from the story test's list.
- **No Act 1 pool close says chalk.** T7-close-true's reader took a chalk mark for the days on a door. The hook's chalk
  stays in the intro's picture and the act's close.
  - To overrule: put back a chalk line where no days can contradict it.

## Open

- `A1-nine-crowd` (graphics): *Cell Nine*'s picture until it is painted.

## What is not done

- `docs/yard/beast/words/VOICE.md` line 22 still quotes the old *Tenant* line as a right line. It is the voice page,
  outside this unit's paths.
- The new lines have no cold reader's answers yet (`readers/answers.jsonl` is keyed by text). The next words reading
  reads them.
- Not this unit's: T5-gus-early (A4: the lockers' close names Gus, whose lines are said after the fight and never
  shown), T7-won-speaker and T7-loss-report (A4), and the Counting Man's "Ninety." at *Cell Nine*'s close, which the
  pack does not say (it is a line by someone other than the Beast).
