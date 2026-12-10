# T2 r4 p0 draft-codex notes

- 2026-12-10: started. Late notes read: LN6-LN24 (19 rows). Lane: yard-trunk-lanes/harness (branch yard/beast/T2), as `yard stage where` printed. Scratch: yard-trunk-lanes/beast/scratch/T2/r4/p0/draft-codex. No open asks to gameplay (asks 10-13 to harness are closed).
- Task: brief codex with the same task as the r4 draft brief (a send-back round: LN17-LN19, LN21-LN24), run it headless on the codex block's model, keep what it writes. Judge nothing.
- Model: the codex block names default and worker gpt-6.2-sol (strongest gpt-6.2-astra). A draft is not a judgment stage; as in r1, gpt-6.2-sol at reasoning effort xhigh. codex-cli 0.170.0.
- Frame: no late note gives seats a frame this round. The owner kept the last story's hook, title, villain, acts, ending and cast; LN18 sets the video frame. The brief gives codex that and asks it to settle whose camera.
- Blind: codex may open only synthesis.md and its own path in docs/yard/beast/story/; no draft-*.md, no run/briefs, notes, judged, results/T2/r1, r2, r4. It reads run/results/T2/r3/ and the bible as what is replaced. The r1 draft-codex.md at its path is replaced whole, unread.
- Late notes re-read before launch: LN6-LN24 (19 rows), no new row. No open asks to gameplay.
- 2026-12-10T13:47:29Z Brief written to the seat's scratch folder (brief.md); launching codex (workspace-write rooted at the lane, --add-dir the scratch tmp, network on). The brief as sent:

````markdown
Read ~/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode/worker.md before anything else.

# Story, cast and world for `beast`: draft-codex, round 4

You write one draft of stage T2 (story, cast and world) of the game `beast`, round 4. The owner sent the run back to
this stage with new words, so the whole stage is done again. Five drafts are written blind and at the same time;
three judges rank them, a referee reads them, and a synthesis turns the winner into data. You are `draft-codex`.
Commit to one design. Do not hedge between several.

## Where you are

- Your working root (`.`) is the stage's lane: a checkout of the repository on the branch `yard/beast/T2`. Every
  relative path below is from it.
- `run/` means the run folder `~/.paradev/worktrees/HYPERDRAFT/yard-trunk/yard/runs/beast/`. Read it there, not in
  your working root: the copy under `./yard/runs/beast/` is out of date.
- You write exactly one file: `docs/yard/beast/story/draft-codex.md`. A file is already at that path: round 1's draft
  by an earlier seat. It is not your base. Do not read it; replace it whole. Write nothing else in the repository: no
  code, no data file, no other document.
- Scratch files go only in `~/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/beast/scratch/T2/r4/p0/draft-codex/tmp/`
  (it is `$TMPDIR`). Run Python with `PYTHONDONTWRITEBYTECODE=1`.
- No git command that changes anything (no commit, add, stash, reset, clean, rebase, checkout, restore, push).
  Reading with git (`log`, `show`, `grep`) is fine.
- Use no connector or app tool (GitHub, mail, drive, chat spaces, automations, browser, image generation) and send no
  message to anyone. Your tools are the shell, reading files, and public web reads with `curl` (for example the
  Wikipedia and Wikidata search APIs, a store's public search, Open Library, or a wiki's `api.php`). Ask nobody
  anything: make each choice and say why.
- The repository is public. Write no hostname, address, key, account name or absolute home-folder path.

## Blind

