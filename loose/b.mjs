import { open } from '~/tools/browse.mjs'
const { page, shot, problems, close } = await open({ size:'phone', delay: 0, dir:'/tmp/shots' });
await page.setContent('<h1>hello</h1><button style="margin-left:380px">wide wide</button>'); console.log(await shot('x'), await problems()); await close();
