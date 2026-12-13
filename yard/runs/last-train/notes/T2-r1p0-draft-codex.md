# T2 r1 p0 draft-codex notes

- 2026-12-13: started. Late notes read: LN209-LN225 (17 rows). Lane: yard-trunk-lanes/last-train/gameplay. Scratch: yard-trunk-lanes/last-train/scratch/T2/r1/p0/draft-codex.
- Task: brief codex with the same task as the draft brief, run it headless on the codex block's model, keep what it writes. Judge nothing.
- Model: the codex block names default/worker gpt-6.2-sol, strongest gpt-6.2-astra. The draft is prose, not a judgment stage; the operator's pstack swap under an Opus parent maps astra to sol @xhigh. Taking gpt-6.2-sol at xhigh, as beast's and delve's T2 codex drafts did. codex-cli 0.177.1; smoke test (low effort, same flags) answered OK and read the run folder.
- Frame: no late note gives seats frames; research 4.1 holds three frames for five drafts. The codex seat gets its own choice (one of the three or its own), as beast's codex seat had.
- Draft path: lane docs/yard/last-train/story/draft-codex.md. Folder absent at launch. Lane git status clean at launch (branch yard/last-train/T2).
- No open asks to gameplay. Late notes re-read before launch: LN209-LN225, no new row.
- 2026-12-13T09:30:26Z Brief written; codex run starting (gpt-6.2-sol, xhigh, workspace-write rooted at the lane + network, approval never, scratch codex-work added as writable). Outputs (events, stderr, last message, start/exit markers with codex's pid) in this seat's scratch folder only. The brief as sent:

````markdown
Read ~/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode/worker.md before anything else.

# Story, cast and world for `last-train`: draft-codex

You write one draft of stage T2 (story, cast and world) of the game `last-train`, round 1. Five drafts are written
blind and at the same time; three judges rank them, a referee reads them, and a synthesis turns the winner into data.
You are `draft-codex`. Commit to one design. Do not hedge between several.

## Where you are

- Your working root (`.`) is the gameplay lane's checkout of the repository. Every relative path below is from it.
- `run/` means the run folder `~/.paradev/worktrees/HYPERDRAFT/yard-trunk/yard/runs/last-train/`. Read it there, not
  in your working root: the copy under `./yard/runs/last-train/` can fall out of date.
- You write exactly one file in the repository: `docs/yard/last-train/story/draft-codex.md` (make the folder if it is
  missing). Write nothing else in the repository: no code, no data file, no other document. Any scratch file you need
  goes in `~/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/last-train/scratch/T2/r1/p0/draft-codex/codex-work/` and
  nowhere else. Run Python as `python3 -B` with `PYTHONDONTWRITEBYTECODE=1`.
- No git command that changes anything (no commit, add, stash, reset, clean, rebase, checkout, restore, push).
  Reading with git (`log`, `show`, `grep`) is fine.
- Use no connector or app tool (GitHub, mail, drive, chat spaces, automations, browser, image generation) and send no
  message to anyone. Your tools are the shell, reading files, and public web reads with `curl` (for example the
  Wikipedia and Wikidata search APIs, a store's public search, Open Library, MusicBrainz). Ask nobody anything: make
  each choice and say why.
- The repository is public. Write no hostname, address, key, account name or absolute home-folder path.

## Blind

The other drafts write into `docs/yard/last-train/story/` while you work. In that folder open, list and search nothing
but your own file. Exclude that folder from every repository-wide search. Do not read `run/briefs/`, `run/notes/`,
`run/judged/`, `run/verdicts/`, or anything under `run/results/T2/`.

## The game

The owner's theme, in their words (`theme` in `run/run.json`):

> You are a cow who died in a slaughterhouse and went to Cow Hell, then stole a train, and now you are escaping Cow
> Hell on it, with a lot of cow puns; your deck is a train: every card can be played normally or installed in a train
> carriage for the rest of the combat, and installed cards activate by themselves each turn, from the locomotive to
> the caboose.

`last-train` is only the working id. The manifest and the game's brief carry the pitch's working title, "The Last
Train Out of Hell". This is the yard's fourth game; `docs/yard/last-train/research/what-binds.md` section 4 lists the
stories the yard has spent.

`run/late-notes.md` holds the rows the owner added for this run. Read all of it now and again before you finish. Its
rows outrank this brief where the two differ, and a row adds work and never narrows it. At this brief's writing it holds
LN209 to LN225:

- This stage's own (placed T2): LN211 (the game's names and lines are full of cow puns), LN213 (an example, loose:
  the train keeps moving, its boiler is kept hot and it picks up the damned; "Keep the boiler hot, pick up damned
  souls, and don't stop for anything") and LN220 (the three bosses, by the owner's names: the Hangman Express, a rival
  train that steals the rearmost carriage; the Company Town, a moving factory city that makes ever more dangerous
  enemies; the Devil Himself, riding a black horse beside the train at sixty miles an hour).
- LN210 (placed T1, carried by this stage): the hero is a cow who died in a slaughterhouse, went to Cow Hell, stole a
  train there and is escaping Cow Hell on it. That is the plot, as the owner said it.
- The mechanic stage's (T3): LN212, LN214, LN215, LN216, LN217, LN218, LN219, LN223 and LN224. The look stage's (T6):
  LN221 and LN222. LN209 and LN225 belong to T0. Your story gives these a world and names. It sets no rule and
  contradicts none of them.

The owner's rows for this stage:

- Slay the Spire is the main reference, other deckbuilders are read too, and one card pool is enough (L5).
- The story's outline exists before the mechanic is designed (L13-story). Your story gives the mechanic its world and
  names; it does not design the turn.
- Research comes before design (L32). The research is done: read it, do not redo it.
- A reference game is read for why its makers chose as they did, and a figure quoted from memory is a direction (L80).
- Every encounter has an opening, and a passage joins each encounter to the next (L111).
- Cutscenes between acts close one act and set up the next, the player heals fully or nearly, and no forced fight
  follows a boss (B5.14-seams).
- The story is written from an outline, with recurring characters who have motives and personality (B5.14-outline).
- Each act makes clear why its boss must fall (B5.14-boss-reason).
- A story is written so that whatever pieces a run shows read as intended (B5.14-pieces).
- One villain may stand behind every act's boss (B5.14-villain; an example, loose).
- A turn in the story's genre or tone is teased a little before it comes (B5.14-tease; a guideline, loose).
- An optional objective pays something small, and a step left unexplained is an aesthetic choice (B5.14-optional-pays).
- A hook's stakes fit the story's tone and carry the whole run, and a hook that does not is rewritten (B5.14-hook).

Lines this stage carries:

- A premise in three sentences, one spine an act, and links between some encounters (L14).
- A fixed authored spine an act, with a pool of one-off variants around it; Act 1 has the largest pool (L15).
- The route lets a lopsided deck pick the fights that suit it (L23; an example, loose).
- The game has no timer: nothing counts down and no rule fires on an announced turn (L75). The owner's words hold a
  number: read row L75 in `yard/harness/ledger/rows.json`.
- A report ends with what was done and what is open, and offers no follow-up automation (P17).
- A story touches its darkest material lightly and does not dwell on it, and a comedy or send-up mocks nothing real for
  what it is (B5.14-tone; a guideline, loose).
- Between-fight services (upgrade, rest, shop) are scarce actions the player times, each at the cost of an encounter,
  and offered the same way in every act: at one home, or as stops of the act's map (B5.14-office).
- Rewards for optional steps start from the owner's list: a little gold, an extra card pick, a tip to a harder fight
  taken next or lost, a little healing; they may be random (B5.14-optional-list; an example, loose).
- The run page between fights is drawn as a thing of this game's world (a map of its place, with the way taken, the
  ways open and the ways shut), so a glance says where the player is and what is being chosen; the owner asked for
  this on two games, a run page that read as three buttons and a map to plot a course on (B5.27-run-page).
