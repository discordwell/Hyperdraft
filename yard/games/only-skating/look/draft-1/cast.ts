import {T,Node,V,group,rot,box,oval,cyl,rod,wire,ring,plate,form,iron,steel,coal,brass,canvas,bone,black,light,random,D,tau} from './iron'
import {specialBody,guard,scrap,tear,weapon,uniforms,strut} from './opponents'
import poses from './poses.json'
export type Role=keyof typeof poses
const skin='saf8472',yellow='pc8b827',lemon='pb39e47',olive='#63604c',leather='#423732', hair='#211822', sole='#938d79', sides=[-1,1]
type Joint=[number,number,number,number]
type Limb={arm:Joint,forearm:Joint,thigh:Joint,shin:Joint,foot:V}
type Pose={hip:V,spine:V,head:V,weapon:V,offhand:V,deck:[...V,...V],left:Limb,right:Limb}
function studs(p:Node,x:number,y:number,z:number,n:number,m=brass,step=.058,r=.012){
  for(let i=0;i<n;i++)oval(p,m,x,y-i*step,z,r,r,r*.48)
}
function tuft(p:Node,m:string,a:V,b:V,c:V,r:number){
  rod(p,m,a,b,r*.63,r);rod(p,m,b,c,r,.001)
}
// Locks follow the skull over the crown, then hang under gravity. The
// last sections are swept back by the board's travel or drape over a lapel.
function mane(p:Node,seated:boolean){
  const r=random(449)
  oval(p,'h988f89',0,.174,-.043,.127,.117,.116)
  for(const s of sides)for(let i=0;i<27;i++){
    const a=(i+r()*.6)/27*2.16
    const x=s*Math.cos(a-.32),z=Math.sin(.36-a)
    const w=.012+.014*r(),sweep=(seated?.04:.21)+r()*.103
    const end=-.257-r()*.263,tipX=x*(.16+r()*.08)+r()*.062
    const fall=z*.149-(seated?.058:.09)
    const front=i<5
    const dye=['h948986','hb3a69c','hcec5b8','hdcd6c9','haca39e'][i%5]
    form(p,dye,[
      [end,.0007,.0007,front?.24:fall-sweep,tipX+s*(front?.023:.048)],
      [end*.74,w*.41,w*.45,front?.191:fall-sweep*.61,tipX+.021],
      [end*.43,w*.79,w*.67,front?.135:fall-sweep*.25,x*.166+.019],
      [-.011,w*.87,w*.95,front?.085:fall,x*.135],
      [.079,w,w,front?.063:fall+.019,x*.126],
      [.167,w,w*1.14,z*.162-.016,x*.117],
      [.218+r()*.018,w,w*1.24,z*.15+.014,x*.101],
      [.262+r()*.015,w*.91,w*1.33,z*.126+.027,x*.068],
      [.281+r()*.012,.003,w,z*.075+.025,x*.008-.015]
    ],7,1)
  }
  for(const s of sides)for(let i=0;i<8;i++){
    const k=i*.0042
    form(p,i%3?'hccc3b8':'h928888',[
      [.087+i*.013,.001,.001,.072+k,s*(.128-k*.35)],
      [.174+i*.006,.01,.014,.089+k,s*(.104-k*.52)],
      [.227+i*.004,.018,.018,.106+k*.29,s*.066],
      [.257+i*.004,.011,.016,.101-k,s*.025-.015],
      [.279+i*.002,.003,.015,.056,-.019]
    ],7,1)
  }
}
function velvetFace(p:Node,seated:boolean){
  const flesh='fdbc1b3'
  p.scale.set(.79,.846,.81)
  form(p,flesh,[
    [-.012,.026,.031,.081],[.003,.048,.049,.069],[.019,.063,.057,.058],
    [.036,.078,.072,.048],[.058,.084,.071,.045],[.074,.09,.073,.042],
    [.096,.106,.089,.024],[.113,.107,.085,.022],[.126,.103,.084,.018],
    [.141,.106,.096,.016],[.155,.109,.104,.013],[.175,.111,.108,.009],
    [.219,.106,.107],[.245,.089,.091],[.267,.045,.056]
  ],28,.82)
  for(const s of sides){
    oval(p,flesh,s*.108,.093,.001,.018,.037,.017)
    const eye=rot(group(p,s*.049,.121,.098),0,s*23,s*5)
    oval(eye,'s624d49',0,.002,0,.037,.013,.009)
    oval(eye,'fbdafa4',0,-.002,.006,.024,.005,.006)
    oval(eye,'!182431',.003,0,.012,.008,.006,.002)
    oval(eye,light,.006,.002,.015,.0031)
    rod(eye,'!3b282c',[-s*.029,.004,.011],[s*.027,.005,.01],.002,.003)
    rod(eye,'!564543',[-s*.033,.014,.018],[s*.018,.026,.016],.0048,.0041)
    rod(eye,'!564543',[s*.018,.026,.016],[s*.045,.021,.006],.004,.0007)
    rot(oval(p,'fc8aa9e',s*.064,.093,.085,.04,.012,.014),0,26*s,18*s)
    rod(p,'s886459',[s*.073,.082,.091],[s*.046,.061,.103],.003,.0004)
    oval(p,'!704e4b',.014*s,.067,.136,.006,.002,.005)
  }
  form(p,flesh,[[.062,.007,.009,.125],[.069,.019,.019,.13],[.077,.016,.02,.134],[.107,.011,.016,.117],[.151,.012,.009,.111]],12)
  oval(p,'fc18f83',0,.03,.119,.025,.005,.005)
  wire(p,'!552933',[[-.038,.04,.112],[-.02,.035,.12],[.002,.035,.123],[.026,.038,.119],[.042,.048,.109]],.0027,12)
  mane(p,seated)
}
function human(p:Node,id:string,variant:number){
  const young=id==='scuff',old=id==='wheels',soldier=id==='levy'
  const flesh=young?'ff0b689':old?'s957665':skin
  const h=old?'#a29c8c':hair
  p.scale.set(young?.81:.75,young?.86:.816,young?.86:.806)
  // A narrow chin, sunken temples and cheek planes under a projecting brow.
  form(p,flesh,[[-.01,.032,.043,.073],[.021,.06,.059,.054],[.053,.08,.069,.042],[.082,.088,.077,.028],[.102,.11,.089,.022],[.126,.108,.084,.018],[.151,.111,.108,.016],[.196,.108,.117],[.248,.079,.09],[.261,.017]],14,.72)
  for(const s of sides){
    oval(p,flesh,s*.109,.092,0,.021,.036,.019)
    oval(p,'#6e4744',s*.114,.094,.009,.01,.02,.012)
    if(young)ring(p,brass,s*.113,.055,.012,.012,.002)
    const eye=rot(group(p,s*.05,.122,.105),0,24*s,0)
    plate(eye,'#3b2728',[[-.034*s,.011],[.041*s,.015],[.026*s,-.015],[.008*s,-.022],[-.025*s,-.012]],.002,.008)
    oval(eye,'#979993',0,-.003,.008,.022,young?.006:.004,.006)
    oval(eye,black,s*.003,-.002,.012,.009,.007,.004)
    oval(eye,light,.007,.001,.017,young?.006:.0036)
    rot(box(eye,flesh,0,.026,.002,.082,.027,.024,.005),0,0,s*(old?16:9))
    rot(box(eye,h,0,.016,.014,.074,.008,.01,.002),0,0,s*(old?15:8))
    plate(eye,flesh,[[-.022*s,-.018],[.04*s,-.014],[.016*s,-.032],[-.01*s,-.05]],.001,.01)
    if(young)for(let j=0;j<5;j++)oval(eye,'#754634',.01*(j-2),-.024-(j%2)*.007,.008,.0023)
    if(!young)rod(eye,'#704e45',[.031*s,-.023,.006],[-.009*s,-.049,.007],.0025,.0004)
  }
  form(p,flesh,[[.061,.012,.013,.126],[.074,.02,.022,young?.144:.133],[.14,.011,.016,.111]],7)
  wire(p,'#42222a',[[-.034,.035,.112],[0,.031,.119],[.029,young?.038:.033,.115],[.043,young?.048:.036,.107]],.0032,8)
  oval(p,h,0,.178,-.025,.129,.112,.126)
  if(soldier){
    const hat=rot(group(p,0,.158,-.01),-4,0,variant?5:-4)
    const m=variant===2?'#767353':'m454738'
    form(hat,m,[[-.014,.141,.156],[.003,.151,.161],[.046,.138,.151],[.103,.112,.122],[.136,.065,.069],[.143,.014]])
    const lip=variant===1?.192:.158
    cyl(hat,iron,0,.005,.004,lip,.012,lip-.005,28)
    cyl(hat,leather,0,.038,0,.146,.032,.139,24)
    box(hat,brass,.089,.038,.114,.032,.026,.02)
    for(const s of sides){
      rod(p,leather,[s*.116,.13,.047],[s*.077,.005,.045],.012)
      if(variant===2)for(let i=0;i<4;i++)rot(box(hat,olive,s*.04*i,.085,.1,.017,.087,.021),0,0,-18)
    }
    if(variant!==1)form(p,'#343633',[[-.036,.08,.067,.051],[.026,.1,.104,.043],[.084,.105,.099,.045],[.092,.104,.099,.042]],16,.8,.07)
  }else{
    const r=random(790)
    for(let i=0;i<32;i++){
      const a=tau*i/32,x=Math.sin(a),z=Math.cos(a),bang=z>(young?.43:.62)
      const end=bang?(young?.176:.141)+r()*.042:young?-.047+r()*.104:old?.035:-.368+r()*.12
      tuft(p,i%4?h:young?'#342532':'#e1dad1',[x*.067,.238,-.022+z*.052],
        [x*.125,.187+r()*.037,-.019+z*.128],[x*(young?.156:.127)-.047,end,bang?.13:z*.159-(young?.098:.077)],.022+r()*.017)
    }
    if(young){
      oval(p,h,-.072,.218,-.115,.098,.102,.101)
      for(let i=0;i<13;i++)tuft(p,h,[-.081,.207,-.128],[-.11+r()*.09,.262,-.159],[-.23+r()*.22,.22+r()*.13,-.14-r()*.145],.041)
      rot(box(p,lemon,-.112,.154,.07,.052,.012,.011),0,56,26)
    }
    if(old)oval(p,h,0,.228,-.157,.101,.098,.079)
  }
}
export function board(p:Node,pristine=false){
  const wood=pristine?'#966744':'#896443'
  for(const s of sides){
    const kick=rot(group(p,s*.382,.119,0),0,0,s*18)
    for(const [m,y,t] of [[wood,0,.025],[black,.016,.007]] as const){
      box(kick,m,s*.048,y,0,.111,t,.252)
      cyl(kick,m,s*.096,y,0,.126,t,.126,20).scale.x=.64
    }
    const x=s*.295
    box(p,iron,x,.081,0,.104,.053,.166,.012)
    box(p,iron,x,.064,0,.06,.039,.212,.009)
    rod(p,steel,[x,.046,-.126],[x,.046,.126],.015)
    for(const a of sides){
      rod(p,pristine?bone:canvas,[x,.046,.074*a],[x,.046,.119*a],.046,.045,22)
      rod(p,iron,[x,.046,.119*a],[x,.046,.124*a],.02)
      rod(p,steel,[x,.046,.124*a],[x,.046,.129*a],.009)
    }
  }
  box(p,wood,0,.119,0,.77,.025,.252)
  box(p,black,0,.135,0,.77,.007,.252)
  if(!pristine)for(let i=0;i<5;i++)rot(box(p,'#c19267',-.13+.072*i,.106,0,.035,.005,.24),0,9,0)
}
function shoe(p:Node,skate:boolean){
  const m=skate?'#3e3537':'#343335',t=skate?sole:black
  form(p,t,[[-.068,.066,.127,.045],[-.046,.075,.143,.046],[-.027,.075,.144,.046]],16,.64)
  form(p,m,[[-.03,.074,.141,.045],[.002,.073,.132,.044],[.029,.063,.102,.018],[.068,.063,.072],[.096,.061,.071]],16,.68)
  for(let i=0;i<4;i++)rot(box(p,skate?bone:leather,0,.01+i*.018,.148-i*.023,.085,.008,.012),0,0,i%2?6:-6)
  if(skate)box(p,canvas,0,.048,.012,.14,.017,.06)
}
function bag(t:Node){
  const p=rot(group(t,-.1,.226,-.156),-9,0,12)
  box(p,leather,0,0,0,.402,.302,.16,.048)
  for(let i=0;i<4;i++)rot(box(p,i%2?bone:sole,-.008,.142+i*.012,-.025,.32,.055,.016,.004),0,0,-9+i*5)
  box(p,'#715341',0,.041,-.081,.395,.164,.056,.022)
  for(const s of sides){
    box(p,coal,.124*s,-.007,-.111,.039,.254,.017)
    box(p,brass,.124*s,.003,-.124,.049,.046,.019,.004)
  }
  wire(t,leather,[[-.218,.047,-.104],[-.198,.087,.092],[-.062,.229,.149],[.109,.449,.143],[.16,.515,.059],[.15,.478,-.127]],.032,16)
  rot(box(t,brass,.015,.335,.183,.08,.057,.012),0,0,-38)
}
function tunic(p:Node,id:string,m:string){
  const sk=id==='scuff',army=id==='levy'
  form(p,m,[[sk?-.145:-.119,.218,.147],[.034,.19,.146],[.165,.155,.125],[.34,.216,.15],[.462,.229,.136],[.507,.17,.118],[.541,.094,.1]],20,.82,.075)
  form(p,sk?yellow:m,[[.464,.192,.141],[.517,.169,.166],[sk?.564:.6,.132,.133]],14,.8,.08)
  if(sk){
    oval(p,'#9e8c22',0,.43,-.148,.23,.139,.129)
    rot(ring(p,lemon,0,.492,-.131,.157,.029),61).scale.x=1.29
    box(p,coal,0,.164,.153,.021,.588,.016)
    for(const s of sides){
      const patch=rot(group(p,s*.13,.037,.113),0,s*32,s*7)
      box(patch,'#988b30',0,0,0,.133,.156,.021,.015)
      box(patch,lemon,0,.05,.012,.14,.041,.017)
      studs(patch,0,.045,.024,1)
    }
    const repair=rot(group(p,-.107,.361,.135),0,-18,-8)
    box(repair,'#6c6341',0,0,0,.121,.084,.016,.004)
    for(let i=0;i<6;i++)for(const k of sides)
      rod(repair,canvas,[i*.019-.054,k*.033,.011],[i*.019-.045,k*.032,.011],.002)
    bag(p)
  }else{
    for(const s of sides){
      rot(box(p,leather,s*.121,.323,.131,.04,.455,.02),0,0,-s*10)
      box(p,m,s*.143,.363,.143,.134,.132,.05,.013)
      box(p,army?'#83805a':sole,s*.143,.402,.171,.139,.043,.02)
      studs(p,s*.143,.389,.183,1)
      box(p,leather,s*.174,.095,.103,.132,.131,.095,.016)
      box(p,canvas,s*.174,.114,.154,.122,.032,.013)
    }
    studs(p,0,.44,.156,5)
    form(p,leather,[[.036,.21,.157],[.121,.19,.15]],16,.74)
    box(p,brass,0,.078,.159,.085,.06,.021,.005)
    if(army){
      const sack=rot(group(p,.236,.034,.258),0,0,6)
      wire(p,leather,[[.173,.128,.143],[.214,.108,.209],[.238,.015,.259]],.024)
      ring(p,brass,.206,.087,.198,.033,.007)
      form(sack,canvas,[[-.328,.12,.034],[-.297,.151,.04],[-.125,.117,.06],[-.039,.048,.043],[.013,.08,.067]],22,.71,.23)
      cyl(sack,leather,0,-.032,0,.055,.023)
      for(let i=0;i<7;i++)rod(sack,sole,[.021*i-.062,-.1,.046],[.038*i-.116,-.3,.033],.003)
    }
  }
}
function rifle(g:Node){
  plate(g,'#402f27',[[-.077,-.454],[.035,-.446],[.048,-.237],[.023,-.149],[.032,.612],[-.021,.619],[-.023,-.072],[-.059,-.247]],0,.055,.006)
  box(g,iron,.035,.086,0,.047,.376,.075,.006)
  const barrel=group(g,.038,.325,0)
  cyl(barrel,iron,0,.23,0,.017,.74)
  for(const y of [.036,.22,.465,.61,.767])box(g,iron,.006,y,0,.099,.024,.074,.004)
  rod(g,steel,[.038,.137,.031],[-.022,.085,.105],.012)
  oval(g,iron,-.022,.085,.105,.02)
  ring(g,iron,-.04,-.022,0,.042,.007).scale.x=.7
  box(g,steel,-.012,.795,0,.147,.021,.044)
  plate(g,steel,[[-.052,.806],[.017,.806],[.018,1.087],[-.064,1.328]],0,.018)
  plate(g,light,[[-.064,1.328],[-.052,.812],[-.041,.831]],.012,.002,0)
  wire(g,leather,[[-.075,-.294,0],[-.137,.102,0],[-.052,.59,0]],.009)
}
const sizes:Record<string,number[]>={
  scuff:[.202,.485,.104,.946],levy:[.224,.545,.115,1],
  unbending:[.345,.55,.17,1.96],attendant:[.219,.526,.1,1.25],alabaster:[.183,.566,.094,1.535],
  greedyguts:[.409,.53,.211,1.55],bailiff:[.265,.53,.126,1.57],velvet:[.196,.542,.1,1],wheels:[.191,.498,.11,.88]
}
function hand(p:Node,m:string,closed:boolean,thin:boolean){
  form(p,m,[[-.035,.046,.033],[.005,.047,.034],[.045,.033,.03]],8,.4)
  for(let i=0;i<4;i++){
    const x=.034-i*.023,l=(thin?.078:.058)-Math.abs(i-1)*.008,r=thin?.008:.0107
    const a:V=[x,-.022,.009],b:V=[x*1.14,closed?-.048:-.018-l*.8,closed?.047:.02],c:V=[x*1.18,closed?-.01:-.018-l*1.43,.049]
    rod(p,m,a,b,r*1.14,r,7);rod(p,m,b,c,r,r*.87,7)
    if(thin)oval(p,m,...b,r*1.17)
    if(closed)rod(p,m,c,[x,.007,.028],r*.94,r*.86,7)
  }
  rod(p,m,[.036,.023,.009],[.053,-.008,.043],.019,.014)
  rod(p,m,[.053,-.008,.043],[closed?.022:.046,-.038,.06],.014,.011)
}
function joint(root:Node,p:T.Vector3,d:Joint){
  const [x,y,z,l]=d,t=rot(group(root,...p.toArray()),x,y,z)
  return {t,l,end:new T.Vector3(0,-l,0).applyQuaternion(t.quaternion).add(p)}
}
function sleeve(t:Node,l:number,m:string,r:number){
  form(t,m,[[-l-.03,r*.69],[-l+.018,r*.87],[-l*.69,r],[-l*.6,r*.91],[-l*.46,r*1.035],[-l*.16,r*.94],[.01,r*.91],[r*.64,r*.48],[r*.75,.01]],14,.85,.07)
}
export function figure(id:Role,name='idle',variant=0){
  const data=(poses[id] as any)[name] as Pose
  const root=new T.Group(),[span,high,pelvis,scale]=sizes[id]
  root.scale.setScalar(scale)
  const sk=id==='scuff',army=id==='levy'
  const knight=id==='unbending',brute=id==='greedyguts',devil=id==='bailiff',lord=id==='alabaster',vel=id==='velvet',old=id==='wheels',dead=lord||id==='attendant'
  const coat=sk?yellow:army?variant?'#505348':olive:uniforms[id]
  const body=rot(group(root,...data.hip),...data.spine)
  const socket=(x:number,y:number,z=0)=>new T.Vector3(x,y,z).applyQuaternion(body.quaternion).add(body.position)
  const head=rot(group(root,...socket(0,high+(sk?.094:.081),sk?.044:.039).toArray()),...data.head)
  if(!dead)cyl(body,knight?iron:brute||devil?coat:sk?'f946651':skin,0,high+.038,.026,.063,sk?.159:.137)
  else{
    cyl(body,iron,0,high+.012,.035,.034,.183)
    for(let i=0;i<5;i++)cyl(body,i%2?'m524e43':'m282722',0,high-.045+i*.028,.04,i%2?.057:.052,.019,.05,8)
  }
  if(vel)velvetFace(head,name==='sit')
  if(sk||army||old)human(head,id,variant)
  if(sk||army||old)tunic(body,id,coat)
  else specialBody(id,body,head,root,data.hip)
  if(old){
    form(root,coat,[[.424,.304,.226,.05],[.82,.206,.144,.026]],20,.81,.13)
    cart(root)
  }
  if(army){
    const skirt=group(root,data.hip[0],0,0),h=data.hip[1]
    form(skirt,coat,[[.24,.351,.18,.02],[.29,.349,.19,.022],[.52,.311,.192,.044],[h-.13,.262,.168,.032],[h+.04,.209,.15,.026]],28,.7,.143)
    for(const s of sides){
      const panel=rot(group(skirt,s*.118,0,.223),0,19*s)
      plate(panel,coat,[[-.14*s,h],[.082*s,h-.02],[.215*s,.247],[.016*s,.22],[-.082*s,.266]],0,.041,.006)
      for(let j=0;j<7;j++)rod(panel,'#38352d',[s*(.019+j*.025),.234,.023],[s*(.024+j*.022),.266+j%3*.043,.021],.01,.002)
    }
    studs(skirt,-.009,h-.036,.249,5,brass,.082,.009)
  }
  if(sk||vel){
    const [x,y,z,a,b,c]=data.deck
    board(rot(group(root,x,y,z),a,b,c),vel)
    if(vel&&name!=='sit')tear(root,[[-.5,.113,.039],[-.311,.093,.038],[-.132,.11,.043],[-.059,.087,.042],[.136,.1,.04],[.191,.085,.038],[.49,.114,.039]],.012)
  }
  for(const s of sides){
    const j=s<0?data.left:data.right
    const thigh=joint(root,new T.Vector3(s*pelvis,0,0).applyAxisAngle(new T.Vector3(0,1,0),data.spine[1]*D).add(body.position),j.thigh)
    const shin=joint(root,thigh.end,j.shin)
    const foot=rot(group(root,...shin.end.toArray()),...j.foot)
    sleeve(thigh.t,thigh.l,sk?'#302c36':brute?coat:coal,brute?.177:knight?.134:dead?.054:.104)
    if(knight){
      for(let k=0;k<2;k++){
        const y=-.1-k*.139
        box(thigh.t,k%2?iron:'m262931',0,y,0,.306,.189,.281,.021)
        box(thigh.t,iron,0,y-.066,.141,.215,.016,.01)
        studs(thigh.t,s*.085,y+.016,.149,1,brass)
      }
    }
    if(dead||old)strut(shin.t,shin.l,old)
    if(!old){
    if(!dead&&!devil)sleeve(shin.t,shin.l,sk?'#282730':brute?coat:black,knight||brute?.128:.082)
    if(knight)guard(shin.t,true)
    if(brute)scrap(shin.t,s,shin.l,'shin')
    if(sk){
      if(s===1){
        rot(box(shin.t,skin,0,-.024,.081,.106,.042,.02,.008),0,0,8)
        rot(box(shin.t,sole,0,-.042,.089,.109,.011,.015),0,0,12)
      }else{
        box(shin.t,'#685946',0,-.094,.078,.116,.123,.018,.006)
        studs(shin.t,.041,-.053,.088,5,canvas,.022,.004)
      }
      cyl(shin.t,sole,0,-shin.l+.061,0,.071,.069)
    }else if(!dead&&!devil&&!knight&&!brute)for(let i=0;i<4;i++)cyl(shin.t,leather,0,-shin.l+.127+i*.042,0,.083,.027)
    if(devil){
      const hock=shin.end.clone().lerp(thigh.end,.46)
      hock.z-=.176
      rod(root,'s412838',thigh.end.toArray(),hock.toArray(),.103,.064)
      rod(root,'s382338',hock.toArray(),shin.end.toArray(),.069,.091)
      oval(root,iron,...hock.toArray(),.075)
      for(const k of sides)form(foot,iron,[[-.068,.064,.129,.063,k*.071],[-.026,.063,.13,.063,k*.064],[.043,.055,.103,.039,k*.051],[.099,.047,.073,0,k*.037]],12,.61)
    }else shoe(foot,sk)
    if(brute||knight){
      foot.scale.set(1.73,1,1.5)
      box(foot,iron,0,.019,.111,.163,.119,.164,.024)
      box(foot,'m27272a',0,-.041,.056,.165,.044,.306,.009)
    }
    }
    const upper=joint(root,socket(s*span,high),j.arm),lower=joint(root,upper.end,j.forearm)
    sleeve(upper.t,upper.l,coat,brute?.184:knight?.129:devil?.143:dead||vel?.065:.092)
    sleeve(lower.t,lower.l-(lord?.03:.016),devil?'s46283d':coat,brute?.152:knight?.118:devil?.1:dead||vel?.054:.076)
    if(devil){
      tear(lower.t,[[.021,0,.099],[-.049,-lower.l*.24,.094],[.034,-lower.l*.47,.1],[-.022,-lower.l*.73,.101],[.02,-lower.l,.077]],.011)
      tear(upper.t,[[0,.059,.132],[s*.049,-.021,.146],[0,-.086,.151],[s*.054,-.186,.133]],.009)
    }
    if(brute){
      scrap(upper.t,s,upper.l,'shoulder')
      scrap(lower.t,s,lower.l,'wrist')
    }else if(knight){
      guard(upper.t)
      cyl(lower.t,iron,0,-lower.l*.68,0,.119,lower.l*.49,.134,10)
      fasten(lower.t,lower.l,.128)
    }else if(!devil)cyl(lower.t,dead||vel?brass:leather,0,-lower.l+.06,0,dead||vel?.06:.084,.048)
    if(sk){
      cyl(upper.t,'#a99728',0,-upper.l+.03,0,.093,.048)
      const patch=rot(group(upper.t,s*.058,-.114,.072),0,s*36,s*8)
      box(patch,s<0?'#776451':sole,0,0,0,.102,.109,.025,.009)
      for(const k of sides)studs(patch,.037*k,.037,.016,5,bone,.019,.003)
      const cuff=group(lower.t,0,-lower.l+.032,0)
      for(let j=0;j<15;j++){
        const a=j*tau/15,x=.064*Math.cos(a),z=.064*Math.sin(a)
        rod(cuff,j%3?'#756634':'#c4af73',[x,.012,z],[x*1.03,-.032-(j%4)*.009,z*1.04],.011,.001,5)
      }
      oval(lower.t,'#954841',s*.07,0,.027,.025,.048,.045)
    }
    const fist=rot(group(root,...lower.end.toArray()),0,s*24,army?48:s*15)
    if(lord||vel)fist.rotation.z=s<0?-1.23:.5
    if(brute||knight)fist.scale.setScalar(brute?1.95:1.48)
    if(sk||old||devil){fist.quaternion.copy(lower.t.quaternion);fist.rotateY(-s*.45)}
    if(!sk&&!vel&&!lord&&!old)fist.rotateY(s*.45)
    if(dead&&!lord){
      fist.scale.set(.93,1.154,.92)
      fist.position.z+=.024
    }
    if(brute||knight||devil){
      // Knuckles extend beyond the cuff. Keep the weapon pivot at the grip.
      const v=new T.Vector3(0,-.04,0).applyQuaternion(lower.t.quaternion)
      fist.position.add(v)
      rod(root,dead||knight?iron:brute?coat:leather,lower.end.toArray(),fist.position.toArray(),.041,.035)
    }
    if(sk||old||vel||lord){
      fist.position.add(new T.Vector3(0,lord?-.071:-.047,0).applyQuaternion(lower.t.quaternion))
      rod(root,sk||old?skin:lord?bone:'sb79d93',lower.end.toArray(),fist.position.toArray(),lord?.043:.035,.034)
    }
    hand(fist,sk||vel||old?skin:lord?bone:brute?coat:dead?'m343537':knight?iron:leather,!(sk||vel||lord||old),dead||vel)
    if((s===-1&&id!=='attendant')||(s===1&&(id==='attendant'||devil))){
      const tool=rot(group(root,...(dead?lower.end:fist.position).toArray()),...(s===1&&devil?data.offhand:data.weapon))
      if(devil&&s===1)tool.scale.x=-1
      weapon(id,tool,variant)
    }
    if(army&&s===1)rifle(rot(group(root,...fist.position.toArray()),...data.weapon))
  }
  return root
}

function fasten(p:Node,l:number,r:number){
  for(const y of [-l*.88,-l*.48])cyl(p,brass,0,y,0,r+.016,.019)
}
function cart(p:Node){
  const t=group(p,1,0,-.07)
  box(t,leather,0,.279,0,.706,.214,.411,.023)
  for(const s of sides){
    rod(t,iron,[.32*s,.181,.214],[.32*s,.553,.214],.017)
    rod(t,iron,[-.33,.232,.167*s],[-.61,.778,.16*s],.017)
    ring(t,coal,.119,.18,.24*s,.151,.028,16)
    for(let i=0;i<6;i++)rot(box(t,iron,.119,.18,.24*s,.301,.009,.009),0,0,i*30)
  }
  rod(t,leather,[-.61,.778,-.168],[-.61,.778,.168],.028)
  for(let j=0;j<3;j++){
    const a=rot(group(t,-.087+j*.108,.74,j*.082-.081),0,36,73+j*14)
    board(a)
  }
  for(let i=0;i<4;i++)ring(t,canvas,-.21+i*.132,.39,.216,.044,.02)
}
