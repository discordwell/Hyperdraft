# T7 r1 p0: unit-7-words (the unit "words")

Stage T7 (the slice) of `delve`, round 1, lane graphics (`yard-trunk-lanes/graphics`). My two paths are
`yard/games/delve/client/index.tsx` and `yard/games/delve/client/intro.ts`. Both are uncommitted, and neither
changes `shape.tsx`.

## What was done

- **`index.tsx`, the client's wiring.** It calls `defineGame<Shape>` with `Shape` from `shape.tsx` and each export from
  the file that the table in `shape.tsx` names. `gestures` comes from `gestures.tsx`, the fight unit's. The template's
  inline gestures are gone. `audio` and `hooks` are null.
  - The title and the hook are the manifest's, through the build's env. With no env (a test), the title falls back to
    the id, so no line carries the title (LN12).
  - `words` is exported by name, so a test can read it.
  - `drawers`: `{ deck: "Deck" }`.
- **`keywords`.** These are the course's terms as the cards' text says them, each with a tooltip in a person's words
  (WORDS.md). The shell marks a keyword only in a card's rules text (`ui/card/keywords.ts`), in any case and with a
  plural s.
  - The 12 terms: Width, Work, Guard, tier (its tooltip names the five tiers), front, seam, ore, noise, lit,
    night thing, built thing, the Fell.
  - "the Fell" keeps its article, so the verb "fells" is never marked.
- **`intro.ts`, the run's introduction (LN33).** It tells the story's first two scenes (`a1.intro`, `a1.call`) as one
  would tell them across a table. Wren and the splinter come first, then the night that does not end, then Aldous
  Stowe by name, then what she is doing:
  > You're Wren. Where you live, the sun really does go down into the ground each night and come back up each morning.
  >
  > One night the village well filled with light. You pulled up the bucket and found a splinter of the sun in it. The splinter kept tugging toward the ground.
  >
  > When morning should have come, it stayed dark. Then an old man named Aldous Stowe climbed out of the well. He said he had taken the sun down to his hall below, where it would always be day, and he asked everyone to come down too. Half the village went, and your mother was the first to go.
  >
  > Since then something has blocked the well, so you're digging your own way down, and the splinter shows you which way to go. You want to get the sun back and bring your mother home.

  `who`: "Wren". `doing`: "digging down to bring back the sun and her mother".
- **The cold read** (the architect's bar for the intro):
  - Each draft went to a fresh reader: `claude -p`, opus, with no tools and no settings.
  - Each reader saw the title page (title, hook, NEW RUN, SETTINGS) and the lines, and nothing else.
  - Each reader answered WORDS.md's three questions for each line, then said who the player is and what they are
    doing, what they did not understand, what reads stilted, and what they would cut.
  - The page went through five drafts. Every reader named Wren. From v2 on, every reader said she is digging down to
    get the sun and her mother back.
  - Each round fixed what its reader stumbled on:
    - v1's readers asked why she digs instead of climbing down the well. Line 4 now says the well is blocked.
    - They asked whether the mother is the goal. Line 4 now says so.
    - "keeping the sun" made Stowe sound kind. He now says he has taken it.
    - "pulling downward" had an unclear subject. The line now says the splinter tugs.
  - The rounds are in `run/notes/T7-r1p0-unit-7-words.md`.

## Verification

- **The contract.** `index.tsx` and `intro.ts` typecheck against `shape.tsx`'s export table. The check used a scratch
  mirror whose sibling files declare only the contract's types, with `tsc --preserveSymlinks`. It is green. When a
  stub is planted with a wrong type, `index.tsx` fails at that member.
- **In the lane.** `tsc -p games/delve/client` reports no error in `index.tsx` or `intro.ts`. The lane's other errors
  are in sibling units' files, which are still being written (`beats`, `fight`, `grid`, `table`, `views`).
- **At run time.** A scratch probe loads the client with stub siblings. The id is `delve`, and the intro's `who` is
  Wren. It runs the shell's `keywordsIn` over every card's text at tiers 1 to 5. All 12 keywords are marked
  somewhere, and nothing else is marked (Pick: Width, seam, ore).
- **Not run.** `pnpm gfx`, `gfx:input` and the gate are the integrator's. The model readers' intro question
  (`node harness/readers/stage.ts --game delve --question intro`) needs recorded frames. `screen.intro-read` is gated at
  G4, J1, F1 and F6, not at T7.

## For the integrator and the other units

- **The intro needs a frame.** The frames unit scripts the intro frame tagged `intro` (`INTRO_TAG`). The reader stage
  then reads `INTRO` from these files.
- **Watch: every starter card shows as upgraded.** The pack's card views say `upgraded: true` at slate (tier 1), which
  is every starter card. The shell's `Card` draws a "+" and an inner frame for that. A face built with
  `upgraded: c.upgraded` (the template's `faceOf`) marks every card in the first hand as upgraded. This is for the
  fight and pages units' faces.
- **Watch: the text game's names carry ids.** The text game's row syntax names cards as "Cairn+ #7". If the Work's
  name (`turn.work.name`, the engine unit's `turn.tsx`) is built from it, the "+" and the uid reach the player
  (WORDS.md rule 7). The architect's example ("Work: Pick on 2, Chisel on 3") is clean.

## Decisions the owner would have been asked

| What | The other way | Evidence | To overrule |
|---|---|---|---|
| Keywords are only the terms the cards' text says. Rise, Ravenous, "stands" and "used up" are left out. front, ore, noise, lit, night thing, built thing and the Fell are added | The architect's list (Guard, width, the five tiers, Rise, Ravenous, stands, used up, the seam, Work) | The shell marks keywords only in card text. No card text says Rise, Ravenous, "stands" or "used up": T5 r4 spelled those out, and a status chip carries its own words. The probe shows every kept term on real cards | Add or remove entries in `words.keywords` |
| The intro speaks to the player as "you" ("You're Wren"), and tells the past in the past tense | Third-person narration, as the bible's narrator speaks | The hook says "you". All five cold readers named Wren as the player | Rewrite `INTRO.lines` |
| Line 4 says "something has blocked the well". That is the Great Tor from `a1.house`, not named | Leave why she digs unsaid, or name the Great Tor | The first reader's first question was why she digs instead of climbing down. Naming the Tor adds a name the screen has not shown (WORDS.md rule 3) | Edit line 4 |
| Aldous Stowe's whole name, with no "thirty winters" and no long frost | The call scene's backstory | The architect asked for him named as the call scene names him. Readers rated every line needed, and one would cut his first name. His why belongs to later scenes | Edit line 3 |
| The cold reader is a headless `claude -p`, cold each round | The harness's reader stage on recorded frames | The reader stage needs frames that do not exist yet. Its gate is G4's | Run the reader stage at G4 |

## Late notes

Read at the start, at each append to my notes, and before finishing: LN1 to LN35, with no new rows.

- **LN33**: taken. `intro.ts` is the game's own intro from the story's first scenes. The template's intro is gone.
- **LN34**: taken. Every string in my files is held to WORDS.md: the intro was read cold five times, and each tooltip
  is a plain sentence with no id.
- **LN12**: taken in passing. No line carries the title or the hook.
- **LN7**: taken in passing. Every name used is the story's own.
- Every other row is another stage's or another unit's (listed in the result).

## Open

- **The model readers' intro question has not run.** It needs the integrator's recorded frames, and its gate is G4's.

## Left

- The integrator's steps: the build, `pnpm gfx`, `gfx:input`, the screens and the gate.
- The asks `T3-course-screen` and `T3-course-screen-r2` are the integrator's, from the screens unit's draft. I answered
  and declined no ask.
