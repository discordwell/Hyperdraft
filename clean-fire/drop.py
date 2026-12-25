"""drop.py FILE name... : takes these top-level functions (with decorators and the blank lines/comments just above) out of a file."""
import ast, sys
f, names = sys.argv[1], set(sys.argv[2:])
src = open(f).read(); lines = src.split('\n'); t = ast.parse(src)
cut = []
for n in t.body:
    if isinstance(n, ast.FunctionDef) and n.name in names:
        a = min([n.lineno] + [d.lineno for d in n.decorator_list]); names.discard(n.name)
        while a > 1 and not lines[a-2].strip(): a -= 1
        cut.append((a, n.end_lineno))
assert not names, names
for a, b in reversed(cut): del lines[a-1:b]
open(f, 'w').write('\n'.join(lines).rstrip('\n') + '\n')
