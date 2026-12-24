import { mkdirSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
const hand = new URL('../../_bench/hand.mjs', import.meta.url).pathname
const base = 'http://127.0.0.1:47321/index.html'
mkdirSync('shots', { recursive: true })
const round = process.argv[2] ?? 'round1'
for (const size of ['desk', 'phone']) {
  const suffix = size === 'desk' ? '' : 'phone'
  const args = ['open', 'look-codex', `${base}?frame=0&t=0.4&still=1`]
  if (size === 'phone') args.push('phone')
  spawnSync('node', [hand, ...args], { stdio: 'ignore' })
  for (const frame of [0, 1, 2, 3, 4, 5]) {
    const file = `shots/${round}-f${frame}-${suffix || 'desk'}.png`
    spawnSync('node', [hand, 'shot', 'look-codex', file], { stdio: 'ignore' })
    if (frame < 5) spawnSync('node', [hand, 'key', 'look-codex', 'ArrowRight'], { stdio: 'ignore' })
  }
  spawnSync('node', [hand, 'close', 'look-codex'], { stdio: 'ignore' })
}
