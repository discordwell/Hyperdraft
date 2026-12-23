import {casting,dye,group,box,ball,rod,wire,disc,hoop,plate,loft,metal,lit,stud,signs,cloth,boot,mix,palm,rand} from './forge.js'
import {face} from './riders.js'
import {weapon} from './arms.js'
const iron=metal('iron'), steel=metal('steel'),gold=metal('brass'),silver=metal('silver'),black=metal('coal')
const army=dye(0x387d52), uniform=0x392e44, hide=0x568943
const watchCoat=dye(0x99334c), frock=dye(0x327264)
const graphite=casting(0x56544f), slate=casting(0x41413d), edge=casting(0x908d83)

function fist(g,a,c,size){
 const q=group(g,...a);q.scale.setScalar(size)
 ball(q,c,0,.023,-.012,.106,.137,.082)
 for(let i=0;i<4;i++){
  let y=.089-i*.061
  rod(q,c,[-.104,y,.051],[.021,y,.117],.031,.034,8)
  rod(q,c,[.021,y,.117],[.099,y-.018,.056],.033,.025,8)
  box(q,c,-.04,y+.006,.104,.072,.042,.043)
 }
 rod(q,c,[.087,.116,.004],[.096,.062,.097],.051,.042,9)
 rod(q,c,[.096,.062,.097],[-.013,.053,.146],.043,.032,8)
}
function skull(g,lord){
 loft(g,steel,[[-.193,.109,.101,0,.033],[-.104,.143,.136,0,.043],[-.056,.2,.164],[.071,.2,.178],[.154,.176,.158],[.207,.113,.113],[.226,.029,.032]],.856)
 for(const s of signs){
  const eye=group(g,.091*s,0,.161);eye.rotation.y=s*.28
  ball(eye,'seam',0,.017,0,.082,.077,.038,s*.35)
  if(!lord)ball(eye,lit('white'),0,.027,.036,.021,.01,.009)
  rod(eye,silver,[-s*.088,.057,.022],[s*.089,.101,0],.02,.036)
  plate(eye,iron,[[-.02,-.043],[.114*s,-.021],[.06*s,-.077],[.005,-.121]],.013)
  rod(g,iron,[s*.188,-.021,.027],[s*.104,-.211,.087],.031)
  disc(g,gold,s*.18,-.068,.136,.028)
  if(lord){
   // Matching, hooded eye slits. His glass is a tool, worn on the coat.
   rod(eye,iron,[-s*.079,.047,.035],[s*.09,.084,.029],.031,.042)
   rod(eye,lit(0xb5e6da),[-s*.042,.009,.048],[s*.041,.03,.042],.009,.007)
  }
 }
 plate(g,'seam',[[0,-.01],[-.038,-.085],[.039,-.085]],.195)
 box(g,'seam',0,-.147,.164,.214,.083,.055)
 for(let j=-3;j<=3;j++)box(g,silver,.031*j,-.15,.201-.002*j*j,.021,.069,.021)
 box(g,iron,0,-.206,.136,.206,.052,.105)
 if(!lord){
  loft(g,watchCoat,[[.137,.22,.204],[.183,.228,.211],[.221,.207,.186],[.24,.175,.171]])
  hoop(g,gold,0,.164,0,.217,.015).rotation.x=1.571
 }
}
function keeper(b,lord){
 const coat=lord?frock:watchCoat
 loft(b,'seam',[[0,.192,.132],[.166,.134,.122],[.725,.211,.143],[.901,.29,.148]])
 for(let i=0;i<6;i++)disc(b,steel,0,.222+i*.102,.111,.045,.071)
 for(const s of signs){
  for(let i=0;i<5;i++){
   let w=.115+.032*i,y=.335+i*.102
   wire(b,iron,[[0,y,.141],[.144*s,y-.017,.181],[s*w,y+.062,.136],[s*w,y+.075,0]],.032)
   wire(b,silver,[[.017*s,y+.019,.166],[.105*s,y+.009,.201],[s*w,y+.066,.144]],.008)
  }
  const q=group(b);q.scale.x=s
  plate(q,coat,[[.073,-.75],[.393,-1.048],[.443,-.94],[.261,.187],[.419,.87],[.17,.948],[.167,.126]],-.057,.289)
  plate(q,lord?dye(0xcac4a4):coat,[[.21,.194],[.44,.841],[.355,1.021],[.303,.829],[.135,.178]],.142,.098)
  rod(q,lord?'bone':gold,[.173,.221,.198],[.382,.946,.198],.015)
  for(let j=0;j<5;j++)stud(q,.208+j*.025,.192+.11*j,.205,.019)
  plate(q,lord?dye(0xe4ddbe):silver,[[.126,.84],[.273,1.073],[.34,.929],[.197,.657]],.119,.084)
 }
 box(b,'leather',0,.126,.12,.534,.153,.16)
 box(b,gold,0,.126,.213,.211,.104,.03)
 for(let i=0;i<5;i++)rod(b,i%2?iron:black,[0,.84+i*.041,0],[0,.882+i*.041,0],.095)
 const head=group(b,0,1.239,.049);head.scale.set(.911,1.17,1.01)
 head.rotation.y=-.331
 skull(head,lord)
 if(lord)head.rotation.x=.224
 if(lord){
  plate(b,iron,[[-.08,.97],[.08,.97],[0,.691]],.219,.062)
  wire(b,edge,[[.319,.868,.221],[.314,.653,.244],[.281,.51,.251],[.252,.309,.252],[.131,.24,.229],[.041,.143,.25]],.012)
  const glass=group(b,.286,.425,.282)
  glass.rotation.set(-.112,.27,-.398)
  disc(glass,metal(0x214b43),0,0,0,.092,.027)
  hoop(glass,edge,0,0,.009,.093,.009)
  rod(glass,silver,[-.039,.067,.021],[.066,-.041,.021],.006)
  box(glass,steel,0,.103,0,.042,.034,.019)
  for(let j=0;j<3;j++)box(b,edge,-.311+j*.031,.727-j*.055,.231,.068,.031,.021,.39)
 }
}
function knight(b,watch){
 // Folded ribs of sooty metal follow the taper down from the bell.
 const armour=slate
 b.scale.set(1.233,1.033,1.05)
 loft(b,graphite,[[-.11,.458,.322],[.11,.426,.301],[.362,.411,.293],[.736,.572,.392],[.977,.569,.34],[1.129,.344,.237]],.58)
 for(let i=0;i<3;i++){
  let t=i*.172
  loft(b,i===0?slate:graphite,[[t-.093,.45,.33],[t-.057,.456,.337],[t+.101,.422,.305]],.58)
  for(const s of signs)stud(b,s*.293,t,.303)
 }
 for(const s of signs){
  const q=group(b);q.scale.x=s

  plate(q,armour,[[0,.364],[.237,.286],[.609,.566],[.587,.915],[.38,1.039],[.138,1.123],[0,1.102]],.323,.171,.028)
  for(let i=0;i<4;i++){
   const y=.1*i
   plate(q,i===3?graphite:armour,[[.055,.366+y],[.46,.491+y],[.496,.606+y],[.075,.51+y]],.431,.04,.01)
   rod(q,slate,[.091,.363+y,.47],[.43,.474+y,.47],.019)
   disc(q,edge,.531,.613+y,.452,.021)
  }
  plate(q,graphite,[[.239,.123],[.55,.246],[.708,-.283],[.55,-.457],[.299,-.354]],.232,.18,.021)
  for(let i=0;i<3;i++)box(q,black,.45+i*.029,.061-i*.13,.338,.278,.034,.047,.147)
  // The shoulder line runs down continuously from neck to open pin.
  rod(q,graphite,[.141,1.091,.062],[.552,.858,.06],.126,.084)
  rod(q,edge,[.249,1.113,.257],[.579,.924,.275],.024,.013)
  for(let j=0;j<3;j++)rod(q,slate,[.26+j*.058,1.024,.272],[.337+j*.062,.898,.271],.019)
  for(let j=0;j<6;j++)box(q,black,.117+j*.052,.963,.443,.027,.114,.022,.093)
  box(q,lit(0xdfd7ad),.204,.93,.462,.153,.017,.016)
  for(let i=0;i<2;i++)wire(q,slate,[[.312,.661+i*.067,.416],[.544,.402+i*.06,.459],[.443,.189+i*.049,.349]],.036)
 }
 for(let j=0;j<4;j++)box(b,armour,0,.095-j*.115,.371,.514-j*.023,.153,.12,-.034)
 box(b,graphite,0,.084,.423,.599,.169,.096)
 box(b,black,0,.094,.483,.211,.113,.038)
 for(let i=0;i<4;i++)box(b,edge,-.069+i*.044,.094,.506,.021,.073,.017)
 for(let i=0;i<7;i++)rod(b,i%2?slate:graphite,[0,.99+i*.036,0],[0,1.026+i*.036,0],.29-i*.009)
 const h=group(b,0,1.342,.195);h.rotation.y=watch?0:-.507;h.scale.set(.821,.958,.844)
 loft(h,graphite,[[-.25,.332,.312],[-.22,.328,.308],[-.173,.269,.26],[.142,.218,.233],[.273,.169,.19],[.335,.12,.142],[.355,.103,.103],[.356,.008,.008]],1)
 hoop(h,slate,0,-.216,0,.314,.019).rotation.x=1.571
 rod(h,graphite,[0,.329,0],[0,.389,0],.086,.065)
 // Narrow eye cut under a smooth crown.
 wire(h,'seam',[[-.194,.01,.143],[0,-.014,.246],[.19,.01,.143]],.024)
 wire(h,lit(0xfff5d6),[[-.147,-.003,.21],[0,-.009,.269],[.116,-.004,.224]],.009)
 for(let i=0;i<6;i++)rod(b,edge,[-.153+i*.013,.723,.482],[.188+i*.01,.538+i*.025,.493],.009,.001)
}
function trooper(b,variant){
 loft(b,army,[[-.643,.401,.287],[-.562,.387,.254],[.091,.238,.175],[.621,.302,.2],[.776,.219,.179]])
 box(b,'leather',0,.125,0,.535,.14,.421)
 for(let i=0;i<6;i++)stud(b,.016,.243+.081*i,.211,.017)
 for(let i=0;i<3;i++)box(b,0x614943,.158+i*.086,.121,.198,.079,.169,.084)
 wire(b,'leather',[[-.246,.123,.161],[.012,.494,.221],[.208,.729,.161],[.259,.614,-.157]],.04)
 ball(b,'cloth',0,.787,0,.249,.112,.222)
 const h=face(group(b,0,1.039,.058),'trooper')
 h.rotation.y=-.724
 loft(h,iron,[[.054,.306,.278],[.07,.297,.278],[.136,.246,.235],[.27+variant,.211,.206],[.332+variant,.125,.114],[.353+variant,.05,.05]],.889)
 hoop(h,steel,0,.065,0,.289,.014).rotation.x=1.571
 for(const s of signs)rod(h,'leather',[s*.224,.06,.09],[s*.096,-.236,.113],.014)
 // A collapsed sack. A pinched lip, tied cords and one continuous sewn hem.
 const sack=group(b,.425,-.025,.095);sack.rotation.z=.097
 loft(sack,0x756f5e,[[-.678,.041,.029,.095],[-.641,.169,.065,.073],[-.59,.206,.093,.063],[-.503,.201,.114,.045],[-.247,.185,.071,.023],[-.106,.142,.091,.038],[.061,.076,.066,-.016],[.193,.117,.08]],.73)
 wire(sack,0x282823,[[-.203,.134,.076],[-.061,.203,.113],[.087,.139,.119],[.046,.059,.096],[-.09,.085,.081]],.021)
 wire(sack,0x484339,[[-.097,-.087,.062],[-.139,-.552,.055],[.053,-.649,.078],[.237,-.601,.053],[.18,-.161,.029]],.014)
 for(let j=0;j<3;j++)box(sack,'leather',0,.059+j*.032,.049,.182,.027,.107)
 plate(sack,0x4f524b,[[-.012,-.349],[.127,-.344],[.121,-.477],[-.024,-.465]],.112,.008)
}
function butcher(b,kid){
 loft(b,hide,[[-.096,.45,.34],[.081,.58,.36],[.381,.618,.393],[.824,.696,.389],[1.002,.632,.335],[1.119,.337,.252]])
 for(const s of signs){
  ball(b,hide,s*.55,.879,.048,.341,.304,.261)
  const q=group(b);q.scale.x=s
  for(let i=0;i<3;i++){
   box(q,metal(i%2?'iron':'leather'),.488+i*.034,.609+i*.16,.244,.268,.214,.168,-.191+i*.095)
   stud(q,.576,.604+i*.158,.339)
  }
 }
 plate(b,kid?'enamel':0xb5ad91,[[-.342,1.04],[.311,1.05],[.419,.34],[.171,.128],[-.216,.162],[-.395,.349]],.36,.081,.027)
 const r=rand(75)
 if(!kid){
  b.scale.set(1.112,1.02,1.08)
  for(let j=0;j<13;j++){
   const x=(r()-.5)*.521,y=.318+r()*.551
   for(let i=0;i<13;i++){
    let u=x+(r()-.5)*.131,v=y+(r()-.51)*.133
    ball(b,i%3?0x54402f:0x64312a,u,v,.421,.01+r()*.049,.006+r()*.049,.003)
   }
   if(j%3===0)rod(b,0x5a3527,[x,y,.427],[x-.035,y-.213,.426],.027,.003)
  }
  for(const s of signs){
   let q=group(b);q.scale.x=s
   plate(q,iron,[[.551,.923],[.535,1.253],[.898,1.075],[.987,.829],[.71,.711]],.178,.33,.021)
   for(let j=0;j<4;j++)stud(q,.645+.076*j,.946-j*.043,.363,.028)
   for(let j=0;j<3;j++)box(q,metal('rust'),.791,.776-j*.063,.287,.288,.091,.11,.182)
  }
 }
 box(b,'leather',0,.062,0,1.156,.23,.852)
 for(let j=0;j<8;j++)stud(b,.129*j-.45,.062,.435,.033)
 const h=group(b,-.147,1.221,.396);h.rotation.y=-.527;h.rotation.x=.274;h.scale.set(1.285,1.087,1.217)
 loft(h,hide,[[-.238,.308,.225],[-.094,.367,.261],[.132,.331,.238],[.265,.248,.204],[.317,.115,.091]],.72)
 if(kid){h.scale.setScalar(1.12);ball(h,'enamel',0,.276,-.091,.372,.185,.301)}
 for(const s of signs){
  plate(h,hide,[[s*.255,-.019],[s*.348,.16],[s*.512,.254],[s*.433,.004],[s*.295,-.094]],0,.142)
  ball(h,'coal',.148*s,.075,.226,.113,.061,.034,.266*s)
  ball(h,lit('edge'),.148*s,.067,.253,.07,kid?.05:.025,.022,.19*s)
  ball(h,'seam',.139*s,.068,.279,.014,.024,.009)
  rod(h,hide,[s*.035,.104,.259],[s*.303,.187,.195],.069,.108)
 }
 ball(h,0x2d382f,0,-.098,.21,.36,.151,.167)
 loft(h,hide,[[-.391,.226,.149,0,.203],[-.307,.398,.216,0,.196],[-.203,.42,.241,0,.204],[-.163,.401,.209,0,.21]],.48,12)
 if(!kid){
  plate(h,iron,[[-.401,-.239],[-.338,-.343],[-.196,-.396],[.224,-.395],[.352,-.28],[.323,-.262],[-.217,-.282]],.418,.033)
  for(let s of signs)rod(h,'bone',[s*.32,-.248,.432],[s*.369,.083,.403],.049,.002,8)
 }
 for(let j=-4;j<=4;j++){
  let y=-.067+(.044*Math.cos(j*3))
  rod(h,'bone',[j*.069,-.204,.454-.004*j*j],[j*.077,y,.427-.004*j*j],.04,.004,9)
 }
 ball(h,hide,0,.018,.288,.136,.071,.093)
 for(const s of signs)ball(h,'seam',s*.051,0,.373,.025,.014,.009)
}
function collector(b){
 loft(b,0x452038,[[-.071,.285,.171],[.295,.226,.154],[.789,.364,.176],[.94,.338,.153]])
 for(const s of signs){
  const q=group(b);q.scale.x=s
  plate(q,uniform,[[.029,.303],[.283,.293],[.596,-.814],[.281,-.627],[.087,-.951]],-.047,.201)
  plate(q,0x774158,[[.039,.195],[.391,.806],[.52,1.219],[.144,.939]],.134,.077)
  wire(q,gold,[[.019,.202,.196],[.308,.769,.189],[.5,1.18,.187]],.015)
  for(let i=0;i<5;i++)stud(q,.082+i*.023,.328+i*.1,.189)
 }
 const h=group(b,0,1.092,.061);h.rotation.y=-.57
 loft(h,black,[[-.312,.043,.062,0,.133],[-.051,.177,.141],[.145,.222,.202],[.208,.118,.114]],.67)
 for(const s of signs){
  const q=group(h);q.scale.x=s
  const p=[[.144,.104,0],[.321,.213,.011],[.398,.419,-.03],[.411,.59,-.109],[.332,.852,-.153]]
  for(let i=0;i<4;i++){
   rod(q,i===3?gold:'bone',p[i],p[i+1],.116-.026*i,.102-.033*i,10)
   if(i<3)ball(q,iron,...p[i+1],.107-.025*i)
  }
  rod(q,lit(0xff7ddc),[.02,.015,.162],[.161,.09,.133],.014,.022)
 }
 wire(b,'leather',[[0,.201,-.146],[.541,-.497,-.133],[.964,-.531,0],[1.074,.047,.112],[.972,.161,.137]],.037)
 plate(b,black,[[.881,.318],[1.127,.115],[.971,.157],[.91,.041]],.123)
}

