# The five hooks, read as the owner reads

This file judges the five hooks in this folder against the owner's own words. It is not about cost or craft rules. The sources are BRIEF 5.14 and 5.17 on the four dollars and the story, BRIEF 5.10 on building bold, and BRIEF 1.3 on how light a roguelike's story should be. The hooks are `hook-person.md`, `hook-object.md`, `hook-city.md`, `hook-augie.md` and `hook-free.md`.

## The verdict

**On day one he would have picked `hook-free`: the man who hires Augie is the man Dot is running from. He would have asked for a different title, and `hook-city`'s *Crown Hill* is the right one.**

- **It is his puppet master.** He dictated "he's like the puppet master" and "Basically he's been bankrolling the other two" (5.14). In this hook the villain hires three men: the Ragman, the mayor and Augie. Both bosses tell Augie so on every run. The Ragman: "Gentleman give you her picture too? Then you're his dog, Sloane." Hale: "Mr. Ashworth is a generous man. I take his money. So did you."
- **The villain he forgot is on the first screen.** He said "I don't even remember the villain's name" (5.14). Here the villain is intro panel 2: gray gloves and a gray homburg laying down a photograph. The gloves are on Ashworth at the Ball ("I'd last seen them on my blotter"), and at the end they are all that is found of him.
- **The player feels why the last boss falls.** Act 1 asks for the plainest thing in a detective game: find the girl. At Act 1's close the player learns that this legwork was the villain's hunt. He used the player, not only Augie.
- **It is played straight.** A client who turns out to be the villain is noir's own device, so it cannot read as a wink. No sum is ever named.
- **It turns his dungeon-master trick onto the hook.** Every "gentleman" already in the Act 1 pool cases now reads as Augie's client, whichever cases a run takes. He asked for exactly this in 5.14: "you can make a story seem very intentional without it having to be intentional".
- **Dot's "case against him from way back at the beginning of the game" is panel 2.** In Act 3 she says: "He hired you to fetch me. His own hand. That's a case."
- **He would repeat it:** "You're hired to find a runaway girl. She's running from your client."
- **It is light, as 1.3 asks of a roguelike story.** In three nouns: a detective, a runaway, the man who hired him.

## Ranking

| # | Hook | Its title | Why it ranks here |
|---|---|---|---|
| 1 | `hook-free`: the client is the man she runs from | *Something of Mine* (take *Crown Hill*) | It makes the owner's puppet master the hook, and two bosses say it on every run. Its faults are a weak title, a payoff it never shows, and a cut panel, and each one is fixed by a graft. |
| 2 | `hook-city`: the client is the man hunting her | *Crown Hill* | It is the same hook with the best title. But the client gives Augie no reason to take the job except money, so the turn lands on a dupe. |
| 3 | `hook-augie`: Augie witnessed the paper | *Witness My Hand* | It has the sentence he would most repeat, and repeat runs cannot spoil it. But it needs a law lesson, it puts the hero inside the child trade, it keeps the villain off screen, and its title reads as a card pun. |
| 4 | `hook-object`: the Ragman's book | *The Ragman's Book* | It has a real turn. But the hook is a paid errand to fetch a book, the fee becomes the refrain, and the title names Act 1's boss. |
| 5 | `hook-person`: the Pruitt girl | *The Pruitt Girl* | It is the straightest and the safest. But it is the built intro with the money taken out, and Dot is kidnapped a second time to make the hook last three acts. He would call it weak. |

## Each hook

### `hook-person`: *The Pruitt Girl*

Ida brings Augie her daughter's photograph. The police have written Dot off. Augie brings her home, and in Act 3 the Hill takes her again.

- **Strongest point.** Nothing in it needs explaining, and nothing can read as a wink. One photograph goes from Ida's handkerchief to Augie's blotter and back to Ida. The last line, "Somebody looked, Ma.", answers Dot's line "Nobody looks for girls like me", which plays on every run.
- **Worst fault.** It is the hook he already played, without the money.
  - Panel 4 is the built line word for word: "The police wrote her off. I used to be the police."
  - The title is the Act 1 name he played under (`content-noir/src/acts.ts:22` on `yard-join`).
  - Dot is found at the first boss. To make the hook last three acts, the Hill takes her again on Act 3's day 9.
  - The ally he dictated ("There's a whole legal system ... do it by the books") spends the end of the last act as the prize in a window.
- **Weak, odd or parody?** Weak. It is not odd and not a parody. A missing girl taken twice is the cautious design that 5.10 complains of.
- **Does the stake fit a straight story?** Yes: a girl's freedom.
- **Would he repeat it?** No. "Harrow sold the Pruitt girl to a rich man. Get her back." sums up the plot but has no turn.

### `hook-object`: *The Ragman's Book*

A gentleman from the Hill pays Augie to bring back, unread, the book a pickpocket lifted off the Ragman's wrist. Augie's own name is in it, and the gentleman is Ashworth.

