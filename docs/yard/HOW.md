# How a roguelike gets made here

From a sentence to a game the owner plays. For whoever leads one. His words by subject are in
[HIS-WORDS.md](HIS-WORDS.md); everything he ever said, whole, is in [BRIEF.md](BRIEF.md), newest last.

**The first rule: one check and one mend for each build, then it goes up.** We used to spend 46% of our hours checking finished work
and mending it again, and a third making it. When checking passes a third of the hours of making, drop a checker. A tool or a piece of
the harness never gets a second round.

**One question holds a build: can it be played through?** (`pnpm yard playable --game X`.) Everything else a check or a player says is a
line for the lead to read.

## 1. The steps

| Step | What he gets | How long it took the best time |
|---|---|---|
| **1. The sentence.** His message goes whole into `BRIEF.md` under the next number. It gets a lead | "Request 19 has a lead" | 13 min |
| **2. The world.** Three to six, a line each, as a person would say them; none, when he has named it. Toys wear grey until he has picked | Lines to answer | 3 min for six |
| **3. Toys.** Three or four designers, one idea each, one fight as one page: pieces that drag, foes that answer, the result shown before he commits. A borrowed rule is taught in a few moves. No simulation first ([`yard/tools/lead/toy.md`](../../yard/tools/lead/toy.md)) | A link each, when a stranger can play it for five minutes | first 82 min, three by 2 h 23 |
| **4. One becomes the heart.** Asked first: what is always or never done, what do all wins share, where is it safe to wait? | One message, with what is still wrong. He picks; if he is away, the lead does | 2 h 20 |
| **5. The real fight.** See "Two ways in" | The fight on its page | 3 h 8 |
| **6. Act 1,** New Run to its boss, 25 to 40 cards | The game. "Small pool: judge the turn" | three acts in 23 min, once |
| **7. The pool, Acts 2 and 3, look, story, sound,** side by side, in parts | A build whenever something is better | a pool: 10 h |
| **8. He plays.** His run is read within the hour and the worst thing is mended | What changed because of him | |

- **Two ways in at step 5.** A turn of cards starts from `pnpm yard new "<his sentence>" --game X`: a game that plays, at an address, in
  under a minute. A fight with ground of its own starts from the run Student Driver has (`yard/games/broadside/rules/`: map, stops, shops,
  rewards), with a fight of its own put in; say so to the harness's lead first (branch `harness/main`), who moves it to
  `packages/run` in that hour.
- **A world we choose ourselves** is never dreams or light, nor another worn theme (`BRIEF.md` 5.104 lists them), nor what a fresh agent says
  first: ask a few for a hero and a world, and cross out what they agree on. Twelve asked on 12-22 all said salt or tolls, a debt or a tax
  collector, and a disgraced woman called Oda, most with a mule. A comic world is not the safe choice either.
- **Until he has touched the heart, build only what any fight would keep:** the run, the map, the pages. Not a world he has not picked,
  nor thirty cards.
- **No judge reads a toy before he has the link.** Three or four toys: six and two artists put one machine at a load of 65.
- **Dull players prove a toy** in a minute: hide, park, run away, whatever lazy plan it invites. It is good when each loses most Hard
  fights that a player looking three turns ahead wins.
- **With each link go at most seven plain lines:** what is new, then what we think is weak. A fresh agent writes them after playing the
  hosted copy by mouse, on Hard, at 1728 by 934. The link does not wait for them.
- **He decides** the world, the toy, the look, the title, what goes back. **The lead** decides the rest, with a reason in one line.
  **Players and checks write lines.**
- **The first hosting of a game asks him,** until he has said that anything playable may go up at once.

## 2. Cards and foes

**Before the pool, one sentence: the game's own tension,** as a player would say it. Pelagic's is "you are going to take damage, so choose
where". Every card, foe and stop pushes on it, and one that does not belongs to another game. It is the first line of the game's
`own.md`, which `yard new` leaves in its folder. Under it stand the starter's counts: what a fight gives, what is for sale, what you
spend, how an artifact comes, what a hard fight has, how you heal. They are stand-ins. The game answers most of them in its own way, each
with a reason in its world, or it is one more copy: "a bunch of kind of shitty Slay the Spire clones".

Words first, then a toy, then the simulation. When the simulation came first, a card became a row of numbers.

1. **Four designers write cards in words,** each with a frame: families (one act, several purposes), bridges (pairs no card names), rule
   breakers at every rarity, and another model with none. No slots to fill. A pool made so was 24% plain, against 76%.
2. **Each card says** its job in one line no other card has; what I now do next turn that I would not have done; two cards it is good
   with; and what its upgrade multiplies or makes possible.
3. **A job line does not prove a job:** three cards that each had one were one aim card at three sizes. So four readers hand in edits:
   the one who plays 30 offers of three cards and says which were real choices; the one who picks the survivor of each near-copy; the one
   who puts back what was cut for being strong; the one who orders the new verbs and may not remove a card. One editor merges.
4. **Strength has a price, never a cap:** a turn, a place, health, luck. A card that wins for nothing gets rivals first. A middling card
   costs the deck something, or there is no choice in passing it.
5. **An artifact is good by itself in most decks.** What it does with one certain card comes on top; one that is only half of a pair gets
   a use of its own. It may cost something. **A pair that breaks the game stays as strong as it is, and its halves are met far apart:** by
   rarity, act, a hard fight or a price. In Act 1 a player finds the first half of several, or the run is settled before it has begun.
6. **Each foe asks one question,** and shows its plan as an icon on its body. Of one game's 28 foes, one touched the row the player
   builds.

