# T2 r1 p0, judge-buildable: notes

- 2026-12-13 start. Lane: yard-trunk-lanes/last-train/gameplay. Scratch: yard-trunk-lanes/last-train/scratch/T2/r1/p0/judge-buildable.
- Late notes read at start: LN209 to LN225, 17 rows.
- Five drafts to judge, in the lane at docs/yard/last-train/story/draft-{1,2,3,4,codex}.md. Reports read.
- Lens: can it be built in this engine and proved by its checks. Next: read the story checks and types, WORDS.md, engine-costs.md, then each draft.

## What the engine and checks carry (read in the lane, 2026-12-13)

- Story lint (packages/lint/src/story): spine slots intro, call, cold-open, office, midpoint, late, boss, cutscene, ending; pool slots pool, follow-up, elite, street. Gates: spine-must, pieces-read-as-intended (every case slot needs `opening` and `close`), dates-agree, parity.screen-list. Advisory: boss-reason-felt (a harm by the boss to a cared person, stated on the spine BEFORE the fight scene), villain-graph (ties on every-run scenes), cast-wants, seams (closing names what ended, opening names next boss, heal, safe, no fight), hook-object (hook words only where the object is carried), turn-teased (hints must RISE act by act, Act 3 included), refrains (same speaker saying one 3+ word sentence in 2+ scenes is a finding), collectible, optional-step-pays (pay kinds: gold, heal, card, tip, piece).
- Core map (packages/core/src/content.ts MapRules): stop kinds are fight (normal/elite, own case pool), rest, study, fence, prize (gold, relic choice, card), either (rest/study/fence). `through` rows hold one stop every path meets; `scenes` are RowScenes played at a row whatever stop is taken; `follows` for follow-ups; `hidden`, `named`, `counts`. firstChoice: cards or relics at start. NO stop kind is a scene with options that each cost and give (an event). beast's Unknown rooms are fights; its Stores a prize.
- engine-costs K-table: K10 rival takes rearmost: none for the fight, S for the run (no verb takes a deck card in a fight). K11 foe that makes stronger foes: S. K12 the damned as a run count: S module, `carried` words. K9 board/alongside/track: M module. A card can be aimed only at a foe (finding 7).
- Late notes re-read at this append: LN209 to LN225, unchanged.

## Draft 1 (read whole)

- Spine fits the slots one for one: intro, call (fight), midpoint (RowScene), late (RowScene), boss, cutscenes, ending. Harm before each boss on the spine (late scene, Act 1; opening and late, Act 2; Act 2 opening for the Devil). Ties said at midpoints. Passes boss-reason-felt and villain-graph as written.
- Gaps: pool pieces have openings but no closes ("the passage is the map"): pieces gate needs a `close` each. Refrain "Ma'am, that's my train." three times by one speaker with default 12 taken: refrains finding. Hints 1, 2, then Act 3 holds only the turn: turn-teased wants a rise (Act 3 needs 3+; its silent pictures can be tagged).
- Flag stops (15) are choices with costs: no stop kind. Wreck = prize, water stop = either, trader = fence: native.
- Trouble mark on a fight stop, and "the player can draw on it": shell asks.
- Company Store then The Bill is "take now, pay later", near Her Mark's spent risk (research 6.2).
- No dates in lines. Default 6 dropped with a reason.

## Draft 2 (read whole)

- Written to the bible's shape: role keys, slots, rows, a facts table with ties and harms (section 12), `spine.must` listed, hand-checked against refrains, ties, harms, seams (section 14).
- Rows 0 to 12 fit MapRules as they stand: cold open, two junctions and the water tower row are `through` rows and the default `beforeLast` rest; call and office are RowScenes; "First one's free. Pick." is `firstChoice` at start.
- Harms on the spine before each fight: Tuck at a1.late (row 10), Hattie at a2.mid (row 6), the brand at a1.intro. Ties at a1.call and a2.open. Hints 1, 2, 3. Default 6 dropped with a reason.
- Gaps: Herd stop and the "two ways" Unknown stops have no stop kind (a module's run count moves only at a fight's close: mechanic.ts `run.close`). Pay "heads aboard" is not a Pay kind of the lint. Screen list marks Event "ours" though the engine has none.
- Defect no check proves: a2.p.ledger (first row 3) closes on Hattie's line, and a piece's row is only its lowest row, so it can stand on rows 7 to 9 while the Town has Hattie. Give that close to Tuck or Clinker.
- Four fixed fights an act (cold open, midpoint, late, boss) on 12 rows: long, A1's to size.
- Late notes re-read at this append: LN209 to LN225, unchanged.

## Draft 3 (sections 3, 4, 6 to 9, 12 to 14 read; 1, 2, 5, 10, 11 skimmed from its report)

