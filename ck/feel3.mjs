export default async function(page,snap){
  const at=async n=>page.evaluate(n=>{const u=M.units.find(u=>u.card==n)||M.hand.find(h=>h.card==n);return u?[u.x*S,(u.lane!==undefined?u.y-place(u).h*.6:u.y)*S+STRIP()]:null},n)
  const ms=page.mouse,w=n=>page.waitForTimeout(n),st=async l=>console.log(l,await page.evaluate(()=>JSON.stringify({c:M.compute,seat:M.seat,phase,blow:blow&&+blow.t.toFixed(1),core:M.core,scrap:[M.scrap,M.opScrap],turn:$('#turn').textContent,u:M.units.map(u=>[u.card.slice(0,8),...stats(u),u.go?'go':'',u.block?'on '+u.block.card.slice(0,6):'',u.stand??''])})))
  await page.keyboard.press('3');await w(3600);await st('coming')
  let s=await at('Ironclad Foreman'),c=await at('Magenta Buzzer');await ms.move(s[0],s[1]);await ms.down();await ms.move(c[0]+100,c[1]+10,{steps:14});await w(700);await snap('h1-over');await st('over');await ms.up();await w(700)
  s=await at('Smelter Frame');c=await at('Conga Constructor');await ms.move(s[0],s[1]);await ms.down();await ms.move(c[0]+110,c[1]+20,{steps:14});await w(300);await ms.up();await w(900);await snap('h2-both');await st('both')
  await page.click('#bEnd');await w(6000);await snap('h3-after');await st('after')
  await page.keyboard.press('5');await w(300);await page.click('#bEnd');await w(6000);await snap('h4-one');await st('one block')
  await page.keyboard.press('z');await w(300);await st('undone')
}
