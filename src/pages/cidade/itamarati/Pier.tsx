import { memo, type ReactNode } from 'react';
import { randomLook } from '../../../components/CityWorld';
import type { DayTime } from '../../../components/Scene';
import { Character } from '../../../components/World';
import { auto, b, Flyer, Lamp, r } from '../sceneArt';
import { FULL, INK, PixelText } from '../sceneKit';
import { makeTownScene, type ArtProps } from '../TownScene';
import { Canopy, crown, forest, forestPath } from './common';

/*
 * Píer da Represa da Usina Maurício: o deck de madeira com a placa de troncos pendurada, os
 * guarda-sóis brancos e as mesas, o pescador e o lampião. Na represa, a ilhota de areia com a
 * primavera cor-de-rosa, o caiaque amarelo, o jet ski passando, quem voa de flyboard nos jatos
 * d'água e a garça na estaca. Do outro lado, a mata, a barragem com as comportas (a névoa sobe
 * de trás) e o camping na beira. A água muda de cor com a hora do dia.
 */

const DG = 88;
const LAKE_TOP = 50;
const WATER: Record<DayTime, { top: string; main: string; deep: string; sun: string }> = {
  day: { top: '#6cbfb8', main: '#3f9fa6', deep: '#2f8796', sun: '#fff3b0' },
  dusk: { top: '#d79a9a', main: '#6f7fa2', deep: '#55688c', sun: '#f6a85a' },
  night: { top: '#2a4660', main: '#1d3a52', deep: '#162f44', sun: '#f4f1de' },
};
/** A barragem fica entre dois morros, do lado esquerdo. */
const DAM = { x0: 10, x1: 62, top: 38 };
const shoreTop = (x: number) => 32 + 4 * Math.sin(x / 29) + 2 * Math.sin(x / 11) - 9 * (Math.exp(-(((x - 2) / 16) ** 2)) + Math.exp(-(((x - 70) / 16) ** 2)));
const inDam = (x: number) => x > DAM.x0 - 2 && x < DAM.x1 + 2;
const SHORE = forest(4031, -170, 490, shoreTop, LAKE_TOP + 1, inDam);
const SHORE_BODY = forestPath(-170, 490, (x) => (inDam(x) ? DAM.top : shoreTop(x)), LAKE_TOP + 1);
const ISLAND = { x: 96, y: LAKE_TOP + 9 };
const ISLAND_TREES = [...crown(4033, ISLAND.x - 5, ISLAND.y - 9, 9, 4, 9, 3), ...crown(4034, ISLAND.x + 8, ISLAND.y - 7, 6, 3, 6)];

