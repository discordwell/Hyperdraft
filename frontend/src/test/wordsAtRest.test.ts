/**
 * The word counter on fixture DOMs built from the play notes, with counts by PLAN §3.2's rule: a
 * word is a token that contains a letter (the notes' Pokémon counts included numbers; these do not).
 */
import { afterEach, describe, expect, it } from 'vitest';
import { WORD_BUDGETS, checkAtRest, countWords, wordsIn } from './wordsAtRest';

function dom(html: string): HTMLElement {
  const root = document.createElement('div');
  root.innerHTML = html;
  document.body.appendChild(root);
  return root;
}

afterEach(() => {
  document.body.innerHTML = '';
});

const face = (id: string, html: string) => `<div data-card="${id}">${html}</div>`;
const faceWords = (root: Element, id: string) => countWords(root).faces.find((f) => f.id === id)?.words.length;

describe('the token rule', () => {
  it('counts tokens that contain a letter and nothing else', () => {
    expect(wordsIn('130 HP Lapras 4/2 ⌑2 W: 7 ⚔ ❤️ —')).toEqual(['HP', 'Lapras', 'W:']);
  });

  it('joins adjacent text nodes, as React writes {name}\'s turn', () => {
    const root = dom('');
    const p = document.createElement('p');
    p.append(document.createTextNode('Bot'), document.createTextNode("'s turn"));
    root.appendChild(p);
    expect(countWords(root).outside).toEqual(["Bot's", 'turn']);
  });

  it('splits tokens at element boundaries', () => {
    expect(countWords(dom('<div><span>Blast</span><span>Door</span></div>')).outside).toEqual(['Blast', 'Door']);
  });
});

describe('the play notes\' faces (expected counts by this rule)', () => {
  const cases: [string, string, number][] = [
    // scp.play.md:97, "Blast Door / B 4/4"
    ['blast-door', '<span>Blast Door</span><span>B</span><span>4/4</span>', 3],
    // scp.play.md:98, "Enhanced Interrogation / ⌑2"
    ['enhanced-interrogation', '<span>Enhanced Interrogation</span><span>⌑2</span>', 2],
    // scp.play.md:96, "SCP-0863 Anomalous Specimen / 4/2"
    ['scp-0863', '<span>SCP-0863 Anomalous Specimen</span><span>4/2</span>', 3],
    // pokemon.play.md:204-205, Lapras: 9 here, 13 in the note, which counted numbers
    [
      'lapras',
      '<span>130</span> <span>HP</span><span>Lapras</span><div><span>Icy Wind</span><span>30</span></div>' +
        '<div><span>Splash Arch</span><span>100</span></div><div>W: Lightning</div><div>RC: 2</div>',
      9,
    ],
    // pokemon.play.md:206-207, Professor's Research: 9 here, 10 in the note
    [
      'professors-research',
      '<span>SUPPORTER</span><span>Professor\'s Research</span><p>Discard your hand and draw 7 cards.</p>',
      9,
    ],
    // pokemon.play.md:208, Wartortle: 2 here, 3 in the note
    ['wartortle', '<span>100</span><span>HP</span><span>Wartortle</span>', 2],
    // pokemon.play.md:209, an Energy in hand: 1
    ['water-energy', '<span>Water</span>', 1],
  ];

  for (const [id, html, expected] of cases) {
    it(`${id}: ${expected}`, () => {
      expect(faceWords(dom(face(id, html)), id)).toBe(expected);
    });
  }

  it('fails the two 9-word faces and passes the rest', () => {
    const root = dom(cases.map(([id, html]) => face(id, html)).join(''));
    const problems = checkAtRest(root);
    expect(problems).toHaveLength(2);
    expect(problems[0]).toMatch(/^Card face lapras has 9 words \(budget 8\)/);
    expect(problems[1]).toMatch(/^Card face professors-research has 9 words/);
  });
});

describe('what is not visible', () => {
  const hidden: [string, string][] = [
    ['hidden', '<div hidden><span>Secret words here</span></div>'],
    ['aria-hidden', '<div aria-hidden="true"><span>Secret words here</span></div>'],
    ['role=tooltip', '<div role="tooltip"><span>Secret words here</span></div>'],
    ['the open Inspector', '<div data-inspector><p>Secret words here</p></div>'],
    ['script', '<script>var secret = "words here";</script>'],
    ['style', '<style>.secret::after { content: "words here"; }</style>'],
    ['template', '<template><p>Secret words here</p></template>'],
    ['noscript', '<noscript>Secret words here</noscript>'],
    ['inline display: none', '<div style="display: none"><span>Secret words here</span></div>'],
    ['inline visibility: hidden', '<div style="visibility: hidden"><span>Secret words here</span></div>'],
  ];

  for (const [what, html] of hidden) {
    it(`does not count text inside ${what}`, () => {
      const count = countWords(dom(`<p>Your turn</p>${html}`));
      expect(count.outside).toEqual(['Your', 'turn']);
      expect(count.total).toBe(2);
    });
  }

  it('does not count a hidden part of a card face', () => {
    const root = dom(face('c1', '<span>Biscuit</span><span role="tooltip">Kneads the air every morning.</span>'));
    expect(faceWords(root, 'c1')).toBe(1);
  });
});

