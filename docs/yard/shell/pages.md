# Pages the shell draws, and what a game places on its own

Paths are from `yard/packages/shell/`.

## A phone held sideways

`forms: ["desk", "phone"]` on the client. The shell then lays a small window out in a box of its own size, 712 by 300 to 932 by
430, one design pixel to one of the screen's (`src/layout/screens.ts`). Every view, the stage and the layout functions branch on
`box.form`. What a finger presses is 44 px high (`--tap-min`). An iPhone in Safari held sideways is **750 by 340** (712 by 300 on
a small one), so look at those two first, in WebKit. A desk window of 1728 by 934 is the owner's: `fillsWindow: true` lets
pages reach its sides.

## The map

A stop pointed at, by the mouse, the keys or a finger, shows the ways that lead there from where one stands, the strongest, and
all that can still be reached from it; the rest steps back (the owner, 2026-12-25). `<RunMap>` does it. A map the game draws
itself, over `<RunMap drawn>` or alone, asks `src/ui/map-ways.ts` and draws the answer in its own hand:

```tsx
const [over, points] = usePointedStop(), by = over === null ? null : waysBy(map, over);
<div {...points}>…</div> // every stop in it carries data-stop
by?.road(a, b); // "there": it leads to the stop; "on": it goes on from it; null: neither. No `by`: all as at rest
```

A press on a stop ahead marks it (`useCourse`). A press on one that is open goes there, so a **right click** marks that one, and a
finger or the keys do it by the control in the words they hold: `marking(marked, mark)` in `src/ui/RunMap.tsx` has the words and
the handler, and a game whose mark has a name of its own ("flag it") says so there and in `drawn.says`. The mark is a thing of the game's world (a flag, a pin, a ring in pencil); the edge of a chosen button never stands
round a `data-stop`.

## The corner of every page

Deck, map, wiki, speaker, menu: the same five signs in the same order at the top right of every page of a run, on a desk and on
a phone, in every game (the owner, 2026-12-24, and the speaker 2026-12-27). The speaker turns all sound off and on again, and
**S** does the same; a game that has its own use for S says so (`Views.keepsS`). A page without the corner has a speaker too: the
title's among its small buttons, else the shell's by itself at the top right, drawn as the game draws it (`Views.sound`). A
speaker is a `SoundButton` with both its drawings in it (`src/ui/Sound.tsx` `HEARD`), so the page before the script shows the right
one. Each of the others opens over the page and changes nothing. It goes away with the same press, Escape or
a press beside it, and the page under it stands as it was: a card picked stays picked. **D** opens the deck, **M** the map.

`views.corner` is a view of the game's own, made of the shell's signs (`src/ui/Corner.tsx`) with its drawing in them:

```tsx
const RunCorner = ({ model }: Props) => <Corner deck={{ n: model.obs.run.deck.length }} map={{ children: <MyChart /> }} />;
```

- The shell lays it over every page of a run, the ending left out. The game takes the four out of its own bar. `<RunBar>` keeps
  the place free; a bar the game draws itself keeps `var(--corner-w, 0px)` free at its right, and the corner is
  `var(--corner-h, 0px)` high.
- `<Corner>` is the plain row. `deck` and `map` take what `<DeckButton>` and `<MapButton>` take, `wiki` and `menu` a drawing.
  `null` leaves the deck or the map out, as in a run with no map. For tabs, or signs one under the other, place those two with
  `<RulesButton>` and `<SettingsButton>` yourself, in the same order from the corner on.
- `n` is the number on the deck, `field` the engine's field it shows where that is not `deck`, `opens` the drawer's name where
  the game calls it otherwise (`opens="gang"`), `tip` what pointing at it says.
- On the map's own page its sign stands pressed. That is `run` with no `part`; a game whose map is another page says `here`.
- D and M press the sign that stands live on the page, so they do what it does, and nothing where there is none, while a card is
  being dragged, or under a layer that covers it. A key the game has taken (`preventDefault`) is left alone. In a game with no
  `views.corner` they do nothing.
- It lies over the ground a held card is laid on and over a card held up to be read, and stays live over an open drawer. A panel
  of `views.over` covers it, unless it says `bar: true`. A sheet of the game's own covers it at `--z-dialog`; at `--z-inspect`
  the corner stays in reach.

**The map takes the whole page** where `views.full` names its drawer:

- `full: ["map"]`: it stands in the shell's frame, with a strip of the page in sight round it, and is drawn to
  `fullDrawer(box, phone)` (`src/ui/Drawer.tsx`).
- `full: { map: (box) => rect }`: the game's own drawing stands alone at that place, the page dimmed round it. `null` in place of
  the rect is an ordinary drawer there: `(box) => (box.form === "phone" ? rect : null)` takes the page on a phone alone.
- A map that is a strip needs neither: it is a drawer at the right, and what one chooses between stays in sight beside it.

**The offered cards stay in sight under it** (the owner, 2026-12-24: he looks at the map while he takes a card). While the page
under the map offers cards, the shell stands them small in a column at the page's left (`src/ui/Offered.tsx`): picture, name and
cost, each with its explanation, and none can be taken there. The map has the rest of the page: `views.full` and the drawer's
view are given a `box` that much narrower, so draw to `props.box` and read no size from the window. A game does nothing for it.

- The cards are those with a `data-card-zone` of `reward`, `offer` or `shop`, or in a `data-zone` of that name. The shell's
  `<Card zone>` says it; a card the game draws itself puts `<CardOf face>` (`src/ui/card/page.tsx`) in it.
- A map in an ordinary drawer leaves the page beside it, and the column stands there only where the drawer covers one of the cards.
- `views.keepsOffers: (model, box) => true`: the map leaves the page's cards in sight itself, as Delve!'s does on a desk where there is room beside them,
  or draws them in a place of its own with `useOffered()` and `<OfferedCards faces lay draw>`, as Moult's (`client/pages/map-offers.tsx`).
