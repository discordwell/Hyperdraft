# Style C art: character prompts and model sheets

Run: 2026-12-03. Paths owned: yard/tools/art/** (not subjects/), docs/yard/noir/style/packet-C.md,
the §2 Look line of docs/yard/noir/bible/02-story.md, art-runs/yard-noir/**.

## Plan
1. Rulings: Augie's coat is dusty tan (story §2 Look line, packet C, catalog agree).
2. Prompt fixes in tools/art (read 10 of each kind as a painter).
3. Picture briefs from tools/art/subjects/{cards,relics}.json; count the missing.
4. 16 model sheets through the catalog, judged by eye, at most 4 attempts each.

## Findings from reading the C prompts (before)
- attackNames looked for op "damage"; content's op is "attack", so every enemy's attack pose was
  its first move (Mugger "Size Up", Ragman attack1 "Open the Ledger").
- Relics carried the figure block (shoulders, jaw) and "Only the figure".
- Sheets: "a nightbird", "a jungle buzzard", "a yard bull", "a mack" name no person a painter knows;
  the Peacoat's look measures him in "Augie's height"; "standing at rest" fights "pipe raised high".
- Augie's look lists three tie colours and calls the coat charcoal (owner chose the tan coat).
- Hit poses gave no facing; the ball panel asks for masked guests under a "No people" block.
- Dot's bust lists three outfits; Hale's says "Posters and newsreels until Act 3".
- June's bust quotes a sentence about a Nightbird and a Pickpocket (two more figures).
- "Fulton Street at dawn ... at night".

## Progress
- 13:05Z batch 1: 16 sheets started (catalog after commit 5786073b)
- 5786073b: prompt rules (story Look line, packet C, tools/art, tests in tools/art/catalog.test.ts,
  run with `pnpm exec vitest run --config tools/art/vitest.config.ts`; the root vitest config only
  runs packages/*/test). Packet B's sprite line was "--transparent" (reader took the first backtick
  span); fixed, with a test across all four skins.
- Typecheck: core..client and tools/art pass; tsconfig.test.json fails in packages/wiki/test
  (another run's work in progress, not these paths).
- butler: APPROVED attempt 1 (3 views one scale, whole figure, gloves, tray of papers, navy tailcoat + white front, faces left)
- big_sal: APPROVED attempt 1 (camel coat draped as cape, navy pinstripe 3-piece, rings, watch chain, grey fedora; faces left)
- augie attempt 1: reject. Everything else right; the brass button is a star disc on the lapel off the button row, reads as a police badge (he is no longer a cop). Amend: plain round button in the row, no star.
- chorister: APPROVED attempt 1 (white surplice over black-green cassock, oxblood hymnal held high, singing; faces left)
- goon: APPROVED attempt 1 (grey flat cap, off-white henley, navy braces, fists on hips, wide stance; faces left)
- jungle_buzzard: APPROVED attempt 1 (crouched hobo, long grey beard, tan/navy/rust rags and blanket, broken brown bottle in right hand; faces left; tool chose 1774x887)
- mack: APPROVED attempt 1 (navy DB pinstripe, white shirt, oxblood tie, spectators, pomade shine, open razor low in right hand; faces left). Value: figure median luminance 41, like the sample hoodlum (39): the stage's edge light matters for him.
- mugger: APPROVED attempt 1 (oxblood knit cap, navy jacket, cream undershirt, rolled trousers, pipe raised high in right hand, hunched; faces left). Value median 55, pale 2%: dark like the owner-seen hoodlum.
- nightbird: APPROVED attempt 1 (adult woman, coat closed to the throat, russet fox stole, oxblood cloche, cigarette high in right hand, no smoke; faces left; the profile view is near-profile)
- peacoat: APPROVED attempt 1 (giant laughing sailor, navy pea coat open, brass buttons, cream cable roll-neck and watch cap, bell-bottoms; faces left)
- pickpocket: APPROVED attempt 1 (young man, grey newsboy cap, too-long rust-brown coat, grey scarf, right arm reaching with a brass pocket watch on its chain, left hand in pocket; faces left)
- professor: APPROVED attempt 1 (frail old man, white hair and whiskers, wire spectacles, mortarboard with tassel, moth-eaten navy-grey gown, grey suit, pointer raised in right hand; faces left)
- ragman: APPROVED attempt 1 (coat of many coats in tan/navy/rust/oxblood/grey/brown, grey cap, sly stubbled face, oxblood ledger chained to left wrist, hook pole in right hand; faces left). A heap about 0.8 as wide as tall rather than wider than tall; reads as the heap. Margins 9-10 px.
- ragpicker: APPROVED attempt 1 (stooped under huge patched off-white sack above his head, patched rust coat, grey cap, rag-wrapped boots, hook pole in right hand; faces left)
- sewer_rat: APPROVED attempt 1 (fat wet rat on all fours, steel-grey fur with navy shadow, bone belly, pink tail and feet; faces left; tool chose 2172x724). Small white water drops on the fur carry the story's 'wet'.
- yard_bull: APPROVED attempt 1 (steel-grey slicker to the shins, navy peaked cap, club in right hand, brass lantern with flat amber glass in left, no glow; faces left)
- batch 1 done: 16 ok, 0 failed. 15 approved, augie rejected (moved to rejected/C/sheet.augie_v1.png).
- 13:09Z batch 2: augie attempt 2 (button line amended)
- augie: APPROVED attempt 2 (plain round brass button at the top of the right-front button row, tape on left knuckles only, crooked nose, gray stubble, crushed dark brown fedora, dried-blood red tie, tan coat open and too big, stooped, long arms; faces right)
- Subjects: tools/art/subjects/{cards,relics}.json landed during the run (another agent): the catalog
  now reads 111 of 111 card briefs and 56 of 56 relic briefs, none for unknown ids. 7 briefs name the
  detective and carry his look.
- Final: 16 of 16 sheets approved in art-runs/yard-noir/raw/C/sheet.<id>.png (where the jobs' refs
  point); every approved sheet's sidecar prompt equals the catalog's prompt of record. tools/art tests
  16/16, client catalog test 9/9, `pnpm typecheck` passes.
