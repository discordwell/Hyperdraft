# HOLD FAST

The one page everybody builds from. The lead changes it; everybody else asks. What the fight is, in detail, is in `FIGHT.md` once a toy has won.

> You are a freighter made of four hundred people, and you have a delivery for a city under siege.

**The tension, in one sentence: you only have so many hands, and everything worth having has to be held.**

## Who and where

- **She** is the *Good Company*, a merchant ship: four hundred and some people who gave up their edges to run a ship together. She says *we*. Everybody in her was human once and could be again;
  now and then somebody asks to go home. Short, dry, human, sometimes funny, never cute.
- **Freeport Viviston** is the great human colony. Anybody of any species can come there and be made into something else, and their young do come. That is what the siege is about.
- **The Orders** are everybody else: old species, each with its station from birth. They do not hate her. They are frightened of a people whose edges come off. Their ships are black, hard, exact and well kept, and are
  named for good manners: *Know Your Station*, *Proper Distance*, *The Usual Channels*, *Seen and Not Heard*. Their flagship is the dreadnought *Everything in Its Place*, under the Provost.
- She has containers for Viviston. They were due before the war. She means to deliver them. On the way she throws a good many of them at people. The last page says how many arrived.

Three acts: **the Lanes** (home water, pickets and privateers), **the Ring** (the blockade), **the Roads** (the anchorage over the city, and the dreadnought).

## The three things she has

| | What it is | Where it goes |
|---|---|---|
| **Blood** | Her health, 70 to begin with | Wounds bleed. Back by eating wrecks, and by lying in quiet water |
| **Racks** | 16 places along her spine. A container fills one; so does every part that joins her after the start | When all are full and a part joins, a container goes overboard. When no container is left to lose, no part can join until somebody goes home |
| **Lights** | The quarters of Viviston still lit, 40 to begin with. One goes dark every day | Every lane takes days, and so does lying still. In the last fight the city fires with her, each turn, as many as it has lights |

There is no gold. **Containers** are the money, and in a fight they are armour and things to throw. She sets out with 9.

## What this game does instead of the usual

| | |
|---|---|
| **What a fight pays** | What she is holding when it ends, and nothing else. For each wreck in her hands, one choice of three: **graft** it (take one of the parts it shows, a card for good), **eat** it (blood), or **strip** it (a container). Parts are hunted: what a kind of foe may carry is known before the fight |
| **How a card joins** | It takes a rack for good. Two families: **taken** parts come off wrecks, big and strong and wanting hands; **grown** parts are her own, from quiet water, small and good with each other |
| **How an artifact comes** | It is somebody who comes aboard. A hard fight frees whoever was locked up in that ship: no choice. A **lifeboat** has three people in it who ask one at a time: yes, or hear the next one; nobody asks twice |
| **What growing and healing cost** | Days, in **quiet water**: heal, or further a part, or grow a new one. The first thing costs one day, the second two, the third three. She may lie there as long as she likes |
| **What a shop is** | A **port**: a list of particular people who want so many containers for a particular thing (a part, a passage for somebody, a surgeon's work, blood). No two ports want the same. And once in each port somebody may **go home**: a card leaves for good, a rack comes free, and the person says goodbye |
| **What treasure is** | A **graveyard**: old wrecks. She takes what she can hold: each thing there wants one to four of her hands, and she has as many as she has |
| **What a boss pays** | Another **hand**: one of three kinds of arm, each odd in its own way. She sets out with four |
| **What an upgrade is** | A part grows further, one of **two** ways: its own, or the metal's. Once |
| **How the map is travelled** | A chart of the act with every stop and lane in sight. She goes where she likes, back too, and each lane takes 1 to 3 days. Spent stops are open water. She may go for the boss whenever she can reach it. So the question is never which of two doors, but how much of this can we afford |

## The stops

| Kind | In an act | What it is |
|---|---|---|
| `fight` | 5 to 6 | Its foes' names stand on the chart |
| `hard` | 2 to 3 | A named ship with somebody locked up in it |
| `port` | 2 | Trade |
| `quiet` | 2 | Heal, further, grow |
| `lifeboat` | 1 | Three people, one at a time |
| `graveyard` | 1 | What she can hold |
| `signal` | 2 to 3 | A short story with a choice: an event |
| `boss` | 1 | |

About 17 stops an act and days for nine to eleven of them. Blood comes back by half of what is missing between acts.

## Who builds what

`rules/` the run, `fight/` the fight, `content/` cards, people, foes, events, words and numbers as data, `client/` the pages, `ship/` how she looks, `story/`, `wiki/`, `players/`, `test/`. The laws of `yard/games/broadside/notes.md` hold: the rules know no content;
every name and sentence is in one place; a card's words are made from its data by the verb table, never written twice; the run knows a fight only through its door; the page draws what `observe` gives and nothing else; a state is plain JSON and a step is pure; `reveals` stops UNDO.
