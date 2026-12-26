# From one page to the next

A page used to change in one frame. Now the page that goes is kept as a picture over the page that comes, and fades off
it. The page that comes is live from its first frame: it takes presses, its figures move, its numbers count. Nothing has to
be written for it, and `GameClient.turn: false` puts the cut back.

- From one page to another: 220 ms. Where only a drawer or a panel over the page comes or goes: 140 ms. Half of it at Fast,
  a cut at Instant and with motion off, and in a browser without the View Transitions API (before Chrome 111, Safari 18 and
  Firefox 144).
- The picture goes only once the page that comes is on the glass, however long its first frame took, and so does whatever else
  the turn moves. The page's clock stands until then, so its replay and its stage begin at their beginning too.
- `__yard.idle()` is false until the turn is over. A game that shows a step before it takes it (a boat that sails to the stop he
  pressed) calls `setsOff()` (`src/ui/under-way.ts`) as it begins, and what that returns right before it sends the step; else the
  checks find the page idle, the run where it was, and call the press refused.
- **A page that is being left shows none of the next one's moves.** While a step plays that leads to another page, the
  model's `legal` holds only what stood on this page already and does the same on both (the other cards of a shop). The rest
  comes as the picture changes: with a `cut` beat, else at the end of the step. In a fight that goes on every move is there
  at once, for the next card is played in the middle of the last one's blow. A page that lists whatever else is legal needs
  no rule of its own for it.
- After a step that is not the player's own (END TURN, a stop of the map), what commits holds still for 300 ms, so that a press
  meant for the turn that played does not land in the next one. The moment counts from when the page it led to came, or from
  the press that last hurried it, and a mouse that came from elsewhere, a card and a drawer are taken in it, as they are while
  the step plays. A control a game draws without its `data-action-key` meanwhile is still known by its `data-control`.
- In a game that holds a new control for a moment (`GameClient.settleMs`), what his last press brought up takes his next one
  at once, however late the page came, unless it lies where he pressed or that press was a card of his hand.
  What he puts down himself and may take up again at once, a card laid on a game's own board, carries `data-at-once`, and the
  click that lays it calls `swallowAgain` (`src/ui/click.ts`), or a double click would lay it and take it back. A control that
  is only put elsewhere in the page's list, as something comes before it, has not come up.

## A page comes whole

On a poor line a page used to come with its words, and its pictures dropped in one after another. Now the page that goes stands,
the button he pressed still lit, until the page that comes has everything one sees on it (the Mac, 2026-12-24;
`src/app/whole.ts`). After five seconds it comes as it is, each picture that is still on its way in its small copy or in the
drawing that stands in for it. A game writes nothing for this. Where nothing is missing a page comes as it always did.

- What a page lacks is read off the page itself, which is drawn unseen under the picture of the one that goes: each image in sight
  that is not here or not unpacked, what its code asks for with `askFor(url)` (`src/art/coming.ts`), and a part of the script it
  says is loading. On a slow line also the pictures its sheets lay in it (a ground, a frame, a mask), and its stage until that
  has drawn. Nobody waits for the lower rows of a list, for what lies under a panel, or for what stands there wholly clear.
- A page with nothing to show before its part of the script is here is waited for however long that takes, and its pictures have
  their five seconds from then on. The shell's own page that says the game is loading (`src/app/waiting.ts`) is one; a game's own
  draws `data-loading-page="bare"` until then.
- **The page he leaves is alive, and the control he pressed fills on it,** until what the next one cannot be drawn without is here:
  what `needs` names (below), and the stage of a fight with no story and no panel over it. Then the next page is drawn, under a
  picture of the one that goes, and fetches what it shows. On that picture nothing moves: the control stays pressed. What has a
  card in it does not fill, nor does a control that is over a quarter of the page.
- Until it is seen nothing on it moves, plays or sounds, and no press does anything. `data-waits` stands on `<html>` meanwhile.
- **The title before the script fills his button.** A press there waits longest: for the script, and then for the page it leads to.
  The button is pale, a first piece of it bright, and it grows bright from left to right as the files come
  (`src/ui/press-fill.ts`), whatever the game draws it as. The other buttons go to half their strength, so that it is the lit one
  of its row, and the line at the page's foot goes. A control the game itself masks (`mask`) does not fill, and there the line
  stays. The pale part lets 40 hundredths of the ground behind it through. Where that is black and the button's words are dark,
  give the button's parent a paler one: `div:has(> [data-press-fills]) { background: … }`. Where a game's own sheet holds its
  buttons at full strength (`opacity: 1 !important`), it says itself that the others step back:
  `:has(> [data-press-fills]) > button:not([data-press-fills]) { opacity: 0.5 !important; }`.
