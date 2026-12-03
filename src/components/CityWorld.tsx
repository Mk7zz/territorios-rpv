import { memo, useCallback, useEffect, useMemo, useReducer, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent, type PointerEvent, type ReactNode, type RefObject } from 'react';
import { sfx } from '../lib/cidade';
import { CITIES, type CityConfig, type CityTheme } from '../lib/cidades';
import { fromAscii, outline, seeded, shade, toRuns, type Run } from '../lib/pixel';
import type { AvatarConfig } from '../lib/types';
import { CITY_BOUNDS as BOUNDS, CITY_H as H, CITY_W as W, geoFor, RIVER_HALF, type CityGeo, type Lake, type Place } from '../lib/world';
import { AVATAR_PALETTES, DEFAULT_AVATAR } from './Avatar';
import { Dialogue } from './Dialogue';
import { MasterSprite, type MasterFrame } from './Mestres';
import { PixelIcon } from './PixelIcon';
import { birdDown, birdUp, Pixels, treeRuns, TREE_H, TREE_W, type DayTime } from './Scene';
import { BridgeDeck } from './Landmarks';
import { Building, Character, makeTrees } from './World';

/*
 * Mapa da cidade em tela cheia. Diferente da base do aluno (World), aqui:
 * - quem chama a atenção é o desenho: sem placas, e o nome do lugar só aparece de perto (ou ao passar o mouse);
 * - o mundo cobre a tela inteira e uma câmera segue o personagem (ou é arrastada com o dedo);
 * - o cenário tem vida própria com movimentos aleatórios (moradores, borboletas, vagalumes,
 *   nuvens, passarinhos, brilhos no rio, folhas caindo), para nada parecer repetido;
 * - quase tudo responde ao toque (árvores, rio, moradores, borboletas, a pomba).
 */

const SPEED = 72;

/** Represa da Usina Maurício (Itamarati): o rio desce dela. */
const inLake = (lake: Lake | undefined, x: number, y: number, pad = 0) => !!lake && ((x - lake.cx) / (lake.rx + pad)) ** 2 + ((y - lake.cy) / (lake.ry + pad)) ** 2 < 1;

/** Água que não dá para atravessar a pé (a faixa da ponte fica livre). */
const inWater = (geo: CityGeo, x: number, y: number) =>
  (y >= geo.riverTop && !(y >= geo.bridge.y0 && y <= geo.bridge.y1) && Math.abs(x - geo.riverX(y)) < RIVER_HALF + 2) || inLake(geo.lake, x, y, 1);

/** Cores do chão da estrada de cada cidade. */
const PAVING = {
  terra: { edge: '#c9b27a', fill: '#e3cf9a', dots: ['#cdb983', '#f0e2b8'] },
  pedra: { edge: '#6f6a5e', fill: '#a9a294', dots: ['#c6bfae', '#8a8476'] },
  barro: { edge: '#9a5f3a', fill: '#c98a5a', dots: ['#b07040', '#e0a878'] },
} as const;

/** Altura da serra numa coluna (o mesmo cálculo de ridgePath). */
const ridgeY = (base: number, peaks: [number, number][], x: number) => Math.round(Math.min(base, ...peaks.map(([px, py]) => py + Math.abs(x - px) * 0.8)));
const FAR_PEAKS: [number, number][] = [[-60, 14], [30, 8], [118, 3], [205, 12], [290, 5], [370, 12], [450, 6]];
const NEAR_PEAKS: [number, number][] = [[-30, 24], [80, 20], [170, 16], [262, 22], [350, 20], [430, 18]];
/** Serra dos Barbosas (Leopoldina): o morro mais alto, com a casinha e a bandeira da Folia lá em cima. */
const BARBOSAS: [number, number] = [318, 15];
/** Morro de onde desce a Cachoeira Poeira d'Água (Itamarati). */
const FALLS: [number, number] = [70, 12];
const nearPeaks = (theme: CityTheme): [number, number][] => (theme.skyline === 'catedral' ? [...NEAR_PEAKS, BARBOSAS] : theme.skyline === 'cachoeira' ? [...NEAR_PEAKS, FALLS] : NEAR_PEAKS);

/** Árvore do mapa (a mesma de Scene.tsx) recolorida como ipê florido. */
const TREE = ['...g...', '..gfg..', '.gflfg.', '.gfffg.', 'gflfffg', 'gffflfg', '.ggfgg.', '...b...', '...b...'];
const ipeCache = new Map<string, Run[]>();
function ipeRuns(c: string) {
  let r = ipeCache.get(c);
  if (!r) ipeCache.set(c, (r = toRuns(outline(fromAscii(TREE, { g: shade(c, -0.32), f: c, l: shade(c, 0.4), b: '#6b4423' }), shade(c, -0.6)))));
  return r;
}

/** Passarinhos que moram no mapa: assum-pretos (Leopoldina) e garças (Itamarati). */
interface Percher {
  id: number;
  x: number;
  y: number;
  mode: 'perch' | 'fly';
  t0: number;
  sx: number;
  sy: number;
  tx: number;
  ty: number;
  face: number;
  peck: number;
  sing: number;
}
const TREE_SCALE = 1.6;
const PARALLAX = 0.4;

type Vec = { x: number; y: number };

const rnd = (a: number, b: number) => a + Math.random() * (b - a);
const pick = <T,>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)];
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

/** Caminho até o destino, passando pela ponte quando ele fica do outro lado do rio. */
function route(geo: CityGeo, from: Vec, to: Vec): Vec[] {
  const side = (p: Vec) => p.x < geo.riverX(p.y);
  if (side(from) === side(to)) return [to];
  const by = (geo.bridge.y0 + geo.bridge.y1) / 2;
  const bx = geo.bridge.x;
  const dir = side(from) ? 1 : -1;
  return [{ x: bx - dir * 18, y: by }, { x: bx + dir * 18, y: by }, to];
}

export function randomLook(): AvatarConfig {
  return {
    ...DEFAULT_AVATAR,
    skin: pick(AVATAR_PALETTES.skin),
    hair: pick(['short', 'long', 'curly', 'bun', 'afro', 'none'] as const),
    hairColor: pick(AVATAR_PALETTES.hairColor.slice(0, 6)),
    shirt: pick(AVATAR_PALETTES.shirt),
    pants: pick(AVATAR_PALETTES.pants),
    eyes: pick(['round', 'happy'] as const),
    mouth: pick(['smile', 'grin'] as const),
    accessory: pick(['none', 'none', 'none', 'cap', 'glasses'] as const),
    outfit: pick(['tee', 'hoodie', 'jacket'] as const),
  };
}

/** Onde o Mestre do Saber fica parado, à esquerda da porta de casa. */
const masterSpot = (p: Place) => (p.variant === 'hiphop' ? -15 : -13);

/* ---- Cenário fixo (gerado uma vez) ---- */

interface Sway {
  x: number;
  y: number;
  dur: number;
  delay: number;
  c: string;
}

function makeScenery(places: Place[], theme: CityTheme, geo: CityGeo) {
  const rand = seeded(77);
  const { road, riverX, plaza, lake } = geo;
  const trees = makeTrees(places, 4321, { w: W, h: H, path: { y: road(0), h: geo.roadH }, road, riverX, spawn: geo.spawn, plaza, npcSpots: [], trees: theme.trees, rowStep: 22 })
    // A copa (uns 18 de altura e 14 de largura) não pode cobrir a estrada, nem onde ela sobe ou desce.
    .filter((t) => !inLake(lake, t.x, t.y, 8) && [-7, 0, 7].every((d) => t.y < road(t.x + d) - 1 || t.y - 18 > road(t.x + d) + geo.roadH + 1))
    .map((t) => ({ ...t, dur: 3.2 + rand() * 3.5, delay: -rand() * 7, ipe: theme.ipe && rand() < 0.3 ? theme.ipe : undefined }));
  const free = (x: number, y: number) =>
    y > 50 &&
    !inLake(lake, x, y, 4) &&
    (y < geo.riverTop - 2 || Math.abs(x - riverX(y)) > RIVER_HALF + 3) &&
    Math.abs(y - (road(x) + 4)) > 7 &&
    Math.hypot((x - plaza.x) / 28, (y - plaza.y) / 15) > 1 &&
    !trees.some((t) => Math.abs(t.x - x) < 6 && Math.abs(t.y - y) < 5) &&
    !places.some((p) => Math.abs(x - p.x) < (p.kind === 'church' ? 30 : p.kind === 'hotel' || p.kind === 'museum' || p.kind === 'station' ? 36 : 28) && y > p.y - (p.kind === 'hotel' ? 56 : 44) && y < p.y + (p.kind === 'church' || p.kind === 'hotel' ? 12 : p.kind === 'museum' ? 17 : 4)) &&
    !places.some((p) => Math.abs(x - p.x) < 6 && y > Math.min(p.y, road(p.x)) && y < Math.max(p.y, road(p.x)));
  const scatter = (n: number, make: (x: number, y: number) => Sway) => {
    const out: Sway[] = [];
    for (let i = 0; i < n * 6 && out.length < n; i++) {
      const x = Math.round(rand() * W);
      const y = 52 + Math.round(rand() * (H - 54));
      if (free(x, y)) out.push(make(x, y));
    }
    return out;
  };
  const tufts = scatter(120, (x, y) => ({ x, y, dur: 1.8 + rand() * 2.6, delay: -rand() * 4, c: rand() > 0.5 ? '#4f8f2c' : '#6fae3c' }));
  const flowers = scatter(70, (x, y) => ({ x, y, dur: 2.2 + rand() * 2.4, delay: -rand() * 4, c: ['#f2b705', '#ffffff', '#ec6a8c', '#b48ae0', '#ff8a5c'][Math.floor(rand() * 5)] }));
  const pebbles = Array.from({ length: 90 }, () => {
    const x = 10 + Math.round(rand() * (W - 20));
    return { x, y: road(x) + 1 + Math.round(rand() * (geo.roadH - 2)) };
  }).filter((p) => Math.abs(p.x - geo.bridge.x) > 16);
  const lamps = [64, 126, 236, 280, 330, 380]
    .filter((x) => !places.some((p) => (p.kind === 'mestre' || p.kind === 'painel') && Math.abs(x - p.x) < 24) && Math.abs(x - geo.bridge.x) > 22 && !places.some((p) => Math.abs(x - p.x) < 7))
    .map((x) => ({ x, y: road(x) - 1, dur: 2 + rand() * 3 }));
  const benches = [
    { x: plaza.x - 28, y: plaza.y + 17 },
    { x: plaza.x + 16, y: plaza.y + 17 },
  ];
  /** Itamarati: cerquinhas de madeira na beira da estrada de terra vermelha. */
  const fences =
    geo.paving === 'barro'
      ? [20, 52, 168, 214, 334, 366].map((x) => ({ x, y: road(x) + geo.roadH + 5 })).filter((f) => [0, 4, 8, 12].every((d) => free(f.x + d, f.y) || free(f.x + d, f.y + 1)))
      : [];
  const stars = Array.from({ length: 46 }, () => ({ x: Math.round(rand() * W), y: Math.round(rand() * 34), dur: 1.4 + rand() * 3.5, delay: -rand() * 4 }));
  /** Onde os passarinhos da cidade pousam: no alto dos postes e nas copas; as garças, na beira da represa e do rio. */
  const perches =
    theme.bird === 'garca' && lake
      ? [...[-0.9, -0.5, 0.1, 0.6, 0.95].map((a) => ({ x: Math.round(lake.cx + Math.cos(a + Math.PI / 2) * (lake.rx + 3)), y: Math.round(lake.cy + Math.sin(a + Math.PI / 2) * (lake.ry + 3)) })), { x: riverX(180) - 10, y: 180 }, { x: riverX(200) + 10, y: 200 }]
      : [...lamps.map((l) => ({ x: l.x, y: l.y - 19 })), ...trees.filter((_, i) => i % 3 === 0).map((t) => ({ x: t.x, y: t.y - 16 }))];
  return { trees, tufts, flowers, pebbles, lamps, benches, fences, stars, perches };
}

type Scenery = ReturnType<typeof makeScenery>;

export const ridgePath = (base: number, peaks: [number, number][], x0: number, x1: number, bottom: number) => {
  let d = `M${x0} ${bottom}`;
  for (let x = x0; x < x1; x++) d += ` V${Math.round(Math.min(base, ...peaks.map(([px, py]) => py + Math.abs(x - px) * 0.8)))} H${x + 1}`;
  return `${d} V${bottom} Z`;
};

