# How a roguelike gets made here

From a sentence to a game the owner plays. For whoever leads one. His words by subject are in [HIS-WORDS.md](HIS-WORDS.md); everything he ever said,
whole, is in [BRIEF.md](BRIEF.md), newest last. What comes back from game to game, and which step of ours makes it, is in [AGAIN.md](AGAIN.md): one page,
read before anything is shown to him.

**One check and one mend for each build, then it goes up.** When checking passes a third of the hours of making, drop a checker. A tool or a piece of the
harness never gets a second round of checking. **One question holds a build: can it be played through?** (`pnpm yard playable --game X`.) Everything else a check or a
player says is a line for the lead to read.

**His words go on whole,** in the minute they come, to whoever can carry them out, and under his message in the game's `own.md`. No reading of them goes
along: what we add is marked as ours and stands apart ([`order.md`](../../yard/tools/lead/order.md)). A remark is about the game he spoke of. What he finds
wrong there is looked for in the whole of that game on the same day, by one agent whose job that is. When it comes back in a second game it goes into
AGAIN.md, and the tool is changed, not this page.

**Before he sees a thing, somebody sees it who knows nothing of it:** the cold look ([`cold.md`](../../yard/tools/lead/cold.md)), one reader, minutes. A telling, a
picture, the pages of a story, cards, a person, a fight, a control, an end: the same four questions for all. It holds nothing up: pictures and texts take a minute or
two, and what is played goes up at once, with the look running beside it. What did not arrive is mended where that takes minutes, or said beside the link.

## 1. The steps

| Step | What he gets | The best time |
|---|---|---|
| **1. The sentence.** His message goes whole into `BRIEF.md` under the next number, and to the head of the game's `own.md`. It gets a lead, who keeps a note for itself of what he asks for in it besides the world | "Request 19 has a lead" | 13 min |
| **2. The world and its story.** If he has not named a world: three to six, a line each, as a person would say them, and each says what one does in a turn. Then one agent who has read nothing but his message tells the story (section 5). He hears the telling before a card or a picture is made from it. Nobody waits for his answer; when it comes, a fresh writer tells it anew, and the words are changed | Lines to answer, then a telling in a few sentences | six worlds 3 min, the telling under 30 min |
| **3. Toys.** Four at once, by four designers who do not see each other's, one heart each, one fight as one page: pieces that drag, foes that answer, the result shown before he commits, WATCH A GREAT TURN. As soon as there is a telling, all four take its words. Each counts what he asked for in his message, and says first what is still wrong with it ([`toy.md`](../../yard/tools/lead/toy.md)). **Beside them the frame of the run,** which is the game itself from now on (`pnpm yard new`): title, map, money, rewards, saves, the last page, with a stand-in fight behind the door for the real one, and ten stub cards | A link each, as soon as it plays | four in 33 min; a run from its title to its end in an hour |
| **4. One becomes the heart.** Asked first: what is always or never done, what do all wins share, where is it safe to wait, what becomes of somebody who never plays a card? All that waits for his pick stands on one page, and a press there reaches the lead at once. If he has not answered when the next step could begin, the lead picks: the one that is understood without a word, and in which nothing else could stand in the thing's place | One page, with what is still wrong | 2 h 20 |
| **Then the world gets a toy.** One paragraph, from his own sentences and the story, of what one would see in the middle of a good fight, the thing the game is about large in it. `pnpm yard picture --game X` asks him one thing at a time. First the hand: that scene in six manners, one his if he named one. Then, in the hand he takes, the thing itself in six designs that differ in shape, in what they do and from where one looks. The design he takes gives the fight, the map, one card and the people | Two numbered pages, one after the other, yes or no. Where he will answer only once, one page (`--once`). If he is away the lead picks, and the pages stay open for him | 15 min a page |
| **5. The real fight,** behind the door of the frame | The fight on its page, as soon as it plays | 3 h 8 |
| **6. Act 1,** from the title to its boss, 25 to 40 cards. Then all games side by side, a sheet each of title, fight, map, reward, shop and settings (`pnpm yard film games`): what two have in common goes from the newer. The first fight that is painted is marked at once (section 6), before anybody polishes it | The game. "Small pool: judge the turn" | three acts in 23 min, once |
| **7. The pool, Acts 2 and 3, look, sound,** side by side, in parts | A build whenever something is better | a pool: 10 h |
| **8. Polish,** before any new card. Each moment of [BAR.md](BAR.md) is filmed on the hosted build (`pnpm yard film`, [how](../../yard/harness/film/README.md)) and marked (section 6). Mended in this order: the first minute, the fight, what a run meets ten times, the rare things; in each, what stands at 0 first | A build for each thing mended | |
| **9. He plays.** His run is read within the hour and the worst thing is mended | What changed because of him | |

