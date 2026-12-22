export default async function(page,snap){
  const at=async n=>page.evaluate(n=>{const u=M.units.find(u=>u.card==n)||M.hand.find(h=>h.card==n);return u?[u.x*S,(u.lane!==undefined?u.y-place(u).h*.6:u.y)*S+STRIP()]:null},n)
  const ms=page.mouse,w=n=>page.waitForTimeout(n),st=()=>page.evaluate(()=>JSON.stringify({c:M.compute,hand:M.hand.length,seat:M.seat,phase,held:held&&held.kind,tgt:held&&held.target&&held.target.card,snap:held&&held.snap&&+held.snap.toFixed(2),undo:undo.length,core:M.core,u:M.units.map(u=>[u.card.slice(0,8),...stats(u),!!u.go,u.block?u.block.card.slice(0,6):0])}))
  let a=await at('Modular Railgun'),b=await at('Ironclad Foreman');await ms.move(a[0],a[1]);await w(700);await snap('f1-hover');console.log('hover',await st())
  await ms.down();for(let i=1;i<=6;i++){await ms.move(a[0]+(b[0]-a[0])*i/14,a[1]+(b[1]-a[1])*i/9);await w(26)}await snap('f2-swing')
  for(let i=1;i<=8;i++){await ms.move(a[0]+(b[0]-a[0])*(.43+.57*i/8),b[1]);await w(26)}await w(420);await snap('f3-over');console.log('over',await st())
  await ms.up();await w(60);await snap('f4-weld');await w(700);await snap('f5-after');console.log('after',await st())
  await page.keyboard.press('z');await w(200);console.log('undo',await st())
  a=await at('Modular Railgun');await ms.move(a[0],a[1]);await ms.down();await ms.move(b[0],b[1],{steps:8});await w(400);await ms.up();await w(700)
  b=await at('Ironclad Foreman');await ms.move(b[0],b[1]+40);await ms.down();await ms.move(b[0]-230,b[1]+40,{steps:10});await w(250);await snap('f6-attack');console.log('armed',await st());await ms.up();await w(300);console.log('go',await st())
  await page.click('#bEnd');await w(330);await snap('f7-charge');await w(260);await snap('f8-hit');await w(1900);await snap('f9-hold');await page.click('#bEnd');await w(600);await snap('f10-done');console.log('done',await st())
  await page.keyboard.press('3');await w(3400);await snap('f11-coming');console.log('coming',await st())
  let s=await at('Smelter Frame'),c=await at('Conga Constructor');await ms.move(s[0],s[1]);await ms.down();await ms.move(c[0]+60,c[1]+20,{steps:12});await w(300);await snap('f12-blocking');console.log('blocking',await st());await ms.up();await w(500);await snap('f13-blocked');console.log('blocked',await st())
}