/** A margem de lá: mata, barragem (com as comportas e a casa de controle), névoa e o camping. */
const FarShore = memo(function FarShore({ night }: { night: boolean }) {
  const out: ReactNode[] = [];
  out.push(<Canopy key="shore" leaves={SHORE} night={night} path={SHORE_BODY} />);
  // Barragem de concreto: muro, pilares, comportas e as casinhas dos guinchos
  out.push(b(DAM.x0, DAM.top, DAM.x1 - DAM.x0, LAKE_TOP - DAM.top, '#b9b6aa'), r(DAM.x0, DAM.top, DAM.x1 - DAM.x0, 1, '#d8d4c6'));
  for (let x = DAM.x0 + 4; x < DAM.x1 - 4; x += 10) {
    out.push(r(x + 4, DAM.top + 2, 6, LAKE_TOP - DAM.top - 2, '#6d7a80'));
    for (let y = DAM.top + 4; y < LAKE_TOP; y += 3) out.push(r(x + 4, y, 6, 0.6, '#5a666c'));
  }
  for (let x = DAM.x0 + 1; x < DAM.x1; x += 10) out.push(b(x, DAM.top - 5, 3, 6, '#cfcbbd'), b(x - 1, DAM.top - 8, 5, 3, '#ece8dc'), r(x - 1.5, DAM.top - 9, 6, 1, '#a9523a'));
  out.push(r(DAM.x0, DAM.top - 1.4, DAM.x1 - DAM.x0, 0.6, '#8a8f88'));
  out.push(b(DAM.x0 - 9, DAM.top - 7, 8, 8, '#f2efe6'), r(DAM.x0 - 10, DAM.top - 8.5, 10, 1.5, '#a9523a'), r(DAM.x0 - 7, DAM.top - 4, 3, 3, night ? '#ffd76a' : '#4f6d7a'));
  // Camping na prainha da direita: barracas, carro, guarda-sol e a fogueira
  out.push(r(244, LAKE_TOP - 3, 80, 4, night ? '#7a6a4a' : '#d8c08a'), r(244, LAKE_TOP, 80, 1, night ? '#5a4e36' : '#bfa26a'));
  const tent = (x: number, c: string) => {
    for (let i = 0; i < 4; i++) out.push(r(x - i, LAKE_TOP - 4 - (3 - i), 1 + i * 2, 1, i === 3 ? INK : c));
    out.push(r(x - 3, LAKE_TOP - 4, 7, 1.4, c), r(x - 0.5, LAKE_TOP - 4, 1, 1.4, INK));
  };
  tent(256, '#f28a1e');
  tent(270, '#2f5fb3');
  tent(306, '#3aa655');
  out.push(r(282, LAKE_TOP - 6, 9, 3, '#d64545'), r(283, LAKE_TOP - 7, 6, 1.5, '#9cc9e0'), r(283, LAKE_TOP - 3, 2, 1, INK), r(288, LAKE_TOP - 3, 2, 1, INK));
  out.push(r(296.5, LAKE_TOP - 9, 0.6, 6, '#e9e4d6'), r(294, LAKE_TOP - 10, 6, 1.4, '#f2c230'));
  out.push(r(317, LAKE_TOP - 4, 2, 1, '#6b4423'), r(317.5, LAKE_TOP - 5, 1, 1, night ? '#ffb03a' : '#f28a1e'));
  if (night) out.push(<circle key="fg" cx={318} cy={LAKE_TOP - 5} r={8} fill="url(#ts-glow)" />);
  // A ilhota: areia, as árvores e a primavera cor-de-rosa, com um barquinho
  out.push(<ellipse key="is0" cx={ISLAND.x} cy={ISLAND.y} rx={21} ry={4} fill={night ? '#6a5c40' : '#d8c08a'} stroke={INK} strokeWidth={0.6} />);
  out.push(<ellipse key="is1" cx={ISLAND.x + 2} cy={ISLAND.y + 2.6} rx={19} ry={1.2} fill={night ? '#2a4660' : '#9fdad2'} opacity={0.7} />);
  out.push(r(ISLAND.x - 4, ISLAND.y - 9, 1.5, 7, '#5a3a22'), r(ISLAND.x + 8, ISLAND.y - 7, 1.5, 5, '#5a3a22'));
  out.push(<Canopy key="it" leaves={ISLAND_TREES} night={night} />);
  out.push(r(ISLAND.x + 16, ISLAND.y, 8, 1.4, '#8a5a2b'), r(ISLAND.x + 20, ISLAND.y + 1, 6, 1.4, '#c45f3a'));
  return <g>{out}</g>;
});

/** Guarda-sol branco com a mesa de madeira embaixo. */
function Umbrella({ x, ground }: { x: number; ground: number }) {
  const c = '#f7f4ea';
  return (
    <g>
      {r(x - 0.5, ground - 24, 1, 24, '#d8d0bc')}
      {r(x - 17, ground - 26, 34, 3, INK)}
      {r(x - 14, ground - 28.5, 28, 3, INK)}
      {r(x - 9, ground - 30.5, 18, 3, INK)}
      {r(x - 16, ground - 25, 32, 2, c)}
      {r(x - 13, ground - 27.5, 26, 2.5, c)}
      {r(x - 8, ground - 29.5, 16, 2, c)}
      {r(x - 1, ground - 31.5, 2, 2, '#d8d0bc')}
      {Array.from({ length: 8 }, (_, i) => r(x - 16 + i * 4, ground - 23, 2, 1, '#d8d0bc'))}
      {r(x - 13, ground - 27.5, 6, 2.5, '#ffffff')}
      {b(x - 8, ground - 9, 16, 1.5, '#8a5a2b')}
      {r(x - 7, ground - 7.5, 1, 7.5, '#6b4423')}
      {r(x + 6, ground - 7.5, 1, 7.5, '#6b4423')}
      {r(x - 15, ground - 6, 5, 1, '#8a5a2b')}
      {r(x - 15, ground - 5, 1, 5, '#6b4423')}
      {r(x + 10, ground - 6, 5, 1, '#8a5a2b')}
      {r(x + 14, ground - 5, 1, 5, '#6b4423')}
      {r(x - 3, ground - 11, 2, 2, '#f2c230')}
      {r(x + 2, ground - 10.5, 1.4, 1.5, '#d64545')}
    </g>
  );
}

