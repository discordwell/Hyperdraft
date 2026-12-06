# hub-join notes

Task: merge the art tool's rows (hyperdraft-yard-design-64a80661) and yard-acts' tray fix into yard-hub; swap the hub stand-ins for paintings; hotspots from manifest.hub; gfx green; look at screens at 1440x900 and 1024x768.

## Progress
- 2026-12-06 start. Uncommitted audio manifest/CREDITS diffs on yard-hub are only "checked" dates from a regen; left alone.
- Merged hyperdraft-yard-design-64a80661 (clean) and yard-acts (known.ts conflict: kept HEAD's (823|835), the superset).
- catalog.ts parses manifest `hub` (map, office, shops); HUB_FIGURES person/doc|ida|vendor rows; HUB_ART + office/prop/dollars.
- run/hub/city.ts: harrow() = noirCity with the painted map's polygons/pins when map/harrow is real; officeNow() =
  hotspots, window box, door glass, wall map, props from the manifest when office/base is real, else the stand-in's.
- Office: window view drawn behind the picture (stand-in now leaves its panes clear), door glass visitor + reversed
  lettering in code, arrival props at their spots, Act 1 dollars prop. Map: darkened per act, lights laid normal.
