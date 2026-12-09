# What a player must have from the chrome, and where they get it now

Every fact the story (the bible, `yard/games/four-dollars/bible/story.ts`, and `story-v3/STORY.md`) and the game need a player to have from this section's strings, and for each where a player now gets it: a line by its key in `chrome.words.json`, or a picture. Keys are written short: `client/` is `yard/packages/client/src/`.

## The story's facts

| Fact | Where a player gets it now |
|---|---|
| The game is Her Mark. | The browser tab, `yard/packages/client/index.html:6` «Her Mark»; the title screen is the seams'. |
| It is Harrow, in 1931. | The title screen (seams); `wiki.tagline`. |
| You play Augie Sloane, a private detective. | The door's glass, `client/run/hub/Office.tsx:337`, `:338` «A. SLOANE · INQUIRIES»; `wiki.people[augie].line`. |
| Augie was a policeman and is not one now. | The step «Not a cop anymore» (`content.cases[the_jungle_under_the_viaduct]...steps[not_a_bull].name`); panel 4's blue cuff and Ida's «a policeman» (seams). |
| Augie's office is his home, over the shoe repair in the Flats. | `client/run/hub/CityMap.tsx:273:3` and `client/run/hub/Close.tsx:204:3` «Home, over the shoe repair.»; the boot sign on the map and in the office window. |
| Ida's paper lies on Augie's desk. | The blotter's tooltip, `client/run/hub/Office.tsx:358` «Ida's paper», and the paper painted on the blotter. |
| Ida is the client, and Dot is her daughter. | The intro panels (seams); `wiki.people[ida].line`. |
| Harrow has five districts: the Flats, the Narrows, Lantern Row, the Cut and Crown Hill. | The map's names, `noirCity.districts[*].name`, once a profile and under the pointer after. |
| The county morgue is in the Narrows. | The map's sign `noirCity.buildings[morgue].name` «The Morgue»; it stood in the Narrows' cut tag before. |
| Sorkin's pawnshop is in the Flats, and Abe Sorkin keeps its counter. | The map's sign `noirCity.buildings[pawnshop].name` «The Pawnshop»; the landlady's lead card names Abe Sorkin (act1, first-run.new.md 20); the shop's label `client/run/Fence.tsx:37` «Abe Sorkin» under his portrait. |
| Rosa Quill keeps the Gilded Bell, a speakeasy on Lantern Row. | The sign `noirCity.buildings[gilded_bell].name`; the shop's label `client/run/Fence.tsx:37:2` «Rosa Quill» under her portrait; Act 2's cases (act2). |
| It is Prohibition. | Card names (Bathtub Gin, Needle Beer, Sacramental Wine); the plates «the Prohibition detective» and «the Prohibition agent». |
| Railroad police guard the yards and chase the men in the jungle. | The plates «Railroad Cop» and «the railroad cop», the step «Out past the railroad cops». |
| Hale is the mayor. | `content.people[hale].name` «Mayor Hale»; his billboard («MAYOR HALE», chrome.pictures.md). |
| Benny Lusk is a police sergeant who brings Augie an envelope. | `content.people[benny].name` «Benny Lusk»; his uniform and Act 2's lead «Benny's Envelope» (act2). Assumed: act2 keeps «Benny Lusk wants to buy me a drink» or a line like it, so the name is met there first. |
| Men dig the Cut as miners. | The plate «Miner»; `content.people[old_sandhog].name` «The old miner», `[trapped_sandhog]` «The trapped miner». |
| The company hires gunmen. | The plate «Hired Gun» (`content.enemies[torpedo].name`); Act 2's «special police» line (act2). |
| The drowned man at the morgue is Whistling Joe Mercer. | The Casebook, `content.flags[joe_named].meaning`. His chalked palms are Act 3's step «His chalked palms» (act3) and the card Chalked Palm. |
| The little black book is Dot's, and only Dot's. | The relic once called Little Black Book is now `content.relics[little_black_book].name` «Address Book», so no relic claims her book. |

## The game's facts

