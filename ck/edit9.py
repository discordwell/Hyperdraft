import re
D='$LEAD/looks/clankers/opus/scratch/'
def sub(f,pairs):
    t=open(D+f).read()
    for a,b in pairs:
        assert t.count(a)==1,(f,t.count(a),a[:100]); t=t.replace(a,b)
    open(D+f,'w').write(t)
# ── room: where the yard is, and what no longer exists
sub('room.js',[
 ("undo:{x:262,y:H-51,r:24}","yard:[[190,398,76],[192,474,60],[196,334,56],[150,440,54],[234,440,54]],undo:{x:262,y:H-51,r:24}"),
 ("scrap:{x:88,y:H-38,r:16},crate:{x:128,y:H-38},heap:{x:168,y:H-38},","crate:{x:90,y:H-38},"),
 ("opRow:{x:90,y:172,dx:25,r:10.5}","opRow:{x:90,y:172,dx:25,r:10.5},"[:-1]),
 ("scrap:{x:X(488),y:877,r:19},crate:{x:X(537),y:877},heap:{x:X(586),y:877},","crate:{x:X(537),y:877},yard:[[X(-30),676,196],[X(-14),512,138],[X(-96),598,150],[X(52),592,150],[X(70),470,120]],"),
])
# ── machines: where things bolt on, and which way each painting looks
t=open(D+'machines.js').read()
i=t.index("// where things bolt on"); j=t.index("const cache=new Map()")
t=t[:i]+"""// where things bolt on, in the painting's own directions (0..1 of the cut); r tilts the nose up when it points left
const BODY={
 'Ironclad Foreman':{k:1,face:-1,w:[{x:.63,y:.235,s:.80}],a:[{x:.145,y:.515,s:.235}]},
 'Smelter Frame':{k:.93,face:-1,w:[{x:.40,y:.045,s:.70},{x:.70,y:.20,s:.55},{x:.3,y:.3,s:.5}],a:[{x:.60,y:.40,s:.22},{x:.2,y:.4,s:.2}]},
 'Salvager-7':{k:.80,face:-1,w:[{x:.52,y:.03,s:.80},{x:.40,y:.30,s:.6}],a:[{x:.50,y:.40,s:.2},{x:.2,y:.4,s:.2}]},
 'Tungsten Walker':{k:1.04,face:-1,w:[{x:.5,y:.02,s:.75},{x:.7,y:.2,s:.6},{x:.3,y:.25,s:.5}],a:[{x:.62,y:.3,s:.2}]},
 'Hum-Swarm Alpha':{k:.80,face:-1,w:[{x:.50,y:.02,s:.66},{x:.86,y:.33,s:.74}],a:[{x:.62,y:.5,s:.2}]},
 'Magenta Buzzer':{k:.84,face:-1,w:[{x:.47,y:.02,s:.90}],a:[{x:.6,y:.4,s:.2}]},
 'Crowd Marcher':{k:.96,face:-1,w:[{x:.55,y:.04,s:.8}],a:[{x:.6,y:.3,s:.2}]},
 'Sparkbot':{k:.72,face:-1,w:[{x:.5,y:.05,s:.7}],a:[{x:.5,y:.4,s:.2}]}}
// right: the painting looks right. r: how far to turn it so that it aims level. s: its size against the others
const HANG={'Modular Railgun':{right:1,r:.33},'Forge-Cannon':{right:1,r:.30,s:1.12},'Tickle-Saw':{right:1,r:-.22},'BUZZSAW MK-III':{r:.10},'Buzzsaw Arm':{r:.05},'Anvil Drone':{r:.06},'Joybuzzer':{r:.62,s:.72},'Scout Drone':{r:.30}}
"""+t[j:]
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a[:100]); t=t.replace(a,b)
i=t.index("function mountAt("); j=t.index("function machine(")
t=t[:i]+"""const freeMount=(u,card)=>{const k=CARDS[card].kind=='weapon',n=(k?BODY[u.card].w:BODY[u.card].a).length,taken=u.parts.filter(p=>(CARDS[p.card].kind=='weapon')==k).map(p=>p.at);for(let i=0;i<n;i++)if(!taken.includes(i))return i;return 0}
function mountAt(u,card,i){const b=BODY[u.card],q=HANG[card]||{},m=(CARDS[card].kind=='weapon'?b.w:b.a)[i]||b.w[0],{w,h,flip}=place(u),mine=u.side=='me';return{x:u.x+(flip?-1:1)*(m.x-.5)*w,y:u.y+(m.y-1)*h,w:m.s*w*(q.s||1),r:(mine?1:-1)*((m.r||0)+(q.r||0)),f:!!q.right===mine}}
"""+t[j:]
r("const parts=u.parts.map((p,i)=>({p,m:mountAt({...u,y},CARDS[p.card].kind,p.at)}))","const n=u.parts.length-(o.off||0),parts=u.parts.slice(0,n).map((p,i)=>({p,m:mountAt({...u,y},p.card,p.at),lost:i>=n-(o.lost||0)}))")
r("for(const {p,m} of parts){put(","for(const {p,m,lost} of parts){if(lost)for(const [a,c] of[[-1,0],[1,0],[0,-1],[0,1],[.7,.7],[-.7,-.7]])put(g,p.card,m.x+a*(phone?1.6:3.4),m.y+breath+c*(phone?1.6:3.4),m.w,{chalk:.92,f:m.f,r:m.r});put(")
r("if(u.tired){g.save();g.globalAlpha=.3;put(g,u.card,x,y-h/2,w,{shade:1,f:flip});g.restore()}","if(u.tired){g.save();g.globalAlpha=.34;put(g,u.card,x,y-h/2,w,{shade:1,f:flip});for(const {p,m} of parts)put(g,p.card,m.x,m.y,m.w,{shade:1,f:m.f,r:m.r});g.restore()}")
i=t.index("const BON=n=>"); j=t.index("// ── chains and the crane")
t=t[:i]+"""const BON=n=>[CARDS[n].p||0,CARDS[n].b||0]
// a part's own two numbers, small, on the part itself
function duo(g,x,y,r,a,b,o={}){let q=x-(a&&b?r*1.12:0);if(a){blade(g,q,y,r,a,{off:o.off});q+=r*2.24}if(b||o.gone)nut(g,q,y,r,b,{gone:o.gone})}
function partTags(g,u,o={}){const r=phone?8.6:14.5,n=u.parts.length-(o.off||0);u.parts.slice(0,n).forEach((p,i)=>{const m=mountAt(u,p.card,p.at),c=CARDS[p.card];duo(g,m.x,m.y+(c.kind=='weapon'?-m.w*.02:0),r,(c.p||0)+(p.plus||0),layer(p),{gone:i>=n-(o.lost||0)})})}
"""+t[j:]
open(D+'machines.js','w').write(t)
