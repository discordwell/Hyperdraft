# Brief: the encounter screen, read by eye (Codex, design v2)

You are designing one screen of a browser game: the encounter screen, where
the fights and the case happen. Write the design to one file,
`yard/notes/design-v2/ui-codex.md`, and photograph mock screens into
`art-runs/yard-noir/review/ui-v2/codex/`. Paths in this brief are relative to
the repository root, which is your working directory, unless written in full.

Other designers are producing separate designs for the same screen at the
same time. Yours must be independent of theirs, so do not read their files
(see section 6). A Claude session (the operator) runs you, keeps notes, and
reports what you chose. It does not edit your design.

## 1. The run you are part of

HYPERDRAFT YARD's first game is a film noir detective roguelike deckbuilder.
The owner has now seen the running game and said what is off. This run
designs the answer. It builds nothing: no file under `yard/packages`,
`docs/yard/noir/bible` or `docs/yard/noir/ui` changes. The maintainer reads
the result, rules, and only then is it built.

In one paragraph: Augie Sloane, an ex-cop in Harrow, 1931, works a case per
encounter. He has energy, draws a hand, and plays cards for their effects or
spends them for their symbols (boot, lens, lips, key, book) at the end of the
turn to fill the case: a row of steps. Enemies and the room (the Scene) show
intents for the coming enemy turn. Drinks give energy and run up a bill paid
on later turns. The rules are numbered in `docs/yard/noir/bible/01-mechanics.md`;
cite them by number. Where the owner's later words (BRIEF 5.3 and 5.4) or the
maintainer's rulings (`yard/notes/act1-rulings.md`) change a rule, they win
over the bible and the running code, which lag them in places: the text game
still prints a turn track with "Heat on turn 5" and "Drunk 0 (free to 2,
cap 4), Spend limit 2", which 5.3 and 5.4 retire.

## 2. What to read

Read first, and treat what is marked **(owner)** as binding:

