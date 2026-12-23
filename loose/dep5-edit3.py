p='pace.ts'; s=open(p).read()
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(s.count(a),a[:90]); s=s.replace(a,b)
r("""  const onWith = (n: number) => n > 1 && n < steps.length && others(steps[n]) && others(steps[n - 1])
    && (game.goesOn?.(steps[n], steps[n - 1]) ?? ANSWERS.test(steps[n].kind));
""","""  const onWith = (n: number) => n > 1 && n < steps.length && others(steps[n])
    && (game.goesOn?.(steps[n], steps[n - 1]) ?? (others(steps[n - 1]) && ANSWERS.test(steps[n].kind)));
""")
r("goesOn && f !== OnYou ? 0 : was === undefined ? TURNS","goesOn && (f !== OnYou || was === undefined) ? 0 : was === undefined ? TURNS")
open(p,'w').write(s)
p='module.ts'; s=open(p).read()
r("""the two are
   * told as one movement, with nothing waited for between them. Default:""","""the two are
   * told as one movement, with nothing waited for between them. `last` may be your own (you fire, and this is their answer). Default:""")
open(p,'w').write(s)
