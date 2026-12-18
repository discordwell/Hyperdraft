# G5 r1 p0 solo: the Beast's audio

The gate passes in the graphics lane: `pnpm yard check --stage G5 --game beast` reads `audio.report` pass (244
examined), `audio.heard` pass (21 voiced steps, 10 of their sounds named by a beat, 40 pages and their beds, nothing
before the first press) and `audio.beds-under` pass with no page left without a bed (9 table pages, 40 frame pages).
`pnpm audio:report --game beast` prints cues 49 of 49, sounds 69 of 69, effects 119 of 119, beds 7 of 7, PASS.
`pnpm gfx --game beast` is green in 319 s: 165 frames, 0 failing.

## What was built

Everything is in the graphics lane's paths and is not committed.

- `yard/games/beast/audio/cues.ts`: the cue table. It is typed over the engine's event kinds and the cage's and
  the dare's own events. 10 kinds always play one sound. 11 are picked by `soundOf(event)` from the event's values,
  and 28 are silent by choice, each with its reason. It also holds the shell's hooks: `beatSoundOf(hero)` and
  `bedFor(page, { act, boss })`.
- `yard/games/beast/audio/patches.ts`: 69 synthesized patches on the shared synth. The shared library's paper
  sounds draw, play, discard, shuffle and tear a card. The other sounds are the game's own.
- `yard/games/beast/audio/beds.ts` and `build.ts`: seven beds. Each is pinned by its page, its file, its sha256 and
  its built length. `build.ts` refuses a bed unless the page states CC0 and names the pinned title, author and file.
  It writes only `cache/` and `built/`, which `audio/.gitignore` keeps out of git, and nothing it writes holds a date.
- `yard/games/beast/audio/credits.ts`: the music credits, made from `beds` with protocol's `creditOf`, one line per
  bed with its page, plus one line that every effect is synthesized. `yard/games/beast/client/credits.ts` adds them
  after the story's credits.
- `yard/games/beast/audio/table.ts`: the `AudioTable` the report reads, with the shared skin's targets. Its
  `bedBuild` builds the beds from the kept downloads, or online against their hashes.
- `yard/games/beast/client/audio.ts`: the client's `GameAudio`. It has the sounds drawn by the shared synth with the
  report's seeds, the built beds, `event`, `beat`, `at` and `bed`. `at` reads the boss through the fixture's game
  (`gameAt`), so the Director and SCP-3125 count as bosses. `yard/games/beast/client/index.tsx` sets `audio`.
- `yard/games/beast/game.json`: the gameplay lane now holds `yard/games/beast/audio/cues.ts`, as delve's manifest
  does. A pool stage that adds a cage event can then give it a sound, which the typecheck requires.

## The sounds

LN12 (4) splits the game: horror is the place and the things in it, and comedy is how the Beast sees them. The sound
follows that split. Everything the Beast does sounds like a show. Everything the things do sounds like horror.

- **His scare.** A play's scare starts with a clown's squeeze horn, twice. Each Fright lands as a slide whistle
  jumping up, with a rattle of teeth. A thing frightened past its nerve gets a horror film's string stab. A thing
  running into the cage is scampering feet and a rattle of bars. A prize is three game-show bells. A selfie is a
  flash charging and a shutter.
- **The cage.**
  - A bar going up clanks into its slot. A bar coming down scrapes out.
  - When a cell takes the bars, they rattle off as a bundle. A burst sends every bar clattering down. Bolt cutters
    bite through a bar.
  - The door slams with its latch. A held door groans and gives. A burst is a crash and a roar.
  - A Hundred Days snaps a padlock and chalks the days on the door.
  - Each thing caged rings the notification bell. The bell in the dress counts the caged as subscribed.
- **The show.**
  - Hype gained is a short cheer. Hype spent is an air horn.
  - A power is a game show's level-up. The megaphone turns on with feedback, and a thing takes Hype through it as a
    clipped blast. "Louder" is a knob cranked into a boom.
  - The trophies that change the noise each have their own sound: Bullhorn, Indoor Voice, Confetti Cannon, Party
    Popper, Earplugs, The Crowd Goes Wild, Ring Light and Spare Key.
- **Dares and money.** A dare taken is a drumroll. A dare won is a brass ta-da. A dare lost is a sad trombone, owed
  or not. A forfeit is a cartoon bonk, and the Stunt Mat is a spring. The cells pay with a cash register, a Mixed Bag
  cell rings it twice, prize money in is coins, and money paid at Nan's is coins counted out.
- **The things.** A thing comes in under a stuttering strip light. A boss puts the lights out over a heartbeat. A
  thing's move starts with a horror lunge. Cornered is a hiss, and the Counting Man's count is a clock and a tolling
  bell.
- **The run.** A fight starts with a camera's two record beeps and ends with the video's outro. A new act is the lift
  arriving a floor up, since the run goes up the Site. A new day is chalked. A lost run is a tape stopping.

## The beds, and why

All seven are from OpenGameArt. Each page states CC0 alone, and its title, author and file were read by the shared
page reader. Each is built to -18 LUFS under -1 dBTP. None is the real man's channel music, and none has his voice
(research belongs, `format-3`).

