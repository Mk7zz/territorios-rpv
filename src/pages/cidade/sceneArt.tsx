import type { ReactNode } from 'react';
import { INK } from './sceneKit';
import type { Prop } from './TownScene';

/*
 * Peças de desenho das cenas dos pontos focais de Leopoldina e Itamarati (pixel arte em retângulos):
 * retângulos com e sem contorno, sombras, telhas, cerca viva, postes, bancos, canteiros, pombas,
 * passarinhos, ciprestes e bandeiras que tremulam.
 */

export const r = (x: number, y: number, w: number, h: number, fill: string, opacity?: number) => <rect key={`${x}:${y}:${w}:${h}:${fill}`} x={x} y={y} width={w} height={h} fill={fill} opacity={opacity} />;
/** Retângulo com contorno escuro (estilo adesivo). */
export const b = (x: number, y: number, w: number, h: number, fill: string) => (
  <g key={`b${x}:${y}:${w}:${h}`}>
    <rect x={x - 1} y={y - 1} width={w + 2} height={h + 2} fill={INK} />
    <rect x={x} y={y} width={w} height={h} fill={fill} />
  </g>
);
export const glass = (night: boolean, lit = false) => (night || lit ? '#ffd76a' : '#4f6d7a');
/** Sombra (preto transparente): debaixo de telhados e cornijas, no lado escuro dos volumes e no chão. */
export const sh = (x: number, y: number, w: number, h: number, o = 0.16) => r(x, y, w, h, '#000000', o);
/** Telhas: fileiras de traços curtos e desencontrados sobre um telhado em degraus. */
export function tiles(out: ReactNode[], x0: number, top: number, w: number, rows: number, dy: number, inset: number, c: string) {
  for (let i = 0; i < rows; i++) {
    const y = top - i * dy;
    const x = x0 + i * inset;
    const ww = w - i * inset * 2;
    for (let k = (i % 2) * 2; k < ww - 1; k += 4) out.push(r(x + k, y, 0.8, dy, c));
  }
}
/** Arbusto aparado (cerca viva) com florzinhas. */
export function hedge(out: ReactNode[], x: number, ground: number, w: number, flowers: string[] = []) {
  out.push(b(x, ground - 6, w, 6, '#3a8a35'), r(x, ground - 6, w, 1.5, '#5aa84a'), sh(x, ground - 2, w, 2, 0.18));
  for (let k = 0; k < w - 2; k += 5) out.push(r(x + 1 + k, ground - 4.5 + (k % 3), 1.5, 1.5, '#2f6b3a'));
  flowers.forEach((c, i) => out.push(r(x + 2 + ((i * 7) % Math.max(3, w - 4)), ground - 7 + (i % 2), 2, 2, c)));
}

/** Reação que também acontece sozinha de tempos em tempos (a cada `every` segundos). */
export const auto = (t: number, every: number, offset = 0) => (t + offset) % every;

/** A cena desce `dy` (para o alto dos prédios não ficar embaixo do título): as áreas de toque descem junto. */
export const shift = (props: Prop[], dy: number) => props.map((p) => ({ ...p, hit: { ...p.hit, y: p.hit.y + dy }, at: p.at && { ...p.at, y: p.at.y + dy } }));

/** Poste de luz antigo (aceso à noite ou quando tocado). */
export function Lamp({ x, ground, on }: { x: number; ground: number; on: boolean }) {
  return (
    <g>
      {r(x - 1, ground - 30, 2, 30, '#2f3b42')}
      {r(x - 2, ground - 2, 4, 2, '#2f3b42')}
      {b(x - 3, ground - 37, 6, 6, on ? '#fff2b0' : '#dfe8e6')}
      {r(x - 4, ground - 38, 8, 1, '#2f3b42')}
      {on && <circle cx={x} cy={ground - 34} r={10} fill="url(#ts-glow)" />}
    </g>
  );
}

/** Banco de praça. */
export function Bench({ x, ground }: { x: number; ground: number }) {
  return (
    <g>
      {r(x, ground - 7, 22, 2, '#7a4a25')}
      {r(x, ground - 4, 22, 2, '#a0703e')}
      {r(x + 2, ground - 2, 1, 2, '#2f3b42')}
      {r(x + 19, ground - 2, 1, 2, '#2f3b42')}
    </g>
  );
}

/** Canteiro de flores. */
export function Flowers({ x, w, ground, colors, shake }: { x: number; w: number; ground: number; colors: string[]; shake?: boolean }) {
  return (
    <g className={shake ? 'cw-tree shake' : undefined}>
      {r(x, ground - 3, w, 4, '#6b4423')}
      {Array.from({ length: Math.floor(w / 3) }, (_, i) => (
        <g key={i}>
          {r(x + 1 + i * 3, ground - 6 - (i % 2), 1, 3, '#3a8a35')}
          {r(x + i * 3, ground - 8 - (i % 2), 3, 2, colors[i % colors.length])}
        </g>
      ))}
    </g>
  );
}

