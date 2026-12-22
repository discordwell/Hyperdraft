# Figures, skin/pool/arms.ts

- Tool: `node /tmp/fig-arms-tools/sheet.mjs out.png id,id [cell px] [cols] ["idle|strike"]` (from yard/): every pose with the fight's own renderer, the true size on three waters, the flat drawing and its shape alone, triangle counts. Old figures run 3 to 8 thousand triangles in 4 to 13 meshes.
- Agnes is already a sideways cloak with two ear fins: the vampire squid must not be that outline.
- Order: flapjack, humboldt, nautilus, octopus_squid, argonaut, then turncoat, vampire, strawberry.
- 2026-12-22: first five made and committed (flapjack_octopus, humboldt_squid, nautilus, octopus_squid, argonaut). Helpers in the file: mix (palette colours), sheet (curved skin), limb, soft (smooth fin edge), wound (shell spiral).
- Next: turncoat_octopus, vampire_squid, strawberry_squid; then a last look at all eight.
- Learned: a tube whose first radius is under 2 gets only 4 sides in the fight, so start a body at 2.1; keep j.position.z at 24 or more, or the 1024 px portrait draws the ink over far parts; hide a covered part with .visible, or the flat drawing shows it.
- 2026-12-22: all eight made and committed. Left: skin tests, a last look at the strike of the octopus squid alone, the report.
- Learned: the fight and the portrait size a figure by a box that counts invisible parts, so a hidden part must also be scaled to 0 (`show` in arms.ts); the flat drawing counts only visible ones.
- Done 2026-12-22, last commit is the turncoat's red. Nothing open.
- 2026-12-22, mending round (a stranger's look, worst: nautilus). `/tmp/fig-arms-tools/look.sh <render dir> out.png id...` lays idle, attack, hit beside each other with 100 px copies; the pictures before are in /tmp/fig-arms/before. Order: nautilus strike, turncoat arms, octopus squid tip and fin, humboldt bands on the white, argonaut sails, strawberry spots. Each with its state below.
- nautilus done (rocks back, head out, arms burst wide; arms smoother). Next turncoat arms.
- turncoat done, both committed. Next octopus squid (tip nearer, fin in sight at the strike).
- octopus squid and humboldt done, committed. Next argonaut (sails stream back at the strike, round roots), then strawberry spots.
- argonaut and strawberry done, all committed. Left: skin tests, the report.
- Done 2026-12-22: last commit 219a2461e. Skin tests: 8 of 9 pass, the ninth names the wreckfish (fish.ts), not a figure of this file. Nothing open.
