# pages-opus notes (branch moth/pages-opus, ports 47903 driver / 47904 site)

## Decisions
- Type: Gabriela (headings, names, numbers) + Cabin 500/700 (words). OFL, woff2 in client/fonts/. Card names in ordinary case.
- Shore: painted once on canvas per act+size (client/skin/shore.ts paints; client/shore.tsx frames), living light in DOM/CSS on top. Lantern stands left on the quay, right side is what was paid.
- Relic art: client/relic-art/ (svg strings; rim light upper left from the moon, shade lower right). Unknown id: words in its name choose the object, else hash.
- core words: "this encounter" -> Words.encounter "fight"; turn 1 -> "At the start of each fight".
- fillsWindow: true in index.tsx. Phone form not switched on (test by editing index.tsx locally).
- colour lint: hex only in skin* files or skin/ folder.

## Tools
- ~/scratch-pages-opus: fonts, specimens, shot.mjs (picture of a local html), before pictures in ~/moth-notes/pages-opus/before
- 07:20: merged origin/mothlight/main. Rarity is a stone in the frame's foot (pages/gem.tsx). Right click: upgrade beside the card (shell CardSlots.upgrade {w,h}, absent by default).
- Checked: 1728x934, 1366x768, 844x390 (phone form turned on locally only). Hard cases: longest texts, 37-card deck, lantern out/dark, both endings. Pictures in now/: d- 1728 tour, s- 1366, p-/po-/ph- phone, h- hard cases, r- right click, o- opening.
- Not reachable in play today: the rest page (no rest stop in the content), so never looked at.
- Red on the trunk, not ours: packages/core manifest.test (broadside), shell theme.test (broadside's colours).
