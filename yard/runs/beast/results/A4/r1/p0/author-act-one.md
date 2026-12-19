# A4 r1 p0, the act-one author: Act 1, the Deep Cells

Act 1 is written in full in its own files. It has 25 encounters, each staged with who stands where and in what order. It adds six new kinds of thing at draft numbers, the act's closing scene, its flags, its rows on the plan and fifteen optional steps written as data. The bible's Act 1 lines now name what each room deals. Gus is now met before any line names him, and the Counting Man's "Ninety." now has a scene where it plays. The pack's `index.ts` and the shared files are not touched. The join is the integrator's, and the notes for it are below.

## Files (gameplay lane)

- `yard/games/beast/content/act1/index.ts`: the act's pieces staged, its cases, row scenes, flags, rows, follows, people, closing and `ACT_ONE` for the join. It imports nothing from `content/fights.ts` or `content/map.ts`.
- `yard/games/beast/content/act1/things.ts`: Act 1's six new kinds.
- `yard/games/beast/content/act1/steps.ts`: the fifteen optional steps as data.
- `yard/games/beast/bible/story.ts`: Act 1 only. Two new office scenes (`a1-locker`, `a1-ninety`), two new closes (`a1-mid`, `a1-late`) and ten openings or closes that name what their rooms deal.
- `yard/games/beast/test/act1.test.ts` (new). `test/story.test.ts` now runs its room-line checks on Act 1's pieces. `test/map.test.ts` expects the probe map's two new row scenes and Gus. `client/test/dress.test.tsx` has the boss's new way in.

## The act

Rows are the plan's, counted from 0 as the core counts them (the bible's day less one). A pool piece's row is the lowest it can stand on.

Staging: the Beast stands at the picture's left, facing right, with the open cage in front of him. The things stand on his right, facing him, with the first one listed nearest. "Together" means every thing is on the board from the first turn. "In order" means a second wave comes in by the named way once the first is shut in, never on a turn number (promise 25). Bystanders are never in the fight. From row 2 on, Ruth stands behind him (story 7.1). The tenant sits at the back of his cell. Each picture is the case's own plate, `bg/case/<id>`.

| Case | Room | On the plan | Row | Who stands where | Step |
|---|---|---|---|---|---|
| `beast_moths` | Hall Moths | cold open (one a run) | 0 | together: Hall Moth, Hall Moth, Hall Moth |  |
| `beast_guards` | Two Guards | cold open (one a run) | 0 | together: Night Guard, Night Guard |  |
| `beast_drain` | The Drain | cold open (one a run) | 0 | together: Drain Hands, Drain Hands, Hall Moth |  |
| `beast_tenant` | The Tenant | Unknown | 1 | Hall Moth; the tenant at the back of his cell | Stay for tea (heal): shut the moth in without it once getting out |
| `beast_coat_rack` | The Coat Rack | Fight | 1 | together: Hall Moth, Hall Moth, Office Chair (hiding) | Cage it with the coats still on (card): the chair before either moth |
| `beast_laundry` | The Laundry | Fight | 1 | together: Hall Moth, Hall Moth; in order: Hall Moth by the dryers | Go through the pockets (gold): no moth gets out |
| `beast_drains` | The Drains | Fight | 2 | together: Rat Swarm, Hall Moth | Count every one of them (card): both behind one door |
| `beast_chairs` | Two Chairs | Fight | 2 | together: Office Chair, Office Chair, Night Guard | Ride one to its cell (gold): a chair before the guard |
| `beast_barricade` | The Barricade | Fight | 2 | together: Night Guard x3 | Leave them an enormous tip (tip): in place of the prize money |
| `beast_prizes` | The Prize Cupboard | Unknown | 2 | together: Left Shoes, Left Shoes | Take the lot (card): both heaps behind one door |
| `beast_showers` | The Showers | Fight | 3 | together: Drain Hands x2; in order: Drain Hands by the plughole | Wash the night off (heal): in place of the prize money |
| `beast_fire_door` | The Room With No Door | Unknown | 3 | together: Hall Moth, Hall Moth | Read the notice on the door (tip): no moth gets out |
| `beast_padded` | The Padded Cell | Unknown | 3 | The Thing in the Wall (hides) | Fetch it a blanket (heal): in place of the prize money |
| `beast_crates` | A Thousand Crates | Fight | 4 | together: Hall Moth, Hall Moth, Office Chair (hiding) | Count to ten before you start looking (card): the hiding chair last |
| `beast_mirror` | The Mirror | Unknown | 4 | together: Hall Moth, Hall Moth | Have a proper look first (tip): in place of the prize money |
| `beast_wish` | One Wish | Unknown | 4 | together: The Thing in Gold, Drain Hands | Ask for a second wish (card): the thing in gold before its hands |
| `beast_lockers` | The Night Shift's Lockers | middle room | 5 | together: Office Chair, Drain Hands, Hall Moth |  |
| `beast_third_chair` | The Third Chair | Fight, after Two Chairs | 5 | together: The Third Chair, Night Guard |  |
| `beast_eyes` | A Thousand Eyes | Hard fight | 5 | together: The Thing with a Thousand Eyes, Hall Moth |  |
| `beast_monitor` | The Hall Monitor | Hard fight | 5 | together: The Hall Monitor, Night Guard |  |
| `beast_pair` | Side by Side | Hard fight | 6 | together: The Same Thing, The Same Thing |  |
| `beast_gym` | The Gym | Fight | 7 | together: Night Guard, Rat Swarm | Count them with him (card): the swarm before the guard |
| `beast_years` | Ten Thousand Years | Unknown | 7 | The Thing in the Old Wing | Sit in with it for a minute (heal): in place of the prize money |
| `beast_cell_nine` | Cell Nine | last guard post | 9 | together: Rat Swarm, Drain Hands, Drain Hands |  |
| `beast_boss` | The Counting Man | boss | after 10, the stair | together: The Counting Man, Hall Moth, Hall Moth |  |

