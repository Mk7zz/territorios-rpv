import type { ReactNode } from 'react';
import { randomLook } from '../../components/CityWorld';
import { Pixels } from '../../components/Scene';
import { Character } from '../../components/World';
import { shade } from '../../lib/pixel';
import { carRuns, FULL, INK, PixelText } from './sceneKit';
import { makeTownScene, type ArtProps } from './TownScene';

/*
 * Cenas dos pontos focais de Itamarati de Minas (veja TownScene.tsx), cada uma com 6 coisas para tocar:
 * - Museu Parque Usina Maurício: a casa de máquinas de tijolo, a turbina girando com a água, a lâmpada
 *   que acende (a água vira luz), o cano descendo o morro, os relógios e a trilha na mata preservada;
 * - Cachoeira Poeira d'Água: a queda entre as pedras, a névoa com o arco-íris, o sapo e o peixinho;
 * - Píer da Represa: o deck de madeira, a represa calma, a garça, a canoa e o pescador;
 * - Pórtico Zé Félix: o portal-chalé de madeira com o nome da cidade, as janelinhas, o sabiá e o carro chegando;
 * - Rua Coberta: a cobertura em arco, as luzinhas, a banda, a amarelinha e a barraca de pastel.
 */

const r = (x: number, y: number, w: number, h: number, fill: string, opacity?: number) => <rect key={`${x}:${y}:${w}:${h}:${fill}`} x={x} y={y} width={w} height={h} fill={fill} opacity={opacity} />;
const b = (x: number, y: number, w: number, h: number, fill: string) => (
  <g key={`b${x}:${y}:${w}:${h}`}>
    <rect x={x - 1} y={y - 1} width={w + 2} height={h + 2} fill={INK} />
    <rect x={x} y={y} width={w} height={h} fill={fill} />
  </g>
);

/* ================= Museu Parque Usina Maurício ================= */

const UG = 80;
const TAIL = { y0: 88, y1: 96 };

function UsinaArt({ t, night, since }: ArtProps) {
  const brick = '#b0533c';
  const brickD = '#8f3f2c';
  const out: ReactNode[] = [];
  // Cano grande descendo o morro até a casa de máquinas
  for (let i = 0; i < 26; i++) out.push(b(14 + i * 4, 10 + i * 2.2, 6, 6, i % 5 === 0 ? '#5c6970' : '#7f8a91'));
  const gush = since('cano') < 2;
  // Casa de máquinas de tijolo, com janelões em arco
  out.push(b(110, 30, 150, UG - 30, brick));
  for (let row = 0; row < 16; row++) for (let c = 0; c < 25; c++) out.push(r(111 + c * 6 + (row % 2) * 3, 32 + row * 3, 0.6, 1.4, brickD));
  for (let i = 0; i < 9; i++) out.push(r(106 + i * 4, 29 - i * 1.4, 158 - i * 8, 1.4, i % 2 ? '#6d7a80' : '#5c6970'));
  out.push(b(150, 22, 70, 6, '#fdf6e3'), <PixelText key="pt" text="USINA MAURICIO" x={157} y={22.5} fill={brickD} />);
  for (const wx of [118, 136, 226, 242]) out.push(b(wx, 38, 10, 22, night ? '#ffd76a' : '#4f6d7a'), r(wx + 4.5, 38, 1, 22, '#e8d8b8'), r(wx, 48, 10, 1, '#e8d8b8'), r(wx, 37, 10, 1, '#e8d8b8'));
  // Portão aberto com a turbina (roda) girando lá dentro
  const fast = since('turbina') < 3 || gush;
  const ang = t * (fast ? 520 : 60);
  out.push(b(156, 40, 60, UG - 40, '#2a3a44'));
  out.push(
    <g key="turb" transform={`rotate(${ang.toFixed(0)} 186 60)`}>
      <circle cx={186} cy={60} r={14} fill="#7f8a91" />
      <circle cx={186} cy={60} r={11} fill="#3c4a52" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={185} y={47} width={2} height={13} fill="#9aa5ad" transform={`rotate(${i * 45} 186 60)`} />
      ))}
      <circle cx={186} cy={60} r={3} fill="#c9a227" />
    </g>,
  );
  // Painel com os relógios e a alavanca
  const needle = since('painel') < 3 ? Math.sin(since('painel') * 8) * 40 : Math.sin(t) * 8;
  out.push(b(222, 62, 24, 14, '#5c6970'));
  for (const [i, gx] of [229, 239].entries()) out.push(<circle key={`g${gx}`} cx={gx} cy={68} r={3.4} fill="#fdf6e3" />, <line key={`n${gx}`} x1={gx} y1={68} x2={gx + Math.sin(((needle + i * 30) * Math.PI) / 180) * 2.6} y2={68 - Math.cos(((needle + i * 30) * Math.PI) / 180) * 2.6} stroke="#d64545" strokeWidth={0.7} />);
  const lever = since('alavanca') < 3;
  out.push(b(250, 70, 6, 6, '#3c4a52'), <line key="lv" x1={253} y1={71} x2={lever ? 258 : 248} y2={63} stroke="#c9a227" strokeWidth={1.4} />, <circle key="lk" cx={lever ? 258 : 248} cy={63} r={1.6} fill="#d64545" />);
  // Lâmpada grande: acende quando a turbina gira (e à noite)
  const lit = night || since('lampada') < 4 || fast;
  out.push(r(185.5, 0, 1, 34, '#3c4a52'), b(183, 34, 6, 2, '#5c6970'));
  out.push(<circle key="lb" cx={186} cy={39} r={3.6} fill={lit ? '#fff3b0' : '#e9eef2'} stroke={INK} strokeWidth={0.6} />);
  if (lit) out.push(<circle key="lg" className="cw-glow" cx={186} cy={39} r={16} fill="url(#ts-glow)" />);
  // Canal da água que sai da usina
  out.push(r(FULL.x, TAIL.y0, FULL.w, TAIL.y1 - TAIL.y0, '#2c7f42'), r(FULL.x, TAIL.y0 + 1, FULL.w, TAIL.y1 - TAIL.y0 - 2, night ? '#1f4d66' : '#12a3a0'));
  for (let i = 0; i < 30; i++) out.push(<rect key={`wv${i}`} x={((i * 29 + t * (fast ? 40 : 14)) % 360) - 20} y={TAIL.y0 + 2 + (i % 3) * 1.5} width={5} height={0.8} fill="#7fd8d4" />);
  if (gush) out.push(r(110, 64, 4, 16, '#bfeaf2'));
  // Placa da trilha ecológica
  out.push(r(286, UG - 20, 2, 20, '#6b4423'), b(276, UG - 26, 26, 8, '#3a8a35'), <PixelText key="tr" text="TRILHA" x={278} y={UG - 24.5} fill="#fdf6e3" />);
  return <g>{out}</g>;
}

