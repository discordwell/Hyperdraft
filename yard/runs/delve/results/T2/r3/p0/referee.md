# T2 r3 p0 referee: the owner table

The result held here is round 3's synthesis, *The King Below*, in the gameplay lane and not committed:
`docs/yard/delve/story/synthesis.md` (the bible's prose), `yard/games/delve/bible/story.ts` (the bible as data),
`yard/games/delve/bible/screens.json`, `yard/games/delve/game.json`, `docs/yard/delve/words/VOICE.md` and
`yard/games/delve/test/threads.test.ts`. Section numbers below are the prose's.

**Verdict.** The story answers the send-back in its hook, its first act and its look. The stage's gate passes. No
row is contradicted outright. LN12 is contradicted in a small part: one key and one constant carry a word of the
hook, and the test that guarded the hook guards only the title now. Six rows are answered in part. Ten findings go
to the fixer; the worst is that the run layer and the three places disagree about where the player is. Nine readings
go another way than the owner's words might be taken, and he can overrule each before anything is built on it.

## The checks the brief names

| Check | Verdict | Where, or what is missing |
|---|---|---|
| The hook is one sentence in `game.json` beside the title | **holds** | `hook`, one sentence, beside `title`. The manifest reader returns it and `test/story.test.ts` holds its shape. |
| No identifier in code or content carries the title | **holds** | "The King Below" is in `game.json` and nowhere else in code. No key of the bible or the pack has "king" or "below". |
| No identifier carries the hook | **fails in a small part** | The fact id `hook.night` carries a word of the hook, and `story.ts` names a constant `HOUSE` after the hook's object. The names test reads the title's words only (finding 6). |
| `## On one page` agrees with the story | **holds**, one slip | It agrees with sections 1 to 8 and with the data: the pool is 16, 11 and 8, the days, the seams and the kit match. Its last cost line, "every keeper you leave standing is at his side", is not true of the shield-bearer as section 7.4 words the shield (finding 4). |
| Every name passes the research's list | **holds**, the record is short | No name is on the list. Section 10 does not record three checks: "keeper", "lantern" and "anvil" (finding 10). |
| The screen list marks every line of both tables | **holds** | 32 marks: 15 of the reference's and 17 of the founder's. `parity.screen-list` passes on them. Each absent line gives a reason. |
| Every line reads aloud as its speaker would say it | **mostly** | All 170 lines and the 25 steps' names read. Twelve are listed under "Lines read aloud". Two screens carry more than the voice page allows (finding 3). |
| No verdict or note asks a line to carry a fact or name a thing | **holds for the judges; one place in the bible** | No judge asks it. Section 5.3 gives each act's dark "one line that every run hears", which is a line asked to carry a rule. The three lines are said as talk, so they pass; the rule itself has to live on the screen (LN53, A1's). |

## The table

