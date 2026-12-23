(() => {
  const T = window.TOY
  const $ = (q) => document.querySelector(q)
  const app = document.querySelector('.app')
  let fight = localStorage.getItem('drift-fight') || 'first'
  let deck = localStorage.getItem('drift-deck') || 'starter'
  let seed = +(localStorage.getItem('drift-seed') || 1)
  let state = T.start({ seed, fight, deck: T.DECKS[deck] })
  let history = [], drag = null, pendingState = null, anim = null, hintTimer = null, audio = null
  const fsel = $('#fight'), dsel = $('#deck'), seedInput = $('#seed'), svg = $('#board'), hand = $('#hand'), readout = $('#readout'), intents = $('#intents'), hull = $('#hull'), foeHull = $('#foeHull'), hullText = $('#hullText'), foeText = $('#foeText'), turnText = $('#turn'), eventText = $('#events'), pill = $('#forecastPill'), help = $('#help'), overlay = $('#overlay')

  const esc = (s) => String(s).replace(/[&<>"']/g, (x) => ({ '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;' }[x]))
  const boardPoint = (x, y) => ({ x: (x + 9) / 18 * 1000, y: (6 - y) / 12 * 700 })
  const worldPoint = (px, py) => { const r = svg.getBoundingClientRect(); return { x: px / r.width * 18 - 9, y: 6 - py / r.height * 12 } }
  const pct = (n, d) => `${Math.max(0, Math.min(100, d ? n / d * 100 : 0))}%`
  const fmt = (n) => Number(n).toFixed(Math.abs(n - Math.round(n)) < .01 ? 0 : 1)
  const active = () => T.over(state) == null
  const action = (kind, id) => T.legal(state).find((a) => a.kind === kind && (kind !== 'card' || a.card === id))
  function remember() { history.push(structuredClone(state)); if (history.length > 30) history.shift() }
  function wakeAudio() { if (audio) return; try { audio = new AudioContext(); const o = audio.createOscillator(), g = audio.createGain(); o.type = 'sine'; o.frequency.value = 74; g.gain.value = .018; o.connect(g).connect(audio.destination); o.start(); } catch {} }
  function showHint(text) { help.textContent = text; help.classList.add('show'); clearTimeout(hintTimer); hintTimer = setTimeout(() => help.classList.remove('show'), 2600) }
  function displayState(s = state, mix = null) {
    const p = mix?.player || s.player
    const foes = s.foes.map((f, i) => ({ ...f, ...(mix?.foes?.find((q) => q.id === f.id) || {}) }))
    const ord = mix?.ordnance || s.ordnance
    const fp = T.forecast(s)
    const W = 18, H = 12
    const pt = (o) => boardPoint(o.x, o.y)
    let h = ''
    for (let x = -9; x <= 9; x++) { const a = pt({x,y:-6}), b = pt({x,y:6}); h += `<line class="gridline" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>` }
    for (let y = -6; y <= 6; y++) { const a = pt({x:-9,y}), b = pt({x:9,y}); h += `<line class="gridline" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>` }
    const wl = pt(s.well); h += `<circle class="well" cx="${wl.x}" cy="${wl.y}" r="${Math.min(svg.clientWidth,svg.clientHeight)*.105}"/><circle class="well-core" cx="${wl.x}" cy="${wl.y}" r="5"/>`
    for (const r of s.rocks) { const q = pt(r); h += `<circle class="rock" cx="${q.x}" cy="${q.y}" r="13"/><text class="tiny" x="${q.x}" y="${q.y+4}">rock</text>` }
    const ghost = (o, next = false) => { const q = pt(o), c = next ? 'ghost next' : 'ghost'; return `<circle class="${c}" cx="${q.x}" cy="${q.y}" r="${next ? 15 : 19}"/>` }
    const drawPath = (a, b, cls) => { const p1=pt(a),p2=pt(b); return `<line class="${cls}" x1="${p1.x}" y1="${p1.y}" x2="${p2.x}" y2="${p2.y}"/>` }
    h += drawPath(p, { x:p.x+p.vx, y:p.y+p.vy }, 'path') + ghost(fp.player || {x:p.x+p.vx,y:p.y+p.vy})
    h += ghost({ x:p.x+p.vx*2, y:p.y+p.vy*2 }, true)
    const wedges = (o, foe = false) => { const q=pt(o), hd=o.heading || Math.atan2(o.vy||0,o.vx||1), r=Math.min(svg.clientWidth,svg.clientHeight)*.14, side=`<path class="${foe?'foe-arc':'arc'}" d="M ${q.x} ${q.y} L ${q.x+Math.cos(hd+Math.PI/3)*r} ${q.y-Math.sin(hd+Math.PI/3)*r} A ${r} ${r} 0 0 ${Math.sin(hd)>=0?1:0} ${q.x+Math.cos(hd+2*Math.PI/3)*r} ${q.y-Math.sin(hd+2*Math.PI/3)*r} Z"/>`; return side }
    h += wedges(p)
    for (const f of foes.filter((x) => x.hp > 0)) { const pf=fp.foes.find((x)=>x.id===f.id) || f; h += drawPath(f,pf,'path-foe') + ghost(pf) + ghost({x:f.x+f.vx*2,y:f.y+f.vy*2},true) + wedges(f,true); }
    for (const o of ord.filter((x)=>x.life === undefined || x.life > 0)) { const q=pt(o), cls=o.kind==='torpedo'||o.kind==='curve'?'ord-torpedo':o.kind==='anchor'?'ord-anchor':o.kind==='enemyTorpedo'?'ord-enemy':'ord-mine'; h += `<circle class="${cls}" cx="${q.x}" cy="${q.y}" r="${o.kind==='mine'||o.kind==='anchor'?8:6}"/>` }
    for (const e of (fp.events || []).filter((x) => x.type === 'hit')) { const target = e.target ? (fp.foes || []).find((f) => f.id === e.target) : fp.player; if (target) { const q = pt(target); h += `<circle class="impact" cx="${q.x}" cy="${q.y}" r="22"/><text class="damage-label" x="${q.x+24}" y="${q.y-18}">-${fmt(e.amount || 0)}</text>` } }
    const ship = (o, cls, label) => { const q=pt(o), hd=o.heading||Math.atan2(o.vy||0,o.vx||1), len=34, wid=17, ux=Math.cos(hd),uy=-Math.sin(hd), px=-uy,py=ux, nose={x:q.x+ux*len/2,y:q.y+uy*len/2}, tail={x:q.x-ux*len/2,y:q.y-uy*len/2}; return `<g class="ship ${cls}" data-id="${label}"><polygon points="${nose.x},${nose.y} ${tail.x+px*wid/2},${tail.y+py*wid/2} ${tail.x-px*wid/2},${tail.y-py*wid/2}"/><polygon class="${cls==='ship-player'?'ship-side':'foe-side'}" points="${q.x+px*wid*.55},${q.y+py*wid*.55} ${tail.x+px*wid/2},${tail.y+py*wid/2} ${tail.x-px*wid/2},${tail.y-py*wid/2} ${q.x-px*wid*.55},${q.y-py*wid*.55}"/><text class="label" x="${q.x}" y="${q.y+4}">${esc(label)}</text></g>` }
    h += ship(p,'ship-player','YOU')
    for (const f of foes.filter((x)=>x.hp>0)) h += ship(f, f.type==='core'?'ship-foe ship-core':'ship-foe', f.id)
    if (drag) { const a=pt(p), b=boardPoint(drag.preview.x,drag.preview.y); h += `<line class="drag-guide" x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}"/>` }
    svg.innerHTML = h
    svg.querySelectorAll('.ship').forEach((el) => el.addEventListener('pointerdown', onShipDown))
    const artifactBox = $('#artifacts'); artifactBox.innerHTML = (s.artifacts || []).map((id) => `<span title="${esc(T.ARTIFACTS[id]?.text || '')}">${esc(T.ARTIFACTS[id]?.name || id)}</span>`).join(' · ') || 'No artifact';
    const hp = T.health(s); hull.style.width=pct(hp.you,hp.youMax); foeHull.style.width=pct(hp.foes,hp.foesMax); hullText.textContent=`Hull ${fmt(hp.you)} / ${hp.youMax}`; foeText.textContent=`Foes ${fmt(hp.foes)} / ${hp.foesMax}`; turnText.textContent=`Turn ${Math.min(s.turn,s.maxTurns)} / ${s.maxTurns}`
    const dmg = Math.max(0, s.player.hp - fp.health); pill.innerHTML = `End now <strong>${fmt(fp.health)} hull</strong>${dmg ? ` · ${fmt(dmg)} lost` : ' · no hit'}`
    readout.innerHTML = `<b>${active() ? 'Forecast' : (T.over(s)==='won'?'Clear':'Hull lost')}</b> · ${fp.events?.slice(-2).map((e)=>esc(e.text)).join(' ') || 'Drag the hull to bend its next path.'}`
    intents.innerHTML = foes.filter((f)=>f.hp>0).map((f)=>`<div class="intent"><span>${esc(f.id)}</span><em>${esc(f.intent||'drifts')}</em><b>${fmt(f.hp)}</b></div>`).join('') || '<div class="intent"><em>no contacts</em></div>'
  }
  function render(boardState = state, mix = null) { displayState(boardState,mix); hand.innerHTML = state.hand.map((id,i)=>{ const c=T.CARDS[id]; const a=action('card',id); return `<button class="card ${a?.moves?'move':''}" data-card="${esc(id)}" title="${esc(c.text)}"><span class="key">${i+1}</span><span class="cost">${c.cost} care${a?.moves?' · helm':''}</span><strong>${esc(c.name)}</strong><small>${esc(c.text)}</small></button>` }).join(''); $('#undo').disabled=!history.length; $('#end').disabled=!active(); if(!active()){overlay.classList.add('show'); $('#resultTitle').textContent=T.over(state)==='won'?'You broke the line':'The drift carried you out'; $('#resultText').textContent=`${T.over(state)==='won'?'Clear':'Lost'} after turn ${Math.min(state.turn-1,state.maxTurns)} with ${fmt(state.player.hp)} hull left.`} else overlay.classList.remove('show') }
  function onShipDown(ev) { if (!active() || ev.currentTarget.dataset.id !== 'YOU') return; wakeAudio(); ev.preventDefault(); const p=worldPoint(ev.clientX,ev.clientY); pendingState=null; drag={pointer:ev.pointerId,origin:{x:state.player.x,y:state.player.y},preview:{x:state.player.x,y:state.player.y}}; ev.currentTarget.setPointerCapture?.(ev.pointerId); showHint('Drag the hull. The solid ghost is this turn, the pale ghost is next.'); }
  function onMove(ev) { if(!drag) return; const w=worldPoint(ev.clientX,ev.clientY); const dx=clamp(Math.round((w.x-drag.origin.x)/1.35),-1,1),dy=clamp(Math.round((drag.origin.y-w.y)/1.35),-1,1); drag.dx=dx;drag.dy=dy;drag.preview={x:drag.origin.x+dx*1.35,y:drag.origin.y+dy*1.35}; const a=T.legal(state).find((x)=>x.kind==='move'&&x.dx===dx&&x.dy===dy); pendingState=a ? T.step(state,a).state : state; render(pendingState) }
  function onUp() { if(!drag) return; const dx=drag.dx||0,dy=drag.dy||0; drag=null; const a=T.legal(state).find((x)=>x.kind==='move'&&x.dx===dx&&x.dy===dy); if(a){remember(); state=pendingState || T.step(state,a).state; pendingState=null; render(); showHint(a.text)} else { pendingState=null; render() } }
  function playCard(id) { if(!active())return; wakeAudio(); const a=T.legal(state).find((x)=>x.kind==='card'&&x.card===id); if(!a){showHint('That card needs a different bearing or more care.');return} remember(); pendingState=null; state=T.step(state,a).state; render(); showHint(T.CARDS[id].text) }
  function endTurn() { if(!active())return; wakeAudio(); const a=T.legal(state).find((x)=>x.kind==='end'); remember(); pendingState=null; const before=structuredClone(state); state=T.step(state,a).state; anim={before,after:structuredClone(state),start:performance.now(),duration:2400}; render(); eventText.textContent=state.events?.slice(-1)[0]?.text||'The drift resolves.'; animate() }
  function animate(now=performance.now()) { if(!anim)return; const t=Math.min(1,(now-anim.start)/anim.duration), ease=t<.5?2*t*t:-1+(4-2*t)*t; const mix={player:{...anim.before.player,x:anim.before.player.x+(anim.after.player.x-anim.before.player.x)*ease,y:anim.before.player.y+(anim.after.player.y-anim.before.player.y)*ease},foes:anim.before.foes.map((f)=>{const q=anim.after.foes.find((x)=>x.id===f.id)||f;return {...f,x:f.x+(q.x-f.x)*ease,y:f.y+(q.y-f.y)*ease}})}; displayState(anim.after,mix); if(t<1) requestAnimationFrame(animate); else {anim=null;render()} }
  fsel.innerHTML=T.FIGHTS.map((f)=>`<option value="${f.id}">${esc(f.name)}</option>`).join(''); dsel.innerHTML=Object.keys(T.DECKS).map((d)=>`<option value="${d}">${esc(d)}</option>`).join(''); fsel.value=fight;dsel.value=deck;seedInput.value=seed
  function newRun() { fight=fsel.value;deck=dsel.value;seed=+(seedInput.value||1); localStorage.setItem('drift-fight',fight);localStorage.setItem('drift-deck',deck);localStorage.setItem('drift-seed',seed);state=T.start({seed,fight,deck:T.DECKS[deck]});history=[];pendingState=null;anim=null;render();showHint('A new drift. Touch a card or drag the hull.') }
  $('#newRun').addEventListener('click',newRun); $('#end').addEventListener('click',endTurn); $('#undo').addEventListener('click',()=>{if(history.length){state=history.pop();anim=null;render();showHint('Undone to the last forecast.')}}); $('#again').addEventListener('click',newRun); hand.addEventListener('pointerover',(e)=>{const b=e.target.closest('[data-card]');if(b){const c=T.CARDS[b.dataset.card];showHint(c.text)}}); hand.addEventListener('click',(e)=>{const b=e.target.closest('[data-card]');if(b)playCard(b.dataset.card)}); svg.addEventListener('pointermove',onMove); svg.addEventListener('pointerup',onUp); svg.addEventListener('pointercancel',onUp); svg.addEventListener('click',()=>{if(anim){anim.start=performance.now()-anim.duration}}); document.addEventListener('keydown',(e)=>{if(e.key==='Enter')endTurn();if(e.key==='z'&&(e.ctrlKey||e.metaKey)&&history.length){state=history.pop();render()} const n=+e.key;if(n>=1&&n<=9&&state.hand[n-1])playCard(state.hand[n-1])}); [svg,hand,$('#end')].forEach((x)=>x.addEventListener('pointerdown',wakeAudio));
  render(); showHint('Drag the hull to choose a velocity. Everything else keeps moving.')
})()
