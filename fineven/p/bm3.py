B3 = C.CARDS['Bear Market']; B3.aura = lambda f, me, p: (-3, 0) if p.seat != me.seat and not p.debt else (0, 0)
