# T2 r1 p0 draft-codex notes

- 2026-12-10: started. Late notes read: LN6-LN14 (9 rows). Lane: yard-trunk-lanes/gameplay (branch yard/beast/T2). No open asks to gameplay.
- Task: brief codex with the same task as the draft brief, run it headless on the codex block's model, keep what it writes. Judge nothing.
- Model: the codex block names default/worker gpt-6.2-sol, strongest gpt-6.2-astra. The draft is prose, not a judgment stage; the operator's pstack swap under an Opus parent maps astra to sol @xhigh. Taking gpt-6.2-sol at xhigh, as delve's T2 codex drafts did. codex-cli 0.170.0; smoke test answered OK.
- Frame: no late note gives seats frames; research 4.1 holds four frames for five drafts. The codex seat gets its own choice (one of the four or its own), as delve's LN13 gave its codex seat.
- The lane's run/ copy is stale (7 late notes against the trunk's 9): codex reads the trunk's run folder.
- Draft path: lane docs/yard/beast/story/draft-codex.md. Folder absent at launch.
- Late notes re-read before launch: LN6-LN14, no new row. No asks to gameplay.
- 2026-12-10T07:47:40Z Brief written; codex run started (gpt-6.2-sol, xhigh, workspace-write + network). The brief as sent:

````markdown
Read ~/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode/worker.md before anything else.

# Story, cast and world for `beast`: draft-codex

You write one draft of stage T2 (story, cast and world) of the game `beast`, round 1. Five drafts are written blind
and at the same time; three judges rank them, a referee reads them, and a synthesis turns the winner into data. You
are `draft-codex`. Commit to one design. Do not hedge between several.

## Where you are

- Your working root (`.`) is the gameplay lane's checkout of the repository. Every relative path below is from it.
- `run/` means the run folder `~/.paradev/worktrees/HYPERDRAFT/yard-trunk/yard/runs/beast/`. Read it there, not in
  your working root: the copy under `./yard/runs/beast/` is out of date.
- You write exactly one file: `docs/yard/beast/story/draft-codex.md` (make the folder if it is missing). Write
  nothing else in the repository: no code, no data file, no other document. Scratch files go under `$TMPDIR` and
  nowhere else. Run Python with `PYTHONDONTWRITEBYTECODE=1`.
- No git command that changes anything (no commit, add, stash, reset, clean, rebase, checkout, restore, push).
  Reading with git (`log`, `show`, `grep`) is fine.
- Use no connector or app tool (GitHub, mail, drive, chat spaces, automations, browser, image generation) and send
  no message to anyone. Your tools are the shell, reading files, and public web reads with `curl` (for example the
  Wikipedia and Wikidata search APIs, a store's public search, Open Library, or a wiki's `api.php`). Ask nobody
  anything: make each choice and say why.
- The repository is public. Write no hostname, address, key, account name or absolute home-folder path.

## Blind

The other drafts write into `docs/yard/beast/story/` while you work. In that folder open, list and search nothing but
your own file. Exclude that folder from every repository-wide search. Do not read `run/briefs/`, `run/notes/`,
`run/judged/`, `run/verdicts/`, or anything under `run/results/T2/`.

## The game

The owner's theme, in their words (`theme` in `run/run.json`):

> You are the Beast, a reference to MrBeast, and you are an SCP who lives to put things into cages. SCPs are
> breaching and so are you, but more important than escaping is locking up all the other SCPs and the Foundation:
> lock everything into containment. MrBeast meets SCP, comedy meets horror; your abilities are YouTube MrBeast
> references.

`beast` is only the working id. It is the third game of this yard, after Four Dollars (story *Her Mark*) and delve.

`run/late-notes.md` holds the rows the owner and the maintainer added during the run. Read all of it now and again
before you finish. Its rows outrank this brief where the two differ. At this brief's writing it holds LN6 to LN14:

