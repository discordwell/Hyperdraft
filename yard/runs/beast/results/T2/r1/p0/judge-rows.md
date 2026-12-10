# T2 r1 judge-rows: the five drafts, through the owner's rows and the stage's checks

Lens: the rows this brief names (L5, L13-story, L32, L80, B5.14-pieces; carried L14, L15, LN7), the two late notes
placed on this stage (LN8, LN11), and the stage's registered checks. Every player line was read aloud first, then the
hook, then the lens. The drafts are in the gameplay lane at `docs/yard/beast/story/`.

## The ranking

| Rank | Draft | Title | In one line |
|---|---|---|---|
| 1 | draft-2 | *Everybody Back In* | The only draft the stage's checks have read: all fifteen story rules, nothing found. Its hook is LN8 almost word for word. Its seams are four lines that explain a word. |
| 2 | draft-4 | *Everybody Back In* | The best carry from the first scene to the last: "After you." / "No, no. After you." opens the run and ends it. One hole in its spine, no data, a kit nobody has dealt. |
| 3 | draft-1 | *Everybody In* | Whole and funny, with a way in and out on every piece. Its second boss's reason is undone on every run, and its villain's name is a wiki entry's title. |
| 4 | draft-3 | *A Cell for Everything* | The most sayable talk of the five. No piece has a way out, and its second act is a beat the first game spent. |
| 5 | draft-codex | *One Cage Per Customer* | Careful about pieces and ties. Its world is the hardest to follow cold, and nobody in it declines a way out. |

No draft's lines are lines nobody would say, so the lines do not sink any draft. No draft's world or names belong to
an existing game. draft-3 reuses one spent beat, not a spent story; see "Decided here".

## What the checks say

I ran what could be run. A draft writes no `bible/story.ts`, so the stage's gate reads none of them.

- **draft-2 carries its story as data (Appendix B).** I copied it to my scratchpad, pointed its import at the lane's
  `yard/packages/lint/src/story`, and ran the fifteen rules. Every rule read it and found nothing.
  `pieces-read-as-intended`: 51 cases with ways in and out, 62 scenes over 1,000 sampled runs. `spine-must`: 14
  facts, 3 bosses. `dates-agree`: 3 spans. `collectible`: the kit dealt over 1,000 routes as the draft says (one
  piece on 38, two on 263, three on 474, four on 225; eight finales). The draft's claim holds.
- **No other draft carries data.** draft-3 and draft-4 each take the kit and say the dealer has not been run on it.
  draft-2's own first rule dealt a full kit on most routes before it was cut, so an undealt kit is a real risk.
- **Names.** `belongs.py check` and `entries.py check` on all five: no hit in draft-1, draft-3, draft-4 or
  draft-codex. draft-2's hits are all in its own section 10, where it lists what it does not use.

| Check | draft-1 | draft-2 | draft-3 | draft-4 | draft-codex |
|---|---|---|---|---|---|
| `pieces-read-as-intended` (gate) | Ways in and out on all 28 pieces and 9 cold opens. Open: what a piece reads as when it "goes up" a floor | Read by the rule: nothing found | **No way out on any of 35 pieces or 9 cold opens** | Ways in and out on 34 pieces; the 9 cold opens have none. **Hollis's cell** (below) | Ways in and out on all 17, with a way out for taking and for leaving |
| `spine-must` (gate) | On the spine, in a briefing | Read by the rule: nothing found | On the spine, in the Director's own orders | On the spine, in pictures and talk, with two briefings | On the spine, in the fixed approaches |
| `dates-agree` (gate) | 99 days; thirty, thirty and forty years. Agree | Read by the rule: nothing found | Sixty years, said three times. Agree | 99 days; twenty, twenty, thirty and eleven years. Agree | No date or age |
| `parity.screen-list` (gate) | 15 marked. Row 14 says "ours, in our words": one mark only | 15 marked | 15 marked | 15 marked | 15 marked |
| `boss-reason-felt` | Thin for Act 1 (a night shift nobody met). **Act 2's reason is false on every run** | The dog hunted Okoro; the Director ordered both destroyed and held | Felt each time, through Ruth | The most felt: legs under the Lump's arm, Gail's arm in a sling, her street | Felt: Mina's hand, her front hall, the Beast thrown |
| `villain-graph` | serves, answers to | serves, serves | serves, answers to | serves, serves | serves, serves |
| `collectible` | Dropped, with a reason | Taken and dealt | Taken, not dealt | Taken, not dealt | Dropped, with a reason |
| `hook-object` | The chalk | The file | The book | Gail's keys | The camera |
| `refrains` | The Doorman's "After you." twice | None | Ruth's rules twice, "This is the Director." four times, Nan's line twice | The Beast's "After you." twice | None |
| `seams`, `optional-step-pays`, `cast-wants` | Met | Read by the rules: nothing found | Met | Met | Met |
| `turn-on-spine`, `turn-teased` | Dropped by all five, each with the same sound reason: the clash is there from the first picture | | | | |

