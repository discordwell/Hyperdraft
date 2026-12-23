def sub(path, *pairs):
    t = open(path).read()
    for a, b in pairs:
        assert t.count(a) == 1, (path, t.count(a), a)
        t = t.replace(a, b)
    open(path, "w").write(t)
G = "~/wt/mend2-scp/frontend/src/table/games/scp/"
sub(G + "scp.css",
(""".scp-stake:has(.scp-lies) > small { grid-column: 1; justify-self: end; font-size: calc(16 * var(--u)); }
""", """.scp-stake:has(.scp-lies) > small:first-child { grid-column: 1; justify-self: end; font-size: calc(16 * var(--u)); }
"""),
("""@media (max-width: 699px) { .t-inspect:has(.scp-curtained) > .t-inspect-face { width: 100%; } }
""", """.t-inspect:has(.scp-curtained) > .t-inspect-face { width: 100%; }
.t-inspect:has(.scp-curtained) > .t-close { color: #ffe9e0; }
"""),
(""".scp[data-phone] .scp-stake { flex-direction: row; gap: calc(7 * var(--u)); padding: 0 0 calc(20 * var(--u)); }
""", """.scp[data-phone] .scp-stake { flex-flow: row wrap; align-content: center; gap: calc(3 * var(--u)) calc(7 * var(--u)); padding: 0 0 calc(26 * var(--u)); white-space: nowrap; }
"""))
