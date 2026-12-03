import { memo, type ReactNode } from 'react';
import { randomLook } from '../../../components/CityWorld';
import { Character } from '../../../components/World';
import { seeded } from '../../../lib/pixel';
import { auto, r } from '../sceneArt';
import { INK } from '../sceneKit';
import { makeTownScene, type ArtProps } from '../TownScene';
import { Canopy, clamp, forest, forestPath, hash, Toucan, type Leaf } from './common';

/*
 * Cachoeira Poeira d'Água: o paredão de granito em forma de cúpula, cinza e liso, com a água descendo
 * em várias cortinas brancas (correndo de verdade), a mata atlântica em volta, o poço de água cor de
 * chá, as pedras redondas com gente em cima, quem desce de rapel na pedra, o tucano, o sapo, os
 * peixinhos, a névoa ("poeira d'água") e o arco-íris.
 */

const KG = 82;
const SLAB_TOP = -2;
const SLAB_BOT = 86;
const slabK = (y: number) => clamp((y - SLAB_TOP) / (SLAB_BOT - SLAB_TOP));
const slabL = (y: number) => 128 - 106 * slabK(y) ** 1.5;
const slabR = (y: number) => 196 + 106 * slabK(y) ** 1.5;
/** Ponto da pedra: `u` vai de 0 (beira esquerda) a 1 (beira direita), na altura `y`. */
const slabX = (u: number, y: number) => slabL(y) + u * (slabR(y) - slabL(y));
/** Cortinas de água: começo e fim (em `u`) e a velocidade. */
const VEILS: [number, number, number][] = [
  [0.03, 0.1, 30],
  [0.21, 0.33, 40],
  [0.37, 0.52, 46],
  [0.56, 0.66, 36],
  [0.7, 0.84, 42],
  [0.88, 0.95, 30],
];
const RIBS = [0.15, 0.345, 0.54, 0.68, 0.855];
const POOL = { cx: 162, cy: 90, rx: 100, ry: 6.5 };
const BOULDERS: [number, number, number, number][] = [
  [30, 85, 20, 12],
  [62, 89, 12, 7],
  [98, 88, 8, 4.5],
  [222, 89, 9, 5],
  [262, 86, 16, 11],
  [296, 87, 14, 10],
];

const fallsTop = (x: number) => 4 + Math.min(14, Math.max(0, Math.abs(x - 162) - 50) * 0.1) + Math.sin(x / 8) * 1.4 + Math.sin(x / 23) * 2;
const BACK = forest(4021, -170, 490, fallsTop, KG);
const BACK_BODY = forestPath(-170, 490, fallsTop, KG);
/** Copas que cobrem as beiras da pedra e o alto da queda (desenhadas por cima da água). */
const EDGES: Leaf[] = (() => {
  const rand = seeded(4022);
  const out: Leaf[] = [];
  for (let y = 2; y < 76; y += 4 + rand() * 3) {
    out.push({ x: slabL(y) - 1 - rand() * 3, y: y + rand() * 2, r: 2.6 + rand() * 2.2, k: 1 + Math.floor(rand() * 3), f: 0 });
    out.push({ x: slabR(y) + 1 + rand() * 3, y: y + rand() * 2, r: 2.6 + rand() * 2.2, k: 1 + Math.floor(rand() * 3), f: rand() > 0.9 ? 1 : 0 });
  }
  for (let x = slabL(SLAB_TOP) - 10; x < slabR(SLAB_TOP) + 10; x += 3 + rand() * 3) out.push({ x, y: SLAB_TOP - 1 + rand() * 4, r: 3 + rand() * 2.5, k: 2 + Math.floor(rand() * 2), f: rand() > 0.92 ? 2 : 0 });
  return out;
})();

/** Contorno da pedra (as duas beiras curvas). */
const SLAB_PATH = (() => {
  const left: string[] = [];
  const right: string[] = [];
  for (let y = SLAB_TOP; y <= SLAB_BOT; y += 2) {
    left.push(`${slabL(y).toFixed(1)},${y}`);
    right.unshift(`${slabR(y).toFixed(1)},${y}`);
  }
  return [...left, ...right].join(' ');
})();

