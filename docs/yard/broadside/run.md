# The run around the fights

What holds whichever fight wins. Numbers are first guesses and are tuned on Hard against the strongest player.

## Shape

- Three acts. Each is a chart drawn before you sail it: eleven rows of stops, two to four abreast, every path and every stop's
  kind in sight from the first step, then the boss, whose name and outline stand at the end of the chart.
- Kinds: **fight**, **hard fight** (marked, and says what it pays), **shop**, **dock** (repair or refit), **unknown** (an event; sometimes a fight,
  a shop or a find), **find** (an artifact, once an act, near the middle). An act on any path: 4 to 6 fights, 0 to 3 of them hard, by choice,
  1 or 2 shops, 2 docks (one just before the boss), 1 to 3 unknowns. The first stop is a soft fight. No stop's fight comes twice in a row of paths, and none twice in an act while others are unseen.
  A hard fight is never the only way on, and stands from the fourth stop at the earliest. A fork leads to two different kinds. No kind comes three in a row. Paths never cross.
- A run is about 33 stops, an hour to an hour and a quarter. Fights with positions take longer than Spire's, so there are fewer.
- Between acts: a short scene that caps one act and gives the reason for the next, hull mended to nearly full, and the chart of the new act. Never a forced fight straight after a boss.

## What a stop pays

- **Every fight won:** the crew repairs 10 hull, shown beside the gold. Souvenirs that repair after a fight add to it.
- **Fight:** 11 to 19 gold, and one of three cards (or none: passing pays a little hull and a little gold, about 2 and 8, shown on the button). Rarity 60/34/6; the rare chance starts at 1 in 100, climbs by 0.8 with every card shown, and starts over when one comes. One card of the three is of a build the deck holds least of.
- **Hard fight:** 26 to 36 gold, an artifact, and one of three cards at better odds (45/44/11). A strong player should want two an act.
- **Boss:** 90 to 110 gold, one of three rares, and one of three boss artifacts, each with a price that changes how you sail.
- **Late cards arrive at the deck's level:** in Act 2 a quarter of offered cards come upgraded, in Act 3 half.
- **Shop:** seven cards that a fight would not have offered together (two of them rare or of a build you hold), three artifacts, one odd thing only shops have, and removal, which opens the deck
  on a click and can be backed out of. More than you can buy. Prices vary by a tenth; one thing is on sale at half price.
  Cards 40, 60 and 120 by rarity, artifacts 130, removal 60 and 25 more each time. That is under Spire's prices because a run meets more shops, each with a smaller purse. The run starts with 90 gold.
- **Dock:** repair 30% of the hull, or refit one card. Artifacts and events add other things to do there. You can look at the deck and every upgrade before choosing, and go back.
- **Unknown:** two or three choices, each with its price and its gain written out, drawn from a pool of at least thirty over the game and never repeated in a run. Never a plain gift. A fight can be a price; its gain comes when it is won. Any event can be left.

## What the run must do

- Taking no early risk arrives in Act 3 a little too weak. Taking every risk dies early.
- A blind first run on Hard loses. An expert walks through Act 1. The strongest player wins a third to a half of Hard runs.
- Regular is Hard with a tenth less from every foe and a fuller mend between acts. It is derived from Hard and never tuned by itself.
- The opening: one of three artifacts, before the first stop. No other page stands in front of the game.

## What the code must do

- Rules of our own under `yard/games/broadside/rules/`, hosted by the shell through its `Engine` (see `harness-fit.md`). Everything is plain JSON; one seed gives one run.
- The fight sits behind one small door, the same as the toys': `start, legal, step, forecast, over, health, value, guess`. The run gives it a deck, artifacts, a hull and a list of foes, and gets back the hull, what was earned, and what the artifacts remember.
- A card, an artifact, a foe's act and an event's choice all speak the same verbs. A verb is one entry: what it does, how it is said, what it is worth, what it makes and what it reads. Nothing else in the game restates a verb.

## What a run pays

Measured 2026-12-22 on Hard: 200 runs of `yard/games/broadside/players/run.ts` with a stand-in fight and placeholder cards. The numbers are means over the 98 runs that
reached the last boss. Spire's are from `docs/yard/research/spire-economy.md`. Measure again when the real fight and pool are in: `node players/run.ts --runs 200`.

| In a whole run | Ours | Spire |
|---|---|---|
| Fights, hard fights, bosses | 9.5, 4.3, 3 | 22, 3 to 5, 3 |
| Shops, docks, unknowns, finds | 3.6, 6, 6.6, 3 | 2 to 3, 7, 9, 3 |
| Gold earned, and to start with | 759, 90 | about 720, 99 |
| Gold on entering a shop, and spent there | 205, 169 | about 300 |
| Gold spent on cards, artifacts, removal, odd things, events | 255, 156, 171, 92, 50 | |
| Cards seen, shops included: common, uncommon, rare | 32, 30, 16 | 46, 29, 9 in rewards alone |
| Cards taken: common, uncommon, rare | 2.6, 6.2, 6.2 | |
| Offers passed | 7.3 | |
| Deck at the end, and how many of it upgraded | 22.6, 15.1 | 24 to 25, a third to a half |
| Artifacts | 14.5 | 12 to 16 |

- **Too many upgrades come from four placeholder artifacts.** Without them the deck ends half upgraded (100 runs), as in Spire.
- **A run shows about 16 rares**, so a pool of 35 to 40 shows a given rare in under half of runs.
- **Risk is not tuned.** With the stand-in, a player who takes no hard fight wins 31% of 200 runs, one who picks them 38%, one who takes all 39%: too close to call. Where they
  lose does differ: four in five of the first one's losses come in Act 3.
