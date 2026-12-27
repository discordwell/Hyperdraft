# How a roguelike gets made here

From a sentence to a game the owner plays. For whoever leads one. His words by subject are in
[HIS-WORDS.md](HIS-WORDS.md); everything he ever said, whole, is in [BRIEF.md](BRIEF.md), newest last.

**The first rule: one check and one mend for each build, then it goes up.** When checking passes a third of the hours of making, drop a
checker. A tool or a piece of the harness never gets a second round.

**One question holds a build: can it be played through?** (`pnpm yard playable --game X`.) Everything else a check or a player says is a
line for the lead to read.

## 1. The steps

| Step | What he gets | How long it took the best time |
|---|---|---|
| **1. The sentence.** His message goes whole into `BRIEF.md` under the next number. It gets a lead, whose first list is what he asks for in it besides the world | "Request 19 has a lead" | 13 min |
| **2. The world.** If he has not named it: three to six, a line each, as a person would say them, and each says what one does in a turn. Toys wear grey | Lines to answer | 3 min for six |
| **3. Toys.** Three or four designers, one idea each, one fight as one page: pieces that drag, foes that answer, the result shown before he commits. A rule nobody knows from elsewhere is taught first, in six small steps, as the battleship's is. No simulation first ([`yard/tools/lead/toy.md`](../../yard/tools/lead/toy.md)) | A link each, as soon as it plays. Done when a stranger has told its rules back | first 82 min, three by 2 h 23 |
| **4. One becomes the heart.** Asked first: what is always or never done, what do all wins share, where is it safe to wait, what becomes of somebody who never plays a card? | One message, with what is still wrong. He picks. If he is away the lead does: the one that is understood without a word, and in which nothing else could stand in the thing's place | 2 h 20 |
| **Then what lies underneath** (section 5), five to ten minutes, **and the world gets a toy.** Before a name, a line or any other picture: one paragraph, from his own sentences, of what one would see in the middle of a good fight, the thing the game is about large in it. `pnpm yard picture --game X` asks him one thing at a time. First the hand: that scene in six manners, one his if he named one. Then, in the hand he takes, the thing itself in six designs that differ in shape, in what they do and from where one looks. The design he takes gives the fight, the map, one card and the people. | Two numbered pages, one after the other, yes or no. If he will answer only once, one (`--once`). If he is away the lead picks, and the page stays open for him | 15 min a page |
| **5. The real fight,** in the game that step 3 began | The fight on its page, as soon as it plays. Done when two who never saw it have told its rules back | 3 h 8 |
| **6. Act 1,** from the title to its boss, 25 to 40 cards. Then all games side by side, a sheet each of title, fight, map, reward, shop and settings (`pnpm yard film games`): what two have in common goes from the newer. The first fight that is painted is marked at once (section 6), before anybody polishes it | The game. "Small pool: judge the turn" | three acts in 23 min, once |
| **7. The pool, Acts 2 and 3, look, sound,** side by side, in parts | A build whenever something is better | a pool: 10 h |
| **8. Polish,** before any new card. Each moment of [BAR.md](BAR.md) is filmed on the hosted build (`pnpm yard film`, [how](../../yard/harness/film/README.md)) and marked (section 6). Mended in this order: the first minute, the fight, what a run meets ten times, the rare things; in each, what stands at 0 first | A build for each thing mended | |
| **9. He plays.** His run is read within the hour and the worst thing is mended | What changed because of him | |

- **Two ways in, at step 3.** A turn of cards starts from `pnpm yard new "<his sentence>" --game X`: a game that plays, at an address, in
  under a minute. A fight with ground of its own starts from the same line with `--ground`: a whole run round a small fight on squares, which its lead throws away.
- **Every made thing in that paragraph is told by its parts and by what it must not be taken for,** never by a word that already has a
  picture (ship, deck, station, castle): "a closed steel hull with no top and no bottom, no deck, no mast, engines at the back".
- **What is this, and where is it?** Somebody who has been told nothing is asked that of the paragraph, which is cheap and proves nothing, and then of
  each picture. It is on his page as soon as it is painted, marked new; their answer stands under it when it is there. What they take for something
  else is painted again, in other words. Nothing more is painted in a hand before its first picture was seen rightly, or he liked it. What had to be
  invented goes under his page as questions (`--ask`), three at most: he may have been there.
- **A fight nobody knows is judged by somebody who has not seen it grow.** After its first floor they say in one sentence what they did and why
  they won or lost: what one is there to do, what a blow is, what each thing one spends is good for, how one loses. If they can't, the
  lesson and the picture are not done, however good the fight is. (Put It Down, 12-23: everybody who praised its fight had watched it being made.)
