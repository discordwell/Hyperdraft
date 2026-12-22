D='$LEAD/looks/clankers/opus/scratch/'
def sub(f,pairs):
    t=open(D+f).read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:100]); t=t.replace(a,b)
    open(D+f,'w').write(t)
sub('room.js',[("[X(-150),0]]","[X(-126),0]]")])
sub('play.js',[
 ("const homeOf=u=>u.lane==null?","// a robot in the back row steps aside when a blocker comes to stand in front of it\nconst aside=u=>!phone&&u.side=='me'&&attackOn()&&laneOf(u)===0&&M.units.some(q=>q.side=='me'&&q!==u&&laneOf(q)===2&&(q.block||held&&held.u===q))?236*Math.min(1,W/1728):0\nconst homeOf=u=>u.lane==null?"),
 ("[[2,1,0][laneOf(u)]]","[[2,1,0][laneOf(u)]]") if False else ("[(u.side=='me'?L.me:L.op)[[2,1,0][u.lane]][0],","[(u.side=='me'?L.me:L.op)[[2,1,0][laneOf(u)]][0]+aside(u),"),
])
sub('main.js',[
 ("side:phone===!!i?1:-1,gone:v<=0","side:(phone||far)===!!i?1:-1,gone:v<=0"),
 ("x0=L.mid-(phone?60:372)","x0=L.mid-(phone?60:520)"),
 ("u.tx=L.me[[2,1,0][ln]][0]","u.tx=homeOf(u)[0]"),
 ("press(g,L.undo,undo.length>0,'undo')","press(g,L.undo,undo.length>0||!!(blow&&blow.show),'undo')"),
])
