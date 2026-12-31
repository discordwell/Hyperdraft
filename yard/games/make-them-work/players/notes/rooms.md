# The rooms of acts 3 and 4 against somebody who reads: a diary

Begun 31 December 2026, on `a608c1cdd8`. The order: for whoever reads what an evening will do the game got easier the longer it went. Each act is to cost more patience than the one before it, and the rooms are to do it by what they do, not by what they have.

## What counts here, and by whom

- `players/rooms.ts` (new): `play` has a saved list go through any rooms of its act alone, `played` reads the same of a run somebody played at the interface, `door` takes a player's own list out at the door of an act, `tell --people` says of everybody up there how often they got
  to work, what of it reached him and what was shrugged off. `players/before4.ts save --act 3` saves lists before act 3.
- **Real lists.** The program's lists are weaker than those of people who read, and the simulated reader (`--who reads`) pays three times what a real one pays with the same list. So a change was tried on the lists that real players had brought to the door.

## First look: three who had never seen the game, whole runs on Hard

Seeds 811, 824, 837, on a608c1cdd8. Reports: `rooms-whole-a.md` to `-c.md`. All three won. Patience lost, fight by fight, the boss of the act last:

| | A | B | C | on average |
|---|---|---|---|---|
| Act 1 | 9, 10, 8; 6 = 33 | 4, 14, 5; 9 = 32 | 4, 17, 2; 24 = 47 | 37 |
| Act 2 | 5, 2, 0; 1 = 8 | 0, 0, 0; 11 = 11 | 10, 4, 0; 26 = 40 | 20 |
| Act 3 | 0, 0, 1, 0; 0 = 1 | 0, 30, 14, 28; 34 = 106 | 13, 22, 15; 20 = 70 | 59 |
| Act 4 | 2, 1, 0; 14 = 17 | 4, 14, 1; 42 = 61 | 0, 0, 0; 48 = 48 | 42 |

- Act 1 was dearer than act 2 for all three. Act 3 was nothing to the strongest list and dear for the two others. The rooms of act 4 cost 2.4 on average, and five of nine were over on the first or second day.
- Asked afterwards which rooms they remember, they named bosses and what their own row did: "Of the rooms as places I remember almost nothing", "what I remember is mostly a number or a trick".

The program (105 whole runs on Hard, 36 of 100 won) pays 6 to 17 in act 1, 10 to 13 in act 2, 16 to 20 in act 3, 12 to 15 in the rooms of act 4 and 35 with its last bosses. It feels the hits, and players who read do not.

## Why the rooms did not bite

Nine earlier runs through act 4 read with `played`, 25 rooms:
- **They work about once.** Of an evening some 1 patience came home and 5 to 14 were shrugged off, and half of those who were there signed before they had worked once.
- **Nobody up there touched the row.** They handed hours over, and a row that shrugs is through with that. The one great night of day 2 or 3 was as large as it would have been against an empty room.
- **The danger was the same for everybody and so it was no danger to the strong:** what a room did was as much for a weak row as for a row that does 4,000 hours. A larger hit only finishes the weak one sooner.

## What did not work

- **To switch the best one off.** While eight Assistants followed whoever is highest around all day, the strongest list still paid 0 to 3, for it cleared the crowd with cards, and two others lost in 11 of 20 rooms. In the evening alone, and from eight on, it is a reason to clear them.
- **One large hit** (a Rocket Scientist of 50 on the second evening, a Yes-Man without a most: 66 in one evening of the last boss).
- **Weeks half as long again in act 4.** The program won 8 of 38 from the door of act 3 on in place of 15, and the strong list still won on day 1 or 2.

## What did

**A price that follows from how he plays.** The room with the Rule Keeper cost all four real lists something (28, 9, 25 and 11) and beat none. So most of what the rooms do now is one of three things: it costs by what the best one does, it is seen before and has an answer, or it takes somebody away for a day and not for good.

| Who | What they do to the row now | The answer |
|---|---|---|
| Podcast Host (Austin) | whoever handed over the most that day is his guest all night and sleeps tomorrow | fill him today, or have somebody else do the most |
| Rowing Coach (Boston) | turns the row round every morning | sit wrong tonight, or an energy |
| Kindergarten Strategist (Boston) | 2 patience for a step into each of the next three evenings, no shrug helps; off if she signs | sign her early |
| Valedictorian (Boston) | stands on the step of his highest too | |
| Lobbyist (Washington) | his lunch costs either way: the highest does nothing today, or 3 patience and more | give him somebody who does little |
| Press Secretary (Washington) | puts off 60 hours a day and not 12 | sign her first |
| Assistants (Open Range) | from eight on they follow the highest around all evening | fewer than eight by the evening |
| Copy Shop Owner (Open Range) | copies his highest every morning, a step lower, for up there | |
| Head of No (Grand Total) | what he says no to is back in the evening: a patience for 40 hours | leave him alone, or break him in one day |
| Newsletter Editor (Grand Total) | 60 emails that nobody up there reads he reads: 6 patience | sign him, or leave a Lawyer up there |
| Rocket Scientist (Grand Total) | had begun to count before one came in, and is at one on the second evening | |
| Rule Keeper (Careful) | nobody of his works more than 5 times a day for nothing, one time less every morning: a patience each | two or three who carry, or his week first |
| Man With the Bridge (Careful) | tells his highest about it all evening, each of his once | |
| Yes-Man (Careful) | an hour for every 60 of his best one's, 15 at the most | |

