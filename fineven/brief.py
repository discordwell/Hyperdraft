import sys,re
# one line a turn: Capital, floor of the mover after nothing, moves
for l in open(sys.argv[1]):
    l=l.rstrip()
    if l.startswith('###') or l.startswith('WINNER'): print(l); continue
    if l.startswith('== t'): print(l.split(' tape')[0]); continue
    m=re.match(r"   (\w+): (-?\d+) cash (\d+) hand (.*)",l)
    if m: print('   ',m[1],m[2],'hand',m[4].count("'")//2, end=' '); continue
    if l.startswith('      '): print(re.sub(r' D0/\d','',l.strip()).replace(' 0/0',''),flush=True) if l.strip() else print(); continue
    print('        ',l.strip()) if not re.search(r'keep|send|borrow',l) else None
