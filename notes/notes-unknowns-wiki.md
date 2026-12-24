# Lane unknowns-wiki (worktree ~/wt/happenings, branch pelagic/happenings; from 24 Dec ~03:45)
Plan: mechanics/fall/gang.ts says each way without a run (`waysEver`); wiki/unknowns.ts holds the 11 (from `unknownPool`); from it wiki/events.ts (the shared form), the pages `u:<piece>` (content/terms.ts `pages`), the fifth drawer and the pages (client/lore/unknown.tsx, client/way-sign.tsx shared with stops.tsx); the map names a met Unknown (engine.tsx, grid.tsx, map.tsx `who`, `wiki.thingPage`).
Found: packages/wiki/bin/entries.ts stops for Pelagic before it writes: the client says no signs of its foes (shell `WikiParts.meant`). Checked instead by a script of mine with no signs, then `--check`.

## 04:20 UTC: built, being looked at
- Commits on pelagic/happenings (not pushed yet): data (wiki/unknowns.ts, wiki/events.ts, gang.ts `unknownTold`), drawer (client/lore/unknown.tsx), map names (grid.tsx `whoAt`).
- entries of Pelagic with no foe signs (reader empty): written, `--check` says nothing. The bin itself still stops at `WikiParts.meant` (no such reader in our client).
- Browser: ~/play/unknowns/{up,d}.sh (server 5386, driver 5387), states by /tmp/uw/state.ts.
- Seen at 1728x934: five drawer names fit, drawer, four pages. To see: Unknown's page title -> RULES, met stop on map, phone 390x844.

## 04:45 UTC: landed 6c8de82b60 on pelagic/screen
- In it: drawer, pages, events.ts, map names, the word Unknown's page with all eleven, no "Stop shop" pages (packages/wiki/src/ask.ts leaves out a rule that is word for word a term's own line; moult loses `moult.shell` by it, no other game).
- After it, not pushed: on a page the ways stand beside the picture (`data-lore-beside`), for the phone. To look at when the build is through.
- packages/wiki tests: 12 of 564 failed on the worker (map-game: SCP foes page); being compared with the commit before mine (/tmp/uw/w5.out, w5b.out).
- 04:51 landed e4633e2cec (ways beside the picture). packages/wiki: the same 12 tests fail on the commit before mine (SCP site, delve), none by this work. Done.
