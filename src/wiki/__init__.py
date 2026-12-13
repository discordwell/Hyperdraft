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
"""
