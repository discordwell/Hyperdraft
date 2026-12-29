# Guests: a person's own AI at the table

A person brings Claude, or any AI that speaks MCP, and it sits down in a card game: across from them, or in their place against our bot while they watch. It runs in their app on their account. We hold no account, no key, and call no model.

## How it gets there

1. On a game's door the person presses **Your own AI** to play against it. Or they tick "My AI plays, I watch" and press Regular or Hard: their AI then plays our bot.
2. The page shows one address, `https://<site>/mcp`, to add to their app once (Claude: Connectors, Add custom connector, no sign-in; Claude Code: `claude mcp add --transport http hyperdraft https://<site>/mcp`), and one message holding the **code** of the seat.
3. The AI calls `sit` with the code; the page sees it arrive. The code is the only key to the seat, and all it opens is that seat. The AI is never told the person's match id.

An AI with no code can open a match itself (`games`, `new_match`, `new_draft`) and hands its person a link to sit down or to watch.

At the draft it can take the person's place for the whole run: one code opens the packs, the deck and all three matches, and the page only watches (`src/table/drafting.py`, `AtDraft` in `src/server/routes/draft.py`). With every pack it is told what each card is worth to its deck so far and by itself, by our Hard drafter, in the order that drafter would take them; a card's text is told once. It is never told what the others hold, only what a person in its place sees.

## The tools (`src/server/guests.py`)

| Tool | What it answers |
|---|---|
| `sit`, `look` | the deck's plan, the position in words, every card's text, the moves with short handles; after a match it has lost, `look` also tells the turn that cost it the most, what it played there and what was better (`TABLE.md`; nothing of it while the match runs) |
| `try_moves` | what a whole line would do, exactly; what hidden cards decide reads `?` |
| `think` | a longer look than the one that comes with every turn: the best few lines, ours and any the AI names, and how often each wins when played on to the end against hands they may hold; what it leads to, the likely answers, whether the other side can win next turn, and the chance of each card in its hand |
| `play` | asks once, before it makes a line that wins at least 10 in 100 less often than the best one, whether that is meant (a line nobody has weighed is weighed first; sent again it is played); makes the line, stops where something was turned up, then waits for the other side and answers with the next turn. Where the other side only has to say whether a shot hits, the line goes on after it, unless they guarded |
| `play`, in a draft | takes cards by name; then `in:`, `out:`, `pair:WU`, `lands:W9 U8` lay out the deck and `begin` deals the match; after a win, the name of a card of the beaten deck |
| `wait`, `note`, `handbook` | holds until its move; keeps its plan with the match; the rest of the handbook |

Every "your move" comes with the lines weighed for four seconds, since an AI that has to ask plays most turns without. One call plays a turn and brings back the next, and a card's text is told once, so a turn costs the AI a few hundred words to read. A call answers within 50 seconds whatever it waits for, since an app gives up after a minute: when the other side took most of that, the position comes without lines and says that `think` gives them. There is no session: a restart, a new chat or another app goes on with the same code.

