# W1 r1 p1: looker-first-timer

The lens: a first-time player who has read nothing. I read only the wiki's front page (`index.html` and the Quick start it leads to, `differ.html`), then played act 1 in the text game on Hard, and counted the rules that surprised me.

- Wiki: built from the lane at its head with `pnpm wiki:build --game beast --out <the seat's scratch>/site`. All 13 build checks passed: 356 pages, 27 of 27 rules covered, 57 of 57 examples passing, 35,174 links resolving. The Quick start runs to 566 words, under `front-page.words` (800).
- Play: `pnpm play --game beast --hard --seed 1000038` (dev pool). Every command I played is in `run/notes/W1-r1p1-looker-first-timer.md`. I won act 1 in 9 fights and two rests. I beat The Counting Man on turn 5 at 35/70 health and stopped on act 2's first screen.

## Surprises: 4, against `front-page.surprises` at most 2

The line comes from `yard/harness/targets.ts` (`front-page.surprises`, on: first-timer, hard). I counted a surprise when a rule met in act 1 was missing from the front page, or the front page said otherwise, and the rule either changed an outcome or acted when I could not predict it. I did not count things the screen explained when they appeared: hiding intents, fight bonuses, the Counted note, "No card in your deck reads Hype yet", Buffering's own text.

1. **A hard fight you pass waits for you at the front gate.** On day 7 I went from row 6 to the shop (7a). The screen printed "The Thing with a Thousand Eyes, loose ahead: you went past the Hard fight ... and it has gone on ahead of you to the front gate." Leaving the shop for 8a printed the same line for The Hall Monitor (8c). This affects every later route choice. The front page never mentions it, and neither does the map's "Ahead" line ("Hard fight, 6 prize money, a trophy and a card"). On the wiki it appears only in `flags.html` and in the Porter's line on the gate page (`cases/beast-a3-gate.html`). The hard fight's own page (`cases/beast-eyes.html`) does not say it. To see it again: on seed 1000038, take 2c, 3c, 4c, 5b and 6a, then choose 7a.
2. **The big noise.** Nan's first trophy offer (day 1) names three words the front page never uses: Hype (The Biscuit Tin), the big noise (Old Boombox) and Creeped Out (Creepy Doll). I took Old Boombox. Each fight then printed "the big noise starts this fight at 4", but no fight screen showed a big noise for eight fights, and nothing visible came of it. The screen shows the big noise only while a card in hand reads it (`yard/games/beast/examples/cards.ts` line 14). The front page does not name the game's builds (Hype, the big noise, Creeped Out, Special Guest heads). The big noise's term (`yard/games/beast/wiki/terms.ts`, about line 655) and the relic page (`relics/beast-boombox.html`) never say that only cards that name it read it, though Hype's term says so.
3. **Creeped Out lands with your first card each turn.** Look Behind You gave The Same Thing 2 "Creeped Out 2". Two cards later it had done nothing. Then the first card of the next turn added 2 Fright. Neither the card nor the thing's line explains it. The screen does explain Spooked and Cornered on the thing's line. The narration also credited that Fright to "Look Behind You", a card from the turn before ("The Same Thing 2 loses 2 nerve to Look Behind You"). The rule is in the glossary term, but nothing I was allowed to read showed it.
4. **"A Quiet card frightens nothing."** The front page says this in item 3 (`yard/games/beast/wiki/index.ts` line 87), and rule 8's player text says the same. In act 1 I was offered Mosh Pit ("Frighten every loose thing 2 ... Quiet"), The Big Reveal ("Frighten every loose thing 4 ... Quiet") and Lose Count ("Frighten it 4 ... Quiet"). The glossary's own term has it right: "it frightens nothing but what its words say".

Everything else the front page says held exactly in play. That covers Fright reaching nerve, the cage after the card, Loud on its own target and on the cage, panic adding push, calm, the empty cage keeping its bars, the cell taking every bar, holding the door at 2 a bar past Block, prize money by the square of heads, the dare paying 15, and the first hand's Duck. I could predict every turn's numbers from those ten items.

## Findings for the fixer

Worst first. Each says where it shows.

