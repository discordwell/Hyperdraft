import { open, wait } from './lib.mjs'
const p = await open('desk'); p.page.on('console', (m) => /error|warn/i.test(m.type()) && console.log(m.text().slice(0, 400)))
await p.start(9001)
const st = () => p.page.evaluate(() => [document.querySelector('.t-play').hasAttribute('data-holding'), !!document.querySelector('.pk-price'), document.querySelector('.pk').hasAttribute('data-holding'), [...document.querySelectorAll('.pk-mon')].map((e) => e.dataset.can).join()])
await p.page.evaluate(() => { for (const t of ['pointerdown', 'pointerup', 'click', 'pointercancel']) window.addEventListener(t, (e) => console.error(t, e.isTrusted, e.target.className, e.clientX, e.clientY, e.pointerId, e.pointerType, e.isPrimary), true) })
await p.press('.pk-once > [role=button]'); for (const ms of [0, 30, 100, 300, 600]) { await wait(ms); console.log(ms, JSON.stringify(await st())) }
await p.close()
