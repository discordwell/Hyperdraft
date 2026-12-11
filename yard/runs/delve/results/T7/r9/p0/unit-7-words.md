# T7 r9 p0: unit-7-words

The words unit of the architect's plan. Lane `yard-trunk-lanes/words` at head 36e952401, nothing committed. My paths:
`games/delve/client/intro.ts`, `games/delve/client/index.tsx` and `games/delve/client/test/words.test.tsx` (new).

## What was done

**The intro** (`client/intro.ts`; B5.24-intro-pictured, LN47, LN68) is three screens on `INTRO_PANELS`, each
`panelKey(...)`, from story section 8 (bible `a1.intro`, `a1.call`), 55 words in all:

1. `panel/intro_meadow`: "You're Wren. You came into this valley this morning with nothing."
2. `panel/intro_dusk`: "By dark you have a pick, a door, and a house dug into the foot of the hill."
3. `panel/intro_night`: "That night a king climbs out of the hole at the top of the hill, and his things come down after him
   toward your door." Then the King: "You're building on my roof."

`who` is "Wren". `doing` is "defending her new house from the king and his things", which is what the three screens
say. The title page says the hook just before the intro, so the screens do not say it again.

**The words** (`client/index.tsx`):

- **The tier line** is built from `TIER_NAMES` and `tierName` (ask T4-tier-names): "From low to high, the tiers are wood,
  stone, bluesilver, lake-iron and roots-metal, then roots-metal +1 and on."
- **Out:** "the Fell" and "built thing". No card says either now, and a keyword shows only in card text.
- **In:**
  - "meadow": the meadow's dark, as the course words state it.
  - "beside the course": what Lampstone, Temper and Light the Room say.
  - "Cairn": Drive Home names it.
- **Reworded to the new story and to WORDS.md:**
  - "noise": "something down below hears it", not "the dark hears you".
  - "night thing": like a wolf or a risen stone.
  - "lit".
  - The plate's line: "A hit takes Guard before it takes health."
- **Title and hook** still come only from the manifest, through the build's env (LN12).

**Tests** (`client/test/words.test.tsx`, 9 cases):

- The intro is two or three screens of one or two lines, on the story's pictures in order.
- Each picture is the art table's when the art run has built it, and a stand-in otherwise.
- The intro names Wren.
- A speaker is named by the telling before speaking, and the King has one line (WORDS.md rule 3).
- Every keyword is one some card says at some tier. On r7's keywords this fails for "the Fell" and "built thing",
  which I checked against the lane's head with a scratch script.
- The tier line names `TIER_NAMES` in order. It fails on r7's "bare, slate, ..." line.
- No string names the old story (Stowe, splinter, sun, the well, the Fell, the village and the rest), a rule id, a stage
  or a workshop word.

**Checks run** (my files only, as the plan says):

- `tsc -p games/delve/client`: no error in `index.tsx` or `intro.ts`.
- `tsc -p games/delve/client/test`: no error in `words.test.tsx`.
- `vitest ... test/words.test.tsx`: 8 of 9 pass. The red case is "draws the art run's picture where it is built". The
  lane's `art.tsx` still serves the print's finals, so `panel/intro_meadow` reads null although
  `final/voxel/panel.intro_meadow.webp` exists. The look unit's `FINALS` (voxel) closes it. The integrator adds the
  built unit's `panel.intro_dusk` and `panel.intro_night` if the look unit lists files rather than globbing them.

## What I kept, and why

- **The template's way of reading the title and hook** (env set from the manifest by the shell's build). It is LN12's
  rule as the template does it.
- **Unchanged words:** the drawers, Guard's word and `GUARD_LINE`, and the course, Width, Work, front, seam and ore
  lines. Each is still true of the rules and plain.
- **The wiring of `defineGame`.** No dress frame is added, because the plan gives delve no dress.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Screen 3 drops the story's "the big rock on top of the hill gets up" and keeps "his things come down after him toward your door" | Keep the rock and drop the things, or let screen 3 hold three lines | The architect's contract and the shell's `IntroScreen` say a line or two. Screen 3's picture is the crag out of its hole with the King after it, so the picture shows the rock. Delve's fights have no opening line (`content/fights.ts` `opening: null`), so this line is the only one that says why wolves come to the door | Put the bible's line back in `intro.ts` and cut another |
| The intro does not say "so you dig down to him" | Add the hook's second half as a line | The title page shows the hook right before the intro, and WORDS.md rule 5 asks for fewer words | Add a line to screen 3 or 2 |
| `doing` is defending the house, not digging down to the King | The run's whole goal | `doing` is a newcomer's answer from the screens alone (`screen.intro-read`'s question) | Change `doing` with the line that says it |
| No "worked edge" and no "King's Folk" keyword, though the plan lists both | Add both | The shell marks keywords only in card text (`ui/card/keywords.ts`, read only by `Card.tsx`). No card says either: Temper's words name the cards (T5 r4 S31), and the King's Folk appear on the run page. Both would never show. The new test fails on such a keyword | A card's text says the word (gameplay), or the shell gains a glossary page (harness) |
| The plate's line becomes "A hit takes Guard before it takes health." | Keep "Hits take Guard before health." | WORDS.md rule 1: nobody says the old line aloud. The plate is every figure's, so it names no wall | Put the one string back |

## Asks

None filed. This unit closes **T4-tier-names**: the tier line is read from `TIER_NAMES` and `tierName`, and a test holds
it. It also closes its part of **T4-pack-names**: `intro.ts` no longer tells the dropped story (Stowe, the well, the
sun), and no keyword names the Fell. The integrator answers both.

## Late notes

I read LN1 to LN111 at the start, at each append to my notes and before finishing. No row was added while I worked.

- **Taken:**
  - LN12: title and hook from the manifest only.
  - LN33, LN47, LN68: the intro written as three `Intro.screens`.
  - LN34: every string held to WORDS.md.
  - LN7, LN48: the new world's names, nothing from the list, the story cut to three screens.
  - LN43: the intro stays.
  - LN37 (2): the plate's word stays Guard.
  - LN31 (3): no first-game word in my strings.
  - LN17: no harness gap was met.
  - LN21: the decisions above.
- **Not mine:** the rest are other stages' or other units' rows. The result lists each with its reason.

## Open

Nothing of my own.

## Left

- The look unit's `art.tsx` serving `panel/<id>` from `final/voxel`. Until then one words test is red.
- `panel.intro_dusk` and `panel.intro_night`: the built unit's batch. Until they are built they draw as stand-ins.
- The intro's frames, one per screen tagged `intro` and `intro-screen:<n>`: the frames unit.
- The cold read of these lines, `pnpm gfx` and the gate: the integrator's.
