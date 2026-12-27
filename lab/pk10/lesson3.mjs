import { open, wait } from './lib.mjs'
for (const size of ['desk', 'phone']) {
  const p = await open(size)
  const id = await p.start(9000)
  await p.page.addInitScript((id) => localStorage.setItem('hyperdraft:table:lesson', JSON.stringify({ pokemon: id })), id)
  await p.page.reload(); await p.page.waitForSelector('.t-lesson'); await wait(2500)
  console.log(size, await p.page.locator('.t-lesson p').innerText()); await p.shot('said-attack')
  await p.press('.pk-front[data-who=you] .pk-strike'); await wait(700); await p.shot('said-attack-chosen'); console.log(p.wrong); await p.close()
}
