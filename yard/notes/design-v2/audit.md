# Audit of the encounter model and the combat screen, version 2, and the build plan

Audited 2026-12-04 against `encounter-v2.md`, `ui-v2.md`, every image under `art-runs/yard-noir/review/ui-v2/final/` (14 mock states at 1440 by 900 and 1024 by 768, the side-by-side, `symbols.png`, the grey `measure/` copies), the mock specs (`final/tools/specs.mjs`, `final/words.json`), BRIEF 1.4 and 5.1 to 5.4, `act1-rulings.md`, the Act 1 content and the art manifest. Nothing is built and no file outside this one changed.

**The goal.** The owner saw the running game and said: no timer, harder people around turn five, a way through by fighting that pays nothing extra, people standing where the action is, the talk before the fight, each case saying whether its steps go in order or together, and a combat screen read by eye (BRIEF 5.4). The two syntheses answer that. This audit says where they do, where they don't, where they disagree with each other, and how to build them.

Labels: **measured** (read off a file or a run named here), **inferred** (reasoned from one), **guess**.

## 0. The verdict on one page

- **The two designs answer the owner.** No sentence of 5.4 is ignored, and none of the binding sentences of 1.4, 5.2 or 5.3 is broken, with one exception: new lint 14 forbids what 1.4 names as a mechanism ("Sometimes no new enemies arrive"). Decision 7.
- **The screen is honest where it is drawn.** Every intent number, heart tag and Drunk chance I checked on the 13 states follows from rules 47, 52, 53, 65, 154 and BRIEF 5.3 (section 3). What is wrong is the mocks' state, not the model: Big Sal 56, the Ragman 110 and the yard man 16 (the model has 36, 140 and 26), and the pile counts on 7a, 3a and 3b.
- **Four things the model adds have no drawing,** and one of them is the rule an expert plays around most: what a killing blow brings (rules 180 to 182, the aim preview). The others are the two-way step (rule 37), the rival meter (rule 60) and the cast faces (rule 146), which D8's nameless plates removed. Section 2.
- **The two documents disagree in five places:** rule 155's wording, where the landlady stands, whether a waiting figure is lit or dark, whether the Gray Homburg's quay is mirrored, and the observation fields the screen needs that the model lacks. Each is settled in section 5 or 6.
- **Scenes that still make no sense:** Augie's eight poses have one physical action, a punch, so every boot step on an object shows him punching a door, a truck or a hatch. *Talk Stanley out* asks to talk to a boy the player can kill two beats earlier. The landlady, in the mock, sits behind the bed in the middle of the fight.
- **The build is five streams.** Core rules first and alone (subtract, then waves, then beats, then the observation's types). Then the screen in four parts and the content in four batches, in parallel. The simulated players wait for the other worktree's bots run. Art can start today. Section 5.

## 1. The owner's sentences

Verdicts: **answered**, **partly** (what is missing), **contradicted** (how), **read another way** (which way, and whether it holds).

### 1.1 BRIEF 5.4, every sentence

| # | The owner | Verdict | Where, and what is missing |
|---|---|---|---|
| 1 | "I don't want a timer." | Answered | encounter-v2 2.1 deletes Heat, Stalling, the turn track, Survive steps and meters the Scene fills (rules 36, 50, 153, 159). No mock draws a turn. Residue, all defensible: Dips on the Trolley's Rewrite on turn 3 and the Ashworth lights on turn 2 are story stops shown a turn ahead; Ward Boss's Card counts to turn 3 on its own icon; the Butler is `always(advance 1)` on a meter of 4, a four-turn fuse while he stands. It has a face and can be killed, which is why it stays. |
| 2 | "You gain nothing by continuing to fight enemies but the hard enemies, we don't need to make it explicit." | Read another way, partly | Kills pay nothing (rule 59) and the last wave has no label beyond the one-turn tell (encounter-v2 9.1). But ui-v2 D11's fist, dim on every turn of every ordinary case until the last wave is in, is a standing mark that more are coming, and its lighting announces that the hard ones have come. That is the escalation made explicit, in a corner. The lit state is state a player acts on; the dim state is not. Decision 5. |
| 3 | "Maybe around turn 5, more or harder enemies show up." | Answered for "more"; "harder" deferred | Rules 176 to 178: turn 4 or 5 by a coin, elites 5 or 6, sooner if the room is cleared. In the 19 ordinary cases with enemies the last wave is one to three of Act 1's ten regulars, usually more of the kinds already in the room or a Goon; a Yard Bull is the hardest thing any of them brings. "Harder" comes from the two-tier numbers (encounter-v2 decision 5), which belong to the retuning. Probe A: a wave on turn 5 does nothing to the expert, on turn 4 it adds about 1 HP a case (measured). |
| 4 | "If you beat them you don't get anything extra but you can pass just by fighting." | Answered; read another way for elites | Rule 181, `encounterEnded.way: "passed"`, the lit fist in 3b and its tooltip ("Nothing extra for it"). Elites and bosses never pass (rule 182): defensible, because 1.4 binds "defeat the elite and also resolve the symbols". In the owner's own cellar the trickle refills, so passing needs every rat dead in one turn and the fight path barely exists; defensible by 1.4's "enemies keep coming until the mystery is resolved". |
| 5 | "the characters will need to change their positions relative to what they're doing." | Partly | Augie's spot and pose per step (2.6, D14; mocks 1, 2, 6, 7a, 7b, r-big-sal show five spots and four poses). Missing: the art. `char.augie.boot` is a jab, so *Down the stairs* (3a, 3b), *The cab door* (r-rain), *The jammed door* ("shoulder to the door") and *Out the rag chute* ("kicking the hatch") all show him punching an object. Bystanders move per beat in the data; no mock shows it. Enemies hold their slots (encounter-v2 9.4 reading (a)): defensible, a fight line reads at a glance. |
| 6 | "If someone's mentioned in the background, like the maid or the landlady, they should have slight animation ... not interactable with." | Partly | Rule 184, D15, the idle in ui-v2 section 9. The signal (no plate, no ring, a dropped card springs back) is sound, and a bystander is unrepresentable as a target because `Action.play.target` is an `EnemyUid` and a person is a `PersonId` (measured, `core/src/actions.ts`). Missing: the six full figures; the mocks use busts, and the landlady is Ida Pruitt's bust (Dot's mother). The mock seats her behind the bed in the fight; the model stands her in the doorway (6.2). |
| 7 | "it might make sense to simply start the confrontation afterwards ... You go to the landlady and you're in a fight and you have to sweet-talk her." | Answered | Rule 175. Eight steps that happen before the trouble leave the track, most as opening lines: the landlady, the desk sergeant, the housekeeper, the brakeman, Doc, Sorkin's denial, the Roofs' climb, and Fulton's spotting (dropped). The nearest remaining case is Big Sal's *Talk terms*: talking to a man who is not in the fight while his boys hit you. It holds, because he is the reason they are hitting you and the talk is about the fight. |
| 8 | "It's a game ... but it should still make sense." | Partly | Fixed: the cellar door locks behind him; Sal waits behind his desk; the reverse shot brings what Augie works on to his side; the warehouse gets its own plate. Not fixed: *Talk Stanley out* (Cable Street) when Stanley is a Pickpocket on the board in beats 1 and 2; the boot pose (row 5); the landlady on the bed (mock 1); the Ragman's Debtors as "people this run met" with no face or name on screen (rule 146 against D8). |
| 9 | "often this might mean changing the background." | Answered | 2.6 and D17: a new plate when the action leaves the room (Gray Homburg, Cable Street), the mirrored plate when the thing is behind the enemies (Big Sal, the Ledger Cage, Clean Pair, Sorkin, Sorkin's Vault). Mocks 7a to 7b and r-big-sal. |
| 10 | "I don't think a hard 5-turn clock is the correct approach necessarily." | Answered | The coin of rule 178 is tossed when its tell would first show and is never drawn. It is still a turn-keyed event, and an expert can deduce on turn 3 that a quiet room means turn 5 (encounter-v2 2.2 says so). Defensible: the owner's own word is "around turn 5". |
| 11 | "in order for there to be a meaningful risk of chip damage, you kind of have to spend a few turns engaged." | Answered | 2.4: six or seven symbols a case, someone always swinging. Median 3 to 4 turns, one-turn closes 0 to 4% (measured, probes A and B). |
| 12 | "there's a good chance that you just don't draw the block you need when you need it or something happens." | Partly | The trade (keys and lips sit on the Block cards) is real and small: the key step costs 1.1 HP against 0.7 for a lips step at today's numbers (measured, probe B). The draw only matters once a turn's incoming is larger than one Duck, which needs the two tiers and intents that swing (rulings lever 2). Neither design builds those; at today's numbers the expert loses under 1 HP a case (measured). |
| 13 | "I'm just using Slay the Spire ... a good source of 'why did they do the things they did?'" | Answered | Each borrowing gives Spire's reason: no fight clock and enemies that grow (2.2), why its fights last three turns (2.4), intent families (D1), exact debuffs against Spire's hidden ones (D4), statuses on the body (D6), names on hover (D8), one-turn telegraph (D12). Each departure says why: count-first "2×10" (D3), a heart total Spire lacks (D7). |
| 14 | "For each case you have to decide also whether the actions need to be done concurrently or they can be done in parallel." | Answered in structure; partly in content | Read as "in order, or together" (encounter-v2 9.7): defensible, the two words mean the same. Rule 183, chevrons and "+" (D9). Encounter-v2 says every case gives which and why. The five proof cases do; of the 22 cases in its 6.6 only Fulton Street states a reason. The elites' and bosses' "together" follows 2.5's rule for Defeat steps; the other in-order choices are unexplained. Only two ordinary cases use "together" (the cold open's beat 1, the Jungle's beat 2). |
| 15 | "Oh yeah there are way too many words." | Answered | 87 to 130 words at rest become 25 to 30 (measured, `words.json`, card rules text left out on both sides). The full count at the cold open's first moment is 30 + 16 words of card text + the 12-word opening line = 58, and 46 after the first input, against today's 103. Card text stays because a card is learned by it: defensible. |
| 16 | "Damage can be indicated by a symbol and then you can show if they're going to inflict a debuff." | Answered | D1 and D4; mocks 4, 6, r-big-sal. |
| 17 | "No, Slay the Spire, they don't tell you exactly what it is. I'm fine with ... showing what the debuff will do, and then if you hover over it you get a tooltip." | Answered | The exact status and count rides on the chip (D4). With four statuses that is one small chip. |
| 18 | "a bullet symbol and then 2x10 or maybe an arrow to indicate piercing damage." | Answered | "2×10" with the count small (mock 4). The gun glyph is a cartridge (Act 2). Damage Block cannot stop gets one mark when an act adds it (D2). |
| 19 | "Probably bullets, probably just a bullet and fist symbol, maybe a knife ... decide whether to make them unified or significant later." | Answered | `ActionDef.how` keeps nine kinds in the data; the screen draws them as one meaning now (D2). The data keeps "later" open. |
| 20 | "And then the symbol that shows the status condition that they're going to inflict." | Answered | The rider chip, drawn as the status it becomes (mocks 4, 6, r-big-sal). |
| 21 | "I just want to do it Street Fighter style, where you have your status conditions under your character." | Answered, read as everyone | D6 draws the row under every figure. Defensible: the enemies' statuses change the numbers the player plans against. |
| 22 | "Mostly they decay by one per turn so it shows how long the status lasts or the amount of it." | Answered | One count does both; the tooltip says which (D6). |
| 23 | "Then you can hover over and it gives a slight tooltip." | Partly | A status tooltip is 13 words (5b). The Drunk tooltip is 29 words in four lines plus a footnote (6), the two-hit tooltip 25 with a line of arithmetic (5a). Those two are not slight. |
| 24 | "But again, too many words. I want the combat to be visual. I don't want to read a bunch of language if I don't have to." | Answered, with two deliberate words kept | The open beat's step names (D10, at most six words) and a line of story (at most 12 words, gone at the next input). Both defensible: the scene has to make sense (row 8). |

### 1.2 BRIEF 5.2 and 5.3, the sentences that bear on an encounter

| The owner | Verdict | Where, and what is missing |
|---|---|---|
| "Ordinary cases do not need to cost health. They should always have the potential." | Partly | The structure gives the potential (the board is never empty while a case is open). The cost needs the tiers: under 1 HP a case for the expert at today's numbers (measured). |
| "If your build is strong for where in the game you are, then you can get by but if you get a good draw you can get by, but with randomness." | Partly | Two tiers (cold opens, the rest). Scaling with the day, which is what "where in the game you are" needs, is rulings lever 3 and neither design has it. |
| "Ordinary hallway fights should cost health and often can cost a lot of health." | Partly | Only measured under tough C (mean 3.8 to 4.9 HP, P90 10 to 13, 9 to 13% at 11 or more; measured, probe A), which is the retuning's starting point, not the model. |
| "it's way too easy to just blitz through resolving fights" | Answered | One-turn closes 0 to 4% (measured); the cellar's bottle at 3. |
| "Look up the general average number of rounds and see if we're way the fuck off." | Answered | The rulings' Table 2 and probes A and B: median 3 to 4 turns against Spire's 3. |
| "you should always be playing as the expert." | Answered | Probes ran the T2 expert; the cold opens ran the starter, as Spire's easy pool. |
| "elites drop better gear ... you want to be playing a more risky Act 1 intentionally." | Partly | Big Sal's shape measured 5 turns and 12.3 HP, inside the elite band (measured, `model-pace`). The Peacoat, the Professor and the Ragman are inferred only. |
| "alcohol takes a turn to start affecting you." | Answered | D18: the chip shows what the count will roll as the next turn starts. |
| "You can show this as a drinks consumed thing" | Answered | The Drunk chip's count (mocks 4, 6). |
| "a percentage chance for any attack to miss and for symbols to be dead. A card will just not have a symbol and you'll have a debuff." | Answered, read as rolled on the draw | The miss stamp, the struck socket and the chip (mock 6). The roll on the draw is the maintainer's reading in 5.3. Missing: rule 168 today rolls only the turn-start draw; the rebuild must keep that, and the chip's tooltip ("each Attack you draw") must not suggest a Case File draw mid-turn is rolled. |
| "At 3 drinks it's just a 20% chance to miss. At 4 ... 20/20. At 5 drinks it's a 40/20, etc." | Answered | Mock 4 (3: 20 and 0) and mock 6 (5: 40 and 20) match the table. |
| "You refuse to drink any more once you've hit ten." | Answered | The refused glyph and the chip's footnote. No mock at 10. |

### 1.3 BRIEF 1.4 and 5.1, where the designs touch them

| The owner | Verdict | Where |
|---|---|---|
| "Enemies keep coming until the mystery is resolved." (1.4) | Read another way for ordinary cases | Ordinary cases have a last wave and then pass by fighting; elites, bosses and the cellar's drain keep coming. Holds, because 5.4's "you can pass just by fighting" needs a last enemy to beat. |
| "Elite encounters: defeat the elite and also resolve the symbols." (1.4) | Answered | A Defeat step beside a symbol step in one beat, and rule 182. Rulings item 11 asked for a prototype against the smaller rule (symbols held while a Defeat is current); it was not run. Section 5.7 runs it. |
| "Every encounter can have its own mechanism. Sometimes no new enemies arrive." (1.4) | **Contradicted** | New lint 14: "every case with enemies has a last wave". 6.6 opens "each case ... gains a last wave on turn 4 or 5. Each can be passed by fighting." The lint's job (a tail, and no fast pass) is real, but the owner named a case with no arrivals as one of the mechanisms. Decision 7. |
| "Sometimes defeating the enemies ends the encounter, and doing the symbols first means the enemies need not be defeated." (1.4) | Answered | Rule 181, for every ordinary case. |
| "Sometimes there are no enemies and a clock instead: a burning building that deals damage until the symbols are done." (1.4) | Answered | Tar Street and the Truck: the room deals damage every enemy turn (lint 19). The owner's own word here is "clock"; the model keeps the damage and drops only its growth by count. |
| The wine cellar's "two Investigation or Knowledge" (1.4) | Read another way | 3, not 2 (encounter-v2 decision 4), on a measured reason (median 2 turns and 11% one-turn closes at 2; 3 and 4% at 3). It changes the owner's own number. Decision 3. |
| Rain where it rains, no "THE CASE", B's END TURN and 3/3, less orange (5.1) | Answered | r-rain; the band has no title; the pennant and burst are kept; orange is 0.3% of the interface's saturated pixels (measured, `palette.json`). |

## 2. The model against the screen

Every rule the model adds must be visible on a mock or reachable by a tooltip, and no mock may show what the model does not have.

### 2.1 Model rules with no drawing

1. **The aim preview (rules 180 to 182).** What a killing blow on the last enemy brings: the next wave's faces, "passed", or an elite's last wave again. ui-v2 D13 describes it; no mock draws it, and no state in the mocks is an aimed card. Its "again" mark is "the door glyph and a circular arrow", and no circular arrow is among the 50 glyphs; the nearest is undo's curl. This is the rule the expert's best habit turns on (keep one standing), so it is the largest gap.
2. **The two-way step (rule 37, narrowed).** "Defeat the Ragpicker, or 3 of lips or book" (the Ragman's Cart) and "Defeat the gate bull, or 3 of boot or key" (the Water Tower). D9 draws a beat's steps as a tray joined by "+", which means all of them. An either-or inside one step has no drawing and no glyph.
3. **The rival meter (rule 60).** The Butler's 4 boxes and the runner's 3. The advance glyph exists for the intent; the meter itself, "shown beside the case", is in neither ui-v2's element table nor any mock.
4. **The cast (rule 146).** June Lacey, Leon Hatch, Fritz Haller, Stanley Kowalczyk, the runner, the gate bull, the yard man. D8 takes names off plates and puts them on hover; nothing puts the face on screen. The Ledger Cage's first beat is Augie talking the people the run met out of the fight, and in r-boss the Debtor is the Mugger sprite with no face and no name.
5. **A voice with no figure.** The desk sergeant, the housekeeper, the brakeman and Doc speak openings "at the edge", Doc with his bust. No mock shows one.
6. **People changing per beat.** Bridget to the stair foot, the landlady backing out, Lottie arriving in the doorway. The data carries it (`BeatDef.people`); ui-v2 section 9 gives an exit and no entrance; no mock shows a later beat of a case with a bystander.
7. **A swap that changes room damage.** Tar Street's fire goes from 4 to 6 when *The jammed door* fills (rule 139). With a staged spend that fills the door, the heart tag must count 6. There is no mock of Tar Street at all, and r-rain's Jabs show nothing to say an Attack cannot be played with no enemy (rule 71).
8. **Ward Boss's Card's count.** encounter-v2 2.1 moves the turn count onto the relic's icon. The client already has a relic shelf in the run bar (`client/src/shared/ui/RunBar.tsx`); ui-v2 section 2 calls the run bar "unchanged" and lists no relics.

### 2.2 Mocks that show what the model does not have

9. **Figures at a way in.** The dark picker in the window (1) and the two at the window (3a) need `Place.ways`, `WaveDef.via` and `stage.waiting[].due` (ui-v2 7.2 and 7.3). encounter-v2's `WaveDef.waits` is a mark or null ("waits out of sight"); it has no way in and no clip.
10. **Ghost pips** (7a, 7b) need `preview.placed` keyed by step (ui-v2 7.5). Not in encounter-v2 section 5.
11. **The by-then mark** on the Peacoat's 10 (4) needs `IntentView.byThen` (ui-v2 7.1).
12. **The heart tag's sources** ("Pickpocket 4, Goon 2, Peacoat 10 and 10; your Block takes 8") need `incoming.bySource` (ui-v2 7.4).
13. **Rule 155.** encounter-v2 rewords it to "An arrival's intent shows who arrives and how many, never a name or a sentence", which drops the clause that an action that would do nothing shows that it does nothing. ui-v2's dashed "0" chips (Sal's Call the Boys in r-big-sal, the drain at six rats in r-crowded) and its `nothing` field depend on that clause. The two documents contradict each other here.
14. **The landlady** sits behind the bed at Augie's scale (1). encounter-v2 6.2 stands her in the doorway at 0.04, at about 85% scale, clutching her keys.
15. **Big Sal waiting** (6) stands lit and undarkened behind the desk with no rim. encounter-v2 6.4 says "lit, seated"; encounter-v2 section 7 and ui-v2 D12 say "darkened". Three answers to one question. The sprite is standing.
16. **Today's numbers, not the model's.** Big Sal 56/56 (r-big-sal; ruling 3 and encounter-v2 6.4 say 36). The Ragman 110/110 (r-boss; ruling 1 and 6.5 say 140). The yard man, a Mugger, 16/16 (3b); the content has 26, and encounter-v2 2.3's "68 HP" fight path counts 26.
17. **Pile counts that do not add up.** 7a: 4 in hand, 1 staged, 5 to draw and 0 discarded from a 13-card deck (turn 1 would leave 8 to draw). 3a and 3b: 13 cards from a 10-card deck; by turn 4 the two pickers can have added 2 Bruises, not 3.
18. **The Gray Homburg's quay** is mirrored in 7a and not in encounter-v2 6.6. The mirror is right: it puts the warehouse door on Augie's side.
19. **The boot pose** (3a, 3b, r-rain) is a jab. encounter-v2 describes "shoulder to the door", "under the window", "kicking the hatch".
20. **Six enemies** (r-crowded, and today's client) fill 0.31 to 0.92. encounter-v2 fixes three slots (0.62, 0.77, 0.92) and lint 20 puts Augie's spots left of the leftmost slot by his width. The cellar holds up to 6 rats and its spots are 0.15, 0.28 and 0.53, so the bottle and the door stand inside a six-rat row. Lint 20 must read the case's largest possible row.
21. **Layout.** At 1024 the tell chip at the right edge is cut by the frame (7a, 7b). In 5a the open tooltip covers the Goon's intent chip and clips the Pickpocket's, though ui-v2 section 10 says it was moved.
22. **Words over the limits the model sets.** Step names are two to four words (2.6); "Out before the Ragman's lawyer" and "Ask after the new man" have five, and the optional "Copy it into the notebook" five. The landlady's line is 12 words, not 11 as ui-v2 section 6 says; it is still inside lint 20.

### 2.3 Rules that are visible or reachable

Rules 175 (the bubble, 2), 176, 177 and 179 (the tell chips, 1, 2, 3a), 181 (the lit fist and its tooltip, 3b), 183 (chevrons and "+", 1, 4, 6, r-boss), 184 (bystanders 1 and 2, a waiting figure 6), 35 (the burst's tooltip), 49 (room chips, r-rain), 138 (the on-fill tab bringing Sal, 6), 139 (the swap tab, r-boss), 154 (the heart tag everywhere), the optional step (r-rain), the place change and the reverse shot (7a, 7b, r-big-sal), drinking's chip and card marks (4, 6). Rule 178's coin has nothing to show by design. Rule 134's Hard offset is invisible by design.

## 3. Truth: three numbers per mock

What in the model makes each number the one that will happen. 5a and 5b share 4's state and are checked on their tooltips.

| Mock | Number or symbol | Guaranteed by | Holds |
|---|---|---|---|
| 1 | Hook "5" | Ragpicker's cycle Hook 5 / Rags; rule 47 with no statuses | Yes |
| 1 | Heart "−5" | Rule 154: the one enemy's hit, no Block; the window's arrival does no damage | Yes |
| 1 | Window chip, picker face, "1" | Rule 179: wave 2's turn is 2, so its tell shows during turn 1 (6.2) | Chip yes; its place at the window needs item 9 |
| 2 | Three bite "2" | Sewer Rat `always` Bite 2; rule 47 | Yes |
| 2 | Heart "−6" | Rule 154, sum of three | Yes |
| 2 | Drain chip "1 rat" | Rule 48: the Scene's pick of one or two is made when the intent is shown | Yes |
| 3a | Window chip, two faces, "2" | Rules 178 and 179: the last wave's tell during the turn before its coin turn | Yes |
| 3a | Red "junk 1" on picker 1 | Rags adds a Bruise to the discard; red means it costs you a card (D1) | Yes |
| 3a | Heart "−5" | Rule 154: only picker 2's Hook is damage | Yes |
| 3b | Fist lit, three hats | `fightThrough.open` once the last wave has come; `standing` 3 | Yes |
| 3b | The yard man "16/16" | Nothing: the Mugger has 26 HP | **No** |
| 3b | Slate "grit +1" | Mugger's cycle opens with Size Up | Yes |
| 4 | Peacoat "2×10" | Rule 65 per hit: 7 + Grit 2 = 9, ×1.5 because the Goon's Grab before him leaves you Exposed (rule 47's "intents before it"), ×0.75 for his Shaken 1, which drops only after the enemy turn (rule 53): 10.125, rounded down | Yes |
| 4 | Heart "−18" | Rule 154 with Block absorbing in order: 4, 2 and 2 of the first 10 | Yes |
| 4 | Pickpocket's "fist 4" at 5 HP with Bleeding 2 | Rule 52: Bleeding before the intent leaves 3, so it lives to act | Yes |
| 5a | "7, his Grit +2, ×1.5 ..., ×0.75" | Rule 65's order | Yes |
| 5b | "Drops by 1 at the end of its turn" | Rule 53 for enemies, rule 21 for you | Yes |
| 6 | Drunk "5 · 40% · 20%" | BRIEF 5.3's table, read as the next turn starts before the drop | Yes |
| 6 | Heart "−7" | Punch 5 + Grab 2; the Grab's Exposed lands after the last hit | Yes |
| 6 | The Duck's dead key | Rolled on this turn's draw at the count read then, before its drop. It is 5 now and at most two cards have been played this turn, so the count read was at least 4 (20% dead), and a dead roll was possible | Yes |
| 7a | One ghost pip on the padlock | The staged Duck's key, placed by rule 27; needs `preview.placed` (item 10) | Yes, with item 10 |
| 7a | Heart "−4" | Two bites | Yes |
| 7a | Draw "5", discard "0" | Nothing: 13 cards are not accounted for | **No** |
| 7b | Two ghost pips on the crates | Case File's lens and book, rule 27 over the open beat | Yes |
| 7b | Rat "3/5" | The state | Yes |
| 7b | Heart "−6" | Three bites | Yes |
| r-big-sal | Goon 1 "fist 5" | 5 ×1.5 (your Exposed 2 drops to 1 at your turn's end and still counts, rule 47) ×0.75 (his Shaken 1) = 5.6, rounded down; Bleeding 2 at 4 HP leaves him alive to act | Yes |
| r-big-sal | Goon 2 "fist 3" with the bullseye 2 | Grab 2 ×1.5 | Yes |
| r-big-sal | Sal "56/56" | Nothing under the model: ruling 3 is 36 | **No** |
| r-boss | Debtor "fist 3" | Debtor's Shove 3 | Yes |
| r-boss | Ragman's paper chip, a Debtor's face, "1" | Call in a Debt up to 2, one standing | Yes |
| r-boss | Ragman "110/110" | Nothing under the model: ruling 1 is 140 | **No** |
| r-rain | Water "3" | 6.6: 3 a turn, 5 once the cab door is open; rule 66 | Yes |
| r-rain | Heart "−3" | Rule 154 counts the Scene | Yes |
| r-rain | Optional "+10" | The glovebox's ten dollars | Yes |
| r-crowded | Six bite "2", heart "−12" | Rule 154 | Yes |
| r-crowded | Drain chip dashed "0" | Up to 6 with 6 standing (rule 55); drawn by rule 155's "does nothing now", which encounter-v2's rewording deletes (item 13) | Yes, once item 13 is merged |
| r-crowded | Fist dim with no number | The backup is still to come; the dim fist shows no count (D11) | Yes |

The screen does not lie where the model is drawn. The four "No" rows are the mocks' state, which carried today's content or a wrong pile into a model state.

## 4. The five proof cases, played on the mocks as an expert

Three questions a turn: what will hit me, what does the case need, who is coming. Then where I had to read.

**The wine cellar.** Turn 1 (mock 2): three red bites and −6 in one look; four tiles, *Calm her* lit, and the bottle's three pips tell me the case is long; the drain chip says one rat. I read the bubble (five words). With Jab and Rough Up in hand I can kill two rats and must not kill the third, and nothing on the screen says so: the aim preview is not drawn. Turns 2 and 3 have no mock. On turn 3 or 4 the backup's tell is three rat faces at the drain, the same chip in the same place as the trickle's one or two. I can count three, but I cannot tell that this is the last wave until the fist lights afterwards. Six rats (r-crowded): −12 at a glance, the drain dashed at 0, *Calm her* still open. Glance holds.

**Somebody's Been in Her Room.** Turn 1 (mock 1): hook 5 and −5; two tiles joined by "+", then three pips; the window chip with one face and a dark figure in the glass. I read the two step names once. The landlady has no plate, so she is plainly out of the fight; she should not be on the bed. Turn 2: no mock. Turn 4 (3a): −5; the red chip with a cracked card and "1" made me look twice, red and a number, but the heart tag settles that it is not HP; the stairs at one of three; two faces at the window. Turn 5 (3b): −5; the stairs at two of three; the fist lit with three hats; no chip, so nobody else is coming. The fist needs its tooltip the first time. Glance holds on every turn shown.

**Smoke Over Tar Street.** No mock. With r-rain as its stand-in: one red room chip and the heart tag, three tiles, no fist, no one coming. The case's question ("duck the smoke, or spend the Duck on the door") needs two things the screen does not yet show: the door tile's tab saying the fire grows when it fills, and a heart tag that counts 6 once the staged spend would fill the door (item 7). Without them the expert does the swap in his head.

**Big Sal's Back Office.** Turn 1 (mock 6): fist 5 and fist 2 with a bullseye 2, −7; *Talk terms* with its tab (a door and Sal's face), so I know the talk brings him; the burst and the ledger's four pips behind it; Sal behind his desk. Drunk 5's chip, the miss stamp on the Jab and the struck key on the Duck read without words; the chip's tooltip is four lines. Turns 2 and 3 (r-big-sal): fist 5 and fist 3 with a bullseye, −8; the Goon at 4 HP with Bleeding 2 is counted in the heart tag, so he lives to act; Sal's chip is dashed at 0, so he is not hitting. The ledger at none of four beside Sal's burst. Nobody coming. On turn 4 or 5 the collectors' tell; when the room could clear, the aim preview would say that they come again, and it is not drawn.

**The Ledger Cage.** Turn 1 (r-boss): fist 3 and −3; the Ragman's chip is paper with a Debtor's face, so he brings someone and does not hit. Four beats are visible. The tab on *Read the debts* shows the Debtors leaving and the Ragman's move swapping; what he swaps to (Count It Twice, 2×7) is behind a hover, and that is the one thing I had to read to plan the fight. The Debtor is the Mugger sprite with no face: the people this run met are not on screen (item 4). From beat 2 on there is no mock; on the killing blow two pickers come at once, which only the aim preview would tell me.

**Where I had to read:** the step names on first sight; the boss's swapped move; the fist's meaning the first time; the Drunk chip. **Where the glance fails:** what a kill brings (every case with enemies), which arrival is the last wave when it comes by the same way as a trickle (the cellar), the fire's swap under a staged spend, the cast's faces. **One glyph risk:** arrive and flee are mirror images (an arrow out of a door, an arrow into one); in an 18-pixel tab (6 against r-boss) only the arrow's direction says whether someone comes or goes.

## 5. The build plan

Sizes are guesses from today's file sizes (measured: core 10,119 lines, client 19,070, content-noir 2,545 with Act 1 at 1,055, sim 5,501, wiki 5,284). "Agent" is one worker with a worktree.

### 5.1 Core rules: what changes and what it deletes

One agent, in order, each step green before the next.

- **A1. Subtract (M; about 700 lines out, 150 in).** Delete Heat (`CaseDef.heatTurn`, `EncounterState.heatTurn`, `economy.heatGrit`, `heatTurnsSoFar`, the `heat` event, rule 51's Grit), Stalling (rules 153 and 159, `economy.stallingEveryTurnFrom`, the `stalling` cause in `damage.ts`, its term in `forecast.ts` and `observe.ts`, `EncounterView.stalling`), Survive (rule 36, `SurviveGoal`, `state.survived`, `StepView.survived`), the `"all"` Defeat target, and the Scene as a rival's filler. Files: `core/src/content.ts`, `state.ts`, `events.ts`, `observe.ts`, `view.ts`, `engine/enemy-turn.ts`, `forecast.ts`, `damage.ts`, `run/difficulty.ts`; `mechanics/src/case/progress.ts`, `steps.ts`, `rival.ts`; `content-noir/src/economy.ts`; `protocol/src/text.ts`, `narrate.ts`. A codemod strips `heatTurn` and every `defeat("all")` way from the 27 cases so the build stays green; their rewrite is 5.2. Tests rewritten: `content-noir/test/forecast.test.ts`, `mechanics/test/case-track.test.ts`, `core/test/engine/enemy-turn.test.ts`, the two `order.test.ts`, `difficulty.test.ts`.
- **A2. Waves and the way through (M; about 450 lines and 300 of tests).** `WaveDef`, the case's pending waves, rules 176 to 182, the coin as its own keyed roll in `rng-keys.ts`, the room-cleared check after every hit and every flee (rules 40, 69), `{ op: "call" }`, `encounterEnded.way`, `hard.waveEarlier`, `tuning.waveOffset`. Rule 180 brings only the next wave.
- **A3. Beats (S to M; about 250 in, 200 out).** `steps` becomes `beats`; rules 27, 30, 31, 33 over the open beat; rule 35's "before or after the beat opened"; rule 37 narrowed to one named enemy beside a symbol way.
- **A4. Staging data and the observation (M; about 500 lines).** Commit the types first so the screen can be built against fixtures: `Place` (with `ways`), `Line`, `Person`, `AugiePose`, `CaseStepDef.at` and `pose`, `BeatDef.place`, `people`, `line`, `WaveDef.waits` and `via`; `EncounterView.stage` (with `waiting[].due`), `beats`, `scene`, `ifCleared`, `fightThrough`, `incoming.bySource`, `preview.placed`, `IntentView.how`, `hits`, `perHit`, `block`, `applies`, `arrives`, `nothing`, `byThen`, `adds`, `drinks`, `flees`, `advance`, `rewrite`; the events `beatOpened`, `waveIn`, `stepWorked`; `ActionDef.how`. Then fill them. The art manifest gains `people` and per-plate `occluders`.
- **A5. The bible text (S).** Rules 175 to 184 new, the 23 rewordings, the four deletions, lints 1, 2, 8 and 14 to 20, with rule 155 merged (decision 1) and lint 20 reading the largest possible row (item 20).

### 5.2 Content, case by case

Four agents after A3, each case written from encounter-v2 section 6 with its in-order or together reason as a comment. Every case loses `heatTurn` and its "Defeat all" way and gains `place`, `opening`, `people`, `waves`, `beats` with spots and poses. Every enemy action gains `how` (about 45 actions).

| Batch | Case | File | Beyond the common change |
|---|---|---|---|
| B1 | Down in the Wine Cellar | `wine-cellar.ts` | Bridget; the backup wave (3 rats, turn 4 or 5, up to 6); *Find the bottle* at 3 if decision 3 says so, with a dated comment; the executable example in `core/src/examples` and `content-noir/test/verify/cellar.test.ts` rewritten |
| B1 | Somebody's Been in Her Room | `spine.ts` | The landlady's step becomes the opening; *Who sent you* and the floorboard together; wave 2 on turn 2; the last wave the picker and the yard man |
| B1 | Smoke Over Tar Street | `cases.ts` | *The jammed door* at 3; the fire 4, then 6 by a swap on the door; the per-turn growth goes |
| B1 | Big Sal's Back Office | `cases.ts`, `elites.ts` | *Past the door* becomes *Talk terms*; Sal as wave 2 with no turn; the collectors on 5 or 6; ruling 3's numbers |
| B1 | The Ledger Cage | `spine.ts`, `boss.ts` | Four beats; the reverse shot; the pickers' wave; ruling 1's numbers |
| B2 | Night Court, Fulton Street at Dawn, the Jungle under the Viaduct | `spine.ts` | Openings for the desk sergeant and the spotting; June and Tuesday as bystanders; the Jungle's bulls as the last wave; the Nightbird whistles again (`enemies.ts`); "Out before the Ragman's lawyer" cut to four words |
| B2 | Closing Time at the Anchor, the Ashworth Study, Chalk on the Water Tower | `cases.ts` | *Defeat Haller* goes; the housekeeper and the brakeman become openings; the Butler's meter stays; the Water Tower's fence as a two-way step |
| B2 | The Gray Homburg, A Clean Pair of Hands, Ninth Street, Sorkin Writes Everything Down | `cases.ts` | Plate change (Narrows mirrored, then the warehouse); the morgue mirrored; Ninth Street to two steps; Sorkin's runner as a new enemy definition |
| B3 | Twelve Dollars, the School on Cable Street, Sorkin's Vault, the Roofs | `cases.ts`, `spine.ts`, `elites.ts` | The Survive step goes; the Peacoat at 42; Hold Forth gains Grit; *Talk Stanley out* fixed so Stanley cannot die before it (as a two-way step, "Talk Stanley out, or put him down", which lint 15 allows in an elite case); the Roofs' climb as the opening |
| B4 | The eight street cases | `street.ts` | "Ask after the new man" cut to four words; Two Drunks loses Survive; the Paddy Wagon's meter becomes its last wave; the beat cop and the yard bull as waiting figures; the drifter as a bystander. Do B4 with rulings item 18 (no run reaches the Ragman's Cart or the Paddy Wagon today), or two of its cases are rewritten for nobody |

Size: L in total (Act 1 from about 1,055 lines to about 1,700), M per batch.

### 5.3 The screen

Four agents after A4's types, against fixtures made from `final/tools/specs.mjs` (it is already shaped like the observation). Size L in total; the encounter folder and its layout are about 3,500 lines today, and most of `CaseBand`, `StepCard`, `IntentLane`, `EnemyPlate`, `PlayerPlate` is rewritten.

- **C1. Chips and plates.** The glyph set (ui-v2's 50 merged with the client's `glyphs.ts` card symbols), intent chips with three channels, riders, by-then marks, the status row under every figure, the heart tag, nameless plates. Adds the "again" glyph and the cast face on a plate (decision 6).
- **C2. The case band.** Beats, trays, tiles, tabs, ghost pips, the fist, and the two missing drawings: the two-way step and the rival meter (decision 6). Deletes the title block, "TURN n · HEAT ON n" and its boxes.
- **C3. The stage.** Augie's spots, poses and walk; bystanders and waiting figures with occluders and the idle; tells at a way in; the mirror; the 300 ms cut; the bubble and the title card; the aim preview. Deletes `ScenePlaque.tsx`.
- **C4. The table and access.** Piles as glyph and count, spend slots, undo, END TURN with nothing under it, tooltips, long-press, keyboard order, label mode, the 12-pixel floor. Deletes the Stalling chip and the sentences under END TURN.
- The acceptance suite `client/e2e/acceptance.spec.ts` is rewritten with it: S1 and S4 assert the new screen, S7 and S8 are deleted.

### 5.4 The simulated players

One agent, after the other worktree's bots run has merged (rulings: the retuning measures on its presets) and after A2 and A3. Size M (about 600 lines in `sim/src/bot.ts`, `lookahead.ts`, `turn-search.ts`, `run-policy.ts`, `metrics.ts`, `harness.ts`, `eval.ts`, and `core/src/engine/public-sample.ts`). encounter-v2 section 8 is the list: waves in the leaf, the coin as public odds before its tell, passing as a terminal win, a step that brings an enemy still counted as progress, progress over every open step, the elite's returning wave, and the new measures (cracked or passed by archetype, HP by source, the last wave's turn and why, one-turn closes, turns ending with exactly one enemy standing). The text protocol (`protocol/src/narrate.ts`) and the model players' screen summary (`players/src/screen.ts`) take the new fields (S).

### 5.5 The art

Six bystander figures, one background, one optional pose, and cuts. Each figure is full length in B's gouache, painted at Augie's height (`characters.augie.height` 0.42) and shown at about 85% (encounter-v2 2.6), transparent ground, feet on a clean baseline, faced as the case stands them, matching its bust where one exists. Manifest keys under `people`.

- `person.bridget` (the wine cellar). The Ashworths' young maid standing, cap and apron over a dark dress, hands pressed together at her chest, eyes darting to the floor; the face of `bust.bridget`.
- `person.landlady` (Somebody's Been in Her Room). A Flats landlady in her fifties standing in a doorway, faded print housedress and apron, hair in a net, a ring of keys in one fist and the other hand at her collar; suspicious and scared. No bust exists, so this sets her face; the mock's Ida Pruitt bust must not ship.
- `person.lottie` (Smoke Over Tar Street). Lottie Brandt leaning on a door frame with one hand, the other over her mouth, coughing, nightdress and cardigan streaked with soot; the face of `bust.lottie`.
- `person.june` (Night Court). June Lacey seated on a court bench, the bench part of the figure, handbag in her lap, coat collar up, looking left at the rail; the face of `bust.june`.
- `person.tuesday` (the Jungle, Coffee in the Jungle). Old Tuesday warming his hands over an oil-drum fire, the drum part of the figure, eyepatch, long greatcoat, a stub of chalk behind his ear; the face of `bust.tuesday`.
- `person.sorkin` (Sorkin Writes Everything Down). Abe Sorkin standing, sleeve garters and an eyeshade, a jeweller's loupe on a cord, one hand flat on a ledger at counter height so the plate's counter can hide his legs; the face of `bust.sorkin`.
- `bg/case/chalk_on_the_water_tower` (the key is in the manifest; the image was never made). The Kessler yards at night: a timber water tower's legs in the left third with a fresh chalk hobo mark at eye height on one leg, the lit window of a small yard office at the back centre, a chain-link fence and gate across the right third, wet cinders, and a calm band along the bottom where the figures stand. B's palette, not orange, no rain.
- `char.augie.force`, if decision 4 says yes. Augie driving his right shoulder into something at his right, coat flaring behind him, back foot braced; framed as `char.augie.boot` so it swaps in place. Used by boot steps on objects (doors, the cab, the hatch, the stairs).
- Cuts, not paintings: the desk occluder from `bg/case/big_sals_back_office`, and occluder polygons for the bed, the barrels, the court rail and Sorkin's counter. Before any plate is mirrored in a build, check it for painted lettering.

Reused with no new art: waiting figures are the existing sprites; the drifter is the Jungle Buzzard's idle; the beat cop and the gate bull are Yard Bulls; the runner and Stanley are Pickpockets; the yard man is the Mugger.

### 5.6 The tests that prove the owner's points

Each asserts what a player sees or what a call returns.

1. **A count of words on the screen.** An e2e test replays the five reference states and counts visible text tokens by ui-v2 section 6's rule: at most 30 at rest, card rules text counted and reported beside it, and no element of five or more words except a line bubble, card text, the action prompts and an open tooltip. It fails the build when someone adds a sentence to the combat screen.
2. **No turn track.** Across a whole scripted encounter, no element carries `data-turn` and no visible text matches a turn number or "HEAT". The client's view type omits `turn`, so drawing it does not compile.
3. **A bystander cannot be targeted.** In core, no legal action ever names a person or a waiting figure (the target type is `EnemyUid`; the test asserts the legal-action list across every Act 1 case's first turn). In e2e, an Attack dropped on the landlady springs back with no HP change and no ring, and hovering her shows her name and "Not in the fight".
4. **A case passed by fighting.** An attack-only line on Somebody's Been in Her Room ends with `encounterEnded.way === "passed"` and the same heal, gold, card and flags as cracking it. The same line in Big Sal's office with the ledger unread brings the collectors back and does not close. Lint 1's Tier 0 check: an attack-only bot passes every ordinary case with enemies.
5. **Waves do not cascade.** Killing the first picker on turn 1 brings only wave 2, and the last wave still comes on its own coin turn (the break `model-rules` had). The coin's result is absent from the observation until its tell shows.
6. **The board is never empty while a case with enemies is open.** The sim asserts no enemy turn starts with no enemy on the board in such a case.
7. **The screen tells the truth.** For each reference state, ending the turn costs exactly the heart tag's HP, and each hit deals its chip's number.

### 5.7 What can be built in parallel, after what

1. **Now, in parallel:** the art (5.5), which needs only keys and sentences; drawing and merging the glyph set; mocks of the four missing drawings (decision 6); the bible text draft (A5); the maintainer's rulings on section 6.
2. **Then, one agent, serial:** A1, A2, A3, then A4's types. Nothing else touches core in this window.
3. **After A4's types:** C1 to C4 in parallel against fixtures. **After A3:** B1 to B4 in parallel (B1 first if only one agent is free, because the executable example and the five proof cases are what the measurements use). The wiki (Heat and Stalling pages out; Waves, Passing by fighting, Beats, Bystanders in; the cellar example) follows B1.
4. **After the other worktree's bots run has merged, and A and B1:** the simulated players (5.4).
5. **Then measure, before any tuning:** the share of expert turns ending with exactly one enemy standing (decision 8's gate), one-turn closes, HP by source, cracked against passed by archetype, and rulings item 11's comparison of the together beat against holding symbols for elite and boss fights. Then the retuning in `act1-rulings.md` starts from tough C.

## 6. Open decisions for the maintainer

Only what the maintainer has to settle, smallest first: each touches more of the build than the one before. Everything else in the two documents' open lists is accepted at the end.

1. **Rule 155's wording.** encounter-v2's rewording drops "does nothing now"; ui-v2 draws it. *Recommend* one sentence that keeps both: an intent shows its action as glyph and number, an arrival shows who and how many, and an action that would do nothing now shows its glyph dashed with 0.
2. **How bystanders and waiting figures look.** Three answers stand for Sal, two for the landlady. *Recommend* the landlady in the doorway at the left edge (she let him in; it keeps her off the fight line and out of the bed), waiting figures darkened with a rim that lights when their tell shows, as ui-v2 D12 has it, and Sal standing behind the desk, because the sprite stands. encounter-v2 6.4's "lit, seated" is corrected.
3. **The cellar's bottle at 3.** It is the owner's own example and number. *Recommend* 3 on the measured reason, put to the owner with the two numbers (2: median 2 turns, 11% one-turn closes; 3: median 3, 4%), and marked in the code with a dated comment once he answers.
4. **A ninth Augie pose.** Without it, every boot step on an object shows a punch. *Recommend* painting `char.augie.force` (one image) and authoring boot steps on objects with it; the jab stays for steps on a person.
5. **The fist.** *Recommend* drawing it only once the last wave is in, lit with its hats, and dropping the dim state. The lit fist is something to act on ("these are the last; beat them and you're through"); the dim one says on every turn that more are coming, which is the explicitness the owner waved off. The aim preview carries the rule at the moment it matters, and the lit fist's pulse teaches the way through when it opens.
6. **Four drawings the screen lacks.** The aim preview with an "again" glyph, the two-way step, the rival meter, and the cast's faces. *Recommend* one design pass before C1 and C2 start: the two-way step as one tile split by the band's slanted "or" rule (the burst and face on one side, symbols on the other); the rival's boxes at the band's end with the result's glyph; a cast enemy's bust as a small disc at the left of its plate (a picture, not a name, so D8 stands); "again" as the arrive glyph with a small loop.
7. **Lint 14 against 1.4's "Sometimes no new enemies arrive".** *Recommend* writing the exception into the lint (a case may have no later wave when its own mechanism is its pressure and its one-turn closes stay under 5%) and using it in no Act 1 case until the tiers are measured, so the owner's mechanism exists for Acts 2 and 3 without reopening Act 1's length.
8. **Rule 180's pull at once, behind a gate.** It is the model's central new rule and no probe modelled it (encounter-v2 1.1). *Recommend* building it as written and taking encounter-v2 decision 3's fallback (the cleared room's wave comes at the end of the enemy turn) only if more than a quarter of the expert's turns end with exactly one enemy standing.

**Accepted as recommended, no objection found:** encounter-v2's decisions 1 (the coin), 2 (the returning last wave), 5 (two tiers, for the retuning), 6 (rule 37 narrowed), 7 (background changes, with the Gray Homburg's quay mirrored), 8 (the Water Tower plate), 9 (the desk cut), 10 (Two Drunks loses its outlast), 11 (Dips' turn-3 Rewrite), 12 (meters only from enemies) and 13 (Ward Boss's count, drawn on its icon in the run bar's relic shelf); ui-v2's 1 (open step names), 3 (the Drunk chip shows next turn's chances, with rule 168 kept so only the turn-start draw is rolled), 4 (the six figures), 5 (the client's card symbols) and 6 (the 12-pixel floor). The mock fixes (items 16, 17, 21, 22) need no ruling and go into the fixtures when C starts.