- When the theme names a game or a genre, this game is unmistakably of that kind in its verbs, its run and its look,
  and takes nothing that is that game's own; a game that read such a theme as a tale set beside the genre was sent
  back to its story and its style (B5.25-kind).
- A send-up of a real person, company, product or site takes none of their names, face, voice, logos, layout or trade
  dress and puts no words in their mouth as theirs; the research's belongs list names them, and every later stage is
  held to it (B5.26-send-up).
- When the story's hook or title changes, every place it lives changes with it: the title, the intro, the props, the
  refrains, the wiki and the pictures (B5.17-hook-swept).
- LN210, LN211 and LN220 as above. LN213's example is built first exactly as given; it may move on evidence, with its
  cause stated, and a move heads the change list.

## Read

- `run/late-notes.md`, every row, and `run/run.json`.
- `yard/harness/stages/T2.draft.md`: the stage's own text. Your task below is that text with the rows applied.
- `yard/games/last-train/brief.md` and `yard/games/last-train/game.json`.
- `docs/yard/last-train/research/research.md`. Section 1 holds the findings. Section 3 is the train as a battlefield
  (3.4 the three bosses' kinds, 3.5 the damned picked up). Section 4 is story matter: 4.1 its three frames, 4.2 tone
  and puns, with the jokes that are off limits, 4.3 the owner's names as checked, 4.4 and 4.5 every proper name it
  proposes and what a search found. Section 5 is the look. Section 6.2 is what the yard has spent. Section 7 is the
  copy checks against the nearest works. Section 8.1 holds T2's 33 questions; section 9 the forks, of which "what the
  rival train takes", "stops on a line that does not stop", "what the Devil wants" and "the hero" are T2's to settle or
  to shape. The list "Belongs to one work" at its end is the list every proper name is checked against.
- The readers behind it, as you need them: `underworld.md` (Hell and the escape from it, the supernatural Western,
  the Devil, comedy in Hell, cattle in the underworld), `cows.md` (the cow in comedy, puns, cow words, jokes that
  carry real harm), `rails.md` (the train game, foes that act on a vehicle, the way ahead, the bosses, the damned),
  `what-binds.md` (sections 4 and 5: the yard's spent stories and turns, and the forks), `genre.md` section 2 (what a
  player of the kind expects) and `look.md` section 6 (five look directions).
- `docs/yard/last-train/research/belongs/own.txt`: the owner's own words, which no check treats as a match.
- `docs/yard/harness/WORDS.md`, all of it.
- `docs/yard/harness/DESIGN.md`: the T2 row of the stage graph (search `T2 story, cast and world`), section 6.2 "The
  story, checked before anything is built" with its "This story's method", section 6.3 "What every game inherits",
  section 6.6 on parity and section 6.8 on the words a player reads.
- `yard/harness/reference/parity.json`, key `screens.rows`: the reference game's screens. The research has no parity
  table of its own (research.md, "The gate", item 5: the theme names no game beyond the reference game).
- `yard/packages/lint/src/story/types.ts` and the checks beside it: the shape the winning story is written in, and
  what the checks read. You do not write that data; write your draft so it could be.
- The stories this yard has spent, which yours must not repeat: `docs/yard/noir/story-v2/STORY.md` (Four Dollars),
  `docs/yard/noir/story-v3/STORY.md` (Her Mark), `docs/yard/delve/story/synthesis.md` (The King Below) and
  `docs/yard/beast/story/synthesis.md` (Everybody Back In); Mothlight is described in `what-binds.md` section 4. Do
  not read those games' other drafts.
- `run/results/T1/`: the research stage's reports.

## The task

Write the game's story whole, in `docs/yard/last-train/story/draft-codex.md`. The story is decided before anything is
built on it, so the hook, the title and the villain are settled here. Use these headings, in this order:

1. **The hook** in one sentence, and as a player would say it to a friend (in about ten words). Its stakes fit the
   tone and carry the whole run. The judges rank on the hook first: would the owner repeat it, do its stakes fit the
   tone, does it carry the whole run.
2. **Three titles**, each checked against existing games, films and books (say what you searched and what you found),
   and the pick. The working title, "The Last Train Out of Hell", may be one of the three; research 4.3 holds its
   check. No identifier in code or content will carry the title or the hook, so either can change cheaply. If your
   pick is not the working title, list every place the title lives that must change with it (B5.17-hook-swept); do
   not edit them.
3. **The villain**, met in the first act. Why each act's boss must fall, in the words the player reads before that
   fight. The three bosses are the owner's (LN220), by his names.
4. **A recurring cast**, each with a want, a fear and a line, and who introduces whom. Say who in the story makes the
   puns, so that each pun is something that character would say.
5. **The world**: each act as a place or a depth, with its ground colour and its light, what lives there and why it
   fights. Keep the colour to the research's look (section 5): no style led by orange or near-black.
6. **The run between fights**: what moving through this world is, what the home is, what the player carries and can
   lose, drawn as a thing of this world (B5.27-run-page). The genre's branching map is welcome under its golden rule:
   where the run branches, the player sees every way and the kind of every stop ahead (a fight, a harder fight, a
   shop, a rest), so he can plan a route through the act. A map run on rails is still a map: draw a line that is this
   game's own, not another game's map or board under new words. Say how the services (B5.14-office) and LN213's
   "don't stop for anything" fit together, and what stays with the player between fights.
7. **The spine** each act always shows and **the pool** of pieces around it, written so that any handful reads as
   intended: every person, object and fact a piece names is introduced on the spine or in that piece. Every encounter
   has an opening, and a passage joins each encounter to the next (L111). Act 1 has the largest pool. Some encounters
   link to others. Then three sample runs, told as the player would tell them.
8. **The intro, the seams and the ending.** The intro as two or three pictured screens with few words, so the player
   knows who he is and what he is doing before the first fight; the cutscene at each seam; and the ending.
9. **The screen list** against the parity tables (`yard/harness/reference/parity.json`; the research has none of its
   own), each line marked ours, absent with a reason, or changed.
10. **Names**: every proper name in the draft checked against the research's "Belongs to one work" list, with the
    result. Run `python3 -B yard/tools/research/belongs.py check --dir docs/yard/last-train/research
    docs/yard/last-train/story/draft-codex.md` on your finished file and say what it printed. Run no other subcommand
    of it.
11. **Decided in your seat**: your frame and why; each default of DESIGN 6.2's "This story's method" taken or dropped,
    with a reason a line; each default of DESIGN 6.3 the story changes, with its reason; each question of research 8.1
    and each fork of research 9.3 you settled; and each choice you made where the owner might have been asked, with
    the alternative and how to overrule it.

Your frame: the research's section 4.1 gives three frames (The Stockyard Line, The Final Sale, The Company Line). No
late note gives the seats their frames. Your seat chooses: pick the frame you judge strongest, one of the three or one
of your own, and say which and why in two lines at the top. A frame that would turn the stakes into a joke is played
straight or replaced by the frame you judge strongest. Write no story another game of this yard has spent.

Keep these, from the rows, the research and the stage:

- Write the story whole: one villain met early, a recurring cast, a reason for every fight.
- The plot is the owner's (LN210), as he said it. The cow's want is to get out; the yard's spent wants (bring someone
  home, keep a house, cage everyone) and spent hooks, villains and turns are off (what-binds.md section 4, research
  6.2).