export const UsinaScene = makeTownScene({
  traffic: { bikes: true },
  ground: UG,
  focus: 186,
  seed: 401,
  floor: 'grass',
  blocks: 0,
  Art: UsinaArt,
  lane: [UG + 2, UG + 6],
  trees: [{ x: 4, s: 3.6 }, { x: 300, s: 3.8 }, { x: 320, s: 3 }],
  props: [
    { key: 'turbina', emoji: '⚙️', label: 'A turbina', tip: 'Toque na roda grande lá dentro! ⚙️', hit: { x: 166, y: 42, w: 40, h: 36 }, lines: ['A água gira a turbina! ⚙️', 'Gira, gira e faz energia! ⚡'], sound: 'whir', fx: 'bolts', at: { x: 186, y: 46 }, cool: 3 },
    { key: 'lampada', emoji: '💡', label: 'A lâmpada', tip: 'Toque na lâmpada pendurada! 💡', hit: { x: 179, y: 32, w: 14, h: 12 }, lines: ['Acendeu! A água virou luz! 💡'], sound: 'zap', fx: 'sparks', colors: ['#fff3b0', '#ffe27a'], at: { x: 186, y: 38 } },
    { key: 'cano', emoji: '💧', label: 'O cano grande', tip: 'Toque no cano que desce o morro! 💧', hit: { x: 30, y: 14, w: 76, h: 50 }, lines: ['Por esse cano desce a água do morro! 💧', 'Lá vai a água pra turbina!'], sound: 'splash', fx: 'splash', at: { x: 112, y: 80 }, cool: 2 },
    { key: 'painel', emoji: '⏱️', label: 'Os relógios da usina', tip: 'Tem uns relógios no painel! ⏱️', hit: { x: 220, y: 60, w: 28, h: 18 }, lines: ['Os relógios da usina! ⏱️', 'Olha o ponteiro mexendo!'], sound: 'tictac' },
    { key: 'alavanca', emoji: '🔧', label: 'A alavanca', tip: 'Puxe a alavanca vermelha! 🔧', hit: { x: 246, y: 60, w: 14, h: 16 }, lines: ['Clec! A alavanca da máquina! 🔧'], sound: 'clang', fx: 'sparks', cool: 3 },
    { key: 'trilha', emoji: '🌳', label: 'A trilha na mata', tip: 'Tem uma placa de trilha! 🌳', hit: { x: 274, y: UG - 28, w: 30, h: 28 }, lines: ['Trilha ecológica na mata preservada! 🌳', 'Cheio de bichos e plantas!'], sound: 'rustle', fx: 'leaves', at: { x: 300, y: UG - 30 } },
  ],
  linesDay: ['Oi! 👋', 'Que usina antiga! ⚙️', 'A água vira luz! 💡', 'Vamos na trilha? 🌳', 'Que mata bonita! 🌿'],
  linesNight: ['Boa noite! 🌙', 'A usina acesa é linda! 💡'],
  firstTip: 'Toque na turbina, na lâmpada e no cano! 👆',
  dragText: '👈 Arraste para ver a usina toda 👉',
  water: (_x, y) => y > TAIL.y0 && y < TAIL.y1,
});

/* ================= Cachoeira Poeira d'Água ================= */

const KG = 82;
const POOL = { cx: 160, cy: 92, rx: 64, ry: 9 };