In his own row all of them do what they did. Each of them stands in the first group of the rooms of their place, for a room lasts two or three days.
Act 1 gives back on Hard: weeks shorter by three tenths (`TUNE.hard.size`), an Intern less in four apartments, a Chief Efficiency Officer and not a Team Lead beside Bryce (he had him work three times: "tomorrow −44"), and in The Slides nobody who lives on the Networker's calls. A first try, bosses a
seventh shorter, had done nothing: round 3 paid 63, 41 and 53 there, 37 of it in The Slides on the way to the first apartment. With the first list the simulated reader now pays 14.5 a room there and not 21.

## The rounds

Reports whole, with every act: `rooms-r1-*.md`, `rooms-r2-*.md`, `rooms-r3-*.md`. Patience lost, fight by fight, the boss of the act last. Each round was played on the build as it was then, and changes came after it.

| | Act 3 | Act 4 |
|---|---|---|
| Round 1 (c9d27c9b29), A: the strongest list of the first look | 4, 0, 1, 1; 0 = 6 | 0, 0, 0; 33 = 33 |
| B: its weakest | 0, 10, 8, 37; lost to Surveygirl by a mistyped answer | |
| C: a list of the program's | 10, 0, 0, 7; 8 = 25 | 32, 0, 8; 0 = 40 |
| D: C's of the first look, from act 4 on | | 0, 6, 9; 0 = 15 |
| Round 2 (388546cb0e), A: a list of the program's | 0, 15, 6; 0 = 21 | 10, 21, 0; 8 = 39 |
| B: the weakest of the first look, from act 4 on | | 16, 21, 27; 43 = 107 |
| C: round 1's C, from act 4 on | | 2, 1, 35; 0 = 38 |

Round 3, whole runs from the first morning (the build before act 1 got its shorter weeks):

| | A | B | C |
|---|---|---|---|
| Act 1 | 6, 37, 6; 14 = 63 | 10, 9, 4; 18 = 41 | 6, 22, 10; 15 = 53 |
| Act 2 | 7, 1, 7; 7 = 22 | 31, 0, 3; 5 = 39 | 0, 3, 0; 15 = 18 |
| Act 3 | 12, 0, 4; 0 = 16 | 0, 10, 0, 0; 0 = 10 | 12, 8, 11; 28 = 59 |
| Act 4 | 1, 6, 4; 15 = 26 | 4, 0, 0; 29 = 33 | 17, 10, 12; 38 = 77 |

What the players said that changed something:
- **"The Rule Keeper is poison for my way of playing, so I took the only street that kept him out of most rooms"**; "I avoided The Copy Shop, because a copy of my best person sounded worse than any other room"; "I avoided The Cold Plunge because five Assistants would have stopped my Chief". A deed makes the calendar a choice, before anybody goes in.
- Both who went through The Letter name it when asked: "everybody who signs brings the Recruiter new Assistants, so I tried to sign nobody". So she stands in more rooms of Open Range.
- A mistake of ours: the horn did not silence the Rule Keeper's fine (25 patience); a Podcast Host who was put to sleep still had his guest; the copy came without a word; a Newsletter Editor beside a Senior Partner made a first evening of 135.
- "Tomorrow: you give in" on every first morning, before anybody sat: five of the ten players of the first look and of rounds 1 and 2 say they stopped believing the number. It is said once those who start have sat down.
- **The Angel Investor cost nobody anything, five times of five:** a no was free. Now he lends it to the others up there. No player has met that yet, nor the three houses of every city of act 3 with a Rowing Coach, a Valedictorian and a Lobbyist in them.

## What was reached, and what was not

- The rooms of act 4 cost a player who reads 2.4 each before and 7 of 9 cost nothing (0 to 2); over the three rounds they cost 9.0, and in rounds 2 and 3 it was 6 of 18.
- **A strong list still walks through act 3:** two of three in round 3 paid 16 and 10 for all of it, and called it the easiest act. A weaker one pays 59. What is asked there is asked in the evening, and they win by day.
- **Three of six whole runs were carried by Exit Interview** (with a Chief of Staff, with a Team Lead, or with Please Hold, a Networker and a Side Hustler): the row is sent home by day, for 1,000 to 10,000 hours, and END TURN is never pressed. No room can do anything about it. It is the card.
- Act by act on average, whole runs: 37, 20, 59 and 42 before, 52, 26, 28 and 45 in round 3. So acts 2 to 4 stand in the order that was asked for, and act 1 did not yet.
- Act 1 was the hardest act for three of the six who were asked, act 3 for two, act 4 for one. What it is with its shorter weeks no player has tried; the simulated reader pays two thirds of what it did.

## Whole runs by the program, before and after

The same 105 seeds on Hard, on a608c1cdd8 and at the end. Patience lost in an act, of those who came to it:

| | Act 1 | Act 2 | Act 3 | Act 4 | Won |
|---|---|---|---|---|---|
| Before | 33 | 44 | 60 | 69 | 38 of 105 |
| After | 19 | 41 | 59 | 71 | 33 of 105 |
| Came past it, before and after | 97, 103 | 93, 100 | 66, 67 | | |

- The rooms of act 4 beat it in 8 of 235 fights (8 of 233 before), at 15.0 a fight (13.7). The Man Who Came Back beat it in 3 of 13 (5 of 15), the Worried Builder in 4 of 13 (6 of 15), The One-Thing Man in 19 of 33 (9 of 28).
- **That last one is who comes, and not he.** The same 20 lists with 54 patience, two lucks each, lose to him 14 of 40 times on either build. More runs live to meet him now, the weaker ones among them, and his 51 on the second day is a cliff at just the patience they bring.
- On Regular: a first-time player wins 34 of 100 (119 runs; 38 of 120 before), whoever knows the game 92 (63 runs; 53 of 60 before).