- `docs/yard/BRIEF.md` sections 1.4 (the owner's design of the game:
  cracking the case, the wine cellar example, "enemies keep coming until the
  mystery is resolved", "every encounter can have its own mechanism"), 5,
  5.1, 5.2, 5.3 and above all 5.4 (2026-12-04: no timer; around turn five
  more or harder enemies show up; you can pass just by fighting; characters
  change position with what they are doing; a person mentioned is in the
  picture, moving slightly, not interactable; talk to the landlady and then
  the confrontation starts; the background may change; each case says
  whether its steps are in order or open together; "way too many words";
  intents as a symbol and a number; statuses under the character,
  fighting-game style, with a tooltip; "I want the combat to be visual").
  The owner called 5.4 spitballing: the sentences guide, the details are
  ours to get right, and where a sentence can be read two ways say so and
  choose.
- `yard/notes/act1-rulings.md`: the maintainer's rulings on Act 1 (the expert
  is the baseline; ordinary fights are a spread that can cost a lot and last
  a median of three turns; elites are the risk a strong player chooses;
  drinking's third design) and its table against Slay the Spire's measured
  fights. The owner uses Slay the Spire as "a good source of 'why did they do
  the things they did?'": when you borrow from it, say why it does what it
  does.
- `yard/README.md`, then `docs/yard/noir/bible/01-mechanics.md` (the rules)
  and `docs/yard/noir/bible/02-story.md` (the story, the cast, the places).

See the game as it is:

- The screenshots in `yard/packages/client/shots/skin-b/`:
  `B-encounter-1440x900.png`, `B-encounter-big-sal-1440x900.png`,
  `B-encounter-boss-1440x900.png`, `B-encounter-rain-1440x900.png`,
  `B-encounter-crowded-1440x900.png`. Each has a `-1024x768.png` twin in the
  same folder. `yard/packages/client/e2e/screens.spec.ts` and `skins.spec.ts`
  say which game state each one shows.
- The Act 1 content in `yard/packages/content-noir/src/act1` (enemies,
  elites, the boss, the spine, the cases, the wine cellar, leads).
- The text game. From `yard/`, `pnpm play` starts a whole run on Regular,
  seed 1. It reads one command per line from stdin, so piped input works:
  `printf '1\n5\n' | pnpm -s play`. Options: `--seed N`, `--hard`,
  `--example wine-cellar`, and `--json` (one JSON line per state with the
  narration, the observation and the numbered actions). It runs inside your
  sandbox. Play at least one whole encounter before you design.
- The client that took the screenshots: `yard/packages/client/src` (the
  encounter screen is under `src/encounter/`, the stage under `src/stage/`,
  the theme under `src/shared/theme/`; `skin-b.ts` holds every colour). You
  may read all of it. Its README says how it is laid out.
- The finished art in `art-runs/yard-noir/final/B/`. `manifest.json` lists
  every picture and the stage geometry (feet line, detective and enemy x
  positions). Characters have idle, attack and hit poses
  (`char.<name>.<pose>.webp`); the detective has eight
  (`char.augie.{idle,boot,lens,lips,key,book,drink,hurt}.webp`); sixteen
  people have portraits only (`bust.<name>.webp`). Backgrounds are
  `bg.case.<case>.webp`; card art `card.<card>.webp`; relics `relic.*`.

If you run the simulator to probe an idea, use `--workers 4` at most and the
dev seeds (`--seeds dev`, the default), and know that today's simulated players stall on an empty board,
so read damage by source.

## 3. The owner's words (BRIEF 5.4, 2026-12-04, quoted in full)

**(owner)**, looking at the running game ("I'm mostly spitballing here. What
I'm going to try to do is point out the things that I'm seeing that seem off
from a game design perspective."):

> Okay I can tell you right now: I don't want a timer. You gain nothing by
> continuing to fight enemies but the hard enemies, we don't need to make it
> explicit. Maybe around turn 5, more or harder enemies show up. If you beat
> them you don't get anything extra but you can pass just by fighting.

> unfortunately the characters will need to change their positions relative
> to what they're doing. If someone's mentioned in the background, like the
> maid or the landlady, they should have slight animation, well, while still
> being clear that they're in the they're not interactable with. Like with
> the first scenario, where you have it where they initially talk to the
> landlady, it might make sense to simply start the confrontation afterwards
> so you don't have to. You go to the landlady and you're in a fight and you
> have to sweet-talk her. So it does. It's a game. It doesn't have to be
> like, "realism comes second, balance and design come first," but it should
> still make sense. often this might mean changing the background.

> I don't think a hard 5-turn clock is the correct approach necessarily.
> When I said average turns, I was just going from memory because, if you
> can, in order for there to be a meaningful risk of chip damage, you kind of
> have to spend a few turns engaged. And there's a good chance that you just
> don't draw the block you need when you need it or something happens. and we
> don't. I'm just using Slay the Spire as this is a product that somebody has
> made that does sort of the generic roguelike deck builder to a very
> polished sheen. It's a good source of "why did they do the things they
> did?"

> For each case you have to decide also whether the actions need to be done
> concurrently or they can be done in parallel.

> Oh yeah there are way too many words. Damage can be indicated by a symbol
> and then you can show if they're going to inflict a debuff. No, Slay the
> Spire, they don't tell you exactly what it is. I'm fine with, if it's not a
> super complicated thing, showing what the debuff will do, and then if you
> hover over it you get a tooltip.

> It has, say, if they're shooting at you, shooting 2 bullets at you. It'd be
> like a bullet symbol and then 2x10 or maybe an arrow to indicate piercing
> damage. Probably bullets, probably just a bullet and fist symbol, maybe a
> knife. We can have different symbols to represent what they're doing and we
> can decide whether to make them unified or significant later. And then the
> symbol that shows the status condition that they're going to inflict.
> Status conditions are something where you have it under your... I just want
> to do it Street Fighter style, where you have your status conditions under
> your character. Mostly they decay by one per turn so it shows how long the
> status lasts or the amount of it. Then you can hover over and it gives a
> slight tooltip.

> But again, too many words. I want the combat to be visual. I don't want to
> read a bunch of language if I don't have to.

The maintainer's reading of these follows them in BRIEF 5.4 ("What follows
from them").

## 4. Your task (key: codex)

Your design is for the encounter screen only (the run screens are fine for
now). It must answer the owner: "there are way too many words ... I want the
combat to be visual. I don't want to read a bunch of language if I don't
have to." Count the words on today's encounter screen first (every text node
outside the cards' own rules text, in the five screenshots or from the built
client at
/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/packages/client),
and give your design's count for the same five moments. Everything a
sentence said today must still be reachable: say where each one went (a
symbol, a number, a tooltip, the log, or gone and why). The screen may not
lie: a number shown is the number that will happen.

Deliver: (1)
/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/notes/design-v2/ui-codex.md:
the design, decision by decision, with the reason for each and what today's
element it replaces; the full list of symbols with a one-line drawing brief
each (they will be drawn in code in the game's pulp cover style, flat shapes
with a dark offset, colours from
/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/packages/client/src/shared/theme/skin-b.ts);
the tooltip text for each; what the rules engine must tell the screen that it
does not tell it today; how it reads at 1024 by 768 and for a player who
cannot hover (touch, keyboard). (2) Mock screens as static HTML and SVG that
you write and photograph with Playwright at 1440 by 900 (Playwright is
installed in
/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/yard/packages/client),
using the real finished art by file path, into
/Users/discordwell/.paradev/worktrees/HYPERDRAFT/big-fluffy-claude-going-64a80661/art-runs/yard-noir/review/ui-v2/codex/:
a first ordinary case on turn 1; an elite mid-fight with three enemies,
statuses on both sides and a multi-hit intent; a case with a bystander in
the picture and someone about to arrive; the same moment as today's
B-encounter-1440x900.png for a side by side. Look at your own screenshots and
fix what reads badly before you finish. Measure the share of saturated pixels
by hue in your mocks' interface parts and keep the palette the skin's: not
orange and black.

Write plainly. A design is a set of decisions with reasons, each one checked
against a real case, not a survey of options.

## 5. How to photograph your mocks

Playwright cannot start a browser inside your sandbox: the operator tested
Chromium, Firefox and WebKit under it, and all three die (Chromium with
"bootstrap_check_in ... Permission denied"). So the operator runs a small
service outside the sandbox, `yard/notes/design-v2/codex/shoot-service.mjs`,
which uses the client's Playwright and Chromium for you. You may read it.

1. Write your mock as an `.html` file (inline SVG and CSS as you like) under
   `art-runs/yard-noir/review/ui-v2/codex/` (finals) or
   `yard/notes/design-v2/codex/scratch/` (experiments).
2. Write a request file `yard/notes/design-v2/codex/shoot/<name>.json`:

   ```json
   { "html": "art-runs/yard-noir/review/ui-v2/codex/turn1.html",
     "out": "art-runs/yard-noir/review/ui-v2/codex/turn1-1440x900.png",
     "width": 1440, "height": 900, "waitMs": 400, "text": true }
   ```

3. Within a few seconds the service writes
   `yard/notes/design-v2/codex/shoot/<name>.result.json` (`ok`, `error`,
   `consoleErrors`, `failedRequests`) and moves the request to `shoot/done/`.
   Poll for the result file (`sleep 1` in a loop is fine), check
   `failedRequests` for art that did not load, then look at the PNG with your
   image viewing tool.
4. With `"text": true` it also writes `<out>.text.json`: every visible text
   node with its box, its word count, the nearest `data-region` attribute
   and whether it sits inside an element marked `data-rules`. Mark the cards'
   own rules text with `data-rules` and each screen region with
   `data-region="..."`, and your word count is mechanical.

The service only renders HTML from those two folders and only writes there.
It blocks every request that is not a local file, so nothing loads from the
network: no Google Fonts, no CDN. Load fonts from the client's local copies
with `@font-face` and a `file://` URL:

- League Gothic:
  `yard/node_modules/.pnpm/@fontsource+league-gothic@5.3.0/node_modules/@fontsource/league-gothic/files/league-gothic-latin-400-normal.woff2`
- Courier Prime:
  `yard/node_modules/.pnpm/@fontsource+courier-prime@5.3.0/node_modules/@fontsource/courier-prime/files/courier-prime-latin-{400,700}-normal.woff2`
- Source Serif 4:
  `yard/node_modules/.pnpm/@fontsource+source-serif-4@5.3.1/node_modules/@fontsource/source-serif-4/files/`
  (pick the weights you need)

`skin-a.ts` says which family the skin uses for what; skin B inherits it.
Art loads by relative path from your HTML (from
`art-runs/yard-noir/review/ui-v2/codex/`, the finished art is at
`../../../final/B/`) or by an absolute `file://` path. Python 3 with Pillow 12
and NumPy, and ImageMagick (`magick`), are available for the colour
measurement and for any side-by-side composite.

If the service stops answering (no result file after 30 seconds), say so in
your final reply and carry on with the design file; do not try to start it
yourself.

## 6. Rules of this run

- Write only `yard/notes/design-v2/ui-codex.md`, your mock HTML, SVG and
  PNG files (and any composite) under
  `art-runs/yard-noir/review/ui-v2/codex/`, request files under
  `yard/notes/design-v2/codex/shoot/`, and throwaway files under
  `yard/notes/design-v2/codex/scratch/`. Edit no other file.
- Other agents are writing other files in `yard/notes/design-v2/` and
  `art-runs/yard-noir/review/ui-v2/` right now. Do not open, list or search
  any file there other than this brief, your own output, `codex/shoot/`,
  `codex/scratch/` and `codex/shoot-service.mjs`. Exclude both folders from
  any recursive search (`rg --glob '!yard/notes/design-v2/**' --glob
  '!art-runs/yard-noir/review/ui-v2/**'`).
- Run no git command that changes anything: no add, commit, stash, reset,
  checkout, clean or rebase. Install nothing. Generate no images: the mocks
  use the finished art and symbols you draw in SVG.
- Touch nothing outside this repository's working directory.
- You have 90 minutes of wall-clock time, after which the run is stopped.
  Have a complete first pass of every part of `ui-codex.md` written by about
  the 40-minute mark and all four mocks photographed by about the 65-minute
  mark, then look at them, fix what reads badly, and deepen. A file that
  stops mid-section is the worst outcome.
- Write the document in plain English: short declarative sentences, tables
  where a table fits, no filler.
- When you finish, reply with: your decisions in one line each; today's word
  count and yours for each of the five moments; the list of mock files; the
  hue measurement; and anything you consider thin or missing.
