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
- Browser (scratch drive: plan.ts plays Act 1 headless with the expert bot and a lead preference, drive2.ts replays its
  keys in the built client on port 4861 and photographs every lead card over the map, each reward and each close):
  regular seed 1 at 1440x900; Hard seed 3 (chalk card, Packard, No Name, school, Big Sal, Ninth Street handed on by Sal)
  at 1440x900; Hard seed 3 with the study at 1024x768. Found and fixed: the handed lead's pin was an inline span (its
  face stood uncut beside the name); the Casebook's lines had no face (VOICE rule 1); the map card (250x410) squeezed its
  picture to a strip under a lead-in and a four-line line (now 264x456); the Casebook tooltip said "in full".
- Client tests: telling.test.ts "the close in the new words" (7), read-by-eye (case file card words and marks, the take's
  receipt head), gfx specs (faces gallery sizes, run-screens no back, hub close handed). typecheck 27 clean.
- frames recording started (content hash moved); trace and text digest wait for it (2 workers at a time).
- Follow-ups shown on the close as pins too (read-through: the follow-up's card "drawn as the close ends").
- Checks at the head: words checks pass; typecheck 27; game tests 232 files pass; frames recorded (2,611 s); trace
  recorded (100 of 101 digests moved, lines otherwise equal); text digest sample recorded (behaviour lines equal); gfx
  steps on 2 workers: client tests 643 pass, frames pass 43 failing pictures (none mine; case file words over budget
  fails at base too), facts ok, drawn 20/21 (ending ledger quote, base); gfx:input: resize fails scry only (not mine,
  twice), input 213 pass / 14 fail (13 stale quotes of other units' screens; the hot tip card quote fixed).
