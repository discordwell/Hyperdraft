# T4 r1 p0 fixer notes

- Started. Lane: yard/pelagic lane (gameplay) at 1a939f8c4. Late notes: 85 rows LN2001..LN2085 at start.
- Input: verifier's findings 1-9 + 16 untested rules; integrator's open items 1-7.
- Late notes read again: 85 rows, unchanged.
- Plan (worst first): LN2017 pumps; Mussel Shell (core RelicDef maxHp via giveRelic); deck foe sources (rival.ts);
  F7 lasting Black Water; F9 whisk arm by rarity; promise 21 + F12 shop (LN2068a: trunk's) -> promise says what's built,
  F12 as a job `lacks`; text game card head; words bite/rest/Glow; 16 untested rules -> tests; ask harness C7;
  integrator 4 (boss keepsake), 5 (source practice), 7 (hyphens).
- Baseline: game project 449 pass.
- Done: LN2017 pumps (FallState.floorPump; test floor.test.ts "promise 31: a card's pump to all..."; break F5-pump caught).
- Done: Mussel Shell: core RelicDef.maxHp applied in giveRelic (core test run/relic-max-hp.test.ts); pack via keepsakeCore;
  pelagic test game.test.ts "Mussel Shell taken raises...".
- Done: F9 whisk arm sets feather_star/pick_through rarity special (game.test.ts "F9's whisk arm...").
- Done: promise 21 restated to the built offers (dated comment); shopWeight/shopMissing removed; F12 in job `lacks`.
- Done: F7 lasting Black Water (Clause inkLine, FallCard.lasting, FallState.inkLine; round.ts after Cuttlebone; words,
  scales, value, terms). Test cardop.test.ts "F7's lasting Black Water...".
- Late notes re-read: 85 rows, unchanged.
- Next: deck foe (rival.ts).
- Done: deck foe (verifier 4): four sources in its deck, lays one a turn, mana = sources laid (rival.ts; RIVAL_RULES
  rival-source/rival-pay); FallView.rivalSources + narrate line. rival.test.ts rewritten; breaks for Bold-mana and turn ramp.
- Late notes re-read: 85 rows (LN2001..LN2085), unchanged.
- Next: whole suite, text card head (verifier 6), words (7), 16 untested rules, C7 ask, integrator 4/5/7, as-built, gate.
- Whole suite after rival: 476 pass. Done: text card head (verifier 6): core Mechanic.cardHead + CardFaceView.head,
  protocol cardHead prints it; fall's fallCardHead. Test pack.test.ts "the text game's hand names each card's cost...".
- Done: 16 untested rules -> test/rules.test.ts (16 tests pass). Breaks running (verifier's 16 + 7 of mine).
- Asks filed: T4-promise-title (harness, C7), T4-card-head (graphics).
- Words (verifier 7): left open for now; the Rest stop's name is the story's page key (bible/story.ts), Glow the design's colour.
- Late notes re-read: 85 rows, unchanged.
- Breaks: 25 run (verifier's 16 + 9 of mine), all caught. Logs in scratch breaks2/breaks3.
- Done: integrator 4 (boss keepsakes by core RelicDef.acts; core test run/relic-acts.test.ts; pelagic game.test.ts
  "each boss gives its own keepsake"); integrator 5 (core CardCommon.oneForm; pelagic sources beyond basic; game.test.ts
  "a Rest offers to practise no source").
- as-built.md updated (rows + open faults: words LN450, hyphens, unbuilt ways).
- Left open: words (verifier 7), hyphen keys (integrator 7), Unknown ways (integrator 6), harness asks.
- Late notes re-read: 85 rows, unchanged.
- Mended two protocol truth tests' own time limits (drunk 6 s, turn-energy 5 s) as the trunk's 7ce111dd8 did; suites
  pelagic+core+protocol 1397 pass; pelagic 495. Gate: 10/10 pass. Report written.
- Late notes re-read before finishing: 85 rows, unchanged.