- **Two ways into the frame.** A turn of cards starts from `pnpm yard new "<his sentence>" --game X`: a game that plays, at an address, in
  under a minute. A fight with ground of its own starts from the same line with `--ground`: a whole run round a small fight on squares, which its lead throws away.
- **He picks from things and pictures within minutes,** not from pages about them. What had to be invented goes under his page as questions (`--ask`), three at
  most: he may have been there. Nothing more is painted in a hand before its first picture was seen rightly, or he liked it.
- **What runs from the title to the first boss is named at once,** a little broken or not. With each link go at most seven plain lines: what is new, then what we
  think is weak. The link does not wait for them.
- **A world we choose ourselves** is never dreams or light, nor another worn theme (`BRIEF.md` 5.104), nor what a fresh agent says first: ask a
  few, and cross out what they agree on.
- **He decides** the world, the toy, the look, the title, what goes back. **The lead** decides the rest, with a reason in one line. The first time a game goes on the
  public site asks him, until he has said of it that anything playable may go up at once.

## 2. Cards and foes

**Before the pool, one sentence: the game's own tension,** as a player would say it. Pelagic's is "you are going to take damage, so choose
where". Every card, foe and stop pushes on it, and one that does not belongs to another game. It stands in the game's `own.md`, over two
lines: **what only this game does** (its boss, its death, its way of making a card better, its reward, its frame, the things it counts in)
and **what it leaves to others.** A new game reads those lines of all the older ones first; `pnpm yard new` prints them.

1. **Four designers write cards in words,** each with a frame: families (one deed, several purposes), bridges (pairs no card names), rule
   breakers at every rarity, and another model with none. No slots to fill.
2. **Acts first, before any number.** What somebody gets to do in a turn lies under every other currency. Does the card **give** an act
   (energy, a draw, one more hand), **save** one (what is begun goes on by itself), **return** one (what was spent comes back fresh) or **deny**
   the foe one (dead, held, stunned)? How many a fight, and for what price? Two of the four at once is often the best thing in a game, and
   good while another way keeps up with it. Then: its job in one line no other card has, and what its upgrade multiplies or makes possible.
3. **A job line does not prove a job.** Four readers hand in edits: the one who plays 30 offers of three cards and says which were real
   choices; the one who picks the survivor of each near-copy; the one who puts back what was cut for being strong; the one who orders the
   new verbs and may not remove a card. One editor merges.
4. **Strength has a price, never a cap:** a turn, a place, health, luck. A card that wins for nothing gets rivals first. A middling card
   costs the deck something, or there is no choice in passing it. What is always right to do, with no price and no other side, is no choice either.
5. **An artifact is good by itself in most decks.** What it does with one certain card comes on top; one that is only half of a pair gets
   a use of its own. It may cost something. **A pair that breaks the game stays as strong as it is; each half is
   rare, or asks something.** Nothing is kept for a later act to curb it: a great find in Act 1 is what a run is built around (BRIEF 5.236).
6. **Each foe asks one question,** and shows its plan as an icon on its body. A boss shows from the first second what wins it. A puzzle one solves once is a
   fight on the way, never the last one. In the last one every way to win moves one bar, and no rule ends a great turn: a price may
   rise on the way there (BRIEF 5.200).
