D='$LEAD/looks/clankers/opus/scratch/'
def sub(f,pairs):
    t=open(D+f).read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:100]); t=t.replace(a,b)
    open(D+f,'w').write(t)
sub('main.js',[
 ("mine=attackOn()&&u.side=='me'","mine=u.side=='me'&&!blow"),
 ("if(mine&&!u.block&&!(held&&held.u===u))u.tx=homeOf(u)[0]}\n","if(mine&&!u.block&&!(held&&held.u===u))u.tx=u.go?L.mid+(phone?96:215)*(phone?1:Math.min(1,W/1728)):homeOf(u)[0]}\n"),
 ("if(!phone||phase!='weld')tags(g,t)","if(!far&&(!phone||phase!='weld'))tags(g,t)"),
 ("if(M.gone!=null||held&&held.it&&held.it.yard){","if(!far&&(M.gone!=null||held&&held.it&&held.it.yard)){"),
])
sub('hands.js',[
 ("const v=unitAt(Math.min(p.x,L.mid-(phone?30:80)),p.y,q=>q.side=='op'&&q.go),near=","const off=q=>Math.abs(q.y-place(q).h*.45-p.y),v=M.units.filter(q=>q.side=='op'&&q.go).sort((a,b)=>off(a)-off(b))[0],near="),
])
t=open(D+'play.js').read()
a="const h=L.hand,k=(h.x1-h.x0)/n;return{x:h.x0+k*(i+.5),"
assert t.count(a)==1
t=t.replace(a,"const h=L.hand,k=Math.min((h.x1-h.x0)/n,phone?112:286);return{x:(h.x0+h.x1)/2+k*(i+.5-n/2),"); open(D+'play.js','w').write(t)
