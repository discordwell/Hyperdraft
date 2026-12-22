exec(open('/tmp/fin-edit.py').read().split("sub('src/engine")[0])
T='frontend/src/table/'
sub(T+'here.ts',[('''  pointer: MutableRefObject<{ x: number; y: number; touch: boolean }>;
''','''  pointer: MutableRefObject<{ x: number; y: number; touch: boolean }>;
  /** Where it was last pressed down. */
  pressedAt: MutableRefObject<{ x: number; y: number }>;
''')])
sub(T+'kit/things.tsx',[('''const NEAR = 24; // one so soon after it came, and no further from where the pointer lay then
''','''const NEAR = 24; // one so soon after it came, and no further from where the last press before it was
'''),('''  const { rest, make, bind, aimed, pointer } = play;
''','''  const { rest, make, bind, aimed, pointer, pressedAt } = play;
'''),('''  const came = useRef({ x: 0, y: 0 }); // where the pointer lay when this button took its place there
  const cameUnder = useRef<{ x: number; y: number } | null>(null); // the same, until it has been moved
''','''  const came = useRef({ x: 0, y: 0 }); // where the last press was when this button took its place there
  const cameUnder = useRef<{ x: number; y: number } | null>(null); // where the pointer lay then, until it has been moved
'''),('''    cameUnder.current = came.current = { ...pointer.current! };
  }, [move.id, pointer]);
''','''    cameUnder.current = { ...pointer.current! };
    came.current = { ...pressedAt.current! };
  }, [move.label, pointer, pressedAt]);
''')])
s=open(T+'play.tsx').read()
a='''  const pointer = useRef({ x: 0, y: 0, touch: false });
'''
assert s.count(a)==1
s=s.replace(a,a+'''  const pressedAt = useRef({ x: -999, y: -999 });
''')
i=s.index('      pointer.current = { x: e.clientX, y: e.clientY, touch };\n')
b='      pointer.current = { x: e.clientX, y: e.clientY, touch };\n'
s=s[:i]+b+'      pressedAt.current = { x: e.clientX, y: e.clientY };\n'+s[i+len(b):]
import re
n=len(re.findall(r'(?<![\w.])pointer,', s)); print('ctx uses', n)
s=re.sub(r'(?<![\w.])pointer,', 'pointer, pressedAt,', s)
open(T+'play.tsx','w').write(s)
