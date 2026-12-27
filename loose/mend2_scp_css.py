p = "~/wt/mend2-scp/frontend/src/table/games/scp/scp.css"
t = open(p).read()
def after(a, b):
    global t
    assert t.count(a) == 1, (t.count(a), a)
    t = t.replace(a, a + b)
after(""".scp-life i[data-burns]:nth-child(2n) { animation-delay: -.2s; }
""", """.scp-life i[data-might] { border: 2px dashed #ffb14a; background: linear-gradient(rgb(255 210 74 / .12), rgb(255 90 42 / .5)); }
""")
after(""".scp-suspects em { position: absolute; right: calc(3 * var(--u)); top: calc(3 * var(--u)); padding: .1em .25em 0; border-radius: 2px; background: rgb(20 18 16 / .8); font: 700 calc(15 * var(--u)) / 1.1 var(--t-display); }
""", """.scp-suspects .scp-lies .t-painting { position: relative; overflow: hidden; filter: saturate(.7) brightness(.95); }
.scp-suspects .scp-lies b { display: inline-flex; align-items: center; gap: .1em; color: #ffb09a; }
.scp-lies-rest .scp-card { position: absolute; left: 0; top: 50%; translate: 0 -50%; }
.scp-takes-money { display: inline-flex; align-items: center; gap: .16em; margin-left: .35em; }
""")
after(""".scp-stake:has(.scp-suspects) > .scp-life { zoom: .8; justify-self: end; }
""", """.scp-stake:has(.scp-lies) { gap: calc(4 * var(--u)) calc(10 * var(--u)); padding-top: calc(7 * var(--u)); }
.scp-stake:has(.scp-lies) > small { font-size: calc(16 * var(--u)); }
.scp-stake:has(.scp-lies) > b { font-size: calc(30 * var(--u)); }
.scp-stake .scp-suspects:has(.scp-lies) > small:first-child { display: none; }
.scp-stake .scp-suspects:has(.scp-lies) .t-painting { height: calc(38 * var(--u)); }
.scp-stake .scp-suspects:has(.scp-lies) b { top: calc(23 * var(--u)); }

/* ---- a curtain held up to be read: its room, in units of its own width */
.scp-curtained { --hot: #ea2345; --u: .3cqw; container-type: inline-size; }
.scp-curtained > * { --u: .3cqw; }
""")
open(p, "w").write(t)
