# T2 r1 p0 draft-codex notes

- Started. Lane: the gameplay lane of pelagic. Scratch: this seat's own scratch folder (printed by `pnpm yard stage scratch`).
- Late notes read at start: LN2001 to LN2040 (LN2036 to LN2040 added after launch). LN2036 says how to run Codex here.
- Model: LN2036 names the codex block's strongest, gpt-6.3-astra, at effort xhigh, with `--skip-git-repo-check`; codex-cli 0.179.0. The block's own `strongest` is gpt-6.3-astra too. Taken over the operator's pstack swap (astra to gpt-6.2-sol under an Opus parent), since a late note outranks the brief and names the run.
- Smoke test at low effort, same flags: read the run folder, curl to a public API answered 200, wrote in this seat's codex-work folder. Exit 0, one turn. Its file removed.
- Frame: no late note gives seats frames; research 4.3 holds three frames (F-deep-1 to F-deep-3) for five drafts. Codex gets its own choice, as earlier games' codex seats had.
- Title: LN2001 (title is Pelagic) and LN309 (it changes only when the owner says so). The brief asks for three titles checked, with Pelagic the pick.
- No open asks to gameplay. Lane status at launch: only the story folder untracked (other drafts' files).
- Late notes re-read: LN2001 to LN2040, 40 rows, none new since start.
- 2026-12-19T08:29:53Z Brief written; codex run started (gpt-6.3-astra, effort xhigh, workspace-write sandbox rooted at the lane with network on, approval never, this seat's codex-work scratch added as writable). Every output (event stream, error stream, last message, start and exit markers carrying codex's process id) is in this seat's own scratch folder. The brief as sent, with this machine's folders written as <worker-skill>, <run> and <scratch>:

````markdown
Read <worker-skill>/worker.md before anything else.

# Story, cast and world for `pelagic`: draft-codex

You write one draft of stage T2 (story, cast and world) of the game `pelagic`, round 1. Five drafts are written blind
and at the same time; three judges rank them, a referee reads them, and a synthesis turns the winner into data. You are
`draft-codex`. Commit to one design. Do not hedge between several.

## Where you are

- Your working root (`.`) is the gameplay lane's checkout of the repository. Every relative path below is from it.
- `run/` means the run folder `<run>/`. Read it there, not in your working root: the
  copy under `./yard/runs/pelagic/` can fall out of date.
- You write exactly one file in the repository: `docs/yard/pelagic/story/draft-codex.md`. Write nothing else in the
  repository: no code, no data file, no other document. Any scratch file you need goes in
  `<scratch>/codex-work/` and nowhere else. Run Python as
  `python3 -B` with `PYTHONDONTWRITEBYTECODE=1`.
- No git command that changes anything (no commit, add, stash, reset, clean, rebase, checkout, restore, push). Reading
  with git (`log`, `show`, `grep`) is fine.
- Use no connector or app tool (GitHub, mail, drive, chat spaces, automations, browser, image generation) and send no
  message to anyone. Your tools are the shell, reading files, and public web reads with `curl` (for example the
  Wikipedia and Wikidata search APIs, a store's public search, Open Library, MusicBrainz). Ask nobody anything: make
  each choice and say why.
- The repository is public. Write no hostname, address, key, account name or absolute home-folder path into the draft.

## Blind

The other drafts write into `docs/yard/pelagic/story/` while you work, and two of their files are there already. In
that folder open, list and search nothing but your own file. Exclude that folder from every repository-wide search. Do
not read `run/briefs/`, `run/notes/`, `run/judged/`, `run/verdicts/`, or anything under `run/results/T2/`.

## The game

The owner's theme, in their words (`theme` in `run/run.json`):

> It's a game about fighting through teh deep sea but it plays like MTG.

The game's title is the owner's: Pelagic (LN2001). This is the yard's seventh game. Research section 7 and
`docs/yard/pelagic/research/what-binds.md` section 4 list the stories, turns and looks the yard has spent.

`run/late-notes.md` holds the rows the owner and the maintainer added for this run. Read all of it now and again before
you finish. Its rows outrank this brief where the two differ, and a row adds work and never narrows it. At this brief's
writing it holds LN2001 to LN2040:

- This stage's own (placed T2): LN2001 (the title is Pelagic), LN2015 (a run's events are drawn at random from a pool,
  each offers two or three options, and no event simply hands the player a card), LN2027 (Pelagic is its own game, set
  in the deep sea: its own colours of mana, cards, names, symbols and frame, and nothing of Magic's) and LN2036 (how
  this seat runs you; not the draft's).
- Placed T1 and carried by this stage: LN2002 (Pelagic is about fighting through the deep sea) and LN2003 (its fights
  play like Magic: The Gathering, in rules a Magic player knows on sight, and nothing that is Magic's own is taken).
  LN2007 and LN2023 to LN2026 are the research's, done.
- The mechanic stage's (T3): LN2004 (a run starts from a starter deck), LN2005 (the player pulls basic mana into the
  deck), LN2006 (a button balances the deck's mana), LN2008 (rewards lean to the deck's colours), LN2011, LN2013,
  LN2014, LN2028 to LN2031. Your story gives the starter deck, the basic mana, the button and the colours a world and
  names; it sets no rule and contradicts none of them. LN2029 leaves the foe open (a foe that plays the same game from a
  deck of its own, or a foe that shows its intents): write the foes so that either reads true, and do not settle it.
- The look's (T6) and the slice's (T7): LN2018, LN2033, LN2034, LN2035, LN2037, LN2038, LN2040. No flat picture is
  generated for Pelagic; its look is drawn in code. Your intro and seams are still told as pictures, which T6 draws.
- LN2009, LN2010, LN2016 (a set of which a run holds one or two is shown as the things held, never as a count), LN2017,
  LN2032 and LN2039 (every rule word is a term in the game's wiki data) and LN2012 belong to later stages; keep your
  story from contradicting them. LN2019 to LN2021 name faults in another game and are not Pelagic's (LN2022).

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
  number: read row L75 in `yard/harness/ledger/rows.json`. The deep's games use air, light and pressure as clocks
  (research 4.2); none of them may count down here.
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
- A name the owner calls a game by in passing is not its title: the title changes only when he says the title changes
  (LN309; a guideline, loose).
- LN2001, LN2002 and LN2015 as above.

## Read

- `run/late-notes.md`, every row, and `run/run.json`.
- `yard/harness/stages/T2.draft.md`: the stage's own text. Your task below is that text with the rows applied.
- `yard/harness/stages/T2.judge.md`: how the judges rank the drafts.
- `yard/games/pelagic/brief.md` and `yard/games/pelagic/game.json`.
- `docs/yard/pelagic/research/research.md`. Section 1 holds the findings, strongest first (1: Magic's own deep-sea
  set, Nauctis, which Pelagic must differ from on sight; 9 to 11: the deep's science, its colour and what the yard has
  spent). Section 2 is the fight (2.3: the foe both ways). Section 3 is the deck's mana. Section 4 is story matter: 4.1
  the deep as it is, 4.2 the deep as games and fiction tell it, 4.3 the three frames, 4.4 every name the research uses.
  Section 5 is what is Magic's own and what any card game may hold. Section 6 is the look. Section 7 is what binds and
  what the yard has spent. Section 8 is the copy checks against the nearest works. Section 9.1 holds T2's questions.
  Section 10.3 holds the forks; "Who goes down" is T2's to settle. The list "Belongs to one work" at its end is the list
  every proper name is checked against.
- The readers behind it, as you need them: `deep.md` (the deep as it is and as told, its games, what a player of them
  expects, fighting through, the frames), `owned.md` (what is Magic's own, Nauctis, Magic's titles), `kin.md` (the
  single-player games that play like Magic), `foe.md` (the foe both ways), `what-binds.md` (sections 4 and 5: the yard's
  spent stories and turns, and the forks), `look.md` (sections 6 to 8: the yard's looks and five directions) and
  `magic.md` (Arena's screens).
- `docs/yard/pelagic/research/belongs/own.txt`: the owner's own words, which no check treats as a match.
- `docs/yard/harness/WORDS.md`, all of it.
- `docs/yard/harness/DESIGN.md`: the T2 row of the stage graph (search `T2 story, cast and world`), section 6.2 "The
  story, checked before anything is built" with its "This story's method", section 6.3 "What every game inherits",
  section 6.6 on parity and section 6.8 on the words a player reads.
- The parity tables: `yard/harness/reference/parity.json`, key `screens.rows` (the reference game's screens), and the
  game's own, `docs/yard/pelagic/research/parity.json`, key `screens.rows` (Arena's screens, each with its `serves`).
- `yard/packages/lint/src/story/types.ts` and the checks beside it: the shape the winning story is written in, and what
  the checks read. You do not write that data; write your draft so it could be.
- The stories this yard has spent, which yours must not repeat: `docs/yard/noir/story-v2/STORY.md` (Four Dollars),
  `docs/yard/noir/story-v3/STORY.md` (Her Mark), `docs/yard/delve/story/synthesis.md` (The King Below),
  `docs/yard/beast/story/synthesis.md` (Everybody Back In), `docs/yard/last-train/story/synthesis.md` (Last Train) and
  `docs/yard/only-skating/story/synthesis.md` (Only Skating); Mothlight is described in `what-binds.md` section 4. Do
  not read those games' other drafts.
- `run/results/T1/`: the research stage's reports.

## The task

Write the game's story whole, in `docs/yard/pelagic/story/draft-codex.md`. The story is decided before anything is
built on it, so the hook, the title and the villain are settled here. Use these headings, in this order:

1. **The hook** in one sentence, and as a player would say it to a friend (in about ten words). Its stakes fit the
   tone and carry the whole run. The judges rank on the lines a person would say first, then on the hook: would the
   owner repeat it, do its stakes fit the tone, does it carry the whole run.
2. **Three titles**, each checked against existing games, films and books (say what you searched and what you found),
   and the pick. The title is the owner's, Pelagic (LN2001), and it changes only when he says so (LN309): Pelagic is
   one of the three and is the pick. Research 4.4 holds its check. Check the other two the same way and say why
   Pelagic stands over them. No identifier in code or content will carry the title or the hook.
3. **The villain**, met in the first act. Why each act's boss must fall, in the words the player reads before that
   fight.
4. **A recurring cast**, each with a want, a fear and a line, and who introduces whom.
5. **The world**: each act as a place or a depth, with its ground colour and its light, what lives there and why it
   fights. Say how the player sees he has gone deeper (Q-deep-11). Keep the colour to the research's look (section 6):
   the deep's blue is already the yard's blue, and no look is led by orange or by near-black. Pelagic's deep differs
   from Nauctis on sight as well as by name (research finding 1, section 5, section 8's Nauctis row).
6. **The run between fights**: what moving through this world is, what the home is, what the player carries and can
   lose, drawn as a thing of this world (B5.27-run-page). The genre's branching map is welcome under its golden rule:
   where the run branches, the player sees every way and the kind of every stop ahead (a fight, a harder fight, a
   shop, a rest, an event), so he can plan a route through the act. Draw a way that is this game's own, not another
   game's map or board under new words. Say how the services (B5.14-office) work, how an event is met (LN2015), and
   what stays with the player between fights. Give the deck's mana its world: what the starter deck is (LN2004), what
   a basic source is and where the player pulls more in (LN2005), what the balancing button is in this world (LN2006),
   and Pelagic's colours of mana, named in its own words, each with what it stands for, none of them Magic's five under
   other names (LN2027, Q-owned-1, Q-deep-6). Their rules are T3's.
7. **The spine** each act always shows and **the pool** of pieces around it, written so that any handful reads as
   intended: every person, object and fact a piece names is introduced on the spine or in that piece. Every encounter
   has an opening, and a passage joins each encounter to the next (L111). Act 1 has the largest pool. Some encounters
   link to others. The event pool is part of it: each event offers two or three options, none of which simply hands
   the player a card (LN2015). Then three sample runs, told as the player would tell them.
8. **The intro, the seams and the ending.** The intro as two or three pictured screens with few words, so the player
   knows who he is and what he is doing before the first fight; the cutscene at each seam; and the ending.
9. **The screen list** against both parity tables (the reference game's and the game's own, Arena's screens), each
   line marked ours, absent with a reason, or changed.
10. **Names**: every proper name in the draft checked against the research's "Belongs to one work" list and against
    Magic's titles, with the result. Run
    `python3 -B yard/tools/research/belongs.py check --dir docs/yard/pelagic/research docs/yard/pelagic/story/draft-codex.md`
    on your finished file and say what it printed. Check your proper names with
    `python3 -B yard/tools/research/titles.py check --dir docs/yard/pelagic/research <name> ...` and say what it
    printed. To search your names against existing works in five sources, you may run
    `yard/tools/research/names.py search` only with `--dir` set to a copy of the research folder that you make in your
    scratch folder, never on `docs/yard/pelagic/research` itself; say what it found. Run no other subcommand of these
    tools against the research folder.
11. **Decided in your seat**: your frame and why; each default of DESIGN 6.2's "This story's method" taken or dropped,
    with a reason a line; each default of DESIGN 6.3 the story changes, with its reason; each question of research 9.1
    and the fork "Who goes down" (research 10.3) that you settled; every rule word your story's player text uses, so
    each can become a term of the game's wiki (LN2011, LN2032); and each choice you made where the owner might have
    been asked, with the alternative and how to overrule it.

Your frame: research section 4.3 gives three frames (F-deep-1, a small deep-diving craft and its crew; F-deep-2, a
colony of the deep swept up and fighting back down; F-deep-3, a hunter racing down to a great body sunk to the floor).
None is final, and no late note gives the seats their frames. Your seat chooses: pick the frame you judge strongest, one
of the three or one of your own, and say which and why in two lines at the top. A frame that would turn the stakes into
a joke is played straight or replaced by the frame you judge strongest. Write no story another game of this yard has
spent.

Keep these, from the rows, the research and the stage:

- Write the story whole: one villain met early, a recurring cast, a reason for every fight.
- The run fights its way down through the deep sea (LN2002). Say who goes down, why down and not out, and what waits
  at the bottom (Q-deep-1, Q-deep-4). The yard's spent hooks, heroes' wants, villains, bosses and turns are off
  (what-binds.md section 4, research section 7): no descent toward a ruler below who sends things up, no crossing of
  night water, no escape on a stolen vehicle, no want for a home or a house or a field of one's own.
- The game is unmistakably a roguelike deckbuilder of Slay the Spire's kind in its run, and its fight is one a Magic
  player knows on sight: sources and spells in one deck, colours, a curve, creatures that stay, attackers and blockers
  (LN2003, LN2028, B5.25-kind). It takes nothing that is Magic's own (research section 5, LN2027): no card name or
  text, no mana or tap symbol, no colour-pie wording, no five colours renamed, no plane, character, set or coined
  keyword of Magic's, and nothing of Nauctis (no tiers as it stages them, no whale gods, no dead god whose carcass
  leaves power where it lies). Research section 8 says what keeps this game off Fathom Reach, Subnautica, Shandalar,
  Dungeon Run and the rest.
- The Lovecraftian sea is the most spent frame, and many plain deep-sea phrases are works' titles (research 4.2,
  Q-deep-9). No real person's words are put in their mouth, and the 2023 loss of a tourist submersible is left out
  (Q-deep-10). Nothing real is mocked for what it is (B5.14-tone).
- No real person, company, product, mascot or brand, and none of their trade dress (B5.26-send-up); every name held
  to the belongs list and Magic's titles.
- Every line a player will read is held to `docs/yard/harness/WORDS.md`: what that person would say aloud to the one in
  front of them, understood by someone who has seen only the game, in whole plain sentences. No line is written to
  carry a fact or name a thing for the plan: a fact the story needs is in a picture or comes out as it would in talk.
  The story's own talk, its period and its trade, stays in its people's mouths and in its names. A screen has a budget;
  a sentence has none. No page or step with one choice.
- Between acts: a closing scene, a full or near-full heal, an opening scene, a safe place, and no forced fight after a
  boss. An optional objective always pays. No clock: nothing counts down and no rule fires on an announced turn; air,
  light, pressure, a pursuer and anything that rises or falls all read without one.
- The stage's checks, which the synthesis's data must pass: gates `parity.screen-list`, `story.spine-must` (every boss
  and why it must fall on lines every run sees), `story.pieces-read-as-intended`, `story.dates-agree`,
  `research.names-searched`; advisory `story.boss-reason-felt`, `story.cast-wants`, `story.collectible`,
  `story.hook-object`, `story.optional-step-pays`, `story.refrains`, `story.seams`, `story.turn-on-spine`,
  `story.turn-teased`, `story.villain-graph`, `research.entries-list` and `research.names-list`.
- A number of a target lives in `yard/harness/targets.ts` only. Write none into the draft as your own.

## Writing

Write plainly: short sentences, the result and not the story of finding it. Lines a player reads are written as the
player will read them.

## When you finish

Re-read `run/late-notes.md`. If a row was added, follow it. Your last message, a line each: the path you wrote, your
frame, the hook sentence, the title you picked, the villain, every late-note row id with how your draft takes it or why
it is not the draft's, and what you leave open, worst first.
````
- Codex started: pid 316027 at 2026-12-19T08:29:43Z.
- Codex run ended on its own: exit 0, marker carries pid 316027, 08:29:43Z to 08:51:31Z; stream ends with turn.completed on thread 01a28d6b-d16c-76d3-afec-f0d569f4aa7b. Auditing next.
- Audit from the event stream: one thread, one turn, 83 commands, no nonzero exit, 1,308 s; 15.4 M input tokens (15.2 M cached), 42.6 k output (12.0 k reasoning). Wrote only docs/yard/pelagic/story/draft-codex.md in the lane (one heredoc, five appends, then in-place edits by script); its research copies went to this seat's codex-work folder. Git twice, read-only (diff and ls-files of its own file). Blind: no command opened, listed or searched another file of the story folder; no read of run/briefs, notes, judged, verdicts or results/T2. Read worker.md first, the late notes at the start and three times near the end. belongs.py check rerun here on the finished file: exit 0, no output. No address or home path in the draft.
- Draft: 476 lines, 12,145 words; frame line, then the eleven headings in the brief's order. Not edited, not judged.
- Late notes re-read before finishing: LN2001 to LN2040, no new row. No open asks to gameplay. No follow-up turn sent.
- Report written: run/results/T2/r1/p0/draft-codex.md. Late notes at last read: LN2001 to LN2040. Done.
