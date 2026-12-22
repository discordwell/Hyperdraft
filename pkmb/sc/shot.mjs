import { open } from '~/tools/browse.mjs'
const { page, shot, close } = await open({ size: 'desk', delay: 0, dir: '/tmp/pkmb/sc' });
await page.goto('file:///tmp/pkmb/sc/cage.html'); console.log(await shot('cage')); await (close ? close() : 0); process.exit(0)