7. **A card says what happens, in the order it happens,** in one or two sentences one could say aloud across a table. If it needs three, the
   card gets simpler, not the sentence shorter. What a card costs has a name one can count (tokens, hands; never "1 of your limit"). At most
   eight keywords, for what this game is about; the wiki explains each with one worked example and without any other keyword. The whole pool gets the cold
   look, each card in one set situation; what was guessed or taken wrongly is worded anew, or the card is changed.
8. **A combo piece comes with its two ends:** what feeds it and what wants it. Whatever takes a foe's turn away is strong by itself: rare or
   used up, once a fight, and it costs.

As a guide: a third of the pool plain at most, half of its commons at most; half the upgrades change what multiplies.
The pool is as large as its jobs.

**How long the run and how large the pool are decided together, before the pool is written** (BRIEF 5.250; ours and the Spire side by side: [balance/pools.md](balance/pools.md)). A fight, a shop or a boss lays out three to
six cards: 16 such offers show about 55, 25 about 80. Where a run shows as many cards of a rarity as there are, a given one comes in six of ten runs; half as many, in four; two and a half times as many, in nine.
So count the offers first, and Act 1's by themselves: the Spire has nine there, most of ours seven to nine. To begin with, write as many commons as a run shows, half as many again of the uncommons, twice as many of
the rares; bosses that pay three rares out of a dozen make them the cards one sees most. A deck is built round a kind of card and not round two certain ones: of each kind a run should show ten or so, four of them in Act 1.
Foes, events and things wear out sooner than cards: count them too. An act made shorter takes cards from the deck as well as fights, so its foes are set again. `pnpm yard pools --game X` says all of it in under a minute.

**Made to be played many times** (BRIEF 5.220): events and people are written with the pool and not after it, and the profile remembers them; what was never seen comes first,
then what was seen longest ago (HOLD FAST has it; the kit takes it over from there). Each event takes up something this run already had and leaves something for a later one.

## 3. Balance

**Two pages hold it: [BALANCE.md](BALANCE.md).** The first is for whoever designs: twelve things to have in mind and the numbers to begin with. The second is for
whoever tests: one question, the command that counts its answer (`pnpm yard count`), one line back. Nobody needs both.

- **Before the difficulty is set, the turn without end is looked for:** a small deck, and all that gives an act, a card or energy back.
  He found Only Skating's in one run. Such a turn pays less each time round, or its pieces are rare, or ask something. `pnpm yard heads --game X`
  prints what it finds first, in one minute.
- **Then two test players, from the first table on:** one takes what looks best, as a newcomer does, and one knows what things are worth.
  `pnpm yard heads` says how far each gets on Hard, in about two minutes more. Act 1 is set by the first, as soon as that player gets about as far as first readers of the game do. The whole last act is set by
  the second, and never by its last boss alone: how that fight goes is asked first (BALANCE.md, page two).
  A game with rules of its own writes both in `players/run.ts` (`yard/games/README.md`).
- **More than one way to win, and no one card does it.** The players' lead reads every hosted build: where runs end, what wins share, what is never taken, what always is. A strange
  way of building is a side path (BRIEF 5.221): it wins about as often as the usual one, and the last fight is as easy without it as before its parts came.
- **What is too strong by itself gets a notch,** one at a time, and the foes stay; a pair that is too strong stays as it is, and one half becomes rarer or asks something (2, point 5). A weak card gets its own idea raised, or goes; it never gets a plain number added. Foes hit
  harder before they get more health. A card that is offered often and never taken is weak, or our player is blind: a deck forced to take it tells which.
- **"Too long" and "too hard" are first a question of what was seen.** In Santa Claude's last fight the presents given away came back, as small houses in the landscape: who does not
  find them fights for twenty turns, who does for five. What decides a fight stands where the player has pressed for it all game.

## 4. The look

- **The picture he took is the game's `key.png`,** and it goes first into every order. The look comes from it; what a thing is and does comes from `under.md`. What comes back
  is looked at in the key screen, at its place (`--place`). A wrong key picture is replaced, never corrected in words: what it has wrong is in everything painted after it.
