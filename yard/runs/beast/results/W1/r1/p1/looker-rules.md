# W1 r1, looker-rules: beast's wiki read against the rules and the owner's rows

## Result

The gate passes and the wiki's 13 checks pass, but the built wiki does not yet do what the owner's rows ask. It shows
no picture on any page. On its fight pages it states the first game's lead board and leaves out each fight's optional
step and its prize money. Its enemy pages leave out every thing's push and class, and whether it hides or counts.
Three of its rule sentences say what the engine does not do. 46 links send the word "count" to the wrong status.

How I looked: I built the site from the words lane with `pnpm wiki:build --game beast --out <my scratch>` (13 of 13
own checks pass, 356 pages) and ran `pnpm yard check --stage W1 --game beast` there (8 of 8 pass). I read the pages
against the rule text, the owner's rows and the engine's code and data (`yard/games/beast/mechanics/`,
`yard/games/beast/content/`). I read the builder's report (`run/results/W1/r1/p0/solo.md`) only as what they say
they built.

## Findings, worst first

Each finding gives where it shows and how to see it again. "The site" is the built wiki.

### F1. No page shows a picture (L101, L104, L51) - worst 3

- Every picture is `<img data-art="card/beast_selfie">` with no `src`, on every card, trophy, enemy, fight and example
  page, on the all-cards page and on the home page's tiles. Nothing fills them for beast: the first game's client build
  does that, and the shell that draws beast neither hosts the built wiki nor fills its pictures. The Quick start page
  (`differ.html`) and the rules pages have no picture at all.
- So no page leads with a picture (L101), and the all-cards page shows text with no picture (L104). The hosted game
  carries no copy of the built wiki (L51 asks for a hosted wiki).
- `wiki.pages` passes because it counts an empty picture as a picture.
- To see it: `grep -c 'data-art="[^"]*" alt' cards/index.html` finds 245 pictures, and `grep -c '<img[^>]* src=' cards/index.html` finds none.
- Waits on ask `W1-wiki-pictures` (harness).

### F2. Fight pages give the first game's lead board as how you reach a fight - worst 3

- Under "How you reach it", 16 fight pages say things like "“street”, a street lead: open 6 days on Regular, and if it
  goes cold, it vanishes.", "“hard”, an elite lead: ...", "Act 1's cold open on day 1, one of 3: your profile picks one
  you have not seen first." and "Act 1's boss on day 12 when no other boss variant applies."
- Beast has no leads and no days. Its acts are maps of rows (`yard/games/beast/content/map.ts`), and core's map run
  replaces the lead board (`packages/core/src/run/map.ts`). The other 45 fight pages have an empty "How you reach it".
- Where the map puts a fight is never said: its row, the kind of room it is dealt to (Fight, Hard fight, Unknown) and
  the rooms every path goes through.
- This breaks "only what is true now" and L84 (what selects an encounter).
- Source: `yard/packages/wiki/src/cases.ts` `reachedBy`, which reads `content.leads` and `acts[].coldOpens`.
- To see it: open `cases/beast-moths.html`, `cases/beast-eyes.html` or `cases/beast-boss.html`.

### F3. Each fight's optional step is missing (L84, L51) - worst 3

- 31 of the 61 fights have an optional step that the fight's screen shows and that the cage judges and pays. Some
  examples: The Tenant's "Stay for tea: Shut the moth in without it once getting out of the cage." (pays a little
  healing), and The Coat Rack's "Cage it with the coats still on" (one more card).
- The steps are in `yard/games/beast/content/act{1,2,3}/steps.ts`. `mechanics/cage/steps.ts` judges them and pays a
  tenth of his health, half a common's price, a card or a tip.
- Every fight page shows an empty "Steps" heading, and the fights list says "Fight · 0 steps" 61 times. The generator
  shows only core's `optional` step (`yard/packages/wiki/src/site/pages.ts`, "Optional step"), and beast keeps its
  steps in the cage's case data.

### F4. Enemy pages and the manual leave out the cage's numbers for each thing (L51, rules 2, 14, 17) - worst 3

- No enemy page and no row of the manual's enemy table gives a thing's push or class. Rule 2 says push decides how
  many bars a cage needs.
- Nothing says which things hide. Four hide by their own data: the Thing in the Wall, the Thing Behind Every Warning,
  the Tall Thing and SCP-3125. Six fights add a hider: the chair in The Coat Rack and A Thousand Crates, the clerk in
  The Filing Room and No Such Department, and the crawler in The Radio Room and Fog Over the Yard.
- Nothing says which things count: the Counting Man counts by 1, and the Director and SCP-3125 count by 2. Their pages
  list base hits that grow every move.
