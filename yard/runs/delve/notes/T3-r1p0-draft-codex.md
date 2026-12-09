# T3 r1 p0 draft-codex: notes

- Started. Lane folder: yard-trunk-lanes/gameplay. No notes file before this one. Late notes LN1-LN19 read at start.
- Task: write codex a brief stating the mechanic draft task (brief's "The mechanic, one draft" + LN10 + LN19: draft-codex picks its own scarce thing, avoiding slots, the night, material and ground), run `codex exec` headless on the model the codex block of pstack models.json names, keep its output as the draft at lane docs/yard/delve/mechanic/draft-codex.md. Judge nothing.
- Lesson from T6 r1 draft-codex: the seat ended while codex was still running and the treatment was never made. This seat waits for codex to finish before returning.
- No asks addressed to gameplay in run/asks.jsonl.
- Gate (graph.ts T3): the module's contract fits (DESIGN 6.1); three or more growth systems (L9); the risk module writes none of the defining module's state (L62). Judges (T3.judge.md) rank by the sims first: search beats greedy by a clear margin, a turn holds a real choice, a spike goes off.
- Model: codex block names default/worker gpt-6.2-sol, strongest gpt-6.2-astra; the operator's swap under an Opus parent maps astra to sol @xhigh. Using gpt-6.2-sol at xhigh, as T2's and T6's draft-codex did. codex-cli 0.170.0, node 25.8.1.
- The lane's run/ copy is stale (5 late notes): the brief points Codex at the trunk's run folder.
- Paths for the draft: lane docs/yard/delve/mechanic/draft-codex.md, plus a folder docs/yard/delve/mechanic/draft-codex/ for the throwaway sim and its printed output (decision: the task says "write yours, run it"; a judge can rerun it there; research's engine probe under docs/ is the precedent). No mechanic folder existed in the lane at start.
- Sandbox: workspace-write rooted at the lane, no network (the draft needs no web; research is done).
- Late notes re-read: LN1-LN19, unchanged.
- Smoke test through the pool answered (gpt-6.2-sol). Late notes re-read: LN1-LN19, unchanged.
- 2026-12-08T18:57:42Z Brief written; codex run 1 starting (gpt-6.2-sol, xhigh, workspace-write rooted at the lane, no network). The brief as sent:

````markdown
Read ~/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode/worker.md before anything else.

# The mechanic for `delve`: draft-codex

You write one draft of stage T3 (the mechanic) of the game `delve`, round 1. The game is *The Buried Sun*. Five
drafts are written blind and at the same time; three judges rank them; a synthesis builds one mechanic from them. You
are `draft-codex`. Commit to one design. Do not hedge between several.

## Where you are

- Your working root (`.`) is the gameplay lane's checkout of the repository. Every relative path below is from it.
- `run/` means the run folder `~/.paradev/worktrees/HYPERDRAFT/yard-trunk/yard/runs/delve/`. Read it there, not in
  your working root: the copy under `./yard/runs/delve/` is out of date.
- You write only these two paths, and make their folders:
  - `docs/yard/delve/mechanic/draft-codex.md`: the draft.
  - `docs/yard/delve/mechanic/draft-codex/`: your throwaway simulation's source and the output it printed, so a
    judge can run it again.
  Write nothing else in the repository: no game code, no `plan.ts`, no change to any package, tool or harness file.
  Scratch files go under `$TMPDIR` and nowhere else.
- No git command that changes anything (no commit, add, stash, reset, clean, rebase, checkout, push). Reading with
  git (`log`, `show`, `grep`, `ls-files`) is fine.
- Use no connector or app tool (GitHub, mail, drive, chat spaces, automations, browser) and send no message to
  anyone. There is no network: the research is done (late note LN6); do not repeat it. Ask nobody anything: make each
  choice and say why in the draft.
- The repository is public. Write no hostname, address, key, account name or absolute home-folder path.

## Blind

The other drafts write into `docs/yard/delve/mechanic/` while you work. Open, list and search nothing there but your
own file and folder, and exclude that folder from every repository-wide search. Do not read `run/briefs/`,
`run/notes/`, `run/results/T3/`, `run/judged/` or `run/verdicts/`.

## The game

The owner's theme, in their words (`theme` in `run/run.json`):

> A block-world roguelike deckbuilder in three acts: dig, craft, survive the night and go deeper. The owner's words:
> themed around Minecraft. It is an original world in every name, creature and picture.

`run/late-notes.md` holds the rows the owner and the maintainer added during the run. Read all of it now and again
before you finish. Its rows outrank this brief where the two differ. Rows placed `T3` are this stage's own: LN2, LN3,
LN10, LN17, LN19. LN19 gives each of the five drafts a different starting point; yours is below. LN4 (each verb of
the theme in the mechanic, in this world's words) and LN7 (nothing of the founder's) bind every name you choose.

The owner's rows this stage carries:

- The story's outline exists before the mechanic is designed. (It does: `docs/yard/delve/story/synthesis.md`.)
- The picked art style exists before the mechanic is designed. (It does: `docs/yard/delve/style/packet.md`.)
- Each game has one defining mechanic, made straight after the theme and before any content that depends on it.
- Read the reference game first and other deckbuilders too; one card pool is enough. (The research read them.)
- A reference game is read for its reasons; a draft cites the reason and not the number.
- Snowballing is the genre and stays.
- A compounding payoff keeps a large upside and a steep cost of its own; it is not averaged down.
- Each verb of the theme (digging, crafting, building, surviving) has its place in the story, the mechanic and the
  look, named in this world's own words and drawn from none of the founder's.
- A report ends with what was done and what is open, and offers no follow-up automation.

## Your starting point (LN19)

The other four drafts start from slots on a bench (LN10's sketch), from the night inside a fight, from material cut
from a face of blocks, and from ground (a field of cells). Yours is your own: choose a scarce thing that is none of
those four, neither slots, the night, material nor ground. Say in two lines at the top of the draft what you chose and
why. You may leave your starting point where the working-out shows a better one; if you do, say where and why.

Whatever you choose must play unlike the reference deckbuilder's turn and unlike the first game's symbols, and must fit
the story's run layer (your own tunnels down, noise billed later) and the jobs of the kit of the morning at the last
fight (synthesis 7.4).

## Read

- `run/late-notes.md`, every row.
- `yard/games/delve/brief.md` and `yard/games/delve/game.json`.
- `docs/yard/delve/research/research.md`: section 1 (the findings), all of section 2 (the space of defining
  mechanics, and the two copy checks at its top), section 3 (what binds), sections 5 to 7 (where readers disagree,
  what the findings mean for later stages, the forks), and the list "Belongs to one game" at its end, which every
  name you choose is checked against.
- `docs/yard/delve/research/engine-costs.md`: all of it. Section 3 gives what each kind of mechanic costs to build on
  this engine; your draft carries its engine size from there.
- `docs/yard/delve/research/deckbuilders.md` (the reference game and the other deckbuilders the research read), and
  `what-binds.md`, `craft-build-dig.md`, `siege-and-space.md` and `genre.md` beside it as you need them.
- `docs/yard/delve/story/synthesis.md`: "On one page"; 5 (the world, and 5.3 night, light and materials); 6 (the run
  between fights, the home, what the player carries); 7.4 (the kit of the morning) and 7.5 (the turn); 13 (left for
  later stages: what T3 is offered, and the table of the things built in a fight, by this world's names).
  `yard/games/delve/bible/story.ts` is the same story as data.
- `docs/yard/delve/style/packet.md`: the picked look. The fight screens' furniture there is a placeholder for a turn
  not yet designed (LN16 (4)): the turn is yours to decide.
- `docs/yard/harness/DESIGN.md`: the T3 row of the stage graph (search `| T3 mechanic`); section 6.1 (the order, and
  the mechanic contract); section 5.5 (bold by default). The ledger rows L9 and L62, in
  `yard/harness/ledger/rows.json`: L62 was the first game's drink, and the gate holds every game to it through the
  risk module.
- `docs/yard/BRIEF.md` section 5.10: the owner on power that spikes, scaling that combines, and enemies that grow.
- The first game, Four Dollars, whose mechanic delve must not repeat: `docs/yard/noir/bible/01-mechanics.md`.
- `yard/packages/core/src/` as you need it, to see what the chassis already carries.
- `yard/harness/targets.ts`, for any number of a target. A target's number lives there and nowhere else: quote it from
  there; never write it into the draft or the simulation as your own.

## The task

Write one complete mechanic in `docs/yard/delve/mechanic/draft-codex.md`. Its turn plays unlike the reference game's
turn and unlike any other game of this yard; it is no other game's defining mechanic under new names.

The draft:

1. **Names in one sentence what is scarce in a turn.**
2. **Says how a turn plays**: the rules of a turn and of a fight, whole enough to build from.
3. **Carries its engine size** from the research's account of what each kind of engine costs
   (`engine-costs.md` section 3, on its scale), with the parts of the chassis it reuses and the parts it adds.
4. **Plays a whole example fight turn by turn in text**, from the first draw to the fight's end, against one of the
   story's fights.
5. **Names three or more growth systems that multiply each other** (say how each multiplies the others), and **one
   unconditional spike for each archetype**: name the archetypes, and for each the spike that goes off with no
   condition attached.
6. **Answers the research's copy checks, each in a line** (`research.md` section 2: the reference game's turn, the
   first game's symbols, and Backpack Hero for a kind built on slots whose pieces act on their neighbours).
7. **Gives a place to the built things of a fight the story names** (synthesis section 13: the drystone wall,
   lampstone, the pail of daylight, the whetstone, and the prop), **and to what is made from what was found.**
8. **Gives the gate what it reads** (below): the defining module and the risk module apart, against the contract's
   parts; the risk resource, billed only at a later turn's start; whether the mechanic alone can finish an encounter;
   and the parts the synthesis needs for `plan.ts`: the promises, the forks, the growth systems, the risk resource,
   the statuses and the archetype tags.

**The simulation.** Drafts are compared by a small throwaway simulation of each, not by argument alone. Write yours,
run it, and report its numbers with its population.

- Three players over the same fights: a random player, a greedy player, and a searching player.
- About twenty fights (LN10), taken from the story's three acts: ordinary fights, elites and bosses as synthesis
  sections 5.2 and 7 name them. List them in the draft, so a judge can line them up against the other drafts'.
- Fixed seeds, printed with the output. Report the population: fights, seeds, games per player.
- One self-contained file under `docs/yard/delve/mechanic/draft-codex/`, run with `node` (it runs TypeScript as is,
  or write plain JavaScript). It imports nothing from the repository's packages and installs nothing. It runs in one
  process on one thread, starts no pool of workers, and finishes in a few minutes. Keep what it printed beside it.
- Print what the judges rank by: whether the searching player beats the greedy one by a clear margin, whether a turn
  holds a real choice, and whether a spike goes off. Report the numbers as they come, good or bad. Do not tune the sim
  so a number looks right.

**The gate** the session judges by hand, in its own words: the module's contract fits (DESIGN 6.1); three or more
growth systems (L9); the risk module writes none of the defining module's state, and bills at a later turn's start
(L62).

**The judges** rank the drafts by their simulations first: does a searching player beat a greedy one by a clear
margin, does a turn hold a real choice, does a spike go off. Then each through its lens: the rows, what the engine
costs to build, which is boldest with a real cost. A draft that is another game's turn under new names is ranked last.

## The draft's headings

In this order: what is scarce (with your starting point and whether you left it); the turn; the engine size; the
example fight; growth systems and spikes; the copy checks; the built things and what is made; the contract (defining
and risk modules, and what `plan.ts` would hold); the simulation (method, population, numbers, how to run it again);
how it fits the run layer and the kit at the last fight; every proper name checked against "Belongs to one game";
**Decided in your seat** (each choice you made where the owner might have been asked, with the alternative); **Done**;
**Open**, worst first.

## Writing

Write plainly: short sentences, the result and not the story of finding it. Name things in this world's own words.

## When you finish

Re-read `run/late-notes.md`. If a row was added, follow it. Your last message, a line each: the draft's path and the
simulation's folder; the scarce thing in one sentence; the engine size; the growth systems and the spikes; the
simulation's headline numbers with their population (random, greedy and searching); every late-note row id with how
your draft takes it or why it is not the draft's; and what you leave open, worst first.
````
- 2026-12-08T18:58:54Z Codex run 1 thread 01a25704-de91-7d11-8a6e-98f629ecda0c is working. Event stream and last message kept in the session scratchpad, outside the repo. Its config prints two warnings (multi_agent deprecated; hook trust bypass on): neither was passed by this seat.
- 13:10 local: Codex run 1 ended on its own, exit 0, about 750 s, 39 commands, 3.02 M input tokens (2.85 M cached), 32.9 k output. Draft: lane docs/yard/delve/mechanic/draft-codex.md (218 lines); sim: draft-codex/sim.mjs (590 lines) and output.txt (77 lines). Audit: wrote only those paths; read no other draft (its one git status used --untracked-files=no; its only listing was of its own folder); no run/briefs, notes, results/T3, judged or verdicts; git read-only; late notes read at start and before finishing. This seat reran the sim: output byte-identical, 0.44 s. No absolute path, address or hostname in the three files. No follow-up turn sent; nothing judged.
- Late notes re-read before the report: LN1-LN19, no new row.
- Report written: run/results/T3/r1/p0/draft-codex.md. Late notes re-read: LN1-LN19, no new row. Done.
