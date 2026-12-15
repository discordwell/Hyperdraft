# T7 r10 p0 integrator notes

- Start. Lane `yard-trunk-lanes/graphics`. Read worker.md, the brief, the architect's report.
- Read the 12 unit reports. tsc clean on client, client/test, art. Client suite 21 files 256 tests green; art suite 14 green.
- Checkpoints: architect b41be9057, engine, cage, fight, fallen, pages, dress, motion, frames, words, screens, packet, look 804f769ca (39 files, finals as LFS pointers). game.json: art.screens added (integrator checkpoint).
- Shape asks pending: calm glyph (look), hits/forfeit VALUE fields (cage), played on BeastObs (frames), DROP.takeOut, rest-heal (pages), Fallen types (fallen). Decide after gfx.
- Hook in game.json names a real site ("the Beast of YouTube"); set by the owner's shelf commit 06ba57cf1. Not changed yet.
- gfx 1 (build at checkpoint beeb1d675): frames 1 failing (fight-hand-7 @1440: card names of five words, "Never Seen Anything Like It", "A Prize Nobody Asked For"; content is gameplay's, ask T7-name-five open). facts: title and title-settings failed "the fast photograph differs from the page" at 5 sizes: the 3D Broadcast kept moving on a held clock.
- Fixed: cover passes still on a held clock (store.clock.frozen()), regression test test/cover-still.test.tsx (fails without the fix). Shape: "calm" added to GLYPHS; Duck's face and the calmed stamp use it. Checkpoint f0666fffb.
- Handoff written again: 189 keys, 56 finals, 13 added (drain hands, thousand eyes, fallen x3, guard defeat, intro_2), 2 reworded (boss_1 and runner attack, LN28), 21 finals gained; 16 finals no key names (bg.cells.* rooms the client reads by name; ask T7-handoff-place-words).
- gfx 2 (checkpoint f0666fffb): facts pass; frames 1 failing, fight-hand-7 @1440 (five-word card names, ask T7-name-five). Client tests 22 files green. Stage sample written to run/results/T7/r10/p0/stage-sample.json (no multi-target or multi-hit action in 50 tried).
- gfx:input 1: resize sweep failed on service (Nan's shop under the rested over): LEAVE jumped 141-169 px as the deck row took a card more or fewer. Fixed: Plain's row is data-glide; regression test in test/run-pages.test.tsx (fails without). Resize alone then green. Checkpoint integrator-move-on-glides. Filed ask T7-hook-site (owner).