- **Strongest point.** It has a turn in twelve words: "You're hired to find a stolen book, and your name's in it." The back pages that will not burn are a tease of the occult at the end of Act 1.
- **Worst fault.** The hook is a paid errand, and the payment becomes its refrain.
  - The Act 1 prop is an envelope of "Hill money".
  - Its tooltip reads "Half now, half for the book."
  - The new Room 9 scene is *The Other Half*.
  - The last fight turns on "I believe I owe you the other half" and "Keep the other half. I read it."
  - The four dollars are gone, and half a fee takes their place.
- **Its other faults.**
  - The title names the boss who dies in Act 1, the man the owner remembers, and leaves out the villain he forgot.
  - "Book" is already the knowledge symbol and a rare relic, Little Black Book (`content-noir/src/relics/archetype.ts:117`). The file's rename list does not cover that relic.
  - The setup, a rich collector hiring a man to find an occult book, is *The Ninth Gate*.
- **Weak, odd or parody?** It is not weak. It is a little odd: a man pays to have his own book fetched unread. The lines about the other half come close to a wink.
- **Does the stake fit a straight story?** Yes: Dot's name and Augie's own are in the book.
- **Would he repeat it?** Yes.

### `hook-city`: *Crown Hill*

Alderman Ashworth climbs Augie's stairs and hires him to find Dot and "bring her up the Hill". By the end of Act 1, Augie knows the job was to deliver her, and the mark in the book is in his client's hand.

- **Strongest point.** The client's own phrase comes back to Augie as her fate.
  - Panel 2: "Find her, Mr. Sloane, and bring her up the Hill."
  - Day 4 of every run, from Tuesday: "The rest go up the Hill."
  - The player hears the turn in the middle of their own legwork.
  - The last line is a detective closing a job: "You hired me to find her. I found her. She's home."
- **Worst fault.** The client gives Augie no reason to take the job except money.
  - The intro has no warning about the Ragman and no appeal to who Augie was.
  - A named alderman asks for a runaway girl "up the Hill", and Augie takes his money.
  - When Act 1's close confirms the turn, it only confirms what panel 2 hinted. Augie reads as a dupe.
  - An alderman who climbs the stairs himself is less of a puppet master than one who sends a pair of gloves.
- **Weak, odd or parody?** None of the three.
- **Does the stake fit a straight story?** Yes: a girl to be delivered to a man who lives on other people's years.
- **Would he repeat it?** Yes: "You're hired to find a runaway girl for the man hunting her."

### `hook-augie`: *Witness My Hand*

Ida, who cannot read, brings Augie the 1921 paper that put Dot on account to the Ragman. The witness who signed it is Augie.

- **Strongest point.** It has the sentence he would most repeat: "A detective hunts a missing girl. His own signature sold her."
  - It has no twist to spoil, so it holds on the tenth run as well as the first. Every run opens on "Start with what I signed."
  - Its ending is the best of the five. Ida: "What's it say?" Dot: "Void, Ma. It says void."
- **Worst fault.** It needs the explaining that sank the four dollars.
  - It rests on three rules: a witness makes an X mark binding; a bought witness voids every note in the Trust's books; and Ashworth's door takes only what is given before a witness.
  - The first two are 1920s law (the file cites an Alabama case from 1903). The third is said on no screen.
  - To avoid coincidence, Augie witnessed "half" the Flats' paper for two years without reading it. That puts the hero inside the child trade, and the owner said "We don't have to go hard on the child abuse themes" (5.14).
- **Its other fault.** The villain stays where v2 put him, off screen until Act 3. The hook is about Augie, not about the puppet master.
- **Weak, odd or parody?** It is not weak. Its mechanism is odd. Its title carries the parody risk he named (see the titles).
- **Does the stake fit a straight story?** Yes. Of the five, its stake is the most serious: Augie's own guilt.
- **Would he repeat it?** Yes, before any of the others.

### `hook-free`: *Something of Mine*

A man in gray gloves and a gray homburg hires Augie to find Dot before the Ragman does. She is running from him, because he marked her for the Hill.

- **Strongest point.** The puppet master is the hook, and the bosses say so to Augie's face (see the verdict). The client's lure is also true: "Find her before the Ragman does." Augie takes the job for the right reason and learns at Act 1's close why it was offered.
- **Worst fault: the title.** "You have something of mine" is a stock villain line. As a title it reads as a romance or a domestic thriller, and only the art would say noir.
- **Its other faults.**
  - **A payoff it never shows.** It sets up a secret from Ida twice, with "I didn't tell her." and "I never said who'd hired me.", and never pays it off on screen. In 5.14 he set the rule for optional steps: when a thing is set up, something has to happen because of it. The same rule applies here.
  - **A cut panel.** It cuts `panel.a3.clerk`, painted in top-up 4, and with it the moment Dot files her suit.
  - **A loose end.** "By run four Strand wears the League's brass lamp" has no picture and no rule behind it. A person whose look changes is the mix-up he named in 5.14.
- **Weak, odd or parody?** None of the three. The gloves are only hands for two acts. The client's lines are a client's lines, and nobody on screen remarks on the irony.
- **Does the stake fit a straight story?** Yes: a girl's life, and the hero used to hunt her.
- **Would he repeat it?** Yes.

