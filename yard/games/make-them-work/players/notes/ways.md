# Two ways to win that were not there: emails, and outdoing

A diary, 30 December 2026. What was tried, what it came to, what was dropped. The order: a run built round emails won 10 of 100 on Hard, one built round outdoing 23, a mixed list 41, no card at all 12; both should come to 35 to 45, and
whatever wins today stays as it is.

All counts on Hard, the same seeds 1 to 60 (±12 of 100), whoever knows the game (`players/run.ts`), unless it says otherwise.

## Why they lost

**Half of it is the people.** A forced run takes its people before better ones too, and those were the weakest there are:

| | cards as they come | the way's cards |
|---|---|---|
| people as they come | 43 | 17 (emails), 20 (outdoing) |
| the emails' people (Senior Partner, Lawyer, Newsletter Editor, Working Group, Junior Banker) | 23 | 10 |
| outdoing's people (Team Lead, Thought Leader, Speaker, Accountability Partner) | 27 | 23 |

**What was seen in a dozen fights, day by day.** Fights on Hard last three to four days and are lost on the first two evenings.
- An email does nothing by itself. It takes some fifteen of them and the Lawyer or the Senior Partner at work: that is day 3. On day 1 a hand of email cards is a hand of nothing (none of them can be played for anything), and the way has no defence and
  nothing against a crowd.
- A pair is one job more for one person. With two people and Doug in the row there is one pair on day 1 and two on day 2, each costs an energy, every payoff counts those pairs, and it stops after one: whoever is set off sets nobody off. So it
  is a smaller Everybody, Now until the fight is decided.

## What cost time

- **`--change` did nothing for any card whose face was read while the game loads** (the kit keeps faces, `packages/run/src/verbs.ts` `face`). Two cells of 60 runs with a changed card came out the same to the letter. `changed` in `players/bite.ts` mends
  it. Whatever was counted with `--change` before 30 December 2026, 21:35 UTC, may say nothing.

## First try: a job for each of the seventeen, and why most of it was worth nothing

Measured one by one in the fights of forced runs (81 fights each, ±2). Out of Office (shrug 7, an email for each hour shrugged off) saved 4 plain and 7 underlined, Unsubscribe 2 and 4. All that paid only once there were emails or pairs saved 0: Read Receipts, Inbox Zero, The Long Thread,
Stand-Up, Team Olympics, The Parking Space, Trophy Shelf. A look at when they were played said why: never. **A fight lasts three to four days, so a card comes up once, on day 1 or 2, beside four others and for 3 energy.** What does nothing on that day is not played, and it does not come again.
So the rule for each job here: **it does a starter's worth on the day it is drawn, alone, and more with what the way has made.** (Pair makers were worth 5 to 6 in outdoing lists, Seating Plan 7 for 1 energy and nothing for 2.)

Dropped on the way: Read Receipts that only pays from the pile; Forty Voicemails as "tomorrow your row works before you are up" (0, twice); Let Him Go that takes one of theirs home too (0, and −0.2 for two: whoever signs works for him, so whoever only leaves is a loss);
The Group Chat as emails by pairs (0.1); The Parking Space as "as many of theirs do nothing as outdo somebody" (0: no pair on the day it is drawn); Stand-Up and Team Olympics for everybody who outdoes somebody at once (0, the same reason).

## Whole runs, first sight (60 each)

| | before | with the second try |
|---|---|---|
| emails, with their people | 10 | 25 |
| outdoing, with its people | 23 | 33 |

## What an email is worth