/** Pombinha (de pé, ciscando ou voando). */
export function Pigeon({ x, y, fly, t }: { x: number; y: number; fly: number; t: number }) {
  const up = fly > 0 ? Math.min(30, fly * 26) : 0;
  const peck = fly <= 0 && Math.sin(t * 3 + x) > 0.7 ? 1 : 0;
  return (
    <g transform={`translate(${x} ${y - up})`}>
      {r(-3, -3 + peck, 5, 3, '#a7b1b8')}
      {r(1, -5 + peck * 2, 2, 2, '#a7b1b8')}
      {r(3, -4 + peck * 2, 1, 1, '#e07a3c')}
      {r(-4, -2, 2, 1, '#6f7b84')}
      {fly > 0 && r(-3, Math.sin(t * 30) > 0 ? -6 : -1, 5, 1, '#6f7b84')}
    </g>
  );
}

/** Passarinho voando (de longe): duas asinhas que batem. */
export function Flyer({ x, y, t, c = '#3a4650' }: { x: number; y: number; t: number; c?: string }) {
  const up = Math.sin(t * 14) > 0;
  return (
    <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`}>
      {r(-0.5, 0, 1.5, 1, c)}
      {r(-2.5, up ? -1 : 0.5, 2, 0.8, c)}
      {r(1, up ? -1 : 0.5, 2, 0.8, c)}
    </g>
  );
}

/** Cipreste (fininho, alto, em forma de chama), que balança devagar. */
export function Cypress({ x, ground, h, t, shake }: { x: number; ground: number; h: number; t: number; shake: boolean }) {
  const rows: ReactNode[] = [];
  const sway = Math.sin(t * 0.9 + x) * 0.8 + (shake ? Math.sin(t * 30) * 1.5 : 0);
  for (let k = 0; k < h; k += 2) {
    const rel = k / h;
    const hw = Math.max(1, 7 * Math.sin(Math.PI * (0.08 + rel * 0.62)));
    const dx = sway * (1 - rel);
    rows.push(
      <g key={k}>
        <rect x={x - hw - 1 + dx} y={ground - h + k - (k === 0 ? 1 : 0)} width={hw * 2 + 2} height={2 + (k === 0 ? 1 : 0)} fill={INK} />
        <rect x={x - hw + dx} y={ground - h + k} width={hw * 2} height={2} fill="#2f6b3a" />
        <rect x={x - hw + dx} y={ground - h + k} width={Math.max(0.5, hw * 0.6)} height={2} fill="#3f8a48" />
        <rect x={x + hw * 0.4 + dx} y={ground - h + k} width={hw * 0.6} height={2} fill="#24552e" />
      </g>,
    );
  }
  return (
    <g>
      {rows}
      {r(x - 1, ground - 3, 2, 3, '#6b4423')}
    </g>
  );
}

/** Bandeira em pixels que tremula (ondinha correndo pelas colunas); `w`×`h` é o tamanho do pano. */
export function WavingFlag({ x, y, t, kind, fast, w = 16, h = 11 }: { x: number; y: number; t: number; kind: 'brasil' | 'minas'; fast: boolean; w?: number; h?: number }) {
  const cols: ReactNode[] = [];
  const speed = fast ? 12 : 6;
  const k = h / 11;
  for (let i = 0; i < w; i++) {
    const dy = Math.sin(t * speed - i * 0.55) * (i / w) * 1.6 * k;
    const parts: ReactNode[] = [];
    const d = Math.abs(i - w / 2 + 0.5) * (16 / w);
    if (kind === 'brasil') {
      parts.push(<rect key="g" x={0} y={0} width={1} height={h} fill="#2f9a4a" />);
      const half = Math.max(0, 4.2 - d * 0.62) * k;
      if (half > 0) parts.push(<rect key="y" x={0} y={h / 2 - half} width={1} height={half * 2} fill="#f2c200" />);
      if (d < 2.6) parts.push(<rect key="b" x={0} y={h / 2 - (2.6 - d) * 0.9 * k} width={1} height={(2.6 - d) * 1.8 * k} fill="#1f4fa8" />);
    } else {
      parts.push(<rect key="w" x={0} y={0} width={1} height={h} fill="#ffffff" />);
      if (d < 3) parts.push(<rect key="t" x={0} y={(3 + d) * k} width={1} height={Math.max(0.6, (4 - d * 1.2) * k)} fill="#d64545" />);
    }
    cols.push(
      <g key={i} transform={`translate(${x + i} ${(y + dy).toFixed(2)})`}>
        {parts}
      </g>,
    );
  }
  return <g>{cols}</g>;
}