The other drafts of this round write into `docs/yard/beast/story/` while you work. In that folder open only
`synthesis.md` (the last round's story, which you read as what is being replaced) and your own file; open, list or
search no `draft-*.md` there, and exclude the folder from every repository-wide search. Do not read `run/briefs/`,
`run/notes/`, `run/judged/`, `run/results/T2/r1/`, `run/results/T2/r2/` or `run/results/T2/r4/`. Of delve's story read
only `docs/yard/delve/story/synthesis.md`.

## The game

The owner's theme, in their words (`theme` in `run/run.json`):

> You are the Beast, a reference to MrBeast, and you are an SCP who lives to put things into cages. SCPs are
> breaching and so are you, but more important than escaping is locking up all the other SCPs and the Foundation:
> lock everything into containment. MrBeast meets SCP, comedy meets horror; your abilities are YouTube MrBeast
> references.

`beast` is only the working id. It is the third game of this yard, after Four Dollars (story *Her Mark*) and delve.

`run/late-notes.md` holds the rows the owner and the maintainer added during the run. Read all of it now and again
before you finish. Its rows outrank this brief where the two differ. At this brief's writing it holds LN6 to LN24:

- They frame the game: LN6 (the player is the Beast, an SCP and a send-up of the video-maker, who lives to put things
  in cages), LN7 (the cage compulsion comes from the videos about locking someone in for a hundred days; an example,
  loose), LN8 (the run is a breach; the Beast is loose too; his goal is to lock every other SCP and the Foundation
  into containment, not to escape), LN9 (MrBeast meets SCP, a roguelike), LN10 (the Beast's abilities are references
  to the videos, most of them if not all), LN11 (comedy against horror; play with the clash).
- LN12 binds every stage, this one included: (1) a send-up, not a likeness: no real man's name, face, voice, logo,
  channel art or brands, no real product or company names, no words put in his mouth as his; the jokes are about the
  formats, which are anyone's; (2) SCP material is used under the SCP Wiki's licence, invented entries preferred, a
  few well-known usable ones with their credits; (3) the goal is to cage, not to kill; (4) horror is the place and
  the things in it, comedy is how the Beast sees them, and nothing real is mocked.
- LN13, LN14 and LN16 belong to later stages (the mechanic and the style). LN15 was round 3's alone. LN20 is the
  harness's. Your story must not set a rule for them and must not contradict them.
- LN17 to LN19 and LN21 to LN24 are why this round runs. They are below.

## Sent back: why this round runs

The owner sent the run back to this stage with these words. They outrank the last round's result:

- LN17: "You could make the next turn button look like a YouTube play, with references to like and subscribe." Read
  as: the end-turn control is drawn as a video player's play button, and the screen makes like-and-subscribe jokes.
- LN18: "You could make it look like a video and your protagonist is the beast of YouTube." Read as: the game's screen
  is framed as a video being watched, and the Beast is that video's host.
- LN19: "I kind of like the idea of eldritch horrors that are SCPs being scared of MrBeast. / So if we can have some
  interaction there, it would be actually pretty funny." Read as: the eldritch horrors among the SCPs are scared of
  the Beast, and the game shows it in exchanges between them and him.
- LN21: "Also this one should have a more normal map where it has branching paths in some sort of map of an SCP
  facility." Read as: the run is travelled on a map of the Site with branching paths.
- LN22: "Remember the golden rule for branching paths is that you can see roughly what's ahead. You can see normal
  encounter, elite encounter, shop?, whatever your encounter types are. You can see that in advance and you can see
  the paths in advance so you can basically plot your way out through the act." Read as: on a map of branching paths
  the player sees the paths and the kind of every stop ahead (a fight, a harder fight, a shop and the rest) before
  choosing, so a route through the act can be planned.
- LN23: "I want you to add a little extra style. This should look like an in-universe map of the SCP facility that
  you're plotting your course out on." Read as: the map of branching paths is drawn as an in-universe map of the Site,
  on which the player plots a course.
- LN24 (the maintainer, on LN17 and LN18 within LN12 (1)): the video dress is a made-up video site's own. No real
  site's name, logo, mark (no red rounded box with a white triangle), page layout or type is copied; a plain play
  triangle, a progress bar, a thumbs-up, a bell, a view count and the words "like and subscribe" are anyone's. The
  frame is a joke the screen is in on, never a cost to reading the fight: every control still says what it does (the
  play button ends the turn and says so).

**What this round replaces.** The last round's story: `docs/yard/beast/story/synthesis.md`, its data
`yard/games/beast/bible/story.ts` and `yard/games/beast/bible/screens.json`, the title and hook in
`yard/games/beast/game.json`, the voice page `docs/yard/beast/words/VOICE.md`, and the round's reports in
`run/results/T2/r3/` with its last gate in `run/verdicts/T2.json`. Read them before you write. They are what is being
replaced, not your base: this is a new draft of the whole stage from the owner's words.

**What he did not fault:**

- The hook sentence; the title *Everybody Back In*; the Porter as the one villain, and "After you."; the three acts and
  their last fights (the Counting Man, the Director, the Porter at the gate); the ending "Day one"; the cast (Ruth,
  Nan, Gus); the book of pages; the Beast's voice; and the send-up and licence lines of LN12.
- What changes: the run's travel (a branching map of the Site, every path and the kind of every stop seen ahead, in
  place of the floor of doors as built); the frame (the screen is a video and the Beast its host: settle whose camera
  it is); and who fears him (the eldritch things too, shown in exchanges with him, not only the small things).
