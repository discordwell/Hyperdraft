# What a player must have from the chrome, and where they get it now

Every fact the story (the bible, `yard/games/four-dollars/bible/story.ts`, and `story-v3/STORY.md`) and the game need a player to have from this section's strings, and for each where a player now gets it: a line by its key in `chrome.words.json`, or a picture. Keys are written short: `client/` is `yard/packages/client/src/`.

## The story's facts

| Fact | Where a player gets it now |
|---|---|
| The game is Her Mark. | The browser tab, `yard/packages/client/index.html:6` «Her Mark»; the title screen is the seams'. |
| It is Harrow, in 1931. | The title screen (seams); `wiki.tagline`. |
| You play Augie Sloane, a private detective. | The door's glass, `client/run/hub/Office.tsx:337`, `:338` «A. SLOANE · INQUIRIES»; `wiki.people[augie].line`. |
| Augie was a policeman and is not one now. | Panel 4's blue cuff and Ida's «a policeman» (seams); the door's glass «A. SLOANE · INQUIRIES»; Tuesday's card, «The boys won't want a cop in the jungle. Come anyhow.» (act1), and the step «Not a bull» (`content.cases[the_jungle_under_the_viaduct]...steps[not_a_bull].name`) under his «They can tell a cop by his shoes, Sloane.» |
| Augie's office is his home, over the shoe repair in the Flats. One name, the office, for the place. | The boot sign over the office on the map and in the office window, and the cot he sleeps on; the sign's tooltip «The office» (`client/run/hub/CityMap.tsx:273:2`, `client/run/hub/Close.tsx:204:2`). «Home, over the shoe repair.» is cut (round 3). |
| Ida's paper lies on Augie's desk. | The blotter's tooltip, `client/run/hub/Office.tsx:358` «Ida's paper», and the paper painted on the blotter. |
| Ida is the client, and Dot is her daughter. | The intro panels (seams); `wiki.people[ida].line`. |
| Harrow has five districts: the Flats, the Narrows, Lantern Row, the Cut and Crown Hill. | The map's names, `noirCity.districts[*].name`, once a profile and under the pointer after. |
| The county morgue is in the Narrows. | The map's sign `noirCity.buildings[morgue].name` «The Morgue»; it stood in the Narrows' cut tag before. |
| Sorkin's pawnshop is in the Flats, and Abe Sorkin keeps its counter. | The map's sign `noirCity.buildings[pawnshop].name` «The Pawnshop»; the landlady's lead card names Abe Sorkin (act1, first-run.new.md 20); the shop's label `client/run/Fence.tsx:37` «Abe Sorkin» under his portrait. |
| Rosa Quill keeps the Gilded Bell, a speakeasy on Lantern Row. | The sign `noirCity.buildings[gilded_bell].name`; the shop's label `client/run/Fence.tsx:37:2` «Rosa Quill» under her portrait; Act 2's cases (act2). |
| It is Prohibition. | Card names (Bathtub Gin, Needle Beer, Sacramental Wine); the plates «the dry squad dick» and «the dry agent», at a raid. |
| Railroad police guard the yards and chase the men in the jungle. | The plates «Yard Bull», «the yard bull» and «the gate bull», each portrait with a railroad badge and lantern; the step «Out past the bulls». |
| Hale is the mayor. | `content.people[hale].name` «Mayor Hale»; his billboard («MAYOR HALE», chrome.pictures.md). |
| Benny Lusk is a police sergeant who brings Augie an envelope. | `content.people[benny].name` «Benny Lusk»; his uniform and Act 2's lead «Benny's Envelope» (act2). Assumed: act2 keeps «Benny Lusk wants to buy me a drink» or a line like it, so the name is met there first. |
| Men dig the Cut as miners. | The plate «Miner»; `content.people[old_sandhog].name` «The old miner», `[trapped_sandhog]` «The trapped miner». |
| The company hires gunmen. | The plate «Torpedo» (`content.enemies[torpedo].name`), his gun and his «SPECIAL POLICE» armband; Act 2's «special police» line (act2). |
| The drowned man at the morgue is Whistling Joe Mercer. | The Casebook, `content.flags[joe_named].meaning`. His chalked palms are Act 3's step «His chalked palms» (act3) and the card Chalked Palm. |
| The little black book is Dot's, and only Dot's. | The relic once called Little Black Book is now `content.relics[little_black_book].name` «Address Book», so no relic claims her book. |

## The game's facts