- The column's ground is `.ink`; a game dresses it at `[data-region="offered"]`.

A drawer hangs under the corner on a desk; on a phone its title stands in the corner's row. So a `wide` one passes the corner's
height: `wideDrawer(box, under)`. Whole ones: `RunCorner` and `MapDrawer` in `harness/scaffold/client/views.tsx`.

## Every list of cards

The deck, a pile, a card to upgrade, copy, sell or take out: the same manners in every game (the owner, 2026-12-23). All cards are
read at once, without pointing: words whole, 15 px or more, equal cards once with their count. The list may scroll; it may not
shrink. Pointing at one shows it large in a fixed place beside the list, never over the others. At an upgrade today's card and
tomorrow's stand there side by side, with what changes marked. The look is the game's own.

`<CardsBeside>` (`src/ui/CardsBeside.tsx`) is that list and its place in one:

```tsx
<CardsBeside zone="deck" cards={deck.map((c) => ({ face: faceOf(c) }))} />
<CardsBeside
  zone="study"
  cards={deck.map((c) => ({ face: faceOf(c), becomes: faceOf(better(c)), takes: keyOf(c) }))}
  act={{ word: "UPGRADE", title: "Upgrade" }}
  over={<h1>Upgrade a card</h1>}
  under={<Leave />}
/>
```

- **Which card got better is seen after it** (`src/ui/Better.tsx`), with nothing to do for it: outside a fight, a card of the deck that a step made better stands over whatever page comes, turns over with its new words marked, and
  goes to the deck's sign. Nobody waits: presses go through it, and the next one sends it off. A game with a film of its own says `better: "own"` in its client.
- **It takes the room it is given**: what is left of a column, or a whole drawer. Name the drawer in `views.wide`, and give it a
  width on a phone by `views.drawerRoom`, for `wide` is a desk's alone.
- Give it each card by itself: equal ones are put together (`onceEach`), by all that is seen of them or by `copy`. The list shows
  the card as it is today; `becomes` is what it would be.
- With `act`, a press on a card, a tap or Enter picks it and spends nothing. It stays large while the pointer crosses others, and
  the button beside the list does the deed. `takes: null` with a `why` is a card it can't be done to: dim, still read. Without
  `act` a press holds a card large.
- The arrows go from card to card and what has the keys stands large. Enter picks and hands the keys to the button; Escape puts
  the card back. A page whose Escape is its way back says `onBack`. A list a game draws itself has the arrows by
  `onKeyDown={listArrows}` (`src/ui/CardList.tsx`) round it and `data-list-card` round each card's button, or on a card that is only read.
- On a phone each card is a line with its words whole (`<CardLine>`), and the large card stands beside the lines.
- The gesture is `pickThen(uid, key)`: the card pressed, then the button, with the `uid` of the first of equal cards and the key
  of that one. Whole ones: `Study`, `Pile` and `Deck` in `harness/scaffold/client/views.tsx`.
- `draw` puts the game's own card in place of the shell's, `sizes` other sizes in place of `LISTED`. A game that draws the
  page itself takes the parts: `listLay` and `<CardList>` (`src/ui/CardList.tsx`), `besideLay`, `against` (`src/ui/Tip.tsx`).

`pnpm yard hand --game <id>` opens every list a game has, points along it, and says what is covered, cut, too small or unmarked.

## A card taken out of the deck

`<TakeOut>` (`src/ui/TakeOut.tsx`). The page keeps one `useState`; a button named `TAKE_OUT.open` opens it. The deck shows only
after that press, as the list above, the first press on a card only picks it, one button takes it, and Back, Escape or a press
outside pays nothing. A whole one is `Fence` in `harness/scaffold/client/views.tsx`.

- `key: null` leaves a card in: it stands dim, and `why` says why.
- `becomes` is for a deck opened to change a card and not to take it out: `PickPage` in `harness/ground/client/pages.tsx`.
- `copy` says what equal cards share, where that is not all that is seen of them.
- `draw` puts the game's own card in place of the shell's, `list` the game's own list in place of the shell's.
- Before a pick, the place the picked card will take and the button with its price already stand there, grey, so nothing moves
  when one is picked.
- The gesture names both presses, or a bot stops there: `via: [TAKE_OUT.open, TAKE_OUT.pick(uid)]`, each as `[data-control="…"]`,
  with the `uid` of the first of equal cards.

## Cards that stay in play

`<InPlay faces fired phone zone />` (`src/ui/InPlay.tsx`), a row of plaques that light as their card does something. Give it the
cards of the presented view, and `fired` from the slice's `onCue` for core's `triggered` event.

## The game remembers him

The shell counts each finished run by itself. A game says where it stands and what beat it with `runSaid` (`howFar` and
`whatBeat` in `packages/protocol`), and a page it draws itself places the parts from `src/ui/Past.tsx`: `<StreakLine />` and
`<LastRuns />` on the title, `<BeatBy />` and `<EndLine />` on an ending. A streak ends at a loss; a run given up counts as
neither, and the question before it is given up says so. A browser that finished no run sees none of it.
The row goes from the oldest run at the left to the newest at the right, each mark with its date. A run he keeps on its ending has a page behind
its mark: [kept-runs.md](kept-runs.md).

## How a run starts

The title starts it, in one press, and every title in the same way: [starts.md](starts.md). A game whose `views.newRun` still
stands has the page of before behind NEW RUN, made of the shell's parts (`src/app/NewRun.tsx`), until its title has taken the ways over.

## The settings

The shell draws a drawer of them. A game that wants them on a thing of its own gives `views.settings`, which stands in the
drawer's place and is opened and shut as it is, Escape too. What there is to set comes from `useSettings()` (`src/ui/settings.ts`):

