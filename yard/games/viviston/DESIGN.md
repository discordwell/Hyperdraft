# HOLD FAST

The one page everybody builds from. The lead changes it; everybody else asks. The fight's exact rules: `yard/design/viviston/hands/RULES.md` (the toy that won) and `fight/HOOKS.md`.

> You are a freighter made of four hundred people, and you have a delivery for a city under siege.

**The tension, in one sentence: you only have so many hands, and everything worth having has to be held.**

She has containers for Viviston and means to deliver them. On the way she throws a good many of them at people. The last page says how many arrived.

Three acts: **the Approach** (the Melk, clan by clan), **the Cordon** (the Melk in Bitaxi pay, and a few Bitaxi), **the Siege** (the Lishanist Court itself, and Melk who stayed for the loot; one of the last ships at the end). Who they are and how she is built: `WORLD.md`.

**Whose a ship is can be felt.** The Melk come in and stay on her: ram, hook, saw, pile on. The Bitaxi will not be held: they slip out of a grip and keep out of reach. The Court ties her hands, and says so: each of its ships shows this turn's act and the next one's (`tells` in its record), and it comes so.

**Whose a weapon was can be felt, too.** The parts off each people's ships have one word before their own rule (`content/parts/peoples.ts`): Melk iron **holds on**, Bitaxi ceramic **comes back**, the Court **gives orders**. Each of the three gives her one more act a turn, in its own way: iron stays on a ship and makes room for a new hand, ceramic is there again beside the new ones, the Court makes another hand act twice. What counts is how many hands act: more grip instead changed nothing (counted 2026-12-26). A wreck shows one part of that ship's own first, and beside it whatever its people make, now and then something stolen (`content/parts/found.ts`). A part whose own rule would fight its word has another rule, or none of the word.

## The three things she has

| | What it is | Where it goes |
|---|---|---|
| **Blood** | Her health, 70 to begin with | Wounds bleed. Back by eating wrecks, and by lying in quiet water |
| **Racks** | 16 places along her spine. A container fills one; so does every part that joins her after the start | When all are full and a part joins, a container goes overboard. When no container is left to lose, no part can join until somebody goes home |
| **Lights** | The districts of Viviston that still fight, 40 to begin with. One goes dark every day | Every lane takes days, and so does lying still. In the last fight the city fires with her, each turn, as many as it has lights |

There is no gold. **Containers** are the money, and in a fight they are armour and things to throw. She sets out with 9.

**The siege tightens.** At 30, 20, 10 and 0 lights every shot of theirs hits 1 harder: +1, +2, +3, +4. At 0 lights the city does not fire in the last fight, and each day costs her 3 blood. So days are never free, and the picture of the city, where a light goes out each day, is the run's clock.

## The fight, in ten lines

1. **A card is one of her hands.** Its number is its grip: how strong it is, and how many turns it lasts.
2. She has five places. Each turn the free ones are filled from her deck. A hand that holds on keeps its place, so one fewer comes.
3. A hand does one thing a turn: grab, throw, or go over from what it holds to something else. Letting go is free, but a hand that let go, threw or slipped is limp until the turn ends.
4. It can take hold of anything: a ship, a wound, a container, a wreck, a shell, a plate, another hand.
5. When the turn ends, everything held is worked: ships are squeezed for the grip on them, wounds bleed only what the grip leaves. Then every hand that holds tires by 1. At 0 it slips.
6. A ship is **caught** when the grip on it reaches its pull. It does nothing, and can be put in front of a rib or thrown.
7. A shot lands on a rib. What stands there takes it, a container or a caught ship; what gets through opens a wound, which bleeds from the next turn until it is held. A container taken from her back stands before the rib it lay at, or, if nothing comes there, before the open one that is hit hardest.
8. A throw: both lose the smaller number. A ship that breaks in a hand leaves its wreck there; otherwise it drifts for two turns.
9. Every number on the page is what will happen. UNDO goes back to the last thing revealed.
10. From the ninth turn each turn puts out a light in Viviston. What she holds at the end is what the fight pays.

