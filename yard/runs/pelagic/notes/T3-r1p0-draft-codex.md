# T3 r1 p0 draft-codex notes

- Started. Lane: the pelagic gameplay lane. Scratch: the seat's own scratch folder (from `pnpm yard stage scratch`). Scratch empty, no prior notes: fresh start.
- Late notes read at start: LN2001 to LN2057, 57 rows (the brief's launch list). No open asks to gameplay.
- Model: LN2036 names the codex block's strongest, gpt-6.3-astra, at effort xhigh, with `--skip-git-repo-check`; the installed models.json's codex block says strongest gpt-6.3-astra. Taken over the operator's pstack swap (astra to gpt-6.2-sol under an Opus parent), as T2's and T6's codex seats did, since a late note outranks the brief. codex-cli 0.179.0.
- Sandbox: workspace-write rooted at the lane, network off for commands (a mechanic needs no web: the research is done), approval never, writable roots this seat's codex-work scratch and the worker lock's folder (so the sim can take one slot).
- Smoke test at low effort, same flags: read the run folder, took one worker-lock slot (printed 'slots 1'), wrote in codex-work. Exit 0, one turn, thread ended turn.completed. Its file removed.
- 2026-12-19T15:49:44Z Brief written (this seat's scratch, r1/brief.md); it states this seat's task (T3.draft with the rows applied, the gate words, the simulation's rules, LN2057's reading) with a Blind section (no other mechanic draft, briefs, notes, results/T3, verdicts, asks file, or other seat's scratch). Codex gives asks as JSON lines in its last message; this seat files them. The brief as sent, with this machine's folders written as <worker-skill>, <run> and <scratch>:

````markdown
Read <worker-skill>/worker.md before anything else.

# The mechanic of `pelagic`: draft-codex

You write one draft of stage T3 (mechanic) of the game `pelagic`, round 1, a first round. Several drafts of this stage
are written by other seats, blind to one another; a referee and judges compare them. Yours is named `draft-codex`.

## Where you are

- Your working root (`.`) is the gameplay lane's checkout of the repository. Every relative path below is from it.
- `run/` means the run folder `<run>/`. Read it there, not in your working root.
  You write nothing in it.
- Your scratch folder is `<scratch>/codex-work/`. Every
  scratch file you write goes there and nowhere else: your simulation, its outputs, logs, copies, notes. Not the OS
  temp folder, not the lane's tree.
- You write exactly one file in the repository: `docs/yard/pelagic/mechanic/draft-codex.md`. Write nothing else in
  the lane: you change no code, no test, no data, no other document.
- No git command that changes anything (no commit, add, stash, reset, clean, rebase, checkout, restore, push).
  Reading with git (log, show, diff, ls-files, grep) is fine.
- Use no connector or app tool and send no message to anyone. The research is done: read it, do not redo it.
- The repository is public. Write no hostname, address, key, account name or absolute home-folder path into the
  draft. Name a file from the lane's root (`yard/games/...`, `docs/yard/...`) or the run folder (`run/...`). Name
  your scratch folder as "this seat's scratch folder (`pnpm yard stage scratch T3 --game pelagic --round r1 --part p0
  --seat draft-codex`), `codex-work/...`".
- Every command that runs from the yard runs in the lane's `yard/` folder.

## Blind

Do not open, list or search any other file of `docs/yard/pelagic/mechanic/` (other seats' drafts land there), nor
`run/briefs/`, `run/notes/`, `run/results/T3/`, `run/verdicts/`, `run/asks.jsonl`, nor any other seat's scratch
folder under `<lane scratch root>/`. Other games' mechanic documents
(`docs/yard/<other game>/mechanic/`) you may read: you need them to differ from them.

## The game

The owner's theme for `pelagic`, in their words (`theme` in `run/run.json`):

> It's a game about fighting through teh deep sea but it plays like MTG.

Its folder is `yard/games/pelagic/`: the manifest `game.json` says where each part is, and `brief.md` what goes
where. Its documents are in `docs/yard/pelagic/`. Its pack (`yard/games/pelagic/content/index.ts`) is still the
scaffold's stand-in: five plain cards and one enemy, marked as scaffold. It is not the game's content and holds none
of its design: later stages replace it.

## Late notes

Read `run/late-notes.md`, every row, before you start, again while you work, and again before you finish. Its rows
outrank this brief where the two differ, and a row adds work and never narrows it. In your last message list every
row id in it as `taken` (say how) or `not mine` (say why), as the file stood at your last read. LN2019, LN2020 and
LN2021 are not this game's (LN2022 says so). The rows placed T3 are this stage's own; read LN2028 to LN2031, LN2041
to LN2043 and LN2057 with care: LN2057 is the maintainer's reading of this task, of its engine asks and of the kept
look.

## The owner's rows for this stage

- `L13-story` (instruction, kept): The story's outline exists before the mechanic is designed.
- `L13-style` (instruction, kept): The picked art style exists before the mechanic is designed.
- `L17` (instruction, kept): Each game has one defining mechanic, made straight after the theme and before any content
  that depends on it.

## Lines this stage carries

- `L5` (instruction, kept): Read the reference game first and other deckbuilders too; one card pool is enough.
- `L21` (example, loose): Some relics remove a constraint of the defining mechanic, so a player can go all in.
- `L25` (example, loose): The pool is built around a few archetypes.
- `L26` (instruction, kept): Using deck manipulation twice is better than using it once. The owner: "promoting
  stacking of deck manipulation"
- `L27` (example, loose): The pool holds a variety of buffs and debuffs, each with cards that apply it or read it.
- `L28` (example, loose): Something in the pool pays for variety, because relics push one status.
- `L75` (instruction, kept): The game has no timer: nothing counts down and no rule fires on an announced turn. The
  owner's words hold a number: read them in `yard/harness/ledger/rows.json`.
- `L76` (instruction, kept): Lingering in a fight earns nothing, and fighting every enemy is a full way through with
  no bonus. The owner: "You gain nothing by continuing to fight enemies ... If you beat them you don't get anything
  extra but you can pass just by fighting."
- `L80` (instruction, kept): A reference game is read for its reasons; a brief cites the reason and not the number.
- `L133` (guideline, loose): Snowballing is the genre and stays.
- `P1` (instruction, kept): A compounding payoff keeps a large upside and a steep cost of its own; it is not averaged
  down.
- `P17` (instruction, kept): A report ends with what was done and what is open, and offers no follow-up automation.
- `B5.14-office` (instruction, kept): Between-fight services (upgrade, rest, shop) are scarce actions the player times,
  each at the cost of an encounter, and offered the same way in every act: at one home, or as stops of the act's map.
- `B5.25-kind` (instruction, kept): When the theme names a game or a genre, this game is unmistakably of that kind in
  its verbs, its run and its look, and takes nothing that is that game's own; a game that read such a theme as a tale
  set beside the genre was sent back to its story and its style.
- `B1.4-risk-relics` (instruction, kept): Where the game has a risk resource, some relics raise its upside and soften
  its cost, so a player who finds them leans in.
- `LN74` (instruction, kept): A boss that must act is a boss that threatens the player on his own turns (he starts at
  once, or gives a short time to set up and then ramps his damage, burns slowly or raises the danger, and never
  idles), and a very strong deck may still fell him on the first turn, which is rare and welcome: no rule or check
  forbids a first-turn kill.
- `LN75` (philosophy, kept): A small deck being stronger than a large one, and a second copy of a card adding less
  than the first, is how a deckbuilder plays and no fault: a route is never failed because more copies of its own
  cards do not lift it.
- `LN77` (philosophy, kept): Growing a deck is made worth it by design: the starter's cards are weak basic attacks and
  blocks that any deck could hold, so a card taken is better than the cards it sits among, and the game holds a means
  that lessens what a larger deck costs.
- `LN85` (instruction, kept): A card found weak in play or by a measure is data: the card is retuned and the cause of
  its weakness is found, and the round that found it is kept, never thrown out for it.
- `LN86` (instruction, kept): The harness's players play smart, and a finding that a card or a route is weak or strong
  comes with a theory of why (what it costs, what it gives, where its play goes wrong) that is then tested, not with
  the number alone.
- `LN88` (philosophy, kept): A card that takes up a place (a slot of the row, the hand or the board) is weighed against
  what else that place would have held: a card that holds a place and does little is a fault.
- `LN90` (instruction, kept): The harness's players make the play a person sees at once (a card that lifts everything
  after it goes first), and a measure taken by a player who misses such a play is not trusted until the play is
  mended.
- `LN137` (guideline, loose): A route that wins by doing one thing again and again is a problem even when it is strong
  enough: each route gives the player more than one decision, and still has something to decide late in a run.
- `LN139` (guideline, loose): A power-up is priced with what holding it costs: one that lifts the cards a deck already
  has by a great deal and keeps no place is too strong, where one that keeps a place is paid for by the place; lifting
  the starting cards is no fault in itself.
- `LN141` (guideline, loose): A card that turns defense into offense while the defense still protects pays twice for
  one play, and is measured as carefully as a card that scales.
- `LN154` (instruction, kept): No play leaves the player in a fight they can neither win nor get out of: any state an
  enemy can be driven into that undoes the player's work every turn has an answer the player always holds, and the
  harness finds such a state before a person does.
- `LN172` (guideline, loose): Every count a fight keeps on the screen is one a person can explain after a run (what
  raises it, and what it does for them), and a count a first-time player cannot explain after playing is a fault of
  the mechanic or of its page.
- `LN174` (guideline, loose): Two counts of one mechanic ask different decisions of the player, and one that does
  another's job under a new name is given a job of its own or taken out.
- `LN177` (philosophy, kept): A game's core mechanics are what a large share of its cards and relics act on, read or
  pay off, about the share the reference game gives a character's core mechanics (in Slay the Spire, the Silent's
  poison and shivs and the Ironclad's exhaust), and the pool stage counts that share for each core mechanic against
  the reference's, counted from the reference itself.
- `LN180` (guideline, loose): No line of play lets the player wait in safety: a state that stops the enemies' threat
  without ending the fight costs more the longer it is held, and the harness's players look for the safest slow line
  of every game and report what it wins and what it risks.
- `LN238` (guideline, loose): Many of a pool's synergies are left for the player to find, with no keyword or card text
  that names them.
- `LN297` (complaint, kept): A scaler does not pay for what a deck starts with or would take anyway, such as the
  starter's attacks and their upgrades: what it counts is something the deck must go out of its way to have.
- `LN319` (instruction, kept): A thing a player would always accept is not put as a choice: the game gives it, and what
  the player decides is how to deal with it when its cost comes due.
- `LN323` (complaint, kept): The harness's players weigh an offer they may leave, and one that always takes it is read
  as a fault of the player or of the offer before any measure it made is trusted.
- `LN324` (verdict, kept): That taking everything offered is the worst way to play is right: an offer asks for the
  player's judgement.
- `LN325` (guideline, loose): A thing that is mostly upside is not handed over as take-or-leave: either a hard fight
  stands in front of it, or it is one of a couple the player picks between.
- `LN332` (complaint, kept): A run does not show the player the same cards again and again: a game's pool is wide
  enough for the number of cards a run offers.
- `LN334` (guideline, loose): A pool is wide enough when a player cannot count on a given card appearing in a run, and
  it need be no wider than that.
- `LN340` (complaint, kept): What holds for a game's cards holds for its relics: a run does not show the same relics
  again and again, the pool is measured by what a run shows of it beside the reference game, and it is wide enough
  when a player cannot count on a given relic appearing.
- `LN2002` to `LN2008`, `LN2011`, `LN2013`, `LN2014`, `LN2015`: as `run/late-notes.md` gives them. LN2014's and
  LN2015's owner's words hold a number: read them in `yard/harness/ledger/rows.json`.

## Read

- `run/late-notes.md`, every row, and `run/run.json`.
- `yard/harness/stages/T3.draft.md` (the stage's own text: your task below is that text), `T3.judge.md` and
  `T3.referee.md` beside it (how the drafts are ranked and read).
- The stage's gate: the `T3` line of `yard/harness/graph.ts` (search `id: "T3"`); `docs/yard/harness/DESIGN.md`
  section 6.1; `docs/yard/harness/X4-contract.md`; `yard/packages/core/src/mechanic.ts` (roles `defining` and
  `risk`, `writes`, and how a risk module is kept from the defining module's state).
- `yard/games/pelagic/brief.md` and `yard/games/pelagic/game.json`.
- The research: `docs/yard/pelagic/research/research.md`, above all section 2 (the fight, the foe both ways), section
  3 (the deck's mana, the button's mathematics), section 7 (what the yard has spent; the engine's sizes a kind),
  section 8 (the copy checks), section 9.2 (the questions for T3) and section 10 (the forks). Its readers as you need
  them: `engine-costs.md` (what each kind of engine costs), `mana.md` (and `mana/tables.json`), `foe.md`, `kin.md`,
  `magic.md`, `growth.md`, `owned.md` and `belongs/` (what is Magic's own and is not taken), `what-binds.md`,
  `deep.md`.
- `docs/yard/research/reference-mechanic-share.md`: the floors for each core mechanic's share (LN177).
- The story (T2's result): `docs/yard/pelagic/story/synthesis.md`, `yard/games/pelagic/bible/story.ts` (its cases,
  acts, map and named objects) and `run/results/T2/r1/p0/synthesis.md` and `referee.md`.
- The picked look (T6's result): `run/results/T6/r1/p0/synthesis.md`, `referee.md`, and
  `docs/yard/pelagic/style/packet-lime-mat.md`. LN2057 (c) says what the kept screen shows.
- What the yard has spent, so your turn differs: the mechanic syntheses of the yard's other games,
  `docs/yard/<game>/mechanic/synthesis.md` where one exists (`beast`, `delve`, `last-train`, and the other games'
  documents under `docs/yard/`), with research section 7's list.
- `MapRules` in `yard/packages/core/src/content.ts`, if your run is travelled on a map of branching paths.
- `yard/harness/targets.ts`: every target's number lives there and nowhere else.
- `yard/harness/ledger/rows.json`: the owner's own words for any row above.
- `yard/packages/sim/src/seeds.ts`: the dev, confirm and frozen seed pools.
- `docs/yard/harness/WORDS.md`, all of it: how every line is written.

No open ask is addressed to the gameplay lane.

## Your task

### The mechanic, one draft

Write one complete mechanic in `docs/yard/pelagic/mechanic/draft-codex.md`. Its turn plays unlike the reference
game's turn and unlike any other game of this yard; it is no other game's defining mechanic under new names
(`B5.16-own-turn`). LN2057 (a) says how that stands beside LN2003 and B5.25-kind: the turn is Magic's in its rules,
with nothing of Magic's own, and not Slay the Spire's; what is Pelagic's own, and its one defining mechanic (L17), is
what a descent alone against the deep adds to that turn. Say it in one sentence; it is more than the mana button.

Every draft:

- names in one sentence what is scarce in a turn;
- carries its engine size from the research's account of what each kind of engine costs (`engine-costs.md`, research
  section 7's table); per LN2057 (b), a draft may ask for a change under `yard/packages/core` or
  `yard/packages/mechanics` where the mechanic needs it, and names each change with its size and what the fight loses
  without it; the smallest change that keeps the fight Magic's is preferred;
- plays a whole example fight turn by turn in text;
- names three or more growth systems that multiply each other, and the routes they give: for each route, the scaler
  (what grows with a count the game keeps) and what the player arranges to feed it. Each archetype has a route that
  breaks the game a little once arranged; none reaches its height alone or beside any cards (a lasting effect that
  grows by itself, a card that pays for being laid last);
- answers the research's copy checks (research section 8), each in a line;
- hides an enemy's intent only where the player has an answer he can see and choose (a light, an order of play), and
  names it (`B5.23-hidden`);
- gives a place to the built things of a fight the story names, and to what is made from what was found;
- if the run is travelled on a map of branching paths, names its kinds of stop and what each does, the act's rows and
  widths, and the spacing the story needs (`MapRules` in `yard/packages/core/src/content.ts`); a harder fight pays
  more than a plain one.

The foe is the open fork (LN2029): design both an opponent that plays the same game from a deck of its own and a foe
with shown intents, far enough for the probe stage to test, and say which your draft builds first and why. Say how
much of Magic's fight a single-player roguelike fight keeps, and why (LN2028). Design the free adding and removing of
basic sources between fights and the mana button with its one line on screen, from the research's mana mathematics
(LN2005, LN2006, LN2007, LN2030), and the lean of rewards to the deck's colours by a stated weight the tuning owns,
never to nothing (LN2008, LN2031, and LN2041 on a colour met only late). Say which rule words are keywords, each a
term with a one-sentence popout and a wiki page (LN2011), and which synergies stay unnamed (LN238).

A sketch the late notes give is worked out honestly beside drafts that owe nothing to it. Drafts are compared by a
small throwaway simulation of each (a random, a greedy and a searching player), not by argument alone: write yours,
run it, and report its numbers. One population (`LN315`): the story's cases, dev and confirm seeds from the start, one
run count, named by each reading. In it, read each route's scaler three ways: alone, with its partners, and among
cards drawn at random. A scaler that reads as high among random cards as with its partners asks nothing of the player.

Every count the fight keeps on the screen is one a person can explain after a run (`LN172`): for each, write what
raises it, what spends it, what it does when it is spent or reaches its mark, and the one sentence a player would say
of it. A count that pays only at one far number does nothing a player sees before it. Two counts never do one job
(`LN174`): name, for each, the decision it asks that no other does. A state that stops the foes' threat without ending
the fight costs more the longer it is held (`LN180`): name what it costs. Name the core mechanics, and give each, in
the sample cards and trophies, makers of different shapes and the cards that pay, multiply, convert and cash it in
(`LN177`; the floors are in `docs/yard/research/reference-mechanic-share.md`). A mechanic many cards read has enough
cards that make it, commons among them (LN2013). A few cards or relics join the main lines to one another (LN2014).

### The gate

No check is registered for this stage yet, so the session judges its gate by hand against the words of the `gate` of
`T3` in `yard/harness/graph.ts`. End the draft with a section `The gate` that takes those words part by part and says,
for each, what the draft does and in which section: the module's contract fits (DESIGN 6.1 and X4-contract.md: name
the defining module and any risk module, their state, their hooks and their `writes`); three or more growth systems
(L9); the risk module writes none of the defining module's state (L62).

### The simulation

- Write it in your scratch folder, under `codex-work/sim/`. It is throwaway and is not committed: the draft names its
  file and command by the scratch-folder name above, with a short digest of the file.
- It has a random, a greedy and a searching player. Report each player's numbers on dev seeds and on confirm seeds,
  and whether the searching player beats the greedy one by a clear margin.
- Seeds: dev seeds for work, confirm seeds to confirm (`yard/packages/sim/src/seeds.ts`, `seedsOf("dev", n)` and
  `seedsOf("confirm", n)`), never the frozen seeds.
- Workers: the machine's sim workers are shared and held by the worker lock. Run the simulation inside one slot of it
  and start no pool beyond what it grants: from the lane's `yard/` folder, wrap the work in `withSlots(1, ...)` from
  `yard/packages/lock/src/index.ts`, with `what` set to `pelagic T3 draft-codex sim`. A timeout under load is run
  again alone before it is called a failure.
- Read every route's scaler alone, with its partners and among random cards, in the one population. Read the safest
  slow line (LN180): what it wins and what it risks.

## Rules

- A target lives in `yard/harness/targets.ts` and nowhere else. Read its number there; write no number of a target
  into the draft as if it were your own.
- An owner's number or worked example is built first exactly as given.
- A need in another lane's paths, or in the harness (a check that cannot read the mechanic, a tool missing or wrong),
  is an ask, not an edit. Do not write the ask file: give each ask in your last message as one JSON line,
  `{"id": "T3-<word>", "from": "gameplay", "to": "<lane or harness or owner>", "what": "...", "path": "...",
  "status": "open"}`; a choice that is the owner's goes `"to": "owner"` and also gives `"plain"`, the question as you
  would put it to him, with no id or path.
- The game has no timer (L75): nothing counts down and no rule fires on an announced turn.

## Writing

Write plainly, as `docs/yard/harness/WORDS.md` says: short sentences, the result and not the story of finding it.
Every name the player will read is Pelagic's own, and none is Magic's (LN2026, LN2027, research section 5).

## When you finish

Re-read `run/late-notes.md`. If a row was added, follow it. Your last message, a line each: the path you wrote; the
one sentence of what is scarce in a turn; the one sentence of the defining mechanic; the simulation's file, its digest,
its command and its headline numbers; each part of the gate and the section of the draft that answers it; every
late-note row id with how your draft takes it or why it is not the draft's; each ask as a JSON line, if any; and what
you leave open, worst first.
````
- Codex started: pid=658618 start=2026-12-19T15:49:47Z effort=xhigh thread=new.
- 16:09Z Codex running: 53 commands, none nonzero, no blind-path touch, no git write; sim runs in codex-work; draft not yet written. Late notes re-read: 57 rows, none new.
- 16:19Z Late notes re-read: LN2058 to LN2061 added (61 rows); LN2059 is placed T3. Codex's commentary says it read them. Draft file started (28 kB).
- Codex run ended on its own: exit 0, marker carries pid 658618, 15:49:47Z to 16:31:58Z; stream ends with turn.completed on thread 01a28efe-b82c-7d33-baaf-d202f6fd14a5. Error stream empty.
- Audit from the event stream: one thread, one turn, 99 commands, none nonzero; 15.0 M input tokens (14.6 M cached), 86.4 k output (32.0 k reasoning). Wrote only docs/yard/pelagic/mechanic/draft-codex.md in the lane (heredoc, appends, script edits); sims in codex-work/sim (six versions, final fall.mjs, digest checked here: dbb6b40921a03ecc...). Git five times, read-only. Blind held: no read, list or search of other mechanic drafts, briefs, notes, results/T3, verdicts, asks file or other seats' scratch. Late notes read 13 times, last as its final command (LN2001 to LN2061). Lock free after; no stray process.
- Draft: 559 lines, 16,599 words, §1 to §10 and The gate. Not edited, not judged. Sim headline (as reported, rows match final.txt): random 26.50/26.97, greedy 63.72/63.31, search 69.97/69.91 percent wins, dev/confirm, 1,728 fights per arm per set.
- Filed Codex's four asks word for word in run/asks.jsonl: T3-settings, T3-weights, T3-ways, T3-page (all to harness).
- Late notes re-read before finishing: 61 rows, last ## LN2061. No new row since the last read. No open asks to gameplay. No follow-up turn sent.
- Report written: run/results/T3/r1/p0/draft-codex.md. Done.
