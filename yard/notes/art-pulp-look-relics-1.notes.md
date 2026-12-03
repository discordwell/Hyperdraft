# art-pulp-look-relics-1 notes

Task: judge the relic pictures whose sorted keys fall in the first half (pass/reject), write
verdicts to art-runs/yard-noir/qa/B/relics-1.json. Generate nothing, change no prompts.

## Share (2026-12-03)

56 relic keys in catalog/B/generated.json; first half = 28 keys, ashtray .. loaded_dice
(second half starts at marked_deck). relic/brass_knuckles has no image (3x moderation_blocked).

Gate note: generated.json's matte gate fails 25 of these on "fringe 3 px"; gate_edge (edge_px <= 2,
packet B's key-colour rule) passes for all 27 made. components = 1 for all.

## Judged (key: verdict)
How judged: each matte composited large on grey, and at 128/64/48 px on navy, cream and wine (scratchpad
panel.py); a strip of the look-alikes at 64/48 px on slate; hue.py on all 27 mattes; wood/brass median HSV.
Kept probe relics (B3/sprites hip_flask, four_dollars) looked at first for the bar.

- ashtray: pass (4 stubs, not 3; invisible at 64 px)
- bar_tab: pass
- bellboys_tip: pass (coin's profile head is modern-looking; a silver disc at 64 px)
- blank_check: REJECT (flat vector look, a modern bank pictogram, a thick slab that reads as a ticket)
- bootleggers_truck: pass (three-quarter, not side-on; reads as a loaded truck)
- brass_knuckles: no image (moderation_blocked "illicit" x3); listed, not judged
- breath_mints: pass
- calling_card: pass
- desk_drawer: REJECT (wood rust-orange hue 19 sat 0.88, orange-led with no orange thing named; looks like
  the index box at 48-64 px: weaker of the pair)
- desk_sergeants_ledger: pass
- dime_novel: pass
- field_glasses: pass (53 px of the left barrel's round bottom flattened at the canvas edge; invisible at 64 px)
- flashlight: pass
- forged_library_card: pass (thick like a pad; reads as a ruled card with a blue ring at 64 px)
- forged_warrant: pass (seal not visibly crooked; cross-tied like a parcel but the gold seal reads official)
- fountain_pen: pass
- four_dollars: pass
- getaway_car: pass
- gin_mill: pass
- hair_of_the_dog: pass
- hip_flask: pass
- index_box: REJECT (burnt-orange wood hue 23 sat 0.91, orange-led with no orange thing named)
- iron_liver: pass
- lamp_pin: REJECT (a wall lantern on its round wall bracket, with lit panes; not a lapel pin)
- late_hours: pass
- lead_pipe: pass
- little_black_book: pass
- loaded_dice: pass
Mix-up pair: desk_drawer / index_box (same oak orange, same angle, brass front fitting); drawer the weaker.
blank_check / calling_card are the next closest (pale-yellow landscape cards); the check is already rejected.

## Done
- Wrote art-runs/yard-noir/qa/B/relics-1.json: 28 entries (27 images seen + brass_knuckles with file null).
  23 pass; reject blank_check, desk_drawer, index_box, lamp_pin; brass_knuckles listed as reject (no image).
- Files not moved to rejected/B (the task only asked for verdicts); raw/B and matte/B untouched.