## What the rows say

| Row | What I found |
|---|---|
| L5 | All five mark the reference's fifteen screens and keep one hero and one card pool. |
| L13-story | All five are outlines with the turn left to T3. draft-4 promises "nothing he has locked comes open again" and draft-2 promises that caught things get out: each binds T3 one way. The synthesis should leave that fork open. |
| L32 | draft-1 to draft-4 each take one of the research's four frames. draft-codex writes its own frame and answers the research's forks one by one. |
| L80 | draft-3 gives the reference's reason and its own: Spire shows a whole act so a player can plan a route, and a breach is reported room by room. draft-1, draft-2 and draft-4 compare in a table. No draft quotes a figure from memory. |
| B5.14-pieces | draft-2 is proven by the rule. draft-codex writes the strongest sentence on it: "No report claims that an optional occupant was caught by hand on a run that passed its room." draft-3 keeps Ruth and Gus out of every Act 2 piece because she is held from the midpoint. |
| L14 | All five give a premise in three sentences and a spine an act, and link pieces. draft-2 asks the player to follow a lie and who signed an order; the other four ask for less. |
| L15 | Pools: 12, 9, 7 (draft-1); 16, 11, 10 (draft-2); 16, 11, 8 (draft-3); 15, 11, 8 (draft-4); 8, 5, 4 (draft-codex). Act 1's is the largest in each. |
| LN7 | Only draft-codex writes the dated comment, and it makes the hundred days a painted sign. draft-1 makes the count the hook's own object. All five leave the built example to T3. |
| LN8 | draft-2 shows the choice: he stands in the open gate and shuts it from the inside. draft-1 ends him locked in with the villain by choice. draft-4 has him hold the door for Gail and walk back down. draft-3 says the way out is passed three times, and no scene shows it. In draft-codex no way out is ever offered. |
| LN11 | The place plays straight and only the Beast is bright in all five. draft-codex is the least funny as written. |

## One fault three drafts share