- **What he says of the look comes back to him as pictures,** four to six within half an hour, before anybody writes a page about it.
- **What does not belong to his world goes out of the whole game on the same day:** pictures, names, parts, words, by one agent whose job that is, and onto the line "Not in this game" of
  `own.md`, which goes into every order. So went the kettles, and never came back. HOLD FAST's Victorian things went one at a time, as he named them, for five days.
- **People, cards, foes: a set is ordered as a table** (`pnpm yard picture --set`). Each picture has its own eye, distance, moment, format and
  brush, and shows what the thing does in the game: whoever sees it half guesses the rule. Its format says how much of it
  the game covers, where, and how small it is seen. The set is judged on the one sheet that call makes, first in black: could two neighbours swap heads and
  nobody would notice? One of them is painted again. So with the foes of all games on one sheet.
- **Places are drawn as plans first** ([`plan.py`](../../yard/tools/art/plan.py)): a line for each, what it is for in this world, what happened there, where one stands, its one colour;
  then four or five flat colours; then all of them side by side, small. Two that look alike are drawn anew before anything is painted. Each act has an air of its own, so that one
  feels the change. So one day's sixteen rooms that had looked like one became places one knows again, and the sixty before them (the Beast, 28 December: `yard/games/beast`).
- **Plain light stands at the end of every order by itself;** a picture that is about its light says so (`--about-light`). A figure wears what such a figure wears, and carries one
  thing, not five.
- **Its frame is its own from the first page on:** what in this world already does what a strip, a hand, a reward page and a lost page do?
  Moult is a bound book, Pelagic's shop a fish's mouth, Harrow's settings a police form, Only Skating's cards are stickers. Four conditions:
  a stranger reads health, cost, what can be played and how the turn ends within three seconds; no press more than before; words of 16 px;
  piece by piece.
- **A figure of a game's own** grows out of one finished painting of the whole of it, never out of blocks. For figures that come back the scene is built in simple 3D and finished by the
  picture tool with the same style page and character sheets each time (BRIEF 5.206); letters and balloons are set by the game.
- **A map's ways are seen without pointing at anything:** every road drawn is a way, and every way a road. A harder stop has one sign that is seen
  from afar, and no word explains it.
- **What is dragged falls into large fields, each with one meaning,** its word and its number seen before letting go; several acts on one thing come out beside it when one is over it, and
  beside everything one simply lets go (BRIEF 5.218). A drop that fails is first looked for in the rules, then in the spot. It is tried with a pointer that lies still and one
  that trembles by 2 px, where nothing may come, go or swing (5.222), and on the fullest board there is, where HOLD FAST stood still for seconds while every test was green.
- **A finished game can be drawn anew in another hand** (BRIEF 5.215): each finished picture goes in as the first reference, a picture of the wanted
  hand as the last, and the order says that only the way it is drawn changes. HOLD FAST took 160 orders and three hours.

## 5. What lies underneath

**A game's story is worked out before its cards, its foes and its map, and they are made from it. Then it is hidden.** One agent, started outside
any session (`cold.py --order`), gets his message whole and the order in [`yard/tools/lead/under.md`](../../yard/tools/lead/under.md), and no other page of ours. Five to ten minutes later there is
a page: what is wanted in this world, who stands in the way, what he is doing about it, and why each thing is where it is. It is kept as `under.md`
in the game's folder, and whoever builds, writes or paints gets it. A game from before this order gets such a page before anybody works on its story.

- **It can be retold in one sentence,** as the owner retells his games: "The doorman let everyone out and you want them all in." One villain, there
  from the first minute, is the last fight. The bosses of the other acts exist in their own act only, vary, and need no story.
- **It may take the game where he did not ask for it to go.** "I think giving agents creativity for this is a good thing." (12-23)
- **What he is shown is the telling at its head,** as one tells a friend: first what one does in a turn and what makes it hard.
- **Once he has said who the enemy is, or named a kind of people,** the writer first reads for twenty minutes how people really talk about them, for and against (`--web`). It gave Make Them Work! its
  fight: strivers can't say no, so one doesn't strike them, one hands them work.