| Bed | Plays | Track | Why |
|---|---|---|---|
| cell | title, new run, rest | "The Fridge is Hungry", congusbongus (189 s) | His cell on day ninety-nine, where he is at home. A comic tune for a quirky character, and its title names a thing he would cage. |
| deep-cells | Act 1, the Deep Cells | "Horror Atmosphere", SubspaceAudio (324 s, seamless) | No melody, only air and noises, for tiled halls under stuttering strip lights (story 5.2). |
| offices | Act 2, the Offices | "Which Brand Of Mustard Shall I Buy", congusbongus (130 s) | Bossa nova lift music under strip lights on full, still playing while the burn team works. It is the one floor whose horror is its calm. |
| yard | Act 3, the Yard | "Unsolved Investigation", isaiah658 (48 s, seamless) | A dark, slow film score for the front gate at night, with rain in the floodlights. |
| boss | the Counting Man, the Director | "ring master" (build III), Bobjt (71 s) | A haunted circus's battle music. It is the one bed that is comedy and horror at once, for the fights his video is made for. |
| gate | the last fight, SCP-3125 | "Menacing Otherworld", Ruskerdax (243 s) | Industrial, with no tune to remember, for the one thing nobody is left remembering (LN196, LN197). |
| ending | the ending, won or lost | "End of the trip", Loyalty Freak Music (189 s) | An album's closing theme, gentle, for first light at the gate. |

I chose these from page descriptions and measured shape (length, brightness, tempo and dynamics), not by ear. The
two congusbongus tracks are both Milkytracker pieces.

## Tests

- `yard/games/beast/audio/audio.test.ts` has 22 tests, and `pnpm game` runs it through `gameTableSteps`:
  - the cue table covers the engine, and every patch is played by some event or beat;
  - every cage event and every dare event plays its own entry;
  - a play's scare honks, a thing's move lunges, a Fright lands, panic stabs and a caged thing rings;
  - the pack's boss, and any boss the client adds, arrives as a boss;
  - each of seven groups heard side by side has no two sounds alike in brightness, length or noisiness: the hand, a
    scare, the cage and its door, the show, a dare, a thing's turn, and between fights;
  - every sound keeps a third of its energy above 88 Hz;
  - every floor, the bosses and the last fight have their own bed, every page kind has one, and every bed plays
    somewhere;
  - every bed is CC0 with its page, file, hash and length;
  - the credits are made from the beds and carry no date, which was the first game's trap.
- One class test: an event the table does not know plays nothing and throws nothing. That covers a new cage event,
  a key like `toString`, another module and a new engine kind. It is the second game's HV fault, where `soundOf`
  threw on its own row event.
- `yard/games/beast/client/test/audio.test.tsx` has 3 tests: the client's `audio` is a table the shell plays, the
  fixture's later bosses arrive as bosses, and the client's own frames lay the boss bed under the Counting Man and
  the Director (acts 1 and 2) and the gate's under SCP-3125 (act 3).
- Also run: `tsc` of the audio folder, the client and the client's tests; the client's words test, which checks the
  credits page holds the bible's lines; and the whole `pnpm gfx` loop.

Two faults of my own were caught and fixed while I wrote the patches:

- Ten pairs of sounds heard side by side were alike, among them the burst against the bars falling, Hype gained
  against The Crowd Goes Wild, the register against the coins, and the megaphone's blast against his honk. The
  neighbour tests now hold all seven groups apart.
- The string stab's tremolo was added to its envelope instead of multiplying it, so the stab would never have
  decayed. It was fixed before the first render.

## Decisions the owner might have made

1. **The Offices' bed is lift music.** The other choice was a dark track like the other floors. My reasons are
   story 5.2's "flat and too bright" floor and LN11's clash of comedy and horror. To overrule it, change `offices`
   in `yard/games/beast/audio/beds.ts` and rebuild.
2. **The last fight has a bed of its own (`gate`)**, apart from the other bosses. The story makes SCP-3125 the one
   thing nobody remembers (LN196 to LN198). To overrule it, have `bedFor` return `"boss"` for it and drop the bed.
3. **The beds are the place, and the Beast's sounds are the show (LN12 (4)).** The other choice was a challenge
   video's upbeat soundtrack under every fight. Overrule it by changing the beds.
4. **The gameplay lane holds `audio/cues.ts`.** This follows delve's manifest. The other choice is that a pool
   stage's new cage event fails its typecheck in a file it cannot write. To overrule it, remove the line from
   `yard/games/beast/game.json`.

## Open

- **Pool events.** A3's checkpoint adds pool events (`<family>:<name>`, a pattern the type cannot list) and drops
  the dare's `mat`. The table takes both without a type error, but each pool event plays nothing until it is named.
  Ask `G5-pool-sounds` (to gameplay) asks for those sounds in `audio/cues.ts`.
- **Beds outside this lane.** The built beds and downloads are ignored by git. In another checkout, the report builds
  them first with `bedBuild`, offline from a kept download or online against the pinned hash. A client built where
  they were never built has no beds and plays none.
- **No ambience layer.** The shell plays one bed per page, so no ambience runs under the music. Act 3's rain is in
  its score, not in a rain loop.

Done: the cue table, 69 synthesized sounds, 7 CC0 beds with credits made from them, and the client's `GameAudio`.
The gate passes and `pnpm gfx` is green. Open: the pool events' sounds (ask `G5-pool-sounds`) and an ambience layer
the shell does not have.
