# Sound for a silent game

A game with `audio: null` gets the shell's nine sounds and one track from these lines, once its branch holds
`packages/shell/src/audio/shared.ts` and `tools/audio/build.ts`. Its settings then have the sound, and a slider for the music and one for the effects.
`games/mothlight` is the whole example. Written here for Pelagic (`<id>` = `pelagic`). The site's build
(`pnpm shelf:build`) makes the track and says how many of the game's tracks are in the build; a line that starts with
`!!` names one that is not.

1. `games/<id>/audio/track.ts` names the track, with a line on why it suits:

       import type { TrackId } from "../../../tools/audio/tracks.ts";
       export const TRACK: TrackId = "shadows-gather";

2. `games/<id>/audio/table.ts`, and `audio/tsconfig.json` copied from `games/mothlight/audio/`:

       import { sharedTable } from "../../../tools/audio/shared.ts";
       import { TRACK } from "./track.ts";
       export const audio = sharedTable(import.meta.dirname, TRACK);

3. `games/<id>/client/audio.ts`: copy `games/mothlight/client/audio.ts` and take `Shape` from the game's own file
   (Pelagic: `./shape.tsx`; its unused `bedAt` goes).
4. `games/<id>/client/credits.ts`: add `...trackCredits(TRACK)` to `CREDITS` (`tools/audio/tracks.ts`), and hand
   `credits: CREDITS` in the client's words. A test that counts the credits counts one more; Pelagic's
   (`client/test/words.test.tsx`, "the credits") also expects that `audio/table.ts` does not exist, and that line goes.
5. `games/<id>/client/index.tsx`: `import { audio } from "./audio.ts";` and `audio,` for `audio: null`.

Then `node tools/audio/build.ts --game <id>` and `node tools/audio/report.ts --game <id>`, and play a fight with the sound on. The built track and its download are git-ignored; commit neither.

A built track is two to three megabytes, half a minute of the owner's line, and is wanted with the first page. Its lean copy, 200 KB
that go round for a minute, is made by `node tools/audio/lean.ts <the built track> games/<id>/audio/lean` and is committed;
`games/only-skating/client/tune.ts` plays it on a slow line until the first fight is won, and has the whole one come in that fight.

- **Tracks taken:** Last Train `drunken-saloon`, Only Skating `passenger`, Mothlight `moil`. Pelagic: `shadows-gather`, a
  slow drone that pulses like something large breathing. Nearly all of it lies under 200 Hz, so a phone's speaker plays
  little of it; `ambient-horror` is the other choice. Two games never share one.
- **What the nine hear:** the game's own beats. A `card` beat must name its piles `hand`, `draw`, `discard`, `exhausted`
  and `deck`; any other zone is a place in play. `hit`, `guard`, `heal`, `status` and `defeat` need nothing. A mechanic
  told only by a `pose`, a `stamp` or a `hold` is silent.
- **Tried on Pelagic** (`6ba2c6e96` with the shared commit `c6f21fc5f` picked onto it): these lines typecheck, the report
  passes, and 40 acts play in Chromium and in WebKit with sound and track. Its client suite then fails in that one test.
- **More than nine:** draw them as patches in `games/<id>/audio/patches.ts`, and hand them to both sides, as Last Train
  does. The report: `sharedTable(import.meta.dirname, TRACK, PATCHES)`. The page: spread `sharedAudio(…)`, give
  `sounds: soundsFrom({ ...SHARED_PATCHES, ...PATCHES })`, and answer `event` and `beat` first. A sound that depends on
  more than its one event (the third of a run, 200 ms late, the music down under it) is a `sound` beat in the game's cue
  table. `node games/last-train/audio/listen.ts --out <dir>` writes each sound and whole turns with the track as files.
- **Behind its cue:** `after`, ms at Normal. At Fast, and once a press hurries the replay, it comes as much sooner as the
  replay does, so a sound laid behind a blow stays with it. What a cue has laid ahead goes with a press as well, one whose
  take is still being drawn too: it comes as much sooner, and what was to be heard in the part of a hold the press passes
  over is not. Of the cues a press passes over in one go (a `pace` with `press: "ends"`) one is heard, the heaviest blow, or
  else the last that has a sound.
- **Loudest as a blow lands:** `lands`, the ms of the sound, as drawn, that falls as its cue ends. Ask for it on the attack's
  cue, which ends as its first blow lands, however far the stage has him step for it. In a cue shorter than that (at Fast,
  a foe who stands close) the sound comes in part way, so its loudest still falls on the blow. A sound's whole length
  there has it end with its cue.
- **In step with a control of the game's own:** a control moves by the page's clock, which Fast does not hurry. Say
  `real: true` beside the sound's `after`, and it goes by that clock too; so does one laid behind another sound, which
  plays no quicker at Fast. Wait for it with a `hold` that is `real`, and start a drawing with it by the `after` of its
  `scenery` beat. A control that moves once no cue is left to tell it (a lever falling home) is heard through `model`.

