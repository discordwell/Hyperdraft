# What the tests of this game keep

Written on 25 December 2026 for the one cleaning pass over them (docs/yard/TESTS.md). A line is a fault that was real, something the owner asked for, or a
promise of the game, with the test that goes red when it is broken. A new test needs a new line here. How a page looks is not in this list: it is seen in a film.

## Promises

| What | Test |
|---|---|
| A step leaves the fight it was given as it was; the same act has the same outcome; a fight that was saved goes on the same | `promises` |
| Until it is won or lost there is something to do, and END TURN is there | `promises` |
| What is shown before END TURN is what comes; the squares beside a sign are the weight that comes | `promises` |
| The number over a head while a key or an end is held is what he wants once it is let go, and the sum under it comes out; the piano hangs then as the pull leaves it | `client/foretold` |
| What a rung says of a pull to it is what comes, on the two last floors too; the number on a key is what it takes; whoever slides is one whose sign says so | `client/foretold` |
| A run, a deck and a profile saved by an older build open, with keys that are no more as well | `piano`, `stays` |
| Every trade can be made by whoever has its price, and gives what its key says | `places` |
| Whoever sleeps is woken by a slide and not by music; on wet stairs everybody lets go one rung sooner; at the corner it comes round when both ends have been at their mark, over as many turns as it takes | `afternoon` |
| Who lies asleep on a landing is seen asleep from the first moment: the page waits for that picture | `client/begins` |
| Every stop, every control and whoever a key can be let go on is as large as a finger, on the page, and lies on no other | `reach`, `client/board` |
| The settings on the piano's front have all that the shell's have | `client/pages` |

## The owner

| What | BRIEF | Test |
|---|---|---|
| The same four signs in the corner of every page of a run | 5.138 | `client/pages` |
| A + behind the name of whatever is tuned, wherever it stands; everything can be looked up in the wiki | 5.143 | `client/pages`, `client/wiki` |
| UNDO held ends with the place they came to and its floor (how far UNDO goes is the shell's and packages/run's) | 5.145 | `client/whole-run` |
| REGULAR, HARD and TUTORIAL on the title, the tutorial lit for who has never played; a run is kept when asked | 5.147 | `client/pages`, `client/whole-run` |
| What is picked up shows every place that takes it | 5.148 | `client/board` |
| How many of his keys an offer has to do with, every one it is paid for, and nothing of what no sentence says | 5.237 | `goes` |
| The wiki says what the game does: names and numbers are read where the rules read them, and its answers that were once wrong are held | 5.84 | `piano`, `client/wiki` |
| The wiki holds back what is still ahead: the two ways of the lift, the afternoon, the corner | | `client/wiki` |
| Keys to know this game by among the first three offered in a first run (asked for on 12-24) | | `first-run` |

## Faults that were met, 23 to 25 December

| What | Test |
|---|---|
| One free drag and one press on END TURN ended the whole run on the first floor | `last-press` |
| An end went down one rung a turn, and the most natural first move did nothing | `piano` |
| Whoever got on slid off again before the player could act: turns began with nobody on the piano; by the lift still on the 25th | `promises` |
| Seven of the first ten keys did what the hand does for nothing | `piano` |
| One key alone in a thin deck came back for ever | `piano` |
| What is chosen for a whole fight was drawn in the third of its four turns | `piano` |
| All of the cage's squares were lit, and a stranger waited for something to happen | `piano` |
| Two stood on one place at a shut end; one put into the middle showed a weight he did not put on an end | `promises` |
| Words said one thing and rules another: whoever a key has moved, the Goldfish Bowl, what they can carry next turn, what adds to a crate's hit, whom the music sends home, who hangs over the lift | `piano` |
| 88 became 84 with 4 × 4 under it; 165 was shown, and 153 came; a push down to an end on the floor said half of what it took | `client/foretold` |
| A fight that waited at the lift was begun again by the next build | `piano` |
| A trade said more rungs than are broken | `places` |
| AND AGAIN counted slides nobody could tell apart, and nothing after a push that a key gave | `piano` |
| The last floor before the lift had nothing to do on it for who had no minutes left; a morning spent up between the fights made nobody late | `places` |
| The hardest floor gave one thing, of no use to the deck | `places` |
| The lesson waited for ever once a step had sent the last one home; the last slide of a step was never seen; the piano, just set down, was in their hands again | `seen`, `client/board` |
| A number under another's, under a red square, past the page's edge, behind a crate or a head | `numbers`, `client/board` |
| The page went empty after the lift's last trip; it stopped in the middle of a throw with a crate at a shut end | `client/board` |
| Over a slow line people were gone from the lid, the street of a first run was a black slab, and pictures of later floors came first | `client/board`, `client/begins`, `ahead` |
| An open explanation ate a pull; a key let go over an end went home; a tap on the bare wall played one | `client/board` |
| Nothing said why the widow stayed behind the boy, or who hands a push on to whom | `client/board` |
| A press bought a key nobody had asked for, twice over | `client/pages` |
| A key was not taken while one's own throw still played: run by hand against a built page | `client/take.browser.ts` |
| The runs before said nothing, and people pressed the words | `client/pages` |
| The two on the map were back on the floor they had come from; a kept run's page was empty; 4.75 s without music after a fight | `client/whole-run` |
| Somebody sprang to another place or size, or stood still as he was hit; the knees of the two sprang straight, and under a piano that comes down still on the 25th | `client/meets` |
| The wiki said that minutes left at the lift are gone, and they are kept (31 December) | `client/wiki` |
| Three of the players by whom runs are counted played wrong, and every count was too low | `players` |
