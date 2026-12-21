# T2 r4 p0, judge-buildable: the five drafts, held to what the engine and its checks can hold

Stage T2 (story, cast and world) of `only-skating`, round 4, seat `judge-buildable`. Lane: gameplay. Paths are from
the lane's root or the run folder. I changed no file in the lane.

## The rank

| Rank | Draft | Why, through the lens |
|---|---|---|
| 1 | `draft-4` | Leaves Act 3 as it is built and adds the least. Two gaps, both small |
| 2 | `draft-codex` | Writes the build out and finds what the played build never showed. Costs in rewritten kept lines, redrawn figures and new state |
| 3 | `draft-3` | The cheapest of the three that move the pool to Act 4: one run fact, one fight in two parts |
| 4 | `draft-2` | The best bible data of the five. Costs in a moved debt picture and lines that hang on run facts |
| 5 | `draft-1` | Sound, and the most new state on screen of any draft |

This is the order on the lens alone. On the hook the two groups change places (see "Lines, hook and kind").

## What the lens is measured against

Read in the lane, in code. Nothing was run.

**Every draft pays these, because the owner's rows ask them (LN613, LN620 to LN622).**

- A fourth act. `ActNo` is `1 | 2 | 3` in `yard/packages/core/src/content.ts`; `Economy.upgradedOfferByAct` is a
  tuple of three; `run/rewards.ts` reads `run.act !== 3`. The game's own files repeat `1 | 2 | 3`
  (`content/keys.ts`, `content/map.ts`, `players/decks.ts`, `test/helpers/fight.ts`).
- An act of one Rest and a boss. `MapRules` is one shape for every act (one `rows`). It needs a row count an act.
- Velvet's stand at 1 health and the true boss. Core has written waves that a cleared room brings, and the debt
  module already brings a foe in and sends one off. A landing's hit carries on through the next foe
  (`mechanics/line/landing.ts`), so the first hit must be held at 1.
- The redeem. The turn's end is the line's menu, `land:<foe>` for each foe and `ride`
  (`mechanics/line/payload.ts`). A third entry, listed only when state holds, is one way; a card dealt for it, as
  the Oathless's Sign Here is dealt, is the other. Core's actions in a fight are a card played and the turn ended,
  and nothing else.
- Two endings. Core plays the last act's `ending`, each picture the first choice whose flags hold. So two endings by
  one flag cost nothing new.
- "Free and clear" and "debts let go" read off state the debt already keeps: `owed`, `free`, `letOff`
  (`mechanics/debt/run.ts`). A let-off already leaves the gift hers.

**One thing no draft but `draft-codex` settles.** A landing names a foe. With Velvet alone at 1 health the 8x4 can
land only on her, which brings the thing out. The secret path needs another foe standing on every run that can
reach it.

**What the played build did not show (LN578, LN592).** I checked three of `draft-codex`'s claims and each holds: the
pack's intro holds no line of the call (`content/intro.ts`), every fight has `opening: null`, and no act of the pack
sets an `ending`. So on 2026-12-19 no one said why the Levy want her bag, no fight said why she was there, and a won
run showed no ending. Whichever story is built, T4 and T7 wire these, or it still reads as it did.

**The story checks.** All five drafts fit the story type. Each will meet one advisory entry it does not settle:
`story.turn-teased` wants more hints each act, counted over every act, and a short Act 4 holds fewer than Act 3 in
every draft. The 3 to 4 seam needs the zine's `held["3-4"]` and the same heal as the other seams (`content/map.ts`
throws on two). New names wait on `research.names-searched` until they are rows of `searched.json`.

## Lines, hook and kind

**Lines.** I read aloud every new line in the parts listed under Open. No draft's lines sink it. Best said:
`draft-3`. The lines that fail are under each draft, with what a person would say.

**Hook.** All five keep the description to the letter. Its stakes fit the tone in each. `draft-1`, `draft-2` and
`draft-3` carry the pool to the last fight. `draft-4` and `draft-codex` skate it at Act 3's close and run Act 4 on
Velvet. On the hook the first three lead.

**Kind.** All five are a skating run in a grim far future, in verbs, run and look. `draft-1`'s new control, *Skate
with her*, is the only one of the five that is a skating verb.

**Names.** No draft takes an existing game's world or names, and none retells a story this yard has spent. For the
rows judge: `draft-2`'s Mother Rust puts a kin title on the god of rot; `draft-4`'s own search finds Mercy as a 2016
shooter's healer; `draft-codex` did not run its four god names through `names.py`.

