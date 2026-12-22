export default async function(page,snap){
  const at=async n=>page.evaluate(n=>{const u=M.units.find(u=>u.card==n);return[u.x*S,(u.y-place(u).h*.5)*S+STRIP()]},n)
  const ms=page.mouse,w=n=>page.waitForTimeout(n)
  await page.keyboard.press('3');await w(3800)
  let s=await at('Smelter Frame'),e=await at('Magenta Buzzer');await ms.move(s[0],s[1]);await ms.down();await ms.move(e[0]+420,e[1],{steps:12});await w(400);await snap('n1-refused');await ms.up();await w(600)
  s=await at('Salvager-7');e=await at('Hum-Swarm Alpha');await ms.move(s[0],s[1]);await ms.down();await ms.move(e[0]+330,e[1],{steps:12});await w(700);await snap('n2-salvager');await ms.up();await w(400)
  await page.click('#bEnd');await w(1500);await snap('n3-blow');await w(3500);await snap('n4-after');console.log(await page.evaluate(()=>JSON.stringify([M.core,M.units.map(u=>u.card+' '+stats(u).join('/')),M.yard.map(y=>y.card)])))
}
