exec(open('/tmp/kin7/edit1.py').read().split("# ---- acts.ts")[0])
s=open(D+'Fx.tsx').read()
i=s.index("/** A free spot at a figure for a number"); j=s.index("/** What stands on a figure goes with it")
b=s[i:j]; s=s[:i]+s[j:]
s=s.replace("import { measure, paper, shadow, smoke, turned } from './figures';","import { beside, measure, paper, shadow, smoke, turned } from './figures';")
open(D+'Fx.tsx','w').write(s)
b=b.replace("(at: Point,","(at: { x: number; y: number; w: number; h: number },")
open(D+'figures.ts','a').write("\n"+b.rstrip()+"\n")
