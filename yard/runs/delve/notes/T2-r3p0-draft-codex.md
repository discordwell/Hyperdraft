# T2 r3 p0 draft-codex: notes

- Started 2026-12-10. No notes file existed. Lane: yard-trunk-lanes/gameplay (clean, head d509858ee).
- Late notes read at start: LN1-LN50. The send-back row is LN48 (the game is the block-world sandbox itself; the buried-sun tale goes or shrinks to a line; voxel figures and world allowed; nothing Minecraft's own).
- Task: brief codex with the same task as the draft brief, run it headless on the codex block's model, keep what it writes. Judge nothing.
- Model: codex block names default/worker gpt-6.2-sol, strongest gpt-6.2-astra. The draft is prose (default tier); the operator's pstack swap under an Opus parent maps astra to sol @xhigh. Taking gpt-6.2-sol at xhigh, as round 1 did.
- codex-cli 0.170.0.
- Smoke test on gpt-6.2-sol xhigh answered OK. Lane's run/ copy is stale: codex reads the trunk's run folder.
- Draft path: lane docs/yard/delve/story/draft-codex.md (holds round 1's codex draft; codex replaces it whole, told not to read it).
- Late notes re-read before launch: LN1-LN50, no new row. Open asks to gameplay (T7-*) are A1's by LN40; none is this stage's to close.
- 2026-12-10T06:18:49Z Brief written; codex run started (gpt-6.2-sol, xhigh, workspace-write + network). The brief as sent:

````markdown
Read ~/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode/worker.md before anything else.

# Story, cast and world for `delve`: draft-codex, round 3

You write one draft of stage T2 (story, cast and world) of the game `delve`, round 3. Five drafts are written blind
and at the same time; three judges rank them, a referee reads them, and a synthesis turns the winner into data. You
are `draft-codex`. Commit to one design. Do not hedge between several.

This round runs because the owner played the game and sent the story back (late note LN48, below). It is a new round
of the whole stage, drafted fresh from his words. It is not a revision of the last round's story.

## Where you are

- Your working root (`.`) is the gameplay lane's checkout of the repository. Every relative path below is from it.
- `run/` means the run folder `~/.paradev/worktrees/HYPERDRAFT/yard-trunk/yard/runs/delve/`. Read it there, not in
  your working root: the copy under `./yard/runs/delve/` is out of date.
- You write exactly one file: `docs/yard/delve/story/draft-codex.md`. It now holds an earlier round's draft: do not
  read it; replace it whole. Write nothing else in the repository: no code, no data file, no other document. Scratch
  files go under `$TMPDIR` and nowhere else.
- No git command that changes anything (no commit, add, stash, reset, clean, rebase, checkout, restore, push).
  Reading with git (`log`, `show`, `grep`) is fine.
- Use no connector or app tool (GitHub, mail, drive, chat spaces, automations, browser, image generation) and send
  no message to anyone. Your tools are the shell, reading files, and public web reads with `curl` (for example the
  Wikipedia and Wikidata search APIs, a store's public search, or a wiki's `api.php`). Ask nobody anything: make each
  choice and say why.
- The repository is public. Write no hostname, address, key, account name or absolute home-folder path.

## Blind

The other drafts write into `docs/yard/delve/story/` while you work. In that folder open, list and search nothing but
`synthesis.md` (the last round's story, which this round replaces) and your own file. Exclude that folder from every
repository-wide search. Do not read `run/briefs/`, `run/notes/`, `run/judged/`, or anything under `run/results/T2/`
except `run/results/T2/r2/`.

## Why this round runs

The owner played four runs of the built slice on Hard, then sent the run back to this stage and the style stage with
these words (LN48):

> Also I kind of thought this would be more like Minecraft. Maybe we should have the characters look like the visual
> voxel style. I don't know what the best way to do that would be. You have to render them in Blender or something.
> It's like a decent roguelike. I just expected more Minecraft reference and less like, "Oh you're underground and
> chasing down the sun."

How they were read is LN48's rule in `run/late-notes.md`: the mechanic stands; the theme and the look are redone. The
game is the block-world sandbox itself: gather, mine, craft, build, last the night, go deeper for better ore. The tale
of a buried sun goes or shrinks to a line (with an intro of two or three pictured screens and little story, LN47). The
figures and the world are voxel-built. LN9's rule against creatures built from boxes and against the words blocky and
voxel is withdrawn. LN7's line stays: nothing that is Minecraft's own (its name, creatures, characters, textures,
interface look, music, its own place and item names); the game's creatures, names and blocks are its own.

What he did not fault:

- the mechanic: cards laid on a row of blocks and one Work that fires the row; he called it a decent roguelike;
- Act 1's curve on Hard: a first run in blind loses, and one who knows the game walks it;
- the mechanic stage's result: his words keep it, and it only follows (LN50: it keeps its rules and takes your
  world's names for its cards and terms);
- whatever in the last round's story his words do not name. Carry it over where the change allows. Say in the draft
  what you carried, what you dropped, and why.

The last round's story was accepted as a base in round 2 (LN14: its hook, title and villain stood). LN48 sends that
story back. The hook, the title and the villain are this draft's to settle again. Keep one only where it fits LN48,
and say why.

## The game

The owner's theme, in their words (`theme` in `run/run.json`):

> A block-world roguelike deckbuilder in three acts: dig, craft, survive the night and go deeper. The owner's words:
> themed around Minecraft. It is an original world in every name, creature and picture.

`run/late-notes.md` holds the rows the owner and the maintainer added during the run. Read all of it now and again
before you finish. Its rows outrank this brief where the two differ. The rows that bear on this draft:

- This stage's own: LN7, LN8, LN12, LN13, LN14, and the send-back LN48.
- The owner's words from the same play, which the story must fit: LN43 (Act 1's curve stands; the intro stays),
  LN45 (the last boss acts every turn; a harder fight pays more, and the pay is the reason to choose it), LN46 (the
  run layer reads at a glance: digging down, three ways on, the rock to either side shut; the harder way is marked and
  shows its pay before it is chosen; no page with one choice), LN47 (the intro is two or three pictured screens with
  few words; each act's end gets a picture; no painted words), LN34 (every string a player reads is held to
  `docs/yard/harness/WORDS.md`).
- LN4 and the carried line below on the theme's verbs; LN9 as LN48 leaves it (colour still from sky, water, fog,
  stone and glow, not led by red plus orange or near-black).
- LN44 (scaling routes) and LN50 (the mechanic's renaming) are the mechanic stages': your story does not set a rule,
  but it gives the names they will take.
- The other rows belong to other stages. Your story must not contradict them.

The owner's lines this stage carries:

- Slay the Spire is the main reference, other deckbuilders are read too, and one card pool is enough (L5).
- The story's outline exists before the mechanic is designed (L13-story).
- Research comes before design (L32). The research is done: read it, do not redo it.
- A reference game is read for why its makers chose as they did, and a figure quoted from memory is a direction (L80).
- A story is written so that whatever pieces a run shows read as intended (B5.14-pieces).
- A premise in three sentences, one spine an act, and links between some encounters (L14).
- A fixed authored spine an act, with a pool of one-off variants around it; Act 1 has the largest pool (L15).
- Each verb of the theme (digging, crafting, building, surviving) has its place in the story, the mechanic and the
  look, named in this world's own words and drawn from none of the founder's (LN4).
- A report ends with what was done and what is open, and offers no follow-up automation (P17).

## Read

- `run/late-notes.md`, every row, and `run/run.json`.
- `yard/harness/stages/T2.draft.md`: the stage's own text. Your task below is that text with the rows applied.
- `yard/games/delve/brief.md` and `yard/games/delve/game.json`.
- What this round replaces: `docs/yard/delve/story/synthesis.md` (the story the trunk holds now),
  `yard/games/delve/bible/story.ts` (the same story as data), `run/results/T2/r2/p0/revise.md` and
  `run/results/T2/r2/p0/referee.md`, and `run/verdicts/T2.json` (the stage's last gate).
- The mechanic that stands: `docs/yard/delve/mechanic/synthesis.md`, at least "On one page", sections 2 to 5 and 12,
  and the card, foe and act names in `yard/games/delve/content/`. These names came from the last story; LN50 renames
  them from yours.
- `docs/yard/delve/research/research.md`: all of it. Section 1's findings 4, 7, 13, 14 and 15 are the ones the rows
  cite. Section 4.1 holds four story frames. Sections 6 and 7 say what research means for this stage. The list
  "Belongs to one game" at its end is the list every proper name is checked against (LN48 withdraws only its ban on a
  voxel look and on creatures built from boxes; every owned name, creature, character, texture and interface look on
  it stays owned).
- `docs/yard/delve/research/story-sources.md`, `genre.md`, `craft-build-dig.md`, and `parity.md` with
  `parity.json` (the founder's screens). Read the other files in `docs/yard/delve/research/` as you need them.
- `docs/yard/harness/WORDS.md`, all of it.
- `docs/yard/harness/DESIGN.md`: the T2 row of the stage graph (search `T2 story, cast and world`), section 6.2 "The
  story, checked before anything is built" with its "This story's method", section 6.3 "What every game inherits",
  section 6.6 on parity and section 6.8 on the words a player reads.
- `yard/harness/reference/parity.json`, key `screens.rows`: the reference game's fifteen screens.
- `yard/packages/lint/src/story/types.ts` and the checks beside it: the shape the winning story is written in, and
  what the checks read. You do not write that data; write your draft so it could be.
- The other game of this yard, whose story must not be spent again: `docs/yard/noir/story-v2/STORY.md` (Four
  Dollars) and `docs/yard/noir/story-v3/STORY.md` (Her Mark).
- `run/results/T1/`: the research stage's reports.

## The task

Write the game's story whole, in `docs/yard/delve/story/draft-codex.md`. The story is decided before anything is
built on it, so the hook, the title and the villain are settled here. Use these headings, in this order:

1. **The hook** in one sentence, and as a player would say it to a friend (in about ten words). Its stakes fit the
   tone and carry the whole run (LN12). The judges rank on the hook first: would the owner repeat it, do its stakes
   fit the tone, does it carry the whole run.
2. **Three titles**, each checked against existing games, films and books (say what you searched and what you
   found), and the pick. `delve` is only the working id. No identifier in code or content will carry the title or
   the hook (LN12).
3. **The villain**, met in the first act. Why each act's boss must fall, in the words the player reads before that
   fight. The last boss acts every turn (LN45): give the story's reason for what it does in its fight.
4. **A recurring cast**, each with a want, a fear and a line, and who introduces whom.
5. **The world**: each act as a place or a depth, with its ground colour and its light, what lives there and why it
   fights. Say how it reads as voxel-built (LN48), and keep its colour to LN9 as LN48 leaves it.
6. **The run between fights**: what moving through this world is, what the home is, what the player carries and can
   lose. It is this game's own, not another game's map or board under new words: not the first game's lead board, not
   the reference game's map (LN8, LN46). Say what stays with the player between fights, and how the harder way is
   marked and what it pays (LN45, LN46).
7. **The spine** each act always shows and **the pool** of pieces around it, written so that any handful reads as
   intended: every person, object and fact a piece names is introduced on the spine or in that piece. Act 1 has the
   largest pool. Some encounters link to others. Then sample runs (three), told as the player would tell them.
8. **The cutscene at each seam, and the ending.** The intro is two or three pictured screens with few words, and each
   act's end has a picture (LN47): say what each picture shows and the few words beside it, if any.
9. **The screen list** against the parity tables (`yard/harness/reference/parity.json`, and the game's own,
   `docs/yard/delve/research/parity.json` and `parity.md`), each line marked ours, absent with a reason, or changed.
10. **Names**: every proper name in the draft checked against the research's "Belongs to one game" list (LN7), with
    the result. Then the names the mechanic's cards and terms take in this world (LN50): the row of blocks, the Work,
    the built things of a fight, the materials and their tiers, the forge, the noise, the light. Give each its name in
    this world's own words. The rules are not yours to change.
11. **Carried and dropped**: what of the last round's story you carried, what you dropped, and why (LN48).
12. **Decided in your seat**: your frame and why; each default of DESIGN 6.2's "This story's method" taken or
    dropped, with a reason a line; and each choice you made where the owner might have been asked, with the
    alternative and how to overrule it.

Your frame: LN13 gives the other drafts the warm, eerie, grand and comic frames of research.md section 4.1, and gives
you your own choice. LN48 bounds every frame: the game is the block-world sandbox itself, with little story. Pick the
frame you judge strongest within it, and say which and why in two lines at the top. A frame that would turn the
stakes into a joke is played straight or replaced. Write no story another game of this yard has spent.

Keep these, from the rows and the stage:

- Write the story whole: one villain met early, a recurring cast, a reason for every fight (LN8). LN48 asks for
  little story: write it short and keep it whole. The checks below still read a spine, a villain and a reason for
  each boss.
- No colliery story: no scrip, no union, no flood (LN8). Nothing of Four Dollars' or Her Mark's cast, places, case
  mechanic or occult turn.
- Each of the theme's verbs (dig or mine, craft, build, last the night, go deeper) has its place in the story, named
  in this world's own words (LN4, LN48).
- Every line a player will read is held to `docs/yard/harness/WORDS.md`: what that person would say aloud to the one
  in front of them, understood by someone who has seen only the game, in whole plain sentences. No line is written to
  carry a fact or name a thing for the plan: a fact the story needs is in a picture or comes out as it would in talk.
  The story's own talk, its period and its trade, stays in its people's mouths and in its names. A screen has a
  budget; a sentence has none. No page or step with one choice (LN34, LN46).
- Between acts: a closing scene, a full or near-full heal, an opening scene, a safe place, and no forced fight after a
  boss. Upgrade and rest are at the home in every act. An optional objective always pays. No clock: nothing counts
  down. A run opens with an introduction (DESIGN 6.3).
- The stage's checks, which the synthesis's data must pass: gates `parity.screen-list`, `story.spine-must` (every
  boss and why it must fall on lines every run sees), `story.pieces-read-as-intended`, `story.dates-agree`; advisory
  `story.boss-reason-felt`, `story.cast-wants`, `story.collectible`, `story.hook-object`, `story.optional-step-pays`,
  `story.refrains`, `story.seams`, `story.turn-on-spine`, `story.turn-teased`, `story.villain-graph`.
- A number of a target lives in `yard/harness/targets.ts` only. Write none into the draft as your own.

## Writing

Write plainly: short sentences, the result and not the story of finding it. Lines a player reads are written as the
player will read them.

## When you finish

Re-read `run/late-notes.md`. If a row was added, follow it. Your last message, a line each: the path you wrote, your
frame, the hook sentence, the title you picked, the villain, what you carried and dropped from the last round, every
late-note row id with how your draft takes it or why it is not the draft's, and what you leave open, worst first.
````
- Codex run thread 01a25e9a-d301-7281-b788-c9279b81cde7 is working (read worker.md first; provider subrouter; workspace-write, network on, xhigh). Transcript kept outside the repo (scratchpad log and the codex session rollout).
- Codex run ended on its own: exit 0 after 690 s, 50 commands. Draft at lane docs/yard/delve/story/draft-codex.md (349 lines, sections 1-12). Audit: wrote only that file; read only synthesis.md and its own file in the story folder; no briefs, notes, judged, or results/T2 beyond r2; git status only; curl to public catalogue searches for titles; picked up LN51-LN56 mid-run and read the trunk's yard/notes/delve-balance. No follow-up turn sent; nothing judged.
- Late notes re-read before finishing: LN1-LN56 (LN51-LN56 added 06:27Z during the run; all placed at other stages).
- Report written: run/results/T2/r3/p0/draft-codex.md. Done.
