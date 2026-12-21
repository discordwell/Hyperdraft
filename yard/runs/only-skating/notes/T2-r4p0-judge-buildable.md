# T2 r4 p0, judge-buildable: notes

- Late notes read at start: 201 rows, LN257 to LN629. Rows placed at T2 that bear on this round: LN494, LN505, LN506, LN534, LN543, LN535, LN564, LN567, LN577, LN578, LN592, LN579, LN580, LN611, LN612, LN613, LN614, LN620, LN621, LN622, LN624, LN629.
- Lane: the gameplay lane of only-skating (from `pnpm yard stage where`). I write only `run/results/T2/r4/p0/judge-buildable.md` and this file.
- Plan: read WORDS.md, the five drafts, the last result (r3), then the engine and the story checks to see what each draft asks of the build.

## The yardstick: what the engine and the checks hold today (read in the lane)

Late notes re-read at this append: 201 rows, unchanged.

Engine (`yard/packages/core`, the gameplay lane's own path, shared by every game):
- `ActNo = 1 | 2 | 3` (`packages/core/src/content.ts`). `Economy.upgradedOfferByAct` is a tuple of three. `run/rewards.ts` reads `run.act !== 3` for a boss's extras. The last act is otherwise `acts[acts.length - 1]`. A fourth act is a core change in three places plus the game's own `1 | 2 | 3` types (`content/keys.ts`, `content/map.ts`, `players/decks.ts`, `test/helpers/fight.ts`).
- `MapRules` is "the same for every act": one `rows`, one `width`, one spacing. An act of one Rest and a boss needs a per-act shape in core. A page with one way on is allowed (`oneWay: "on"`, stage text T4).
- `ActDef` requires `coldOpens`, `midpoint`, `elites`, `street` non-empty; the map run reads few of them, but the type asks for them.
- Endings: only the last act's `ending`, each picture the first choice whose flag conditions hold (`EndingSlot.when`). So two endings chosen by a flag are free. `content.flags` is `{}` today; `setFlag` is a case effect (`onClose`, a beat's `onOpen`).
- A fight's later foes: written waves, `turn: null` brings one when the room is cleared; `lastWaveGrows`; a module may `addEnemy` and `defeatEnemies` (the debt's Bailiffs do both). `Mechanic.atZero: "stays"` exists (defining module only), unused here.
- A choice inside a fight: the defining module's end-turn menu (`EndTurnPayloads.menu`, conditional by state). No core member offers a control beside an attack mid-turn.
- Between fights: the debt's `hub` (`HubActs.menu` by screen, `forced`, `leave.worth`). The Rest is `either: rest | study`, with the gods' offer listed there.
- Heal between acts: one share for every seam (`content/map.ts` `SEAM_HEAL` throws on two different heals).

Story checks (`packages/lint/src/story`, on the check-files list, so the harness's):
- `seams` (advisory): every pair of acts needs closing, heal > 0, opening that brings the next boss or states why, a safe place, no fight between.
- `spine-must` (gate): each boss's `why` stated on the spine, each boss in front of every run by its fight. `bossOf(act)` takes the first boss of an act.
- `villain-graph` (advisory): every boss other than the villain tied up to the villain by facts every run hears.
- `turn-teased` (advisory): hints must rise act by act, counted over every act, so a short Act 4 reads `story.tease-flat` unless it holds more hints than Act 3.
- `hook-object` (advisory): every object held at every seam, so a 3-4 seam needs a `held["3-4"]`.
- `pieces` (gate): every fight scene has a way in and out; a group's members stand in for each other; `everyRun` is true for a group only when every member states the fact. A fact only the secret ending states cannot be a `must`.
- Last gate (`run/verdicts/T2.json`): all pass but `story.seams` (advisory, 6 entries on the pack's first rows).

## draft-1 (read: one page, 3, 6.3 to 6.5, 7.3 to 7.5, 8, 9, 12 to 14)

Late notes re-read at this append: 201 rows, unchanged.

- Lines: plain, sayable. "Anything they let you off, love, they put on me." "Don't hit me again, love. If I fall, it gets out." "Look what eight of them did to me." / "They only gave me one." Gods in lower case, never name the price. Weakest: "Stand still. I'll do the moving." (a turn on the last beat), "hold still. i'll hold you up."
- Structure asked of the build: Act 4 = opening, one Rest, boss in two halves, ending; Act 3 boss moved onto a floor over the pool; `a3-close` new.
- Names its run facts (12, To T4): debts let go (count), all eight held with none owed at 1 health, which ending. Three facts, each a flag or a module count.
- The redeem is "the turn's controls offer *Skate with her* beside the landing": that is the end-turn menu, which the engine has.
- `a4-free` and `a4-tenant` are conditional scenes in the spine's boss slot: the story type has no "only when"; they fit as a group with `follows`.
- Two turns (Act 3 late, Act 4 boss): `spine.turn` holds one. Hints by act 1, 2, 3, 2: `story.tease-flat` would list Act 4.
- Marks on her body, four gods times two depths, in every picture: a count shown on the figure, the look's cost.
- Gods' lines keyed by kind, so a rename is one string. Good for the build.
- Open by its own word: Velvet then Tenant against "no forced fight follows a boss"; says T3/T4 settle. `seams` reads between acts only, so the check does not fire.

## draft-2 (read: one page, 0, 3, 6.3 to 6.5, 7.3 to 7.5, 8.4 to 8.7, 12, 14, 15)

Late notes re-read at this append: 201 rows, unchanged.

- Lines: plain, sayable. "They want me to bring you in, Scuff. I'm sorry." "Nobody's ever hit me before." "we let you off, so we took it out of her." "everybody who got this far said yes." Weakest: "Then don't. Go and fly something." and "Nobody moves until I say so."
- Best bible hand-off of the five so far (12, For whoever writes the bible): cast ids (`rider`, `sellers.<kind>`), facts to keep, change and add, `spine.must`, the Act 4 boss entry, the 3-4 seam step by step, `held["3-4"]`, string paths. Only Velvet is a spine boss in Act 4, so `villain-graph` and `boss-reason-felt` have nothing new to fail on.
- One ending with pictures swapped by fact (session or together; Still Skating or Orders; the margin): this is core's `EndingSlot` as it is.
- Costs it adds beyond the owner's rows: debts move from her board to her skin (the built look shows cracks on the board; T6's result only follows); `gods/billed` is a line said in a fight's opening only on a run with a let-off (a fight's opening is one fixed line in core); Velvet's cracks in earlier scenes by run fact (it says T4 costs it).
- Act 4's rows are written 11, 12, 12.5, 13, so its scenes sort with the other acts' days.
- Hints by act on the spine 1 or 2, 2, 2 or 3, 0: `story.tease-flat` at Act 4; one hint is a Rest's offer line, which is no scene.
- "Give her a hand, beside the attack": in this game the attack is the landing at the turn's end, so it is the end-turn menu.

