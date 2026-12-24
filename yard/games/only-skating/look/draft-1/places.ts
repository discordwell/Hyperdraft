import {Node,V,D,group,rot,box,oval,cyl,rod,wire,ring,plate,form,iron,black,spark,random,decal,paper,noise,bloom,haze} from './iron'
export const stone='a272b34',slate='a353941',dark='m26262c'
const sides=[-1,1]
export function clouds(w:number,h:number,act=1){
  const c=paper(w,h),r=random(8879),g=c.createLinearGradient(0,0,0,h)
  const [top,mid,low]=act===2?['#435059','#85959b','#95a6b0']:act===3?['#42749e','#4b85b4','#7294af']:['#1e3346','#536e88','#7395a9']
  g.addColorStop(0,top);g.addColorStop(.33,mid);g.addColorStop(.65,low)
  c.fillStyle=g;c.fillRect(0,0,w,h)
  if(act!==3){
    c.globalCompositeOperation='soft-light'
    for(let i=4;i<512;i*=2){
      c.globalAlpha=.205;c.drawImage(noise(i),0,0,w,h*.72)
    }
    c.globalCompositeOperation='screen';c.globalAlpha=1
    for(let i=0;i<16;i++)bloom(c,r()*w,h*(.21+r()*.27),w*(.08+r()*.27),'#b6daf3',.12,.31)
  }
  return c
}
export function mist(p:Node,x:number,y:number,z:number,w:number,h:number,color='#a0c9fa',a=.65){
  const c=paper(512,128)
  bloom(c,256,64,252,color,a,.25)
  decal(p,c,x,y,z,w,h,true)
}
export function beam(p:Node,x:number,y:number,z:number,angle:number,l=17,a=.56){
  // Integrate a bell-shaped density across each beam. As the cone
  // opens its core thins out, breaking into patches of lit vapour.
  const c=paper(256,768),img=c.createImageData(256,768)
  const cloud=paper(256,768)
  for(const f of [5,11,27,49]){
    cloud.globalAlpha=f===5?1:.29
    cloud.drawImage(noise(f,x*871),0,0,256,768)
  }
  const data=cloud.getImageData(0,0,256,768).data
  for(let j=0;j<768;j++)for(let i=0;i<256;i++){
    const t=1-j/768,u=(i-128)/(3+39*t),q=(j*256+i)*4
    const d=Math.exp(-u*u*.73)*.69+.31*Math.exp(-u*u*.155)
    const strength=Math.min(1,(1-t)**1.76*1.02)*Math.min(1,t*95)*(.59+data[q]/308)
    img.data.set([187,223,251,Math.min(255,255*d*a*strength*.74)],q)
  }
  c.putImageData(img,0,0)
  bloom(c,128,752,51,'#b6e7ff',.58);bloom(c,128,751,15,'#eafaff',1)
  const g1=rot(group(p,x,y,z),0,0,angle)
  decal(g1,c,0,l/2,0,l*.356,l,true)
}
export function chain(p:Node,a:V,b:V,n:number,r:number,droop=0){
  for(let i=0;i<=n;i++){
    const t=i/n
    const q=ring(p,iron,a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-4*droop*t*(1-t),a[2]+(b[2]-a[2])*t,r,r*.31,12)
    q.scale.y=1.64
    rot(q,0,i%2?62:0,-Math.atan2(b[0]-a[0],b[1]-a[1]-4*droop*(1-2*t))/D)
  }
}
export function lancet(p:Node,x:number,y:number,z:number,w:number,h:number,m=black){
  const a=group(p,x,y,z)
  plate(a,m,[[-w/2,0],[-w/2,h*.69],[-w*.38,h*.82],[0,h],[w*.38,h*.82],[w/2,h*.69],[w/2,0]],0,.028,0)
  for(const s of sides)rod(a,slate,[s*w*.55,h*.72,0],[0,h*1.02,0],w*.082,.05*w,5)
  return a
}
function tower(p:Node,x:number,y:number,z:number,w:number,full=true){
  const t=group(p,x,y,z)
  t.scale.setScalar(w)
  box(t,stone,0,-10,0,1,20,1)
  // Slate lancet roofs step back at the belfry, with vertical stone ribs.
  box(t,stone,0,.174,0,.88,.442,.899)
  for(const s of sides){
    box(t,black,s*.176,.211,.457,.184,.348,.03)
    rod(t,iron,[s*.382,.371,.427],[0,1.77,0],.037,.006,5)
    box(t,stone,s*.31,.25,.491,.077,.61,.104)
  }
  cyl(t,stone,0,.47,0,.614,.117,.575,8)
  cyl(t,dark,0,1.123,0,.575,1.262,.031,8)
  cyl(t,stone,0,.906,0,.41,.072,.394,8)
  rod(t,iron,[0,1.59,0],[0,2.13,0],.033,0)
  if(!full){
    for(const s of sides){
      box(t,stone,s*.49,-.65,.395,.13,2.16,.21)
      cyl(t,iron,s*.49,.79,.395,.094,.88,.003,5)
      rod(t,stone,[s*.54,-.42,0],[s*.94,-1.19,0],.061,.128,5)
    }
    return
  }
  // Paired pipe runs on the masonry, corbel brackets and tattered screens.
  for(let i=0;i<2;i++){
    const x=.45+i*.087
    rod(t,dark,[x,-2.69,.666],[x,-.38,.666],.036)
    for(let j=0;j<6;j++)cyl(t,iron,x,-.37-j*.41,.666,.048,.073)
  }
  rod(t,dark,[-.486,-.24,.649],[-1.084,-.24,.647],.034)
  plate(t,'#4c3837',[[-1.049,-.258],[-.613,-.258],[-.593,-.791],[-.734,-1.326],[-.741,-1.046],[-.938,-1.443],[-.883,-1.162],[-1.081,-1.394],[-1.022,-.79]],.653,.019,0)
  for(const y of [-.02,-.16,-1.42,-1.54,-2.61])box(t,slate,0,y,0,1.19,.074,1.16)
  for(const s of sides){
    for(const f of sides){
      box(t,stone,s*.485,-1.19,f*.5,.17,3.63,.18)
      cyl(t,iron,s*.485,.64,f*.5,.136,.85,.004,5)
      if(f>0)for(let i=0;i<3;i++)box(t,slate,s*.485,i*.26-.43,.51,.211,.053,.225)
    }
    rod(t,stone,[s*.4,.18,.526],[0,.92,.374],.044)
    rod(t,stone,[s*.48,-.97,.06],[s*1.03,-1.51,.06],.085,.14,6)
    box(t,stone,s*.97,-7.24,.06,.14,12.25,.176)
    cyl(t,slate,s*.97,-.95,.06,.118,.53,.002,5)
  }
  const r=random(22+x*427)
  for(let k=0;k<2;k++){
    for(let i=-2;i<=2;i++){
      const h=.88-.12*Math.abs(i)
      const a=lancet(t,i*.144,-1.198-k*1.12,.523,.118,h)
      for(let j=0;j<6;j++)if(r()>.29)box(a,r()<.66?spark:'!d29950',.064*(r()-.5),.036+j*.077,.023,.03,.048,.014)
      box(a,iron,0,h*.43,.025,.009,h*.68,.011)
    }
    ring(t,iron,0,-.287-k*1.12,.55,.102,.019,12)
    for(let j=0;j<4;j++)rot(box(t,iron,0,-.287-k*1.12,.55,.197,.015,.012),0,0,j*45)
  }
}
function saint(p:Node,x:number,y:number,z:number,s:number){
  const t=group(p,x,y,z);t.scale.setScalar(s)
  form(t,'#4d5356',[[0,.37,.21],[.09,.32,.221],[1.19,.207,.173],[1.59,.367,.221],[1.7,.24,.214],[1.78,.133]],16,.79,.22)
  for(const a of sides){
    for(let j=0;j<4;j++)box(t,stone,.305*a,1.588-j*.067,0,.271,.153,.434,.051)
    rod(t,slate,[a*.374,1.45,0],[a*.343,1.026,.23],.12,.139)
    rod(t,slate,[a*.343,1.026,.23],[a*.045,1.27,.395],.134,.109)
    oval(t,stone,a*.069,1.26,.41,.11)
    rod(t,stone,[a*.21,1,.139],[a*.318,.051,.212],.038,.053,5)
  }
  form(t,stone,[[1.708,.149],[1.782,.167],[1.95,.14],[2.078,.1],[2.11,.02]])
  plate(t,black,[[-.109,1.727],[-.094,1.917],[0,2.033],[.094,1.917],[.109,1.727],[0,1.669]],.164,.024)
  form(t,'#54565a',[[1.756,.031,.042,.158],[1.807,.067,.043,.158],[1.881,.073,.041,.152],[1.906,.045,.03,.152]],8,.68)
  for(const k of sides){
    rod(t,'#56585d',[k*.126,1.681,.156],[k*.113,1.92,.182],.043,.037,6)
    rod(t,slate,[k*.113,1.92,.182],[0,2.058,.116],.037,.03,6)
    for(let i=0;i<3;i++)rod(t,'#505057',[k*(.13+i*.06),1.597,.242],[k*.031,1.44-i*.078,.249],.031)
    rod(t,'#57585b',[0,1.105,.48],[k*.334,1.167,.48],.038,.021,5)
  }
  plate(t,'#a4aaaf',[[-.086,1.127],[0,.018],[.086,1.127]],.445,.062)
  box(t,'#8d9497',0,1.119,.444,.615,.057,.111)
  cyl(t,iron,0,1.325,.427,.042,.373)
  box(t,stone,0,-4,0,1,8,.81)
  for(let j=0;j<4;j++)box(t,slate,0,.04-j*.078,0,1.19-j*.059,.06,1.13)
}
function smokestack(p:Node,x:number,y:number,z:number,s:number){
  const t=group(p,x,y,z);t.scale.setScalar(s)
  cyl(t,stone,0,-5,0,.56,10,.34)
  cyl(t,stone,0,-17,0,.74,14,.56)
  for(const y of [0,-.26,-1.81,-1.98,-3.1,-5])cyl(t,dark,0,y,0,.44-y*.02,.117)
  for(const k of sides)rod(t,iron,[k*.137,-5,.43],[k*.137,-.16,.43],.03)
  for(let j=0;j<23;j++)box(t,dark,0,-.25-j*.208,.433,.28,.028,.033)
  const c=paper(340,512),r=random(x*7421)
  for(let i=0;i<280;i++){
    const n=i/280
    bloom(c,59+n*n*191+(r()-.5)*(19+141*n),508-444*n,13+r()*19+n*55,i%6?'#1b2935':'#5e7483',.32*(1-n))
  }
  decal(t,c,1.92,4,.01,5.9,8.3)
}
function siren(p:Node,x:number,y:number,z:number){
  const t=group(p,x,y,z)
  cyl(t,dark,0,-3.04,0,.054,6.58)
  for(let j=0;j<2;j++)for(const s of sides){
    const a=rot(group(t,0,-.464*j,0),0,-s*24,s*-14)
    rod(a,dark,[0,0,0],[s*.51,0,0],.093,.242,12)
    rod(a,black,[s*.51,0,0],[s*.526,0,0],.205)
  }
  wire(t,black,[[0,-.164,0],[.189,-.591,0],[.029,-1.431,0]],.018)
}
// Carved hooks along each arris, silhouetted against the lit smoke.
function spire(p:Node,x:number,y:number,z:number,w:number,h:number,n:number){
  const t=group(p,x,y,z)
  cyl(t,dark,0,h*.49,0,w,h*.98,.005,8)
  for(const s of sides){
    rod(t,stone,[s*w,0,.019],[0,h,.019],w*.065,.01,5)
    for(let j=0;j<n;j++){
      const f=(j+.78)/(n+1),r=w*(.14-f*.045),x=s*w*(1-f)
      rod(t,iron,[x,h*f,0],[x+s*r*1.9,h*f+r*1.81,0],r*.83,r*.28,4)
    }
  }
  cyl(t,iron,0,h*.978,0,w*.085,h*.26,.001,6)
}
function flyer(p:Node,x:number,y:number,z:number,s:number){
  const t=group(p,x,y,z)
  t.scale.x=s
  // The open space below the strut is a pointed arch.
  plate(t,stone,[[0,.13],[1.75,-1.08],[1.75,-1.91],[1.49,-1.36],[1.19,-1.06],[.77,-.743],[.32,-.546],[0,-.52]],0,.266,.011)
  rod(t,slate,[0,.12,.12],[1.754,-1.072,.12],.079,.083,6)
  box(t,stone,1.75,-9.98,0,.362,18.48,.57)
  for(let j=0;j<5;j++){
    box(t,slate,1.75,-.761-j*.457,0,.491,.11,.636)
    cyl(t,iron,.29+j*.321,.034-j*.219,0,.059,.254,.004,5)
  }
  spire(t,1.75,-.733,0,.234,1.2,4)
}
function transept(p:Node,x:number,y:number,z:number){
  const t=group(p,x,y,z)
  box(t,stone,0,-3.76,-.58,2.98,9.21,1)
  plate(t,stone,[[-1.47,.66],[0,2.43],[1.47,.66]],-.49,.93,.014)
  const c=paper(512,512),r=random(772)
  c.translate(256,256)
  function circle(x:number,y:number,r:number,dye:string,edge=9){
    c.beginPath();c.arc(x,y,r,0,Math.PI*2)
    c.fillStyle=dye;c.fill();c.strokeStyle='#121e29';c.lineWidth=edge;c.stroke()
  }
  circle(0,0,247,'#607d99',18)
  circle(0,0,221,'#203344',10)
  for(let j=0;j<12;j++){
    c.rotate(Math.PI/6)
    c.beginPath();c.ellipse(0,135,25,72,0,0,Math.PI*2)
    c.fillStyle=j%3?'#d4eaff':'#8fbed7';c.fill()
    circle(0,162,17,'#ffe1a0',7)
    circle(39,88,11,'#e2ebf6',4)
    circle(53,200,22,'#a9defa',5)
    circle(53,200,8,'#ffd787',3)
  }
  circle(0,0,59,'#afd6e7',9)
  circle(0,0,31,'#ffdfa3',9)
  decal(t,c,0,0,.05,2.36,2.36)
  ring(t,slate,0,0,.065,1.19,.081,40)
  mist(t,0,0,.19,4.6,4.6,'#a0cce3',.22)
  for(let j=-3;j<=3;j++){
    const a=lancet(t,j*.283,-3.4,.04,.242,2.09)
    for(let i=0;i<9;i++)if(r()>.26)box(a,i%3?spark:'!e99849',0,.161+i*.164,.036,.085,.129,.022)
  }
  for(const s of sides){
    rod(t,slate,[s*1.52,.625,.036],[0,2.448,.036],.093,.082,6)
    box(t,slate,s*1.485,-2.68,.011,.312,7.631,.457)
    spire(t,s*1.485,1.117,.011,.26,1.477,5)
    flyer(t,s*1.527,.146,-.068,s)
  }
}
export function city(p:Node){
  haze('526f87',.037)
  const r=random(583)
  for(let i=0;i<45;i++)tower(p,r()*80-40,r()*9-1,-28-r()*14,.65+r()*2,false)
  for(const [x,y,z,w] of [[-14,6,-14,3],[-10,4,-21,2],[-7,7,-23,2.97],[-3.46,5.84,-22,1.46],[1.37,6.08,-25,2.07],[5,6,-21,2],[8,4,-16,1.72],[11.36,8,-17,3.8],[14,5,-21,1.6]])tower(p,x,y,z,w)
  for(const a of sides){
    tower(p,a*9.8,4.9,-9,2.4)
    saint(p,a*6.995,.879,-9.8,1.923)
    siren(p,a*(a<0?6.91:5.05),4.662,-11.48)
    for(let j=0;j<3;j++)smokestack(p,a*(2.18+j*3.03),5.335+(j%2)*2.42,-19-j,.86+j*.18)
    for(let j=0;j<3;j++)wire(p,black,[[a*11,7-j*.35,-8],[a*5,(a<0?5.63:4.68)-j*.32,-8],[a*.8,6.54-j*.34,-9],[-a*1.75,12,-10]],.023)
  }
  transept(p,-5.76,4.56,-14.36)
  for(const s of sides){
    const district=group(p,s*7.28,3.36,-11.08)
    flyer(district,s*.484,-.26,.1,s)
    spire(district,s*1.6,0,0,.486,1.774,5)
    box(district,stone,s*1.6,-7.98,0,.795,16,.905)
  }
  mist(p,-4,4.89,-17,24,8.73,'#accfee',.135)
  // A shorter row of stacks and a broken steeple stand on the near
  // bank of the gorge, in silhouette against the far-side flares.
  smokestack(p,2.81,4.492,-10.74,.82)
  smokestack(p,3.85,5.115,-10.92,.61)
  const belfry=group(p,-1.22,3.16,-10.81)
  box(belfry,stone,0,-8.69,0,.96,17.44,.856)
  for(const s of sides){
    box(belfry,slate,.406*s,.396,0,.182,1.126,.77)
    spire(belfry,.424*s,.872,.27,.114,.681,3)
    rod(belfry,slate,[s*.362,.522,.36],[0,.86,.36],.077)
  }
  box(belfry,slate,0,.887,0,1.087,.113,1.01)
  spire(belfry,0,.911,0,.56,1.72,6)
  cyl(belfry,'m655d53',0,.423,0,.256,.43,.114)
  cyl(belfry,'m897463',0,.213,0,.29,.09,.245)
  mist(p,5,5.15,-13.5,14,8.75,'#aed0ec',.231)
  chain(p,[-9.6,6,-7],[-1.84,7.82,-7],54,.065,2.4)
  beam(p,-5.43,1.92,-7.2,-63,14,.85);beam(p,5.12,2.81,-6.8,71,14,.86)
  beam(p,1.3,.7,-15,-29,13,.62)
  mist(p,-1.66,4.775,-12.4,1.02,.74,'#e6f2ff',1)
  mist(p,-1.66,4.775,-12.3,4.4,.074,'#effaff',.87)
  mist(p,-1.6,4.71,-13,8.4,3.7,'#d5efff',.22)
  mist(p,.5,2.45,-11,29,4.6,'#96bad1',.063)
  mist(p,.19,3.18,-17.4,23,5.67,'#add6f1',.23)
  // Separate nearer belfries stand against the cone of the searchlights.
  for(const s of sides){
    const t=group(p,s*(s===1?4.89:5.32),2.368,-6.41)
    t.scale.setScalar(s===1?.839:.861)
    rod(t,dark,[.223*s,.588,.456],[.939*s,.588,.456],.036)
    plate(t,'#684944',[[s*.454,.57],[s*.891,.57],[s*.891,-.317],[s*.865,-.764],[s*.774,-.526],[s*.706,-.849],[s*.682,-.667],[s*.516,-.946],[s*.517,-.377],[s*.454,-.466]],.471,.01)
    for(let j=0;j<3;j++){
      const x=-s*(.273+j*.057)
      rod(t,'m54545a',[x,-2.593,.466],[x,.439,.466],.022)
      for(let i=0;i<4;i++)box(t,slate,x,-.273-i*.662,.466,.068,.056,.062)
    }
    box(t,stone,0,-2.16,0,.543,5.062,.747)
    for(const k of sides){
      box(t,slate,.287*k,.181,.213,.112,2.04,.378)
      rod(t,dark,[k*.289,1.144,.204],[k*.289,1.846,.204],.099,.001,5)
      rod(t,iron,[k*.251,.384,-.09],[k*.678,-.49,-.09],.058,.104)
      box(t,stone,k*.678,-2.354,-.09,.151,3.861,.184)
      cyl(t,dark,k*.678,-.14,-.09,.11,.71,.001,6)
    }
    for(const y of [1,.955,.405,.132,-.719,-.794])box(t,slate,0,y,0,.78,.055,.862)
    spire(t,0,1.018,0,.452,1.258,6)
    for(const k of sides){
      rod(t,slate,[k*.285,.807,.368],[0,1.048,.368],.046)
      box(t,iron,k*.277,.636,.378,.038,.381,.074)
    }
    cyl(t,'m726652',0,.53,.031,.202,.065,.177)
    oval(t,'m917b5e',0,.46,.031,.049)
    cyl(t,'m6f6859',0,.661,.031,.172,.323,.061)
    for(let j=0;j<3;j++){
      const a=lancet(t,.145*j-.145,-.618,.383,.112,.634)
      for(let k=0;k<6;k++)if(r()>.21)box(a,spark,.012,.055+.072*k,.035,.026,.043,.021)
    }
  }
}
export function rail(p:Node,a:V,b:V,n=5,post=.72,m=iron){
  rod(p,m,a,b,.037)
  for(let i=0;i<=n;i++){
    const t=i/n,x=a[0]+t*(b[0]-a[0]),y=a[1]+t*(b[1]-a[1]),z=a[2]+t*(b[2]-a[2])
    cyl(p,m,x,y-post*.5,z,.022,post)
    for(const off of [.077,post-.079])cyl(p,m,x,y-off,z,.044,.094)
  }
}
export function fractures(p:Node){
  const r=random(4713)
  for(let j=0;j<46;j++){
    let a:V=[r()*14-7,.0015,r()*7-2]
    const dir=r()*6.283
    for(let i=0;i<10;i++){
      const v=dir+(r()-.5)*2.64,d=r()*.27
      const b:V=[a[0]+Math.sin(v)*d,.0015,a[2]+Math.cos(v)*d]
      rod(p,black,a,b,.009,.004,4);a=b
    }
  }
}
export function landing(p:Node){
  box(p,black,0,-.32,2,20,.2,12)
  for(let j=-3;j<11;j++){
    const r=random(97812+j*6193)
    let x=-9+r()*.531
    for(let i=-6;i<=6;i++){
      const span=1.13+r()*.737
      box(p,(i+j)%3?'w41454a':'w414749',x+span/2,-.113,j*.83,span-.009,.225,.821,.016)
      x+=span
    }
  }
  fractures(p)
  // Drain channels, coping blocks and the front lip of the landing.
  for(let i=-8;i<=8;i++){
    const x=i*1.158
    box(p,stone,x,.028,-2.147,1.136,.095,.331,.023)
    box(p,black,x,-.005,-1.83,1.151,.022,.212)
    for(let j=0;j<9;j++)box(p,iron,x+j*.128-.511,.011,-1.83,.036,.031,.217)
  }
  for(let i=0;i<16;i++){
    box(p,slate,-3.93-i*.198,-.066+i*.137,-.78,1.17,.127,2.7)
    box(p,stone,-4.58-i*.198,.05+i*.137,-.78,.195,.171,2.7)
  }
  rail(p,[-6.13,2.519,-.87],[-3.442,.701,-.87],6)
  rail(p,[3.76,.73,-1.75],[8,.73,-1.75],5)
}
export function holy(p:Node){
  city(p)
  box(p,stone,0,-.55,-13.06,38,4.54,1.06)
  for(let i=0;i<4;i++)box(p,slate,0,1.798-i*.137,-13.01,38,.077,1.81)
  for(let i=-14;i<=14;i++)lancet(p,i*1.24,0,-12.491,.88,1.24)
  for(let i=-11;i<=11;i++){
    box(p,slate,i*1.32,1.689,-12.306,1.3,.157,.761,.017)
    box(p,iron,i*1.32,1.566,-12.054,1.3,.053,.237)
  }
  mist(p,0,.9,-6.8,38,4.8,'#839db6',.06)
  mist(p,-4,.21,-3,26,3.64,'#90aeca',.083)
  landing(p)
}