- Whatever in the last result his words do not name: carry it over where the change allows. Say in your draft what
  you carried, what you dropped, and why.

## The owner's rows for this stage

- Slay the Spire is the main reference, other deckbuilders are read too, and one card pool is enough (L5).
- The story's outline exists before the mechanic is designed (L13-story). Your story gives the mechanic its world and
  names; it does not design the turn.
- Research comes before design (L32). The research is done: read it, do not redo it.
- A reference game is read for why its makers chose as they did, and a figure quoted from memory is a direction (L80).
- A story is written so that whatever pieces a run shows read as intended (B5.14-pieces).

Lines this stage carries:

- A premise in three sentences, one spine an act, and links between some encounters (L14).
- A fixed authored spine an act, with a pool of one-off variants around it; Act 1 has the largest pool (L15).
- An owner's example (LN7, LN18) is built first exactly as given, with a dated comment; its numbers may move on
  evidence with a cause table, and a move heads the change list.
- A report ends with what was done and what is open, and offers no follow-up automation (P17).

## Read

- `run/late-notes.md`, every row, and `run/run.json`.
- `yard/harness/stages/T2.draft.md`: the stage's own text. Your task below is that text with the rows applied. Where
  it says the run between fights is "not another game's map or board under new words", LN21 to LN23 outrank it: the
  owner asks for a map of branching paths like the reference's, drawn as a thing of this game's world.
- The last round's story and its reports, as listed under "What this round replaces".
- `yard/games/beast/brief.md`.
- `docs/yard/beast/research/research.md`: all of it. Section 1 holds the findings (1 to 14 bear on the story most).
  Section 3 says what the game may use. Section 4.1 holds the story frames, 4.2 the tone rules, 4.3 the look, 4.4
  every proper name the research proposes. Section 7 says what research means for T2. Section 8 lists the forks;
  8.9, 8.11, 8.12, 8.14 and 8.19 bear on what changes this round. The list "Belongs to one work" at its end is the
  list every proper name is checked against.
