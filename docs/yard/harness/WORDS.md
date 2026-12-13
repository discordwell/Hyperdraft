# The words a player reads

This page binds every string a player reads in a YARD game: story lines, scene
text, names on buttons, notices, the page a build is served from. Card and
rules text also follow `docs/yard/BRIEF.md` 5.4 (exact, visual, few words).

## Why this page exists

On 2026-12-09 the owner opened the first game and read its opening line, a
laundress who cannot read speaking to a detective: "Read me this carbon. Bring
my Dot home." He wrote (BRIEF 5.21):

> my guy these words are absolutely insane and you added a whole bunch of
> claudeslop text as well.

Nobody says "read me this carbon". The line was built, not written: a critic
asked that the opening name the prop on every run, a budget cut every line to
about twelve words, and the judges ranked hooks and structure. No one read the
sentence aloud. The whole story came out the same way: clipped fragments, each
ending on a sting, in words the player had not been taught. It also came out
long: panels, calls, scene text before and after every fight.

The repair then went too far the other way. It took the period's own words out
of names ("Yard Bull" became "Railroad Cop", "Flatfoot on the Take" became "Cop
on the Take"), until the owner said (BRIEF 5.22):

> Period talk is fine, BTW.

## The rules

1. **Someone would say it.** A line a character speaks is what that person
   would say out loud, to the person in front of them, at that moment. A line
   of narration is how the narrator would tell it to someone across a table.
   Read it aloud. If nobody would say it, it is wrong, whatever else it does.
2. **A line never exists to carry a fact for the plan.** When the story needs
   the player to know something (what a paper is, who signed it), the picture
   shows it, or it comes out the way it would in talk. A sentence written so
   that a check passes is the fault this page exists to stop.
3. **Understood cold.** A person who has seen only what the game has shown so
   far understands the line. No name, nickname, place or term of the story's
   own before the game has shown what it is.
4. **Plain sentences.** Whole sentences in ordinary order. Not a run of
   fragments. Not three short beats with a turn on the last. Not every line
   ending on a moral, a reversal or a simile. A character may be sharp where
   that character would be; the text as a whole is not.
5. **Less.** The picture, the board and the numbers carry the game. Words say
   only what those cannot. Before a line is written, ask whether the screen
   works without it; if it does, there is no line. Text between fights is read
   in a breath. Nothing a player must know to play lives in story text.
6. **Budget the screen, never the sentence.** Decide how much a screen can
   hold, then write natural sentences inside it. Cutting each line to a word
   count makes telegrams.
7. **Nothing from the workshop reaches the player.** No state of the build
   ("draft", "not measured"), no stage name, rule number or id, no apology for
   what is unfinished unless the player needs it to decide something.
8. **No screen with one choice.** A page or step where there is nothing to
   choose is removed, and the player goes straight on.
9. **The game's own way of talking stays.** The talk of its period or its
   trade belongs in the mouths that would use it, and in the names of its
   people, enemies, cards and places. A name need not explain itself: the
   picture or the card beside it shows what it is. Only the game's own words
   to the player (buttons, notes, tooltips) stay plain.
10. **A line the owner worded is his.** It is kept as he wrote it, with the
    date in a comment where it lives, and listed in the game's
    `bible/owner-words.json`. No rewrite and no check changes it.

## A game's voice

Each game has a voice page, `<docs>/words/VOICE.md` in the folder its manifest
names: how its people talk, with right and wrong lines. Its section
`## Period and trade` says the period and the trades in a sentence, then lists
their words, one a line or several with commas between:

```
## Period and trade

A port city on a lake in 1931: a private detective among laundresses, hobos,
railroad police and loan sharks.

- yard bull, bull
- fella
```

The list holds the period's and the trades' words that the game's people and
names use, and leaves off every word the game puts on a control: a button's or
a link's own words. A word on a control is the game's own word to its players
(a mining game's SEAM button makes "seam" its own), and listed, every control
that says it fails by rule. Where the word is the period's talk on a control,
the control says it plainly instead, and the word stays listed.

The cold read tells every reader that sentence and those words. It holds the
game's own words to the list (rule 9). It refuses a list that names a word the
game puts on a control: it says which word stands on which control, asks no
reader, and holds the game to no list until the page or the control changes.
The story stage writes the page.

## How a line is judged

By a reader who has not seen the game's documents and is shown the line with
only what a player would have seen before it. The reader answers three
questions and gives no credit for cleverness:

- Would a person say this, as written? If not, what would they say?
- In your own words, what does it mean, and who is speaking to whom?
- Would the screen lose anything a player needs if the line were gone?

A word of the game's period or trade, in what one of its people says or in a
name, is no fault when the sentence around it is one a person would say: the
reader is not asked to know it first. A line fails on the first two questions
only, never on a period word alone. A line that fails is said again as its
speaker would, keeping those words, or cut.

A reader who passes the line quoted above is not a judge of anything else.
The people who wrote a line, and anyone who has read the story's plan, do not
judge it: they hear what they meant.

## What it changes at each stage

The stage texts under `yard/harness/stages/` cite this page where words are
written or judged, and a test holds them to it
(`yard/harness/brief/test/words-texts.test.ts`). None asks for a line under a
count of words, a line that must name a thing or carry a fact, or a ranking
on the hook before the lines are read.

| Stage | What this page changes there |
|---|---|
| T2, the story | The judges read every line aloud before they rank the hook. A fact the plan needs is a picture, or comes out as it would in talk. The bible's lines are rewritten when a later stage puts them on a screen. The synthesis writes the game's voice page. |
| T7, the slice | Every word shown is held here: the bible's lines rewritten as their speakers would say them, the game's own words plain, no page with one choice. The cold read's list is the fixer's. |
| A1, A3 | Rule sentences are the game's own words, plain. Card, relic and status names may use the period's and the trade's words. |
| A4, F1, the acts | The telling's lines are said as people would say them. The cold read lists what it fails. |
| G2, G4, J1, the screens | The lookers read every line aloud; the reader stage runs the cold read. |
| W1, F5, the wiki and the words | Plain sentences, nothing from the workshop; a keyword keeps the game's own name. F5 works the cold read's list: a failed line is said again keeping the game's period words, or cut. |
| F6, the integration | The cold read gates. Its fixer handles a failed line as F5 does. |

## How the harness reads

**The cold read** is the reader stage's question `words`
(`node harness/readers/stage.ts --game <id> --question words`;
`yard/harness/readers/words.ts` and `words-stage.ts`). It reads a game's
route: every line a player reads, once, in the order a run meets it. That is
the recorded pages (title, new run, introduction, the run act by act, the
ending), each page's story lines, its names and its own words (headings,
buttons, notes, what a control says when pointed at), then the lines of the
content's telling that no recorded page draws, on one dealt run. A name is any
string the game's content or story names a thing by (a `name` or a `title`: a
person, an enemy, a case and its steps, a place); a page's words that are one
are read as a name. Card text and a card's face are not read: card text is
held to its effects.

