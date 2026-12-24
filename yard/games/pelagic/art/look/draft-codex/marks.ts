import {type C,oval,path,ramp,glint} from "./tide.ts"
// A pen alphabet. Cap height ten units, open joints, rounded stroke endings.
const letters:Record<string,string>={
 A:"M0 10L3.5 0L7 10M1.6 6.8H5.4",B:"M0 0V10H4C8 10 8 5 4 5H0M0 0H3.5C7.5 0 7.5 5 3.5 5",
 C:"M6.7 1.4C5 -1 0 -.6 0 5S5 11 6.7 8.6",D:"M0 0V10H2C9 10 9 0 2 0Z",E:"M6 0H0V10H6M0 5H5",
 F:"M6 0H0V10M0 5H5",G:"M6.5 1C4 -1 0 -.1 0 5S4 11 7 9V5.5H4.5",H:"M0 0V10M7 0V10M0 5H7",
 I:"M0 0V10",J:"M5 0V7C5 11 1 11 0 8",K:"M0 0V10M6.5 0L0 6.6M3 3.8L7 10",L:"M0 0V10H6",
 M:"M0 10V0L4.5 7L9 0V10",N:"M0 10V0L7 10V0",O:"M3.7 0C-1.4 0 -1.4 10 3.7 10S8.8 0 3.7 0",
 P:"M0 10V0H3C7.7 0 7.7 5.8 3 5.8H0",Q:"M3.7 0C-1.4 0 -1.4 10 3.7 10S8.8 0 3.7 0M5 7.5L8 11",
 R:"M0 10V0H3C7.7 0 7.7 5.4 3 5.4H0M3 5.4L6.8 10",S:"M6.2 1C4 -1 .2 0 .2 2.3C.2 5.7 6.5 4 6.5 7.4C6.5 10.1 2.6 11 0 9",
 T:"M0 0H7M3.5 0V10",U:"M0 0V6.5C0 11.3 7 11.3 7 6.5V0",V:"M0 0L3.5 10L7 0",W:"M0 0L2.5 10L5 2L7.5 10L10 0",
 X:"M0 0L7 10M0 10L7 0",Y:"M0 0L3.5 5.5L7 0M3.5 5.5V10",Z:"M0 0H7L0 10H7",
 "0":"M3.1 0C-1 0 -1 10 3.1 10S7.2 0 3.1 0","1":"M1 2L4 0V10M1.8 10H6","2":"M0 2C1 -1 6 -1 6 2.4Q6 4 4 6L0 10H6",
 "3":"M0 1C6 -3 8 4.5 3 4.8C9 5 6.5 13 0 9","4":"M5 10V0L0 7H7","5":"M6 0H.6L.2 4.5C8 1.5 8 13.2 0 9",
 "6":"M5 0C1 1 0 4 0 7C0 11 6.3 11 6.3 7S0 3 0 7","7":"M0 0H6L1.5 10",
 "8":"M3.2 5C-.7 5 -.7 0 3.2 0S7.1 5 3.2 5C-1 5 -1 10 3.2 10S7.4 5 3.2 5",
 "9":"M1 10C5 9 6 6 6 3C6 -1 0 -1 0 3S6 7 6 3",
 "/":"M0 11L5 -1","-":"M0 5H6","+":"M0 5H7M3.5 1.5V8.5",".":"M0 9.8V10","?":"M0 1.5C1 -1 6 -.4 6 2.1S3 4.5 3 6M3 9.8V10"," ":""
}
export const plum="#572541",ink="#50233e",foam="#fff9e8",bud="#ecff80",pink="#fa558e",mint="#6ef5c4",lilac="#ddc6f0"
const widths:Record<string,number>={I:0,M:9,W:10,L:6,E:6,F:6,P:6,J:5," ":2,".":0,"/":5}
export function text(c:C,str:string,x:number,y:number,cap:number,col=ink,align:"center"|"left"|"right"="center",track=3.3,weight=1.62,max=Infinity){
  const run=[...str],advance=(l:string)=>(widths[l]??(Number.isNaN(+l)?7:6.2))+track
  const span=run.reduce((s,l)=>s+advance(l),-track)
  c.save();c.translate(x,y);c.scale(Math.min(cap/10,max/span),cap/10)
  c.translate(-span*(align==="left"?0:align==="right"?1:.5),-5)
  c.lineCap="round";c.lineJoin="round"
  for(const letter of run){
    path(c,letters[letter]!,col,weight);c.translate(advance(letter),0)
  }
  c.restore()
}
export function slab(c:C,x:number,y:number,w:number,h:number,r:number,col:string,stroke?:string,line=1.6){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=col;c.fill()
  if(stroke){c.lineWidth=line;c.strokeStyle=stroke;c.stroke()}
}
export function bottle(c:C,x:number,y:number,size:number) {
  c.save();c.translate(x,y);c.scale(size/100,size/100);c.rotate(.41)
  const body="M-11 -39V-20C-11 -10 -26 -16 -26 5V37Q-26 46 -15 46H15Q26 46 26 37V5C26 -16 11 -10 11 -20V-39Z"
  path(c,body,ramp(c,-35,44,"#64dab6","#a2f3cf","#2baa95","#237b84"))
  path(c,body,ink,3)
  path(c,"M-22 19Q-16 4 0 14T23 9V33Q25 42 12 42H-9Q-23 42 -22 32","#276577")
  oval(c,0,-37,16,6,ink,0)
  oval(c,0,-37,13,4,mint);oval(c,1,-37,10,2,plum)
  path(c,"M-6 -29V-18C-6 -7 -18 -13 -18 1L-18 27","#f8fff2",4)
  path(c,"M-12 39Q4 43 17 38",mint,2)
  oval(c,7,21,6,6,"#b9ffab");oval(c,0,9,3,3,"#a3ffb6")
  glint(c,19,-1,11,"#ffffdf");c.restore()
}
export type Mark="heart"|"catch"|"glow"|"drift"|"heat"|"rest"|"block"|"bite"|"shell"|"cards"|"map"|"turn"|"menu"|"attack"|"book"
export function mark(c:C,key:Mark,x:number,y:number,d:number,col=ink){
  c.save();c.translate(x,y);c.scale(d/24,d/24);c.lineJoin="round";c.lineCap="round"
  const pen=(s:string,lw=2.3)=>path(c,s,col,lw)
  switch(key){
    case "heart":path(c,"M0 10C-15 0 -11 -8 -6 -9Q-3 -10 0 -6Q3 -10 6 -9C11 -8 15 0 0 10",col);break
    case "catch":path(c,"M-6 0Q3 -12 12 0Q3 11 -6 0L-11 5V-6",col);oval(c,7,-1,1.25,1.25,ink);break
    case "glow":pen("M-10 1Q0 -19 10 1M-8 4L-7 8M0 6V10M8 4L7 8");glint(c,0,-.6,3.6,col);break
    case "drift":pen("M-10 6Q-4 9 10 5M-7 0L-5 1M2 -3L5 -2M-3 -9L0 -8",2.8);break
    case "heat":pen("M-9 9L-6 -1M9 9L6 -1M-9 9H9M-2 -2Q-7 -7 -3 -10M4 -3Q1 -5 4 -9");break
    case "rest":pen("M-10 -3Q0 7 10 -3M-7 -1L-9 3M0 3V7M7 -1L9 3");break
    case "block":pen("M0 -10L9 -6V0Q9 6 0 11Q-9 6 -9 0V-6ZM-4 -3V0L0 4");break
    case "bite":path(c,"M-11 -9L-5 4L-1 -5L4 5L11 -9ZM-10 2L0 12L10 2L0 6Z",col);break
    case "attack":path(c,"M-11 6L7 -10L2 -2L12 -5L-4 11L-1 3Z",col);break
    case "turn":path(c,"M-11 -9Q4 -9 11 0Q4 9 -11 9L-5 0Z",col);break
    case "cards":pen("M-4 -9H9V9H-4ZM-7 -6L-11 -5L-8 8");break
    case "book":pen("M0 9Q-6 6 -10 7V-8Q-6 -9 0 -6Q6 -9 10 -8V7Q6 6 0 9V-6");break
    case "menu":pen("M-8 -6H8M-8 0H8M-8 6H8");break
    case "map":pen("M-9 -5L0 -9L9 -5V9L0 5L-9 9ZM0 -9V5");break
    case "shell":pen("M0 9L-10 0C-10 -12 10 -12 10 0ZM-4 -4L0 8L4 -4");break
  }
  c.restore()
}
