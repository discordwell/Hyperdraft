# What these tests keep

One line for every real bug, ruling of the owner and promise that has a test here, with the file that shows it
(`docs/yard/TESTS.md`, step 1). How a page is played by hand, finger and key is in `packages/shell/test/KEEP.md`.
Rulings carry their number in `docs/yard/BRIEF.md`. A test that shows none of these lines is not worth its time.

## The shell's stage and drawing (`packages/shell`)

The fight on the stage (`test/stage/`)
- Ruling 5.4: a blow reaches the one it hits, on the frame its number shows, from every place in the row, at Fast too (2026-12-03): `stage.test.ts`
- One who strikes past others goes before them and comes home behind them, not through them (a stranger's film, 2026-12-23): `stage.test.ts`
- Ruling 5.16: a figure idles, reacts when it is struck and moves as it strikes; with motion off nothing moves: `stage.test.ts`
- Ruling 5.99: a card's own move goes to the one it strikes, is there as the blow lands and is home before the page rests: `acts.test.ts`
- Ruling 5.13: a new size of the window is no restaging: `relayout.test.ts`
- One on his way to a place of another size comes to it on the way (filmed 2026-12-24, he was a third of his size from the first frame): `relayout.test.ts`
- Nobody jumps from one frame to the next, stands mid-move after a replay or a skip, or is drawn past the stage's edge
  (2026-12-03, a skip left figures mid-move; 2026-12-09, a foe's blows knocked the hero out of the window): `stage.test.ts`
- The page rests only once everybody stands in his place with his plate and intent (2026-12-10, a foe stood bare; 2026-12-22, one frame longer than the walk; 2026-12-24, one who climbed before a frame was drawn never had his plate): `rest.test.ts`
- Who comes, comes in from his side, once, and stands where the game's drawing brings him (2026-12-08, the hero appeared with no entry; 2026-12-23, everybody walked in again on CONTINUE, and a run's first foes came in behind the introduction; 2026-12-24, a foe taken away and asked for again was gone for good): `comes.test.ts`
- One who comes in as somebody who stood there is one figure, not two (2026-12-22): `comes.test.ts`
- A foe goes down with the blow that fells him, and the page turns only once he has gone (2026-12-09, a fight won swapped to its reward on a foe still falling; 2026-12-23, he stood 450 ms with nothing left): `falls.test.ts`
- Whoever falls lies on the ground he stood on, clear of the others and in the picture (2026-12-23 and 24): `falls.test.ts`
- One who rides on another goes wherever that one goes, and climbs there, never appears there (2026-12-21): `train.test.ts`
- The light of the stage is no flicker in a row of blows, three times a second at the most (2026-12-24): `glow.test.ts`
- A card played is seen from the hand to its pile, and its blow lands as it gets there (2026-12-23); one drawn comes from its pile (2026-12-08, twice: with no flight on a slow machine): `cards.test.ts`
- A hand put away goes card by card, each from where it stood, and a turn taken back shows one hand go and the other come (filmed, 2026-12-23): `cards.test.ts`
- A number stands by the one it is about and says what was taken: no "-0", none over the player for a foe (2026-12-21, 23 and 24): `numbers.test.ts`
- What one figure takes from another flies to where he stands, not to his empty place (filmed, 2026-12-24): `numbers.test.ts`
- What a replay shows ends on what the engine says, at every speed, by a press, a skip and with motion off: `timeline.test.ts`
- A pause that waits for the page's own control is as long at Fast as at Normal (Last Train's lead, 2026-12-23): `timeline.test.ts`
- The last blow of a fight is seen before the page turns, with motion off too (2026-12-11): `timeline.test.ts`
- Every attack is told its own blows (2026-12-24, a foe that throws and then steps in): `timeline.test.ts`
- A browser that gives no graphics, or takes them away, has the scene's still pictures (2026-12-22): `no-graphics.test.ts`
- A figure and a place whose picture the line refused stand as their stand-in until it comes, and it is asked for again (2026-12-23): `line-down.test.ts`
- A stage stands with each figure's idle and waits for no pose and no blow (2026-12-24); a title's canvas comes behind its pictures (2026-12-24): `stands.test.ts`
- One picture a frame, however many ask (2026-12-22, a press drew 37): `frame-end.test.ts`

The stage in 3D (`test/cinema/`)
- The page does not stand still for the graphics card: one renderer for all fights, every shader asked for before the first picture, what has not been seen drawn once beforehand (all measured 2026-12-23): `easel.test.ts`
- A figure that moves by itself lands on the one it strikes, is never dropped home and never drawn nowhere (2026-12-23): `mover.test.ts`
- A body out of a file has its feet on the floor, standing, walking, struck, striking and fallen (2026-12-23 and 24): `body.test.ts`
- A shape that several figures share stays until the last of them goes: `easel.test.ts`
- The small pictures of figures come from one renderer (2026-12-23, 19 s of standing still) and outlive its graphics: `still.test.ts`
- A stage in 3D that will not come gives way to the one in 2D, and the cast's small pictures wait for the story (2026-12-24): `later-stage.test.tsx`
- A game's own stage that draws flat is kept where there is no WebGL (2026-12-22): `later-stage.test.tsx`

