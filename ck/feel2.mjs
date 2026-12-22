export default async function(page,snap){
  const at=async n=>page.evaluate(n=>{const u=M.units.find(u=>u.card==n)||M.hand.find(h=>h.card==n);return u?[u.x*S,(u.lane!==undefined?u.y-place(u).h*.6:u.y)*S+STRIP()]:null},n)
  const ms=page.mouse,w=n=>page.waitForTimeout(n),st=()=>page.evaluate(()=>JSON.stringify({c:M.compute,seat:M.seat,phase,core:M.core,turn:$('#turn').textContent,u:M.units.map(u=>[u.card.slice(0,8),...stats(u),!!u.go,u.block?u.block.card.slice(0,6):0])}))
  await page.keyboard.press('3');await w(3400);await snap('g1-coming')
  let s=await at('Ironclad Foreman'),c=await at('Magenta Buzzer');await ms.move(s[0],s[1]);await ms.down();await ms.move(c[0]+150,c[1]+20,{steps:12});await w(350);await snap('g2-blocking');console.log(await st());await ms.up();await w(500)
  s=await at('Smelter Frame');c=await at('Conga Constructor');await ms.move(s[0],s[1]);await ms.down();await ms.move(c[0]+120,c[1]+20,{steps:12});await w(300);await ms.up();await w(600);await snap('g3-both');console.log(await st())
  await page.keyboard.press('5');await w(300);await page.click('#bEnd');await w(2600);await snap('g4-blow');await page.click('#bEnd');await w(700);await snap('g5-next');console.log(await st())
  await page.keyboard.press('1');await w(200);console.log(await page.evaluate(()=>{const t=performance.now();for(let i=0;i<20;i++){step(now+.016);draw(now)}const f=(performance.now()-t)/20;const a=performance.now();paintRoom();return `frame ${f.toFixed(1)} ms, hall ${(performance.now()-a).toFixed(0)} ms`}))
}
