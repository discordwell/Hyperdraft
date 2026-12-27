def sub(p, *pairs):
    s=open(p).read()
    for a,b in pairs:
        assert a in s, (p, a[:80])
        s=s.replace(a,b,1)
    open(p,'w').write(s)
sub('glow.ts',
("  private drawn = false;","  private drawn = false;\n  /** When the strip lights last started or stuttered, and how bright each was before its turn came. */\n  private blinks = -1e9;\n  private dark = 0;\n  /** The flame's light: it flares when it is struck and dies down where it was. */\n  private burns = 0;\n  private flameAt = { x: 0, y: 0 };"),
("""      this.canvas.setAttribute('data-lit', '');
      if (this.on && !this.slow && !calm()) this.blinks = ms = performance.now(); // the lights come on
      else this.dark = 1;
    }
""","""      this.canvas.setAttribute('data-lit', '');
    }
"""),
("    if (!this.on || this.slow || calm()) return;\n    this.blinks = performance.now();","    if (!this.on || !this.drawn || this.slow || calm()) return;\n    this.blinks = performance.now();\n    this.dark = 1;"),
("    if (this.gone || !this.now) return;\n    const { goal } = this,","    if (this.gone || !this.now) return;\n    if (!this.drawn && this.on && !calm()) this.blinks = ms; // the lights come on\n    const { goal } = this,"),
)
s=open('glow.ts').read().replace("    if (!this.drawn) {\n      this.canvas.setAttribute('data-lit', '');\n    }\n","    if (!this.drawn) this.canvas.setAttribute('data-lit', '');\n"); open('glow.ts','w').write(s)
sub('lamps.ts',
("return { lamps, doors, curtains, spill, flame: mood.flame ?? null };","return { lamps, doors, curtains, spill, flame: mood.flame ?? null, strips: [0, 2, lamps.length - 1], shift: board.active };"),
)
s=open('lamps.ts').read()
i=s.index("export function hallLights")
h=s[i:]
h=h.replace("return { lamps:","return { strips: [2], shift: state, lamps:")
open('lamps.ts','w').write(s[:i]+h)
sub('scp.css',
(".scp-dive { position: absolute;",""".scp-house { transition: opacity .35s .06s; } /* the numbers come with the light, or without it after a second and a half */
.scp:not(:has(.scp-dive > .scp-light[data-lit])) .scp-house { opacity: 0; animation: scp-anyway 1ms 1.5s forwards; }
@keyframes scp-anyway { to { opacity: 1; } }
.scp-dive { position: absolute;"""),
)
