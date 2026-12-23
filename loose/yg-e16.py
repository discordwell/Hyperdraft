t=open('Field.tsx').read()
a="      dust(footOf(own.current?.parentElement), weight);\n      if (weight > 0.42)"
assert t.count(a)==1
t=t.replace(a,"      dust(foot, weight);\n      if (weight > 0.42)")
open('Field.tsx','w').write(t)
