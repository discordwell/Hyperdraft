def sub(path, *pairs):
    t = open(path).read()
    for a, b in pairs:
        assert t.count(a) == 1, (path, t.count(a), a)
        t = t.replace(a, b)
    open(path, "w").write(t)
G = "~/wt/mend2-scp/frontend/src/table/games/scp/"
sub(G + "scp.css",
(""".scp-stake:has(.scp-lies) > small { font-size: calc(16 * var(--u)); }
.scp-stake:has(.scp-lies) > b { font-size: calc(30 * var(--u)); }
""", """.scp-stake:has(.scp-lies) > small { grid-column: 1; justify-self: end; font-size: calc(16 * var(--u)); }
.scp-stake:has(.scp-lies) > .scp-life { zoom: .62; justify-self: start; }
.scp-stake:has(.scp-lies) > b { grid-column: 1 / -1; justify-self: center; font-size: calc(32 * var(--u)); }
"""))
sub(G + "Suspects.tsx",
("""/** A curtain held up to be read: all that may lie behind it. */
""", """/** A curtain held up to be read, on a phone, where there is no room for this on the curtain itself. */
"""),
("""  if (!cell || known(board.cards[id])) return <Back side="guards" />;
""", """  if (!cell || known(board.cards[id]) || !site(window.innerWidth, window.innerHeight).phone) return <Back side="guards" />;
"""),
("import { Life, Sign } from './marks';\n", "import { Life, Sign } from './marks';\nimport { site } from './plan';\n"))