| Fact | Where a player gets it now |
|---|---|
| A death ends the run. | Room 9 and the summary after a loss (act3, seams); `wiki.differ.standard[4]` «Die and the run is over.» The heart's «At 0 the run is over.» is cut: the cold read would not miss it. |
| What Hard changes. | `client/run/NewRun.tsx:66:2`; the question-mark link to the wiki's page. |
| Runs are recorded without a name, and that can be turned off. | `yard/packages/protocol/src/runlog/words.ts:11` on a profile's first run; `:14` in Settings. |
| Filling the steps closes the case. | `client/run/hub/Margin.tsx:44` and the tutorial's `client/run/teach/guided.ts:64` «Fill the steps to close the case.»; `guided.ts:73`. |
| A spent card's symbols fill the lit step. | The first fight's demonstration (picture), once a profile; the tutorial's guided spend (beats 4 and 9); `client/shared/theme/symbols.ts:475` under the spend slots. |
| A card can be spent instead of played. | `client/run/hub/Margin.tsx:45`; `guided.ts:67`. |
| More enemies come in on set turns. | The figure in the doorway with its turn count; `client/run/hub/Margin.tsx:46`; `client/shared/theme/symbols.ts:231`. |
| The map is how you go out. | `client/run/hub/Margin.tsx:32`. |
| Each pin is a lead, and you follow one a day. | `client/run/hub/Margin.tsx:34`; `client/run/hub/CityMap.tsx:146:2`. |
| Leads ringed in red are harder and pay a relic. | `client/run/hub/Margin.tsx:36`; the red ring; `client/run/LeadCard.tsx:213`, `:213:2`. |
| A rival's track costs you if it fills first. | The runner's red track (picture); `client/run/hub/Margin.tsx:47`; under the pointer it is «The red track» (`client/shared/theme/symbols.ts:390`), and an Advance «Fills «n» more of the red track» (`client/encounter/chips.ts:208:2`). |
| A day off is rest, study or the shop. | `client/run/hub/Margin.tsx:39`; `noirWords.dayOffName.*`. |
| When a day off is not allowed, and how many are left. | The padlock's reasons `new:office:padlock-no-lead`, `new:office:padlock-yesterday`; `client/run/hub/dayoff.tsx:26`, `:27`, `:231`. |
| A lead goes cold after its last day. | The red last dot and curled corner; `client/run/hub/Margin.tsx:35`; `client/shared/theme/symbols.ts:509`. |
| The optional step is optional and pays. | The dotted frame with its pay; `client/run/hub/Margin.tsx:48`; `client/encounter/band.ts:242:3`. |
| Two pins can lead to the same case, and only one can be followed. | The red string; `client/run/hub/Margin.tsx:38`; `client/run/LeadCard.tsx:227:2`; `client/run/account.ts:94` for the one left. |
| A soured lead is harder and pays no card. | `client/run/hub/Margin.tsx:37`; `client/run/LeadCard.tsx:229:2`. |
| With no lead open you can still go out to a street case. | `client/run/hub/Margin.tsx:33`; the door's GO OUT. |
| A card costs energy, shown in its corner. | `client/encounter/LeftColumn.tsx:47:2`; `guided.ts:66`. |
| What each status does, and that Shaken cuts a third. | `client/shared/theme/symbols.ts:153` to `:185`, with `:168` corrected. |
| What Drunk does, and that at 10 no Drink card can be played. | `client/shared/theme/symbols.ts:193`, `:222`; `wiki.differ.different[9].text`. |
| Cards side by side that share a symbol are Paired. | `client/shared/theme/symbols.ts:491`; `guided.ts:69`. |
| A wild counts as any symbol; a Hunch and a bad hand give wilds. | `client/shared/theme/symbols.ts:572:3`; `client/encounter/SpendClip.tsx:318:2` (Hunch), `:333`, `:333:2` («Bad hand +1 wild», what was once the Floor); the wiki's «Five symbols, and wilds» and «A bad hand». |
| What a scry does. | The scry panel's line under SCRY, «The top of your draw pile. Drag to order: 1 is drawn next.» (`client/encounter/ScryPanel.tsx:36`), the first time a card scries; `wiki.differ.different[8].text`. |
| What you learn is written in the Casebook and changes later cases. | `client/shared/theme/symbols.ts:406`, `:557`; `client/run/drawers/Drawers.tsx:98`. |
| Beating everyone closes a case but pays nothing extra. | `client/shared/theme/symbols.ts:383`, `:384` («Beat everyone»); `client/encounter/band.ts:270:2`; the reward says CASE CLOSED either way (`client/run/Reward.tsx:32`). |
| A relic works for the rest of the run. | `client/run/Reward.tsx:84:2`; `client/run/Fence.tsx:195:4`. |
| The shop removes one card a visit. | `client/run/Fence.tsx:226:2`, `:228:2`. |
| Day 12 is the act's last case. | `client/shared/ui/RunBar.tsx:66:2`, once; the calendar's twelfth square «The boss» (`client/run/Calendar.tsx:83`). |
| What window, Both, Grit and Hunch mean on a card. | The keyword's press on a card (the glossary, in no section) and the symbols' tooltips; VOICE's table asks each to have an icon and a meaning before a card uses it. In the fight: the seen cards are titled «Window» (`client/shared/theme/symbols.ts:459`, `:460`); a Both card in a spend slot says what Both did (`client/encounter/SpendClip.tsx:292:2`); a Hunch says what earned it (`:318:2`); the Floor says what it gives (`:329:2`, `:333:2`). |

