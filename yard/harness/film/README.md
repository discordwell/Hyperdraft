# `pnpm yard film`: play a page by mouse and know what was seen and heard

All commands: `pnpm yard film COMMAND NAME ...`, from `yard/`. NAME is the game; everything goes to `yard/loops/.cache/NAME/film/`, which git does not keep. The browser is a real one without a window. It stays open between commands and makes no noise. What the sheets are drawn with (Pillow, numpy, ffmpeg) is fetched at the first `start` on a machine that lacks it. How good a moment is, [docs/yard/BAR.md](../../../docs/yard/BAR.md) says.

| Command | What it does |
|---|---|
| `start NAME [URL]` | Without a URL it builds this checkout's game of that name and serves it, as `yard play` does, which can take two minutes: give the call ten; give the hosted copy's URL to film what a player gets. Waits for a free place, opens the page, measures and films the loading (`load.json`, `load-film.jpg`). Goes on from the save this name left; `--fresh` begins anew. `--size 844x390`, `--scale 2`, `--touch`, `--mbit 20` (a slow line), `--seed 7` (the same run each time), `--plain` (see Names). It waits 80 s at most, so that the call ends within two minutes; if it says "No place yet", run it again at once, your turn is kept for a minute and a half (or give your Bash call ten minutes and say `--wait 540`). |
| `see NAME [FILE]` | A still (`see.jpg`, or FILE.jpg) and a list: what can be pressed, with its middle (x,y) and size, then the other text with its size in px. `--grid` draws lines every 100 px with numbers: use it for 3D scenes, whose things are not in the list. |
| `do NAME 'JS'` | Runs JS. Says which sounds began and which errors came. |
| `moment NAME LABEL 'JS'` | The same, filmed. `--for 2500` is ms from the first press to the end (at most about 30 s in all), `--before 600` shows more of what came before the press. Where the page is too slow for this machine the film is taken slower than life (see below): `--live` leaves that out, `--slow 30` sets it. |
| `again NAME NEWLABEL` | Another sheet of the LAST moment: `--from 1000 --to 1600 --every 33`, `--crop x,y,w,h`, `--across 4`. For small or quick things. Works until the next moment or `stop`. |
| `size NAME 844x390` | Another size of the page, without a new start. |
| `sounds NAME [40]` | The last sounds that were started. |
| `stop NAME` | Closes, keeps the save, writes `session-N/`. Do this whenever you think for longer. After 12 minutes of silence it does it by itself. |
| `who` | Who has a place now. A machine has two for all who work on it, a Mac three; one while the owner plays there. |

In JS there are: `click(x,y)`, `click("text to be seen")`, `drag(from, to, {ms:350})`, `hover(x,y,ms)`, `key("e")`, `type("abc")`, `wait(ms)`, `move(x,y,ms)`, `down()`, `up()`, `find("text")`, `page`, `frame` (the innermost frame), `inner()` (the same, asked again). A place is `x,y`, `[x,y]` or a text. More than one step needs `await`: `'await click("Hard"); await wait(500); await click("Start")'`. To look at a thing lifted and put back: `'await drag([900,850],[900,500],{keep:true}); await wait(600); await move(900,850,300); await up()'`. Pages change after a press: run `see` again before the next one.

## What a moment leaves

- `LABEL.jpg`: the sheet. Over each picture its time in ms after the first press, and what came since the picture before: PRESS, let go, KEY, sound. The ring is the pointer, pink while it is held down. "stands still to" means that not one point changed until then. Below, on one line of time: how much the picture changes in each frame, the sound, the presses (pink), and in red the frames that took over 34 ms.
- `LABEL-close.jpg`: only where less than half of the page moves: the same, cut to that part.
- `LABEL-sound.jpg`, `LABEL.wav`: spectrogram with the marks, and the sound itself. No picture if there was silence.
- `LABEL.json`: `firstChangeMs`; `movements` (from, to, where); `jumps` (a part of the page that changes in one single frame and is quiet for 80 ms before and after: a cut, not a movement); `frames` (longest, how many over 34 ms, which script); `loudness`; `soundGroups` (what began together, and the level before and after it); `sounds` (each start: time, length, loop, `rmsDb` and `peakDb` of its buffer, `wayDb` = the volumes between it and the loudspeaker, `buffer` = which recording, so equal numbers are the same take, `by` and `code` = where in the page it was started); `askedForAndNotPlayed`; `errors`; `changePerFrame`.
- `session-N/`: `mix.wav` (`mix.ogg` if longer than two minutes), `spectrogram.jpg` with all moments, `sounds.jsonl`, `session.json` (LUFS, peak, how often each sound came, longest silence).

Time 0 is the first press. Without one it is the first key, then the first movement of the pointer (so a `hover` works), then the start of the JS.

## Names

The page is measured as a player gets it, then opened once more with `?hooks=1`. Then the games' own machinery says what each sound is called (`card.draw`, `bed wood`), and which it was asked for and did not play. That run counts nowhere. `--plain` leaves this out. A game that makes its sounds itself, in a frame of its own, gives the names of its functions (`dart in launch`).

## A scene in 3D on a machine without a graphics card

Such a machine draws it three times a second. So a moment is filmed slower than life there, on a clock of the page's own that everything in it goes by, and one frame is drawn for each picture. The text says how many times slower. Pictures and starts of sounds then stand at the times a player gets, but:

- One second of film takes 15 seconds or so, and the first picture up to ten: a moment of `--for 2500` a minute, `--for 5000` two.
- How smoothly it runs is not to be seen; only a machine with a card can tell.
- How loud it is, is not said. Film the like once more with `--live` for that: its pictures are few, its sound is right.
- Pictures lie 40 ms apart, so a quick movement may be called a JUMP. `--slow 30` tells the two apart.
- Between moments the game runs at the machine's own pace: wait longer than you think, and `see` before you press.

## What it cannot do

- Times are those of a picture handed to the screen: a real screen and loudspeaker add 10 to 40 ms. It shows 60 pictures a second; many screens show 120.
- A press waits 260 ms on the thing first, as a hand does, so that what a hover does is over (`click(x,y,{rest:0})` for none).
- Other jobs on the machine make frames long. The text says OTHERS KEPT THE MACHINE BUSY then: film it again before you call it the game's. The very first sound of a page costs about 30 ms more here than for a player.
- What moves by itself (leaves, stars) is learnt in the 700 ms before the JS and left out of `firstChangeMs`, `movements` and `jumps`. Something that moves by itself only now and then is counted as an answer: check it on the sheet. A blow of light over a scene that moves all the time may be missed.
- `jumps` also lists things that are quick on purpose (a flash, a highlight, a tooltip). Whether it is a fault, the sheet says.
- The mouse pointer itself is not in the picture; `see` says its shape.
- It hears nothing. Levels, times and the spectrogram are all there is. "+93 ms … from -42 to -32 dB" is the whole mix, not that sound alone.
- Nothing but GET leaves the browser, so nothing that needs an answer to a POST works.
- Text inside a 3D or painted canvas is not in the list of `see`.

`check.html` is a page whose times are known; `harness/test/machine/film.test.ts` films it. Run that after a change to the tool.
