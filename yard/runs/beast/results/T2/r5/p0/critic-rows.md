# T2 r5 p0, critic-rows: the revision read by the owner's rows and the stage's checks

Stage T2 (story, cast and world) of `beast`, round 5. No drafts were drawn. I read the revision
(`run/results/T2/r5/p0/revise.md`) in the lane, on branch `yard/beast/T2`, where it stands uncommitted in nine files.
Paths below are from the lane's root unless they start with `run/`.

## Verdict

The revision is sound and should be carried forward. It does what LN196, LN197 and LN198 ask, and it keeps what LN192
says stands. Its account of itself is true: I checked it by script. It has eight findings for the fixer, none of them
a reason to redraw. Five are worst 2 and three are worst 1.

The two that matter most are about the ending. Its cause is told in one sentence that the run before it contradicts,
and the smudge that carries the tease is said to be in every shot of a video whose shots do not show it.

## What I checked

| Claim of the revision | Result |
|---|---|
| 16 of 16 checks pass | True. I ran `pnpm yard check --stage T2 --game beast` in the lane, with the verdicts in my scratch (`check-1`), at `78c5487cb`+dirty: 16 pass, the four gates among them |
| 229 of round 4's 231 lines are word for word, 2 changed, 21 new, 252 in all | True, by script against the base's bible (`compare.ts` in my scratch). Both changed lines are in *The Front Gate* |
| Act 1's scenes are identical | True, by script |
| Every bible line is in the synthesis word for word | True: 252 of 252 |
| The game's tests | `story`, `map`, `pack`, `words`, `game`: 85 pass, and 2 are marked in the tests as expected to fail |
| `belongs.py check` and `entries.py check` on the synthesis, the voice page and the bible | Both exit 0 |
| The manifest is unchanged | True: the title and the hook are as they were, so B5.17-hook-swept asks nothing |

## The lines, read aloud

Act 1 is unchanged, and round 4's referee read it. I read every line of Acts 2 and 3 aloud, in the order a run meets
them. I had read the plan first, so this is not a cold read. The 23 new or changed lines:

| Scene | Line | Read |
|---|---|---|
| *The Control Room* | "I'm on every screen in there. There's a smudge on my lens, and it's in every shot." | Take. A host would say it |
| *No Such Department* | "The sign on this door says Antimemetics Division. I've asked everyone I've caged on this floor, and nobody's heard of it." | Take. The joke works without knowing the word |
| *No Such Department* | "There's one desk, one coat on the hook, and a calendar with every sixth week ringed. I've shut the door." | Take |
| *The Block, Full* | "Nan, I've wiped this lens twice, and the smudge is still in every shot." / "Then it's a scratch, dear." | Take both. The best of the tease |
| *The Queue* | "This one's got a number where its name should be. SCP-3125. It's a page about a room by the gatehouse, and it doesn't say what's kept in it." | Take. Long, but she is reading a page |
| *The Queue* | "Nothing learned in that room is to leave it." | Take. The book's flat voice |
| *The Queue* | "A room with nothing on its page. Then there's one I've missed." | **Mend** (finding 5). He would say: "Then there's one I've missed." |
| *One at a Time* | "Here's the room. Both its doors are standing open, like every door tonight." | Take |
| *One at a Time* | "One at a time. It's meant to gas you on the way out, so you forget what you saw." | Take |
| *One at a Time* | "It's lined with lead, everybody, so you'll lose me for a minute. Don't go anywhere." | Take. See finding 3 for a shorter saying |
| *One at a Time* | "It isn't a scratch. It's been behind me in every shot, and the walls in there are covered in drawings of it." | Take |
| *One at a Time* | "They say it comes for whoever knows what it looks like, and for anybody who thinks like them, until nobody's left who remembers it." | **Mend** (finding 4). He would say: "The notes say it comes for whoever knows what it looks like. And for anybody who thinks like them." |
| *One at a Time* | "Nobody thinks like you." / "You've been taking notes for six years." | Take both. The threat to Ruth comes out as talk |
| *The Front Gate* | "...Behind all of it the smudge off my lens is standing up, and it's the size of the gatehouse." | Take the sentence. As one way in with round 4's it is 44 words (finding 3) |
| *The Front Gate* | "You have not seen me." / "Seen you? You're in my video!" | Take both. LN18 and LN19 in two lines |
| *The Front Gate* | "It's flat on the concrete with a cage over it. The yard's empty, and the Porter's standing alone in the gateway, still holding the gate." | Take |
| *Day One* | "Everybody, this is SCP-3125. It makes whoever sees it forget it. Let's see it manage all of you at once!" | **Mend** (finding 1). Take the first and last sentences |
| *Day One* | "Stop looking at me." / "Congratulations! You're famous." | Take both. The owner would repeat this |
| *Day One* | "It's small enough to carry now. I've shut it in the one room it's never been in." | Take |

