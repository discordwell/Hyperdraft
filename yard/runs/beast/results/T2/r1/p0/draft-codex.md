# T2 r1 p0: draft-codex

The draft by another model family, run headless with `codex exec`. This seat operated the run and judged
nothing.

## The draft

- **Path:** `docs/yard/beast/story/draft-codex.md` in the gameplay lane: 284 lines, the brief's eleven sections in
  order (hook, titles, villain, cast, world, run between fights, spine and pool, seams and ending, screen list, names,
  decided in your seat). Not committed: the integrator or the stage's end commits it.
- **Its summary:** Codex's last message, word for word.

> `docs/yard/beast/story/draft-codex.md`  
> **Frame** — A giveaway in a freight yard where the freight is whole rooms.  
> **Hook** — When a containment breach heads for people’s front doors, the Beast gives every loose monster a cage and saves the biggest one for the Foundation.  
> **Title** — *One Cage Per Customer*.  
> **Villain** — Director Enid Kett, who tries to unload the breach through residential doors.  
> **LN6 taken** — The Beast is an original SCP who lives to cage things.  
> **LN7 taken** — The hundred-day challenge opens the story as a filmed pitch. The story uses no clock.  
> **LN8 taken** — The Beast breaks loose and cages the other SCPs and the entire Foundation.  
> **LN9 taken** — A fixed containment story runs through a changing freight yard.  
> **LN10 taken** — The draft gives the shared card pool ability names and images drawn from challenge formats.  
> **LN11 taken** — The site plays the horror straight. The Beast treats each capture as a giveaway.  
> **LN12 taken** — Original entries, format parody, live capture, and a share-alike credits plan. Both name and entry checks exited 0.  
> **LN13 not mine** — T3 owns the mechanic’s routes.  
> **LN14 not mine** — T4 owns the scaling declarations.  
> **Open, worst first** — The turntable route needs new run-layer work. T3 still owns the capture turn and hundred-day comparison. The release still needs its licence notice and credits.

## The run

- **Model:** `gpt-6.2-sol` at reasoning effort `xhigh`, Codex CLI 0.170.0. The sandbox was `workspace-write`, rooted
  at the lane, with network on for the title and name checks.
- **One turn,** thread `01a25eec-2afd-7763-a936-e416a4f31e4b`. It ended on its own after 616 s with exit 0: 26 tool
  calls, 2.96 M input tokens (2.78 M cached), 28.2 k output. No follow-up turn was sent.
- **The brief** Codex was given is in `run/notes/T2-r1p0-draft-codex.md`, word for word. It states this seat's task
  (the stage's ten parts and "Decided in your seat"), the stage's rows and lines, LN6 to LN14, the checks, the blind
  rules, and one file to write. No late note gives the seats their frames. The research's section 4.1 holds four
  frames for five drafts, so the brief gave this seat its own choice: one of the four or a frame of its own.
- **The transcript** is not in the repository, because it holds machine paths. Codex's own record of the session is
  in its session store under the thread id above.

## What the transcript shows

These are facts read from the session record. None of them judges the draft.

- **Writes:** only `docs/yard/beast/story/draft-codex.md`: one heredoc, then three in-place edits by script. The
  lane's `git status` shows that one new file and nothing else. No git command was run.
- **Blind:** no call opened, listed or searched another file in `docs/yard/beast/story/`, and none read
  `run/briefs/`, `run/notes/`, `run/judged/`, `run/verdicts/` or `run/results/T2/`. At the end the folder held only
  its own file.
- **Reads:** worker.md, `run/late-notes.md` and `run/run.json` at the start, and the late notes again before it
  finished. Also the stage text, the game's brief and manifest, WORDS.md, and DESIGN 6.2, 6.3, 6.6 and 6.8. All of
  `research.md`, plus `format.md`, `what-binds.md`, `comedy.md`, most of `genre.md` and `licence.md`, and parts of
  `look.md`. The story lint sources, the screen-list check and the reference's `screens.rows`. Sections of the yard's
  three spent stories, and the T1 reports' headings and open sections.
- **Checks:** `belongs.py check` and `entries.py check` on the finished file, both exit 0. They were run again here
  at the end with the same result.
- **Web:** title checks by `curl` against public catalogue searches (a store's search, a film-title index, a
  book catalogue, an encyclopedia and its data API).
- **Public:** the draft holds no absolute path, address, hostname or account name.

## An incident on the machine, outside the draft

The workflow's agents share one scratchpad folder. The delve T6 draft-codex operator started its codex run two
minutes after this one and used the same output file names. Its run emptied the shared event file, and this run's
exit and last-message files landed where that operator waits for its own. This seat copied its outputs to a folder of
their own, removed its two files that could be mistaken for the sibling's, and told the coordinating session. The
audit above reads Codex's session record, which the collision did not touch. The draft did not change.

## Done

- Wrote Codex a brief that states this seat's task, ran it once on the model the `codex` block names, and kept what
  it wrote as the draft, unedited.

## Open

- The draft is uncommitted in the lane until the integrator or the stage's end commits it.
- The delve T6 draft-codex operator's event file may end with this run's last events. That is noted in the incident
  section above and was sent to the coordinator. It does not touch beast.