function FallsArt({ t, night, since }: ArtProps) {
  const rock = '#8d8a80';
  const rockD = '#6b6960';
  const water = night ? '#3a7f9a' : '#9fdcec';
  const strong = since('cachoeira') < 3;
  const out: ReactNode[] = [];
  // Paredão de pedra
  const rocks: [number, number, number, number, string][] = [
    [70, 8, 60, 74, rock],
    [190, 4, 66, 78, rock],
    [120, 0, 80, 14, '#7d7a70'],
    [56, 40, 30, 42, rockD],
    [236, 36, 36, 46, rockD],
  ];
  for (const [x, y, w, h, c] of rocks) out.push(b(x, y, w, h, c));
  for (let i = 0; i < 16; i++) out.push(r(74 + ((i * 37) % 180), 12 + ((i * 23) % 60), 6, 2, rockD));
  for (const [x, y] of [[78, 16], [96, 34], [206, 20], [230, 50], [60, 44], [246, 40]]) out.push(r(x, y, 5, 2, '#3aa655'), r(x + 1, y - 1, 3, 1, '#8cc63f'));
  // A queda d'água
  out.push(r(130, 8, 60, KG - 4, water), r(130, 8, 3, KG - 4, '#ffffff'), r(187, 8, 3, KG - 4, '#d6f6fa'));
  for (let i = 0; i < 22; i++) {
    const x = 133 + (i % 11) * 5;
    const y = 8 + ((i * 17 + t * (strong ? 90 : 46)) % (KG - 10));
    out.push(<rect key={`st${i}`} x={x} y={y} width={1.4} height={8} fill="#ffffff" opacity={0.85} />);
  }
  // Poço
  out.push(<ellipse key="po0" cx={POOL.cx} cy={POOL.cy} rx={POOL.rx + 2} ry={POOL.ry + 2} fill={rockD} />, <ellipse key="po1" cx={POOL.cx} cy={POOL.cy} rx={POOL.rx} ry={POOL.ry} fill={night ? '#1f4d66' : '#4fb3cf'} />, <ellipse key="po2" cx={POOL.cx} cy={POOL.cy - 3} rx={30} ry={3} fill="#ffffff" opacity={0.45} />);
  // Névoa (poeira d'água) e o arco-íris quando tocada (ou de dia, de vez em quando)
  for (let i = 0; i < 8; i++) {
    const a = t * 0.8 + i;
    out.push(<circle key={`m${i}`} cx={130 + (i * 9) + Math.sin(a) * 3} cy={KG - 4 + Math.cos(a * 1.3) * 2} r={5 + (i % 3)} fill="#ffffff" opacity={0.35} />);
  }
  const rainbow = since('nevoa') < 6 || (!night && Math.sin(t * 0.25) > 0.75);
  if (rainbow)
    ['#d64545', '#f2b705', '#3aa655', '#2f5fb3', '#7b4fa0'].forEach((c, i) =>
      out.push(<path key={`rb${i}`} d={`M${112 + i * 2} ${KG} A${48 - i * 2} ${40 - i * 2} 0 0 1 ${208 - i * 2} ${KG}`} stroke={c} strokeWidth={1.6} fill="none" opacity={0.6} />),
    );
  // Sapo na pedra (pula quando tocado)
  const jump = since('sapo') < 0.8 ? Math.sin((since('sapo') / 0.8) * Math.PI) * 10 : 0;
  const fx = since('sapo') < 0.8 ? 226 + since('sapo') * 20 : since('sapo') < 30 ? 242 : 226;
  out.push(b(218, KG - 4, 30, 6, rockD));
  out.push(<g key="sapo" transform={`translate(${fx} ${KG - 9 - jump})`}>{[r(0, 1, 6, 3, '#3a8a35'), r(1, 0, 4, 2, '#6fbf4a'), r(1, 0, 1, 1, INK), r(4, 0, 1, 1, INK), r(-1, 3, 2, 1, '#3a8a35'), r(5, 3, 2, 1, '#3a8a35')]}</g>);
  // Samambaias na beira
  const shake = since('samambaia') < 0.7;
  for (const sx of [38, 280]) {
    out.push(
      <g key={`sm${sx}`} className={`cw-tree ${shake ? 'shake' : ''}`} style={{ animationDuration: shake ? undefined : '3.6s' }}>
        {[-50, -25, 0, 25, 50].map((a) => (
          <line key={a} x1={sx} y1={KG + 2} x2={sx + Math.sin((a * Math.PI) / 180) * 16} y2={KG + 2 - Math.cos((a * Math.PI) / 180) * 14} stroke="#2f8f4a" strokeWidth={3} strokeLinecap="round" />
        ))}
      </g>,
    );
  }
  return <g>{out}</g>;
}

export const CachoeiraScene = makeTownScene({
  ground: KG,
  focus: 160,
  seed: 402,
  floor: 'grass',
  blocks: 0,
  Art: FallsArt,
  walkers: 2,
  lane: [KG + 1, KG + 4],
  trees: [{ x: 12, s: 4 }, { x: 306, s: 4 }],
  props: [
    { key: 'cachoeira', emoji: '💦', label: 'A queda d\'água', tip: 'Toque na água caindo! 💦', hit: { x: 132, y: 10, w: 56, h: 66 }, lines: ['Que barulho bom de água! 💦', 'A água cai pelas pedras!'], sound: 'splash', fx: 'splash', at: { x: 160, y: 90 }, cool: 2 },
    { key: 'nevoa', emoji: '🌈', label: 'A poeira d\'água e o arco-íris', tip: 'Toque na névoa lá embaixo da queda! 🌈', hit: { x: 118, y: KG - 12, w: 84, h: 10 }, lines: ['Olha a poeirinha de água no ar! ✨', 'Apareceu um arco-íris! 🌈'], sound: 'plim', fx: 'twinkle', cool: 3 },
    { key: 'pedras', emoji: '🪨', label: 'As pedras do paredão', tip: 'Toque nas pedras grandes! 🪨', hit: { x: 70, y: 10, w: 56, h: 30 }, lines: ['Pedras lisinhas e molhadas 🪨', 'Que paredão grande!'], sound: 'tictac', fx: 'sparks', colors: ['#cfc6b0', '#ffffff'] },
    { key: 'sapo', emoji: '🐸', label: 'O sapinho', tip: 'Tem um sapinho na pedra! 🐸', hit: { x: 222, y: KG - 18, w: 30, h: 16 }, lines: ['Croac! 🐸', 'Que pulo! 🐸'], sound: 'ribbit', cool: 1 },
    { key: 'peixe', emoji: '🐟', label: 'O peixinho do poço', tip: 'Toque no poço: tem peixinho! 🐟', hit: { x: 104, y: POOL.cy - 6, w: 112, h: 14 }, lines: ['Um peixinho pulou! 🐟', 'Olha ele! 🐟'], sound: 'splash', fx: 'fish', at: { x: 160, y: POOL.cy }, cool: 1.5 },
    { key: 'samambaia', emoji: '🌿', label: 'As samambaias', tip: 'Toque nas plantas da beira! 🌿', hit: { x: 24, y: KG - 14, w: 28, h: 16 }, lines: ['Samambaias da mata! 🌿'], sound: 'rustle', fx: 'leaves', at: { x: 38, y: KG - 12 } },
  ],
  linesDay: ['Oi! 👋', 'Que cachoeira linda! 💦', 'Olha o arco-íris! 🌈', 'Que água fresquinha! 💧'],
  linesNight: ['Boa noite! 🌙', 'Ouviu a cachoeira? 💦'],
  firstTip: 'Toque na água, na névoa e no poço! 👆',
  dragText: '👈 Arraste para ver a cachoeira toda 👉',
  water: (x, y) => ((x - POOL.cx) / POOL.rx) ** 2 + ((y - POOL.cy) / POOL.ry) ** 2 < 1,
});