- `GameClient.firstFiles` names what a run's first page needs that no `import` of the page's own script brings: a table that is a
  script of its own in a frame, a worker that has to answer first. It gives the addresses `?worker&url` gives, the most important
  first. They are fetched while the title stands, behind the page's own script, and the button counts them.
- That title is no picture. It stays as it is over the page that comes, in a `<body>` of its own after the page's, until that page
  is whole; then it gives way as any page does. So a rule that begins with `body` or `html` reaches both, one that asks what stands
  on the page (`body:has(.story) .shore`) asks each for itself, and `html[data-waits]` dresses the title as well. A title that
  hands something it has drawn on to the next page (a canvas, a layer) hands on a copy: taken off the title it is gone from the
  one that still stands there, and on a slow line that stood empty for three seconds.
- The opening story read before the script ([pages.md](pages.md), "Before the script") stands over the script's page in the same way,
  until that is whole, however long it takes: he has all of the page already. A press on it goes to the script's page.
- `GameClient.needs(page, obs)` names what cannot be read off a page: what is painted into a canvas, or what an opening plays with.
  It is a list of addresses, the most important first, fetched in that order and before anything else. A promise may stand in the
  list for what the game fetches in a way of its own. `null`: nothing. The names are those below, `intro` and `over:<panel>` too.
- An opening that plays asks `hasCome(url)` for its pictures as it begins. Where one is not here the five seconds are over, and it
  is left out.
- What a page draws unseen for the next one shares the line with what he looks at. Draw it once it has come:
  `useHere(urls)` (`src/art/use-coming.ts`) says when, and asks for nothing itself. `askFor(url, false)` is for a file that is on
  its way and not to be seen yet.
- A game with no stage of the shell's says `stage: { pages: [] }`, or 170 KB of stage are fetched for nothing.
- `pnpm yard slow --game <id>` opens the game on the owner's line and says what a page waited for. A page with `?hooks=1` has no
  title before the script, so its first seconds are not those of a player.

## A turn in the game's own manner

The shell gives the time and no look. How long each turn takes is one function of the client:

```ts
turn: (from, to) => (from === "run" && to === "fight" ? { ms: 420 } : to === "ending" ? null : undefined)
```

`null` is a cut, `undefined` the shell's own. The names: a page's kind (`title`, `newRun`, `run`, `fight`, `reward`, `rest`,
`ending`), a service's own (`service:shop`), and what lies over a page (`intro`, `lesson`, `over:<panel>`, `drawer:<name>`).

A page that shows one thing after another, as a fight's card and then its trophy, turns between them once its route says
which part stands there: `route: () => ({ view: "reward", part: "trophy" })` is the page `reward:trophy`.

What it looks like is the game's sheet. While a page turns, both names stand on `<html>`:

```css
/* The page that goes, a picture: here it folds up from its foot. */
html[data-turn-from="run"][data-turn-to="fight"]::view-transition-old(root) { animation: my-fold var(--turn-ms) ease-in both; }
@keyframes my-fold { to { clip-path: inset(0 0 100% 0); } }

/* The page that comes, live under it. */
html[data-turn-from="run"][data-turn-to="fight"] [data-region="app"] { animation: my-rise var(--turn-ms) ease-out both; }
@keyframes my-rise { from { translate: 0 24px; } }
```

- `--turn-ms` is the turn's time at the player's speed. `--turn-x` and `--turn-y` are where in the window the last press was
  made, for a page that opens out of the place he pressed.
- Both names are there from the moment the page that comes is, so a rule for it never bends the page that goes. Until then,
  while the browser takes its picture of that one, the two ends stand on `<html>` as `data-goes-from` and `data-goes-to`: a
  sheet that gives a piece of the page that goes a `view-transition-name` in some turns only asks for these.
- `[data-region="app"]` has a `transform` of its own. Move it with `translate`, `scale`, `rotate`, `opacity` or `clip-path`.
- There is no `::view-transition-new(root)`: a page drawn as a picture takes no press, so only the page that goes is one.
- A piece that stands on both pages moves from one place to the other when it has the same `view-transition-name` on both.
  One name stands on one element at a time, or the browser drops the whole turn. The piece takes no press on its way.
- A page's sound (`GameAudio.page`, `over`) is asked for as the page that comes is on the glass, so it falls with the first
  frame of the turn.
- A test that stands in for the store and answers `getSnapshot` itself also answers `undefined` for `page`. The page is
  drawn from `store.page`, which holds still while a turn runs, so it would draw the real store's page.
