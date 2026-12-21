# T2 r4 p0: draft-codex

The draft by another model family, run headless with `codex exec`. This seat ran it and judged nothing.

## The draft

- **Path:** `docs/yard/only-skating/story/draft-codex.md` in the gameplay lane. It replaces round 2's codex draft in
  place. It has 716 lines and 20,803 words: two frame lines, then the brief's thirteen sections in order. They are the
  hook, the titles, the villain, the cast, the world, the run between fights, the spine and pool, the intro with seams
  and endings, the screen list, the names, the choices made in the seat, what hangs together now, and the late notes.
  It is not committed. The integrator or the stage's end commits it.
- **Carried, dropped and changed from the last result:** its section 12. It has a table of each place where the story
  as played does not hang together, with the mend beside it. It also has the lists "Carried" and "Dropped" and an
  old-beside-new table of the bible's player-read lines. In short, it carries the three intro pictures and their lines,
  the description and the title, the zine, Wheels, the Levy, Suet and Nibs, Lord Alabaster, the dome, the services and
  the parties. It drops Scuff as a child, Velvet as a man and a salesman who is never fought, the gods taking Scuff's
  let-off debt out of Velvet, the 720 as the only feat in every act, and offers at every Rest.
- **Its summary:** the head of Codex's last message, word for word. Its line for each late note is in the draft's
  section 13, which lists every row from LN257 to LN629.

> **File** `docs/yard/only-skating/story/draft-codex.md`
> **Frame** The Deep End. Scuff follows a skaters' zine through the city, the front and the collector's dome to ride the oldest pool she knows.
> **Hook** Scuff skates through a war to ride the oldest pool she knows, then goes after a skater the dark gods are trying to take.
> **Title** *Only Skating*.
> **Villain** Velvet sells power to the first three bosses. The four sellers hold her own bargain.
> **Gods** Rivetwake for spin, Siltmend for grind, Liltglass for flip and Latchwrit for Hands.
> **Act 4** Every Act 3 victory leads to a safe rest with the last two blessings, then to Alabaster's hidden park. Velvet falls in one turn and holds at 1 HP. Hit her again to release the demon and fight the true boss.
> **Secret ending** With Velvet at 1 HP and all eight blessings released, land eight tricks of each kind in one line while the Bailiffs attack. Talking replaces the last hit. Scuff and Velvet kiss. Velvet keeps her power and later flies the empire's armoured knights into battle.
> **Decisions made here** The wrapped offer stays separate from the three-artifact pick. "Free and clear" means released by feats. The UI calls the Emperor's Own Groove **Four of each**, given the nearby film title.
>
> **Open, worst first** The engine and pack need Act 4, the 1 HP phase gate and both ending outcomes. T3 still needs to verify the ordinary win and the eight-blessing rescue under park pressure. T4 and T7 need to wire the pictures, choices and optional rewards. Synthesis needs to fill the new name records.

## The run

- **Model:** `gpt-6.2-sol` at reasoning effort `xhigh`, Codex CLI 0.177.4. The `codex` block of pstack's `models.json`
  names it as the default and worker model. The operator's model sheet maps the strongest, `gpt-6.3-astra`, to it
  under an Opus session. The sandbox was `workspace-write`, rooted at the lane, with network on for the title checks.
  One writable folder in this seat's scratch was added, and approval was set to never. A smoke test at low effort,
  read-only, answered and wrote nothing.
- **One turn,** thread `01a2911f-1b97-7000-8f79-876fb4f07c0f`. It ended on its own after 1038 s with exit 0. The exit
  marker carries the run's own process id, and the stream ends with that thread's `turn.completed`. The turn ran 39
  commands and used 4.41 M input tokens (4.21 M cached) and 48.5 k output tokens (8.5 k reasoning). No follow-up turn
  was sent.