## Each draft

### 1. `draft-4`

**Take.**
- 7.3: Act 3 as built, with round 3's ending pictures 1 to 3 as `a3-close`. The pool, the bowl spot, the lord's
  built `sand` count and his fight all stand. The other three Claude drafts cut the sand and move the boss.
- 7.4: Act 4's table as written: `a4-open`, `a4-rest`, `a4-boss`, `a4-end`, `a4-free`, and `a4-page` as one last
  page with one picture chosen by fact.
- 6.5: her marks show while she owes a god and go when the debt goes. That reads `owed`.
- 12, To T4: one run fact for the endings.
- Lines: "No. Not that one." "Velvet's. She sleeps standing up." "I can't fall. I asked them." "Out you get,
  gentlemen. I don't land."

**Drop.**
- 3.2, 8.6: the god names as common words, and string paths by god (`gods/offer/mercy`). The lord's trait in
  `content/act3.ts` is already named Patience. Key the strings by kind, as `draft-1` 8.7 does.
- 6.5: `gods/seen`. It needs a new event of the debt for a feat that no longer counts. The screen's count says it.
- 7.4 names no feat that lets a debt go in Act 4, and the last two are taken at the Rest before it. Take `draft-3`
  6.5 (the 8x4, a double lets two go) and `draft-codex`'s Bailiffs.
- 14, "Act 4 has no page": take its own alternative, a page of one road that goes straight on.
- 7.4: "Then stop trying, and do something with it." / "Like what?" A person would say `draft-3`'s "I can't land." /
  "So don't land."
- 1, row 1: "Sooner or later you'll want something too." A seller would say "You'll come round."

### 2. `draft-codex`

**Take.**
- 8, The park, whole. The first hit stops at 1. Velvet stays at 1 until hit or talked to. Bailiffs stand on her
  account, so a landing always has a foe that is not her. Talk stands beside the hit. One encounter, no second stop.
- 12, the table of played gaps, for T4 and T7 under any story: the call before the first fight, a way in on every
  fight, the ending wired, three parts at the first choice, tips by reach.
- 12, Data to carry: one shared ending with pictures by outcome; the villain's edge up to the sellers for Act 4;
  `ActNo`, `FoeSpec`, a page of two stops.
- 6: four offers a run, two blessings each, dealt from the set without repeats. It holds LN612 by how it is made, and
  one test proves it. It moves the offer off every Rest, where the hub is built, so it goes to T3 as a proposal.
- 4: one line a seller on first sight, one at the first taking, none on a refusal. The fewest strings of any draft.

**Drop.**
- 4: Rivetwake, Siltmend, Liltglass, Latchwrit. Nobody would say them, and none tells its god.
- 4: Wheels on a wheeled seat, the lord's skeleton body, the new Huntsman and Wrights. The intro he likes shows
  Wheels's struts.