- This stage's own (placed T2): LN8 (the run is a breach; the Beast is loose too; his goal is to lock every other SCP
  and the Foundation into containment, not to escape) and LN11 (comedy against horror; play with the clash).
- They frame the game: LN6 (the player is the Beast, an SCP and a send-up of the video-maker, who lives to put
  things in cages), LN7 (the cage compulsion comes from the videos about locking someone in for a hundred days; an
  example, loose), LN9 (MrBeast meets SCP, a roguelike), LN10 (the Beast's abilities are references to the videos,
  most of them if not all).
- LN12 binds every stage, this one included: (1) a send-up, not a likeness: no real man's name, face, voice, logo,
  channel art or brands, no real product or company names, no words put in his mouth as his; the jokes are about the
  formats, which are anyone's; (2) SCP material is used under the SCP Wiki's licence, invented entries preferred, a
  few well-known usable ones with their credits; (3) the goal is to cage, not to kill; (4) horror is the place and
  the things in it, comedy is how the Beast sees them, and nothing real is mocked.
- LN13 and LN14 belong to the mechanic stages. Your story must not set a rule, and must not contradict them.

The owner's rows for this stage:

- Slay the Spire is the main reference, other deckbuilders are read too, and one card pool is enough (L5).
- The story's outline exists before the mechanic is designed (L13-story). Your story gives the mechanic its world
  and names; it does not design the turn.
- Research comes before design (L32). The research is done: read it, do not redo it.
- A reference game is read for why its makers chose as they did, and a figure quoted from memory is a direction
  (L80).
- A story is written so that whatever pieces a run shows read as intended (B5.14-pieces).

Lines this stage carries:

- A premise in three sentences, one spine an act, and links between some encounters (L14).
- A fixed authored spine an act, with a pool of one-off variants around it; Act 1 has the largest pool (L15).
- An owner's example is built first exactly as given, with a dated comment; its numbers may move on evidence with a
  cause table, and a move heads the change list.
- A report ends with what was done and what is open, and offers no follow-up automation (P17).

## Read

- `run/late-notes.md`, every row, and `run/run.json`.
- `yard/harness/stages/T2.draft.md`: the stage's own text. Your task below is that text with the rows applied.
- `yard/games/beast/brief.md` and `yard/games/beast/game.json`.
- `docs/yard/beast/research/research.md`: all of it. Section 1 holds the findings (1 to 14 bear on the story most).
  Section 3 says what the game may use. Section 4.1 holds four story frames, 4.2 the tone rules, 4.4 every proper
  name the research proposes. Section 7 says what research means for T2. Section 8 lists the forks; 8.1, 8.6, 8.9,
  8.10, 8.11, 8.12, 8.13, 8.14, 8.17 and 8.19 are T2's to settle or to shape. The list "Belongs to one work" at its
  end is the list every proper name is checked against.
- `docs/yard/beast/research/format.md` (the video formats, the hundred days first, the ability seeds, the on-screen
  grammar, and section 6: what belongs to the real man and what is never a target), `genre.md` (the SCP entry as a
  form, the Foundation as a world, the SCP games), `comedy.md` (comedy against horror, the devices, where it fails),
  `licence.md` and `entries/entries.json` (which entries the game may use), and `what-binds.md` (section 4: the yard's
  spent stories and turns, the copy check for this story). Read `look.md`, `capture.md` and `engine-costs.md` as you
  need them.
- `docs/yard/harness/WORDS.md`, all of it.
- `docs/yard/harness/DESIGN.md`: the T2 row of the stage graph (search `T2 story, cast and world`), section 6.2 "The
  story, checked before anything is built" with its "This story's method", section 6.3 "What every game inherits",
  section 6.6 on parity and section 6.8 on the words a player reads.