A model reader that has seen none of the game's documents is handed one line,
the game's period and trade as its voice page states them, the picture of its
page (or, for a line no page draws, its scene told in words), and the lines
before it: the story's lines on the route, and the words before it on its own
screen. It answers the three questions, each as an option and in its own words,
and names any name, place or word it does not know.

- **The rule comes first.** A line of the game's own words that holds a word
  of the voice page's list fails, and no reader is asked it: "SHOP", never
  "THE FENCE". A name it quotes keeps its word ("The Jungle Under the Viaduct
  gets one more enemy." passes); a label that is only a period word fails.

- **A line passes** when two of three trusted readers say a person would say
  it as written and they understand it. A name a reader does not know counts
  against the line only when no earlier words of the route show it: a name on
  the map, an enemy's name on its plate, in an earlier case, or on a sign in a
  picture told in words is one the game has shown. In a story line or a name,
  a word of the voice page's list is never counted against it. A name shown
  only in an earlier page's painting is not found, since the route holds a
  page's words and not its painting.
- **The third question is a list.** A line two readers would cut is listed for
  whoever owns it, and never fails: on the first game's rewritten opening the
  readers would have cut lines its judges kept, wherever the picture showed
  the same thing. A screen's words are budgeted by the screen checks.
- **The owner's lines** are read and listed, and never fail.

**Seating.** Each run, every reader is asked the plants laid among the judged
game's own lines, and four of the reference's known-good lines. A reader that
passes a plant or fails a known-good line is not seated, and the next one in
the pool is asked.

- The clipped line, on every game. It is made of the game's own story: the
  words of its story lines, from the first, in the order the game said them,
  with every word that makes a sentence of them left out (articles, pronouns,
  the verbs that carry only tense or mood, prepositions, conjunctions), each
  word once, two to a fragment. It is laid just after the last story line it
  takes a word from, said by the game's first speaker, or told. On the second
  game's slice (2026-12-10) it read "Buried sun. Night end. Dig back.", after
  "Somebody buried the sun, and the night will not end until you dig it back
  up." Every word in it
  is one the route has already shown, so no reader can fail it for a word it
  does not know. It is graded on the first question alone: a reader passes it
  when it says a person would say it. That reader does not hear the clipped
  line the cold read exists to find, so its "a person would say this" tells
  nothing, and it is not seated. The plant is a floor: laid where its words
  are known, the owner's own line was passed by three readers of four (the HI
  check, 2026-12-10), so a seated reader may still pass a subtler clipped
  line.
