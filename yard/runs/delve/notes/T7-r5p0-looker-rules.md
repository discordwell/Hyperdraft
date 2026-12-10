# T7 r5 p0 looker-rules: notes

- Start. Late notes LN1..LN38 read. Lane graphics at 2e351b611 (trunk merged into r4 checkpoint 8da5ff084), tree clean.
- Read r4 looker-rules and r4 fixer reports. The trunk merge changed narrate.ts (actStarted now pushes e.panels; new actEnded) and text.ts (hot tip tag).
- Built head 2e351b611 into scratch lr5/dist; play server :4977, driver :4978 (one browser). Hard run, 1440: Fold (won t3), Bread Store (t2), Three Wolves (t2). Resized to 1024: Ice Cave (t5). Forecasts matched every Work.
- Finding (w1): night-thing mark on a foe the row fells says "The light in your row won't do that." while the narration says it shies (table.tsx marksOf, fight.tsx:572 lost = next.lost which is false when down). Three Wolves t1: Lamp, Pick, Swing, DH.
- Finding (w1): a wall laid this turn shows no forecast of the health it stands with (course.tsx Built only for standing walls). Ice Cave t1 Swing+Wall -> 15, nothing shown; Thaw crush 24.
- Routed, seen: run page with one choice (Ice Cave only, A1/LN28); narration HP and felled-foe naming (asks open).
- Late notes re-read: LN1..LN38, unchanged.
- Played on: Bear (t2), Tor (t6, boss fell t3, wolves after), seam to Act 2 at 1024 (act card clear of intents), Salt-Eels (t2; Lampstone before 2x9 -> after tag 2x6, r4 finding 1 fixed; wave eel 3 came in unseen), Road-Crawlers t1 with resize sweep mid-Work (no blank or jump; keyline double at 1440).
- Finding (w2): winning row still shows rim/face "This row wakes something... comes in a turn or two" (fight.tsx 269, course.tsx 294 ignore won). Bear t2: RtG, Swing, Pick, Light the Room; narration "never came".
- Finding (w2): slate Pick on the Salt face hits (correct, 2.9) but the face chip and block words say it digs (course.tsx 158, 178). Same as first-timer F1.
- Finding (w2): Salt-Eels' wave eel never drawn (table.tsx 359). Same as first-timer F2.
- Finding (w1): carried reason line on every told arrival (fight.tsx 229, 253). Tor t2.
- Regular run at 1024 from the title with a saved run: warning shown, one Work. Motion Off checked. hall-8 at 1024: ten cards 80 px side by side, no overlap. Endings by frame.
- Client tsc x2 clean, vitest 222/222. Replay: 1 run, 111 decisions, 0 refused (final hash checked by replay.ts).
- Late notes re-read: LN1..LN38, unchanged.
- Report written: results/T7/r5/p0/looker-rules.md. Browser and server closed. Final late-notes read: LN1..LN38, unchanged.
