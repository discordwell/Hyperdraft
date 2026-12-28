p='~/lab/h-scp/walk/walk.mjs'
s=open(p).read()
a="const press = async (sel, n = 0) => { const it = page.locator(sel).nth(n); await it.scrollIntoViewIfNeeded();"
assert a in s
s=s.replace(a,"""const tell = async (sel, n) => { const rows = []; for (let i = 0; i < 24; i++) { rows.push(await page.evaluate(([q, k]) => { const e = document.querySelectorAll(q)[k], b = e?.getBoundingClientRect(), g = document.querySelector('.rd-take'), all = [...document.querySelectorAll('.rd-theirs .rd-card, .rd-mine .rd-card')].length; return b && [b.x, b.y, b.width].map((v) => v.toFixed(1)).join(' ') + ' | ' + document.querySelector('.rd-take')?.getAttribute('style') + ' | cards ' + all; }, [sel, n])); await page.waitForTimeout(60); } console.log(sel, n, rows.join('\\n')); await shot('moves'); };
const press = async (sel, n = 0) => { const it = page.locator(sel).nth(n); await it.scrollIntoViewIfNeeded({ timeout: 4000 }).catch(async (e) => { await tell(sel, n); throw e; });""")
open(p,'w').write(s)
