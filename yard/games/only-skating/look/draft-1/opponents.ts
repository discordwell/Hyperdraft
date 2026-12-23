import {Node,V,group,rot,box,oval,cyl,rod,wire,ring,plate,form,iron,steel,coal,brass,canvas,bone,black,light,D,tau} from './iron'
const dark='m252831',pale='m858784',rust='m655649',moss='s485e33',hide='s442b38',plum='v1e151f'
const signs=[-1,1]
export const uniforms:Record<string,string>={
  unbending:dark,attendant:'#292930',alabaster:'#13101a',velvet:plum,bailiff:'#19121e',greedyguts:moss,wheels:'#546354'
}
export function tear(p:Node,pts:V[],r=.009){
  for(let i=1;i<pts.length;i++){
    const a=pts[i-1],b=pts[i]
    rod(p,'!995aff',a,b,r)
    rod(p,'!d4aaff',[a[0],a[1],a[2]+r*.39],[b[0],b[1],b[2]+r*.39],r*.72)
    rod(p,'!07050b',[a[0],a[1],a[2]+r*.98],[b[0],b[1],b[2]+r*.98],r*.48)
  }
}
function fasteners(p:Node,y:number,z:number,s:number,r=.012){
  for(const k of signs)oval(p,brass,k*s,y,z,r)
}
function skull(p:Node,lord:boolean){
  const patina='m413e37',jaw='m292825'
  p.scale.set(.78,.86,.83)
  form(p,patina,[[.047,.051,.063,.041],[.085,.081,.068,.039],[.111,.112,.076,.019],[.144,.103,.077,.016],[.172,.116,.105],[.231,.105,.099,-.014],[.271,.068,.088,-.024],[.278,.043,.051,-.016]],12,.72)
  form(p,jaw,[[-.023,.037,.041,.086],[.001,.061,.05,.081],[.036,.056,.044,.082]],10,.48)
  for(const s of signs){
    // The dark recess continues under the overhanging brow. No shiny
    // bevel or wire loops around the socket.
    const a=rot(group(p,s*.055,.134,.107),0,19*s,7*s)
    plate(a,'!040911',[[-.049*s,.009],[.047*s,.025],[.046*s,-.004],[.014*s,-.038],[-.033*s,-.023]],.008,.019,0)
    oval(a,light,-.009*s,-.002,.019,.0048,.0042,.0028)
    plate(a,'!23282b',[[-.054*s,.009],[.052*s,.026],[.043*s,.043],[-.044*s,.024]],.016,.026,0)
    plate(a,'!343734',[[.047*s,-.008],[.018*s,-.039],[.003*s,-.052],[.047*s,-.032]],.011,.019,0)
    rod(p,jaw,[s*.096,.105,-.022],[s*.052,.002,.101],.022,.016,6)
    rod(p,brass,[s*.077,.085,-.013],[s*.112,.085,-.013],.019)
    rod(p,'!262628',[s*.04,.099,.115],[s*.054,.061,.114],.008)
  }
  plate(p,'!090d10',[[-.022,.078],[0,.127],[.022,.078]],.119,.008)
  box(p,black,0,.044,.119,.102,.036,.019)
  for(let j=-3;j<=3;j++)for(const y of [.031,.058])box(p,patina,.014*j,y,.131-j*j*.00059,.011,.021,.01)
  if(lord){
    ring(p,'mbeab78',.056,.137,.143,.052,.004)
    rod(p,light,[.053,.174,.149],[.089,.147,.149],.003)
    oval(p,light,.083,.171,.148,.006)
    wire(p,brass,[[.106,.129,.142],[.177,-.114,.188],[.163,-.299,.138],[.084,-.272,.097]],.004)
  }
}
function monster(p:Node,devil:boolean){
  if(devil){
    form(p,hide,[[0,.025,.051,.072],[.086,.099,.098,.044],[.17,.14,.131],[.247,.11,.124],[.309,.034]],10,.74)
    for(const s of signs){
      const path:V[]=[[.088*s,.19,0],[.244*s,.207,-.055],[.345*s,.343,-.151],[.316*s,.491,-.19],[.221*s,.578,-.071]]
      for(let i=0;i<4;i++){
        const r=[.094,.083,.062,.033,.001]
        rod(p,'m332c29',path[i],path[i+1],r[i],r[i+1],10)
        if(i!==3)oval(p,dark,...path[i+1],r[i+1]*1.063)
      }
      rot(oval(p,'!ddbbff',s*.064,.124,.125,.046,.007,.011),0,s*16,s*31)
      rot(box(p,dark,s*.067,.162,.106,.158,.062,.073,.016),0,s*23,s*32)
      tear(p,[[s*.085,.239,.13],[s*.036,.153,.179],[s*.067,.087,.147],[s*.027,.017,.14]],.011)
    }
    plate(p,black,[[-.065,.071],[.06,.069],[.016,-.013]],.138,.011)
    return
  }
  p.scale.set(.99,.84,1.04)
  form(p,moss,[[.014,.132,.117,.069],[.101,.175,.14,.032],[.18,.183,.151,.016],[.244,.147,.154,-.01],[.286,.103,.112,-.02],[.296,.044]],14,.75)
  for(const s of signs){
    rod(p,moss,[s*.131,.155,.013],[s*.213,.184,-.081],.064,.007)
    const socket=rot(group(p,s*.082,.183,.151),0,s*19,s*16)
    oval(socket,'#241b17',0,0,0,.057,.03,.014)
    oval(socket,'#c4b892',0,.001,.012,.013,.006,.005)
    oval(socket,black,0,.001,.017,.007,.009,.004)
    form(socket,'s46582b',[[.009,.067,.032,.013],[.048,.078,.05,.007],[.093,.066,.036,-.022]],8,.58)
    for(let j=0;j<3;j++)rod(socket,'s313c24',[.004+j*.018,.074,.037],[.026+j*.018,.022,.049],.005,.001)
    oval(p,'#364b24',s*.124,.126,.121,.061,.046,.047)
  }
  box(p,'#493526',0,.073,.158,.293,.089,.108,.022)
  box(p,moss,0,.139,.18,.106,.065,.082,.022)
  for(const s of signs)oval(p,black,.028*s,.134,.22,.01,.006,.004)
  form(p,'s485d34',[[-.046,.113,.086,.132],[-.022,.151,.109,.121],[.026,.167,.114,.115],[.061,.161,.116,.114]],16,.55)
  for(let i=-4;i<=4;i++)rot(box(p,'#b8ac8b',i*.031,.061,.226-i*i*.0014,.026,.034+Math.abs(i)*.005,.034,.005),-11,8*i,i*4)
  for(const x of [-.074,-.048,.091])rod(p,'s343e26',[x,.028,.234],[x-.03,-.019,.222],.008,.001)
}
function giant(p:Node,head:Node){
  // The helmet is a single smooth casting dropped down into a forged gorget.
  const bell=group(head,0,-.026,.024)
  form(bell,'m363939',[[0,.215],[.013,.216],[.021,.194],[.042,.167],[.076,.141],[.121,.128],[.215,.115],[.258,.097],[.278,.063],[.284,.001]],32,1)
  cyl(bell,'m777973',0,.012,0,.218,.01,.218,32)
  form(p,dark,[[-.039,.273,.194],[.244,.279,.2],[.476,.355,.22],[.558,.302,.186]],8,.48)
  for(const s of signs){
    const t=rot(group(p),0,12*s)
    for(let j=0;j<3;j++){
      const y=.09+j*.144,w=.285+j*.038
      plate(t,j===2?'m3e4245':dark,[[0,y-.081],[w*s,y+.012],[(w-.029)*s,y+.19],[.08*s,y+.113]],.179,.115,.013)
      rod(t,iron,[.086*s,y-.046,.251],[s*w,y+.018,.249],.011)
      oval(t,brass,s*(w-.047),y+.035,.247,.012)
    }
  }
  form(p,iron,[[.412,.296,.198],[.531,.268,.228],[.583,.251,.219]],8,.55)
  form(p,dark,[[.523,.28,.237],[.571,.288,.252],[.63,.235,.21]],10,.63)
  plate(p,'#b5afa0',[[-.122,.441],[-.135,-.162],[-.121,-.617],[-.096,-.602],[-.076,-.65],[-.041,-.626],[.016,-.655],[.046,-.594],[.054,-.631],[.121,-.607],[.128,.448]],.267,.02)
  for(const s of signs)rod(p,canvas,[s*.096,-.61,.279],[s*.111,.4,.279],.006)
  for(let i=0;i<9;i++){
    const x=i*.026-.1
    rod(p,'#554e43',[x,-.61,.279],[x+.01,-.562+(i%4)*.052,.278],.012,.001)
  }
  for(let i=0;i<23;i++){
    const a=tau*i/23
    rot(ring(p,pale,.336*Math.sin(a),.101-.067*Math.cos(a),.318*Math.cos(a),.037,.011,10),i%2?57:0,a/D,0).scale.x=1.31
  }
}
export function specialBody(id:string,p:Node,head:Node,root:Node,hip:V){
  const lord=id==='alabaster',devil=id==='bailiff',brute=id==='greedyguts',golem=id==='unbending'
  const m=uniforms[id]
  if(golem)giant(p,head)
  else if(brute||devil){
    monster(head,devil)
    if(brute){
      head.position.z+=.203;head.position.y-=.065
      form(p,moss,[[-.085,.231,.193],[.105,.344,.279],[.325,.44,.286],[.493,.45,.267],[.602,.302,.246],[.679,.225,.193]])
      form(p,leatherColor,[[0,.32,.276],[.112,.368,.291]])
      plate(p,'#8a826f',[[-.21,.511],[-.263,.107],[-.165,.064],[.154,.044],[.236,.091],[.183,.511],[0,.428]],.305,.016)
      for(const k of signs){
        rod(p,canvas,[k*.172,.481,.312],[k*.216,.622,.113],.023)
        fasteners(p,.113,.324,.196)
      }
      for(let i=0;i<22;i++){
        const x=.159*Math.sin(i*2.6),y=.099+.28*(.5+.5*Math.cos(i*3.97))
        oval(p,i%2?'#534a39':'#655845',x,y,.315,.004+.007*(i%3),.011+.016*(i%4),.001)
      }
      for(const s of signs)for(let i=0;i<3;i++)rod(p,'s303d24',[s*(.28+.029*i),.339,.232],[s*(.336+.029*i),.419,.206],.009,.002)
    }
    if(devil){
      form(p,hide,[[.063,.193,.145],[.313,.302,.172],[.529,.34,.211,-.037],[.684,.201,.156,-.046],[.723,.052,.116]])
      head.position.z+=.17;head.position.y-=.087
      // The tail follows the pelvis. A recoil pitches the shoulders, but the
      // far curl stays above the floor even when the hips are near the ground.
      const curl=group(root,hip[0],0,hip[2])
      const tail:V[]=[[0,hip[1]+.023,-.114],[.401,hip[1]*.39,-.235],[.788,.219,-.107],[.932,.476,-.054],[.907,.665,.109]]
      wire(curl,hide,tail,.046)
      rod(curl,dark,tail[4],[.824,.821,.203],.061,0)
      tear(curl,[[.802,.254,-.062],[.942,.492,.005],[.908,.652,.151]],.011)
    }
  }else if(id!=='velvet'){
    skull(head,lord)
  }
  if(brute||golem)return
  const width=devil?.292:lord?.173:.205
  form(p,m,[[-.067,.176,.132],[.089,.157,.129],[.179,.137,.104],[.414,width,.134],[.516,width+.014,.114],[.55,.123,.11]],16,.69)
  if(lord||id==='attendant'){
    // A stand collar joins the lapels to the shoulder seam.
    form(p,m,[[.431,width*1.024,.127],[.494,width+.038,.116],[.538,width+.029,.104],[.558,width-.029,.093]],12,.69)
  }
  const seated=id==='velvet'&&hip[2]!==0
  const hem=Math.max(.02,hip[1]-(seated?.285:devil?.54:.72))
  form(root,m,[[hem,.284,.117,-.177],[hip[1]-.18,.203,.12,-.071],[hip[1]+.08,.158,.121]],20,.88,.13).position.x=hip[0]
  for(const s of signs){
    if(seated)continue
    const panel=group(root,hip[0],hip[1],id==='velvet'?.244:.188)
    const flare=devil?.259:lord?.246:.307
    plate(panel,m,[[s*.008,.066],[s*.159,.061],[s*flare,hem-hip[1]+.04],[s*(devil?.158:.206),hem-hip[1]],[s*.094,-.394]],.012,.044)
    rod(panel,id==='velvet'?'v39212d':coal,[s*.01,.046,.038],[s*(devil?.158:.206),hem-hip[1],.038],.008)
  }
  plate(p,devil?hide:lord?bone:id==='velvet'?'#bca095':iron,[[-.124,.536],[0,.176],[.124,.536]],.139,.017)
  for(const s of signs){
    const lapel=id==='velvet'?'v321d2b':devil?'#322233':iron
    plate(p,lapel,[[.09*s,.514],[.137*s,.623],[width*s,.434],[.129*s,.417],[.186*s,.388],[0,.159]],.154,.019)
    for(let j=0;j<5;j++)oval(p,brass,s*.074,.241-j*.059,.132,.012)
  }
  if(devil)tear(p,[[-.045,.522,.162],[.021,.451,.162],[-.027,.413,.164],[.015,.324,.163],[.002,.261,.164]])
  if(lord||id==='velvet')for(const s of signs)rot(box(p,id==='velvet'?bone:coal,s*.036,.488,.174,.085,.067,.046,.012),0,0,s*24)
}
const leatherColor='#4c3932'
export function guard(p:Node,shin=false){
    const w=shin?.14:.176
    const t=group(p,0,shin?-.118:.003,0)
    box(t,dark,0,-.059,0,2*w,.352,2*w,.02)
    for(let i=0;i<2;i++){
      const y=.054-i*.169,k=i===0?w+.017:w
      plate(t,i?dark:'m424444',[[-k,y+.048],[-k*.68,y+.118],[k*.81,y+.118],[k,y+.067],[k,y-.066],[0,y-.119],[-k,y-.075]],w-.016,.102,.009)
      for(const s of signs){
        rod(t,iron,[s*k,y-.056,w+.046],[0,y-.108,w+.046],.012)
        oval(t,brass,s*k*.73,y+.046,w+.046,.012)
      }
    }
}
// Saw-cut salvage, bolted to a leather harness. Each side is cut to fit
// a different stock of metal, leaving the back of the joint uncovered.
export function scrap(p:Node,s:number,l:number,part:'shoulder'|'wrist'|'shin'){
  const shoulder=part==='shoulder',leg=part==='shin',left=s<0
  const radius=shoulder?.179:leg?.117:.144
  const y=shoulder?-.021:leg?-.12:-l*.52
  const tilt=shoulder?(left?21:-14):leg?(left?-11:6):left?13:-19
  const armour=rot(group(p,0,y,0),left?-4:5,s*(shoulder?28:leg?6:11),tilt)
  const w=radius*(left?.91:.83),h=shoulder?(left?.16:.115):leg?(left?.118:.171):l*(left?.29:.344)
  const m=leg?(left?rust:iron):left?'m373737':'m4c5055'
  const face=group(armour,0,0,radius*.896)
  const outline=left?
    [[-w,h*.72],[-w*.46,h],[.3*w,h*.85],[.89*w,h],[w,-h*.78],[w*.41,-h],[w*.26,-h*.77],[-.93*w,-.86*h]]:
    [[-w,h*.97],[w*.63,h],[w,.73*h],[w*.82,-.91*h],[-.42*w,-h],[-w,-.34*h]]
  plate(face,m,outline,0,.042,.008)
  const cheek=rot(group(face,s*w*.922,0,0),0,s*65,0)
  plate(cheek,left?iron:rust,[[0,h*.86],[s*w*1.15,h*.51],[s*w,-h*.41],[0,-h*.81]],0,.038,.006)
  for(const k of signs){
    oval(cheek,brass,s*w*.81,h*k*.31,.021,.016,.016,.009)
    for(const u of signs)oval(face,k*u>0?brass:pale,k*w*.67,h*u*.54,.025,.014,.014,.009)
  }
  rod(face,pale,[-w*.86,h*.71,.026],[w*.55,h*.816,.026],.005,.003,5)
  // Diagonal straps go behind the plate and over bare hide.
  for(const k of signs){
    const side=group(p,0,y,0)
    wire(side,leatherColor,[[k*radius*.62,h*.29,radius*.81],[k*radius*1.043,.016,0],[k*radius*.77,-h*.3,-radius*.7],[0,-h*.53,-radius]],.022,8)
  }
  if(shoulder){
    const cap=rot(group(armour,0,h*.787,0),-68,0,left?-9:16)
    plate(cap,m,[[-w,w],[w*.82,w*.76],[w*1.22,-w*.72],[0,-w],[-w*1.18,-w*.53]],0,.048,.008)
    fasteners(cap,0,.027,w*.68,.016)
  }
}
export function strut(p:Node,l:number,wheel:boolean){
  cyl(p,steel,0,-l*.5,0,.022,l)
  cyl(p,iron,0,-l*.15,0,.066,l*.34,.08)
  for(const s of signs)rod(p,iron,[.041*s,-l*.31,0],[.041*s,-l,0],.011)
  if(!wheel)return
  rod(p,canvas,[0,-l,-.04],[0,-l,.042],.068,.068,20)
  rod(p,steel,[0,-l,-.048],[0,-l,.048],.028)
  ring(p,iron,0,-l,.045,.036,.005)
}
export function glaive(t:Node){
  cyl(t,dark,0,.114,0,.022,1.636)
  for(const y of [-.676,-.649,.677,.764,.806,.876])cyl(t,brass,0,y,0,.031,.021)
  plate(t,iron,[[-.022,.806],[-.101,.986],[-.13,1.104],[-.128,1.255],[-.056,1.471],[.101,1.699],[.041,1.371],[.055,1.168],[.069,1.053],[.02,.821]],0,.03)
  plate(t,steel,[[-.03,.856],[-.122,1.096],[-.12,1.25],[-.05,1.468],[.101,1.699],[-.014,1.456],[-.082,1.236],[-.084,1.121]],.017,.006)
  plate(t,light,[[.012,.899],[-.049,1.113],[-.049,1.237],[.076,1.626],[.001,1.245],[.001,1.129]],.023,.005)
}
function hammer(t:Node){
  cyl(t,iron,0,.125,0,.042,1.3,.042,10)
  for(const y of [-.491,-.446,-.19,-.137,.096,.142,.362,.467])cyl(t,brass,0,y,0,.05,.026)
  box(t,'m3e4144',0,.635,0,.235,.33,.284,.023)
  const cap=rot(group(t,-.319,.635,0),0,0,-90)
  form(cap,iron,[[0,.164],[.048,.167],[.064,.151],[.102,.135],[.145,.12],[.201,.118],[.25,.092]],12,.69)
  cyl(cap,'m858580',0,.008,0,.169,.028,.169,12)
  cyl(cap,brass,0,.16,0,.127,.026,.127,12)
  box(t,dark,.128,.635,0,.083,.254,.241,.012)
  rod(t,iron,[.155,.635,0],[.434,.702,0],.113,.001,4)
  for(const y of [.524,.739])fasteners(t,y,.149,.063,.015)
}
function cleaver(t:Node){
  cyl(t,leatherColor,0,.041,0,.049,.609)
  for(const y of [-.233,.238,.29])cyl(t,iron,0,y,0,.07,.029)
  plate(t,iron,[[-.075,.276],[-.375,.367],[-.402,.947],[-.356,1.152],[.053,1.018],[.044,.3]],0,.047,.008)
  plate(t,steel,[[-.37,.366],[-.403,.946],[-.356,1.151],[-.327,.934],[-.32,.421]],.031,.008)
  ring(t,rust,-.034,.953,.037,.041,.012)
  oval(t,black,-.034,.953,.027,.04,.04,.006)
}
export function weapon(id:string,p:Node,variant:number){
  if(id==='unbending')hammer(p)
  if(id==='attendant')glaive(p)
  if(id==='greedyguts'){
    if(!variant)cleaver(p)
    else if(variant===1){
      cyl(p,leatherColor,0,.033,0,.046,.503)
      wire(p,iron,[[0,.256,0],[0,.739,0],[-.105,.89,0],[-.267,.85,0],[-.322,.696,0]],.041)
      rod(p,steel,[-.322,.706,0],[-.229,.52,0],.042,0)
    }else{
      cyl(p,iron,0,.367,0,.023,1.8)
      rod(p,steel,[0,1.262,0],[0,1.636,0],.072,0,5)
    }
  }
  if(id==='bailiff'){
    cyl(p,iron,0,0,0,.038,.402)
    box(p,pale,0,.186,0,.271,.037,.064)
    plate(p,dark,[[-.052,.18],[-.119,.797],[-.204,.901],[-.338,.777],[-.241,1.084],[-.082,1.024],[.026,.814],[.042,.186]],0,.032)
    plate(p,steel,[[.036,.216],[-.009,.808],[-.091,.983],[-.238,1.064],[-.327,.803],[-.241,1.084],[-.082,1.024],[.026,.814]],.022,.003)
    tear(p,[[-.041,.291,.021],[-.025,.424,.022],[-.063,.537,.021],[-.06,.784,.022],[-.144,.933,.022]],.007)
  }
}
