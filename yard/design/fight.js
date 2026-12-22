const train = new URLSearchParams(location.search).get('game') !== 'only-skating';
const game = train ? 'last-train' : 'only-skating';
const title = train ? 'Last Train' : 'Only Skating';
document.title = `${title} · Fight preview`;
document.body.className = game;
const main = document.querySelector('main');
const dialog = document.querySelector('dialog');
const params = new URLSearchParams(location.search);
const level = params.get('motion') || (matchMedia('(prefers-reduced-motion: reduce)').matches ? 'off' : 'lively');
const surface = document.createElement('canvas');
const moves = [];
let stage, stopPlayback, lastFrame = 0;
function cue(move) {
  if (stage && level !== 'off') moves.push(move);
}

function layoutStage(present = foes.map(foe => !!foe.hp)) {
  const cast = foes.flatMap((foe, index) => present[index] ? [{ id: `enemy${index}`, kind: foe.name,
    left: train ? foes.length === 1 ? 0 : index ? 5.55 : -1.68 : index ? 4.5 : 1.6 }] : []);
  if (!train) cast.unshift({ id: 'player', kind: 'player', left: -4.5 });
  stage.place(act, train ? cars : [], cast);
  const scene = main.querySelector('.scene');
  scene.classList.add('volume');
  scene.prepend(surface);
  lastFrame = 0;
}

function drawStage(now, move, fraction) {
  const positions = stage.frame(now / 1000, move, fraction, level);
  if (move) return;
  const trainParts = main.querySelectorAll('.convoy > *');
  for (const {id, x, y, top} of positions) {
    const element = id.startsWith('car') ? trainParts[Number(id.slice(3))] : id === 'player' ?
      main.querySelector('.scuff') : main.querySelector(`[data-action="target:${id.slice(5)}"]`);
    if (!element) continue;
    element.style.left = `${x}px`;
    element.style.top = `${y}px`;
    if (top) element.style.height = `${y - top}px`;
  }
}

function animate(now) {
  if (!stage) return;
  if (!stopPlayback && (!lastFrame || (level !== 'off' && now - lastFrame > 30))) {
    drawStage(now);
    lastFrame = now;
  }
  requestAnimationFrame(animate);
}

function playback() {
  const queue = moves.splice(0);
  if (!queue.length) return render();
  const skip = document.createElement('button');
  skip.className = 'skip';
  skip.textContent = 'Skip ››';
  const caption = main.querySelector('.prompt');
  main.inert = true;
  main.classList.add('playing');
  document.body.append(skip);
  let request, startTime;
  const present = foes.map((foe, index) => !!foe.hp || queue.some(move => move.at === `enemy${index}` && move.defeat));
  stopPlayback = skip.onclick = () => {
    cancelAnimationFrame(request);
    skip.remove();
    main.inert = false;
    main.classList.remove('playing');
    stopPlayback = null;
    render();
  };
  function step(now) {
    const move = queue[0];
    if (!startTime) {
      startTime = now;
      caption.textContent = move.pose.replaceAll('_', ' ') + (move.damage ? ` · ${move.damage} damage` : '');
      if (move.pose === 'couple') layoutStage();
    }
    const fraction = Math.min(1, (now - startTime) / (move.pose === 'seven_twenty' ? 1700 : move.pose === 'fist_bump' ? 2100 : move.hit ? 1120 : 660));
    drawStage(now, move, fraction);
    if (fraction === 1) {
      queue.shift();
      if (!queue.length) return stopPlayback();
      if (move.defeat) {
        present[Number(move.at.slice(5))] = false;
        layoutStage(present);
      }
      startTime = null;
    }
    request = requestAnimationFrame(step);
  }
  request = requestAnimationFrame(step);
}