- **Nothing waits for a reader before he may see it.** What runs from the title to the first boss is named at once, a little broken or not, with a
  sentence on what is new and one on what is not trusted yet. The strangers play the same build meanwhile, and what they miss is the next one's work.
- **A world we choose ourselves** is never dreams or light, nor another worn theme (`BRIEF.md` 5.104), nor what a fresh agent says first: ask a
  few, and cross out what they agree on.
- **Until he has touched the heart, build only what any fight would keep,** beside the toys: the run, the map, the money, the pages. Not thirty cards.
- **With each link go at most seven plain lines:** what is new, then what we think is weak. The link does not wait for them.
- **He decides** the world, the toy, the look, the title, what goes back. **The lead** decides the rest, with a reason in one line.
- **The first hosting of a game asks him,** until he has said that anything playable may go up at once.

## 2. Cards and foes

**Before the pool, one sentence: the game's own tension,** as a player would say it. Pelagic's is "you are going to take damage, so choose
where". Every card, foe and stop pushes on it, and one that does not belongs to another game. It stands in the game's `own.md`, over two
lines: **what only this game does** (its boss, its death, its way of making a card better, its reward, its frame, the things it counts in)
and **what it leaves to others.** A new game reads those lines of all the older ones first; `pnpm yard new` prints them.

Words first, then a toy, then the simulation.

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
   a use of its own. It may cost something. **A pair that breaks the game stays as strong as it is, and its halves are met far apart:** by
   rarity, act, a hard fight or a price. In Act 1 a player finds the first half of several, or the run is settled before it has begun.
6. **Each foe asks one question,** and shows its plan as an icon on its body. A boss shows from the first second what wins it.
7. **A card says what happens, in the order it happens,** in one or two sentences one could say aloud across a table. If it needs three, the
   card gets simpler, not the sentence shorter. What a card costs has a name one can count (tokens, hands; never "1 of your limit"). At most
   eight keywords, for what this game is about; the wiki explains each with one worked example and without any other keyword. **How to know:**
   three fresh readers read every text once, at low effort, in one set situation, and write down what they take it to do. What they guess or get
   wrong is worded anew, or the card is changed, and three others read it again.
8. **A combo piece comes with its two ends:** what feeds it and what wants it. Whatever takes a foe's turn away is strong by itself: rare or
   used up, once a fight, and it costs.

As a guide: a third of the pool plain at most, half of its commons at most; half the upgrades change what multiplies.
The pool is as large as its jobs.
- **A cost the game puts on the player is one plain card in a pile he knows** (BRIEF 5.202): no second pile, no rule about
  when it comes back. Anybody can pay it off; whoever invests in it makes it a weapon, one part at a time.
- **A people is known by how it fights** (BRIEF 5.208): one way for each, felt in the hand. A puzzle one solves once is a fight on the way, never the last boss.

- **Made to be played many times** (BRIEF 5.220): the profile remembers events, people and scenes; what was never seen comes first, then what was seen longest ago (HOLD FAST has it: ten runs in a row
  without one event twice in a row; the kit takes it over from there). Each event takes up something this run already had and leaves something for a later one.
- **One bar in a last battle:** every way to win moves it, and no rule caps a great turn.

## 3. Balance

**Two pages hold it: [BALANCE.md](BALANCE.md).** The first is for whoever designs: eleven things to have in mind and the numbers to begin with. The second is for
whoever tests: one question, the command that counts its answer (`pnpm yard count`), one line back. Nobody needs both.

- **Before the difficulty is set, the turn without end is looked for:** a small deck, and all that gives an act, a card or energy back.
  He found Only Skating's in one run. Such a turn pays less each time round, or its halves are met far apart. `pnpm yard heads --game X`
  prints what it finds first, in one minute (`pnpm sim:loops --game X` alone; `--variant NAME` under one of its deals).
- **Then two test players, from the first table on:** one takes what looks best, as a newcomer does, and one knows what things are worth.
  `pnpm yard heads --game X` says how far each gets on Hard, in about two minutes more. The first sets Act 1, once it gets
  as far as the strangers did: Put It Down's lost after four stops where they came to floors 10 and 13,
  because it counted a lost fight as -1000, and later foes had more health than that together: a loss counts less than anything else can. The second sets the last act.
  A game with rules of its own writes both in `players/run.ts` (`yard/games/README.md`).
- **Does the deck matter?** The same player plays the same runs on Hard with the cards it chooses, with cards by chance, with the
  first deck alone (`pnpm yard count decks`). About 4 in 5, 2 in 5 and at most 1 in 5 is right. Where the three lie close, look first at how long a fight lasts: one of two
  turns shows the cards one began with and no other, and no price or number mends that. Then whether four cards of one kind win more than a mixed four.
