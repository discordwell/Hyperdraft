"""rows.py game LIST < rows: puts rows at the end of RULES or ADVICE of src/wiki/about/<game>.py"""
import sys,pathlib,re
g,name=sys.argv[1:3]; p=pathlib.Path(f'~/wt/hints/src/wiki/about/{g}.py'); s=p.read_text()
i=re.search(rf'^{name}(: tuple\[Row, \.\.\.\])? = \(',s,re.M).start(); j=s.index('\n)\n',i)
new=sys.stdin.read().rstrip('\n'); import ast; ast.parse('('+new.strip().rstrip(',')+',)')
s=s[:j]+'\n'+new+s[j:]; p.write_text(s); print(g,name,new.count('\n')+1)