## The cold read's telling, and where it went wrong

Reader r1 (`../cold2/chrome.r1.md`) told it as: Augie Sloane, an ex-cop turned private eye in Harrow in 1931, plays one small fight a day for twelve days to close a case, spending the days on a map of leads, in the office or on a day off; a card is played for its text or set aside to fill a row of symbol steps; the story is the hunt for Dot, which this section barely touches. That is right, but for one thing: each fight is a case of its own, and the act is twelve days of them. The words that said it were spread thin (the calendar's and the map's copies of «Day 12 is the act's last case.»); now the run bar's day says it once, the reward says CASE CLOSED after every fight, and the first fight's note says «Fill the steps to close the case.» It is not the chrome's to tell the story.

Reader r2 (`../cold2/chrome.r2.md`) told it as: the game's interface and rules text as a first-time player meets it; the player picks a run, follows leads on a map from an office, closes each case by filling its steps with symbols from a hand of cards, takes a reward, and works through twelve days an act toward a boss. That is right. Where it went wrong was in the words, not the telling: case, fight, encounter and room seemed four names for one thing; the window had two meanings; scry, the Floor, ghost, interest and rival were never said; and the wiki named another game's terms. Now the wiki says once that every fight is a case and then says case; the room is the place, which acts and is cleared; the window has the rules' one meaning in the tooltip and the wiki; the scry panel says what it holds; the Floor is «a bad hand» on screen; ghost and rival were values the read-through printed by name (a count, and the red track's own name); the interest says what it does; the other game's names are cut. «Encounter» is left only in card and relic text, which is in no section.

