import { open, wait } from './lib.mjs'
for (const size of ['desk', 'phone']) {
  const p = await open(size)
  await p.page.addInitScript(() => localStorage.setItem('hyperdraft:table:pace', '"common"'))
  await p.start(9000); await p.press('.pk-front[data-who=you] .pk-strike'); await wait(700); await p.press('.pk-use'); await wait(1500); await p.shot('said-ko')
  await wait(9000); const log = p.page.locator('header button, .t-strip button').first(); await log.click(); await wait(700)
  console.log(size, (await p.page.locator('.t-log, [role=dialog]').allInnerTexts()).join('\n').slice(0, 900)); await p.shot('said-log'); console.log(p.wrong); await p.close()
}
