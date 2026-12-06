# B3 pulp: prompt blocks

Written by `../scripts/pulp_blocks.py md` from the strings that built the job files. The Acts 1 and 2 blocks are exactly as used in the probe's last round (round 5); the appendix holds every prompt as sent, copied from each image's sidecar. Same shape as `../../B2/cleared/blocks.md`.

Which round made what. The hoodlum's and the nightbird's sheets, the Shot of Rye and Hunch cards and both relics were made in round 1. The pickpocket's sheet and the hoodlum's, nightbird's and pickpocket's poses came in round 2. Augie's sheet and pose, the Haymaker and Jab cards and the dawn plate came in round 4, and the alley and court plates in round 5. Round 5's dawn, made from the dawn wording under "Scenes as used", came back led by orange and is not used; the appendix shows the round 4 dawn prompt that made the plate on the screens. Each round's prompt carries that round's core; the appendix shows each prompt as the tool received it.

## What changed from cleared, and why

The owner, 2026-12-03, on cleared: "maybe a bit less orange--for whatever reason all of your designs are primarily orange/black. Go for authentic pupl novel cover". Rounds 1 to 3 matched 40 detective pulp covers of 1928 to 1936 as they look in today's scans, and came out grey and dull. Round 4 matched them as they were printed, in fresh letterpress primaries (coordinator, after the owner's "I love the vibrancy of B" and "keep the style of B"), keeping everything that removed the orange cast. Numbers are in `../notes.md` and `../review/numbers.html`.

- **The light.** On the covers the lightest 3% of every picture is white or cream (median L* 92, C* 17); on the old sprites it was a saturated orange (C* 52 to 73). New: one clear light, warm white to pale cream, "never orange or amber". The new screens' lightest 3% measure C* 10 to 12.
- **Local colour.** Each thing keeps its own colour in light and shadow; the light no longer tints everything orange. The cast is recoloured across the hue wheel (`cast.md`).
- **The darks carry the place's colour.** The old darks were violet and blue-black everywhere. Rounds 1 to 3 tried the scans' brown-black and greyed slate; figures with dark legs then lost 15 to 25% of their outline. New: the darkest areas are a rich, saturated colour of the place, plainly that colour and never near black, and the stage line names the band's colour for each place (`cast.md` gives every place one). With named, saturated bands every figure in round 4 kept its outline (detective 0% lost, enemies 0 to 6%).
- **Cool colours are clear and strong** (Prussian blue, peacock blue, bottle green, deep teal), not greyed: the scans' greyed cools are faded ink.
- **One strong ground per place.** The scene names a ground colour; the large areas above the band are painted in it, and the places spread across the wheel so a run moves through colour.
- **Paint.** Oil, broadly handled, with soft modelling inside each form; cleared's broad, unhurried strokes and texture only where the light falls stay. Crisp silhouette edges stay, because sprites are matted.
- **Rain** (owner, 2026-12-03: rain "occasionally is good"). A plate is dry unless its scene is raining. A raining plate takes the raining stage line (slanted streaks pale in the light, faint over the band, a wet floor with soft reflections but no bright pool where the characters stand) and the raining picture closing (the same as dry without "no painted rain"). Steam and clutter stay out of both.
- **Grey metal.** The sentence now leaves brass and gold to the description, because Augie's police button and the Peacoat's buttons are brass by the story.

Kept word for word from cleared: the figure closing (one sentence added after it), the object closing, the layout of the stage line (heads at 40%, feet at 82%, the band from 38% to 82% in shadow with no lamp, window, lit wall, glow or bright reflection, things in it low and dark, the light and named things above it, the plain floor in the bottom 18%, no people), the picture closing's one light and one focal thing, broad strokes in the band and no steam, mist, glare or clutter, and the card closing's one subject seen close with no props, scenery or other figures. The stage line changed in one phrase: "cooler and darker than the warm-lit figures: deep ultramarine and violet" became the band phrase below. The card closing asks for one clear ground colour, named by the card, in place of "two or three broad areas of colour".

## What the catalog would need (not done here: the probe changes no file in git)

- A raining flag per plate (`cast.md` marks four Act 1 places), choosing the raining stage line and picture closing.
- A ground colour and a band colour per plate in `scenes.ts` (each scene here says "The ground colour is ..." and "The band below is ..."), and a ground colour per card (this probe appended "The ground behind them is ..." to the brief).
- New colour lines under packet B's "Character colours" from `cast.md`, and Augie's idle pose word from it (the story's idle is "cupping a match"; the mock read it as coughing).
- Briefs in `subjects/*.json` carry old palette words: four relics are "painted cool blue-violet with a cream highlight" (lead pipe, iron liver, skeleton key, telephone slug), three more relics and five cards name violet or ultramarine (for example the peephole's "plain deep violet ground"). Those words would change.
- `scenes.ts` says "hot chrome-yellow and orange light" in most plates and "the band's deep ultramarine and violet shadow" in `darkBelow`; both would change as the scenes below did.

