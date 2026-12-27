import sys, os, importlib.util
sys.path.insert(0,'.')
spec = importlib.util.spec_from_file_location('sc', os.path.expanduser('~/lab/mend2-clankers/twelve/scenes12.py')); M = importlib.util.module_from_spec(spec); spec.loader.exec_module(M)
from src.engine import clankers_core as C
def play(fn, a='mirth', b='bulwark'):
    s = C.new_game(1, a, b); fn(s, 0); s.phase='main'; s.log=[]
    return s
def show(s):
    for e in s.log: print(' ', {k:v for k,v in e.items()})
    s.log=[]
if __name__=='__main__':
    s = play(M.parade); print(C.moves(s)[:3])
    for m in [m for m in C.moves(s) if m[0]=='send']: C.do(s,m)
    s.log=[]
    print(s.phase, [m for m in C.moves(s)])
    C.do(s, [m for m in C.moves(s) if m[0] in('attack','go','sent','fight')][0]); print(s.phase); show(s)
    if s.phase=='block':
        C.do(s, [m for m in C.moves(s) if len(m)==1][0]); show(s)
    s = play(M.strip); C.do(s, [m for m in C.moves(s) if m[0]=='run'][0]); show(s)