/* ================= Píer da Represa ================= */

const DG = 88;
const LAKE_TOP = 52;

function PierArt({ t, night, since }: ArtProps) {
  const out: ReactNode[] = [];
  // Represa larga, com a margem de mata do outro lado
  out.push(r(FULL.x, LAKE_TOP, FULL.w, DG - LAKE_TOP, night ? '#1f4d66' : '#3fa6bf'));
  out.push(r(FULL.x, LAKE_TOP, FULL.w, 3, night ? '#16402c' : '#2f8f4a'));
  // Mata do outro lado: copas redondas de vários verdes, umas na frente das outras
  for (let i = 0; i < 46; i++) {
    const x = FULL.x + 250 + ((i * 41) % 440);
    const rr = 4 + (i % 3);
    out.push(<circle key={`mt${i}`} cx={x} cy={LAKE_TOP - 1 - (i % 4)} r={rr} fill={night ? '#153a29' : ['#1f7a4d', '#2f8f4a', '#3aa655', '#4caf5a'][i % 4]} />);
    if (!night && i % 3 === 0) out.push(<circle key={`mh${i}`} cx={x - 1} cy={LAKE_TOP - 3 - (i % 4)} r={rr / 2} fill="#8cc63f" opacity={0.5} />);
  }
  if (!night) [0.25, 0.6].forEach((k, i) => out.push(r(FULL.x + 250 + k * 440, LAKE_TOP - 9 - i, 3, 2, '#f2c230')));
  for (let i = 0; i < 26; i++) out.push(<rect key={`sh${i}`} x={((i * 37 + t * 6) % 380) - 30} y={LAKE_TOP + 6 + (i % 7) * 4} width={6 + (i % 3) * 2} height={0.8} fill="#d6f6fa" opacity={0.6} />);
  // Reflexo do sol / da lua
  out.push(r(250, LAKE_TOP + 6, 14, 1, night ? '#f4f1de' : '#fff3b0', 0.6), r(253, LAKE_TOP + 10, 8, 1, night ? '#f4f1de' : '#fff3b0', 0.5));
  // Canoa passando (anda mais depressa quando tocada)
  const row = since('canoa') < 4;
  const cx = ((t * (row ? 22 : 6) + 40) % 420) - 50;
  out.push(<g key="canoa" transform={`translate(${cx} ${LAKE_TOP + 16})`}>{[r(-10, 0, 20, 3, '#8a3b2a'), r(-8, -1, 16, 1, '#c45f3a'), r(-1, -9, 4, 8, '#2f5fb3'), r(-1, -11, 4, 3, '#e0ac69'), r(3, -6 + Math.sin(t * (row ? 8 : 3)) * 2, 8, 0.8, '#6b4423')]}</g>);
  // Estaca com a garça (voa quando tocada)
  const gf = since('garca');
  const gx = 230 + (gf < 3 ? gf * 40 : 0);
  const gy = LAKE_TOP + 12 - (gf < 3 ? Math.sin((gf / 3) * Math.PI) * 20 : 0);
  out.push(b(228, LAKE_TOP + 14, 3, 20, '#5c3a1c'));
  out.push(
    <g key="garca" transform={`translate(${gx} ${gy})`}>
      {r(-3, -6, 7, 4, '#ffffff')}
      {r(3, -12, 1.5, 6, '#ffffff')}
      {r(3, -13, 3, 2, '#ffffff')}
      {r(6, -12.5, 3, 0.8, '#f2b705')}
      {gf < 3 ? r(-5, Math.sin(t * 20) > 0 ? -10 : -4, 9, 1.4, '#f4f4f4') : r(0, -2, 1, 3, '#e8a33a')}
    </g>,
  );
  // O deck de madeira (chão) e o corrimão bem na frente
  out.push(r(FULL.x, DG - 2, FULL.w, 2, '#5c3a1c'));
  for (let i = 0; i < 18; i++) out.push(r(i * 20 - 20, DG - 6, 2, 8, '#5c3a1c'));
  // Pescador sentado na beira
  const bite = since('pescador') < 2;
  out.push(<Character key="pesc" x={80} y={DG} config={FISHER} frame={0} />);
  out.push(<line key="vara" x1={84} y1={DG - 8} x2={112} y2={DG - 28 + (bite ? 4 : 0)} stroke="#6b4423" strokeWidth={1} />, <line key="linha" x1={112} y1={DG - 28 + (bite ? 4 : 0)} x2={114} y2={LAKE_TOP + 24} stroke="#e9e1d3" strokeWidth={0.4} />);
  out.push(<circle key="boia" cx={114} cy={LAKE_TOP + 24 + (bite ? Math.sin(t * 20) : Math.sin(t * 2) * 0.4)} r={1.2} fill="#d64545" />);
  out.push(b(62, DG - 6, 8, 6, '#2f5fb3'));
  // Lampião do píer
  const lit = night || since('lampiao') < 5;
  out.push(r(200, DG - 34, 2, 34, '#3c4a52'), b(197, DG - 40, 8, 6, lit ? '#fff2b0' : '#dfe8e6'), r(196, DG - 41, 10, 1, '#3c4a52'));
  if (lit) out.push(<circle key="lg" cx={201} cy={DG - 37} r={12} fill="url(#ts-glow)" />);
  return <g>{out}</g>;
}
const FISHER = randomLook();

