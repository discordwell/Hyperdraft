# T7 r2 p0 looker-rules: notes

## Start

- Lane: graphics lane of pelagic, head 1a80bc4ca (T7 r1 records, trunk merged at ee8f76bc7). Lane tree clean.
- Late notes read: LN2001..LN2094 (last row LN2094 at 2026-12-20T20:35:43Z).
- No notes file before this one; starting fresh.
- Plan: read r1 looker reports and verdicts, the rule rows, then build the stop copy and play it by mouse at two sizes and a phone size; read the gate.

## 20:55 setup

- Build: the lane's build at 1a80bc4c, made by the first-timer seat at 20:46 (`pnpm yard play --build`), copied to my
  scratch with the bundled play server; served by me on a private port. Not the first-timer's server.
- Gate at ee8f76bc7 (run/verdicts/T7.json, 20:44): blocking only `screen.phone-fits` (183 faults); art.screens band
  fails (57); page.look-alike, screen.covered advisory fail; scene-shown passes on 0 scenes.
- Code read: the client gives no `GameWords.terms`, no `GameClient.wiki`, no `GameClient.upgradesOf` (LN2092, LN2094
  are for this round's fixer). Term things carry bare ids (`the-fall`), the wiki's pages are `t:the-fall`: a held
  explanation on a term can find no wiki page. Cards `c:`, foes `e:`, relics `r:` match the wiki's ids.
- Browser jobs queued in the slot (frames, nogl, d1440 regular, d1024 hard, phone 844x390). Late notes re-read: LN2094 last.

## 21:14 waiting on the browser slot

- The first-timer holds the one browser slot since 20:46 (an interactive driver). My jobs wait in the slot's queue.
- Static reads meanwhile:
  - Bold's cause is never named: the preview says "The hunter grows bolder: Bold rises by n." and no line after the
    turn names why (synthesis 3.2 step 5, 3.4). Beckon's pull is not in the preview (3.2 step 5).
  - The kit is a word "Kit" with a tooltip naming its pieces (bar.tsx `Kit`), not the things shown (LN2016; ask
    T7-kit-held open).
  - page.look-alike lists 4 pairs; two kit pieces share one name, "The Squid Left Behind" (3/3 and 1/1, content/kit.ts).
  - phone-fits faults now 183 (92 clipped on run-keepsakes and run-harder; 91 rules at 11.89 px of 12): asks
    T7-walker-scale and T7-scroll-picture, as at r1.
- Late notes re-read 21:14: 94 rows, LN2094 last, none new.

## 21:50 first slot results (frames job failed on a wrong field; rerun queued)

- No WebGL (Chromium with WebGL switched off, no query), 1280x720, first fight: stage blank (plates, chips, hand only),
  313 page errors "Cannot read properties of undefined (reading 'validateRenderable')" in the Pixi chunks. The game's
  theatre throws as the p1 fixer made it, the shell's fallback is the Pixi StandardStage, and that fails the same way.
  LN2038 still fails live. Shot: scratch shots/nogl.jpg.
- Desk 1440 Regular and 1024 Hard, my guard-heavy policy: both lost fight 1 (81 s, 73 s). Every END TURN's preview
  matched what followed (health, the Bite, the bill 0/2/4/6, deaths, the hunt's meal, Bold +1). Bold's cause is never
  named, before or after (1024: Bosun struck into a kin's block, Rockfish guarded, Bold +1, line "The hunter grows
  bolder: Bold rises by 1.").
- Explanations: hover a hand card -> explanation; right click holds it; WIKI opens the in-game wiki at the card's page
  (RULES, ASK, Curl Up plain and practised). The fall's held explanation has no WIKI (bare id) and says "0 food on the
  floor. A follower dragged here eats from it." Maren's plate: no page. No RULES control on the title or run bar.
- BALANCE: before, tip "You hold 7 sources; the button says 5. 5 sources: 3 Glow, 2 Drift, for a curve of 1.5."; pressed,
  it removed my Heat and a Drift, stayed drawn and disabled with its marks.
- Phone 844x390 by touch: tap-tap and drags took; upright shows "Turn the phone.", turned back the run is where it was.
  A hold on a hand card opens Whisk's held explanation with WIKI, but the peeked card covers its words and half of WIKI.
- Late notes re-read 21:50: 94 rows, none new.

## 22:05 last slot results; servers closed

- Frames (1280): removal opens 9 cards with BACK (nothing cleaned, nothing paid), catch 75 before and after. Boss page
  and elite keepsake reward each draw one keepsake and no other way (B5.21-one-way-board, LN379). Unknown: two ways,
  price and gain on each button. Won ending: "The run is won." and nothing more. Scry's spoken name still says
  "discard" where the page says BOTTOM.
- Explanations probe: foe plates, intent chips, the Inked chip, END TURN, Bite, Ink, Mana, Hand limit, Spent pile and
  the shop's keepsake (Pumice) hold an explanation with no WIKI. A keyword in a card shows its term on hover; a click
  on it does nothing; a right click holds the card's explanation, not the word's. No word inside a held explanation
  opens a nested one. Right click on an offered card (reward, shop) shows the card as it is, never its practised face.
- Desk 1440 proposed orders: won fight 1, lost fight 2 (Jelly and Threads). Desk 1024 proposed orders: won three
  fights (Pack Squid, Jelly and Threads, Lancetfish), took Treasure (Lantern Shard, WIKI reaches r:lantern_shard),
  lost the Hard fight (The Long One) in 229 s. There Bold rose by 1, 2, then 3 with "0 of the hunt's strikes reaches
  you" and no line ever saying why; health went 14 to 0 in four turns. Preview matched all 31 turns of that walk.
- Totals: 4 desk walks and 1 phone walk, 0 page errors with WebGL on, 75 END TURNs whose preview matched what followed.
- My play server stopped; no browser of mine left. Late notes re-read 22:05: 94 rows, none new.
