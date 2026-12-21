import {rand} from './forge.js'
import {canvas} from './studio.js'
export function pen(c){
 function path(a){c.beginPath();for(let i=0;i<a.length;i+=2)c.lineTo(a[i],a[i+1])}
 function poly(k,...a){path(a);c.closePath();c.fillStyle=k;c.fill()}
 function line(k,w,...a){path(a);c.strokeStyle=k;c.lineWidth=w;c.stroke()}
 function rect(k,...a){c.fillStyle=k;c.fillRect(...a)}
 function oval(k,x,y,w,h=w,r=0){c.fillStyle=k;c.beginPath();c.ellipse(x,y,w,h,r,0,Math.PI*2);c.fill()}
 function grad(y,h,...colors){let g=c.createLinearGradient(0,y,0,y+h);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
 function glow(k,x,y,w,h=w){
  c.save();c.translate(x,y);c.scale(w,h)
  const g=c.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,k);g.addColorStop(1,k.slice(0,7)+'00')
  rect(g,-1,-1,2,2);c.restore()
 }
 return {path,poly,line,rect,oval,grad,glow}
}
// Successive octaves of density. All grain and cloud fields are seeded.
export function smoke(c,x,y,w,h,k,alpha=.5,seed=396){
 const rand1=rand(seed)
 c.save()
 c.globalCompositeOperation='source-over'
 for(let f=4;f<450;f*=2){
  const n=canvas(f*2,f),data=n.createImageData(f*2,f)
  for(let i=0;i<data.data.length;i+=4){
   const m=rand1()**3
   data.data[i]=k>>16;data.data[i+1]=k>>8&255;data.data[i+2]=k&255;data.data[i+3]=m*255
  }
  n.putImageData(data,0,0)
  c.globalAlpha=alpha*(4/f)**.39
  c.drawImage(n.canvas,x,y,w,h)
 }
 c.restore()
}
export function patina(c,seed=702,amount=15){
 const rnd=rand(seed),{width:w,height:h}=c.canvas,img=c.getImageData(0,0,w,h)
 const a=img.data
 for(let i=0;i<a.length;i+=4){
  const d=(rnd()+rnd()-1)*amount
  a[i]+=d;a[i+1]+=d;a[i+2]+=d
 }
 c.putImageData(img,0,0)
}
export function tower(c,x,y,w,h,k,lit=false){
 const {rect,line,poly,glow}=pen(c)
 const left=x-w*.5
 rect(k,left,y-h*.687,w,h*.687)
 poly(k,left,y-.67*h,x-w*.318,y-h*.738,x-w*.302,y-.815*h,x,y-h,x+w*.302,y-.815*h,x+w*.318,y-h*.738,left+w,y-h*.67)
 rect(k,x-.011*w,y-h*1.068,.022*w,h*.17)
 rect(k,x-w*.078,y-h*.977,.156*w,h*.091)
 for(const s of [-1,1]){
  const a=x+w*.43*s
  poly(k,a-w*.09,y-h*.534,a,y-h*.858,a+.09*w,y-.534*h)
  rect(k,a-.061*w,y-h*.676,.133*w,h*.62)
  poly(k,a,y-h*.467,a+s*w*.409,y-h*.287,a+s*w*.475,y,a,y)
  line('#bbc9cc3a',w*.022,a,y-h*.791,a,y-.3*h)
 }
 rect(k,left-.082*w,y-h*.571,w*1.164,h*.033)
 rect('#b8bdc039',left-.082*w,y-h*.571,w*1.164,h*.005)
 for(let i=-2;i<=2;i++){
  const a=x+i*w*.139,b=y-h*(.687-Math.abs(i)*.025)
  const tone=lit?'#ffde79':'#abbfd934'
  poly(tone,a-.03*w,b+.067*h,a,b,a+.03*w,b+.067*h,a+.03*w,y-h*.579,a-.03*w,y-.579*h)
  rect('#b0d0db33',a-w*.026,y-h*.506,.045*w,h*.26)
 }
 if(lit)glow('#ffb23c70',x,y-h*.636,w*.975,h*.2)
}
export function sky(c,act,long=false){
 const {rect,grad,glow,line,poly,oval}=pen(c),r=rand(347+act)
 const top=['#121b22','#151924','#192f3a'][act-1]
 rect(grad(0,535,top,['#526165','#7c7761','#537684'][act-1],['#9b9d84','#bac0b1','#96aaad'][act-1]),0,0,1600,1000)
 glow('#e4e2c696',580,274,410,117)
 if(act<3){
  smoke(c,-90,-50,1820,552,0x112033,.73)
  smoke(c,0,0,1600,367,0xded9b8,.37,697)
  for(let i=0;i<20;i++){
   const x=r()*1600,y=47+r()*221
   line('#fff9df85',r()+.4,x,y,x+140*r(),y-34*r())
   if(i%5===0){glow('#ffe492ab',x,y,34);oval('#fffdce',x,y,4,2)}
  }
 }
 if(act===1){
  for(let layer=0;layer<3;layer++){
   c.save()
   c.globalAlpha=[.31,.51,.913][layer]
   for(let x=-65;x<1710;){
    let w=(22+layer*22)*(1+r()),h=(96+305*r())*(.71+layer*.14)
    if(layer===2&&((x>323&&x<837)||(x>962&&x<1420)))h*=.48
    tower(c,x,463,w,h,['#54617b','#414f5e','#222738'][layer],layer===2&&r()>.34)
    x+=w*(.72+r()*.587)
   }
   c.restore()
   rect(grad(126,322,'#92b0d000','#b3c7de81'),0,126,1600,511)
  }
  for(const [x,y,u] of [[126,354,751],[451,357,222],[1132,389,1641],[1398,342,877]]){
   poly(grad(0,y,'#f6faff21','#f0ffff89'),x-4,y,u-52,0,u+52,0,x+4,y)
   glow('#eeffffed',x,y,88)
  }
  for(let i=0;i<3;i++){
   c.save();c.translate(i?1309:206,i?368-i*61:399);c.rotate(i?.083:-.073)
   rect('#384554',-374,-14,842,24)
   for(let x=-344;x<435;x+=142){
    c.beginPath();c.moveTo(x-9,175);c.lineTo(x-12,0);c.lineTo(x+132,0)
    c.quadraticCurveTo(x+29,20,x+24,67);c.lineTo(x+21,175);c.fill()
    for(let a=0;a<6;a++)rect('#ffd967a1',x+20*a,-9,4,3)
   }
   c.restore()
  }
  // A high viaduct beyond the stair, pierced by lancets.
  c.save()
  c.globalAlpha=.84
  for(let i=0;i<3;i++){
   const x=483+i*157
   tower(c,x,432,86,i===1?367:263,'#323a4b',true)
   if(i===2)continue
   poly('#363a49',x,324,x+157,305,x+157,405,x+89,352,x+26,401)
   for(let j=0;j<7;j++){
    const u=x+17+j*20
    rect('#232b37',u,301-j*2,10,34)
    rect('#ede097',u+3,306-j*2,3,19)
   }
   line('#2b303b',6,x,302,x+157,286)
  }
  c.restore()
  if(long)for(let s of [-1,1])tower(c,800+s*588,613,161,692,'#1e2834',true)
  for(let j=0;j<5;j++){
   c.beginPath();c.moveTo(-25,15+j*18);c.quadraticCurveTo(356,245+j*23,830,-84)
   c.strokeStyle='#29333fa1';c.lineWidth=j*.67+.93;c.stroke()
  }
 }else if(act===2){
  for(let i=0;i<42;i++){
   let x=r()*1600,y=267+r()*97
   rect('#5b5d6381',x,y,26+r()*92,160)
   if(i%2)rect('#30394385',x,y-12-r()*103,12,168)
   for(let j=0;j<15;j++)glow('#33304337',x-j*6,y-j*8,40+j*6,40+j*4)
  }
  for(const x of [192,734,1313]){
   let y=62+108*r()
   line('#fffde8a2',2,x-25,0,x,y)
   glow('#fffffff3',x,y,139);glow('#fffedf',x,y,352,13)
   oval('#fffdf5',x,y,11)
  }
  // Flyover, its slabs progressively losing their bearings.
  c.save();c.translate(0,207);c.rotate(-.127)
  for(let i=0;i<5;i++){
   const x=i*145
   rect('#3b4048',x,0,142,44);rect('#81785a',x,0,143,7)
   if(i%2)poly('#3c4148',x-23,42,x+115,42,x+68,88,x+68,417,x+29,417,x+29,89)
   for(let j=0;j<4;j++)rect('#454750',x+j*36,-21,4,24)
   rect('#515662',x,-21,148,5)
  }
  for(let i=0;i<9;i++)line('#312e38',2,718,i*4,720+r()*33,i*4,740+r()*64,78*r())
  c.restore()
  for(let x=1080;x<1630;x+=86){
   poly('#45404a',x,390,x,240+r()*65,x+66,219+r()*71,x+96,389)
   glow('#ff9649cc',x,304,79);rect('#ffc972',x-14,292,36,17)
  }
 }else{
  for(let i=0;i<25;i++)glow('#fff9db21',r()*1600,83+r()*138,178,62)
  for(const radius of [534,693,798,918]){
   c.beginPath();c.ellipse(800,568,radius,526,0,Math.PI,Math.PI*2)
   c.lineWidth=radius===798?47:13;c.strokeStyle='#242837';c.stroke()
   c.lineWidth=2;c.strokeStyle='#e5c660';c.stroke()
  }
  for(let x=-222;x<1920;x+=211){
   let a=800+(x-800)*.264
   poly('#252b38',x-37,514,a-15,0,a+15,0,x+37,514)
   line('#aca688',4,x,514,a,0)
  }
  for(let i=0;i<6;i++){
   let x=i*328-102,y=241+r()*78
   for(const z of [x-73,x+73])for(let j=0;j<y-22;j+=12){
    c.beginPath();c.ellipse(z,j,j%24?5:2,9,0,0,6.29);c.strokeStyle='#393c44';c.lineWidth=3;c.stroke()
   }
   for(let j=0;j<7;j++)rect('#dbded4',x-72+j*12,y-70+j*9,97-j*4,70-j*9)
   rect('#484551',x-109,y-14,218,27);rect('#daca77',x-32,y-3,64,9)
  }
 }
 if(act!==3){
  // Paired tracer shells from the far battery.
  for(let i=0;i<6;i++){
   const x=1060+i*83,y=211-17*i
   line('#FFE7A987',1.7,x,y,x-73-4*i,y-36)
   glow('#ffe8a4ba',x,y,19)
   line('#fff8df',2.4,x,y,x-11,y-5)
  }
 }
 const low=['#828675','#aaa88f','#8c9e9e'][act-1]
 rect(grad(184,327,low+'00',low+'77',low+'ed'),0,184,1600,816)
 glow('#f0d65784',612,397,628,103)
 smoke(c,0,0,1600,532,0x13202a,.43)
 if(act===3){
  rect(grad(0,422,'#101520ba','#15263251','#182e3600'),0,0,1600,450)
  for(let x=-186;x<1850;x+=221){
   const ribTop=800+(x-800)*.292
   poly('#10151a',x-43,429,ribTop-21,-18,ribTop+28,-18,x+18,429)
   line('#665b39',4,x-43,429,ribTop-21,-18)
   for(let j=0;j<4;j++){
    const u=ribTop+(x-ribTop)*j/6
    line('#303c42',7,u-19,67*j,u+17,67*j)
   }
  }
 }else{
  // The far guns rake through banks of coal smoke.
  for(let i=0;i<8;i++){
   let x=97+r()*1514,y=159+r()*111
   for(let j=0;j<19;j++)glow('#10182048',x+j*7,y-j*11,41+j*6,28+j*5)
   glow('#ffd661a2',x,y,37,23)
   for(let j=0;j<4;j++)line('#efe7b3bc',1.5,x+r()*17,y,x+r()*96,y-23-r()*57)
  }
  for(let [x,y,d] of [[1287,57,-1],[449,97,1],[463,128,1]]){
   c.save();c.translate(x,y);c.scale(d,1)
   line('#a2996c66',2,-481,-72,0,0)
   poly('#151e26',-44,-17,-27,-8,-13,-8,-18,-20,13,-5,33,3,16,5,-4,4,-23,12,-19,1,-37,-5)
   glow('#ffba58cc',-31,-6,23,6);c.restore()
  }
 }

}