## The hook, and the kind

- **The hook stands and still carries the run** (B5.14-hook). He would rather lock everything up than leave, and the
  last thing he locks up is the one that was never in. The chalk reaches the new last door. Its stakes fit the tone.
- **The owner would repeat the new ending.** "The thing nobody is allowed to know about is in the back of his video
  all night, and he beats it by making it famous." That sentence is the game's two halves joined: the host and the Site.
- **The kind is stronger, not weaker** (B5.25-kind). The last act of the run is now a video stunt on the whole audience
  at once. Nothing is taken that is a real maker's own: both tools pass, and the two new formats are anyone's.

## Findings for the fixer

1. **The ending's cause is one told sentence, and the run before it says otherwise** (worst 2; LN197, B5.14-pieces,
   WORDS rule 2). LN197's cause is that the thing must work its property on everyone at once. In *Day One* that
   property arrives as "It makes whoever sees it forget it." No scene before the ending shows it at work:
   - *One at a Time* gives the forgetting to the room's gas ("It's meant to gas you on the way out, so you forget what
     you saw"), and says the thing "comes for" people.
   - The audience has watched it all through the fight ("You're in my video!") and forgot nothing.
   - Nobody in the game is ever seen forgetting it.

   So the sentence exists to carry the fact, and a player who has followed the room's lines hears a second account.
   What to do, in the fixer's choice of these:
   - Drop the middle sentence. What the room already said gives him his line: "Everybody, this is SCP-3125. It's only
     ever had one visitor at a time. Let's see it manage all of you at once!" The room's sign, "One at a time.", then
     pays off at the end.
   - Let the property be seen once before the ending, in talk or in a picture, where it is a joke. After "You have not
     seen me." in the fight, somebody has not. Ruth: "Who are you talking to?" is one way.
   - Whichever is chosen, the page, the room and the ending say one thing about what it does.
2. **The smudge is said to be in every shot, and the shots do not show it** (worst 2; LN18, B5.14-tease, WORDS rule
   2). The screen is his video. From Act 2's control room on, three lines say a smudge is in every shot. Synthesis 5.4
   (line 397) says "Nothing is asked of the frame or of the fight screen", while section 15 (line 1358) lists "the
   smudge in a shot" for the stage that redraws the game. The two disagree. As written, a player looks at the video for
   the smudge and finds none, in a tease that is about a picture. The mend is no line: say in 5.4, 12 and 15 alike that
   his shot shows it from the control room on, and file it as an ask to the stage that redraws the pictures (LN193).
   Acts 2 and 3 have no pictures yet, so LN200 loses nothing.
3. **Act 3's spine nearly doubled in words** (worst 2; WORDS rules 5 and 6, and the owner's standing word on text).
   By script: Act 3's spine was 273 words and is 530. Act 1's is 401 and Act 2's is 330. From the last guard post to
   "Day one" a run now reads about 400 words round one fight, where it read 165.
   - *One at a Time* is 104 words with no fight. The longest scene without a fight before it was 61.
   - *The Front Gate*'s way in is 44 words, the longest line in the game by 14. The bosses' ways in for Acts 1 and 2 are
     under 20.

   The new matter needs most of it. What can go without losing a beat:
   - *The Queue*: "A room with nothing on its page." (finding 5).
   - *One at a Time*: "until nobody's left who remembers it" (finding 4), and "It's lined with lead, everybody, so" from
     "You'll lose me for a minute, everybody. Don't go anywhere." The picture shows the lead.
   - *The Front Gate*: keep round 4's sentence as the way in, and make the smudge's sentence his next line.
   - *Day One*: the middle sentence of its first line (finding 1).
4. **The room's long line is the lecture the voice page bars** (worst 2; WORDS rule 2). "They say it comes for whoever
   knows what it looks like, and for anybody who thinks like them, until nobody's left who remembers it." is 24 words
   holding three facts for the plan. `VOICE.md` gives "It is an idea that kills whoever understands it." as wrong, and
   gives as right "They say it comes for whoever knows what it looks like.", which is this line's first eleven words
   and is not a line of the bible. "They" has nothing to point at but drawings. Said as he would: "The notes say it
   comes for whoever knows what it looks like. And for anybody who thinks like them." Ruth's answer then lands on the
   second sentence. Bring the voice page and the bible to the same words.