| Row | Verdict | Where, what is missing, or which way it was read |
|---|---|---|
| L5: Spire is the main reference, one card pool | **answered** | All 15 reference screens are marked. One player, one pool. |
| L13-story: the outline exists before the mechanic | **answered** | The outline is redone and the mechanic follows it by name only (section 12). One rule change is asked of A4 and said to be one: a horn takes off the extra folk, not his whole call. |
| L32: research before design | **answered** | No research was repeated (LN6). The frame is the research's grand one. |
| L80: a reference is read for its reasons | **answered** | Each mark says what need the screen meets and how this game meets it. Section 5.4 takes the genre's moments, not the founder's forms. |
| B5.14-pieces: whatever pieces a run shows read as intended | **partly** | The gate passes (53 cases, 66 scenes, 1,000 sampled runs). By hand: the run layer and the surface pieces disagree (finding 1); The Horn Hall pays nothing on 278 of 1,000 routes and its last line says a horn is there (finding 7); two of Keld's lines pull against each other, and two house lines assume what a run may not have done (finding 8). |
| L14: a premise in three sentences, a spine an act, links | **answered** | Three sentences. Follow-ups by act: 2, 1, 0. One link crosses acts (the horn). |
| L15: a fixed spine, a pool, Act 1's the largest | **answered** | Pool 16, 11, 8. |
| L139: judgment seats on the strongest model | **answered** | `harness/brief/cast.ts` now gives the judges, the synthesis and the referee the strongest model. |
| P7: a regression test for every real defect | **answered, one guard lapsed** | `threads.test.ts` is rewritten with its reason. My probe: it fails when Keld's panel is moved to a kit panel. The hook's guard in `story.test.ts` lapsed with the new title (finding 6). |
| P17: a report ends with done and open | **answered** | The synthesis's report ends that way and offers no automation. |
| LN4: each verb has its place, in this world's words | **answered, read one way** | Section 1's table places all five verbs in story, mechanic and screen. Build and craft are read narrowly (readings 2 and 3). |
| LN1: three acts, through the harness | **answered** | |
| LN2, LN3: not Spire's turn, not the first game's symbols | not T2's; **not contradicted** | Making has no grid and no typed list (6.2). |
| LN7: nothing of the founder's own; every name checked | **partly** | Nothing on the list is used. Three checks are not recorded (finding 10). The ladder's first two steps are now the founder's first two (reading 5). |
| LN8: a whole story, no colliery, the run's own layer | **partly** | The villain is met on the first night, every fight has a reason, and no colliery word is used. The layer is said, but it does not fit the places (finding 1). |
| LN9, LN16: colour by place | the story's part **answered** | Green, teal and violet grounds; no place led by red, orange or near-black; a rose scarf as the warm accent. |
| LN12: story first; no identifier carries the title or the hook | **contradicted in a small part** | Hook, title and villain are settled and the stop page reads them. The title is clean. `hook.night` and `HOUSE` carry the hook (finding 6). The pack's keys keep the old story's names (reading 9). |
| LN13: the ten items; the bible as data | **answered** | All ten are in sections 1 to 10. The cast is seven where the row says about eight, with the reason given. |
| LN14: the last round's plan | **answered where it survives** | Building has a place, making is more than a price, each place has its dark and light, the hook has one home. Its base (the sun, Stowe, the pin, the hints) is overruled by LN48. Its "no flame" is carried on (reading 4). |
| LN17, LN21: through the harness; no stop waits | **answered** | Two gaps are asks, none worked round. Every choice is reported with how to overrule it. |
| LN34, LN41: every line is one a person would say; far fewer words; the voice page | **partly** | Most lines pass. The first morning and the last fight's opening are the two longest screens (finding 3). Six lines say a rule or a plan fact (finding 8). A run's spine is two thirds of the old one, not far fewer (reading 1). |
| LN43: the intro stays; Act 1's curve stands | **answered** | An intro stays, as pictures. No kind, number or flag of Act 1 changes. |
| LN45: the last boss acts; a harder fight pays more | the story's part **partly** | The King calls rows up every turn and the kit cannot switch that off. The Horn Hall can pay nothing (finding 7). The ore scenes pay coin (finding 5). |
| LN28, LN46: the run layer is the game's own and reads at a glance | the story's part **partly** | Three ways on, shut rock, the harder way marked with its pay, no page with one choice: all said. What the player is doing on a meadow, a stair and an open country is not (finding 1). |
| LN47: two or three pictured intro screens, a picture at each act's end | the story's part **answered** | Three pictures, 76 words, no painted words. Four seam pictures and the ending's. The shell cannot draw them yet (ask `T2-intro-pictures`). |
| LN48: the sandbox itself; the sun's tale goes or shrinks to a line; voxel-built; nothing of the founder's own | **partly, and read another way** | The sun's tale is gone whole. Act 1 is a meadow, a house and nights. The figures are built of blocks, each with its own outline. A new tale stands where the old one stood (reading 1), and build, craft and "more reference" are each read narrowly (readings 2 to 5). |
| LN50, LN53, LN54 | the story's part **answered** | Section 12 names every card, term, place and foe. Lampstone is put where a player looks. The kit takes off only what the keepers do. |
| LN5, LN10, LN11, LN15, LN18 to LN20, LN22 to LN27, LN29 to LN33, LN35 to LN40, LN42, LN44, LN51, LN52, LN55 to LN59 | not T2's | Each is placed at another stage. None is contradicted. |

## Read another way

Each reading is the synthesis's own choice. Each is defensible, and each is cheap to overrule now, while only the
bible holds it.