## draft-3 (read: one page, 0, 3, 6.3 to 6.7, 7.3 to 7.5, 8.4 to 8.8, 12 to 14)

Late notes re-read at this append: 201 rows, unchanged.

- Lines: the best said aloud of the first three. "She can't fall. They won't let her." "I can't land." / "So don't land." "Hold on to something, lads. I don't do landings." "I'd forgotten how loud it is." Gods: "she's tired. we'd like you next.", "fine. keep her." Weakest: Velvet's fight opening carries the plan ("I sold to the Colonel, the Cook and the lord so you'd have to buy").
- Leanest on state: one run fact for the endings (Talk to Velvet chosen). Drops the gods billing Velvet, so no count of debts let go and no cracks on Velvet by count. Marks show only while she owes a god and fade on a let-off: read off the debt state the module already keeps, plus which god.
- "One fight in two parts", the Hand "at full health": written waves or the debt's `addEnemy`. Says so plainly.
- Two endings as two picture sets by one fact: core's `EndingSlot.when`.
- Act 4 rows 0 to 3, no page. Spot-kind table (6.7) is small and regular: four rows.
- Leans on a Rest's offer line (`gods/offer/act-4`) for why Velvet must fall and for a hint: a string on a stop, no scene, so the story checks do not read it. The boss scene's own way in carries the reason, which `spine-must` accepts.
- Mid-fight pieces: `a4-held` (picture, one line), `a4-out` (picture, one line). Fewest of the drafts.
- Velvet ages in the normal ending (white hair): one more figure state for the look.

## draft-4 (read: aims, one page, 1, 3, 6.3 to 6.5, 7.3 to 7.5, 8.4 to 8.6, 12 to 14)

Late notes re-read at this append: 201 rows, unchanged.

- Lines: plain and short. "No. Not that one." "Velvet's. She sleeps standing up." "They said they'd let me come down if I brought them you. Sorry." "I can't fall. I asked them." "Out you get, gentlemen. I don't land." Reuses "Put him down. I'm right here." as "Put her down. I'm right here." Weakest: "Then stop trying, and do something with it." / "Like what?" (flat), and Velvet's "I sell to everybody in your way. Sooner or later you'll want something too." (carries the plan).
- The only draft that leaves Act 3 as built: the pool, the sand, the drop, the fight. Round 3's ending pictures 1 to 3 become Act 3's closing. Act 4 is a new park under a dust sheet. So `content/act3.ts`, the Act 3 scenes of the bible and their pictures stand; the others rebuild Act 3's late scene, boss and closing.
- Cost of that: the hook's pool is reached at the end of Act 3, so the hook does not carry Act 4 (for the hook's ranking, before the lens).
- Act 4 "no page": opening, Rest with home talk, the park. One run fact for the endings.
- New pieces it asks: `gods/seen` ("we've seen that.") when a feat an act no longer counts is landed (a new event of the debt module); an offer line a god, keyed by god name (`gods/offer/mercy`), so a rename moves string paths, and an offer of several blessings speaks several lines on one screen; "takes back in the coin it gave" as a want for T3.
- God names are common words (Mercy, Patience, Joy, Hope). `content/act3.ts` already calls the lord's trait Patience (the draft says so). A search or a check for the word cannot tell the god from the plain word.
- Marks show while she owes, as draft-3: read off the debt state.
- Hints by act 1, 2, 3, 0 on the lines table, plus the shadow in pictures (1, 1, 1, 1): `story.tease-flat` at Act 4 either way.

