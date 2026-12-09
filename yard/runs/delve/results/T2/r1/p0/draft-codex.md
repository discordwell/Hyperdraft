# T2 r1 p0: draft-codex

The draft by another model family, run headless with `codex exec`. This seat operated the run and judged
nothing.

## The draft

- **Path:** `docs/yard/delve/story/draft-codex.md` in the gameplay lane (333 lines, eleven sections in LN13's
  order plus "Decided in your seat"). Not committed: the integrator or the stage's end commits it.
- **Its summary:** Codex's last message, word for word.

> `docs/yard/delve/story/draft-codex.md`  
> **Frame** — A fable about who gets the light, told through one bakehouse and the homes beneath it.  
> **Hook** — Your village’s architect has turned daylight into stone, and you have to dig up the morning before everyone packs up and leaves.  
> **Title** — *Morning Underfoot*  
> **Villain** — Vey Ordan, the architect who hoards daylight to force the village into rooms he controls.  
>
> - **LN1 taken** — One descent across three acts.
> - **LN2 not mine** — T3 designs the combat turn. T2 gives the run its own excavation layer.
> - **LN3 not mine** — T3 owns the mechanic. The story uses no matching-card objectives.
> - **LN4 taken** — Digging, building, crafting and surviving the night drive the story.
> - **LN5 not mine** — The animation direction concerns *Four Dollars*.
> - **LN6 taken** — Used the completed research and checked the three title candidates.
> - **LN7 taken** — Checked names against the signature list and chose an original title.
> - **LN8 taken** — Vey appears in Act 1. Every fight has a cause, and the travelling shelter carries the crew and their kit down the cut face.
> - **LN9 taken** — Cool ground and light by depth, with original creature silhouettes. T6 owns treatment measurements.
> - **LN10 not mine** — T3 owns the mechanic drafts and simulations.
> - **LN11 not mine** — The research-stage confirmation belongs to T1.
> - **LN12 taken** — The hook, title and villain are settled in the draft. The title and hook stay out of identifiers.
> - **LN13 taken** — All eleven sections are written, including three sample runs and all 32 parity rows.
>
> **Open, worst first** — T3 combat and crafting design, play validation of the excavation layer, synthesis and executable story checks, then visual treatment measurements. Title checks cover the catalogues named in the draft.

## The run

- **Model:** `gpt-6.2-sol` at reasoning effort `xhigh`, Codex CLI 0.170.0. Sandbox `workspace-write` rooted at
  the lane, with network on so it could read public search APIs.
- **One turn,** thread `01a25406-aaf2-7ce3-a434-afb8ea7e7d93`. It ended on its own after 508 s, exit 0: 33
  commands, 1.90 M input tokens (1.75 M cached), 23.8 k output. No follow-up turn was sent.
- **The brief** Codex was given is in `run/notes/T2-r1p0-draft-codex.md`, word for word. It states this seat's
  task: LN13's ten parts, DESIGN 6.2's defaults taken or dropped, the stage's rows and lines, the checks, blind
  rules, and one file to write. LN13 gives this seat its own choice of frame; the brief passed that choice on.
- **The transcript** is not in the repository, because it holds machine paths. Codex's own record of the session
  is in its session store under the thread id above.

## What the transcript shows

Facts read from the event stream. None is a judgment of the draft.

- **Writes:** only `docs/yard/delve/story/draft-codex.md`. The lane's `git status` shows that one new folder and
  nothing else. Git was used once, read-only (`git status` on its own file).
- **Blind:** no command opened another draft, `run/briefs/`, `run/notes/`, `run/results/T2/`, `run/judged/` or
  `run/verdicts/`. When it ran, `docs/yard/delve/story/` held only its own file.
- **Reads:** worker.md, `run/late-notes.md` (at the start and before finishing), the game's brief and manifest,
  all of `research.md`, `story-sources.md`, most of `genre.md`, `parity.md`, the reference's fifteen screens, the
  story lint sources, DESIGN 6.2 and 6.3, Four Dollars' `STORY.md` and `for-the-harness.md`, and the T1 reports'
  headings.
- **Web:** title and name checks by `curl` against Wikipedia, Wikidata, the Steam store search, Open Library and
  the iTunes search. The film database it tried refused for want of a key, so films were checked through
  Wikipedia and Wikidata only.
- **Public:** the draft holds no absolute path, address, hostname or account name.

## Done

- Wrote Codex a brief that states this seat's task, ran it once on the model the `codex` block names, and kept
  what it wrote as the draft, unedited.

## Open

- The draft is uncommitted in the lane until the integrator or the stage's end commits it.
- The story checks cannot read delve yet: ask `T1-story-table` (to the harness) is still open. That is the base's
  state, not this seat's, and it touches the synthesis's `story.ts`, not this draft.