## Trying to break the pick

| Attack | Result |
|---|---|
| It is a cliché: the villain is the client in *Chinatown* and *Angel Heart*. | **Holds.** The device belongs to noir, so played straight it fits, and the owner's complaint was a hook that did not fit. What is new is that the player's own Act 1 is the hunt. The hook does not hide its turn: Act 1's close says "My client's." on every run. |
| The turn is spent after the first run. | **Holds, but less firmly than augie's hook.** After the first run the hire plays as dread, and Room 9 makes each restart the question "Again: who hired you?". Augie's hook has no turn to spend, and that is its one real advantage over this one. |
| Augie takes the villain's money and becomes a heel. | **Holds.** He takes it because the client's warning is true. He never delivers her. Hale's "So did you" makes the money a guilt, not a sum. |
| The villain is still nameless for an act. | **Holds.** For one act he is a pair of gloves, which the owner will remember better than a name. Hale's gate and the Ball give the name on every run. City names him on panel 2 and loses the sting for it. |
| The title. | **Breaks.** Graft 1 fixes it with city's *Crown Hill*, which is already written on the back of free's photograph. |
| The secret from Ida is never paid off. | **Breaks.** Graft 2 fixes it with augie's confession in open court. |
| The cut clerk panel. | **Breaks.** Graft 4 fixes it with person's line at the clerk's window. |
| Strand's lamp on run four. | **Cut it.** Nothing in the hook needs it. |

After these attacks the pick still stands. The second choice, city, is the same hook told with a weaker lure. The third, augie, has three faults that a graft cannot fix: the law lesson, the hero's place in the child trade, and the villain kept off screen.

## What the winner should take from each loser

1. **From `hook-city`: the title *Crown Hill*.**
   - Free's panel 2 already sets "Pruitt, D. / Crown Hill, by hand." on the back of the photograph, so the title is printed on the hook's object in the first minute.
   - Crown Hill is also a district on the office map, so the player can point to it.
   - The client's line "She has something of mine, Mr. Sloane." stays, and Dot's last line, "Court says I'm nobody's, Ma.", still answers it.
2. **From `hook-augie`: the silence paid for in open court.**
   - Ending panel 3 (`panel.end.court`) becomes: "I swore to who'd hired me. Every note in his books, void." That is 12 words, and the ending goes from 40 words to 43.
   - Ida is at the plaintiffs' table when he says it. This pays off "I didn't tell her." and "I never said who'd hired me."
3. **From `hook-object`: the back pages that will not burn.**
   - Act 1's closing panel 3 (`panel.a1.lighter`, as painted: the cover burns, the page of marks is only scorched) becomes: "I had a lighter. The names burned. His pages wouldn't." (10 words)
   - The back pages are in the client's hand, the same hand as the back of the photograph. Dot's "His own hand. That's a case." now has two exhibits that match.
   - Act 3's first panel becomes: "You tried to burn it? That's evidence. There's a whole legal system." (12 words)
   - It needs no new picture, and the ritual is untouched.
4. **From `hook-person`: Dot names herself at the clerk's window.**
   - Keep `panel.a3.clerk`, repainted as `hook-person.md` section 6 describes it: her hand signing the complaint, with Augie's taped hand beside it.
   - Clerk: "Plaintiff's name?" Dot: "Dorothy Pruitt. Spell it right." (7 words)
   - Act 3's opening goes back to four panels: 45 words with the act card, or 46 with graft 3's longer first panel. Both are under the cap of 48.
   - The client wrote her down as "Pruitt, D." on the back of a photograph. In court she spells out her whole name.

## The titles

| Title | Does it stand on its own? | Would he be glad to see it on a shelf beside other games? |
|---|---|---|
| *The Pruitt Girl* | Yes, barely. | No. It sits among the 2010s "Girl" thrillers (*Gone Girl*, *The Girl on the Train*). It calls the heroine by the police's word for her. It is the name of an act he has already played. Nothing in it says game, noir or strange. |
| *The Ragman's Book* | Yes. | Glad, with a doubt. It sounds like a story with something occult in it. But it names Act 1's boss, so it points away from the villain he forgot. "Book" is also a symbol and a relic in the game. |
| *Crown Hill* | Yes. | Yes, the most of the five. It is two words, a place, and no wink, the noir habit of naming a story for where the power lives (*Chinatown*, *Sunset Boulevard*). It says little until "Harrow, 1931" sits under it. Its prior uses are obscure: a small-press novel and an episode of a 1950s TV series. |
| *Witness My Hand* | Yes. It is the most distinctive of the five. | Not quite. In a deckbuilder the player's hand is on screen in every fight, so the title reads as a card pun before it reads as an oath. A pun over a straight story is the wink he objected to in 5.14. Augie's file promises that nothing beside the title will play on "hand", and the game itself breaks that promise every turn. |
| *Something of Mine* | No. | No. It is a stock villain line ("You have something of mine"). On a shelf it reads as a romance or a domestic thriller, and it needs the subtitle to say noir. |
