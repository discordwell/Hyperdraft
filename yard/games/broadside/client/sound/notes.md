# Sound: what was decided

One line a decision. Hear it all: `design/broadside/sound/index.html` (`node build.mjs` there makes it again; `node build.mjs look.ts <out.html>` makes the page that draws sounds as pictures and numbers).

- Plug: `audio: SOUND` (`sound/index.ts`) in `client/index.tsx`, and `sound` (`sound/mouth.ts`) among the options `client/board.tsx` gives `mountFight`.
- Two players: the shell plays what a step of the run brings; a turn is one step, so what happens inside it is said by the board, through a second player of the shell's own kind.
- The step says `load`, not the board: only the state knows how many cards the side holds. The board says the wheel.
- What a turn brings (won, coins, the end) is held until `now`: the shell lands every event as the turn begins, and the win was heard before the honk that won it.
- Undo is heard from its button: the shell lands no event for it.
- Everything is in F. The horn is F and A, as a car's is, and no chord of a bed has an E beside its F.
- A honk goes off horn by horn down the hull, and each horn is also a gun: it starts as loud as a car and ends as loud as a ship.
- The guns duck the horns that already blow, or the two notes drown.
- Both sides at once adds C and D: a train's chord.
- Three takes of each honk: plain; with a beep-beep (small) or one tiny late horn at the stern (full); from the stern forward.
- Sizes are 11, 7.5, 4.5, 2.5 and 1 dB under the loudest: a beep must be small for a full side to be big.
- Three cards into a side play F, A, C: a full side is a chord.
- Every driver has a horn of its own; a kind without one gets the Sunday driver's.
- A hit on you is the same hit from inside, with the crockery; 20 or more takes the bumper off.
- Tyres and scrapes are noise pressed through narrow bands that slip: clean tones sounded like a synthesiser.
- A won fight ends in "shave and a haircut", the last two knocks on the ship's horns, and its coins.
- Beds are 107 to 160 s and about 20 LUFS under full scale, the map and gas stations 4 quieter; a full honk stands about 10 dB over them.
- A boss's bed is its road's own, note for note, with more on top.
- A gas station plays its road's tune through a ceiling speaker, over a fridge.
- A bed is worked out with its last 5 s before its beginning, so its join is not heard; four are kept.
- A browser that cannot pause an offline context (Firefox) plays the bed straight in and lets the room fade at the join.
