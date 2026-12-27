import { open } from '~/tools/browse.mjs'
await Promise.all(['desk','phone'].map(async (size) => { const { page, shot, problems, close } = await open({ size, delay: 20, dir: './shots' })
  for (const [n, u] of [['front','/'],['cards','/draft'],['cats','/draft/cats'],['depths','/draft/depths']]) { await page.goto('http://127.0.0.1:8139' + u); await page.waitForTimeout(1500); await shot(`${n}-${size}`); const w = await problems(); if (w.length) console.log(size, n, w.slice(0,4)) }
  await close() }))
