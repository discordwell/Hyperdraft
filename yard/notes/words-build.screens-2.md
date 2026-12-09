# Words build, screens 2 (W5 the lead card, W6 the close): working notes

Goal: the owner plays Act 1 of Her Mark in the new words. This builder's units are W5 (the lead card) and W6 (the close, the reward receipt) of `docs/yard/noir/words/BUILD-WORDS.md`, on branch `yard-wb-2` (cut from `yard-words-build` at 4dace6558). Report: `yard/notes/words-build-screens-2.md`.

## Log

- 2026-12-09: read worker.md, BUILD-WORDS.md, words-build-apply.md, the waiting list (W5 67, W6 65).
- Art: `git lfs pull --include="art-runs/yard-noir/final/B/**"` (81 MB); every story key on disk (`pnpm client:art`: 675 keys, 615 real).
- Content (W5, W6): `CaseStory.hands` is a `HandOn` ({ by?, says? }): the switch that a close hands a lead on stays, its words go
  but two lead-ins (the landlady's, Sal's boy's). `CaseStory.add` gone (all 9 cut); `answer` (the school's Stanley), `picture`
  (the found thing by way and flag, every act), `head` (the receipt's portrait). `Passage.under` → `handed`, plus `answer`,
  `picture`. `canTell` reads circles, not `what` (W4 cuts `what`). `Channel.bringer` (the road kid at the door with Tuesday's
  chalk); Act 3's cut chalk joint removed (it showed on Act 3 road kid cards; test caught it). `story/card.ts` `cardWords`:
  the corner and the one speech, by how the lead came. `leadPictures` (12 lead/*), `leadCorners` (Big Sal's card).
- `LeadDef.text` optional in core; noir's 62 lead texts removed; LeadView.text = the read flags' meanings only (identical
  for games that keep text). Protocol board line: title alone when text is "".
- dot_willing: its only reader was the Ashworth House's cut add; lint 6 exemption `UNREAD_UNTIL_THE_STORY_BUILD`.
- Client: LeadCard (corner face, lead-in + line, marks top right: calendar flags red `arrive`, other read flags `casebook`,
  no back), Casebook = card speech, Close (found thing contained above the speeches, two speeches, pin + lead name), Reward
  (no take heading, head portrait), Calendar's two cut tooltip lines. Catalog: `storyArt()` rows from the story.
- Tools: census walker reads `hands.says`, `answer.line`; route.ts close/reward descriptions; pictures.ts reads WORDS_PANELS asks.
- census → rekey (ran once by accident via `--help`, harmless: 73 renamed incl. `new:school-close:stanley` → built key, 2
  hands → `.hands.says`) → join/census/sections/apply --check all pass; W5 0 and W6 0 waiting.
- Tests: content-noir (new card-close.test.ts), players, protocol, words tools all pass.
