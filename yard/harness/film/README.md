# `pnpm yard film`: play a page by mouse and know what was seen and heard

All commands: `pnpm yard film COMMAND NAME ...`, from `yard/`. NAME is the game; everything goes to `yard/loops/.cache/NAME/film/`, which git does not keep. The browser is a real one without a window. It stays open between commands and makes no noise. What the sheets are drawn with (Pillow, numpy, ffmpeg) is fetched at the first `start` on a machine that lacks it. How good a moment is, [docs/yard/BAR.md](../../../docs/yard/BAR.md) says.

| Command | What it does |
|---|---|
| `start NAME [URL]` | Without a URL it builds this checkout's game of that name and serves it, as `yard play` does, which can take two minutes: give the call ten; give the hosted copy's URL to film what a player gets. Waits for a free place, opens the page, measures and films the loading (`load.json`, `load-film.jpg`). Goes on from the save this name left; `--fresh` begins anew. `--size 844x390`, `--scale 2`, `--touch`, `--mbit 20` (a slow line), `--seed 7` (the same run each time), `--plain` (see Names). It waits 80 s at most, so that the call ends within two minutes; if it says "No place yet", run it again at once, your turn is kept for a minute and a half (or give your Bash call ten minutes and say `--wait 540`). |
| `see NAME [FILE]` | A still (`see.jpg`, or FILE.jpg) and a list: what can be pressed, with its middle (x,y) and size, then the other text with its size in px. `--grid` draws lines every 100 px with numbers: use it for 3D scenes, whose things are not in the list. |
| `do NAME 'JS'` | Runs JS. Says which sounds began and which errors came. |
| `moment NAME LABEL 'JS'` | The same, filmed. `--for 2500` is ms from the first press to the end (at most about 30 s in all), `--before 600` shows more of what came before the press. A page this machine cannot draw in time is filmed picture by picture (see below): `--live` leaves that out, `--slow` asks for it. |
| `again NAME NEWLABEL` | Another sheet of the LAST moment, whose path it prints: `--from 1000 --to 1600 --every 33`, `--crop x,y,w,h`, `--across 4`, `--bare` (without the ring of the pointer, where it hides something). For small or quick things, and to cut several moments out of one film: an end of turn holds the foes' turn and the next hand. Works until the next moment or `stop`. |
| `size NAME 844x390` | Another size of the page, without a new start. |
| `sounds NAME [40]` | The last sounds that were started. |
| `stop NAME` | Closes, keeps the save, writes `session-N/`. Do this whenever you think for longer. After 12 minutes of silence it does it by itself. A game that `start` served goes on being served, as `yard play` says. |
| `check NAME [URL]` | The game plays itself for 45 s, by its own gestures, and one line says its loudness, the longest hole in its music and which pages changed in one frame. `pnpm yard playable` says the same line of every build. |
| `games [URL or FOLDER ...]` | No playing: all games side by side, one sheet each of title, fight, map, reward, shop and settings, for what two of them have in common. Without a name, the games built in this checkout. A game whose page gives no frames has its title only. |
| `seams NAME [URL] [PART]` | No playing by you: a run is played by the rules, and both sides of each of its breaks are photographed in their order: the title to the first turn of the first fight; the last blow at each act's boss to the next road; the last blow of a won run and of a lost one to the last page. Then somebody who knows nothing says of each page, in a sentence, what has just happened ([`cold.md`](../../tools/lead/cold.md)). The pictures and `reader.md` lie in `seams/`. About a minute for the pictures, two to six for the reader. After a mend, one part alone behind the opening, kept beside the whole: `opening`, `act 1`, `won`, `lost`. `bosses`: what is told after each of those who may end an act, for a run meets one of them. `run`: a whole run, each place, fight and page of the story as one comes to it, and which two of them cannot both be true; after a round of pictures. A URL's game must have this checkout's rules. `pnpm yard playable` names the command as long as nobody has read the breaks as they are now. |
| `before NAME [URL]` | The title and each picture of the opening as they stand before the game's script is here, as on a slow line, beside the same with it, on one sheet; and which words are missing there. `seams` does it too, while its reader reads. |
| `who` | Who has a place now. A machine has two for all who work on it, a Mac three; one while the owner plays there. |

