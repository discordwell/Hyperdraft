# The rule book inside a game

A game's words live in `yard/games/<id>/wiki/`. The build reads them with the game's own pack, so numbers, cards, trophies and
foes are never written twice.

| File | What it holds |
| --- | --- |
| `terms.ts` | Each rule word: its popout (`short`), its page (`page`), the forms a text may use, what else a player may call it (`asks`) |
| `index.ts` | The wiki as a whole: how the game differs, what is held back until a run has met it (`foldsFrom` by act, `comesBack` for a boss that rises again) |
| `questions.ts` | Questions a page leaves to be worked out, each with its answer and the other ways to ask it. **Each has a proof**, a fight played by a test |
| `examples.ts` | Fights played step by step on a page, each held to the engine |
| `plan.ts` | Turns the page to plan a run from on. A game on core exports `own`, what its pack leaves out (`{}` where that is nothing). A game with rules of its own exports `plan`, whole |
| `hints.ts` | What the game's people tell a player beside the rules: how to play, ways to win, a beginner's mistakes, a line against each foe ([below](#hints)) |

The wiki inside the game is drawn from one file made of all this, `wiki/entries.json`, once the folder has an `entries.ts`:
[wiki-entries.md](wiki-entries.md).

Leave one out and the rest stands. Delete `plan.ts` and the page and its button are gone.

In the client: `terms`, and `wiki` for what the pages draw with the game's own parts (`WikiParts`: a card's face, why an action
is refused, which page a tooltip's title leads to). `tutorial` is a few steps, each a few words beside
the thing to touch, for a game whose Tutorial is one whole fight.

A game has one Tutorial, of four kinds (`lessonOf` in `src/game.ts`; a game with two of the first three does not start). All open by a
press on the title or in Settings, never by themselves, and are left at any moment ([starts.md](starts.md)). They are kept apart, for the
kit to make one of: each leads in its own way.

- `lesson` (`src/lesson/`): the kit's. Positions of the fight with only the step's orders open, and a heading, a sentence
  and Next in the run bar's place. `harness/ground/client/lesson.ts` is one of three steps.
  An order that ends the fight ends the step: the page keeps the last board, one that won it went well, and one that lost the
  run says `wrong` and offers Again. A game that says more of its end has `at` give a position for the page after the fight.
- `coached` (`src/wiki/Coached.tsx`): steps on one fight that goes on from step to step, each done by doing it, with an end
  of its own. The Beast's: `games/beast/client/lesson.ts`.
- `boards`: small boards, one for each step.
- `guided`, or `tutorial` alone (`src/wiki/Tutorial.tsx`): the first fight of a run that is the same for everybody, with the steps of
  `tutorial` beside it. A game that says the steps itself gives `guided: { msg }`, which its slice hears as the fight opens (Last Train),
  or `guided: { own: true }`, where the way out is its own too (Moult).

`boards` (`src/app/Boards.tsx`): up to about six small boards, each one thing to do, said in at most eight words and done by
doing it. A board is a state of the game's own engine (`Engine.starts`), so the real page, cards and rules play it. The next
board opens when the step's `came` says true, the same one again when it says false, and after two wrong tries `at` rings the
whole move. Nothing in it is saved or counted. `?start=<board>` opens one by its name. Delve! has one: `games/delve/content/lesson.ts` and `client/lesson.ts`.

## Hints

The owner, 2026-12-24: every game has a wiki button, and its wiki has a how-to-play, lists of cards and events, and hints.
A game writes them in one file, `yard/games/<id>/wiki/hints.ts`, in one form (`Hints`, `packages/wiki/src/hints.ts`):

    import type { Hints } from "../../../packages/wiki/src/hints.ts";

    export const hints: Hints = {
      play: ["You sail from stop to stop towards a beacon, fight what is in the way, and beat the boss there to light it.", "..."],
      ways: [
        { name: "Hit with your Block", lines: ["Build one large Block, then strike with the cards that deal damage equal to it."], cards: ["moth_shellback", "moth_jetty"], relics: ["moth_chain"] },
      ],
      mistakes: ["You keep Block for later. It is gone when your next turn starts, so block only what the foes are about to do."],
      helps: { moth_1_crab: "Each card you play turns it to its next move. Stop on the light one." },
      pairs: { moth_shellback: { cards: ["moth_glass"], line: "Sea Glass doubles your Block, and Shellback strikes with all of it." } },
    };

| Part | What stands in it |
| --- | --- |
| `play` | Five to eight lines, as one tells a friend: what one does in a turn, what makes it hard, how a run goes |
| `ways` | Three to five ways to win: a name, a line or two, and by id the cards and relics each is built on |
| `mistakes` | About ten. The first sentence says what beginners do, the rest what to do instead |
| `helps` | One line for every foe, by its whole id |
| `pairs` | May be left out. By a card's or relic's id: what goes well with it |
| `asks` | What a player would type for a thing. In `terms.ts`, where it has always been; here only for a game without that file |

Ids are the content's. A thing named in a line is linked by itself; `[Name]` links one that would not be found. Speak to the
player ("you"), in plain sentences. Each line is true of the rules as they are now: `games/mothlight/test/wiki.test.ts` holds
every number in a line to the foe's own. A foe held back until its act holds its line back with it, so `play`, `ways` and
`mistakes` name nobody met only later. `pnpm wiki:check --game <id>` says which foe has no line and which id is nobody's.

A card game outside `yard/` gives the same object as JSON, with its own ids; a deck one plays against stands under `helps`.

## Asking

The box answers from the game's own pages at once, with no line to the site. Where the page is the site's, a model answers
after it from the same pages (`src/server/ask.py`; `HYPERDRAFT_YARD_ASK=off` turns it off, its key stands in the server's
environment alone). It is told which act the player has reached and says nothing of what is held back.

While a name is typed, the pages it may be of are listed. An answer is a place of its own: a page opened under it stands alone,
and the way back leads to the answer. On a phone the box stands in the panel's head, and lets go of the keyboard once asked.

## The frame and its dress

The wiki every game has is one frame, `yard/packages/shell/src/wiki/frame/`, the same in each. A game gives it two things: the
file of its entries, and a dress. The page the player was on steps back, the light goes down, and what has an entry stays lit.

### What a game gives

| What | Where | What it is for |
| --- | --- | --- |
| The entries | `games/<id>/wiki/entries.ts`, or a file `wiki/entries.json` of the game's own making | Everything that is read ([wiki-entries.md](wiki-entries.md)). A game without it keeps the older panel |
| `say.examples` in it | `entries.ts` | What a player may type: a name, a question. The page offers them under "Or ask" where nothing was found, and a test holds each to finding something from the first day on |
| `wiki.frame` | `client/index.tsx` | The dress, fetched with the wiki: `later(async () => (await import("./skin-wiki.tsx")).DRESS)` |
| `wiki.cardFace` | `client/index.tsx` | A card's face by its id. Without it every card is a plain box of words |
| `wiki.meant` | `client/index.tsx` | The signs that stand over a foe at this moment. The answer beside a foe opens with them as **Now**, and the turns after it come from the entries. The tables of turns are made with it too |
| `page` in `useTip(words, { page: "t:land" })` | wherever the game draws a thing | Which entry the thing leads to. This is what lights it; a thing that names no page stays dark |

The dress is one object, `WikiFrame` in `yard/packages/shell/src/game.ts`. Every part may be left out:

| Part | What it is |
| --- | --- |
| `css` | The sheet: the properties below, set on `.wk`, and what this game draws otherwise |
| `Eyes` | What a foe has its eye on, drawn, on its page. It is handed ids of the file's `aims`: Last Train lights those carriages of a small train |
| `Placed` | A card as it lies once it is played, beside the card on its page. Null for a card that leaves nothing |
| `Card` | The card as your own pages draw it, where that is more than the shell's: one that asks for its picture as it is first shown. It is told `nameLeast`, how small its name may get at this width; hand that on to the shell's `Card` |
| `Pic` | A picture you draw yourself, by an entry's address or a name of your own. Give back `otherwise` for all the rest |
| `bare` | Pages of things that get no name tag on the lit page, for they say their name themselves or are a number the tag would cover: `["t:catch", "t:round"]` |

A dress of ten lines is a whole one. Copy `games/last-train/client/skin-wiki.tsx`, which is mostly properties.
`games/moult` and `games/pelagic` have longer ones: a painted book, and paper with stones on it.

The shelf is a thing of your world too: call the picture of a section `section/<id>` (`section/cards`, `section/foes`, …) in
`sections` of your entries, name it in their `drawn`, and draw it in `Pic`. The frame dims it a little and lights the chosen one.
Under 40 px high draw it simpler: a phone held upright asks for 39 by 30. A section with no such name keeps the picture it has.
Last Train's shelf is its train, a vehicle for each section on one rail that runs off both edges (`games/last-train/client/shelf.tsx`).

### What it gets without asking

- the shelf with a tab for each section that has something in it, and the way back to the page
- the lit page: each thing's name, and a short answer beside what is pointed at. The page is read again as something comes to it,
  so a card drawn while the wiki is open is lit too
- the same page as a list, a press on the place over the shelf (`#/now`): each foe with its health, what it does now and next, the
  hand, what is laid, every sign that is there with its line, and last the draw pile and the discard pile by the names your
  words have for their drawers (`drawers`). It says of a thing what the thing's own tooltip says of it
- the line one types in, which finds by names, by looks and by whole questions
- the lists of cards with their groups, costs, rarities and what they do; two cards held side by side; the upgraded side
- a foe's page with its turns on Regular and on Hard, and the act's own place behind it
- what is still ahead, behind one press
- an address for every page (`#/foes/<id>`), the keys, and the layout of a phone

Cards, foes, pictures and signs are the ones the game's own pages draw. The letters and the first colours are the skin's.

### What leads into it from the game's pages

Whatever says a name can be looked up from where it stands: pointed at it gives its short answer, and W, or a press while the
wiki is open, opens its page.

- A thing says its page with `useTip(words, { page })`. Without `page`, a title that is exactly the name of a word, a foe, a
  relic, an event, a stop or a fight is enough. A name that two entries share leads nowhere: give those a `page`.
- A stop of the map leads to what the map says stands there: the boss, a named event, whoever leads a named fight. Otherwise it
  leads to its kind. An unknown stop leads to the page with everything that can stand at one. `RunMap` does this by itself. A
  map the game draws asks for the same page: `useTip(words, { page: useStopPage(stop, map.kinds[stop.kind]!) })`, from
  `ui/RunMap.tsx`.
  A game that hands `RunMap` its own drawing, with sentences in place of the stops' names, says each page itself: `drawn.page`.
- A word that names a stop opens the stop's page. For that, give the stop its `word` in the entries.

### The properties

Set them on `.wk`. What each is without a dress stands in `frame/css.ts`.

| Property | What it colours or sets |
| --- | --- |
| `--w-leaf` | The ground of a page |
| `--w-deep` | What lies lower than the page: the shelf, the tray of held cards, the box a step of How to play is drawn in, the patch under a sign |
| `--w-raise` | What stands a little higher: buttons not chosen, an event's choices, the row of the foe one reads of |
| `--w-line` | Thin lines and edges |
| `--w-ink`, `--w-ink-2` | Words on the page, and quieter ones |
| `--w-paper`, `--w-paper-ink` | What lies over a page, and its words: the line one types in, answers, name tags, what was found |
| `--w-paper-2` | Lines and quiet fields on that paper |
| `--w-hot`, `--w-hot-ink` | What is chosen or can be pressed, and the words on it |
| `--w-bad` | A number that hurts |
| `--w-badge`, `--w-badge-ink` | The small plates: "Boss", what a choice asks for |
| `--w-link` | A linked word under the pointer |
| `--w-veil`, `--w-veil-o` | The dark over the lit page, and how thick it is, from 0 to 1 |
| `--w-shade` | Shadows, and the dark behind words that stand on a picture |
| `--w-faint` | The rows of a table |
| `--w-common`, `--w-starter`, `--w-uncommon`, `--w-rare`, `--w-boss`, `--w-special` | The mark of each rarity |
| `--w-head`, `--w-head-weight`, `--w-head-case`, `--w-head-space`, `--w-head-line` | The letters of names: face, weight, capitals or not, the space between letters, the height of a line |
| `--w-k` | How large names are, 1 being the frame's own size. For a face that runs small or wide |
| `--w-body`, `--w-body-weight` | The letters of what is read |
| `--w-r`, `--w-lean` | How round corners are, and how far buttons lean |

### What a dress does not do

- **Colours** stand as numbers only in a file named `skin*.tsx`. Several games have a test that holds their client to it.
- **Letters** are 15 px or larger on a desk and 12 px or larger on a phone.
- **Marks that begin `data-wk-`** are the frame's. No sheet of a game's own selects by them.
- **Every rule stands under `.wk`.** The sheet stays on the page beside the game's.
- **Nothing imports `skin-wiki.tsx`** but the `later` in `index.tsx`: a dress may then draw with heavy parts of the client, and
  the title does not wait for them (`test/first-script.test.ts`).

### What went wrong before

- The ground of the page is `.wk[data-wiki-ground]` and wants `!important`. The filters over the cards (`.wk-filters`) stay on
  top while the list goes by under them, so give them the same ground.
- A rule for `.wk .wk-tab b` also beats the frame's rule for a phone. Say the phone's size again:
  `[data-form="phone"].wk-root .wk-tab b`.
- The shelf is 124 px wide on a desk and 74 on a phone, and its longest word is HOW TO PLAY.
- A game with a light page keeps light words on its pictures: set `--w-ink` anew on `.wk-act` and `.wk-scene`.
- A patch of colour under `.wk-gl` shows empty where a word has no sign. Name one in `wordSigns` of `entries.ts`.
- A step of How to play has room for two cards beside its number. What is wider together is drawn smaller.
- Costs that are written in words make a button each over the list of cards. `worth` in `entries.ts` gives them as numbers.

### A phone held upright

The games on the shell ask the player to turn the phone, so the wiki never stands upright in them. A client that is not on the
shell and draws the frame itself (`WikiRoot` in `frame/Root.tsx`) may show it so. The frame tells by the box it is given,
whatever `form` its host passes: `wikiForm` in `wiki/room.ts` says `tall` for a box under 620 px wide and at least 1.2 times as
high. The host can ask it too.

- The sections stand in a row along the foot, 66 px high, that slides where it has no room.
- The page under the wiki stands between the line and the foot, its things lit. While something is read, it stands small at the
  beginning of the row, and a press on it goes back to the game. `stoodBack` and `holeOf` give both places.
- What is pointed at has its short answer as a sheet over the whole width, on the foot, or under the line where it would hide
  the thing on the foot.
- A page is one column, two cards stand in a row, and the turns of a fight stand one under another.
- A dress's rules for `[data-form="phone"]` do not reach it. Its own begin `[data-form="tall"].wk-root`.

`packages/shell/gfx/input/tall-page.tsx` is such a client in a hundred lines, and `wiki-tall.touch.spec.ts` presses it in two
browsers. Such a client hands `lit`, what stands on its page, to `WikiRoot` on every page of the wiki and not only on the lit
one: the list of everything on the table is made of it, and so is SEE IT. It may hand over a new `lit` at any time; what is
pointed at stays as it is while the same thing is there.

Three more things it may say of its page, all in `frame/state.ts` `LitPage` and `wiki/lit-thing.ts`. Without them the frame does
what it did.

- `under` on a thing: the head it stands under in the list, `"Yours"` or `"Theirs"`. The heads come in the order their first
  thing is read in. A thing without one stands with the hand, with what is laid or with the rest.
- `piles`: what lies on the page and is not drawn there, `{ name, things: [{ to, tier }] }`. A pile that has the name of an
  `under` adds to that head; the others stand last. Give a pile that is still to be drawn from in an order that tells nothing.
- `reasons`: `{ ask, says }`, why what a question asks about cannot be done now. `ask` is the id of a question in the entries.
  The search puts that question before the others it found and shows the reason, after "Now", over the answer.

### How to look at it

From `yard/`, with the game's pictures in the checkout:

    node packages/shell/bin/live.ts --game <id> --port 4840

It shows the files as they stand, and a saved file is on the page a second later. Go into a fight and open the wiki. A place put
after the page's address opens there: `#/foes/<id>`, `#/cards/<id>`, `#/words/<id>`, `#/how`.

Look at 1728 by 934 and at a phone on its side, 750 by 340, with a page of the game's own beside it: the lit fight, a foe, the
cards and one card, the words, a relic, an event, How to play, and what is found for a question. They are right when the letters,
the paper and the edges are the game's, nothing is lighter than what the game shows, and no name covers a number. Look at each
act's foes as well, for each has another picture behind it.

Then, from `yard/packages/shell`, whether the title still waits for nothing of it:

    ../../node_modules/.bin/vitest run --config vitest.config.ts test/first-script.test.ts

## The wiki on a page of its own

`wiki/` beside the game opens the same wiki without the game, with an address for every place, on a desk and on a phone either way up.
The kit has the page (`packages/shell/src/wiki/own-page.tsx`, `openWiki`) and its build (`packages/shell/node/wiki-page.ts`, `wikiPage`).
A game with a `wiki/build.ts` gives them three things. `games/put-it-down` and `games/make-them-work` do:

| What | Where |
| --- | --- |
| A module that calls `openWiki` with the game's id, its skin, its dress, and what draws a card and a picture there | `client/wiki-page.tsx` |
| Its pictures as small files, one for each the entries name | `wiki/stills.ts`: `sentCopy` (`packages/shell/node/pictures.ts`) makes a small copy of a painting |
| The files written down: `entries.json`, `pics/`, and what `wikiPage` gives back | `wiki/build.ts` |

What waits there opens by what this browser has kept of the game: the act that was reached, and who has stood in a fight. A game with rules
of its own says both in `sort.observation`, `run.act` and `screen.enemies` (`games/put-it-down/client/kept.ts`). `run.difficulty` beside them
has the wiki show Hard in a run on Hard.

## On a page of the game's own

The rules stand in a panel at the right of a desk and over all of a phone. A game that wants them on a thing of its own gives
`views.rules`, a component handed a `RulesPage` (`src/game.ts`): the `title` it is headed with, `dialog` to lay on the
element that holds all of it, `ask` to lay on the place in its head where the box to ask in goes, what `back`, `plan` and
`close` do (null where there is no such way now), and as `children` what is read. The keys, the focus and a press beside it stay
the shell's. Name the head's controls as the panel does: `data-wiki-back`, `data-wiki-link="plan"`, `data-wiki-close`.

What is read has names to style it by: `data-wiki-body` holds it and scrolls, `data-wiki-page="index"` is the list of words
with a `.wiki-row` for each, a page is an `article` with `data-wiki-part="says"` and `data-wiki-part="lists"` in it, and
an answer is `data-wiki-answer`. `wiki.lettered(name, at)` draws a name in the game's own letters, `at` being a `row` of a
list, a `page`'s own name or a `part` of a page; the shell says the name to a screen reader beside it, so what it draws is
`aria-hidden`. The list ends on a whole row as it opens and where a press on the tab under it leads (`ScrollMore`'s `whole`,
which any list can name its rows to). Names in a game's own letters are many parts to draw, so its list opens with the words
that can be seen, and the others come once it stands (`WORDS_FIRST`).

## The page to plan from

`packages/wiki/src/plan/`. `plan.ts` is the contract, `odds.ts` works the odds out and rolls nothing, `core.ts` reads a game on
core, `page.ts` draws it in the game's skin and letters. A game's `test/run-plan.test.ts` holds its odds to ten thousand dealt runs, within
a point. What a map hides under one word is one stop, and what it may be lies behind a press, each with how likely it is.

Its numbers are Regular's. Its section "On Hard" says what Hard changes, read from the pack and the content (`src/hard.ts`); a
foe's own page says the same of that foe. What only a shop sells reads "For sale only" and is counted by how often it is seen.
An address may name a card or a section: `plan.html#c%3Apick`, `plan.html#on-hard`.
Opened inside the wiki (`?in`) it takes the wiki's inks: its paper is the leaf, its letters are the ink, and so on (`PLAN_INKS` in
`wiki/Planned.tsx`). A game that wants it otherwise says so in its plan's `css`, under `:root.pl-in`, and that is what counts.
Each fight's row names its foes and what each can take there, on Hard too where that is another number (`cases.ts` `foesOf`),
as its tile does on the page of fights. In an act the wiki holds back they stay behind that act's press.
Over each list stands how many of those he has found in it a run meets by the end of each act, and how often at least one: of
the words he searched and the way he set (`met.ts`). A card's own page, and an artifact's, says its chance by the end of each
act on the usual way and what can bring it (`chance.ts`); in a game without a plan it keeps the strip of others of its rarity.

What a game adds, each only where its data cannot say it:

| Where | What |
| --- | --- |
| `plan.ts`, `own.hard` | A line for each thing the game's own rules change on Hard |
| `plan.ts`, `own.acts` | Lines said openly of an act, by its number: what its dark does. A line every act has is said once over them all |
| `plan.ts`, `own.fights` | What one fight gives that no other does, by the fight's id: a line after its foes, shut where they are |
| `plan.ts`, `own.pays` | What a stop of a kind pays in an act beside the money core counts, as numbers from least to most: Delve!'s ore, by its metal. The page sums it beside the way he sets (`met.ts` `paidAlong`) |
| `plan.ts`, `mayPay` of a stop | It may pay more than the numbers say, by what he does there: the sum of a way names it. An event has it by itself, and so has a prize with money among its things |
| `plan.ts`, `own.stops`, `apart: true` | A stop of its own for a gift no other of its kind gives: `first: { apart: true, name: "First fight", offers }` for what the first fight alone pays. Without it the offers stand at every fight |
| `plan.ts`, `own.signs` | The marks your map draws its stops by, on the page a run is planned from: `{ fight: "<path …/>", last: …, unknown: … }` by the map's own kinds, each the inside of an SVG 24 units square in `currentColor`. State all of them or none: the page never draws some of yours and some of its own |
| `plan.ts`, `better` of a plan of its own | The game's word for a card made better, as it comes so: "refitted". A game on core has it from its own words |
| `plan.ts`, `look` | The page's colours, faces and corners where the skin's do not do: `round` ("0px", "999px") for its presses, which a skin does not say |
| `plan.ts`, a fold's `who` | Those behind the press by id and chance: the page gives each once, with a way to its page |
| `index.ts`, `flagActs` | The act of a flag that gives away somebody met later, where the flag's own words name nobody |
| `index.ts`, `readings` | For each sentence that says when a foe's own rule puts a move in, whether it says that move comes now, read from its words alone: the check plays fights and holds the two against each other. `"made"` where the foe has made that move already in the player's own turn |
| `index.ts`, `letters` | The game's own letter files with their licences, for its pages on the site: `{ from, files, licences, faces }` (`packages/wiki/src/site/letters.ts`; `games/delve/wiki/letters.ts`). With them, or with a `look`, no page asks another site for letters. Say `faces` where the game has no `look`, and a `size` for a face wider than League Gothic, which the site's headings were set for |
| the game's look, `sheet` | Rules of the game's own at the very end of the built pages' stylesheet (`WikiLook`, `src/site/look.ts`): its faces, what its page is made of, a frame |
| `index.ts`, `lines.called` | When a foe makes a move only the fight sets: "While the fall is empty: ". One text, or a function of the foe and its move |

## Checks

    pnpm wiki:check --game <id>        what a page lacks, which words are cut, which claim has no proof
    pnpm wiki:build --game <id>        the pages as files

    vitest run --project 'game*' packages/wiki/test/build.test.ts    Harrow, 1931's wiki with every check, each worked example among them

Its findings are advice. The rules a page keeps to: it says what a thing does in the words of the card, each fact once, nothing
of a surprise in the open. Advice is welcome and stands in `hints.ts`, never between the exact words.

Whole examples: `games/mothlight/wiki` and `games/delve/wiki`. For one game's own notes: `docs/yard/mothlight/wiki-for-lead.md`,
`docs/yard/four-dollars/wiki-for-lead.md`.