All seventeen email cards and three good cards of the mixed list, plain, in the same 30 fights of email runs (±2.5): Out of Office 4.3, 4,000 Unread 2.2, Employee of the Month 2.1, Fast Track 1.8, URGENT 1.7, Unsubscribe 1.2, Please Hold 0.8, Reply All 0.5, Open Bar 0.3,
Read Receipts 0.1, Inbox Zero −0.1, Forty Voicemails −0.1, The Long Thread −0.3, Per My Last Email −0.3, The Passwords −0.4, Titles for All −1.3, Cc Everybody −1.8, Quick Call −2.4.
- So in such a list the good cards of the mixed one are no better than its own best, and what drags it down are pure makers and thin payoffs: The Passwords writes ten emails on day 1, and that is worth less than a point of patience. The pile is about 12 on day 2 and 30 on day 3.
- And whoever lives on emails is one person or two, who rest every second fight on Hard. With only the Senior Partner, the Lawyer and the Newsletter Editor forced, and everybody else by what they are worth, it was 15 of 56, no better than with all five.
- Hence, by multiples: Cc Everybody an hour for each email and not for two, Read Receipts two hours each, Inbox Zero an energy and a card for every 4, Per My Last Email 14 and 8 for each, The Junior Banker five in his row (three upstairs as before).

## Whole runs with an email worth more, still by a player who does not know the cards (60 each)

Emails 32 of 100 with the Senior Partner, the Lawyer and the Newsletter Editor (25 before the change), outdoing 33. Room by room both cost what the mixed list costs: in act 3 an email run loses 17.6 a fight and a mixed one 19.1, in act 4 17.0 and 18.9. 62 of 100 come to the last
act, as with the mixed list. **All of the gap is the last boss:** outdoing beats him 59 times of 100, the mixed list 81.

What each email card saves plain and underlined in fights of email runs then (82 fights, ±1.5 to 2): Read Receipts 3.3 and 5.3, The Long Thread 2.4 and 2.4, Cc Everybody 1.9 and 3.3, Out of Office 1.7 and 3.7, Per My Last Email 1.7 and 2.3, 4,000 Unread 1.2 and 3.0, Please Hold 1.1 and
2.0, Forty Voicemails 1.0 and 1.4, The Passwords 0.5 and 1.1, Reply All 0.5 and 1.8, URGENT 0.4 and 2.1, Inbox Zero 0.2 and 0.9, Unsubscribe 0 and 1.2, Quick Call −0.6 and 1.6, Open Bar −0.8 and −0.6.
- Open Bar's emails come in the night that ends the fight. It has another job since: nobody sleeps after Overtime any more.
- Trophy Shelf as a chain that goes on from one who outdoes somebody to the next was hard to say and hard to see. It works every morning now, once for each city: the one card of outdoing that grows over the run.

## He learns the list

`WAYS` in `players/table.ts` (30 December 2026) is what cards are worth in runs built round one way, counted in such runs, and `way` in a `--round` has the player go by it when he picks, buys, underlines and crosses off. With it, and nothing else changed:

| Hard, seeds 1 to 60 | |
|---|---|
| emails, before | 10 |
| emails, new cards, a player who takes them for what they were | 32 |
| emails, the same cards, a player who knows them | 40 |

**Outdoing adds and does not multiply.** The first count in its own fights (82, ±2): Team Olympics 1.8 and 2.8, Open Plan 1.2 and 2.7, The Parking Space 0.9, Seating Plan 0.7 and 1.5, The Group Chat 0.6 and 1.4, and nothing else more than 0.5. A link at most doubles one person, a step makes a job of 5 one of
10, and a job more on day 1 is five hours against a week of a hundred. So Stand-Up as "once, twice, three times along the chain" was worth −0.2, and is a step for the highest and for everybody who outdoes somebody; Relocation Package (0.4) makes relocating free, and whoever moves outdoes whoever sits before them.

Counted again after that (82 fights of outdoing runs each): Stand-Up 1.6 and 2.8, Relocation Package 1.0 and 2.3. Trophy Shelf in three versions: a job every morning for each city so far 0.6, a can for each city −0.1, a step every morning 1.2. It is the step.

| Hard, seeds 1 to 60 | |
|---|---|
| outdoing, before | 23 |
| outdoing, new cards, a player who takes them for what they were | 33 |
| outdoing, with Stand-Up, Trophy Shelf and Relocation Package as they are now, and a player who knows them | 47 |
| a mixed list on the same seeds, before | 43 |
