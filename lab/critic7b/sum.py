import re,sys
for l in open(sys.argv[1]):
    l=l.rstrip('\n')
    if l.startswith('['): print(l); continue
    if l.startswith('LOG') or l.startswith('OVER') or l.startswith('('): print('   ',l[:700]); continue
    if not l.startswith(('PROMISE',' is')) and not l.startswith('AFTER'): 
        if '->' in l: print(l[:int(sys.argv[2]) if len(sys.argv)>2 else 300])
        continue
    keep=[p for p in l.split(' ; ') if not re.search(r'mx-pip|mx-blank|mx-landcard|mx-small|mx-name|mx-who|ty-name|ty-called|: /@|pk-scan|t-strip-decks|t-button|t-pile|dr-name',p)]
    print('   ',' ; '.join(keep)[:420])
