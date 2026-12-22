
  const world = document.getElementById('world');
  const ghost = document.getElementById('dragGhost');
  const avatar = document.getElementById('avatar');
  let moment = Number(new URLSearchParams(location.search).get('m')) || 1;
  let dragging = false;
  let overLane = null;
  const laneOutcome = ['CREEPER 16 → 13','RAIDER 16 → 13','SKELETON 16 → 13'];
  function setMoment(n, updateUrl=true){
    moment = Math.max(1,Math.min(4,Number(n)||1));
    world.className = 'world moment-' + moment;
    document.querySelectorAll('.moment-dots button').forEach(b=>b.classList.toggle('active',Number(b.dataset.m)===moment));
    document.querySelector('.phase-label').textContent = moment===3 ? 'NIGHT' : 'DAY';
    document.querySelector('.phase-text').textContent = moment===3 ? 'NIGHT' : 'DAY';
    document.querySelector('.sun-dot').style.background = moment===3 ? '#c9d4b6' : '#e1ad40';
    const readout = document.querySelector('.outcome');
    readout.firstChild.textContent = laneOutcome[overLane||1];
    if(updateUrl) history.replaceState({},'',location.pathname+'?m='+moment);
    if(moment===2){ ghost.style.display='block'; placeGhostAtLane(1); }
    else if(!dragging) ghost.style.display='none';
  }
  function placeGhostAtLane(index){
    const lane = document.querySelectorAll('.lane')[index];
    if(!lane) return;
    const r = lane.getBoundingClientRect();
    ghost.style.left = (r.left+r.width/2)+'px';
    ghost.style.top = (r.top+r.height*.44)+'px';
    document.querySelectorAll('.lane').forEach(l=>l.classList.toggle('is-target',l===lane));
    overLane=index;
    document.querySelector('.outcome').firstChild.textContent = laneOutcome[index];
  }
  function updatePointer(x,y){
    ghost.style.left=x+'px'; ghost.style.top=y+'px';
    const el=document.elementFromPoint(x,y);
    const lane=el && el.closest ? el.closest('.lane') : null;
    document.querySelectorAll('.lane').forEach(l=>l.classList.toggle('is-target',l===lane));
    overLane=lane ? Number(lane.dataset.lane) : null;
    if(overLane!==null) document.querySelector('.outcome').firstChild.textContent=laneOutcome[overLane];
  }
  avatar.addEventListener('pointerdown',e=>{e.preventDefault();dragging=true;document.body.classList.add('dragging');ghost.style.display='block';avatar.setPointerCapture?.(e.pointerId);updatePointer(e.clientX,e.clientY);});
  avatar.addEventListener('pointermove',e=>{if(dragging) updatePointer(e.clientX,e.clientY)});
  function endDrag(e){if(!dragging)return;dragging=false;document.body.classList.remove('dragging');if(overLane!==null){setMoment(2);placeGhostAtLane(overLane)}else{setMoment(1)};}
  avatar.addEventListener('pointerup',endDrag); avatar.addEventListener('pointercancel',endDrag);
  document.addEventListener('keydown',e=>{if(['1','2','3','4'].includes(e.key))setMoment(e.key)});
  document.querySelectorAll('.moment-dots button').forEach(b=>b.addEventListener('click',()=>setMoment(b.dataset.m)));
  document.querySelectorAll('.lane').forEach(l=>l.addEventListener('pointerup',()=>{if(dragging) setMoment(2)}));
  window.addEventListener('resize',()=>{if(moment===2&&!dragging)placeGhostAtLane(overLane||1)});
  setMoment(moment,false);
