from core import *
A=Atk
def family(n,c1,c2,h):
    s=f'{n}0'; add(Form(s,1,4,(A(2,1),),colour=c1,haunt=h))
    add(Form(f'{n}A',2,7,(A(3,1),A(6,2)),colour=c1,needs=((c1,2),),frm=(s,),haunt=h))
    add(Form(f'{n}B',2,8,(A(5,2,heal=1),),colour=c2,needs=((c2,2),),frm=(s,),haunt=h,armor=1))
    add(Form(f'{n}C',2,7,(A(3,1,draw=1),A(4,2,bench=3)),colour=c1,needs=((c1,1),(c2,1)),frm=(s,),haunt=h))
    add(Form(f'{n}VA',3,12,(A(8,3),A(12,4,recoil=2)),colour=c1,needs=((c1,3),(c2,1)),frm=(f'{n}A',f'{n}C'),haunt=h))
    add(Form(f'{n}VB',3,13,(A(7,3,heal=2),A(8,4,bench=3)),colour=c2,needs=((c2,3),(c1,1)),frm=(f'{n}B',f'{n}C'),haunt=h,armor=1))
fams=[('dra','E','R','atk'),('imp','E','M','atk'),('spr','L','S','hp'),('mos','L','M','hp'),('kit','S','R','arm'),('bat','M','R','swift'),('chi','E','S','atk'),('bru','E','L','hp'),('gho','M','S','arm'),('fis','R','L','swift')]
for f in fams: family(*f)
for k,v in list(CARDS.items()):
    if isinstance(v,Form):
        for f in v.frm: FORMS_FROM[f]=FORMS_FROM.get(f,())+(k,)
for i,c in enumerate('ERLSM'):
    add(Work('heal'+c,c,'heal',3)); add(Work('pull'+c,c,'pull')); add(Work('draw'+c,c,'draw',2)); add(Work('feast'+c,c,'feast')); add(Work('swap'+c,c,'swap'))
    add(Work('shrink'+c,c,'shrink')); add(Work('rise'+c,c,'rise'))
def deck(c1,c2,f):
    d=[]
    for x in f: d+=[x+'0']*4
    for w,n in (('heal',2),('pull',1),('draw',2),('feast',2),('swap',1),('shrink',1),('rise',1),('heal',0)):
        d+=[w+c1]*n+[w+c2]*n
    return d
DECKS={'ER':deck('E','R',('dra','dra','imp')),'LS':deck('L','S',('spr','spr','mos')),'SM':deck('S','M',('gho','gho','kit')),'RL':deck('R','L',('fis','fis','bat')),'EL':deck('E','L',('bru','bru','chi'))}
