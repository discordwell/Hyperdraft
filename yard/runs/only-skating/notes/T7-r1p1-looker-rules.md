# T7 r1 p1 looker-rules notes

- Read worker.md, brief, run.json theme, late-notes.md (LN257..LN393, 56 rows at start).
- Lane: the graphics lane of only-skating (yard-trunk-lanes/only-skating/graphics). Scratch: the seat's scratch under the lane scratch tree.
- Read p0's fixer and verifier reports as what the builders say. Lane head df9abd44e with the fixer's changes uncommitted.
- /tmp handoff file names no only-skating commit: RENDERER null is right by LN369.
- Next: build and serve the lane's client (yard play --build), play by mouse at 1440x900 and 1024x768 with Playwright in the browser slot.
- Play server: I started it (yard play --build --port 0 gave 4840, pid 55767); kill it at the end.
- Browser slot held by looker-first-timer at 08:38; my probe waits in the slot queue. Reading code against rows meanwhile.
- Scratch tools: probe.ts (title probe) and walk.ts (plays by mouse from the title by each legal action's gesture, a simple policy, shots and a log). Both queued in the browser slot (one slot, three lookers).
- Code read: no card makes a pending choice (L100 moot in this pack). Composed screens in final/ predate the fixer but the stage gate remakes them when the build stamp differs (harness/run/records.ts), so not a finding.
- Grep of client/content/bible/mechanics: no Warhammer 40,000 name; bible field "trope: the daemons" is internal.
- Correction: the play server at 4840 (pid 55767) is the first-timer looker's by their notes (their yard play --build started it; mine found it serving the same build). I leave stopping it to them; I start no server of my own.
- The gfx loop's shots (packages/shell/gfx/out/only-skating, 23:23, after the last client edit) are of the current client: I read them while the slot is held.
- Found so far (to confirm live): (a) reward and shop cards say ATTACK/SKILL on their art band (views.tsx Offered draws Card without kindWord false); (b) shop part PATCHWORK DECK's name cut at its tile's edge (PartForSale fixed 168 wide) at 1440x900; (c) the owner's line at a let-off goes only to the screen reader's live region (beats.tsx letOff is a bare hold; debtTell words go to LiveRegion sr-only) - queued letoff.ts to watch the replay; (d) the sticker reads "Ride on" whenever a trick is in the line (L61-dress plain words); (e) title is the shell's plain page, not the zine cover screens.json names; (f) gods/taken and gods/refused bible lines are read by nothing.
- (g) every scene picture without a final is one drawing: the act's skyline and Scuff alone (standins.tsx scenePicture); the speakers (Velvet and Wheels at a1-home, an Attendant and Lord Alabaster at a1-mid) are never drawn though finals or stand-ins exist for them. Only panel.intro_city and panel.act1_lift are painted.
- (h) the ending page is "You won"/"You lost" and TITLE on a bare page.
