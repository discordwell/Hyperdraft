
(() => {
  const duel=document.getElementById('duel');
  const phase=document.getElementById('phaseStamp');
  const leftNum=document.getElementById('leftNum');
  const rightNum=document.getElementById('rightNum');
  const impact=document.getElementById('impact');
  const readoutTitle=document.getElementById('readoutTitle');
  const eventList=document.getElementById('eventList');
  const stateTag=document.getElementById('stateTag');
  const dragCard=document.querySelector('.drag-card');
  let current=1;
  const moments={
    1:{title:'Your turn · field is quiet',phase:'YOUR TURN · MAIN PHASE 1',tag:'BATTLEFIELD · 01',left:'—',right:'—',events:[['01','Battle Ox','stands in attack.'],['02','Two set cards','keep their faces.'],['03','Choose a card','from the hand.']]},
    2:{title:'Attack preview · choose your answer',phase:'TARGET LOCK · BATTLE DECLARE',tag:'TARGET LOCK · 02',left:'1900',right:'1000',events:[['01','Spear Dragon','ATK 1900 held over Dekoichi.'],['02','Battle result','+900 damage · target destroyed.'],['03','Set answer','still hidden until chosen.']]},
    3:{title:'Opponent move · watch the set card',phase:'OPPONENT · BATTLE PHASE',tag:'OPPONENT MOVE · 03',left:'1700',right:'1000',events:[['01','Battle Ox','is being tested.'],['02','Dekoichi','holds DEF 1000.'],['03','Set card','may answer this attack.']]},
    4:{title:'Answer window · the face-down card turns',phase:'RESPONSE · CHAIN 1',tag:'ANSWER WINDOW · 04',left:'1900',right:'1000',events:[['01','Spear Dragon','ATK 1900 attacks Dekoichi.'],['02','Mirror Force','revealed from set.'],['03','Chain result','attacking monsters are destroyed.']]}
  };
  function setMoment(m,fromDrag=false){
    current=Math.max(1,Math.min(4,m)); const d=moments[current];
    duel.className='duel moment'+current;
    phase.textContent=d.phase; stateTag.textContent=d.tag; leftNum.firstChild.nodeValue=d.left; rightNum.firstChild.nodeValue=d.right;
    readoutTitle.textContent=d.title;
    eventList.innerHTML=d.events.map((e)=>`<div class="event"><i>${e[0]}</i><span><strong>${e[1]}</strong> ${e[2]}</span></div>`).join('');
    const t=document.querySelector('.field.player .slot'); if(t) t.classList.toggle('target',current===2||current===4);
    if(current===2||current===4){document.querySelectorAll('.drag-card').forEach(c=>c.classList.add('drag-target'))}else{document.querySelectorAll('.drag-card').forEach(c=>c.classList.remove('drag-target'))}
    const u=new URL(location.href); u.searchParams.set('m',current); history.replaceState({},'',u);
  }
  document.addEventListener('keydown',e=>{if(e.key>='1'&&e.key<='4')setMoment(+e.key)});
  document.querySelectorAll('[data-tooltip]').forEach(el=>el.addEventListener('click',()=>el.classList.toggle('open')));
  let dragging=false,startX=0,startY=0;
  dragCard.addEventListener('pointerdown',e=>{dragging=true;startX=e.clientX;startY=e.clientY;dragCard.setPointerCapture(e.pointerId);dragCard.classList.add('dragging');e.preventDefault()});
  dragCard.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-startX,dy=e.clientY-startY;dragCard.style.transform=`translate(${dx}px,${Math.min(dy,-28)}px) rotate(${dx/16}deg) scale(1.14)`});
  dragCard.addEventListener('pointerup',e=>{if(!dragging)return;dragging=false;dragCard.releasePointerCapture(e.pointerId);dragCard.classList.remove('dragging');dragCard.style.transform='';if(Math.abs(e.clientX-startX)>35||Math.abs(e.clientY-startY)>35)setMoment(2,true)});
  document.getElementById('activateBtn').addEventListener('click',()=>setMoment(4));
  document.getElementById('passBtn').addEventListener('click',()=>setMoment(3));
  document.getElementById('undoBtn').addEventListener('click',()=>setMoment(Math.max(1,current-1)));
  document.getElementById('endBtn').addEventListener('click',()=>setMoment(current===3?1:3));
  const q=new URLSearchParams(location.search).get('m'); if(q)setMoment(+q);
})();
