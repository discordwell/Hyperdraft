# The reader of offers

An offer of three cards should make him think: "Okay I might be able to try and draft this kind of deck." Too few and too alike is what he
has said most often about our cards. A machine cannot see it, so one reader drafts through thirty offers and says which were real choices.
Run it on every new pool, and again when a third of the cards have changed. It is advice: a list of edits, each answered by the lead.

    pnpm sim:offers --game <id> --deal DIR      30 offers in 20 s: DIR/run-1..3/{deck,01..10}.md, words.md, pool.md

The reader gets this page, `docs/yard/HIS-WORDS.md` and DIR. Not our notes on the game, and not what the cards are meant to do.

## The draft

Read `words.md`, the game's glossary: it is what a player is told. For each run, read `deck.md`, then the offers in order, one file at a time. Take one or pass, and hold the deck you make: what is in it now
decides the next offer. Write each answer before you open the next file:

- what you took, and the card you nearly took;
- **real** (two of them pulled you to different decks, or passing did), **easy** (one was plainly best whatever you held), or **flat** (it
  did not matter);
- one sentence: what you were building when you chose.

## Then the pool

Read `pool.md` once, whole. Look for:

1. **Near-copies:** two cards that ask for the same deck and the same moment, one of them a little better. Say which stays.
2. **Plain cards:** a number and no idea. Say what it could do that no other card here does, in his words: "a distinctive role even if
   we're doing the basics". Never answer a weak card with a bigger number.
3. **Cards nobody drafts around:** what is missing for a deck to want them, a card before or a card after.
4. **Decks you saw,** by name, and the first card that made you think of each. Three must be there. Which kind had no card that starts it?
5. **Middling cards that cost nothing to add.** Passing should be a choice, and it pays nothing, so a middling card must cost the deck
   something.

## Hand back

- The count: real, easy, flat, of thirty, and the same by run.
- At most fifteen edits, worst first, each in one line the lead can act on: the card, what it says now, what it should say, and why. An edit
  makes one card different. It never adds a word that needs explaining, and no edit is "+2".
- The three best cards of the pool and what makes them good, so that nobody mends those.

The lead answers each edit: done, or why not.