/** O paredão de granito: base cinza, manchas molhadas, frisos e rachaduras (não muda a cada quadro). */
const SlabRock = memo(function SlabRock() {
  const out: ReactNode[] = [];
  const rand = seeded(4023);
  out.push(<polygon key="sl" points={SLAB_PATH} fill="#62676a" stroke={INK} strokeWidth={1} />);
  for (let i = 0; i < 170; i++) {
    const y = SLAB_TOP + 2 + rand() * (SLAB_BOT - SLAB_TOP - 4);
    const x = slabX(0.02 + rand() * 0.96, y);
    out.push(r(Math.round(x), Math.round(y), 2 + Math.round(rand() * 4), 1, rand() > 0.45 ? '#4a4f52' : '#878c8d'));
  }
  for (const u of RIBS) {
    const pts = Array.from({ length: 23 }, (_, k) => {
      const y = SLAB_TOP + k * 4;
      return `${slabX(u, y).toFixed(1)},${y}`;
    }).join(' ');
    out.push(<polyline key={`rd${u}`} points={pts} fill="none" stroke="#45494c" strokeWidth={1.6} />, <polyline key={`rl${u}`} points={pts} fill="none" stroke="#7d8284" strokeWidth={0.6} transform="translate(-0.8 0)" />);
  }
  // Onde a água corre a pedra fica clarinha e molhada
  VEILS.forEach(([u0, u1], i) => {
    const left: string[] = [];
    const right: string[] = [];
    for (let y = SLAB_TOP; y <= SLAB_BOT - 2; y += 4) {
      left.push(`${slabX(u0, y).toFixed(1)},${y}`);
      right.unshift(`${slabX(u1, y).toFixed(1)},${y}`);
    }
    out.push(<polygon key={`wv${i}`} points={[...left, ...right].join(' ')} fill="#a9c4cb" opacity={0.55} />);
  });
  return <g>{out}</g>;
});

/** Filetes de água de cada cortina: linhas que seguem a curva da pedra, com tracejado que corre para baixo. */
const THREADS = VEILS.flatMap(([u0, u1, speed], vi) => {
  const n = Math.max(4, Math.round((u1 - u0) / 0.011));
  return Array.from({ length: n }, (_, j) => {
    const u = u0 + ((j + 0.5) / n) * (u1 - u0);
    const h = hash(vi * 37 + j * 11);
    const pts = Array.from({ length: 12 }, (_, k) => {
      const y = Math.min(SLAB_BOT - 2, SLAB_TOP + k * 8);
      return `${slabX(u, y).toFixed(1)},${y}`;
    }).join(' ');
    const a = 5 + Math.round(h * 9);
    const g = 2 + Math.round(hash(j * 5 + vi) * 4);
    const c = 3 + Math.round(hash(j + vi * 13) * 6);
    return { pts, dash: `${a} ${g} ${c} ${g + 1}`, period: a + c + g * 2 + 1, speed: speed * (0.8 + h * 0.5), w: h > 0.6 ? 1.6 : 1.1, light: j % 3 !== 1 };
  });
});

/** Pedras redondas da beira do poço (com musgo). */
const Boulders = memo(function Boulders() {
  const out: ReactNode[] = [];
  BOULDERS.forEach(([cx, cy, rx, ry], i) => {
    out.push(<ellipse key={`b${i}`} cx={cx} cy={cy} rx={rx} ry={ry} fill="#77736a" stroke={INK} strokeWidth={0.9} />);
    out.push(<ellipse key={`d${i}`} cx={cx + rx * 0.2} cy={cy + ry * 0.35} rx={rx * 0.78} ry={ry * 0.55} fill="#5f5b53" />);
    out.push(<ellipse key={`h${i}`} cx={cx - rx * 0.28} cy={cy - ry * 0.38} rx={rx * 0.5} ry={ry * 0.36} fill="#958f83" />);
    if (rx > 10) out.push(r(cx - rx * 0.4, cy - ry + 1, rx * 0.5, 1.4, '#5f8a3a'), r(cx - rx * 0.2, cy - ry + 0.4, rx * 0.25, 1, '#86b04a'));
  });
  return <g>{out}</g>;
});

