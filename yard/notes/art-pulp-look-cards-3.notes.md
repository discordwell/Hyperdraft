# Art pulp look: cards, last third (2026-12-03)

Task: judge the card pictures whose keys, sorted, fall in the last third of the 111 `card/*` keys in
`art-runs/yard-noir/catalog/B/generated.json` (indices 74 to 110, 37 keys). Verdicts go to
`art-runs/yard-noir/qa/B/cards-3.json`. No generation, no prompt changes.

Share (37): night_owl, night_shift, off_the_books, old_partner, paper_trail, peephole, pick_the_lock,
process_of_elimination, rainy_day_fund, rotgut, rough_up, rumor_mill, sacramental_wine, second_opinion,
shoe_leather, shot_of_rye, sleeve_card, smoking_gun, snap_judgment, snoop, spit_on_your_hands, squeeze,
stack_the_deck, stakeout, sucker_punch, sweet_talk, talk_him_down, telegraphed, the_fix_is_in,
the_long_con, theory, throw_him_out, tip_off, train_of_thought, twist_the_knife, under_the_table, walk_it_off

Method: each card is judged on its whole raw picture and on the face's 3:1 window (review.py: height =
width/3, centred, object-fit cover) at 300 px and 138 px. Raw sizes: 2172x724 is the whole window;
1774x887 and 1672x941 lose their top and bottom.

## Judged
Correction to Method above: the game view is skin B's card window, which is 2:1 (Card.tsx `artH`, `bar`;
object-fit cover; client-skin-b notes: "2:1 picture window (middle of the 3:1 strip)"), so a 3:1 picture (2172x724)
loses its outer sixths left and right. Each card was judged on the whole raw picture, the 2:1 window (primary,
game view) and the 3:1 window (skin A, and skin B's strip when long text shrinks it), at 300 and 138 px. Previews
are in the session scratchpad only. No raw file was touched or moved (siblings leave moves to the coordinator).

- card/night_owl: pass
- card/night_shift: reject (faults [2])
- card/off_the_books: pass
- card/old_partner: pass
- card/paper_trail: pass
- card/peephole: pass
- card/pick_the_lock: reject (faults [2])
- card/process_of_elimination: pass
- card/rainy_day_fund: pass
- card/rotgut: pass
- card/rough_up: reject (faults [6, 2])
- card/rumor_mill: pass
- card/sacramental_wine: pass
- card/second_opinion: pass
- card/shoe_leather: reject (faults [6, 2])
- card/shot_of_rye: pass
- card/sleeve_card: pass
- card/smoking_gun: pass
- card/snap_judgment: pass
- card/snoop: pass
- card/spit_on_your_hands: pass
- card/squeeze: pass
- card/stack_the_deck: reject (faults [1])
- card/stakeout: pass
- card/sucker_punch: pass
- card/sweet_talk: pass
- card/talk_him_down: pass
- card/telegraphed: reject (faults [6])
- card/the_fix_is_in: pass
- card/the_long_con: pass
- card/theory: pass
- card/throw_him_out: pass
- card/tip_off: pass
- card/train_of_thought: pass
- card/twist_the_knife: reject (faults [2])
- card/under_the_table: pass
- card/walk_it_off: reject (faults [2])

Mix-up pair: snoop and walk_it_off (Augie alone, chest-up and side-on facing right, hunched in the tan coat, a hand
by his face); walk_it_off is the weaker (it reads as pondering, not shaking off a punch) and is rejected. Also near:
off_the_books and paper_trail (both signal red with a green ledger and cream paper), but one is hands and the other a
face, so they stay apart at 138 px.

Systemic finding for the coordinator: the catalog asks for a 3:1 card (jobs.ts SIZE.card [1536,512], CARD_FRAME
"everything that matters inside the middle third of the picture's height") while skin B shows the middle 2:1 of the
strip. In this share 18 cards came back 3:1, and 9 of them lose something named at their sides in the 2:1 window. Three
are rejected for it (night_shift, pick_the_lock, twist_the_knife); the other six still read (smoking_gun,
spit_on_your_hands, sleeve_card, sucker_punch, theory, throw_him_out). The frame line, not each brief, is
the lasting fix: keep everything that matters inside the middle two-thirds of the width as well as the middle of the
height. The tool also returns 2:1 (1774x887) and 16:9 for the same 3:1 request.

Done: 37 judged, 29 pass, 8 reject.