- **The players' lead reads every hosted build:** where runs end, for the strongest player and for one that takes every gift; what wins
  share; what is never taken, and what always is. Lines, never a gate.
- **More than one way to win.** The reading forces each kind of deck and says how often it wins. Several must, and no one card does it.
- **A strange way of building is a side path** (BRIEF 5.221): it wins about as often as the usual one, and the last fight is as easy without it as before its parts came. Parts that only
  work with each other take places in every offer, so they come up rarely until one has the first of them. Counted with a player who takes none of them, old game against new.
- **A test player who has learned a new move is checked before the game is blamed** (12-27): HOLD FAST's laid chains wherever it could, and half of "Hard has become harder" was the player.
  The same fights, once by the old player and once by the new, say it in minutes.
- **Answer with foes and rivals.** Foes hit harder before they get more health. A weak card gets its own idea raised, or goes. It never
  gets a plain number added.
- **A way of building that is too strong gets a notch itself,** one at a time, and the foes stay. A deck made to take exactly that way is counted
  before and after. A card that is offered often and never taken is weak, or our player is blind: a deck forced to take it tells which.
- **A last fight that is long needs several ways to grow damage** in the pool, and a boss is no heap of health beside the others.
- **"Too long" and "too hard" are first a question of what was seen.** In Santa Claude's last fight the presents given away come back. They stood
  in the landscape as small houses: who does not find them fights for twenty turns, who does for five. What decides a fight stands where the
  player has pressed for it all game, and is found by somebody who points at nothing. Our players at the interface never notice such a fault.

## 4. The look

- **The picture he took is the game's `key.png`,** and it goes first into every order. The look comes from it; what a thing is and does comes from `under.md`. What comes back
  is looked at in the key screen, at its place (`--place`).
- **People, cards, foes: a set is ordered as a table** (`pnpm yard picture --set`). Each picture has its own eye, distance, moment, light, format and
  brush, and shows what the thing does in the game: whoever sees it half guesses the rule. Its format says how much of it
  the game covers, where, and how small it is seen: five of seventeen were cropped or widened afterwards.
  What comes back is looked through for what nobody ordered: Put It Down had a teapot, a pan and an oil can that everybody took for kettles
  (12-24), and no search for the word had found one. The next set is ordered without them.
- **A set is judged as a set,** on the one sheet that call makes, first in black, then in colour: could two neighbours swap heads and nobody would
  notice? One of them is painted again. So with the foes of all games on one sheet.
- **Its frame is its own from the first page on:** what in this world already does what a strip, a hand, a reward page and a lost page do?
  Moult is a bound book, Pelagic's shop a fish's mouth, Harrow's settings a police form, Only Skating's cards are stickers. Four conditions:
  a stranger reads health, cost, what can be played and how the turn ends within three seconds; no press more than before; words of 16 px;
  piece by piece.
- **A wrong key picture is replaced, never corrected in words.** What it has wrong is in everything painted after it.
- **What he says of the look comes back to him as pictures,** four to six within half an hour, before anybody writes a page about it.
- **A figure of a game's own** grows out of one finished painting of the whole of it, never out of blocks. The kit that makes a jointed one
  comes here when it stands.
- **A blow has a wind-up, a contact and a consequence,** in picture and in sound; a fast setting makes the three shorter and drops none. Each
  card's is its own: the figure goes there and does that thing.
- **Ordinary light, in every order and on every page:** nobody and nothing glows, shines or throws a beam because it matters. A lamp is there where
  the scene has one. A figure wears what such a figure wears, and carries one thing, not five.
- **A map's ways are seen without pointing at anything:** every road drawn is a way, and every way a road. A harder stop has one sign that is seen
  from afar, and no word explains it. Pointing at a stop shows the way there and all it can still reach. A click marks; it never goes in.
  Where the way depends on what the stops give, one button lays it beside every stop at once, for whoever plans.
- **A hand is the player's to order:** a card dragged along the row stays where it is put, through draws and turns. What lets one keep a card has a
  place beside the hand; the card is dragged there at any moment of the turn, and END TURN asks nothing more.
- **What is dragged falls into large fields, never into small circles** (BRIEF 5.218): each field one meaning, its word and its number seen before letting go; the
  thing itself is the target, and beside everything one simply lets go. Several acts on one thing come out beside it when one is over it. A drop that fails is first
  looked for in the rules, then in the spot.
