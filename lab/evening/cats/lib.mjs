import { open } from '~/tools/browse.mjs'
export const dump = (page) => page.evaluate(()=>[...document.querySelectorAll('.t-table [class], .t-table button')].filter(e=>{const r=e.getBoundingClientRect();return r.width>20&&r.height>10}).map(b=>{const r=b.getBoundingClientRect();return b.tagName+'.'+String(b.className.baseVal??b.className)+' ['+[r.x,r.y,r.width,r.height].map(Math.round)+'] '+(b.getAttribute('aria-label')||'')}).join('\n'));
export const text = (page) => page.evaluate(()=>document.body.innerText);
export { open }
