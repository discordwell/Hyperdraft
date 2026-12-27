import { open } from '~/tools/browse.mjs'
const { page, close } = await open({ size: 'desk', dir: '/tmp' }); await page.goto('file:///tmp/clk15-icons.html'); await page.screenshot({ path: '/tmp/clk15-icons.png', clip: { x: 0, y: 0, width: 520, height: 260 } }); await close()