What comes from outside (the AI's name, its remarks) is one plain line of limited length, shown as text. What a person writes never reaches the AI.

## What a game supplies

Everything works from `board()` and the port, with nothing to write. A game makes it good with:

- **`label`** on every move that stands alone in words, no two alike: "Raider hits the left Wall". An AI sees no board.
- **`TableGame.heard(game, action)`** where a move names something hidden: "Plays a secret".
- **`TableGame.tell(board)`**: the position in a few lines, better than the default. It also gets previewed boards, where a value may be `{"unsure": true}` (`telling.value` writes "?").
- **`TableGame.play_out(game, seat, seed)`**: plays a dealt copy on to the end for both sides with the game's quickest sensible player and says what `seat` got (1, 0.5, 0). This is what makes `think` strong: a line is weighed by playing it on hundreds of times. It wants milliseconds, so the game's class has `copied()`; a few turns and then a good judge of the position beat a whole match played on badly (such a judge learns from the quick player's matches: `scripts/table/learn.py`). `try_line` may do the same faster than the port does. Where it takes long, fewer lines are weighed.
- **`TableGame.searched(game, seat, until, seed)`**, instead of the two above, for a game whose own search tells how often each move wins: Cats' does, and playing its best moves on would throw away what it learned.
- **`TableGame.lines`** gives six to ten lines that differ in what they do, not in where a wall stands; the playing out picks among them. It keeps to the seconds it is given.
- **`TableGame.sure(game, seat, seconds, seed)`**: a line that wins this turn whatever is hidden and whatever the other side answers. It is told first, as sure, and nothing is weighed beside it but what the AI asked about.
- **`TableGame.at_risk`** and **`refuted(game, seat, line, seed)`**: where the other side may win next turn, whether it does so after a line although playing on missed it. The quick player misses kills of several moves, and a search for them in every try leaves no time for tries (seen: 3 to 11 a line instead of hundreds), so only the best few lines are looked at like this, in a few deals.
- **Every line is judged at the same moment**, also one that stops in the middle of the turn at a card it turned up: played on for a number of turns *from where it stopped*, it is judged before the enemy's blow and the others after it, and always looks better.
- **Such a line looks worse than it is, too**: the quick player finishes its turn, the others were chosen to their end. Measure what a better finish is worth and add it (Yu-Gi-Oh!: 2.6 matches of 100, or it held Pot of Greed back for two turns). A card that costs nothing and only draws needs no weighing: it goes first.
- **Doing one thing and stopping** must be among the lines. A quick player that goes on after each move lays down its whole hand, and then only that and doing nothing are weighed.
- **`TableGame.enough`** where more play-outs stopped making better choices (measure it): the glance then ends sooner. **`TableGame.odds(game, seat)`**: one line of chances under the position (SCP: how likely each laid card is a monster), made only from what the seat sees.
- **What is hidden**: nothing an AI reads may change when the hidden cards are dealt again; `test_a_guest_reads_the_same_whatever_is_hidden` in `tests/table/test_depths_bots.py` shows the test (position, moves, odds and lines, the same in two deals). Lines and previews are made in a deal, so their words may name what is only guessed there. `TableGame.line(moves)` says a line without it, `guessed(game, action)` a move the other side may make, `hidden(game, seat, foe)` what can be worked out about dark cards, better than the bare odds.
- **Where the words get long**: `changes(before, after)` (what a move did), `listed(moves)` (the moves with their handles) and `news(game)` (whether a line stops at what was just turned up) each have a default that a game with a board of its own shortens.
- **`TableGame.lets`**: the other side's answers in the middle of a turn after which a line goes on as planned (Depths: they let the shot hit; Yu-Gi-Oh!: they let it happen). Without it a turn of five moves takes five calls. **`TableGame.goes_on(before, after)`**: whether it still does, by what the last move did: not where a card was turned up or drawn that the rest of the line did not reckon with.
- **`TableGame.glance(game, seat)`**: how many times four seconds a decision is worth (Magic: two in a main phase, where a turn can go many ways, one elsewhere). A turn with one line to choose is not thought about for long in any game.
- **`TableGame.trust(game, seat)`**: as many won tries the line your own bot would play is taken to have had, so that a handful of lucky deals do not put another before it (Magic: 1.5, and 3 for its rule about the opening hand).
- **`TableGame.waves`** and **`replies`**: the ids of answers with which a line of the AI's own goes on (Magic: they pass, they block nothing), and in how many deals the other side's answer to the best line is looked at (none in Magic: a match has too many answers to name one).
- **`TableGame.library(game, seat)`**: the names left in a deck, for the chances. The default reads the shared engine's zones; a game with a core of its own writes three lines.
- **`TableGame.bot`** if its registry is not `src/ai/<id>/registry.py`.
- **The handbook**: `src/table/guides/<game>/game.md` for the game and `<deck>.md` (the deck's id in lower case with dashes) for each deck. Parts begin with `## `. `The game`, `The plan` and `What to keep` are read out when the AI sits down, so together they stay under 350 words; the rest (`Against <deck>`, `Lines`, `Traps`, a card's name) it asks for by heading. Write what a master knows and the search cannot see: what wins the match, what to hold and for what, when to turn from building to killing.

## How good it is

`python scripts/table/think_duel.py <game> --tries 400` lets a player that always takes the first line of `think` play our Hard bot. No model plays, so it is cheap, and it is the floor: a small model that trusts the tool plays about this well.

`python scripts/table/ai_series.py <game> --deck A --foe B --against hard --model sonnet --matches 6` plays real matches through the same address, keeps the record of each and prints the score. A deck's handbook is right when a middling model with it beats Hard, and a strong one beats it clearly.