The reader answered «no one would say it» for every label, button, card and relic name, plate, step name and line of card text, as its own note says the test makes it. Those stand: they are the game's own words, which belong to nobody (VOICE rule 7), and card and relic text is rules text, in no section. The step and plate names it quoted from Act 1's fights (Sorkin's tickets, The runner reaches the Ragman, Ragpicker, The Runner) are act1's rows, and ACT ONE is the seams'. The strings it read in Part 2's [Not shown] lists (the hazed teasers, the case card, «No music or ambience files yet.») were already cut; the lists now say [Cut].

## The cold read's unknown terms, and where each is shown now

| Term | Shown now by |
|---|---|
| lead, case, step, spend, symbols | The first fight's demonstration and its notes (Margin.tsx:44, :45), the map's notes (:34); the spend slot's label SPEND |
| relic | The red-ringed pin's pay, drawn; the reward's «A relic works for the rest of the run.» |
| Casebook, notebook, case file | The case file is now «Today's leads» (Office.tsx:299); the Casebook's tooltip says what it holds (RunBar.tsx:115:3); the notebook holds what people said |
| wild, Hunch, the Floor | The wild's tooltip «Counts as any one symbol.»; the spend's Hunch says what earned the wild (SpendClip.tsx:318:2); the Floor is gone from the screen: «Bad hand +1 wild» and «No wild for a bad hand» (:329, :333), BAD HAND +1 WILD, the log's «Bad hand: 1 wild.» |
| window | Titled «Window» on the seen cards (symbols.ts:459, :460), with one meaning in its tooltip and the wiki: the cards on top of your draw pile that you have seen, drawn left to right (symbols.ts:461; `wiki.differ.different[8].text`) |
| scry, scries | The scry panel's line (ScryPanel.tsx:36); «scries» is gone (:217:2), and the panel's reset says «in the order it was shown» (:170:2); the wiki says what scrying is |
| ghost, rival | Values, not words: the read-through printed their names. The step's line now reads «Ending your turn now fills 2 more.» (band.ts:181:2, :242:4); the red track's title is its own name, «The runner reaches the Ragman: 2 of 5» (symbols.ts:391) |
| interest | Said by what it does: «In 5 turns the Ragman starts gaining 2 Grit every turn.» (chips.ts:247), under the loft's title «Interest due in 5» |
| free, cap (Drunk) | Numbers, not words: «At 2 or under it does nothing.», «At 10 you can't play a Drink card.» (PlayerPlate.tsx:39, :43, :93:3) |
| Scene, beat | Gone from the wiki: the room acts (`wiki.differ.different[7].text`); steps open in order (`[2]`) |
| spend limit, encounter, Hesitate | Card and relic text, in no section: for the editor (the screen's words are spend slot and case; Hesitate is the intent «Hesitates», «Does nothing this turn.») |
| Both | Said by what it did, on the spend slot (SpendClip.tsx:292:2) |
| rival, boxes | Gone: «the red track» (symbols.ts:390; chips.ts:208:2; narrate.ts:406, :409; cues.ts:78) |
| staged, spends (a noun) | Gone: «spend slot» (store.ts:203 to :213, :993, :1079; SpendClip.tsx:154, :189:2, :191:2; band.ts:181:2, :242:4; symbols.ts:583) |
| pip | Gone: «dot» (symbols.ts:574:3, :575:3) |
| Pocket | Gone: no card carries it, so the wiki no longer names it (`wiki.differ.standard[3]`) |
| Paired, Exposed, Shaken, Grit, Drunk, Block, Junk, Habit, Exhaust, scry, Hesitate | Each status's and intent's tooltip; the card word's press (the glossary, in no section); the tutorial for Paired, Block, Shaken and Drunk |
| goes cold, goes sour | The map's notes (Margin.tsx:35, :37), each on the pin it names |
| Debtor | The plate, on a stranger's face; the screen 109 note in the read-through was a description, not a string |
| Rosa Quill, Benny Lusk, Mayor Hale, Whistling Joe Mercer | Each in the act that shows the person first (act2, act3); the Casebook's line on Joe only once its flag is set |
| Iron Liver, Open Tab | Relics: their names in card stamps show only to a player who owns them |

## Lost: what nothing carries any more

- **«A death starts the whole run again.» before the first run.** first-run.new.md 2 cut it. A player learns it under the heart's pointer or from the first death. The story and the game read without it: it is a roguelike, and Room 9 tells it after a death.
- **The Cut as «a hole in the ground with the city's money in it».** The hazed teaser is cut. Act 2's cases show the dig and who pays for it, so the story reads without it, and the line was a plant (VOICE rule 6).
- **Lantern Row's speakeasies, in words.** The tag «Every barbershop pours» is cut. The Gilded Bell's sign and Act 2's cases show them; the story reads.
- **Crown Hill as «Uptown», where the rich live.** The second name is cut. The plate's fences and gas lamps and the Ashworths' house (act1) show it; the story reads.
- **The fence as a trade.** The shop is SHOP on its button and the Pawnshop or the Gilded Bell on the map, so no screen calls Sorkin or Rosa a fence; the Fulton Street kid says «every fence in town» of the Ragman's book. Nothing in the story turns on it; it reads.
- **The doctor's name on the morgue.** «Doc's» is now «The Morgue», and the Casebook says «the morgue» for «Doc Hennessy's morgue». Doc is met in his own cases (act2, act3); it reads.
- **The Nightbird's trade, and that Mack is her pimp.** Back on their plates (the maintainer's ruling, 2026-12-09): the names say it to a reader who knows the words, and their moves and portraits say what each does in the fight to one who does not.
- **The envelope in Benny's name.** «The envelope's sergeant» is now «Benny Lusk». Act 2's lead «Benny's Envelope» carries the envelope; it reads.
- **«At 0 the run is over.» and «Spent at the shop.» under the heart and the coin.** Cut in round 2: the cold read would not miss the first, and nobody says the second. Room 9, the summary and the wiki carry the first; the shop's prices carry the second.
- **«Choose where this card goes.»** Cut in round 2: the banner over every choice says it in full.
- **«Home, over the shoe repair.»** Cut in round 3: the reader would not miss it. The boot sign over the door and the cot in the office show it; the walk home is a picture.
- **What a run's record holds, in words.** Round 3 cut the list (the cards, the choices, the times, the screen's size, a random number in this browser) from under the RECORD RUNS switch. The notice still says the record has no name, what it is for, and what off means; the list can go on a wiki page if the owner wants it shown.
- **The wiki's map to another game's names** («Grit is Strength», «Habits (Powers)», «Junk is a Curse», «There is no branching path»). Cut in round 3. Each status and card word has its own tooltip and rule; nothing a player needs went with them.
- **The count of runs played on the title.** Cut in round 3; nothing is decided by it.
