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