const FISHER = randomLook();

function PierArt({ t, time, night, since }: ArtProps) {
  const w = WATER[time];
  const out: ReactNode[] = [];
  // A represa: faixas de cor (mais clara perto da margem de lá), reflexo da mata e brilhos
  out.push(r(FULL.x, LAKE_TOP, FULL.w, DG - LAKE_TOP, w.main), r(FULL.x, LAKE_TOP, FULL.w, 7, w.top), r(FULL.x, 74, FULL.w, DG - 74, w.deep));
  for (let x = -170; x < 490; x += 4) out.push(r(x, LAKE_TOP + 7, 2, 1, w.top), r(x + 2, 74 - 1, 2, 1, w.deep));
  out.push(r(FULL.x, LAKE_TOP + 1, FULL.w, 3, night ? '#0f2a20' : '#2f6b4a', 0.35));
  // O vão da barragem (morro mais escuro por trás) e a névoa da água que cai do outro lado
  out.push(<path key="gap" d={`M${DAM.x0 - 6} ${LAKE_TOP} L${DAM.x0 - 2} ${DAM.top - 4} L${DAM.x1 + 2} ${DAM.top - 4} L${DAM.x1 + 6} ${LAKE_TOP} Z`} fill={night ? '#0c2a1c' : '#1a5a35'} />);
  for (let i = 0; i < 7; i++) {
    const k = (t * 0.25 + i / 7) % 1;
    out.push(<rect key={`ms${i}`} x={(DAM.x0 + 2 + ((i * 13) % 44) - k * 3).toFixed(1)} y={(DAM.top - 1 - k * 14).toFixed(1)} width={10 + (i % 3) * 4} height={3} fill="#ffffff" opacity={((1 - k) * 0.55).toFixed(2)} />);
  }
  out.push(<FarShore key="fs" night={night} />);
  for (let i = 0; i < 30; i++) {
    const y = LAKE_TOP + 9 + (i % 9) * 3.6;
    out.push(<rect key={`sh${i}`} x={(((i * 41 + t * (3 + (i % 3))) % 400) - 40).toFixed(1)} y={y} width={5 + (i % 3) * 3} height={0.8} fill="#e6fbff" opacity={0.5} />);
  }
  // Reflexo do sol (ou da lua), tremendo
  for (let k = 0; k < 9; k++) {
    const wd = Math.max(2, 12 - k * 1.1 + Math.sin(t * 3 + k * 1.7) * 2);
    out.push(<rect key={`sr${k}`} x={(262 - wd / 2).toFixed(1)} y={LAKE_TOP + 3 + k * 3.4} width={wd.toFixed(1)} height={1} fill={w.sun} opacity={0.75 - k * 0.06} />);
  }
  // Caiaque amarelo (rema mais depressa quando tocado)
  const row = since('canoa') < 4;
  const kx = ((t * (row ? 20 : 6) + 40) % 420) - 50;
  const pad = Math.sin(t * (row ? 9 : 3.5));
  out.push(
    <g key="kay" transform={`translate(${kx.toFixed(1)} ${LAKE_TOP + 14})`}>
      {r(-14, 2, 6, 0.6, '#e6fbff')}
      {r(-9, 0, 18, 2.4, INK)}
      {r(-8, 0.2, 16, 1.8, '#f2c200')}
      {r(-1.5, -5, 3, 5, '#d64545')}
      {r(-1.5, -7.5, 3, 2.5, '#e0ac69')}
      {r(-1.5, -8.2, 3, 1, '#2f3b42')}
      <line x1={-6} y1={pad > 0 ? -1 : -6} x2={6} y2={pad > 0 ? -6 : -1} stroke="#3c4a52" strokeWidth={0.8} />
    </g>,
  );
  // Jet ski passando (da direita para a esquerda, com a esteira de espuma)
  const js = Math.min(since('jetski'), auto(t, 24, 14));
  if (js < 6) {
    const jx = 380 - (js / 6) * 460;
    out.push(
      <g key="js" transform={`translate(${jx.toFixed(1)} ${LAKE_TOP + 25})`}>
        {Array.from({ length: 6 }, (_, i) => r(8 + i * 5, 1 - (i % 2), 4 - i * 0.4, 1, '#ffffff'))}
        {r(-7, -1, 14, 3, INK)}
        {r(-6, -0.6, 12, 2.2, '#d64545')}
        {r(-6, -1.6, 4, 1, '#f7f4ea')}
        {r(-1, -6, 3, 5, '#2f5fb3')}
        {r(-1, -8.5, 3, 2.5, '#e0ac69')}
        {r(-3, -5, 2, 1, '#e0ac69')}
      </g>,
    );
  }
  // Flyboard: o jet ski parado empurra a água pela mangueira e quem está na prancha sobe nos jatos
  const fb = Math.min(since('flyboard'), auto(t, 40, 30));
  const flyOn = fb < 7;
  const fh = flyOn ? 6 + 13 * Math.sin(Math.min(1, fb / 1.2) * (Math.PI / 2)) * (fb > 6 ? 7 - fb : 1) + Math.sin(t * 4) * 1.2 : 0;
  const fy = LAKE_TOP + 24;
  out.push(r(256, fy - 1, 14, 3, INK), r(257, fy - 0.6, 12, 2.2, '#f7f4ea'), r(257, fy - 0.6, 4, 2.2, '#2f9a4a'));
  out.push(<path key="hose" d={`M257 ${fy} Q250 ${fy + 2} 248 ${fy - fh}`} fill="none" stroke="#f2c200" strokeWidth={0.8} />);
  if (flyOn) {
    for (const dx of [-2, 2]) for (let k = 0; k < fh; k += 2) out.push(r(248 + dx - 0.8 + Math.sin(t * 20 + k) * 0.4, fy - k - 1, 1.6, 2, k % 4 ? '#ffffff' : '#d6f6fa'));
    for (let k = 0; k < 5; k++) out.push(r(242 + k * 3, fy - 1 + Math.sin(t * 9 + k), 2, 1, '#ffffff'));
  }
  out.push(
    <g key="fr" transform={`translate(248 ${(fy - fh).toFixed(1)}) rotate(${flyOn ? (Math.sin(t * 2.4) * 8).toFixed(1) : 0})`}>
      {r(-4, -1, 8, 1.4, '#2f3b42')}
      {r(-1.5, -6, 3, 5, '#f28a1e')}
      {r(-1.5, -8.5, 3, 2.5, '#e0ac69')}
      {r(-1.5, -9.2, 3, 1, '#3a2414')}
      {r(-3.5, -6, 2, 1, '#e0ac69')}
      {r(1.5, -6, 2, 1, '#e0ac69')}
    </g>,
  );
  // A garça na estaca (voa quando tocada)
  out.push(b(221, LAKE_TOP + 12, 2, DG - LAKE_TOP - 14, '#5c3a1c'));
  const gf = since('garca');
  const gx = 222 + (gf < 3 ? gf * 36 : 0);
  const gy = LAKE_TOP + 12 - (gf < 3 ? Math.sin((gf / 3) * Math.PI) * 22 : 0);
  out.push(
    <g key="gar" transform={`translate(${gx.toFixed(1)} ${gy.toFixed(1)})`}>
      {r(-3, -7, 7, 4, INK)}
      {r(-2.5, -6.5, 6, 3, '#ffffff')}
      {r(2.5, -13, 1.5, 7, '#ffffff')}
      {r(2.5, -14, 3, 2, '#ffffff')}
      {r(3.5, -13.6, 0.8, 0.8, INK)}
      {r(5.5, -13.4, 3.5, 0.8, '#f2b705')}
      {r(-4, -6, 2, 1, '#e9e4d6')}
      {gf < 3 ? r(-6, Math.sin(t * 20) > 0 ? -11 : -5, 11, 1.4, '#f4f4f4') : r(0, -3, 1, 3, '#e8a33a')}
    </g>,
  );
  // Borda do deck e as estacas na água
  out.push(r(FULL.x, DG - 2, FULL.w, 2, '#5c3a1c'), r(FULL.x, DG - 2, FULL.w, 0.6, '#8a5a2b'));
  for (let i = 0; i < 20; i++) out.push(r(i * 20 - 30, DG - 6, 2, 5, '#4a2e16'));
  // Guarda-sóis, o pescador e o balde
  out.push(<Umbrella key="u1" x={36} ground={DG} />, <Umbrella key="u2" x={294} ground={DG} />);
  const bite = since('pescador') < 2;
  out.push(b(84, DG - 5, 5, 5, '#2f5fb3'), r(84, DG - 5, 5, 1, '#5f8fd3'));
  out.push(<Character key="pesc" x={96} y={DG} config={FISHER} frame={0} />);
  const tip = { x: 120, y: DG - 30 + (bite ? 4 : 0) };
  out.push(<path key="vara" d={`M100 ${DG - 8} Q${bite ? 114 : 110} ${DG - 24} ${tip.x} ${tip.y}`} fill="none" stroke="#6b4423" strokeWidth={0.9} />);
  out.push(<line key="lin" x1={tip.x} y1={tip.y} x2={123} y2={72} stroke="#e9e1d3" strokeWidth={0.4} />);
  out.push(<circle key="boia" cx={123} cy={72 + (bite ? Math.sin(t * 20) : Math.sin(t * 2) * 0.4)} r={1.2} fill="#d64545" stroke={INK} strokeWidth={0.3} />);
  // A placa de troncos com a tábua pendurada (balança com o vento)
  const ps = since('placa');
  const swing = Math.sin(t * 1.3) * 1.5 + (ps < 2 ? Math.sin(ps * 10) * 7 * (1 - ps / 2) : 0);
  out.push(b(126, 44, 3, DG - 44, '#6b4423'), b(193, 44, 3, DG - 44, '#6b4423'), r(127, 46, 1, DG - 46, '#8a5a2b'), r(194, 46, 1, DG - 46, '#8a5a2b'));
  out.push(b(119, 41, 84, 3, '#5c3a1c'), r(119, 41, 84, 1, '#7a4a25'), r(117, 41.5, 2, 2, '#8a5a2b'), r(203, 41.5, 2, 2, '#8a5a2b'));
  out.push(
    <g key="pl" transform={`rotate(${swing.toFixed(2)} 162 44)`}>
      <line x1={138} y1={44} x2={138} y2={50} stroke="#3c4a52" strokeWidth={0.6} />
      <line x1={186} y1={44} x2={186} y2={50} stroke="#3c4a52" strokeWidth={0.6} />
      {b(132, 50, 60, 10, '#a0703e')}
      {r(132, 53, 60, 0.5, '#8a5a2b')}
      {r(132, 56.5, 60, 0.5, '#8a5a2b')}
      <PixelText text="PIER DA REPRESA" x={134.5} y={52.5} fill="#3a2414" />
    </g>,
  );
  // Boia salva-vidas no poste da placa
  out.push(<circle key="bo0" cx={194.5} cy={66} r={4} fill="none" stroke={INK} strokeWidth={3.6} />, <circle key="bo1" cx={194.5} cy={66} r={4} fill="none" stroke="#f28a1e" strokeWidth={2.4} />);
  for (const a of [45, 135, 225, 315]) out.push(r(194.5 + Math.cos((a * Math.PI) / 180) * 4 - 1, 66 + Math.sin((a * Math.PI) / 180) * 4 - 1, 2, 2, '#ffffff'));
  out.push(<Lamp key="lamp" x={212} ground={DG} on={night || since('lampiao') < 5} />);
  // Passarinhos sobre a represa
  for (let i = 0; i < 2; i++) out.push(<Flyer key={`fl${i}`} x={((t * (8 + i * 4) + i * 160) % 420) - 50} y={18 + i * 5 + Math.sin(t * 0.8 + i) * 2} t={t + i} c={night ? '#9aa6b0' : '#2f3b42'} />);
  return <g>{out}</g>;
}