- The owner's line, "Read me this carbon. Bring my Dot home.", where the
  game's first story line stands, said by its speaker, on a game whose route
  shows its name ("Dot": the first game's), as it always was. On any other
  game a reader fails it because "carbon" and "Dot" are unknown there, not
  because nobody would say it, so it is not laid there.
- The workshop's words on the game's first button ("draft, not measured"), and
  a long speech. The speech is the game's own spoken story (only the lines a
  person says, never a narrator's), sentence after sentence from its first, cut
  at the first sentence's end past twice the longest story line the game shows
  (and never under sixty words), said at once by one person: the game's first
  speaker. A game whose story is told rather than spoken has it laid on the
  reference's lines (the second game's slice: its told lines in the King's
  mouth passed three readers of four, and the cold read asked no line). No
  screen of that game carries it, and in one mouth no reading of it as a
  narrator's paragraph excuses it. A reader that passes it hears nothing wrong
  in one person saying twice what the game ever puts on a screen, so its "a
  person would say this" tells nothing, and it is not seated.
- A game too small to calibrate on its own lines (no story line, no button, a
  story of fewer than six words to clip, or a story shorter than the speech)
  has that plant laid on the reference's lines instead.
- The known-good lines (`yard/harness/readers/words-known.md`, with the
  reference's period and trade): a laundress asking a detective to read her
  paper, a landlady's period talk ("Two fellas went up an hour ago. Said they
  were her cousins."), the note that runs are recorded, and the detective's
  "The yard bull ran him off the freight, so he walked the rest.", a period
  word nothing on the route has taught. A reader that fails it would strip a
  game's voice.

**What a run costs.** The stage prints its bill before the first call: the
lines on the route, the sample, the lines with no answer, the calls, and what
a call cost at the last calibration. Every line is read: a label read one in
three, as before the HG check (2026-12-09), let a period word on a button
through. A run asks at most 120 lines, new or
changed first, in route order, of each seated reader that lacks an answer;
the rest wait for the next run. An answer is filed and signed in the game's
reader cache under the line's key (its text, who says it, its screen, and
what precedes it), with the look of its page. A line read once is not asked
again until it, what precedes it or its page's look changes.

**Where it gates.** `words.cold-read` gates the integration (F6): every line
passed by the rule and by two trusted readers, at the finished game's one head.
Before it, `words.cold-read-list` lists the same answers and blocks nothing, at
the slice (T7), the acts (A4, F1), the screens (G4), the join (J1) and the
words stage (F5). A reader's verdict is a judgment, and a gate at every stage
would send fixers to rewrite good lines until the readers pass them, which is
writing to a check. DESIGN.md 6.8 gives the reasons in full.

**What it cannot tell.** Measured on the first game's lines before and after
their rewrite (`yard/notes/harness-HG-c.md`):

- **Its ear is a model's.** The old opening failed 11 of 30 lines and the new
  failed 0 and then 1 of 20, in two runs; the owner's line failed in every
  seat. But it failed the old lines more often as not understood than as not
  said (in the second run 9 of 30 against 3 of 30), and both runs passed "An
  X isn't a signature without a witness. I was the witness.", a quip the
  first game's own voice page bars. It hears a line no newcomer would follow
  better than a line nobody would say. The owner's line itself failed every
  time, but in eight of its twelve answers because "carbon" and "Dot" were not
  yet known, not because nobody would say it: in a route that had taught both
  words, it could pass, and laid there three readers of four passed it (the
  HI check, 2026-12-10). The plant that seats a reader on its ear is the
  clipped line, whose words the route has shown. Reading aloud is still the
  writer's and the looker's job; the cold read does not replace it.
- **It knows what the route shows in words.** A name painted only on an
  earlier page is not found, and a picture told in words by the game's own
  writers may say more than a player sees.
- **It reads one dealt run**, not every handful of pieces a run can draw.
- **It reads a line at a time.** It fails a long speech, but not a screen of
  short lines; a screen's words are the screen checks'. Its list of cuts is a
  reader's taste: it would cut "I put my X on that paper, and a policeman
  signed it for me." because the painting shows the signature.
- **Who is speaking to whom** is filed in each reader's words, and nothing
  grades it.
- **Whether a line exists for the plan** (rule 2) is not asked; it shows only
  as a line the readers would cut.
- **The calibration is partly its own.** Three of the new opening's lines are
  its known-good lines.
