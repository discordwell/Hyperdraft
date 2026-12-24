// parts.mjs: node's test, for a file that takes long. PART=1/4 runs only every fourth of its tests, from the second on, so that four of it can run side by side. Without PART all of them run.
import { test as all } from 'node:test'
const [part, parts] = (process.env.PART || '0/1').split('/').map(Number); let nth = 0
export const test = (...what) => { if (nth++ % parts === part) return all(...what) }