/** Céu e serras: ficam numa camada que se move mais devagar que o chão (profundidade). */
const Backdrop = memo(function Backdrop({ time, farRef, scenery, theme }: { time: DayTime; farRef: RefObject<SVGGElement | null>; scenery: Scenery; theme: CityTheme }) {
  const night = time === 'night';
  const sky = night ? ['#0b1730', '#24405a'] : time === 'dusk' ? ['#d9739a', '#ffcf8a'] : ['#6cc4ea', '#dff5f1'];
  const far = useMemo(() => ridgePath(42, FAR_PEAKS, -140, W + 20, 60), []);
  const near = useMemo(() => ridgePath(44, nearPeaks(theme), -140, W + 20, 60), [theme]);
  const farC = night ? '#26503f' : time === 'dusk' ? '#9c8fa8' : '#a9d67a';
  const nearC = night ? '#1a4431' : time === 'dusk' ? '#5f7a5a' : '#3aa655';
  return (
    <g>
      <defs>
        <linearGradient id="cw-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={sky[0]} />
          <stop offset="1" stopColor={sky[1]} />
        </linearGradient>
        <radialGradient id="cw-glow">
          <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.85" />
          <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect x={-10} y={-10} width={W + 20} height={70} fill="url(#cw-sky)" />
      {night &&
        scenery.stars.map((s, i) => (
          <rect key={i} className="cw-star" x={s.x} y={s.y} width={1} height={1} fill="#e2f6f5" style={{ animationDuration: `${s.dur}s`, animationDelay: `${s.delay}s` }} />
        ))}
      <g ref={farRef}>
        {night ? (
          <g>
            <rect x={40} y={8} width={8} height={8} fill="#f4f1de" />
            <rect x={39} y={9} width={10} height={6} fill="#f4f1de" />
            <rect x={43} y={10} width={2} height={2} fill="#dcd8c0" />
          </g>
        ) : (
          <g>
            <circle cx={44} cy={12} r={9} fill={time === 'dusk' ? '#ffd29a' : '#fff3b0'} opacity={0.35} />
            <rect x={40} y={8} width={8} height={8} fill={time === 'dusk' ? '#f6a85a' : '#ffe27a'} />
            <rect x={39} y={9} width={10} height={6} fill={time === 'dusk' ? '#f6a85a' : '#ffe27a'} />
          </g>
        )}
        <path d={far} fill={farC} />
        {theme.skyline === 'catedral' && <CathedralSkyline time={time} />}
        <path d={near} fill={nearC} />
        {theme.skyline === 'catedral' && <BarbosasTop time={time} />}
        {theme.skyline === 'cachoeira' && <FallsSkyline time={time} />}
      </g>
    </g>
  );
});

/** Leopoldina: a torre da Catedral aparecendo no alto da serra, vista de qualquer lugar do mapa. */
function CathedralSkyline({ time }: { time: DayTime }) {
  const night = time === 'night';
  const x = 248;
  const base = ridgeY(42, FAR_PEAKS, x) + 2;
  // Pedra cor de areia, agulha escura e a cúpula atrás (como na foto da Catedral).
  const wall = night ? '#5a6a7a' : time === 'dusk' ? '#c9b0a0' : '#cdbb94';
  const spire = night ? '#2f3a46' : time === 'dusk' ? '#6a5a66' : '#6f6358';
  const dome = night ? '#4a3a40' : time === 'dusk' ? '#a0584a' : '#b0583c';
  return (
    <g>
      <rect x={x + 3} y={base - 9} width={6} height={3} fill={wall} />
      <rect x={x + 4} y={base - 11} width={4} height={2} fill={dome} />
      <rect x={x + 5.5} y={base - 13} width={1} height={2} fill={wall} />
      <rect x={x - 9} y={base - 5} width={18} height={6} fill={wall} />
      <rect x={x - 10} y={base - 6} width={20} height={1} fill={night ? '#4a3a36' : '#9a4a34'} />
      <rect x={x - 3} y={base - 17} width={6} height={12} fill={wall} />
      <rect x={x - 2.5} y={base - 20} width={5} height={3} fill={spire} />
      <rect x={x - 1.5} y={base - 24} width={3} height={4} fill={spire} />
      <rect x={x - 0.5} y={base - 27} width={1} height={3} fill={spire} />
      <rect x={x - 0.5} y={base - 30} width={1} height={3} fill="#f2b705" />
      <rect x={x - 1.5} y={base - 29} width={3} height={1} fill="#f2b705" />
      <rect x={x - 1} y={base - 14} width={2} height={3} fill={night ? '#ffd76a' : '#2a3a44'} />
      {night && <circle cx={x} cy={base - 12} r={5} fill="#ffd76a" opacity={0.18} />}
    </g>
  );
}

/** Leopoldina: a casinha e a bandeira da Folia no alto da Serra dos Barbosas. */
function BarbosasTop({ time }: { time: DayTime }) {
  const night = time === 'night';
  const [x, y] = BARBOSAS;
  return (
    <g>
      <rect x={x - 4} y={y - 1} width={6} height={4} fill={night ? '#6a7680' : '#f4efe2'} />
      <rect x={x - 5} y={y - 2} width={8} height={1} fill={night ? '#4a3a36' : '#c0573e'} />
      <rect x={x - 3} y={y} width={1} height={1} fill={night ? '#ffd76a' : '#7fa8be'} />
      <rect x={x + 5} y={y - 9} width={1} height={12} fill="#6b4423" />
      <rect className="cw-sway" x={x + 6} y={y - 9} width={4} height={3} fill="#1f6fb3" style={{ animationDuration: '1.8s', '--a': '8deg' } as CSSProperties} />
      <rect x={x + 6} y={y - 6} width={1} height={2} fill="#d64545" />
      <rect x={x + 8} y={y - 6} width={1} height={2} fill="#f2b705" />
    </g>
  );
}

/** Copa redonda em pixel (linhas de 1 de altura), para as árvores desenhadas à mão no chão e na serra. */
function pixelBlob(key: string, cx: number, cy: number, r: number, fill: string) {
  const out: ReactNode[] = [];
  const n = Math.ceil(r);
  for (let j = -n; j < n; j++) {
    const m = j + 0.5;
    const hw = Math.round(Math.sqrt(Math.max(0, r * r - m * m)) * 2) / 2;
    if (hw > 0) out.push(<rect key={`${key}:${j}`} x={cx - hw} y={cy + j} width={hw * 2} height={1} fill={fill} />);
  }
  return out;
}

/**
 * Itamarati: a Cachoeira Poeira d'Água no alto da serra, como na foto: o paredão de granito que vai
 * abrindo morro abaixo, os véus de água escorrendo pela pedra, a mata fechada nas beiradas, a névoa
 * lá embaixo e o arco-íris que aparece e some.
 */
function FallsSkyline({ time }: { time: DayTime }) {
  const night = time === 'night';
  const dusk = time === 'dusk';
  const [x, top] = FALLS;
  const bottom = 44;
  const water = night ? '#6f9fb8' : '#e8f8fc';
  const rock = night ? '#3e5a52' : dusk ? '#8a7f86' : '#a3a397';
  const rockL = night ? '#4a6860' : dusk ? '#a0939a' : '#bdbcb0';
  const rockD = night ? '#304a42' : dusk ? '#6f6670' : '#85857a';
  const leaf = night ? ['#123a28', '#184a31', '#0c2e1f'] : dusk ? ['#4a6a48', '#5a7a52', '#3a5a3a'] : ['#2a7f45', '#4caf5a', '#1f6b3f'];
  // O paredão vai abrindo morro abaixo, sempre dentro da encosta.
  const rows = Array.from({ length: bottom - top - 4 }, (_, i) => {
    const y = top + 4 + i;
    return { y, hw: Math.round(Math.min(2.5 + i * 0.42, (y - top) * 1.1) * 2) / 2 };
  });
  // Copas da mata nas beiradas da pedra (uma de cada lado, a cada três linhas)
  const crowns = rows.filter((_, i) => i % 3 === 1).flatMap(({ y, hw }, i) => [
    { cx: x - hw - 1.5, cy: y + (i % 2), k: i % 3 },
    { cx: x + hw + 1.5, cy: y + 1 - (i % 2), k: (i + 1) % 3 },
  ]);
  const veils = [
    [-1, top + 5, -4, 1.6],
    [0.5, top + 5, 1, 1.3],
    [2, top + 10, 6, 1.2],
  ];
  return (
    <g>
      {crowns.map(({ cx, cy, k }, i) => (
        <g key={`c${i}`}>
          {pixelBlob(`co${i}`, cx, cy, 2.8, leaf[2])}
          {pixelBlob(`cf${i}`, cx, cy, 2.2, leaf[k === 1 ? 1 : 0])}
        </g>
      ))}
      {rows.map(({ y, hw }) => (
        <g key={y}>
          <rect x={x - hw} y={y} width={hw * 2} height={1} fill={rock} />
          <rect x={x - hw} y={y} width={Math.round(hw * 0.8) / 2} height={1} fill={rockL} />
          <rect x={x + hw * 0.55} y={y} width={Math.round(hw * 0.9) / 2} height={1} fill={rockD} />
        </g>
      ))}
      {veils.map(([a, y0, c, w], i) => (
        <g key={`v${i}`}>
          <polygon points={`${x + a - 0.9},${y0} ${x + a + 0.9},${y0} ${x + c + w + 1.1},${bottom} ${x + c - w - 1.1},${bottom}`} fill={rockD} opacity={0.6} />
          <polygon points={`${x + a - 0.4},${y0} ${x + a + 0.4},${y0} ${x + c + w},${bottom} ${x + c - w},${bottom}`} fill={water} opacity={0.92} />
          {[0, 0.45].map((t, j) => (
            <rect key={j} className="w-fall" x={x + a + (c - a) * t - 0.35} y={y0 + (bottom - y0) * t} width={0.7} height={5} fill="#ffffff" style={{ animationDelay: `${-(i * 0.4 + j * 0.6)}s`, animationDuration: '1.5s' }} />
          ))}
        </g>
      ))}
      {[-6, -2, 2, 6].map((d, i) => (
        <circle key={d} className="w-mist" cx={x + d} cy={bottom - 1} r={2.6} fill="#ffffff" opacity={0.5} style={{ animationDelay: `${-i * 0.6}s` }} />
      ))}
      {time === 'day' && (
        <g className="cw-rainbow" fill="none" strokeWidth={1}>
          {['#d64545', '#f2b705', '#3aa655', '#2f5fb3'].map((c, i) => (
            <path key={c} d={`M${x - 14 + i} ${bottom} A${14 - i} ${12 - i} 0 0 1 ${x + 14 - i} ${bottom}`} stroke={c} opacity={0.55} />
          ))}
        </g>
      )}
    </g>
  );
}

/** Itamarati: a ilhota no meio da represa, com a primavera florida de rosa e umas pedras na beira. */
function LakeIsland({ x, y }: { x: number; y: number }) {
  const dots = [
    [-2.5, -7],
    [0.5, -8.5],
    [2, -6],
    [-1, -5],
    [3, -8],
    [-3.5, -5.5],
    [1, -3.8],
  ];
  return (
    <g>
      <ellipse cx={x} cy={y + 0.5} rx={8} ry={3} fill="#0e8f8c" />
      <ellipse cx={x} cy={y} rx={7} ry={2.5} fill="#d9c48a" />
      <ellipse cx={x} cy={y - 0.4} rx={5.5} ry={1.8} fill="#5aa845" />
      <rect x={x + 3.5} y={y - 0.5} width={2} height={1.5} fill="#8d897e" />
      <rect x={x - 6} y={y} width={1.5} height={1} fill="#8d897e" />
      <rect x={x - 0.5} y={y - 4} width={1.2} height={4} fill="#6b4423" />
      {pixelBlob('io', x, y - 6.5, 4.6, '#7a2a52')}
      {pixelBlob('if', x, y - 6.5, 4, '#2f8a3a')}
      {pixelBlob('ih', x - 1, y - 7.5, 2, '#4caf50')}
      {dots.map(([dx, dy], i) => (
        <rect key={i} x={x + dx} y={y + dy} width={1} height={1} fill={i % 3 ? '#e0559a' : '#f58ab8'} />
      ))}
      <rect x={x - 9} y={y + 1.5} width={4} height={0.5} fill="#7fd8d4" />
      <rect x={x + 5} y={y + 2} width={5} height={0.5} fill="#7fd8d4" />
    </g>
  );
}