- **In place of the cue's own:** a `sound` beat with `instead: true` is heard alone, without what `event` and `beat` name for
  that cue: a card that burns does not tear too.
- **A page that lays its things out one after another:** `page` and `model` may answer a list, each sound `after` its own
  moment.
- **A quiet that lasts:** `hush: (page, obs, model) => dB` says how far the beds stand down for as long as it says so: 12
  once the last foe has fallen and until the reward is laid out, 0 otherwise. It is asked at every change of the page as it
  is drawn. A blow meanwhile takes the beds no higher.
- **The music down for as long as something lasts:** `dipFor` beside a sound's `dip`, in ms: a boss on his way in. `BedHand.sink`
  takes the same as its third number.

## The mix, for every game

Nothing is asked for; each line may be turned another way in `GameAudio.mix`.

- **The beds give way to a blow:** up to 6 dB for a heavy one, 3 for a light one, back within a second (`giveWay`, dB; 0:
  never). A sound that says its own `dip` is left to say it, and `dip: 0` asks for none.
- **A sound does not pile up on itself.** Asked for again within 120 ms at the same pitch, it is 3 dB softer each time, to
  9 dB; no more than six of one sound play over each other (`voices`), and the oldest dies away for the next.
- **Nothing clips.** All that sounds together stays under `truePeak` (-2), and a sound cut short fades in 50 ms.
- **A press cuts no sound off.** What is heard as a replay is skipped or overtaken rings out, gone within about a second, or
  whole with `ringOn`; what was yet to begin is not heard.
- **A sound's takes are as loud as each other**, to 1.5 dB: one that stands further off is brought in.
- **No page is silent while its music is on the way.** The last page's ground plays on until this page's is heard, a drawn
  loop or a file. A bed stands louder or softer beside the others by its `level`, dB.
- **A bed whose file does not come is asked for again**, after 1, 4, 15 and 40 s and then at each press, over the last page's
  music. Only after the fifth time is it named among the player's errors, by its address. Until 2026-12-24 one that did not
  come once was silent for the rest of the visit.
  A sound or a loop the browser could not draw is drawn again at the next press, once a press, and named once.
- **A track of a page that is gone stops coming.** Nobody hears it any more, and over a slow line it took half of what the
  page's own track needed. It is asked for anew when its page comes back; one that is there whole stays.
- **The first press is heard at once.** Each of the interface's sounds is drawn before any loop is; with `early` that is
  done before anybody has pressed, and what sound comes out of is made then too and waits for the press to wake it.
- **Drawing never holds the hand.** What is asked for is drawn at once. Every other take, and the loop of a page to come, is
  drawn as the page has a moment to spare, one by one, and none while a finger or a button is down.
- **A take costs 96 KB a second to keep.** It lies in the page as whole numbers of 16 bits and is laid out for the browser as
  it is played; the last twenty played stay laid out (`audio/fold.ts`, `audio/takes.ts`). A game has nothing to do for it, and
  the rounding is 98 dB under the take's own peak. Until 2026-12-24 every take stood there as the browser plays it, twice
  that: 25 MB for one game's 315. A test's own `AudioWorld` that has no `empty` keeps its takes in the buffers they were drawn
  in, so it may tell one by its buffer.
- **A whole turn is heard at some -21 LUFS** (`gain.master`, 2 dB), as loud as a game in a browser is played at. A game
  whose own sounds are already loud sets `gain.master` lower.
- **A drawn bed may play itself** (`live`): the page then loops nothing of it and calls `live` once, with where it is heard
  and from when; it gives back how it is stopped. `draw` stays what the tools hear (`games/santa/client/music/band.ts`).
- **A drawn bed that is a layer of another** (`layerOf`) joins it wherever it stands. With `enters`, a beat in seconds, it
  begins at its own first stroke, half a second on at the soonest, on the ground's next beat: a boss's part.

## The player's own hand

`GameAudio.touch(what, on)` gives a sound for what the pointer, a finger or a key does on the page: `over` (the mouse comes
to a thing that can be pressed), `down` (a control goes down: with the mouse's button, or as a finger or a key presses it,
just before `press`), `press` (a control), `lift` (a card of the hand picked up), `back` (put back, or let go over
nothing), `refused` (pressed and cannot be, or let go where it cannot go). `on` is a control by its action's key or its
`data-control` name, or a card by its uid and `zone`. It is read off the page's own marks, so a hand of the game's own is
heard as the shared one is. A page with the shared sounds hears a card lifted and put back.

`GameAudio.blow` is a blow of the game's own, heard as a volume is let go in the settings. Without it the shell takes what
`beat` names for a blow of 8.

A `press` is asked for before the page draws what it does, so a heavy page never holds its sound back. A drag of the game's
own, of a thing that is no card, says what it does itself: `sayTouch("lift", { kind: "control", id: "fish:3" })` from
`audio/touch.ts` as it leaves its place, then `"back"` or `"refused"` where nothing took it.
