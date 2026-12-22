await ctx.ui('open'); for (const i of [0, 1, 2, 3]) { await wait(350); await shot('op' + i) } await idle(); return await st()