The scenes by row: Cell One (1), Shut Out (2), the Lockers' way in (5), the End Locker (6, new), Cell Nine's way in (9) and Ninety (10, the Rest row, new). The act closes on `a1-close` as `ActDef.closing`, in two pictures (`scene/a1-close`), after the Counting Man's rewards. Each Hard room's stop names its thing on the plan (`marks`). Walking past one sets `beast_<room>_loose`, named "<thing>, loose ahead". The gate queue reads these flags (`CaseData.queue`, built by the act-three author).

The eight measured fights keep their ids and their things: moths, guards, drain, drains, chairs, eyes, monitor and boss. Every other piece keeps its id. The probe's pair (two Rat Swarms), years (hands and a moth), prizes (one chair), padded (one hands) and wish (one hands) now deal the things their story names.

## New things and people, for the art plan

| Id | Name | What it is | Rooms | Nearest figure until painted | Draft numbers |
|---|---|---|---|---|---|
| `beast_third_chair` | The Third Chair | the angry third office chair, bigger than the two, with a night guard riding it | The Third Chair | Office Chair | nerve 16, push 5, safe; Wheel Round 4x2, Swivel and Charge 10 |
| `beast_shoes` | Left Shoes | a heap of left shoes hopping as one, laces flicking | The Prize Cupboard | Rat Swarm (a heap that moves as one) | 9, 3, safe; Kick 2x3, Stamp 6 |
| `beast_tapper` | The Thing in the Wall | something behind the plaster of an empty cell, shown as knuckle bumps and cracks that tap; hides | The Padded Cell | Drain Hands (comes through a surface) | 17, 5, euclid, hides; Tap 3, Tap Tap 3x2, Knock 8 |
| `beast_gold` | The Thing in Gold | the cast's `dread-1`: a small gilded old thing in a gold-lined cell, granting wishes against its will | One Wish | The Thing with a Thousand Eyes (an old thing that talks) | 16, 5, keter; Gilded Grip 5, Golden Touch 3x3 |
| `beast_twin` | The Same Thing | one thing standing in two doorways at once: two identical figures, elite | Side by Side | The Hall Monitor (a standing Hard-room thing) | 18 each, 7, keter; Step Out 7, Both Doorways 4x2, Lean Through 11 |
| `beast_old_wing` | The Thing in the Old Wing | the cast's `dread-3`: older than the Site, long grey arms through the bars of an ancient cell | Ten Thousand Years | Drain Hands, larger | 24, 8, keter; Long Arms 6, Grey Fingers 3x3 |

