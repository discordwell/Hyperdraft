cd ~/wt/mend2-clankers/frontend; (~/bin/heavy npx vitest run src/table/games/clankers/layout.test.ts > /tmp/clk-l.log 2>&1); grep -nE "×|Tests |TypeError|→|Assertion" /tmp/clk-l.log | cut -c1-240
python3 - <<'Q'
s=open('~/wt/mend2-clankers/frontend/src/table/games/clankers/layout.test.ts').read()
import re
a=s.index("// Three pairs were six robots"); head=s[:s.index("// The power of a robot that attacked")]
b=s[a:]
b=re.sub(r"expect\((Math\.abs.*?)\, what\)\.toBeLessThan\(.*?\);",r"note('in', w, what+a+b, -\1);",b)
b=re.sub(r"expect\(apart\(a, b\), `.*?`\)\.toBeGreaterThan\(at\.phone \? \S+ : \d+\)","note('next'+pairs, w, what+a+b, apart(a, b))",b)
b=re.sub(r"expect\(box\(b\)\.large, `.*?`\)\.toBeGreaterThan\(box\(id\)\.large \* [\d.]+\)","note('large', w, what+b+id, box(b).large/box(id).large)",b)
i=b.rindex("  }\n});"); b=b[:i]+"  }\n  console.log(Object.entries(N).map(([k, v]) => 'ZZ ' + k + ' ' + v.join(' ')).join('\\n'));\n});\n"
head+="const N: Record<string, [number, string]> = {};\nconst note = (k: string, w: number, what: string, v: number) => { const id = k + '@' + w; if (!N[id] || v < N[id][0]) N[id] = [Math.round(v * 100) / 100, what]; };\n"
open('~/wt/mend2-clankers/frontend/src/table/games/clankers/zz.test.ts','w').write(head+b)
Q
~/bin/heavy npx vitest run src/table/games/clankers/zz.test.ts 2>&1 | grep -E "ZZ|rror" ; rm ~/wt/mend2-clankers/frontend/src/table/games/clankers/zz.test.ts
