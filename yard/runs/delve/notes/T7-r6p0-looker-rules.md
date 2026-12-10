# T7 r6 p0 looker-rules: notes

- Started. Read worker.md, the brief, late notes LN1..LN41 (T7 rows: LN25, LN31, LN33, LN34, LN37, LN39). Lane: yard-trunk-lanes/graphics.
- Read r5 looker-rules and r5 fixer reports. Scratch: <scratch>/lr6/.
- Lane graphics at ef8e30b5a (r5 checkpoint + trunk with HH merged), tree clean. Built into <scratch>/lr6/dist, play server :4987, driver :4988 (one browser).
- Hard, 1440: title, intro, Fold (won t3), Stones Get Up (t2). 1024: Ice Cave with Set a Prop (5 blocks, face moved, draw 7; won t2), Three Wolves (won t4, Struck Lode). Forecasts matched every Work.
- Finding (w2): the width glyph draws two blocks under a span; a card shows it once per block, so a width-1 card shows 2 blocks, Mattock 4, Sledge 6 (glyphs.tsx:83, table.tsx:885 faceLine). LN31(3) "width seen on its face".
- Finding (w1): DIGS chip "digs 4 of its 4 ... instead of hitting" while the Mattock's second fire (swing through) hits 12 (Stones t1).
- Seen, routed: HP in live line, "you take 17: ... 7 off your HP" (chassis), felled wolf named as actor (T7-narrate-felled), Set a Prop on the Fell (T7-prop-on-fell), run page with one choice (A1), Undo tip at start (T7-undo-start).
- Late notes re-read: LN1..LN41, unchanged.
- Played on at 1024: Woken Bear (carried tell; won t2; r5 F5 carried reason now only on the carried arrival: holds), Great Tor (batter on intent and in the log; won t4), seam to the Salt (act card only), Salt-Eels (wave drawn waiting from t1: r5 F3 holds; face says "if it fires at bluesilver or higher": r5 F2 holds; light ends Ravenous: after tag 12).
- Finding (w2): a foe that came in this turn (just in, rule 54 / L117) shows its intent ("Lash: hits you 2 times for 8") and the after tag "The foes act after that."; it does not act. Salt-Eels t4: the told eel (65) came in, Wren took nothing. table.tsx:725 intentOf ignores e.justIn; observe.ts says "The screen says so beside it". The text game says "just in, does not act this turn".
- Finding (w1): Tor t2, a just-in wolf in the dark with a lamp laid: tag "It loses its move, so it does nothing when the foes act" - it sat out anyway; the shy took its turn-3 move.
- Salt-Eels on to t6 (wave in when the room fell; told 80-eel from Light the Room's ring told after). Stopped the Hard run there. Replay: 1 run, 83 decisions, 0 refused (hash per step).
- Frames (?hooks=1) at 1024: hall-row (glare, 6 blocks), hall-8-row (8 blocks, nothing clipped; Lampstone on the face "covered"), fell-face-wall (covered face), both endings (one line each, A1). Resize sweep 1024/1440/1280/1920 during a Work: no blank, no jump.
- Client: tsc x2 clean, vitest 238/238. Gate verdict at ef8e30b5aaca read (every gate passes; art.screens band 14/20; cold-read examined 0).
- Finding (w1): the forge took two raises in one visit after Three Wolves (8 ore: Drystone Wall, then Chisel); synthesis 4.3's workbench "two pieces a visit" implies one. Gameplay lane (forge.ts forgeMenu offers while ore lasts).
- My driver wrote one stray shot into the lane (yard/shots/10-fold-t3.png, relative path); moved it to scratch, lane clean again.
- Browser and server closed. Late notes LN1..LN41, unchanged. Writing the report.
