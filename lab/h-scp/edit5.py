from pathlib import Path

G = Path('~/wt/h-scp/frontend/src/table/games/scp')


def put(name, *pairs):
    at = G / name
    text = at.read_text()
    for old, new in pairs:
        assert text.count(old) == 1, (name, text.count(old), old[:80])
        text = text.replace(old, new)
    at.write_text(text)


# P4: what the guards' own turn can burn, over the button that begins it.
put('types.ts', ("  unseen: Unseen;\n", "  unseen: Unseen;\n  /** To thieves whose turn it is: the most cards the guards can burn in their own next turn, and with which of the cards not seen yet. */\n  night?: { burns: number; by: string[] } | null;\n"))
put('words.ts', (
    "  purse: (n: number) =>",
    "  night: (n: number, by: string[], hand: number) => `In their own turn the guards can burn up to ${some(n, 'card')}: ${by.join(', ')}. You have ${hand}. If one must burn and there is none, they win.`,\n  purse: (n: number) =>"))
put('Near.tsx', (
    "/** `away`: they are in the corridor,",
    """/** The guards can burn cards in their own turn too, and more than you hold: said where you end yours (2026-12-27: two of three new players lost by it unwarned). */
function Night() {
  const { board, table } = usePlay<Scp>(), { night, you } = board;
  return table.yours && night && night.burns > you.hand_size ? <span className="scp-night" data-say={SAYS.night(night.burns, night.by, you.hand_size)}><Sign is="burn" />{span([0, night.burns])}<em><Sign is="skull" />?</em></span> : null;
}

/** `away`: they are in the corridor,"""), (
    "            <Late />\n", "            <div className=\"scp-by-end\"><Late /><Night /></div>\n"))
put('scp.css', (
    ".scp-late { position: absolute; right: 0; bottom: calc(100% + 8 * var(--u)); display: inline-flex;",
    """.scp-by-end { position: absolute; z-index: 3; right: 0; bottom: calc(100% + 5 * var(--u)); display: flex; align-items: center; gap: calc(12 * var(--u)); white-space: nowrap; pointer-events: none; }
.scp-night { display: inline-flex; align-items: center; gap: .18em; padding: .2em .35em .16em; border-radius: 4px; background: rgb(38 8 16 / .92); color: #ffd9cc; font: 700 calc(21 * var(--u)) / 1 var(--t-display); animation: scp-in .2s; }
.scp-near[data-thumb] .scp-night { font-size: calc(15 * var(--u)); }
.scp:not([data-phone]) .scp-near[data-thumb] .scp-by-end { right: 5px; bottom: 50%; translate: 0 50%; } /* on its side the row over the button is full: it stands on the button */
.scp:not([data-phone]) .scp-near[data-thumb] .scp-controls:has(.scp-night) .t-end { padding-right: 70px; }
.scp-late { display: inline-flex;"""), (
    ":is(.scp-stake, .scp-risk, .scp-price, .scp-curtained > b) em { display",
    ":is(.scp-stake, .scp-risk, .scp-price, .scp-night, .scp-curtained > b) em { display"), (
    ":is(.scp-stake, .scp-risk, .scp-price, .scp-curtained > b) em .scp-sign",
    ":is(.scp-stake, .scp-risk, .scp-price, .scp-night, .scp-curtained > b) em .scp-sign"))

# D7: the office's own stake: one card of so many, and what its guard burns, each to itself and clear of the cards; the button over them.
put('scp.css', (
    ".scp:not([data-phone]) .scp-stake:not([data-sure], [data-drag]) {", ".scp:not([data-phone]) .scp-stake:not([data-sure], [data-drag], [data-of]) {"), (
    ".scp-stake[data-sure] { background: none; }",
    """/* The office (2026-12-27: its signs lay on one another): one card of so many, then what its guard may burn, over the cards that lie there. */
.scp:not([data-phone]) .scp-stake[data-of]:not([data-drag]) { flex-flow: row wrap; align-content: flex-start; gap: calc(4 * var(--u)) calc(20 * var(--u)); padding: calc(10 * var(--u)) 0 0; }
.scp:not([data-phone]) .scp-stake[data-of]:not([data-drag]) b { font-size: calc(40 * var(--u)); }
.scp:not([data-phone]) .scp-stake[data-of]:not([data-drag]) > .scp-life { order: 1; flex-basis: 100%; }
.scp:not([data-phone]) .scp-cell[data-office]:not([data-guards]) .scp-meant { bottom: calc(76 * var(--u)); }
.scp-stake[data-sure] { background: none; }"""))

# W11: the monster's name stands under the button, not behind it.
put('scp.css', (".scp-lock { position: absolute; z-index: 6; left: 4%; bottom: calc(12 * var(--u));", ".scp-lock { position: absolute; z-index: 6; left: 4%; bottom: calc(46 * var(--u)); /* over the name (2026-12-27) */"))

# D8: six cards on the office's table stand in the doorway, and clear of whoever stands before it.
put('scp.css', (
    ".scp-table > span { position: absolute; inset: auto 4% 26%;", ".scp-table > span { position: absolute; inset: auto 6% 26% 15%; /* whole, and clear of whoever stands before it (2026-12-27) */"), (
    "margin: 0 calc(-7 * var(--u)); padding: 0; border: 0; background: none; font: inherit; rotate: calc((var(--i) - (var(--n) - 1) / 2) * 5deg);",
    "margin: 0 calc(-7 * var(--u)); padding: 0; border: 0; background: none; font: inherit; rotate: calc((var(--i) - (var(--n) - 1) / 2) * min(5deg, 17deg / var(--n)));"))
