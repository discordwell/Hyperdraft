D='$LEAD/looks/clankers/opus/scratch/'
def sub(f,pairs):
    t=open(D+f).read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:100]); t=t.replace(a,b)
    open(D+f,'w').write(t)
sub('room.js',[("yard:[[X(-30),650,188],[X(-10),508,150],[X(-96),598,150],[X(52),592,150],[X(70),470,120]]","yard:[[X(-36),656,188],[X(-22),500,150],[X(-168),588,150],[X(52),578,140],[X(-120),470,130]]")])
sub('play.js',[
 ("const aside=u=>!phone&&u.side=='me'&&attackOn()&&laneOf(u)===0&&M.units.some(q=>q.side=='me'&&q!==u&&laneOf(q)===2&&(q.block||held&&held.u===q))?","const aside=u=>!phone&&M&&u.side=='me'&&laneOf(u)===0&&M.units.some(q=>q.side=='me'&&q!==u&&laneOf(q)===2&&(q.block||q.go||held&&held.u===q&&(held.armed||held.target)))?"),
])
sub('main.js',[
 ("mine=attackOn()&&u.side=='me'","mine=u.side=='me'&&!blow"),
 ("u.tx=homeOf(u)[0]}\n","u.tx=u.go?L.mid+(phone?96:215):homeOf(u)[0]}\n"),
])
sub('hands.js',[
 ("const v=unitAt(Math.min(p.x,L.mid-(phone?30:80)),p.y,q=>q.side=='op'&&q.go),near=","const mid=q=>Math.abs(q.y-place(q).h*.45-p.y),v=M.units.filter(q=>q.side=='op'&&q.go).sort((a,b)=>mid(a)-mid(b))[0],near="),
])
