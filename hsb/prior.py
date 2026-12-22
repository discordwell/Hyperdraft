import json
C=['Warrior','Warlock','Paladin','Druid','Rogue','Hunter','Shaman','Mage','Priest']
old='''. 55 58 44 68 58 50 72 44
45 . 49 63 47 31 62 41 71
42 51 . 46 49 37 63 44 67
56 37 54 . 46 60 61 53 36
32 53 51 54 . 57 37 49 67
42 69 63 40 43 . 40 45 44
50 38 37 39 63 60 . 39 62
28 59 56 47 51 55 61 . 27
56 29 33 64 33 56 38 73 .'''.split('\n')
P={}
for a,l in zip(C,old):
    for b,x in zip(C,l.split()):
        if a!=b: P[a,b]=float(x)
def add(a,b,d): P[a,b]+=d; P[b,a]-=d
for b,d in dict(Priest=16,Warrior=20,Druid=6,Hunter=5,Paladin=5,Shaman=7).items(): add('Mage',b,d)
for b,d in dict(Warlock=15,Paladin=10,Hunter=12,Mage=6,Warrior=7,Rogue=7,Shaman=9,Druid=2).items(): add('Priest',b,d)
for b,d in dict(Warrior=10,Mage=6,Priest=6,Druid=5).items(): add('Hunter',b,d)
add('Warlock','Hunter',22); add('Rogue','Warrior',10)
for b in ('Druid','Hunter','Mage','Paladin','Shaman','Warlock','Priest'): add('Rogue',b,3)
json.dump({f'{a}>{b}':P[a,b]/100 for a in C for b in C if a<b},open('/tmp/hsb/prior.json','w'))
