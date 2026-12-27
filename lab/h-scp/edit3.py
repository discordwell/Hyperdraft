from pathlib import Path

at = Path('~/wt/h-scp/frontend/src/table/games/scp/scp.css')
text = at.read_text()
for old, new in (
    (".scp-door-toll { position: absolute; left: calc(100% + 4 * var(--u)); z-index: 4; display: inline-flex; align-items: center; gap: .14em; padding: .2em .4em;",
     "/* In the door itself: beside it, it lay over the heat of the cell (2026-12-27). */\n.scp-door-toll { z-index: 4; display: inline-flex; align-items: center; gap: .14em; padding: .14em .3em;"),
    (".scp[data-phone] .scp-door-toll { left: 50%;", ".scp[data-phone] .scp-door-toll { position: absolute; left: 50%;"),
    (".scp-stake[data-sure] b { padding: .16em .4em; border-radius: 4px; background: rgb(12 30 33 / .82); }",
     ".scp-stake[data-sure] b { padding: .16em .4em; border-radius: 4px; background: rgb(12 30 33 / .82); }\n"
     ".scp:not([data-phone]) .scp-stake[data-sure]:not([data-drag]) { justify-content: flex-start; padding: calc(8 * var(--u)) 0 0; } /* \"Break in\" stands under it, and not on it (2026-12-27) */\n"
     ".scp:not([data-phone]) .scp-stake[data-sure]:not([data-drag]) b { font-size: calc(46 * var(--u)); }"),
):
    assert text.count(old) == 1, (text.count(old), old[:60])
    text = text.replace(old, new)
at.write_text(text)