1. **"The tale goes or shrinks to a line" is read as "the sun's tale goes, and a smaller tale takes its place."**
   The new story has a villain with three scenes of speech, two bosses who serve him, a guide who is carried off and
   cut loose, a keystone and four keepers. A run's spine is 877 words against 1,312, and a dealt run reads a median of
   1,301 against 1,735. Acts 2 and 3 are still underground, going down after someone. *Defensible:* the stage's
   gates need a villain and a reason for each boss; the owner asked for a last boss who acts (LN45) and for pictures
   at each act's end (LN47); all five drafts read it this way. *Overrule:* keep the King for the intro, the roof and
   the last fight only. The Mason becomes the stair's biggest thing with no line, Marl is not taken, and the keystone
   and the first morning's talk go. That is a change to the bible alone.
2. **"Build" is read as a house that is built for you.** The house appears in a caption between the first two
   pictures. After that the player picks one of four things to add each act, lays walls in fights, and places the
   last block of the ending. *Defensible:* the owner kept the mechanic, and no building rule exists. *Overrule:* A1
   lets the player lay each act's addition as blocks, or the first night's defence is the player's own build.
3. **"Craft" is read as Keld's forge.** The player brings what was dug and Keld makes it. The rows judge asked for a
   bench of Wren's own beside the anvil; the synthesis kept one forge. *Defensible:* one forge is built, and LN3 bars
   a typed recipe. *Overrule:* the workbench is Wren's, and what Keld does is raising.
4. **"More Minecraft reference" is read as the genre's moments in this game's own form.** Section 5.4 lists eleven.
   The stations a player of that game would look for are still absent or changed: no torch or candle (lampstone is
   the only light), no furnace, no chest, no bed, no crafting grid. The founder's 17 screens are marked 4 absent, 8
   changed and 5 ours, as in the last round. "No flame" comes from LN14 and LN15, which were written for the old
   story. *Defensible:* LN7 holds, and flame pulls a screen to orange on black. *Overrule:* name what he misses. The
   research's list calls a torch generic, so a torch can be this game's without being the founder's.
5. **The ladder moves two steps toward the founder's.** It was bare, slate, bluesilver, salt-iron, roots-metal. It is
   wood, stone, bluesilver, lake-iron, roots-metal. *Defensible:* the list owns the founder's whole order and its
   colours, and holds the kinds of tier to be generic. *Overrule:* either way. Nearer is iron as the third step;
   further is the old names.
6. **No genre turn.** Defaults 2 and 7 are dropped with LN48 as the reason. Two of three judges agreed.
   *Overrule:* set `spine.turn` and write the hints.
7. **The kit has no floor.** A run can meet the King with all four keepers standing; the dealer does so on 4 of 1,000
   routes, and with one keeper's thing on 46. *Defensible:* the boldness judge asked for it, and the owner's standing
   word is to build bold. *Overrule:* `floor` in the bible's `collectible`. A4 measures whether such a run can be won.
8. **Act 3's foes are a people in their own homes, and the ending shuts them under for good.** The King's folk come
   out of their doors, a table is laid for people long gone, and there are no terms. It is played straight.
   *Defensible:* the boldness judge ranked the shut door first. *Overrule:* Act 3's rank and file become his stone
   things, and his folk are only at his hall.
9. **The pack's keys keep the old story's names.** After this round `stowe` is the King, `maren` is the Mason,
   `noonman` is the Digger, `salt` and `hall` are the caves and the Old Country, and the kit's flags are `dew`,
   `song`, `colour` and `warmth`. The build judge asked for it so that nothing tuned is reopened. LN12 names only the
   title and the hook, so its letter is kept; its reason, that a story can change cheaply, is not. *Overrule:* the
   mechanic stage renames the keys to roles when it renames the cards (LN50).

The synthesis's own report lists six more choices with how to overrule each: the base, the first night that takes
nothing, the roof as a picture and not a rule, one forge, the first fight's new name, and the horn.

## Findings for the fixer

1. **The run layer and the places disagree** (worst 3; B5.14-pieces, LN8, LN46, LN48). Section 6.1 is one shaft and
   tunnels dug through shut rock, down from the house's floor, with pool pieces sitting in dug cells. But 7 of Act 1's
   16 pool pieces are above ground: a rock in a field, sheep on the meadow, an orchard, Keld's cottage on the hill, a
   tinker up a tree, a stone ring on the hill. A dealt run meets 3.4 of them among 6.4 Act 1 pieces. Section 6.1 does
   not say where such a piece sits or how a dug cell opens onto a meadow. Act 2 is named for a stair, and Wren says
   "Then I'm going down his stair", yet the page shows her own shaft. Act 3 is an open country with roads, doors and a
   hall seen far off, and the layer is still solid ground. Draft-2 had a surface row; the build judge said to keep
   those places as cells; the synthesis says neither. This is the page the owner asked to read at a glance. The fix
   is in 6.1: say for each act what a cell is and what is dug, place Act 1's surface pieces, and say which of Act 1's
   fights stand on the meadow and which in a tunnel, since the style stage draws the ground.