- `rows`, one for each thing: its `title`, a `note` where the title does not say it, its `options` with what each does in a
  sentence, the `value` that is on, and `pick(v)`. A volume has `slides` as well: `at` from 0 to 1, `to(n)` as it is moved, and
  `let(n)` as it is let go, which sounds a blow of the game's own. `<Slider>` (`src/ui/Settings.tsx`) is the shell's.
- `ways`, one for each way out: the rules, the Tutorial, the story on the title, the credits, the title. Each has its `go()`.

Their words are in sentence case. Mark each control `data-setting="<row>-<option>"`, a slider `data-setting="<row>"`, a way
`data-control="<way>"`, so that the harness and a player's keys find them as they do in the drawer. A row that comes later
is then on a page of the game's own with nothing written. Lay the rows one after another, as many as
come: a page that gives each a fixed place by its name shows none it does not know.

FULL SCREEN is such a row, and it is there only where the browser can give a page the screen (an iPhone's cannot, and the game
opened from a home screen has it already). It is not kept for the next visit: a browser opens every page in its window. The Escape that leaves it
is heard by nothing on the page, so what is open stays open (`src/app/screen.ts`).

TEXT (normal, large, largest) is one too. It makes every size of the shell's larger, `--fs-2xs` to `--fs-num`: by 15 and by 30 in a
hundred, and never by more px than a size of 16 grows (`src/theme/text.ts`). Tips, plates, chips, the wiki with its shelf, the
drawers, the cards and the lines of a scene follow by themselves. A title (`--fs-title`) does not: it is a drawing.

- A size the game writes itself follows where it says so: `asText(13)` in place of `13` or `13px`, in a style and in a sheet. A part
  that is laid out by the size asks `useTextPx()` (`src/ui/text-px.ts`) for the number.
- A card is fitted as at the normal size first. Then its words and its name are made as much larger as they have the room, and its
  picture gives up to half of its height for them (`src/ui/card/larger.ts`). Two are left to the game: a face whose one size it says
  itself (`one` in the skin's `reads(face, w, h, larger)`, where `larger` is how many times the normal size the player has the text),
  and a `<Card larger={false}>`, for a game that makes its words larger in its own way.
- `useLargest()` (`src/ui/largest.ts`) draws a part at the largest size its box holds, for a page of the game's own that is laid out by
  hand. The words of a slip (`tips.slip(page, picture, text)`) and what a page needs (`needs(page, obs, at)`) are told the size too.
- What finds no room at the largest wraps or scrolls. Look at a page so: `yard.<game>.settings` in the browser's storage with
  `"text": "largest"`.
- A page of settings the game draws from data of its own, and not from `rows`, has no such row until it draws one: three choices, each
  `store.send({ kind: "settings", patch: { text: "largest" } })`.

A page the shell does not draw, a canvas or a window of its own, is reached by no style of the shell's. It is told one factor: 1 at
the normal size, 1.15 at large, 1.3 at largest. React asks `useTextFactor()` (`src/ui/text-px.ts`); anything else that has the settings
asks `textFactor(settings.text)` (`src/theme/text.ts`). Such a page has to do four things:

1. Take the factor in as it opens, and again each time the settings change, the way it takes in how loud it is. It is drawn anew at
   once: the settings lie over it, and he looks at what his press does.
2. Draw each word he reads by it, `px + Math.min(px, 16) * (factor - 1)`: that is the shell's own rule, so its words and the shell's
   tips beside them grow alike. A title, and words fitted into a card, stay as they are.
3. Lay itself out by those sizes. What finds no room wraps or scrolls, and nothing is cut.
4. At 1, look as it does without.

The credits go the same way (`views.credits`; the lines are `words.credits`, and `<CreditPage>` of `src/ui/Credits.tsx` is the
link to a page that says one). So do the rules ([wiki.md](wiki.md), "On a page of the game's own").

## A run begins on the newest build

A tab left open keeps the build it was opened on, so every run begun in it was played on that one. Now a press that begins a
run, on the title or an ending, first asks which build is live (`src/app/newest.ts`): the page's own first script against the one `build.json` names.
Where it is a newer one the page loads itself anew and that run begins on it, with the difficulty and the deal he picked: one
press and one run. Nothing has to be written for it.

- The page asks ahead, on the title and at a run's end, so the press seldom waits, and never longer than 400 ms. With no
  answer, or a newer page that does not come in 3 s, the run begins where he is.
- A title he comes back to loads itself anew by itself, once the browser has the newer build. A title with a run to go on with
  does not, for the newer build may not open that run, and an ending stays until he leaves it.
- A game begins a run by `send({ kind: "newRun", ... })`, as before. A page under `?hooks=1` stays the build it was opened on.

## A page that stops

Where a page of the game throws as it is drawn, React takes everything away, and the player had an empty window. Now it says "The
page stopped. Your run is saved." with GO ON under it (`src/app/stopped.tsx`): the press loads the page anew and opens the run
where it was saved. If it stops again within half a minute, the button leads to the title instead. Nothing has to be written for
it. The error is the page's own still: the console has it, and a check that listens for `pageerror` hears it. For such a check the
page is `[data-region="stopped"]`.

A game's own stage that throws is caught before that, and the shell's drawing stands in its place (`src/stage/Stage.tsx`); so is a
part of the script that does not come (`src/app/later.ts`), which only says that it is lost.

## The title over a saved run

`goingOn(shell.save)` (`src/app/going-on.ts`) gives the button on the run the browser holds: its label, its words, and whether it
stands before the ways to a new run. A run that goes on has Continue, first. One that is won has only its ending left: SEE THE
ENDING, last, and nothing is asked before a new run, for nothing is given up. The shell's title does this by itself; a title a game
draws has both from `useStarts()` (`onward`, `ending`). The title before the script (`node/early.ts`) is drawn once more for a won run, from the same page.

Under Continue stands where the run is: "Act 1, stop 3, 41 health", and on Hard "Act 1, stop 3, 41 health, Hard". The shell has it from
the place a game gives its past runs (`runSaid`), else from the act and the stop, and from his health on `packages/core`; `goesOn` on the
client says the line in the game's own words instead, as one on `packages/run` does that wants his health in it, whatever that is called there.
The level is the shell's to add. Pointing at Regular or Hard then says that the saved run is given up, and asked about first. A title a game draws puts
`<GoesOn going={going} />` (`src/app/GoesOn.tsx`) into that button, or beside it where the button has no room, and dresses it by
`[data-region="goes-on"]`. It is kept in the save, so the title before the script says it too.

## Letters

On a desk nothing one has to read stands under 16 px in a window 1728 by 934, where the page is drawn 1.04 times its design.
There the small sizes (`--fs-xs`, `--fs-sm`) are 15.5 px and a label's (`--fs-2xs`) is 13 (`METRICS.deskSize` in
`src/theme/css.ts`); on a phone they are 12, 14 and 11.

