import * as T from 'three'
import {flesh,nap,dye,velvetCloth,group,box,ball,rod,wire,disc,hoop,plate,loft,metal,lit,stud,signs,cloth,boot,mix,palm} from './forge.js'

export function wheel(g,x,y,z,r=.096){
 const q=group(g,x,y,z)
 q.scale.setScalar(r)
 disc(q,'coal',0,0,0,1,.96)
 disc(q,'bone',0,0,0,.94,1.02)
 for(const s of signs){
  hoop(q,metal('brass'),0,0,.51*s,.72,.095)
  disc(q,'seam',0,0,.53*s,.49,.09)
  disc(q,metal('steel'),0,0,.58*s,.28,.09)
 }
 return q
}
export function crack(g,x,y,z,scale=1){
 const q=group(g,x,y,z);q.scale.setScalar(scale)
 const path=[[-.22,.082,0],[-.103,.018,0],[-.045,.052,0],[.053,-.015,0],[.167,.016,0],[.238,-.052,0]]
 wire(q,lit(0x9240ff),path,.041)
 wire(q,lit(0xe8bdff),path,.026)
 wire(q,lit(0x060315),path.map(([x,y])=>[x,y,.023]),.019)
}
export function board(parent,velvet=false,debt=0){
 const g=group(parent)
 const p=[[-1.05,.112],[-1.02,.055],[-.745,-.05],[.74,-.05],[1.04,.055],[1.06,.126],[.72,.018],[-.71,.018]]
 plate(g,velvet?'black':'deck',p,0,.406,.017)
 for(const s of signs){
  let x=.608*s
  box(g,metal('iron'),x,-.086,0,.21,.083,.23)
  disc(g,metal('steel'),x,-.14,0,.047,.448)
  box(g,'coal',x,-.146,0,.076,.032,.46)
  for(const t of signs){
   wheel(g,x,-.147,t*.207)
   box(g,'seam',x+s*.045,.037,t*.092,.024,.009,.024)
  }
  rod(g,metal('brass'),[s*.726,.037,0],[s*1.033,.143,0],.012)
 }
 box(g,'coal',0,.034,0,1.48,.013,.385)
 box(g,velvet?'brass':lit(0xc4c5a4),0,-.022,.212,1.49,.022,.01)
 for(let i=0;i<debt;i++)crack(g,(i-(debt-1)*.5)*.34,-.013,.218,.79)
 return g
}

