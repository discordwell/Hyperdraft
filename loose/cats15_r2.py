p='rounds.ts'; s=open(p).read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
r("const alone = /^(won|sent|drove|took|came) /.test(does!);","const alone = /^(won|sent|drove|took|came)\\b/.test(does!);")
r("  if (paid) return `got ${paid} points`;","  if (paid) return `got ${round.swing > 0 === (lies(after, cat)?.side === 'foe') || cat === best ? '' : `${THEM[round.swing > 0 ? 'you' : 'foe']} `}${paid} points`;")
r("  if (key === 'whiskers' && cat === best) return `left the place to ${THEM[OTHER[round.winner]]}`;","  if (key === 'whiskers' && cat === best) return `${round.winner === 'you' ? 'you' : 'they'} picked the ${place}`;")
r("    const alone =","    if (/^(you|they) /.test(does!)) return `${beat}, and ${does}`;\n    const alone =")
r("if (!most || most.left >= half) return lay;","if (!most || most.left > half) return lay;")
open(p,'w').write(s)