function PierFront() {
  return (
    <g>
      {r(FULL.x, 100, FULL.w, 3, INK)}
      {r(FULL.x, 101, FULL.w, 2, '#a0703e')}
      {Array.from({ length: 24 }, (_, i) => (
        <g key={i}>
          {r(i * 16 - 30, 101, 3, 40, INK)}
          {r(i * 16 - 29, 101, 2, 40, '#8a5a2b')}
        </g>
      ))}
    </g>
  );
}

export const PierScene = makeTownScene({
  ground: DG,
  focus: 160,
  seed: 403,
  floor: 'deck',
  blocks: 0,
  Art: PierArt,
  Front: PierFront,
  walkers: 2,
  lane: [DG + 2, DG + 6],
  props: [
    { key: 'represa', emoji: '🌊', label: 'A represa', tip: 'Toque na água da represa! 🌊', hit: { x: 0, y: LAKE_TOP + 4, w: 60, h: 28 }, lines: ['Que represa grandona! 🌊', 'Água calminha... 💧'], sound: 'splash', fx: 'splash', at: { x: 30, y: LAKE_TOP + 20 } },
    { key: 'garca', emoji: '🪶', label: 'A garça', tip: 'Tem uma garça na estaca! 🪶', hit: { x: 222, y: LAKE_TOP - 4, w: 16, h: 20 }, lines: ['Uma garça branquinha! 🪶', 'Voou! 🪶'], sound: 'chirp', cool: 3.2 },
    { key: 'canoa', emoji: '🛶', label: 'A canoa', tip: 'Olha a canoa passando! 🛶', hit: { x: 0, y: LAKE_TOP + 6, w: 320, h: 12 }, lines: ['Rema, rema! 🛶', 'Lá vai a canoa! 🛶'], sound: 'splash', cool: 2 },
    { key: 'pescador', emoji: '🎣', label: 'O pescador', tip: 'Dê um oi pro pescador! 🎣', hit: { x: 70, y: DG - 18, w: 46, h: 18 }, lines: ['Pegou um peixe! 🎣', 'Psiu, não assusta os peixes! 🤫'], sound: 'splash', fx: 'fish', at: { x: 114, y: LAKE_TOP + 24 }, cool: 2 },
    { key: 'lampiao', emoji: '🏮', label: 'O lampião do píer', tip: 'Toque no lampião! 🏮', hit: { x: 194, y: DG - 42, w: 14, h: 42 }, lines: ['O lampião do píer! 🏮', 'Acendeu! 💡'], sound: 'zap', fx: 'sparks', at: { x: 201, y: DG - 38 } },
    { key: 'mata', emoji: '🌳', label: 'A mata do outro lado', tip: 'Olhe a mata do outro lado da represa! 🌳', hit: { x: 120, y: LAKE_TOP - 8, w: 90, h: 10 }, lines: ['A natureza bem de pertinho! 🌳', 'Quanto passarinho! 🐦'], sound: 'chirp', echo: 'chirp', fx: 'leaves', at: { x: 160, y: LAKE_TOP - 6 } },
  ],
  linesDay: ['Oi! 👋', 'Que vista bonita! 🌊', 'Vamos pescar? 🎣', 'Olha a garça! 🪶'],
  linesNight: ['Boa noite! 🌙', 'A lua brilha na água! 🌙'],
  firstTip: 'Toque na garça, na canoa e no pescador! 👆',
  dragText: '👈 Arraste para ver a represa toda 👉',
  water: (_x, y) => y > LAKE_TOP + 3 && y < DG - 6,
});

/* ================= Pórtico Zé Félix ================= */

const OG = 84;

/*
 * O portal de verdade é um chalé de madeira sobre a estrada: dois pilares com janelinhas, a faixa
 * "Itamarati de Minas · Sinta-se em casa" e o telhado de duas águas com a janela no oitão.
 */