2. **The house has no roof to take** (worst 2; LN12's hook, LN47's pictures). Section 6.2 and the second picture
   make it "a hole dug into the foot of the hill" with a door. Act 3's opening takes its roof, Keld "held the cellar",
   the ending's picture is a house "built in blocks", and the last block goes on its roof. A hole in a hill has the
   hill for a roof. The fix is to make the house one shape from the second picture on: built against the hill with a
   roof of blocks, since the hook says "build a house".
3. **Two screens carry more than the voice page allows** (worst 2; LN34). `a1.morning` is five things from Keld on
   one screen, 86 words. It is the first screen after the first fight. VOICE.md says a person says one or two things
   in a scene, and the build judge said to halve it. The synthesis's report says five of her six lines were dropped;
   one was dropped and one added. `a3.boss` is eight lines and 88 words when the kit is full. The fix: the first
   morning keeps the night held, the Tor and "Take one"; "Keep a light by you" and "Bring me what you dig" go to the
   first visit that needs them. The last fight shows the keepers who are missing in its picture.
4. **The shield points two ways** (worst 2; LN54). Section 3 says the shield-bearer "takes the first great blow meant
   for him", which is the player's blow at the King. Section 7.4 and the boss's line say the King's first blow lands
   on the shield on your arm, which is the built job. Under 7.4 a shield-bearer left standing does nothing at the
   King's side, so "every keeper you leave standing is at his side" is not true of him. The fix: one direction in
   both sections, and a word for A4 on what he does when he is not beaten.
5. **The three ore scenes pay coin** (worst 2; LN48, LN4). *Bluesilver*, *Lake-iron* and *The Low Sky* each end on
   digging ore out, and each pays coin. The owner's sixth verb is going deeper for better ore, and ore is what the
   forge spends. The lint's `Pay` has no kind for a module's own goods, and the lint is the harness's file. The fix:
   an ask to the harness for a pay kind the game names (ore, stone, lampstone), and until it lands a line in section
   7 that these three pay ore.
6. **The hook's guard lapsed with the title** (worst 1; LN12, P7). `test/story.test.ts` fails on a key that carries
   a word of the title. Its comment says the title's words are the hook's key words, which was true of the last
   title. Now the title's words are "king" and "below", and the hook's are night, ground, things, house and dig. My
   probe finds `hook.night` among the bible's keys. `story.ts` also names a constant `HOUSE` for the hook's object.
   The fix: the fact becomes a role (`hook.threat`), the constant a role (`HOOK_OBJECT`), and the test reads the
   hook's words from the manifest as well, so that it fails on the old key.
7. **The Horn Hall after a horn** (worst 1; LN45, B5.14-pieces). A horn taken in Act 2 fills the kit's `call`. On
   278 of 1,000 dealt routes the player then fights *The Horn Hall*, which gives a horn only when the kit lacks one,
   and its last line is "One horn is left lying on the floor." A keeper's fight then pays nothing. The fix: the hall
   pays something else when a horn is held, or it is not dealt to such a run.
8. **Lines that say a rule or a plan fact, and lines a run can make false** (worst 1; LN34, B5.14-pieces). They are
   listed under "Lines read aloud".
9. **The Mason falls down a stair he is at the foot of** (worst 1). `a2.late` ends the stair at a door in the floor.
   `a2.boss` stands him on that door, and closes "He falls down his own stair." `a2.close` then finds him "at the foot
   of his stair". The fix is a close that fits where he stands.
10. **Three name checks are not recorded** (worst 1; LN7). Section 10 calls the keepers plain words and does not
    cite the list's row for Dome Keeper's "the Keeper", the digger of a mining game. "The lampstone lantern" sits
    beside the list's "The Lantern" (*As We Descend*); round 2's referee found this and it was not taken. "Anvil" is
    in a line and a step, and the founder's row lists its anvil. Each use here differs from the owned one, so each
    passes; the record should say so. *False Dawn* is also a Magic: The Gathering card of 2001 with an unrelated
    effect; section 10 should note it.