- **Invisible lore** (his name for it, BRIEF 5.227). Once the fights stand, somebody goes through all of them and asks of each: why do these stand here
  together? The answer goes into the picture (a collar and a remote, black tears, a net held towards the thing and not towards him), never into a line, a tooltip
  or a hint; the wiki may tell it.
- **The few pages that tell something, and the fights between them, are one chain:** "so" or "but" from one to the next, never only "then" (`under.md`).
  Where the page after a fight takes the fight's own last figure and lays it into the painting, the two cannot part again. `pnpm yard film seams X` shows both sides of every
  break to somebody who knows nothing, after each change to an opening, a boss or an end.

## 6. Finished

**Every moment of [BAR.md](BAR.md) that the game has is filmed, and none stands at 0.** The mark comes from an agent who gets the sheets and the bar and nothing
else: 0 to 3 for each moment, with what on the sheet says so, and the moments no sheet shows. What stands at 0 or 1 is mended, the heaviest first. **A point is done when
somebody who did not build it has filmed it again** and that film lies beside the first.

- **A detailed order of his is done** when each of his words is there and a reader of the cold look tells the scene as he meant it. Last Train's opening had passed a check of every
  word, and she stood alive beside the burger she was made into (12-27).
- **The end of a run is seen where it happens:** the last blow, what becomes of the enemy and of what was at stake, and a few large words that say it,
  on the fight's own page, before any other page opens.
- **What decides a run is seen from its first page on, without pointing.** Three of four readers of HOLD FAST learned on the last day what its lights are (12-27).
- **A forecast goes on past the player's own death** (12-27): the blows that come after are shown too.
- **A run can tell its own story,** and its fights tell it (BRIEF 5.216, 5.217): how close it came to the end, the turn where it changed, the find that decided it days later, or that it was
  a walk. A narrator says it and no log, and every number is true of that run. HOLD FAST's `client/comic/saga/` does it out of drawn pieces and a stock of lines.

What no film shows: he starts it again on another day, unprompted. A run meets one of an act's three bosses and the villain in one of three ways to fight; which it is stands on the map
from the first step, each has a trick of its own and is hard for another way of playing, and no picture, sound, lesson or reward needs it to be a certain one. A given rare shows in under
half of runs. Its `own.md` is answered, and the rules are inside.

## 7. What is shared

A part is born in a game, built by whoever needs it. The owner of the shared folder lifts it when a second game wants it, switches it on in
every game, and deletes the copies and the switch. A part a game must ask for is not done.

What the shell and the rule book do for a new game, page by page, and the little the game writes for each:
[shell/README.md](shell/README.md). Each game keeps its fight, its world, its frame, **and its economy:** no count, no price and no page's shape is a rule for every game.

A lane lands on `yard-trunk` once a day: merge the trunk in, `pnpm typecheck`, `pnpm yard playable --game X`, push. What was taken out is at a tag made just
before (`git tag -l 'yard-before-*'`).

The commands that look at a built game stand in the skill ([`.claude/skills/yard/SKILL.md`](../../.claude/skills/yard/SKILL.md)). All are advice but `playable`. They see only pages that a run
comes to, so each game has a door to a page where everything stands at its most: every relic, a card more to choose from, the longest row of statuses.

## 8. Who reads what

| Who | Gets |
|---|---|
| Anybody who designs, writes, builds or paints | His words on the thing, whole; `under.md`; `key.png`; the line "Not in this game"; and their own job, on one page ([`order.md`](../../yard/tools/lead/order.md)). One job, then the agent ends |
| A lead, besides | This page, `HIS-WORDS.md`, `AGAIN.md` |
| A designer, besides | `HIS-WORDS.md`, [BALANCE.md](BALANCE.md) page one, and the real cards he names, quoted |
| A tester | [BALANCE.md](BALANCE.md) page two, the game, and one question |
| A reader of the cold look | Nothing of all this, and not from an agent of your own session, which would know your last messages |
