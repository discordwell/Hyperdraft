exec(open('/tmp/ck/edit1.py').read().split("ed('room.js',")[0])
def sub(f,pairs):
    t=open(f).read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:90]); t=t.replace(a,b)
    open(f,'w').write(t)
sub('play.js',[
 ("const laneOf=u=>u.block?u.block.lane:held&&held.u===u&&held.target?held.target.lane:u.lane",
  "const laneOf=u=>u.block?u.block.lane:held&&held.u===u&&held.target?held.target.lane:u.stand??u.lane\n// who blocks takes that lane; whoever stood there steps into the lane that came free\nfunction stands(){const mine=M.units.filter(u=>u.side=='me'&&u.lane!=null);for(const u of mine)u.stand=null;if(M.seat!='op'||phase!='attack')return;const busy=u=>u.block||held&&held.u===u&&held.target,took=new Set(mine.filter(busy).map(laneOf)),rest=mine.filter(u=>!busy(u)),free=[2,1,0].filter(l=>!took.has(l)&&!rest.some(u=>u.lane===l));for(const u of rest)if(took.has(u.lane))u.stand=free.shift()??u.lane}\nlet DT=.016\n// the same easing at any frame rate\nconst ease=k=>1-(1-k)**(DT*60)"),
 ("mix(it.cx??b.x,b.x,.24);it.cy=mix(it.cy??b.y,b.y,.24)","mix(it.cx??b.x,b.x,ease(.24));it.cy=mix(it.cy??b.y,b.y,ease(.24))"),
 ("held?1:0,.22)","held?1:0,ease(.22))"),
])
t=open('main.js').read()
i=t.index("let DT=.016\n"); t=t[:i]+t[i+len("let DT=.016\n"):]
i=t.index("function step(t){"); j=t.index("function draw(t){"); s=t[i:j]
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:90]); s=s.replace(a,b)
r("function step(t){DT=clamp(t-now,.001,.033);now=t\n","// a slow frame is played in several short steps, so the clock is the wall's clock\nfunction step(t){const d=clamp(t-now,.001,.25),n=Math.ceil(d/.02);now=t;for(let i=0;i<n;i++){DT=d/n;tick(t)}DT=d}\nfunction tick(t){stands()\n")
r("L.mid-(phone?60:250)","L.mid-(phase=='attack'?(phone?92:128):phone?60:250)")
r("shake*=.86","shake*=.86**(DT*60)")
r("?1.15:0,.12)","?1.15:0,ease(.12))"); r("?.3:0,.12)","?.3:0,ease(.12))"); r("?1:0,.2)","?1:0,ease(.2))")
a=s.index("  for(const u of M.units){const ln=laneOf(u)"); b=s.index("    if(u.tx!=null&&!u.run)u.x=")
s=s[:a]+"""  for(const u of M.units){const ln=laneOf(u);if(ln!=null){const l=L.lanes[ln],mine=attackOn()&&u.side=='me';u.hs=mix(u.hs||l.h,l.h,ease(.2));if(mine)u.y=mix(u.y,l.y,ease(.24))
      if(mine&&!u.block&&!(held&&held.u===u))u.tx=L.me[[2,1,0][ln]][0]}
"""+s[b:]
r("u.x=mix(u.x,u.tx,.16)","u.x=mix(u.x,u.tx,ease(.16))"); r("mix(cam[k],to[k],.16)","mix(cam[k],to[k],ease(.16))")
r("if(blow)runBlow(DT)","if(blow){runBlow(DT);if(blow&&blow.auto&&blow.t>3.4)afterBlow()}")
t=t[:i]+s+t[j:]
def q(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:90]); t=t.replace(a,b)
q("needle=mix(needle,after,.14)","needle=mix(needle,after,ease(.14))")
q("x0=L.mid-(phone?74:372),dx=(phone?0:0)+66*k","x0=L.mid-(phone?60:372),dx=(phone?59:66)*k")
q("L.lanes[laneOf(u)].y-(phone?74:168)}}","L.lanes[laneOf(u)].y-(phone?74:168)}};if(!hold&&my<0||!hold&&undo.length)blow.auto=true") if False else None
open('main.js','w').write(t)
t=open('hands.js').read()
def h(a,b,n=1):
    global t
    assert t.count(a)==n,(t.count(a),a[:90]); t=t.replace(a,b)
h("function endTurn(){if(blow){if(blow.t>2){afterBlow();phase=''}return}","function endTurn(){if(blow){if(blow.t>1.1)afterBlow();return}")
h("if(blow){if(blow.t>2)afterBlow();return}","if(blow){if(blow.t>1.1)afterBlow();return}")
h("if(b)strike(b,b.block,false);","if(b){strike(b,b.block,false);blow.auto=true}")
h("save();strike(a,v,false);return}","save();strike(a,v,false);blow.auto=true;return}")
h("q.lane=2;q.h=null}settle(M);","q.lane=2;q.h=q.hs=q.stand=null}settle(M);")
h("const f=U('Ironclad Foreman');f.x=f.tx=f.x+(phone?40:170);","const f=U('Ironclad Foreman');f.y=L.lanes[1].y;f.hs=L.lanes[1].h;f.x=f.tx=L.me[1][0];")
for a in [".3);return}","k?.2:.3);if(m)","gw,.3);h.r","gx,.2);h.hy","16:44),.3)}}"]:
    k=t.count(a); assert k==1,(a,k)
h(",-.09,.09),.3);return}",",-.09,.09),ease(.3));return}")
h("mix(h.snap,k,k?.2:.3)","mix(h.snap,k,ease(k?.2:.3))"); h("mix(h.w,gw,.3)","mix(h.w,gw,ease(.3))"); h("mix(h.hx,gx,.2)","mix(h.hx,gx,ease(.2))"); h("(phone?16:44),.3)","(phone?16:44),ease(.3))")
open('hands.js','w').write(t)
