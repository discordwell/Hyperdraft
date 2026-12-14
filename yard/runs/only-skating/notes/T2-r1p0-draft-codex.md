# T2 r1 p0 draft-codex notes

- 2026-12-13: started. Late notes read: LN257-LN274 (18 rows). Lane: yard-trunk-lanes/only-skating/gameplay (branch yard/only-skating/T2), git status clean. Scratch: yard-trunk-lanes/only-skating/scratch/T2/r1/p0/draft-codex.
- Task: brief codex with the same task as the draft brief, run it headless on the codex block's model, keep what it writes. Judge nothing.
- Template: last-train's T2 codex seat (same harness, same day). Its brief shape is reused with only-skating's rows, research and paths.
- Draft path: lane docs/yard/only-skating/story/draft-codex.md. Folder absent at launch.
- Model: the codex block names default/worker gpt-6.2-sol, strongest gpt-6.2-astra. The draft is prose, not a judgment stage; the operator's pstack swap under an Opus parent maps astra to sol @xhigh. Taking gpt-6.2-sol at xhigh, as last-train's, beast's and delve's T2 codex drafts did. codex-cli 0.177.1; smoke test (low effort, same flags) answered OK and read the run folder; it wrote nothing.
- Frame: no late note gives seats frames; research 4.1 holds four frames for five drafts. The codex seat gets its own choice (one of the four or its own), as last-train's and beast's codex seats had.
- No open asks to gameplay. One ask to the owner is open (T1-session-clock); the brief tells codex to write a story that needs no clock until he answers.
- Late notes re-read before launch: LN257-LN274, no new row.
- 2026-12-13T12:43:18Z Brief written; codex run starting (gpt-6.2-sol, xhigh, workspace-write rooted at the lane + network, approval never, scratch codex-work added as writable). Outputs (events, stderr, last message, start/exit markers with codex's pid) in this seat's scratch folder only. The brief as sent:

````markdown
Read ~/.claude/plugins/cache/pstack-claude/pstack/0.9.147/skills/poteto-mode/worker.md before anything else.

# Story, cast and world for `only-skating`: draft-codex

You write one draft of stage T2 (story, cast and world) of the game `only-skating`, round 1. Five drafts are written
blind and at the same time; three judges rank them, a referee reads them, and a synthesis turns the winner into data.
You are `draft-codex`. Commit to one design. Do not hedge between several.

## Where you are

- Your working root (`.`) is the gameplay lane's checkout of the repository. Every relative path below is from it.
- `run/` means the run folder `~/.paradev/worktrees/HYPERDRAFT/yard-trunk/yard/runs/only-skating/`. Read it there, not
  in your working root: the copy under `./yard/runs/only-skating/` can fall out of date.
- You write exactly one file in the repository: `docs/yard/only-skating/story/draft-codex.md` (make the folder if it is
  missing). Write nothing else in the repository: no code, no data file, no other document. Any scratch file you need
  goes in `~/.paradev/worktrees/HYPERDRAFT/yard-trunk-lanes/only-skating/scratch/T2/r1/p0/draft-codex/codex-work/` and
  nowhere else. Run Python as `python3 -B` with `PYTHONDONTWRITEBYTECODE=1`.
- No git command that changes anything (no commit, add, stash, reset, clean, rebase, checkout, restore, push).
  Reading with git (`log`, `show`, `grep`, `status`) is fine.
- Use no connector or app tool (GitHub, mail, drive, chat spaces, automations, browser, image generation) and send no
  message to anyone. Your tools are the shell, reading files, and public web reads with `curl` (for example the
  Wikipedia and Wikidata search APIs, a store's public search, Open Library). Ask nobody anything: make each choice and
  say why.
- The repository is public. Write no hostname, address, key, account name or absolute home-folder path.

## Blind

The other drafts write into `docs/yard/only-skating/story/` while you work. In that folder open, list and search
nothing but your own file. Exclude that folder from every repository-wide search. Do not read `run/briefs/`,
`run/notes/`, `run/judged/`, `run/verdicts/`, or anything under `run/results/T2/`.

## The game

The owner's theme, in their words (`theme` in `run/run.json`):

> In the grim darkness of the far future there is only Skating: the Imperial Guard wants your booty, the Orks want to
> eat you, Trazyn wants you off his lawn, and you can choose the power of Chaos, which never ends well, unless you can
> do a 720.

`only-skating` is only the working id. The manifest and the game's brief carry the working title, "Only Skating". This
is the yard's sixth game; `docs/yard/only-skating/research/what-binds.md` section 4 lists the stories the yard has
spent.

`run/late-notes.md` holds the rows the owner and the maintainer added for this run. Read all of it now and again before
you finish. Its rows outrank this brief where the two differ, and a row adds work and never narrows it. At this brief's
writing it holds LN257 to LN274:

- This stage's own (placed T2): LN262 (the player may choose the power of the dark gods, and choosing it always costs
  the player later), LN264 (an example, loose: a 720 is a trick big enough, and the dark gods shrug it off in a line
  like "consequences are for other people"; the owner's words: if you can do a 720 even the dark gods will be like
  "yeah, consequences are for other people.") and LN268 (the game carries no notice that a character is someone's
  copyright).
- Placed T1 and carried by this stage: LN258 (the grim dark far future, and what the player does there is skate),
  LN259 (an empire's conscript army is after the skater, and it wants the skater's loot; the owner said "booty"),
  LN260 (brutes are after the skater, and they want to eat the skater), LN261 (an ancient collector wants the skater
  off ground he counts as his; not a literal lawn), LN265 (the owner accepts that the setting's maker may object; that
  is never a reason given in the game or the plan), LN266 (the owner allowed the setting's own figures and art; the
  session declined: the game takes none of Warhammer 40,000's names, characters, designs, art, text or look, under
  those names or others), LN269 (the parties are the grim dark far future's well-understood tropes: armoured knights
  of a fanatic empire, its conscript infantry, skeletal metal undead, green brutes, dark gods who sell power; each
  known at a glance, each the game's own design), LN270 (the collector is never named as the setting's character; he
  has a name and a design of his own), LN273 (as many parties after the skater as the game can carry, each with its
  own want, none of Warhammer 40,000's factions taken) and LN274 (the theme's Imperial Guard, Orks, Trazyn, Chaos and
  its opening line are Warhammer 40,000's: read LN258 to LN264 as the parties' roles and wants, and give each a name
  and a design of the game's own).
- The mechanic stage's (T3): LN263 (a big enough trick lets the player skip what the dark power would cost). The look
  stage's (T6): LN267 (the finish of a cold, weighty fan film) and LN271 and LN272 (an eighties candidate from British
  punk-gothic science fiction and skate-zine ink, nothing of Games Workshop's copied). LN257 belongs to T0. Your story
  gives these a world and names. It sets no rule and contradicts none of them.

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
  number: read row L75 in `yard/harness/ledger/rows.json`. The skating kind's timed session is an open question to the
  owner (ask `T1-session-clock` in `run/asks.jsonl`); until he answers, write a story that needs no clock.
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
  back to its story and its style (B5.25-kind). Here the kind is skating, and the deckbuilder of Slay the Spire's kind.
- A send-up of a real person, company, product or site takes none of their names, face, voice, logos, layout or trade
  dress and puts no words in their mouth as theirs; the research's belongs list names them, and every later stage is
  held to it (B5.26-send-up).
- When the story's hook or title changes, every place it lives changes with it: the title, the intro, the props, the
  refrains, the wiki and the pictures (B5.17-hook-swept).
- LN258 to LN262, LN264, LN266, LN268 to LN270, LN273 and LN274 as above. LN264's example is built first exactly as
  given; it may move on evidence, with its cause stated, and a move heads the change list. Read rows LN266 and LN273
  in `yard/harness/ledger/rows.json` too: each rule there is the one the later checks hold.

## Read

- `run/late-notes.md`, every row, `run/run.json`, and the open asks in `run/asks.jsonl` addressed to `gameplay` or
  `owner`.
- `yard/harness/stages/T2.draft.md`: the stage's own text. Your task below is that text with the rows applied.
- `yard/games/only-skating/brief.md` and `yard/games/only-skating/game.json`.
- `docs/yard/only-skating/research/research.md`. Section 1 holds the findings (all nine bear on the story). Section 2
  is the kind: skating as players know it, the founder's screens, the deckbuilder, the bargain and the feat. Section 3
  is the parties after the skater: 3.2 the cast map of 38 tropes with each one's want (the owner's four, the readers'
  seeds for the rest) and the five held back, 3.3 the owner's four wants, 3.4 how many parties the game can carry.
  Section 4 is story matter: 4.1 its four frames, 4.2 tone (satire played straight, where the joke sits, "booty", the
  owner's line), 4.3 what the game takes nothing of, 4.4 every name or coined word the research uses, and the free
  words and public-domain figures. Section 5 is the look (five directions, none led by orange or near-black). Section
  6.2 is what the yard has spent. Section 7 is the copy checks against the nearest works. Section 8.1 holds T2's
  questions; section 9 the forks, of which "which skating", "one dark-god party or several", "how many parties" and
  "where the skater rides" are T2's to settle or to shape. The list "Belongs to one work" at its end is the list every
  proper name is checked against.
- The readers behind it, as you need them: `skate.md` (twelve skating games, the 720, chains and bails, skating
  against a hostile world, skating's words), `founder.md` (the skating kind's founder and its screens), `grimdark.md`
  (the grim dark far future as a kind, the empire's tropes, "booty"), `xenos.md` (the brutes, the collector and his
  metal dead, the other alien tropes, eating and keeping ground), `chaos.md` (power taken now and paid later, dark gods
  who sell power, feats that beat the bargain), `genre.md` section 2 (what a player of the kind expects),
  `what-binds.md` (sections 4 and 5: the yard's spent stories and turns, the copy questions, the forks) and `look.md`
  section 7 (five look directions).
- `docs/yard/only-skating/research/belongs/own.txt`: the owner's own words, which no check treats as a match.
- `docs/yard/harness/WORDS.md`, all of it.
- `docs/yard/harness/DESIGN.md`: the T2 row of the stage graph (search `T2 story, cast and world`), section 6.2 "The
  story, checked before anything is built" with its "This story's method", section 6.3 "What every game inherits",
  section 6.6 on parity and section 6.8 on the words a player reads.
- The parity tables: `yard/harness/reference/parity.json`, key `screens.rows` (the reference game's screens), and the
  game's own, `docs/yard/only-skating/research/parity.json` (the skating kind's founder: its 24 screens, with
  `founder.md` section 3 and 4 for what each is for).
- `yard/packages/lint/src/story/types.ts` and the checks beside it: the shape the winning story is written in, and
  what the checks read. You do not write that data; write your draft so it could be.
- The stories this yard has spent, which yours must not repeat: `docs/yard/noir/story-v2/STORY.md` (Four Dollars),
  `docs/yard/noir/story-v3/STORY.md` (Her Mark), `docs/yard/delve/story/synthesis.md` (The King Below),
  `docs/yard/beast/story/synthesis.md` (Everybody Back In) and `docs/yard/last-train/story/synthesis.md` (The Last
  Train Out of Hell); Mothlight is described in `what-binds.md` section 4. Do not read those games' other drafts.
- `run/results/T1/`: the research stage's reports.

## The task

Write the game's story whole, in `docs/yard/only-skating/story/draft-codex.md`. The story is decided before anything is
built on it, so the hook, the title and the villain are settled here. Use these headings, in this order:

1. **The hook** in one sentence, and as a player would say it to a friend (in about ten words). Its stakes fit the
   tone and carry the whole run. The judges rank on the hook first: would the owner repeat it, do its stakes fit the
   tone, does it carry the whole run.
2. **Three titles**, each checked against existing games, films and books (say what you searched and what you found),
   and the pick. The working title, "Only Skating", may be one of the three. No identifier in code or content will
   carry the title or the hook, so either can change cheaply. If your pick is not the working title, list every place
   the title lives that must change with it (B5.17-hook-swept); do not edit them. Say whether the owner's opening line
   appears anywhere in the game, and in what words (research 4.2, Q-grimdark-8, belongs row grimdark-3).
3. **The villain**, met in the first act. Why each act's boss must fall, in the words the player reads before that
   fight. Say who stands behind the bosses (what-binds.md section 5, fork 4).
4. **A recurring cast**, each with a want, a fear and a line, and who introduces whom. The skater first: who he or she
   is, which skating (research 9.3), and a want no earlier hero of this yard had (escape, bringing someone home,
   keeping a house and caging everyone are spent). Then every party after the skater, each with a name of the game's
   own, its trope known at a glance, its want of the skater and how it chases, and the dark gods' voice with LN264's
   line built first as given.
5. **The world**: each act as a place or a depth, with its ground colour and its light, what lives there and why it
   fights. Keep the colour to the research's look (section 5): no style led by orange or near-black. Say where the
   skater rides (research 9.3: the cathedral's places, the bowl, or both met) and what the collector's ground is.
6. **The run between fights**: what moving through this world is, what the home is, what the player carries and can
   lose, drawn as a thing of this world (B5.27-run-page). The genre's branching map is welcome under its golden rule:
   where the run branches, the player sees every way and the kind of every stop ahead (a fight, a harder fight, a
   shop, a rest), so he can plan a route through the act. Draw a map that is this game's own, not another game's map
   or board under new words. Say where the dark gods' offer stands in the run, how the services (B5.14-office) are
   offered, and what stays with the player between fights.
7. **The spine** each act always shows and **the pool** of pieces around it, written so that any handful reads as
   intended: every person, object and fact a piece names is introduced on the spine or in that piece. Every encounter
   has an opening, and a passage joins each encounter to the next (L111). Act 1 has the largest pool. Some encounters
   link to others. Say how many parties a run shows and in how many acts (research 3.4, Q-house-7). Then three sample
   runs, told as the player would tell them; at least one takes the dark gods' power and pays, and one lands the big
   trick.
8. **The intro, the seams and the ending.** The intro as two or three pictured screens with few words, so the player
   knows who he is and what he is doing before the first fight; the cutscene at each seam; and the ending.
9. **The screen list** against the parity tables (`yard/harness/reference/parity.json` and the game's own
   `docs/yard/only-skating/research/parity.json`), each line marked ours, absent with a reason, or changed.
10. **Names**: every proper name in the draft checked against the research's "Belongs to one work" list, with the
    result. Run `python3 -B yard/tools/research/belongs.py check --dir docs/yard/only-skating/research
    docs/yard/only-skating/story/draft-codex.md` on your finished file and say what it printed. Run no other
    subcommand of it. Check every party name against Grimdark Future's (belongs row grimdark-80, Q-grimdark-9).
11. **Decided in your seat**: your frame and why; each default of DESIGN 6.2's "This story's method" taken or dropped,
    with a reason a line; each default of DESIGN 6.3 the story changes, with its reason; each question of research 8.1
    and each fork of research 9.3 and what-binds.md section 5 you settled; and each choice you made where the owner
    might have been asked, with the alternative and how to overrule it.

Your frame: the research's section 4.1 gives four frames (Frame 1, the kid skating the wreck of a city at war; Frame 2,
the collector's tomb-city as the smoothest ground left; Frame 3, the dark gods as lenders keeping a ledger; Frame 4,
seen from the empire's side). No late note gives the seats their frames. Your seat chooses: pick the frame you judge
strongest, one of the four or one of your own, and say which and why in two lines at the top. A frame that would turn
the stakes into a joke is played straight or replaced by the frame you judge strongest. Write no story another game of
this yard has spent.

Keep these, from the rows, the research and the stage:

- Write the story whole: one villain met early, a recurring cast, a reason for every fight.
- The skater skates. Every verb the player reads, the run and the look are skating's, in a grim dark far future played
  straight (LN258, B5.25-kind); the game is not a war story with a skater in it.
- The parties and their wants are the owner's (LN259 to LN262), read as roles through LN274: an empire's conscripts
  after the skater's loot, brutes who want to eat the skater, an ancient collector who wants the skater off ground he
  counts as his, and dark gods whose power always costs later. Add as many more parties as the game can carry (LN273),
  each with its own want and chase, each a well-understood trope drawn the game's own way (LN269); take none of the
  five tropes research 3.2 holds back.
- Nothing of Warhammer 40,000: its title, tagline, factions, characters, phrases, designs, marks or colours, under its
  names or others (LN266, LN274, research 4.3). No notice anywhere that a character is someone's copyright (LN268,
  LN270). No line or plan gives the setting's maker's possible objection as a reason (LN265).
- Nothing of the skating kind's founder's own: its names, parks, goal kinds, display, sounds or bail lines, and no
  real skater (research 4.3, founder section 7). Skating's common words research 4.4 marks free are free.
- The dark gods sell and do not hunt; their power is given first and always costs later; the big trick waives it as
  it lands (research finding 4, what-binds.md section 5 item 5). That is not beast's dare (a bet met) or Her Mark's
  Drunk; say how your story keeps it apart. No four gods with numbers and colours.
- The collector is not the King Below's King: say how he differs in who he is, what his ground is and what he does to
  an intruder, beyond "off my ground" (what-binds.md section 4). Not the founder's "Stay off my lawn!" either.
- "Booty": how far the pun goes is yours, held to WORDS.md (research 4.2, Q-grimdark-4).
- Tone: satire played straight. The joke sits on the parties' wants and on the dark gods' indifference; the war, the
  hunger, the falls and the price are played straight. Nothing real is mocked for what it is (B5.14-tone).
- No real person, company, product, mascot or brand, and none of their trade dress (B5.26-send-up); every name held to
  the belongs list.
- Every line a player will read is held to `docs/yard/harness/WORDS.md`: what that person would say aloud to the one
  in front of them, understood by someone who has seen only the game, in whole plain sentences. No line is written to
  carry a fact or name a thing for the plan: a fact the story needs is in a picture or comes out as it would in talk.
  The story's own talk, its period and its trade, stays in its people's mouths and in its names. A screen has a
  budget; a sentence has none. No page or step with one choice.
- Between acts: a closing scene, a full or near-full heal, an opening scene, a safe place, and no forced fight after
  a boss. An optional objective always pays. No clock: nothing counts down and no rule fires on an announced turn; a
  pursuit, a debt that comes due and a spin built to 720 all read without one.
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
- Codex started: pid 77070 at 2026-12-13T12:43:21Z, thread 01a26f6d-e1fb-7132-98f4-2b23ace754bf. The stream's first item is a config notice about a deprecated multi_agent flag in the machine's codex config, not from this command.
- Codex run ended on its own: exit 0 (marker carries pid 77070), 12:43:21Z to 12:54:05Z (644 s), one turn (turn.completed on thread 01a26f6d-e1fb-7132-98f4-2b23ace754bf), 54 commands, 2.01 M input tokens (1.86 M cached), 28.9 k output (8.5 k reasoning). Draft at lane docs/yard/only-skating/story/draft-codex.md: 367 lines, 10,574 words, two frame lines then sections 1-11 in the brief's order.
- Audit from the event stream: wrote only its own file (a heredoc, a heredoc append, two python edits of that file); lane git status -uall shows that one untracked file and nothing else. No listing or search of docs/yard/only-skating/story/ (mkdir -p of it once; its one repo-wide search excluded **/story/** by glob). No read of run/briefs, notes, judged, verdicts or results/T2. Spent stories read as headings and openings of the five synthesis/STORY files; no other draft of those games. Git read-only (status of its own file, twice). belongs.py check: first run printed one hit (founder-19, line 231), edited, then no output; final run exit 0 with no output; rerun here, exit 0, no output. Late notes read at start, at each write and before finishing. Web: curl to four public catalogue searches (a game store, an encyclopedia, a film store search, a book catalogue). No address or home path in the draft. Stream notices from the machine's codex config (deprecated multi_agent flag, hook-trust bypass), not from this command.
- Late notes re-read before finishing: LN257-LN274, no new row. No asks to gameplay. No follow-up turn sent; nothing judged.
- Report written: run/results/T2/r1/p0/draft-codex.md. Late notes at last read: LN257-LN274. Done.