In draft-1, draft-2 and draft-4 the tie from a boss to the villain, and the boss's reason, are briefed by the
companion: Dr. Lund, Dr. Okoro, Hollis and Dr. Okafor each stop to explain. That is WORDS rule 2. draft-3 and
draft-codex do not have the fault: their villain gives the order where the player can see it ("Staff, stay in your
shelters. I'm letting the Retriever out." and "Keep the rooms moving. I'll clear the far end."). A door-opener
gives no orders, so his ties are pictures: he is seen leading the thing out.

## draft-2, *Everybody Back In* (first)

**Lines.** The pool is the best-written of the five: "It's in a cell now, and it wants a rematch." "Four hundred and
twelve rats, all in one cage, and you counted every one." These fail:

| The line | Why | What a person would say |
|---|---|---|
| Okoro, in the locker: "That was the Porter who let you out, and the dog is his. They built this whole Site to keep him in." | Nobody hiding from a dog says this. | "Is it gone? It's been at this door since the lights went." The dog at the Porter's heel belongs in the second picture. |
| Okoro: "Keter means it gets out. You keep putting things in." | One of four lines that explain a word, one at every seam. | "Six years I've had you down as a runner. I'm crossing that out." |
| Okoro: "Decommissioned means destroyed. He means you." | The same. | "He means kill you." |
| Okoro: "Pending means we don't know what box you go in." | The same. | "I don't know what to call you any more." |
| Okoro: "Thaumiel is what we call the thing that holds all the others." | The same, as the ending's last spoken line but one. | "There's a word for the one that holds all the rest. I never thought I'd write it." |
| The Director: "It promised me every door in the world, if I kept you down there." | A person who has seen only the game cannot say what he was promised or why he wanted it. | "I only had to keep you downstairs. That was all he asked." |

**Take.**
- The hook: "Every monster in the Site breaks out, you included, and you'd rather lock every one of them back up,
  guards and all, than walk out the open door."
- Appendix B as the bible's starting shape, with its planted check on *The Workshop*.
- The kit's rule as dealt (7.4), and the sentence that a run with nothing still walls him in.
- "Hello, everybody. This is the Beast. Please go back to your cells." The speakers changing hands is the clash in
  one line.
- "Everyone ends in a cell, which is the joke, and each gets what they wanted inside it" (section 4).
- The three things to do with a door (6.1), as a proposal to A1.

**Drop.**
- Three of the four class lines. Keep the crossed-out word as a picture at each seam and let one line stand.
- The Director's unexplained want. draft-1's is better: "Thirty years I've kept this place shut, and I want to go
  home."
- "You're the Beast. You love a cage more than anything in the world, and you locked yourself in this one for a
  hundred days." The picture of the tallies says it. draft-3's opening says who he is in talk.
- "She built half the cells on this floor" beside a floor sixty years old and a builder of thirty years.

## draft-4, *Everybody Back In* (second)

**Lines.** Gail sounds like a person: "It got my arm." "If that door opens, all of it goes down my street." The pool's
ways out are plain and do not all end on a turn: "You count them back in. There's one more than the chart says."
"They do now." These fail:

| The line | Why | What a person would say |
|---|---|---|
| Gail: "Everybody down here knows you. You never hurt anything. You just lock it up." | She tells the Beast who he is. | "Oh. It's you." She lowers the wrench. |
| Hollis: "A little bellhop woke up the Lump, the big one in the last cell, and laid it down across the gate. Every door opened as he went by." | A name with its meaning tucked in behind it. | "There was a little man in a bellhop's cap. He walked the big one out of the end cell like a dog on a lead." |
| Dr. Okafor: "That bellhop let the Hands out first. It's holding the vault door open for him. He's going up through the tower to the top door, and everything he lets out is going with him." | A briefing through a door crack. | "He let the Hands out first. They've got the vault door, and they won't let go." Keep her next line as it is: "We kept him in a room with no door. Tonight it had one." |
| Director Greer: "That's the key to the top door. Don't you dare." | She names the thing for the player. | "Not that drawer. Don't you dare." |

**Take.**
- The call: "No, no. After you." and the ending's first two panels: the Beast holds the box, "After you.", "He can't
  say no to that. He steps in, and you shut it." The rule the ending turns on is shown in the first minute, not told.
- "Okay. Last one to wake it up wins." A format said as he would say it.
- Gail's keys as the thing handed over and handed back, and "She's the last one out."
- Each boss holding a door open for him, so caging it shuts something the player can see.
- *The Tenant*: "I've lived here eleven years. I'm not going out in that." "You're my favourite."

**Drop.**
- Hollis's cell found "open and empty" at the late scene. It contradicts "nothing he has locked comes open again"
  (6.3), the file's "Whatever it shuts in stays shut", and "you never walk back" (6.1); and the Bellhop had already
  gone on ahead. Either what the Beast shuts stays shut, or the Bellhop can undo it, and the draft says both.
- The kit until the dealer has run on it.
- The cold opens as phrases: each needs its way in and out.

## draft-1, *Everybody In* (third)

**Lines.** The Doorman's are the best villain lines of the five: "After you." "Mind the step." "Everyone's leaving.
You could go too." The ending's "Oh, I'm not going anywhere." is right. These fail:

| The line | Why | What a person would say |
|---|---|---|
| Lund, in the call, five lines running: "That's the thing from Cell Nine. Everyone calls it the Counting Man." "It counts to a hundred, and then it comes looking." "It found the whole night shift." "I saw the Doorman on the cameras. He opened Nine before anything else." | A frightened woman climbing into a monster's cell does not brief him. | "It's the one from Nine. It counts, and then it comes and finds you. Shut the door." The night shift is Dobbs's to say, and he says it at the lockers. |
| Dobbs: "That's the town. Five thousand people, and they've no idea what's coming." | The number is there for the plan. | "That's the town. They've no idea." |
| Lund, at the old front door, three sentences of his history. | One too many. | Keep the fire door, which is funny, and "In forty years, nobody ever saw him go through a door first." |

**Take.**
- The chalk: ninety-nine marks, one on every cage, one at the end. It is LN7 as the hook's own object.
- The Counting Man's fight line, "One hundred! Found you!", and "That's day one. Ninety-nine to go."
- Director Marsh's want, in his own mouth.
- *The Freezer* and *The Smallest Cell*: things that want to be shut in.
- The loss: "Hey! Who locked this?"

**Drop.**
- "He turned it before you got to him." The player is told to cage the Director before he lifts the lockdown, and on
  every run he has already lifted it. B5.14-boss-reason asks why the player cares, and this answers that it made no
  difference.
- The name "the Doorman". draft-2 and draft-4 each read it on the wiki's series pages as an existing entry's title
  and dropped it. draft-1 says no entry is named. The research's `entries.json` has no row for it, so it is either
  renamed or added and credited.
- A day on each pool piece beside "any one, in any order" (6.1). One of the two goes.
- "What is left open goes up" until someone says what a room reads as on another floor.

## draft-3, *A Cell for Everything* (fourth)

**Lines.** The talk is the most natural of the five and needs the fewest cuts: "That's a big dog. I've got a big
cage." "Putting people in cells is my job." "Don't tell anyone." Ruth's "Morning. Same rules as always. No boxes, no
locks, and no counting." tells the player who the Beast is without a narrator. These fail:

| The line | Why | What a person would say |
|---|---|---|
| Gus, running past on the stairs: "The burn team's up here. The Captain doesn't catch things. She burns them." | Three sentences from a man running. | "Burn team's up there. Don't let them see you." |
| Ruth's note in the margin: "They've taken me to holding. Keep the book." | Nobody being dragged off writes a tidy note. | The book on the floor, open, is the picture. No line. |
| "This is the Director." four times. | She would say it once. | Later announcements start with the order. |

**Take.**
- The villain's ties in her own announcements, heard as she gives them.
- The cell with no lock, and its picture.
- The rule that cages the Foundation: "Anyone who's been near an anomaly is held for observation." "You've been near
  me." It is LN8 done by the Foundation's own book.
- Nan: "Shut the door behind you, dear. There's a draught."
- Why the map shows only the doors in reach (6.4): the reference's reason, then this game's.

**Drop.**
- Act 2 as written. Ruth locked in the Captain's holding cell, with the boss standing in front of it, is the first
  game's Act 1 room: the research says "A cage as the villain's prison for the hero's charge" must not repeat, and
  "to rescue is spent" (`what-binds.md` section 4). The midpoint, the late scene, the boss and *The Only Door* all
  hang on it.
- The pool as written: 35 pieces and 9 cold opens with a way in and no way out.
- The kit until it is dealt.
- A breach with no cause, under a villain who did not cause it.

## draft-codex, *One Cage Per Customer* (fifth)

**Lines.** They can be said. Most of Mina's are directions ("Put the whole rack on the siding. I'll get the tape from
this end."), which is talk and not story. The Beast's are good: "Do you think it wants to see what it won?" "I made
one for everybody." "You can keep the building." The trouble is rule 3: rooms shipped whole on a line, household
doors as receiving doors, the siding and the points are all needed before the first act makes sense. These fail:

| The line | Why | What a person would say |
|---|---|---|
| Mina: "If it gets that door open, it can send a room into somebody's house." | She explains the premise. | "Somebody lives behind that door." |
| Mina: "That's my flat behind it. Get it away from the door before it puts a room through the next one." | The second half is the plan talking. | "That's my hall. That's my actual hall. Get it away from that door." |

**Take.**
- The pieces sentence quoted above, and a way out written for taking and for leaving.
- Soft Knock: "Could I have the one with the felt on the walls?"
- The last picture: a ribbon round the whole yard, and "You can keep the building."
- The dated comment for LN7.
- The answers to the research's forks, as a list the synthesis can check its own against.

**Drop.**
- The freight yard as the world. The owner's breach is every cell opening and the Beast choosing not to leave; here
  the breach is a shipping accident and no way out is offered.
- The hundred days as a sign and nothing else.
- Pools of 8, 5 and 4 with one cold open an act.

## Decided here

| What | The alternative | Why | How to overrule |
|---|---|---|---|
| draft-3 is fourth, not last | Rank it last under the rule on a story another game of this yard spent | It reuses one beat, in one act of three. Its hero's want, its villain and its hook are new, and the research's own first copy question ("Does beast's hero want something neither earlier hero wanted?") it passes | Read the rule strictly: draft-3 and draft-codex swap, and nothing above them moves |
| draft-2 is first, over draft-4 | draft-4 first, for its lines and its ending | My lens is the rows and the checks. draft-2 is the only draft the checks have read, its kit is dealt, and its hook is LN8's own sentence. Its failing lines are six, and each can be cut or said again | A judge with another lens weighs the ending more; the referee sets them side by side |
| "the Doorman" is a name to change, not a draft to rank last | Rank draft-1 last for a name that is another work's | The wiki is the owner's chosen world, under a licence that allows the name with credit; it is no existing game's | Hold the name to LN12 (2) as a failed names check |
| LN8 and LN11 are in my lens | Judge on the five listed rows alone | Both are placed on T2, and late notes outrank the brief | Strike the two rows from "What the rows say"; the ranking does not change |

## Done

- All five drafts read whole, every player line aloud first.
- The fifteen story rules run on draft-2's data; the names check and the entries check run on all five.
- The ranking, and for each draft what to take and drop by its line, with a line a person would say for each that
  fails.

## Open

- Nothing of mine. The synthesis has these from the drafts: the dealer on whichever kit stands; the tie to the
  villain as a picture or the villain's own act; ways in and out for every cold open; the hundred days left to T3
  with its dated comment.

## Not done

- No web search of titles or names: I relied on each draft's own searches and on the two tools.
- No cold read by seated readers. The lines were read by me, who has read the plans.
- The stage's gate was not run: no draft writes `bible/story.ts`.
