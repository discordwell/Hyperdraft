
(()=>{
  const moments=[...document.querySelectorAll('.moment')], labels=['SITE AT REST','AT THE DOOR','FOUNDATION MOVES','ANOMALY REVEALED'];
  let current=1;
  const tooltip=document.getElementById('tooltip'), toast=document.getElementById('toast'), ghost=document.getElementById('ghost');
  function showToast(msg){toast.textContent=msg;toast.classList.add('show');clearTimeout(showToast.t);showToast.t=setTimeout(()=>toast.classList.remove('show'),1700)}
  function setMoment(n,announce=true){n=Math.max(1,Math.min(4,n));current=n;moments.forEach((m,i)=>m.classList.toggle('active',i===n-1));document.getElementById('moment-label').textContent=String(n).padStart(2,'0');document.getElementById('readout-text').textContent=labels[n-1];if(history.replaceState)history.replaceState(null,'','?m='+n);if(announce)showToast('MOMENT '+String(n).padStart(2,'0')+'  /  '+labels[n-1])}
  function tip(el,e){const text=el.dataset.tip||el.title;if(!text)return;tooltip.textContent=text;tooltip.style.left=Math.min(innerWidth-245,e.clientX+14)+'px';tooltip.style.top=Math.min(innerHeight-90,e.clientY+14)+'px';tooltip.classList.add('show')}
  document.querySelectorAll('[data-tip]').forEach(el=>{el.addEventListener('mouseenter',e=>tip(el,e));el.addEventListener('mousemove',e=>tip(el,e));el.addEventListener('mouseleave',()=>tooltip.classList.remove('show'));el.addEventListener('focus',e=>tip(el,{clientX:innerWidth/2,clientY:innerHeight/2}));el.addEventListener('blur',()=>tooltip.classList.remove('show'))});
  document.addEventListener('keydown',e=>{if(['1','2','3','4'].includes(e.key))setMoment(+e.key);if(e.key==='Escape')setMoment(1,false)});
  document.getElementById('run').addEventListener('click',()=>setMoment(2));document.querySelector('.run-target').addEventListener('click',()=>setMoment(2));document.getElementById('undo').addEventListener('click',()=>{setMoment(1);showToast('LAST ACTION UNDONE')});document.getElementById('end').addEventListener('click',()=>{setMoment(3);showToast('FOUNDATION TURN')});
  document.querySelectorAll('.choice').forEach((b,i)=>b.addEventListener('click',()=>{if(i===2){setMoment(1);showToast('RUN ENDED · CELLS KEPT')}else{setMoment(4);showToast(i===0?'DOOR CLOSED · 2 CELLS':'DOOR BROKEN · 2 CELLS')}}));
  let dragging=false; const card=document.querySelector('.drag-card');
  card.addEventListener('pointerdown',e=>{dragging=true;card.setPointerCapture(e.pointerId);card.classList.add('dragging');ghost.classList.add('show');ghost.style.left=e.clientX-58+'px';ghost.style.top=e.clientY-35+'px';e.preventDefault()});
  card.addEventListener('pointermove',e=>{if(!dragging)return;ghost.style.left=e.clientX-58+'px';ghost.style.top=e.clientY-35+'px';const r=document.querySelector('.run-target').getBoundingClientRect();document.querySelector('.run-target').style.outline=(e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom)?'3px solid #efc67f':''});
  card.addEventListener('pointerup',e=>{if(!dragging)return;dragging=false;card.classList.remove('dragging');ghost.classList.remove('show');document.querySelector('.run-target').style.outline='';const r=document.querySelector('.run-target').getBoundingClientRect();if(e.clientX>r.left&&e.clientX<r.right&&e.clientY>r.top&&e.clientY<r.bottom)setMoment(2);else showToast('DROP ON A CELL TO RUN')});
  const q=new URLSearchParams(location.search).get('m');if(q&&/^[1-4]$/.test(q))setMoment(+q,false);
})();