function PorticoArt({ t, night, since }: ArtProps) {
  const wood = '#9a5a30';
  const woodD = '#7a4220';
  const woodL = '#b8743f';
  const cream = '#f1e3c4';
  const out: ReactNode[] = [];
  // Estrada passando por baixo do portal, com os balizadores amarelos
  out.push(r(FULL.x, OG + 2, FULL.w, 12, '#6d7a80'), r(FULL.x, OG + 7, FULL.w, 1, '#f2b705'));
  for (let i = 0; i < 20; i++) out.push(r(i * 22 - 30, OG + 7, 10, 1, '#6d7a80'));
  for (let i = 0; i < 9; i++) for (const side of [-1, 1]) {
    const bx = 160 + side * (58 + i * 16);
    out.push(b(bx - 2, OG - 2, 5, 5, '#f2c200'), r(bx - 2, OG - 2, 5, 1, '#ffe27a'), r(bx - 2, OG + 1, 5, 1, '#1b2b33'));
  }
  // Telhado de duas águas (beiral largo) e o oitão de madeira clara
  for (let i = 0; i < 12; i++) out.push(r(62 + i * 8, 19 - i, 196 - i * 16, 1.2, i % 3 === 0 ? '#3a2414' : '#5c3a1c'));
  for (let i = 0; i < 9; i++) out.push(r(84 + i * 8, 18 - i, 152 - i * 16, 1, i % 2 ? woodL : '#ad6a38'));
  out.push(r(60, 19, 200, 2, '#2a1a10'));
  // Janelinha do oitão
  const shine = since('janelas') < 4;
  out.push(b(153, 12, 14, 7, cream), r(154.5, 13.5, 11, 4, night || shine ? '#ffd76a' : '#3d4a52'), r(159.5, 13.5, 1, 4, cream));
  // Corpo de cima, com a faixa do nome
  out.push(b(72, 21, 176, 19, wood));
  for (let i = 0; i < 5; i++) out.push(r(72, 24 + i * 3.6, 176, 0.6, woodD));
  const party = since('faixa') < 3;
  out.push(b(112, 23, 96, 15, cream));
  out.push(<PixelText key="t1" text="ITAMARATI DE MINAS" x={128.5} y={25} fill={party ? '#d64545' : '#5c3a1c'} />, <PixelText key="t2" text="SINTA-SE EM CASA" x={130.5} y={32} fill="#9a5a30" />);
  // Pilares de madeira
  for (const px of [78, 210]) {
    out.push(b(px, 40, 32, OG - 40, wood));
    for (let i = 1; i < 8; i++) out.push(r(px + i * 4, 40, 0.6, OG - 46, woodD));
    out.push(b(px - 2, OG - 6, 36, 6, '#8d8a80'), r(px - 2, OG - 6, 36, 1, '#b4b0a4'));
  }
  // Janelas: duas em cima de cada lado e uma em cada pilar (de noite, ou quando tocadas, acendem)
  const wins = [[78, 25], [94, 25], [214, 25], [230, 25], [87, 48], [219, 48]];
  wins.forEach(([wx, wy], i) => {
    const big = wy > 40;
    const w = big ? 14 : 12;
    const h = big ? 13 : 11;
    out.push(b(wx, wy, w, h, cream), r(wx + 1.5, wy + 1.5, w - 3, h - 3, night || shine ? '#ffd76a' : '#3d4a52'), r(wx + w / 2 - 0.5, wy + 1.5, 1, h - 3, cream), r(wx + 1.5, wy + h / 2 - 0.5, w - 3, 1, cream));
    if (shine && i >= 4) out.push(<g key={`wv${i}`} opacity={0.9}>{r(wx + 4, wy + 4, 6, 6, '#e0ac69')}{r(wx + 5, wy + 6, 1, 1, '#1b2b33')}{r(wx + 8, wy + 6, 1, 1, '#1b2b33')}{r(wx + 4, wy + 3, 6, 2, '#2b1b0e')}</g>);
  });
  // Sabiá no alto do telhado
  const sing = since('telhado') < 2;
  out.push(<g key="sab" transform={`translate(158 ${sing ? 3 : 5})`}>{r(0, 0, 4, 2, '#8a5a2b')}{r(3, -1, 2, 2, '#8a5a2b')}{r(5, 0, 1, 0.6, '#f2b705')}{r(1, 2, 3, 1, '#e8772e')}</g>);
  // Floreiras na base dos pilares
  const shake = since('flores') < 0.7;
  for (const fx of [62, 246]) out.push(<g key={`fl${fx}`} className={shake ? 'cw-tree shake' : undefined}>{[b(fx, OG - 8, 12, 8, '#8a5a2b'), r(fx - 1, OG - 13, 14, 5, '#3aa655'), r(fx + 1, OG - 15, 3, 3, '#f2c230'), r(fx + 6, OG - 16, 3, 3, '#ec6a8c'), r(fx + 9, OG - 14, 3, 3, '#ffffff')]}</g>);
  // Placa da estrada
  out.push(r(276, OG - 26, 2, 26, '#5c6970'), b(262, OG - 34, 34, 10, '#3a8a35'), <PixelText key="pl" text="ITAMARATI" x={265} y={OG - 32} fill="#ffffff" />);
  // Carro chegando (quando tocado, ou de vez em quando)
  const drive = since('carro');
  const auto = (t % 16) / 16;
  const k = drive < 4 ? drive / 4 : auto;
  const carX = -60 + k * 440;
  out.push(<g key="car" transform={`translate(${carX.toFixed(1)} ${OG + 1}) scale(1.4)`}><Pixels runs={carRuns[3]} /></g>);
  if (night) out.push(<circle key="ng" cx={160} cy={18} r={30} fill="url(#ts-glow)" opacity={0.4} />);
  return <g>{out}</g>;
}

