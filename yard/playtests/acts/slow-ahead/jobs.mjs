// Jobs side by side, each worker with the build of its own. A job is { key, do, ... }; its answer is written as one line the moment it ends, and a job whose answer stands in the file already is not done again. One that went wrong is.
import { appendFileSync, existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'
import { LIFTED, open } from './build.mjs'
import { again, lifted } from './again.mjs'
import { door } from './door.mjs'
import { stop } from './others.mjs'
import { run } from './play.mjs'

/** One line a key, however often it was played (two commands may work on one folder): the first that is an answer, and an error only where there is none. */
export function read(file) {
  const of = new Map(); if (!existsSync(file)) return []
  for (const l of readFileSync(file, 'utf8').split('\n')) { let r; try { r = JSON.parse(l) } catch { continue } if (!of.has(r.key) || of.get(r.key).error) of.set(r.key, r) } return [...of.values()]
}
/** Does the jobs that are not in `file` yet and gives every line of it. until: no new job after this time. */
export async function pool(build, jobs, file, { workers = 6, until = Infinity, say = () => {} } = {}) {
  const done = new Set(read(file).filter((r) => !r.error).map((r) => r.key)), todo = jobs.filter((j) => !done.has(j.key)); let at = 0, n = 0
  await Promise.all(Array.from({ length: Math.min(workers, todo.length) }, () => new Promise((end, fail) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { build } }), next = () => { if (at < todo.length && Date.now() < until) w.postMessage(todo[at++]); else w.terminate().then(end) }
    w.on('message', (r) => { if (r === 'ready') return next(); appendFileSync(file, `${JSON.stringify(r)}\n`); say(++n, todo.length, r); next() }); w.on('error', fail)
  }))); return read(file)
}
if (!isMainThread && workerData?.build) {
  const B = await open(workerData.build), DO = { run: async (j) => run(B, j.player, j.seed, { on: j.on, acts: j.acts, book: j.book ?? true, turned: j.stop ? { stop: stop(B, j.stop, j.stop in LIFTED ? await lifted(B, j.stop) : null) } : {}, was: j.was }), again: (j) => again(B, j), door: (j) => door(B, j) }
  parentPort.on('message', async (j) => { const t = Date.now(); let r; try { r = await DO[j.do](j) } catch (e) { r = { error: String(e?.stack ?? e).slice(0, 600) } } parentPort.postMessage({ key: j.key, ...r, seconds: +((Date.now() - t) / 1000).toFixed(1) }) }); parentPort.postMessage('ready')
}