function hair(g,c,pts,r){
 for(let j=1;j<pts.length;j++){
  let d=r*(1-(j-1)/pts.length)
  rod(g,c,pts[j-1],pts[j],d,j===pts.length-1?.004:d*.92)
  if(j>1)ball(g,c,...pts[j-1],d)
 }
}
export function face(parent,who){
 const sell=who==='villain', kid=who==='player', hat=who==='trooper'
 const g=group(parent),skin=sell?flesh(0xe9af8a):hat?0xac8066:flesh(0xd39770)
 const h=sell?nap(0x2c1f22):0x2c1e28
 loft(g,skin,[[-.267,.064,.067,0,.092],[-.211,.14,.136,0,.067],[-.167,.174,.155,0,.041],[-.07,.202,.191,0,.027],[-.04,.205,.207,0,.023],[.027,.207,.194,0,.017],[.093,.216,.206,0,.015],[.203,.177,.189],[.252,.091,.099]],.69,16)
 if(sell)g.scale.set(.935,.978,1.016)
 if(kid)g.scale.setScalar(.864)
 for(const s of signs){
  ball(g,skin,s*.218,-.042,.001,.042,.07,.036)
  if(!hat)hoop(g,metal('brass'),s*.231,-.116,.014,.034,.008)
  const eye=group(g,s*.093,-.006,.219);eye.rotation.y=s*.32
  // A shaded sclera, dark iris and upper lid, with no emission or floor tint.
  const high=kid?.021:.014
  const lid=flesh(sell?0x553339:0x452226)
  ball(eye,lid,0,0,0,.068,high*1.32,.012,-s*.085)
  ball(eye,flesh(sell?0xc6b3a8:0xc2b3a0),0,-.003,.009,.049,high*.86,.007,-s*.066)
  ball(eye,flesh(sell?0x25212a:0x392428),kid?.012:-.011,0,.016,kid?.021:.015,high,.006)
  wire(eye,h,[[-s*.055,.002,.016],[0,high*.78,.016],[s*.064,.006,.009]],.004)
  wire(eye,h,[[-s*.049,sell?.047:.04,.003],[s*.017,sell?.043:.059,.005],[s*.063,sell?.037:.049,.009]],sell?.009:.012)
  if(sell){
   ball(eye,flesh(0xa66c5c),0,.028,-.004,.065,.027,.005,-s*.21)
   wire(eye,flesh(0x8d544e),[[-.026,-.025,.004],[s*.018,-.03,.01],[s*.061,-.018,.002]],.006)
   for(let i=0;i<2;i++)rod(eye,flesh(0x844645),[s*.053,-.009-i*.011,0],[s*.079,-.002-i*.016,-.009],.003,.001)
  }
  if(kid)for(let i=0;i<3;i++)ball(eye,'leather',i*.014*s,-.067+i%2*.011,-.002,.005)
 }
 loft(g,skin,[[-.091,.036,.019,0,.227],[-.074,.029,.042,0,.227],[.051,.016,.025,0,.199]],.57,8)
 if(sell){
  wire(g,flesh(0x955646),[[-.074,-.141,.209],[-.016,-.152,.216],[.033,-.148,.217],[.076,-.137,.209]],.009)
  wire(g,flesh(0x572e2c),[[-.071,-.14,.212],[0,-.149,.228],[.075,-.137,.212]],.004)
 }else{
  wire(g,flesh(0x591f23),[[-.067,kid?-.131:-.157,.215],[0,-.146,.224],[.052,kid?-.12:-.158,.213]],.008)
  if(kid)rod(g,flesh(0xe6cfba),[-.034,-.137,.218],[.032,-.13,.218],.006)
 }
 if(hat)return g
 ball(g,h,0,.095,-.078,.253,.237,.227)
 for(let i=0;i<8;i++){
  let t=(i-3.5)/4
  if(sell){
   const z=.225-.14*t*t
   hair(g,h,[[t*.156-.036,.241,.041],[t*.165-.02,.241+.038*Math.cos(t*3),.152-.067*t*t],[t*.184+.081,.198+.048*Math.sin(i*.93),z-.03],[t*.165+.119,.091+.066*Math.cos(i*.72),z-.016]],.061)
   continue
  }
  hair(g,h,[[t*.12,.207,.066],[t*.205,.16,.178-.1*t*t],[t*.222+(sell?.064:-.05),.063+.04*Math.cos(i*1.3),.24-.144*t*t]],.076)
 }
 if(kid){
  for(let i=0;i<4;i++)hair(g,h,[[-.12,.055,-.17],[-.36,.04-i*.05,-.24],[-.6,.113-i*.058,-.3],[-.82+i*.035,.084-i*.051,-.31]],.111)
  for(const s of signs)hair(g,h,[[.185*s,.13,.06],[.232*s,-.08,.112],[.207*s,-.261,.117]],.064)
  loft(g,'enamel',[[.132,.269,.258],[.215,.289,.27],[.336,.244,.227,-.022],[.414,.138,.152,-.094],[.417,.039,.061,-.174]],1)
  loft(g,0x1c4b56,[[.126,.278,.269],[.151,.296,.285],[.23,.284,.279]],1)
  box(g,'paper',-.102,.182,.266,.107,.077,.018,.066)
 }else{
  for(const s of signs)hair(g,h,[[s*.152,.23,.04],[s*.206,.046,.08],[s*.215,-.22,-.012],[s*.13,-.422,-.08]],.085)
  for(let j=0;j<8;j++)hair(g,h,[[.09,.268,0],[.144+j*.012,.134,.151],[.163+j*.008,-.138,.177-j*.019],[.245-j*.009,-.403-j*.014,-.008]],.042)
  hair(g,nap(0xaf9f93),[[.064,.241,.184],[.169,.154,.203],[.183,.042,.206]],.022)
  hair(g,h,[[.024,.257,.17],[.141,.188,.236],[.174,.015,.177]],.026)
 }
 return g
}
function hand(g,p,s,c){
 const q=palm(g,c,...p,.85,.041,.77)
 q.rotation.z=.35*s;q.scale.x*=-s
}

