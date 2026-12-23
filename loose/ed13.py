import pathlib, re
p = pathlib.Path("cats.css"); s = p.read_text()
def sub(a, b, n=1):
    global s
    assert s.count(a) == n, (a[:90], s.count(a)); s = s.replace(a, b)
def line(start, new=""):
    global s
    hits = [l for l in s.split("\n") if l.startswith(start)]
    assert len(hits) == 1, (start, len(hits)); s = s.replace(hits[0] + "\n", new + ("\n" if new else ""))
line(".cats-thing:is([data-held=drag], [data-held=click])[data-where=hand] > :is(.cats-act, .cats-by) {", ".cats-thing:is([data-held=drag], [data-held=click])[data-where=hand] > .cats-act { opacity: 0; } /* it hangs from the pointer: only its signs are left on the blanket */")
line(".t-held-card.cats-thing[data-where=hand] > :is(.cats-label, .cats-by) {", ".t-held-card.cats-thing[data-where=hand] > .cats-label { display: none; }")
line(".cats-rule {", ".cats-rule { position: absolute; display: grid; place-items: center; pointer-events: none; }\n.cats-frame { display: grid; place-items: center; padding: calc(7px * var(--k)) calc(12px * var(--k)); border-radius: calc(9px * var(--k)); background: radial-gradient(120% 140% at 30% 0, #46406f, #2c2751 75%); box-shadow: 0 0 0 calc(5px * var(--k)) #c79a5c, 0 0 0 calc(7px * var(--k)) #7a5630, inset 0 2px 8px rgb(12 6 34 / .6), 2px 7px 12px rgb(15 25 45 / .5); pointer-events: auto; }")
line(".cats-rule[data-who=foe] {", ".cats-frame[data-who=foe] { padding: calc(4px * var(--k)) calc(9px * var(--k)); box-shadow: 0 0 0 calc(3.5px * var(--k)) #c79a5c, 0 0 0 calc(5px * var(--k)) #7a5630, inset 0 1px 5px rgb(12 6 34 / .6), 1px 4px 6px rgb(80 30 40 / .4); }")
line(".cats-next {", ".cats-next { position: absolute; animation: t-pop .22s; }")
sub("/* ---- the sill */\n", """/* ---- the signs of the rules, as they lie on the blanket, stand under the sill, hang on a wall and stand in a sentence */
.cats-marks { display: inline-flex; align-items: center; justify-content: center; white-space: nowrap; }
.cats-mark { position: relative; display: inline-block; flex: none; pointer-events: none; }
.cats-mark + .cats-mark { margin-left: .05em; }
.cats-marks[data-idle] { opacity: .42; filter: saturate(.35); } /* it will not come true in this trick */
.cats-marks[data-true] > .cats-mark { animation: cats-lit .5s cubic-bezier(.3, 1.7, .5, 1) backwards; filter: drop-shadow(0 0 2px #fff6d0) drop-shadow(0 0 7px #ffd45c); }
.cats-marks[data-true] > .cats-mark:nth-child(2) { animation-delay: .12s; }
.cats-marks[data-true] > .cats-mark:nth-child(3) { animation-delay: .24s; }
@keyframes cats-lit { from { transform: scale(.3); opacity: 0; } 55% { transform: scale(1.3); opacity: 1; } }
.cats-inline { white-space: nowrap; }
.cats-inline > .cats-mark { vertical-align: -.42em; margin: -2px .22em -2px .06em; }
.cats-does { position: absolute; translate: -50% -50%; animation: t-in .2s .35s backwards; transition: opacity .1s; }
.cats-does[data-quiet] { opacity: 0; }

/* ---- the sill */
""")
sub("pointer-events: none; color: #2f3a2a; }\n.cats-patch {", "pointer-events: none; }\n.cats-stake-place, .cats-stake-marks { pointer-events: auto; }\n.cats-stake-marks { display: flex; align-items: center; animation: t-pop .2s; }\n.cats-stake-place + .cats-stake-marks { margin-top: calc(-14px * var(--k)); }\n.cats-patch {")
for st in (".cats-stake > span > .cats-patch {", ".cats-stake small > .cats-patch {", ".cats-kind {", ".cats-kind[data-idle] {", ".cats-stake b {", ".cats-stake > span:not(.cats-token) {", ".cats-stake[data-small] > span:not(.cats-token) {", ".cats-stake small {",
           ".cats-paper {", ".cats-words {", ".cats-words b {", ".cats-words b[data-long] {", ".cats-words small {", ".cats-words em {", ".cats-words em[data-wins] {",
           ".cats-label > .cats-patch {", ".cats-label b {", ".cats-label b[data-long] {", ".cats-by {", ".cats-by[data-wins] {", ".cats-thing[data-up] > .cats-by {",
           ".cats[data-phone] .cats-label b {", ".cats[data-phone] .cats-label > .cats-patch {", ".cats[data-phone] .cats-words {", ".cats[data-phone] .cats-words small {", ".cats[data-phone] .cats-kind {", ".cats[data-phone] .cats-words b {",
           ".cats[data-phone] .cats-stake > span:not(.cats-token) {", ".cats[data-phone] .cats-stake b {", ".cats[data-phone] .cats-rule[data-who=foe] {", ".cats[data-phone] .cats-next {", ".cats[data-phone] .cats-by {", ".cats[data-phone] .cats-thing[data-held] > .cats-by {",
           ".cats-ribbon {", ".cats-ribbon b {", ".cats-ribbon i {", ".cats-ribbon .cats-patch {", "@keyframes cats-gone {", ".cats-words[data-of=foe] {", ".cats-words[data-of=mid] {", ".cats-words[data-of=gone] {"):
    line(st)
line(".cats-label {  position" if False else ".cats-label { position", ".cats-label { position: absolute; left: 0; right: 0; bottom: calc(10px * var(--k)); height: calc(50px * var(--k)); }")
line(".cats-thing[data-air] > :is(.cats-label, .cats-by) {", ".cats-thing[data-air] > .cats-label { opacity: 0; transition: none; }")
line(".cats[data-phone] .cats-label {", ".cats[data-phone] .cats-label { bottom: 5px; height: 34px; }")
line(".cats[data-phone] .cats-rule {", ".cats[data-phone] .cats-frame { padding: 3px 7px; border-radius: 7px; box-shadow: 0 0 0 2.5px #c79a5c, 0 0 0 3.5px #7a5630, inset 0 1px 5px rgb(12 6 34 / .6), 1px 4px 6px rgb(15 25 45 / .45); }")
line(".cats-rivals > b {", ".cats-rivals > b { display: flex; align-items: center; gap: 3px; padding: 1px 10px 1px 4px; border-radius: 99px; background: rgb(28 18 52 / .78); color: #fff6e0; }")
sub(".cats-stake, .cats-paper, .cats-rivals", ".cats-stake, .cats-does, .cats-rivals", 2)
sub("what was said of them is put away, and who won, and why, is said when they part", "their signs are put away, and what came true is lit when they part")
line(".cats-ticket small {"); line(".cats-ticket > small {", ".cats-ticket > .cats-mark { margin: -.1em 0 .16em; }")
sub(":has(> small)", ":has(> .cats-mark)", 2)
line(".cats[data-phone] .cats-ticket small {"); line(".cats[data-phone] .cats-ticket > small {")
p.write_text(s)
p = pathlib.Path("Stage.tsx"); s = p.read_text(); sub("high={at.marks.hand * s}", "high={at.marks.hand}"); p.write_text(s)
