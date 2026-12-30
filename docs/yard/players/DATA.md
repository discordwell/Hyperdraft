# The page as data

`show --json` prints what a player can know at that moment, as one object. The text of `show --all` is made out
of that object and out of nothing else, so whoever reads the one misses nothing of the other (BRIEF 5.174).
What each part is called and means stands in one file: [`yard/packages/protocol/src/page.ts`](../../../yard/packages/protocol/src/page.ts).

From `yard/`, for every game on our core:

```
pnpm play:session new  --dir D --seed N --game moult [--hard]
pnpm play:session show --dir D --json            the page
pnpm play:session show --dir D --json --does     the same, with what each act of a fight would do now
pnpm play:session act  --dir D --json "play:2:e1; endTurn:"
pnpm play:session wiki --dir D --json "Deer Ked"
```

An example: Moult, the first fight, after a card and a moult, with `--does`. Cut short where a "…" stands.

```
{
 "version":1, "form":"all", "line":3,
 "calls":{"health":"health","block":"Shell","energy":"energy","money":"pearls", …},
 "run":{"act":1,"day":1,"difficulty":"hard","health":{"now":68,"most":68},"money":10,
  "relics":[{"name":"Bit of Fence","says":"The first time each fight you end your turn Soft, foes deal half damage until your next turn."}],
  "deck":{"n":11,"cards":[{"id":2,"name":"Cut","cost":1,"says":"Deal 6 damage.","better":{"cost":1,"says":"Deal 6 damage. Might counts twice."}}, …]}},
 "at":{"place":"fight","name":"Snail-hunter and Ked","turn":1,
  "you":{"energy":{"now":1,"turn":3},"block":0,"statuses":[{"name":"Might","n":4}]},
  "foes":[
   {"id":2,"name":"Deer Ked","health":{"now":20,"most":20},"block":0,
    "rules":[{"name":"Stays on","says":"If its bite reaches your health it sheds its wings and stays on: 4 a turn, past Shell, until you moult."}],
    "move":{"is":"meant","says":"Bite 4","hits":[{"damage":4,"times":1}]}}, …],
  "incoming":{"damage":7,"past":7,"after":"after Shell"},
  "own":{"moult":["Shell 0 of 35, an old shell of 22 lies there.", …]},
  "hand":[{"id":9,"name":"Crusher","cost":2,"says":"Deal 26 damage. (Might ×3)","cannot":"it costs 2 energy and you have 1"},
   {"id":2,"name":"Cut","cost":1,"says":"Deal 10 damage."}, …],
  "piles":{"draw":{"n":6,"hidden":6,"cards":[{"id":1,"name":"Cut"},{"id":3,"name":"Cut"}, …]}, …}},
 "acts":[
  {"id":"play:2:e1","says":"play Cut #2 -> Snail-hunter 1","does":["Snail-hunter is hit for 10 and it takes 10."]},
  {"id":"endTurn:","says":"end turn","ends":true,"does":["She gets down behind the hurdle.","Snail-hunter hits for 5 and you take 5.", …]}, …],
 "map":{…}, "words":[{"name":"Soft","says":"You have no Shell."}, …]
}
```

- **What you can do** is `acts`. `act` takes an id or the words, several with ";" between them. An id stays the same
  whatever is done before it; a number out of the printed list does not.
- **What `acts` leaves out:** where a fight has too many ways to list, `more` names their kinds ("play", "act", "end",
  "answer"). They are typed like those listed: several cards in one Work of Delve!, an ink of Pelagic's with other
  cards, an answer to a look at the pile in another order. What can't be done is refused with why. Where the turn's end
  goes along the hand (a card that stays, tools that act), the cards named after an end lie first: "end turn, Duck first",
  "end turn, Duck + Nip first"; `words` says so once, with cards of that hand. Between fights,
  `at.settings` has what can be set as often as one likes; `act` takes those by their ids too.
- **An id names the button** and not what it comes to: what turns a thing on and off again can have one id for both
  (a card kept or let go of in Santa Claude), and `says` tells which it is now. So do not send an act twice when its
  answer got lost: `line` in `show --json` is one higher for each act that was done.
- **Where the map leads:** `map.next` has the stops you go to next, also while you are not done where you stand. You
  can go to one now if `acts` has it ("travel:2b").