// Hip height, forward tuck, kicktail angle, deck yaw, elbows and hands.
const keys={
 idle:[1.121,.019,0,-.06,[-.36,.29],[-.312,-.144],[.343,.222],[.32,-.164]],
 attack:[.692,-.85,.398,-.193,[-.471,.175],[-.891,.295],[.851,.308],[1.304,.367]],
 roll:[.897,-.603,.018,-.178,[-.456,.24],[-.872,.041],[.65,.313],[.994,-.021]],
 pop:[1.16,.13,.58,-.15,[-.691,.576],[-.969,.648],[.62,.83],[.92,1.14]],
 spin:[.816,-.502,-.31,.15,[-.501,.058],[-.214,.586],[.689,.642],[.923,.871]],
 grab:[.74,.587,.332,-.145,[-.548,-.168],[-.98,.11],[.392,1.01],[.282,1.521]],
 grind:[.898,-.165,0,.785,[-.709,.731],[-1.206,.964],[.723,.586],[1.248,.431]],
 land:[.611,-.862,-.017,-.236,[-.45,.109],[-.728,-.329],[.658,-.034],[.694,-.55]],
 hit:[.918,1.114,-.523,.114,[-.92,.176],[-1.346,.536],[-.141,.921],[.282,1.191]],
 flip:[1.22,-.22,-.234,.033,[-.598,.456],[-.84,.852],[.66,.925],[.925,.96]]
}
export function scuff(parent,pose='roll',debt=0){
 
 
 const g=group(parent)
 const [y,lean,tip,yaw,...p]=keys[pose]
 const deck=board(g,false,debt)
 if(pose==='grind'){
  const bar=group(g,0,.14,0)
  bar.rotation.y=-.785
  rod(bar,metal('steel'),[-1.29,0,0],[1.29,0,0],.071)
  rod(bar,lit(0xd6ca82),[-1.29,.059,.02],[1.29,.059,.02],.012)
  for(let s of signs)rod(bar,metal('iron'),[s*1.06,0,0],[s*1.06,-.364,0],.058)
 }
 if(pose==='spin')g.rotation.y=2.319

 deck.rotation.order='YXZ';deck.rotation.set(pose==='flip'?2.46:0,yaw,tip)
 deck.position.y=.244+Math.abs(Math.sin(tip))*.633
 const hip=group(g,pose==='grab'?-.15:0,y+.242,0)
 const body=group(hip);body.rotation.z=lean;body.rotation.y=pose==='spin'?-.71:.23
 for(let i=0;i<2;i++){
  const s=signs[i],a=[s*.147,.04,0]
  const foot=new T.Vector3(s*.489,.04,0).applyEuler(deck.rotation).add(deck.position)
  if(pose==='flip')foot.set(s*.64,.705+s*.172,0)
  const shoe=boot(g,...foot.toArray(),(s<0?-.22:.67)+yaw,'bone')
  shoe.scale.set(.71,.8,.78);shoe.rotation.z=tip
  box(shoe,'enamel',0,.139,.293,.289,.054,.02)
  const b=foot.sub(hip.position).add(new T.Vector3(0,.15,0)).toArray()
  const knee=[s*(pose==='land'?.544:.386)+.09,(b[1]+.111)/2, y<.92?.425:.245]
  cloth(hip,'coal',a,knee,.157,.127)
  cloth(hip,0x313346,knee,b,.13,.088)
  rod(hip,'enamel',mix(knee,b,.69),b,.104,.086)
  box(hip,0x5e7779,knee[0],knee[1],knee[2]+.116,.128,.132,.025,.18*s)
  const elbow=[...p[2*i],i?-.13:.165],handAt=[...p[2*i+1],.16]
  const shoulder=new T.Vector3(s*.223,.573,.014).applyEuler(body.rotation).toArray()
  if(pose==='grab'&&!i)handAt.splice(0,3,...new T.Vector3(-.926,.06,.194).applyEuler(deck.rotation).add(deck.position).sub(hip.position).toArray())
  cloth(hip,'coat',shoulder,elbow,.134,.105)
  rod(hip,flesh(0xd39770),elbow,handAt,.082,.055)
  ball(hip,flesh(0xd39770),...elbow,.086)
  ball(hip,'scar',elbow[0],elbow[1],elbow[2]+.079,.045,.032,.013)
  rod(hip,'enamel',mix(elbow,handAt,.655),handAt,.078,.073)
  hand(hip,handAt,s,'coal')
 }
 loft(body,'coat',[[-.174,.349,.254,-.057,-.018],[-.089,.36,.25,-.042],[.166,.244,.17],[.451,.283,.195],[.59,.255,.18],[.665,.147,.111]])
 ball(body,0x1e616a,-.167,.612,-.118,.28,.189,.238)
 wire(body,'coal',[[.025,-.162,.235],[0,.151,.176],[0,.44,.2],[.024,.63,.137]],.018)
 wire(body,'leather',[[-.228,-.088,.212],[-.077,.144,.183],[.139,.5,.19],[.167,.66,.045]],.046)
 box(body,'paper',-.158,.368,.183,.139,.115,.025,.181)
 box(body,'enamel',.172,.056,.184,.117,.096,.022,-.16)
 const bag=group(body,-.296,.33,-.195);bag.rotation.z=-.181
 box(bag,0x6e433b,0,0,0,.287,.509,.325)
 box(bag,metal('brass'),0,-.03,.155,.309,.096,.027)
 box(bag,'paper',0,.287,0,.2,.126,.269,.11)
 for(let s of signs){
  box(bag,'leather',s*.1,0,-.176,.031,.509,.026)
  box(bag,metal('brass'),s*.1,-.06,-.195,.046,.038,.021)
 }
 box(bag,0x4a3133,0,.138,-.17,.284,.155,.047)
 for(let i=0;i<3;i++)box(bag,'leather',-.1,.263+.028*i,.004,.012,.008,.255)
 ball(body,0x902832,0,.672,0,.25,.106,.216)
 plate(body,0xa13136,[[-.135,.741],[-.489,.842],[-.69,.772],[-.608,.68],[-.747,.611],[-.536,.694],[-.14,.584]],-.18,.046)
 for(let i=0;i<4;i++)wire(body,0x306373,[[-.24,.13*i-.134,.174],[-.098,.108*i-.078,.242],[.117,.09*i-.126,.196]],.013)
 const head=face(group(body,.016,.925,.056),'player')
 head.rotation.y=pose==='spin'?-.87:.498;head.rotation.z=-lean*.62;head.rotation.x=.105
 return g
}

