# Mothlight, polish: what every builder reads first


> "I'd like you to work on the polish. Basically these deckbuilders should have the production quality of a professionally made game."

Your point comes from a list made by people who filmed the game and laid it beside professional games. Read the whole list once, `~/coordinator/ADDENDUM-201.md`; you build only the point your task names. Where the list and the code disagree, look at the code and at your own film, and do what serves the player. The hours in it are guesses.

## What holds for every part
- A blow, a gift, a loss each have a wind-up, a contact and a consequence, in picture and in sound. A fast setting keeps all three and makes them shorter (`client/pace.ts`: 1, 0.5, 0). With motion off nothing moves, and what must be known is still shown.
- Few words. No line whose only work is to sound. No clock on the screen. Nothing is ever chosen for the player. A click never spends a card. What is shown before a play is exactly what the play does. Skip and Undo always work.
- No picture in a second manner: what you add belongs to the hand of the page it stands on. Avoid orange with black. No picture generator is available: draw in code (SVG, canvas, three).
- Everything runs at 1728 by 934 by mouse, and on a phone held sideways (844 by 390). It must stay smooth: no frame over 50 ms on a machine with a graphics card, nothing heavy built while the player waits.
- Not more systems, more buttons, more cards. If your point needs a change in `yard/packages/*` (owned by others, shared by ten games), do it in the game instead; if it truly cannot be done there, say so in your report and leave it.
- Every real bug you find and mend gets a regression test, with the date.

## Your checkout
You work only in the checkout your task names, on its branch, which stands on the newest `moth/next`. Commit small and often. The lead works at the same time in `client/fight.tsx`, `outcome.tsx`, `beats.tsx`, `flight.tsx`, `skin/show.ts`, `skin/theatre.tsx`, `pages/title.tsx`, `phone/fight.tsx`, `audio/cues.ts`: keep what you change there small and in one place, so that it merges. Push only your own branch (`git push origin HEAD:<your branch>`); never `main`, `mothlight/main`, `moth/next` or `yard-trunk`. Never `git stash`, `reset --hard`, `clean` or `rebase`. Never stop a process you did not start, and delete nothing you did not make.
Prefix git with `export GIT_CONFIG_COUNT=2 GIT_CONFIG_KEY_0=gc.auto GIT_CONFIG_VALUE_0=0 GIT_CONFIG_KEY_1=maintenance.auto GIT_CONFIG_VALUE_1=false`.

## Seeing it
- Build, from your `yard/`: `pnpm client:build --game mothlight` (4 s), into `packages/shell/dist/mothlight`. Copy it to `~/dist-<your unit>`.
- **Films run on your worker** (`worker-w1`, `-w2` or `-w4`, named in your task), never here: this machine is for editing and tests. `rsync -a -e "ssh -F $HOME/.ssh/workers.conf" ~/dist-NAME mothlight-wN:` and `~/moth-tools/films ~/moth-tools/states` to `mothlight-wN:moth-tools/`; then `ssh -n -F ~/.ssh/workers.conf mothlight-wN 'bash ~/moth-tools/films.sh NAME PREFIX script'` (on a phone's window `films-phone.sh`). It returns at once; frames come in `~/films/PREFIX-script`, the log (sounds played, page errors) in `~/films-script.txt` or `~/films-PREFIX-script.txt`. Fetch them with rsync to `~/results/films/`.
- A film script is a few lines: read `~/moth-tools/films/x-hand.js`, `d-win.js`, `v-walk.js`, `h-boss.js`, and `~/moth-tools/film.mjs` for its words (`open`, `state(name)`, `keys()`, `does(key)`, `roll(name, ms, every)`, `click(selector)`, `tick(ms)`, `shot(name)`, `log`). Saved fights and pages: `~/moth-tools/states/*.json`. Put your scripts there as `<unit>-<what>.js`.
- Frames are 864 px wide. A sheet: `YARD=<your yard> node ~/moth-tools/sheet.mjs OUT.png COLS CELLW files…`; a cut-out: `crop.mjs OUT.png COLS X Y W H ZOOM files…`. Look at your sheets with the Read tool before you say anything works. A sound that plays in the instant of the click is missing from a log: that is the tool, not the game.
- Types: `npx tsc --noEmit -p games/mothlight/client` and `-p games/mothlight/client/test`. Tests: in `games/mothlight/client`, `npx vitest run test/<file>`. Run the ones you touch, and the whole folder once at the end. Not the whole repository, not `pnpm yard advance`, not `pnpm gfx`.
- Split slow commands into parts that run side by side; a check of your own should take about a minute. Do not load this machine for long: 8 cores, seven people.

## Notes and the end
Append what is done, what is next and what you found to `~/moth-notes/polish-<unit>.md` as you go, and go on from it if it exists. Land early: when the heart of your point works and looks right, commit and push it, and then go on with the rest. Finish when you have watched your own film beside the game as it was (the same script on `~/dist-sea29`) and it is plainly better, on the desk and on the phone. Then report: what a player will notice (two or three sentences), the commit, the films to look at (paths of one or two sheets), what you ran and what it said, and what is unfinished or doubtful, plainly.