- The numbers are in each enemy's `mech.cage` (`content/things.ts`, `content/act2/things.ts`, `content/act3/things.ts`).
- To see it: open `enemies/beast-counting.html` or `enemies/beast-a3-scp-3125.html`.

### F5. "Keter things push hardest" is false (rule 2; terms push, class) - worst 2

- The Director is Safe and pushes 22, and the Site Van is Euclid and pushes 22. The Thing in Gold is Keter and pushes
  5, the same as the Night Guard (Euclid) and the Third Chair (Safe). Class sets no push: the class bite is off
  (`mechanics/cage/tuning.ts` `left: "none"`). Class acts only through what counts classes (Mixed Bag, Mixed Company).
- The class term also says a class is "How hard a thing is to hold."
- The sentence stands in `bible/rules.json` `cage.push` (rule 2) and in `yard/games/beast/wiki/terms.ts` (push page,
  line 495; class, lines 628 to 629).

### F6. "Fright falls only when the cage is calmed or bursts, or a card lets a thing out" is false (rule 1; term Fright) - worst 2

- Two things' own moves take Fright off. The Quiet Thing's Eat the Noise "mends 6" (`content/act2/things.ts`).
  SCP-3125's moves forget 8 Fright on a turn no card was aimed at it (`mechanics/cage/index.ts` `forget`).
- The sentence stands in `bible/rules.json` `cage.nerve` and in `yard/games/beast/wiki/terms.ts` line 465.

### F7. "count" links to the Counted status where it means something else (L103, LN450) - worst 2

- The Counted term's form `(?<!head )count` (`terms.ts` line 786) also catches "A count you build up in a fight" (the
  Hype definition) and "a dare count it" (the head definition).
- Result: 46 links on 42 pages send the reader to the Counting Man's hit bonus. They are on the Keywords part of every
  Hype card's and trophy's page, and in the glossary.
- Two move names also link rule terms: "Stare at the Door" (The Thing in the White Room) and "Bite in a Panic" (Lab
  Specimen).
- The card Everybody Back In is not linked where the trophy Name Tags names it, because the game's title is read first.

### F8. The front page says "A Quiet card frightens nothing." - worst 2

- 18 Quiet cards frighten, for example Selfie ("Frighten a thing 4. ... Quiet.") and Peekaboo.
- The glossary has it right: "it frightens nothing but what its words say". Rule 8 has the same short sentence.
- Source: `yard/games/beast/wiki/index.ts` line 87.

### F9. The run around the fights is not in the wiki or the manual (L51, L112) - worst 2

- The manual says it holds "every rule", but nothing gives these figures:
  - what a Rest heals (three tenths of his health)
  - how many cards Read makes better (3)
  - what a Stores room is (two trophies, take one)
  - what the Shop sells and for how much, and what Nan's removal costs
  - Nan's opening choice of three of her ten trophies
  - that every Unknown room holds a fight
  - what an optional step pays
  - what Hard changes beyond nerve and Buffering
