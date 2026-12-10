# HP: the Beast's map whole, a dressed screen, and your play read back to you (2026-12-10)

For the owner. You said: "take all of the iterations that I've done on both this and her mark and use that because
ultimately what I want to do is be able to one-shot these roguelikes." What a new game now gets that it did not:

- **A scene that plays as the run reaches a row of the map, whatever room is taken.** The Beast's call, its home scene
  and "Shut Out" are each set on their row. A save taken while one shows opens on it again.
- **A room with a prize and no fight**, the Beast's Stores: a trophy taken or left, at no cost in health.
- **The rest of the Beast's plan**: a fight is chosen as you walk in, so a follow-up only comes after its first piece;
  a piece never stands below its row; only a hard room you walk past comes back later.
- **A map's rules are checked on every game that has one**, over 500 runs of every act. Rules no run can meet now fail
  before anyone plays: a room with nothing that can stand in it, a scene on a row no run reaches.
- **A map's choices must matter**: the route the strong player plans has to beat a random one on Hard.
- **"That guy just kind of scales by itself" no longer depends on which cards were drawn.** Drive Home now reads the
  same at every seed: its partners are the pool's own cards.
- **A screen can be dressed loudly**, as the Beast's video: the host's face, "214 watching", a Route line, every page
  in a rounded window, lines said over the fight. The dress can never pass for a button, hide End Turn's words or
  cover the fight. A painted scene (an intro picture, an act's close) is measured as a scene.
- **When you say you played, your runs are read back to you** in plain words: how far each got, what you took and
  never took, what did most of your damage (Drive Home, 48%), the moves hidden from you, and where it departs from the
  targets. Each run is read on the build you played.
- **The story on each stop's page says who speaks every line.** Her Mark's 34 lines by "Someone" now say it, by the
  game's own words for the speaker or, where it has none, by where they first speak ("A voice").

Not yet for you: no screen draws a row's scene yet, so the Beast's own screen must; how many hard rooms a floor holds
cannot be set; and the strong player's route planner does not count a hard room left behind, so on the Beast the
"choices must matter" check can fail a map whose choices matter most. Each is below.

Branch `yard-hp-a`, with `yard-hp-b`, `yard-hp-c` and the trunk merged. The builders' reports are `harness-HP-a.md`,
`harness-HP-b.md` and `harness-HP-c.md`; the check's is `harness-HP-check.md`.

## The asks to the harness

Answered, each in the words its answer carries (the commands below write them):

- **beast T2-plan-settled** (7551f8f71, c17ed3eda, a5b6e6b6d): a scene by row, carried on the row's day event, shown
  until the next action and said once by the text game; a prize kind with no fight; Fight and Unknown dealt on entry
  with each piece's row and follow-ups; `content.map-made` fails rules no run can meet; how many hard rooms a floor
  marks is not declarable, and the hard rooms stand from row 7 or rows 4 and 5 get hard pieces.
- **beast T6-video-bar** (314e9016d, 2a04d8027): what a screen check reads is the shell's or declared to it, pure dress
  is the skin's; the shell gives the bar's face, dress items, Route line, the window and captions, and `screen.dress`
  holds them.
- **beast T6-scene-line** (8bcc2cda4, 787ffbbd4): a folder named scenes is read as scenes, held to the style's own
  least hues and the busiest accepted scene's figure band at its width; a scene with no reading fails.

Not answered, left open to the harness (filed while HP ran):

- **beast T3-caged**: a third way to be defeated, caged, through the event fold, the narration and the view, and a
  batch removal before one settle.
- **beast T3-zero-say**: a game stating its enemies are not defeated at zero, held until its module removes them.
- **beast T3-card-mech**: a card speaking to a module (`{ op: "mech", id, ev, n }` in the card slot).
- **beast T3-routes-shape**: what the routes measure needs of the Beast's module to read its three routes before A3.
- **delve T5-chassis-words-r6**: "its case is already closed" (the first game's word) and a held piece's intent quoted
  whole before "does nothing now".
- **delve T5-moves-first-turn**: on a fight's first turn the moves line marks no opener.
- **delve LN70-holder**: `content.one-ability-far-stronger-census` is not built. The balance read names the one ability
  in a person's runs (Drive Home, 48%); no check finds it before a person plays.
- **delve T3-lock-sandbox**: inside a sandbox the worker lock counts every core (12 where the machine gives 8).

## Built with no ask

- `content.map-made` and `content.route-gain` (HP-A), `screen.dress` (HP-B), `engine.promise-examples` and
  `engine.text-from-data` (HP-C), each a gate or band with its plants.
- The routes measure reads filler hand by hand, with a new verdict, pool-fed (HP-A 3).
- The balance read and the stop page's "Your play" (HP-C); a speaker named by the game's words or by where they first
  speak (HP-C).
- At the check: a scene or follow-up no run can meet fails the map check; the map key names a thing once; a one-relic
  prize says "Take it, or leave it"; a plant that planted nothing on the map fixture; a late note filed twice is one;
  `yard balance` prints the owner's words, the ids only with `--ids`; End Turn's words in clear ink are not read as
  said (`harness-HP-check.md`, defects 1 to 6).

## Not built

- **A row's scene on screen.** The core plays it, the text game says it and the players stop on it; the client
  template draws no row scene and no check holds that a game's screen does. The shell's `SceneWindow` draws a scene in
  the window; the Beast's T7 draws `observation.run.map.scenes` with it (LN21's line now says so).
- **How many hard rooms a floor marks.** Kinds are placed by weight: on my reading of the Beast's plan a floor held 0
  to 4 hard rooms, median 1, where the bible wants three. It needs a count in the rules (`MapRules.counts`) and a
  placement that meets it.
- **The route planner counting what a route walks past.** On a plan where each hard room walked past is one more enemy
  at the boss, the planned route won 48% of Hard runs and a random one 72%. `content.route-gain` reads that as a map
  whose choices do not matter.
- **The drawing of a passed hard room**: the arrow on the plan, the count in the top bar, the marks in Act 3's queue.
  The data is there (a passed stop's `been` and kind, the run's flags); the drawing is the client's.
- The prize's and an elite's relics are drawn by the template as buttons named TAKERELIC (older than HP).
- Of the asks above, the eight not answered.

## What each live game's lanes or client must change

Briefs are made at each launch, so a stage launched after the merge is told all of this. A running stage keeps the
brief it started with: the Beast's T3 round 2 and the second game's T5 round 6.

- **The Beast** (T3 running; T4, T5, T7 next):
  - T3 settles the run as rules (`MapRules`): the kinds, the scenes by row (`scenes`), the Stores room (`does:
    "prize"`), Fight and Unknown dealt on entry (`dealt: "entered"`), each piece's row (`caseRows`), The Third Chair
    after Two Chairs (`follows`). The hard rooms stand from row 7, or rows 4 and 5 get hard pieces: section 7.1's hard
    pieces are rows 6 and 7, and with hard rooms allowed from row 4 one map in twenty breaks (the note below). A1
    writes them; the worked example is `yard/games/stub-map/content/plan.ts`.
  - T4 meets two new gates: `content.map-made` (nothing to read until A1 writes the map) and
    `engine.promise-examples`: the plan's promises in `yard/games/beast/bible/plan.ts`, each named by a test.
  - T7: its client fills `DRESS` in its copy of `harness/scaffold/client/dress.tsx` (the worked example is
    `yard/games/stub-frame/client/index.tsx`), its skin gives the frame's inks, and it draws each row's scene in the
    window with `SceneWindow`. `screen.dress` holds the dress.
  - Before T7 the graphics lane records its scenes' readings (the note below). Then its kept Act 1 close fails at 1024
    wide (24.6% against 22.2%): calm it at 1024, or the owner accepts it and it is recorded as the game's own.
  - A6: `pnpm sim:route-gain --game beast --hard` writes what `content.route-gain` reads; see "Not built" on the
    planner.
- **The second game** (T5 running; T7 next):
  - Its routes result reads Drive Home as pool-fed at every seed, so `bold.spike-proved` fails at A3 until what it
    counts is something only some of the pool's cards give. `pnpm discover:routes --game delve` writes the result again
    (about five minutes at 2 workers); one written before HP is stale. LN71, filed on the trunk while HP ran, already
    sends its next mechanic round to change Drive Home's count; the measure reads the new count when it is run again.
  - T7 meets `screen.dress`; with no dress it reads only that its End Turn keeps its words.
  - Optional for its gameplay lane (C): the course's fires pass `about: { card, block }` to `emitMech`.
- **Her Mark**: nothing. Its text, trace and wiki are the same; its stop page names its speakers.

## The commands, on the trunk after the merge

From the trunk checkout's `yard/` folder, in order. Each is safe to run twice: the second run changes nothing.

1. `git fetch origin`, then `git merge --no-ff origin/yard-hp-a` (the second run says "Already up to date"). The yard
   skill's new row ("He says he played") comes with it.
2. `pnpm typecheck`. Every project is clean but `games/delve/client` and its test, which fail at the trunk too (its
   `table.tsx` still draws the course's op `follow`, which the second game's T4 round 3 took out); the second game's
   graphics lane mends it.
3. `pnpm yard ledger check`. It prints `ok`.
4. The answers:
   - `pnpm yard ask --game beast --answer T2-plan-settled --by harness --how "a scene by row (content MapRules.scenes, carried on the row's day event, shown until the next action, said once by the text game, a save resumes on it); a prize kind with no fight (StopDoes prize: gold, a relic taken or left, a card); Fight and Unknown dealt on entry with each piece's row and follow-ups (StopKindDef.dealt, MapRules.caseRows, follows); content.map-made fails rules no run can meet on 500 seeds; the whole plan declared in yard/games/stub-map/content/plan.ts; not declarable: how many hard rooms a floor marks; the hard rooms stand from row 7 or rows 4 and 5 get hard pieces (yard/notes/harness-HP.md; HP-A 7551f8f71 c17ed3eda; HP check a5b6e6b6d)"`
   - `pnpm yard ask --game beast --answer T6-video-bar --by harness --how "what a screen check reads is the shell's or declared to it, pure dress is the skin's: the shell gives the bar's face, dress items (a glyph, a number, a word, never a control) and progress line (BarDress), the window the stage and a scene stand in (Frame, SceneWindow), captions (Caption); the template's dress.tsx and viewsOf draw them; screen.dress fails a dress part that passes for a control, a dress word the count skips, a caption over the fight's parts, an end turn with no words (packages/shell/src/game.ts, ui/RunBar.tsx, ui/Frame.tsx, ui/Caption.tsx; harness/scaffold/client/dress.tsx; docs/yard/harness/X5-shell.md; HP-B 314e9016d 2a04d8027)"`
   - `pnpm yard ask --game beast --answer T6-scene-line --by harness --how "a folder named scenes is read as scenes and a screens folder brings the scenes beside it; each scene holds the picked style's own least hues (record.ts --style-scenes) and at most the busiest accepted scene's figure band at its width (record.ts --scenes; --carry-scenes carries the first game's intro and act pictures); a scene with no reading fails; art.screens reads them (tools/art/check rules.ts scenes, batch.ts; HP-B 8bcc2cda4 787ffbbd4)"`
5. The Beast's notes, each to the stage that does it:
   - `pnpm yard note --game beast --placed T3 "The map's hard rooms stand no lower than their pieces' own rows: section 7.1 puts the hard pieces at rows 6 and 7, so with Hard fights kept off rows 2 and 3 alone a hard room on row 4 or 5 holds no piece, one map in twenty breaks and content.map-made fails it at A1; settle the hard rooms from row 7 (spacing.from, counted from 0 at row 1: 6), or give rows 4 and 5 hard pieces of their own."`
   - `pnpm yard note --game beast --placed T7 "Before T7's gate, from the checkout's root, record the scenes' readings into docs/yard/beast/style/references.json: node yard/tools/art/check/record.ts --carry-scenes --into docs/yard/beast/style/references.json, then node yard/tools/art/check/record.ts --style-scenes art-runs/yard-beast/style/gloss/scenes --into docs/yard/beast/style/references.json --what \"the kept style gloss's own scenes\"; without them every scene composed beside the screens fails art.screens."`
   - `pnpm yard note --game beast --bind LN24-controls --held check:screen.dress --mark instruction --alone "the third game's dress, a made-up video site's" "The video dress never passes for a control, and the control that ends the turn keeps its plain words."`
6. `pnpm game --workers 2` (the first game), then `pnpm yard advance --game beast` and `pnpm yard advance --game delve`
   as usual. The next launches carry the new lines.
