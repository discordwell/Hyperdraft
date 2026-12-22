# Figures, skin/pool/stings.ts

- Tools (copies of the arms maker's, mine): `node /tmp/fig-stings-tools/sheet.mjs out.png id,id [cell px] [cols] ["idle|strike"]` run from yard/ (fight renderer, all poses, true size, flat drawing, triangle counts); `/tmp/fig-stings-tools/go.sh id...` (render.ts pictures laid side by side in /tmp/fig-stings/now.png).
- Plan, one strike each: mauve_stinger rams bell first with its warts alight, arms behind; sea_nettle sweeps its long arms from behind to in front; lions_mane rises and opens its mane like a tent over the foe; blanket_octopus snaps its rolled web forward like a towel; boxer_crab jabs; hoff_crab shoves chest first with its two neighbours closing up; old_seep_worm's crooked tubes straighten into spears; pearl_octopus uncurls its arms off the eggs.
- Started 2026-12-22. Nothing made yet.
- render.ts does not bundle at this head: mechanics/fall/index.ts imports ./say.ts, which is not committed (not mine). `node /tmp/fig-stings-tools/hi.mjs out.png id,id 660` draws the same detailed portraits (idle, attack, hit) without it.
- First three (mauve_stinger, sea_nettle, lions_mane) stand and move; in polish.
- mauve_stinger, sea_nettle, lions_mane committed. Next: blanket_octopus, boxer_crab.
- all eight written; boxer_crab nearly done, blanket_octopus / hoff_crab / old_seep_worm / pearl_octopus in polish. both.sh ids = portraits + pose sheet in /tmp/fig-stings/v.png
- All eight made, polished and committed. Checked: every pose finite and returns to rest (check.mjs), 5 to 9 thousand triangles, at most 36 meshes, outlines side by side with the whole roster (sil.mjs). Left: skin tests if they can load, last look at the flat drawings.
- Flat drawings checked large (flat.mjs), last fixes committed. Done; nothing open.

## Mending round (someone who did not know the figures looked)
- Worst: hoff_crab (hair over eyes in attack), blanket_octopus (reads as squid + carpet roll: needs round octopus head, web hung from long arms), sea_nettle (frills like torn paper). Smaller: mauve rear arm blown white, seep worm collar ragged, boxer gaps, lion's mane rib ends.
- Mending round: all seven named faults mended and committed (4b4f8a10b); next: skin tests, if they can load (say.ts missing on this branch).
- Skin tests cannot load here even with say.ts stubbed (import cycle in mechanics/fall/data.ts, not mine). Poses finite and back to rest (check.mjs). Done; nothing open. pearl_octopus untouched.
