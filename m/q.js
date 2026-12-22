return await page.evaluate(()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent).map(b=>b.innerText.trim().slice(0,60)+'|'+(b.getAttribute('aria-label')||'')))
