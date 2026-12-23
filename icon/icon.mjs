import { chromium } from '~/tools/node_modules/playwright/index.mjs'
import { readFileSync, writeFileSync } from 'node:fs'
const svg = readFileSync('~/wt/server-look/frontend/public/icon.svg', 'utf8'), b = await chromium.launch()
const p = await b.newPage({ viewport: { width: 700, height: 220 } })
await p.setContent(`<body style="margin:0;display:flex;gap:24px;align-items:center;padding:20px;background:#ddd">${[16, 32, 64, 160].map((n) => `<div style="width:${n}px;height:${n}px">${svg}</div>`).join('')}<div style="background:#333;padding:12px;display:flex;gap:12px">${[16, 32].map((n) => `<div style="width:${n}px;height:${n}px">${svg}</div>`).join('')}</div></body>`)
await p.screenshot({ path: 'sizes.png' })
const q = await b.newPage({ viewport: { width: 180, height: 180 } }); await q.setContent(`<body style="margin:0;background:#10161f">${svg.replace('rx="13" ', '').replace('<svg ', '<svg width="180" height="180" style="display:block" ')}</body>`)
await q.screenshot({ path: '~/wt/server-look/frontend/public/icon-180.png' }); await b.close()
