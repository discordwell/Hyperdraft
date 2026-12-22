// tail.mjs seed deck foe : the matches on 8301 are kept as files; this replays the log of the newest ones that ended
const base = 'http://127.0.0.1:8301'
const list = await (await fetch(base + '/api/table')).json().catch(() => null); console.log(JSON.stringify(list)?.slice(0, 600))
