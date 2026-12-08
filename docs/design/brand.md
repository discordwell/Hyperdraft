# HYPERDRAFT — brand & design philosophy

## Brand mark

Always write **HYPERDRAFT** in full caps, everywhere it appears as a brand
mark or in user-visible copy. Code identifiers and the GitHub repo path
(`discordwell/Hyperdraft`) keep their existing casing.

## Retired tagline

"Eight engines, one frame" is **out**. The product will ship far more than
eight engines; the tagline boxed itself in. Do not reintroduce it. Strip
it on sight.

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
when you're between games. Home, EnginePicker, Replays index, WatchLive,
the wrapper around any match. You're the player as a mad scientist; the
lab is your office; the games are your experiments.

**Each game keeps its own identity.** Hearthstone stays amber/slate.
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

## Copy guardrails

When writing user-visible copy:

- ✓ "Pull one off the shelf." / "First-time play, on demand." / "No metas, no tutorial — figure it out."
- ✗ "Eight engines, one frame." / "Debugger for the game of TCGs." / "Watch the rules run."

## Recording runs (proposed 2026-12-08, for the owner's approval)

The roguelikes record every run played on the site, without a name, to tune
the games (docs/yard/site/DESIGN.md 4). The player is told once and can turn
it off. Plain and calm; no thanks, no flattery, no "help us improve".

- **Once**, on the new-run screen of a browser that never started a run, under
  Regular and Hard; gone when the first run starts: "Runs are recorded without
  a name, to tune the game: the cards, the choices, the times. Turn it off in
  Settings."
- **Settings, RECORD RUNS**: "Each run is recorded without a name, to tune the
  game: the cards, the choices, the times and the size of the window. A random
  id is kept in this browser. Off: nothing is sent."
- **The shelf row**: "Plays in your browser · saves on this device · runs
  recorded without a name".
