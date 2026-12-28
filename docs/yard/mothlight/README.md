# Mothlight

Three dark beacons. One little moth. Bring the night ferry home.

From `yard/`: `pnpm yard play --game mothlight --port 4876` in a browser, `pnpm play --game mothlight --seed 1` in text. Continue returns to a saved run, also one an earlier build saved, unless it holds a card or a relic the game no longer has (`client/saved.ts`).

## The rule the game is about

End your turn with exactly 1 energy and gain 2 Flame: +2 damage a hit for this fight. Win a fight with exactly 1 energy left and the lantern stays lit: the next fight starts with 2 Flame, and 1 more for each win like it in a row. Win with any other and it goes out, and each light in it heals you 3 (`warm` in `WICK_TUNING`): a safe win asks which you would rather have. From Act 2 on a dark lantern costs a card of the first hand (`dark` in `WICK_TUNING`), and every foe starts with Flame (`DARK` in `content/coasts.ts`): before that rule a run won as often with no lantern at all. (`mechanics/wick.ts`; `grit` is Flame's id in the rules.)

## Where things are

| What | Where |
| --- | --- |
| Cards, one file a plan | `yard/games/mothlight/content/cards/` (`kit.ts` holds the words they are written in) |
| Relics and starting lanterns | `content/relics.ts` |
| Foes: health, moves, and the one rule each has about what you play | `content/foes.ts` |
| What those rules do, their words, and the marks on a foe's plate | `mechanics/foes.ts` |
| Who meets you together, and where | `content/coasts.ts` |
| The hand on the water: what can be paid for high and lit, the rest low in the dark; the energy as flames beside it; the board a turn ends by | `client/skin/swell.ts` draws and moves them, `client/afloat.tsx` gives each card its beat and its turn to go under and flies a flame to the card it pays for; `client/table.tsx` says how large a card is (`handLay`, words at 16 px) |
| What a card held over a foe would do | `client/outcome.tsx` |
| The chart's rules, and every choice in the dark water | `content/road.ts` |
| What an answer does, what waits for the next fights, how far the lantern shows, the way come | `mechanics/road.ts` |
| Pay, prices, rest | `content/economy.ts` |
| The wick and the lantern | `mechanics/wick.ts` |
| The bodies: Pip and the foes | `client/skin/pip.ts`; `client/skin/foes.ts` names each foe's body, `client/skin/foes/` builds them out of `kit.ts` (the first fifteen are in `first.ts`), `client/skin/tells.ts` says what of the fight a body is told, so that its rule shows on it and Pip's health on Pip (well, worn under two thirds, hurt under a third), and `client/skin/heirs.ts` who can still come, so that their bodies are built while you think |
| How the lanterns and finds of an offer come up out of the sea, and what is heard of it | `client/rising.ts` (when), `client/skin/wares.ts` (seen), `client/audio/comes.ts` (heard) |
| How large the words stand, as the player has it (TEXT in the settings) | `client/skin/grows.ts`: a sheet of the game's own is given to the page through `grows(...)`, a size in a style through the shell's `asText` |
| The foes drawn flat, for a screen without WebGL | `client/sprites.ts`, `client/skin/drawings/` |
| The night, and the light in it | `client/skin/`: `light.ts` says how bright and how far by the state of the fight, `night.ts` draws the sky and the sea, `shores.ts` each act's shore and beacon, `dusk.ts` keeps a foe dark until the lantern reaches it, `show.ts` one frame of it all, `theatre.tsx` ties it to the shell's clock |
| How a card or a foe strikes | `client/skin/blows.ts` reads it off the card's own data, so a new card has a blow without being named; a card named in its `OWN` has one to itself, drawn in `rares.ts`. `strikes.ts` draws each plan's blows and each foe's moves, and `client/beats.tsx` says when they come |
| The opening pictures and the cover | drawn from the same scene: `node export-panels.mjs` in `yard/games/mothlight/`, run again when the night changes |
| Pip, and the foe that beat him, in the paintings of the road; Pip on the chart, whose lantern is out while the run's is | `client/skin/figures.ts` draws the fights' own bodies in the light of each painting, cut into parts, and `client/road/figure.ts` lays them over it, where they breathe. Who stands where, and in what stance, is said in the painting (`p.pip(...)` in `client/road/skin/pictures/`). Run `node export-panels.mjs cast` in `yard/games/mothlight/` when a painting, Pip or a foe changes (4 minutes); `node export-panels.mjs cast/names` draws one painting's, `cast/lost:moth_2_boss` the last page's with that foe, `cast/mark` the chart's |
| The game on a phone held sideways | `client/phone/`: the fight (`fight.tsx`, placed by `layout.ts`), a card read before it is taken (`sheet.tsx`), the sea out to the window's edges (`edges.ts`) and at rest when nobody touches it (`calm.ts`), the chart (`chart.tsx`), the road's other pages (`road.tsx`), and what a tapped thing says and where its words stand (`words.tsx`); its style sheet is `client/skin/phone.ts`. The reward, the study, the title and the deck are the desk's, laid out for less room |
| The chart, the shop, the cove, the wreck, the dark water, the last page | `client/road/` (their pictures, drawn by code: `client/road/skin/pictures/`). The shop is a trading boat (`trader.tsx`, on a phone `client/phone/aboard.tsx`); the last page has the run as a line of lamps, one for each stop (`way-line.tsx`) |
| The picture of a step of How to play | `client/pictures/how/<key>.webp`, 1000 by 500, named by the step's `scene` in `wiki/entries.ts` |
| The picture on each card, by its id | `client/pictures/card/<id>.webp`, 1000 by 500, a painting (a card nobody has painted yet shows an emblem of what it does, `client/emblem.ts`) |
| The pictures of the deals | `client/skin/deals.tsx`, painted: `client/pictures/deal/` |
| The picture of each relic, by its id | `client/relic-art/` (`kit.ts` holds the pen; `lanterns.ts` the six to start with, lit and dark; `lamps.ts`, `shore.ts` and `relics.ts` the rest; one nobody has drawn shows a thing its name speaks of, from `things.ts`) |
| The lesson before a first run: three small waters of one move each, between the story and the lanterns. It comes by itself once, to a player who has no run behind them; Settings plays it again | `client/lesson/`: `waters.ts` has the positions and their words, `page.tsx` when it comes and what a wrong move does; `client/skin/lesson.ts` how it looks, and the dark between them: a wrong move puts the lantern out and it is struck again, a right one carries its flame to the next water. The shell's `lesson/` leads through it |
| The title, whose three boards begin a run by the shell's `useStarts` (`docs/yard/shell/starts.md`), the deals offered on Hard, a card or a relic to take, an upgrade, the deck and a fight's piles | `client/pages/`; `client/views.tsx` says which page stands when. The cards to take float as lanterns (`pages/float.tsx`) |
| The first picture | The title stands on two pictures of its sea, there before any script. The sea itself comes behind them (`client/sea.tsx`): what draws it is compiled beside the page, and it takes their place once its first frame is drawn (`asleep` in `client/skin/show.ts`, `client/drawn.ts`) |
| The wiki, on every page of the game | the shell draws it (`yard/packages/shell/src/wiki/frame/`); `client/skin-wiki.tsx` has its inks and letters here, `client/wiki.tsx` says which page a thing on the screen leads to, and its words are in `wiki/`: how to play and the hints, the terms, the small questions |
| The settings: the lamp room of a lighthouse, music and sounds as loud as their lamps are turned up | `client/lamp-room.tsx` |
| The string of lights over every page of a run: the relics, Pip's lantern at its lowest point, and on the quay the deck, the map, the rules and the settings, in the order every game has them | `client/string.tsx`, the keys D and M in `client/corner.ts`, hung by `client/line.ts` (where each relic hangs, how the line stirs). In a fight `client/slice.tsx` counts what each relic did (`flares`) and the heavy blows (`gust`), and the line shows both as they fall. Nothing else stands in the top `topOf(box)` of a page (`client/table.tsx`: 66 at a desk, 40 on a phone) |
| Pip's boat in the lower left corner: the purse, with Pip's health between fights and the piles in one | `client/boat.tsx`; `client/berth.ts` says how large it is, for all that leaves it room. Its things and the quay's are drawn in `client/relic-art/aboard.ts`, its hull and the rope in `client/skin/string.ts` |
| How one page goes over into the next, with nothing cut | `client/turning.ts` sends what was chosen to where it is kept and has the rest, and the dark it lay on, fade; `client/sums.ts` lets a number in Pip's boat or on the quay count a thing when it lands; `client/sewn.ts` sews a card that is made better; `client/road/arrive.ts` brings in the last page and its ferry |
| Every sound and all the music, drawn by code in the page | `client/audio/` (`cues.ts` says what each event sounds like, `places.ts`, `tune.ts` and `music.ts` hold the tunes of the places, the fights and the keepers, `mix.ts` how loud all of it is and what gives way to what, `hurt.ts` when Pip's wings are heard to give out; `node games/mothlight/client/audio/render.ts OUT` writes a WAV, a picture and the measured levels of each) |
| "Why did I lose?" on a lost run's page | the shell's [looking back](../shell/looking-back.md); `client/lookback.worker.ts` plays, `client/skin/boards.ts` and `client/skin/lesson.ts` dress it |
| A boss opened by its address, `?trial&start=buoy-king`: on Hard, with a deck as runs bring it there; nothing of it is kept | `client/trial.ts` has the nine names and the decks, `client/trial-pages.tsx` the pages round the fight |
| On trial: the lights spent at a beacon all at once, `?light=spend`; with `?trial&start=buoy-king&light=spend` straight before one with 3 to 5 lights. Without the address nothing of it is in the game | `spendLights` in `mechanics/wick.ts`, `client/spend.tsx`, `client/light-trial.ts` |
| Where it stands and what comes next | `yard/games/mothlight/next.md`; the plan of 22 December is [next.md](next.md) |

Drag a card out of the hand onto the sea, or, one that needs a foe, onto that foe: such a card stays in the hand and one arrow goes from it to the pointer (the shell's, `packages/shell/src/ui/AimLayer.tsx`; its two colours and how a carried card looks are in `client/skin/aim.ts`). A click or a tap never spends one; let go anywhere else, it lies as before. On a phone a tap lifts a card and shows it large with its rule and its upgrade; a tap on a foe or the sea then plays it, and dragging works as it does with a mouse. A tap on a stop of the chart says what waits there and lights the ways through it; a second tap, or its warm button, sails. Held upright, it asks for the turn.

On a phone a tap on Pip, a foe, a light, a status or a relic says what it is. A foe's words stand over Pip and Pip's over the foes, so neither covers what it speaks of; the next tap closes them and does its own work too, except on End turn, where it only closes them. Resting asks once more. A button that has just come under the finger takes nothing for 0.6 s (`settleMs` in `client/index.tsx`, for the phone only), so the second half of a double tap cannot end a turn.

## The road

An act is a chart of nine rows and then its beacon. Every way on is seen from the first day, and so is the keeper's name. Before the beacon every way can still come to a cove, and a fork there is a choice between it and a shop or the dark water (`lastFork` in `content/road.ts`). In Acts 2, 3 and 4 a cove is in reach right after the first fight too, from every way (`forks`).

| Stop | What it does |
| --- | --- |
| Fight | A button or two, and a card. |
| Hard fight | More buttons, and one of two relics. An act has two or three; a way meets one or two. |
| Cove | Rest, or upgrade a card. Before that a warm bed heals as much as a rest for 2 buttons per 5 health, once (`BED`). |
| Shop | Five cards, three relics, and a fire that takes a card for a price it says once asked. |
| Wreck | One of two relics, or buttons. |
| Dark water | One of 18 choices, six an act (`choices`), or an ambush: a fight that pays better, whose foes start with more Flame. That Flame does not add to what an answer left waiting for them: the greater of the two counts. You may always sail on past a choice; that gives nothing. |

A lit lantern shows what is in the dark water, and of a fight who waits there, with how much health and what they strike for on turn 1: one row ahead, and one more for each fight in a row it has stayed lit. What it has once shown stays on the chart.

A fight added to an act in `content/coasts.ts` is on the road without another word: the lighter half of an act's ordinary fights may stand anywhere, the heavier half from the sixth stop in Act 1 and from the fourth after it, and `WAITS` (`content/road.ts`) says which rooms of Act 2 wait though they are light: the act opens on one of its three gentlest. Each act has 21 ordinary fights and 4 hard ones: a hard fight has a foe that no ordinary one has (`hardFights` in `content/road.ts`), and two more rooms of each act wait for theirs. A chart holds about 14, and what the last run met is dealt last: with 17 ordinary ones a run met 0.6 of its 13 again in the next, with 12 it met 3.7, and with 3 hard ones three guests of three met the same hard fight in both their runs. Below about 12 a way can meet one fight twice (`mapFaults` in core says what a chart breaks, and `test/road.test.ts` asks it).

A choice is data: two lines and its answers, each a list of `Change`s. The page, the text game and the test players all read what an answer does from that list, so an answer cannot do what it does not say. `worth` in `mechanics/road.ts` puts a rough price in health on each change; the answers of one choice should come out close. An answer cannot be given when its price cannot be paid, or when nothing in it would help; if only a part would do nothing, the rest is still given and the page leaves that part out.

Putting the lantern out buys the big things (a rare card, two upgrades, 8 buttons, 12 max health) only when it has 2 lights, and the relic when it has 3 (`lanternOut`'s `least`). One light buys health or a few buttons.

A chart keeps its picture for the whole act: it is drawn from the act's seed and the ways it began with, because an answer can open new ones.

The levers, in the order they move the win rate: `healAfterCase` and `bossHealMissing`, `eliteBossHp` (Hard), the prices, how often a cove or a shop stands.

The painted places are drawn once each into a canvas kept off the graphics card (`client/road/place.tsx`): Chrome lost whole layers of the larger drawings when it painted them there, and took thirty times as long.

## Numbers on 2026-12-24

**Hard from Act 2 on.** The aim for every game: the strongest test player wins 20 to 30 runs of 100 on Hard, one with a person's habits 10 to 20, and a newcomer's first run ends in Act 2 or 3 (`yard/playtests/readings/hard.md`). The plain rooms of two or three foes were over in two turns, so on Hard somebody comes after them, and in five rooms of one foe a second one comes with the next (`HARD_THEN` in `content/coasts.ts`, `roomOn` in `mechanics/foes.ts`). Regular and Act 1 are as they were. On the same forty starts, before and after: the strongest won 7 and 5, by habit 4 and 3; plain fights of Act 2 that end by turn 2 went from 26 in 100 to 4, and they cost 9 to 10 health as before. The players' lead has the older build at 15 of 40 and 17 of 40 on other starts: forty runs say little about a build alone, and much about two on the same starts.

Hard was made gentler for two reasons. Of 120 runs by a beginner (a player that plays the best card it sees and drafts at random) 99 ended in Act 1, half of them in a hard fight; 64 do now. The strongest test player, resting under half its health, won 15 of 80 runs and 26 of the same 80 now: 22 with the blows of Acts 2 and 3 a step down, the rest from two foes far above their neighbours (the Verger, and the last shape of The Light That Walks). What moved nothing: a full heal after a boss, and any change to Act 1 alone. Keeping hard fights out of the first five stops made the strongest worse, from 8 of 40 to 1: it is where a run finds its relics.

The next step the same day was about where a run ends. The first two rooms of Act 2 ended the beginner's run at 42 of 87 meetings; with five rooms put off to the fourth stop (`WAITS` in `content/road.ts`) at 37 of 94; then three more were put off to the second, so that the act opens on one of its three gentlest. The strongest player lost 22 of 80 runs in Act 3's ordinary rooms and 4 at the last boss; with those rooms no harder than on Regular and the last boss striking 1.4 times as hard, 17 and 6, and it won 21 of 80 either way. The game has 1.3, since at 1.4 one blow takes 55 of 64 health.

Those counts are of a player that walks into a hard fight nearly dead: under 30% health it took it at 25 of 30 forks with another way open. `--route bold` goes there only while well, and rests when hurt, as a person does. By that road none of 80 runs ended in Act 1, 20 were won, and 18 of the 38 that came to the last boss ended there, 9 of the 11 who met The Light That Walks: its Keeper, under half its health, struck for 76. At 52 the same decks lose to the three last bosses alike: 19 of 49, 21 of 49 and 21 of 54 (`--again ROWS --given ROOMS`).

Without `--camp 0.5` the strongest player upgrades a card at nearly every cove of Acts 2 and 3, even with a tenth of its health, so its own count says too little of the game.

## Numbers on 2026-12-23

The searching test player (`t2`, eighty runs from the `dev` seeds) on Hard, with five engines weaker and six hard fights an act: 7 of 80 won, 1 lost in Act 1, 34 in Act 2 and 38 in Act 3 (forty of them before the Verger stood in Act 2). Of the ordinary fights 10 in 100 are over before a foe has moved (16, 6 and 3 by act); they cost 1.6, 6.3 and 10.7 health. On Regular, a few hours earlier, it won 24 of 40, and 12 of the same 40 with the carried Flame switched off (`carry` in `WICK_TUNING`). These are bots' numbers: they compare two builds, and do not say how often a person wins. Three people who had never seen the game won three of six Hard runs that night, before the five engines were weakened, and lost each of the others by a point or two.

Under a deal, on forty of the same starts: The Long Night 4 won, All to Ash 9 won and 10 lost in Act 1. Under Stolen Light a player that looks one turn ahead won 4 of 29 while the beacons' foes had the extra Flame too; they have had none since, because Act 1's beacon cost 24 health of 64 there and 8 without the deal. A win there leaves 3 Flame for the next fight, whatever the last foe had (2026-12-24).

It walks past the dark water where it can (less than one choice an act) and meets three hard fights in two acts; a person may do otherwise. It gives some choices the same answer nearly every time (the net, the cat, the gap, the hermit), and upgrades at four coves of five, so its answers do not say which of a choice's answers is best. An answer that asks for 2 lights is seldom open to it while its lantern goes out after two fights of three (`least` in `content/road.ts`).

The seed deals each act its boss, and the one the last run met goes to the bottom of the pile (`packages/core/src/run/deal.ts`). The hard fights are the chart's.

The chart says what each fight you can go to now strikes for on turn 1, read from the fight itself begun on a copy of the run (`opensWith` in `mechanics/road.ts`).

What makes a foe of a later act cost something, in the order it helped: its hits (`HARDER` in `content/foes.ts`, and `FIERCER` on Hard alone, for the last boss only), Flame at the start while the lantern is dark, more where it stands alone (`DARK` in `content/coasts.ts`), and only then health (`more`). More health alone makes a fight longer and hardly dearer.

A foe that stood alone fell to one long turn before it had moved, however much health it had: new players won a third to a half of the late fights so (22 December). So a room of Act 2 or 3 where one foe stands brings another once it has fallen (`then` in `content/coasts.ts`, `Room` in `mechanics/foes.ts`), behind Block for three quarters of its health, which stands until it has moved: without that, six new players felled nearly every one before it did. If you hold something back as the last foe falls, the next comes with no Block (`heldBack` in `mechanics/foes.ts`): exactly 1 energy, some cards in hand, or some Block, by who comes (`BARE` in `content/coasts.ts`). It makes no move on the turn it comes, and the rest of your hand can strike it. In a hard fight it strikes at once, as a boss's next shape does, and the plate says what it strikes with before the first falls.

**Who comes next can be hurt at once, and what is left of a blow goes on into them** (28 December; from 22 December on nothing but Bleeding hurt a boss's next shape until the next hand, which cut a great turn short where one counts most). What the blow has over the Block and health of the last to fall hits each who comes for it, less their Block (`goOn` in `mechanics/foes.ts`), and goes on again if they fall too. No rule of theirs answers it: a Chorister sings back only what a card gives it. The page says it over the last to fall, before the card is let go (`onto` in `client/outcome.tsx`). It stops at a foe who gets up again himself: The Buoy King has all his 60. The other hits of a card that hits several times are lost with the foe they were aimed at, and while others still stand only Bow Wave goes on. On 32 of the strongest program's starts it won 2 with it and 1 without, and a boss of Act 2 fell in 5.3 turns instead of 6.3.

The two bosses of Act 1 ask the same of a run. Against the decks that 60 runs on Hard brought to them, each took about 2.9 turns and 1.6 to 1.7 health. Against decks with only three cards found, played looking one card ahead, each took about 6 turns and 12 to 13 health. The three of Act 2, against the decks that 40 runs brought there, played looking two cards ahead at 160 health: the Bell Tower took 42 health and 7.3 turns, the Two Choirs 42 and 6.7, the Organ Loft 36 and 7.2 (23 December).