- **`act --json`** prints `did` (each act with what happened), `stopped` where not all was done (which command, why,
  whether it was refused, what was not done) and then `page`, the page after it.
- **What the page hides** is left out or stands as hidden, with why: a foe's move (`"is":"hidden"`, and `hides`), a stop
  of the map. The piles are sorted by name; how they lie is not in it, and neither is the seed.
- **`--does`** plays each act on a copy, as `try` does, and says only what comes whatever the hidden things are: first
  what happens, line by line, and then what is otherwise on the page after it, with what it was before ("(was 12)"). It
  is asked for because it takes time: in the middle 0.1 to 1 second for a page, by game, and 12 seconds for the longest
  hand we met (199 acts, Harrow).
- **What an end of the turn leaves** when you next act has `leaves` of that act, for a game whose page foretells it (Last Train,
  whose carriages work once more as your next turn starts).
- **What one game alone has** stands under `own`, by its module's name, in sentences.
- **What a page says only where one points** stands beside what it is about: a card's `kind`, how near the turn is to a wild
  (`you.wild`), what a foe's blows come to where that is not what its move says (`move.lands`), why it calls no more (`move.limit`),
  what stops a track (`rival.stops`), what holds of a list of settings (`over`). A game that has none of it leaves the part out.
- **`wiki`** has what the page's own wiki has: a foe with its turns, a card and what it becomes, a word, an event, or the
  answer to a question. Its first call in a run takes up to 40 seconds. A run begun with `--knows page` has none. A few
  things the page's wiki keeps to itself until you have met them, such as a last fight: then `ahead` says so, and
  `--anyway` tells them, as the page's own button does.
- **The version** goes up when a part changes its name or its meaning. A new part does not raise it: pass over what you
  do not know.

**HOLD FAST** has a session of its own, `node packages/players/bin/hold-session.ts`, whose `show` and `act` take `--json` and
`--does` too. Its page has the same parts; what only this game has (bays, grip and pull, cubicles, the lights, what comes if
you end the turn now) stands in `run` and `at` as data, and [`yard/packages/players/src/hold/page.ts`](../../../yard/packages/players/src/hold/page.ts)
names each. Its `acts` are all there are. The text leaves out those that are `alike` (just like one it lists) and those that
are `unlisted` (another container, another cubicle: a choice of their own); one with `undoes` takes back the last act. An id
belongs to its page: `home:c1` is another act at another stop, and a call stops where another page comes.

**PONDEROUS** has one too, `node packages/players/bin/broadside-session.ts`, with the same options. A place there is
`{"ahead":3,"starboard":-2}`, from the middle of her as she lies now. Bays, ships that are out, ways of torpedoes and what this
End turn and the next bring stand in `at`, named in [`yard/packages/players/src/ship/page.ts`](../../../yard/packages/players/src/ship/page.ts).
An order's `comes` is what the turn comes to otherwise with it; those `unlisted` or `alike` have it with `--does` alone, which
takes 5 to 8 seconds in the middle of a fight and took 24 at most (607 acts). Every id is one command: what gives a thing back at
a foundry has its own, `back:buy:x`, and a ship's has its kind behind its number, `send:s2.fighters:f1`, for after an Undo
another ship can be s2. With a captain there, `after.damage` is the most that the game's own search has found (`searched`),
and now and then he takes more.

**Put It Down** too, `node packages/players/bin/put-it-down-session.ts`. What only this game has (who sits where on the lid and
on which slope he slides, both ends with their rungs, who is still behind the doors, the lift, what ending the turn would break and who comes then) is
named in [`yard/packages/players/src/pid/page.ts`](../../../yard/packages/players/src/pid/page.ts). `tried` has what a key or a pull would do, without `--does`.

**Make Them Work!** too, `node packages/players/bin/make-them-work-session.ts`. Both rows with what each does and would do, both buttons with their notes, who comes
down tomorrow and the calendar are named in [`yard/packages/players/src/mtw/page.ts`](../../../yard/packages/players/src/mtw/page.ts). `tried` has what an act would do. Of the
many ways to relocate somebody, or to pair two of a long row, it is there with `--moves` alone. `open --dir D FILE NAME` begins from a saved run, as `games/make-them-work/players/states.ts` writes them.