- `docs/yard/beast/research/format.md` (the video formats, the on-screen grammar, and section 6: what belongs to the
  real man and what is never a target), `genre.md`, `comedy.md`, `licence.md`, `entries/entries.json`, and
  `what-binds.md` (section 4: the yard's spent stories and turns, the copy check for this story). Read `look.md`,
  `capture.md` and `engine-costs.md` as you need them.
- `docs/yard/harness/WORDS.md`, all of it.
- `docs/yard/harness/DESIGN.md`: the T2 row of the stage graph (search `T2 story, cast and world`), section 6.2 "The
  story, checked before anything is built" with its "This story's method", section 6.3 "What every game inherits",
  section 6.6 on parity, section 6.8 on the words a player reads, and the line in section 11 on "a run layer behind
  an interface, which waits for a theme that asks for a branching map".
- `yard/harness/reference/parity.json`, key `screens.rows`: the reference game's screens, the Map row among them. The
  research has no parity table of its own; `format.md` section 4 stands in for it.
- `yard/packages/lint/src/story/types.ts` and the checks beside it: the shape the winning story is written in, and
  what the checks read. You do not write that data; write your draft so it could be.
- `yard/packages/core/src/run/` as you need it: what the run layer carries today.
- The stories this yard has spent, which yours must not repeat: `docs/yard/noir/story-v2/STORY.md` (Four Dollars),
  `docs/yard/noir/story-v3/STORY.md` (Her Mark), and `docs/yard/delve/story/synthesis.md` (delve's story now; *The
  Buried Sun* before it is described in `what-binds.md` section 4).
- `run/results/T1/`: the research stage's reports.

## The task

Write the game's story whole, in `docs/yard/beast/story/draft-codex.md`. The story is decided before anything is
built on it, so the hook, the title and the villain are settled here. Use these headings, in this order:

1. **The hook** in one sentence, and as a player would say it to a friend (in about ten words). Its stakes fit the
   tone and carry the whole run.
2. **Three titles**, each checked against existing games, films and books (say what you searched and what you found),
   and the pick. No identifier in code or content will carry the title or the hook. "Beast" followed by a common noun
   is the real man's companies' ground (research finding 12).
3. **The villain**, met in the first act. Why each act's boss must fall, in the words the player reads before that
   fight.
4. **A recurring cast**, each with a want, a fear and a line, and who introduces whom.
5. **The world**: each act as a place or a depth, with its ground colour and its light, what lives there and why it
   fights, and who among them fears the Beast and how that shows (LN19). Keep the colour to the research's look
   findings (section 4.3): no style led by orange or near-black.
6. **The run between fights**: what moving through this world is, what the home is, what the player carries and can
   lose, and what stays with the player between fights. The map is the owner's (LN21 to LN23): branching paths on an
   in-universe map of the Site, with every path and the kind of every stop seen before the player chooses, so a route
   through the act can be planned. Name this game's kinds of stop, what each is in the world, and how the map shows
   each. Say what the in-universe map is, and who drew it and why. Say how home and the map fit together, and if a
   default of DESIGN 6.3 changes, which and why.
7. **The frame**: the screen as a video being watched, with the Beast its host (LN18, LN17, LN24). Whose camera it
   is, who is watching, and what the video's dress puts on screen (each control still saying what it does). The frame
   is a joke the screen is in on, never a cost to reading the fight. A video's running time or progress bar must not
   become a clock: say how it reads without one, or which default you change and why.
8. **The spine** each act always shows and **the pool** of pieces around it, written so that any handful reads as
   intended: every person, object and fact a piece names is introduced on the spine or in that piece. Act 1 has the
   largest pool. Some encounters link to others. Show the eldritch things' exchanges with the Beast (LN19). Then three
   sample runs, told as the player would tell them, each with the route it plotted on the map.
9. **The cutscene at each seam, and the ending.** A run opens with an introduction.
10. **The screen list** against the parity tables (`yard/harness/reference/parity.json`, and `format.md` section 4 in
    place of the game's own), each line marked ours, absent with a reason, or changed.
11. **Names**: every proper name in the draft checked against the research's "Belongs to one work" list, with the
    result. Run `python3 docs/yard/beast/research/tools/belongs.py check docs/yard/beast/story/draft-codex.md` on
    your finished file and say what it printed. If you name a real SCP entry, use only one `entries/entries.json`
    marks usable, give its credit (number, title, authors), and run `python3
    docs/yard/beast/research/entries/entries.py check docs/yard/beast/story/draft-codex.md`. Run no other subcommand
    of either tool (`add`, `fetch`, `build` write files). Neither tool holds the titles of the wiki's entries (an
    earlier round's draft named its villain with one), so check each new name against the wiki's series index titles
    by a public read, and say what you found.
12. **Against the last round**: what you carried from it, what you dropped, and what you changed, each with why.
13. **Decided in your seat**: each default of DESIGN 6.2's "This story's method" taken or dropped, with a reason a
    line; each default of DESIGN 6.3 the story changes, with its reason; each fork of research section 8 you settled;
    and each choice you made where the owner might have been asked, with the alternative and how to overrule it.

Keep these, from the rows, the research and the stage:

- Write the story whole: one villain met early, a recurring cast, a reason for every fight.
- The hero cages; he is never the one rescued, and a cage is never a villain's prison for the hero's charge (the yard
  has spent that twice: research finding 14). The hero's want is to lock everything up, the Foundation included; to
  bring a lost one home is spent.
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
- Between acts: a closing scene, a full or near-full heal, an opening scene, a safe place, and no forced fight after a
  boss. Upgrade and rest are at the home in every act. An optional objective always pays. No clock: nothing counts
  down (DESIGN 6.3). The hundred days (LN7) is an example for the mechanic stage to build; if your story leans on it,
  say how it reads without a clock or which default you change and why.
- The stage's checks, which the synthesis's data must pass: gates `parity.screen-list`, `story.spine-must` (every boss
  and why it must fall on lines every run sees), `story.pieces-read-as-intended`, `story.dates-agree`; advisory
  `research.entries-list`, `research.names-list`, `story.boss-reason-felt`, `story.cast-wants`, `story.collectible`,
  `story.hook-object`, `story.optional-step-pays`, `story.refrains`, `story.seams`, `story.turn-on-spine`,
  `story.turn-teased`, `story.villain-graph`.
- A number of a target lives in `yard/harness/targets.ts` only. Write none into the draft as your own.
- A need the story has in the engine, the shell or another lane (for example a run layer with a branching map) is
  named in your draft as a need, with the file it is about. You change nothing outside your file.

## Writing

Write plainly: short sentences, the result and not the story of finding it. Lines a player reads are written as the
player will read them.

## When you finish

Re-read `run/late-notes.md`. If a row was added, follow it. Your last message, a line each: the path you wrote, the
hook sentence, the title you picked, the villain, whose camera it is, the map in one line, every late-note row id with
how your draft takes it or why it is not the draft's, and what you leave open, worst first.
````
- 2026-12-10T13:47:41Z Codex thread 01a26035-9746-7fe2-b4b5-8e934944b551 started 13:47:33Z, process 65612 (its pid is in codex-start.txt; codex-exit.txt is written by the same wrapper with that pid). The stream's first items are the machine config's warnings (deprecated multi_agent flag, hook-trust bypass), as in r1, not from this command.
- 2026-12-10T13:57:50Z Codex ended on its own: one turn.completed in its own thread's stream, exit 0 in the wrapper's exit file with pid 65612. 617 s, 45 tool calls, 3.04 M input (2.87 M cached), 27.6 k output. Draft at lane docs/yard/beast/story/draft-codex.md, 396 lines, 13 sections in the brief's order.
- Audit from the stream: wrote only its own file (3 heredocs, 2 script edits); lane git status shows that one file; git read-only; opened no other draft-*.md and none of run/briefs, notes, judged, results/T2/r1, r2, r4; re-read late notes before finishing; belongs.py and entries.py check exit 0 (rerun here: exit 0). Web reads: SCP Wiki series index pages, catalogue and store title searches. No private strings in the draft. Nothing judged; no follow-up turn.
- Late notes re-read before finishing: LN6-LN24, no new row. No asks to gameplay.
- Report written: run/results/T2/r4/p0/draft-codex.md. Done.
