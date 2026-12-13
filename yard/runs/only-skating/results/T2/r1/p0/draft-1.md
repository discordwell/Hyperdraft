# T2 r1 p0, draft-1: the story, written blind

Stage T2 (story, cast and world) of `only-skating`, round 1, the draft seat `draft-1`. Lane: gameplay. Paths are from
the lane's root. Written 2026-12-13.

## What was done

- **The draft:** `docs/yard/only-skating/story/draft-1.md` (uncommitted; the stage's end commits it). It holds all the
  brief's parts: the hook in one sentence and as a player would say it; three titles checked and the pick; the
  villain and why each boss must fall, in the words read before each fight; a recurring cast with wants, fears, lines
  and who introduces whom; twenty-seven parties on known tropes, each with its own want; the world, act by act, with
  ground and light; the run between fights, with the run page drawn as a thing of the world; each act's spine and
  pool, with links, optional steps, the turn and its hints, the collectible; three sample runs; the intro, the seams,
  the ending and the loss; the screen list against both parity tables; every proper name checked.
- **The frame.** No seat frame is given, so the draft joins the research's Frames 1 and 2. In a grim far future, an
  ancient collector, Lord Ashlar, lifts a kid's skate spot (Aggie's, in the war-city of Penance) out of the street and
  carries it to his gallery under the front. Scuff skates after it. The Levy wants her loot; Big Pot's Greedyguts want
  to cook her; the dark gods speak through carved faces, sell power now and send bailiffs later, unless she lands a 720.
  The turn: the collector skated once, and collects the spots he can no longer skate.
- **The villain graph.** Lord Ashlar pays the Levy (Act 1's boss, the Provost), lends Big Pot his pot (Act 2's boss), and
  is Act 3's boss. He is met in the intro and at Act 1's midpoint.
- **The owner's example (LN264)** is built as given, dated 2026-12-13: the faces say "Yeah, consequences are for other
  people." when she lands a 720 while she owes.

## Checks, with exit codes

| Check | Exit | Result |
|---|---|---|
| `python3 -B yard/tools/research/belongs.py check --dir docs/yard/only-skating/research docs/yard/only-skating/story/draft-1.md` | 1 | one row only, founder-19, on two lines of section 10.2 that must quote the founder's table's own screen names so the marks match; no name of this game is listed |
| a script comparing section 10's marked screens with `yard/harness/reference/parity.json` and `docs/yard/only-skating/research/parity.json` | 0 | 39 of 39 lines marked, no stray mark |
| web searches for the titles and new names, 2026-12-13 | — | *Only Skating* and *Off My Ground*: no work found; *Old Gloves* is a 2005 novel, kept only as a nickname. Dropped for collisions: Gorgers (a Warmachine warbeast), Sworn and Forsworn (a 2025 game; a Skyrim faction), Steadfast (an Elder Scrolls Online order), Concord (a 2024 game) |

`pnpm yard check --stage T2` was not run: its checks read `bible/story.ts` and `bible/screens.json`, which the
synthesis writes and this seat does not (the brief's paths). The draft was written to the story checks' rules instead:
`packages/lint/src/story` was read, and the hint counts (1, 2 and 3 by act, as `tease.ts` counts them), the kit's
dealing (fixed piece in Act 3, carried pieces from earlier acts' optional steps, elite finds in Act 3, as
`collectible.ts` deals them) and the hook object's words (as `hook.ts` reads them) were set to match. Section 13 hands
the synthesis the bible's parts by name.

## Decisions

Also in the draft's section 14.

- **The frame: a collector who lifts skate spots, and was a skater.**
  - Alternative: the research's Frame 3 (the gods as bored lenders) or Frame 4 (the empire's side).
  - Evidence: research 4.1; Q-xenos-3 asks the collector for his own reason to push rather than keep; real owners
    changed the ground against skaters (research skate 5.1, xenos 3.2).
  - Overrule: replace the draft's sections 1, 3 and 7.4.
- **The collector is the villain behind every boss.**
  - Alternative: the dark gods behind the bosses, or no villain.
  - Evidence: B5.14-villain; the gods must sell and not hunt (what-binds section 4).
  - Overrule: drop the ties in section 3.
- **No clock anywhere** while the owner's ask `T1-session-clock` is open.
  - Alternative: the founder's session clock.
  - Evidence: L75.
  - Overrule: the owner's answer at stop 1.
- **"Booty" said once, by the Provost, in its loot sense, with one trooper laughing.**
  - Alternative: never say it, or lean on the pun.
  - Evidence: research 4.2, grimdark 5.
  - Overrule: cut the laugh or the line.
- **The title stays *Only Skating*,** and the owner's opening line is not used, as it is that setting's tagline with one
  word changed (LN274, grimdark-3).
  - Alternative: *Off My Ground*.
  - Overrule: pick it and sweep it (B5.17).
- **Twenty-seven parties, with a cut order** for A3 if the art cannot carry them (draft section 13).
  - Alternative: the five LN269 names only.
  - Evidence: LN273 asks for as many as possible; research 3.4 prices a party at 12 to 15 pictures.
  - Overrule: cut from the bottom of each act's pool.

## Late notes

Read at the start, at each append to my notes file, and before finishing: LN257 to LN274, 18 rows, unchanged.

| Row | Status | How |
|---|---|---|
| LN257 | not mine | the sixth game was started at T0 |
| LN258 | taken | a grim dark far future where the hero only skates; every fight is a session at a spot, every hit a trick |
| LN259 | taken | the Levy wants her loot, paid in what it takes; the Provost says "booty" once |
| LN260 | taken | the Greedyguts want to eat her; Big Pot is Act 2's boss |
| LN261 | taken | Lord Ashlar wants her off every fine floor he counts as his; not a lawn |
| LN262 | taken | the dark gods' power is chosen at *The Faces* and the Faces stops, and always bills later through the bailiffs |
| LN263 | taken | a 720 landed while she owes lets the debt go; the gods name the feat at the bargain |
| LN264 | taken | the owner's line as given, dated 2026-12-13, said by the faces on the 720 |
| LN265 | taken | the names and designs are the game's own because the session declines that setting's, never for its maker's objection |
| LN266 | taken | nothing of that setting's names, characters, designs, text or look; the names check is clean but for founder-19 |
| LN267 | not mine | the finish is T6's; the places are written for a cold, weighty light (draft 5.2) |
| LN268 | taken | no copyright notice and no line saying so |
| LN269 | taken | every party a known trope drawn the game's own way (draft 4.2) |
| LN270 | taken | the collector is Lord Ashlar, with a name and design of his own; the theme's name is never used |
| LN271 | not mine | the style candidates are T6's |
| LN272 | not mine | the style candidates are T6's |
| LN273 | taken | twenty-seven parties across three acts, each with its own want |
| LN274 | taken | the parties are roles and wants with names of the game's own; the opening line is not used |

## Done and open

**Done:** the draft written whole; the names check and the screen-list comparison run; the titles and new names
searched; the decisions above recorded.

**Open:**

- The story checks cannot read this draft until the synthesis writes `bible/story.ts` and `bible/screens.json`.
- The session clock waits on the owner (`T1-session-clock`); the draft takes no clock.
- The draft's lines have been read aloud by their writer only; the judges' read and the cold read come later.
- The cut order for parties waits on T6's art plan and A3.