const stops = train ? [
  ['The Low Country', 'low_country.line', ['brand_hand', 22, 7], ['hound', 16, 4]],
  ['The Steerworks', 'steerworks.flats', ['model_one', 48, 12]],
  ['Over the Moon', 'over_the_moon.trestles', ['devil_rider', 72, 16]],
] : [
  ['Holy Ground', 'city.rail', ['trooper', 18, 5], ['unbending', 32, 9]],
  ["No Man’s Land", 'front.trench', ['brute', 56, 16]],
  ['The Deep End', 'dome.plinth', ['attendant', 74, 18]],
  ['The Cinder Vents', 'vents', ['vent_maw', 26, 10], ['ash_votary', 30, 7]],
  ['The Lost Hour', 'clockworks', ['hour_gullet', 82, 19]],
  ['No Fun Shaft', 'shaft', ['third_shift', 15, 5], ['seam_splitter', 49, 12]],
  ['The Mouth Below', 'mouth', ['pit_choir', 88, 19]],
];

const cards = train ? {
  coal_shovel: ['Coal Shovel', 'Gain 3 Heat.', 'Gain 2 Heat.', '#ffdf68'],
  steam_hammer: ['Steam Hammer', 'Spend 2 Heat to hit for 12. Otherwise hit for 4.', 'Spend 2 Heat to hit for 12.', '#82ceff'],
  dining_car: ['Dining Car', 'Draw 2 cards. Gain 1 energy.', 'Gain 1 energy on your third draw each turn.', '#74e8c1'],
  double_shift: ['Double Shift', 'Fire the last occupied car.', 'Fire the previous car again.', '#fff1d1'],
  runaway_boiler: ['Runaway Boiler', 'Double Heat. Lose 1 HP per 5 Heat at turn end.', 'Repeat the same effect.', '#ffdf68'],
} : {
  ollie: ['Ollie', 'Hit for 6.', 1, 1],
  grind: ['Grind', 'Block 7. Keep your spin next turn.', 1, 1],
  kickflip: ['Kickflip', 'Spin 180°. Hit for 4.', 1, 2],
  carve: ['Carve', 'Spin 180°. Block 9.', 2, 2],
  seven_twenty: ['Seven-Twenty', 'Hit for 20. Clear all debt.', 3, 3],
  drop_in: ['Drop In', 'Spin 360°. Hit for 8.', 2, 2],
};
const icons = {
  heart: 'M12 21 3 12C-3 4 7-1 12 6 17-1 27 4 21 12Z',
  heat: 'M12 1Q13 7 6 11L5 7C-4 25 24 29 20 11Q18 5 12 1Z',
  block: 'M3 5 12 1 21 5V12Q21 18 12 23 3 18 3 12Z',
  attack: 'M11 0 14 7 22 3 18 11 24 15 16 16 16 24 10 18 3 22 6 14 0 10 9 9Z',
  deck: 'M6 1H21V19H6ZM2 5H4V21H17V23H2Z',
  debt: 'M13 0 3 14H10L8 24 21 9H14L18 0Z',
  whistle: 'M6 17V7H12V17H14V11H19V19H12V23H8V19H4V17ZM5 5Q-1 1 6 1Q10 0 10 5ZM13 7Q15 1 21 4Q24 8 13 9Z',
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" class="${name}"><path fill="currentColor" d="${icons[name]}"/></svg>`;
const image = name => `<img alt="" draggable="false" src="${game}/${name}.webp">`;
const button = (action, label, disabled = false, attributes = '') =>
  `<button data-action="${action}" ${disabled ? 'disabled' : ''} ${attributes}>${label}</button>`;

let act, foes, target, hp, block, energy, heat, cars, spin, debt, borrowed, keepSpin, boilers;
let hand, draw, spent, turn, selected, message, pending;
const maxHP = train ? 80 : 70;
const opening = Object.keys(cards).slice(0, 5);
const cost = key => train ? 1 : key === 'seven_twenty' && spin >= 720 ? 0 : cards[key][2];
const won = () => foes.every(foe => !foe.hp);
const nextTarget = () => foes.findIndex(foe => foe.hp);

function start(index) {
  act = index;
  foes = stops[index].slice(2).map(([name, max, attack]) => ({ name, max, hp: max, attack }));
  target = 0;
  hp = maxHP;
  heat = 2;
  spin = debt = block = boilers = 0;
  keepSpin = borrowed = false;
  cars = ['coal_shovel', null, null];
  pending = [];
  energy = 3;
  turn = 1;
  hand = [...opening];
  draw = train ? ['steam_hammer', 'double_shift', 'coal_shovel', 'steam_hammer', 'runaway_boiler']
    : ['drop_in', 'grind', 'kickflip', 'ollie', 'seven_twenty'];
  spent = [];
  selected = -1;
  message = '';
  render();
}

function deal(count) {
  while (count-- > 0) {
    if (!draw.length) {
      draw = spent;
      spent = [];
    }
    if (!draw.length) break;
    hand.push(draw.shift());
  }
}

function hit(amount) {
  if (won()) return;
  foes[target].hp = Math.max(0, foes[target].hp - amount);
  if (moves.length) Object.assign(moves.at(-1), {hit:true, damage:amount, defeat: !foes[target].hp});
  if (!foes[target].hp) target = nextTarget();
}

function fire(key, slot = -1) {
  if (!key || won()) return;
  cue({who:'player', at:`enemy${target}`, pose:key, slot:slot >= 0 ? slot : undefined});
  const installed = slot >= 0;
  switch (key) {
    case 'coal_shovel': heat += installed ? 2 : 3; break;
    case 'steam_hammer':
      if (heat >= 2) {
        heat -= 2;
        hit(12);
      } else if (!installed) hit(4);
      break;
    case 'double_shift': {
      const previous = installed ? slot - 1 : cars.findLastIndex(Boolean);
      if (cars[previous]) fire(cars[previous], previous);
      break;
    }
    case 'runaway_boiler': heat *= 2; boilers++; break;
    case 'dining_car': if (!installed) { deal(2); energy++; } break;
    case 'ollie': hit(6); break;
    case 'grind': block += 7; keepSpin = true; break;
    case 'kickflip': spin += 180; hit(4); break;
    case 'carve': spin += 180; block += 9; break;
    case 'drop_in': spin += 360; hit(8); break;
    case 'seven_twenty':
      hit(20);
      debt = spin = 0;
      break;
  }
}

function endTurn() {
  cars.forEach((key, slot) => { if (pending.includes(slot)) fire(key, slot); });
  pending = [];
  if (won()) return;
  const incoming = foes.reduce((sum, foe) => sum + (foe.hp ? foe.attack : 0), 0);
  foes.forEach((foe, index) => {
    if (foe.hp) cue({who:`enemy${index}`, at:'player', pose:foe.name, hit:true, damage:foe.attack});
  });
  const damage = Math.max(0, incoming - block) + debt * 5 + (train ? boilers * Math.floor(heat / 5) : 0);
  hp = Math.max(0, hp - damage);
  if (!hp) return;
  spent.push(...hand);
  hand = [];
  deal(5);
  turn++;
  energy = 3;
  if (!keepSpin) spin = 0;
  borrowed = keepSpin = false;
  boilers = block = 0;
  if (train) {
    if (hand.length >= 3) energy += cars.filter(key => key === 'dining_car').length;
    cars.forEach(fire);
  }
  message = `${damage} damage taken${train ? ' · Train fired left to right' : ''}`;
}

function plate(value, max) {
  return `<span class="plate">${icon('heart')} ${value}/${max}<meter min="0" max="${max}" value="${value}"></meter></span>`;
}

function convoy() {
  return `<div class="convoy"><div class="engine">${image('engine')}${image('player')}${plate(hp, maxHP)}</div>
    ${cars.map((key, slot) => button(`slot:${slot}`, `${image('car_' + (key || 'empty'))}
      <span>${pending.includes(slot) ? 'Queued' : key ? ['+2 Heat', '12 hit', '+1 energy', 'Repeat', '×2 Heat'][opening.indexOf(key)] : selected >= 0 ? '+ Install' : `Free · ${slot + 1}`}</span>`,
      !key && selected < 0, `aria-label="Car ${slot + 1}: ${key ? cards[key][0] : 'Free'}"`)).join('')}
    <div>${image('car_caboose')}</div></div>`;
}

function actor(foe, index) {
  if (!foe.hp) return '';
  return button(`target:${index}`, `<span class="intent">${icon('attack')} ${foe.attack}</span>
    ${image(foe.name)}${plate(foe.hp, foe.max)}`, false,
    `class="actor ${foe.name}" aria-label="Target ${foe.name.replaceAll('_', ' ')}, ${foe.hp} health, attacks for ${foe.attack}" aria-pressed="${index === target}"`);
}

function card(key, index) {
  const [name, effect, extra, mark] = cards[key];
  return button(`card:${index}`, `<b>${cost(key)}</b>${image('card.' + key)}<strong>${name}</strong>
    <span>${effect}</span>${train ? `<small><em>Coupled</em> ${extra}</small>` : `<i>${'★'.repeat(mark)}</i>`}`,
    cost(key) > energy, `class="card" style="--stripe:${train ? mark : 'var(--ink)'}" aria-pressed="${selected === index}"`);
}

function prompt() {
  if (selected >= 0) return `${button('play', `Play ${cards[hand[selected]][0]}`)}
    ${train ? cars.includes(null) ? 'or choose a free car to install' : 'All cars full' : `on ${foes[target].name}`}
    ${button('cancel', 'Cancel')}`;
  return message || (energy ? train ? 'Choose a card to play or install' : 'Choose a trick' : 'Out of energy · End your turn');
}

function render() {
  const [place, scene] = stops[act];
  const offset = main.querySelector('.hand')?.scrollLeft || 0;
  main.innerHTML = `<header><h1>${train ? title : 'Only <em>Skating</em>'}</h1>
    ${button('route', `<small>Act ${act + 1}</small> ${place} ▾`)}
    <nav>${button('deck', `${icon('deck')} Deck`)}${button('help', '?', false, 'aria-label="How to play"')}${button('menu', '☰', false, 'aria-label="Menu"')}</nav></header>
    <section class="scene" style="background-image:url(${game}/bg.${scene}.webp)">
      <div class="stats"><strong>Turn ${turn}</strong>${train ? `<span>${icon('heat')} ${heat} Heat</span>` :
      `<span>${spin}° Spin</span><span>${icon('debt')} ${debt} Debt</span>${button('borrow', '+2 Energy · +1 Debt', borrowed)}`}</div>
      ${train ? convoy() : ''}
      <div class="cast">${train ? '' : `<div class="actor scuff">${image('player')}${plate(hp, maxHP)}<small>${icon('block')} ${block}${keepSpin ? ' · Spin held' : ''}</small></div>`}
      ${foes.map(actor).join('')}</div>
    </section>
    <footer><div class="prompt">${prompt()}</div>
      <aside><div class="gauge" aria-label="${energy} energy"><b>${energy}/3</b></div>Energy${button('draw', `${icon('deck')} Draw ${draw.length}`)}</aside>
      <div class="hand">${hand.map(card).join('')}</div>
      <aside>${button('end', `${train ? icon('whistle') : ''}End turn`)}${button('spent', `${icon('deck')} Spent ${spent.length}`)}</aside>
    </footer>`;
  main.querySelector('.hand').scrollLeft = offset;
  document.querySelector('[role=status]').textContent = `Turn ${turn}. ${hp} health. ${energy} energy. ${message}`;
  if (stage) { layoutStage(); drawStage(performance.now()); }
  if (won() || !hp) show('result');
}

function show(view, slot) {
  let heading, content;
  switch (view) {
    case 'menu':
      heading = title;
      content = `${button(`start:${act}`, 'Restart fight')}
        <a href="?game=${train ? 'only-skating' : 'last-train'}">Switch to ${train ? 'Only Skating' : 'The Last Train Out of Hell'} →</a>`;
      break;
    case 'route':
      heading = train ? 'The line' : 'The zine';
      content = stops.map(([place, scene], index) => button(`start:${index}`, `${image('bg.' + scene)} Act ${index + 1} · ${place}`, index === act)).join('') + '<p>Jump to another fight with full health.</p>';
      break;
    case 'help':
      heading = 'How to play';
      content = `<p>Choose a foe to aim at. The burst above each foe shows how hard they’ll hit at turn end. Spend energy to play cards, then end your turn to draw five more.</p>
        <p>${train ? 'Play a card now or install it on a free flatcar for the same cost. New cars fire at the whistle, then every turn from engine to caboose. Put Heat makers before spenders. Tap an installed car to inspect it.' : 'Borrow energy once per turn. Each debt costs 5 health every turn until you play Seven-Twenty. It costs 3 energy, or nothing at 720° spin. Grind keeps spin for the next turn. Block lasts one turn and cannot stop debt.'}</p>`;
      break;
    case 'slot':
      heading = cards[cars[slot]][0];
      content = `${image('car_' + cars[slot])}<p>Car ${slot + 1} · ${cards[cars[slot]][2]}</p>`;
      break;
    case 'result':
      heading = won() ? act === 2 ? train ? 'Out of Hell!' : 'Pool’s yours!' : 'Fight won!' : train ? 'Off the rails' : 'Wiped out';
      content = `${won() && act + 1 < stops.length ? button(`start:${act + 1}`, `Next · ${stops[act + 1][0]}`) : ''}${button(`start:${act}`, 'Replay fight')}${button('menu', 'Menu')}`;
      break;
    default: {
      heading = { deck: 'Deck', draw: 'Draw pile', spent: 'Spent cards' }[view];
      const pile = view === 'draw' ? draw : view === 'spent' ? spent : [...hand, ...draw, ...spent, ...(train ? cars.filter(Boolean) : [])];
      content = pile.map(key => `<p>${image('card.' + key)} <strong>${cards[key][0]}</strong> · ${cards[key][1]}</p>`).join('') || '<p>No cards here.</p>';
    }
  }
  dialog.innerHTML = `<h2 id="heading">${heading}</h2>${content}${view === 'result' ? '' : button('close', 'Close')}`;
  if (!dialog.open) dialog.showModal();
  dialog.scrollTop = 0;
}

document.addEventListener('click', event => {
  const control = event.target.closest('button');
  if (!control) return;
  const [action, position] = control.dataset.action.split(':');
  const index = Number(position);
  message = '';
  switch (action) {
    case 'start': dialog.close(); start(index); return;
    case 'close': dialog.close(); if (won() || !hp) show('result'); return;
    case 'target': target = index; break;
    case 'card': selected = selected === index ? -1 : index; break;
    case 'cancel': selected = -1; break;
    case 'borrow': energy += 2; borrowed = true; debt++; break;
    case 'slot':
      if (cars[index]) return show('slot', index);
      cars[index] = hand.splice(selected, 1)[0];
      pending.push(index);
      cue({who:'player', slot:index, pose:'couple'});
      energy--;
      message = `${cards[cars[index]][0]} fires at the whistle`;
      selected = -1;
      break;
    case 'play': {
      const [key] = hand.splice(selected, 1);
      energy -= cost(key);
      fire(key);
      spent.push(key);
      selected = -1;
      message = key === 'seven_twenty' ? '“Yeah, consequences are for other people.”' : `${cards[key][0]} played`;
      break;
    }
    case 'end': selected = -1; endTurn(); break;
    default: return show(action);
  }
  playback();
  if (action === 'card') main.querySelector('[data-action=play]')?.focus({ preventScroll: true });
});
dialog.addEventListener('cancel', event => { if (won() || !hp) event.preventDefault(); });
document.addEventListener('keydown', event => {
  if (dialog.open) return;
  if (stopPlayback) { if (event.key === 'Escape') stopPlayback(); return; }
  if (event.key === 'Escape') { selected = -1; render(); }
  if (event.key === 'Enter' && document.activeElement === document.body) main.querySelector('[data-action=play]')?.click();
});
const route = params.get('route');
start(train ? 0 : route === 'undercity' ? 3 : route === 'shaft' ? 5 : route === 'mouth' ? 6 : 0);
if (location.protocol !== 'file:' && !params.has('nowebgl')) {
  import('./stage.js').then(({createStage}) => {
    stage = createStage(surface, train);
    layoutStage();
    animate(performance.now());
    if (!train && params.get('preview') === 'fist_bump' && level !== 'off') {
      cue({who:'player',pose:'fist_bump'});
      playback();
    }
    new ResizeObserver(() => { lastFrame = 0; }).observe(surface);
    surface.addEventListener('webglcontextlost', () => {
      stage.dispose();
      stage = null;
      if (stopPlayback) stopPlayback(); else render();
    });
    window.addEventListener('pagehide', event => { if (!event.persisted) stage?.dispose(); });
  }).catch(error => { console.warn('Using illustrated stage', error); stage?.dispose(); stage = null; render(); });
}
