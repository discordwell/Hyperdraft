# T2 r4 p0: draft-codex

The draft by another model family, run headless with `codex exec`. This seat operated the run and judged nothing.

## The draft

- **Path:** `docs/yard/beast/story/draft-codex.md` in the stage's lane (the folder `pnpm yard stage where T2 --game
  beast` printed, on branch `yard/beast/T2`). 396 lines, the brief's thirteen sections in order: hook, titles,
  villain, cast, world, run between fights, frame, spine and pool, seams and ending, screen list, names, against the
  last round, decided in your seat. It replaced round 1's draft at that path whole. Not committed: the integrator or
  the stage's end commits it.
- **What it carried, dropped and changed** from round 3's result is the draft's own section 12. In short, in its
  words: it carried the hook word for word, the title, the Porter, the cast, the three floors and their bosses, the
  chalk, the book, the home with Nan, the voices and the LN12 lines. It changed the fire plan into a whole act of
  branching paths seen ahead, and the leavings into parties marked before a branch is taken. It dropped the doors in
  reach, the waiting doors, the cost of a spare outing, the second-person narrator and "the big things fear nothing".
- **Its summary:** Codex's last message, word for word.

> `docs/yard/beast/story/draft-codex.md`
> Every monster in the Site breaks out, you included, and you'd rather lock every one of them back up, guards and all, than walk out the open door.
> **Title** — *Everybody Back In*.
> **Villain** — The Porter, who holds every door and always says "After you."
> **Camera** — The Foundation owns the cameras. The Beast hosts their feed on Spoolglass, watched by staff in the shelters.
> **Map** — Ruth marks up the Site's fire plans so every branch, stop type and escape route is visible before the player chooses.
>
> - **LN6 taken** — The Beast is an anomaly who lives to cage things.
> - **LN7 taken** — The hundred days frame his story and remain T3's first worked example.
> - **LN8 taken** — He contains the breach, including the Foundation staff.
> - **LN9 taken** — One hero and one card pool in a containment roguelike.
> - **LN10 taken** — Challenge-video formats supply the ability vocabulary.
> - **LN11 taken** — The Site plays the horror straight. The Beast supplies the comedy.
> - **LN12 taken** — Original portrayal and entries, credited setting, and capture as the goal.
> - **LN13 not mine** — T3 owns the routes to breaking the game.
> - **LN14 not mine** — T4 owns card scaling.
> - **LN15 not mine** — The repair instruction applied to round 3.
> - **LN16 not mine** — T6 owns the treatment and its testing workflow.
> - **LN17 taken** — A play triangle labels **End turn**, with like-and-subscribe jokes at scene cuts.
> - **LN18 taken** — The player watches the breach as a video hosted by the Beast.
> - **LN19 taken** — The Counting Man and the thing on the road show their fear in exchanges every run sees.
> - **LN20 not mine** — The harness owns inheritance.
> - **LN21 taken** — The run follows branching routes through the Site.
> - **LN22 taken** — The full act's paths and stop types are visible before commitment.
> - **LN23 taken** — The map is the Site's own annotated fire plan.
> - **LN24 taken** — Spoolglass uses original video framing, plain controls and route progress without a clock.
>
> **Verified** — Both names tools exited 0. The draft marks all 24 reference and format rows.
> **Open, worst first** — Build and verify the branching run layer and route-dependent gate fights. Build the capture mechanic and hundred-day example. Draw the map and video frame. Encode the story and run its gates and cold read. Publish the credits and licence notice.

## The run

- **Model:** `gpt-6.2-sol` (the `codex` block's default and worker) at reasoning effort `xhigh`, Codex CLI 0.170.0.
  Sandbox `workspace-write` rooted at the lane, with the seat's scratch folder added for its temporary files and
  network on for the title and name checks.
- **One turn,** thread `01a26035-9746-7fe2-b4b5-8e934944b551`. It ran 13:47:33Z to 13:57:50Z (617 s) and ended on its
  own: the stream's one `turn.completed`, and exit 0 in the exit file written by the same wrapper with the codex
  process's own id. 45 tool calls, 3.04 M input tokens (2.87 M cached), 27.6 k output. No follow-up turn was sent.
- **Files of the run:** the brief, the event stream, the error stream, the start and exit markers and the last message
  are in this seat's own scratch folder (`pnpm yard stage scratch T2 --game beast --round r4 --part p0 --seat
  draft-codex`). No other run wrote there: the stream holds one thread. The brief is also in
  `run/notes/T2-r4p0-draft-codex.md`, word for word.
- **The brief** states this seat's task: the stage's parts, the send-back rows LN17 to LN19 and LN21 to LN24 with the
  maintainer's readings, what the owner did not fault, round 3's result as what is replaced and not a base, the rows
  and lines, the checks, the blind rules and one file to write. No late note gives seats a frame this round: the
  owner kept the last story's hook, title, villain, acts, ending and cast, and LN18 sets the video frame. The brief
  gave Codex that and asked it to settle whose camera it is. It added two headings to round 1's eleven: the frame
  (LN18) and "against the last round" (what the r4 brief asks carried, dropped and why).

## What the event stream shows

Facts read from the stream. None of them judges the draft.

- **Writes:** only `docs/yard/beast/story/draft-codex.md`: three heredocs, then two in-place edits by script. The
  lane's `git status` shows that one file changed and nothing else; no `__pycache__` was left. Git was used only to
  read (`git status --short` and `git diff --check` on its own file).
- **Blind:** no call opened, listed or searched a `draft-*.md` other than its own, and none read `run/briefs/`,
  `run/notes/`, `run/judged/` or `run/results/T2/r1`, `r2` or `r4`. From `docs/yard/beast/story/` it read only
  `synthesis.md`. It did not read round 1's draft at its path before replacing it.
- **Reads:** worker.md; `run/late-notes.md` and `run/run.json` at the start, and the late notes again before it
  finished. The stage text, the game's brief and manifest, WORDS.md, and the DESIGN sections the brief named (6.2,
  6.3, 6.6, 6.8 and the run-layer line of section 11). All of `research.md`, and parts of `format.md`, `genre.md`,
  `comedy.md`, `licence.md`, `what-binds.md` and `engine-costs.md`. Round 3's synthesis whole, its bible
  (`story.ts`, `screens.json`), the voice page, its referee and revise reports and the last gate. The reference's
  `screens.rows`, the story lint sources, the run layer's files in `packages/core/src/run`, and the client's end-turn
  control. Sections of the yard's three spent stories, and the T1 reports.
- **Checks:** `belongs.py check` and `entries.py check` on the finished file, both exit 0. Run again here at the end:
  both exit 0, nothing printed.
- **Web:** the SCP Wiki's series index pages (series 1 to 10 and the joke list) for entry titles, and title searches
  in a book catalogue, an encyclopedia's data API, a game store's search and a media store's search.
- **Public:** the draft holds no absolute path, address, hostname or account name.

## Done

- Wrote Codex a brief that states this seat's r4 task, ran it once on the model the `codex` block names, and kept
  what it wrote as the draft, unedited.

## Open

- The draft is uncommitted in the lane until the integrator or the stage's end commits it.
- The needs the draft names in other lanes (a run layer with a branching map, the map and the video frame drawn) are
  the draft's, for the synthesis to take or leave. This seat filed no ask for them: filing would judge the draft.
