# T3 r1 p0 draft-codex: notes

- 2026-12-10T16:33Z Started. No notes file existed. Lane (from `pnpm yard stage where T3 --game beast`): yard-trunk-lanes/harness, on branch yard/beast/T3. Seat scratch: yard-trunk-lanes/beast/scratch/T3/r1/p0/draft-codex (from `pnpm yard stage scratch`), empty.
- Late notes read at start: LN6-LN25 (20 rows). No row added since LN25 (15:02Z).
- 16:40Z Late notes re-read: LN26, LN27, LN28 added 16:32-16:33Z (maintainer, all placed T7: the fight reads as a video at a glance; a like-and-subscribe joke by the play control in his chalk; each old thing's attack painted dreadful). Not the mechanic's; go into codex's brief as rows it must not contradict.
- Seat direction: none (draft-1..4 briefs differ from mine only in name and the operating paragraph). Codex gets the same task, no starting point.
- No asks to gameplay open in run/asks.jsonl.
- Gate (graph.ts T3): read there; codex is pointed at it rather than given a paraphrase.
- Model: codex block (pstack models.json on main): default/worker gpt-6.2-sol, strongest gpt-6.2-astra; the operator's swap under an Opus parent maps astra to sol @xhigh. Using gpt-6.2-sol at xhigh, as T2's, T6's and delve's T3 draft-codex did. codex-cli 0.170.0, node v25.8.1.
- Paths for the draft (decision, delve's precedent): lane docs/yard/beast/mechanic/draft-codex.md, plus docs/yard/beast/mechanic/draft-codex/ for the sim's source and printed output, so a judge can rerun it. Codex's other scratch goes to the seat scratch work/ folder ($YARD_SEAT_SCRATCH, TMPDIR).
- Sandbox: workspace-write rooted at the lane, no network, --add-dir the seat scratch.
- Sandbox probe (codex sandbox, no model, workspace-write rooted at the lane, seat scratch added): scratch writable, the trunk's run folder and the home folder denied, node v25.8.1 runs. TMPDIR and YARD_SEAT_SCRATCH point at the seat scratch work/ folder.
- Late notes re-read before launch: LN6-LN28 (23 rows), no new row since LN28.
- 2026-12-10T16:37:17Z Codex run started: thread 01a260d0-f99d-71c2-afdd-1d7bd1be8d71, process 77815 (gpt-6.2-sol, xhigh, workspace-write rooted at the lane, no network, --add-dir the seat scratch). Its config prints two warnings (multi_agent deprecated; hook trust bypass on); neither was passed by this seat. Launcher run.sh, brief.md, event stream, stderr, start/exit markers and last message are in the seat scratch folder. The brief as sent:

````markdown
Read ~/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode/worker.md before anything else.

# The mechanic for `beast`: draft-codex

You write one draft of stage T3 (the mechanic) of the game `beast`, round 1. The game is *Everybody Back In*. Five
drafts are written blind and at the same time; three judges rank them; a referee reads them; a synthesis builds one
mechanic from them. You are `draft-codex`. Commit to one design. Do not hedge between several.

## Where you are

- Your working root (`.`) is the gameplay lane's checkout of the repository. Every relative path below is from it.
  Commands that need the `yard/` workspace run in `./yard`.
- `run/` means the run folder `~/.paradev/worktrees/HYPERDRAFT/yard-trunk/yard/runs/beast/`. Read it there, not in
  your working root: the copy under `./yard/runs/beast/` may be out of date. You cannot write there.
- You write only these two paths, and make their folders:
  - `docs/yard/beast/mechanic/draft-codex.md`: the draft.
  - `docs/yard/beast/mechanic/draft-codex/`: your throwaway simulation's source and the output it printed, so a
    judge can run it again.
  Write nothing else in the repository: no game code, no `plan.ts`, no change to any package, tool, test or harness
  file, and nothing under `yard/harness/` or on `yard/harness/check-files.txt`.
- Scratch files go in one folder and nowhere else: `$YARD_SEAT_SCRATCH` (set in your environment, and `TMPDIR` points
  there too; it is this seat's own, and no other run writes there). That means every log, every working copy and
  every trial run's output. Never `/tmp` or the lane's tree. Run Python with `PYTHONDONTWRITEBYTECODE=1`.
- No git command that changes anything (no commit, add, rm, mv, stash, reset, clean, rebase, checkout, restore,
  push). Reading with git (`log`, `show`, `grep`, `ls-files`, `status`) is fine.
- Use no connector or app tool (GitHub, mail, drive, chat spaces, automations, browser) and send no message to anyone.
  There is no network: the research is done; do not repeat it. Ask nobody anything: make each choice and say why in
  the draft. Start no process that outlives your run: nothing in the background, no `nohup`, no `&`. Wait for each
  command to end.
- The repository is public. Write no hostname, address, key, account name or absolute home-folder path in the draft,
  the simulation or its output.

## Blind

The other four drafts write into `docs/yard/beast/mechanic/` while you work (`draft-1.md` to `draft-4.md`, and
folders beside them). Open, list and search nothing in that folder but your own file and your own folder, and exclude
the folder from every repository-wide search and every `git status` (pass a pathspec that excludes it, or name only
your own paths). Do not read `run/briefs/`, `run/notes/`, `run/results/T3/`, `run/judged/` or `run/verdicts/`. In
`docs/yard/beast/story/` read only `synthesis.md`, and in `docs/yard/beast/style/` only `packet-gloss.md`: the drafts
there were replaced by them.

## The game

The owner's theme, in their words (`theme` in `run/run.json`):

> You are the Beast, a reference to MrBeast, and you are an SCP who lives to put things into cages. SCPs are breaching
> and so are you, but more important than escaping is locking up all the other SCPs and the Foundation: lock
> everything into containment. MrBeast meets SCP, comedy meets horror; your abilities are YouTube MrBeast references.

`beast` is the working id. The story is done (stage T2, round 4): `docs/yard/beast/story/synthesis.md`, as data
`yard/games/beast/bible/story.ts`. The style is picked (stage T6, round 2): `gloss`, framed as his video, in
`docs/yard/beast/style/packet-gloss.md`. Both exist before the mechanic, as the owner asks. It is the third game of
this yard, after Four Dollars (`docs/yard/noir/bible/01-mechanics.md`) and The Buried Sun (`delve`,
`docs/yard/delve/mechanic/synthesis.md`). Its pack (`yard/games/beast/content/index.ts`) is still the scaffold's
stand-in, five plain cards and one enemy: it holds none of the game's design. The game's folder is
`yard/games/beast/` (`game.json`, `brief.md`).

## Late notes

`run/late-notes.md` holds the rows the owner and the maintainer added during the run. Read all of it now, at each
step you note, and again before you finish. Its rows outrank this brief where the two differ. At this brief's writing
it holds LN6 to LN28.

- **LN12** binds this stage, word by word: (1) a send-up, not a likeness: no real man's name, face, voice, logo,
  channel art or brands, no real product or company names; the jokes are about video formats, which are anyone's;
  (2) SCP material only under the SCP Wiki's licence; prefer entries the game invents; (3) **the goal is to cage, not
  to kill: the mechanic stage starts from that**; (4) horror is the place and the things in it, comedy is how the Beast
  sees them, and nothing real is mocked.
- **LN13** binds this stage: the draft names its routes to breaking the game and what each asks the player to arrange
  ("more than one way, each arranged; a card that pays for being played last behind anything is a fault"). The measure
  that will read the pool later is `pnpm discover:routes` and the bands `bold.spike-proved`, `bold.routes` and
  `bold.one-route` (`yard/notes/harness-HJ.md`). Read what they measure; you have no pack to run them on.
- **LN14** is T4's, and your draft makes it easy: for every card the mechanic fires, say what it grows with (the
  contract's `scales` member, `docs/yard/harness/X4-contract.md`, "What HJ added").
- **LN7** is the owner's example: the cage compulsion comes from the videos about locking someone in for a hundred
  days. The hundred days are built first exactly as he gave them, with a dated comment naming the row (in the draft,
  for example `2026-12-10 LN7: ...`), and the game's no-clock rule (L75) built as a variant beside them. Its numbers
  may move on evidence; a move heads the draft's change list with its cause.
- **LN6 to LN11** frame the game (the Beast, the cage compulsion, the breach in which he locks everything up, MrBeast
  meets SCP, abilities as challenge-video references, comedy against horror). The story holds them.
- **LN15 to LN28** belong to other stages (the story, the style, the client, the harness). The mechanic must not
  contradict them: the screen is his video (LN18, LN26); the play triangle ends the turn and says so (LN17, LN24,
  LN27); a thumbs-up, a bell, a view count and the Route bar are dress and never a resource or a control (LN24, LN25);
  the old things are afraid of him (LN19, LN28); the run is travelled on each floor's plan, every room's kind seen
  ahead (LN21 to LN23).

## The owner's rows for this stage, and the lines it carries

- The story's outline exists before the mechanic is designed. (It does.)
- The picked art style exists before the mechanic is designed. (It does.)
- Each game has one defining mechanic, made straight after the theme and before any content that depends on it.
- Read the reference game first and other deckbuilders too; one card pool is enough. (The research read them.)
- A reference game is read for its reasons; a draft cites the reason and not the number.
- Some relics remove a constraint of the defining mechanic, so a player can go all in (example).
- The pool is built around a few archetypes (example).
- The pool holds a variety of buffs and debuffs, each with cards that apply it or read it (example).
- Something in the pool pays for variety, because relics push one status (example).
- Snowballing is the genre and stays.
- A compounding payoff keeps a large upside and a steep cost of its own; it is not averaged down.
- Where the game has a risk resource, some relics raise its upside and soften its cost, so a player who finds them
  leans in.
- Between-fight services (upgrade, rest, shop) are scarce actions the player times, each at the cost of an encounter,
  at one home that is the same place in every act. (The story places them: section 6.4.)
- Most of the hero's abilities send up a challenge-video format, each named for the format and never for a real video,
  product or brand.
- The mechanic starts from caging: a fight is won by putting a foe in a cage, never by killing it.
- When the theme names a game or a genre, this game is unmistakably of that kind in its verbs, its run and its look,
  and takes nothing that is that game's own.
- A report ends with what was done and what is open, and offers no follow-up automation.

## Read

- `run/late-notes.md`, every row; LN7, LN12 and LN13 word by word.
- `yard/harness/stages/T3.draft.md` (the stage's own text; the task below is that text with the rows applied) and
  `yard/harness/stages/T3.judge.md` (what the judges rank by).
- The T3 row of `yard/harness/graph.ts` (search `id: "T3"`): its `gate` words are what the session judges this stage
  by.
- `yard/games/beast/brief.md` and `yard/games/beast/game.json`.
- `docs/yard/beast/research/research.md`: section 1 (the findings), all of section 2 (the seven kinds of capture
  decision, what a cage fight needs and what each costs, and **the copy checks in 2.3**), 3.1, 5 and 7 (what the
  findings mean for T3 and T4), the forks in 8 (8.1 to 8.7, 8.15, 8.16 are the mechanic's), and the list "Belongs to
  one work" at its end.
- `docs/yard/beast/research/engine-costs.md`: all of it. Section 3 gives what each kind of caging costs on this
  engine, on its scale; your draft carries its engine size from there. Section 4 is the search probe.
- `docs/yard/beast/research/capture.md` (twenty works read for how a fight ends in a cage, one card pool, a typology,
  copy checks), `what-binds.md` (section 4: the yard's spent turns; section 5: the house SCP card game),
  `format.md` (the challenge-video formats, the hundred days first) and `comedy.md`, as you need them.
- `docs/yard/delve/research/deckbuilders.md` section 1 (the reference game, Slay the Spire, read for its reasons) and
  `docs/yard/research/spire-economy.md` as you need it.
- `docs/yard/beast/story/synthesis.md`: "On one page"; 5.1 (how the world works: the rule, the cells), 5.2 (three
  floors); 6.1 to 6.6 (the plan of each floor, a Hard fight left behind, the shape of a floor, home and the services,
  what the player carries, the reference read for its reasons); 7 (the spine and the pool of each act, for your
  fights); 12 (handed to the later stages by name: the built things of a fight, the run's things, what is made from
  what, the kinds by act, the formats the story gives a place, and **"To T3, the mechanic"**).
- `docs/yard/beast/style/packet-gloss.md`: the picked look. Its fight screens' furniture is drawn for a turn not yet
  designed: the turn is yours to decide, and the frame's dress is never a resource.
- `docs/yard/harness/X4-contract.md`: the contract as built, all of it. `docs/yard/harness/DESIGN.md`: the T3 row of
  the stage graph (search `| T3 mechanic`) and section 6.1 (the order, and the contract).
- `docs/yard/BRIEF.md` sections 5.10 (the owner on power that spikes, scaling that combines, enemies that grow), 5.23
  (hidden intent) and 5.24 (scaling that is arranged; "the card that gets more powerful when you just place it at the
  end").
- `yard/notes/harness-HJ.md` and `yard/packages/discover/src/scalers.ts`: what the scaling measure reads (a scaler
  alone, with partners, among filler) and its verdicts.
- The two earlier games, whose turns beast must not repeat: `docs/yard/noir/bible/01-mechanics.md` (Four Dollars:
  play cards for energy against shown intents, spend cards for symbols that fill a case's steps; drink paid later) and
  `docs/yard/delve/mechanic/synthesis.md` (delve: lay cards on a row of blocks fired left to right; noise heard later).
- `yard/packages/core/src/` as you need it, to see what the chassis already carries.
- `yard/harness/targets.ts`, for any number of a target. A target's number lives there and nowhere else: quote it from
  there by name; never write it into the draft or the simulation as your own.

## The task

Write one complete mechanic in `docs/yard/beast/mechanic/draft-codex.md`. Its turn plays unlike the reference game's
turn and unlike any other game of this yard (Four Dollars' case and symbols, delve's course of blocks fired left to
right); it is no other game's defining mechanic under new names, and not the house SCP card game renamed.

The draft:

1. **Names in one sentence what is scarce in a turn**, and states the turn in one sentence unlike both earlier games'.
2. **Says how a turn and a fight play**, whole enough to build from, starting from caging (LN12 (3)): how a fight
   ends in a cage and never a kill; how overkill is prevented; what opens a cage and what a hold costs; whether and
   how a hold fails, shown on screen; what an object class means (how hard a thing is to hold, never a stat line).
3. **Builds the hundred days first as the owner gave them** (LN7), with the dated comment, and the no-clock variant
   beside it (L75: nothing counts down and no rule fires on an announced turn). Say which the draft plays by default
   and why, and what the cells on his block do with the days.
4. **Carries its engine size** from the research's account of what each kind of engine costs (`engine-costs.md`
   section 3, on its scale): the parts of the chassis it reuses, the parts it adds, and each thing core must gain,
   named as an ask T4 would file with the harness. You file no ask yourself.
5. **Plays a whole example fight turn by turn in text**, from the first draw to the last cage, against one of the
   story's fights (section 7 or 12's kinds by act).
6. **Names three or more growth systems that multiply each other**, and says how each multiplies the others. Name the
   archetypes, a few. For each archetype give **its route**: the scaler (what grows with a count the game keeps), and
   what the player arranges to feed it. Each archetype has a route that breaks the game a little once arranged; none
   reaches its height alone or beside any cards: no lasting effect that grows by itself, no card that pays for being
   laid last behind whatever is in hand. Say which relics (here: trophies) lift a constraint of the mechanic so a
   player can go all in, which raise the risk resource's upside and soften its cost, which buffs and debuffs the pool
   holds with cards that apply and read each, and what pays for variety. A compounding payoff keeps its large upside
   and a steep cost of its own.
7. **Answers the research's copy checks** (`research.md` 2.3), each in a line: every outside work named there, the
   reference game, the yard's own games, and the house SCP game.
8. **Hides an enemy's intent only where the player has an answer he can see and choose** (a light, an order of play),
   and names each such place; or says that nothing is hidden.
9. **Gives a place to the built things of a fight the story names** (story section 12: the cage, the chalk mark, the
   door, his camera, the net, the shelter door), **and to what is made from what was found** (the same section's
   table: a card's better face, Nan's stock, prize money, a trophy, a cell, a tip). His camera is never a card-maker,
   a weapon or a resource.
10. **Fits the run layer the story set**: each floor's plan, the Hard fights left behind that climb to the gate, the
    Rest and Shop rooms (the bunk room, Ruth's page, Nan's tray lift), Nan's three things at the run's start (what they
    are is the mechanic's), trophies, the cells filling on his block.
11. **Gives the gate what it reads.** The defining module and the risk module apart, against the contract's members:
    each one's state, hooks, payload, `writes`; the risk resource, billed only at a later turn's start, and writing
    none of the defining module's state (L62); whether the mechanic alone can finish an encounter (`secondWay`); what
    each card it fires grows with (`scales`, LN14); and the parts the synthesis needs for `plan.ts`: the promises, the
    forks, the growth systems, the risk resource, the statuses and the archetype tags.

Name the Beast's abilities for challenge-video formats (`docs/yard/beast/research/belongs/format.json` lists what is
anyone's and what is not), plainly enough to be read aloud and understood cold. Card names here are placeholders for
the pool stage, and each is still checked.

## The simulation

Drafts are compared by a small throwaway simulation of each, not by argument alone. Write yours, run it, and report
its numbers with its population.

- Three players over the same fights: a random player, a greedy player (best by one step's value), and a searching
  player (looks ahead: a beam, a rollout or a tree over the turn's choices).
- About twenty fights from the story's three acts: ordinary fights, Hard fights and the three bosses, by the kinds the
  story names (section 12, "The kinds, by act"; section 7). List them in the draft, so a judge can line them up
  against the other drafts'.
- **Read each route's scaler three ways**: alone (the scaler in the starter deck), with its partners (the deck that
  route arranges), and among cards drawn at random from the pool (the scaler beside the same number of random cards).
  Report the scaler's height in each. A scaler that reads as high among random cards as with its partners asks
  nothing of the player: say so if yours does.
- Fixed seeds, printed with the output. Report the population: fights, seeds, games per player.
- One self-contained file under `docs/yard/beast/mechanic/draft-codex/`, run with `node` (it runs TypeScript as is,
  or write plain JavaScript). It
  imports nothing from the repository's packages and installs nothing. It runs in one process on one thread, starts no
  pool of workers, and finishes in a few minutes. Keep what it printed beside it.
- Print what the judges rank by: whether the searching player beats the greedy one by a clear margin, whether a turn
  holds a real choice, whether a spike goes off, and each scaler read three ways. Report the numbers as they come, good
  or bad. Do not tune the sim so a number looks right.

## The gate and the judges

**The gate** is the `gate` words of the T3 row in `yard/harness/graph.ts`: the session judges it by hand, by reading
your draft. Give it each part plainly (item 11 above).

**The judges** rank the drafts by their simulations first: does a searching player beat a greedy one by a clear
margin, does a turn hold a real choice, does a spike go off. They read every route for one that asks nothing (a scaler
that reaches its height alone or beside any cards, one laid last behind whatever is in hand, one that grows each turn
by itself) and rank it down however well it combines; a cap is never the answer. A draft with one way to break the
game, or none, ranks below one with several. Then each through its lens: the rows, what the engine costs to build,
and which is boldest with a real cost. A draft that is another game's turn under new names is ranked last.

## The draft's headings

In this order: what is scarce (and the turn in one sentence); the turn and the fight; the hundred days; the engine
size; the example fight; growth systems, archetypes and routes; hidden intent; the copy checks; the built things and
what is made; the run layer; the contract (defining and risk modules, `scales`, and what `plan.ts` would hold); the
simulation (method, fights, population, numbers, how to run it again); every proper name checked (run
`python3 docs/yard/beast/research/tools/belongs.py check` and `python3 docs/yard/beast/research/entries/entries.py
check` on the draft and print what each said; run no other subcommand of either); **Decided in your seat** (each
choice you made where the owner might have been asked, with the alternative and how to overrule it); **Done**;
**Open**, worst first.

## Writing

Write plainly: short sentences, the result and not the story of finding it. Name things in this world's own words.
Offer no follow-up automation.

## When you finish

Re-read `run/late-notes.md`. If a row was added, follow it. Run `git status --short -- docs/yard/beast/mechanic/draft-codex.md docs/yard/beast/mechanic/draft-codex`
and `git status --short -- . ':(exclude)docs/yard/beast/mechanic'`, and check that only your two paths changed. Your
last message, a line each: the draft's path and the simulation's folder; the scarce thing in one sentence; the turn
in one sentence; the engine size; the growth systems, the archetypes and each route's scaler with its three readings;
the simulation's headline numbers with their population (random, greedy and searching); the gate's three parts and
where the draft gives each; every late-note row id with how your draft takes it or why it is not the draft's; and what
you leave open, worst first.
````
- 2026-12-10T16:52:56Z Codex ended on its own: exit 0 in the wrapper's exit file with pid 77815, and one turn.completed in its own thread (01a260d0-f99d-71c2-afdd-1d7bd1be8d71), the stream's only thread. About 16 min, 37 shell commands, 3.93 M input (3.73 M cached), 44.1 k output. Draft: lane docs/yard/beast/mechanic/draft-codex.md (256 lines); sim: draft-codex/sim.mjs (416 lines) and sim-output.txt (39 lines).
- The draft, as it names itself: "One Cage Mouth". Defining module `crossing`, risk module `overtime` (an extra cue now, 4 HP billed at the next turn start). Routes `queue` and `prize`. Sim: 21 fights x 6 seeds, 126 games a player; random 35, greedy 96, search 126 wins; its own Open says the Prize partner arm never fired (0/126) and search hit its ceiling.
- Audit from the stream (audit.py in the seat scratch): wrote only its two paths (lane status, mechanic folder excluded: nothing else changed); its reads of docs/yard/beast/mechanic were its own paths and exclusion pathspecs only; read nothing in run/ but late-notes.md (5 times: start, mid, before finishing); git read-only; no login/logout/sr; no /tmp; no process left (pid gone, no sim process). Dated comment: draft line 29 (LN7).
- This seat reran the sim: output byte-identical to sim-output.txt, 0.43 s. belongs.py and entries.py check on the draft, sim and output: exit 0, no output. No absolute path, hostname or account name in the three files (grep). Nothing judged; no follow-up turn sent.
- Late notes re-read before the report: LN6-LN28 (23 rows), no new row since LN28.
- 16:55Z Report written: run/results/T3/r1/p0/draft-codex.md. Late notes re-read: LN6-LN28, no new row. No ask filed. Done.