- A rule's word is as large as the sentence it is in, and bold (`.kw` in `src/ui/card/style.ts`). A game that marks one in its
  own way says so for `.kw` in its own sheet.
- The second number on a plate ("/70"), a chip's "2×" and a shield's number are 15.5 px at least. `least` in the skin's `plate`
  sets another size.
- `reads(face, w, h)` in the skin's `card` says how large a game keeps the name and the words of a card, before its picture.
  Without it the words of a long card go down to 11 px.

## A card's face

A face shares its height between its picture and its words (`fitText` in `src/ui/card/Card.tsx`). In order: the words stand at
their largest with the picture whole; the words get smaller; the picture gets lower, while it is still 22 px high; and only when
nothing else holds the words does the picture go. A game whose player reads the hand from a distance sets `textLeast`, the size
its words are kept at: they go under it, down to 12 px, only to keep the picture. With `wordsFirst` as well the picture gives way
to them altogether: it goes down to nothing before the words go under that size, and again at 13 and 12 px before they stand at
the smallest (`least` and `wordsFirst` on the shared hand).

- An upgraded card has a plus behind its name (the owner, 2026-12-24) and a second thin line in its frame. `better` in the theme's
  `tokens.card` is the ink of both: without one they are as dark as the frame, and players took the line for a mistake (2026-12-27).
