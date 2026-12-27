import re
def sub(p, pairs):
    t=open(p).read()
    for a,b in pairs:
        assert t.count(a)==1,(p,a[:60],t.count(a)); t=t.replace(a,b)
    open(p,'w').write(t)
sub('beat.ts',[("(step.by === 'you' && next === 'clash' ? OWN : 1)","(step.by === 'you' && (next === 'clash' || next === 'up') ? OWN : 1)")])
t=open('yugioh.css').read()
t=t.replace("background: linear-gradient(transparent, rgb(255 238 178 / .5) 40%, rgb(255 250 224 / .8) 55%, transparent); pointer-events","background: linear-gradient(transparent, rgb(255 226 140 / .3) 34%, rgb(255 240 190 / .42) 56%, rgb(255 253 238 / .9) 64%, transparent 69%); pointer-events")
t=t.replace("background: linear-gradient(transparent, rgb(74 44 120 / .62) 45%, rgb(74 44 120 / .4) 60%, transparent); }","background: linear-gradient(transparent 28%, rgb(44 22 84 / .82) 36%, rgb(74 44 120 / .56) 46%, rgb(74 44 120 / .34) 66%, transparent); }")
i=t.index("  translate: 0 -50%; padding: .3em .9em"); j=t.index("}",i)
t=t[:i]+"""  translate: 0 -50%; padding: .32em .8em .22em; border-radius: 0; background: linear-gradient(#fbf6ea, #efe5d2); color: var(--t-accent);
  font: 400 clamp(38px, calc(76 * var(--s)), 80px)/1 Nib, var(--t-display); text-transform: uppercase; letter-spacing: .03em; box-shadow: 0 .16em 0 #c4b8a2, 0 .4em .6em rgb(20 20 50 / .5);
"""+t[j:]
open('yugioh.css','w').write(t)
sub('Field.tsx',[
("function inAir(body: HTMLElement, s: number)","function inAir(body: HTMLElement, s: number, far = 1)"),
("[body, `translateY(${-20 * s}px) scale(1.03)`], [of('noon'), `translate(${15 * s}px, ${4 * s}px)`], [of('dusk'), `translate(${9 * s}px, ${36 * s}px)`],","[body, `translateY(${-20 * far * s}px) scale(${1 + 0.03 * far})`], [of('noon'), `translate(${15 * far * s}px, ${4 * far * s}px)`], [of('dusk'), `translate(${9 * far * s}px, ${36 * far * s}px)`],"),
("      hangs.current = inAir(body, s).map(([el, transform], i) => el.animate([...(from && i === 0 ? [{ transform: from }] : [{ transform }]), { transform }], { duration: 130, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'forwards' }));\n","""      hangs.current = inAir(body, s, awaited ? 2 : 1).map(([el, transform], i) => el.animate([...(from && i === 0 && !awaited ? [{ transform: from }] : [{ transform }]), { transform }], { duration: 130, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'forwards' }));
      if (awaited) body.animate([{ opacity: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }], 300); // out of the light of what is given up
"""),
("      const high = inAir(body, s);\n","      const high = inAir(body, s, gave.current ? 2 : 1);\n      gave.current = false;\n"),
("    if (over || held) setMine(true);","    if (over || held) setMine(true);\n    if (awaited) gave.current = true;"),
("hangs = useRef<Animation[]>([]), ","hangs = useRef<Animation[]>([]), gave = useRef(false), "),
])
