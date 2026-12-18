# G2 r2 p0 fixer: notes

Lane: graphics at a3eed3557 (clean at start). Late notes read at start: LN6..LN416, S1-Q1, S1-Q2 (G2 rows: LN399-LN402).

## Findings to take (from the three lookers)

- R1 / F8: a won fight's cell pay told only in the live region (reward page).
- R2: the book's Cut the Bars leaves out the bars it cuts (history.tsx moveLine).
- S1: small faces' chips over the card's name (views.tsx SmallFace/Bare, fight.tsx FaceNumbers).
- S2: deck drawer copy badge under the next row's rarity pin (views.tsx Deck).
- S3: three-beat caption ragged at 1024 (dress.tsx).
- S4: end card's "YOU WON THE RUN!" small under an empty band.
- S5: "+N" trophies hover is one run-on paragraph (fight.tsx MoreTrophies).
- F1: first door shut on two draws two cells while it shuts (table.tsx cellGroups).
- F2: Peer Pressure chip "50 x" (scareByPush percentage).
- F3: Unboxing+ words cut in the hand at 1280x720.
- F4: walking past a Hard room: say where it waits (behind.ts walksPast).
- F6: bare faces: Buffering blank; names broken mid-word; Turn It Up drops its draw.
- F7: Hype's hover leaves out Turn It Up's draw.
- F9: starter cards carry no rarity mark.
- F5 (days' job, T7-days-job), F10 (Unknown room, A1-optional-steps): asks.

## Progress
- F1 done: table.tsx cellGroups cuts the rest as one cell when the page's obs has cellHeads [] (only undefined stands each alone); CageTold.shut (slice.tsx toldAfter on `shut`/`taken`) and fight.tsx cageNow/shutOn draw the plate emptied through the door's beat. Test: fight.test "through the beat of a fight's first door on two ..." (fails without: [[2],[3]]).
- R1/F8 done: engine.tsx paidOf -> BeastObs.paid (tail of the block on his row, value.ts cellPay); facts VALUE.paid; views.tsx CellsPaid under the reward heading (cells' heads x heads = +pay, cageLine behind a hover); PRIZE_LINE names the square. Test: fight.test "draws on the reward page what a door on two paid ...".
- S1/S2 done: fight.tsx FaceNumbers packs numbers, Loud chip and copies (packMarks/bareMarks) at the face's foot under the name's measured foot (views.tsx Bare: ResizeObserver on [data-card-name]); tiers all whole/small, no Loud, copies only, none. LoudOver's `under` mode and the corner Copies badge removed. Tests: rooms "stands its numbers and its Loud chip under its name ...", "counts a drawer's copies among the face's marks ...".
- F2/F6 done: table.tsx CardNumber.as share|every (Peer Pressure "½×push", Turn It Up "draw 1/4 hype"); junk wears a lost mark. F9 done: skin.tsx tags for starter (paper) and special (dark steel); look.test checks every tag.
- F4 done: behind.ts CLIMBS (the flag's meaning: front gate) on the bar tip, an open room's hover and a room walked past; test holds it to content FLAGS.
- R2 done: history.tsx movesOf/moveLine say the cage op via enemyOpText. Test: history "say every move's work in the book ...".
- F3 (Unboxing+): cause is the shell Card's upgraded inner frame at 5 px over a narrow face's 5 px pad -> ask to harness.
- S3 done: fight.tsx fitLines/captionsAt cut a beat that would wrap (mean advance 0.46) into even one-line pieces. Test: fight "cuts a line said over the stage ...".
- S4 done: views.tsx Ending: the won end card says WON_WORDS in the lines band. Test: rooms "ends a won run on the end card" extended.
- S5 done: fight.tsx moreTrophiesTip, a trophy a line (TipWords.extra). Test: run-pages "names each folded trophy ...".
- F7 done (client words): cage.tsx HYPE_INTO in HYPE_UNREAD and the Hype keyword. Count says -> ask G2-hype-says.
- Asks filed: G2-plus-frame (harness, F3), G2-syllable-x (harness, F6 names), G2-hype-says (gameplay, F7), G2-event-room (gameplay, F10).
- Next: full client suite, pnpm gfx, gfx:input, gate.
- Loops on one build: gfx green (377 s, 165 frames, 26/26 plants), gfx:input green (47 specs), suite 447/447. Gate: same 46/5/85 faults as run/verdicts/G2.json (harness asks). Probe (scratch tools/probe.ts): no marks over a name at decks 20-40, 1024 and 1280; every caption one line.
- Extra: deck drawer first row keeps TAG_ABOVE under the toggle (starters now tagged); MARKS_FOOT 8. Asks: + G2-tenant-man (gameplay).
- Report: run/results/G2/r2/p0/fixer.md. Late notes at last read: 131 rows, unchanged since start.
