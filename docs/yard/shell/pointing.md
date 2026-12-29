# Pointing at things

One way to ask "what is this?" in every game, by mouse, finger and keys. Comments in the code cite this page as the kit's
GRAMMAR.md, by the numbers of its rules.
A **thing** is anything on screen with a meaning: a card, a trophy, a foe, its intent, a status, a stop on the map. A
**word** is a rule word, marked in a text. An **explanation** is the small panel that says what either is.

1. **Show.** Resting the mouse on a thing or a word shows its explanation. By finger: a tap on a thing that does nothing
   else (a second one shuts it), a hold of 400 ms on one that acts, and a tap on an underlined word of something on offer
   (rule 6). By keys: Shift+F10 or the menu key on the focused thing.
2. **Hold.** A right click holds the explanation open, showing or not, and the pointer may move into it. A finger's is always
   held. Where nothing is to explain, a right click is the browser's. A stop of the map that a press goes to is marked by it
   instead ([pages.md](pages.md#the-map)).
3. **Go in.** Inside a held one, resting on a word opens that word's beside it, three levels at most. A phone draws one level
   at a time, with a way back.
4. **Wiki.** A click inside a held explanation opens the page of what it explains, inside the game. Every level has a Wiki
   control too, and that is the way by finger.
5. **Close.** A press outside, or Escape, closes all of it and does nothing else. By finger a tap on a button is the button's all
   the same, and one on a thing that a tap takes, buys or enters shows that thing's explanation: the next tap takes it. Where
   the thing has none, or what stood open was about one of its words, the tap shuts that and takes nothing. A game writes nothing
   for it. `data-tip-through` is for a thing whose press can be taken back, a card of the hand.
6. **Outside a held explanation a click does what the thing does.** A word on a card or a button takes no press of its own. A
   word or a thing that does nothing else opens its page. **But by finger a tap on an underlined word of a card or a thing on offer
   explains the word** (as asked, 28 December 2026: "a tap anywhere else on the card is a tap on the card"): new players of seven
   games had tapped a word to read it, and the card was theirs. A word has 40 by 40 px round its middle, and of two the nearer one
   is meant. A word marked by its weight or its colour alone promises nothing, and there the tap is the card's; a hold always is.
7. **A card's held explanation shows its upgrades,** each as the card it becomes, as large as the card pressed and in its
   letters. On a card that is offered only what is new is marked; the numbers of a card in the hand are live, so there none is.
   A card the hand draws large has said its words: the explanation adds how it is played, or why it can't be, the words that can be
   asked about, and what the card becomes. On a phone the two stand side by side.

The owner's words behind them: "hovering over something should bring up a tooltip and clicking should bring up the wiki"
(LN496), "right clicking on a card selection should show upgrades" (LN528), "a click once you're inside the menu takes you to
the wiki" (LN537).

## What a game writes

- **Its rule words**, `games/<id>/wiki/terms.ts`. Any text drawn through `<Words>` marks them.
- **An explanation on what it draws itself**: `const tip = useTip({ title, line }, { page: "t:<term>" })` and `{...tip}` on the
  element (`src/ui/Tip.tsx`). Page names begin with `t:` for a term, `c:` a card, `r:` a trophy, `e:` a foe, `u:` a rule.
- **A card's upgrades**: `upgradesOf(face, model)` on the client, one face for each step, `[]` at the top.
  A game that stands the better card beside the one pressed, and not in the explanation, marks it `data-raised-of` (`ATTR.raisedOf`).
- **How many of the player's cards a thing on offer interacts with** (BRIEF 5.237: "It shows you at a glance how many cards in your deck interact
  with it"). Two links of a chain and a number; the deck's own sign beside it was read as copies (two cold readers, 2026-12-29). A card that is offered has the number by itself, and its explanation says which they are. A thing the game draws itself takes
  `<WorksWith thing={{ name, text }}>` inside the element that explains it, a card drawn as a picture alone `<CardWorksWith face zone>`; `skin.card.works`
  says where the number stands on a card whose corner holds something else (`src/ui/WorksWith.tsx`). It goes by the words on the two pieces and by nothing
  else: a piece that names nothing shows nothing, for what is to be found out is not told. Which words count: `kinds`, `goes` and `foes` in
  `wiki/terms.ts`; `node packages/wiki/bin/speaks.ts --game <id>` prints what each card and each relic is read as. `worksWith: "own"`: the game says it itself.
  A game on `packages/run` has verbs that know what they make and what they read, and its words are read wrong ("Write 6 emails" brings nothing): it
  answers itself with `worksWith: { together(a, b), names?(a), beside?(obs) }`. Put It Down and Make Them Work! do (`content/goes.ts` in each): **the
  verb says which way round, and the sentence of that one verb whether it is told.** What no sentence names stays for the player to find out, also of a
  card written tomorrow. `beside` is what counts with the cards, where that is not simply all he keeps: what he wears, who goes along with him. A
  game whose cards have another name says it in `words.cards` ("keys"). After new verbs, print all pairs once and read them against the rules.
- **What a page offers**: its cards say so by their zone (`reward`, `offer`, `shop`, on the card or as `data-zone` round them); a thing or a card the game
  draws itself in another place takes `data-offer="<the key of its picture>"`. By that a finger's tap on an underlined word in it is the word's (`src/ui/asked.ts`).
- **A word drawn by hand inside a card or a button**: `{...wordOnPage(useTip(words))}`, so that it takes no press.
- **A button with words or a card in it**: `TAP_WHOLE` on it, or a finger's tap reads the word and never presses the button. What is on offer
  in it explains its underlined words all the same (6), small and brought up large.
- **A named group is no button** (`data-control` on a `role="group"`): a drag may begin on it, and each thing in it keeps its own
  hover, click and right click.
- **The words of a target while a card is held over it**: `data-tip-over` on the target, `data-tip-clear` on what the player is
  weighing then (the foes' numbers, END TURN). They stand over the target, past what is kept clear, or wait.
  Where nothing within reach is clear of every `data-tip-clear`, a note hides the smallest share of them. One in which a word's
  own note is open stays where it is until that is shut.
- **What takes no press now, and why, in a word or two**: `whyNot("9 short")` on the thing or round it, a shared button's
  `short`, `shortOf(price, purse)` for a price (`src/ui/refused.ts`). A press there gives it a small shake, says the words where
  it was made and opens nothing. A game that refuses in its own way hears `yard-refuses` on the thing and calls
  `preventDefault`; the words' dress is `[data-region="refused"] > span`.
- **A button that is no box**: `data-outline` (`ATTR.outline`). `round` on a round one, and the lines round it are round; `own`
  on one that answers the pointer in its own way, and none is drawn for it; `here` on the thing in it that one sees, a shell, a
  coin: none for the pointer, and the keys' line goes round that thing.
- **A button pressed** goes down and stays so until the page it leads to is there (`[data-down]`, `src/ui/pressed.ts`). A game
  with a look of its own for `:active` names both.
- **A press still down as the page changes** is put down with the page it was made on, and lets go over nothing. A layer of a
  game's own that comes over its page is in its route (`views.over`), so that the shell sees it come.
- **A press made while the page turns**, on the page that goes, is a press of the page that comes, once that stands there: a
  quick player's second press (`src/ui/kept-press.ts`). Not where the page turned by itself, where it is the second of
  two quick ones, or where it came down on another control of the page that goes. `settleMs` holds for it as for any press.
  UNDO takes one there whatever turned the page and whatever the next one begins with, if it can take that back.
- **Two fingers' taps are a click each**, as each lifts, though both lay on the glass together, and a tap comes before the next
  finger's press however late a busy page hears its click: a game does nothing for it. A finger that moves, or is held as long as
  words take to open, taps nothing (`src/ui/each-finger.ts`).
- **What a page's words are**: read, never selected, but in a field and, by mouse, in the rules. No finger calls up the
  browser's menu but in a field, and a finger scrolls only a list that has more than it shows (`src/theme/touch.ts`).
- **A list that a press opens, where one press takes something**: `useOpenedByPress()` in it (`src/ui/click.ts`), or the second
  of two quick taps takes whatever came to stand under the finger.

`gfx/explain.ts` walks every mark on a game's pages in a browser.