## Lines read aloud

I read every line of `story.ts`. I have read the plan, so this is not the cold read; that waits on a built route.
Most lines are plain, whole and sayable. These are not:

| Line | Where | Fault | What a person would say, or what to do |
|---|---|---|---|
| Keld: "You held the night. Nobody's done that here since I was a girl." | `a1.morning` | Her own cottage stood on the hill until last night, so somebody has held every night since. | "You held the night. I didn't think you would." |
| Marl: "The only way down is the hole in the hill, and that rock stands in it all day like a plug." | `a1.mid` | Said so the boss has a reason. The player digs a way down all act. | "That rock sits in the hole all day like a plug. Nothing gets past it." |
| Marl: "That door's the only way into his country." | `a2.call` | The same formula a second time. | Cut. Wren's next line stands without it. |
| Keld: "Lake-iron. That's better than anything we've got up here." | `a2.home` | She says it whether or not any was dug. | Move it to the forge, the first time lake-iron is in the pack. |
| Keld: "There's room for one more thing on the house." / "We can still build one more thing." | `a2.home`, `a3.home` | False for a run that built nothing in the act before. | "There's room to build onto the house." |
| Marl: "It's too dim down there to tell what anything's about to do." | `a3.home` | The game's word for a foe's move, in a mouth. | "You can't see a thing down there." |
| Marl: "That's the stone for his door. It'll shut it." | `a3.mid` | The ending's object lies in a road by chance, and a man who has never seen the door says what it is for. | Let the picture show it: the stone is the shape of the door she came through. Marl: "That's off his door." |
| "You've got his menders' bucket. Nobody patches him today." | `a3.boss` | A rule told before the fight. Holding a bucket does not stop anyone mending. | "His menders aren't here." Or no line: they are missing from the picture. |
| "You've got his horn. Fewer come when he calls." | `a3.boss` | The same. | "Half his horn-blowers are missing." Or no line. |
| "Next time, you'll dig down in steps." | `a1.down` | Down is one of the three ways on at every dig (6.1). | Keep the piece; say in 6.1 what "straight down" is on the page, or the line scolds a move the page offers. |
| "The rocks in the meadow get up and walk toward your light." | `a1.open.rocks` | Section 5.1 says they flinch from lampstone, and the light at the door is a lampstone. | "The rocks in the meadow get up and walk toward your door." |
| The hook: "...sends his things up..." | `game.json` | "His things" has no picture beside it on the title page. | Leave it, or "his creatures". The owner judges his own hook. |

## What I ran

- `pnpm yard check --stage T2 --game delve`, from the lane, with its verdicts written to a scratch folder: ok. The
  four gates pass: `parity.screen-list` (32), `story.pieces-read-as-intended` (119), `story.spine-must` (17) and
  `story.dates-agree` (1). Nine advisory checks pass. `story.seams` fails on the built pack's acts and not on the
  bible; the base fails it the same way.
- `vitest run` on `test/story.test.ts`, `test/threads.test.ts` and `test/kit.test.ts`: 11 of 11 pass.
  `tsc -p games/delve` is clean.
- A probe on the lint's dealer, 1,000 routes from seed 7: the kit's sizes match section 7.4; a horn carried into Act 3
  with The Horn Hall played on 278 routes; 3.4 of a run's 6.4 Act 1 pool pieces are above ground.
- A probe on the threads test's predicates: with Keld's panel moved to a kit panel, `smith` is unaccounted, so the
  test holds what it says. A probe on the bible's keys against the hook's words: `hook.night`.
