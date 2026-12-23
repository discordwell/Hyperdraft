t=open('yugioh.css').read()
a=".yg-weather[data-kind=storm] svg {"
i=t.index(a)
t=t[:i]+""".yg-weather[data-kind=flood] i::before { content: ''; position: absolute; left: 0; right: 0; bottom: calc(100% - 1px); height: calc(34 * var(--s)); background: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 260 34'%3E%3Cpath d='M0 34V20C18 4 34 2 52 13 62 19 74 24 92 14 112 2 128 0 150 12 168 22 186 28 206 16 226 6 242 8 260 20V34Z' fill='%23e6fbff'/%3E%3C/svg%3E") 0 0 / calc(260 * var(--s)) 100%; }
.yg-weather[data-kind=flood] i:last-child::before { bottom: auto; top: calc(100% - 1px); transform: scaleY(-1); }
"""+t[i:]
open('yugioh.css','w').write(t)
