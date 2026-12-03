# Art B (cleared): picture briefs fitted to the cleared treatment

Task: read every card and relic brief in `yard/tools/art/subjects/cards.json` and `relics.json` against the cleared card closing ("One subject, seen close, against a simple painted ground of two or three broad areas of colour, with no props, scenery or other figures") and the card strip (only the middle third of the height shows). Rewrite the ones that fight it; then a sameness pass by subject. Data only.

## Progress

- 2026-12-03: no notes file existed; starting fresh. Read worker.md, the cleared blocks.md, B2 notes.md, B style.md and packet-B.md, art-c-subjects and art-c notes, jobs.ts (CARD_FRAME, ICON_FRAME, withDetective), story §1-3, §10-11. Looked at the three composed cleared screens, the cleared haymaker and rye cards, the cleared flask, and the C pilot-3 card crops.
- Content has 111 cards and 56 relics; both files hold exactly those ids.

## Findings before rewriting

- jobs.ts `withDetective` tests `/\b(Augie|the detective)\b/`, case-sensitive. A brief that opens "The detective ..." gets no appearance block: in catalog/C/jobs.json card/bluff and card/deduce carry no look, card/jab and card/gumshoe do. Eight briefs opened that way (bluff, clear_your_head, deduce, dutch_courage, inside_man, lateral_thinking, leap_of_logic, talk_him_down). Not my path to fix; worked around in data: every brief that shows him says "the detective" in lower case. Reported to the coordinator.
- C cards that named a setting got extra people the brief never asked for (second_opinion and marked_bill grew a detective). Cleared asks for no other figures, so briefs name only the people in the act.

## Rules applied (read from the probe pictures and blocks)

- A card is one subject seen close: one object, one person, or two people where one acts on the other. No setting, no lamp, no furniture beyond the one surface an object rests on (the probe rye stands on a bar top and reads). The ground is two or three colour areas; a brief names it only where the mood needs a ground other than hot orange and violet (dawn cream, morning sun, moon blue, red neon, green felt, firelight, flashbulb white).
- The strip shows a wide band, so pictures are side-on, head-and-shoulders, chest-up, close on hands, low, or top-down. "Waist-up" became "chest-up" or "head and shoulders".
- Dropped: crowds, settings and light fixtures, silhouettes, cast shadows, "set in black", blind and stair-tread stripes, Deco ornament, cartoon motion lines and a comic starburst.
- Haymaker now follows the probe's own haymaker scene (the card the owner saw in the composed screens).
- Relics: one object, one material, one telling detail, and a colour where black or neutral grey would sink it (oxblood pen, red flashlight barrel, maroon sedan, navy umbrella). Grey metal named as cool blue-violet with a cream highlight where the metal is the whole object (lead pipe, skeleton key, telephone slug, iron liver). Hip flask kept word for word: it is the probe's own brief.
- Drink cards and drinking relics draw the name: Sacramental Wine is now the altar cruets, Bourbon a decanter, Hangover an ice bag; no picture shows an effect.

## Done (2026-12-03)

- Briefs kept in a scratch script with a subject tag and a change class per id, checked by script, then written sorted in the old format (one-space indent). Diff: 108 card lines, 33 relic lines.
- Cards: 111. Kept 3 (chalked_palm, loose_lips, low_blow). Trimmed 71: the same picture with the setting, lamp, crowd or extra props cut, a ground colour named, or "The detective" lower-cased. Recomposed 37: a new picture.
- Relics: 56. Kept 23. Trimmed 29: mostly a colour named for an object that was black or grey (fountain pen oxblood, flashlight red barrel, getaway car maroon, umbrella navy, typewriter dark green, violin case brown, little black book dark violet, dice red pips, prize belt red leather, rabbit's foot fawn, rap sheet violet-blue carbon, lamp pin plum flame) or a buff card given its own colour (check pale yellow, pawn ticket salmon pink, union card brick red); Deco border and sunburst dropped from the calling card, blank check and ward boss's card. Recomposed 4: ashtray (green glass), pawnbroker's loupe (no pawn tag, which was the pawn ticket's picture), press card (tucked in a fedora's band), reading glasses (gold half-moons, against the smoked glasses' round lenses).
- Sameness pass, sorted by subject tag (hand-object 24, object 16, figure 15, blow-head 13, blow-body 12, drink 10, detective 10, pair-talk 9, animal 1, view 1). Pairs fixed: three pours (shot of rye, coffee royale, sacramental wine: wine is now the cruets), two tin cups in gloved hands (coffee royale now on a dashboard), two "pops him on the nose" (gumshoe now to the ribs), two officials with envelopes (old partner now holds out a flask), two men lying down and two light bars across eyes (hangover now an ice bag), three things held up to the light (cross check now top-down), two revolvers (master plan now two hands on the blueprint), three flat caps (bluff a slab-faced heavy, dragnet the striped jersey, cheap shot a bowler), sucker punch's derby (now a raincoat and notebook), three men ducking or covering (theory now struck from three sides), two men backed against a wall (closing in has no wall), three pins pushed into things (marked bill back to the light), filing drawer vs desk-drawer relic (relic now holds only a bottle), two cream gilt cards (calling card plain). A word-overlap check over all 13,861 card and relic pairs: highest 0.24, and every pair above 0.15 shares only the grey-metal colour phrase or a material word, not a picture.
- Checks: `pnpm art:catalog B --out <scratch>`: card briefs 111 of 111, relic briefs 56 of 56, every card and relic prompt contains its brief verbatim, and all 19 briefs that show the detective get his look appended (before, 8 of them did not). `pnpm exec vitest run --config tools/art/vitest.config.ts`: 20 of 20. The catalog/B job files under art-runs were not overwritten.

## Least sure

every_angle (mirror repeats are hard and fight "no scenery"), theory (three flying things from three sides may paint as clutter), process_of_elimination (three men; without the height stripes a line-up may not read), mutual_friend (three people against "no other figures"), peephole (a fisheye circle squeezed into the middle third), sacramental_wine (two small cruets may read as oil and vinegar), needle_beer (the needle may come back as a syringe), crowd_control (the crowd is only implied by bowing doors), relic press_card (may read as a hat relic), relic loaded_dice (the drilled hairline is invisible at icon size). Runners-up: marked_bill (pinpricks at strip size), calling_card (a plain ivory card may read as nothing).
