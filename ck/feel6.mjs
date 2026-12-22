export default async function(page,snap){
  const at=async n=>page.evaluate(n=>{const u=M.units.find(u=>u.card==n);return[u.x*S,(u.y-place(u).h*.5)*S+STRIP()]},n)
  const ms=page.mouse,w=n=>page.waitForTimeout(n)
  await page.keyboard.press('3');await w(3800)
  let s=await at('Smelter Frame'),e=await at('Magenta Buzzer');await ms.move(s[0],s[1]);await ms.down();await ms.move(e[0]+430,e[1],{steps:12});await w(400);await snap('p1-refused');await page.keyboard.press('Escape');await ms.up()
  await page.setViewportSize({width:1366,height:768});await w(2500);await page.keyboard.press('2');await w(1200);await snap('p2-1366')
  await page.setViewportSize({width:360,height:740});await w(2500);await page.keyboard.press('2');await w(1200);await snap('p3-360')
}