## What this game does instead of the usual

| | |
|---|---|
| **What a fight pays** | What she is holding when it ends, and nothing else. For each wreck in her hands, one choice of three: **graft** it (take one of the parts it shows, a card for good), **eat** it (blood), or **strip** it (a container). The first of them is always one of that ship's own, two to five of them, the more the oftener one meets it, what one sees on it; the others come out of all that its people make, by rarity, and one in five is stolen (the owner, 2026-12-28: "a part from a list and then parts from sort of a random list"). So what a ship has on it is learned by meeting it, and the wiki has it |
| **How a card joins** | It takes a rack for good. Two families: **taken** parts come off wrecks, big and strong and wanting hands; **grown** parts are her own, from quiet water, small and good with each other |
| **How an artifact comes** | It is somebody who comes aboard. They ask, and **nobody comes aboard without a yes** (asked for by the lead, 2026-12-22): whoever a hard fight or a boss frees, whoever a signal brings, whoever wants a passage in a port. Escape pods (`lifeboat`) hold three people: all of them stand there at once, with what each does and costs, and one comes or nobody. It is one page and one ask of the run (`aboard`: `yes:<id>`, `nobody`). A no leaves the run as it was, but for what a signal had cost already; nobody asks twice, but for a passage |
| **What growing and healing cost** | Days, in **quiet water**: heal, or further a part, or grow a new one. The first thing costs one day, the second two, the third three. She may lie there as long as she likes |
| **What a shop is** | A **port**: a list of particular people who want so many containers for a particular thing (a part, a passage for somebody, a surgeon's work, blood). No two ports want the same. And once in each port somebody may **go home**: a card leaves for good, and a rack comes free. The first in a run costs nothing, each after it one container more (2026-12-23): for nothing it was right every time, and no choice |
| **What treasure is** | A **graveyard**: old wrecks. She takes what she can hold: each thing there wants one to four of her hands, and she has as many as she has |
| **What a boss pays** | Another **hand**: one of three kinds of arm, each odd in its own way. She sets out with five, and has six and then seven |
| **What an upgrade is** | A part grows further, one of **two** ways: its own, or the metal's. Once |
| **How the map is travelled** | A chart of the act with every stop and lane in sight. She goes where she likes, back too, and each lane takes 1 to 3 days. It tells what kind of stop each is how many ships wait at a fight and whose they are, and not which, what they carry, who is locked up or what it will cost; only who ends the act is named (the owner, 2026-12-28: "some mystery to fights"; `TELLS` in `rules/observe.ts` decides it). Spent stops are open water. She may go for the boss whenever she can reach it. So the question is never which of two doors, but how much of this can we afford |

## The stops

| Kind | In an act | What it is |
|---|---|---|
| `fight` | 5 to 6 | The chart shows how many ships wait, and whose |
| `hard` | 2 to 3 | A prison ship with somebody locked up in it; which it is, one finds out there |
| `port` | 2 | Trade |
| `quiet` | 2 | Heal, further, grow |
| `lifeboat` | 1 | Three people at once: one of them, or nobody |
| `graveyard` | 1 | What she can hold |
| `signal` | 2 to 3 | A short story with a choice: an event |
| `boss` | 1 | |

About 17 stops an act and days for about eleven, ten and nine of them, the boss counted. A run is 60 to 90 minutes. Blood comes back by half of what is missing between acts.

## Who builds what

`rules/` the run, `fight/` the fight, `content/` cards, people, foes, events, words and numbers as data, `client/` the pages, `ship/` how she looks, `story/`, `wiki/`, `players/`, `test/`. The laws of `yard/games/broadside/notes.md` hold: the rules know no content;
every name and sentence is in one place; a card's words are made from its data by the verb table, never written twice; the run knows a fight only through its door; the page draws what `observe` gives and nothing else; a state is plain JSON and a step is pure; `reveals` stops UNDO.
