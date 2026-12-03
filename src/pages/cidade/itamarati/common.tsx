import { memo, type ReactNode } from 'react';
import { seeded, shade } from '../../../lib/pixel';
import { r } from '../sceneArt';
import { INK } from '../sceneKit';

/*
 * Peças de desenho das cenas de Itamarati de Minas: a mata atlântica em pixel arte (copas redondas de
 * vários verdes, com ipês amarelos e quaresmeiras roxas no meio), o tucano, o carro visto de frente e a
 * janela em arco dos prédios antigos.
 */

/** Ruído fixo entre 0 e 1 (o mesmo número dá sempre o mesmo valor). */
export const hash = (n: number) => {
  const s = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

export const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

/** Uma copa redonda da mata: `k` é o tom (0 = mais escuro, 3 = mais claro); `f` é flor (1 ipê, 2 quaresmeira, 3 primavera). */
export interface Leaf {
  x: number;
  y: number;
  r: number;
  k: number;
  f: number;
}

export const GREENS_DAY = ['#1f6b3f', '#2a7f45', '#3a9a4a', '#4caf5a'];
export const GREENS_NIGHT = ['#0f3424', '#143d2a', '#184a31', '#1d5536'];
const FLOWERS = ['', '#f2c230', '#a066c8', '#e0559a'];

/**
 * Mata ao longo de uma linha de topo `top(x)`: tufos escuros lá dentro e, por cima, três fileiras de
 * copas (as de cima mais claras). `skip` deixa buracos (onde há uma represa, uma cachoeira...).
 */
export function forest(seed: number, x0: number, x1: number, top: (x: number) => number, bottom: number, skip?: (x: number) => boolean): Leaf[] {
  const rand = seeded(seed);
  const out: Leaf[] = [];
  for (let x = x0; x < x1; x += 7 + rand() * 6) {
    if (skip?.(x)) continue;
    for (let y = top(x) + 12 + rand() * 6; y < bottom - 3; y += 8 + rand() * 6) out.push({ x: x + rand() * 4, y, r: 3.5 + rand() * 3, k: rand() < 0.55 ? 0 : 1, f: 0 });
  }
  for (let row = 0; row < 3; row++)
    for (let x = x0; x < x1; x += 4 + rand() * 4) {
      if (skip?.(x)) continue;
      const c = rand();
      out.push({ x: x + rand() * 2, y: top(x) + 2 + row * 4 + rand() * 2, r: 3 + rand() * 3, k: clamp(3 - row - (rand() < 0.35 ? 1 : 0), 0, 3), f: c > 0.965 ? 1 : c > 0.935 ? 2 : 0 });
    }
  return out;
}

/** Copas soltas em volta de um ponto (a copa de uma árvore sozinha). */
export function crown(seed: number, cx: number, cy: number, w: number, h: number, n = 9, flower = 0): Leaf[] {
  const rand = seeded(seed);
  return Array.from({ length: n }, () => {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand());
    return { x: cx + Math.cos(a) * d * w, y: cy + Math.sin(a) * d * h, r: 3 + rand() * 2.5, k: clamp(Math.round(1 + (1 - Math.sin(a)) * 0.9 + rand() * 0.4), 0, 3), f: flower && rand() < 0.45 ? flower : 0 };
  }).sort((a, b) => a.y - b.y);
}

/** Corpo da mata (de `top(x)` até embaixo), por trás das copas. */
export function forestPath(x0: number, x1: number, top: (x: number) => number, bottom: number) {
  let d = `M${x0} ${bottom}`;
  for (let x = x0; x <= x1; x += 4) d += ` L${x} ${(top(x) + 5).toFixed(1)}`;
  return `${d} L${x1} ${bottom} Z`;
}

/** Desenho (guardado: não muda a cada quadro) de um monte de copas. */
export const Canopy = memo(function Canopy({ leaves, night, path, dim = 0 }: { leaves: Leaf[]; night: boolean; path?: string; dim?: number }) {
  const greens = night ? GREENS_NIGHT : GREENS_DAY;
  const tone = (k: number) => (dim ? shade(greens[k], -dim) : greens[k]);
  const out: ReactNode[] = [];
  if (path) out.push(<path key="body" d={path} fill={tone(0)} />);
  leaves.forEach((l, i) => {
    const fill = tone(l.k);
    out.push(<circle key={i} cx={l.x.toFixed(1)} cy={l.y.toFixed(1)} r={l.r.toFixed(1)} fill={fill} stroke={shade(fill, -0.32)} strokeWidth={0.7} />);
    if (!night && l.k >= 2 && i % 3 !== 0) out.push(<circle key={`h${i}`} cx={(l.x - l.r * 0.3).toFixed(1)} cy={(l.y - l.r * 0.35).toFixed(1)} r={(l.r * 0.45).toFixed(1)} fill={shade(fill, 0.16)} />);
    // Árvore florida: a copa fica salpicada de florzinhas (mais em cima, onde bate o sol)
    if (l.f) {
      const fc = night ? shade(FLOWERS[l.f], -0.45) : FLOWERS[l.f];
      for (let j = 0; j < 16; j++) {
        const a = hash(i * 31 + j) * Math.PI * 2;
        const d = Math.sqrt(hash(i * 17 + j * 3)) * l.r * 0.8;
        const s = j % 3 ? 1.8 : 2.4;
        const x = l.x + Math.cos(a) * d - s / 2;
        const y = l.y + Math.sin(a) * d * 0.9 - l.r * 0.15 - s / 2;
        out.push(<rect key={`f${i}:${j}`} x={x.toFixed(1)} y={y.toFixed(1)} width={s} height={s} fill={j % 5 === 4 ? shade(fc, 0.25) : j % 7 === 6 ? shade(fc, -0.15) : fc} />);
      }
    }
  });
  return <g>{out}</g>;
});

