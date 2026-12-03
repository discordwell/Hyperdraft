# art-pulp-look-places notes (2026-12-03)

Task: judge every background, story panel and bust of style B pulp (no generating, no prompt changes).
Verdicts -> art-runs/yard-noir/qa/B/places.json ({ key, file, verdict, faults, why, amend }).

Share (46, every key in catalog/B/generated.json of kind bust, bgDistrict, bgCase, panel):
- bust (16): augie dot ida tuesday strand rosa doc benny hale june leon lottie stanley sorkin bridget haller
- bgDistrict (5): flats narrows lantern_row cut crown_hill
- bgCase (22): a_clean_pair_of_hands a_truck_off_pier_nine_act1 ashworth_study big_sals_back_office
  closing_time_at_the_anchor dips_on_the_trolley_act1 fulton_street_at_dawn night_court
  rats_in_the_coal_cellar_act1 shell_game_act1 smoke_over_tar_street somebodys_been_in_her_room
  sorkin_writes_everything_down sorkins_vault the_gray_homburg the_ledger_cage the_paddy_wagon_act1
  the_ragmans_cart_act1 the_roofs the_school_on_cable_street two_drunks_swinging_act1 wine_cellar
- panel (3): room9 ball ending

Method: each image opened full size with Read. Plates also composed with sprites (Augie idle + three enemies the case
stages, from matte/B, heads 40% feet 82%, review.py's own functions imported) into the scratchpad, and measured
(band_lum, behind_heads_p95, hue.py and hue at any lightness). Busts judged on their matte over grey and the band.
Scratch only; nothing written under raw/, matte/ or style/.

## Judged (key: verdict)
Plates (27; composed in scratchpad places/pair.*.png; lit share behind each slot measured against the probe's four
kept plates, which themselves show heads against lit wall at 38-45%):
- bg/district/flats: pass (weak: the viaduct arch's lit foot dips to ~50% behind the detective's head; head reads)
- bg/district/narrows: pass
- bg/district/lantern_row: pass (marquee pillar left of the detective, not behind)
- bg/district/cut: pass
- bg/district/crown_hill: pass
- bg/case/a_clean_pair_of_hands: pass
- bg/case/a_truck_off_pier_nine_act1: pass (raining, painted streaks, reflection below the detective's feet as the probe's alley)
- bg/case/ashworth_study: REJECT (grey marble fireplace mid-band swallows the Butler's grey trousers; lit armchair at the detective's slot reaching below his feet)
- bg/case/big_sals_back_office: pass
- bg/case/closing_time_at_the_anchor: pass
- bg/case/dips_on_the_trolley_act1: pass
- bg/case/fulton_street_at_dawn: pass (heads against lit facades as on the probe's dawn screen)
- bg/case/night_court: pass
- bg/case/rats_in_the_coal_cellar_act1: pass
- bg/case/shell_game_act1: pass
- bg/case/smoke_over_tar_street: pass (orange ground named by the scene)
- bg/case/somebodys_been_in_her_room: pass
- bg/case/sorkin_writes_everything_down: REJECT (fur coat hangs from the high hook down to ~50%, behind the third enemy's head)
- bg/case/sorkins_vault: pass
- bg/case/the_gray_homburg: pass
- bg/case/the_ledger_cage: pass
- bg/case/the_paddy_wagon_act1: pass
- bg/case/the_ragmans_cart_act1: REJECT (floor painted pale cream, not the band's indigo; lit rag heap 31-55% behind the first enemy slot)
- bg/case/the_roofs: pass
- bg/case/the_school_on_cable_street: REJECT (benches run behind every slot with feet below the figures' feet line: every figure stands on a bench; chalkboard dips into the band behind heads)
- bg/case/two_drunks_swinging_act1: pass
- bg/case/wine_cellar: pass
Panels (3, raw full size; hue.py): room9 pass (green 27% leads), ball pass (Act 3 stipple; chandelier is the one
focal), ending pass (manila file named; orange 32% is the file).
Busts (16; matte over grey, Prussian, plum and the interface black; all real alpha, 1 component, edge_px 1-2,
margins >= 8 px, RGBA): augie pass (matches sheet.augie: crushed brown fedora, cream band, golden tan coat, brass
button, red tie, stubble, faces right), dot, ida, tuesday, strand, rosa, doc, benny, hale, june, leon (matches
sheet.mack), stanley (black eye and a drop of blood at the lip: not gory), sorkin, bridget, haller (matches
sheet.goon): pass. lottie: REJECT (the pair a player would mix up: Lottie and Bridget, both young brunettes in a
blue dress and white apron; Lottie is the weaker, her look is not fixed by the story).
Second look-alike pair noted: district cut and the_ragmans_cart (cream sky, indigo band, crane, ship at the left);
the cart is rejected already.

## Result
46 seen, 41 pass, 5 reject: bg/case/ashworth_study, bg/case/sorkin_writes_everything_down,
bg/case/the_ragmans_cart_act1, bg/case/the_school_on_cable_street, bust/lottie. Verdicts with faults, why and amend:
art-runs/yard-noir/qa/B/places.json. Not moved to rejected/B: this step only judges (as the sibling look steps did);
rejected/B/log.md is shared and the regenerating stage moves the raws and writes their lines.
Weakest passes, to watch: flats (lit arch foot behind the detective's head), fulton (shadow line slants to 48% at the
left, heads against lit facades as on the probe's dawn), ledger_cage (mesh faint in the band), dips_on_the_trolley
(lit roof edge at hat height). Most of the young women's busts share one face (dot, rosa, june, bridget, lottie).