5. **"A room with nothing on its page." is a fragment, and it is untrue** (worst 1; WORDS rules 1 and 4). The page is
   all about the room; it has nothing on the thing. Ruth has just said so. His line is "Then there's one I've missed."
6. **Two words on the voice page's list are not on it** (worst 2; WORDS, "A game's voice"). The list's new entries
   are "SCP-3125 (the one page of the book with a number where its name should be)" and "the Antimemetics Division
   (the sign on one office door)". The cold read's `readVoice` takes each entry whole, brackets and all (shown by
   script, `voice.ts` in my scratch). So neither word is listed: a reader that does not know "Antimemetics Division"
   counts it against Act 2's line, and every reader is told the two glosses as words of the trade. List the bare words
   and put the glosses in the page's prose. A test that no listed word holds a bracket would keep it.
7. **Four of the six new tests hold a line to its words** (worst 2; WORDS rule 2 and "What it changes at each stage").
   In `yard/games/beast/test/story.test.ts`, "the last boss":
   - the fight's close must match `/\bPorter\b/` and `/\bcage\b/`;
   - an ending line must match `/\bshut it in\b/`;
   - the ending's first line must hold "Everybody" and "at once", and a later one "gate's shut".

   A line said again as a person would say it then fails a test, which is writing to a check. The mends of findings 1
   and 3 would trip them. Read the data instead: who speaks, the scene's `states`, `names` and `objects`, a line's
   `when`, and the order of the scenes. The base's tests match a line's words only to forbid some.
8. **Small untruths in the account** (worst 1 each).
   - The reveal in *One at a Time*, "It isn't a scratch.", is tagged a hint. It comes after the turn and explains the
     smudge. The tag is what lifts Act 3's count over Act 2's: with it off, `story.turn-teased` reads
     `story.tease-flat`, 2 against 2 (probe, `probe-tease.ts` in my scratch). Either say in 7.5 that a reveal counts, or
     take the tag off and let the advisory check say so.
   - Synthesis 5.5 (line 429) and the bible's comment on `boss-3` call it "the one thing all night that comes for
     him". The guards with nets and the Burn Team come for him.
   - Synthesis 14 still says the story tests are "23 of 23". They are 26.
   - The reason for leaving round 4's finding 6 is that each of its pieces "changes Act 1 as built". Two of the five
     are Act 2's and Act 3's (*Every Warning*, *The Flagpole*).
   - `boss-3.tie` says SCP-3125 "serves" the Porter. The synthesis says plainly that it does not: his doors let it at
     the Beast. The bible's type has four words and none fits; the Counting Man's tie leans on the same word. If the
     fixer wants the data true, it is an ask to the harness for a fifth word.
   - The premise's third sentence is now 69 words. The last boss has its own bullet just above it in "On one page", so
     round 4's sentence could stand (L14).

## The owner's rows