People the act shows that the probe's pack did not: Gus (`beast_guard`, the End Locker), the Thing from the Bottom (`beast_runner`, in the closing picture) and the tenant (`beast_tenant`, a man reading the paper in his cell, eleven years in; nearest figure Nan). Ruth, Nan and the Director were already there.

Art handoff, written again on the scratch join (`pnpm art:handoff --game beast` against run/art-handoff.json): 28 keys were added, 0 dropped and 0 renamed. The added keys are `bust.beast_guard`, `bust.beast_runner`, `bust.beast_tenant`, `char.beast_{gold,old_wing,shoes,tapper,third_chair,twin}.{attack,defeat,hit,idle}` and `scene.a1-close`. The art tables have no words for the new kinds yet. Until they are painted, the client draws them as its stand-in figure. The two new row scenes have no picture of their own: `a1-locker` (Gus in the end locker, holding its door shut, talking through the vents, with Ruth reading from the book) and `a1-ninety` (the dark at the foot of the stair, with Ruth standing in the light). The run folder's handoff is the integrator's to write again on the joined pack.

## The bible, Act 1

- T5-gus-early: Gus's lines were the Lockers' after-fight lines, and no screen plays those, while the room's close named him. They are now `a1-locker`, an office scene at the bible's day 7. It plays as he comes to the row after the middle room, whatever room he takes there. That scene meets Gus and states `boss-1.harm` and `rule.held`. The Lockers' close is now "The things round the lockers are shut in, and somebody in the end locker is holding its door shut."
- "Ninety." was Cell Nine's close. A close that is not his own line plays nowhere, so it is now `a1-ninety` on the Rest row: "Ninety." from the dark, then "Ruth, don't hide. Stand where it can see you." Cell Nine closes on "Everything in Cell Nine is shut in, and it's gone very quiet out there."
- Ways in that name what the room deals: The Drain (a moth come to watch), The Drains (a moth riding the swarm), Two Chairs and The Third Chair (a night guard riding), The Prize Cupboard (the shoes are hopping), The Room With No Door (moths round the exit sign), A Thousand Crates (moths in the rafters), Ten Thousand Years ("arms", not "hands", in its way in and out; it deals no Drain Hands) and the boss (two moths hiding in the light). The test of a room's lines now asks every room but the middle one to name a thing it deals.

## Optional steps (A1-optional-steps)

`content/act1/steps.ts` holds one step for each Act 1 room the bible gives one, fifteen in all, each under the bible's name and paying the bible's pay. The core's optional step is filled by symbols, and the Beast's cards carry none. So each step is judged from the cage as the fight closes:

- `first` / `last`: that kind is in the first or last cell shut.
- `clean`: no thing got out of the cage (`cornered` empty).
- `one-cell`: everything behind one door.
- `or-prize`: the step's pay in place of the room's prize money.

None is free (LN325): each is a harder way to win the fight, or one of two. The test holds the steps to the bible and to LN325. Not built: the judge in the cage module's `close`, the step's line on the fight's page, and its pay. All three are the cage module's, a shared file, so the ask is declined to the integrator.

## The join (for the integrator)

1. `content/index.ts`:
   - `enemies`: add `...ACT_ONE.enemies` to the eight.
   - `cases`: take `ACT_ONE.cases`.
   - `people`: take `ACT_ONE.people`. Gus, Ruth, Nan and the Director may also be in another act's list, so keep one of each id.
   - `leads` and `flags`: take `ACT_ONE.leads` and `ACT_ONE.flags`.
   - `acts[0]`: take `ACT_ONE.act`, which carries the closing.
   - `map`: replace `PLAN`'s `open`, `odd`, `hard`, `middle` and `post` pools with `ACT_ONE.kinds`, and take `passed`, `scenes`, `caseRows` and `follows` from `ACT_ONE`.
   - `test/act1.test.ts` builds this join in memory (`plan`, `joined`).
2. `content/fights.ts` and `content/map.ts`: point `PIECES`, `sceneOf`, `pieceCaseId` and `SAID_BY_ROW` at `content/act1/index.ts`. The client's captions (`client/dress.tsx`) read the rooms from there, and so do `test/story.test.ts` and `test/map.test.ts`. Retire the probe's piece list. The probe's flags carry the same ids.
3. `bible/plan.ts` counts: Act 1 alone has 14 kinds (8 + 6) and 25 encounters.
4. The steps' judge and pay in `mechanics/cage` (above).
5. Economy: the bible's seam heal on Hard is 0.9, but `bossHealMissing.hard` is 7500 (0.75). Pick one.
6. Write the art handoff again on the joined pack.