| Fact | Where a player gets it now |
|---|---|
| A death ends the run. | The heart's tooltip, `client/shared/ui/RunBar.tsx:104:2` «At 0 the run is over.»; Room 9 after a loss (act3). |
| What Hard changes. | `client/run/NewRun.tsx:66:2`; the question-mark link to the wiki's page. |
| Runs are recorded without a name, and that can be turned off. | `yard/packages/protocol/src/runlog/words.ts:11` on a profile's first run; `:14` in Settings. |
| Cards you spend fill the lit step with their symbols. | The first fight's demonstration (picture); `client/run/hub/Margin.tsx:44`; the tutorial, `client/run/teach/guided.ts:64`. |
| A card can be spent instead of played. | `client/run/hub/Margin.tsx:45`; `guided.ts:67`. |
| More enemies come in on set turns. | The figure in the doorway with its turn count; `client/run/hub/Margin.tsx:46`; `client/shared/theme/symbols.ts:231`. |
| The map is how you go out. | `client/run/hub/Margin.tsx:32`. |
| Each pin is a lead, and you follow one a day. | `client/run/hub/Margin.tsx:34`; `client/run/hub/CityMap.tsx:146:2`. |
| Leads ringed in red are harder and pay a relic. | `client/run/hub/Margin.tsx:36`; the red ring; `client/run/LeadCard.tsx:213`, `:213:2`. |
| A rival's track costs you if it fills first. | The runner's red track (picture); `client/run/hub/Margin.tsx:47`. |
| A day off is rest, study or the shop. | `client/run/hub/Margin.tsx:39`; `noirWords.dayOffName.*`. |
| When a day off is not allowed, and how many are left. | The padlock's reasons `new:office:padlock-no-lead`, `new:office:padlock-yesterday`; `client/run/hub/dayoff.tsx:26`, `:27`, `:231`. |
| A lead goes cold after its last day. | The red last dot and curled corner; `client/run/hub/Margin.tsx:35`; `client/shared/theme/symbols.ts:509`. |
| The optional step is optional and pays. | The dotted frame with its pay; `client/run/hub/Margin.tsx:48`; `client/encounter/band.ts:242:3`. |
| Two pins can lead to the same case. | The red string; `client/run/hub/Margin.tsx:38`; `client/run/LeadCard.tsx:227:2`. |
| A soured lead is harder and pays no card. | `client/run/hub/Margin.tsx:37`; `client/run/LeadCard.tsx:229:2`. |
| With no lead open you can still go out to a street case. | `client/run/hub/Margin.tsx:33`; the door's GO OUT. |
| A card costs energy, shown in its corner. | `client/encounter/LeftColumn.tsx:47:2`; `guided.ts:66`. |
| What each status does, and that Shaken cuts a third. | `client/shared/theme/symbols.ts:153` to `:185`, with `:168` corrected. |
| What Drunk does, and that at 10 no Drink card can be played. | `client/shared/theme/symbols.ts:193`, `:222`; `wiki.differ.different[9].text`. |
| Cards side by side that share a symbol are Paired. | `client/shared/theme/symbols.ts:491`; `guided.ts:69`. |
| A wild counts as any symbol; a Hunch and the Floor give wilds. | `client/shared/theme/symbols.ts:572:3`; `client/encounter/SpendClip.tsx:318:2`, `:333:2`; the wiki. |
| What you learn is written in the Casebook and changes later cases. | `client/shared/theme/symbols.ts:406`, `:557`; `client/run/drawers/Drawers.tsx:98`. |
| Beating everyone closes a case but pays nothing extra. | `client/shared/theme/symbols.ts:384`; `client/encounter/band.ts:270:2`. |
| A relic works for the rest of the run. | `client/run/Reward.tsx:84:2`; `client/run/Fence.tsx:195:4`. |
| The shop removes one card a visit. | `client/run/Fence.tsx:226:2`, `:228:2`. |
| Day 12 is the act's last case. | `client/shared/ui/RunBar.tsx:66:2`; `client/run/Calendar.tsx:83:2`; `client/run/hub/CityMap.tsx:146:2`. |
| What window, Both, Grit and Hunch mean on a card. | The keyword's press on a card (the glossary, in no section) and the symbols' tooltips; VOICE's table asks each to have an icon and a meaning before a card uses it. |

## Lost: what nothing carries any more

- **«A death starts the whole run again.» before the first run.** first-run.new.md 2 cut it. A player learns it under the heart's pointer or from the first death. The story and the game read without it: it is a roguelike, and Room 9 tells it after a death.
- **The Cut as «a hole in the ground with the city's money in it».** The hazed teaser is cut. Act 2's cases show the dig and who pays for it, so the story reads without it, and the line was a plant (VOICE rule 6).
- **Lantern Row's speakeasies, in words.** The tag «Every barbershop pours» is cut. The Gilded Bell's sign and Act 2's cases show them; the story reads.
- **Crown Hill as «Uptown», where the rich live.** The second name is cut. The plate's fences and gas lamps and the Ashworths' house (act1) show it; the story reads.
- **The fence as a trade.** «The Fence» is now the shop, so the slang that Sorkin and Rosa buy stolen goods is gone. Sorkin is a pawnbroker in his own scenes, and nothing in the story turns on it; it reads.
- **The doctor's name on the morgue.** «Doc's» is now «The Morgue», and the Casebook says «the morgue» for «Doc Hennessy's morgue». Doc is met in his own cases (act2, act3); it reads.
- **The Nightbird's trade, and that Mack is her pimp.** «Decoy» and «Razor Man» say what each does in the fight. Night Court's own lines (act1) carry who they are if the case needs it; nothing later turns on it.
- **The envelope in Benny's name.** «The envelope's sergeant» is now «Benny Lusk». Act 2's lead «Benny's Envelope» carries the envelope; it reads.