- `yard/harness/reference/parity.json`, key `screens.rows`: the reference game's screens. The research has no parity
  table of its own (the T1 architect's decision D1); `format.md` section 4 stands in for it.
- `yard/packages/lint/src/story/types.ts` and the checks beside it: the shape the winning story is written in, and
  what the checks read. You do not write that data; write your draft so it could be.
- The stories this yard has spent, which yours must not repeat: `docs/yard/noir/story-v2/STORY.md` (Four Dollars),
  `docs/yard/noir/story-v3/STORY.md` (Her Mark), and `docs/yard/delve/story/synthesis.md` (delve's story now; *The
  Buried Sun* before it is described in `what-binds.md` section 4). Do not read delve's other drafts.
- `run/results/T1/`: the research stage's reports.

## The task

Write the game's story whole, in `docs/yard/beast/story/draft-codex.md`. The story is decided before anything is
built on it, so the hook, the title and the villain are settled here. Use these headings, in this order:

1. **The hook** in one sentence, and as a player would say it to a friend (in about ten words). Its stakes fit the
   tone and carry the whole run. The judges rank on the hook first: would the owner repeat it, do its stakes fit the
   tone, does it carry the whole run.
2. **Three titles**, each checked against existing games, films and books (say what you searched and what you
   found), and the pick. No identifier in code or content will carry the title or the hook, so either can change
   cheaply. "Beast" followed by a common noun is the real man's companies' ground (research finding 12).
3. **The villain**, met in the first act. Why each act's boss must fall, in the words the player reads before that
   fight.
4. **A recurring cast**, each with a want, a fear and a line, and who introduces whom.
5. **The world**: each act as a place or a depth, with its ground colour and its light, what lives there and why it
   fights. Keep the colour to the research's look findings (section 4.3): no style led by orange or near-black.
6. **The run between fights**: what moving through this world is, what the home is, what the player carries and can
   lose. It is this game's own, not another game's map or board under new words: not the first two games' lead
   board, not the reference game's map. Say what stays with the player between fights.
7. **The spine** each act always shows and **the pool** of pieces around it, written so that any handful reads as
   intended: every person, object and fact a piece names is introduced on the spine or in that piece. Act 1 has the
   largest pool. Some encounters link to others. Then three sample runs, told as the player would tell them.
8. **The cutscene at each seam, and the ending.** A run opens with an introduction.
9. **The screen list** against the parity tables (`yard/harness/reference/parity.json`, and `format.md` section 4 in
   place of the game's own), each line marked ours, absent with a reason, or changed.
10. **Names**: every proper name in the draft checked against the research's "Belongs to one work" list, with the
    result. Run `python3 docs/yard/beast/research/tools/belongs.py check docs/yard/beast/story/draft-codex.md` on
    your finished file and say what it printed. If you name a real SCP entry, use only one `entries/entries.json`
    marks usable, give its credit (number, title, authors), and run `python3
    docs/yard/beast/research/entries/entries.py check docs/yard/beast/story/draft-codex.md`. Run no other
    subcommand of either tool (`add`, `fetch`, `build` write files).
11. **Decided in your seat**: your frame and why; each default of DESIGN 6.2's "This story's method" taken or
    dropped, with a reason a line; each default of DESIGN 6.3 the story changes, with its reason; each fork of
    research section 8 you settled; and each choice you made where the owner might have been asked, with the
    alternative and how to overrule it.

Your frame: the research's section 4.1 gives four frames (The Hundred-Day Special, He Is the Box, By the Book, Last
One Out). The other drafts take those. Your seat chooses: pick the frame you judge strongest, one of the four or one
of your own, and say which and why in two lines at the top. A frame that would turn the stakes into a joke is played
straight or replaced: the comedy is how the Beast sees a place that stays dangerous. Write no story another game of
this yard has spent.

Keep these, from the rows, the research and the stage:

- Write the story whole: one villain met early, a recurring cast, a reason for every fight.
- The hero cages; he is never the one rescued, and a cage is never a villain's prison for the hero's charge (the
  yard has spent that twice: research finding 14). The hero's want is to lock everything up, the Foundation
  included; to bring a lost one home is spent.
- Nothing of Four Dollars', Her Mark's or delve's cast, places, villain, case mechanic or turn.
- The Beast's abilities and the run's beats draw on the video formats (`format.md`), never on the real man, his
  people, his brands or a real event `format.md` section 6.2 lists. The Beast is "the Beast", never "Beast" plus a
  common noun.
- Prefer invented SCP entries, written in the manner of the Wiki. Name no entry the research marks not used or
  unsettled, and none of the figures or jokes section 3.3 puts out of bounds.
- Every line a player will read is held to `docs/yard/harness/WORDS.md`: what that person would say aloud to the one
  in front of them, understood by someone who has seen only the game, in whole plain sentences. No line is written to
  carry a fact or name a thing for the plan: a fact the story needs is in a picture or comes out as it would in talk.
  The story's own talk, its period and its trade, stays in its people's mouths and in its names. A screen has a
  budget; a sentence has none. No page or step with one choice.
- Between acts: a closing scene, a full or near-full heal, an opening scene, a safe place, and no forced fight after
  a boss. Upgrade and rest are at the home in every act. An optional objective always pays. No clock: nothing counts
  down (DESIGN 6.3). The hundred days (LN7) is an example for the mechanic stage to build; if your story leans on it,
  say how it reads without a clock or which default you change and why.
- The stage's checks, which the synthesis's data must pass: gates `parity.screen-list`, `story.spine-must` (every
  boss and why it must fall on lines every run sees), `story.pieces-read-as-intended`, `story.dates-agree`; advisory
  `story.boss-reason-felt`, `story.cast-wants`, `story.collectible`, `story.hook-object`,
  `story.optional-step-pays`, `story.refrains`, `story.seams`, `story.turn-on-spine`, `story.turn-teased`,
  `story.villain-graph`.
- A number of a target lives in `yard/harness/targets.ts` only. Write none into the draft as your own.

## Writing

Write plainly: short sentences, the result and not the story of finding it. Lines a player reads are written as the
player will read them.

## When you finish

Re-read `run/late-notes.md`. If a row was added, follow it. Your last message, a line each: the path you wrote, your
frame, the hook sentence, the title you picked, the villain, every late-note row id with how your draft takes it or
why it is not the draft's, and what you leave open, worst first.
````
- 2026-12-10T07:48:04Z Codex thread 01a25eec-2afd-7763-a936-e416a4f31e4b is working (read worker.md first). Event stream and last message kept in the session scratchpad, outside the repo. Stream notes a hook-trust bypass and a deprecated multi_agent flag from the machine's codex config, not from this command.
- Codex run ended on its own: exit 0, 07:47:45Z to 07:58:02Z (616 s), one turn, 26 tool calls, 2.96 M input tokens (2.78 M cached), 28.2 k output. Draft at lane docs/yard/beast/story/draft-codex.md (284 lines, sections 1-11 in the brief's order).
- Audit, read from the codex session rollout: wrote only its own file (lane git status shows that one file); opened nothing else in docs/yard/beast/story; read no run/briefs, notes, judged, verdicts or results/T2; no git; re-read late notes before finishing; ran belongs.py check and entries.py check (both exit 0, rerun here: exit 0); web reads by curl to public catalogue searches only. No follow-up turn sent; nothing judged.
- Scratchpad collision: the workflow's subagents share one scratchpad folder, and the delve T6 draft-codex operator's codex (started 07:49:37Z) used the same file names (codex-events.jsonl, codex-last.md, codex-exit.txt, codex-stderr.log, codex-start.txt). Its run truncated the shared events file. This run's outputs were copied to a beast-T2-codex folder; this run's exit and last-message files were removed so they cannot pass for the sibling's; the coordinator was messaged. The audit reads the rollout, which is whole.
- Late notes re-read before finishing: LN6-LN14, no new row. No asks to gameplay.
- Report written: run/results/T2/r1/p0/draft-codex.md. Late notes at last read: LN6-LN14. Done.
