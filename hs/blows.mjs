import { open } from '~/tools/browse.mjs'
const { page: p, close } = await open({ delay: 0 }); p.on('pageerror',e=>console.log(String(e)))
await p.setViewportSize({width:1900,height:2340}); await p.goto('file:///tmp/hs/blows.html');await p.waitForTimeout(500);await p.screenshot({path:'shots/blows.png'});await close()
