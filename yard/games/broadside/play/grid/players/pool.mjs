// Jobs over several threads: pool(url of the module, jobs, cores, each) -> the answers in the order of the jobs; each(answer, job) as they come; no new job after `until`. The module answers with work(job) when it is run as a worker.
import { isMainThread, parentPort, Worker } from 'node:worker_threads'
export function pool(url, jobs, cores = 4, each = null, until = Infinity) {
  const out = Array(jobs.length); let at = 0
  return Promise.all(Array.from({ length: Math.min(cores, jobs.length) }, () => new Promise((done, fail) => {
    const w = new Worker(url), next = () => { if (at < jobs.length && Date.now() < until) { const i = at++; w.once('message', (r) => { out[i] = r; each?.(r, jobs[i]); next() }); w.postMessage(jobs[i]) } else w.terminate().then(done) }
    w.on('error', fail); next()
  }))).then(() => out)
}
export const answers = (work) => { if (!isMainThread) parentPort.on('message', async (j) => parentPort.postMessage(await work(j))) }