- 3, 7: the rewritten kept lines ("If you want through, leave the bag.", "Could you do what she does, miss?", "Do
  you ever skate with anyone?"). The built lines stand.
- 3: the fitting and the receipt on three built boss scenes. Three pictures redrawn for a prop.
- 11: a third state a blessing (owed, paid, released) written into the story. It is T3's.
- 8, the 3 to 4 closing: about eight pictures. `draft-4`'s three and the grate do the work.
- "I closed that when we brought it in." A person would say "I shut that years ago."
- Its tables give no scene keys or rows. Whoever builds from it writes them.

### 3. `draft-3`

**Take.**
- 7.4: "one fight in two parts", with `a4-held` and `a4-out`. The fewest pieces inside the fight.
- 12, To T4: one run fact.
- 3.3: marks only while she owes. 6.5: the feats by act, Act 4's named. 6.7: four rows of spots and kinds.
- Lines: "She can't fall. They won't let her." "I can't land." / "So don't land." "Hold on to something, lads. I
  don't do landings." "I'd forgotten how loud it is." "fine. keep her."

**Drop.**
- 7.3: the boss on the stair and `a3-close` *Mind the Walls*, if Act 3 stays as built. If the pool must move, this
  is the version to build.
- 7.4: "the Bailiffs come in with her for what Scuff owes." Have them stand whatever she owes.
- 3.5, 7.5: a Rest's offer line as the reason Velvet must fall and as a hint. A Rest's line is no scene, so no check
  reads it. The boss scene's own way in already gives the reason.
- 7.4: "I sold to the Colonel, the Cook and the lord so you'd have to buy." It is there for the plan. She would say
  "I'm sorry, love. I made it hard for you on purpose."
- 8.6: Velvet's white hair. One more figure of her.
- 7.5: as tabled the hints run 3, 2, 3, 0 by act.

### 4. `draft-2`

**Take.**
- 12, "For whoever writes the bible": cast ids, facts kept, changed and added, `spine.must`, the Act 4 boss entry,
  the 3 to 4 seam step by step, `held["3-4"]`, the string paths. Use it as the pattern under any story. Only Velvet is
  a spine boss in Act 4, so the villain and boss-reason checks gain nothing to fail on.
- 8.5: one ending with pictures chosen by fact. This is core's ending as it is.
- 7.4: Bailiffs round the coping on every run.
- Lines: "They want me to bring you in, Scuff. I'm sorry." "Nobody's ever hit me before." "everybody who got this
  far said yes."

**Drop.**
- 3.3, 14: debts in her skin. The cracks on her board are built and kept. Take its own alternative.
- 8.7: `gods/billed` as a line in the fight's way in on some runs. A fight's way in is one fixed line. Let Velvet's
  picture say it.
- 12, To T4: Velvet's cracks in earlier scenes by run fact.
- 7.3: the wall moved out of Act 3's home. Act 3 loses a hint and the count no longer rises there.
- 7.4: `a4-redeem` as three lines and two pictures inside the fight. Make them the ending's first pictures.
- "Then don't. Go and fly something." Nothing has shown flying yet. She would say "Then don't come down."

### 5. `draft-1`

**Take.**
- 8.7: the gods' lines keyed by kind, so a rename is one string.
- 12, To T4: the run facts named, the new keys listed, ask `T2-ending-by-fact` closed.
- 7.4, 12: the redeem as one control "beside the landing". That is the end-turn menu.
- 13: the twelve whys.
- Lines: "Don't hit me again, love. If I fall, it gets out." "Look what eight of them did to me." / "They only gave
  me one."

**Drop.**
- 3.4: a mark for every gift held, deeper for a second. A new count on her figure in every picture. Take
  `draft-3`'s.
- 7.4, 12: Velvet's board cracked once a let-off, and a Tenant that grows with them. Two counts on a foe.
- 7.5: a second turn on the spine. The story type holds one. Keep its hints.
- 5.3, 12: the Lantern Men. A sixteenth party is new figures and a rule that reads her gifts. Leave it offered.
- 7.3: the floor over the pool and `a3-close` *Under the Floor*. The largest new picture of any draft, and the lord
  is not in it, so the closing does not show what ended.
- 7.4: `a4-free` as a scene inside the fight. The control appearing says it.
- "hold still. i'll hold you up." It would say "hold still. i've got you." "Stand still. I'll do the moving." Take
  `draft-3`'s pilot line.

## For the synthesis

The cheapest story to build and prove is `draft-4`'s scene tables, with `draft-codex`'s park and played gaps, the
kind-keyed strings of `draft-1`, the bible pattern of `draft-2` and `draft-3`'s lines at the pool. If the hook's
judges move the pool to Act 4, build `draft-3`'s Act 3 and Act 4 with the same four borrowings.

## Done

- Five drafts ranked through the lens, each with what to take and what to drop by section, and a said-again line for
  each line that fails.
- The engine and the story checks read for what an Act 4, a stand at 1 health, a redeem and two endings ask.
- Three of `draft-codex`'s claims about the played build checked in the lane.
- Notes: `run/notes/T2-r4p0-judge-buildable.md`. Late notes read at the start, at each note and before finishing:
  201 rows, LN257 to LN629, unchanged.

## Open

- I read each draft's summary, villain and gods, offer, Acts 3 and 4, turn, seams, endings, strings, hand-offs and
  decisions. I did not read Acts 1 and 2's tables, the parties, the name tables or the rows tables line by line,
  which each draft says it carries from round 3. A failing line there is not in my lists.
- The engine facts are from reading the code. I ran no test and no check. A fourth act may touch files I did not
  search (the shell, the wiki, the sim).
- No cold reader has read any draft's lines. My ear is a model's.
- No ask is filed. This brief gives me no path but the report and the notes.
