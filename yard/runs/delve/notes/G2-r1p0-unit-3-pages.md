# G2 r1 p0, unit-3-pages: notes

- 2026-12-12: started. Lane `yard-trunk-lanes/words`. Paths: client/views.tsx, client/grid.tsx, client/test/run-page.test.tsx, client/test/map-run.test.tsx, client/test/one-way.test.tsx, client/test/between.test.tsx (under games/delve/).
- Late notes read through LN164 (LN164 is A2's, added after launch).
- scene-shown on `seam`: cause is NOT Played/sceneRect. facts.tsx `scenes` states only `run.map.scenes` (row scenes); on the seam frame the act's closing is drawn first (playedNow order: seam, scenes, ending), so the declared row scene's lines are not in the window. Fix: facts states the seam's panels too. facts.tsx is the frames unit's; I export one source (`scenesNow`) from views.tsx for facts to call.
- map-undeclared on `rest`: shell declares the map only on page kind run (hooks.ts:157). The rest page must draw no map.
- RunMap's key strip (legend) and "here" word are the shell's; screens.json Map line says "no legend of room icons".
- Written (tsc clean): grid.tsx HereMark (Wren's picture, no word), ledge slab under the shell's key, WaysOn (ways on off the map). views.tsx: Peekable round every card and forge tile; forge lists every raise (forgeRaises asks course/forge.ts forgeMenu with ore enough; short tiles greyed, data-raise-short); tile names to tooltips; run line to the place name's tooltip; RUN_HEAD 52; rest = house's bunk (HOUSE_ART, Gain, WaysOn, forge); opening's heading and next line hidden (room kept) under the intro; leaveRelic drawn as Skip; ending: nothing under pictures, lost = fight + depth over the place, won = counts + Credits + title, credits page; scenesNow (seam + rows) for facts.tsx.
- Asks to file: G2-map-key (RunMap legend, harness), G2-relic-none (boss keepsakes may be left, harness core).
- The frames unit stated the seam in facts.tsx itself; I dropped my scenesNow and kept a cross-check test (facts state every line the page plays over a seam and a row).
- Filed asks G2-map-key and G2-relic-none (harness).
- My tests: between (new), run-page, map-run, one-way: 47 pass; tsc clean on client and tests.
- Map read as a climb (boss at the top over the house): drawn downward in the client (grid.tsx downward), ask G2-map-down.
- Drew run, run-elite, rest, intro-2, intro-3, ending-panels, seam, reward, opening, trader, ending-lost with `pnpm gfx --id`: 0 failing; probe of their facts: contrast >= 6.9, map and scene faults none, run 17 words.
- Full client suite: 492 pass, 2 red from neighbours' half-written files; both pass alone on rerun.
- Late notes read through LN164 at the end; report written.