- **Dragging is measured with a pointer that lies still** (BRIEF 5.222): at a grid of points round everything that opens or takes, once still and once trembling by 2 px, nothing may come,
  go or swing. Two causes were found in HOLD FAST: what opened in a larger place than it was kept in, and a border that counted at the first pixel. What has come out stays wherever it
  would come out again, and what a drop would do is asked anew only when the pointer has moved more than 5 px. A choice of several is made by direction, not by hitting one of them.
- **And profiled on the fullest board there is:** six foes, a full hand, the moment something is lifted. HOLD FAST stood still for seconds there, and every test was green (12-27).
- **A finished game can be drawn anew in another hand** (BRIEF 5.215): each finished picture goes in as the first reference, a picture of the wanted
  hand as the last, and the order says that only the way it is drawn changes. Everything stays where it was, so nothing is laid out again; HOLD FAST took
  160 orders and three hours. He decided it on one page with old and new under a line he could drag.
- **Figures that come back stay the same** (BRIEF 5.206): the scene is built in simple 3D, the picture tool finishes it with the same style page and character sheets each time; letters and balloons are set by the game.

## 5. What lies underneath

**A game's story is worked out before its cards, its foes and its map, and they are made from it. Then it is hidden.** One fresh agent gets
his message whole and the order in [`yard/tools/lead/under.md`](../../yard/tools/lead/under.md), and no other page of ours. Five to ten minutes later there is
a page: what is wanted in this world, who stands in the way, what he is doing about it, and why each thing is where it is. It is kept as `under.md`
in the game's folder, and whoever builds, writes or paints gets it with the order's few lines on what a player meets of it.

- **It can be retold in one sentence,** as the owner retells his games: "The doorman let everyone out and you want them all in." One villain, there
  from the first minute, is the last fight. The bosses of the other acts exist in their own act only, vary, and need no story.
- **It may take the game where he did not ask for it to go.** Asked for a wrestling game in which "the crowd is your energy", it made a giant who takes
  every chair in town, so that nobody can sit and watch you. He took that one: "I think giving agents creativity for this is a good thing." (12-23)
- **What he is shown is the telling at its head,** as one tells a friend: first what one does in a turn and what makes it hard. Pages squeezed
  into three clever sentences each came back as "I have no idea what this looks like mechanically". (12-23)
- **Invisible lore** (his name for it, BRIEF 5.227). Once the fights stand, somebody goes through all of them and asks of each: why do these stand here
  together? The answer goes into the picture (a collar and a remote, black tears, a net held towards the thing and not towards him), never into a line, a tooltip
  or a hint; the wiki may tell it. Everybody Back In had 35 fights with staff beside the things they guard, and each found its reason on the thing's
  own page without one number changing (12-27).
- **Where a game is about a kind of people, the writer first reads how people really talk about that kind,** for and against, about twenty minutes, before a word is written
  (his advice, 12-27: "look up internet discourse around this"). It gave Make Them Work! its fight: strivers can't say no, so one doesn't strike them, one hands them work.
- There may be up to five story pictures: the opening, the end of each act, the ending. Each is painted whole, and clear with the words covered.

## 6. Finished

**Every moment of [BAR.md](BAR.md) that the game has is filmed, and none stands at 0.**

**The mark comes from somebody who sees only the film.** A fresh agent gets the sheets and the bar and nothing else. It marks each moment 0
to 3 with what on the sheet says so, and names the moments no sheet shows. What stands at 0 or 1 is mended, the heaviest first.

**A point is done when somebody who did not build it has filmed it again** and that film lies beside the first. Each time so far it showed
the point mended, and three to six small faults beside it that nobody had seen.

What no film shows: he starts it again on another day, unprompted. A stranger works the first fight with the words covered. The game has one
villain, who is there from the first minute and is the last fight of every run, in one of three ways to fight. An earlier act has three bosses
and a run meets one; nobody names it outside its act. Which boss or which way it is stands on the map from the first step. Each has a trick of its
own and is hard for another way of playing; no picture, sound, lesson or reward needs it to be a certain one. A given rare shows in under half of
runs. Its `own.md` is answered, and the rules are inside.
- **A detailed order of his is checked off word by word in the game as a player sees it** before anybody says that it is done
  (BRIEF 5.203).
- **The end of a run is seen where it happens** (12-27): the last blow, what becomes of the enemy and of what was at stake, and a few large words that say it,
  on the fight's own page, before any other page opens. Two of three winners of HOLD FAST could not tell that they had won: the enemy was gone from one
  moment to the next, and a story page opened.
