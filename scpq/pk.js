const out = []
for (const id of ['pick:45', 'pick:35']) { const was = (await page_()).last; const l = page.locator(`[data-move="${id}"]`).first(); await l.click(); await wait(500); if ((await page_()).last === was) { out.push('needs a second click ' + id); await l.click(); await wait(600) } }
await wait(600)
out.push(await ctx.go(['play:45'], 'm-10')); return out.join('\n')
