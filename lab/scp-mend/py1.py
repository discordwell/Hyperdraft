R='~/wt/scp/src/ai/scp/'
def edit(f,*pairs):
    s=open(R+f).read()
    for a,b in pairs:
        assert s.count(a)==1,(f,a,s.count(a)); s=s.replace(a,b)
    open(R+f,'w').write(s)
t=[float(x) for x in open('~/lab/scp-mend/cc/m1.par').read().split('\n')[1].split()]
n=dict(zip("money card risk point deny bank hand office unknown b0 bheat bnight bdoor bmoved bpool bias balarm bstop bnear".split(),t))
f=lambda k:f'{n[k]:.3g}'
edit('quick.py',
 ('''             unknown=1.94, b0=0.327, bheat=-0.0953, bnight=0.0549, bdoor=0.28, bmoved=-0.269, bpool=0.753, bias=0.452)''',
  f'''             unknown=1.94, b0={f('b0')}, bheat={f('bheat')}, bnight={f('bnight')}, bdoor={f('bdoor')}, bmoved={f('bmoved')}, bpool={f('bpool')}, bias=0.452,
             balarm={f('balarm')}, bstop={f('bstop')}, bnear={f('bnear')})'''),
 ('''    """The chance, to the thieves, that a monster lies in ``place``. One hot enough to be locked up would have been, if
    it lay there before the guards' last turn."""''',
  '''    """The chance, to the thieves, that a monster lies in ``place``. One hot enough to be locked up would have been, if
    it lay there before the guards' last turn. A closed alarm stops nobody and makes a lie burn more, so it is mostly a
    liar who has paid for it; and guards who lose by one more theft seldom leave a monster to be stolen."""'''),
 ('''    z = (p["b0"] +''','''    alarms = stops = 0
    for d in cell.doors:
        if d in s.shut:
            if s.cards[d].door == ALARM:
                alarms += 1
            else:
                stops += 1
    left = TARGET[THIEVES] - s.score[THIEVES]
    near = 1.0 if left <= 2 else .5 if left <= 4 else 0.0
    z = (p["b0"] +'''),
 ('''p["bpool"] * math.log(share / (1 - share)))
''','''p["bpool"] * math.log(share / (1 - share))
         + p["balarm"] * alarms + p["bstop"] * stops + p["bnear"] * near)
'''))
edit('bot.py',
 ('''Regular looks no further than the end of its own turn; Hard sees their answer too, and its own next turn.
''','''Hard sees their answer and its own next turn. Regular tries far fewer lines and sees less far: as guards to the end of
the thieves' answer, as thieves to the end of the break-in it is on.
'''),
 ('''    seconds: float = 3.0  # at the table no move takes longer
''','''    seconds: float = 3.0  # at the table no move takes longer
    care: float = 0.0  # what guards who try few lines think it worth to have a door before every card they have laid
'''))
