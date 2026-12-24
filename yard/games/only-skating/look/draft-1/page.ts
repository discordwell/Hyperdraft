import '@fontsource/league-gothic/index.css'
import '@fontsource/courier-prime/index.css'
import '@fontsource/source-serif-4/index.css'
import {scene} from './scenes'
import {zine} from './zine'
import {fight,caption} from './interface'
import {paper} from './iron'
import {actor,stage} from './camera'
import type {Role} from './cast'
import {illustration,tricks} from './cards'
import {items,relic} from './relics'

type Job={id:string,file:string,width:number,height:number,transparent:boolean}
const jobs:Job[]=[],draws=new Map<string,(c:CanvasRenderingContext2D)=>void>()
function job(id:string,width:number,height:number,f:(c:CanvasRenderingContext2D)=>void,transparent=false){
  draws.set(id,f);jobs.push({id,file:id+'.png',width,height,transparent})
}
for(const id of ['scuff','levy','unbending','attendant','alabaster','greedyguts','bailiff','velvet','wheels'] as Role[]){
  for(const pose of id==='scuff'?['idle','roll','pop','spin','grab','grind','land','attack','hit','recover','defeat']:id==='wheels'||id==='velvet'?['idle']:['idle','attack','hit'])job('char.'+id+'.'+pose,900,1200,c=>actor(c,id,pose),true)
}
for(const [i,name] of tricks.slice(0,4).entries())job('card.'+name,512,384,c=>c.drawImage(illustration(i),0,0))
for(const [i,name] of items.entries())job('relic.'+name,512,512,c=>relic(c,i),true)
const titles=['1-holy-ground-fight','2-no-mans-land-fight','3-the-deep-end-fight','5-the-home']
for(const [i,name] of ['city.stair','front.trench','dome.pool','home.rail'].entries())job('bg.'+name,1920,1080,c=>stage(c,i+1,true,false))
for(const [i,title] of titles.entries())
for(const [w,h] of [[2560,1440],[1024,768]]){
  for(const mask of [false,true])job('screens/'+(mask?'masks/':'') +title+'.'+w+'x'+h,w,h,c=>{stage(c,i+1,false,mask);if(!mask)i===3?caption(c):fight(c,i+1)})
}
for(const [w,h] of [[2560,1440],[1024,768]])job('screens/4-the-run.'+w+'x'+h,w,h,zine)
for(const [w,h] of [[2560,1440],[1024,768]]){
  job('screens/masks/4-the-run.'+w+'x'+h,w,h,c=>{c.fillStyle='#000';c.fillRect(0,0,w,h)})
  for(const lifting of [false,true])job('scenes/'+(lifting?'the-lift':'intro-the-city')+'.'+w+'x'+h,w,h,c=>scene(c,lifting))
}
async function draw(id:string){
  const j=jobs.find(j=>j.id===id)!
  const c=paper(j.width,j.height)
  await Promise.all(['League Gothic','Courier Prime','Source Serif 4'].map(f=>document.fonts.load('18px "'+f+'"')))
  draws.get(id)!(c)
  document.body.replaceChildren(c.canvas)
  await new Promise(resolve=>requestAnimationFrame(resolve))
}
Object.assign(window,{__look:{jobs:()=>jobs,draw}})