- Slot column uses the lint's slots; rows 0 to 13; "plays as the train reaches row 3, whatever stop it takes" is the core's RowScene. Bosses are people who speak (the Hangman, Stockwell), so boss-off-spine and the seams read them directly.
- Halt = a picture, a line or two, one optional step that pays (scrip, tip, card, healing). Every pay is a lint Pay kind. Smallest event ask of the five so far; still no stop kind for it (a tip or a heal is no prize pay).
- Hints 1, 2, 3 with covers; the turn at Act 3's late scene, on the spine. Refrain once each by two speakers. Cutscenes counted in words. Cash's and the loss's lines put in `strings`. Hook word "Cowcatcher" kept off cards.
- Opening choice at the first home after the cold open: `firstChoice` at "firstFight".
- Contradiction: 6.3 and 6.4 put home after the cold open (row 1.5); section 8 says "No fight comes before home". The seams check wants a safe place before the first case. Fix: name the cab as the safe place, or move home before the cold open.
- Boss-2's harm is to Clinker (the whistle called him back): a past harm said at the call, passes the check; whether felt is a reader's. Boss-3's harm is ownership and the bill, said at Act 3's call.
- Spans in lines: three hundred years (Clinker), a hundred years (the wheel). Need a chronology only if tagged.
- Run history "changed": past runs as lines in the Owner's ledger with their boards: a screen to build.
- Late notes re-read at this append: LN209 to LN225, unchanged.

## Draft 4 (sections 3.2 to 4, 6, 7.1, spines of 7.2 and 7.3, 7.4, 7.5, 8, 9, dates, handoffs, decisions read)

- Same row shape as drafts 2 and 3 (after beast's floor): cold open row 1, junctions rows 6 and 10, water row 11, boss 12. Opening choice after the first fight: `firstChoice` at "firstFight".
- Only draft that takes default 6: the crew for the bridge, written to the Collectible type (kinds lamp, lookout, bucket, brake; fixed shovel at the Act 3 call; cap 3, floor 2 filled by Buck and Bright; carried from two Act 2 steps; elite finds always join). core/run/kit.ts carries a kit. Cost: the boss picture and the ending draw this run's crew at posts, a painting per passenger per post or a composite.
- Default 7 not taken (no turn); default 2 must be dropped with it or story.no-turn is found.
- Pick-up and Unknown are each a picture, a line or two, one optional step paying scrip, card, tip, healing: lint Pay kinds. Same smallest-event shape as draft 3's Halt.
- Boss-1's harm is done in the boss scene (hook in the back car with Buck on it); before the fight only "It always takes the back car first." / "I'm in the back car." The check reads harms stated before the fight: passes only if the threat is written as the harm fact; drafts 1, 2, 3 do the taking in the late scene.
- Refrain: the Devil says "Nothing leaves Cow Hell except aboard my engine." at Act 3's opening and in the ending's first picture: a refrains finding unless default 12 is dropped or the ending shows it without the line.
- Most spans of any draft (900, 300, 200, 100, 50 years, 40 break-outs, age 5), and the only draft that tabulates them for the chronology.
- Seam's safe place is the call in the cab, before the cold open: fits the seams check.
- Largest pool: 19, 15, 12, plus 7 cold opens.
- Late notes re-read at this append: LN209 to LN225, unchanged.

## Draft codex (sections 1 to 11's method table read whole)

- Smallest build: pools 8, 6, 5; three riders picked up on the spine (Cudsworth, Bracken, Sorrel); no herd count, no Herd stop, no kit, no turn (2, 6, 7 dropped with reasons). Rest and Upgrade are separate stops (native `rest` and `study`). Full heal at both seams. The Hangman's car is out for the fight and back after it (K10: none in core).
- Each boss harms a rider at the midpoint, before its fight (the step under Cudsworth, the ramp under Bracken, the plank under Sorrel); ties shown by the Devil's seal in pictures. "For transcription" paragraph lists every required fact and its scene. "Player text carries no ages, years or dates."
- Asks more than the engine has: a service opened, read and backed out of (the map never goes back); a hard siding that only a tip opens; bands where every branch rejoins after one stop (paths that never cross cannot join 3 to 3; needs a row of one between); Death and victory with a score breakdown and unlocks; run history replayed stop by stop; camera moves and scenes "over the map and fight".
- Event marked "ours" with "distinct options" though every event it writes has one optional step.
- Late notes re-read at this append: LN209 to LN225, unchanged.

## Ranking and report (2026-12-13)

- Rank: draft-3, draft-2, draft-4, draft-codex, draft-1. Reasons in the report.
- Report written: run/results/T2/r1/p0/judge-buildable.md.
- Gate not run: no bible yet. No ask filed: the two engine gaps (a stop with a choice; a run count that moves outside a fight) are the synthesis's and T3's to file.
- Late notes re-read before finishing: LN209 to LN225, 17 rows, unchanged.
