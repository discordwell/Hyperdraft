# The school, for whoever goes on

What was asked, what was found, what fooled us, and what is worth doing next. State of 29 December 2026. The page for a reader is [index.html](index.html); the commands are in [`scripts/school/README.md`](../../scripts/school/README.md).

## Found

- **Nobody got better by playing.** Nine Fires, Kindling and Pokémon, 20 matches a learner; in Nine Fires in seven ways (nothing, notes, beliefs gone over after each match, practice on single turns, being told the dearest turn, being shown the better one, a page to begin with). By two rulers, a quick judge and whole matches played to their end.
- **A page is worth one match in sixteen at most, and its contents do not matter:** five real pages +6 ±4 matches of 100, a page about another deck +6 ±6.
- **A smaller model's own page makes it play worse** from the tenth match on: +2.1 ±2.1 and +3.1 ±2.9 given away a turn by the two rulers, six players a group. Just beyond chance.
- **A larger model plays better and learns no more:** 2.9 given away a turn against 4.5.
- **What learners believe is as often false as true,** and what most of them believe is no truer than the rest (61 claims asked in Nine Fires, 45 in Kindling). They name the turn that cost them most in 11 of 94 lost matches.
- **What newcomers do wrong,** dearest first, is in `scripts/school/mistakes.py` for Nine Fires and Kindling. Taking a card back: wrong up to five stones, even at seven, right from eight (1,008 turns in `data/nine-fires-taken-back.jsonl`).
- **How hard the computers are for a newcomer,** wins of 100 on Regular and on Hard: Nine Fires 67 and 28, Clankers 62 and 32, Cats 59 and 26 (with the bots of 29 December), SCP 78 and 40, Pokémon 81 and 58.

## What fooled us, so that it need not fool you

1. **One control.** Every way is held against the players who remember nothing. They had been unlucky, 50 of 240 where the second round won 66, and "a page wins one more match in ten" was mostly that. Play the control twice.
2. **One judge.** What names the better move must not also say what it is worth. Whole matches are the second opinion (`second.py`).
3. **A half-finished count.** Three times a number told early was wrong. Say nothing before the last match is in.
4. **The best of six.** One group of six seemed to learn. Write down what would count before you look at the rest; it was luck.
5. **Kind deals.** In Pokémon those who remember nothing won 50 of 100 in the first ten matches and 68 in the second ten. Let a bot play the same deals (`same_deals.py`) before you call a rise learning.
6. **The units.** Three groups that lean on the same control are not three proofs. Take the margin player by player, with Student's figure when there are few.
7. **"Less often than Hard" is not "too seldom".** Hard has habits of its own that are wrong. Ask by whole matches which way wins (`claims.py`).

## Worth doing next, the most worth first

1. **SCP: the computer as a thief on Regular.** Newcomers win 88 of 100 as guards there, and 69 as thieves. Nothing else we counted is so far off its aim.
2. **Where does skill come from, if not from playing?** Twenty matches and words are not enough. Untried: many more matches of one single kind of turn with the answer at once, until it sits; and a page written by one who has *measured* its own habits, not remembered them.
3. **The same questions with people.** All of this is about models. Whether "Turn 4 cost you the most" helps a person nobody has counted.
4. **Pokémon with cards nobody knows.** The model has read the printed cards, so it says little there about somebody new.
5. **Cats on Regular,** 59 where 67 is the aim: one more step of the size of the last.

Not worth it: learners against each other, as long as none of them learns; forty matches instead of twenty in Nine Fires.

## What is where

| | |
|---|---|
| `data/nine-fires-matches.tar.gz`, `data/nine-fires-other-decks.tar.gz` | 1,848 and 384 matches with what each decision cost; `ABOUT.json` in each says how to read it and under which commit |
| `data/pokemon-regular-lost.tar.gz`, `data/clankers-hard-lost.tar.gz`, `data/scp-hard-lost.tar.gz` | matches a computer or a newcomer lost, for whoever looks for the reason |
| `data/nine-fires-taken-back.jsonl` | 1,008 turns, taking a card back against burning one |
| `pages/` | the pages that were given to learners |
| `words.json`, `moments/` | what the page is drawn from: `draw.py docs/school/words.json docs/school/index.html` |
| `READING.md` | what others have written about learning a game |

The runs themselves, with every word the learners said, were on a rented machine and are gone; the page can be drawn anew only where they are, and its words can be changed by hand in `index.html`.