export function foe(parent,id,pose='idle',variant=0){
 const watch=pose==='watch',hit=pose==='hit',strike=pose==='attack',kn=id==='knight',lord=id==='lord',dead=id==='attendant'||lord,
 brute=id==='brute'||id==='tagalong',devil=id==='bailiff',levy=id==='trooper'
 const hip=kn?1.442:dead?1.593:brute?1.088:devil?1.533:1.226
 const g=group(parent)
 const b=group(g,strike?-.398:hit?.292:0,hip-(strike?.263:hit?.41:0),0)
 b.rotation.z=strike?.396:hit?-.824:brute?.238:dead?.118:.043
 b.rotation.y=brute?-.158:-.242
 if(watch)b.rotation.set(0,0,0)
 if(kn)knight(b,watch)
 if(dead)keeper(b,lord)
 if(levy)trooper(b,variant)
 if(brute)butcher(b,id==='tagalong')
 if(devil)collector(b)
 const span=watch?.417:kn?.515:brute?.683:dead?.265:.302
 for(const s of signs){
  const x=s*span*(strike?1.498:hit?1.283:1)
  const z=s<0?.092:-.104
  const top=[b.position.x+s*span*.543,b.position.y,z]
  const knee=[x-(watch?0:.112)-(s<0&&strike?.238:0)+(hit?s*.23:0),hip*(hit?.226:.488),z+(hit?.429:.087)]
  const foot=[x,.174,z]
  if(devil){
   const heel=[x+.069,.375,z]
   rod(g,black,heel,[x-.069,.081,z+.05],.061,.148,7)
   for(const toe of signs)box(g,iron,x-.075,.063,z+.05+toe*.068,.222,.122,.119,.065)
   rod(g,uniform,knee,heel,.144,.072)
   cloth(g,uniform,top,knee,.14,.091)
  }else{
   const shoe=boot(g,x,0,z,watch?s*.249:s===1?.08:-.839,kn?graphite:'coal')
   if(kn||brute)shoe.scale.set(1.72,1.218,1.481)
   if(dead)shoe.scale.set(.685,.839,.837)
   if(dead){
    rod(g,iron,top,knee,.078,.055)
    rod(g,steel,knee,foot,.083,.049)
    ball(g,iron,...knee,.104);stud(g,knee[0],knee[1],knee[2]+.086,.041)
   }else{
    cloth(g,kn?slate:'coal',top,knee,kn||brute?.233:.148,kn||brute?.188:.11)
    rod(g,kn?graphite:brute?iron:'leather',foot,knee,kn||brute?.17:.107,kn||brute?.225:.134)
    ball(g,kn?graphite:brute?'coal':army,...knee,kn||brute?.232:.132)
    if(kn||brute){
     const [a,y,d]=knee
     if(kn){
      rod(g,graphite,foot,knee,.289,.226,9)
      for(let i=0;i<5;i++)rod(g,slate,mix(foot,knee,.126*i),mix(foot,knee,.126*i+.044),.292-.013*i)
      rod(g,edge,[x+s*.246,.24,.139],[a+s*.213,y,.171],.052)
     }
     plate(g,kn?graphite:iron,[[a-.198,y-.04],[a,y+.197],[a+.197,y-.04],[a,y-.232]],d+.192,.081,.018)
     stud(g,a,y,d+.231,.039)
     rod(g,kn?slate:gold,mix(foot,knee,.268),mix(foot,knee,.347),.194)
    }
   }
  }
 }
 const noWeapon=lord||id==='tagalong'
 const angle=watch?Math.PI:(strike?(kn?1.46:1.189):hit?.237:levy?.974:kn?.273:brute?.63:.328)
 const x=watch?0:hit?(brute?-1.141:-.98):kn?-.832:levy?-.346:brute?-1.153:-.603,y=watch?.139:hit?.108:kn?.51:brute?.397:levy?.385:.358
 const tool=noWeapon?null:weapon(b,id,angle)
 // The lower ferrule of a grounded hammer stops below the face.
 if(watch)tool.scale.y=.898
 if(tool)tool.position.set(x,y,brute?.598:kn?.792:.403)
 for(const s of signs){
  const shoulder=[s*(kn?.556:brute?.648:.293),kn?.763:brute?.832:.771,.042]
  const one=brute||dead||devil
  const w=s<0?(one?0:.254):kn?-.534:-.425
  const grip=noWeapon||one&&s>0?
   [s*(hit?.821:strike?lord?.917:.727:.603)-(strike?.279:0),strike?.845:hit?.876:lord?.262:-.062,.341]:
   [x-w*Math.sin(angle),y+w*Math.cos(angle),tool.position.z]
  if(watch)grip.splice(0,3,0,s<0?.74:.399,.792)
  if(lord&&strike&&s<0)grip.splice(0,3,-1.414,.206,.674)
  if(hit&&one&&s>0)grip.splice(0,3,.839,1.394,.234)
  const elbow=watch?[s*.651,.318,.412]:
   [(shoulder[0]+grip[0])*.5+s*(one?.189:.142),.301+(hit?.168:0),kn?.661:.233]
  const clothTone=brute?hide:levy?army:devil?uniform:lord?frock:watchCoat
  const r=kn?.239:brute?.261:dead?.093:.115
  if(kn){
   // Naked knuckle and piston instead of an outer shoulder shell.
   disc(b,graphite,...shoulder,.11,.229)
   rod(b,slate,shoulder,elbow,.117,.183)
   for(const d of signs){
    const end=elbow.map((v,i)=>i===0?v+.112*d:v)
    const pin=shoulder.map((v,i)=>i===0?v+.086*d:v)
    rod(b,edge,pin,end,.032,.044)
    rod(b,graphite,mix(pin,end,.367),end,.057,.065)
   }
   ball(b,graphite,...elbow,.191,.172,.196)
   rod(b,graphite,elbow,grip,.207,.143,9)
   for(let i=0;i<4;i++)rod(b,slate,mix(elbow,grip,.18*i),mix(elbow,grip,.18*i+.071),.21-.01*i)
  }else{
   cloth(b,clothTone,shoulder,elbow,r,r*.775)
   cloth(b,dead?iron:clothTone,elbow,grip,r*.841,r*.68)
  }
  rod(b,kn?edge:levy?'leather':gold,mix(elbow,grip,.713),mix(elbow,grip,.81),r*.873)
  if(lord){
   let seize=strike&&s<0
   const hand=palm(b,0xaca796,...grip,seize?2.76:1.31,seize?.078:.044,1.84)
   hand.rotation.z=seize?-1.68:hit?2.77:s*.276
   hand.scale.x*=-s
  }else fist(b,grip,brute?hide:kn?graphite:dead?steel:'leather',brute?1.398:kn?1.158:.786)
 }
 if(id==='tagalong'){
  const piece=group(b,0,-.109,.449);piece.rotation.z=.184
  plate(piece,'yellow',[[-.61,.142],[.336,.096],[.197,-.013],[.432,-.173],[-.547,-.187]],0,.077)
  disc(piece,iron,-.369,.097,.092,.109,.123);stud(piece,-.369,.097,.165,.064)
 }
 if(brute&&tool){
  const q=group(b,1.071,hit?.215:-.139,.326)
  wire(q,iron,[[-.578,-q.position.y,.064],[-.396,.096,0],[-.331,.133,0]],.043)
  wire(q,steel,[[-.331,.133,0],[-.088,.039,0],[0,-.27,0],[.168,-.494,0],[.362,-.367,0],[.377,-.241,0]],.04)
  rod(q,silver,[.377,-.241,0],[.296,-.019,0],.054,.001,8)
 }
 return g
}