- A lot of cow puns, in names and in what people say (LN211); rules text stays plain. Keep the puns in the mouths that
  would make them, and reach past the moo pun (research 4.2).
- Tone: the death is touched lightly and never dwelt on. The joke is Cow Hell, its staff and its paperwork; the herd's
  fear and the escape are played straight. Nothing real is mocked for what it is, and every joke research 4.2 marks
  off limits stays out (B5.14-tone).
- The three bosses are the owner's (LN220), by his names, each as he described it. What each does in a fight is
  T3's; your story says who it is, why it is there and why it must fall.
- LN213's example is built first as given: the train keeps moving, its boiler is kept hot, and it picks up the damned
  on the way. Say who the damned are and what each wants.
- The game is unmistakably a roguelike deckbuilder of Slay the Spire's kind in its verbs, its run and its look, and
  takes nothing that is another game's own: research section 7 says what keeps this game off Monster Train and the
  rest (B5.25-kind).
- No real person, company, product, mascot or brand, and none of their trade dress (B5.26-send-up); every name held to
  the belongs list.
- Every line a player will read is held to `docs/yard/harness/WORDS.md`: what that person would say aloud to the one
  in front of them, understood by someone who has seen only the game, in whole plain sentences. No line is written to
  carry a fact or name a thing for the plan: a fact the story needs is in a picture or comes out as it would in talk.
  The story's own talk, its period and its trade, stays in its people's mouths and in its names. A screen has a
  budget; a sentence has none. No page or step with one choice.
