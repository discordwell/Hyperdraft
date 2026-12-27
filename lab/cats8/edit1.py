p = '~/wt/mend2-cats/frontend/src/table/games/cats/Marks.tsx'
s = open(p).read()
a = "    if (close < 0.5 || x.every((at, i) => Math.abs(at - middles[i]) + w[i] / 2 <= (step + size) / 2 - 1)) return"
assert a in s
s = s.replace(a, "    const fits = x[x.length - 1] + w[w.length - 1] / 2 <= right + 0.01 && x.every((at, i) => Math.abs(at - middles[i]) + w[i] / 2 <= (step + size) / 2 - 1);\n    if (fits || close < 0.5) return")
open(p, 'w').write(s)
