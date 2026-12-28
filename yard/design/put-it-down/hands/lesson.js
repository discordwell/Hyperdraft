// The lesson: the real board, one thing to do at a time. A wrong move plays out and runs back.
const isWalk = (k) => k === 'walk' || k.startsWith('play:')
const LESSON = [
  { say: 'Bo and Ida carry it to the stair on the right. Pull the piano along, or play Stride.', ok: isWalk },
  { say: 'Holding it costs arms every turn. Pull the piano down to the floor.', ok: (k) => k === 'down' },
  { say: 'Now their hands are free. Ida: play Say no at the Aunt.', ok: (k) => k.startsWith('play:') },
  { say: 'End the turn. Arms come back, and the Aunt gets what she wants.', ok: (k) => k === 'end' },
  { say: 'What lies on it makes it heavier. Press it: Ida takes it off.', ok: (k) => k === 'clear:thing' },
  { say: 'Lift it: pull it up. That takes a hand of each.', ok: (k) => k === 'lift' },
  { say: 'And on to the stair.', ok: isWalk, last: true },
]
function lessonState() {
  const s = start({ seed: 1, fight: 'first', deck: 'plain' })
  s.len = 11; s.pos = 3; s.arms = { ida: 5, bo: 7 }; s.people = [{ ...s.people[0], x: 9 }]
  s.hand = [{ id: 'a', card: 'stride' }, { id: 'b', card: 'no' }]; s.draw = [{ id: 'c', card: 'stride' }, { id: 'd', card: 'heave' }]; s.discard = []
  return s
}
function teach(i) {
  if (i === 0) { S = lessonState(); $('#done').style.display = 'none'; past = []; sel = null; scene() }
  lesson = { i, keep: S }; fit(); past = []; refresh(); sayLesson(LESSON[i].say)
}
function sayLesson(t) { const n = $('#say'); n.className = 'teach'; n.innerHTML = `${lesson.i + 1}/${LESSON.length} &nbsp;${t}<button id="skip">Skip</button>`; $('#skip').onclick = stopLesson }
function stopLesson() { lesson = null; try { localStorage.setItem('updown-lesson', '1') } catch {} $('#say').className = ''; $('#say').textContent = ''; begin() }
async function taught(key) {
  const l = LESSON[lesson.i]
  if (!l.ok(key)) { sayLesson('Not that one yet. ' + l.say); busy = true; await wait(900); busy = false; S = lesson.keep; sel = null; past = []; scene(); refresh(); return }
  if (l.last) { if (S.over === 'won') { sayLesson('That is the whole of it.'); busy = true; await wait(1300); busy = false; return stopLesson() } if (legal(S).some((q) => isWalk(q.key))) { lesson.keep = S; return } S = lesson.keep; return stopLesson() }
  teach(lesson.i + 1)
}
