# T3 r1 p0: draft-codex

The draft by another model family, run headless with `codex exec`. This seat operated the run and judged
nothing.

## The draft

- **Draft:** `docs/yard/delve/mechanic/draft-codex.md` in the gameplay lane (218 lines).
- **Simulation:** `docs/yard/delve/mechanic/draft-codex/sim.mjs` (590 lines, plain JavaScript, no imports, one
  process) and the output it printed, `output.txt` (77 lines). Run it again from the lane's root with
  `node docs/yard/delve/mechanic/draft-codex/sim.mjs`; `--example` prints the worked fight alone.
- Neither is committed. The integrator or the stage's end commits them.
- **Its summary:** Codex's last message, word for word.

> Draft `docs/yard/delve/mechanic/draft-codex.md`  
> Simulation `docs/yard/delve/mechanic/draft-codex/` — the Node rerun reproduced the saved output.
>
> **Held Stroke.** The scarce thing each turn is the force in Wren’s unfinished stroke, which grows only while she keeps working at that same stroke.  
> **Engine size.** M for the fight module after X4. X3, X4 and the tunnel interface are L dependencies.  
> **Growth.** Deck shape, forged tiers, keepsakes and installed powers multiply. Edgework spikes with **Deep Edge**, stonework with **Archfall**, and lampwork with **Wide Lamp**.
>
> **Simulation.** Twenty fights × eight fixed seeds gave 160 games per player. Random won **2/160**, greedy **44/160**, and search **111/160**, a **41.9 percentage-point** lead over greedy. Real choices appeared on **75.3%**, **74.5%**, and **73.3%** of turns respectively. A rare activated in **31**, **96**, and **78** games.
>
> **Late notes.** The final reread matched the first.
>
> - **LN1** taken for the three-act harness route.
> - **LN2** taken through turns that commit or build a held stroke.
> - **LN3** taken through ordinary combat victory and single-blank crafting.
> - **LN4** taken through digging seams, forging tools, raising cover and surviving enemy answers.
> - **LN5** not mine. Four Dollars motion.
> - **LN6** taken. Used the existing research.
> - **LN7** taken through the merged name and look check.
> - **LN8** taken through player-dug tunnels and the Hanging House.
> - **LN9** not mine. Art production and measurement.
> - **LN10** taken through the engine estimate, complete replay, growth systems, copy checks and three-policy probe.
> - **LN11** not mine. T1 tree and tool verification.
> - **LN12** taken. Used the settled story and kept mechanic IDs independent of the title and hook.
> - **LN13** not mine. Story-draft deliverables.
> - **LN14** taken through the built things, local light rules, forge, and the morning kit’s jobs at Stowe.
> - **LN15** not mine. Style-draft production.
> - **LN16** taken for the held-stroke fight controls. The art revisions belong to T6.
> - **LN17** taken through the X3/X4 harness handoff.
> - **LN18** not mine. Style assets and art checks.
> - **LN19** taken. Kept invested force as the scarce thing.
>
> **Open, worst first.** Search went **0/8 against Maren**. No policy completed an optional seam. Wide Lamp never activated in its isolated Great Tor probe, though it ticked in **11/40** search games in the main sample. Full-run balance, the harness power checks, and production integration remain unverified.

## Where the draft answers the gate

The gate's words (`yard/harness/graph.ts`, T3), and the heading of the draft where each part is answered. Where
it is, not whether it holds: that is the session's judgment.

| Part of the gate | Where in the draft |
|---|---|
| The module's contract fits (DESIGN 6.1) | "The contract" (line 102): the defining and risk modules against the contract's parts, and what `plan.ts` would hold |
| Three or more growth systems (L9) | "Growth systems and spikes" (line 67) |
| The risk module writes none of the defining module's state, and bills at a later turn's start (L62) | "The contract" (line 102) |

The stage text's other parts: the scarce thing (line 1, "What is scarce"); the turn (line 8); the engine size (line
39); the example fight (line 53, and `output.txt` with `--example`); the copy checks (line 82); the built things and
what is made (line 90); the simulation with its population (line 133); the fit with the run layer and the kit at the
last fight (line 165); names against "Belongs to one game" (line 185).

## The run

- **Model:** `gpt-6.2-sol` at reasoning effort `xhigh`, Codex CLI 0.170.0, the model the `codex` block of pstack's
  `models.json` names for a worker. Sandbox `workspace-write` rooted at the lane, no network.
- **One turn,** thread `01a25704-de91-7d11-8a6e-98f629ecda0c`. It ended on its own after about 750 s, exit 0: 39
  commands, 3.02 M input tokens (2.85 M cached), 32.9 k output. No follow-up turn was sent.
- **The brief** Codex was given is in `run/notes/T3-r1p0-draft-codex.md`, word for word. It states this seat's task:
  the stage text, LN10's parts for every draft, LN19's starting point for this seat (a scarce thing that is none of
  slots, the night, material or ground), the gate's words, how the judges rank, the stage's rows and lines, the blind
  rules, and the two paths to write.
- **The transcript** is not in the repository, because it holds machine paths. Codex's own record of the session is
  in its session store under the thread id above.

## What the transcript shows

Facts read from the event stream. None is a judgment of the draft.

- **Writes:** only `docs/yard/delve/mechanic/draft-codex.md` and `docs/yard/delve/mechanic/draft-codex/`. Git was
  used read-only (`git status --short --untracked-files=no`, twice).
- **Blind:** no command opened or listed another draft. Its one listing under `docs/yard/delve/mechanic/` was of its
  own folder. It read none of `run/briefs/`, `run/notes/`, `run/results/T3/`, `run/judged/` or `run/verdicts/`.
- **Reads:** worker.md; `run/late-notes.md` at the start and before finishing; the game's brief and manifest;
  `research.md` (sections 1 to 3, 5 to 7, and "Belongs to one game"); `engine-costs.md` whole; `deckbuilders.md`;
  the story synthesis (sections 5 to 7 and 13) and the head of `story.ts`; the style packet; DESIGN 5.5, 6.1 and
  6.3, and the contract in `design-generic.md`; BRIEF 5.10; L9 and L62 in the ledger; `targets.ts`; `plan.ts`; Four
  Dollars' `01-mechanics.md`.
- **The simulation, rerun by this seat:** byte-identical to the saved `output.txt`, in 0.44 s on one process.
- **Public:** none of the three files holds an absolute path, address, hostname or account name.

## Done

- Wrote Codex a brief that states this seat's task, ran it once on the model the `codex` block names, and kept what
  it wrote as the draft, unedited.

## Open

- The draft and its simulation are uncommitted in the lane until the integrator or the stage's end commits them.
