p = "~/wt/mend2-scp/frontend/src/table/games/scp/scp.css"
t = open(p).read()
a = """.scp-curtained { --hot: #ea2345; --u: .3cqw; container-type: inline-size; }
.scp-curtained > * { --u: .3cqw; }
"""
assert t.count(a) == 1
t = t.replace(a, """.scp-curtained { --hot: #ea2345; container-type: inline-size; display: grid; justify-items: center; gap: 9px; padding: 14px 0 12px; border-radius: 6px; background: repeating-linear-gradient(90deg, #4a0a1a 0 9px, #2c0610 17px, #4a0a1a 26px); color: #ffe9e0; font-family: var(--t-display); font-weight: 700; line-height: 1; letter-spacing: -.02em; }
.scp-curtained > * { --u: calc(100cqw / 372); }
.scp-curtained small { font-size: calc(20 * var(--u)); }
.scp-curtained > b { display: flex; align-items: center; gap: .18em; font-size: calc(44 * var(--u)); }
.scp-curtained > b .scp-sign { font-size: .8em; }
.scp-curtained em { margin-left: .4em; padding: .2em .5em; border-radius: 3px; background: var(--hot); color: #fff; font-size: .42em; font-style: normal; }
.scp-curtained .scp-suspects { justify-items: center; }
.scp-curtained .scp-suspects em { margin: 0; padding: .1em .25em 0; background: rgb(20 18 16 / .8); font-size: calc(16 * var(--u)); }
@media (max-width: 699px) { .t-inspect:has(.scp-curtained) > .t-inspect-face { width: 100%; } }
""")
open(p, "w").write(t)
