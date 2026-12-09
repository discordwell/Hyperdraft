# What the pictures and the interface must now carry: the chrome

One line each, for the art list and the client's builders, in the order a player meets them. `chrome.words.json` has each string's reason.

## Pictures

- The run bar: the day, the heart and the coin as symbols and numbers, with no act and no HARD (first-run.new.md 11).
- The walk home: the shoe repair's iron boot is the office's sign, with no word OFFICE on it.
- The office: each thing's name (THE MAP, GO OUT, CALENDAR, REST, STUDY, DECK, NOTEBOOK, CASE FILE) only under the pointer; no plaques.
- The office calendar: the day's number over a strip of twelve squares, today's marked; the strip replaces the printed «OF 12».
- The cot and the desk lamp, and the day off's places in Acts 2 and 3 (the morgue's cot, the library, the Gilded Bell): a small padlock where the word CLOSED stood, its reason under the pointer.
- Ida's paper on the blotter: its tooltip is «Ida's paper»; the paper itself is a folded carbon copy, as the intro paints it.
- The map's closed districts: haze alone says shut; no teaser under the pointer.
- A district's page: its painted plate alone under the name; no tag line and no second name (no «UPTOWN», «MERCHANT'S DISTRICT», «THE DOCKS»).
- The map's building signs under the pointer: «The Pawnshop» (Sorkin's) and «The Morgue» (Doc's); the morgue's sign or its picture should read as a morgue at a glance (a county seal, a hearse at the door).
- Study: no STUDY heading and no LOOKING label; DAY TAKEN shows once the first upgrade spends the day.
- The shop (formerly the Fence): the keeper's portrait behind the counter says who runs it; the removal button reads REMOVE A CARD for both keepers.
- Name plates with new names keep their art; each portrait should show what the plate now says: Camp Bully with his bottle, Razor Man with his razor, Railroad Cop with a railroad badge and lantern, Decoy as a woman who distracts and whistles, Hired Gun with a gun, Miner with a lamp on his cap, the Prohibition detective and agent with a badge at a raid.
- Mayor Hale's billboard (panel 1, and wherever he is painted) reads «MAYOR HALE», so his caption's title is shown before it is printed.
- Card art for Crowbar: a crowbar, not a man; for Cheap Wine: a cheap bottle in a paper bag.
- Relic art: Nickel for the Phone, a nickel beside a pay telephone (not a slug); Address Book, a tabbed address book that does not look like Dot's little black book; Inside Pocket, a coat's inside pocket with a card in it; Open Tab, a bar tab on a spike; Head Start, a case file already half filled in.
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