As a guide: a third of the pool plain at most, half of its commons at most; a fifth stays in play or answers something; half the
upgrades change what multiplies. The pool is as large as its jobs.

## 3. Balance

- **Two test players from the first table on:** one takes what looks best, as a newcomer does, and one knows what things are worth.
  `pnpm yard heads --game X` says how far each gets on Hard, in about two minutes. The first sets Act 1, with strangers; the second sets
  the last act. A game with rules of its own writes both in `players/run.ts` (`yard/games/README.md`).
- **The players' lead reads every hosted build:** where runs end, for the strongest player and for one that takes every gift; what wins
  share; what is never taken; what a card taken blindly costs. Lines, never a gate.
- **More than one way to win.** The reading forces each kind of deck and says how often it wins. Several must.
- **The strongest player has an exam:** wherever a person has played, it wins at least as often, and finds the deck that person won with.
  Until it passes, its word on a single card counts for nothing.
- **Every measuring batch has a time limit** and reports what it has when that runs out. One census with none held a game for 104 hours.
- **Answer with foes and rivals.** Foes hit harder before they get more health. A weak card gets its own idea raised, or goes. It never
  gets a plain number added.

## 4. The look

- Codex and Opus each draw the same real frame, and he picks by eye. When Codex is out, Opus starts, Codex follows, and he sees both.
  Give Codex the job in a file and a short prompt; a long prompt drops its stream (and set `stream_idle_timeout_ms=1800000`).
- **A new look starts with a handful of pictures.** If he is awake he sees them before the rest is painted: 34 ships of HOLD FAST were
  painted before he had seen one, and he did not like them.
- Before he plays, every foe of every game stands on one sheet. Two that could be swapped, and one is drawn again.
- Each card's blow is its own: the figure goes there and does that thing.
- The build does not wait for pictures. It starts on stand-ins, and they come as they are done.
- **Whoever paints reads his words about the world first, whole,** and not our summary of them. `own.md` keeps them, and `pnpm art:handoff`
  puts them at the top. He had said bioengineering, and half of HOLD FAST's pictures looked like sailing ships.
- **What stands on one screen is made by one hand.** No new picture comes in a second manner.

## 5. The story

It is the weakest side of our games, and the fault is always the same: "There are a lot of words and they just mean nothing." (12-23) This page
asked for them: a cast that comes back, and a line at every stop that fits whatever came before it.

- **What you do, what you fight and what you see tell it.** A player reads names, rules, costs and choices, and the few words that say
  something true which cannot be seen. No line whose only work is to sound, and none because a page has room for one. Silence is the default.
- **Everything has a reason in its world, and nobody says it.** Asked, the lead gives it in one plain sentence ("the first relic lies in a
  storeroom nobody guards"), and the place shows it. Where there is none, the thing changes, not the text.
- One page for the makers, which no player reads: who you are, who stands in the way, what each act takes, how it ends, and those reasons.
  A person is in the game because a stop or a fight needs them, never to fill a cast.
- A stop says what lies there and what it costs. A line that could stand at any other stop says nothing: it goes.
- Between the acts a picture or a few, with few words or none.
- Before he plays, one writer reads every word of the game aloud in one sitting, takes out what says nothing and rewrites what nobody would
  say. No list, no votes.

## 6. Finished

He starts it again on another day, unprompted. A stranger works the first fight with the words covered. Each boss is feared for
a trick of its own. Several decks win, and no one card does it. Its `own.md` is answered. A given rare shows in under half of runs. END TURN is right. 200 runs by
machine, one by mouse and one by finger find no dead end. Sound, rules inside, his whole window, a phone. No game passes all of it today.

## 7. What is shared

A part is born in a game, built by whoever needs it. The owner of the shared folder lifts it when a second game wants it, switches it on in
every game, and deletes the copies and the switch. A part a game must ask for is not done.

What the shell and the rule book do for a new game, page by page, and the little the game writes for each:
[shell/README.md](shell/README.md).

Each game keeps its fight, its world, words, figures, music and endings, how its map and energy are drawn, the shape of its END TURN, and
its shop and reward pages. **It keeps its economy too:** how many are offered, what is for sale and for what, how an artifact comes. No
count and no price is a rule for every game.

A lane lands on `yard-trunk` once a day: merge the trunk in, `pnpm typecheck`, `pnpm yard playable --game X`, push.

What was taken out is at a tag made just before (`git tag -l 'yard-before-*'`; the old line of stages, gates and readers is at
`yard-before-out-2`): `git show yard-before-out-1:yard/<path>` prints a file, and `git checkout yard-before-out-1 -- yard/<path>` puts it back.

A remark of his is about the game he was talking of until he says otherwise, or his reason holds elsewhere too. Where he once asked every
game for more to buy or gold that varies, he was tired of sameness: each game answers that in its own way. If it is for every game, the shared folder's owner builds it
in and switches it on everywhere. If it cannot be code, it is a line on `HIS-WORDS.md`.

## 8. Who reads what

| Who | Gets |
|---|---|
| A lead | The theme, his message whole, this page, `HIS-WORDS.md` |
| A builder | One page: the job, when it is done, his words about this thing and about the world it stands in, the calls it needs with one finished example, the command that shows it. One job, then the agent ends |
| A designer | `HIS-WORDS.md` and the real cards he names, quoted |
| A painter or a writer | His words about the world, whole, before anything else. Then the thing: what it does in the game, and why it is there. A painter also gets a real frame of the screen it will stand on |
| A fresh player | A link, and "tell me what you see". Nothing else, or they have read our notes |

Whoever builds a page opens it: a quarter of first-try faults were things the builder had not looked at.