In JS there are: `click(x,y)`, `click("text to be seen")`, `drag(from, to, {ms:350})`, `hover(x,y,ms)`, `key("e")`, `type("abc")`, `wait(ms)`, `move(x,y,ms)`, `down()`, `up()`, `find("text")`, `page`, `frame` (the innermost frame), `inner()` (the same, asked again). A place is `x,y`, `[x,y]` or a text. More than one step needs `await`: `'await click("Hard"); await wait(500); await click("Start")'`. To look at a thing lifted and put back: `'await drag([900,850],[900,500],{keep:true}); await wait(600); await move(900,850,300); await up()'`. Pages change after a press: run `see` again before the next one, or let the JS look: `find("HEADBUTT")` gives `{x,y,w,h,text}` where the thing is now, so `'const c = await find("HEADBUTT"); await drag([c.x,c.y],[1500,560])'` holds however the hand has moved.

## What a moment leaves

- `LABEL.txt`: what the command said, kept beside the sheet.
- `LABEL.jpg`: the sheet. Over each picture its time in ms after the first press, and what came since the picture before: PRESS, let go, KEY, sound. The ring is the pointer, pink while it is held down. "stands still to" means that not one point changed until then. Below, on one line of time: how much the picture changes in each frame, the sound, the presses (pink), and in red the frames that took over 34 ms.
- `LABEL-close.jpg`: only where less than half of the page moves: the same, cut to that part. Where the background moves all the time there is none: `again --crop` makes it. Small words blur on a sheet: `see` has the page in full size and says each text's px.
- `LABEL-sound.jpg`, `LABEL.wav`: spectrogram with the marks, and the sound itself. No picture if there was silence.
- `LABEL.json`: `firstChangeMs`; `movements` (from, to, where); `jumps` (a part of the page that changes in one single frame and is quiet for 80 ms before and after: a cut, not a movement); `frames` (longest, how many over 34 ms, which script); `loudness`; `soundGroups` (what began together, and the level before and after it); `sounds` (each start: time, length, loop, `rmsDb` and `peakDb` of its buffer, `wayDb` = the volumes between it and the loudspeaker, `buffer` = which recording, so equal numbers are the same take (one that is laid out anew for a later play has a new number), `by` and `code` = where in the page it was started); `askedForAndNotPlayed`; `errors`; `changePerFrame`.
- `session-N/`: `mix.wav` (`mix.ogg` if longer than two minutes), `spectrogram.jpg` with all moments, `sounds.jsonl`, `session.json` (LUFS, peak, how often each sound came, longest silence).

Time 0 is the first press. Without one it is the first key, then the first movement of the pointer (so a `hover` works), then the start of the JS.

## Names

The page is measured as a player gets it, then opened once more with `?hooks=1`. Then the games' own machinery says what each sound is called (`card.draw`, `bed wood`), and which it was asked for and did not play. That run counts nowhere. `--plain` leaves this out. A game that makes its sounds itself, in a frame of its own, gives the names of its functions (`dart in launch`).

## A machine without a graphics card

Such a machine draws a scene in 3D three times a second, and other pages too may be too much for it. There a moment is filmed picture by picture: the page's clock, which its timers, frames and CSS all go by, stands still while a picture is taken and then goes on by 30 ms or so. So the times are the ones a player gets, however long a picture takes and whatever else the machine does. But:

- A picture costs half a second to a second and a half: a moment of `--for 2500` one to two minutes, `--for 5000` up to four. Give the call ten.
- How smoothly it runs is not to be seen; only a machine with a card can tell.
- Music and loudness are not in it, only which sounds start and when. Film the like once more with `--live` for those: its pictures are few or none, and its times are the machine's delays.
- A press that loads the page anew breaks it off: film that with `--live`.
- Pictures lie about 30 ms apart, so a movement shorter than two of them is called a JUMP.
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
