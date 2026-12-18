# A3 r1 p1 author-9-p-giveaway (P-giveaway): notes

- Started. Lane: yard-trunk-lanes/harness (branch yard/beast/A3), shared with the other parts. My paths: yard/games/beast/mechanics/cage/pool/giveaway.ts, mechanics/cage/ops/giveaway.ts, test/pool/giveaway.test.ts.
- Read: worker.md, brief, contract report, synthesis 5.9 / 6 / 7 / 8.1 / 9 / 10, fixer F1/F2/F4. Late notes read at start: 131 rows (LN6..LN416, S1-Q1, S1-Q2).
- Scope: 8 cards (give_away, bargain_bin, gift_card, clear_shelves, bars_house, warehouse, giveaway, bury_tape); 6 words (scareByUsed, barsByUsed, hypeByUsed, scareLooseByUsed, giveAll, giveaway); the used-up count (CountDef); trophies gift_bag, donation_box, prize_wheel, clearance.
- Built pool/giveaway.ts (8 kinds at the skeleton's shape, synthesis numbers) and ops/giveaway.ts (6 words, the used-up count, Gift Bag, Donation Box, The Prize Wheel, Clearance Sale). Hearing: at beforeLoud, the card itself if used up and the pile's gain since (give-aways); `heard` = pile once the card is done.
- giveaway.test.ts at baseline 15/16: the spike's two faults are other parts' (free_samples, prize's group).
- Found: port.ts useUpHand calls removeFromHand while the warehouse resolves (core throws). P-rules' path: report to integrator; regression test in my file.
- Late notes re-read: 131 rows, none new.
- Bury the Tape over cards.words (43): dropped its topdeck (draw 2/3), Hype first (look-alike with Give It Away). BGE's power leads (look-alike with Bump etc.). Both skeleton deviations: report for the integrator.
- Checks in lane: card-words pass, text-from-data pass, player-text-words pass, scales-said fails on others' cards only, scales pass, mechanic.contract pass. page.look-alike throws on the port.ts useUpHand bug.
- Filed graphics asks: A3-card-{give-away,bargain-bin,gift-card,clear-shelves,bars-house,warehouse,giveaway,bury-tape}, A3-used-up-hover.
- Late notes re-read: 131 rows, none new.
- Art handoff written to run/art-handoff.* (110 added across parts; mine: 8 cards, 4 relics).
- Report written: run/results/A3/r1/p1/author-9-p-giveaway.md. Tests: 36 of 38 pass (skeleton shape for my two deliberate changes; port.ts useUpHand regression).
- Late notes re-read before finishing: 131 rows, none new.
