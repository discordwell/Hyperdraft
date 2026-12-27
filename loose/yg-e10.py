t=open('Field.tsx').read()
a="      if (falls) now.current();\n      return;"
assert t.count(a)==1
t=t.replace(a,"      if (falls ? !awaited : gave.current) {\n        gave.current = false;\n        now.current();\n      }\n      return;")
open('Field.tsx','w').write(t)