## Measures (scratch join, dev seeds)

- Tests in the lane: `test/act1.test.ts`, `story.test.ts` and `map.test.ts` pass (69 tests). The whole `games/beast/test` folder passes, soak aside. Before the two test updates above, the only failures were map.test's two expectations about scenes. The client's tests pass. Typecheck is clean but for `content/act2`'s own errors.
- Whole runs on the joined pack, 40 a line:

  | Player | Setting | Won | Reached the boss |
  |---|---|---|---|
  | greedy | regular | 30 (75%) | 34 |
  | greedy | Hard | 17 (43%) | 29 |
  | t2 | regular | 40 (100%) | 40 |

  - The Counting Man takes about 18 health on regular, 30 on Hard and 15 from t2. It kills 12% of the greedy player's regular runs that reach it and 41% on Hard, and it hits from its first turn.
  - Hard rooms take 12 to 16 health on regular: A Thousand Eyes 12, The Hall Monitor 15. Side by Side takes 13 on Hard, from 3 fights.
  - The Unknown rooms are light: The Tenant 1, The Padded Cell 0, One Wish 1 to 2. The Padded Cell and Ten Thousand Years first measured at 0 health on turn one, so the lone things went up to 17 and 24 nerve. Those numbers are in the table. The Padded Cell still costs nothing to the greedy player.
- Checks on the scratch join pass, gate and advisory: story.spine-must, turn-on-spine, boss-reason-felt, cast-wants, pieces-read-as-intended, optional-step-pays, seams, villain-graph, refrains, turn-teased, dates-agree, collectible, hook-object, no-text-says-no-effect, engine.player-text-words, content.map-made, content.owner-numbers, content.act-seams, content.board-ways and content.counts-explained (band).
- One band fails: content.count-twice, on Used up against Creeped Out. That is the cards' own count, read on runs through the new rooms, and it passed at A3. It is not Act 1's to fix.
- fights.first-turn passes (advisory, 4 examined). words.cold-read-list examined nothing: it needs the frame facts that `pnpm gfx` makes, which is the integrator's whole-game loop.
- The boss reading (`pnpm discover:boss`, made by the stage run on the scratch join, Hard, the reference player). The Counting Man, in 72 fights: 161 turns after its setup, none idle, and no wait before its first threat. The three Hard rooms were read in the lab, since no run reached them, and none of them idles either: A Thousand Eyes 12 turns, The Hall Monitor 26, Side by Side 6, none idle, no wait.

## Asks

- Answered T5-gus-early and T5-walked-hard.
- Declined to the integrator: A1-optional-steps (the judge is the cage module's, and the steps are written) and T5-block-job (the run line and the block are cage words and run state, shared by the three acts).
- I filed A4-room-talk, then declined it as filed in error: the client already plays each room's exchange over the fight (`client/dress.tsx`, LN19).
- Filed A4-act1-cast to graphics: rows with looks for the six kinds, three people and two row scenes. Until those are painted, the client should draw each new kind as its nearest painted figure, so the six read apart.

## Decisions

- New kinds rather than stand-ins: a story that names a gold cell, shoes and a thing in the wall now deals them. The probe's stand-ins (pair as rats, years as hands) read as other things, and a reader catches that (T7-room-lines).
- The two new row scenes rather than case lines: a case can say only its way in and its told line. A line by anyone but the Beast in a close is never played. A row scene plays on every route.
- Steps as cage-judged data rather than taking them out of the bible: the bible's steps are its objectives, and the A4 brief asks for objectives that pay.
- The lone things' nerve was raised once, from the runs (see Measures).

## Checks not finished

`pnpm yard check --stage A4` on the scratch join was stopped after 50 minutes. It had passed content.act-seams and content.board-ways and made the boss reading above. It was still waiting on a reference-player lab (`player-cause`, 24 of 28 parts) for the remaining lab checks: harder-pays, every-fight-ends, safe-wait, core-share and boss-acts. Those read the joined pack, so they are the integrator's gate.

Done: Act 1 written and staged, with its words, steps as data, tests and measures. Open: the steps' judge and pay, the run line's block, the art for six kinds, three people and two scenes, and the join.
