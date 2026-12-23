import {sheet} from "./sheets.js"
import {map} from "./map.js"
import {home,scene} from "./story.js"
import {fight} from './world.js'
import {hud} from './ui.js'
import {canvas,solo} from './studio.js'
import {art,relic} from './cards.js'
const args=new URLSearchParams(location.search)
await Promise.all(['League','Courier','Book'].map(f=>document.fonts.load('24px '+f)))
const ctx=canvas(innerWidth,innerHeight)
document.body.append(ctx.canvas)
const act=+args.get('act'),mask=args.has('mask')
if(args.has("sheet"))await sheet(ctx,args.get("sheet"))
else if(args.has("map"))map(ctx,mask)
else if(args.has("home"))home(ctx,mask)
else if(args.has("scene"))scene(ctx,args.get("scene"))
else if(act){
 fight(ctx,act,mask)
 if(!mask)hud(act)
}else if(args.has('card'))ctx.drawImage(art(args.get('card'),innerWidth),0,0)
else if(args.has('relic'))relic(ctx,args.get('relic'))
else solo(ctx,args.get('id'),args.get('pose'))
if(mask){
 ctx.globalCompositeOperation='source-in';ctx.fillStyle='white';ctx.fillRect(0,0,innerWidth,innerHeight)
 ctx.globalCompositeOperation='destination-over';ctx.fillStyle='black';ctx.fillRect(0,0,innerWidth,innerHeight)
}
await document.fonts.ready
requestAnimationFrame(()=>window.__ready=true)
