D='$LEAD/looks/clankers/opus/scratch/'
def sub(f,pairs):
    t=open(D+f).read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:100]); t=t.replace(a,b)
    open(D+f,'w').write(t)
sub('room.js',[
 ("lanes:[{y:150+f*.315,h:112},{y:150+f*.635,h:132},{y:150+f*.955,h:158}]","lanes:[{y:150+f*.315,h:104},{y:150+f*.635,h:122},{y:150+f*.955,h:148}]"),
 ("hand:{x0:27,x1:376,y:b+66,","hand:{x0:27,x1:376,y:b+59,"),
 ("yard:[[X(-30),676,196],[X(-14),512,138],","yard:[[X(-30),650,188],[X(-10),508,150],"),
])
sub('machines.js',[
 ("'Magenta Buzzer':{k:.84,face:-1,w:[{x:.47,y:.02,s:.90}]","'Magenta Buzzer':{k:.84,face:-1,w:[{x:.47,y:.03,s:.80}]"),
 ("let q=x-(a&&b?r*1.12:0);if(a){blade(g,q,y,r,a,{off:o.off});q+=r*2.24}","let q=x-(a&&b?r*1.2:0);if(a){blade(g,q,y,r,a,{off:o.off});q+=r*2.4}"),
])
sub('play.js',[
 ("(phone?204:L.mid+430*Math.min(1,W/1728)):(phone?186:L.mid-430*Math.min(1,W/1728)),phone?196:326]","(phone?204:L.mid+430*Math.min(1,W/1728)):(phone?196:L.mid-342*Math.min(1,W/1728)),phone?182:308]"),
 ("[130,415,205])[v.lane]","[130,492,250])[v.lane]"),
 ("[70,470,104])[v.lane]","[70,470,72])[v.lane]"),
 ("y:h.y+(phone?(i%2?26:-26):(i%2?7:-5)),w:Math.min(h.w*(n<5?1.22:1),phone?200:k)","y:h.y+(phone?(i%2?1:-1)*(n<5?14:24):(i%2?7:-5)),w:Math.min(h.w*(n<5&&!phone?1.22:1),phone?200:k)"),
 ("'Joybuzzer':-.5,","'Joybuzzer':.78,"),
 ("duo(g,x+w*.1,y+it.h*.16,q,a,b);dial(g,x-w*.40,y-it.h*.30,R,1,{off:!can})","if(phase!='attack'&&!blow){duo(g,x+w*.1,y+(phone?4:10),q,a,b);dial(g,x-w*.44,y-(phone?14:30),R,1,{off:!can})}"),
 ("SHARD.forEach(({p,to:[dx,dy,r]},i)=>{const s=f?-1:1,","SHARD.forEach(({p},i)=>{const s=f?-1:1,[dx,dy,r]=SHARD[f===way>0?[1,0,3,2][i]:i].to,"),
 ("for(let i=0;i<13;i++){const a=i/13*TAU+R()*.22,l=(560+R()*620)*u;wedge(","const gap=to==null?9:Math.atan2(L.coreNut[to].y-y,L.coreNut[to].x-x);for(let i=0;i<13;i++){const a=i/13*TAU+R()*.22,l=(560+R()*620)*u;if(Math.abs(Math.atan2(Math.sin(a-gap),Math.cos(a-gap)))>.42)wedge("),
])
sub('main.js',[
 ("me:[[.06,-.44,.30],[.62,-.62,.9]]","me:[[.13,-.62,.62],[.62,-.62,.9]]"),
 ("phone?clamp(x,24,W-24):x","phone?clamp(x,34,W-34):x"),
 ("side:i?1:-1,gone:v<=0","side:phone===!!i?1:-1,gone:v<=0"),
 ("const by=bench*(phone?16:26)","const by=bench*(phone?8:10)"),
 ("if(!(held&&held.it===it)){g.save();if(far)g.globalAlpha=.5;yardItem(g,it,t);g.restore()}","if(!(held&&held.it===it)&&far<1){g.save();g.globalAlpha=1-far;yardItem(g,it,t);g.restore()}"),
])
sub('hands.js',[("held.px=q.x;held.py=q.y;held.hx","held.px=q.x;held.py=q.y+(phone?46:0);held.hx")])
