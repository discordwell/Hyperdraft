(function(){
  const app=document.getElementById('app'), table=document.getElementById('table'), preview=document.getElementById('preview');
  const label=document.getElementById('modeLabel'), title=document.getElementById('centerTitle'), sub=document.getElementById('centerSub');
  const ghost=document.getElementById('dragGhost');
  const modes={
    1:{label:'01 / YOUR TURN · REST',title:'BUILD PHASE',sub:'PARTS ONLINE · ATTACK NEXT TURN'},
    2:{label:'02 / WELD PREVIEW · TARGET LOCKED',title:'WELD PREVIEW',sub:'FORGE-CANNON · 5 COMPUTE · 2 SLOTS'},
    3:{label:'03 / OPPONENT MOVE · ETHOS-7',title:'OPPONENT ACTING',sub:'HEURISTIC LOOP · TARGETING YOUR FLOOR'},
    4:{label:'04 / CORE RULE · BUILD MATTERS',title:'PARTS ONLINE',sub:'CHASSIS WAITS · WELD WORKS NOW'}
  };
  function setMode(n, fromDrag){
    n=Math.max(1,Math.min(4,Number(n)||1)); app.className='app mode'+n; label.textContent=modes[n].label; title.textContent=modes[n].title; sub.textContent=modes[n].sub;
    preview.classList.toggle('show',n===2); table.dataset.mode=n; history.replaceState(null,'','?m='+n);
    if(n===3){document.querySelectorAll('.enemy-unit')[1].classList.add('tapped')} else {document.querySelectorAll('.enemy-unit')[1].classList.remove('tapped')}
    if(n===4){document.getElementById('robotForeman').classList.add('new-build')} else {document.getElementById('robotForeman').classList.remove('new-build')}
    if(!fromDrag) window.scrollTo(0,0);
  }
  const initial=new URLSearchParams(location.search).get('m'); setMode(initial||1);
  window.addEventListener('keydown',e=>{if(e.key>='1'&&e.key<='4')setMode(e.key);});
  document.getElementById('undo').addEventListener('click',()=>setMode(1));
  document.getElementById('end').addEventListener('click',()=>setMode(3));
  let source=null,dragging=false;
  function startDrag(card,x,y){source=card;updatePreview(card);dragging=true;document.body.classList.add('dragging');card.classList.add('drag-source');ghost.style.display='block';ghost.querySelector('img').src=card.querySelector('img').src;ghost.querySelector('b').textContent=card.dataset.card;moveGhost(x,y);document.querySelectorAll('[data-drop]').forEach(r=>r.classList.remove('drop-target'));}
  function moveGhost(x,y){ghost.style.left=(x-58)+'px';ghost.style.top=(y-42)+'px';}
  function updatePreview(card){if(!card)return;const img=card.querySelector('img').src;const name=card.dataset.card;const power=Number(card.dataset.power||0);const health=Number(card.dataset.health||0);document.getElementById('previewImg').src=img;document.getElementById('previewImg').alt=name;document.getElementById('previewName').textContent=name;document.getElementById('previewType').textContent=card.querySelector('.card-type').textContent;document.getElementById('previewCost').textContent=card.querySelector('.cost').textContent;document.getElementById('previewStats').innerHTML=(power?('+'+power+' <small>⚡</small> '):'')+(health?('+'+health+' <small>♥</small>'):'');document.getElementById('beforeStats').textContent='9 / 9';document.getElementById('afterStats').textContent=(9+power)+' / '+(9+health);}
  function updateHover(x,y){if(!dragging)return;const hit=document.elementFromPoint(x,y);const target=hit?.closest('[data-drop]');document.querySelectorAll('[data-drop]').forEach(r=>r.classList.toggle('drop-target',r===target));if(target && source?.dataset.type==='part'){if(table.dataset.mode!=='2')setMode(2,true);preview.classList.add('show');}else if(table.dataset.mode==='2'){setMode(1,true);}}
  function endDrag(x,y){if(!dragging)return;const target=document.elementFromPoint(x,y)?.closest('[data-drop]');const card=source;dragging=false;document.body.classList.remove('dragging');document.querySelectorAll('.drag-source').forEach(e=>e.classList.remove('drag-source'));document.querySelectorAll('.drop-target').forEach(e=>e.classList.remove('drop-target'));ghost.style.display='none';if(target && card.dataset.type==='part'){setMode(2,true);document.getElementById('centerSub').textContent=card.dataset.card.toUpperCase()+' · WORKS AT ONCE';}source=null;}
  document.querySelectorAll('.hand-card').forEach(card=>{
    card.addEventListener('pointerdown',e=>{if(e.button!==0)return;card.setPointerCapture(e.pointerId);startDrag(card,e.clientX,e.clientY);});
    card.addEventListener('pointermove',e=>{if(dragging){moveGhost(e.clientX,e.clientY);updateHover(e.clientX,e.clientY);}});
    card.addEventListener('pointerup',e=>endDrag(e.clientX,e.clientY));
    card.addEventListener('pointercancel',()=>endDrag(-1,-1));
    card.addEventListener('dragstart',e=>{startDrag(card,e.clientX||0,e.clientY||0);e.dataTransfer.effectAllowed='move';});
    card.addEventListener('dragend',e=>endDrag(e.clientX||0,e.clientY||0));
    card.addEventListener('click',()=>{if(!dragging&&card.dataset.type==='part')setMode(2);});
  });
  document.querySelectorAll('[data-drop]').forEach(t=>{t.addEventListener('pointerenter',()=>{if(dragging)t.classList.add('drop-target')});t.addEventListener('pointerleave',()=>t.classList.remove('drop-target'));});
})();
