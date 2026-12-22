import { launch } from "~/wt/contract/yard/packages/shell/gfx/browser.ts";
const b=await launch(); const p=await (await b.newContext({viewport:{width:1640,height:900}})).newPage();
for (const n of process.argv.slice(2)) { await p.goto(`file://~/play/windows/${n}.html`); await p.waitForTimeout(1500); await p.screenshot({path:`~/play/windows/${n}.png`,fullPage:true}); }
await b.close();