## draft-codex (read: 1 to 8 but the pool tables' tail, 9's head, 10 to 12)

Late notes re-read at this append: 201 rows, unchanged.

- Lines: few, physical, sayable. "Get out of my way. I can't stop it." "Velvet, stay down." "I asked them to keep me up." "They could've left you with worse. You're good at this." "Will you come out with me?" Weakest: "I closed that when we brought it in." (which, and what, cold), "Give me your hand. I'll show you what they put in mine."
- The four names (Rivetwake, Siltmend, Liltglass, Latchwrit) are coinages nobody would say, and none tells its god. They were not run through `names.py` (its own check output says "not searched").
- Keeps Act 3 as built (pool, sand, one drop), as draft-4. Act 4 is "Behind the drain": a service room and a sunken park.
- The one draft that read the engine. Section 12, Data to carry, names `ActNo`, the local `FoeSpec` rows, a two-stop page, a 1-health phase, a second end action, the story sampler's handling of endings, the villain-graph edge to the sellers. Each matches what I read in the code.
- The one draft that reads "as played": the pack plays no call (no line of it in `content/intro.ts`), no fight's way in (`opening: null`), no ending (no act of the pack sets `ending`), a fixed `firstChoice`. I checked each in the lane; each holds.
- The park fight is written to be tested: no overflow of the first hit through 1 health; Velvet stays at 1 until hit or talked to; Bailiffs stand on Velvet's account, so a landing always has a foe that is not her; Talk to Velvet beside the hit; one encounter, no second stop, no heal.
- The offer: four windows a run, two blessings each, dealt without replacement from eight. LN612 by construction, one test. It moves the offer off "every Rest" (the hub as built).
- Costs it adds: rewrites kept lines of Acts 1 to 3 (the Colonel's, the Attendant's, Velvet's Act 2 talk; drops her seven-twenty line); changes drawn figures (Wheels on a wheeled seat, the lord's body, the Huntsman, the Wrights); a fitting and a receipt added to three built boss scenes; a third state a blessing (owed, paid, released); a two-step secret; a long 3 to 4 closing of about eight pictures; no scene keys or rows in its tables.

## What the line module asks of the secret path (read in the lane)

- The end-turn menu is `land:<foe>` for each foe she may land on, then `ride` (`mechanics/line/payload.ts`). A landing names a foe. With Velvet alone at 1 health, the 8x4 can only land on her, which brings the thing out. So the secret path needs another foe standing: a Bailiff.
- A landing's hit carries on through each next foe (`landing.ts`), so the first hit can pass 1 health unless the stand holds it.
- The debt's run state is `owed`, `free`, `letOff` (`mechanics/debt/run.ts`): "all eight free and clear" and "debts let go" read off state that exists. A let-off already keeps the gift.
- `sand` is a built count of the line, the lord's (`mechanics/line/counts.ts`); `heave` is a built foe word. Drafts 1 to 3 cut the sand from the story.
- The lord's trait in `content/act3.ts` is named Patience.

## The rank, through the lens

1. draft-4: least rebuilt; Act 3 stands as built. Gaps: no feat named for Act 4, god names are common words keyed into string paths.
2. draft-codex: the build written out and the played gaps found; costs in rewritten kept lines and figures, a moved offer, a third state, no keys.
3. draft-3: cheapest of the three that move the pool: one run fact, one fight in two parts, fewest mid-fight pieces.
4. draft-2: best bible data; costs in debts moved to her skin, a conditional opening line, cracks by count in earlier scenes.
5. draft-1: the most new state on screen (eight marks at two depths, cracks on Velvet by count, a second turn, a sixteenth party).

On the hook the order of the two groups turns over: drafts 1 to 3 carry the pool to the last fight; 4 and codex skate it at Act 3's close. I rank on the lens and say so.

## Before finishing

Late notes re-read: 201 rows, LN257 to LN629, unchanged since the start.

- Report written: `run/results/T2/r4/p0/judge-buildable.md`.
- Checked after writing: core's actions in a fight are `play` and `endTurn` with a payload (`packages/core/src/actions.ts`), so the redeem is an end-turn entry or a dealt card (the debt already deals Sign Here in one fight).
- Decided in my seat: the rank is the lens's; the lines are a floor no draft fell through; the hook and the kind are reported beside it. On the hook, drafts 1 to 3 lead.
- Open: half of each draft read line by line (the parts the round changes); engine facts read, not run; no cold read; no ask filed (no path for one in this brief).