export const PorticoScene = makeTownScene({
  ground: OG,
  focus: 160,
  seed: 404,
  floor: 'grass',
  blocks: 3,
  Art: PorticoArt,
  lane: [OG - 2, OG],
  trees: [{ x: 30, s: 3.4 }, { x: 300, s: 3.2 }],
  props: [
    { key: 'faixa', emoji: '🤗', label: 'O nome da cidade', tip: 'Leia o nome escrito no portal! 🤗', hit: { x: 112, y: 23, w: 96, h: 15 }, lines: ['Itamarati de Minas: sinta-se em casa! 🤗', 'Que bom que você chegou! 💙'], sound: 'plim', fx: 'confetti', at: { x: 160, y: 24 }, cool: 2 },
    { key: 'carro', emoji: '🚗', label: 'O carro chegando', tip: 'Toque na estrada: vem chegando visita! 🚗', hit: { x: 0, y: OG + 2, w: 320, h: 12 }, lines: ['Bi-bi! Chegou visita! 🚗'], sound: 'honk', cool: 4 },
    { key: 'janelas', emoji: '🪟', label: 'As janelinhas do portal', tip: 'Toque numa janelinha do portal! 🪟', hit: { x: 78, y: 25, w: 30, h: 11 }, at: { x: 94, y: 30 }, lines: ['Oi! Aqui de cima dá pra ver quem chega! 👋', 'As janelas acenderam! 💡'], sound: 'creak', fx: 'twinkle', cool: 2 },
    { key: 'telhado', emoji: '🐦', label: 'O sabiá do telhado', tip: 'Tem um passarinho lá no alto do telhado! 🐦', hit: { x: 150, y: 1, w: 20, h: 10 }, at: { x: 160, y: 4 }, lines: ['O sabiá cantou no telhado! 🎶', 'Piu, piu! 🐦'], sound: 'chirp', echo: 'chirp', fx: 'notes' },
    { key: 'pilar', emoji: '🪵', label: 'O chalé de madeira', tip: 'Toque num pilar de madeira! 🪵', hit: { x: 78, y: 62, w: 32, h: OG - 62 }, lines: ['O portal é todo de madeira! 🪵', 'Parece uma casinha em cima da estrada! 🏠'], sound: 'creak', fx: 'leaves', colors: ['#b8743f', '#9a5a30'] },
    { key: 'flores', emoji: '🌼', label: 'As floreiras', tip: 'Toque nas flores ao lado do portal! 🌼', hit: { x: 60, y: OG - 16, w: 16, h: 16 }, lines: ['Flores pra receber quem chega! 🌼'], sound: 'rustle', fx: 'petals' },
    { key: 'placa', emoji: '🗺️', label: 'A placa da estrada', tip: 'Tem uma placa verde na estrada! 🗺️', hit: { x: 260, y: OG - 36, w: 38, h: 36 }, lines: ['Itamarati de Minas, na Zona da Mata! 🗺️'], sound: 'pop', fx: 'twinkle' },
  ],
  linesDay: ['Oi! 👋', 'Sinta-se em casa! 🤗', 'Chegou visita! 🚗', 'Que portal bonito! 🪵'],
  linesNight: ['Boa noite! 🌙', 'Volte sempre! 💙'],
  firstTip: 'Toque no nome da cidade, nas janelinhas e no carro! 👆',
  dragText: '👈 Arraste para ver o portal todo 👉',
});

/* ================= Rua Coberta ================= */

const CG = 84;

