# What a test keeps here

One line for each real bug, ruling of the owner and promise of the game that a test shows: its date, and the test. A new test
has to stand for a line in here; a line without a test says why it has none. When one is worth writing: `docs/yard/TESTS.md`.

## The pages

What a player sees and presses. The checks of the page open the built page in a browser: `node grid/board/build.mjs grid/shadow`
first, all from `play/`.

### Promises

| what | since | shown by |
|---|---|---|
| What stands on End turn and on the ships is what End turn does: numbers, who is gone, by what | 22 Dec | `sight.test`; the page: `held.check` "End turn" cases |
| Every order the rules allow can be given by hand, and is that order and nothing more | 23 Dec | `held.check`, `mouse.check` |
| The same by a finger on a phone, where every order lies on the screen | 23 Dec | `held.check` |
| A press or a drop that was not meant spends nothing | 23 Dec | `held.check` |
| Undo gives back what was there: in a fight, at a stop, after the page was closed, in the run after a lost fight | 24 Dec | `saved.test`, `road.check` undo, `site.check` |
| A run somebody has begun opens in the next build, also one an old build wrote | 24 Dec | `saved.test` with `saved-before-guns.json` |
| A run opened again is the same run: board, numbers, what he has ordered | 23 Dec | `saved.test`, `site.check --match` |
| A run can be played by mouse and by finger from its title to an end | 22 Dec | `site.check`, `road.check` |
| No page throws, and what fails in the picture never holds a fight up | 23 Dec | `open.check`, `site.check` |
| Nothing lies over a word or outside the page, and what can be pressed lies on top | 23 Dec | `view.check`, `letters.check`, `road.check` |

### Rulings of the owner

| what | when | shown by |
|---|---|---|
| "It should also let you undo shopping decisions and choices when you haven't moved on yet" | 24 Dec | `saved.test`, `road.check` undo |
| Letters can be larger, in the fight too | 24 Dec | `letters.test`, `letters.check` |
| "You should always have a map button": the map from every page of a run, and back | 24 Dec | `corner.check` |
| A refitted card has a little + beside its name | 24 Dec | `plus.check` |
| Icons and numbers; the words stand under the pointer, or under a finger that rests, and that orders nothing | 23 Dec | `icons.check` |
| "It can be kinda hard to see what's coming up": resting on End turn plays the turn, and nothing of the fight is touched by it | 24 Dec | `held.check` |

### Bugs

| what a person met | when | shown by |
|---|---|---|
| A stop that was no fight could not be named, and the page stood still | 22 Dec | `road.check` walk |
| With the sound off the page threw, and the turn stood still | 23 Dec, 24 Dec | `silent.test` |
| A worker without a place made a turn stand still | 23 Dec | `films.test` |
| Two strangers let Fighters go right on a torpedo they were allowed to stop, and they went back | 23 Dec | `held.check` net of points |
| Ships let go on his stern, his nose or one of his bays went elsewhere than was shown | 23 Dec, 24 Dec | `held.check` ends of him |
| A press that missed left a ship in the hand, and the next press sent that one | 23 Dec | `held.check` |
| The quick press that sent a ship also pressed the ×2 that came up under it | 23 Dec | `held.check` |
| Orders lay off the screen on a phone | 23 Dec | `held.check` |
| Two taps on End turn: the turn after went by unseen | 23 Dec | `held.check` |
| The last End turn of the lesson of the swing never came to its end | 24 Dec | `held.check` |
| The Railgun shot at nobody and the turn broke off | 24 Dec | `held.check` |
| The signs said "stops it" over any space, though it did not | 24 Dec | `held.check` |
| A gun was laid and End turn still told the fight without it | 24 Dec | `sight.test` with `laid-gun.json` |
| Two of the pictures of the ships were drawn from what had been thrown away, and the page waited for ever | 24 Dec | `compiled.test` |
| The page read again in a match had lost Undo and the look back | 23 Dec | `held.check` |
| On a phone the cards to refit did not go along under a finger | 23 Dec | `road.check` lists |
| The first tap on a card of a list took it | 23 Dec | `road.check` lists |
| A press meant to end a picture took a plate that then lay under it | 23 Dec | `road.check` takes |
| Closing the menu at the stop after a captain told once more that he is beaten | 23 Dec | `road.check` alone |
| Two boxes spoke by themselves as a captain came | 23 Dec | `road.check` meets |
| At a window of 1000 the wiki and the menu lay beyond the edge | 24 Dec | `corner.check` |
