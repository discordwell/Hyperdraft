# T2 r2 p0: draft-codex

The draft by another model family, run headless with `codex exec`. This seat ran it and judged nothing.

## The draft

- **Path:** `docs/yard/only-skating/story/draft-codex.md` in the gameplay lane. It replaces round 1's codex draft in
  place. It is 711 lines and 19,603 words: two frame lines, then the brief's twelve sections in order (hook, titles,
  villain, cast, world, run between fights, spine and pool, intro with seams and ending, screen list, names, decided in
  your seat, carried, dropped and changed from round 1). It is not committed. The integrator or the stage's end
  commits it.
- **What it carried from round 1, and what it changed:** its section 12, with an old-beside-new table of the bible's
  player-read lines it rewrote or cut (LN494, LN505, LN506). Its frame lines, word for word: "The road to the Deep
  End, told through a skate zine passed from rider to rider." and "The cast, route and scene order stand. The telling
  changes at the stash, at the bunker and at the pool so the pictures and the player's choices agree."
- **Its summary:** the head and the end of Codex's last message, word for word. Its line for each late note is in the
  draft's own table (section 12, under "Late notes": every row from LN257 to LN533).

> **Draft** `docs/yard/only-skating/story/draft-codex.md`
> **Frame** Scuff follows a skate zine from the cathedral city, across the front and into the collector's dome.
> **Hook** Skate through a war to reach the oldest pool in the world before its owner fills it with sand.
> **Title** *Only Skating*
> **Villain** Velvet, the dark gods' salesman, stakes all three bosses. The price of his own gift is that he can never land.
> **Checks** All 39 parity rows match. The belongs check flagged only the two required reference editor labels. The name check listed 107 missing search rows, recorded in §10. `git diff --check` passed.
>
> **Open, worst first** Wire the stash, seams and earned ending into the playable run. Tune the four Ultimates, gifts and upgrades. Implement targeting, tooltips and wiki links. Search the 107 missing names and render the original cast and scenes. The session-clock ask remains open.

## The run

- **Model:** `gpt-6.2-sol` at reasoning effort `xhigh`, Codex CLI 0.177.4. The `codex` block of pstack's `models.json`
  names `gpt-6.2-sol` as its default and worker tier. The sandbox was `workspace-write`, rooted at the lane, with
  network on for the title checks. A writable folder in this seat's scratch was added. Approval was set to never. A
  smoke test at low effort with the same flags read the run folder, answered and wrote nothing.
- **One turn,** thread `01a28f05-5923-7362-9764-ff5e819f7836`. It ended on its own after 1026 s with exit 0. The exit
  marker carries the run's own process id, and the stream ends with that thread's `turn.completed`. The turn ran 61
  commands and used 5.40 M input tokens (5.17 M cached) and 47.7 k output tokens (8.5 k reasoning). No follow-up turn
  was sent.
- **The brief** Codex was given states this seat's task for a send-back round. It holds:
  - the stage's text, with a twelfth section added for what round 1 left: what was carried, dropped and changed;
  - the owner's send-back rows (LN494, LN496 to LN498, LN500 to LN503) and the journal's `stands` list from the
    step-back of 2026-12-19;
  - round 1's result, given as what is being replaced, not as the base;
  - round 1's faults that LN281 to LN283 name;
  - the late notes by placement, LN257 to LN515;
  - the checks, the blind rules and one file to write.

  It is kept in this seat's scratch folder with the run's other files.
- **Its outputs** are in this seat's scratch folder, outside every checkout: the brief, the event stream, the error
  stream, the last message, and the start and exit markers. They are not in the repository because they hold machine
  paths. The error stream repeats a login-refresh warning from the machine's own sign-in. The run went on and ended
  normally.

## What the transcript shows

These are facts read from the event stream. None of them judges the draft.

- **Writes:** Codex built the draft in its own scratch folder and checked it with an assert script. It copied the
  draft to `docs/yard/only-skating/story/draft-codex.md` only after that check passed. Then it made one `perl` edit of
  two phrases in that file. Every other write went to its scratch folder. In the lane, `git status -uall` shows
  `draft-codex.md` modified and `draft-1.md` to `draft-4.md` modified by this round's other seats. Nothing else
  changed. Git ran read-only: `status` and `diff --check` on its own file.
- **Blind:** no command opened, listed or searched `draft-1.md` to `draft-4.md`. No command read `run/briefs/`,
  `run/notes/`, `run/judged/` or `run/results/T2/r2/`. Its one repository-wide file search excluded the story folder
  by glob. In the story folder it read only `synthesis.md` and wrote only its own file.
- **Reads:**
  - worker.md, the late notes, `run.json`, the journal's step-back row and the open asks to `gameplay` and `owner`.
  - The stage text, WORDS.md, DESIGN 6.2 and 6.3, and the story lint types and checks.
  - Round 1's result: the referee, the judges' and synthesis reports' headings and openings, `p0.json`,
    `story/synthesis.md`, `bible/story.ts`, `content/intro.ts`, `game.json` and `VOICE.md`. It also read `content/map.ts`
    and parts of `content/index.ts` and the client's views.
  - The mechanic page's opening, its round 2 changes and sections 2, 4.1 and 10.
  - Most of `research.md`, `what-binds.md` sections 4 and 5, `founder.md` sections 3 and 4, both parity tables, and
    `belongs/own.txt`.
  - Ledger rows L75, LN266 and LN273, and the openings of the yard's five spent stories that have files.
- **Late notes:** read at the start and again before each write. LN516 to LN533 arrived during the run, between
  16:07Z and 16:11Z. Codex read them before it copied its draft in. A guard copied the draft only while the file was
  unchanged since that read, and its table lists all 105 rows.
- **Checks:**
  - `belongs.py check`, run again here on the final file, exits 1 with two rows. Both are `founder-19`, on lines 284
    and 302: the founder parity table's own row names for its two editors, quoted in section 9's screen list. The
    draft's section 10 reports the same.
  - `names.py check`, read-only, lists 107 names with no searched row. The draft's section 10 lists them for the
    synthesis to search.
  - Codex ran no other subcommand of either tool. Its own assert script reports all 39 parity rows marked, in table
    order.
- **Web:** title checks by `curl` against public catalogue searches: an encyclopedia's search API, a data site's
  entity search, a book catalogue, a game store's search and two film catalogues.
- **Public:** the draft holds no address, hostname, account name or home-folder path.

## Done

- Wrote Codex a brief that states this seat's task for round 2.
- Ran it once on the model the `codex` block names.
- Kept what it wrote as the draft, unedited.

## Open

- The draft is uncommitted in the lane until the integrator or the stage's end commits it.
