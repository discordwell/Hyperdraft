import re
D='$LEAD/looks/clankers/opus/scratch/'
def sub(f,pairs):
    t=open(D+f).read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:100]); t=t.replace(a,b)
    open(D+f,'w').write(t)
sub('room.js',[
 ("yard:[[X(-36),656,188],[X(-22),500,150],[X(-168),588,150],[X(52),578,140],[X(-120),470,130]]","yard:[[X(-36),658,184],[X(-4),494,146],[X(62),580,134],[X(-112),580,140],[X(-122),492,126]]"),
 ("{y:150+f*.635,h:122},{y:150+f*.955,h:148}","{y:150+f*.612,h:120},{y:150+f*.962,h:146}"),
])
t=open(D+'main.js').read()
i=t.index("  // it may not stand there: a chalk cross on the way"); j=t.index("  // numbers\n  const inIt"); t=t[:i]+t[j:]
a="  const o=L.opRow;if(!far){"; assert t.count(a)==1
t=t.replace(a,"""  // it may not stand there: a cross on the way
  if(held&&held.no){const v=held.no,x=v.x+place(v).w*.5+(phone?12:34),y=v.y-place(v).h*.36,s=phone?11:25;g.save();g.lineCap='round';for(const [c,w] of[['#1c1a22',.56],['#fff8e6',.32]]){g.strokeStyle=c;g.lineWidth=s*w;g.beginPath();g.moveTo(x-s,y-s);g.lineTo(x+s,y+s);g.moveTo(x+s,y-s);g.lineTo(x-s,y+s);g.stroke()}g.restore()}
"""+a)
open(D+'main.js','w').write(t)
