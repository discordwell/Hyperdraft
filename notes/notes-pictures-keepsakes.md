# Keepsakes' pictures: notes (branch pelagic/pictures, worktree ~/wt/pictures)
- Plan: skin/treasures.ts is a registry (id -> drawing); drawings in skin/treasures/{kit,shells,stones,metal,vessels,bones,cloth}.ts. Fallback grey stone only for an unknown id.
- Sheets: in ~/play/pictures: node --import ./hook.mjs relics.ts && node shot.ts relic relic48
- Ids are the content's with _ for -. 56 in the game, 65 in all.
- 08:16 first drawing of all 65 committed. quick.ts (in play/pictures) draws sheets with rsvg-convert, no browser: `node --import ./hook.mjs quick.ts q48.png 48 all 17`.
- To redo after the first look: blot (a virus), mussel, moon snail collar (a person in a cape), ambergris (a face), music box (a question mark), rusty bell (a megaphone), ash tray (soup), jawbone, crab claw, scrap (a moon), bill chip, mooring rope (a ribbon), gizzard, spines, rib cage, sail's mast.
- A gradient on a straight vertical or horizontal line does not draw (its box is flat): use a plain colour there.
- 08:19 second drawing pushed (1b284a3b2), board line posted. near.ts (no browser) names the pairs most alike, the smallest, and what touches its edge. Next: a last hard look at all 65 at 120 and 48 px, the browser sheets, final board line, report.
- 08:20 third pass pushed. Left: browser sheets (relic.png, relic48.png), board line, report.
- 08:21 done: 50097baf2 pushed, browser sheets drawn and looked at, board line posted. Weakest: Ambergris, Bill Chip, Torn Sail.
