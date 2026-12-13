# T2 r1 p0: draft-codex

The draft by another model family, run headless with `codex exec`. This seat ran it and judged nothing.

## The draft

- **Path:** `docs/yard/only-skating/story/draft-codex.md` in the gameplay lane. It is 367 lines and 10,574 words: two
  frame lines at the top, then the brief's eleven sections in order (hook, titles, villain, cast, world, run between
  fights, spine and pool, intro with seams and ending, screen list, names, decided in your seat). It is not committed.
  The integrator or the stage's end commits it.
- **Its summary:** Codex's last message, word for word.

> - **Draft** `docs/yard/only-skating/story/draft-codex.md` — all 39 parity rows marked. The names check printed nothing and exited 0.
> - **Frame** The collector’s tomb-city, built from streets lifted out of a city that still uses them.
> - **Hook** Skate a city an ancient collector is ripping up and ride its streets back down before he puts them away for good.
> - **Title** *Skate the City Down*.
> - **Villain** Merrit Soln buys streets to preserve their wear, then drives off anyone who might leave a fresh mark.
> - **LN257** T0’s intake row.
> - **LN258** Taken. Tess rides street and vert on a four-wheel board through a city being stripped to pay for war.
> - **LN259** Taken. The Docket Levy wants her salvage gold. Its sergeant calls it booty once.
> - **LN260** Taken. The green Silt Brood wants to eat her.
> - **LN261** Taken. Soln tips the streets he owns out from under her wheels.
> - **LN262** Taken. The Backstairs Choir lends lift up front and takes breath later.
> - **LN263** Carried into the story. T3 owns the rule for waiving the price.
> - **LN264** Taken as given. On the landed 720 the Choir says, “yeah, consequences are for other people.”
> - **LN265** Taken. The design rationale follows the story and the skating.
> - **LN266** Taken. The cast, art direction, names and dialogue are original.
> - **LN267** Carried into the cold, weighty finish for T6.
> - **LN268** Taken. The game carries no character copyright notice.
> - **LN269** Taken. The conscripts, knights, metal dead, green brutes and dark gods each have a distinct design.
> - **LN270** Taken. Merrit Soln has his own name, ceramic lung, gauze apron and felt soles.
> - **LN271** Carried into T6’s pale-paper, violet-ink candidate.
> - **LN272** Taken. The eighties candidate draws from British punk-gothic illustration and skate-zine ink.
> - **LN273** Taken. Twelve parties across three acts, eleven of them pursuers with distinct wants.
> - **LN274** Taken. The four roles and wants carry into original parties and an original opening.
> - **Open, worst first** T3’s skating line, pursuit and debt rules. The owner’s session-clock decision, with goal-only riding as the current default. T6’s finish and silhouette trials. Title availability beyond the catalogues searched.

## The run

- **Model:** `gpt-6.2-sol` at reasoning effort `xhigh`, Codex CLI 0.177.1. The `codex` block of pstack's `models.json`
  names `gpt-6.2-sol` as its default and worker tier. The sandbox was `workspace-write`, rooted at the lane, with
  network on for the title checks. A writable scratch folder of this seat's was added. Approval was set to never. A
  smoke test at low effort with the same flags answered and wrote nothing.
- **One turn,** thread `01a26f6d-e1fb-7132-98f4-2b23ace754bf`. It ended on its own after 644 s with exit 0. The exit
  marker carries the run's own process id, and the stream ends with that thread's `turn.completed`. The turn ran 54
  commands and used 2.01 M input tokens (1.86 M cached) and 28.9 k output tokens (8.5 k reasoning). No follow-up turn
  was sent.
- **The brief** Codex was given is in `run/notes/T2-r1p0-draft-codex.md`, word for word. It states this seat's task:
  the stage's ten parts plus "Decided in your seat", the stage's rows and lines, LN257 to LN274 by placement, the
  checks, the blind rules and one file to write. No late note gives the seats their frames. The research's section
  4.1 holds four frames for five drafts, so the brief let this seat choose one of the four or a frame of its own.
  Codex took Frame 2.
- **Its outputs** (the event stream, error stream, last message, and start and exit markers) are in this seat's own
  scratch folder, outside every checkout. They are not in the repository because they hold machine paths.

## What the transcript shows

These are facts read from the event stream. None of them judges the draft.

- **Writes:** only `docs/yard/only-skating/story/draft-codex.md`: one heredoc, one heredoc append and two Python
  edits of that file. The lane's `git status -uall` shows that one untracked file and nothing else. Git ran twice,
  both times read-only: `git status` on its own file.
- **Blind:** no command listed or searched `docs/yard/only-skating/story/`. It made the folder once with `mkdir -p`.
  Its one repository-wide search excluded `**/story/**` by glob. No command read `run/briefs/`, `run/notes/`,
  `run/judged/`, `run/verdicts/` or `run/results/T2/`. It read none of the earlier games' other drafts.
- **Reads:**
  - worker.md, `run/late-notes.md`, `run/run.json` and the open asks to `gameplay` and `owner` at the start. It read
    the late notes again at each write and before it finished.
  - The stage text, the game's brief and manifest, WORDS.md, and ledger rows L75, LN266 and LN273.
  - All of `research.md` but section 6.1, the belongs table included. Also `what-binds.md` sections 4 and 5 and its
    note for the later stages, `founder.md` sections 3 and 4, and passages of `skate.md`, `genre.md`, `look.md`,
    `grimdark.md`, `chaos.md`, `xenos.md` and `engine-costs.md`.
  - `belongs/own.txt`, belongs rows grimdark-3, grimdark-79, grimdark-80, house-10, founder-1 and genre-1, and
    `belongs.py`.
  - DESIGN 6.2, 6.3, 6.6 and 6.8.
  - The story lint types and checks, and both parity tables' screens.
  - The opening lines of the yard's five spent stories that have files.
  - The T1 reports' headings, openings and ends, `p0.json`'s decisions, open and left, and most of the fixer's report.
- **Checks:** the first `belongs.py check` printed one hit, founder-19 on line 231. Codex edited the line and ran the
  check again. The second and final runs printed nothing. This seat ran it again on the finished file: exit 0, no
  output. Codex also ran its own scripts over the draft. It reported all 39 parity rows marked (15 for the reference
  game, 24 for the founder).
- **Web:** title checks by `curl` against four public catalogue searches: a game store's search, an encyclopedia's
  search API, a film store's search and a book catalogue.
- **Public:** the draft holds no address, hostname, account name or home-folder path.
- **Notices:** the stream carries notices from the machine's own codex config (a deprecated agents flag, a hook-trust
  bypass). They did not come from this run's command.

## Done

- Wrote Codex a brief that states this seat's task.
- Ran it once on the model the `codex` block names.
- Kept what it wrote as the draft, unedited.

## Open

- The draft is uncommitted in the lane until the integrator or the stage's end commits it.
