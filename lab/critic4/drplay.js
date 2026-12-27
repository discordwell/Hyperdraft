const S=async()=>(await things()).split('\n');
const B=()=>page.locator('button',{hasText:/^(End turn|Attack|No attack|Block|No block|Keep|Next|To combat|Done|Take|This one|Let)/});
const say=async()=>page.evaluate(()=>[...document.querySelectorAll('button')].map(b=>b.innerText.trim().replace(/\s+/g,' ')).filter(Boolean).join(' | '));
