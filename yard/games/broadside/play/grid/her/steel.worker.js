// steel.worker.js: everything she hears is made here, beside the page: it is a second and a half of reckoning, and 25 of its pieces were longer than a picture. Each sound goes over as soon as it is made: { name, x }, and after the first twenty { tail }.
import { BANK, tail } from './metal.js'

const give = (what, ...of) => postMessage(what, of.map((x) => x.buffer))
for (const [i, { name, make }] of BANK.entries()) {
  if (i === 20) { const { jobs, out } = tail(); for (const job of jobs) job(); give({ tail: out }, ...out) }
  const all = make(); let q; do q = all.next(); while (!q.done); give({ name, x: q.value }, q.value)
}
close()