/** Itamarati: a barragem da represa, de concreto, com as comportas, as casinhas das máquinas e a água descendo para o rio. */
function Dam({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <rect x={x - 11} y={y - 3} width={22} height={6} fill="#1b2b33" />
      <rect x={x - 10} y={y - 2} width={20} height={4} fill="#c9c3b2" />
      <rect x={x - 10} y={y - 2} width={20} height={1} fill="#e2ddd0" />
      <rect x={x - 10} y={y + 1.5} width={20} height={0.5} fill="#a8a290" />
      {[-6.5, -1.5, 3.5].map((d) => (
        <g key={d}>
          <rect x={x + d - 0.5} y={y - 1} width={4} height={3} fill="#8a8476" />
          <rect x={x + d} y={y - 0.5} width={3} height={2.5} fill="#3a4a52" />
          <rect x={x + d} y={y + 1.2} width={3} height={0.8} fill="#e9fbff" opacity={0.8} />
        </g>
      ))}
      {/* As casinhas das máquinas das comportas, brancas de telhado vermelho */}
      {[x - 9, x + 6].map((hx) => (
        <g key={hx}>
          <rect x={hx - 0.5} y={y - 7} width={4} height={4.5} fill="#1b2b33" />
          <rect x={hx} y={y - 5.5} width={3} height={2.5} fill="#f4f1e6" />
          <rect x={hx - 0.5} y={y - 7} width={4} height={1.5} fill="#c0573e" />
          <rect x={hx + 1} y={y - 4.6} width={1} height={1} fill="#4f6d7a" />
        </g>
      ))}
      <rect x={x - 5} y={y - 3} width={11} height={0.5} fill="#5a5a5a" />
      {[-5, -1, 3].map((d, i) => (
        <rect key={d} className="w-fall" x={x + d + 0.5} y={y + 2} width={1} height={3} fill="#ffffff" style={{ animationDuration: '1.2s', animationDelay: `${-i * 0.37}s` }} />
      ))}
    </g>
  );
}
/** Chão: grama, caminhos com pedrinhas, praça, rio, ponte e sombras das construções. */
const Ground = memo(function Ground({ places, scenery, theme, geo }: { places: Place[]; scenery: Scenery; theme: CityTheme; geo: CityGeo }) {
  const { road, riverX, plaza, bridge } = geo;
  const LAKE = geo.lake ?? { cx: -999, cy: -999, rx: 1, ry: 1 };
  const g = useMemo(() => {
    const rand = seeded(42);
    const patches = Array.from({ length: 180 }, () => ({ x: Math.round(rand() * W), y: 46 + Math.round(rand() * (H - 46)), w: 2 + Math.round(rand() * 3), c: rand() > 0.5 ? '#6fae3c' : '#8ccb52' }));
    const river: { y: number; x: number }[] = [];
    for (let y = geo.riverTop; y < H; y++) river.push({ y, x: riverX(y) });
    // Pedrinhas nas margens do córrego (Leopoldina)
    const stones = Array.from({ length: 120 }, () => {
      const y = Math.max(geo.riverTop, 44) + Math.round(rand() * (H - 46));
      const side = rand() > 0.5 ? 1 : -1;
      return { x: riverX(y) + side * (4 + Math.round(rand() * 2)) - (side < 0 ? 1 : 0), y, c: rand() > 0.5 ? '#c9c2ae' : '#7d7768' };
    }).filter((s) => s.y < bridge.y0 - 1 || s.y > bridge.y1 + 5);
    // A estrada, em faixas de colunas com a mesma altura (assim ela pode subir e descer).
    const strips: { x: number; w: number; top: number }[] = [];
    for (let x = 10; x < W - 10; x++) {
      const top = road(x);
      const last = strips[strips.length - 1];
      if (last && last.top === top) last.w++;
      else strips.push({ x, w: 1, top });
    }
    // Pé-de-moleque (Leopoldina): pedras irregulares em fileiras desencontradas.
    const cobbles: { x: number; y: number; w: number; c: string }[] = [];
    if (geo.paving === 'pedra')
      for (let x = 10; x < W - 12; x += 3)
        for (let r = 0; r < 4; r++) {
          const xx = x + (r % 2) * 1.5;
          cobbles.push({ x: xx, y: road(Math.round(xx)) + r * 2, w: 2 + (rand() > 0.6 ? 0.5 : 0), c: rand() > 0.55 ? '#c6bfae' : rand() > 0.5 ? '#b3ac9b' : '#8f897b' });
        }
    // Calçada portuguesa (Leopoldina): ondas pretas sobre o chão claro da praça.
    const mosaic: { x: number; y: number }[] = [];
    if (geo.paving === 'pedra')
      for (let yy = -10; yy <= 10; yy += 3)
        for (let xx = -23; xx <= 23; xx++) {
          const wy = yy + Math.round(Math.sin(xx / 3) * 1.2);
          if ((xx / 23) ** 2 + (wy / 11) ** 2 < 1) mosaic.push({ x: plaza.x + xx, y: plaza.y + wy });
        }
    return { patches, river, stones, strips, cobbles, mosaic };
  }, [geo, road, riverX, plaza, bridge]);
  const pave = PAVING[geo.paving];
  const pathC = pave.fill;
  const bx = bridge.x;
  return (
    <g>
      <rect y={42} width={W} height={H - 42} fill="#7dbb45" />
      <rect y={42} width={W} height={2} fill="#5e9a35" />
      {g.patches.map((p, i) => (
        <rect key={i} x={p.x} y={p.y} width={p.w} height={1} fill={p.c} />
      ))}
      {/* Caminhos: a estrada principal e um caminho até a porta de cada lugar */}
      {places
        .filter((p) => p.kind !== 'fountain' && p.kind !== 'bridge')
        .map((p) => {
          const ry = road(p.x);
          const y0 = Math.min(p.y, ry);
          const y1 = Math.max(p.y, ry + geo.roadH);
          return (
            <g key={p.id}>
              <rect x={p.x - 5} y={y0} width={10} height={y1 - y0} fill={pave.edge} />
              <rect x={p.x - 4} y={y0} width={8} height={y1 - y0} fill={pathC} />
              {geo.paving === 'pedra' &&
                Array.from({ length: Math.floor((y1 - y0) / 2) }, (_, i) => <rect key={i} x={p.x - 4 + (i % 2) * 1.5} y={y0 + i * 2} width={2} height={1} fill={i % 3 ? '#c6bfae' : '#8f897b'} />)}
              {geo.paving === 'pedra' &&
                Array.from({ length: Math.floor((y1 - y0) / 2) }, (_, i) => <rect key={`b${i}`} x={p.x + 0.5 + (i % 2) * 1.5} y={y0 + i * 2} width={2} height={1} fill={i % 3 === 1 ? '#8f897b' : '#c6bfae'} />)}
            </g>
          );
        })}
      {g.strips.map((s) => (
        <g key={s.x}>
          <rect x={s.x} y={s.top - 1} width={s.w} height={geo.roadH + 2} fill={pave.edge} />
          <rect x={s.x} y={s.top} width={s.w} height={geo.roadH} fill={pathC} />
          {/* Itamarati: marcas das rodas de carro de boi na terra vermelha */}
          {geo.paving === 'barro' && <rect x={s.x} y={s.top + 2} width={s.w} height={1} fill="#b57548" />}
          {geo.paving === 'barro' && <rect x={s.x} y={s.top + 5} width={s.w} height={1} fill="#b57548" />}
        </g>
      ))}
      {g.cobbles.map((c, i) => (
        <rect key={`c${i}`} x={c.x} y={c.y} width={c.w} height={1} fill={c.c} />
      ))}
      {geo.paving !== 'pedra' &&
        scenery.pebbles.map((p, i) => <rect key={i} x={p.x} y={p.y} width={1} height={1} fill={pave.dots[i % 2]} />)}
      {/* Praça */}
      {geo.paving === 'pedra' ? (
        <>
          <ellipse cx={plaza.x} cy={plaza.y} rx={26} ry={14} fill="#6f6a5e" />
          <ellipse cx={plaza.x} cy={plaza.y} rx={25} ry={13} fill="#efeadc" />
          {g.mosaic.map((m, i) => (
            <rect key={`m${i}`} x={m.x} y={m.y} width={1} height={1} fill="#2b2f33" />
          ))}
        </>
      ) : geo.paving === 'barro' ? (
        <>
          <ellipse cx={plaza.x} cy={plaza.y} rx={27} ry={14} fill="#4f8f2c" />
          <ellipse cx={plaza.x} cy={plaza.y} rx={25} ry={13} fill="#9a5f3a" />
          <ellipse cx={plaza.x} cy={plaza.y} rx={24} ry={12} fill="#dcae80" />
          <ellipse cx={plaza.x} cy={plaza.y} rx={16} ry={7} fill="none" stroke="#c98a5a" strokeWidth={1} />
          {Array.from({ length: 16 }, (_, i) => {
            const a = (i / 16) * Math.PI * 2;
            return <rect key={i} x={plaza.x + Math.cos(a) * 26} y={plaza.y + Math.sin(a) * 13.5} width={1} height={1} fill={['#f2b705', '#ec6a8c', '#ffffff', '#d64545'][i % 4]} />;
          })}
        </>
      ) : (
        <>
          <ellipse cx={plaza.x} cy={plaza.y} rx={25} ry={13} fill="#bdb49a" />
          <ellipse cx={plaza.x} cy={plaza.y} rx={24} ry={12} fill="#d9d2bf" />
          <ellipse cx={plaza.x} cy={plaza.y} rx={17} ry={8} fill="none" stroke="#c9c0a6" strokeWidth={1} />
        </>
      )}
      {/* Sombras das construções */}
      {places.filter((p) => p.kind !== 'bridge' && p.kind !== 'pier').map((p) => (
        <ellipse key={p.id} cx={p.x + (p.kind === 'church' ? 6 : 2)} cy={p.y + 1} rx={p.kind === 'church' ? 34 : p.kind === 'hotel' ? 38 : p.kind === 'board' || p.kind === 'monumento' ? 14 : 24} ry={3} fill="#000" opacity={0.13} />
      ))}
      {/* Água e travessia: cada cidade tem a sua */}
      {theme.water === 'corrego' ? (
        <>
          {g.river.map(({ x, y }, i) => (
            <g key={i}>
              <rect x={x - RIVER_HALF - 1} y={y} width={RIVER_HALF * 2 + 2} height={1} fill="#6f7a62" />
              <rect x={x - RIVER_HALF} y={y} width={RIVER_HALF * 2} height={1} fill={i % 5 === 0 ? '#a8a291' : '#9d978b'} />
              <rect x={x - 3} y={y} width={6} height={1} fill="#4fb3cf" />
              <rect x={x - 2 + ((i >> 2) % 3)} y={y} width={1} height={1} fill="#8fd6e8" />
            </g>
          ))}
          {g.stones.map((s, i) => (
            <rect key={`s${i}`} x={s.x} y={s.y} width={2} height={1} fill={s.c} />
          ))}
          {/* Pedras grandes no leito, onde a água faz espuma */}
          {[70, 112, 186, 214].map((y, i) => (
            <g key={`r${y}`}>
              <rect x={riverX(y) - 1 + (i % 2 ? 1 : -1)} y={y} width={3} height={2} fill="#7d7768" />
              <rect x={riverX(y) - 1 + (i % 2 ? 1 : -1)} y={y} width={3} height={1} fill="#b4ac96" />
              <rect x={riverX(y) - 2 + (i % 2 ? 1 : -1)} y={y + 2} width={5} height={1} fill="#e9fbff" opacity={0.8} />
            </g>
          ))}
          <StoneBridge bx={bx} y0={bridge.y0} y1={bridge.y1} />
        </>
      ) : (
        <>
          {g.river.map(({ x, y }, i) => (
            <g key={i}>
              <rect x={x - RIVER_HALF - 1} y={y} width={RIVER_HALF * 2 + 2} height={1} fill="#2c7f42" />
              <rect x={x - RIVER_HALF} y={y} width={RIVER_HALF * 2} height={1} fill="#12a3a0" />
              <rect x={x - RIVER_HALF + 2} y={y} width={2} height={1} fill="#0e8f8c" />
            </g>
          ))}
          {theme.water === 'represa' ? (
            <>
              <ellipse cx={LAKE.cx} cy={LAKE.cy} rx={LAKE.rx + 3} ry={LAKE.ry + 3} fill="#c9b27a" />
              <ellipse cx={LAKE.cx} cy={LAKE.cy} rx={LAKE.rx + 1} ry={LAKE.ry + 1} fill="#2c7f42" />
              <ellipse cx={LAKE.cx} cy={LAKE.cy} rx={LAKE.rx} ry={LAKE.ry} fill="#12a3a0" />
              <ellipse cx={LAKE.cx} cy={LAKE.cy + 3} rx={LAKE.rx - 8} ry={LAKE.ry - 7} fill="#0e8f8c" />
              <ellipse cx={LAKE.cx - 10} cy={LAKE.cy - 8} rx={14} ry={3} fill="#7fd8d4" opacity={0.35} />
              {/* Vitórias-régias */}
              {[[-24, 2], [-18, 6], [20, -4], [28, 3], [6, 8]].map(([dx, dy], i) => (
                <g key={`v${i}`}>
                  <rect x={LAKE.cx + dx - 2} y={LAKE.cy + dy} width={5} height={2} fill="#2f8a3a" />
                  <rect x={LAKE.cx + dx - 1} y={LAKE.cy + dy} width={3} height={1} fill="#4caf50" />
                  {i % 2 === 0 && <rect x={LAKE.cx + dx} y={LAKE.cy + dy - 1} width={1} height={1} fill="#f7a1b5" />}
                </g>
              ))}
              {/* Taboas na beira */}
              {[-40, -34, 30, 38].map((d, i) => (
                <g key={d}>
                  <rect x={LAKE.cx + d} y={LAKE.cy + (i % 2 ? -6 : 6)} width={1} height={5} fill="#3a8a35" />
                  <rect x={LAKE.cx + d} y={LAKE.cy + (i % 2 ? -7 : 5)} width={1} height={2} fill="#6b4423" />
                </g>
              ))}
              {/* A ilhota com a primavera florida e a barragem, de onde o rio sai */}
              <LakeIsland x={LAKE.cx - 20} y={LAKE.cy - 5} />
              <Dam x={riverX(LAKE.cy + LAKE.ry)} y={LAKE.cy + LAKE.ry} />
              <WoodBridge bx={bx} y0={bridge.y0} y1={bridge.y1} />
            </>
          ) : (
            <BridgeDeck bx={bx} />
          )}
        </>
      )}
    </g>
  );
});

