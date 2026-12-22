
(() => {
  const app=document.getElementById('app'), center=document.getElementById('center'), title=document.getElementById('modeTitle'), turn=document.getElementById('turnText'), round=document.getElementById('roundText'), action=document.getElementById('actionRow');
  const modes={
    1:{title:'kindling · open',turn:'YOUR TURN · 07',round:'07',action:'<div class="action-card"><div class="tiny">ready attack</div><strong>Take Root <em>5</em></strong></div><div class="versus">or</div><div class="action-card"><div class="tiny">grow line</div><strong>Grandroot <em>Ⅲ</em></strong></div>'},
    2:{title:'aim · held over Furnace Wyrm',turn:'YOUR TURN · AIM',round:'07',action:'<div class="action-card preview"><div class="tiny">Firecracker · ember</div><strong>2 damage <em>→ 6 / 12</em></strong></div><div class="arrow">→</div><div class="action-card"><div class="tiny">Furnace Wyrm</div><strong>8 / 12 <em>target</em></strong></div>'},
    3:{title:'foe acts · Stoke',turn:'OPPONENT · MOVE',round:'07',action:'<div class="action-card preview"><div class="tiny">Furnace Wyrm · Stoke</div><strong>5 damage <em>→ 9 / 16</em></strong></div><div class="arrow">→</div><div class="action-card"><div class="tiny">Grandroot</div><strong>14 / 16 <em>hit</em></strong></div>'},
    4:{title:'haunt · the fallen stay',turn:'YOUR TURN · ECHO',round:'07',action:'<div class="action-card preview"><div class="tiny">Skyfork’s echo · claw</div><strong>ghost light <em>+2 ember</em></strong></div><div class="versus">feeds</div><div class="action-card"><div class="tiny">Grandroot</div><strong>haunt <em>claw</em></strong></div>'}
  };
  function setMode(n, updateUrl=true){n=Math.max(1,Math.min(4,Number(n)||1)); app.className='app mode-'+n; center.className='center mode-'+n; title.textContent=modes[n].title; turn.textContent=modes[n].turn; round.textContent=modes[n].round; action.innerHTML=modes[n].action; if(updateUrl) history.replaceState({},'',`?m=${n}`);}
  setMode(new URLSearchParams(location.search).get('m')||1,false);
  window.addEventListener('keydown',e=>{if(/^[1-4]$/.test(e.key))setMode(e.key);});
  const hand=document.getElementById('hand'), ghost=document.getElementById('dragGhost'), dragImg=document.getElementById('dragImg'), dragName=document.getElementById('dragName'), dragEffect=document.getElementById('dragEffect'); let active=null, moved=false;
  hand.addEventListener('pointerdown',e=>{const card=e.target.closest('.hand-card');if(!card)return;active=card;moved=false;card.setPointerCapture?.(e.pointerId);dragImg.src=card.querySelector('img').src;dragName.textContent=card.dataset.name;dragEffect.textContent=card.dataset.effect;ghost.style.display='block';ghost.style.left=(e.clientX+14)+'px';ghost.style.top=(e.clientY-60)+'px';card.classList.add('is-dragging');});
  window.addEventListener('pointermove',e=>{if(!active)return;moved=true;ghost.style.left=(e.clientX+16)+'px';ghost.style.top=(e.clientY-62)+'px';const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('.target-zone');document.querySelectorAll('.target-zone').forEach(x=>x.classList.toggle('is-target',x===t));});
  window.addEventListener('pointerup',e=>{if(!active)return;const t=document.elementFromPoint(e.clientX,e.clientY)?.closest('.target-zone'); if(t&&active.dataset.name==='Firecracker')setMode(2); else if(!moved) setMode(2); active.classList.remove('is-dragging');document.querySelectorAll('.target-zone').forEach(x=>x.classList.remove('is-target'));active=null;ghost.style.display='none';});
  hand.querySelectorAll('.hand-card').forEach(c=>c.addEventListener('click',()=>setMode(2)));
  document.getElementById('undo').addEventListener('click',()=>setMode(1));
  document.getElementById('end').addEventListener('click',()=>setMode(3));
})();
