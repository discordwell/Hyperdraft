# T2 r1 p0 draft-codex: notes

- Started. Lane folder: yard-trunk-lanes/gameplay. Late notes LN1-LN13 read at start.
- Task: write a brief for codex stating the draft task (LN13 defines the draft's contents; draft-codex picks its own frame), run `codex exec` headless on the model from pstack models.json's codex block, keep its output as the draft. Judge nothing.
- Late notes re-read: LN1-LN13, unchanged. No asks addressed to gameplay.
- Model: codex block of pstack models.json names default/worker gpt-6.2-sol, strongest gpt-6.2-astra. Chose gpt-6.2-sol at xhigh (the user's pstack swap rule under an Opus parent maps astra to sol @xhigh; the noir UI codex run used the same). Smoke test answered.
- codex 0.170.0 has no hosted web search here (web_search config and both features tried: none offered a tool). Sandbox network on lets it curl public APIs (checked on a Wikipedia search). Using workspace-write + network for the title and name checks LN13 asks.
- Codex also sees app connectors (GitHub, mail, drive, chat spaces): the brief forbids them.
- The lane's run/ copy is stale (no LN12, LN13): codex reads the trunk's run folder.
- Draft path (LN13 outranks the brief's path rule): lane docs/yard/delve/story/draft-codex.md. Folder absent at start.
- 2026-12-08T05:00:49Z Brief written; codex run 1 started (gpt-6.2-sol, xhigh, workspace-write + network, limit 10800 s). The brief as sent:

````markdown
Read ~/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode/worker.md before anything else.

# Story, cast and world for `delve`: draft-codex

You write one draft of stage T2 (story, cast and world) of the game `delve`, round 1. Five drafts are written
blind and at the same time; three judges rank them; a synthesis turns the winner into data. You are
`draft-codex`. Commit to one design. Do not hedge between several.

## Where you are

- Your working root (`.`) is the gameplay lane's checkout of the repository. Every relative path below is from it.
- `run/` means the run folder `~/.paradev/worktrees/HYPERDRAFT/yard-trunk/yard/runs/delve/`. Read it there, not in
  your working root: the copy under `./yard/runs/delve/` is out of date.
- You write exactly one file: `docs/yard/delve/story/draft-codex.md` (make the folder). Write nothing else in the
  repository: no code, no data file, no other document. Scratch files go under `$TMPDIR` and nowhere else.
- No git command that changes anything (no commit, add, stash, reset, clean, rebase, checkout, push). Reading
  with git (`log`, `show`, `grep`) is fine.
- Use no connector or app tool (GitHub, mail, drive, chat spaces, automations, browser) and send no message to
  anyone. Your tools are the shell, reading files, and public web reads with `curl` (for example the Wikipedia
  and Wikidata search APIs, or a wiki's `api.php`). Ask nobody anything: make each choice and say why.
- The repository is public. Write no hostname, address, key, account name or absolute home-folder path.

## Blind

The other drafts write into `docs/yard/delve/story/` while you work. Open, list and search nothing there but your
own file. Exclude that folder from every repository-wide search. Do not read `run/briefs/`, `run/notes/`,
`run/results/T2/`, `run/judged/` or `run/verdicts/`.

## The game

The owner's theme, in their words (`theme` in `run/run.json`):

> A block-world roguelike deckbuilder in three acts: dig, craft, survive the night and go deeper. The owner's
> words: themed around Minecraft. It is an original world in every name, creature and picture.

`run/late-notes.md` holds the rows the owner and the maintainer added during the run. Read all of it now and again
before you finish. Its rows outrank this brief where the two differ. Rows placed `T2` are this stage's own:
LN7, LN8, LN12, LN13. The others frame the game (LN1 to LN4), govern colour (LN9) or belong to the mechanic
stage (LN2, LN3, LN10): your story must not fix the mechanic, and must not contradict them.

The owner's lines this stage carries:

- The story's outline exists before the mechanic is designed.
- Research comes before design. (The research is done: read it, do not redo it.)
- A story is written so that whatever pieces a run shows read as intended.
- A premise in three sentences, one spine an act, and links between some encounters.
- A fixed authored spine an act, with a pool of one-off variants around it; Act 1 has the largest pool.

## Read

- `run/late-notes.md`, every row.
- `yard/games/delve/brief.md` and `yard/games/delve/game.json`.
- `docs/yard/delve/research/research.md`: all of it. Section 1's findings 4, 7, 13, 14 and 15 are the ones the
  rows cite. Section 4.1 holds the four story frames. Sections 6 and 7 say what research means for this stage.
  The list "Belongs to one game" at its end is the list every proper name is checked against.
- `docs/yard/delve/research/story-sources.md` (the story reader's file), `genre.md`, and `parity.md` with
  `parity.json` (the founder's screens). Read the other files in `docs/yard/delve/research/` as you need them.
- `docs/yard/harness/DESIGN.md`: the T2 row of the stage graph (search `T2 story, cast and world`; in your
  checkout it may say 2 drafts, the trunk now says 5), section 6.2 "The story, checked before anything is
  built", section 6.3 "What every game inherits", and section 6.6 on the parity table.
- `yard/harness/reference/parity.json`, key `screens.rows`: the reference game's fifteen screens.
- `yard/packages/lint/src/story/types.ts` and the checks beside it: the shape the winning story is written in,
  and what the checks read. You do not write that data; write your draft so it could be.
- The first game, Four Dollars, which delve must not repeat: `docs/yard/noir/story-v2/STORY.md` and
  `docs/yard/noir/story-v2/for-the-harness.md`, and its run layer, the lead board, as research.md describes it.
- `run/results/T1/`: the research stage's reports.

## The task

Write the draft to `docs/yard/delve/story/draft-codex.md`. Late note LN13 says what a story draft holds; it is
your task. In LN13's order:

1. **The hook** in one sentence, and in the ten words a player would say to a friend. Per LN12 the draft is judged
   on whether the hook's stakes fit the tone and carry the whole run.
2. **Three titles**, each checked against existing games, films and books (say what you searched and what you
   found), and the pick. `delve` is only the working id.
3. **The villain**, met in Act 1. Why each act's boss must fall, in the words the player reads before that fight.
4. **A recurring cast of about eight**, each with a want, a fear and a line, and who introduces whom.
5. **The world**: three acts as three places or depths. Each has its ground colour and its light (not wood, earth
   and flame; per LN9, from sky, water, fog, stone and glow, and not led by red, orange or near-black), what lives
   there and why it fights.
6. **The run between fights**: what moving through this world is (down through layers, out from a centre, or
   three places), what the home is, what the player carries and can lose, and how it differs from the first
   game's lead board and from the reference game's map. Say what stays with the player between fights.
7. **The spine** each act always shows and **the pool** of pieces around it, written so that any handful reads as
   intended (every person, object and fact a piece names is introduced on the spine or in that piece). Act 1 has
   the largest pool. Some encounters link to others. Then three sample runs, told as the player would tell them.
8. **The cutscene at each seam**, and the ending.
9. **The screen list** against `docs/yard/delve/research/parity.md` and the reference game's fifteen screens, each
   marked ours, absent with a reason, or changed.
10. **Names**: every proper name in the draft checked against the "Belongs to one game" list (LN7), with the
    result. The world takes none of the founder's names, creatures, characters, places, textures, interface look
    or music.
11. **Decided in your seat**: each default of DESIGN 6.2's "This story's method" (2, 3, 4, 5, 6, 7, 8, 10, 11, 12)
    taken or dropped, with a reason a line. Note there too each choice you made where the owner might have been
    asked, with the alternative.

Your frame: LN13 gives the other drafts the warm, eerie, grand and comic frames of research.md section 4.1, and
gives you your own choice. Pick the frame you judge strongest, one of the four or one of your own, and say which
and why in two lines at the top.

Keep these, from the rows:

- Write the story whole: one villain met early, a recurring cast, a reason for every fight (LN8).
- No colliery story: no scrip, no union, no flood (LN8). Nothing of Four Dollars' cast, places, case mechanic or
  occult turn.
- The run has its own layer between fights, neither the first game's lead board under new words nor the
  reference game's map (LN8).
- No identifier you propose for code or content carries the title or the hook, so either can change cheaply
  (LN12).
- Between acts: a closing scene, a full or near-full heal, an opening scene, a safe place, and no forced fight
  after a boss. Upgrade and rest are at the home in every act. An optional objective always pays. No clock:
  nothing counts down. A run opens with an introduction (DESIGN 6.3).
- The stage's checks, which the synthesis's data must pass: gates `story.spine-must` (every boss and why it must
  fall on lines every run sees), `story.pieces-read-as-intended`, `story.dates-agree`; advisory
  `story.boss-reason-felt`, `story.cast-wants`, `story.collectible`, `story.hook-object`,
  `story.optional-step-pays`, `story.refrains`, `story.seams`, `story.turn-on-spine`, `story.turn-teased`,
  `story.villain-graph`.
- A number of a target lives in `yard/harness/targets.ts` only. Write none into the draft as your own.

The judges rank on the hook first: would the owner repeat it, do its stakes fit the tone, does it carry the whole
run.

## Writing

Write plainly: short sentences, the result and not the story of finding it. Lines a player reads are written as
the player will read them. Use headings for the eleven parts above, in that order.

## When you finish

Re-read `run/late-notes.md`. If a row was added, follow it. Your last message, a line each: the path you wrote,
your frame, the hook sentence, the title you picked, the villain, every late-note row id with how your draft
takes it or why it is not the draft's, and what you leave open, worst first.
````
- 2026-12-08T05:01:03Z Codex run 1 thread 01a25406-aaf2-7ce3-a434-afb8ea7e7d93 is working (read worker.md first). Transcript kept outside the repo (scratchpad and the codex session rollout).
- Codex run 1 ended on its own: exit 0 after 508 s, 33 commands. Draft at lane docs/yard/delve/story/draft-codex.md (333 lines, sections 1-11). Audit: wrote only that file, read no other draft or run/briefs, notes, results/T2, judged, verdicts; git read-only; title checks by curl (Wikipedia, Wikidata, Steam store, Open Library, iTunes; the film database refused for no key). No follow-up turn sent; nothing judged.
- Late notes re-read before finishing: LN1-LN13, no new row.
- Report written: run/results/T2/r1/p0/draft-codex.md. Done.