/** Leopoldina: pontezinha de pedra em arco sobre o Ribeirão Feijão Cru. */
function StoneBridge({ bx, y0, y1 }: { bx: number; y0: number; y1: number }) {
  const half = 13;
  return (
    <g>
      <rect x={bx - half - 1} y={y1 + 2} width={half * 2 + 3} height={3} fill="#000" opacity={0.18} />
      <rect x={bx - half} y={y0 + 1} width={half * 2 + 1} height={y1 - y0} fill="#c9c2ae" />
      {Array.from({ length: 6 }, (_, r) =>
        Array.from({ length: 7 }, (_, c) => <rect key={`${r}${c}`} x={bx - half + c * 4 + (r % 2) * 2} y={y0 + 2 + r * 2} width={3} height={1} fill={(r + c) % 3 ? '#b4ac96' : '#ddd6c2'} />),
      )}
      {/* Muretas de pedra e o arco aparecendo na frente */}
      <rect x={bx - half - 1} y={y0} width={half * 2 + 3} height={2} fill="#8f887a" />
      <rect x={bx - half - 1} y={y1} width={half * 2 + 3} height={3} fill="#a39b88" />
      <rect x={bx - half - 1} y={y1} width={half * 2 + 3} height={1} fill="#c9c2ae" />
      <rect x={bx - 5} y={y1 + 2} width={10} height={3} fill="#2a5a6a" />
      <rect x={bx - 4} y={y1 + 1} width={8} height={1} fill="#2a5a6a" />
      <rect x={bx - 3} y={y1 + 4} width={6} height={1} fill="#4fb3cf" />
    </g>
  );
}

/** Itamarati: passarela de madeira sobre o rio que desce da represa. */
function WoodBridge({ bx, y0, y1 }: { bx: number; y0: number; y1: number }) {
  const half = 13;
  return (
    <g>
      <rect x={bx - half - 1} y={y1 + 2} width={half * 2 + 3} height={3} fill="#000" opacity={0.18} />
      <rect x={bx - half} y={y0 + 1} width={half * 2 + 1} height={y1 - y0} fill="#a0703e" />
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={i} x={bx - half + i * 2} y={y0 + 1} width={0.6} height={y1 - y0} fill="#7a4a25" />
      ))}
      {[y0, y1 - 1].map((yy) => (
        <g key={yy}>
          <rect x={bx - half - 1} y={yy} width={half * 2 + 3} height={1} fill="#5c3a1c" />
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} x={bx - half + i * 4} y={yy - 2} width={1} height={3} fill="#5c3a1c" />
          ))}
        </g>
      ))}
      {[bx - 8, bx + 8].map((px) => (
        <rect key={px} x={px - 1} y={y1 + 1} width={2} height={4} fill="#5c3a1c" />
      ))}
    </g>
  );
}

/** Tufos de grama e flores que balançam ao vento, cada um no seu ritmo. */
const Meadow = memo(function Meadow({ scenery }: { scenery: Scenery }) {
  return (
    <g>
      {scenery.tufts.map((t, i) => (
        <g key={`t${i}`} className="cw-sway" style={{ animationDuration: `${t.dur}s`, animationDelay: `${t.delay}s`, '--a': '9deg' } as CSSProperties}>
          <rect x={t.x} y={t.y - 2} width={1} height={2} fill={t.c} />
          <rect x={t.x + 1} y={t.y - 3} width={1} height={3} fill={t.c} />
          <rect x={t.x + 2} y={t.y - 2} width={1} height={2} fill={t.c} />
        </g>
      ))}
      {scenery.flowers.map((f, i) => (
        <g key={`f${i}`} className="cw-sway" style={{ animationDuration: `${f.dur}s`, animationDelay: `${f.delay}s`, '--a': '12deg' } as CSSProperties}>
          <rect x={f.x} y={f.y - 2} width={1} height={2} fill="#3a8a35" />
          <rect x={f.x - 1} y={f.y - 3} width={3} height={1} fill={f.c} />
          <rect x={f.x} y={f.y - 4} width={1} height={3} fill={f.c} />
          <rect x={f.x} y={f.y - 3} width={1} height={1} fill="#f2b705" />
        </g>
      ))}
      {scenery.fences.map((f) => (
        <g key={`fc${f.x}`}>
          <rect x={f.x} y={f.y + 1} width={14} height={1} fill="#000" opacity={0.12} />
          {[0, 4.5, 9, 13].map((d) => (
            <g key={d}>
              <rect x={f.x + d} y={f.y - 5} width={1} height={6} fill="#6b4423" />
              <rect x={f.x + d} y={f.y - 6} width={1} height={1} fill="#8a5a2b" />
            </g>
          ))}
          <rect x={f.x} y={f.y - 4} width={14} height={1} fill="#a0703e" />
          <rect x={f.x} y={f.y - 2} width={14} height={1} fill="#8a5a2b" />
        </g>
      ))}
      {scenery.benches.map((b) => (
        <g key={b.x}>
          <rect x={b.x} y={b.y + 3} width={12} height={1} fill="#000" opacity={0.15} />
          <rect x={b.x} y={b.y - 3} width={12} height={1} fill="#7a4a25" />
          <rect x={b.x} y={b.y - 1} width={12} height={2} fill="#a0703e" />
          <rect x={b.x + 1} y={b.y + 1} width={1} height={2} fill="#5c3a1c" />
          <rect x={b.x + 10} y={b.y + 1} width={1} height={2} fill="#5c3a1c" />
        </g>
      ))}
    </g>
  );
});

const CityTree = memo(function CityTree({ x, y, dur, delay, shaking, ipe, onTap }: { x: number; y: number; dur: number; delay: number; shaking: boolean; ipe?: string; onTap: (x: number, y: number, ipe?: string) => void }) {
  return (
    <g
      onClick={(e) => {
        e.stopPropagation();
        onTap(x, y, ipe);
      }}
      className="cw-tap"
    >
      <ellipse cx={x + 1} cy={y} rx={8} ry={2} fill="#000" opacity={0.14} />
      <g className={`cw-tree ${shaking ? 'shake' : ''}`} style={{ animationDuration: shaking ? undefined : `${dur}s`, animationDelay: shaking ? undefined : `${delay}s` }}>
        <g transform={`translate(${x - (TREE_W * TREE_SCALE) / 2} ${y - TREE_H * TREE_SCALE}) scale(${TREE_SCALE})`}>
          <Pixels runs={ipe ? ipeRuns(ipe) : treeRuns} />
        </g>
      </g>
    </g>
  );
});

const Lamp = memo(function Lamp({ x, y, night, style = 'terra' }: { x: number; y: number; night: boolean; style?: CityGeo['paving'] }) {
  // Leopoldina: lampião colonial preso num braço de ferro.
  if (style === 'pedra')
    return (
      <g>
        <rect x={x - 1} y={y} width={4} height={1} fill="#000" opacity={0.18} />
        <rect x={x} y={y - 15} width={1} height={15} fill="#1f2326" />
        <rect x={x - 1} y={y - 3} width={3} height={3} fill="#1f2326" />
        <rect x={x} y={y - 15} width={4} height={1} fill="#1f2326" />
        <rect x={x + 3} y={y - 15} width={1} height={2} fill="#1f2326" />
        <rect x={x + 1.5} y={y - 13} width={4} height={1} fill="#1f2326" />
        <rect x={x + 2} y={y - 12} width={3} height={4} fill="#1f2326" />
        <rect x={x + 2.5} y={y - 11.5} width={2} height={3} fill={night ? '#ffd76a' : '#e8e2c8'} />
        <rect x={x + 3} y={y - 8} width={1} height={1} fill="#1f2326" />
      </g>
    );
  // Itamarati: poste de madeira com a lâmpada pendurada (a luz que vem da usina).
  if (style === 'barro')
    return (
      <g>
        <rect x={x - 1} y={y} width={4} height={1} fill="#000" opacity={0.18} />
        <rect x={x} y={y - 18} width={1.5} height={18} fill="#6b4423" />
        <rect x={x + 0.5} y={y - 18} width={0.5} height={18} fill="#8a5a2b" />
        <rect x={x - 3} y={y - 17} width={8} height={1} fill="#5c3a1c" />
        <rect x={x - 3} y={y - 18} width={1} height={1} fill="#e9e4da" />
        <rect x={x + 4} y={y - 18} width={1} height={1} fill="#e9e4da" />
        <rect x={x + 4.3} y={y - 16} width={0.4} height={2} fill="#2b2f33" />
        <rect x={x + 3.5} y={y - 14} width={2} height={2} fill={night ? '#fff2b0' : '#dfe8e6'} />
      </g>
    );
  return (
    <g>
      <rect x={x - 1} y={y} width={4} height={1} fill="#000" opacity={0.18} />
      <rect x={x} y={y - 16} width={1} height={16} fill="#3c4a52" />
      <rect x={x - 1} y={y - 2} width={3} height={2} fill="#3c4a52" />
      <rect x={x - 2} y={y - 19} width={5} height={1} fill="#3c4a52" />
      <rect x={x - 1} y={y - 18} width={3} height={2} fill={night ? '#fff2b0' : '#dfe8e6'} />
    </g>
  );
});

/* ---- Coisas vivas ---- */

interface Npc extends Vec {
  id: number;
  path: Vec[];
  wait: number;
  walk: number;
  speed: number;
  config: AvatarConfig;
  say: string | null;
  sayUntil: number;
}

type PKind = 'leaf' | 'dust' | 'spark' | 'ripple' | 'note' | 'drop' | 'marker' | 'petal' | 'ipe' | 'fish';
interface Particle extends Vec {
  id: number;
  kind: PKind;
  vx: number;
  vy: number;
  age: number;
  life: number;
  c: string;
  seed: number;
  floor?: number;
}

interface Flyer extends Vec {
  id: number;
  tx: number;
  ty: number;
  c: string;
  rest: number;
  phase: number;
  speed: number;
  flee: number;
}

interface Glow extends Vec {
  ph: number;
  f: number;
  vx: number;
  vy: number;
}

interface Cloud {
  x: number;
  y: number;
  w: number;
  speed: number;
}

interface Flock {
  id: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  birds: { dx: number; dy: number; ph: number }[];
}

interface Dove extends Vec {
  mode: 'follow' | 'perch' | 'loop';
  t0: number;
  face: number;
  peck: number;
  hopX: number;
  nextHop: number;
  say: string | null;
  sayUntil: number;
  landed: boolean;
}

let uid = 1;

function initLife(places: Place[], targets: Vec[], perches: Vec[], theme: CityTheme) {
  const fountain = places.find((p) => p.kind === 'fountain');
  const homes = [...perches].sort(() => Math.random() - 0.5).slice(0, theme.bird === 'garca' ? 3 : theme.bird === 'assum' ? 5 : 0);
  return {
    perchers: homes.map((h): Percher => ({ id: uid++, x: h.x, y: h.y, mode: 'perch', t0: 0, sx: h.x, sy: h.y, tx: h.x, ty: h.y, face: pick([-1, 1]), peck: 0, sing: 0 })),
    npcs: Array.from({ length: 4 }, (): Npc => {
      const at = pick(targets);
      return { id: uid++, x: at.x, y: at.y, path: [], wait: rnd(0, 3), walk: 0, speed: rnd(16, 26), config: randomLook(), say: null, sayUntil: 0 };
    }),
    particles: [] as Particle[],
    flyers: Array.from({ length: 6 }, (): Flyer => {
      const x = rnd(20, W - 20);
      const y = rnd(60, H - 10);
      return { id: uid++, x, y, tx: x, ty: y, c: pick(['#f2b705', '#ec6a8c', '#ffffff', '#7fb8ff', '#ff8a5c']), rest: rnd(0, 2), phase: rnd(0, 6), speed: rnd(10, 18), flee: 0 };
    }),
    glows: Array.from({ length: 18 }, (): Glow => ({ x: rnd(10, W - 10), y: rnd(56, H - 4), ph: rnd(0, 6), f: rnd(1.2, 3.2), vx: rnd(-3, 3), vy: rnd(-2, 2) })),
    clouds: Array.from({ length: 5 }, (): Cloud => ({ x: rnd(-40, W), y: rnd(2, 24), w: rnd(14, 32), speed: rnd(1.2, 3.6) })),
    flocks: [] as Flock[],
    timers: { spark: 0, leaf: rnd(1, 3), flock: rnd(4, 12), drop: 0, dust: 0, glint: 0, bell: rnd(8, 14), fish: rnd(3, 6), ipe: rnd(1, 3), amb: rnd(1, 3) },
    fountain: fountain ? { x: fountain.x, y: fountain.y - 8 } : null,
  };
}

/* ---- Componente ---- */

export interface CityWorldProps {
  places: Place[];
  time: DayTime;
  /** Chamado quando o personagem chega a um lugar liberado (com a posição da porta na tela). */
  onArrive?: (p: Place, screen: Vec) => void;
  /** Modo vitrine (tela de abertura): sem personagem, a câmera passeia sozinha. */
  demo?: boolean;
  introLines?: string[];
  introKey?: string;
  /** Aparência do personagem da criança (montado em /personagem). */
  hero?: AvatarConfig | null;
  /** Congela a tela (usado ao trocar de página: a navegação do roteador é de baixa prioridade e não pode competir com 60 quadros por segundo). */
  paused?: boolean;
  /** A cidade: muda a água, o horizonte, os passarinhos e as falas (Cataguases se não vier). */
  city?: CityConfig;
  children?: ReactNode;
}