- A word count by scene from `story.ts`.
- A search of the code for the title and the hook sentence, and of the pack for the old story's keys.
- A read of research.md's "Belongs to one game" list, whole, against every name in section 10.
- Two web searches on 2026-12-10. No game, book or film called *The King Below* was found. *False Dawn* is a Magic
  card ([one listing](https://tcgosaurus.tcgsync.com/products/false-dawn-apocalypse)); "lampstone" and "lamp-eater"
  found nothing.

## Late notes (LN1 to LN59, as the file stood at my last read)

LN57, LN58 and LN59 were added while I worked.

| Row | Mark | How, or why not |
|---|---|---|
| LN1 | taken | Held in the table: three acts, through the harness. |
| LN2 | not mine | The turn of a fight is the mechanic's. Not contradicted. |
| LN3 | taken, the story's part | Held: making has no grid and no typed list. |
| LN4 | taken | Held in the table; readings 2 and 3. |
| LN5 | not mine | Four Dollars' figures. |
| LN6 | taken | No research repeated; I read the list it adopted. |
| LN7 | taken | Held: every name against the list; finding 10, reading 5. |
| LN8 | taken | Held: finding 1. |
| LN9 | taken, its colour rule | Held in the table. Its box rule is withdrawn by LN48. |
| LN10 | not mine | The mechanic's. |
| LN11 | not mine | T1's. |
| LN12 | taken | Held: the hook's home, the keys, finding 6, reading 9. |
| LN13 | taken | Held: its ten items one by one. |
| LN14 | taken | Held where it survives LN48; reading 4. |
| LN15 | not mine | The style stage's. |
| LN16 | not mine | The style stage's. The story's hues by place are held in the table. |
| LN17 | taken | Held: two asks, nothing worked round. |
| LN18 | not mine | The style stage's. |
| LN19 | not mine | The mechanic's drafts. |
| LN20 | not mine | The mechanic's. |
| LN21 | taken | I asked nothing. Each reading names how to overrule it. |
| LN22 | not mine | The art plan. |
| LN23 | not mine | T4's. |
| LN24 | not mine | T4's. |
| LN25 | not mine | T7's. |
| LN26 | not mine | T4's. |
| LN27 | not mine | T5's. |
| LN28 | taken, the story's part | Held: the run layer as the story says it; finding 1. |
| LN29 | not mine | A2's. |
| LN30 | not mine | A3's. |
| LN31 | not mine | T7's. |
| LN32 | not mine | T5's. |
| LN33 | not mine | T7's. The intro's lines are held under LN47. |
| LN34 | taken | Every line read aloud; findings 3 and 8. |
| LN35 | not mine | T5's. |
| LN36 | not mine | A1's. |
| LN37 | not mine | T7's. |
| LN38 | not mine | A1's. |
| LN39 | not mine | T7's. |
| LN40 | not mine | A1's. The ending's panels are held in the table. |
| LN41 | taken, the story's part | The voice page read; finding 3 holds the bible to it. |
| LN42 | not mine | A2's. |
| LN43 | taken | Held: an intro stays and Act 1's numbers are untouched. |
| LN44 | not mine | A3's. |
| LN45 | taken, the story's part | Held: findings 5 and 7. |
| LN46 | taken, the story's part | Held: finding 1. |
| LN47 | taken, the story's part | Held: three pictures, 76 words. |
| LN48 | taken | Held clause by clause; readings 1 to 5. |
| LN49 | taken | Open items carry `ask` and `band`. |
| LN50 | taken, the story's part | Held: section 12's names; reading 9. |
| LN51 | not mine | The mechanic's and A3's. |
| LN52 | not mine | The mechanic's and A2's. |
| LN53 | taken, the story's part | Held: lampstone where a player looks. |
| LN54 | taken, the story's part | Held: finding 4. |
| LN55 | not mine | A1's. |
| LN56 | not mine | A2's. |
| LN57 | not mine | T4's: the mechanic's scales. |
| LN58 | not mine | A3's: the routes measure. |
| LN59 | not mine | A2's: Act 3 read on people's runs. |

## Done

I held the synthesis and the bible against the eleven rows the brief names and against every late note that bears on
the story, one by one, and ran the eight checks the brief lists. The gate, the three tests and the type check pass. I
list ten findings for the fixer and nine readings for the owner, and twelve lines with what a person would say.

## Open, worst first

1. The shell's own test plants the old title and fails in the shell's unit tests. Ask `T2-title-plant`, open.
2. The shell cannot draw a pictured intro. Ask `T2-intro-pictures`, open.

## Left

- The ten findings are the fixer's. Finding 5 needs an ask to the harness that nobody has filed; I write only this
  report and my notes.
- The nine readings wait for the owner or the maintainer.
- No cold reader has read the lines. I read them knowing the plan.
- The new plain names the synthesis added were checked against the list and not searched one by one.
- The pack, the plan and the client still tell the old story. The stages after this one rename them.
- `story.seams` lists the built pack's seams. The base has the same fault.
