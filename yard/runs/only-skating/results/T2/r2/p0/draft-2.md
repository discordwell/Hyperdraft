# T2 r2 p0 draft-2: report

The draft is `docs/yard/only-skating/story/draft-2.md` in the gameplay lane, written blind on 2026-12-19. It replaces
that seat's file from round 1. Notes are in `run/notes/T2-r2p0-draft-2.md`. Nothing is committed.

## What the draft is

- **The design.** The step-back keeps the story's outline, cast, parties, world and scene order (`run/journal.jsonl`,
  the step-back row). So the draft keeps the story the owner played. It writes every line again and mends what the
  last round left broken.
- **The frame.** No late note gives a seat its frame, so this seat takes the research's Frame 2: the collector's
  polished ground. The played story already holds it in Lord Alabaster, who lifts a square in Act 1, a crater in Act 2,
  and keeps them all in his dome in Act 3.
- **The hook,** 48 words where the last one had 54: "Skate to the oldest pool in a grim far future, with the army
  after your booty, the brutes after a meal, an old lord wanting you off his ground, and the dark gods offering help
  that never ends well unless you land a trick as big as a 720."
- **The title.** *Only Skating*, kept (LN309). It was searched in five sources, beside *Consequences Are for Other
  People* and *Off My Ground*, and no work has any of the three titles.
- **The villain.** Velvet, the gods' salesman, who asked never to fall and so never lands. The turn is still "I can't,
  kid." at the pool, with five hints, each given a plain reading.

## What changed, and why

- **Every line is rewritten for LN494, LN505 and LN506.**
  - Three rules hold every line (section 11.1). A line joins at most two clauses with "and". No line ends on a saying
    the speaker made up. Each line is said to someone, about what is in front of them.
  - About a third of the old lines are cut, because the picture already shows what they said.
  - Section 11.3 sets 25 of the build's lines beside what replaces each. They include "Everybody falls. You don't have
    to.", "There never is.", "We've got forever.", "The quick ones always taste best." and every story line the slice's
    cold readers failed or would cut.
  - A script read all 215 player lines. None holds two "and"s or runs past 25 words.
- **The new rules have a place in the world.**
  - Each kind of trick builds to its own Ultimate, and the 720 is spin's (LN509, LN522, LN533). Any Ultimate lets a debt
    go, and the gods say the owner's line, to the letter, at every let-off.
  - Riding on keeps the line (LN501), so neither the story nor the screen list mentions a bail.
  - The ending's *Other People* telling plays when any Ultimate let a debt go.
- **The last round's faults are mended in the story.**
  - Nibs breaks a board off Wheels's cart, not Scuff's (finding 1).
  - She drops into the Deep End only once, in the ending. Act 3's late scene now closes on the sand carts reaching the
    edge (finding 2).
  - Wheels says Velvet's name before his name is shown over a line. The cold read failed that line in the build.
  - Act 1's home no longer speaks of the stash. It reads right whichever order the engine plays the two in (ask
    `T7-home-order`).
  - The Field Kitchen's tip points at *The Larder*, which is now a hard fight of the brutes. *A Long Way for a Bag* is
    now a hard fight, so Act 3 has two hard fights of parties that recur (finding 9).
  - The Bailiffs' key is `daemons`, and the strings' paths are `sellers/...` (finding 8, ask `T7-story-ids`).
  - *Combat rewards* is marked changed (no keys), so it agrees with the top bar (finding 9).
- **Party names and looks.**
  - The Owing are renamed the Overdue. A gothic western roguelike called *The Owing* is coming to Steam, and its page is
    about debts never paid. *The Overdue* and *Overdue Skater* were searched, and no work has either title.
  - Each party's look now names a weapon that reads as one (LN520). The Attendants hold long staves with a lit core,
    not brooms.
  - The Licensed lose the seal on a ribbon, which was near the research's barred wax seals.
  - The Unbending stand in two pictures that every run sees (LN281).

## Carried, dropped, and why

- **Carried:** the outline, the cast, the fifteen parties and their wants, the three acts and their places, the scene
  order, the zine as hook object and run page, the turn, the ending that reads the run, the loss pictures, and the
  screen list's marks but one. The step-back keeps all of these, and the owner faulted none of them.
- **Dropped:** a third of the lines; the bail; the stash talk in Act 1's home; Wheels's line at the loss ("She got
  further than most.", which all three cold readers would cut); the Attendants' brooms.

## Checks run

| Check | Result |
|---|---|
| `belongs.py check` on section 13 (the names) | no hit |
| `belongs.py check --items`, the 215 quoted player lines | no hit; a planted held name in a scratch list is found |
| `belongs.py check` on the whole file | row founder-19 only, on section 12's two cells that must quote the founder table's own screen names |
| `names.py search`, 33 names, on a scratch copy of the research folder | as tabled in section 13; one rename (the Owing) |
| A script over every player line: "and" count and length | none with two "and"s, none over 25 words |
| `pnpm yard check --stage T2 --game only-skating`, in the lane | Run on the lane's base bible. This draft changes no bible. `research.names-searched` (gate) fails the base on 96 names that were never searched; the other three gates pass. `story.seams` (advisory) fails the base's content, which plays two fights after an act's opening with no safe page between |

The T2 gate reads the bible and `screens.json`, which the synthesis writes. It cannot read this prose draft.

## Done

The whole story is in the draft: the hook, the titles, the villain and each boss's reason, the cast, the world, the
fifteen parties, the run page and its stops, every scene's lines for all three acts, the intro, both seams, the ending
and the loss, the strings, the voice, the screen list against both parity tables, the names (checked and searched),
the owner's rows, the hand-offs and the decisions.

## Open

- The bible's names still need searching. `research.names-searched` gates this stage and fails the base on 96 names.
  The scene titles and optional tricks are searched when the bible is written, because the synthesis may change them.
- Nibs is also one of the Lost Boys of *Peter Pan*. The name is kept, and the referee should judge it (section 13).
- No one has read these lines cold. They were read aloud by their writer only, and the cold read comes at T7.
- Four open asks still hold parts of the run: `T2-party-mark`, `T2-tip` and `T2-ending-by-fact` to the harness, and
  `T7-home-order` to gameplay. The draft no longer depends on the last of these.