describe('the budgets', () => {
  it('are the plan\'s numbers', () => {
    expect(WORD_BUDGETS).toEqual({ face: 8, screen: 100, outsideFaces: 40, logLine: 8, introScreen: 60 });
  });

  it('passes a face of 8 words and fails one of 9', () => {
    expect(checkAtRest(dom(face('eight', 'a b c d e f g h')))).toEqual([]);
    expect(checkAtRest(dom(face('nine', 'a b c d e f g h i')))).toEqual([
      'Card face nine has 9 words (budget 8): a b c d e f g h i',
    ]);
  });

  it('passes a screen of 100 words and fails one of 101', () => {
    // 13 faces of 7 words and 9 or 10 words outside them: only the screen budget is crossed.
    const faces = Array.from({ length: 13 }, (_, i) => face(`f${i}`, 'one two three four five six seven')).join('');
    const outside = (n: number) => `<p>${Array.from({ length: n }, () => 'word').join(' ')}</p>`;
    expect(countWords(dom(faces + outside(9))).total).toBe(100);
    expect(checkAtRest(dom(faces + outside(9)))).toEqual([]);
    expect(checkAtRest(dom(faces + outside(10)))).toEqual(['The screen has 101 words (budget 100).']);
  });

  it('fails 41 words outside card faces', () => {
    const words = Array.from({ length: 41 }, () => 'word').join(' ');
    const problems = checkAtRest(dom(`<p>${words}</p>`));
    expect(problems).toHaveLength(1);
    expect(problems[0]).toMatch(/^The screen has 41 words outside card faces \(budget 40\)/);
  });

  it('holds each log line to 8 words and keeps the log out of the screen\'s count', () => {
    const line = (text: string) => `<li data-log-line>${text}</li>`;
    const eight = 'Bot played Duchess Velvet onto the couch pile';
    const log = `<ul>${Array.from({ length: 10 }, () => line(eight)).join('')}</ul>`;
    const root = dom(`<p>Your turn</p>${log}`);
    const count = countWords(root);
    expect(count.logLines).toHaveLength(10);
    expect(count.logLines[0].words).toHaveLength(8);
    expect(count.total).toBe(2);
    expect(checkAtRest(root)).toEqual([]);

    const long = dom(`<ul>${line('⚔ Bot attacked your Lapras with its Charizard ex for 120')}</ul>`);
    expect(checkAtRest(long)).toEqual([
      'A log line has 9 words (budget 8): ⚔ Bot attacked your Lapras with its Charizard ex for 120',
    ]);
  });

  it('counts a face inside a log line as a face (the nearest holder wins)', () => {
    const count = countWords(dom(`<li data-log-line>Bot played ${face('c9', 'Biscuit')}</li>`));
    expect(count.faces).toEqual([{ id: 'c9', words: ['Biscuit'] }]);
    expect(count.logLines[0].words).toEqual(['Bot', 'played']);
  });
});

describe('flavor at rest', () => {
  const flavor = 'Velveteen is a lifestyle.';

  it('passes when the flavor is nowhere in the DOM', () => {
    expect(checkAtRest(dom(face('dv', 'Duchess Velvet')), { flavors: [flavor] })).toEqual([]);
  });

  it('fails flavor in a title attribute', () => {
    const root = dom(`<div data-card="dv" title="${flavor}">Duchess Velvet</div>`);
    expect(checkAtRest(root, { flavors: [flavor] })).toEqual([
      `Flavor is in the DOM at rest, in the title attribute of <div>: "${flavor}"`,
    ]);
  });

  it('fails flavor in visible text, in hidden text and split across elements', () => {
    expect(checkAtRest(dom(`<p>${flavor}</p>`), { flavors: [flavor] })).toEqual([
      `Flavor is in the DOM at rest, in text: "${flavor}"`,
    ]);
    expect(checkAtRest(dom(`<p hidden>${flavor}</p>`), { flavors: [flavor] })).toHaveLength(1);
    expect(checkAtRest(dom('<p>Velveteen is</p><p>a  lifestyle.</p>'), { flavors: [flavor] })).toHaveLength(1);
  });

  it('fails flavor inside a template', () => {
    expect(checkAtRest(dom(`<template><i>${flavor}</i></template>`), { flavors: [flavor] })).toEqual([
      `Flavor is in the DOM at rest, in template text: "${flavor}"`,
    ]);
  });

  it('ignores an empty flavor', () => {
    expect(checkAtRest(dom('<p>Anything</p>'), { flavors: ['', '  '] })).toEqual([]);
  });
});
