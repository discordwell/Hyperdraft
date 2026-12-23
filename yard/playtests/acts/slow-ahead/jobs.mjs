// Jobs side by side, each worker with the build of its own. A job is { key, do, ... }; its answer is written as one line the moment it ends, and a job whose key stands in the file already is not done again.
import { appendFileSync, existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads'
import { LIFTED, open } from './build.mjs'
import { again, lifted } from './again.mjs'
import { STOPS } from './others.mjs'
import { run } from './play.mjs'

export const read = (file) => (existsSync(file) ? readFileSync(file, 'utf8').split('\n').filter(Boolean).flatMap((l) => { try { return [JSON.parse(l)] } catch { return [] } }) : [])
/** Does the jobs that are not in `file` yet and gives every line of it. until: no new job after this time. */
export async function pool(build, jobs, file, { workers = 6, until = Infinity, say = () => {} } = {}) {
  const done = new Set(read(file).map((r) => r.key)), todo = jobs.filter((j) => !done.has(j.key)); let at = 0, n = 0
  await Promise.all(Array.from({ length: Math.min(workers, todo.length) }, () => new Promise((end, fail) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { build } }), next = () => { if (at < todo.length && Date.now() < until) w.postMessage(todo[at++]); else w.terminate().then(end) }
    w.on('message', (r) => { if (r === 'ready') return next(); appendFileSync(file, `${JSON.stringify(r)}\n`); say(++n, todo.length, r); next() }); w.on('error', fail)
  }))); return read(file)
}
if (!isMainThread && workerData?.build) {
  const B = await open(workerData.build), DO = { run: async (j) => run(B, j.player, j.seed, { on: j.on, acts: j.acts, book: j.book ?? true, turned: j.stop ? { stop: STOPS[j.stop](B, j.stop in LIFTED ? await lifted(B, j.stop) : null) } : {}, was: j.was }), again: (j) => again(B, j) }
  parentPort.on('message', async (j) => { const t = Date.now(); let r; try { r = await DO[j.do](j) } catch (e) { r = { error: String(e?.stack ?? e).slice(0, 600) } } parentPort.postMessage({ key: j.key, ...r, seconds: +((Date.now() - t) / 1000).toFixed(1) }) }); parentPort.postMessage('ready')
}
