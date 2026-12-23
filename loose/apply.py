import json,re,sys
K=json.load(open(sys.argv[1]))['decks']
p='src/cards/yugioh/core_decks.py'; s=open(p).read()
AFTER={("Goat Control","Blade Knight"):"D.D. Warrior Lady",("Goat Control","Cannon Soldier"):"Blade Knight",("Dragons","Nobleman of Crossout"):"Heavy Storm",("Warriors","Sakuretsu Armor"):"Mirror Force",("Burn","Sakuretsu Armor"):"Mirror Force",("Burn","Book of Moon"):"Mystical Space Typhoon"}
for deck,x in K.items():
    i=s.index(f'"{deck}"'); j=s.index('"""',s.index('"""',i)+3); body=s[i:j]; have={m[2]:int(m[1]) for m in re.finditer(r'^        (\d) (.+)$',body,re.M)}
    for c,n in sorted(x.items()):
        if c in have: body=re.sub(rf'^        {have[c]} {re.escape(c)}\n', f'        {have[c]+n} {c}\n' if have[c]+n else '', body, flags=re.M)
        else: body,k=re.subn(rf'^(        \d {re.escape(AFTER[deck,c])}\n)', lambda m: m[1]+f'        {n} {c}\n', body, flags=re.M); assert k==1
    s=s[:i]+body+s[j:]
open(p,'w').write(s)
