import {tau,random,paper} from './iron'
export type C=CanvasRenderingContext2D
export const black='#101520',iron='#283241',ash='#8596a5',paperWhite='#e3dec9',ice='#daeaf6',gold='#cfab64',scarlet='#bd4750',mint='#72c7b2',lilac='#bf97fa'
export const gothic='League Gothic',type='Courier Prime',serif='Source Serif 4'
export function label(c:C,s:string,x:number,y:number,size:number,color=ice,font=gothic,align:CanvasTextAlign='center',max=10000){
  c.font=size+'px "'+font+'"';c.textBaseline='middle';c.fillStyle=color;c.textAlign=align
  c.fillText(s,x,y,max)
}
export function path(c:C,d:string,fill:string|null,stroke?:string,w=1){
  const p=new Path2D(d)
  if(fill){c.fillStyle=fill;c.fill(p)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(p)}
  return p
}
export function circle(c:C,x:number,y:number,r:number,fill:string|null,stroke?:string,w=1){
  c.beginPath();c.arc(x,y,r,0,tau)
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.lineWidth=w;c.strokeStyle=stroke;c.stroke()}
}
export function rect(c:C,x:number,y:number,w:number,h:number,m:string){
  c.fillStyle=m;c.fillRect(x,y,w,h)
}
export function bolt(c:C,x:number,y:number,r:number){
  circle(c,x,y,r,black,ash,r*.18);rect(c,x-r*.55,y-r*.12,r*1.1,r*.25,ash)
}
export function scratch(c:C,n:number,w:number,h:number,seed=111){
  const r=random(seed)
  for(let i=0;i<n;i++){
    c.fillStyle=i%3?'#0709135c':'#edf1ee60'
    const x=r()*w,y=r()*h
    c.beginPath();c.moveTo(x,y);c.lineTo(x+1+r()*1.3,y-1)
    c.lineTo(x+r()**6*36,y-r()**5*72);c.fill()
  }
}
export function worn(c:C,strength=.31){
  c.save()
  c.globalCompositeOperation='source-atop';c.globalAlpha=strength
  const dust=paper(512,512)
  scratch(dust,2257,512,512)
  c.fillStyle=c.createPattern(dust.canvas,'repeat')!
  c.fillRect(0,0,c.canvas.width,c.canvas.height)
  c.restore()
}
export function rim(c:C,x:number,y:number,r:number){
  c.save();c.translate(x,y);c.scale(r/100,r/100)
  circle(c,0,0,98,black,ash,3)
  circle(c,0,0,92,'#b9b295',black,3)
  circle(c,0,0,82,null,'#675e4e',2)
  circle(c,0,0,72,iron,black,5)
  for(let i=0;i<12;i++){
    c.rotate(tau/12)
    if(i%2===0)bolt(c,0,-83,6)
    else path(c,'M-4 -93 L1 -76 L5 -95',black)
  }
  circle(c,0,0,59,black,mint,4)
  c.restore()
}
