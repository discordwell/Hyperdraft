# notes, lane map
- 11:45 UTC. Codex was tried for the stops: its account is paused after a rate limit (503), so mine stand alone. ~/wt/map-codex is empty of work.
- New: skin/map/stops.ts (six pictures, layers back/gone/pupils/lids/front), skin/foot-at.ts (where the boss is), client/map-lie.ts (placing, pure), client/map.tsx (SeaMap). The shell's RunMap lies over it unseen with its `drawn`, so labels, keys, tips, plan stay its own.
- Key at the right gone. Branch pelagic/map.
- 12:42 UTC. All landed on pelagic/screen 60b6b7c47a: places, currents, whale, key, the page after a loss on the same map. Nothing half done.
- Placing: client/map-lie.ts GROUNDS (clear, apart, sides). Over 90 maps at desk size 3549 ways: 2 run close to a stop's middle, 1 crosses another, none runs up, no two stops nearer than 1.29 fingers.
- The planned course is read from the shell's own lines (client/map.tsx usePlanned), because useCourse is not exported.
- client/test/turns.browser.ts fails if she does not swim to the stop pressed.
