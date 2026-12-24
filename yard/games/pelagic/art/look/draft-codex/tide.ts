import * as T from "three"
import {animal} from "./cast.ts"
export type C=CanvasRenderingContext2D
type Paint=string|CanvasGradient
const {sin,cos,PI}=Math
export function canvas(w:number,h:number){
  const c=document.createElement("canvas")
  c.width=w;c.height=h
  return c.getContext("2d")!
}
export function random(seed:number){
  let s=seed
  return ()=>((s=Math.imul(s,1664525)+1013904223|0)>>>0)/4294967296
}
export function oval(c:C,x:number,y:number,rx:number,ry:number,col:Paint,ang=0){
  c.beginPath();c.ellipse(x,y,rx,ry,ang,0,2*PI);c.fillStyle=col;c.fill()
}
export function path(c:C,s:string,col:Paint,lw=0) {
  const p=new Path2D(s)
  if(lw){c.strokeStyle=col;c.lineWidth=lw;c.stroke(p)}
  else{c.fillStyle=col;c.fill(p)}
}
export function ramp(c:C,y1:number,y2:number,...cols:string[]){
  const g=c.createLinearGradient(0,y1,0,y2)
  cols.forEach((col,i)=>g.addColorStop(i/(cols.length-1),col))
  return g
}
export function halo(c:C,x:number,y:number,r:number,col:string,alpha=1,sy=1) {
  c.save()
  c.translate(x,y);c.scale(1,sy)
  const g=c.createRadialGradient(0,0,0,0,0,r)
  g.addColorStop(0,col);g.addColorStop(.4,col+"70");g.addColorStop(1,col+"00")
  c.globalAlpha*=alpha;c.fillStyle=g;c.fillRect(-r,-r,2*r,2*r);c.restore()
}
export function glint(c:C,x:number,y:number,r:number,col:string) {
  c.save();c.translate(x,y);c.scale(r,r)
  path(c,"M0 -1.6Q.09 -.09 1 0Q.09 .09 0 1.6Q-.09 .09 -1 0Q-.09 -.09 0 -1.6",col)
  c.restore()
}
function school(c:C,x:number,y:number,k:number,n:number,col:string,seed:number){
  const rng=random(seed)
  c.save();c.translate(x,y);c.scale(k,Math.abs(k));c.rotate(-.14)
  for(let i=0;i<n;i++){
    const u=rng(),s=.22+.86*rng()
    c.save();c.translate(-u*384,(rng()-.5)*(48+u*120)+sin(u*7)*30);c.scale(s,s)
    path(c,"M13 0Q6 -8 -10 -1L-16 -5L-14 0L-16 5L-10 1Q3 7 13 0",col)
    oval(c,2,2,3,.75,"#d8ffe5a1")
    c.restore()
  }
  c.restore()
}
function jelly(c:C,x:number,y:number,k:number,angle:number,col:string){
  c.save();c.translate(x,y);c.scale(k,k);c.rotate(angle)
  halo(c,0,0,124,col,.28)
  for(let i=-3;i<=3;i++){
    c.beginPath()
    const xx=i*12,h=130+sin(i*4)*42
    c.moveTo(xx,0)
    c.bezierCurveTo(xx-38,h*.4,xx+32,h*.5,xx-19,h)
    c.strokeStyle=ramp(c,0,h,col+"bd",col+"18");c.lineWidth=i%2===0?1.9:.8;c.stroke()
    if(i%2===0)oval(c,xx-19,h,1,2,col+"99")
  }
  path(c,"M-57 6C-53 -70 53 -71 57 6Q4 26 -57 6",ramp(c,-50,11,col+"cc",col+"33",col+"69"))
  for(let i=-3;i<=3;i++){
    path(c,"M0 -51Q"+i*16+" -48 "+i*17+" 8",col+"88",1.3)
    oval(c,i*15,14-i*i*.6,2,2,"#fffade")
  }
  path(c,"M-57 6C-53 -70 53 -71 57 6Q4 26 -57 6",col,2)
  c.restore()
}
function reef(c:C,x:number,y:number,k:number,col:string){
  c.save();c.translate(x,y);c.scale(k,k)
  const rng=random(47)
  for(let i=0;i<14;i++){
    c.save();c.rotate((rng()-.47)*2.2)
    const h=24+rng()*124,w=h/6
    c.beginPath();c.moveTo(-7,5);c.bezierCurveTo(5,-h*.45,-w,-h*.6,0,-h)
    c.bezierCurveTo(w,-h*.7,-1,-h*.4,8,3)
    c.fillStyle=col;c.fill()
    c.restore()
  }
  c.restore()
}
function fan(c:C,x:number,y:number,k:number,col:string){
  const rng=random(583)
  function growth(r:number,level:number){
    const bend=(rng()-.5)*.33
    c.rotate(bend)
    c.beginPath();c.moveTo(0,0);c.lineTo(0,-r)
    c.strokeStyle=col;c.lineWidth=level*1.4+.6;c.lineCap="round";c.stroke()
    if(level>0)for(const s of [-1,1]){
      c.save();c.translate(0,-r*.96);c.rotate(s*(.18+rng()*.54))
      growth(r*(.58+rng()*.48),level-1);c.restore()
    }
  }
  c.save();c.translate(x,y);c.scale(k,k);growth(44,5);c.restore()
}
function cliff(c:C,x:number,y:number,k:number,col:string,edge:string){
  c.save();c.translate(x,y);c.scale(k,Math.abs(k))
  path(c,"M-50 610V-450L75 -358L69 -265L129 -212L147 -168L171 -133L191 -36L272 -23L277 1L232 15L219 69L175 81L208 146L190 218L240 314L235 505L288 600Z",col)
  path(c,"M-50 -23L107 -35L188 -34L272 -23L231 -14L108 -8L17 -14Z M66 -264L144 -164L130 -137L105 -211Z M192 48L219 70L179 80L120 73Z M195 152L198 175L166 266L142 245Z",edge)
  path(c,"M196 -9L276 -22L272 -15L210 2ZM1 80L172 22L159 37L36 98Z","#1a123534")
  c.restore()
}
function shafts(c:C,bright:boolean){
  const rng=random(178)
  for(let i=0;i<20;i++){
    const x=70+rng()*1500,y=-10,w=5+rng()**2*106,h=rng()*300+431
    c.beginPath();c.moveTo(x,y);c.lineTo(x+w,y);c.lineTo(x+w-170,h);c.lineTo(x-244,h);c.closePath()
    c.fillStyle=ramp(c,0,h,bright?"#fffbd53b":"#fffcda26","#eefac500")
    c.fill()
  }
  for(let i=0;i<114;i++){
    const x=rng()*1600,y=125*rng()**2,r=rng()*112+16
    oval(c,x,y,r,rng()*3+.22,i%2?"#fdffde44":"#c8fed435",.05*cos(i))
  }
}
function vent(c:C,x:number,y:number,k:number){
  c.save();c.translate(x,y);c.scale(k,k)
  const rng=random(281)
  halo(c,0,-172,90,"#feff9a",.82,1.8)
  for(let i=0;i<6;i++){
    const xx=(rng()-.5)*50
    path(c,"M"+xx+" -100q-40 -46 0 -100t-10 -180",ramp(c,-125,-380,"#fffd9fbb","#ffface00"),8+rng()*23)
  }
  path(c,"M-82 0L-54 -36L-51 -78L-24 -109L-26 -164L-15 -183L23 -182L29 -106L46 -78L43 -36L79 0",ramp(c,-180,0,"#70667e","#4e4261","#7c6f89"))
  path(c,"M-15 -183L22 -182L20 -172L1 -175L-21 -169M21 -170L29 -105L15 -132Z","#fff693")
  for(let i=0;i<18;i++)oval(c,rng()*55-30,-173-rng()*111,1.4,2.8,"#fffddb")
  c.restore()
}

