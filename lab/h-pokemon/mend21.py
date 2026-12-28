"""The three faults of the shared match page: "Once more" at its button, the look-back strip's colours, the strip after the end on a phone."""
from pathlib import Path

T = Path('~/wt/h-pokemon/frontend/src/table')


def change(name, *pairs):
    at = T / name
    s = at.read_text()
    for old, new in pairs:
        assert s.count(old) == 1, (name, s.count(old), old)
        s = s.replace(old, new)
    at.write_text(s)


change(
    'play.tsx',
    ("  const [fatal, setFatal] = useState<string | null>(null); // the move whose button has said that it loses the match\n",
     "  const [fatal, setFatal] = useState<{ move: Move; at: string | null } | null>(null); // the move that was not made, because it loses the match\n"),
    ("""        if (why === LOSES && el(`move:${move.id}`)?.isConnected) { // the button says it, and what it does stays in sight
          setFatal(move.id);
          rest(move);
        } else note(why, at);
""",
     """        if (why === LOSES) setFatal({ move, at });
        else note(why, at);
"""),
    ("""  }, [act, line, whole, note, clear, keep, el, rest]);
""",
     """  }, [act, line, whole, note, clear, keep]);
  // Its button says so, and what it does stays in sight. Looked for once the answer is drawn: a board may take its question away while a move is on its way.
  useLayoutEffect(() => {
    if (!fatal) return;
    if (el(`move:${fatal.move.id}`)?.isConnected) rest(fatal.move);
    else {
      setFatal(null);
      note(LOSES, fatal.at);
    }
  }, [fatal, el, rest, note]);
"""),
)

change(
    'table.css',
    (""".t-strip[data-back] { background: var(--t-ink); color: var(--t-ground); }
.t-strip[data-back] .t-icon[aria-pressed=true] { background: var(--t-ground); color: var(--t-ink); }
""",
     """/* A look back turns the colours round, over whatever strip a game has of its own: its words lay there in the strip's own colour (2026-12-28). */
.t-table .t-strip.t-strip.t-strip[data-back] { background: var(--t-ink); color: var(--t-ground); }
.t-table .t-strip.t-strip.t-strip[data-back] .t-icon[aria-pressed=true] { background: var(--t-ground); color: var(--t-ink); }
"""),
)