- A game that draws a strip across the foot of its cards (`band` in the skin's `card`) answers null for a card with nothing to
  stand there, and that card's words and picture have the room.
- What a game draws itself on a card (`cost`, `rarity`, `band`, `pinned`) is told last where it stands: the page's form, desk or
  phone, and how wide the card is.
- Where what it draws reaches over a card's words, `clear(face, w, h, at, reads)` in the skin's `card` keeps them off it: `[left,
  right, foot]`, in px beside the card's own margin, and undefined where nothing does. `<Card wordsClear>` says the same for one card.
- On a card that others cover a part of (`src/ui/hand/NarrowFace.tsx`) `rarity` is drawn over the picture, at the right end of
  what is in sight. Each part of it that would lie on the cost there stands under the cost.
- A face that draws a part of its words apart (a trick's points, over its picture) hands its whole words over in `said`: its
  explanation says those.
- A name that is too long for its face tries smaller letters on up to three lines before it breaks inside a word.
- A card prints its rules in the letters of what it stands in, so inside a button (a reward, a shop) it takes the display face
  and in the deck's list the body's. `card` in the skin's `fonts.faces` names one face for them wherever the card stands.
- `roomyRow` (`src/ui/hand.ts`) stands a hand as large as its row allows. `handRow` lays the same cards smaller, then as a fan,
  when there are too many.

## The hand

`<Hand>` (`src/ui/hand/Hand.tsx`) is one hand for every game: the row, the look at one card, the places a card can go, the drag,
the click that picks up and the click that plays, the number keys, and the questions a hand is asked ("Exhaust 2 cards"). It is
drawn once over the whole page, after the table. The game says which cards it holds and every way each can go now (`HandCard`),
where the row, the open table and the places stand, and keeps which card is up in its own state.

- `layHand` (`lay.ts`) lays the row evenly. While there is room the cards stand side by side with their words. Where there is not
  they lie one over the other, each covered by the same width, and each shows its cost, its picture and its name and no words
  (`NarrowFace.tsx`). `covered` is how wide a covered card is drawn, `raised` how wide a raised one is.
- The card the pointer is on is raised: whole, larger, its foot on the row's. The others go aside for it, so none shows less of
  itself than before. What answers the pointer is a card's place in the row and never the raised card, so one goes along the hand
  card by card. `look` is how large a raised card is, or the game's own drawing of it; `lifted` on a spot is how large that one
  card is, for a game whose cards are raised each in its own size. `tight` is what is left between two cards that go aside, and
  `until` how far across the row they may spread, where something else stands in it past the last one.
- While cards are drawn and played, the card under the pointer stays there. Whole cards keep their words meanwhile: where others
  come, those beside that one are drawn narrower, down to `whole` of your lay, and are covered only where there is no room for
  that. The row is laid anew half a second after the pointer has left it. `[data-hand-card]` stands where each card is now:
  read it there and not off the spots.
- On a phone, and in a row that scrolls, the card read is shown over the row and nobody goes aside. A finger that rests on a card
  reads it so with its words beside it, and so does a tap on one that can't be played; a second tap shuts it.
- **The hand lies in the player's own order** (the owner, 2026-12-25), in every game with this hand and with nothing to switch on
  (`src/ui/hand/order.ts`). A card dragged along the row goes where it is let go, and the others make room for it on the way; it
  is over the row by its middle, as it is over any place, and out of it it is played or aimed as before. A card that can't be
  played goes along the row too, and says why as it leaves it. An aimed card goes with the pointer while that is in the row. In a row
  that scrolls a swipe scrolls it still: there a card is lifted first and brought back down. With the keys, Shift and an arrow move
  the card that is up, or the one the keys are on. The order stays through plays, an undo and a reload; a card drawn comes in at the
  end. The number keys go by what is seen. No rule knows of it. A game whose rules read the order of the hand (the leftmost stays,
  the first and the last are locked) says `ordered={false}`, as Moult and Mothlight do, or lets its rules hear of it as the turn
  ends: its `endTurn` says when they read it (`readsHand`, core's `EndTurnPayloads`), and the page names the cards
  in that end's key, after a "~" (`endTurn:press~15,12`). Only the plain key is among the legal ones, so whatever holds a pressed
  key against those asks `offeredAs(key)` (`src/engine.ts`). The Beast does so in `client/own-hand.ts`, Delve! in `client/turn.tsx`.
  What is a card's own goes along with it (`laidFor` in `src/ui/hand/lay.ts`): how it leans, how large it is raised (`lifted`), and
  its width where its place is cut to it, which the place says by `fits: true` (Last Train's tabs on a phone, as wide as the name).
  So a card's number in the game's list does not say where it lies. What a game draws at a card goes into the card's `over`, or finds
  the card by `[data-hand-card]`; a `look` of its own is told where the card lies (`lies`, its last argument).
- **A place beside the row for the card that stays** (the owner, 2026-12-25): `side` (`src/ui/hand/side.ts`), for a game whose rules
  let one keep a single card. The game says where it stands, at the right of the row and of a card's size, how `n` cards then lie in
  the row (`lay`), which card lies there (`holds`), what `put` and `back` do, how it looks `empty` and what is said over the card in it
  (`sign`). The hand does the rest: any card of the row goes there by a drag, two clicks, two taps, the arrows or Shift and an arrow
  past the row's end, also one that can't be played; it changes places with the one that lies there, is read and played from there,
  and is dragged back into the row. It has the number key after the row's last. For the rules it is a card of the hand all the while.
  In use: `games/santa/client/keeps.tsx`.
- A press shorter than 200 ms that ends within 24 px of where it went down is a click: it picks the card up and plays nothing. A
  card is over no place before it is 24 px from there, so a click that slips spends none (`CLICK` in `src/ui/drag.ts`).
- While the row closes up or opens, a press on the place a card is on its way to is that card's: there is no gap between two.
- **A card a click of the mouse takes up goes on with the mouse, no button held** (the owner, 2026-12-24), in every game with
  this hand and with nothing to switch on. It is over a place as a dragged one is: its place in the row stays open, all its
  places are marked, and the one under its middle says what would be true there. The next click lets it go: over a place that
  takes it, it is played. Anywhere else it goes home and nothing is played, and so it does by Escape, the mouse's other button,
  a window that loses the focus, or something opened over the page. A click on another card of the hand takes that one up in its
  stead. An aimed card stays where it lies and its arrow goes with the mouse. Under a finger, and picked by a key, a card stays
  raised in its place, as a card does that a drag leaves up. A place the keys go to ends its going with the mouse.
- The page's own controls answer while a card is up, by mouse and by finger: the corner, UNDO, a bar of the game's own, a pile, END
  TURN. The open table's place is cut out round them (`src/ui/hand/page-controls.ts`). A press there lays the card back and the
  control does its work. A button that stands for a foe, a plate or a laid card is none of these, by the marks it has
  (`data-figure-of`, `data-plate-of`, `data-intent-of`, `data-card-uid`): a press there is still one on the place.
- Where END TURN says what the turn would leave and counts the card held, put `<TurnEnds held={...}>` round it
  (`src/ui/hand/TurnEnds.tsx`). It tells your button whether to count the card: not once the pointer or the keys are on it. A
  finger's first press on words that count one lays the card back, and the second ends the turn. In use: `harness/ground`.
- `useHandNow` says `by: "drag"` of it with the same `over` and `key` as of a dragged one, so a page needs no case of its own for
  it; `carried: true` is there for one that must tell them apart. `drags.get()` holds it too, with `carried: true`.
- A card that needs a foe is aimed and not carried (the owner, 2026-12-24): `aims: true` on its `HandCard`. It stays in the hand,
  raised, where it was taken up, and one arrow goes from its upper edge to the pointer. Let go over a place that takes it, it is
  played there; let go anywhere else, the open table too, nothing is played, though only one foe stands.
- A finger that aims covers what it is on, so the arrow's point stands 56 px over it (`FINGER_UP`). What the finger itself is on
  still comes first, as it does for a tap, and the point goes no higher than that place. Over nothing, the finger may stand under
  what the point is on. Over the hand it is over nothing at all, wherever the point is.
- The arrow looks alike in every game (the owner, 2026-12-24, of a rope with a hook: "the leash look is a bit too annoying"): one
  slim curve that goes straight up out of the card and then over, out of nothing at the card's end, a little broader toward the
  tip, with a solid head whose point is where the pointer is, in every frame. It is no thing: it does not swing, stretch, lag or
  take hold. A game gives its two colours and no more (`arrow={{ ink, on }}`; `on` while it is over a place that takes the card;
  absent, the skin's `--paper` and `--focus`; its edge is `--ink`). `arrow.in` is the element of the page its line is drawn in, where
  that lies under something of the game's; its head stands over everything, so that its point is seen where the pointer is. It has `data-arrow`, and `data-holds` while it is over a place that takes the card; there
  is no `data-drag-ghost` then.
- What a page says of the blow stands right over the arrow's point, never under it: `useBesideArrow(ref, on, { size, wide, mark })` (`src/ui/AimLayer.tsx`)
  keeps an element there in the arrow's own frame. With `mark`, the box a foe is marked by, it stays inside that and off the signs
  over his head: near the box's upper edge it goes round the point to its side. For a place chosen with a key, `told` on it is where those words stand, and
  the arrow points up at them.
- A hand of a game's own has the same from `startDrag({ aims: true, ... })` (`src/ui/drag.ts`) and `<AimLayer>`, which is told where
  it starts and which places take the card, and draws itself as the pointer moves. One that says itself what is under a point
  (`over`) says with `stands` where that is, for a finger's arrow to stay on it.
  It takes a card along with the mouse by `carry(...)`, with `aims: true` for this. Where the open table sends a card on to its one
  foe, `sent` says where on that foe the arrow's point stands.
- What to do next with a card picked up (`[data-where-it-goes]`) is said over the card, and goes aside for the table's `places`.
  Where they leave it no room it stands on them, unless the game shows by itself where the card goes (`hintClear`): there it is not said.
- The place a game gives for a foe is the box it marks him by, all of it: whatever looks to be his takes the card.
- **What is carried is put where its own middle is** (brief 5.148, the owner, 2026-12-24), wherever it was taken hold of, in every
  game and with nothing to switch on. A card, a thing out of a bag and a stop's ware all go by it (`src/ui/drag.ts`):
  the place under its middle takes it, then the nearest that takes it within half its shorter side, and one that refuses it is no place.
  A place that says itself how far it reaches (`near`) keeps to that: Last Train's carriages, over which the sky is free ground.
  The open ground (`stage`) is everywhere else and never wins over a place (the owner's rule with one line more, 2026-12-24): with its
  middle on no place, it goes to the one that takes it under the pointer or the finger, and to the ground only where there is none.
  In the shared hand the pointer has the slip past a place's edge that the middle has (`near`), and with the pointer on a full place
  (`shut`) the card is not spent on the ground beside it: it goes home, and the full one says why.
  The page shows it so before the hand lets go: `useHandNow` and the drop read one function. A hand of a game's own has the first of
  these where its `startDrag` says `takes`; a full place it must tell from one that is none for the card itself.
  Under a finger a small thing hangs over the finger, so that it is seen, and the finger's own height counts too. A place that goes by the pointer all
  the same, a line in a list or a gap between two cards, says so with `data-drop-by="pointer"`.
  Out of the window nothing takes it: let go there it goes home, however near a place stands to the edge.
- Escape, the mouse's other button, a window that loses the focus, the wiki opened over it and a pointer let go outside the window
  send it home with nothing spent. A game that carries something by code of its own calls the same rule, `untilTakenAway` in
  `src/ui/taken-away.ts`. A second finger beside the one that holds it does nothing.
- `heldOver` is how a card that goes with the pointer is drawn over a place, smaller or not at all, so that it hides nothing of what the play makes
  there. It is asked for the open table too (`TABLE`), for a card that does something to whoever stands there. `ghost` is how large
  it is as it is lifted, or its whole box by where the press is, and `carries` the game's own drawing of a thing that is no card.
- Every place that takes the held card has a ring while it is held, and the one it is over a stronger one: `ring` is how they look, and
  `mark(place, lit, over)` what stands in each: what the card puts on a foe, what the foe would then hit for.
- A card that can't be played has its reason in `why`, and it is said when the card comes back.
- `gives` and `onGive` let a place hold a card before anything is sent: the first of two that are combined.
- `draw` puts the game's own face in the row, `look` its own drawing of the card being read. On a phone such a look also says what
  the card's words mean, as Moult's does (`games/moult/client/stage/phone.tsx`): a finger held on a card reads it there, and no
  explanation of the shell's opens over it.

In use: `games/last-train/client/fight.tsx`, `games/mothlight/client/fight.tsx`. A new game has it from the scaffold.

### The manners of a hand, for one you draw yourself

The owner asked for them in every game's hand (2026-12-23). They are arithmetic, with no page and no look in them. A place is a
card's left edge and width in px of the row, and cards may be of many widths.

- `row.ts`: `placeAt(row, x)` is whose place the pointer is on; between two cards each place answers to half way.
  `goAside(row, at, wide, room)` is where the raised card stands and how far each of the others goes aside; `standAside` is the same for
  a raised card you have put somewhere yourself. `stays(was, now, x, keeps)` is the row after cards came and went, the card under
  the pointer still under it.
- `use-row.ts`: `useRow(uids, spots, keeps)` keeps a row so in React. Say `reads(uid, x)` when the mouse has really moved on a
  card (`moved(e)`) and `left()` as it goes; draw from `row.spots`. Say `left(true)` as it takes a card out of the row, or lets
  one go that it aimed, and nothing while it holds one: else the row closes up half a second later, under the next press, and
  another card is played than the one pressed. Where a face still glides to its place, `whose(uid, x)` says
  whose place the move came to. Ask it again at the press, which can come before the page is drawn anew, and where it names
  another card give `startDrag` that one with `pressFor(e)`. A line of cards may lie on a swell, and a hand may stand in two lines. What stands beside the
  hand and is less than half as high as a card is in no line of it. `gives: 1` is for cards that cannot be covered: as others
  come they are laid anew at once, and the row moves under the pointer so that it stays on the same card.
- `raise.ts`: `raise(spots, at, size, room)` is a raised card's rectangle with the others' ways aside, `answering` what answers
  the pointer meanwhile, `roofOf` how high it may stand.

Give the way aside to what is seen of a card and not to what answers the pointer, and say `handMoves: { way: 0 }`: then the shell
does not move your cards aside a second time.

### How the cards of a hand move

Nothing is asked for, and a hand of a game's own moves as the shared one does: the page says where each card stands, and the
shell moves it there (`src/ui/hand/moves.ts`). It reads marks that are there already: `[data-zone="hand"]`, a card's
`data-card-uid` and `data-card-zone="hand"` (or `data-hand-card`), and `data-peek` on a card shown large.

- The cards that stay glide to their new places (180 ms at Normal).
- Where one of them loses its words, or has them again, its new face comes down over the old one (120 ms, `turns`).
- A card shown large grows out of its place (100 ms) and goes back into it (80 ms). The ones it would cover go aside meanwhile,
  as far as they must (`way: 1`; 0 for none of it). `data-peek-of`, a card's uid, says whose it is; without it the shell takes the
  card pointed at. Give your large card a `key` of the uid, or the last one cannot go back while the next one grows.
- A card with a move of its own (`transition: left`, an animation of its `transform`) is left to it.
- A card played goes from where it is seen to whom it acts on (140 ms), then on to its pile (200 ms). It goes to those its blow is
  aimed at, or to whom its first effect names, or to whoever plays it. That effect lands as the card is there; a wind-up that
  takes longer is not made longer. A card aimed at one foe is held before them while the wind-up lasts and strikes with the blow
  (`strikesAt` in `src/stage/fx/fx.ts`). Where your figures wind up long, `handMoves: { waits: "hand" }` has it wait raised in the
  hand instead and set off so that it lands with the blow. It lies where it acted for 150 ms, past the blow's own stop, and
  then goes to its pile. Where your figures are not much larger than a card, `handMoves: { strikes: "short" }` has one that
  strikes stop beside whom it strikes and leave with the blow, so that it lies over neither his face nor the number.
  Nothing waits for that way, and the player's next action does not cut it short. A card that lies in no pile fades into whom it
  acted on; one that comes back to the hand flies back.
- Your own `card` beat out of the hand still counts. One to a pile says which pile. One to any other zone, a place in play, is
  your flight, and it sets out at the press. A game that draws such flights itself says `handMoves: { plays: 0 }`.
- A card UNDO gives back to the hand goes home in 170 ms, from where it lay on the page, or out of the discard pile where it
  lay nowhere any more, and it is heard as a card put back is (`touch`: "back"). `handMoves: { undone: 0 }` for none of it.
- `GameClient.handMoves` gives other times, 0 for none of one, or `false`: each stands where the page puts it at once. Nothing
  moves with motion off or at Instant.

A card that flies (a `card` beat) is a copy of the card the page draws, as large as it was seen there. What a page draws beside
the card, over it, flies with it when an element round both is marked `data-flies`; hide your own pieces while the card is away
with `visibility: hidden` on a child of that element (`useFlying`). Cards that leave the hand one close behind another stand as
they stood till their own time, and a card drawn turns to its place while the row still makes room.

### How a number changes

A whole number marked `data-value-of` counts to what a step made of it: 45 ms for each one it changes by, 300 ms at most, at
the player's speed (`src/ui/numbers.ts`). Where the page turns meanwhile, the next page's number of the same field counts on
from the last one. Nothing is asked for.

- It counts only what has happened. A number that says what a held card would do changes at once, and so does every number after
  an undo, with motion off and at Instant.
- `data-value-waits` on an element holds the numbers inside it at what they said. Take it off and they count: money that comes in
  coin by coin starts with the first coin. The page is not idle until it is off.
- `data-value-said` on an element is for numbers the page said before they came true, as what a held card would do: they stand at
  once, for they are no news.
- A number your page counts itself is left to it. `GameClient.counts` gives other times, or `false`.

On a plate, what a blow took stands pale on the bar and then runs out, and Block's shield opens its own room beside the health.

## A thing offered

`<ThingOffer thing actionKey width take />` (`src/ui/Offer.tsx`) draws a trophy to take: its picture, its name and what it does,
the whole of it the button. `words` puts the game's own drawing in place of the text, for one that names a card and can show it.

## Before the script

A game's script takes five seconds and more on a poor line. The build draws the title in Node, for each size and for what a
browser keeps, and puts it into the page (`node/early.ts`, `src/app/early.ts`). A press on any of its buttons is kept, the button
lit, and made once the script stands. The title's letters and the script are asked for after the title itself, and the script
starts once the title is on the screen. Its words wait for their own face, three seconds at most, unless the `FontFace` says
another `display`. A game does nothing for all this. It loses it where its title cannot be drawn in Node, and the build says so.

Somebody new reads the opening story before the script too (`node/early-story.ts`, `src/app/early-story.ts`). The build draws its
pages as it draws the title, and writes them into a file of their own, 16 to 65 KB, which the title asks for with the first page's
pictures. On a slow line both come before the script, and the script's files behind them a few at a time, so that a page he goes
on to has the line first. A press on REGULAR or HARD goes to the first page once its pictures can be painted, or after five seconds
with their small copies. SKIP and the last CONTINUE lead into the run and wait for the script, their button filling. The script takes
the story over on the page he is on, and nothing on it moves.

- A game does nothing for it. Its story waits for the script as before where a page of it cannot be drawn in Node, is another in
  another run, shows other pictures at another size, or is laid out by what its lines measure: the build says which in one line.
  So `Intro.draw` counts from `box`, never from the window, the run or a measured word.
- It is drawn at the sizes most windows give and read between them. What a page lays out in steps (a whole number of px, a size
  tried until its words fit) may then lie some px elsewhere than on the script's page. There the page before the script stays on
  the glass until he goes on, so he sees nothing jump. It stays too where a game's own page does something as it comes up (its
  figures act): what he has read once does not begin again.
- No hook runs in Node. What one puts on the page's root, as a game's own times, is not there before the script: a story's page
  carries what it counts by itself. A picture that acts is drawn there whole, as it ends (`typeof document === "undefined"`).
- It is told to nobody who has begun a run, has a save, or has chosen another speed or livelier moves.
- `YARD_GAME=<id> node_modules/.bin/playwright test -c gfx/playwright.config.ts input/story` (in `packages/shell`, on a finished
  build) compares each page before and after the script comes, to the pixel, by mouse and by finger in both engines.

## Pictures

- No picture is sent larger than it is drawn: twice its widest at 1728 by 934. `sent` names a game's own rows, by how its
  pictures' names begin (`src/art/sent.ts`). `node gfx/drawn.ts --game <id>` measures what is drawn.
- `nextPictures(obs)` lists what the player meets next, nearest first. The shell fetches it behind the page, one at a time.
  Absent: the introduction, the cards he carries or begins with, then the wiki's cards, trophies and foes. In a fight, what
  the fight is drawn with comes before the stories of the stops after it.
- Music that is files comes after what is seen (`src/audio/player.ts`). The track of the page he is on is asked for once the page
  has its pictures. One nobody has heard yet is let go as its page is left, or as the page waits for a picture again. What
  `GameAudio.fetches` and `soon` name comes one at a time, after all of `nextPictures`. A game writes nothing for this.
- Until a picture is here its own very small copy stands in its place, soft and in its colours (`src/art/small.ts`). The
  build makes one of every picture of the page over 6 KB, a game's together under 60 KB, and says what they weigh. A game
  writes nothing for this. Until the copies are here, 1 to 2 seconds behind the title, and for a picture without one, the
  frame shows the drawing in code that stands in for it (`ArtTable.standIn`).
- A game that would rather choose its copies has a `client/small.ts` and gives its `?sheets` as `ArtTable.small`: which
  pictures, how large, which first. No drawing in code stands in for those: a place whose copy is not here yet is empty.
- What only a fight needs (a 3D stage, a library) comes behind the title: `src/app/later.ts`. A stage that stands on the title
  has its canvas behind the title's own pictures. A small picture that part makes for a page (`laterStills`) does not hurry it:
  the story's pictures and the page's own come first. The wiki comes once the first page of the run has all its pictures, on a
  title he has stood on for two seconds, or at once as he points at its button.
- The end of a build says what the title is drawn with, in KB as the site sends them, and names its largest pictures where that
  is over 1000: 3.3 seconds of a line of 300 KB a second (`node/weigh.ts`). It is advice. What a first fight fetches is not in it.
- A page waits for its pictures by itself, five seconds at the most, and the page before it stands until then. What cannot be read
  off it a game names in `needs(page, obs)`: [turns.md](turns.md), "A page comes whole".
- `comesIn: true` has a run's first fight come in as any later one does, its foes and then its cards, from how the engine
  says the run came to it (`Engine.begins`): behind the introduction or the Tutorial. Absent: they stand there.

## What holds a page still

A graphics card can hold a page for seconds, and no machine here has one. On the owner's Mac no picture came for 2.3 seconds
after the press on HARD (2026-12-25). The shell does its part by itself; a game that paints on its own has to mind the first.

- Pixels read back from a canvas: `getImageData`, or a canvas drawn into another that is read. The page waits until the card has
  done all it was given. A canvas made with `getContext("2d", { willReadFrequently: true })` is painted in the page's own memory
  and waits for nothing (`keepPainted(canvas, paint, true)`). One that is painted from a WebGL stage gains nothing by it: those
  pixels come from the card either way (measured by Moult's lead, 2026-12-25). It is read once and kept, best while a page turns.
- A page painted for the first time. The browser makes a small program for each way a thing is painted, some forty for a fight's
  page, and paints nothing else meanwhile. Under a story that covers it the page comes strip by strip from its foot up
  (`src/app/Under.tsx`). That suits a page of wide rows: in Last Train 16 to 40 programs fall on one picture, and 42 to 56 with upright
  strips. Upright strips suit cards that stand side by side, and a game asks for them with `paintedFrom: "left"` in its `intro`: 12 to 14
  on one picture in Moult where it is 17 to 22 from the foot, 7 to 9 in Only Skating where it is 12 to 14.
- The first audio context. Chrome asks the machine for its sound then. The shell has it asked before the first press (`src/audio/awake.ts`).

To see it here, start Chromium with `--enable-gpu-rasterization --ignore-gpu-blocklist --use-gl=angle --use-angle=swiftshader`, so
that it paints as with a card, and write down the time between two animation frames after a press. A trace with `gpu` and
`devtools.timeline` in it names the call that waits.

## Looking at a page

`index.html?hooks=1&motion=off` gives `window.__yard`: `frames()` lists every page the game can be put on, `loadSave` and `place`
open one, `act(key)` plays. Browser tests are `gfx/input/*.spec.ts` for the mouse and `*.touch.spec.ts` for a finger in both
engines. A script that drags asks `holding(page, to)` (`gfx/holding.ts`) where the pointer has to be for what it holds to lie over the
point `to`: a card taken by its corner has its middle elsewhere.

`pnpm yard slow --game <id>` opens the game with Chrome's own brake, 130 KB a second and 350 ms there and back, as the site serves
it. It presses the first way into a run as soon as that is there and says two numbers: the seconds to the title, and from the press to
the first page that is **whole**, the story a run opens with too. Whole means that no picture in sight is on its way, no frame shows a
stand-in (`data-art-coming`, or `data-art-waits` for a drawing that still lacks a file) and no page says it is loading. What goes on
loading under a story that covers it is not half. Then it says what the numbers are made of, the longest time something was seen half,
and the music: what it weighs, when it came and when it was heard. `--site DIR` takes a finished build, `--at URL` a page served
somewhere, the live one too; `--warm` adds a second visit, `--after 3000` looks at the title for three seconds first, `--music` watches
until the music is here, `--out DIR` keeps a picture of each second. The weak place: a picture that code fetches and draws on a canvas
is known by its request alone, so a game that fetches ahead by code should give that `fetchPriority = "low"`.

`pnpm yard hand --game <id>` reads the hand and every list of cards as a pointer meets them, in three windows at once, in a
minute or two (`gfx/card-manners.ts` says what is asked of them). For a page that is open already, `cardManners(page)` there
gives the same lines. What it could not read (the hand of a game whose fight is no engine's here) is a line of its own, `not
looked at: ...`, and is never counted as well.