- The front page lists "stores" and nothing explains them. "Nan" is never said to be the shopkeeper.
- The Rest and Read terms give no figure.
- L112: the starter deck is listed (the manual's start and the Starter filter), but no page says where its cards stand
  among the others.

### F10. Fight pages say a plain fight pays "0 prize money" - worst 2

- The line is "Pays: 0 prize money; heal 0 health (Hard 0); 1 of 3 cards, or skip". By rule 19 every cell pays prize
  money by the square of its head count, and an "or-prize" step pays in place of that money.
- Hard fights and bosses leave the cells' pay out too.
- Source: `yard/packages/wiki/src/cases.ts` `paysText`.

### F11. The credits page says two different licences (B5.26-licence, LN12 (2), S1-Q1) - worst 2

- `credits.html`'s Story part says the setting is under CC BY-SA 3.0 and "What the game makes from it is shared under
  the same licence." Its Licence part says the same material is shared under CC BY-SA 4.0.
- The Story lines are the client's own list (LN231). The page will read right only when that list says 4.0.
- Waits on ask `W1-drawer-notice` (graphics).

### F12. Popouts cannot be held and lead nowhere in the game (LN473, LN496, LN536, LN537) - worst 3

- **In the game.** The client hands the shell no `terms`, and no `wiki/ask.json` stands beside the page. So no rule
  word on the fight screen has a popout from the game's terms. No explanation has a Wiki control, and a click inside
  one does nothing (`packages/shell/src/wiki/pages.ts`). Waits on asks `W1-client-terms` (graphics) and
  `W1-wiki-pictures` (harness, which hosts the wiki).
- **In the wiki itself.** A popout shows on hover and hides when the pointer leaves the word
  (`yard/packages/wiki/src/site/assets.ts`, the Tooltips part). A right click does not hold it, the pointer cannot
  move into it, and its words hold no links, so nothing nests (LN536, LN537). This part is the words lane's to fix.

### F13. The wiki's own words use the genre's or the first game's words where the game has its own (LN124, LN356) - worst 2

- "Relics" and "relic" (117 times) for the game's "trophy".
- "Elite fight" for "Hard fight". The front page itself says "hard fights".
- "Your exhausted cards" in examples, for "Used up" (LN356).
- "the fight is passed", for "won", on every page with a second wave.
- "mends 6" (The Quiet Thing). The screen says "gets back ... nerve".
- "Deck: Neutral" on every card.
- "Set by closing Held" on the flags page.
- "The Scene: The Tenant. It does nothing." on every fight page, and "0 steps" in the fights list.

### F14. The glossary leaves out what statuses look like and how a player gets them (L103, LN4001) - worst 2

- The "Symbols" heading has nothing under it.
- The intent-icon key says "A status on a chip is the status's own icon, above", but no status has an icon on the page.
- Statuses have no page of their own. The glossary shows each term's one-line `short` only, so the lines `makerLines`
  writes appear on no built page. One example is "To give a thing Starstruck, play Selfie, play Free Samples or play
  Cut to Black."
- Cornered shows as "+2" and then "+3" in the examples. That number is the bonus to its hits, which no page says. The
  term says Cornered goes up "for each time it got out".

### F15. Encounters' forms are half told (L84) - worst 2

- The Front Gate's page names the Porter's line, but not which things can come through the gate. The flags page lists
  them.
- That flags page puts every Hard room's flag under "Act 1", including the Act 2 rooms (The Copier, Every Warning, The
  Burn Team) and the Act 3 rooms (Motor Pool, Very Still, Fog).
- Calls ("4 damage and calls one more in" on The Copier, the Director's "Security to the Lift") never say what comes in
  (two Wrong Copies, Office Security), and the fight pages do not list them.

### F16. Some terms are not exact - worst 2

- **Creeped Out.** Its page says "A burst takes some of it off." The engine halves it, rounded down, and the screen's
  tip says so (`mechanics/cage/ops/dread.ts` `CREEPED_TIP`). This breaks L54 and LN4001.
- **Dare.** Its popout and the front page say a lost dare's forfeit lands "at the start of the next turn". When the
  door that clears the room loses it, the forfeit lands at the next fight, or at once in the run's last fight (rule 26).
  This breaks L54, because timing must be exact.

### F17. One rule root has two meanings (LN450) - worst 2

- "prize": a thing holding a prize loses its next move, and "prize money" is the run's money. Both are glossary terms.
- "count": the Counted status, Hype "a count", "head count".
- "Block" (the keyword) and "the block's biggest cell" (Studio Audience).
- "Hard": a Hard fight on the map and the Hard setting.
- "caged": five terms the wiki wrote say "until it is caged" and mean "until it is shut in a cell". No term says that
  being caged is not being in the cage.
- Most of these come from the game's own words (`content/index.ts`, `mechanics/cage/words.ts`). "caged" and the
  `count` form are the wiki's.

### F18. Card text explains mechanics (LN495) - worst 1

- Selfie, Free Samples and Cut to Black each say "its hits are a quarter softer until it is caged". Peekaboo and Musical
  Chairs explain Jittery. Thumbnail Face explains On Camera, Plus One explains Special Guest, and Duck says what calm
  does.
- The popout explains each term again. The card text is the game's (`mechanics/cage/words.ts`), not the wiki's.

### F19. Two sentences a newcomer cannot read at once - worst 1

- The head term: "A thing as a door, a cell and a dare count it."
- "Nan" is named on the front page and in rule 5 before anything says who she is.

## Rows I read and found kept

- No strategy: no page says whether to take a thing.
- Only what is true now: no dates, rulings or "used to", apart from the lead-board text in F2.
- Every keyword in card and trophy text is linked with a popout, and card names in rules and trophy text are linked,
  apart from F7.
- The rules pages show each example under its rule (57 of 57 pass).
- Enemy patterns state their order exactly.
- The front page holds 565 words, under `front-page.words`.
- The last boss's page credits SCP-3125 by entry, and every page links the credits page.

## Not checked

- I did not rebuild the first game's wiki on the base to compare its folders. The builder says it builds the same 380
  files.
- I did not play the game. I read in code what the screen and the shell do.

## Done

- I read the built site, the gate and the engine against the rules and the owner's rows, and wrote 19 findings above.

## Open

- All 19 findings are open for the fixer. F1, F11 and F12's game part wait on the asks named in them.
