# polish: deeds (points 11, 16). Checkout ~/w/road, branch moth/deeds, worker 4
- Saves of all 18 choices: ~/moth-tools/states/ds-<choice>.json (darksave.ts). Films: ~/moth-tools/films/deeds-*.js. Before = prefix s0 on dist-sea29.
- Design: an answer's step is played by the replay (cue table) with the dark page still standing (model.shown = before); a pure `deedOf(before, after)` lays the parts (given first, then got) with contact times; the page draws them over the painting, cues sound them, holds pace them. A press ends it (beat `pace` press "ends").
- Done (09:55-10:10): client/road/deed.ts (parts and times), spots.ts, deeds.tsx (drawing), skin/deeds.ts, audio/deeds.ts; hooks in beats.tsx (deedBeats), audio/cues.ts (soundsFor), slice (deed, landed), views Bar (gold, deck, most health and lantern change as they land). First film d1 good. Lives noted by Paint and carried in <metadata> (skin/pictures/lives.ts); a picture with its light taken (`out`: falselight, window, keeper). living.ts = point 16 overlay; audio bed `near`.
- Next: films d2 (desk, phone), then tests, commit, push; then ten still seconds of cove, shop, wreck, events.

10:27 done: 11ffca755e (deeds + living), then burn card from where it was picked, moths' motes, merge of moth/next (cues.ts conflict: imports only). 234 client tests, 378 game tests green, types clean. pushed to moth/deeds.
films seen good: d2-deeds-a..c, d2p, d4-deeds-d + phone, d3/d4-live-*. press skips (d4-deeds-e). Running: d5-deeds-e (fast, off), d5-deeds-f (wreck relic, names gold, shark throw, window sleep) desk+phone, d5-live-h.
cost (own processor time, deeds-cost.mjs): rests 6 s 60 ms/s against 30 in sea29 where the page's clock runs; no task longer than the old build's.
next: look at d5, compare sheet beside sea29, merge again if moth/next moved, report.

10:38 merged moth/next 496d8f9077; relic row and lantern now change as the thing lands; no flicker over Pip on the lost page.
For whoever merges this with moth/one-pip (3 files conflict: road/place.tsx, road/skin/pictures/index.ts, kit.ts):
- kit.ts pip(): keep one-pip's figure, and also note it: lives.pip = {x, y, h, lamp: flameOf(who)}; if he stands lit, lives.lamps.push({x: lamp.x, y: lamp.y + 13, h: 26}). Both sides made a `shine`; it is the same function, but mine returns "" never, and glow() returns "" when `dark`. glow must still record one-pip's lights.
- place.tsx Painted: replaceChildren(canvas, living, cast) in that order; deeds.tsx puts the picture without its light right after .road-living, so Pip stays in front of it. paint(): keep both `lives.set` and `standing.set`; the "-out" pictures need `standing` too or `standing.get(key)!` throws (give them []).
- index.ts: picture(id, act, out).

10:43 finished: moth/deeds pushed, moth/next (496d8f9077) in it, 239 client + 378 game tests green. Sheets ~/results/deeds/deeds-kinds.png, deeds-places.png, deeds-old-new.png.
