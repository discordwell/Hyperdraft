"""The strip after the end fits a phone held upright."""
from pathlib import Path

T = Path('~/wt/h-pokemon/frontend/src/table')


def change(name, *pairs):
    at = T / name
    s = at.read_text()
    for old, new in pairs:
        assert s.count(old) == 1, (name, s.count(old), old)
        s = s.replace(old, new)
    at.write_text(s)


change('Match.tsx', (
    "data-part={/\\d/.test(turn) ? undefined : ''}>",
    "data-part={/\\d/.test(turn) ? undefined : ''} data-ended={end ? '' : undefined}>",
))
change(
    'table.css',
    (".t-strip:is([data-said], [data-part]) .t-strip-name { display: none; } /* \"Opening hand\" is longer than \"Turn 3\" */\n",
     ".t-strip:is([data-said], [data-part], [data-ended]) .t-strip-name { display: none; } /* \"Opening hand\" is longer than \"Turn 3\", and \"The end\" pushed the menu off the screen */\n"
     "  .t-strip-turn { min-width: 0; overflow: hidden; text-overflow: ellipsis; }\n"),
)
