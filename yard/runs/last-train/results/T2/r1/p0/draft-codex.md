# T2 r1 p0: draft-codex

The draft by another model family, run headless with `codex exec`. This seat ran it and judged nothing.

## The draft

- **Path:** `docs/yard/last-train/story/draft-codex.md` in the gameplay lane. It is 342 lines: a two-line frame at the
  top, then the brief's eleven sections in order (hook, titles, villain, cast, world, run between fights, spine and
  pool, intro, seams and ending, screen list, names, decided in your seat). It is not committed. The integrator or
  the stage's end commits it.
- **Its summary:** Codex's last message, word for word.

> **Draft** — `docs/yard/last-train/story/draft-codex.md`  
> **Frame** — The Stockyard Line. A cow turns the Devil’s inbound railroad into a getaway.  
> **Hook** — You’re a dead cow driving a stolen train out of Cow Hell, and the Devil wants it back with every runaway still aboard.  
> **Title** — *The Last Train Out of Hell*  
> **Villain** — The Devil Himself, the railroad owner, confronts Switchgrass during the theft.  
> **Verified** — All 33 research questions and 15 parity rows are covered. The final names check exited 0 and printed nothing. The late notes were unchanged.
>
> - **LN209 · Not mine.** The full game build belongs to the run.
> - **LN210 · Taken.** The intro establishes Switchgrass’s slaughterhouse death, arrival in Cow Hell and theft of the train.
> - **LN211 · Taken.** Cow puns run through Cudsworth’s dialogue, company notices and encounter names.
> - **LN212 · Not mine.** Balance belongs to T3.
> - **LN213 · Taken.** The train stays moving and hot, picks up the damned and takes services from rolling sidings.
> - **LN214 · Taken in the story.** Cards can be played or fitted in a free carriage for the fight.
> - **LN215 · Taken in the story.** Fitted cards work each turn from locomotive to caboose.
> - **LN216 · Not mine.** T3 owns the worked card chain.
> - **LN217 · Not mine.** T3 owns the train-changing cards. The draft records the Double Shift name overlap.
> - **LN218 · Taken in the story.** Installed cards leave the draw for the fight.
> - **LN219 · Taken in the story.** Foes board, target carriages, damage track and ride alongside. The damaged track is already visible on approach.
> - **LN220 · Taken.** All three bosses keep their names and roles. Every route shows why each must fall.
> - **LN221 · Taken as art direction.** The moving train is side-on in a supernatural Western and industrial Gothic world. T6 owns the finish.
> - **LN222 · Taken as a screen requirement.** Each installation visibly changes its carriage.
> - **LN223 · Not mine.** T3 owns how the nearly self-playing train is earned and balanced.
> - **LN224 · Not mine.** T3 owns active play and overload decisions once the engine is running.
> - **LN225 · Not mine.** The rating belongs to intake.
>
> **Open, worst first** — T3’s combat rules and balance, including rear-car recovery and track hazards. T6’s readable side-on train treatment. Synthesis into story and screen data.

## The run

- **Model:** `gpt-6.2-sol` at reasoning effort `xhigh`, Codex CLI 0.177.1. The sandbox was `workspace-write`, rooted
  at the lane, with network on for the title checks. A writable scratch folder of this seat's was added. Approval
  was set to never.
- **One turn,** thread `01a26ebd-4a2c-7dd2-8ba4-0119bcf23175`. It ended on its own after 697 s with exit 0. The exit
  marker carries the run's own process id, and the stream ends with that thread's `turn.completed`. The turn ran 35
  commands and used 1.70 M input tokens (1.53 M cached) and 31.2 k output tokens. No follow-up turn was sent.
- **The brief** Codex was given is in `run/notes/T2-r1p0-draft-codex.md`, word for word. It states this seat's task:
  the stage's ten parts plus "Decided in your seat", the stage's rows and lines, LN209 to LN225 by placement, the
  checks, the blind rules and one file to write. No late note gives the seats their frames. The research's section
  4.1 holds three frames for five drafts, so the brief let this seat choose one of the three or a frame of its own.
- **Its outputs** (the event stream, error stream, last message, and start and exit markers) are in this seat's own
  scratch folder, outside every checkout. They are not in the repository because they hold machine paths.

## What the transcript shows

These are facts read from the event stream. None of them judges the draft.

- **Writes:** only `docs/yard/last-train/story/draft-codex.md`, with one heredoc and then two patch edits. The lane's
  `git status` shows that one untracked file and nothing else. Git ran twice, both times read-only: `git status` on
  its own file.
- **Blind:** no command listed or searched `docs/yard/last-train/story/`. Its one repository search excluded that
  folder by glob. No command read `run/briefs/`, `run/notes/`, `run/judged/`, `run/verdicts/` or `run/results/T2/`.
- **Reads:**
  - worker.md, `run/late-notes.md` and `run/run.json` at the start. It read the late notes again before it finished.
  - The stage text, the game's brief and manifest, and WORDS.md.
  - Most of `research.md`: sections 1 and 3 to 10, and the start of the belongs table.
  - `what-binds.md` section 4, `genre.md` section 2 and `look.md` section 6. It searched only the section headings
    of `rails.md`, `cows.md` and `underworld.md`.
  - `belongs/own.txt`, the belongs match strings and `belongs.py`.
  - DESIGN 6.2, 6.3, 6.6 and 6.8.
  - The ledger rows L24, L75, B5.14-office and B5.17-hook-swept.
  - The story lint types and checks, `parity.json`'s screens and the screen-list check.
  - A section of each of the yard's four spent stories that have files.
  - The T1 reports' headings, openings and ends, and `p0.json`'s decisions, open and left.
- **Checks:** the first `belongs.py check` exited 1 on two lines. Both hit underworld-67 (The Devil's Railroad). Codex
  edited those lines and ran the check again, and it exited 0 with no output. This seat ran it again on the finished
  file: exit 0. Codex also ran its own script on the draft. It reported 33 of 33 research 8.1 questions covered and
  15 of 15 parity rows marked.
- **Web:** title checks by `curl` against four public catalogue searches: a game store's search, an encyclopedia's
  data API, a film store's search and a book catalogue.
- **Public:** the draft holds no address, hostname, account name or home-folder path.

## Done

- Wrote Codex a brief that states this seat's task.
- Ran it once on the model the `codex` block names.
- Kept what it wrote as the draft, unedited.

## Open

- The draft is uncommitted in the lane until the integrator or the stage's end commits it.
