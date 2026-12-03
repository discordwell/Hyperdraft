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

# Style C pilot (prove the prompts before the full batch)

Run: 2026-12-03. Paths owned: yard/tools/art/** (subjects/ only to fix a failing brief),
docs/yard/noir/style/packet-C.md, art-runs/yard-noir/**. Matte output goes to
art-runs/yard-noir/matte/C/ (raw stays in raw/C/; final/C is left to the full run).

## Progress
- Step 1: `pnpm art:catalog C` -> 268 jobs; card briefs 111/111, relic briefs 56/56, and every
  card and relic prompt contains its brief text verbatim (checked by script, 0 missing).
- Pilot 1 (23 jobs, art-runs/yard-noir/catalog/C/pilot1.json, filtered from jobs.json):
  char augie idle+boot, mugger idle+attack, sewer_rat idle+hit, ragman attack1; bust augie, rosa;
  bg case fulton_street_at_dawn, night_court, the_ledger_cage; district crown_hill (Act 3 block);
  panel ball; cards jab (Attack, detective), peephole (Skill), absinthe (drink), case_board (Habit),
  hangover (Junk); relics iron_liver, gin_mill, four_dollars, hip_flask.
- 13:13-13:21Z pilot 1 done: 23 ok, 0 failed, every transparent call came back RGBA. Review tool:
  yard/tools/art/review.py (mattes to art-runs/yard-noir/matte/C/, stage composites, cards at 300
  and 138 px, relics at 64 and 48 px); sheets in art-runs/yard-noir/catalog/C/review/pilot1/.
- Pilot 1 verdicts:
  - PASS char augie idle (match cupped, both hands, tape left only, brass button top of row, faces right),
    augie boot (bare right fist forward, taped left at jaw), mugger idle + attack (match sheet; navy dark
    on black as in the sheet, body lum 56-57), sewer_rat idle + hit (faces left, 4 legs), ragman attack1
    (hook swung left, ledger chained to left wrist). All matte: real alpha, 1 component, fringe <=2.
  - PASS bust augie (chest cut inside canvas, faces right). FAIL bust rosa (waist-up, cut by canvas).
  - PASS panel ball (masked guests look up, chandeliers dark, cel figures, no text).
  - PASS cards peephole, case_board (blank cards, grey-bar clippings, no letters), hangover; all read at
    300 and 138 px. jab kept for now (A/B in round 2: gravel texture). FAIL absinthe (two extra
    half-real people in the backdrop). Card whole-frame near-black 0.33-0.65; locked haymaker 0.35, rye
    0.40, so that measure is not a card gate.
  - PASS relics iron_liver (reads as a riveted liver model; red/cream vessels, not gory), gin_mill, hip_flask;
    four_dollars reads as a cloth bundle of tan papers, not plainly money (weak, kept). All clear at 64/48.
  - FAIL all 4 plates: the plate line asked for a "plain, flat, lit" back wall and got a blank screen
    (shown band near black 0.23-0.40 vs locked alley 0.50); night court's rail sits on the feet line.
- Changes (round 2): STAGE_LINE (wall meets floor halfway down, open floor, quiet dim middle, never a
  blank panel), BUST_FRAME (ends at mid-chest inside the canvas, space above the head), packet C card
  block (anti-photo sentence, only the people the subject names). Rejected files + log in rejected/C.
- Finding for the stage builder (not my path): enemies stand at personHeight 190 against Augie's 280,
  so a man-sized enemy looks like a child beside him in the composites.
- 13:24Z pilot 2 started: 4 plates, bust rosa + june, cards absinthe, mean_drunk, jab (A/B as card.jab.r2).
- 13:31Z pilot 2 done: 9 ok, 0 failed. All pass:
  - plates: the floor now opens below the back wall (wall foot at 60-66% down, not the halfway asked,
    but the feet land on open floor in every stage composite); no blank panel; whole-frame near black
    0.51-0.63, shown band 0.33-0.51 (alley 0.50; Fulton is dawn). Night court's rails now flank the
    bench behind the feet. Crown Hill (Act 3) reads Expressionist; its clock has ticks, no numerals.
  - busts rosa, june: head and shoulders, chest cut inside the canvas, 75-173 px margins, face right.
  - cards absinthe (no people), mean_drunk (one man, no extras), jab r2 (flat graphic backdrop; the
    bull got a peaked cap). jab r2 replaced jab v1 (v1 to rejected/C; sidecar out updated, renamed_from).
- 13:33Z pilot 3 started: least-sure briefs (index_cards, every_angle, smoking_gun, second_opinion,
  stack_the_deck, marked_bill, relic hair_of_the_dog) and risky poses (ragman defeat, augie lens).
- 13:38Z pilot 3 done: 9 ok, 0 failed. PASS cards index_cards (dart in the rubber-banded wad, hand
  rising: a joke, not a stabbing), every_angle (the punch repeats down the mirrors), smoking_gun,
  second_opinion (X-ray hand with a ring; not medical-gory), stack_the_deck (reads as stuffing a ballot
  box; whether "Stack the Deck" reads from it is a design call), marked_bill (pinpricks visible at 300
  px); relic hair_of_the_dog (clear at 48); augie lens (crouched, match low, faces right). FAIL ragman
  defeat: bleeding cheek, mouth and knuckles. Defeat words changed (no blood, cuts or wounds) + test.
- 13:40Z pilot 4 started: ragman defeat (new words), mugger hit and nightbird idle (blood and facing
  checks on a person's hit pose and the woman).
- 13:42Z pilot 4 done: 3 ok. PASS ragman defeat v2 (slumped heap, facing left, no blood), mugger hit
  (thrown back toward screen-right, still facing left, no blood), nightbird idle (adult woman, cloche,
  fox stole, steel-blue coat, cigarette in right hand, no smoke, faces left). All stand on the new
  night court floor in the stage composite.
- 13:45Z four_dollars v1 rejected (bills read as tan scraps at 64 px); brief amended in
  subjects/relics.json (pale grey-green banknotes fanned from the knot); v2 PASS at 64 and 48 px.
- State: 36 approved in raw/C (char 11, bust 3, plates 4, panel 1, cards 12, relics 5), 9 pilot
  rejects in rejected/C with log lines. Five approved pilot-1 images were made before a prompt change
  and their sidecar prompt differs from the catalog's: bust/augie (bust frame), card/case_board,
  card/hangover, card/peephole, panel/ball (card block). Each passed the checklist as made; kept.
- Rounds used per kind: char 2 (defeat words), bust 2, plates 2, cards 2, relics 2 (one brief), panel 1.
- Verdict: catalog ready for the full batch. Run `python3 yard/tools/art/review.py
  art-runs/yard-noir/catalog/C/jobs.json` after it and look at every stage.*.png: the plates' floor
  came back 60-66% down, not the halfway asked, so a plate whose wall foot lands below the feet line
  (66%) would stand the cast on the wall.