// Paint the distant water and the relief at two different distances. The middle stays open.
export type Place="blue"|"sparks"|"bottom"|"run"|"home"|"shelf"|"lights"
export function water(c:C,place:Place,relief=false){
  c.save();c.scale(c.canvas.width/1600,c.canvas.height/900)
  const b=place==="bottom",s=place==="sparks"||place==="lights",r=place==="run",h=place==="home",intro=place==="shelf"
  const rand=random(113)
  if(!relief){
    const colors=s?["#704893","#563574","#443061","#382b4a"]:
      b?["#746886","#a39eb4","#d4cedc","#fffbe2"]:
      intro?["#fcffd3","#5de0b5","#188476","#303953"]:
      r?["#77d9b6","#248573","#225465","#332947"]:
      ["#bcf6c7","#49bb8d","#22796c","#1f4356"]
    c.fillStyle=ramp(c,0,900,...colors);c.fillRect(0,0,1600,900)
    if(!s&&!b){
      halo(c,980,32,740,"#ffffc2",.66,.76)
      shafts(c,intro)
      school(c,896,172,1,23,"#22545488",18)
      school(c,1329,256,-.7,12,"#1b58635c",78)
      school(c,573,368,.38,14,"#21696f66",34)
      if(intro)school(c,632,670,.46,23,"#79e6d866",82)
    }
    if(s){
      halo(c,466,166,459,"#68eec6",.225,.91)
      halo(c,1310,236,360,"#9bf6c4",.18,.83)
      for(let i=0;i<12;i++){
        const x=rand()*1600,y=rand()*700,k=.04+rand()*.24
        jelly(c,x,y,k,-.28+rand()*.61,i%2?"#87ffcf":"#ffa6dc")
      }
      jelly(c,588,142,.84,.5,"#9cffe4")
      jelly(c,748,184,.39,.12,"#ffb9f9")
      if(place==="lights"){
        jelly(c,1160,292,1.23,-.56,"#ff95d5");jelly(c,246,162,1.64,-.21,"#88ffdc")
      }
    }
    if(b){
      for(let i=0;i<24;i++){
        const x=rand()*1600,y=rand()*205+482
        oval(c,x,y,100+rand()*260,54,"#f1eee755")
      }
      halo(c,305,509,620,"#f8fd82",.74,.74)
      halo(c,1350,440,628,"#fffc77",.88,.94)
      for(const [x,k] of [[170,1.3],[1350,1.1],[1520,1.9],[1420,2.34],[1580,1.4]] as const){
        c.globalAlpha=.38;vent(c,x,623,k);c.globalAlpha=1
      }
      path(c,"M0 544Q275 484 856 567T1600 513V900H0",ramp(c,526,881,"#fff9d5","#d3cde2","#817496"))
      for(let i=0;i<82;i++){
        const x=rand()*1600,y=rand()*353+549
        oval(c,x,y,5+rand()*54,1+rand()*4,"#fff5de60")
      }
    }
    for(let i=0;i<(s?207:b?470:162);i++){
      const x=rand()*1600,y=rand()*870,radius=rand()**4*3+.6
      const col=s?(i%2?"#53ffd4":"#80caff"):"#ffffdd"
      if(s&&i%3===1)halo(c,x,y,radius*12,col,.51)
      oval(c,x,y,radius,radius*.97,col+(i%3?"99":"d9"))
      if(!r&&i%31===1)glint(c,x,y,radius+6,col)
    }
  }else{
    if(b){
      vent(c,12,708,1.9);vent(c,140,759,.83);vent(c,1565,796,1.3)
      fan(c,1554,949,1.13,"#b6357e")
      fan(c,76,892,1.46,"#e35581")
    }else if(intro||h){
      if(intro){
        path(c,"M0 198L248 241L504 274L559 311L476 372L296 399L196 492L140 655H0","#1a3848")
        path(c,"M0 0L116 0L156 113L246 209L375 217L477 257L608 272L528 327L337 341L217 368L107 442L0 450","#295564")
        path(c,"M0 64L168 87L237 197L482 239L608 272L472 281L228 246L127 147","#579c89")
        path(c,"M0 34L176 75L253 191L476 228L608 272L485 253L225 213L122 89","#f6ffbd")
        path(c,"M-18 352L102 314L319 300L526 327L359 359L291 413L252 411L147 518L111 656H-6","#263049")
        reef(c,338,226,.71,"#24635a");fan(c,395,231,1.23,"#ef608b")
        halo(c,328,478,205,"#897bb2",.46,.68)
        path(c,"M0 532L151 548L354 553L558 601L521 716L445 732L384 900H0","#244256")
        path(c,"M0 571L216 616L560 602L529 678L277 712L164 823L0 857","#1f354b")
      }else{
      cliff(c,50,465,1.5,"#32656a","#7eb58d")
      cliff(c,-86,405,1.65,"#25384c","#51a183")
      cliff(c,71,649,1.8,"#2b515b","#55aa8d")
      path(c,"M-10 323L97 302L225 312L286 338L184 372L-10 358","#28595f")
      path(c,"M-10 323L106 301L224 312L286 338L152 344L50 336","#4a8a77")
      fan(c,119,326,1.69,"#f45988");reef(c,221,334,.73,"#0d8165")
      reef(c,30,353,.64,"#164358")
      }
      path(c,"M0 547Q282 542 554 593L478 619L420 639L0 666",ramp(c,546,646,"#ffffd6","#c1dcae"))
      for(let i=0;i<51;i++)oval(c,rand()*382,564+rand()*61,rand()*16,rand()*3,"#ffffff9c")
      reef(c,64,647,1.38,"#192f43");fan(c,5,681,1.26,"#c04379")
      fan(c,337,787,.72,"#fa99b8")
    }else{
      if(!s){
        cliff(c,0,161,.88,"#235b58","#439b7c")
        cliff(c,-10,212,.62,"#173f4b","#268373")
        reef(c,14,150,.95,"#26776a")
        if(r)slopeWall(c)
      }
      if(s){
        const far=place==="lights"
        cliff(c,-34,529,far?1.8:.83,"#372653","#76549c")
        cliff(c,1620,608,far?-1.97:-.92,"#36224d","#715193")
        jelly(c,1426,128,.88,-.27,"#c4ffcc")
        if(far){
          halo(c,814,737,210,"#fbeb6a",.63)
          halo(c,814,737,52,"#f8ff81")
          oval(c,814,737,10,11,"#ffffbf")
          glint(c,814,737,22,"#ffffb9")
        }
      }
      const shade=s?"#2e2346":"#18384b",shade2=s?"#4c386d":"#225865"
      for(let i=0;i<2;i++){
        c.save();c.translate(i?1600:0,0);c.scale(i?-1:1,1)
        c.translate(0,i?49:0)
        if(r)c.translate(-165,90)
        path(c,"M0 537L76 556L204 725L290 743L472 902H0",shade2)
        path(c,"M0 609L111 673L155 768L392 918H0",shade)
        reef(c,117,782,1.17,shade);reef(c,380,926,.81,shade2)
        fan(c,30,755,1.23,s?"#d15094":"#d8558b")
        for(let j=0;j<28;j++){
          const x=rand()*175,y=750+x*.78-rand()*75
          oval(c,x,y,4,6,j%2?"#e873ac":"#ffbbc3")
        }
        c.restore()
      }
    }
  }
  c.restore()
}
export function placeOf(backdrop:string):Place{
  const name=backdrop.split(/[./]/).at(-1)
  if(name==="2"||name==="a2")return "sparks"
  if(name==="3"||name==="a3")return "bottom"
  return name==="sparks"||name==="bottom"||name==="run"||name==="home"||name==="lights"||name==="shelf"?name:"blue"
}
export function makeWorld(backdrop:string,title=false,aspect=16/9){
  const place=title?"shelf":placeOf(backdrop)
  const root=new T.Group()
  // Composite the stationary layers once. Keep the original display values through the texture lookup.
  const c=canvas(1920,1080)
  water(c,place);water(c,place,true)
  const map=new T.CanvasTexture(c.canvas)
  map.generateMipmaps=false;map.minFilter=T.LinearFilter
  const depth=9
  const plane=new T.Mesh(new T.PlaneGeometry(depth,depth),new T.ShaderMaterial({
    uniforms:{page:{value:map}},
    vertexShader:`
      varying vec2 tex;
      void main(){
        tex=uv;
        vec3 p=position;
        p.x*=projectionMatrix[1][1]/projectionMatrix[0][0];
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 tex;
      uniform sampler2D page;
      void main(){gl_FragColor=texture2D(page,tex);}`
  }))
  plane.position.z=5-depth
  root.add(plane)
  const rand=random(51),xyz:number[]=[]
  for(let i=0;i<68;i++)xyz.push((rand()-.5)*5*aspect,(rand()-.5)*5,rand())
  const geo=new T.BufferGeometry()
  const points=new T.Float32BufferAttribute(xyz,3)
  geo.setAttribute("position",points)
  const dust=new T.Points(geo,new T.PointsMaterial({size:.022,color:place==="sparks"?0x82ffe9:0xfff9e4,opacity:.64,transparent:true,depthWrite:false}))
  dust.renderOrder=2;root.add(dust)
  const whale=title?animal("whale"):undefined
  if(whale){
    whale.root.position.set(1.11,.4,.1);whale.root.scale.setScalar(1.83);whale.root.rotation.z=.035
    whale.animate(0,0,0);root.add(whale.root)
  }
  return {root,animate(t:number){
    whale?.animate(t,0,0)
    for(let i=0;i<points.count;i++) points.setY(i,2.5-((2.5-xyz[i*3+1]!+t*.07)%5))
    points.needsUpdate=true
  }}
}