export function velvet(parent,seat=false){
 const g=group(parent), y=seat?1.04:1.616
 const pelvis=group(g,seat?0:.112,y,0)
 const h=group(pelvis)
 h.rotation.order='ZYX'
 h.rotation.set(seat?.09:.084,seat?-.28:-.515,seat?.043:.251)
 const coat=velvetCloth(0x111213)
 const deck=board(g,true,1)
 deck.position.set(0,seat?1.24:.318,seat?.388:0)
 deck.rotation.set(seat?.768:0,seat?-.257:-.254,seat?.064:0)
 loft(h,coat,[[-.116,.274,.195],[.274,.22,.164],[.7,.277,.18],[.944,.362,.183],[1.033,.168,.113]])
 for(const s of signs){
  // Heel over the back bolts. Front knee tracks out over the turned toe.
  const f=seat?[s*.314,-.98,.522]:[s*.547-.112,.355-y,s*.14]
  const k=seat?[s*.24,-.061,.556]:s<0?[-.737,-.578,.095]:[.215,-.583,.401]
  const leg=seat?h:pelvis
  const shoe=boot(leg,...f,seat?s*.51:s<0?-1.011:-.18,velvetCloth(0x242526,.3))
  shoe.scale.setScalar(.814)
  const heel=mix(f,k,.217)
  cloth(leg,velvetCloth(0x27282a),[s*.139,0,0],k,.139,.106)
  cloth(leg,velvetCloth(0x1e2022),k,heel,.104,.084)
  const drift=seat?0:.428
  plate(h,coat,[[0,.4],[.261*s,.533],[s*.419+drift,-.763],[s*.16+drift,-.529]],-.133,.182)
  const e=seat?[s*.384,.478,.062]:s<0?[-.641,.609,.117]:[.707,.63,-.005]
  const w=seat?[s*.607,.208,.611]:s<0?[-1.009,.414,.356]:[1.115,.514,-.067]
  cloth(h,coat,[s*.325,.899,0],e,.116,.098)
  cloth(h,coat,e,w,.094,.072)
  ball(h,velvetCloth(0x1a1c1d,1),...e,.099,.13,.113)
  const a=palm(h,flesh(0xd09e7e),...w,1.19,.035,1.03)
  a.scale.x*=-s;a.rotation.z=seat?s*.38:s*.981
  for(let i=0;i<3;i++)rod(h,velvetCloth(0x393a3a,.15),mix(e,w,.75+i*.07),mix(e,w,.775+i*.07),.083)
  plate(h,velvetCloth(0x101112),[[s*.22,.446],[s*.44+drift,-.953],[s*.37+drift,-.857],[s*.172+drift,-.913],[s*.082,.019]],-.028,.086)
  plate(h,velvetCloth(0x292b2c,.14),[[s*.175,1.116],[s*.321,.917],[s*.289,.856],[s*.323,.793],[0,.38]],.184)
 }
 plate(h,dye(0x938573),[[-.145,1],[0,.579],[.14,1]],.19)
 rod(h,flesh(0xd09e7e),[0,.961,0],[0,1.262,0],.106)
 for(let i=0;i<4;i++)stud(h,.012,.418-i*.107,.195,.018)
 const head=face(group(h,-.016,1.279,.009),'villain')
 head.rotation.set(seat?.109:.024,seat?-.239:-.316,seat?-.114:-.232)
 return g
}
