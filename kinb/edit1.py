import re
p='src/ai/kindling/judge.py'; s=open(p).read()
s=s.replace('''    v += (1.0 if n == me else -1.0) * (_blow(st, 1 - n, first, 0.8) - _blow(st, n, then, 0.35))
    return v


def _blow(st: State, side: int, n: int, sure: float) -> float:
    """What a blow of ``n`` to this side's front would be worth to the other."""
    s = st.sides[side]
    b = s.front
''','''    v += (1.0 if n == me else -1.0) * (blow(st, 1 - n, st.sides[1 - n].front, first, 0.8) - blow(st, n, st.sides[n].front, then, 0.35))
    return v


def blow(st: State, side: int, b: Optional[Being], n: int, sure: float) -> float:
    """What a blow of ``n`` to ``b``, were it this side's front, would be worth to the other."""
    s = st.sides[side]
''').replace('from src.engine import','from typing import Optional\n\nfrom src.engine import',1)
open(p,'w').write(s)
