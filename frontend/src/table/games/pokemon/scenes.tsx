/**
 * Where the match is played. With no Stadium card in play it is a meadow; a Stadium card changes the place for both
 * sides, so it changes everything behind the Pokémon. All of it is drawn here, on one 1728 by 894 sheet whose middle
 * 440 units are what a phone sees.
 */
import { memo, useEffect, useState, type CSSProperties, type ReactNode } from 'react';

const HORIZON = 318;

const Cloud = ({ x, y, s = 1, o = 1 }: { x: number; y: number; s?: number; o?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <path d="M10 60c-26 0-30-34-4-38C8-6 50-14 64 8c16-14 46-6 48 14 30-2 36 38 4 38Z" fill="#fff" />
    <path d="M10 60c-20 0-26-18-14-30 6 14 30 18 46 12 18 10 44 6 56-8 10 4 28 2 32-6 6 14-2 32-14 32Z" fill="#cfe3ee" opacity=".7" />
  </g>
);

/** The painted court, the same in every place: two halves, a ring between them. */
const Court = ({ line, opacity = 0.8 }: { line: string; opacity?: number }) => (
  <g fill="none" stroke={line} strokeWidth="7" opacity={opacity} strokeLinejoin="round">
    <path d="M352 392H1376L1700 900H28Z" />
    <path d="M864 392V514M864 690V900" />
    <ellipse cx="864" cy="602" rx="238" ry="88" />
    <ellipse cx="864" cy="602" rx="62" ry="23" />
    <path d="M626 602H802M926 602H1102" />
  </g>
);

const bumps = (y: number, r: number, from = -40, to = 1780) => {
  let d = `M${from} ${y + 200}V${y}`;
  for (let x = from, i = 0; x < to; i++) {
    const w = r * (1.3 + ((i * 37) % 10) / 14);
    d += `q${w / 2} ${-r * (0.8 + ((i * 53) % 10) / 16)} ${w} 0`;
    x += w;
  }
  return `${d}V${y + 200}Z`;
};

function Meadow() {
  return (
    <>
      <defs>
        <linearGradient id="pk-m-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#6fbfe8" /><stop offset=".75" stopColor="#c9ecf3" /><stop offset="1" stopColor="#eef8ec" /></linearGradient>
        <linearGradient id="pk-m-ground" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#a5d672" /><stop offset=".5" stopColor="#7cc25d" /><stop offset="1" stopColor="#57a34f" /></linearGradient>
      </defs>
      <rect width="1728" height="340" fill="url(#pk-m-sky)" />
      <path d="M-20 330 210 150l90 66 120-92 190 150 130-76 210 104 170-134 150 96 130-70 240 130 90 46v60H-20Z" fill="#a7cbdc" />
      <path d="m420 124 58 46-30 6-22-14-34 22-22-20Zm676 40 60 38-34 2-20-14-28 20-22-10Z" fill="#fff" opacity=".85" />
      <path d="M-20 340V262c160-50 300-46 460 2s330 40 520-10 420-46 790 24v80Z" fill="#8fc3a2" />
      <path d={bumps(300, 34)} fill="#5aa46a" />
      <path d={bumps(314, 24, -60)} fill="#478f5b" />
      <rect y={HORIZON} width="1728" height="600" fill="url(#pk-m-ground)" />
      <g fill="#fff" opacity=".1">
        <path d="M352 392 28 900h239l207-508ZM596 392 507 900h239l57-508ZM840 392l145 508h239L1048 392ZM1170 392l293 508h237L1376 392Z" />
      </g>
      <Court line="#fff" />
    </>
  );
}

const Palm = ({ x, y, s, flip = 1 }: { x: number; y: number; s: number; flip?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s * flip} ${s})`}>
    <path d="M-7 0C-2-70 8-120 34-172l9 4C22-116 12-68 9 0Z" fill="#a9743f" />
    <path d="M-6-30 9-26M-3-62 13-57M4-94l15 6M14-126l14 7" stroke="#7d5229" strokeWidth="4" />
    <g fill="#2f9a5c"><path d="M38-172C4-206-40-196-62-158c34-16 66-20 100-14ZM38-172c-20-44-4-78 34-96-4 38-14 66-34 96ZM38-172c36-34 82-26 108 14-38-18-72-22-108-14ZM38-172c-42 6-66 34-66 74 20-34 40-56 66-74ZM38-172c44 4 72 32 74 76-22-36-44-58-74-76Z" /></g>
    <g fill="#55bd76"><path d="M38-172C10-196-26-194-50-172c32-8 58-8 88 0ZM38-172c30-24 66-22 92 0-32-8-62-8-92 0Z" /></g>
    <circle cx="32" cy="-164" r="8" fill="#8a4f24" /><circle cx="46" cy="-162" r="8" fill="#a0602f" />
  </g>
);

function Beach() {
  return (
    <>
      <defs>
        <linearGradient id="pk-b-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#3fb3ea" /><stop offset="1" stopColor="#d5f3f3" /></linearGradient>
        <linearGradient id="pk-b-sea" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1787bd" /><stop offset="1" stopColor="#4fd0cf" /></linearGradient>
        <linearGradient id="pk-b-sand" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f8e8bf" /><stop offset="1" stopColor="#e9c98a" /></linearGradient>
        <linearGradient id="pk-b-court" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#4aa0e6" /><stop offset="1" stopColor="#2a74c9" /></linearGradient>
      </defs>
      <rect width="1728" height="300" fill="url(#pk-b-sky)" />
      <Cloud x={420} y={76} s={2.1} /><Cloud x={760} y={30} s={1.1} o={0.8} /><Cloud x={1010} y={110} s={1.5} /><Cloud x={60} y={36} s={1.3} o={0.9} />
      <rect y="232" width="1728" height="110" fill="url(#pk-b-sea)" />
      <g stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity=".6"><path d="M90 256h70M320 270h110M560 250h60M700 284h130M940 262h90M1090 292h120M1260 254h50M180 296h90M480 304h70" /></g>
      <path d="M1728 90c-60-8-120 6-150 34-46-6-94 14-116 50-40 4-74 30-96 74-6 20 20 40 60 44h302Z" fill="#c9a679" />
      <path d="M1728 90c-60-8-120 6-150 34-46-6-94 14-116 50 50-10 80-6 110 8 50-30 104-24 156-6Z" fill="#69b868" />
      <path d="M1500 200l20 90M1590 176l10 110M1666 180l-8 106" stroke="#a9855b" strokeWidth="7" opacity=".6" />
      <path d="M-20 322c180-26 330 10 520-6s300-18 520 4 460-22 728-8v600H-20Z" fill="url(#pk-b-sand)" />
      <path d="M-20 322c180-26 330 10 520-6s300-18 520 4 460-22 728-8" fill="none" stroke="#fff" strokeWidth="9" opacity=".9" />
      <path d="M352 392H1376L1700 900H28Z" fill="url(#pk-b-court)" />
      <Court line="#fff" opacity={0.95} />
      <Palm x={150} y={372} s={1.35} /><Palm x={36} y={400} s={1.1} flip={-1} /><Palm x={1640} y={376} s={1.25} flip={-1} />
      <g transform="translate(300 352)"><path d="M0 26V-46" stroke="#fff" strokeWidth="5" /><path d="M-52-40C-44-74-20-86 2-86s46 12 54 46Z" fill="#f2f6f7" /><path d="M-52-40c4-20 14-34 28-41l4 41ZM2-86c8 0 16 1 22 4l4 42H4ZM18-40l-2-44" fill="#e9574a" /></g>
    </>
  );
}

const House = ({ x, w, h, roof, wall, beam = '#8a5a3c' }: { x: number; w: number; h: number; roof: string; wall: string; beam?: string }) => (
  <g transform={`translate(${x} 336)`}>
    <rect y={-h} width={w} height={h} fill={wall} />
    <path d={`M-14 ${-h + 4}L${w / 2} ${-h - w * 0.52}L${w + 14} ${-h + 4}Z`} fill={roof} />
    <path d={`M-14 ${-h + 4}L${w / 2} ${-h - w * 0.52}L${w / 2 + 14} ${-h - w * 0.52 + 14}L14 ${-h + 4}Z`} fill="#fff" opacity=".16" />
    <g stroke={beam} strokeWidth="6" fill="none"><path d={`M3 0V${-h + 6}H${w - 3}V0M3 ${-h * 0.5}H${w - 3}M${w / 2} ${-h + 6}V${-h * 0.5}M${w / 2} ${-h * 0.5}L${w * 0.12} ${-h + 8}M${w / 2} ${-h * 0.5}L${w * 0.88} ${-h + 8}`} /></g>
    <rect x={w * 0.16} y={-h * 0.4} width={w * 0.24} height={h * 0.26} fill="#7fc3dd" stroke="#fff" strokeWidth="4" />
    <rect x={w * 0.58} y={-h * 0.42} width={w * 0.24} height={h * 0.42} rx="4" fill="#6b4430" />
    <path d={`M${w * 0.12} ${-h * 0.12}h${w * 0.32}v9h${-w * 0.32}Z`} fill="#d5533f" />
  </g>
);

const Flowers = ({ y, n, colour, x0 = 0, x1 = 1728, r = 9 }: { y: number; n: number; colour: string; x0?: number; x1?: number; r?: number }) => (
  <g>
    {Array.from({ length: n }, (_, i) => {
      const x = x0 + ((x1 - x0) * (i + 0.5)) / n + ((i * 29) % 11) - 5;
      return <g key={i} transform={`translate(${x} ${y + ((i * 17) % 7)})`}><circle r={r} fill={colour} /><circle r={r * 0.42} fill="#7b4a1f" /></g>;
    })}
  </g>
);

function Artazon() {
  return (
    <>
      <defs>
        <linearGradient id="pk-a-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#82cdee" /><stop offset="1" stopColor="#fdf3da" /></linearGradient>
        <linearGradient id="pk-a-ground" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#f3d9bb" /><stop offset="1" stopColor="#dfae92" /></linearGradient>
      </defs>
      <rect width="1728" height="340" fill="url(#pk-a-sky)" />
      <Cloud x={330} y={40} s={1.4} /><Cloud x={1120} y={60} s={1.7} /><Cloud x={1500} y={20} s={1} o={0.8} />
      <path d="M-20 340V250c180-40 420-30 620-4s500 6 700-18 260-10 460 12v100Z" fill="#a9d08a" />
      <House x={-30} w={150} h={104} roof="#b5523c" wall="#fbeedb" /><House x={150} w={124} h={84} roof="#cf7a4b" wall="#f6dfc0" />
      <House x={306} w={164} h={114} roof="#8d4a4f" wall="#fdf4e4" /><House x={500} w={120} h={82} roof="#c5623f" wall="#f8e4c6" />
      <House x={1092} w={132} h={88} roof="#b5523c" wall="#fdf4e4" /><House x={1252} w={170} h={118} roof="#cf7a4b" wall="#fbeedb" />
      <House x={1454} w={120} h={80} roof="#8d4a4f" wall="#f6dfc0" /><House x={1602} w={160} h={106} roof="#c5623f" wall="#fdf4e4" />
      <g transform="translate(864 338)">
        <path d="M-52 0-34-178h68L52 0Z" fill="#fbf1e0" /><path d="M8 0 6-178h28L52 0Z" fill="#e6d2b8" />
        <path d="M-42-176C-34-216 34-216 42-176Z" fill="#a8483a" />
        <rect x="-13" y="-44" width="26" height="44" rx="13" fill="#6b4430" /><rect x="-10" y="-112" width="20" height="24" rx="3" fill="#7fc3dd" stroke="#fff" strokeWidth="4" />
        <g transform="translate(0 -176)"><g className="pk-mill">
          {[0, 90, 180, 270].map((a) => <g key={a} transform={`rotate(${a + 20})`}><path d="M-4 0h8v-128h-8Z" fill="#7a4b32" /><path d="M4-22h26v-100H4Z" fill="#fff" stroke="#c9b292" strokeWidth="3" /><path d="M4-47h26M4-72h26M4-97h26M17-22v-100" stroke="#c9b292" strokeWidth="3" /></g>)}
        </g><circle r="11" fill="#5d3825" /></g>
      </g>
      <rect y="328" width="1728" height="600" fill="url(#pk-a-ground)" />
      <rect y="326" width="1728" height="40" fill="#69ad57" /><Flowers y={342} n={62} colour="#ffc92e" /><Flowers y={355} n={56} colour="#f0745f" r={8} />
      <g stroke="#c9947a" strokeWidth="3" opacity=".5" fill="none">
        {[388, 416, 452, 500, 562, 642, 744, 860].map((y) => <path key={y} d={`M0 ${y}H1728`} />)}
        {Array.from({ length: 25 }, (_, i) => <path key={i} d={`M${864 + (i - 12) * 74} 366L${864 + (i - 12) * 236} 900`} />)}
      </g>
      <Court line="#fff8ea" opacity={0.95} />
    </>
  );
}

const Stall = ({ x, w, a, b }: { x: number; w: number; a: string; b: string }) => {
  const n = 6;
  return (
    <g transform={`translate(${x} 350)`}>
      <rect x="8" y="-104" width={w - 16} height="104" fill="#ffcf73" /><rect x="8" y="-104" width={w - 16} height="104" fill="#e8743c" opacity=".25" />
      <path d={`M${w * 0.24}-46c0-18 26-18 26 0v20h-26ZM${w * 0.56}-52c0-20 28-20 28 0v26h-28Z`} fill="#6d3550" />
      <rect y="-34" width={w} height="34" fill="#7b3b46" /><rect y="-34" width={w} height="7" fill="#c26a4c" />
      <path d={`M-10-104 12-150H${w - 12}L${w + 10}-104Z`} fill={a} />
      {Array.from({ length: n }, (_, i) => {
        const at = (k: number, top: boolean) => (top ? 12 + ((w - 24) * k) / n : -10 + ((w + 20) * k) / n);
        return i % 2 ? null : <path key={i} d={`M${at(i, false)}-104 ${at(i, true)}-150H${at(i + 1, true)}L${at(i + 1, false)}-104a${(w + 20) / n / 2} 12 0 0 1 ${-(w + 20) / n} 0Z`} fill={b} />;
      })}
    </g>
  );
};

const Lantern = ({ x, y, colour }: { x: number; y: number; colour: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <circle r="44" fill={colour} opacity=".22" /><ellipse rx="16" ry="19" cy="4" fill={colour} /><ellipse rx="7" ry="19" cy="4" fill="#fff" opacity=".35" />
    <rect x="-8" y="-18" width="16" height="5" rx="2" fill="#4a2438" /><rect x="-8" y="21" width="16" height="5" rx="2" fill="#4a2438" />
  </g>
);

const Firework = ({ x, y, r, colour, late = 0 }: { x: number; y: number; r: number; colour: string; late?: number }) => (
  <g transform={`translate(${x} ${y})`}><g className="pk-firework" style={{ animationDelay: `${late}s` }} stroke={colour} strokeWidth="5" strokeLinecap="round">
    {Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * Math.PI * 2;
      return <path key={i} d={`M${Math.cos(a) * r * 0.42} ${Math.sin(a) * r * 0.42}L${Math.cos(a) * r} ${Math.sin(a) * r}`} />;
    })}
  </g></g>
);

function Festival() {
  const string = (y0: number, y1: number, sag: number, n: number, dx = 0) => Array.from({ length: n }, (_, i) => {
    const t = (i + 0.5) / n;
    return <Lantern key={i} x={t * 1728 + dx} y={y0 + (y1 - y0) * t + Math.sin(((t * 3) % 1) * Math.PI) * sag + 18} colour={['#ffb03b', '#ff7f56', '#ffd76b'][i % 3]} />;
  });
  return (
    <>
      <defs>
        <linearGradient id="pk-f-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#2b2766" /><stop offset=".6" stopColor="#7d4590" /><stop offset="1" stopColor="#ef8f7e" /></linearGradient>
        <linearGradient id="pk-f-ground" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#c07a68" /><stop offset=".35" stopColor="#8d5a72" /><stop offset="1" stopColor="#56416f" /></linearGradient>
        <radialGradient id="pk-f-pool"><stop offset="0" stopColor="#ffcf7d" stopOpacity=".75" /><stop offset="1" stopColor="#ffcf7d" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="1728" height="360" fill="url(#pk-f-sky)" />
      <g fill="#fff" opacity=".8">{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={(i * 397) % 1728} cy={(i * 83) % 170} r={1.2 + (i % 3) * 0.7} />)}</g>
      <Firework x={430} y={112} r={92} colour="#ffd76b" /><Firework x={1330} y={96} r={104} colour="#ff8fa8" late={1.3} /><Firework x={884} y={80} r={66} colour="#9fe3ef" late={2.4} />
      <path d={bumps(292, 40)} fill="#4b2f6b" />
      <Stall x={-20} w={220} a="#fff3e2" b="#d8433f" /><Stall x={236} w={196} a="#fff3e2" b="#2f8ab0" /><Stall x={470} w={180} a="#fff3e2" b="#e58a2b" />
      <Stall x={1076} w={180} a="#fff3e2" b="#3c9f6c" /><Stall x={1292} w={200} a="#fff3e2" b="#d8433f" /><Stall x={1530} w={220} a="#fff3e2" b="#8a4fb0" />
      <g transform="translate(864 352)" fill="#cf3f38"><path d="M-118-196c80 14 156 14 236 0l4 26c-84 12-160 12-244 0Z" /><rect x="-96" y="-140" width="192" height="16" /><path d="M-86-176h22L-60 0h-26ZM64-176h22V0H60Z" /></g>
      <rect y="344" width="1728" height="600" fill="url(#pk-f-ground)" />
      <ellipse cx="330" cy="400" rx="420" ry="70" fill="url(#pk-f-pool)" /><ellipse cx="1390" cy="400" rx="440" ry="70" fill="url(#pk-f-pool)" /><ellipse cx="864" cy="600" rx="620" ry="190" fill="url(#pk-f-pool)" opacity=".6" />
      <g fill="none" stroke="#3a2356" strokeWidth="3"><path d="M0 24Q288 150 576 60T1152 44T1728 30" /></g>
      {string(30, 30, 62, 13)}
      <Court line="#ffe6c4" opacity={0.75} />
    </>
  );
}

const ROWS = [214, 246, 278, 310];
const seat = (row: number, i: number): [number, number] => { const x = i * 40 + (row % 2) * 20; return [x, ROWS[row] + 10 - 21 * (1 - ((x - 864) / 884) ** 2)]; };

/** You have won: the people in those seats take pictures of it. Two in three sit at the sides, where nothing hangs before them. */
const Flashes = () => (
  <div className="pk-flashes" aria-hidden>{Array.from({ length: 39 }, (_, k) => {
    const [x, y] = seat((k * 7) % 4, k % 3 === 0 ? 16 + ((k * 5) % 12) : k % 3 === 1 ? (k * 5) % 8 : 36 + ((k * 5) % 8));
    return <i key={k} style={{ '--x': x - 864, '--y': y - 447, '--late': `${(0.45 + ((k * 0.618) % 1) * 2.7).toFixed(2)}s` } as CSSProperties} />;
  })}</div>
);

/** An arena under a steel dome: seats in the dark, light on the floor. */
function Cage() {
  const ribs = [-760, -560, -370, -185, 0, 185, 370, 560, 760];
  return (
    <>
      <defs>
        <linearGradient id="pk-c-sky" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#1c2a4a" /><stop offset=".7" stopColor="#3d5c8c" /><stop offset="1" stopColor="#7fa6c9" /></linearGradient>
        <linearGradient id="pk-c-ground" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#8fa9bd" /><stop offset=".4" stopColor="#6c8aa3" /><stop offset="1" stopColor="#48647f" /></linearGradient>
        <radialGradient id="pk-c-pool"><stop offset="0" stopColor="#f3fbff" stopOpacity=".6" /><stop offset="1" stopColor="#f3fbff" stopOpacity="0" /></radialGradient>
        <linearGradient id="pk-c-beam" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#e9f6ff" stopOpacity=".5" /><stop offset="1" stopColor="#e9f6ff" stopOpacity="0" /></linearGradient>
      </defs>
      <rect width="1728" height="360" fill="url(#pk-c-sky)" />
      {ROWS.map((y, row) => (
        <g key={y}>
          <path d={`M-20 ${y + 16}Q864 ${y - 26} 1748 ${y + 16}V${y + 60}H-20Z`} fill={['#2a3d63', '#31476f', '#39527c', '#425d89'][row]} />
          <g fill={['#516b98', '#6480ab', '#7893bb', '#8ba5c9'][row]}>{Array.from({ length: 44 }, (_, i) => {
            const [x, top] = seat(row, i);
            return <circle key={i} cx={x} cy={top} r="8" />;
          })}</g>
        </g>
      ))}
      <path d="M250 0h170L720 420H330ZM1478 0h-170l-300 420h390Z" fill="url(#pk-c-beam)" />
      <g fill="none" stroke="#b9cbdc" strokeWidth="6">
        {ribs.map((x) => <path key={x} d={`M${864 + x} 352Q${864 + x * 0.94} 120 ${864 + x * 0.5} -20`} />)}
      </g>
      <g fill="none" stroke="#b9cbdc" strokeWidth="4" opacity=".8"><path d="M133 260Q864 206 1595 260M200 168Q864 106 1528 168M302 82Q864 20 1426 82" /></g>
      <rect y="344" width="1728" height="600" fill="url(#pk-c-ground)" />
      <rect y="338" width="1728" height="14" fill="#d5e2ec" /><rect y="352" width="1728" height="6" fill="#36506b" opacity=".6" />
      <ellipse cx="864" cy="600" rx="760" ry="230" fill="url(#pk-c-pool)" />
      <Court line="#eef7ff" opacity={0.85} />
    </>
  );
}

const PLACES: Record<string, { draw: () => ReactNode; dark?: boolean }> = {
  'Beach Court': { draw: Beach },
  Artazon: { draw: Artazon },
  'Festival Grounds': { draw: Festival, dark: true },
  'Battle Cage': { draw: Cage, dark: true },
};
const NOWHERE = { draw: Meadow, dark: false };

/** The meadow's clouds, on a sheet of their own, so that they can go by without the meadow being painted again. */
const Sky = () => (
  <svg className="pk-sky" viewBox="0 0 1728 894" preserveAspectRatio="xMidYMid slice" aria-hidden>
    <Cloud x={170} y={70} s={1.7} /><Cloud x={620} y={36} s={1} o={0.85} /><Cloud x={985} y={92} s={1.25} /><Cloud x={1420} y={48} s={1.9} />
  </svg>
);

const Sheet = memo(function Sheet({ name }: { name: string }) {
  const { draw } = PLACES[name] ?? NOWHERE;
  return <><svg viewBox="0 0 1728 894" preserveAspectRatio="xMidYMid slice" aria-hidden>{draw()}</svg>{!PLACES[name] && <Sky />}</>;
});

/** The place, by the name of the Stadium in play. A new one opens out of the middle over the old one. */
export function Place({ stadium, ghost, glad }: { stadium: string | null; ghost?: boolean; glad?: boolean }) {
  const name = stadium ?? '';
  const [shown, setShown] = useState([name]);
  useEffect(() => {
    setShown((was) => (was[was.length - 1] === name ? was : [...was.slice(-1), name]));
    const timer = setTimeout(() => setShown([name]), 900);
    return () => clearTimeout(timer);
  }, [name]);
  return (
    <div className="pk-place" data-ghost={ghost ? '' : undefined}>
      {shown.map((n, i) => <div key={n} data-new={i > 0 ? '' : undefined}><Sheet name={n} /></div>)}
      {glad && name === 'Battle Cage' && <Flashes />}
    </div>
  );
}

export const isDark = (stadium: string | null): boolean => !!(stadium && PLACES[stadium]?.dark);
export const Scenery = Sheet;
