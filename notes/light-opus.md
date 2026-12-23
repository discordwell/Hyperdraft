# light-opus notes (branch moth/light-opus; ports 47895 site 47896 driver? -> up.sh 47895 DIST 47896)

Plan
- own stage for Mothlight: client/skin/theatre.tsx (forked from shell cinema/stage.tsx), world in skin/night.ts + tower.ts, blows in skin/blows.ts (pure) + strikes.ts (drawn), state of light in skin/light.ts (pure).
- StageScene gets optional `mood` numbers (shell/game.ts); pose beat gets `quick` (gap 0) for habit triggers.
- cues: pose = card id; foe pose = move id; at win: "lantern:kept" / "lantern:out" / "beacon"; loss "dark".
- fillsWindow: true in client/index.tsx; scene rect is the whole box, the hand's band is glass over the sea.
- intro pictures: webp stills made from the same scene by a script.
Tools: /tmp/ev.ts, /tmp/ev2.ts (make states). Before pictures: before-*.png
[2026-12-22] Built and committed: skin/{light,paint,shores,night,pen,show}.ts, theatre.tsx (Crossing, Harbour); StageScene.mood in shell game.ts; scene rect = whole box; fillsWindow.
Tools: /tmp/build.sh; /tmp/still.sh NAME ROOM '{json}' ... (stills of made states to ~/moth-notes/light-opus); /tmp/s1.js reload + title.
Next: tune the night, frame the hand's band as glass (fight.tsx), blows.ts + strikes.ts, cues, 2D pictures, tests, docs.
Tools moved to ~/moth-notes/light-opus-tools (another builder writes to /tmp/*.js too)
[2026-12-22 07:22] Blows committed. New tool: light-opus-tools/lab.mjs (contact sheets of blows drawn straight through show.ts+fray.ts locally, 0.6 s a frame; specs in tmp/*.json, labs.sh for the catalog). Pictures: games/mothlight/export-panels.mjs draws client/pictures/*.webp + cover.webp. coast.ts deleted.
Next: check in the real page (stills, title, intro, motion off, nowebgl), tests in packages/shell for quick/mood, adaptive resolution, docs, play by hand, merge main.
[2026-12-22 08:10] Merged main twice; end of fight told before the page turns; opening pictures reframed (1600x900, words on dark water), pictures/pip.webp = the 3D Pip on the new-crossing page; test types fixed. Tests green. mouse-run seed 2 regular on the build before the pages merge: 130 actions, two bosses felled, no page errors (light-opus/run-b). Waiting on w2 for run-c (same seed, current build, ~/lo/run-c, /tmp/lo-runc.log). Then: merge main if moved, final checks, clean w2, report.
[2026-12-22 08:50] Merged main again (sound), run-c won seed 2 by mouse (203 actions, no page errors), run-d 50 actions on the merged build clean. Driver on w2 stopped. Done; reporting.