/** Corrimão de corda na frente do píer. */
function PierFront() {
  const out: ReactNode[] = [];
  for (let x = -40; x < 380; x += 18) {
    out.push(b(x, 98, 3, 16, '#8a5a2b'), r(x, 98, 3, 1, '#b07a44'));
    out.push(<path key={`rp${x}`} d={`M${x + 3} 99.5 Q${x + 10.5} 104 ${x + 18} 99.5`} fill="none" stroke="#d8c08a" strokeWidth={1.2} />);
  }
  return <g>{out}</g>;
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
    { key: 'canoa', emoji: '🛶', label: 'O caiaque amarelo', tip: 'Olha o caiaque passando! 🛶', hit: { x: 0, y: 57, w: 320, h: 10 }, lines: ['Rema, rema! 🛶', 'Lá vai o caiaque! 🛶'], sound: 'splash', cool: 2 },
    { key: 'jetski', emoji: '🚤', label: 'O jet ski', tip: 'Toque na água lá no meio: vem um jet ski! 🚤', hit: { x: 0, y: 69, w: 320, h: 9 }, lines: ['Vrummm! Lá vai o jet ski! 🚤', 'Olha a espuma que ele deixa! 🌊'], sound: 'whir', fx: 'splash', at: { x: 160, y: 75 }, cool: 6 },
    { key: 'represa', emoji: '🌊', label: 'A represa', tip: 'Toque na água da represa! 🌊', hit: { x: 0, y: 52, w: 60, h: 30 }, lines: ['Que represa grandona! 🌊', 'Água calminha... 💧'], sound: 'splash', fx: 'splash', at: { x: 30, y: 70 } },
    { key: 'ilha', emoji: '🏝️', label: 'A ilhota', tip: 'Tem uma ilhazinha com flores cor-de-rosa! 🏝️', hit: { x: 74, y: 44, w: 46, h: 20 }, lines: ['Uma ilhota de areia! 🏝️', 'Que flores rosa lindas! 🌸'], sound: 'plim', fx: 'petals', colors: ['#e0559a', '#f28ab8', '#ffffff'], at: { x: 92, y: 48 } },
    { key: 'mata', emoji: '🌳', label: 'A mata do outro lado', tip: 'Olhe a mata do outro lado da represa! 🌳', hit: { x: 122, y: 26, w: 116, h: 18 }, lines: ['A natureza bem de pertinho! 🌳', 'Quanto passarinho! 🐦'], sound: 'chirp', echo: 'chirp', fx: 'leaves', at: { x: 180, y: 32 } },
    { key: 'barragem', emoji: '🏗️', label: 'A barragem', tip: 'Lá no fundo tem a barragem da usina! 🏗️', hit: { x: 0, y: 26, w: 66, h: 26 }, lines: ['A barragem segura a água da represa! 🏗️', 'Do outro lado a água cai e vira energia! ⚡'], sound: 'whir', fx: 'smoke', at: { x: 36, y: 32 } },
    { key: 'camping', emoji: '🏕️', label: 'O camping', tip: 'Tem barracas na prainha lá longe! 🏕️', hit: { x: 246, y: 38, w: 74, h: 12 }, lines: ['Tem gente acampando na beira da represa! 🏕️', 'Que lugar bom pra acampar!'], sound: 'pop', fx: 'twinkle', at: { x: 280, y: 42 } },
    { key: 'flyboard', emoji: '🌊', label: 'O flyboard', tip: 'Tem gente voando em cima da água! 🌊', hit: { x: 238, y: 50, w: 34, h: 28 }, lines: ['Voando nos jatos de água! 🌊', 'Uau, que alto! 🤩'], sound: 'splash', fx: 'splash', at: { x: 248, y: 74 }, cool: 7 },
    { key: 'garca', emoji: '🪶', label: 'A garça', tip: 'Tem uma garça na estaca! 🪶', hit: { x: 214, y: 46, w: 18, h: 18 }, lines: ['Uma garça branquinha! 🪶', 'Voou! 🪶'], sound: 'chirp', cool: 3.2 },
    { key: 'pescador', emoji: '🎣', label: 'O pescador', tip: 'Dê um oi pro pescador! 🎣', hit: { x: 82, y: 70, w: 40, h: 18 }, lines: ['Pegou um peixe! 🎣', 'Psiu, não assusta os peixes! 🤫'], sound: 'splash', fx: 'fish', at: { x: 123, y: 72 }, cool: 2 },
    { key: 'lampiao', emoji: '🏮', label: 'O lampião do píer', tip: 'Toque no lampião! 🏮', hit: { x: 206, y: 48, w: 12, h: 40 }, lines: ['O lampião do píer! 🏮', 'Acendeu! 💡'], sound: 'zap', fx: 'sparks', at: { x: 212, y: 52 } },
    { key: 'placa', emoji: '🪵', label: 'A placa de troncos', tip: 'Leia a placa pendurada no píer! 🪵', hit: { x: 130, y: 44, w: 64, h: 17 }, lines: ['Píer da Represa! 🪵', 'Bem-vindo ao píer! 👋'], sound: 'creak', fx: 'leaves', colors: ['#a0703e', '#8a5a2b'], at: { x: 162, y: 50 } },
  ],
  linesDay: ['Oi! 👋', 'Que vista bonita! 🌊', 'Vamos pescar? 🎣', 'Olha a garça! 🪶', 'Olha o flyboard! 🤩'],
  linesNight: ['Boa noite! 🌙', 'A lua brilha na água! 🌙'],
  firstTip: 'Toque na garça, no caiaque e no pescador! 👆',
  dragText: '👈 Arraste para ver a represa toda 👉',
  water: (_x, y) => y > LAKE_TOP + 3 && y < DG - 2,
});