Pictures (`test/`)
- A picture that did not come is asked for again until it has (2026-12-23, the owner's line): `art-again.test.ts`
- A painting on its way stands in its own small copy, never in an older drawing (ruling 5.144; 2026-12-23): `art-small.test.tsx`
- A picture is sent no larger than it is drawn, every pose of a figure at one scale (2026-12-22): `pictures.test.ts`

Sound (`test/audio*.test.ts`)
- Nothing sounds before the first press, with sound off, or while the page is hidden; what was on comes back with the page, a track still loading too (2026-12-23): `audio.test.ts`
- A phone's browser that refuses a track has it on the next press: `audio.test.ts`
- The first press does not freeze the page (2026-12-23 and 24), and a press made before the script stood is heard (2026-12-24): `audio.test.ts`
- The sounds are drawn in moments the page has to spare, never under a finger (2026-12-23, 271 takes held a dragged card): `audio-takes.test.ts`
- No take of a sound is heard as a harder blow than its others (Last Train's lead, 2026-12-23), and only those played last stay laid out (2026-12-24, 25 to 39 MB a page): `audio-takes.test.ts`
- A drawing laid over several tasks is heard whole (2026-12-24, a loop silent from its first note on): `audio-takes.test.ts`
- The beds are those of what the page shows, not of where the step has got to (2026-12-22 and 24): `audio-beds.test.ts`
- A boss's tune begins at its beginning (2026-12-22); the last page's goes with its page, and on until the next can be heard (2026-12-23): `audio-beds.test.ts`
- The volume of the music moves the music alone (2026-12-23): `audio-beds.test.ts`
- Quiet that a page asks for lasts as long as it asks (2026-12-23): `audio-beds.test.ts`
- Music comes over the line behind what one sees, one track at a time, and never waits for good (2026-12-22 and 24): `audio-line.test.ts`
- A sound falls with what is seen, at Fast, on a press and where it is drawn late (2026-12-23): `audio-press.test.ts`
- A beat's own sound comes in the place of its event's where it says so (Delve!'s lead, 2026-12-23: what burned tore as well): `audio-press.test.ts`
- Nothing passes the ceiling, and one sound does not pile up on itself: `audio-press.test.ts`
- A game with no sound of its own has the shared ones: `audio-press.test.ts`

Runs and saves (`test/`)
- A saved run opens where it stood: after every step, over a reload, with what UNDO can take back (2026-12-08): `save.test.ts`
- A save this build cannot open is kept, offered again by one that can, and refused in a player's words (2026-12-20, 22 and 23): `save.test.ts`
- One game's run never writes over another's, nor a trial's over the one that is played (2026-12-08 and 24): `save.test.ts`
- A closed tab loses no step, and a tab left open never writes its older run over a newer one: `lifecycle.test.ts`
- What a device knows of a player outlives the run (ask G2, hints shown again on every run): `store.test.ts`
- A run is recorded action by action and replays to the same state (ruling 5.13; 2026-12-21): `runlog.test.ts`
- With RECORD RUNS off nothing of a run leaves the browser, whatever the switch says later (2026-12-08): `runlog.test.ts`
- A line that is down stops no game, and what waits goes in order; an older service still gets the run (2026-12-24): `runlog.test.ts`
- "Why did I lose?" (ruling 5.141): the last fight is kept from its beginning, over a reload and an undo, the answer comes from the player's own browser, and "Show me" gives the ending back as it was (2026-12-24): `lookback.test.ts`

The page (`test/`)
- A press during a foe's turn is a skip and never a play; the player's own next press is taken; a press on a page that is leaving is not one on the next (2026-12-23): `store.test.ts`
- UNDO puts back the page as it stood, with the card in the hand and not picked up (2026-12-19 and 22): `store.test.ts`
- A run lost on Hard is not offered again; on Regular UNDO leads back out of it (2026-12-09, ruling 5.145): `store.test.ts`
- Whatever is opened over a page, the foes' turn waits under it (2026-12-24): `stands-still.test.tsx`
- CONTINUE says where the run stands (2026-12-23): `store.test.ts`
- A page whose script does not come says so, is loaded anew once, and never stands there for good (2026-12-24): `lost.test.ts`
- The box is whole inside every window (ruling 5.12, "the side button was clipped"), fills the owner's (2026-12-22), and asks nobody to turn a phone who holds it on its side (2026-12-20): `layout.test.ts`
- Every choice a game's engine can wait on has an answer on the page (a run waited for good): `choice-screens.test.ts`
- What goes on from a picture stands there with it (2026-12-23, a press on CONTINUE was lost): `scene.test.tsx`
- A scene's long lines on a phone can be scrolled to, from the first to the last (2026-12-20): `scene.test.tsx`
- A lesson's first words wait until everybody in the fight stands there (played, 2026-12-23): `later-stage.test.tsx`
- A page of the game's own keeps every way on that the shell's has, under one name (2026-12-24): `own-pages.test.tsx`
- The faces are here before the first layout, and one that fails holds nothing up (2026-12-07): `fonts.test.ts`
- No component calls a hook after a return (2026-12-03, a blank page): `lints.test.ts`
- No component reads a colour the skin does not define: `lints.test.ts`
- A control that cannot be pressed looks so (ask T7-undo-look, 2026-12-11): `lints.test.ts`
- The shell names no game: `no-game.test.ts`

The build (`test/`)
- The build's id is of its sources, and one changed word gives a new name to one script (2026-12-09 and 23): `build-id.test.ts`
- What only a test reads, and what only the wiki says, is no part of the script a player waits for (2026-12-22): `built.test.ts`
- Two builds of one folder leave one whole; a game's own wiki is built for players (2026-12-22): `built.test.ts`
- A client with a style sheet in it is read (2026-12-24, a title was missing before the script): `built.test.ts`
- A game's files from the second place (ruling 5.155): each has a way back here, and none is named before it is proved to lie there: `elsewhere.test.ts`
- The client template plays a run through the shell on the engine's numbers, and draws nothing of a fight before it begins (2026-12-08): `template.test.ts`
- The template's hand is clear of UNDO and END TURN at 1024 by 768 (2026-12-08): `template.test.ts`
- What the template's fight looks like: who strikes winds up, a hit that Block takes is seen as blocked, a boss falls as one: `bench/template-beats.test.ts`

The graphics checks (`gfx/test/`)
- A check of pages does not say that all is well of what it could not look at (2026-12-24), names a legal action no page offers, and names a figure that moves with no cue: `checks.test.ts`
- A card under a bar counts as covered (2026-12-09): `checks.test.ts`
- A drag to a place the page has not fails at once and names it (2026-12-23, two minutes of waiting for each card): `checks.test.ts`

Left out on purpose: options that no game would miss (`goesAfter`, `groundUnder`, `waits`, `strikes`, a time of its own for a card or a status, how long a status stands with
motion off), and how a thing looks (one who grows as the row closes up, the light of a blow, a hand built out of sight above a figure).

## The harness

- `land` moves nothing for a red check or a private word, and never loses the work of another hand (2026-12-22, twice): `land.test.ts`
- Git is never asked to throw work away, and waits for an index another holds (2026-12-13): `git-safe.test.ts`
- The site is given what a commit made now would hold: `git-safe.test.ts`
- `playable` says no for a crash, a dead end, a page that throws or takes nothing and a build that fails, with the reason (2026-12-22), and for nothing else; a finding counts when it comes twice: `playable.test.ts`, and on the shell's stub `machine/playable-stub.test.ts`
- A choice nothing drawn answers holds a game back (2026-12-20): `playable.test.ts`
- A game whose wiki cannot be made goes out without it, and the site's build and `playable` say so (2026-12-25: for the Beast's, `shelf:build` had made nothing of the game): `shelf-build.test.ts`, `playable.test.ts`
- A command under a limit ends with the one that ran it (2026-12-22), and a game shown again keeps its address: `processes.test.ts`
- `yard new` writes a game that compiles, plays to its end, and whose lesson can be played and left at every moment: `new.test.ts`
- A person's run is read on the build that wrote it, once it has ended, and no stranger's commit is fetched or run: `on-build.test.ts`, `read-runs.test.ts`
- Runs are counted once, none that does not replay, a run with a hole apart, no rate from a handful (2026-12-08): `sent-runs.test.ts`, `owner-runs.test.ts`
- No page written for git names a folder of somebody's home: `owner-runs.test.ts`
- The site's build of a game: its own keys, its wiki, its music; a track that cannot be made is said and holds nothing back (2026-12-08, 20 and 22): `shelf-build.test.ts`
- A kept copy of a build is that commit's, and a changed tree is never taken for its commit: `build-cache.test.ts`
- `yard slow` waits for what one sees and for nothing else (2026-12-24): `slow.test.ts`
- `yard film`: what moves waits for the next picture, the sound lies where it was heard, and nothing leaves the browser (2026-12-23 and 24): `film.test.ts`, `machine/film.test.ts`
- `yard listen` hears a loop that is silent though its page says it plays: `listen.test.ts`
- A title with no way to its credits is told, and a credit without its licence's words: `credits.test.ts`
- A walk of the page presses past what is only pictures and leaves what asks for an act (2026-12-23): `machine/panels.test.ts`
- `yard met` tells a line nobody can read from one nobody met: `met.test.ts`
- `yard picture` asks one question at a time and loses no picture: `picture.test.ts`
- `yard alive` tells a lost call from a slow one (2026-12-23): `alive.test.ts`
- The machine's bench: a loop slowed by its own tests still fails: `machine/bench.test.ts`

What every new game starts with (`scaffold/`)
- The pack plays; each page of the pack is drawn; a run that is saved opens; every word explained is reached; what the
  page foretells happens: `scaffold/test/pack.test.ts`, `scaffold/client/test/pages.test.tsx`, `scaffold/client/test/plays.test.tsx`

## The tools

- The run service takes a browser's run whole and nothing else: no key it does not know (2026-12-08, an email was stored), no more than its limits, nothing past a run's end: `play-server/test/hosted.test.ts`
- A run sent twice, out of order or after a torn line is stored once (2026-12-06): `play-server/test/server.test.ts`
- Ruling 5.21: a game with nothing to choose opens straight into itself: `play-server/test/server.test.ts`
- The catalog and the finals make every picture a game's tables ask for and lose none (2026-12-14, 139 delivered finals were removed): `art/finals.test.ts`, `art/catalog.test.ts`
- A figure's poses stand on one ground at one scale: `art/finals.test.ts`
- The built route renders what changed, and names what it cannot place (2026-12-10): `art/built/built.test.ts`
- The art check finds each fault it is for: `art/check/check.test.ts`
- Ruling 5.45: pictures delivered with no raw image are kept: `art/finals.test.ts`
- The site's music is made from downloads kept once and checked by their bytes, and one that fails holds nothing back (2026-12-23): `audio/site-beds.test.ts`
- The audio report hears what the page plays, and names a sound that is missing, never played, too loud or not free to use: `audio/report.test.ts`
- A gain that a curve has brought somewhere stays there until the next begins (2026-12-24, beds 15 dB too loud under a dip): `audio/session.test.ts`
- A batch of pictures: one at a time on this machine, whoever waited longest next; run again it makes only what is missing; it stops where it only fails, and stopped it leaves nothing running; no picture is lost with its record (2026-12-23), none records a path of this machine, and the ground comes off without the edge of dark hair or a green dress (2026-12-23): `art/test_codex_image.py`
- Research: a proposed name no source answered for counts as not searched (2026-12-13): `research/test_names.py`
- Research: Commons is asked fifty titles a request (429s, 2026-12-13); prints with no colour are grey, not red; a figure edited by hand breaks the seal; a picture is measured as the art check measures it: `research/test_refs.py`
- Research: a claim, a number, a reader, a file or an address the papers may not hold is listed (2026-12-10 to 13); so is a name, an entry or a title that belongs to another work, however it is written: `research/test_tools.py`

## The loops

- A game is drawn by its own client and by no other's, and a step whose part is missing is named: `loops/client.test.ts`
- The phone run is made for a client that names the form, in a copied checkout too (2026-12-19): `loops/client.test.ts`
- The loops leave the checkout as they found it (2026-12-08): `loops/client.test.ts`
- A run of today is the same in the next build, at every stop (2026-12-23): `loops/carried.test.ts`
- A game with rules of its own is walked, and each way a person can be stopped has its name (2026-12-24): `loops/own-walk.test.ts`
- A page that throws as it loads is told by its own words (2026-12-22): `loops/page-up.test.ts`
- A build is old once a file it is made of has changed (2026-12-23): `loops/now-built.test.ts`
- The picture diff finds a thing that moved and calls the same picture the same: `loops/picture-diff.test.ts`
- The frames of another content are made again, and a fault is laid in a page the game has: `loops/facts.test.ts`
- A recording that ran out of time goes on where it stopped (2026-12-08): `loops/frames-rounds.test.ts`
- The player that plays a game whole in the page takes what the engine takes, listed or not: `loops/player.test.ts`
- What is wrong in a run played whole in the page is named: it stopped, ended too soon, was shown otherwise, or cannot be played again: `loops/whole-record.test.ts`
- A game whose runs the site would refuse is told so before it is published (2026-12-22), and a run's place is read from its save (2026-12-24): `loops/run-store.test.ts`
- Two loops at once never share a port (2026-12-11): `loops/ports.test.ts`
- A test that ran out of time on a loaded machine is run again alone, one that failed is not (2026-12-09 and 12); every TypeScript project is checked (2026-12-11): `loops/steps.test.ts`
