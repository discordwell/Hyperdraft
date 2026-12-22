const log=[];let k=0;const T0=Date.now();
const LIMIT=typeof SECS==='undefined'?150000:SECS*1000;
while(Date.now()-T0<LIMIT){const p=await yours();if(p.over){log.push(['over',p.over]);await wait(2500);await shot('au-over');break}
 const b=p.steps.at(-1).board,ms=p.moves.filter(m=>!m.why_not&&!/^(stop|hold|mana|undo)$/.test(m.kind)),ask=b.ask?.kind;
 const has=re=>ms.find(m=>re.test(m.label));let act=null;
 const foes=b.foe.creatures.map(i=>b.cards[i]);
 if(ask==='main'){act=has(/^Play /)||ms.find(m=>m.kind==='cast'&&!m.targets.length)||ms.find(m=>m.kind==='cast'&&/their /.test(m.label)&&!/Demolition/.test(m.label))||(b.step==='main1'?has(/^Attack them with|^Attack .* with/):null)||(b.combat&&b.combat.lanes?.length?'end':null)||'end'}
 else if(ask==='attack'){act='end'}
 else if(ask==='block'){const g=ms.filter(m=>m.kind==='guard');const c=b.combat;act=(!c.lanes.some(l=>l.blockers.length)&&g.find(m=>{const w=c.could.find(q=>q.blocker===m.source&&m.targets.includes(q.attacker));return w&&!w.blocker_dies}))||'end'}
 else if(ask==='respond'){act=ms.find(m=>m.kind==='cast'&&/their /.test(m.label)&&b.active==='foe')||'end'}
 else act=ms.find(m=>/pick|choose|done/.test(m.kind)&&!/nothing/i.test(m.label))||'end';
 const n='au'+String(k++).padStart(2,'0');
 try{if(act==='end'){const w=await page.locator('.t-controls .t-end').first().innerText();if(ask!=='main'||/Attack/.test(w))await shot(n);await press('.t-controls .t-end');log.push([n,b.turn,ask,'>'+w.trim()])}
 else{const l=await move('^'+act.label.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$',/cast|send|guard|act/.test(act.kind)?n:undefined);log.push([n,b.turn,ask,l])}}catch(e){log.push([n,String(e).slice(0,160)]);await shot(n+'x');await page.keyboard.press('Escape');}
 for(let i=0;i<20;i++){const q=await pg();if(q.last!==p.last)break;await wait(150)}
}
return log.map(x=>x.join(' | '));