| Row | Read | Evidence |
|---|---|---|
| LN192 (the story stands) | **Met** | Act 1 identical; 229 of 231 lines kept; the hook, title, villain, cast, plan and "Day one" stand |
| LN196 (the last boss) | **Met** | `boss-3` is SCP-3125, on the spine of Act 3, with a dated comment in the bible's head |
| LN197 (a real fight, then the video, on everyone at once) | **Met in its beats**, its cause weak | The fight ends with it under a cage; the ending opens on the video. Findings 1 and 2 |
| LN198 (the wiki's text; the credit; Act 2 may lead up; Act 1 stays) | **Met** | The entry is read and marked usable; the credit is in the bible's strings and two asks are filed; Act 2 has one spine line and one pool piece |
| B5.14-boss-reason | **Met**, thinner than Acts 1 and 2 | Its page and its room are on scenes every run sees before the fight. The harm to Ruth is one to come: nothing is done to anyone before the fight, and the fight's own lines speak only of the gate |
| B5.14-villain (loose) | **Met** | The Porter's open doors are why it is at him. See finding 8 on the word "serves" |
| B5.14-tease (loose) | **Met** | Two hints in Act 2 and one in Act 3 before the turn, each with a plain reading in its scene; Act 1 has none, as LN198 asks. Findings 2 and 8 |
| B5.14-pieces, L111 | **Met** | The gate reads 61 cases and 74 scenes. No pool piece of Act 3 names the boss. A run that never passes *No Such Department* loses nothing, and one that does is owed nothing later |
| B5.14-seams | **Kept** | Nothing follows the last fight but the ending. *One at a Time* stands before the boss, not after one |
| B5.14-outline | **Met** | The new person has a want, a fear and a voice of its own |
| B5.14-optional-pays, B5.14-optional-list | **Met** | 31 steps, each pays; the new one pays a tip, from the owner's list |
| B5.14-hook, B5.17-hook-swept | **Kept** | The hook and title are unchanged, so nothing is swept |
| B5.14-tone | **Met** | The wiki's thing kills; the game's "comes for" people, and nobody dies of it on screen |
| B5.14-office | **Kept** | Home and the services are untouched |
| L5, L80, L32, L13-story | **Kept** | The reference's reading is untouched. Research round 3 was read: section 12 answers its two questions for the mechanic, and the story's outline, last boss and all, exists before the mechanic is drawn again |
| L14, L15, L23 | **Kept** | Three sentences (finding 8 on the third); pools of 19, 14 and 12; the route is untouched |
| L75 (no timer) | **Met** | Nothing new counts down. The dark picture, the calendar and the shrinking are no clock, and section 12 tells the mechanic the last boss keeps none |
| LN7, LN18, LN19, LN21 | **Kept, and LN18 and LN19 gain** | The hundred days are untouched. The video is now how the run is won. The last exchange is the fear at its top: the thing nobody may know begs not to be looked at |
| B5.25-kind, B5.26-send-up | **Met** | Above. `belongs.py check` exits 0 |
| B5.27-run-page | **Kept** | The plan is untouched. The room by the gatehouse is no stop on it |
| P17 | **Met** | The revision's report ends on done and open, and offers nothing |

## Round 4's referee, as the revision left it

- Findings 2, 4 and 5 are mended, and I agree each mend is true to the files.
- Finding 1 is answered by the mechanic stage's 10.6, which words rows 1, 6 and 10. Leaving it is right.
- Finding 3 is left because Act 1 was played and the owner said the story stands. I agree.
- Finding 6 is left. For the three Act 1 pieces that is right. See finding 8 for the other two.

## Changed without being asked

Nothing. Every change follows from LN196, LN197 or LN198, from research round 3's hand-over, or from round 4's
referee.

## Late notes

Read at the start, at each append to my notes and before finishing: 86 rows, LN6 to LN200, none added while I worked.
The result lists each. Those I read the revision against: LN8, LN11, LN12, LN18, LN19, LN21, LN24, LN192, LN194,
LN196, LN197 and LN198.

## Decisions

1. **I rank the revision as one to mend, not to redraw.** The alternative was to send it back for another shape of the
   last act. LN192 and LN198 ask for the smallest change that seats the boss, and this is it.
2. **I did not fault "SCP-3125" said aloud in two lines.** The alternative is a name of the game's own. The owner
   named the entry, and its having a number where a name should be is Ruth's joke.
3. **I did not fault the audience being the Site alone**, and I name it for the owner. LN197's overwhelm is by
   numbers, and the Site's staff are few. The town watching too would make it larger: *The Radio Room* already has
   somebody in the town asking about the noise. Round 4 chose no public and LN192 let it stand, so it is the owner's
   to turn. To overrule: add the town's screens to the ending's second panel.
4. **I did not ask for round 4's findings 3 and 6 in Act 1.** LN198 keeps Act 1 as built.
5. **I ran the gate and the game's tests, and wrote nothing in the lane.** My probes are in my scratch.

## Done

- The revision is read line by line and row by row, and its numbers are checked by script.
- The gate is shown again: 16 of 16.
- Eight findings are named for the fixer, each with its line.

## Open

- No line of Acts 2 and 3 has had a cold read. Mine was made after reading the plan.
- The credit on the screen waits on `T2-credit-3125` and `T2-credit-wiki`.
- The licence notice is the owner's (`T1-notice`), and the game now takes a real entry's text.

## Not done

- I did not read the wiki's page myself. The facts taken from it are as `research/licence.md` R24 records them.
- I did not check that the map's rules can play a scene between the Rest row and the boss. That is the buildable
  lens's.
- I did not run the whole-game loop: only an integrator does.
