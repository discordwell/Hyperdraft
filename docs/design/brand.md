# HYPERDRAFT — brand & design philosophy

## Brand mark

Always write **HYPERDRAFT** in full caps, everywhere it appears as a brand
mark or in user-visible copy. Code identifiers and the GitHub repo path
(`discordwell/Hyperdraft`) keep their existing casing.

## Retired tagline

"Eight engines, one frame" is **out**. The product will ship far more than
eight engines; the tagline boxed itself in. Do not reintroduce it. Strip
it on sight.

## The tagline

**HYPERDRAFT: Infinite Deckbuilding Adventures** (the owner, 2026-12-26, for
the main site). It stands at the head of the front page, in the browser's tab
and in what a friend sees who is sent the link.

## The pitch

Get back to the feeling of rummaging through the game cabinet during a
sleepover and finding a bunch of games. *None of us have played them. None
of us know the metas.* HYPERDRAFT lets you have that first-time-play
experience on demand — pull a TCG off the shelf, read the rules, figure
it out as you go.

## The audience

People who were told they were smart as children and it stuck. Adults who
treat unfamiliar rules as a puzzle, not friction. They don't want a
tutorial; they want a calm room and an interesting box. Every product
decision — copy, layout, onboarding, defaults — has to read to that
audience without flattering them and without dumbing things down.

## On the laboratory archetype

The lab visual (paper/ink/sodium, Instrument Serif + Geist + Geist Mono,
hairline rules, tabular grids) is the **meta-frame** — the room you're in
when you're between games: the shelf (`frontend/src/shelf/`) and the rooms
for builders. You're the player as a mad scientist; the
lab is your office; the games are your experiments.

**Each game keeps its own identity.** Nine Fires is lead and stained glass.
Yu-Gi-Oh! stays black/gold. Pokemon stays bright and energy-coded. SCP
stays dossier-coded. Once a match is loaded, the player has *left the
lab and entered the experiment* — that game's chrome owns the screen.
The seam between lab and game is where design work lives; the game's
interior is not a target for cross-engine homogenization.

**This retracts HD-CRIT-001 finding #04** ("avoid mimicking any of the
source games' chromes"). That finding's rationale was about competing
on polish with official clients — but HYPERDRAFT is not competing,
it's hosting. Per-game identity is load-bearing.

**Do NOT lead** with "see the rules running" / "debugger for TCGs" /
"inspect the pipeline" — those are over-indexed; every TCG engine has an
event stack, none of them are revolutionary for having one. The pipeline
is good engineering, not the headline pitch.

## The shelf

`/` is one shelf: every game is a box with a picture of its own fight, one
sentence, and Play. The roguelikes come first (the owner, 2026-12-19), then
the card games; `/draft` is the card games alone. The first game stands large
with two beside it: somebody who comes for the first time sees at once what
this is and which to press (the owner's Mac, 2026-12-23). No codes, badges or
scores; one line of what is new stands under a picture until that game is
opened, in a player's words, and never for somebody who has just come. A roguelike's sentence is the owner's and comes with its build
(`games.json`); a card game's is in `frontend/src/shelf/cards.ts` and says one
thing a person would say. The pictures are taken by `scripts/shelf/shoot.mjs`,
which also lists the games that have none.

## Copy guardrails

When writing user-visible copy:

- ✓ "Pull one off the shelf." / "First-time play, on demand."
- ✗ "Eight engines, one frame." / "Debugger for the game of TCGs." / "Watch the rules run."

## Recording runs (the maintainer's words, 2026-12-08, awaiting the owner's)

The roguelikes record every run played on the site, without a name, to tune
the games (docs/yard/site/DESIGN.md 4). The player is told once and can turn
it off. Plain and calm; no thanks, no flattery, no "help us improve".

These lines were proposed to the owner on 2026-12-08. He has not
answered, and by BRIEF 5.20 the maintainer decides them: they are the
maintainer's words until the owner gives his. Each is marked in code with a
comment dated 2026-12-08 that says so, and each is written once in each
client or page that shows it.

- **Once**, on the new-run screen of a browser that never started a run, under
  Regular and Hard; gone when the first run starts: "Runs are recorded without
  a name, to tune the game: the cards, the choices, the times. Turn it off in
  Settings."
- **Settings, RECORD RUNS**: "Each run is recorded without a name, to tune the
  game: the cards, the choices, the times and the size of the window. A random
  id is kept in this browser. Off: nothing is recorded or sent."