/**
 * Janela em arco com caixilho branco (prédios antigos): o vidro acende (`gl`) à noite.
 * `x, y` é o canto de cima; o arco ocupa a primeira linha.
 */
export function archWin(out: ReactNode[], x: number, y: number, w: number, h: number, gl: string, frame = '#f7f2e6') {
  out.push(r(x + 1, y - 1, w - 2, 1, INK), r(x - 1, y + 1, w + 2, h, INK), r(x, y, w, 1, INK));
  out.push(r(x + 1, y, w - 2, 1, frame), r(x, y + 1, w, h - 1, frame));
  out.push(r(x + 2, y + 1, w - 4, 1, gl), r(x + 1, y + 2, w - 2, h - 3, gl));
  out.push(r(x + w / 2 - 0.5, y + 1, 1, h - 2, frame), r(x + 1, y + Math.round(h * 0.42), w - 2, 0.8, frame));
}

/** Tucano (bico laranja enorme, papo branco, olho azul): pousado ou voando. `dir` = 1 olha para a direita. */
export function Toucan({ x, y, fly = false, t = 0, dir = 1 }: { x: number; y: number; fly?: boolean; t?: number; dir?: 1 | -1 }) {
  const up = fly && Math.sin(t * 18) > 0;
  const body = '#121a1f';
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${dir} 1)`}>
      {r(-7, -4, 4, 2, body)}
      {r(-4, -8, 6, 7, body)}
      {r(-4, -2, 2, 1, '#d64545')}
      {r(0, -8, 2.5, 4, '#f7f2e6')}
      {r(0, -4.5, 2.5, 1, '#f2c230')}
      {r(-1, -10, 4, 3, body)}
      {r(1.2, -9.4, 1.4, 1.4, '#4fb0e0')}
      {r(1.6, -9, 0.6, 0.6, INK)}
      {r(3, -10, 5, 1.6, '#f28a1e')}
      {r(3, -8.4, 4, 1, '#f2c230')}
      {r(7.5, -10, 1.2, 1.8, INK)}
      {fly ? r(-4, up ? -13 : -6, 5, up ? 4 : 2, '#26323a') : r(-4, -7, 4, 4, '#26323a')}
      {!fly && r(-1, -1, 1, 1, '#5a6a74')}
      {!fly && r(1, -1, 1, 1, '#5a6a74')}
    </g>
  );
}

/** Carro visto de frente (vindo pela estrada em perspectiva); `y` é onde as rodas tocam o chão. */
export function CarFront({ x, y, s, color, lights }: { x: number; y: number; s: number; color: string; lights?: boolean }) {
  return (
    <g transform={`translate(${x.toFixed(2)} ${y.toFixed(2)}) scale(${s.toFixed(3)})`}>
      <ellipse cx={0} cy={0} rx={12} ry={1.6} fill="#000" opacity={0.2} />
      {r(-11, -10, 22, 8, INK)}
      {r(-8, -15, 16, 6, INK)}
      {r(-10, -9, 20, 6, color)}
      {r(-7, -14, 14, 5, color)}
      {r(-6, -13.5, 12, 3.5, '#9cc9e0')}
      {r(-6, -13.5, 4, 3.5, '#cfe8f4')}
      {r(-9, -7.5, 3, 2, lights ? '#fff3b0' : '#e9eef2')}
      {r(6, -7.5, 3, 2, lights ? '#fff3b0' : '#e9eef2')}
      {r(-3, -7, 6, 2, '#2a3a44')}
      {r(-10, -3.5, 20, 1.5, '#c9ced2')}
      {r(-2, -4.8, 4, 1.3, '#f7f7f2')}
      {r(-10, -2, 4, 2, INK)}
      {r(6, -2, 4, 2, INK)}
      {lights && <circle cx={0} cy={-6} r={16} fill="url(#ts-glow)" opacity={0.7} />}
    </g>
  );
}

/** Largura de um texto na fonte de placas (3×5; I tem 1, W tem 5, espaço tem 2). */
export function textW(text: string) {
  let w = -1;
  for (const ch of text) w += (ch === 'I' ? 1 : ch === 'W' ? 5 : ch === ' ' ? 2 : 3) + 1;
  return w;
}
