"""The wiki shell: one payload per game, built from the game's own code.

A game's wiki is the module `src/wiki/<game>.py`, written by that game's wiki
unit. It exposes

    def build() -> src.wiki.schema.WikiPayload

which builds the payload at request time from three things the engine also
reads: the game's card registry, its served deck lists and its
rules-constants module. Nothing in the payload is copied by hand, so it cannot
drift from the code. `GET /api/wiki/<game>` (`src/server/routes/wiki.py`)
calls `build()`; `/draft/<game>/wiki` and the `?` slide-over render the result.

The payload (`schema.py`):

- `game`, `title`, `rules_version`.
- `manual`: sections, each with an `id`, a `heading`, its `paragraphs` and
  `proof`, the pytest id of the test that proves it.
- `glossary`: each keyword and icon, with `term`, `icon` (a key or None), one
  `sentence` and its `proof`. The client anchors the entry at
  `glossary-<glossary_slug(term)>`.
- `cards`: every card in a served deck, keyed by `CardKey(module, name)`, with
  its `face` (name, cost, type line, the stats and icons the face shows), its
  `rules_text` exactly as printed, its `flavor`, its full `stats` and
  `text_sha`, the sha256 of the printed rules text.
- `decks`: each served deck's name and its card keys with counts. The cards
  are exactly the decks' cards: the payload refuses a card in no deck and a
  deck card with no entry.

Build it with the helpers in `render.py`: `section`, `glossary_entry`, `card`,
`deck` and `rules_version`. A heading, paragraph, glossary term or sentence is
a template whose numbers come only through `{NAME}` slots filled from the
rules-constants module; `render` refuses a digit written into a template and a
slot with no constant (a name that holds a digit, such as "SCP-0863", goes
through a slot too). Card rules text is taken as the definition prints it.

The six checks (PLAN 3.5). Each returns a list of plain messages, one per
fault, naming the card key, the sentence or the entry; an empty list passes.

1. A behavior test per served card, keyed by definition and printed text.
   `testing.card_test(module, name, text_sha=...)` registers a test in
   `tests/cards/<game>/`. The census fails on a served card with no registered
   test, and on a test whose text_sha is not the printed text's.
2. Each sentence covered. `testing.covers("<sentence>", ...)` names the
   sentences a test proves; `checks.split_sentences` is the one rule for what a
   sentence is. The census fails on a sentence no test covers, and on a covered
   string that is not a sentence of the current text.
3. A verb floor. Inside a card test, `with testing.play(game):` snapshots the
   state before and after the effect (life, hand size, each object's zone,
   damage and counters, the set of objects). When the test returns, every
   covered sentence holding a verb of `checks.VERBS` must show its change in
   some play window, with the sentence's number, or the test fails. The shared
   `Game` engine is read by `testing.GameProbe`; a game with its own core
   (Cats, Clankers) passes `play()` its own probe, any object with
   `snapshot() -> checks.Snapshot`.
4. Rendered text. Where card text is rendered from the effect data the engine
   runs (Cats, Clankers, and the FINM, ABYS and Minecraft cards), the game's own
   unit checks that the renderer and the interpreter agree, one test per verb.
5. The fire census. The game's Hard ladder run lists every served card the bot
   never played; the game's unit fails on one unless its report names why.
6. Every proof exists. `checks.proof_faults(payload)` fails on a manual or
   glossary entry whose proof is not a test id pytest collects. It collects
   only the files the payload names, in a subprocess.

How a game's tests call them, in `tests/cards/<game>/test_wiki.py`:

    from pathlib import Path
    from src.wiki import <game>
    from src.wiki.checks import proof_faults
    from src.wiki.testing import census

    def test_every_served_card_does_what_its_page_says():
        assert census(<game>.build(), Path(__file__).parent) == []

    def test_every_manual_and_glossary_entry_names_a_collected_test():
        assert proof_faults(<game>.build()) == []

Checks 1 and 2 run in the census; check 3 runs inside each card test as it
passes. `tests/wiki/test_wiki_checks.py` shows each check failing on a planted
fault and passing on its twin.
"""