- Between acts: a closing scene, a full or near-full heal, an opening scene, a safe place, and no forced fight after
  a boss. An optional objective always pays. No clock: nothing counts down and no rule fires on an announced turn; a
  pursuer, a train that must not stop and a track damaged ahead (LN219) all read without one.
- The stage's checks, which the synthesis's data must pass: gates `parity.screen-list`, `story.spine-must` (every boss
  and why it must fall on lines every run sees), `story.pieces-read-as-intended`, `story.dates-agree`; advisory
  `story.boss-reason-felt`, `story.cast-wants`, `story.collectible`, `story.hook-object`, `story.optional-step-pays`,
  `story.refrains`, `story.seams`, `story.turn-on-spine`, `story.turn-teased`, `story.villain-graph`; and the advisory
  `research.entries-list` and `research.names-list`.
- A number of a target lives in `yard/harness/targets.ts` only. Write none into the draft as your own.

## Writing

Write plainly: short sentences, the result and not the story of finding it. Lines a player reads are written as the
player will read them.

## When you finish

Re-read `run/late-notes.md`. If a row was added, follow it. Your last message, a line each: the path you wrote, your
frame, the hook sentence, the title you picked, the villain, every late-note row id with how your draft takes it or why
it is not the draft's, and what you leave open, worst first.
````
- Codex started: pid 57141 at 2026-12-13T09:30:28Z, thread 01a26ebd-4a2c-7dd2-8ba4-0119bcf23175.
- Codex run ended on its own: exit 0 (marker carries pid 57141), 09:30:28Z to 09:42:05Z (697 s), one turn (turn.completed on thread 01a26ebd-4a2c-7dd2-8ba4-0119bcf23175), 35 commands, 1.70 M input tokens (1.53 M cached), 31.2 k output (11.2 k reasoning). Draft at lane docs/yard/last-train/story/draft-codex.md: 342 lines, frame line then sections 1-11 in the brief's order.
- Audit from the event stream: wrote only its own file (one heredoc, two patch edits); lane git status shows that one untracked file and nothing else. No search or listing of docs/yard/last-train/story/ (its one repo search excluded that folder by glob). No read of run/briefs, notes, judged, verdicts or results/T2. Git read-only, twice (status of its own file). belongs.py check: exit 1 first (underworld-67 hit, twice), edited, then exit 0; rerun here, exit 0. Late notes read at start and before finishing. Web: curl to four public catalogue searches (a game store, a data API, a film store search, a book catalogue). No address or home path in the draft.
- Late notes re-read before finishing: LN209-LN225, no new row. No asks to gameplay. No follow-up turn sent; nothing judged.
- Report written: run/results/T2/r1/p0/draft-codex.md. Late notes at last read: LN209-LN225. Done.
