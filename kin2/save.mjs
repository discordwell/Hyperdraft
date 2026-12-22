import { writeFileSync } from 'node:fs'
for (const id of process.argv.slice(2)) writeFileSync(`/tmp/kin2/m/${id}.json`, JSON.stringify(await (await fetch(`http://127.0.0.1:8291/api/table/${id}?since=-1`)).json()))