function CobertaArt({ t, night, since }: ArtProps) {
  const steel = '#6d7a80';
  const out: ReactNode[] = [];
  // Casinhas do fundo
  const fronts = ['#f2d48a', '#bfe0f5', '#e8a0a0', '#f7f4ea', '#bfe0c9', '#d9c6f0'];
  for (let i = 0; i < 6; i++) {
    const x = 10 + i * 52;
    out.push(b(x, CG - 40, 48, 40, fronts[i]), r(x + 8, CG - 30, 8, 10, night ? '#ffd76a' : '#4f6d7a'), r(x + 30, CG - 30, 8, 10, night ? '#ffd76a' : '#4f6d7a'), r(x + 20, CG - 16, 8, 16, shade(fronts[i], -0.35)));
  }
  // Cobertura em arco
  for (let i = 0; i < 8; i++) out.push(r(FULL.x + 200 + i * 6, 8 - i * 0.8 + 8, FULL.w - 400 - i * 12, 1.6, i % 2 ? '#e8f1f4' : '#cfe0e6'));
  out.push(r(FULL.x + 200, 16, FULL.w - 400, 2, steel));
  for (const px of [6, 86, 166, 246, 314]) out.push(b(px, 18, 3, CG - 18, steel));
  // Varal de luzinhas
  const on = night || since('luzes') < 6;
  for (let i = 0; i < 40; i++) {
    const x = i * 8 - 1;
    const y = 22 + Math.sin(i * 0.8) * 1.5;
    out.push(r(x, y, 1.4, 1.4, on ? ['#fff2b0', '#ffd76a', '#ffffff'][i % 3] : '#e9eef2'));
    if (on && i % 2 === 0) out.push(<circle key={`lg${i}`} cx={x + 0.7} cy={y + 0.7} r={3} fill="#ffe9a8" opacity={0.25 + 0.15 * Math.sin(t * 4 + i)} />);
  }
  // Bandeirinhas
  const wind = since('bandeirinhas') < 3 ? 3 : 1;
  for (let i = 0; i < 52; i++) {
    const x = i * 6;
    const sway = Math.sin(t * 2.6 * wind + i) * wind;
    out.push(<path key={`bd${i}`} d={`M${x - 2} 27 H${x + 2} L${x + sway} 31 Z`} fill={['#d64545', '#f2b705', '#3aa655', '#2f5fb3', '#ec6a8c'][i % 5]} />);
  }
  // Banda no canto (tambor e violão)
  const play = since('banda') < 5;
  out.push(<Character key="m1" x={36} y={CG} config={BAND1} frame={play && Math.sin(t * 8) > 0 ? 1 : 0} />, <Character key="m2" x={54} y={CG} config={BAND2} frame={play && Math.sin(t * 8 + 1) > 0 ? 1 : 0} />);
  out.push(b(28, CG - 8, 8, 8, '#d64545'), r(28, CG - 8, 8, 1, '#fdf6e3'), r(56, CG - 11, 6, 4, '#c58b4a'), r(60, CG - 13, 7, 0.8, '#6b4423'));
  // Barraca de pastel e caldo de cana
  out.push(b(236, CG - 22, 40, 10, '#f2b705'), r(236, CG - 12, 40, 12, '#a0703e'), r(238, CG - 26, 36, 4, '#d64545'));
  out.push(<PixelText key="ps" text="PASTEL" x={244} y={CG - 20} fill="#8a3b2a" />);
  if (since('barraca') < 2) out.push(r(246, CG - 16, 6, 3, '#f2c27a'), r(256, CG - 16, 6, 3, '#f2c27a'));
  // Mesa dos amigos com dominó
  out.push(b(170, CG - 10, 26, 3, '#2f5fb3'), r(172, CG - 7, 2, 7, '#5c3a1c'), r(192, CG - 7, 2, 7, '#5c3a1c'));
  for (let i = 0; i < 5; i++) out.push(r(174 + i * 4, CG - 12 - (since('mesa') < 1 ? (i % 2) : 0), 2, 1.4, '#fdf6e3'));
  // Amarelinha no chão
  const hop = since('amarelinha') < 3 ? Math.floor(since('amarelinha') * 3) : -1;
  const squares: [number, number][] = [[100, 96], [100, 90], [96, 84], [104, 84], [100, 78]];
  squares.forEach(([x, y], i) => out.push(<rect key={`am${i}`} x={x} y={y} width={i === 2 || i === 3 ? 4 : 8} height={5} fill={hop === i ? '#f2b705' : 'none'} stroke="#ffffff" strokeWidth={0.6} opacity={0.9} />));
  return <g>{out}</g>;
}
const BAND1 = randomLook();
const BAND2 = randomLook();

export const RuaCobertaScene = makeTownScene({
  ground: CG,
  focus: 160,
  seed: 405,
  floor: 'plaza',
  blocks: 0,
  Art: CobertaArt,
  walkers: 4,
  props: [
    { key: 'luzes', emoji: '✨', label: 'As luzinhas', tip: 'Toque no varal de luzinhas! ✨', hit: { x: 70, y: 19, w: 180, h: 6 }, lines: ['Acendeu as luzinhas! ✨'], sound: 'zap', fx: 'twinkle', at: { x: 160, y: 22 } },
    { key: 'bandeirinhas', emoji: '🎉', label: 'As bandeirinhas', tip: 'Toque nas bandeirinhas! 🎉', hit: { x: 70, y: 26, w: 180, h: 6 }, lines: ['Bandeirinhas coloridas! 🎉', 'Hoje tem festa! 🥳'], sound: 'rustle', fx: 'confetti', at: { x: 160, y: 30 } },
    { key: 'banda', emoji: '🎶', label: 'A banda', tip: 'Tem uma banda no canto! 🎶', hit: { x: 24, y: CG - 18, w: 42, h: 18 }, lines: ['Tem música na Rua Coberta! 🎶', 'Bora dançar! 💃'], sound: 'musica', fx: 'notes', at: { x: 45, y: CG - 18 }, cool: 5 },
    { key: 'amarelinha', emoji: '🦘', label: 'A amarelinha', tip: 'Tem uma amarelinha no chão! 🦘', hit: { x: 92, y: 76, w: 24, h: 26 }, lines: ['Vamos pular amarelinha? 1, 2, 3! 🦘'], sound: 'pop', cool: 3 },
    { key: 'barraca', emoji: '🥟', label: 'A barraca de pastel', tip: 'Que cheirinho de pastel! 🥟', hit: { x: 234, y: CG - 28, w: 44, h: 28 }, lines: ['Pastel e caldo de cana! 🥟', 'Hum, que delícia! 😋'], sound: 'pop', fx: 'smoke', at: { x: 256, y: CG - 26 }, cool: 2 },
    { key: 'mesa', emoji: '🤝', label: 'A mesa dos amigos', tip: 'Os amigos estão jogando dominó! 🤝', hit: { x: 168, y: CG - 14, w: 30, h: 14 }, lines: ['Encontro dos amigos! 🤝', 'Quem ganhou o dominó? 🁡'], sound: 'tictac' },
  ],
  linesDay: ['Oi! 👋', 'Vamos brincar? 🦘', 'Que festa boa! 🎉', 'Encontrei meus amigos! 🤝', 'Quer pastel? 🥟'],
  linesNight: ['Boa noite! 🌙', 'As luzinhas são lindas! ✨', 'Que noite animada! 🎶'],
  firstTip: 'Toque nas luzinhas, na banda e na amarelinha! 👆',
  dragText: '👈 Arraste para ver a rua toda 👉',
});
