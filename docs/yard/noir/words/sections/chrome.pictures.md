# What the pictures and the interface must now carry: the chrome

One line each, for the art list and the client's builders, in the order a player meets them. `chrome.words.json` has each string's reason.

## Pictures

- The run bar: the day, the heart and the coin as symbols and numbers, with no act and no HARD (first-run.new.md 11).
- The walk home: the shoe repair's iron boot is the office's sign, with no word OFFICE on it.
- The office: each thing's name (THE MAP, GO OUT, CALENDAR, REST, STUDY, DECK, NOTEBOOK, TODAY'S LEADS) only under the pointer; no plaques. The folder on the desk is named for what it holds, today's leads, so it is never confused with the Casebook, the notebook or the card Case File.
- The office calendar: the day's number over a strip of twelve squares, today's marked; the strip replaces the printed «OF 12». The twelfth square reads The boss under the pointer, with no line under it.
- The cot and the desk lamp, and the day off's places in Acts 2 and 3 (the morgue's cot, the library, the Gilded Bell): a small padlock where the word CLOSED stood, its reason under the pointer.
- Ida's paper on the blotter: its tooltip is «Ida's paper»; the paper itself is a folded carbon copy, as the intro paints it.
- The map's closed districts: haze alone says shut; no teaser under the pointer.
- A district's page: its painted plate alone under the name; no tag line and no second name (no «UPTOWN», «MERCHANT'S DISTRICT», «THE DOCKS»).
- The map's building signs under the pointer: «The Pawnshop» (Sorkin's) and «The Morgue» (Doc's); the morgue's sign or its picture should read as a morgue at a glance (a county seal, a hearse at the door).
- Study: no STUDY heading and no LOOKING label; DAY TAKEN shows once the first upgrade spends the day.
- The shop: the keeper's portrait behind the counter says who runs it, and the map keeps each act's shop under its own sign (the Pawnshop, the Gilded Bell), never "the Fence"; the removal button reads REMOVE A CARD for both keepers.
- Name plates keep their period names and their art (the maintainer's ruling, 2026-12-09); each portrait shows what the name means, so no line has to: Jungle Buzzard with his bottle, Mack with his razor, Yard Bull with a railroad badge and lantern, the Nightbird under a street lamp, whistling, Torpedo with a gun, the dry squad dick and the dry agent with a badge at a raid. Miner, with a lamp on his cap, keeps the plain name: a sandhog digs tunnels, not coal.
- Mayor Hale's name is painted first on Act 2's opening poster, «RE-ELECT MAYOR HALE» (the seams'), before his plate reads Mayor Hale. Intro panel 1's billboard keeps his face and no name, since VOICE.md keeps Hale's name for Act 2 (editor F13).
- Card art for Jimmy: a crowbar, not a man; for Sneaky Pete: a cheap bottle in a paper bag, not a man.
- Relic art: Telephone Slug, a slug (a blank coin) beside a pay telephone, not a bullet; Address Book, a tabbed address book that does not look like Dot's little black book; Sleeve Holdout, the rig up a coat sleeve holding a card; Open Tab, a bar tab on a spike; Head Start, a case file already half filled in.
- The first fight, once a profile: the demonstration (first-run.new.md 11: a pale card slides onto the lit step, its symbols light the step's, and the card is spent) now carries what the first note no longer says, that a spent card's symbols fill the step. The note beside the step says only «Fill the steps to close the case.»
- The rival's track is drawn red in every case, with its runner's face on it: the tooltips and the log now call it the red track (no «rival», no «boxes»).
- The step's dots: each symbol a step needs is a dot on the tile, filled as it is placed; the tooltip calls them dots.
- The draw pile's seen cards: the row of cards seen on top is labelled Window under the pointer, so card text that says window («If your window holds 2 or more cards») is understood. The tooltip and the wiki now give it one meaning, the rules' (rule 85): the cards on top of your draw pile that you have seen, drawn left to right.
- The scry panel: its line under SCRY says what it holds («The top of your draw pile.»), so the first scry shows what the word means.
- The map's office sign and the close's «To the office»: the tooltip is «The office» alone; the boot sign over the door and the cot in the office show that he lives there.
- The tutorial's end: CASE CLOSED, as on the reward screen, with NEW RUN and TITLE.

## The interface

- Margin.tsx's rule of at most 8 words a note goes: first-run.new.md's notes run to 11 words, and WORDS.md rule 6 budgets the screen, never the sentence.
- The padlock's two reasons are new strings (`new:office:padlock-no-lead`, `new:office:padlock-yesterday`), in place of core/src/observe.ts's «No day off until you have followed a lead this act» and «No day off two days running».
- The game's word table (content-noir/src/words.ts) now says «day off», «Shop», «shop», «leave the shop» and «go out», so the card text it renders changes too: Late Hours reads «You may take 1 fewer day off in each act.»
- The wiki's glossary (rules and glossary, in no section) follows the renames: `wiki.terms[off-duty]`, `[fence]`, `[rest]`, `[study]` and `[day]` still say «off duty» and «the Fence».
- Every place that prints «the board» for the open leads now says «the map», which is where the leads are shown.
- The Shaken tooltip now says «a third less», which is what core deals (engine/damage.ts, 6667 bps); the old «25% less» was wrong.
- The keyword tooltip on a card drops «RULE n»; the run bar's tuning tooltip drops «Build {commit}»; Settings' looks drop their letters A and B; Credits drop the music heading until music exists.
- Over.tsx's day tooltip drops «on the beat,»: a street case's own name says what it was.
- The office's door shows GO OUT on a day with no lead, the same word as every other day; pressing it still goes straight to a street case.
- Round 2 (cold read r1, `../cold2/chrome.r1.md`; answers in `../notes/chrome-r2.answers.json`):
  - A case closed by beating everyone says CASE CLOSED, like any other (Reward.tsx:32, cues.ts:83, the log's `noirWords.fightPassed`); its symbol's tooltip is titled «Beat everyone».
  - The office's case file is named «Today's leads» everywhere it is named (Office.tsx:196, :198, :299). The key help in `run/drawers/Drawers.tsx` (`"the map, the case file, the notebook"`, not a census row) should say «today's leads» too.
  - Tooltips whose line is cut show their title alone: the eight hit symbols (Punch to Reach: the fight's hit writes its own line, chips.ts:122), «Energy «next» after this card», Rest's «HP «hp» to «after» of «maxHp»», «Uncommon», «Upgrade «name»» on Study, and the days-off pips while every day off is still usable.
  - Two pencil notes go: «Choose where this card goes.» (Margin.tsx:49; the banner says it) joins the padlock's.
  - The heart and the coin on the run bar have no line under the pointer: «At 0 the run is over.» and «Spent at the shop.» are cut.
  - «Day 12 is the act's last case.» is said once, on the run bar's day; the calendar and the map's day no longer repeat it.
  - Strings in the code that are not census rows and carry the same faults: chips.ts:103's «(25% less)» for Shaken in the «That's counting» line should read «(a third less)», as Shaken's tooltip now does; Over.tsx:129's «Augie went down.» inside a day's line on the summary should read «You went down.» (the game's own words speak to you).
  - The spend's notices use the screen's own word, spend slot, never staged (store.ts:203 to :213, :993, :1079; SpendClip.tsx:154; band.ts:181:2, :242:4; symbols.ts:583). «2 of 2 spends used.» is now «Your spend slots are full.», with no numbers.
- Round 3 (cold read r2, `../cold2/chrome.r2.md`; answers in `../notes/chrome-r3.answers.json`):
  - The Floor is «a bad hand» wherever a player meets it: the spend's chips «Bad hand +1 wild» and «No wild for a bad hand» (SpendClip.tsx:329, :333), the cue BAD HAND +1 WILD (cues.ts:70), the log «Bad hand: 1 wild.» (narrate.ts:384), the wiki's title «A bad hand». The wiki's rules page and the glossary (in no section) still call it the Floor; they can keep it as the rule's name or follow.
  - A split lead's route button names the other route (LeadCard.tsx:247, :247:2, `{other}`, the case title of the route not pressed).
  - The heart's tooltip lists its sources as «Goon 5 and 3, Ragpicker 4», with no colon inside the list (plan.ts:78), then «Your Block takes 4.» (plan.ts:86, symbols.ts:414).
  - The loft's countdown says what the interest does: «In 5 turns the Ragman starts gaining 2 Grit every turn.» (chips.ts:247). It is written for the only interest in the game (content-noir act1/spine.ts:229); another would need its own line.
  - The hit chip's line drops its total (chips.ts:119): the title «2×5» and the heart carry it. A status rider is its own sentence, «It also puts 1 Shaken on you.» (chips.ts:124).
  - The key help's descriptions (Drawers.tsx:221 to :236, not census rows) follow the renames: «R S F: rest, study, the shop», «Between cases: M F N: the map, today's leads, the notebook», «S: spend or take back the selected card» (no «stage»).
  - The record notices are two plain sentences each (protocol runlog/words.ts:11, :14). If the owner wants the full list of what a record holds (the cards, the choices, the times, the screen's size, a random number kept in this browser), it belongs on a wiki page that Settings links to, not under the switch.
  - The title screen drops its count of runs played (Title.tsx:200).