// The run is a section through terraced basalt. Its right edge descends in steps.
// The lip breaks away at the foot, leaving a window into the water below.
function slopeWall(c:C){
  const wall="M-5 0H730L780 94L854 117L843 143L790 151L764 172L765 203L879 219L952 250L949 265L909 273L897 308L981 340L996 361L941 369L915 400L966 441L1057 453L1064 471L981 482L954 518L1004 558L1107 580L1104 606L1061 623L1064 654L1141 683L1150 709L1042 718L976 742L853 738L801 773L733 777L632 847L568 852L552 914H-5Z"
  c.save()
  c.translate(120,20)
  c.globalAlpha=.25;path(c,wall,"#1e4355")
  c.restore()
  path(c,wall,ramp(c,42,855,"#376c69","#24505a","#2c4058","#372f4d","#34213d"))
  c.save()
  c.clip(new Path2D(wall))
  path(c,"M0 63L314 60L384 262L590 328L509 353L531 440L407 475L364 675L247 706L280 900H0","#1f304f55")
  path(c,"M122 0L215 101L79 162L164 414L236 464L178 676L296 777L317 899H0V0","#112d416b")
  path(c,"M670 0L636 156L775 237L697 366L860 481L822 632L973 707L750 777L742 603L663 536L701 512L666 472L545 391L600 343L581 233L442 147L416 0","#547a8745")
  path(c,"M815 118L762 203L679 211L854 230L770 353L984 329L905 426L814 417L923 505L1092 494L968 580L851 629L944 683L1120 681L1259 453L1070 170Z","#659f983d")
  path(c,"M0 74L157 110L210 102L434 137L199 124L56 158L0 125ZM112 288L321 235L417 271L293 256ZM344 479L557 440L659 476L641 474L557 464L531 480ZM78 603L285 581L450 649L245 601ZM0 747L357 757L402 792L214 767L0 834","#77969c32")
  path(c,"M370 88L824 107L845 170L701 118ZM682 234L771 201L969 223L951 269L907 233L789 222ZM722 309L922 312L999 364L915 337ZM817 445L976 439L1106 475L969 460ZM830 563L998 549L1140 571L1114 598L976 572ZM832 674L1038 654L1166 685L1157 699L1013 679Z",ramp(c,89,703,"#84ffbfaa","#39abaa75","#af88bc80"))
  path(c,"M470 113L844 118L791 131L542 127ZM726 231L958 245L918 273L769 287L850 259ZM547 338L985 341L945 374L835 380L885 358ZM605 457L1062 455L1013 504L850 487L944 477ZM738 575L1107 577L1059 621L1015 618L1051 589ZM762 682L1154 686L1140 723L886 731L1007 705Z","#142d404b")
  c.restore()
  for(const [x,y,k] of [[811,111,.58],[927,242,.67],[1034,450,.7],[1072,575,.52],[1107,680,.68],[108,387,1.05],[189,690,1.1]] as const){
    reef(c,x-17,y,k*.64,"#244457")
    fan(c,x,y,k,"#f182ac")
    for(let i=0;i<8;i++)oval(c,x-40+i*6,y+Math.cos(2*i)*3,2.1,2.8,i%2?"#ffbed0":"#f57d9e")
  }
  halo(c,846,873,422,"#9ad5da",.83,.20)
}