1. **Fight bonuses are on no page.** All 61 case pages show a `Steps` heading with nothing under it. Acts 1 to 3 define fight bonuses with a goal and a pay (`yard/games/beast/content/act1/steps.ts`, `act2/steps.ts`, `act3/steps.ts`), for example The Coat Rack's "Cage it with the coats still on: shut the chair in before either moth. It pays one more card to pick." The fight screen shows these, and no wiki page does. The build's check "Every step's on-fill effect is on its case page" passes on "0 steps do something when they fill", so it never reads these. (L84, L51)
2. **Regular fights say they pay 0 prize money.** `cases/beast-moths.html` and the other regular fight pages say "Pays: 0 prize money; heal 0 health (Hard 0); 1 of 3 cards". Every won fight pays its cells the square of their head counts (front page item 8). Hall Moths paid me 9 and Two Chairs 9.
3. **"How you reach it" describes another game's leads.** Examples: "“street”, a street lead: open 6 days on Regular, and if it goes cold, it vanishes" (Hall Moths, Nets), "“hard”, an elite lead" (A Thousand Eyes, The Copier), "the act's midpoint lead, day 4's new lead ... it never goes cold" (The Night Shift's Lockers). In beast the Lockers is the map's fixed row-6 fight, and I met it on day 6. Beast has no leads that go cold. About 45 of the 61 pages have the heading and nothing under it, among them The Coat Rack and Cell Nine, the map's fixed row-10 fight. (L84, LN4001)
4. **The Counting Man's pages hide his count.** `enemies/beast-counting.html` says "Repeats in order: Here I Come 6, then Seek 8, then Peek 4x2, then One, Two 14". `cases/beast-boss.html` gives the same hits. Neither page says he counts. In play his count rose after each move and he hit 6, 9, 6x2, 17, then 10. The glossary has Counted, but his pages neither name nor link it. The check "Enemy and Scene sentences hold in simulated fights" passes without testing these figures. (LN4001)
5. **Front page item 3 is wrong** (surprise 4): `yard/games/beast/wiki/index.ts` line 87. Rule 8's player text has the same sentence, and the bible's rules belong to another lane. Card text and effects disagree with the front page here.
6. **The front page does not tell surprises 1 to 3.** It has about 230 words left under `front-page.words`. Each of these takes one plain line: a passed hard fight waits at the front gate; the builds (Hype, the big noise, Creeped Out, Special Guest) and that only a card naming one reads it; Creeped Out's first-card timing.
7. **The wiki uses the genre's words where the game has its own.** The menu and relic pages say "Relics", "Common relic" and "a choice of 2 relics", and the hard fight pages say "Elite fight" and "Elite". The game says trophy and Hard fight. The builder of part 0 already lists this as left.
8. **Nan is named and never introduced.** Item 10 says "Nan never takes the last Put Up Bars, Duck or Hello, Everybody! out of your deck" with no link to her People entry. In the game she runs the shop and hands out trophies.
9. **"everything in the site has got out"**: the Quick start's first lines use a lower-case "site". On a website this reads as the wiki. The game says "the Site".
10. **Front-page blemishes.** The lead tile on `index.html` says "This page is about what is different", but that tile is on the index, not on that page. The index's tab title reads "Everybody Back In · Everybody Back In".
11. **Nerve is counted two ways** (LN450). The screen says "nerve left 2/8" and "loses 5 nerve", and the wiki's tiles say "116 nerve left". The front page and glossary make nerve the fixed line that Fright rises to. Within one card's narration the screen says "loses 2 nerve" and then "takes 3 Fright past its nerve".
12. **Text game words the wiki cannot explain.** These belong to other lanes, so each needs an ask, not an edit:
    - Bargain Bin's choice reads "exhaust Steel Bars #20" and "exhaust no more". The game's word is "use up". The verb is fixed in `yard/packages/protocol/src/names.ts`, lines 63 to 67 (harness).
    - Every fight screen shows "Window: empty", the put-back pile, and no term or line says what it is (harness).
    - Act 1's close printed the picture keys "[scene/a1-close]" before the lines. The game's words table does not set `pictureKeys: "unsaid"`.
    - "Not in the fight: Ruth." appears in every fight from day 3 with no reason given.
    - The shop's Name Tags says "A thing frightened into the cage by Everybody Back In", and a first-timer reads the game's title there. It is a rare card of the same name (`pile_in`).

## The owner's rows, through this lens

- L51, L104: there is a manual, and the Cards page shows every card. Cases and enemies have the gaps above.
- L54, LN4001: the Counting Man's hits are stated as fixed figures, and they grow (finding 4). The fight pages' pay and reach lines are not what the engine does (findings 2 and 3).
- L101: no picture shows on any page. Every `<img data-art>` has no source in this build. This waits on the open ask `W1-wiki-pictures`.
- L103, LN473, LN496, LN536, LN537: on the Quick start every rule word is linked to its glossary entry. The screen's tooltips wait on `W1-client-terms`. In the text game, Creeped Out had no explanation anywhere (surprise 3).
- B5.26-licence, LN231: the credits page lists the SCP Wiki and the last boss's entry by name, the music, and the 4.0 licence part, and every page's foot links to it. A first-timer reads "shared under the same licence" (3.0) above "shared under CC BY-SA 4.0". This waits on `W1-drawer-notice`.
- L84: open. How a fight is chosen, its bonus, and what passing a hard fight does are not on its page (findings 1 and 3, surprise 1).
- L112: open. The front page does not say what the starting deck is. On Hard it was 4 Surprise!, 3 Put Up Bars, 2 Duck, 1 Hello, Everybody! and Buffering.
- LN494, LN534, B5.14-tone: the front page's sentences are plain, and none stacks clauses or ends on a made-up saying.
- LN495: cards explain Spooked, Special Guest, Starstruck, On Camera and Hiding in their text, and give Creeped Out no explanation. The row permits leaving all of them out, so I call it no defect. The uneven explanations are why only Creeped Out surprised me in the text game.

## Done and open

Done: the front page was read alone, act 1 was played on Hard, and 4 surprises were counted against the line of 2. Each surprise and each wiki defect has where it shows and how to see it again.

Open: the four surprises and findings 1 to 12 are the fixer's. The pictures (`W1-wiki-pictures`), the screen's terms (`W1-client-terms`) and the drawer's licence line (`W1-drawer-notice`) wait on asks filed in part 0. I filed no ask: my paths are this report and my notes. The fixer files the asks in finding 12.
