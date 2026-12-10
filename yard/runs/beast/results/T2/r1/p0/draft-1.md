# T2 r1 draft-1: report

The story, one draft, written blind: `docs/yard/beast/story/draft-1.md` in the gameplay lane
(`yard-trunk-lanes/gameplay`, branch `yard/beast/T2`). Not committed; the stage's end commits it.

## What it is

- **Frame.** No late note or research row gives this seat a frame, so it takes research.md 4.1's first, *The
  Hundred-Day Special*.
- **Hook.** "A polite doorman has opened every cell on the Site and is holding the front gate for whatever wants out,
  and you're the one monster who'd rather lock it all back up." To a friend: "You're a monster who loves locking things
  in cages, and when everything breaks out you lock it all back up, the guards included."
- **Title.** *Everybody In* (no game, film, book or album found). Also checked: *Back in the Box*, *In for a Hundred*.
- **Villain.** The Doorman: opens any door he touches, holds it for others, never goes through first. Met in the
  intro's second picture, holding the Beast's cell door open: "After you."
- **Acts and bosses.** The Low Cells: the Counting Man, let out first by the Doorman, which found the night shift. The
  Labs: Director Owen Marsh, who sealed his staff in and makes a deal with the Doorman to lift the lockdown if he can be
  first out. Topside: the Doorman at the front gate.
- **Ending.** The Doorman, caged in the Beast's cell, holds its door open and waits for the Beast to go first. The
  Beast never will. He chalks one mark: "Day one." The Foundation's people each have a cell down the row (LN8).
- **Run between fights.** Each act's level is a security plan with every door open from the first day; one door a
  day, any order; a shut door stays shut with a chalk mark; what is left open goes up ahead and is at the gate in the
  last fight. Home is the Beast's own cell on wheels, parked at the stairs; people keep climbing into it.
- **Cast.** The Beast, the Doorman, Dr. Petra Lund, Sergeant Ray Dobbs, Mrs. Gail Purvis, the Counting Man, Director
  Owen Marsh, each with a want, a fear and a placed line, and who introduces whom.
- **Pool.** 12, 9 and 7 pieces with opening and closing lines, each optional step paying at once; three sample runs.
- **Screen list.** All fifteen lines of `yard/harness/reference/parity.json` marked; the format's on-screen grammar
  marked for the record. The research keeps no second parity table.

## Checks run

- `python3 docs/yard/beast/research/tools/belongs.py check docs/yard/beast/story/draft-1.md`: exit 0, no hit over the
  263 rows.
- Web searches on 2026-12-10 for the title candidates and the names that could belong to a game. Dropped on what they
  found: "the Seeker" (an indie hide-and-seek monster game; DOORS' Seek), "the Nobodies" (Kingdom Hearts), "the Mother
  Moth" (near Hollow Knight's Moss Mother), and a doubles enemy beside a doorman (That's Not My Neighbor).
- No SCP entry is named, so `entries.py check` has nothing to read.
- `pnpm yard check --stage T2` was not run: a draft writes no `bible/story.ts`, which is what the story checks read.
  The draft is written to their rules: every boss's reason and its tie to the villain on the spine, every pool piece
  naming only people introduced by its day, no dated or aged line that can disagree.

## Defaults of method

Taken: 3, 4, 5, 8, 10, 11 (the Beast's chalk), 12. Not taken: 2 and 7 (no genre turn: comedy and horror share the
first picture), 6 (no kit: what is left open comes up, and each run ends on its own plan). Reasons in the draft's
section 11.

## Done

- The draft, whole, in the gameplay lane at `docs/yard/beast/story/draft-1.md`.
- Notes at `run/notes/T2-r1p0-draft-1.md`.

## Open

- The synthesis decides which draft's story stands, and writes `bible/story.ts`, `bible/screens.json`, the voice page
  and the manifest's title and hook.
- The rule "what is left open goes up" is a change to the run layer; A1 sizes it, and T3 says whether the run's days
  count to a hundred (research fork 8.1).