/** Samambaia (folhas compridas com folhinhas dos lados). */
function Fern({ x, y, shake }: { x: number; y: number; shake: boolean }) {
  return (
    <g className={`cw-tree ${shake ? 'shake' : ''}`} style={{ animationDuration: shake ? undefined : '3.8s' }}>
      {[-62, -36, -12, 12, 36, 62].map((a, i) => {
        const rad = (a * Math.PI) / 180;
        const len = 13 + (i % 2) * 3;
        const tip = { x: x + Math.sin(rad) * len, y: y - Math.cos(rad) * len * 0.9 };
        return (
          <g key={a}>
            <line x1={x} y1={y} x2={tip.x} y2={tip.y} stroke="#2a6b35" strokeWidth={1} />
            {[0.3, 0.5, 0.7, 0.88].map((k) => (
              <rect key={k} x={x + (tip.x - x) * k - 1.5} y={y + (tip.y - y) * k - 0.5} width={3} height={1.2} fill={k > 0.6 ? '#5aa84a' : '#3a8a35'} />
            ))}
          </g>
        );
      })}
    </g>
  );
}

const VISITOR = randomLook();

function FallsArt({ t, night, since }: ArtProps) {
  const strong = since('cachoeira') < 3;
  const out: ReactNode[] = [];
  out.push(<Canopy key="back" leaves={BACK} night={night} path={BACK_BODY} />);
  out.push(<SlabRock key="rock" />);
  // Os filetes de água descendo a pedra
  const light = night ? '#b6d3dc' : '#ffffff';
  const mid = night ? '#88aab6' : '#d6ecf1';
  THREADS.forEach((th, i) => {
    const off = (t * th.speed * (strong ? 1.8 : 1)) % th.period;
    out.push(<polyline key={`th${i}`} points={th.pts} fill="none" stroke={th.light ? light : mid} strokeWidth={strong ? th.w + 0.5 : th.w} strokeDasharray={th.dash} strokeDashoffset={(-off).toFixed(1)} />);
  });
  out.push(<Canopy key="edge" leaves={EDGES} night={night} />);
  // Quem desce de rapel pela pedra (corda amarela)
  const rs = since('rapel');
  const ry = 8 + 50 * (0.5 - 0.5 * Math.cos(t * 0.11));
  const rx = slabX(0.155, ry) - (rs < 2.4 ? Math.abs(Math.sin(rs * 4)) * 4 : 0);
  out.push(<line key="rope" x1={slabX(0.155, SLAB_TOP)} y1={SLAB_TOP + 2} x2={rx} y2={ry - 6} stroke="#f2c200" strokeWidth={0.7} />);
  out.push(
    <g key="rap" transform={`translate(${rx.toFixed(1)} ${ry.toFixed(1)})`}>
      {r(-1.5, -8, 3, 2, '#d64545')}
      {r(-1, -6, 2, 1.5, '#e0ac69')}
      {r(-1.5, -4.5, 3, 3, '#f28a1e')}
      {r(-1.5, -1.5, 1, 2.5, INK)}
      {r(0.5, -1.5, 3, 1, INK)}
      {r(1.5, -5, 2, 1, '#e0ac69')}
    </g>,
  );
  // Poço (água cor de chá), com espuma onde a água cai e marolinhas
  out.push(<ellipse key="pr" cx={POOL.cx} cy={POOL.cy} rx={POOL.rx + 2} ry={POOL.ry + 1.6} fill="#5d584e" />);
  out.push(<ellipse key="pw" cx={POOL.cx} cy={POOL.cy} rx={POOL.rx} ry={POOL.ry} fill={night ? '#1f4d66' : '#5e9c8f'} />);
  out.push(<ellipse key="pd" cx={POOL.cx + 6} cy={POOL.cy + 2} rx={POOL.rx * 0.7} ry={POOL.ry * 0.5} fill={night ? '#183f55' : '#4a8a7c'} />);
  for (let i = 0; i < 9; i++) {
    const ph = (t * 0.6 + i * 0.37) % 1;
    const x = 100 + ((i * 47) % 130);
    out.push(<ellipse key={`rp${i}`} cx={x} cy={POOL.cy + ((i * 3) % 5) - 1} rx={2 + ph * 6} ry={0.6 + ph * 1.2} fill="none" stroke="#d6f6fa" strokeWidth={0.5} opacity={(1 - ph) * 0.7} />);
  }
  for (let i = 0; i < 22; i++) {
    const x = slabX(0.05 + (i / 22) * 0.9, SLAB_BOT) + Math.sin(t * 3 + i) * 1.5;
    out.push(r(Math.round(x), POOL.cy - 5 + (i % 3) + Math.round(Math.sin(t * 5 + i * 2)), 3 + (i % 2), 1.4, i % 2 ? '#ffffff' : '#e3f3f6'));
  }
  // Névoa (a "poeira d'água") e o arco-íris
  const misty = since('nevoa') < 3 || strong;
  for (let i = 0; i < (misty ? 16 : 10); i++) {
    const a = t * 0.4 + i * 1.3;
    const w = 14 + (i % 3) * 8;
    out.push(<rect key={`m${i}`} x={(64 + ((i * 41) % 180) + Math.sin(a) * 6 - w / 2).toFixed(1)} y={Math.round(82 - (i % 5) * 2.4 + Math.cos(a) * 1.2)} width={w} height={2} fill="#ffffff" opacity={misty ? 0.38 : 0.22} />);
  }
  if (since('nevoa') < 6 || (!night && Math.sin(t * 0.22) > 0.7))
    ['#d64545', '#f28a1e', '#f2c230', '#3aa655', '#2f5fb3', '#7b4fa0'].forEach((c, i) =>
      out.push(<path key={`rb${i}`} d={`M${96 + i * 1.6} 84 A${66 - i * 1.6} ${42 - i * 1.4} 0 0 1 ${228 - i * 1.6} 84`} stroke={c} strokeWidth={1.4} fill="none" opacity={0.45} />),
    );
  // Pedras, gente tomando sol, quem nada e a bromélia
  out.push(<Boulders key="bd" />);
  out.push(<Character key="vis" x={262} y={76} config={VISITOR} frame={0} />);
  const bob = Math.sin(t * 2.2) * 0.6;
  out.push(
    <g key="swim" transform={`translate(128 ${(POOL.cy + bob).toFixed(2)})`}>
      {r(-2, -3, 4, 3, '#e0ac69')}
      {r(-2, -4, 4, 1.5, '#3a2414')}
      {r(Math.sin(t * 3) > 0 ? -6 : -5, -2, 3, 1, '#e0ac69')}
      {r(Math.sin(t * 3) > 0 ? 3 : 2, -2, 3, 1, '#e0ac69')}
      {r(-5, 0, 10, 0.8, '#d6f6fa')}
    </g>,
  );
  for (const [i, a] of [-50, -25, 0, 25, 50].entries()) {
    const rad = (a * Math.PI) / 180;
    out.push(<line key={`br${i}`} x1={296} y1={77} x2={296 + Math.sin(rad) * 6} y2={77 - Math.cos(rad) * 5} stroke={i % 2 ? '#3a8a35' : '#5aa84a'} strokeWidth={1.4} />);
  }
  out.push(r(295, 74.5, 2, 2, '#d64545'));
  // O sapinho (pula para a outra pedra)
  const ss = since('sapo');
  const jump = ss < 0.8 ? Math.sin((ss / 0.8) * Math.PI) * 9 : 0;
  const fx = ss < 0.8 ? 218 + (ss / 0.8) * 30 : ss < 20 ? 248 : 218;
  out.push(<g key="sapo" transform={`translate(${fx.toFixed(1)} ${(84 - jump).toFixed(1)})`}>{[r(-3, -3, 6, 3, '#3a8a35'), r(-2, -4, 4, 2, '#6fbf4a'), r(-2, -4.5, 1, 1, INK), r(1, -4.5, 1, 1, INK), r(-4, -1, 2, 1, '#3a8a35'), r(2, -1, 2, 1, '#3a8a35'), r(-1, -2, 2, 1, '#c9e86a')]}</g>);
  // Samambaias nas beiras
  const shake = since('samambaia') < 0.7;
  out.push(<Fern key="f1" x={10} y={KG + 6} shake={shake} />, <Fern key="f2" x={312} y={KG + 6} shake={shake} />);
  // O tucano no galho (voa pela frente da cachoeira quando tocado, ou sozinho de vez em quando)
  out.push(r(294, 44, 18, 1.5, '#5a3a22'), r(310, 40, 1.5, 5, '#5a3a22'));
  const tf = Math.min(since('tucano'), auto(t, 28, 10));
  const fly = tf < 4;
  const k = tf / 4;
  const tx = fly ? 306 - Math.sin(k * Math.PI) * 140 : 306;
  const ty = fly ? 44 - Math.sin(k * Math.PI * 2) * 8 - Math.sin(k * Math.PI) * 14 : 44;
  out.push(<Toucan key="tu" x={tx} y={ty} fly={fly} t={t} dir={fly && k < 0.5 ? -1 : 1} />);
  return <g>{out}</g>;
}