export function CityWorld({ places, time, onArrive, demo, introLines, introKey = 'cidade:intro:v3', hero = null, paused, city = CITIES.cataguases, children }: CityWorldProps) {
  const night = time === 'night';
  const theme = city.theme;
  const NPC_LINES_DAY = city.npcDay;
  const NPC_LINES_NIGHT = city.npcNight;
  const DOVE_LINES = city.dove;
  const geo = geoFor(city.id);
  const LAKE = geo.lake;
  const lake = theme.water === 'represa' && !!LAKE;
  const blocked = (x: number, y: number) => inWater(geo, x, y);
  const scenery = useMemo(() => makeScenery(places, theme, geo), [places, theme, geo]);
  const targets = useMemo<Vec[]>(
    () => [
      ...places.map((p) => ({ x: p.x, y: p.y + 6 })),
      ...[30, 70, 130, 170, 230, 270, 330, 370].filter((x) => Math.abs(x - geo.bridge.x) > 12).map((x) => ({ x, y: geo.road(x) + 4 })),
      { x: geo.plaza.x - 14, y: geo.plaza.y + 10 },
      { x: geo.plaza.x + 14, y: geo.plaza.y + 10 },
      { x: geo.plaza.x - 22, y: geo.plaza.y - 8 },
    ],
    [places, geo],
  );

  const viewport = useRef<HTMLDivElement>(null);
  const worldEl = useRef<HTMLDivElement>(null);
  const farRef = useRef<SVGGElement>(null);
  const cloudRef = useRef<SVGGElement>(null);
  const [scale, setScale] = useState(4);
  const size = useRef({ vw: 1280, vh: 720, s: 4 });
  const cam = useRef({ x: 0, y: 0, free: false, ready: false });
  const drag = useRef<{ x: number; y: number; cx: number; cy: number; moved: boolean } | null>(null);
  const suppress = useRef(false);

  const pos = useRef({ ...geo.spawn });
  const SPAWN = geo.spawn;
  const face = useRef(1);
  const idle = useRef(0);
  const frame = useRef<0 | 1 | 2>(0);
  const keys = useRef(new Set<string>());
  const target = useRef<{ x: number; y: number; enter?: Place } | null>(null);
  const waypoints = useRef<Vec[]>([]);
  const dove = useRef<Dove>({ x: SPAWN.x + 14, y: SPAWN.y - 22, mode: 'follow', t0: 0, face: 1, peck: 0, hopX: 9, nextHop: 0, say: null, sayUntil: 0, landed: false });
  const life = useRef(initLife(places, targets, scenery.perches, theme));
  const [arrival, setArrival] = useState(!demo);
  useEffect(() => {
    if (!arrival) return;
    const id = setTimeout(() => setArrival(false), 3600);
    return () => clearTimeout(id);
  }, [arrival]);
  const clock = useRef(0);
  const pausedRef = useRef(false);
  pausedRef.current = !!paused;
  const [, render] = useReducer((n: number) => n + 1, 0);
  const [shaking, setShaking] = useState<string | null>(null);
  const [soon, setSoon] = useState<{ p: Place; until: number } | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [hint, setHint] = useState(true);
  /** Mestres do Saber parados na porta de casa: balão de saudação e piscadas, cada um no seu tempo. */
  const masters = useRef(new Map<string, { say: string | null; until: number; next: number; blink: number }>());
  const [intro, setIntro] = useState<number | null>(() => {
    if (demo || !introLines?.length) return null;
    try {
      return localStorage.getItem(introKey) ? null : 0;
    } catch {
      return null;
    }
  });

  const arriveRef = useRef<(p: Place) => void>(() => {});
  arriveRef.current = (p: Place) => {
    if (p.soon) {
      sfx('pop');
      setSoon({ p, until: clock.current + 2.6 });
      return;
    }
    const { s } = size.current;
    onArrive?.(p, { x: (p.x - cam.current.x) * s, y: (p.y - 14 - cam.current.y) * s });
  };



  const spawn = (kind: PKind, x: number, y: number, o: Partial<Particle> = {}) => {
    const list = life.current.particles;
    if (list.length > 220) list.shift();
    list.push({ id: uid++, kind, x, y, vx: 0, vy: 0, age: 0, life: 1, c: '#fff', seed: Math.random() * 6, ...o });
  };

  const goTo = useCallback((x: number, y: number, enter?: Place) => {
    waypoints.current = route(geo, pos.current, { x, y }).slice(0, -1);
    target.current = { x, y, enter };
    cam.current.free = false;
  }, [geo]);

  const ringBell = useCallback((p: Place) => {
    sfx('bell');
    for (let i = 0; i < 4; i++) spawn('note', p.x - 4 + rnd(-3, 3), p.y - 46, { vx: rnd(-5, 5), vy: rnd(-12, -7), life: rnd(1.4, 2.2), c: pick(['#1d3f86', '#2f5fb3', '#d64545']), seed: rnd(0, 6) + i });
  }, []);

  const enterPlace = useCallback(
    (p: Place) => {
      if (suppress.current || demo) return;
      if (p.kind === 'church' || p.kind === 'catedral') ringBell(p);
      goTo(p.x, p.y + 3, p);
    },
    [demo, goTo, ringBell],
  );

  /** O passarinho voa para outro pouso (longe de quem chegou perto). */
  const flyPercher = (b: Percher, t: number) => {
    const spots = scenery.perches.filter((s) => Math.hypot(s.x - b.x, s.y - b.y) > 30 && !life.current.perchers.some((o) => o !== b && o.tx === s.x && o.ty === s.y));
    const to = spots.length ? pick(spots) : { x: b.x, y: b.y };
    Object.assign(b, { mode: 'fly', t0: t, sx: b.x, sy: b.y, tx: to.x, ty: to.y, face: to.x >= b.x ? 1 : -1 });
  };

  const tapPercher = (b: Percher) => {
    if (suppress.current || demo) return;
    sfx('chirp');
    setTimeout(() => sfx('chirp'), 200);
    b.sing = 1.6;
    for (let i = 0; i < 3; i++) spawn('note', b.x + rnd(-2, 2), b.y - 6, { vx: rnd(-5, 5), vy: rnd(-12, -7), life: rnd(1.2, 1.8), c: theme.bird === 'garca' ? '#2f5fb3' : '#7b4fa0', seed: rnd(0, 6) + i });
    if (theme.bird === 'garca') flyPercher(b, clock.current);
  };

  const tapTree = useCallback((x: number, y: number, ipe?: string) => {
    if (suppress.current || demo) return;
    const id = `${x}:${y}`;
    setShaking(id);
    setTimeout(() => setShaking((cur) => (cur === id ? null : cur)), 650);
    sfx('rustle');
    // Ipê sacudido vira uma chuva de flores.
    const n = ipe ? 12 + Math.floor(Math.random() * 6) : 4 + Math.floor(Math.random() * 4);
    for (let i = 0; i < n; i++)
      ipe
        ? spawn('ipe', x + rnd(-8, 8), y - rnd(8, 18), { vx: rnd(-6, 6), vy: rnd(4, 9), life: rnd(2, 3.4), c: pick([ipe, shade(ipe, 0.35), shade(ipe, -0.15)]), floor: y + rnd(-2, 8) })
        : spawn(Math.random() > 0.8 ? 'petal' : 'leaf', x + rnd(-6, 6), y - rnd(8, 16), { vx: rnd(-4, 4), vy: rnd(5, 10), life: rnd(1.6, 2.8), c: pick(['#3aa655', '#8cc63f', '#1f7a4d', '#c9d84a']), floor: y + rnd(-2, 4) });
    if (Math.random() < 0.35) {
      sfx('chirp');
      life.current.flocks.push({ id: uid++, x, y: y - 14, vx: pick([-1, 1]) * rnd(28, 40), vy: -rnd(14, 22), birds: [{ dx: 0, dy: 0, ph: rnd(0, 6) }] });
    }
  }, [demo]);

  // Tamanho da tela → escala que cobre a tela inteira (sem bordas), em qualquer formato.
  useEffect(() => {
    const el = viewport.current!;
    const update = () => {
      const vw = el.clientWidth;
      const vh = el.clientHeight;
      const s = Math.max(vw / W, vh / H);
      size.current = { vw, vh, s };
      setScale(s);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (!demo) viewport.current?.focus({ preventScroll: true });
  }, [demo]);

  // A dica de como andar some sozinha depois de um tempo (ou no primeiro toque no chão).
  useEffect(() => {
    if (intro !== null) return;
    const id = setTimeout(() => setHint(false), 9000);
    return () => clearTimeout(id);
  }, [intro]);

  // Laço principal: personagem, câmera, pomba, moradores e todo o ambiente.
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    let walkT = 0;
    let stuck = 0;
    const L = life.current;
    const tick = (now: number) => {
      if (pausedRef.current) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      clock.current += dt;
      const t = clock.current;
      const p = pos.current;

      // Personagem
      let moving = false;
      if (!demo) {
        const k = keys.current;
        let dx = (k.has('arrowright') || k.has('d') ? 1 : 0) - (k.has('arrowleft') || k.has('a') ? 1 : 0);
        let dy = (k.has('arrowdown') || k.has('s') ? 1 : 0) - (k.has('arrowup') || k.has('w') ? 1 : 0);
        if (dx || dy) {
          target.current = null;
          waypoints.current = [];
          cam.current.free = false;
        } else if (target.current) {
          const wp = waypoints.current[0] ?? target.current;
          const vx = wp.x - p.x;
          const vy = wp.y - p.y;
          const dist = Math.hypot(vx, vy);
          if (dist < 1.5) {
            if (waypoints.current.length) waypoints.current.shift();
            else {
              const dest = target.current.enter;
              target.current = null;
              if (dest) arriveRef.current(dest);
            }
          } else {
            dx = vx / dist;
            dy = vy / dist;
          }
        }
        moving = !!(dx || dy);
        if (moving) {
          const n = Math.hypot(dx, dy);
          if (Math.abs(dx) > 0.2) face.current = dx > 0 ? 1 : -1;
          const nx = clamp(p.x + (dx / n) * SPEED * dt, BOUNDS.x0, BOUNDS.x1);
          const ny = clamp(p.y + (dy / n) * SPEED * dt, BOUNDS.y0, BOUNDS.y1);
          const before = p.x + p.y;
          if (!blocked(nx, p.y)) p.x = nx;
          if (!blocked(p.x, ny)) p.y = ny;
          stuck = Math.abs(p.x + p.y - before) < 0.01 ? stuck + 1 : 0;
          if (stuck > 20) {
            target.current = null;
            waypoints.current = [];
          }
          walkT += dt;
          idle.current = 0;
          L.timers.dust -= dt;
          if (L.timers.dust <= 0) {
            L.timers.dust = rnd(0.12, 0.2);
            spawn('dust', p.x - face.current * 2 + rnd(-1, 1), p.y - 0.5, { vx: -face.current * rnd(1, 4), vy: rnd(-4, -2), life: rnd(0.35, 0.6), c: '#e8dcb8' });
          }
        } else {
          walkT = 0;
          idle.current += dt;
        }
        frame.current = (moving ? (Math.floor(walkT / 0.14) % 2) + 1 : 0) as 0 | 1 | 2;
      }

      // Câmera (segue o personagem; no modo vitrine passeia sozinha)
      const { vw, vh, s } = size.current;
      const maxX = Math.max(0, W - vw / s);
      const maxY = Math.max(0, H - vh / s);
      const c = cam.current;
      if (demo) {
        c.x = clamp(maxX / 2 + Math.sin(t * 0.05) * (maxX / 2), 0, maxX);
        c.y = clamp(maxY / 2 + Math.sin(t * 0.037 + 1) * (maxY / 2), 0, maxY);
      } else if (!c.free) {
        const tx = clamp(p.x - vw / s / 2, 0, maxX);
        const ty = clamp(p.y - 14 - vh / s / 2, 0, maxY);
        const k = c.ready ? Math.min(1, dt * 3.2) : 1;
        c.x += (tx - c.x) * k;
        c.y += (ty - c.y) * k;
      }
      c.x = clamp(c.x, 0, maxX);
      c.y = clamp(c.y, 0, maxY);
      c.ready = true;
      if (worldEl.current) worldEl.current.style.transform = `translate3d(${Math.round(-c.x * s)}px, ${Math.round(-c.y * s)}px, 0)`;
      const par = `translate(${(c.x * PARALLAX).toFixed(2)} ${(c.y * PARALLAX).toFixed(2)})`;
      farRef.current?.setAttribute('transform', par);
      cloudRef.current?.setAttribute('transform', `translate(${(c.x * 0.25).toFixed(2)} ${(c.y * 0.25).toFixed(2)})`);

      // Pomba: segue de perto, pousa e cisca quando você para, dá piruetas quando tocada.
      const d = dove.current;
      let gx: number;
      let gy: number;
      if (demo) {
        gx = c.x + vw / s / 2 + Math.sin(t * 0.6) * 40 + Math.sin(t * 1.7) * 6;
        gy = c.y + vh / s / 2 - 10 + Math.sin(t * 0.9) * 14 + Math.sin(t * 2.3) * 3;
        d.mode = 'follow';
      } else if (d.mode === 'loop') {
        const a = (t - d.t0) * 4.2;
        gx = p.x + Math.cos(a) * 18;
        gy = p.y - 26 + Math.sin(a) * 9;
        if (t - d.t0 > 1.5) d.mode = 'follow';
      } else if (idle.current > 3.2) {
        if (d.mode !== 'perch') {
          d.mode = 'perch';
          d.hopX = pick([-1, 1]) * rnd(8, 12);
          d.nextHop = t + rnd(2, 4);
        }
        if (t > d.nextHop) {
          d.hopX = clamp(d.hopX + rnd(-6, 6), -14, 14);
          if (Math.abs(d.hopX) < 6) d.hopX = d.hopX < 0 ? -7 : 7;
          d.nextHop = t + rnd(1.5, 4.5);
        }
        gx = p.x + d.hopX;
        gy = p.y + 1;
      } else {
        d.mode = 'follow';
        gx = p.x - face.current * 12 + Math.sin(t * 1.3) * 3 + Math.sin(t * 0.71 + 2) * 2;
        gy = p.y - 22 + Math.sin(t * 1.9) * 2 + Math.sin(t * 0.53) * 1.5;
      }
      const ddx = gx - d.x;
      const ddy = gy - d.y;
      const follow = d.mode === 'perch' ? 2.4 : 3;
      d.x += ddx * Math.min(1, dt * follow);
      d.y += ddy * Math.min(1, dt * follow);
      if (Math.abs(ddx) > 0.6) d.face = ddx > 0 ? 1 : -1;
      d.landed = d.mode === 'perch' && Math.hypot(ddx, ddy) < 1.2;
      if (d.landed) {
        d.face = d.hopX < 0 ? 1 : -1;
        if (d.peck <= 0 && Math.random() < dt * 1.4) d.peck = 0.18;
        d.peck = Math.max(0, d.peck - dt);
      }

      // Moradores passeando
      for (const n of L.npcs) {
        if (n.wait > 0) {
          n.wait -= dt;
          n.walk = 0;
          continue;
        }
        const wp = n.path[0];
        if (!wp) {
          n.path = route(geo, n, (() => {
            const g = pick(targets);
            return { x: g.x + rnd(-4, 4), y: g.y + rnd(-2, 2) };
          })());
          continue;
        }
        const vx = wp.x - n.x;
        const vy = wp.y - n.y;
        const dist = Math.hypot(vx, vy);
        if (dist < 1) {
          n.path.shift();
          if (!n.path.length) {
            n.wait = rnd(1.5, 6);
            if (Math.random() < 0.15 && t > n.sayUntil) {
              n.say = pick(night ? NPC_LINES_NIGHT : NPC_LINES_DAY);
              n.sayUntil = t + 2.6;
            }
          }
        } else {
          n.x += (vx / dist) * n.speed * dt;
          n.y += (vy / dist) * n.speed * dt;
          n.walk += dt;
        }
      }

      // Brilhinhos em volta da casa de quem já pode ser visitado (chamam o olhar sem exagero)
      L.timers.glint -= dt;
      if (L.timers.glint <= 0) {
        L.timers.glint = rnd(0.35, 0.8);
        const fx = places.filter((pl) => pl.master && !pl.soon);
        if (fx.length) {
          const pl = pick(fx);
          spawn('spark', pl.x + rnd(-22, 22), pl.y - rnd(4, 32), { life: rnd(0.6, 1.1), vy: rnd(-5, -2), c: pick(['#fff3b0', '#ffffff', '#ffd76a']) });
        }
      }

      // Mestres do Saber cumprimentam quem passa
      for (const pl of places) {
        if (!pl.master || pl.soon) continue;
        let m = masters.current.get(pl.id);
        if (!m) masters.current.set(pl.id, (m = { say: null, until: 0, next: t + rnd(2, 5), blink: t + rnd(1, 4) }));
        if (t > m.next) {
          const close = !demo && Math.hypot(p.x - pl.x, p.y - pl.y) < 40;
          m.say = pick(pl.master.greetings);
          m.until = t + 2.8;
          m.next = t + (close ? rnd(4, 7) : rnd(9, 16));
        }
        if (t > m.blink + 0.16) m.blink = t + rnd(2, 5);
      }

      // Borboletas (dia) e vagalumes (noite)
      if (!night) {
        for (const f of L.flyers) {
          const away = Math.hypot(f.x - p.x, f.y - p.y) < 12 && !demo;
          if (away && f.flee <= 0) {
            f.flee = 1.2;
            f.tx = clamp(f.x + (f.x - p.x) * 3 + rnd(-20, 20), 10, W - 10);
            f.ty = clamp(f.y + (f.y - p.y) * 3 - 10, 54, H - 4);
            f.rest = 0;
          }
          f.flee = Math.max(0, f.flee - dt);
          if (f.rest > 0) {
            f.rest -= dt;
            continue;
          }
          const vx = f.tx - f.x;
          const vy = f.ty - f.y;
          const dist = Math.hypot(vx, vy);
          if (dist < 2) {
            if (Math.random() < 0.4) f.rest = rnd(0.8, 3);
            f.tx = clamp(f.x + rnd(-50, 50), 10, W - 10);
            f.ty = clamp(f.y + rnd(-30, 30), 54, H - 4);
          } else {
            const sp = f.speed * (f.flee > 0 ? 2.6 : 1);
            f.x += (vx / dist) * sp * dt + Math.sin(t * 3.1 + f.phase) * 6 * dt;
            f.y += (vy / dist) * sp * dt + Math.sin(t * 5.3 + f.phase * 2) * 9 * dt;
          }
        }
      } else {
        for (const g of L.glows) {
          g.vx += rnd(-6, 6) * dt;
          g.vy += rnd(-6, 6) * dt;
          g.vx = clamp(g.vx, -4, 4);
          g.vy = clamp(g.vy, -3, 3);
          g.x += g.vx * dt;
          g.y += g.vy * dt;
          if (g.x < 6 || g.x > W - 6) g.vx *= -1;
          if (g.y < 54 || g.y > H - 2) g.vy *= -1;
        }
      }

      // Nuvens
      for (const cl of L.clouds) {
        cl.x += cl.speed * dt;
        if (cl.x > W + 60) {
          cl.x = -60 - cl.w;
          cl.y = rnd(2, 24);
          cl.w = rnd(14, 32);
          cl.speed = rnd(1.2, 3.6);
        }
      }

      // Bandos de passarinhos atravessando o céu de vez em quando
      L.timers.flock -= dt;
      if (L.timers.flock <= 0) {
        L.timers.flock = rnd(9, 24);
        const dir = pick([-1, 1]);
        const n = 2 + Math.floor(Math.random() * 4);
        L.flocks.push({
          id: uid++,
          x: dir > 0 ? -20 : W + 20,
          y: rnd(6, 30),
          vx: dir * rnd(22, 34),
          vy: rnd(-1.5, 1.5),
          birds: Array.from({ length: n }, (_, i) => ({ dx: -dir * i * rnd(5, 8), dy: (i % 2 ? 1 : -1) * Math.ceil(i / 2) * rnd(2, 4), ph: rnd(0, 6) })),
        });
      }
      for (const f of L.flocks) {
        f.x += f.vx * dt;
        f.y += f.vy * dt + Math.sin(t * 1.3 + f.id) * 2 * dt;
      }
      L.flocks = L.flocks.filter((f) => f.x > -60 && f.x < W + 60 && f.y > -30);

      // Partículas: brilhos no rio, gotas do chafariz, folhas caindo, poeira, ondinhas...
      L.timers.spark -= dt;
      if (L.timers.spark <= 0) {
        L.timers.spark = rnd(0.06, 0.2);
        const y = rnd(Math.max(46, geo.riverTop + (LAKE ? LAKE.ry : 0)), H);
        if (y < geo.bridge.y0 - 1 || y > geo.bridge.y1 + 2) spawn('spark', geo.riverX(y) + rnd(-RIVER_HALF + 1, RIVER_HALF - 2), y, { life: rnd(0.4, 1.1), vy: rnd(0.5, 2), c: night ? '#8fd6e0' : '#e9fbff' });
      }
      if (L.fountain) {
        L.timers.drop -= dt;
        if (L.timers.drop <= 0) {
          L.timers.drop = rnd(0.03, 0.08);
          spawn('drop', L.fountain.x + rnd(-0.5, 0.5), L.fountain.y - 18, { vx: rnd(-7, 7), vy: rnd(-24, -14), life: 2, c: pick(['#bfeaf2', '#7fd8d4', '#ffffff']), floor: L.fountain.y - 1 });
        }
      }
      L.timers.leaf -= dt;
      if (L.timers.leaf <= 0) {
        L.timers.leaf = rnd(1.2, 4);
        const tr = pick(scenery.trees);
        spawn('leaf', tr.x + rnd(-5, 5), tr.y - rnd(8, 15), { vx: rnd(-2, 2), vy: rnd(4, 7), life: rnd(2.4, 4), c: pick(['#3aa655', '#8cc63f', '#c9d84a', '#d9a441']), floor: tr.y + rnd(-1, 5) });
      }

      // Florzinhas dos ipês caindo (Leopoldina: roxas; Itamarati: amarelas)
      if (theme.ipe) {
        L.timers.ipe -= dt;
        if (L.timers.ipe <= 0) {
          L.timers.ipe = rnd(0.4, 1.2);
          const ipes = scenery.trees.filter((tr) => tr.ipe);
          if (ipes.length) {
            const tr = pick(ipes);
            spawn('ipe', tr.x + rnd(-6, 6), tr.y - rnd(9, 16), { vx: rnd(-3, 3), vy: rnd(3, 6), life: rnd(2.6, 4.2), c: pick([theme.ipe, shade(theme.ipe, 0.35)]), floor: tr.y + rnd(-1, 6) });
          }
        }
      }

      // Leopoldina: de vez em quando o sino da Catedral toca e os passarinhos saem da torre.
      const cat = theme.skyline === 'catedral' ? places.find((pl) => pl.kind === 'catedral') : undefined;
      if (cat) {
        L.timers.bell -= dt;
        if (L.timers.bell <= 0) {
          L.timers.bell = rnd(22, 36);
          if (!demo && Math.hypot(p.x - cat.x, p.y - cat.y) < 110) sfx('bell');
          for (let i = 0; i < 5; i++) spawn('note', cat.x + rnd(-4, 4), cat.y - 46, { vx: rnd(-6, 6), vy: rnd(-12, -7), life: rnd(1.6, 2.4), c: pick(['#1d3f86', '#7b4fa0', '#d64545']), seed: rnd(0, 6) + i });
          L.flocks.push({ id: uid++, x: cat.x, y: cat.y - 56, vx: pick([-1, 1]) * rnd(26, 36), vy: -rnd(10, 16), birds: Array.from({ length: 4 }, (_, i) => ({ dx: i * rnd(4, 6), dy: (i % 2 ? 1 : -1) * i * 1.5, ph: rnd(0, 6) })) });
        }
      }

      // Itamarati: peixinhos pulando na represa.
      if (lake && LAKE) {
        L.timers.fish -= dt;
        if (L.timers.fish <= 0) {
          L.timers.fish = rnd(2.5, 6);
          const a = rnd(0, Math.PI * 2);
          const fx = LAKE.cx + Math.cos(a) * LAKE.rx * rnd(0.2, 0.7);
          const fy = LAKE.cy + Math.sin(a) * LAKE.ry * rnd(0.2, 0.7);
          spawn('fish', fx, fy, { vx: pick([-1, 1]) * rnd(6, 10), vy: rnd(-26, -18), life: 3, c: pick(['#f2a65a', '#cfd8dc', '#e8772e']), floor: fy });
          spawn('ripple', fx, fy, { life: 1, c: '#d6f6fa' });
        }
      }

      // O que faz cada praça ter vida (como o chafariz de Cataguases):
      // Leopoldina: a retreta tocando no coreto. Itamarati: o borrifo da cachoeira e a fumacinha da usina.
      L.timers.amb -= dt;
      if (L.timers.amb <= 0) {
        const concha = places.find((pl) => pl.kind === 'concha');
        const falls = places.find((pl) => pl.kind === 'cachoeira');
        const usina = places.find((pl) => pl.kind === 'usina');
        if (concha) {
          L.timers.amb = rnd(0.5, 1.1);
          spawn('note', concha.x + rnd(-8, 8), concha.y - 18, { vx: rnd(-5, 5), vy: rnd(-10, -6), life: rnd(1.6, 2.4), c: pick(['#7b4fa0', '#f2b705', '#d64545', '#ffffff']), seed: rnd(0, 6) });
        } else if (falls) {
          L.timers.amb = rnd(0.04, 0.09);
          spawn('drop', falls.x + rnd(-6, 6), falls.y - 6, { vx: rnd(-9, 9), vy: rnd(-16, -8), life: 1.6, c: pick(['#ffffff', '#bfeaf2', '#d6f6fa']), floor: falls.y + rnd(-1, 2) });
          if (usina && Math.random() < 0.08) spawn('dust', usina.x - 14 + rnd(-1, 1), usina.y - 26, { vx: rnd(1, 3), vy: rnd(-5, -3), life: rnd(1.4, 2), c: '#e9eef2' });
        } else L.timers.amb = 5;
      }

      // Passarinhos da cidade: pousam, ciscam, cantam e voam quando alguém chega perto.
      for (const b of L.perchers) {
        if (b.mode === 'fly') {
          const k = clamp((t - b.t0) / 1.3, 0, 1);
          b.x = b.sx + (b.tx - b.sx) * k;
          b.y = b.sy + (b.ty - b.sy) * k - Math.sin(Math.PI * k) * 16;
          if (k >= 1) b.mode = 'perch';
          continue;
        }
        b.peck = Math.max(0, b.peck - dt);
        b.sing = Math.max(0, b.sing - dt);
        if (b.peck <= 0 && Math.random() < dt * 0.6) b.peck = 0.25;
        if (Math.random() < dt * 0.15) b.face *= -1;
        if (!demo && Math.hypot(p.x - b.x, p.y - b.y) < (theme.bird === 'garca' ? 18 : 14)) flyPercher(b, t);
      }

      for (const q of L.particles) {
        q.age += dt;
        if (q.kind === 'drop' || q.kind === 'fish') {
          q.vy += 70 * dt;
          q.x += q.vx * dt;
          q.y += q.vy * dt;
          if (q.vy > 0 && q.y > (q.floor ?? H)) {
            q.age = q.life;
            if (q.kind === 'fish') {
              spawn('ripple', q.x, q.floor!, { life: 1, c: '#d6f6fa' });
              for (let i = 0; i < 3; i++) spawn('drop', q.x, q.floor!, { vx: rnd(-8, 8), vy: rnd(-18, -8), life: 1.2, c: '#bfeaf2', floor: q.floor! });
            }
          }
        } else if (q.kind === 'leaf' || q.kind === 'petal' || q.kind === 'ipe') {
          if (q.y < (q.floor ?? H)) {
            q.x += (q.vx + Math.sin(q.age * 3 + q.seed) * 7) * dt;
            q.y += q.vy * dt;
          } else q.age += dt; // no chão, some mais rápido
        } else if (q.kind === 'note') {
          q.x += (q.vx + Math.sin(q.age * 5 + q.seed) * 6) * dt;
          q.y += q.vy * dt;
        } else {
          q.x += q.vx * dt;
          q.y += q.vy * dt;
        }
      }
      L.particles = L.particles.filter((q) => q.age < q.life);

      render();
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [demo, night, scenery, targets]);

  const p = pos.current;
  const near = demo ? null : (places.find((pl) => Math.abs(p.x - pl.x) < 13 && p.y >= pl.y - 6 && p.y <= pl.y + 12) ?? null);
  const t = clock.current;
  const L = life.current;
  const d = dove.current;

  const closeIntro = () => {
    setIntro(null);
    try {
      localStorage.setItem(introKey, '1');
    } catch {
      /* ignorado */
    }
    viewport.current?.focus({ preventScroll: true });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    if (demo) return;
    const key = e.key.toLowerCase();
    if (intro !== null && introLines) {
      if (key === 'enter' || key === ' ') {
        e.preventDefault();
        if (intro < introLines.length - 1) setIntro(intro + 1);
        else closeIntro();
      }
      return;
    }
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) e.preventDefault();
    if ((key === 'e' || key === 'enter' || key === ' ') && near) return arriveRef.current(near);
    keys.current.add(key);
  };

  // Arrastar move a câmera; um toque curto anda ou interage.
  const onPointerDown = (e: PointerEvent) => {
    if (demo || e.button > 0) return;
    drag.current = { x: e.clientX, y: e.clientY, cx: cam.current.x, cy: cam.current.y, moved: false };
  };
  const onPointerMove = (e: PointerEvent) => {
    const dr = drag.current;
    if (!dr) return;
    const dx = e.clientX - dr.x;
    const dy = e.clientY - dr.y;
    if (!dr.moved && Math.hypot(dx, dy) < 8) return;
    dr.moved = true;
    cam.current.free = true;
    const { s } = size.current;
    cam.current.x = dr.cx - dx / s;
    cam.current.y = dr.cy - dy / s;
  };
  const onPointerUp = () => {
    if (drag.current?.moved) {
      suppress.current = true;
      setTimeout(() => (suppress.current = false), 0);
    }
    drag.current = null;
  };

  const toWorld = (e: MouseEvent) => {
    const r = worldEl.current!.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * W, y: ((e.clientY - r.top) / r.height) * H };
  };

  const onGroundClick = (e: MouseEvent<SVGSVGElement>) => {
    if (suppress.current || demo || intro !== null) return;
    setHint(false);
    const { x, y } = toWorld(e);
    const inLakeNow = lake && inLake(LAKE, x, y);
    if ((y >= geo.riverTop && Math.abs(x - geo.riverX(y)) < RIVER_HALF + 1 && (y < geo.bridge.y0 || y > geo.bridge.y1)) || inLakeNow) {
      sfx('splash');
      spawn('ripple', x, y, { life: 1.1, c: '#d6f6fa' });
      setTimeout(() => spawn('ripple', x, y, { life: 0.9, c: '#d6f6fa' }), 180);
      for (let i = 0; i < 6; i++) spawn('drop', x, y, { vx: rnd(-10, 10), vy: rnd(-26, -14), life: 1.5, c: '#bfeaf2', floor: y });
      // Na represa um peixe salta; no córrego de pedra, pula um sapinho.
      if (inLakeNow) {
        spawn('fish', x, y, { vx: pick([-1, 1]) * rnd(6, 10), vy: rnd(-30, -22), life: 3, c: pick(['#f2a65a', '#cfd8dc', '#e8772e']), floor: y });
      } else if (theme.water === 'corrego' && Math.random() < 0.6) {
        setTimeout(() => sfx('ribbit'), 150);
        spawn('fish', x, y, { vx: pick([-1, 1]) * rnd(10, 14), vy: rnd(-24, -18), life: 3, c: '#4caf50', floor: y });
      }
      return;
    }
    if (y < 48) return;
    spawn('marker', x, y, { life: 0.6, c: '#ffffff' });
    goTo(clamp(x, BOUNDS.x0, BOUNDS.x1), clamp(y, BOUNDS.y0, BOUNDS.y1));
    viewport.current?.focus({ preventScroll: true });
  };

  const tapNpc = (n: Npc) => {
    if (suppress.current || demo) return;
    sfx('pop');
    n.say = pick(night ? NPC_LINES_NIGHT : NPC_LINES_DAY);
    n.sayUntil = t + 2.8;
    n.wait = Math.max(n.wait, 2.4);
  };

  const tapDove = () => {
    if (suppress.current || demo) return;
    sfx('chirp');
    d.mode = 'loop';
    d.t0 = t;
    d.say = pick(DOVE_LINES);
    d.sayUntil = t + 3.2;
    for (let i = 0; i < 5; i++) spawn('spark', d.x + rnd(-4, 4), d.y + rnd(-4, 2), { life: rnd(0.4, 0.8), vy: rnd(-6, -2), vx: rnd(-4, 4), c: '#ffffff' });
  };

  const tapMaster = (pl: Place) => {
    if (suppress.current || demo || !pl.master) return;
    const m = masters.current.get(pl.id);
    if (m) {
      m.say = pick(pl.master.greetings);
      m.until = t + 2.8;
      m.next = t + rnd(6, 10);
    }
    enterPlace(pl);
  };

  const tapFlyer = (f: Flyer) => {
    if (suppress.current || demo) return;
    sfx('chirp');
    f.flee = 1.4;
    f.rest = 0;
    f.tx = clamp(f.x + rnd(-60, 60), 10, W - 10);
    f.ty = clamp(f.y - rnd(10, 30), 54, H - 4);
    for (let i = 0; i < 4; i++) spawn('spark', f.x, f.y, { life: rnd(0.4, 0.7), vx: rnd(-6, 6), vy: rnd(-6, 2), c: f.c });
  };

  // Profundidade: quem está mais embaixo na tela é desenhado por cima.
  const entities: { key: string; y: number; node: ReactNode }[] = [
    ...places.map((pl) => ({
      key: pl.id,
      y: pl.y,
      node: (
        <g className={pl.master && !pl.soon ? 'cw-featured' : undefined} onPointerEnter={() => setHover(pl.id)} onPointerLeave={() => setHover((h) => (h === pl.id ? null : h))}>
          <Building p={pl} night={night} onEnter={enterPlace} highlight={near?.id === pl.id} noSign />
        </g>
      ),
    })),
    ...scenery.trees.map((tr) => ({
      key: `t${tr.x}:${tr.y}`,
      y: tr.y,
      node: <CityTree x={tr.x} y={tr.y} dur={tr.dur} delay={tr.delay} shaking={shaking === `${tr.x}:${tr.y}`} ipe={tr.ipe} onTap={tapTree} />,
    })),
    ...scenery.lamps.map((l) => ({ key: `l${l.x}`, y: l.y, node: <Lamp x={l.x} y={l.y} night={night} style={geo.paving} /> })),
    ...places
      .filter((pl) => pl.master && !pl.soon)
      .map((pl) => {
        const m = masters.current.get(pl.id);
        const waving = !!m?.say && m.until > t;
        const frame: MasterFrame = waving && Math.sin(t * 12) > 0 ? 'wave' : m && t > m.blink && t < m.blink + 0.16 ? 'blink' : 'stand';
        return {
          key: `m${pl.id}`,
          y: pl.y + 4,
          node: (
            <g
              className="cw-tap"
              onClick={(e) => {
                e.stopPropagation();
                tapMaster(pl);
              }}
              role="button"
              aria-label={`Conversar com ${pl.master!.name}`}
            >
              <MasterSprite id={pl.id} x={pl.x + masterSpot(pl)} y={pl.y + 4} frame={frame} />
            </g>
          ),
        };
      }),
    ...L.npcs.map((n) => ({
      key: `n${n.id}`,
      y: n.y,
      node: (
        <g
          className="cw-tap"
          onClick={(e) => {
            e.stopPropagation();
            tapNpc(n);
          }}
        >
          <Character x={n.x} y={n.y} config={n.config} frame={n.walk > 0 ? ((Math.floor(n.walk / 0.17) % 2) + 1) as 1 | 2 : 0} />
        </g>
      ),
    })),
    ...(demo ? [] : [{ key: 'me', y: p.y + 0.1, node: <Character x={p.x} y={p.y} config={hero} frame={frame.current} me /> }]),
  ].sort((a, b) => a.y - b.y);

  const pct = (x: number, y: number) => ({ left: `${(x / W) * 100}%`, top: `${(y / H) * 100}%` });
  const flap = d.landed ? false : Math.sin(t * (d.mode === 'loop' ? 30 : 20) + Math.sin(t * 3) * 2) > 0;
  const soonNow = soon && soon.until > t ? soon.p : null;

  return (
    <div
      className={`cw time-${time} ${demo ? 'demo' : ''}`}
      ref={viewport}
      tabIndex={demo ? -1 : 0}
      onKeyDown={onKeyDown}
      onKeyUp={(e) => keys.current.delete(e.key.toLowerCase())}
      onBlur={() => keys.current.clear()}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      aria-label={`Mapa de ${city.name}: toque no chão para andar e nos lugares para visitar`}
    >
      <div className="cw-world" ref={worldEl} style={{ width: W * scale, height: H * scale }}>
        <svg className="cw-canvas" viewBox={`0 0 ${W} ${H}`} shapeRendering="crispEdges" onClick={onGroundClick}>
          <Backdrop time={time} farRef={farRef} scenery={scenery} theme={theme} />
          <g ref={cloudRef}>
            {L.clouds.map((cl, i) => (
              <g key={i} fill={night ? '#3a5068' : time === 'dusk' ? '#ffe3d6' : '#ffffff'} opacity={night ? 0.55 : 0.92}>
                <rect x={cl.x} y={cl.y} width={cl.w} height={5} />
                <rect x={cl.x + cl.w * 0.2} y={cl.y - 4} width={cl.w * 0.45} height={4} />
                <rect x={cl.x + cl.w * 0.55} y={cl.y - 2} width={cl.w * 0.3} height={2} />
                <rect x={cl.x + 2} y={cl.y + 5} width={cl.w - 4} height={1} fill={night ? '#2c3e52' : '#d6e8f0'} />
              </g>
            ))}
          </g>
          {L.flocks.map((f) =>
            f.birds.map((b, i) => {
              const up = Math.sin(t * 14 + b.ph) > 0;
              const x = f.x + b.dx;
              const y = f.y + b.dy;
              return (
                <g key={`${f.id}-${i}`} fill={night ? '#9fb3c8' : '#1b2b33'}>
                  <rect x={x} y={y} width={1} height={1} />
                  <rect x={x - 2} y={up ? y - 1 : y + 1} width={2} height={1} />
                  <rect x={x + 1} y={up ? y - 1 : y + 1} width={2} height={1} />
                </g>
              );
            }),
          )}
          <Ground places={places} scenery={scenery} theme={theme} geo={geo} />
          {/* Sombras das nuvens passando pelo chão */}
          {!night &&
            L.clouds.map((cl, i) => <rect key={i} className="cw-cloud-shadow" x={cl.x * 1.1 + 10} y={70 + cl.y * 4} width={cl.w * 1.4} height={9} fill="#0b3a20" opacity={0.07} />)}
          <Meadow scenery={scenery} />
          {entities.map((e) => (
            <g key={e.key}>{e.node}</g>
          ))}

          {/* Partículas */}
          {L.particles.map((q) => {
            const fade = 1 - q.age / q.life;
            switch (q.kind) {
              case 'ripple': {
                const r = 2 + q.age * 11;
                return <ellipse key={q.id} cx={q.x} cy={q.y} rx={r} ry={r * 0.45} fill="none" stroke={q.c} strokeWidth={0.7} opacity={fade} />;
              }
              case 'marker': {
                const r = 1.5 + q.age * 9;
                return <ellipse key={q.id} cx={q.x} cy={q.y} rx={r} ry={r * 0.5} fill="none" stroke={q.c} strokeWidth={0.8} opacity={fade} />;
              }
              case 'note':
                return (
                  <g key={q.id} fill={q.c} opacity={Math.min(1, fade * 1.5)}>
                    <rect x={q.x} y={q.y + 3} width={2} height={2} />
                    <rect x={q.x + 1.5} y={q.y} width={0.8} height={4} />
                    <rect x={q.x + 1.5} y={q.y} width={2} height={0.8} />
                  </g>
                );
              case 'leaf':
              case 'petal':
              case 'ipe': {
                const flat = Math.sin(q.age * 6 + q.seed) > 0;
                return <rect key={q.id} x={q.x} y={q.y} width={flat ? 2 : 1} height={flat ? 1 : 2} fill={q.kind === 'petal' ? '#ec9ab0' : q.c} opacity={Math.min(1, fade * 2)} />;
              }
              case 'fish': {
                const dir = q.vx >= 0 ? 1 : -1;
                return (
                  <g key={q.id}>
                    <rect x={q.x - 1.5} y={q.y - 0.5} width={3} height={1.5} fill={q.c} />
                    <rect x={dir > 0 ? q.x - 3 : q.x + 1.5} y={q.y - (q.vy < 0 ? 0 : 1)} width={1.5} height={1.5} fill={q.c} />
                    <rect x={q.x + dir} y={q.y - 0.5} width={0.6} height={0.6} fill="#1b2b33" />
                  </g>
                );
              }
              case 'dust':
                return <rect key={q.id} x={q.x} y={q.y} width={2} height={1} fill={q.c} opacity={fade * 0.9} />;
              default:
                return <rect key={q.id} x={q.x} y={q.y} width={1} height={1} fill={q.c} opacity={q.kind === 'spark' ? Math.sin((q.age / q.life) * Math.PI) : 1} />;
            }
          })}

          {/* Assum-pretos (Leopoldina) e garças (Itamarati) */}
          {L.perchers.map((b) => {
            const flying = b.mode === 'fly';
            const up = Math.sin(t * 18 + b.id) > 0;
            const dy = b.peck > 0.12 ? 1 : 0;
            return (
              <g
                key={b.id}
                className="cw-tap"
                onClick={(e) => {
                  e.stopPropagation();
                  tapPercher(b);
                }}
                role="button"
                aria-label={theme.bird === 'garca' ? 'Garça' : 'Assum-preto'}
              >
                <rect x={b.x - 5} y={b.y - 10} width={10} height={11} fill="transparent" />
                {theme.bird === 'garca' ? (
                  <g transform={`translate(${b.x.toFixed(2)} ${b.y.toFixed(2)}) scale(${b.face} 1)`}>
                    {!flying && <ellipse cx={0} cy={0.5} rx={3} ry={0.8} fill="#000" opacity={0.15} />}
                    {!flying && <rect x={-0.5} y={-4} width={0.6} height={4} fill="#e8a33a" />}
                    {!flying && <rect x={0.6} y={-4} width={0.6} height={4} fill="#e8a33a" />}
                    <rect x={-3} y={-7} width={5} height={3} fill="#ffffff" />
                    <rect x={-3.5} y={-6} width={1} height={1.5} fill="#e9eef2" />
                    <rect x={1.5} y={-10 + dy} width={1} height={4} fill="#ffffff" />
                    <rect x={1.5} y={-11 + dy} width={2} height={1.5} fill="#ffffff" />
                    <rect x={3.5} y={-10.5 + dy} width={2} height={0.6} fill="#f2b705" />
                    <rect x={2.5} y={-10.8 + dy} width={0.5} height={0.5} fill="#1b2b33" />
                    {flying && <rect x={-4} y={up ? -10 : -5} width={6} height={1.2} fill="#f4f4f4" />}
                  </g>
                ) : (
                  <g transform={`translate(${b.x.toFixed(2)} ${b.y.toFixed(2)}) scale(${b.face} 1)`}>
                    <rect x={-2} y={-3 + dy} width={3} height={2} fill="#14110f" />
                    <rect x={0.5} y={-4 + dy} width={2} height={1.5} fill="#14110f" />
                    <rect x={2.5} y={-3.5 + dy} width={1} height={0.6} fill="#3c4a52" />
                    <rect x={1.6} y={-3.7 + dy} width={0.5} height={0.5} fill="#f2b705" />
                    <rect x={-3} y={-2.5 + dy} width={1.2} height={0.8} fill="#14110f" />
                    {flying ? <rect x={-2} y={up ? -5 : -1.5} width={3} height={0.8} fill="#2a2420" /> : <rect x={-0.5} y={-1 + dy} width={0.5} height={1} fill="#3c4a52" />}
                    {b.sing > 0 && <rect x={2.6} y={-4.4} width={0.8} height={0.6} fill="#d64545" />}
                  </g>
                )}
              </g>
            );
          })}

          {/* Borboletas */}
          {!night &&
            L.flyers.map((f) => {
              const open = f.rest > 0 ? Math.sin(t * 2 + f.phase) > 0.6 : Math.sin(t * 26 + f.phase) > 0;
              const by = f.y + (f.rest > 0 ? 0 : Math.sin(t * 4 + f.phase) * 0.6);
              return (
                <g
                  key={f.id}
                  className="cw-tap"
                  onClick={(e) => {
                    e.stopPropagation();
                    tapFlyer(f);
                  }}
                >
                  <rect x={f.x - 4} y={by - 4} width={9} height={8} fill="transparent" />
                  {open ? (
                    <>
                      <rect x={f.x - 2} y={by - 1} width={2} height={2} fill={f.c} />
                      <rect x={f.x + 1} y={by - 1} width={2} height={2} fill={f.c} />
                      <rect x={f.x - 2} y={by + 1} width={1} height={1} fill={f.c} />
                      <rect x={f.x + 2} y={by + 1} width={1} height={1} fill={f.c} />
                    </>
                  ) : (
                    <rect x={f.x - 1} y={by - 2} width={1} height={2} fill={f.c} />
                  )}
                  <rect x={f.x} y={by - 1} width={1} height={2} fill="#1b2b33" />
                </g>
              );
            })}

          {/* Pomba */}
          {(() => {
            const groundY = d.mode === 'perch' ? p.y + 1 : p.y;
            const lift = Math.max(0, groundY - d.y);
            return (
              <g
                className="cw-tap"
                onClick={(e) => {
                  e.stopPropagation();
                  tapDove();
                }}
              >
                {!demo && <ellipse cx={d.x} cy={groundY} rx={Math.max(1.5, 4 - lift * 0.08)} ry={1} fill="#000" opacity={Math.max(0.05, 0.2 - lift * 0.006)} />}
                <g transform={`translate(${d.x.toFixed(2)} ${(d.y - 10 + (d.peck > 0 ? 1 : 0)).toFixed(2)}) scale(${d.face * 0.7} 0.7) translate(-8 0)`}>
                  <rect x={0} y={0} width={16} height={14} fill="transparent" />
                  <Pixels runs={flap ? birdUp : birdDown} />
                </g>
              </g>
            );
          })()}

          {night && <rect className="night-tint" width={W} height={H} fill="#0d1b2e" opacity={0.3} pointerEvents="none" />}
          {/* Luzes por cima da noite: postes e vagalumes */}
          {night && (
            <g pointerEvents="none">
              {scenery.lamps.map((l, i) => (
                // Em Itamarati as luzes acendem uma a uma quando o mapa abre (a água da usina virando luz).
                <g key={l.x} className={lake ? 'cw-lightup' : undefined} style={lake ? { animationDelay: `${0.8 + i * 0.55}s` } : undefined}>
                  <circle className="cw-glow" cx={l.x + (geo.paving === 'pedra' ? 3.5 : geo.paving === 'barro' ? 4.5 : 0.5)} cy={l.y - (geo.paving === 'pedra' ? 10 : geo.paving === 'barro' ? 13 : 17)} r={13} fill="url(#cw-glow)" style={{ animationDuration: `${l.dur}s` }} />
                </g>
              ))}
              {scenery.lamps.map((l) => (
                <ellipse key={`g${l.x}`} cx={l.x + 0.5} cy={l.y + 1} rx={10} ry={3} fill="#ffe9a8" opacity={0.16} />
              ))}
              {L.glows.map((g, i) => {
                const a = Math.max(0, Math.sin(t * g.f + g.ph));
                return (
                  <g key={i} opacity={a}>
                    <circle cx={g.x} cy={g.y} r={2.2} fill="#fff59a" opacity={0.25} />
                    <rect x={g.x - 0.5} y={g.y - 0.5} width={1} height={1} fill="#fffbd0" />
                  </g>
                );
              })}
            </g>
          )}
        </svg>

        {/* Placas fixas (não se mexem) e balões de fala */}
        {places.map((pl) => (
          <div key={pl.id} className={`cw-label ${pl.soon ? 'soon' : ''} ${near?.id === pl.id || hover === pl.id ? 'show' : ''}`} style={pct(pl.x, pl.y + (pl.kind === 'church' ? 11 : pl.kind === 'mestre' ? 7 : pl.kind === 'bridge' ? 18 : 4))}>
            {pl.label}
          </div>
        ))}
        {L.npcs
          .filter((n) => n.say && n.sayUntil > t)
          .map((n) => (
            <div key={n.id} className="cw-bubble" style={pct(n.x, n.y - 17)}>
              {n.say}
            </div>
          ))}
        {places.map((pl) => {
          const m = masters.current.get(pl.id);
          if (!pl.master || !m?.say || m.until <= t) return null;
          return (
            <div key={`m${pl.id}`} className="cw-bubble mestre" style={{ ...pct(pl.x + masterSpot(pl), pl.y - 14), background: pl.master.soft }}>
              {m.say}
            </div>
          );
        })}
        {d.say && d.sayUntil > t && (
          <div className="cw-bubble dove" style={pct(d.x, d.y - 12)}>
            {d.say}
          </div>
        )}
        {soonNow && (
          <div className="cw-bubble soon" style={pct(soonNow.x, soonNow.y - 34)}>
            🔨 Em breve!
          </div>
        )}
      </div>

      {!demo &&
        intro === null &&
        places
          .filter((pl) => !pl.soon)
          .map((pl) => {
            const { vw, vh, s } = size.current;
            const sx = (pl.x - cam.current.x) * s;
            const sy = (pl.y - 22 - cam.current.y) * s;
            if (sx > 0 && sx < vw && sy > 0 && sy < vh) return null;
            const m = 60;
            const x = clamp(sx, m, vw - m);
            const y = clamp(sy, 120, vh - 70);
            const ang = Math.atan2(sy - y, sx - x);
            return (
              <button
                key={pl.id}
                className="cw-pointer"
                style={{ left: x, top: y }}
                onClick={() => {
                  sfx('pop');
                  enterPlace(pl);
                }}
                aria-label={`Ir para ${pl.label}`}
              >
                <PixelIcon name={pl.icon} size={22} />
                <span className="cw-pointer-dir" style={{ transform: `rotate(${ang}rad)` }} aria-hidden>
                  <i />
                </span>
              </button>
            );
          })}

      {children}

      {arrival && (
        <div className="cw-arrival" style={{ '--city-c': city.color } as CSSProperties} aria-hidden>
          <span className="cw-arrival-small">Bem-vindo a</span>
          <strong>{city.name}</strong>
          <span className="cw-arrival-small">{city.slogan}</span>
        </div>
      )}

      {!demo && near && !near.soon && intro === null && (
        <button className="cw-prompt" onClick={() => arriveRef.current(near)}>
          <PixelIcon name={near.icon} size={22} />
          <span>{near.label}</span>
          <strong>{near.master ? 'Conversar ▶' : 'Entrar ▶'}</strong>
        </button>
      )}
      {!demo && !near && intro === null && hint && <div className="cw-hint">Toque no chão para andar · toque nos lugares para explorar</div>}
      {intro !== null && introLines && (
        <div className="cw-dialogue">
          <Dialogue key={intro} text={introLines[intro]}>
            {intro < introLines.length - 1 ? (
              <button className="btn accent sm" onClick={() => setIntro(intro + 1)}>
                Próximo ›
              </button>
            ) : (
              <button className="btn accent sm" onClick={closeIntro}>
                Vamos lá ›
              </button>
            )}
            <button className="btn ghost sm" onClick={closeIntro}>
              Pular
            </button>
          </Dialogue>
        </div>
      )}
    </div>
  );
}
