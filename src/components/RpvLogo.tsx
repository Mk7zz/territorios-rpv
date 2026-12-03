import type { ReactNode } from 'react';

/*
 * Logo do Rio Pomba Valley redesenhado em pixel arte para as telas do menu: as montanhas verdes
 * em facetas com a rede de pontos (que piscam), o rio azul-esverdeado descendo a serra e o texto
 * em tons claros sobre o fundo escuro do menu.
 */

const W = 64;
const H = 24;
const LIGHT = '#fffdf5';
const TEAL = '#1fa39a';
const TEAL_L = '#3cc4b4';

/** Serra: três picos (esquerda, o mais alto no meio e o da direita). */
const PEAKS: [x: number, top: number, slope: number][] = [
  [15, 9, 0.95],
  [31, 1, 1.05],
  [48, 6, 0.9],
];
const ridge = (x: number) => Math.min(...PEAKS.map(([px, py, s]) => py + Math.abs(x + 0.5 - px) * s));
const riverX = (y: number) => 35 + (y - 7) * 1.25 + Math.sin((y - 7) / 3.2) * 2.4;

/** Cor de cada pixel da serra: lado de luz (esquerda do pico) mais claro, lado de sombra mais escuro, com facetas. */
function mountainColor(x: number, y: number): string | null {
  if (y < ridge(x)) return null;
  if (y >= 7 && Math.abs(x + 0.5 - riverX(y)) < 1.6 + (y - 7) * 0.06) return y % 5 === 0 ? TEAL_L : TEAL;
  const [px, py] = PEAKS.reduce((best, p) => (p[1] + Math.abs(x + 0.5 - p[0]) * p[2] < best[1] + Math.abs(x + 0.5 - best[0]) * best[2] ? p : best));
  const left = x + 0.5 < px;
  // Faceta: uma linha do pico até a base divide cada lado em dois tons.
  const facet = (x + 0.5 - px) * 2 + (y - py) * (left ? 0.9 : -0.9) > 0;
  if (left) return facet ? '#8fcf4a' : '#b5dd5a';
  return facet ? '#3a9a3a' : '#5cb544';
}

/** Rede de pontos sobre a serra (os nós piscam um de cada vez). */
const NODES: [number, number][] = [
  [31, 2],
  [23, 9],
  [39, 9],
  [12, 14],
  [29, 15],
  [49, 8],
  [56, 15],
];
const LINKS: [number, number][] = [
  [0, 1],
  [0, 2],
  [1, 3],
  [1, 4],
  [2, 4],
  [2, 5],
  [5, 6],
];

/** Linha de pixels entre dois pontos (Bresenham). */
function line([x0, y0]: [number, number], [x1, y1]: [number, number]) {
  const pts: [number, number][] = [];
  const dx = Math.abs(x1 - x0);
  const dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1;
  const sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  let x = x0;
  let y = y0;
  for (;;) {
    pts.push([x, y]);
    if (x === x1 && y === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) {
      err += dy;
      x += sx;
    }
    if (e2 <= dx) {
      err += dx;
      y += sy;
    }
  }
  return pts;
}

/** Letras em pixel: 5x7 (grandes) e 3x5 (pequenas, para o "MG.BR"). */
const BIG: Record<string, string[]> = {
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  I: ['111', '010', '010', '010', '010', '010', '111'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
  P: ['11110', '10001', '10001', '11110', '10000', '10000', '10000'],
  M: ['10001', '11011', '10101', '10101', '10001', '10001', '10001'],
  B: ['11110', '10001', '10001', '11110', '10001', '10001', '11110'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  V: ['10001', '10001', '10001', '10001', '10001', '01010', '00100'],
  L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
  E: ['11111', '10000', '10000', '11110', '10000', '10000', '11111'],
  Y: ['10001', '10001', '01010', '00100', '00100', '00100', '00100'],
  ' ': ['00', '00', '00', '00', '00', '00', '00'],
};
const SMALL: Record<string, string[]> = {
  M: ['101', '111', '111', '101', '101'],
  G: ['011', '100', '101', '101', '011'],
  '.': ['0', '0', '0', '0', '1'],
  B: ['110', '101', '110', '101', '110'],
  R: ['110', '101', '110', '101', '101'],
};

/** Escreve um texto em pixels; `bold` engrossa cada traço um pixel para a direita. Devolve a largura. */
function text(out: ReactNode[], key: string, str: string, x: number, y: number, fill: string, font: Record<string, string[]>, bold = false): number {
  let cx = x;
  for (const ch of str) {
    const g = font[ch];
    g.forEach((row, r) =>
      [...row].forEach((c, k) => {
        if (c === '1') out.push(<rect key={`${key}${cx}:${r}:${k}`} x={cx + k} y={y + r} width={bold ? 2 : 1} height={1} fill={fill} />);
      }),
    );
    cx += g[0].length + (bold ? 2 : 1);
  }
  return cx - x - 1;
}

/** Largura de um texto (sem desenhar). */
const measure = (str: string, font: Record<string, string[]>, bold = false) => [...str].reduce((w, ch) => w + font[ch][0].length + (bold ? 2 : 1), 0) - 1;

export function RpvPixelLogo({ className }: { className?: string }) {
  const out: ReactNode[] = [];
  const PAD = 5;
  const VW = W + PAD * 2;
  // Serra com as facetas e o rio
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const c = mountainColor(x, y);
      if (c) out.push(<rect key={`m${x}:${y}`} x={PAD + x} y={PAD + y} width={1} height={1} fill={c} />);
    }
  // Rede: linhas claras e os nós brancos que piscam
  for (const [a, b] of LINKS)
    for (const [x, y] of line(NODES[a], NODES[b])) if (mountainColor(x, y)) out.push(<rect key={`l${a}${b}:${x}:${y}`} x={PAD + x} y={PAD + y} width={1} height={1} fill="#ffffff" opacity={0.55} />);
  NODES.forEach(([x, y], i) =>
    out.push(<rect key={`n${i}`} className="rpv-node" x={PAD + x - 0.5} y={PAD + y - 0.5} width={2} height={2} fill="#ffffff" style={{ animationDelay: `${i * 0.35}s` }} />),
  );
  // RIO POMBA, a linha e VALLEY | MG.BR
  const t1 = 'RIO POMBA';
  const w1 = measure(t1, BIG, true);
  const y1 = PAD + H + 3;
  text(out, 't1', t1, PAD + Math.round((W - w1) / 2), y1, LIGHT, BIG, true);
  out.push(<rect key="rule" x={PAD + 2} y={y1 + 9} width={W - 4} height={1} fill={TEAL_L} />);
  const w2 = measure('VALLEY', BIG);
  const w3 = measure('MG.BR', SMALL);
  const total = w2 + 3 + 1 + 3 + w3;
  const x2 = PAD + Math.round((W - total) / 2);
  const y2 = y1 + 12;
  text(out, 't2', 'VALLEY', x2, y2, TEAL_L, BIG);
  out.push(<rect key="bar" x={x2 + w2 + 3} y={y2} width={1} height={7} fill={LIGHT} />);
  text(out, 't3', 'MG.BR', x2 + w2 + 7, y2 + 2, LIGHT, SMALL);
  const VH = y2 + 7 + PAD;
  return (
    <svg className={className} viewBox={`0 0 ${VW} ${VH}`} shapeRendering="crispEdges" role="img" aria-label="Rio Pomba Valley">
      {out}
    </svg>
  );
}