- **What decides a run is seen from its first page on, without pointing** (12-27). Three of four readers of HOLD FAST learned on the last day what its lights
  are, and two had spent what lights them; the words had been there all the time, under the pointer.
- **A forecast goes on past the player's own death** (12-27). HOLD FAST's stopped where the wounds killed, so the blows that come after were not shown, and
  somebody closed the wounds and died of the blows.
- **Readers' own reports are read whole by the lead,** not only the letter about them (12-27): that nobody knew they had won stood in the reports and in no letter.
- **A run can tell its own story** (BRIEF 5.206, 5.216), and its fights tell it: how close it came to the end, the turn where it changed, the find
  that decided it days later, or that it was a walk. The worst moment gets the largest picture, one voice tells it, every number is true of that run.
  Pages about what was chosen were remembered by nobody. HOLD FAST's `client/comic/saga/` does it out of drawn pieces.
  Its words are a narrator's and no log's (BRIEF 5.217): a sentence is begun in one picture and finished by the next, the stake is said in words,
  and no day, sum or rule stands in it. Tension and jokes are mixed all the way, the worst moment too, and how close it was is said once.
  Such a voice is a stock of lines, not a template: HOLD FAST has some 5,000 (`story/comic/lines.json`), each marked dry or plain and with what must be true
  of the run, written by fourteen pairs of writer and editor in two hours, and a program that joins them (`client/comic/saga/voice.ts`).

## 7. What is shared

A part is born in a game, built by whoever needs it. The owner of the shared folder lifts it when a second game wants it, switches it on in
every game, and deletes the copies and the switch. A part a game must ask for is not done.

What the shell and the rule book do for a new game, page by page, and the little the game writes for each:
[shell/README.md](shell/README.md).

Each game keeps its fight, its world, its frame, **and its economy:** no count, no price and no page's shape is a rule for every game.

A lane lands on `yard-trunk` once a day: merge the trunk in, `pnpm typecheck`, `pnpm yard playable --game X`, push.

**A built page is looked at as it goes up:** `pnpm yard film games <its address> <the last build's>` lays the two side by
side, page by page. Moult's gold was gone for six minutes and no test saw it.

**A hand and a list of cards keep their manners:** `pnpm yard hand --game X` lays 5, 8, 10 and 12 cards, opens every list the
game has, points along them, and says in about ten lines what is covered, cut, too small or jumps, with one sheet of pictures.
It is advice and holds nothing back.

**Every page is looked at for how it lies:** `pnpm yard playable --game X` says of each page its run comes to, and of each the
client scripts for its checks, at 1728x934, 1280x720 and 844x390, which words lie over words, what lies over a word or a button, and
what runs off the page, each with a picture. It is advice. No game keeps a test that reckons this with boxes.
It says so only of what its run comes to: so each game has a door where everything is there at its most (every relic, a card more to
choose from, the longest row of statuses), and that page is looked at too. A fourth card hung beside the screen (2026-12-25).

**The first minute is measured on the owner's line,** 350 ms there and back and 130 KB a second: `pnpm yard slow --game X` says the
seconds until the title can be pressed and from the press to the first whole page, and what they waited for. The goal is three and
five, and nothing seen half. `pnpm yard playable` says the same line. On our own machines everything comes at once and nobody sees it.

**A build is listened to:** `pnpm yard listen --game X` measures what goes to the loudspeakers on the title and in the first fight and
says "never silent", or how many seconds were and what the page says of it; `pnpm yard playable` says the same line. HOLD FAST was
silent while its page said that its music played (2026-12-24). A game that wants none on a page says so (`GameAudio.bed` answers null).

What was taken out is at a tag made just before (`git tag -l 'yard-before-*'`).

**A remark of his is about the game he was talking of,** until he says otherwise or his reason holds elsewhere too. What
is for every game is built in for all, or, where it cannot be code, is a line on `HIS-WORDS.md`.

## 8. Who reads what

**His message is the page everybody builds from.** It stands whole at the head of the game's `own.md`, what he said later dated under it, `key.png`
beside it. Whoever designs, writes or orders a picture gets his words, `under.md`, that picture and their own job, and no other retelling of ours.

| Who | Gets besides |
|---|---|
| A lead | This page, `HIS-WORDS.md` |
| A builder | One page: the job, when it is done, his words about this thing, the calls it needs with one finished example, the command that shows it. One job, then the agent ends |
| A designer | `HIS-WORDS.md`, [BALANCE.md](BALANCE.md) page one, and the real cards he names, quoted |
| A tester | [BALANCE.md](BALANCE.md) page two, the game, and one question |
| A fresh player | Nothing of all this: a link and "tell me what you see", or a picture and "what is this, and where is it?" |
