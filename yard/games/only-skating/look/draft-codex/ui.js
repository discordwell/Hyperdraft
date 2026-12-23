import {fights} from './world.js'
import {cards,art} from './cards.js'
const glyphs={
 plain:'M3 16L12 6L21 16M3 20H21',
 spin:'M19 9C21 3 5 2 3 12C1 22 19 24 21 14C22 8 10 7 9 13M13 14L9 15L7 11',
 flip:'M3 16L15 3L21 9L9 22ZM4 6L8 2M16 22L21 17',
 grind:'M2 10L22 5M2 14L22 9M6 14V21M18 11V18',
 grab:'M3 11L7 18L12 21L20 17V6L17 5L16 11L15 3L12 3V11L9 4L7 5L8 14Z',
 gift:'M14 2L6 12L14 10L9 22L19 9L11 11Z',
 knight:'M5 21L15 10M9 4L17 4L21 10L16 15L9 8L6 12L3 9L9 3',
 trooper:'M3 19L7 12L12 15L6 22ZM8 12L15 5L18 8L12 14M15 5L21 2L18 8',
 brute:'M3 4L7 11L11 6L15 10L21 3L20 17L12 21L4 17ZM6 17L9 14L12 17L16 14L19 18',
 bailiff:'M5 22L17 10Q24 1 13 3L8 8L14 7M6 15L12 20',
 attendant:'M3 21L12 12L10 9L21 3L15 15L12 12M6 10L14 18',
 lord:'M12 4A7 7 0 1 0 12.1 4ZM17 16L22 21M8 11H16',
 heart:'M12 21L3 12Q-1 2 9 4L12 7L15 4Q25 2 21 12Z',
 coin:'M12 2A10 10 0 1 1 11.99 2M10 9H14V15H10Z',
 can:'M8 3H17M7 6H18V21H7ZM11 10L15 12L11 16',
 deck:'M4 4L15 2L18 17L7 19ZM9 22L22 20L19 6',
 map:'M2 6L9 3L16 6L22 3V18L16 21L9 18L2 21ZM9 3V18M16 6V21',
 undo:'M3 11L9 5M3 11L9 17M3 11H14Q22 11 20 20',
 chain:'M11 7L14 4Q21 0 21 8L17 13M7 10L3 15Q1 24 10 20L14 16M8 15L16 8',
 ring:'M12 3A9 9 0 1 1 11.99 3M12 8A4 4 0 1 1 11.99 8',
 shield:'M12 2L22 5L21 14L12 22L3 14L2 5Z',
 target:'M12 2V7M2 12H7M12 22V17M22 12H17M12 4A8 8 0 1 1 11.99 4'
}
export function icon(id,size=22,c='currentColor'){
 return '<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="'+c+'" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"><path d="'+glyphs[id]+'"/></svg>'
}
export function div(cls,html='',style='',parent=document.body){
 const e=document.createElement('div');e.className=cls;e.innerHTML=html;e.style.cssText=style
 parent.append(e);return e
}
const gold='#c7b574',white='#dfdfcd',aqua='#9dbfb4',lilac='#ba99e3'
export function bar(act,title=''){
 const name=['Holy Ground',"No Man’s Land",'The Deep End'][act-1]
 div('top','<strong><i>'+('0'+act)+'</i>'+name+'</strong><span>'+icon('heart',21,'#bb7368')+' 47 / 60</span><span>'+icon('coin',21,gold)+' 86</span><span>'+icon('can',21,aqua)+' '+icon('ring',21,gold)+'</span><small>'+title+'</small><span>'+icon('deck')+' Deck</span><span>'+icon('map')+' Map</span>')
}
function cast(act){
 const hp=[[47,60,6],[38,51,4],[22,29,0]]
 fights[act-1].forEach(([id,pose,x,y,h],i)=>{
  let [now,max,block]=hp[i]
  if(i===2&&act===3){now=76;max=90;block=8}
  const mid='left:'+x*100+'%;'
  if(i)div('intent',icon(id,28)+[0,9,6][i],mid+'top:'+((y-h)/10-5.6)+'%')
  const shield=block?'<span class="block">'+block+'</span>':''
  const chip=(s,t,k)=>'<span class="status">'+icon(s,17,k)+' '+t+'</span>'
  const status=i?chip('chain','+2',gold):chip('grind',1,aqua)+(act===1?'':chip('gift',1,lilac))
  div('hp',shield+'<span class="track"><b style="width:'+100*now/max+'%;background:'+(i?'#ae6054':gold)+'"></b></span><span>'+now+' <em>/ '+max+'</em></span><div class="tags">'+status+'</div>',mid)
 })
}
export function hud(act){
 bar(act)
 cast(act)
 div('line','<small>LINE</small>'+icon('spin',23,aqua)+icon('spin',23,aqua)+icon('grind',23,gold)+'<u></u>'+icon('target',20,white)+' 14 <u></u>'+icon('spin',22,gold)+' 540 <span>/ 720</span><b><i></i></b><small>Ultimate</small>')
 const hand=div('hand')
 for(const id of ['kickflip','boardslide','five_forty','tail_grab','ollie']){
  const [name,cost,kind,rank,,color]=cards[id]
  const card=div('card','<strong>'+name+'</strong><div class="rank">'+icon(kind,21,color)+'<span>'+('◆'.repeat(rank)||'◇')+'</span></div><i>'+cost+'</i>','--ink:'+color,hand)
  card.prepend(art(id,288))
 }
 div('energy','<div class="wheel">3</div>Energy<div class="piles">'+icon('deck',17)+' 8 &nbsp; '+icon('deck',17)+' 4</div>')
 div('control','<div class="kick">End turn</div><small>'+icon('undo',20)+' Undo</small>')
}