export const CachoeiraScene = makeTownScene({
  ground: KG,
  focus: 162,
  seed: 402,
  floor: 'grass',
  blocks: 0,
  Art: FallsArt,
  walkers: 2,
  lane: [97, 101],
  props: [
    { key: 'cachoeira', emoji: '💦', label: "A queda d'água", tip: 'Toque na água descendo a pedra! 💦', hit: { x: 142, y: 6, w: 60, h: 66 }, lines: ['Que barulho bom de água! 💦', 'A água desce pela pedra lisa!'], sound: 'splash', fx: 'splash', at: { x: 162, y: 86 }, cool: 2 },
    { key: 'rapel', emoji: '🧗', label: 'O rapel na pedra', tip: 'Tem gente descendo a pedra na corda! 🧗', hit: { x: 88, y: 0, w: 52, h: 62 }, lines: ['Descendo de rapel! 🧗', 'Que coragem! 💪', 'Segura firme na corda!'], sound: 'pop', fx: 'twinkle', cool: 2.4 },
    { key: 'nevoa', emoji: '🌈', label: "A poeira d'água e o arco-íris", tip: 'Toque na névoa lá embaixo da queda! 🌈', hit: { x: 70, y: 70, w: 184, h: 10 }, lines: ['Olha a poeirinha de água no ar! ✨', 'Apareceu um arco-íris! 🌈'], sound: 'plim', fx: 'twinkle', at: { x: 162, y: 74 }, cool: 3 },
    { key: 'peixe', emoji: '🐟', label: 'O peixinho do poço', tip: 'Toque no poço: tem peixinho! 🐟', hit: { x: 104, y: 87, w: 104, h: 8 }, lines: ['Um peixinho pulou! 🐟', 'Olha ele! 🐟'], sound: 'splash', fx: 'fish', at: { x: 170, y: POOL.cy }, cool: 1.5 },
    { key: 'pedras', emoji: '🪨', label: 'As pedras redondas', tip: 'Toque nas pedras grandes da beira! 🪨', hit: { x: 10, y: 72, w: 42, h: 24 }, lines: ['Pedras lisinhas e quentinhas de sol 🪨', 'Que pedra grande!'], sound: 'tictac', fx: 'sparks', colors: ['#cfc6b0', '#ffffff'] },
    { key: 'sapo', emoji: '🐸', label: 'O sapinho', tip: 'Tem um sapinho na pedra! 🐸', hit: { x: 210, y: 76, w: 26, h: 14 }, lines: ['Croac! 🐸', 'Que pulo! 🐸'], sound: 'ribbit', cool: 1 },
    { key: 'samambaia', emoji: '🌿', label: 'As samambaias', tip: 'Toque nas plantas da beira! 🌿', hit: { x: 0, y: 70, w: 20, h: 18 }, lines: ['Samambaias da mata! 🌿'], sound: 'rustle', fx: 'leaves', at: { x: 10, y: 72 } },
    { key: 'tucano', emoji: '🐦', label: 'O tucano', tip: 'Tem um tucano no galho! 🐦', hit: { x: 294, y: 32, w: 22, h: 14 }, lines: ['Um tucano! Que bico colorido! 🐦', 'Voou por cima da cachoeira! 🌳'], sound: 'chirp', echo: 'chirp', at: { x: 306, y: 34 }, cool: 4 },
  ],
  linesDay: ['Oi! 👋', 'Que cachoeira linda! 💦', 'Olha o arco-íris! 🌈', 'Que água fresquinha! 💧', 'Vamos nadar? 🏊'],
  linesNight: ['Boa noite! 🌙', 'Ouviu a cachoeira? 💦'],
  firstTip: 'Toque na água, na névoa e no poço! 👆',
  dragText: '👈 Arraste para ver a cachoeira toda 👉',
  water: (x, y) => ((x - POOL.cx) / POOL.rx) ** 2 + ((y - POOL.cy) / POOL.ry) ** 2 < 1,
});
