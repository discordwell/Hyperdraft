export default async function(page,snap){
  const at=async n=>page.evaluate(n=>{const u=M.units.find(u=>u.card==n);if(u)return[u.x*S,(u.y-place(u).h*.5)*S+STRIP()];const h=M.hand.find(h=>h.card==n)||M.yard.find(h=>h.card==n);return h?[h.x*S,h.y*S+STRIP()]:null},n)
  const ms=page.mouse,w=n=>page.waitForTimeout(n),st=async l=>console.log(l,await page.evaluate(()=>JSON.stringify({c:M.compute,seat:M.seat,turn:M.turn,phase,core:M.core,yard:M.yard.map(y=>y.card.slice(0,7)),hand:M.hand.map(h=>h.card.slice(0,7)+' '+price(M,h.card)),undo:undo.length,u:M.units.map(u=>u.card.slice(0,7)+' '+stats(u).join('/')+(u.go?' go':'')+(u.tired?' tired':'')+(u.chain?' chain':'')+(u.block?' on '+u.block.card.slice(0,5):''))})))
  const drag=async(a,b,dx=0,dy=0,n=0)=>{const s=await at(a),e=await at(b);await ms.move(s[0],s[1]);await ms.down();await ms.move((s[0]+e[0])/2,Math.min(s[1],e[1])-40,{steps:8});await ms.move(e[0]+dx,e[1]+dy,{steps:10});await w(450);if(n)await snap(n);await ms.up();await w(700)}
  const hov=await at('Smelter Frame');await ms.move(hov[0],hov[1]);await w(900);await snap('k0-hover');
  await drag('BUZZSAW MK-III','Smelter Frame',0,-60,'k1-yard');await st('yard weld');await page.click('#bUndo');await w(300);await st('undone')
  await drag('Modular Railgun','Ironclad Foreman',0,-60,'k2-rail');await st('welded')
  await drag('Ironclad Foreman','Hum-Swarm Alpha',320,0,'k3-armed');await st('armed');await page.click('#bEnd');await w(420);await snap('k4-charge');await w(700);await snap('k5-hit');await w(4500);await snap('k6-after');await st('after')
  await page.click('#bEnd');await w(1200);await snap('k7-theirs');await st('theirs');await w(3200);await st('attack')
  await drag('Smelter Frame','Magenta Buzzer',330,0,'k8-refused');await st('refused');await page.click('#bEnd');await w(1800);await snap('k9-mine');await st('my turn')
  for(let i=0;i<2;i++){await page.click('#bEnd');await w(5200);await st('their '+i);await page.click('#bEnd');await w(6500);await st('mine '+i)}
  await snap('k10-late')
}
