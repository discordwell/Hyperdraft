# G5 r1 p0 solo: delve's audio

The gate passes: `pnpm yard check --stage G5 --game delve` in the graphics lane reads `audio.report` as pass (252
lines examined). `pnpm audio:report --game delve` prints: cues 49 of 49, sounds 55 of 55, effects 142 of 142, beds 6
of 6, PASS.

## What was built

All of it is in the graphics lane's paths and not committed (the stage's end commits).

- `yard/games/delve/audio/cues.ts`: the cue table, typed over the engine's event kinds and over the course's and the
  noise's own events, so a new kind or mechanic event fails the typecheck until it has a sound or a silence. 12 kinds
  always play one sound; 10 (`mech`, `hit`, `hp`, `block`, `status`, `cardMoved`, `arrived`, `defeated`,
  `encounterEnded`, `runEnded`) are picked by `soundOf(event)` from the event's values; 27 are silent by choice, each
  with its reason beside it (most are the first game's case and lead events, which a map run of delve never emits). It also holds the
  shell's two hooks: `beatSound(beat)` and `bedFor(page, { act, boss })`.
- `yard/games/delve/audio/patches.ts`: 55 synthesized patches on the shared synth. The shared library's paper sounds
  draw, discard, shuffle and tear a card. Everything else is the world's own: stone knocks, a pick in rock, iron that
  rings, rubble, lampstone's glassy light, and what moves below.
- The mechanic's own sounds, each told apart by ear from its neighbours:
  - laying a card on a block is a slap on stone; lifting it is a small rising note;
  - a Work fires each block in its card's material: a hollow wood tok, a hard stone clack, a ringing metal note from
    salt-iron up;
  - the seam dug, a Muffled dig, ore shaken loose, a spike's ring, a wall hit, broken, laid flat, stood up, mended or
    thrown down, a thing built, a card that found nothing, a foe turned to stone, a light that makes a night thing
    shy, the forge's two hammer blows;
  - the noise has its own sounds too: two knocks from below when a mark is passed, a scrabble and a growl when
    something stirs.
- `yard/games/delve/audio/beds.ts`: six music beds, data only, each pinned by its page, its file, its sha256 and its
  built length. `build.ts` refuses a bed unless its own page states CC0 and names the pinned title, author and file,
  and refuses a download without the pinned hash. It writes only `cache/` and `built/`, both ignored by git, and
  nothing it writes holds a date.
- `yard/games/delve/audio/credits.ts`: the credits, made from `beds`. Each bed gets a line with its title, author and
  licence, beside the page that states the licence, plus one line saying every effect is synthesized. No date.
- `yard/games/delve/audio/table.ts`: the `AudioTable` the report reads. It uses the shared skin's audio targets (the
  first game's mix: effects -10 dBFS, interface -16, music -18 LUFS, -1 dBTP), and no number of its own.
- Shared tools: `render-sfx.ts` gains `renderPatch`, so any game's patches render and level one way.
  `music.ts` now exports its bed steps (`readPage`, `fetchPinned`, `masterBed`, `encodeBed`). The first game's build
  calls the same steps and behaves the same: its report's cues, sounds and effects still pass, and its client audio
  tests pass.
- `yard/games/delve/client/index.tsx`: the client's `audio` member is set (`sound: beatSound`, `beds` for title, new
  run, rest and ending).

## The beds, and why

All six are from OpenGameArt, each page states CC0 alone, and none is by the founder game's composers. I left out the
sparse ambient piano that game's music is known for (LN7, LN48). Built to -18 LUFS.

| Bed | Plays | Track | Why |
|---|---|---|---|
| home | title, new run, rest | "Meadow Thoughts", Écrivain (solo harp, 149 s) | A folk tale's first line: quiet, plucked, before the first night. |
| meadow | Act 1, the Long Meadow | "Fantasy: Rising Moon", RandomMind (221 s) | Written for a windy night: slow and steady, the valley held by lamplight. |
| stair | Act 2, the King's Stair | "The Seeing Pool", Umplix, the version without effects (71 s) | Ambient, for caves and underground pools; the sparsest of the six, for a cave too big for the light. |
| old-country | Act 3, the Old Country | "Osiris Monolith", Bobjt, the cave loop (53 s) | An old people's stonework, with a slow pulse; the first synth timbre of the run marks a country under a sky of stone. |
| boss | every boss's fight | "Determined Pursuit (epic orchestra loop)", Emma_MA (108 s) | Strings, horns and drums, the one fast bed, so the Tor, the Mason and the King are heard as one kind of fight. |
| ending | the ending, won or lost | "The underground has been sealed", Fupi (63 s) | Bittersweet, so it fits a win and a loss; its title is the ending itself, the King's door shut. |

Measured shapes of the six are far apart: the boss bed's centroid is about 2 kHz at about 160 bpm; the stair has
under one onset a second.

## Tests

`yard/games/delve/audio/audio.test.ts` (16 tests; `pnpm game` runs it through `gameTableSteps`):

- the cue table covers the engine, and every patch is played by some event or beat;
- each fire tier, the lay and the lift sound as specified;
- each of three groups a player hears side by side (the hand, a Work block by block, the forge's room) has no two
  sounds that match in brightness, length and noisiness;
- every sound keeps a third of its energy above 88 Hz;
- each act's place and the bosses have their own bed;
- every bed is CC0 with its page and pinned hash;
- the credits are made from the beds and carry no date (the first game's trap).

Two faults of my own were caught while measuring and fixed before the end, held by these tests:

- the low thumps were nearly all under 88 Hz (Wren's hit 97%), which a laptop's speaker does not play;
- the lift was too like the draw.

Also run: delve's client types and tests (554 pass, 1 expected fail), `tsc` of packages/client and tools/audio, and
tools/audio's tests.

## Open

- The shell plays no sound. Nothing in `packages/shell` reads `client.audio` (ask `G5-shell-plays`).
- The shell's `AudioTable` cannot say a bed by act or boss, and `sound(beat)` cannot tell a dig from a ring or a fire,
  since both are a `hold` beat. So the client's table leaves the run's pages without a bed rather than play Act 1's
  everywhere. The course's sounds wait for the shell to hand `sound` the event (ask `G5-shell-audio-shape`;
  `bedFor` and `soundOf` hold the rules now).
- No shell page draws credits (ask `G5-shell-credits`).
- The gate reads built beds only where `build.ts` ran: this lane passes, and another checkout fails until it builds
  them (ask `G5-bed-build`). `node games/delve/audio/build.ts` needs the network once; `--offline` rebuilds from the
  cache.
- No ambience beds (night wind, cave water) this round: the shell's table has one bed per page and no second layer.
