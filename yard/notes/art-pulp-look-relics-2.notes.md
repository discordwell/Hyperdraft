# art-pulp look: relics, second half (2026-12-03)

Share: the 56 relic keys in art-runs/yard-noir/catalog/B/generated.json, sorted; the second half is 28 keys,
relic/marked_deck .. relic/ward_bosss_card. Verdicts go to art-runs/yard-noir/qa/B/relics-2.json.
No generation, no prompt edits.

## Judged (key: verdict)
How I looked: each matte composited on a neutral grey-blue at full size, contact sheets at 64 px on dark and on cream
(and the first half's sheet, to check for look-alikes across halves), edges at 1:1 over Prussian blue, hue.py on all 28.
Every matte has real alpha, 1 component and edge_px 1 (rabbits_foot 2). generated.json's gate "fail" is fringe_px 3 only,
which packet B says not to gate on. mouthguard and pawn_ticket have a painted glow in the raw, but only in alpha-0 pixels.
Their edges are clean on a dark band.

- relic/marked_deck: pass
- relic/matchbook: pass
- relic/mouthguard: pass
- relic/pawn_ticket: pass
- relic/pawnbrokers_loupe: pass (reads heavy, like a bell, but it is the brief's flared cone with a lens; unlike pocket_loupe)
- relic/pocket_loupe: pass
- relic/press_card: REJECT [3]: the card in the hatband says "PRESS" in blue capitals, legible as a mark at 64 px
- relic/prize_belt: pass
- relic/rabbits_foot: pass
- relic/rap_sheet: pass (the smudges are illegible ghost marks)
- relic/reading_glasses: pass
- relic/retainer: pass (strong amber manila, but it is the named object's colour; the light is cream)
- relic/rosas_tab: pass
- relic/rubber_stamp: pass (the inked circle is missing; invisible at 64 px)
- relic/shoeshine_kit: pass
- relic/skeleton_key: pass
- relic/sleeve_holdout: pass
- relic/smoked_glasses: pass
- relic/switchblade: pass
- relic/swizzle_stick: pass
- relic/telephone_slug: pass
- relic/thermos: pass
- relic/typewriter: pass (fills the canvas, margins 4 to 13 px, but nothing is cut off)
- relic/umbrella: pass
- relic/union_card: pass (the emblem is a handshake in a gear, not letters)
- relic/violin_case: pass (lid wide open, not "a crack"; it reads more plainly that way)
- relic/wanted_poster: pass (a painted colour portrait, not a printed sketch; nobody in the cast)
- relic/ward_bosss_card: pass

Look-alike check (whole share, plus the first half): no two would be mixed up at 64 px. The nearest pair is
reading_glasses / smoked_glasses: gold frames with clear half-moon lenses against steel frames with dark green
round lenses. Next is pawnbrokers_loupe / pocket_loupe: their names are close, but a red cone and a tortoiseshell
folding magnifier look nothing alike. Nothing rejected on this count.

Done: 28 seen, 27 pass, 1 reject (press_card). Verdicts in art-runs/yard-noir/qa/B/relics-2.json.
Files not moved to rejected/B (the task asks for verdicts only, as relics-1 did); raw/B and matte/B untouched.
