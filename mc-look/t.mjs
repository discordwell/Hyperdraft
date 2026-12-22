import { open } from '~/tools/browse.mjs'
const { page, close } = await open({ size: 'desk', delay: 0, dir: '/tmp/mc-look' })
await page.goto('file://$LEAD/looks/minecraft/opus/index.html?m=1'); await page.waitForTimeout(500)
const info = () => page.evaluate(() => JSON.stringify([innerWidth, innerHeight, Hpx, canvas.width, canvas.height, canvas.getBoundingClientRect(), document.body.scrollTop, document.documentElement.scrollTop, gl.drawingBufferHeight, [...gl.getParameter(gl.VIEWPORT)]]))
console.log(await info()); await page.evaluate(() => { draw(); }); await page.waitForTimeout(300); console.log(await info()); await page.screenshot({ path: '/tmp/mc-look/q2.png' }); await close()