- **The brief** states this seat's task for the round. It is round 2's brief, redone for the send-back of 2026-12-20,
  and holds:
  - the stage's text, with section 12 asking where the played story does not hang together and how the draft mends
    it, and section 13 asking for the late notes;
  - the send-back rows with the owner's words (LN578, LN592, LN577, LN613, LN614, LN620 to LN622, LN624, LN629), the
    rows of that evening the story carries (LN611, LN612, LN564, LN567, LN625, LN579, LN580, the trick kinds' rows and
    others), and the journal's `stands` list;
  - the last result (`run/results/T2/r3/` and round 2's) as what is replaced, not as the base, with the facts the
    owner's rows overturn: the trunk's story writes Scuff as a child and Velvet as a man who is never fought;
  - the places that already record gaps: round 3's referee, LN547 to LN557, and the open asks to `gameplay`;
  - four gods of the game's own, to be checked against `chaos.md`;
  - the late notes by placement, LN257 to LN629, the checks, the blind rules and one file to write.
- **Its outputs** are in this seat's scratch folder, outside every checkout: the brief, the event stream, the error
  stream, the last message, the start and exit markers, and the audit. They hold machine paths, so they are not in the
  repository. The error stream repeats the machine's login-refresh warning, as in round 2, and the run was not stopped
  by it.

## What the transcript shows

These are facts read from the event stream. None of them judges the draft.

- **Writes:** Codex built the draft in its own scratch folder and wrote it to
  `docs/yard/only-skating/story/draft-codex.md`. Its `git diff --check` then found one line with trailing spaces, so it
  wrote the file a second time and checked again. Every other write went to its scratch folder. In the lane,
  `git status -uall` shows `draft-codex.md` changed. This round's other seats changed `draft-1.md`, `draft-3.md` and
  `draft-4.md`. Nothing else changed, and the research folder is unchanged. Git ran read-only: `status` and
  `diff --check` on its own file.
- **Blind:** no command opened, listed or searched `draft-1.md` to `draft-4.md`. It did not read round 2's
  `draft-codex.md`, and only ran `git status` on it. No command read `run/briefs/`, `run/notes/`, `run/judged/` or
  `run/results/T2/r4/`. In the story folder it read only `synthesis.md`.
- **Reads:**
  - The run's records: worker.md, the late notes, the journal's step-back row, and the open asks to `gameplay` and
    `owner`. It also listed `run/results/T1/`, `run/results/T2/r2/` and `run/results/T2/r3/` and read the gate logs
    of round 3.
  - The stage text, WORDS.md, DESIGN 6.2, 6.3 and 6.6 to 6.8 with the T2 row, and the story lint and its checks.
  - The trunk's story: `story/synthesis.md`, `bible/story.ts`, `screens.json`, `owner-words.json`, and the pack's
    `index.ts`, `act1.ts` to `act3.ts`, `map.ts` and `intro.ts`. It also read the core's content types for Act 4.
  - `research.md`, `chaos.md` whole, `what-binds.md` sections 4 and 5, the headings of the other readers, both parity
    tables, and the mechanic page's opening and parts of its later sections.
  - The opening 65 lines of each of the yard's five spent stories.
- **Late notes:** read at the start and before each write. No row was added during the run. Its section 13 lists all
  201 rows.
- **Checks:**
  - `belongs.py check`, run again here on the final file, exits 1 with six rows. Four are `founder-19`, at lines 273,
    280, 298 and 327, on the founder's editors' names quoted in the screen list and in section 10. Two are `genre-1` and
    `grimdark-79`, at line 327, on reference names quoted in section 10. The draft's section 10 reports the same six.
  - `names.py check` was run again here read-only, on Codex's 124 names. It lists 34 names with no searched row. Among
    them are the four gods (Rivetwake, Siltmend, Liltglass, Latchwrit), the owner's feat names (Hat Trick, 4x4,
    Emperor's Own Groove, 8x4) and the rule words. The draft's section 10 lists them for the synthesis to search.
  - Codex ran no other subcommand of either tool. `git diff --check` on the draft is clean.
- **Web:** title checks by `curl` against an encyclopedia's search API and pages, a book catalogue, a game store's
  search and a film catalogue's search.
- **Public:** the draft holds no address, hostname, account name or home-folder path.

## Done

- Wrote Codex a brief that states this seat's task for round 4.
- Ran it once on the model the `codex` block names.
- Kept what it wrote as the draft, unedited.

## Open

- The draft is uncommitted in the lane until the integrator or the stage's end commits it.
- 34 of its names have no searched row (`research.names-searched` is a gate). The synthesis searches whichever it
  keeps.
- `belongs.py check` exits 1 on six quoted reference names in sections 9 and 10. None is a name the story gives a
  person, place or thing.
