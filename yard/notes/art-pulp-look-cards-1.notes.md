# art-pulp-look-cards-1 notes

Task: QA the first third (sorted keys) of card pictures in catalog/B/generated.json (kind == card, 111 cards -> keys 0..36).
Output: art-runs/yard-noir/qa/B/cards-1.json

Share (37): card/absinthe .. card/duck
absinthe ace_in_the_hole ahead_of_the_story applejack back_alley_rules bad_temper bar_brawl bathtub_gin
beat_him_to_it black_coffee bluff bourbon brass_tacks bruise burned_bridges canvass case_board case_file
chalked_palm cheap_shot clear_your_head closing_in coffee_royale cold_feet combination con_artist crime_scene
cross_check cross_reference crowd_control deduce dig_up_dirt double_cross double_dealing double_shift dragnet duck

## Judged (key: verdict)
Method: each card judged on its whole raw picture (1200 px wide, the 3:1 window marked) and on the face's 3:1
window (review.py: height = width/3, centred, object-fit cover) at 300 and 138 px; hue.py run on every window
(scratchpad); cream grounds measured (hue 82-91, C* 28-32: cream, not apricot); Augie cards checked against
raw/B/sheet.augie.png, closing_in against sheet.ragman.png. Corners of every window checked for signatures: none.
Raw sizes: 2172x724 is the whole window; 1774x887 and 1672x941 lose their top and bottom on the card.

- absinthe pass; ace_in_the_hole REJECT (whole non-Augie detective where a hand was asked; same man/ground as
  double_cross); ahead_of_the_story pass; applejack pass; back_alley_rules pass; bad_temper pass; bar_brawl pass;
  bathtub_gin pass; beat_him_to_it pass; black_coffee pass; bluff REJECT (thumbs-up at the heavy, not a thumb back
  over the shoulder; heavy's shut eyes read smug; same layout and ground as closing_in); bourbon pass;
  brass_tacks pass; bruise pass; burned_bridges pass; canvass pass; case_board pass; case_file pass;
  chalked_palm pass; cheap_shot pass; clear_your_head pass; closing_in REJECT (the Ragman is not his sheet: no
  grey cap, young frightened face, quilt patches not whole coats; fist cut by the window top); coffee_royale pass;
  cold_feet pass; combination pass; con_artist pass; crime_scene pass; cross_check pass; cross_reference pass;
  crowd_control pass; deduce pass; dig_up_dirt pass; double_cross pass; double_dealing pass; double_shift REJECT
  (mud blotches read as camouflage, a soldier yelling); dragnet pass; duck REJECT (bottle above the card window)

Mix-ups named: ace_in_the_hole vs double_cross (same blue-suited man in a grey fedora, red tie, bottle green):
ace_in_the_hole rejected as the weaker. bluff vs closing_in (Augie left facing a man right, bottle green): both
rejected on their own faults; bluff's amend moves it to cream. Near but distinct: ahead_of_the_story vs case_file.

Result: 37 seen, 32 pass, 5 reject. Verdicts: art-runs/yard-noir/qa/B/cards-1.json.
Not moved to rejected/B: this step only judges (as the sibling look steps did); log.md is shared.
