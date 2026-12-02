import type { ReactNode } from 'react';
import { randomLook } from '../../components/CityWorld';
import { Character } from '../../components/World';
import { shade } from '../../lib/pixel';
import { FULL, GROUND_END, INK, PixelText } from './sceneKit';
import { makeTownScene, type ArtProps, type Prop } from './TownScene';

/*
 * Cenas dos pontos focais de Leopoldina (veja TownScene.tsx). Cada uma redesenha o lugar de perto,
 * em pixel arte, a partir das fotos de referência, com coisas para tocar e coisas que se mexem sozinhas:
 * - Catedral de São Sebastião: pedra cor de areia, a torre alta com a agulha escura, o vitral em cruz,
 *   o relógio e o sino (que badala sozinho de vez em quando), a cúpula e as pombas rodeando a torre;
 * - Casa da Memória: o casarão de tijolinho com as quatro colunas brancas, a sacada, as venezianas,
 *   as faixas lilás e laranja ao vento, os ciprestes, o livro gigante, o baú e a foto antiga;
 * - Monumento à Princesa Leopoldina: a estátua de bronze de vestido rodado, o pedestal de mármore
 *   com as duas placas, as bandeiras do Brasil e de Minas tremulando e o pombo atrevido;
 * - Centro Cultural Mauro de Almeida: o antigo Fórum, sobrado cor-de-rosa com janelas vermelhas,
 *   platibanda e frontão (com a balança da justiça) e, à noite, as luzes coloridas da fachada;
 * - Praça Félix Martins: a concha acústica, o painel de azulejos, o busto na coluna azul, a feirinha
 *   e o pipoqueiro (à tarde tem sanfoneiro na concha);
 * - Rua das Pedras (Piacatuba): casarões caiados de barrado colorido, as pedras e a água no meio da rua,
 *   e a placa de setas de madeira;
 * - Torre da Cruz Queimada (Piacatuba): a torre branca de frisos azuis com relógio e sino, a cruz
 *   antiga, as velinhas, as fitas de promessa e os azulejos azuis.
 */

const r = (x: number, y: number, w: number, h: number, fill: string, opacity?: number) => <rect key={`${x}:${y}:${w}:${h}:${fill}`} x={x} y={y} width={w} height={h} fill={fill} opacity={opacity} />;
/** Retângulo com contorno escuro (estilo adesivo). */
const b = (x: number, y: number, w: number, h: number, fill: string) => (
  <g key={`b${x}:${y}:${w}:${h}`}>
    <rect x={x - 1} y={y - 1} width={w + 2} height={h + 2} fill={INK} />
    <rect x={x} y={y} width={w} height={h} fill={fill} />
  </g>
);
const glass = (night: boolean, lit = false) => (night || lit ? '#ffd76a' : '#4f6d7a');
/** Sombra (preto transparente): debaixo de telhados e cornijas, no lado escuro dos volumes e no chão. */
const sh = (x: number, y: number, w: number, h: number, o = 0.16) => r(x, y, w, h, '#000000', o);
/** Telhas: fileiras de traços curtos e desencontrados sobre um telhado em degraus. */
function tiles(out: ReactNode[], x0: number, top: number, w: number, rows: number, dy: number, inset: number, c: string) {
  for (let i = 0; i < rows; i++) {
    const y = top - i * dy;
    const x = x0 + i * inset;
    const ww = w - i * inset * 2;
    for (let k = (i % 2) * 2; k < ww - 1; k += 4) out.push(r(x + k, y, 0.8, dy, c));
  }
}
/** Arbusto aparado (cerca viva) com florzinhas. */
function hedge(out: ReactNode[], x: number, ground: number, w: number, flowers: string[] = []) {
  out.push(b(x, ground - 6, w, 6, '#3a8a35'), r(x, ground - 6, w, 1.5, '#5aa84a'), sh(x, ground - 2, w, 2, 0.18));
  for (let k = 0; k < w - 2; k += 5) out.push(r(x + 1 + k, ground - 4.5 + (k % 3), 1.5, 1.5, '#2f6b3a'));
  flowers.forEach((c, i) => out.push(r(x + 2 + ((i * 7) % Math.max(3, w - 4)), ground - 7 + (i % 2), 2, 2, c)));
}

/** Reação que também acontece sozinha de tempos em tempos (a cada `every` segundos). */
const auto = (t: number, every: number, offset = 0) => (t + offset) % every;

/** Poste de luz antigo (aceso à noite ou quando tocado). */
function Lamp({ x, ground, on }: { x: number; ground: number; on: boolean }) {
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
function Bench({ x, ground }: { x: number; ground: number }) {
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
function Flowers({ x, w, ground, colors, shake }: { x: number; w: number; ground: number; colors: string[]; shake?: boolean }) {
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
function Pigeon({ x, y, fly, t }: { x: number; y: number; fly: number; t: number }) {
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
function Flyer({ x, y, t, c = '#3a4650' }: { x: number; y: number; t: number; c?: string }) {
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
function Cypress({ x, ground, h, t, shake }: { x: number; ground: number; h: number; t: number; shake: boolean }) {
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

/** Bandeira em pixels que tremula (ondinha correndo pelas colunas). */
function WavingFlag({ x, y, t, kind, fast }: { x: number; y: number; t: number; kind: 'brasil' | 'minas'; fast: boolean }) {
  const cols: ReactNode[] = [];
  const W = 16;
  const H = 11;
  const speed = fast ? 12 : 6;
  for (let i = 0; i < W; i++) {
    const dy = Math.sin(t * speed - i * 0.55) * (i / W) * 1.6;
    const parts: ReactNode[] = [];
    if (kind === 'brasil') {
      parts.push(<rect key="g" x={0} y={0} width={1} height={H} fill="#2f9a4a" />);
      const d = Math.abs(i - W / 2 + 0.5);
      const half = Math.max(0, 4.2 - d * 0.62);
      if (half > 0) parts.push(<rect key="y" x={0} y={H / 2 - half} width={1} height={half * 2} fill="#f2c200" />);
      if (d < 2.6) parts.push(<rect key="b" x={0} y={H / 2 - (2.6 - d) * 0.9} width={1} height={(2.6 - d) * 1.8} fill="#1f4fa8" />);
    } else {
      parts.push(<rect key="w" x={0} y={0} width={1} height={H} fill="#ffffff" />);
      const d = Math.abs(i - W / 2 + 0.5);
      if (d < 3) parts.push(<rect key="t" x={0} y={3 + d} width={1} height={Math.max(0.6, 4 - d * 1.2)} fill="#d64545" />);
    }
    cols.push(
      <g key={i} transform={`translate(${x + i} ${(y + dy).toFixed(2)})`}>
        {parts}
      </g>,
    );
  }
  return <g>{cols}</g>;
}

/* ================= Catedral de São Sebastião ================= */

const CG = 84;

function CathedralArt({ t, night, since }: ArtProps) {
  const stone = '#cdbb94';
  const stoneD = '#b09c72';
  const stoneL = '#e2d5b2';
  const roof = '#a4513a';
  const spire = '#6f6358';
  const spireL = '#8a7d70';
  const dome = '#b0583c';
  // O sino badala quando tocado e também sozinho, a cada 16 segundos.
  const bs = Math.min(since('sino'), auto(t, 16, 6));
  const swing = bs < 2.4 ? Math.sin(bs * 9) * 20 * (1 - bs / 2.4) : 0;
  const spin = since('relogio') < 1.6 ? since('relogio') * 900 : 0;
  const open = since('porta') < 5;
  const lit = since('vitral') < 4;
  const vitral = ['#d64545', '#2f5fb3', '#f2b705', '#3aa655'];
  const pigeonsFly = since('pombas');
  const out: ReactNode[] = [];

  // Cúpula atrás, no cruzeiro: tambor com janelinhas, a meia-laranja de gomos e a lanterninha
  out.push(b(190, 34, 30, 18, stone));
  for (const wx of [194, 202, 210]) out.push(b(wx, 38, 3, 8, glass(night)), r(wx, 37, 3, 1, stoneL));
  out.push(r(188, 32, 34, 2, stoneL));
  for (let i = 0; i < 11; i++) {
    const hw = Math.round(Math.sqrt(121 - i * i) * 1.45);
    out.push(r(205 - hw - 1, 31 - i - 1, hw * 2 + 2, 2, INK));
  }
  for (let i = 0; i < 11; i++) {
    const hw = Math.round(Math.sqrt(121 - i * i) * 1.45);
    out.push(r(205 - hw, 31 - i, hw * 2, 1, i % 2 ? dome : shade(dome, 0.1)));
    out.push(r(205 - hw, 31 - i, Math.max(1, hw * 0.35), 1, shade(dome, 0.28)));
  }
  for (const d of [-8, 0, 8]) out.push(r(205 + d - 0.5, 23 + Math.abs(d) * 0.6, 1, 8 - Math.abs(d) * 0.6, shade(dome, -0.18)));
  out.push(b(203, 15, 4, 5, stoneL), r(202, 14, 6, 1, dome), r(204.5, 9, 1, 5, '#f2b705'), r(203, 10.5, 4, 1, '#f2b705'));

  // Torrinha redonda à esquerda
  out.push(b(98, 38, 12, 16, stone), r(98, 38, 3, 16, stoneL));
  for (let i = 0; i < 4; i++) out.push(r(97 + i * 1.5, 37 - i * 1.5, 14 - i * 3, 1.5, i % 2 ? roof : shade(roof, 0.12)));

  // Nave de pedra com o telhado vermelho
  out.push(b(96, 52, 128, CG - 52, stone));
  for (let k = 1; k < 8; k++) out.push(r(96, 52 + k * 4, 128, 0.5, stoneD));
  for (let k = 0; k < 16; k++) out.push(r(98 + (k % 2) * 4 + k * 8, 54 + (k % 4) * 4, 3, 0.5, stoneL));
  for (let i = 0; i < 12; i++) out.push(r(94 + i * 4.6, 51 - i, 132 - i * 9.2, 1, i % 2 ? roof : shade(roof, 0.12)));
  tiles(out, 94, 51, 132, 12, 1, 4.6, shade(roof, -0.22));
  out.push(r(96, CG - 4, 128, 4, stoneD));
  // Juntas verticais das pedras (desencontradas a cada fiada) e a sombra do beiral
  for (let k = 0; k < 8; k++) for (let c = 0; c < 16; c++) out.push(r(99 + c * 8 + (k % 2) * 4, 52 + k * 4, 0.5, 4, stoneD));
  out.push(sh(96, 52, 128, 2, 0.22));
  // Contrafortes
  for (const bx of [112, 130, 186, 204]) out.push(r(bx, 52, 3, CG - 52, stoneL), r(bx + 2, 52, 1, CG - 52, stoneD));
  // Janelas pontudas (vitrais)
  for (const wx of [102, 119, 192, 210]) {
    out.push(b(wx, 58, 7, 17, '#fbf7ec'), r(wx + 2, 56, 3, 2, '#fbf7ec'));
    for (let k = 0; k < 4; k++) out.push(r(wx + 1 + (k % 2) * 3, 59 + Math.floor(k / 2) * 8, 2.5, 7, lit ? vitral[(k + wx) % 4] : glass(night)));
  }
  // Nicho com a imagem de São Sebastião
  out.push(b(134, 56, 9, 14, '#d9c6a0'), r(135, 55, 7, 1, stoneL));
  out.push(r(137.5, 58, 2, 2, '#e0ac69'), r(137, 60, 3, 8, '#f4f1e6'), r(138, 57, 1, 12, '#8a6a4a'));
  if (since('santo') < 4) out.push(<circle key="halo" cx={138.5} cy={58.5} r={3} fill="none" stroke="#f2b705" strokeWidth={0.6} />);

  // Torre bem alta na frente (com a sombra que ela faz na nave, à direita)
  out.push(sh(176, 52, 10, CG - 52, 0.14));
  out.push(b(144, 24, 32, CG - 24, stone));
  for (let k = 1; k < 15; k++) out.push(r(144, 24 + k * 4, 32, 0.5, stoneD));
  for (let k = 0; k < 15; k++) for (let c = 0; c < 4; c++) out.push(r(148 + c * 8 + (k % 2) * 4, 24 + k * 4, 0.5, 4, stoneD));
  out.push(sh(166, 24, 10, CG - 24, 0.1), sh(144, 25, 32, 1.5, 0.2), sh(144, 39.5, 32, 1.2, 0.18), sh(144, 51.5, 32, 1.2, 0.18));
  out.push(r(144, 24, 3, CG - 24, stoneL), r(173, 24, 3, CG - 24, stoneL));
  out.push(r(142, 22, 36, 3, stoneL), r(144, 38, 32, 1.5, stoneL), r(144, 50, 32, 1.5, stoneL));
  // Pináculos nos cantos
  for (const px of [142, 174]) out.push(b(px, 15, 4, 7, stoneL), r(px + 1, 12, 2, 3, stoneL));
  // Agulha escura em degraus, com brilho de um lado e a cruz
  for (let i = 0; i < 11; i++) {
    const hw = 14 - i * 1.3;
    out.push(r(160 - hw - 1, 21 - (i + 1) * 2 - 0.5, hw * 2 + 2, 2.5, INK));
  }
  for (let i = 0; i < 11; i++) {
    const hw = 14 - i * 1.3;
    out.push(r(160 - hw, 21 - (i + 1) * 2, hw * 2, 2, spire), r(160 - hw, 21 - (i + 1) * 2, Math.max(0.6, hw * 0.45), 2, spireL));
  }
  out.push(r(159, -6, 2, 8, '#f2b705'), r(157, -4, 6, 2, '#f2b705'));
  // Janela do sino (com venezianas dos lados) e o sino que balança
  out.push(b(150, 27, 20, 10, '#2a3a44'), r(152, 26, 16, 1, '#2a3a44'));
  for (let k = 0; k < 4; k++) out.push(r(150, 28 + k * 2.4, 3, 0.8, stoneD), r(167, 28 + k * 2.4, 3, 0.8, stoneD));
  out.push(
    <g key="sino" transform={`rotate(${swing.toFixed(1)} 160 28)`}>
      {r(159.5, 28, 1, 2, '#6b4423')}
      {r(157, 30, 6, 5, '#f2b705')}
      {r(156, 34, 8, 1, '#c9a227')}
      {r(157.5, 30.5, 1.2, 3.5, '#ffe27a')}
      {r(159.5, 35, 1, 1, '#8a6a1a')}
    </g>,
  );
  // Relógio
  out.push(<circle key="rel0" cx={160} cy={44.5} r={5} fill={INK} />, <circle key="rel1" cx={160} cy={44.5} r={4.2} fill="#ffffff" />);
  for (let k = 0; k < 4; k++) out.push(r(160 + Math.sin((k * Math.PI) / 2) * 3.3 - 0.4, 44.5 - Math.cos((k * Math.PI) / 2) * 3.3 - 0.4, 0.8, 0.8, INK));
  out.push(<line key="h1" x1={160} y1={44.5} x2={160 + Math.sin(((t * 2 + spin) * Math.PI) / 180) * 3.2} y2={44.5 - Math.cos(((t * 2 + spin) * Math.PI) / 180) * 3.2} stroke={INK} strokeWidth={0.7} />);
  out.push(<line key="h2" x1={160} y1={44.5} x2={160 + Math.sin(((t * 0.2 + spin / 12 + 120) * Math.PI) / 180) * 2.2} y2={44.5 - Math.cos(((t * 0.2 + spin / 12 + 120) * Math.PI) / 180) * 2.2} stroke={INK} strokeWidth={1} />);
  // Frontãozinho e o grande vitral em forma de cruz
  for (let i = 0; i < 3; i++) out.push(r(149 + i * 3, 53 - i, 22 - i * 6, 1, stoneL));
  out.push(b(151, 54, 18, 12, night ? '#3a3220' : '#3e5566'));
  if (lit || night) {
    for (let k = 0; k < 4; k++) out.push(r(151 + (k % 2) * 10, 54 + Math.floor(k / 2) * 7, 8, 5, lit ? vitral[(k + Math.floor(t * 2)) % 4] : '#ffd76a', lit ? 0.9 : 0.75));
  }
  out.push(r(158.5, 55, 3, 10, '#fbf7ec'), r(152, 58.5, 16, 3, '#fbf7ec'));
  // Porta em arco (aberta mostra as velas lá dentro)
  out.push(b(152, 69, 16, CG - 69, open ? '#3a2a20' : '#6b4423'), r(153, 68, 14, 1, '#6b4423'), r(151, 67, 18, 1.5, stoneL));
  if (open) for (const cx of [156, 160, 164]) out.push(r(cx, 77, 1, 3, '#fdf6e3'), <rect key={`f${cx}`} className="w-light" x={cx} y={76} width={1} height={1} fill="#ffb03a" />);
  else out.push(r(159.5, 70, 1, CG - 70, '#4a2c17'), r(155, 74, 2, 2, '#8a5a2b'), r(163, 74, 2, 2, '#8a5a2b'));
  // Escadaria e os canteiros de cerca viva dos lados (como o jardim da frente da Catedral)
  out.push(r(142, CG, 36, 2, '#cfc6b0'), r(134, CG + 2, 52, 2, '#bdb49a'), sh(142, CG + 1.4, 36, 0.6, 0.2), sh(134, CG + 3.4, 52, 0.6, 0.2));
  hedge(out, 98, CG, 30, ['#ec6a8c', '#ffffff', '#f2b705']);
  hedge(out, 192, CG, 30, ['#f2b705', '#ec6a8c', '#ffffff']);
  if (night) out.push(<circle key="g1" cx={160} cy={32} r={14} fill="url(#ts-glow)" opacity={0.6} />, <circle key="g2" cx={160} cy={60} r={14} fill="url(#ts-glow)" opacity={0.55} />);
  // Pombas rodeando a agulha da torre (sempre)
  for (let i = 0; i < 3; i++) {
    const a = t * 0.9 + (i * Math.PI * 2) / 3;
    out.push(<Flyer key={`orb${i}`} x={160 + Math.cos(a) * 26} y={8 + Math.sin(a) * 6 + i * 2} t={t + i} c={night ? '#9aa6b0' : '#5a6670'} />);
  }
  // Pombas na escadaria
  out.push(<Pigeon key="p1" x={136} y={CG + 3} fly={pigeonsFly < 3 ? pigeonsFly : 0} t={t} />, <Pigeon key="p2" x={186} y={CG + 4} fly={pigeonsFly < 3 ? pigeonsFly * 0.8 : 0} t={t + 1} />);
  out.push(<Lamp key="l1" x={84} ground={CG + 2} on={night} />, <Lamp key="l2" x={236} ground={CG + 2} on={night} />);
  return <g>{out}</g>;
}

/** A Catedral é alta: a cena toda desce um pouco para a cruz da torre caber na tela. */
const CDY = 8;
const shift = (props: Prop[], dy: number) => props.map((p) => ({ ...p, hit: { ...p.hit, y: p.hit.y + dy }, at: p.at && { ...p.at, y: p.at.y + dy } }));

export const CatedralScene = makeTownScene({
  ground: CG + CDY,
  focus: 160,
  seed: 301,
  floor: 'plaza',
  blocks: 6,
  Art: (p) => <g transform={`translate(0 ${CDY})`}>{CathedralArt(p)}</g>,
  trees: [
    { x: 40, s: 3.2 },
    { x: 284, s: 3.4 },
  ],
  props: shift(
    [
      { key: 'sino', emoji: '🔔', label: 'O sino da torre', tip: 'Toque no sino lá no alto da torre! 🔔', hit: { x: 150, y: 25, w: 20, h: 12 }, lines: ['Blém, blém! 🔔', 'O sino da Catedral! 🔔'], sound: 'bell', fx: 'notes', at: { x: 160, y: 26 }, cool: 2 },
      { key: 'relogio', emoji: '🕰️', label: 'O relógio', tip: 'Tem um relógio na torre. Toque nele! 🕰️', hit: { x: 154, y: 39, w: 12, h: 11 }, lines: ['Tic-tac! Que horas são? ⏰', 'O relógio da torre! 🕰️'], sound: 'tictac' },
      { key: 'torre', emoji: '⛪', label: 'A torre bem alta', tip: 'Toque na pontinha da torre! ⛪', hit: { x: 144, y: -8, w: 32, h: 30 }, lines: ['Que torre alta! ⛪', 'Lá de cima dá pra ver a cidade toda!'], sound: 'plim', fx: 'twinkle', at: { x: 160, y: -2 } },
      { key: 'vitral', emoji: '🌈', label: 'O vitral em forma de cruz', tip: 'Toque na janela grande em forma de cruz! 🌈', hit: { x: 150, y: 52, w: 20, h: 15 }, lines: ['Um vitral em forma de cruz! 🌈', 'A luz fica colorida! ✨'], sound: 'plim', fx: 'sparks', colors: ['#d64545', '#2f5fb3', '#f2b705', '#3aa655'] },
      { key: 'santo', emoji: '🙏', label: 'A imagem de São Sebastião', tip: 'Tem uma imagem num nicho da parede. Ache ela! 🙏', hit: { x: 132, y: 54, w: 13, h: 17 }, lines: ['É São Sebastião, o padroeiro! 🙏', 'A Catedral é de São Sebastião!'], sound: 'plim', fx: 'twinkle' },
      { key: 'porta', emoji: '🚪', label: 'A porta da Catedral', tip: 'Toque na porta grande! 🚪', hit: { x: 151, y: 67, w: 18, h: 17 }, lines: ['A porta abriu! Olha as velinhas 🕯️', 'Que porta grande! 🚪'], sound: 'creak', cool: 2 },
      { key: 'cupula', emoji: '🟠', label: 'A cúpula redonda', tip: 'Atrás da torre tem uma cúpula redonda. Toque nela! 🟠', hit: { x: 188, y: 9, w: 34, h: 26 }, lines: ['Uma cúpula redondinha! 🟠', 'Parece meia laranja! 🍊'], sound: 'plim', fx: 'twinkle', at: { x: 205, y: 14 } },
      { key: 'pombas', emoji: '🕊️', label: 'As pombas da escadaria', tip: 'Tem pombinhas na escada. Ache elas! 🕊️', hit: { x: 128, y: CG - 6, w: 66, h: 10 }, lines: ['Pruu! Voaram! 🕊️', 'As pombinhas da praça! 🕊️'], sound: 'chirp', echo: 'chirp', cool: 3.2 },
    ],
    CDY,
  ),
  linesDay: ['Que igreja bonita! ⛪', 'Olha a torre! 👆', 'Bom dia! 👋', 'Ouviu o sino? 🔔', 'Vamos entrar? 🙏'],
  linesNight: ['Boa noite! 🌙', 'A torre acesa é linda! ⛪', 'Olha os vagalumes! ✨'],
  firstTip: 'Toque no sino, no relógio e no vitral em cruz! 👆',
  dragText: '👈 Arraste para ver a Catedral toda 👉',
});

/* ================= Casa da Memória ================= */

const MG = 84;

function MemoryArt({ t, night, since }: ArtProps) {
  const brick = '#c8673f';
  const brickD = '#a24f2f';
  const roof = '#8f3f2c';
  const white = '#fbf7ec';
  const out: ReactNode[] = [];
  // Ciprestes altos dos dois lados
  out.push(<Cypress key="c1" x={82} ground={MG} h={74} t={t} shake={since('cipreste') < 0.8} />, <Cypress key="c2" x={238} ground={MG} h={70} t={t + 2} shake={since('cipreste') < 0.8} />);
  // Chaminé e o telhado de quatro águas
  out.push(b(106, 6, 8, 16, brickD), r(105, 5, 10, 2, '#6b3a28'));
  for (let i = 0; i < 12; i++) out.push(r(88 + i * 5 - 1, 26 - i * 1.5 - 1, 144 - i * 10 + 2, 2.5, INK));
  for (let i = 0; i < 12; i++) out.push(r(88 + i * 5, 26 - i * 1.5, 144 - i * 10, 1.5, i % 2 ? roof : shade(roof, 0.12)));
  // Fumacinha da chaminé (de vez em quando)
  for (let k = 0; k < 3; k++) {
    const ph = (t * 0.5 + k / 3) % 1;
    out.push(<rect key={`sm${k}`} x={109 + ph * 6} y={4 - ph * 14} width={3 + ph * 2} height={2 + ph} fill="#e9eef2" opacity={(1 - ph) * 0.6} />);
  }
  // Paredes de tijolinho
  out.push(b(92, 26, 136, MG - 26, brick));
  for (let row = 0; row < 19; row++) for (let c = 0; c < 23; c++) if (93 + c * 6 + (row % 2) * 3 < 225) out.push(r(93 + c * 6 + (row % 2) * 3, 28 + row * 3, 2.4, 0.7, brickD));
  out.push(r(90, 25, 140, 2, white), r(92, MG - 4, 136, 4, brickD), sh(92, 27, 136, 2.5, 0.22));
  tiles(out, 88, 26, 144, 12, 1.5, 5, shade(roof, -0.25));
  // Janelas dos lados com venezianas brancas (à noite a luz escapa pelas frestas)
  const shutter = (wx: number, wy: number, w: number, h: number) => {
    out.push(b(wx, wy, w, h, '#efeadf'));
    for (let k = 0; k < Math.floor(h / 2); k++) out.push(r(wx, wy + 1 + k * 2, w, 0.7, night ? '#ffd76a' : '#c9c2b2'));
    out.push(r(wx + w / 2 - 0.4, wy, 0.8, h, white), r(wx - 1, wy + h + 1, w + 2, 1, white), sh(wx - 1, wy + h + 2, w + 2, 1, 0.2), sh(wx, wy, w, 1, 0.18));
  };
  for (const wx of [100, 116, 194, 210]) {
    shutter(wx, 34, 10, 14);
    shutter(wx, 60, 10, 14);
  }
  // Pórtico de quatro colunas brancas, a sacada e as portas
  out.push(r(130, 26, 60, MG - 26, shade(brick, -0.12)));
  for (let row = 0; row < 19; row++) for (let c = 0; c < 10; c++) out.push(r(131 + c * 6 + (row % 2) * 3, 28 + row * 3, 2.4, 0.7, shade(brickD, -0.1)));
  const wave = since('janela') < 4;
  out.push(b(154, 31, 12, 19, wave ? '#3a2a20' : glass(night)), r(159.6, 31, 0.8, 19, white), r(153, 30, 14, 1, white));
  if (wave) out.push(<g key="who"><svg x={154} y={31} width={12} height={19} viewBox="154 31 12 19" overflow="hidden"><Character x={160} y={57} config={WHO} frame={Math.sin(t * 10) > 0 ? 1 : 2} /></svg></g>);
  for (const wx of [139, 173]) shutter(wx, 62, 8, 12);
  out.push(b(152, 62, 16, MG - 62, '#5c3a1c'), r(152, 59, 16, 3, glass(night)), r(159.6, 62, 0.8, MG - 62, '#3a2414'), r(151, 58, 18, 1, white));
  // Sacada: piso, grade de balaústres e corrimão
  out.push(r(130, 54, 60, 2, white), r(130, 56, 60, 1, '#d9d2bf'));
  for (let k = 0; k < 20; k++) out.push(r(131 + k * 3, 49, 1, 5, white));
  out.push(r(130, 48, 60, 1.5, white));
  // Colunas (na frente da sacada) e o entablamento
  for (const cx of [132, 146, 168, 182]) out.push(sh(cx + 6, 27, 3, MG - 27, 0.18));
  for (const cx of [132, 146, 168, 182]) out.push(b(cx, 26, 6, MG - 26, white), r(cx, 26, 1.5, MG - 26, '#ffffff'), r(cx + 3.5, 26, 1.2, MG - 26, '#e9e4d6'), r(cx + 4.7, 26, 1.3, MG - 26, '#d6cfbd'), r(cx - 1, MG - 3, 8, 3, '#e2dccb'), r(cx - 1, 27, 8, 2, '#e9e4d6'));
  out.push(b(128, 20, 64, 6, white), r(128, 24, 64, 1, '#e2dccb'), sh(130, 26, 60, 2, 0.25));
  // As faixas da Casa da Memória: lilás e laranja, balançando ao vento (mais forte quando tocadas)
  const gust = since('faixas') < 2.5 ? 3 : 1;
  const banner = (x: number, fill: string, ink: string, ph: number, key: string) => {
    const a = Math.sin(t * 1.6 * gust + ph) * 2.2 * gust;
    out.push(
      <g key={key} transform={`rotate(${a.toFixed(2)} ${x + 3.5} 27)`}>
        {b(x, 27, 7, 32, fill)}
        {Array.from({ length: 10 }, (_, k) => r(x + 2 + (k % 2), 30 + k * 2.6, 2 + (k % 3 === 0 ? 1 : 0), 1, ink))}
        {r(x, 57, 7, 2, shade(fill, -0.2))}
      </g>,
    );
  };
  banner(139.5, '#d7b3d9', '#6a3a7a', 0, 'fx1');
  banner(175, '#ef6a3a', '#fff1e0', 1.4, 'fx2');
  // Gramado na frente, a grade de ferro preta e o portão (abre e fecha quando tocado)
  out.push(r(76, MG - 4, 172, 4, '#4f9a3e'), r(76, MG - 4, 172, 1, '#6cb84f'));
  for (let k = 0; k < 40; k++) out.push(r(77 + k * 4.3, MG - 5 - (k % 3 ? 0 : 1), 1, 1.5, '#3a8a35'));
  const fence = (x0: number, x1: number) => {
    out.push(r(x0, MG - 11, x1 - x0, 1, '#1e2428'), r(x0, MG - 3, x1 - x0, 1, '#1e2428'));
    for (let x = x0; x < x1; x += 3) out.push(r(x, MG - 12, 0.9, 12, '#1e2428'), r(x - 0.3, MG - 13, 1.5, 1, '#1e2428'));
    for (const px of [x0, x1 - 2]) out.push(b(px - 1, MG - 15, 3, 15, '#e9e4d6'), r(px - 1.5, MG - 16, 4, 1, '#cfc6b0'));
  };
  fence(78, 148);
  fence(174, 246);
  const gate = since('portao');
  const swingG = gate < 1.2 ? Math.sin((gate / 1.2) * Math.PI) : 0;
  for (const [hx, dir] of [
    [149, 1],
    [173, -1],
  ] as const) {
    const w = 12 * (1 - swingG * 0.85);
    const gx = dir > 0 ? hx : hx - w;
    out.push(r(gx, MG - 12, w, 1, '#1e2428'), r(gx, MG - 3, w, 1, '#1e2428'));
    for (let k = 0; k <= 4; k++) out.push(r(gx + (w * k) / 4, MG - 13, 0.9, 13, '#1e2428'));
    out.push(<circle key={`gc${hx}`} cx={gx + w / 2} cy={MG - 8} r={1.6} fill="none" stroke="#1e2428" strokeWidth={0.6} />);
  }
  // Degraus brancos
  out.push(r(130, MG, 60, 2, '#e9e4d6'), r(126, MG + 2, 68, 2, '#d9d2bf'), sh(130, MG + 1.4, 60, 0.6, 0.2));
  if (night) out.push(<circle key="ng" cx={160} cy={46} r={22} fill="url(#ts-glow)" opacity={0.45} />);

  // Livro gigante na estante do jardim (as páginas viram quando tocado)
  const flip = since('livro') < 2.4;
  const page = flip ? Math.floor(since('livro') * 5) % 2 : 0;
  out.push(r(50, MG - 14, 2, 14, '#6b4423'), r(62, MG - 14, 2, 14, '#6b4423'), b(44, MG - 22, 26, 8, '#8a5a2b'));
  out.push(b(42, MG - 28, 14, 8, '#fdf6e3'), b(58, MG - 28, 14, 8, '#fdf6e3'));
  out.push(r(45, MG - 26, 8, 4, page ? '#b5523b' : '#7fa3b8'), r(60, MG - 26, 9, 1, '#9a8e70'), r(60, MG - 24, 7, 1, '#9a8e70'), r(60, MG - 22, 8, 1, '#9a8e70'));
  if (flip) out.push(r(56, MG - 30 - page * 2, 2, 10, '#ffffff'));
  // Baú das memórias (a tampa abre e brilha)
  const chest = since('bau') < 3;
  out.push(b(246, MG - 10, 18, 10, '#8a5a2b'), r(246, MG - 7, 18, 1, '#c9a227'), r(254, MG - 6, 2, 2, '#c9a227'));
  out.push(chest ? b(246, MG - 18, 18, 3, '#a0703e') : b(246, MG - 13, 18, 3, '#a0703e'));
  if (chest) out.push(<circle key="bg" cx={255} cy={MG - 12} r={7} fill="url(#ts-glow)" />);
  // Cavalete com a foto antiga (sépia)
  out.push(r(270, MG - 24, 1, 24, '#6b4423'), r(284, MG - 24, 1, 24, '#6b4423'), b(266, MG - 30, 22, 16, '#c9a227'));
  out.push(r(268, MG - 28, 18, 12, since('foto') < 3 ? '#f1d9a8' : '#d9c09a'), r(270, MG - 22, 14, 3, '#8a6a4a'), r(272, MG - 25, 3, 3, '#8a6a4a'), r(278, MG - 26, 2, 4, '#8a6a4a'));
  // A placa verde "Casa da Memória de Leopoldina" no portão
  const sign = since('placa') < 3;
  out.push(r(296, MG - 18, 2, 18, '#2f3b42'), r(318, MG - 18, 2, 18, '#2f3b42'), b(293, MG - 34, 30, 16, sign ? '#2f8a55' : '#23704a'));
  out.push(<PixelText key="pl1" text="CASA DA" x={295} y={MG - 32} fill="#ffffff" />, <PixelText key="pl2" text="MEMORIA" x={295} y={MG - 26} fill="#ffffff" />);
  out.push(<Lamp key="lp" x={24} ground={MG + 2} on={night || since('lampiao') < 5} />);
  return <g>{out}</g>;
}
const WHO = randomLook();

export const CasaMemoriaScene = makeTownScene({
  traffic: { cars: true, bikes: true },
  ground: MG,
  focus: 160,
  seed: 302,
  floor: 'cobble',
  blocks: 5,
  Art: MemoryArt,
  trees: [{ x: 4, s: 3 }, { x: 352, s: 3.2 }],
  props: [
    { key: 'livro', emoji: '📖', label: 'O livro gigante', tip: 'Toque no livro gigante! 📖', hit: { x: 40, y: MG - 30, w: 34, h: 30 }, lines: ['Era uma vez... Leopoldina! 📖', 'Um livro gigante de histórias! 📚'], sound: 'pop', fx: 'sparks', at: { x: 57, y: MG - 30 }, cool: 2.4 },
    { key: 'janela', emoji: '🪟', label: 'A porta da sacada', tip: 'Toque na porta da sacada, lá em cima! 🪟', hit: { x: 152, y: 29, w: 16, h: 20 }, lines: ['Oi! Vem conhecer as histórias! 👋', 'Bom dia! 😊'], sound: 'creak', cool: 4 },
    { key: 'faixas', emoji: '🎏', label: 'As faixas da casa', tip: 'Toque na faixa lilás entre as colunas! 🎏', hit: { x: 138, y: 26, w: 10, h: 34 }, lines: ['Casa da Memória! Aqui moram as histórias 📜', 'As faixas dançam com o vento! 🎏'], sound: 'rustle', fx: 'confetti', colors: ['#d7b3d9', '#ef6a3a', '#ffffff'], cool: 2.5 },
    { key: 'colunas', emoji: '🏛️', label: 'As colunas brancas', tip: 'Conte as colunas brancas da frente! 🏛️', hit: { x: 180, y: 26, w: 10, h: MG - 26 }, lines: ['Uma, duas, três, quatro colunas! 🏛️', 'Que casarão elegante!'], sound: 'tictac', fx: 'twinkle' },
    { key: 'bau', emoji: '🧳', label: 'O baú das memórias', tip: 'Tem um baú no jardim. Abra ele! 🧳', hit: { x: 244, y: MG - 19, w: 22, h: 19 }, lines: ['Um baú cheio de memórias! ✨', 'Olha quanta coisa antiga!'], sound: 'creak', fx: 'sparks', cool: 3 },
    { key: 'foto', emoji: '📷', label: 'A foto antiga', tip: 'Toque na foto antiga! 📷', hit: { x: 264, y: MG - 31, w: 26, h: 31 }, lines: ['Uma foto antiga da cidade! 📷', 'Olha como era antigamente!'], sound: 'plim', fx: 'twinkle' },
    { key: 'placa', emoji: '📜', label: 'A placa verde', tip: 'Leia a placa verde do portão! 📜', hit: { x: 291, y: MG - 36, w: 34, h: 36 }, lines: ['Casa da Memória de Leopoldina! 📜'], sound: 'pop', fx: 'twinkle' },
    { key: 'portao', emoji: '🚪', label: 'O portão de ferro', tip: 'Toque no portão de ferro da frente! 🚪', hit: { x: 148, y: MG - 15, w: 26, h: 15 }, lines: ['Nhéééc! O portão se mexeu! 🚪', 'Pode entrar, o portão está aberto! 😊'], sound: 'creak', cool: 1.2 },
    { key: 'cipreste', emoji: '🌲', label: 'Os ciprestes', tip: 'Tem duas árvores bem compridas. Toque numa! 🌲', hit: { x: 230, y: 14, w: 16, h: MG - 14 }, lines: ['Ciprestes bem altinhos! 🌲', 'Parecem chamas verdes! 🌲'], sound: 'rustle', fx: 'leaves', at: { x: 238, y: 30 } },
    { key: 'lampiao', emoji: '🏮', label: 'O lampião', tip: 'Toque no lampião! 🏮', hit: { x: 18, y: MG - 36, w: 12, h: 38 }, lines: ['Acendeu! 💡', 'Um lampião antigo! 🏮'], sound: 'zap', fx: 'sparks', at: { x: 24, y: MG - 34 } },
  ],
  linesDay: ['Oi! 👋', 'Quanta história! 📜', 'Que casarão bonito! 🏠', 'Vou ver o livro! 📖'],
  linesNight: ['Boa noite! 🌙', 'A casa acesa é linda! 🏠', 'Olha os vagalumes! ✨'],
  firstTip: 'Toque no livro, nas faixas e na sacada! 👆',
  dragText: '👈 Arraste para ver o jardim todo 👉',
});

/* ================= Monumento à Princesa Leopoldina ================= */

const PG = 84;

function PrincessArt({ t, night, since }: ArtProps) {
  const bronze = '#8a6a3e';
  const bronzeL = '#b08a52';
  const bronzeD = '#6a4e2c';
  const marble = '#f1ede2';
  const marbleD = '#d9d2bf';
  const out: ReactNode[] = [];
  // Mastros com as bandeiras do Brasil e de Minas, tremulando
  const windy = since('bandeiras') < 3;
  for (const [mx, kind, top] of [
    [236, 'brasil', PG - 72],
    [252, 'minas', PG - 66],
  ] as const) {
    out.push(r(mx - 0.5, top - 2, 2, PG - top + 2, '#c9ced2'), r(mx - 1, top - 4, 3, 2, '#f2b705'), r(mx - 2, PG - 3, 5, 3, '#8f887a'));
    out.push(<WavingFlag key={kind} x={mx + 1.5} y={top} t={t} kind={kind} fast={windy} />);
  }
  // Base de degraus e o pedestal de mármore com as duas placas escuras
  out.push(b(126, PG - 6, 68, 6, '#cfc8b5'), b(134, PG - 12, 52, 6, '#e2dccb'));
  out.push(b(140, PG - 31, 40, 19, marble), r(140, PG - 16, 40, 4, marbleD), b(136, PG - 34, 48, 3, marbleD));
  out.push(sh(140, PG - 31, 40, 1.5, 0.2), sh(168, PG - 31, 12, 19, 0.08), r(141, PG - 30, 2, 13, '#ffffff', 0.6), sh(126, PG, 68, 2, 0.12));
  const gold = since('placa') < 3;
  for (const px of [144, 162]) {
    out.push(b(px, PG - 28, 14, 11, '#3a3a3a'));
    for (let k = 0; k < 4; k++) out.push(r(px + 2, PG - 26 + k * 2.4, 10 - (k % 2) * 3, 0.8, gold ? '#f2b705' : '#9a9a9a'));
  }
  // Estátua de bronze: saia rodada em três babados, cintura fina, mangas bufantes, um braço segurando
  // o leque e o outro junto da saia, o rosto de lado, o cabelo preso em coque e a tiara.
  const s = PG - 34;
  const skirt = (i: number) => 5 + 8.5 * Math.pow(1 - i / 17, 1.3);
  for (let i = 0; i < 18; i++) out.push(r(160 - skirt(i) - 1, s - i - 1.5, skirt(i) * 2 + 2, 2, INK));
  for (let i = 0; i < 18; i++) {
    const hw = skirt(i);
    const y = s - i - 1;
    out.push(r(160 - hw, y, hw * 2, 1, bronze));
    out.push(r(160 - hw, y, Math.max(1, hw * 0.4), 1, bronzeL));
    out.push(r(160 + hw * 0.35, y, hw * 0.65, 1, bronzeD, 0.55));
    if (i === 5 || i === 11) out.push(r(160 - hw, y, hw * 2, 1, bronzeD));
    if (i === 4 || i === 10) out.push(r(160 - hw, y, hw * 2, 1, shade(bronzeL, 0.12)));
  }
  for (const f of [-0.6, -0.2, 0.2]) out.push(r(160 + skirt(0) * f, s - 5, 0.8, 4, bronzeD));
  // Cinto, corpinho e as mangas bufantes
  out.push(b(156.5, s - 20, 7, 2, bronzeL));
  out.push(b(156, s - 26, 8, 6, bronze), r(156, s - 26, 2.5, 6, bronzeL), r(161.5, s - 26, 2.5, 6, bronzeD));
  out.push(<circle key="mg1" cx={155} cy={s - 24.5} r={2.6} fill={INK} />, <circle key="mg2" cx={165} cy={s - 24.5} r={2.6} fill={INK} />);
  out.push(<circle key="mg3" cx={155} cy={s - 24.5} r={2} fill={bronzeL} />, <circle key="mg4" cx={165} cy={s - 24.5} r={2} fill={bronze} />);
  // Braços: ombro curto saindo da manga e os antebraços em diagonal, com as mãos juntas na cintura
  out.push(r(153, s - 23, 2.4, 3, INK), r(165, s - 23, 2.4, 3, INK), r(153.5, s - 23, 1.6, 2.5, bronzeL), r(165.5, s - 23, 1.6, 2.5, bronze));
  for (let k = 0; k < 3; k++) {
    out.push(r(153.6 + k * 1.6, s - 21.2 + k * 0.5, 2.4, 2.4, INK), r(164 - k * 1.6, s - 21.2 + k * 0.5, 2.4, 2.4, INK));
    out.push(r(154 + k * 1.6, s - 20.8 + k * 0.5, 1.8, 1.6, bronzeL), r(164.2 - k * 1.6, s - 20.8 + k * 0.5, 1.8, 1.6, bronze));
  }
  out.push(r(158.6, s - 20.2, 2.8, 2, INK), r(159, s - 19.8, 2, 1.4, shade(bronzeL, 0.1)));
  // Pescoço e a cabeça redondinha, com o cabelo repartido, o coque pequeno atrás e o rosto
  out.push(r(158.8, s - 29, 2.4, 3, INK), r(159.2, s - 29, 1.6, 3, bronze));
  const head = [2, 3, 3.5, 3.5, 3.5, 3, 2];
  head.forEach((hw, k) => out.push(r(160 - hw - 0.8, s - 36 + k - 0.6, hw * 2 + 1.6, 1.6, INK)));
  out.push(<circle key="bun0" cx={162.4} cy={s - 36.4} r={2.2} fill={INK} />, <circle key="bun1" cx={162.4} cy={s - 36.4} r={1.5} fill={bronzeD} />);
  head.forEach((hw, k) => out.push(r(160 - hw, s - 36 + k, hw * 2, 1, k < 2 ? bronzeD : bronze)));
  out.push(r(156.5, s - 34, 1, 3, bronzeD), r(162.5, s - 34, 1, 3, bronzeD), r(157.5, s - 34, 2.5, 3, bronzeL));
  out.push(r(158.3, s - 32.6, 0.9, 0.8, INK), r(160.8, s - 32.6, 0.9, 0.8, INK), r(159.4, s - 31, 1.4, 0.5, bronzeD));
  const shine = since('coroa') < 3;
  out.push(r(157.5, s - 35.2, 5, 0.8, shine ? '#ffe27a' : bronzeL), r(159.5, s - 36, 1, 0.8, shine ? '#ffe27a' : bronzeL));
  if (shine) out.push(<circle key="sh" cx={160} cy={s - 35} r={5} fill="url(#ts-glow)" />);
  // O pombo atrevido pousado na cabeça (voa quando tocado e volta)
  const pf = since('pombo');
  out.push(<Pigeon key="pomb" x={159 + (pf < 4 ? pf * 30 : 0)} y={s - 36.5} fly={pf < 4 ? Math.sin((pf / 4) * Math.PI) * 1.2 : 0} t={t} />);
  // Canteiros de flores dos dois lados
  const shake = since('flores') < 0.7;
  out.push(<Flowers key="f1" x={96} w={26} ground={PG} colors={['#ec6a8c', '#f2b705', '#b77fd8']} shake={shake} />, <Flowers key="f2" x={198} w={26} ground={PG} colors={['#b77fd8', '#ffffff', '#ec6a8c']} shake={shake} />);
  out.push(<Bench key="bn" x={262} ground={PG + 2} />);
  out.push(<Lamp key="l1" x={84} ground={PG + 2} on={night || since('lampiao') < 5} />, <Lamp key="l2" x={294} ground={PG + 2} on={night || since('lampiao') < 5} />);
  if (night) out.push(<circle key="ng" cx={160} cy={PG - 50} r={22} fill="url(#ts-glow)" opacity={0.4} />);
  return <g>{out}</g>;
}

/** A estátua fica no alto do pedestal: a cena desce um pouco para ela não ficar embaixo do título. */
const PDY = 8;

export const PrincesaScene = makeTownScene({
  ground: PG + PDY,
  focus: 160,
  seed: 303,
  floor: 'plaza',
  blocks: 6,
  Art: (p) => <g transform={`translate(0 ${PDY})`}>{PrincessArt(p)}</g>,
  trees: [{ x: 44, s: 3.4 }, { x: 322, s: 3 }],
  props: shift([
    { key: 'coroa', emoji: '👑', label: 'A tiara da princesa', tip: 'Toque na tiara da estátua! 👑', hit: { x: 154, y: PG - 70, w: 12, h: 4 }, lines: ['Uma tiara de princesa! 👑', 'Brilha que nem ouro! ✨'], sound: 'plim', fx: 'twinkle', colors: ['#ffe27a', '#ffffff'] },
    { key: 'estatua', emoji: '🗽', label: 'A estátua de bronze', tip: 'Toque no vestido rodado da estátua! 💜', hit: { x: 144, y: PG - 65, w: 32, h: 31 }, lines: ['É a Princesa Leopoldina! 💜', 'Ela deu nome à nossa cidade!', 'Uma estátua de bronze! ✨'], sound: 'plim', fx: 'sparks' },
    { key: 'placa', emoji: '📜', label: 'As placas do pedestal', tip: 'Leia as plaquinhas do pedestal! 📜', hit: { x: 142, y: PG - 30, w: 36, h: 14 }, lines: ['Princesa Leopoldina, filha de Dom Pedro II 👑'], sound: 'pop', fx: 'twinkle' },
    { key: 'pombo', emoji: '🕊️', label: 'O pombo atrevido', tip: 'Tem um pombo em cima da cabeça dela! 🕊️', hit: { x: 155, y: PG - 77, w: 12, h: 7 }, lines: ['Pruu! Até o pombo veio visitar! 🕊️', 'Sai daí, pombinho! 😄'], sound: 'chirp', echo: 'chirp', cool: 4 },
    { key: 'bandeiras', emoji: '🇧🇷', label: 'As bandeiras', tip: 'Toque nas bandeiras lá no alto! 🇧🇷', hit: { x: 234, y: PG - 76, w: 36, h: 24 }, lines: ['A bandeira do Brasil e a de Minas! 🇧🇷', 'Olha como elas dançam no vento! 💨'], sound: 'rustle', cool: 3 },
    { key: 'flores', emoji: '🌸', label: 'Os canteiros de flores', tip: 'Toque nas flores do canteiro! 🌸', hit: { x: 94, y: PG - 10, w: 132, h: 12 }, lines: ['Que flores cheirosas! 🌸', 'Flores pra princesa! 💐'], sound: 'rustle', fx: 'petals' },
    { key: 'lampiao', emoji: '💡', label: 'Os postes da praça', tip: 'Toque num poste de luz! 💡', hit: { x: 78, y: PG - 36, w: 12, h: 38 }, lines: ['Acendeu a praça! 💡'], sound: 'zap', fx: 'sparks', at: { x: 84, y: PG - 34 } },
  ], PDY),
  linesDay: ['Oi! 👋', 'Que estátua bonita! 💜', 'Sabia que a cidade tem nome de princesa? 👑', 'Bom passeio! 😊'],
  linesNight: ['Boa noite! 🌙', 'A praça à noite é linda! ✨', 'Olha os vagalumes! ✨'],
  firstTip: 'Toque na estátua, nas placas e nas bandeiras! 👆',
  dragText: '👈 Arraste para ver a praça toda 👉',
});

/* ================= Centro Cultural Mauro de Almeida (antigo Fórum) ================= */

const FG = 82;

function ForumArt({ t, night, since }: ArtProps) {
  const pink = '#eba59c';
  const pinkL = '#f3b8af';
  const pinkD = '#cf8a80';
  const white = '#fbf7ec';
  const red = '#8a2f2a';
  const out: ReactNode[] = [];
  // Corpo do sobrado e o bloco do meio (um pouco mais à frente e mais claro)
  out.push(b(80, 26, 160, FG - 26, pink));
  out.push(r(136, 22, 48, FG - 22, pinkL));
  out.push(r(80, FG - 6, 160, 6, pinkD), r(80, FG - 7, 160, 1, white));
  out.push(r(80, 52, 160, 2, white), r(80, 54, 160, 1, pinkD));
  // Cornija, platibanda com balaústres e o frontão do meio com a balança da justiça
  out.push(b(78, 23, 164, 3, white), b(78, 14, 164, 2, white));
  for (let k = 0; k < 40; k++) out.push(r(80 + k * 4, 16, 1.6, 7, white), r(80.4 + k * 4, 18, 0.8, 3, '#e2dccb'));
  for (const px of [80, 106, 132, 184, 210, 236]) out.push(b(px, 11, 4, 12, white));
  for (let i = 0; i < 7; i++) {
    const hw = 16 - i * 2;
    out.push(r(160 - hw, 11 - i * 1.4, hw * 2, 1.4, white));
  }
  out.push(r(144, 11, 32, 1, '#e2dccb'));
  const tilt = since('balanca') < 3 ? Math.sin(since('balanca') * 6) * 3 : Math.sin(t * 0.8) * 0.6;
  out.push(r(159.5, 0, 1, 9, '#c9a227'));
  out.push(<g key="bal" transform={`rotate(${tilt.toFixed(1)} 160 1)`}>{[r(153, 1, 14, 0.8, '#c9a227'), r(152, 2, 3, 2.4, '#c9a227'), r(165, 2, 3, 2.4, '#c9a227')]}</g>);
  // Pilastras brancas e as sombras da cornija e do friso
  out.push(sh(80, 26, 160, 2.5, 0.2), sh(80, 55, 160, 1.5, 0.15), sh(184, 22, 4, FG - 28, 0.12));
  for (const px of [80, 106, 132, 184, 210, 236]) out.push(r(px, 26, 4, FG - 32, white), r(px + 3, 26, 1, FG - 32, '#e2dccb'), sh(px + 4, 28, 1.5, FG - 34, 0.12));
  // Janelas de cima, em arco, com caixilhos vermelhos
  for (const wx of [89, 115, 141, 169, 193, 219]) {
    const mid = wx === 141 || wx === 169;
    out.push(b(wx, 30, 10, 18, red), r(wx + 1, 29, 8, 1, red), r(wx + 2, 28, 6, 1, red));
    out.push(r(wx + 1.5, 31, 7, 16, glass(night)), r(wx + 4.6, 31, 0.8, 16, red), r(wx + 1.5, 38, 7, 0.8, red));
    if (!night) out.push(r(wx + 2, 32, 1.2, 5, '#ffffff', 0.35), r(wx + 5.6, 40, 1.2, 5, '#ffffff', 0.25));
    if (mid) out.push(r(wx - 1, 47, 12, 1.2, white), ...Array.from({ length: 4 }, (_, k) => r(wx + k * 3, 48, 0.8, 3, white)));
    out.push(r(wx - 1, 48, 12, 1, white));
  }
  // Portas de baixo, vermelhas com bandeira de vidro
  for (const wx of [89, 115, 193, 219]) {
    out.push(b(wx, 58, 10, FG - 64, red), r(wx + 1, 59, 8, 3, glass(night)), r(wx + 4.6, 62, 0.8, FG - 68, '#6a2420'));
    out.push(r(wx + 1.5, 64, 2.5, 4, '#a0403a'), r(wx + 6, 64, 2.5, 4, '#a0403a'));
  }
  // Porta do meio aberta: a exposição lá dentro, com os quadros que mudam de cor
  const paint = since('quadros') < 4 ? Math.floor(t * 3) : 0;
  const pal = ['#d64545', '#2f5fb3', '#f2b705', '#3aa655', '#ec6a8c'];
  out.push(b(146, 58, 28, FG - 64, '#3a2a20'), r(145, 56, 30, 2, red));
  for (let i = 0; i < 3; i++) out.push(b(149 + i * 8, 62, 6, 7, '#c9a227'), r(150 + i * 8, 63, 4, 5, pal[(i + paint) % 5]), r(150.5 + i * 8, 65, 3, 1.5, pal[(i + paint + 2) % 5]));
  // Faixa da exposição sobre a porta
  out.push(<g key="fx" className="cw-sway" style={{ animationDuration: '2.6s' }}>{[b(146, 46, 28, 7, '#d64545'), <PixelText key="arte" text="ARTE" x={153} y={47} fill="#ffffff" />]}</g>);
  // Escadaria larga
  for (let i = 0; i < 3; i++) out.push(r(132 - i * 6, FG + i * 2, 56 + i * 12, 2, i % 2 ? '#c4bca6' : '#d9d2bf'));
  // Vasos com palmeirinhas dos lados da escada
  for (const vx of [124, 192]) {
    out.push(b(vx, FG - 6, 6, 6, '#b5523b'), r(vx, FG - 6, 6, 1, '#d4704f'));
    for (let k = 0; k < 5; k++) out.push(r(vx + 3 + Math.cos(k * 1.2 + 0.3) * 4 - 1, FG - 12 + Math.abs(Math.sin(k * 1.2)) * 3, 3, 1.4, k % 2 ? '#3a8a35' : '#5aa84a'));
  }
  // Carrinho de livros
  out.push(b(52, FG - 14, 26, 10, '#2f5fb3'), r(54, FG - 4, 3, 3, INK), r(73, FG - 4, 3, 3, INK));
  ['#d64545', '#f2b705', '#3aa655', '#ec6a8c', '#7b4fa0', '#12a3a0'].forEach((c, i) => out.push(r(54 + i * 4, FG - 21 + (i % 2), 3, 7 - (i % 2), c)));
  // Violinista na calçada
  const play = since('musica') < 5;
  out.push(<Character key="vio" x={262} y={FG + 3} config={VIOLIN} frame={play && Math.sin(t * 8) > 0 ? 1 : 0} />);
  out.push(r(264, FG - 12, 6, 3, '#a0703e'), r(268, FG - 14 + (play ? Math.sin(t * 16) : 0), 8, 0.6, '#e9e1d3'));
  // À noite (ou quando tocado), as luzes coloridas da fachada vão trocando de cor
  const show = night || since('luzes') < 6;
  if (show) {
    const cols = ['#a05ad8', '#3ad88a', '#5a8ae8', '#ec6a8c'];
    [80, 106, 132, 184, 210, 236].forEach((px, i) => {
      const c = cols[(Math.floor(t / 2) + i) % cols.length];
      out.push(<rect key={`up${px}`} x={px - 6} y={26} width={16} height={FG - 32} fill={c} opacity={0.28} />, r(px - 1, FG - 7, 6, 2, '#2f3b42'), r(px, FG - 8, 4, 1, c));
    });
    out.push(<circle key="ng" cx={160} cy={60} r={20} fill="url(#ts-glow)" opacity={0.5} />);
  }
  return <g>{out}</g>;
}
const VIOLIN = randomLook();

/** O sobrado é alto (platibanda e frontão): a cena desce um pouco para o topo aparecer inteiro. */
const FDY = 10;

export const CentroCulturalScene = makeTownScene({
  ground: FG + FDY,
  focus: 160,
  seed: 304,
  floor: 'plaza',
  blocks: 7,
  Art: (p) => <g transform={`translate(0 ${FDY})`}>{ForumArt(p)}</g>,
  trees: [{ x: 26, s: 3.2 }, { x: 300, s: 3.4 }],
  props: shift([
    { key: 'quadros', emoji: '🖼️', label: 'A exposição', tip: 'Olhe a exposição pela porta aberta! 🖼️', hit: { x: 145, y: 56, w: 30, h: 20 }, lines: ['Uma exposição de arte! 🖼️', 'Quantas cores! 🎨'], sound: 'plim', fx: 'sparks', colors: ['#d64545', '#2f5fb3', '#f2b705'] },
    { key: 'balanca', emoji: '⚖️', label: 'A balança da justiça', tip: 'Tem uma balança lá no alto do prédio! ⚖️', hit: { x: 148, y: -2, w: 24, h: 14 }, lines: ['A balança da justiça! Aqui já foi o Fórum ⚖️'], sound: 'clang', cool: 3 },
    { key: 'colunas', emoji: '🏛️', label: 'As janelas vermelhas', tip: 'Toque numa janela vermelha! 🏛️', hit: { x: 87, y: 28, w: 14, h: 22 }, lines: ['Janelas de prédio antigo! 🏛️', 'Esse prédio cor-de-rosa é bem antigo!'], sound: 'creak', fx: 'twinkle' },
    { key: 'livros', emoji: '📚', label: 'O carrinho de livros', tip: 'Tem livros pra todo mundo! 📚', hit: { x: 50, y: FG - 22, w: 30, h: 22 }, lines: ['Livros pra todo mundo ler! 📚', 'Qual você vai escolher? 📖'], sound: 'pop', fx: 'sparks' },
    { key: 'faixa', emoji: '🎨', label: 'A faixa da exposição', tip: 'Toque na faixa vermelha! 🎨', hit: { x: 144, y: 44, w: 32, h: 11 }, lines: ['Hoje tem exposição! 🎨'], sound: 'pop', fx: 'confetti' },
    { key: 'luzes', emoji: '💡', label: 'As luzes coloridas', tip: 'Toque na luz do chão, perto da pilastra! 💡', hit: { x: 204, y: FG - 12, w: 16, h: 10 }, lines: ['Luzes coloridas no prédio! 💜💚', 'À noite o prédio fica todo colorido! ✨'], sound: 'zap', fx: 'sparks', colors: ['#a05ad8', '#3ad88a', '#5a8ae8'], cool: 6 },
    { key: 'musica', emoji: '🎻', label: 'O violinista', tip: 'Tem alguém tocando na calçada! 🎻', hit: { x: 252, y: FG - 18, w: 22, h: 22 }, lines: ['Tem música no Centro Cultural! 🎻', 'Que som bonito! 🎶'], sound: 'musica', fx: 'notes', at: { x: 264, y: FG - 18 }, cool: 4 },
  ], FDY),
  linesDay: ['Oi! 👋', 'Vou ver a exposição! 🖼️', 'Já leu esse livro? 📚', 'Aqui era o Fórum! ⚖️', 'Que prédio cor-de-rosa! 🌸'],
  linesNight: ['Boa noite! 🌙', 'Olha as luzes coloridas! ✨'],
  firstTip: 'Toque na balança, nos quadros e nas luzes! 👆',
  dragText: '👈 Arraste para ver o prédio todo 👉',
});

/* ================= Praça Félix Martins ================= */

const QG = 84;

function ConchaArt({ t, time, night, since }: ArtProps) {
  const out: ReactNode[] = [];
  // Concha acústica: arco em degraus com os gomos
  for (let i = 0; i < 18; i++) {
    const hw = Math.round(Math.sqrt(324 - i * i) * 2.6);
    out.push(r(160 - hw - 1, QG - 14 - i * 2.4 - 1, hw * 2 + 2, 3.4, INK));
  }
  for (let i = 0; i < 18; i++) {
    const hw = Math.round(Math.sqrt(324 - i * i) * 2.6);
    out.push(r(160 - hw, QG - 14 - i * 2.4, hw * 2, 2.4, i % 3 === 0 ? '#e9e4d6' : '#f7f4ea'));
  }
  for (let i = 0; i < 12; i++) {
    const hw = Math.round(Math.sqrt(144 - i * i) * 3);
    out.push(r(160 - hw, QG - 14 - i * 2.4, hw * 2, 2.4, night ? '#4a3d5c' : i % 2 ? '#d9d2bf' : '#e2dccb'));
  }
  for (const d of [-24, -12, 0, 12, 24]) out.push(r(160 + d - 0.5, QG - 14 - 28 + Math.abs(d) * 0.4, 1, 28 - Math.abs(d) * 0.4, '#cfc6b0'));
  // Palco e o painel de azulejos azuis
  out.push(b(108, QG - 14, 104, 4, '#d9d2bf'));
  out.push(b(110, QG - 10, 100, 10, '#2f5fb3'));
  const glow = since('azulejos') < 3;
  for (let i = 0; i < 25; i++) out.push(r(110 + i * 4, QG - 10 + (i % 2) * 4, 2, 2, glow ? '#ffffff' : '#e8f0ff'));
  out.push(r(126, QG - 8, 8, 6, '#8db6e8'), r(150, QG - 7, 20, 4, '#8db6e8'), r(186, QG - 8, 8, 6, '#8db6e8'), r(130, QG - 9, 2, 2, '#3aa655'), r(190, QG - 9, 2, 2, '#3aa655'));
  // Músico na concha quando tocada (e à tarde, o sanfoneiro toca sozinho)
  const show = since('concha') < 6 || time === 'dusk';
  if (show) {
    out.push(<Character key="mus" x={160} y={QG - 13} config={MUSIC} frame={Math.sin(t * 8) > 0 ? 1 : 2} />);
    const open = 4 + Math.sin(t * 5) * 2;
    out.push(r(157 - open / 2, QG - 22, 3, 5, '#d64545'), r(160 - open / 2 + 3, QG - 22, open, 5, '#f7f4ea'), r(163 + open / 2, QG - 22, 3, 5, '#d64545'));
    for (let k = 0; k < Math.floor(open); k++) out.push(r(160 - open / 2 + 3 + k, QG - 22, 0.5, 5, '#2f3b42'));
  }
  if (night || show) out.push(<circle key="lg" cx={160} cy={QG - 30} r={26} fill="url(#ts-glow)" opacity={0.45} />);
  // Barraquinhas da feirinha de artesanato
  const stall = (x: number, c: string, key: string, goods: string[]) => {
    const bounce = since(key) < 1.2 ? -Math.abs(Math.sin(since(key) * 10)) * 2 : 0;
    const flap = Math.sin(t * 2 + x) * 0.5;
    out.push(
      <g key={key}>
        {r(x - 1, QG - 34, 40, 2, INK)}
        {Array.from({ length: 10 }, (_, i) => r(x + i * 3.8, QG - 33, 3.8, 6, i % 2 ? '#ffffff' : c))}
        {Array.from({ length: 10 }, (_, i) => r(x + i * 3.8 + 1, QG - 27 + (i % 2 ? flap : -flap), 1.8, 2, i % 2 ? '#ffffff' : c))}
        {r(x + 1, QG - 27, 1.5, 27, '#8a5a2b')}
        {r(x + 35, QG - 27, 1.5, 27, '#8a5a2b')}
        {b(x, QG - 12, 38, 4, '#c58b4a')}
        {r(x + 2, QG - 8, 34, 8, '#a0703e')}
        <g transform={`translate(0 ${bounce})`}>{goods.map((g, i) => r(x + 3 + i * 7, QG - 16, 5, 4, g))}</g>
      </g>,
    );
  };
  stall(46, '#d64545', 'feira1', ['#ec6a8c', '#f2b705', '#fdf6e3', '#3aa655', '#b77fd8']);
  stall(236, '#12a3a0', 'feira2', ['#c58b4a', '#d64545', '#f2b705', '#8a3b2a', '#fdf6e3']);
  // Busto na coluna de azulejos azuis (como na praça)
  const bust = since('busto') < 3;
  out.push(b(219, QG - 30, 10, 30, '#2f5fb3'));
  for (let k = 0; k < 14; k++) out.push(r(220 + (k % 2) * 4, QG - 29 + k * 2, 2, 1, '#e8f0ff'));
  out.push(b(217, QG - 33, 14, 3, '#e2dccb'), b(219, QG - 38, 10, 5, '#7f7a70'), b(221, QG - 44, 6, 6, '#7f7a70'), r(222, QG - 43, 2, 4, '#9a958a'));
  if (bust) out.push(<circle key="bg" cx={224} cy={QG - 40} r={8} fill="url(#ts-glow)" />);
  // Pipoqueiro (a pipoca pula sozinha de vez em quando)
  const pop = since('pipoca') < 2 || auto(t, 5) < 0.6;
  out.push(b(20, QG - 18, 16, 14, '#d64545'), r(21, QG - 17, 14, 7, '#fff6d6'), r(22, QG - 4, 3, 4, INK), r(31, QG - 4, 3, 4, INK), r(20, QG - 24, 16, 2, '#f2b705'), r(27, QG - 22, 1, 4, '#8a5a2b'));
  for (let i = 0; i < 8; i++) out.push(r(22 + (i % 4) * 3, QG - 15 + Math.floor(i / 4) * 2 - (pop ? ((i + Math.floor(t * 8)) % 3) : 0), 2, 2, '#fffdf2'));
  // Pombinhas no chão
  const pf = since('pombos');
  out.push(<Pigeon key="pg1" x={96} y={QG + 6} fly={pf < 3 ? pf : 0} t={t} />, <Pigeon key="pg2" x={106} y={QG + 8} fly={pf < 3 ? pf * 0.9 : 0} t={t + 2} />, <Pigeon key="pg3" x={208} y={QG + 7} fly={pf < 3 ? pf * 1.1 : 0} t={t + 4} />);
  out.push(<Lamp key="l1" x={92} ground={QG} on={night} />, <Lamp key="l2" x={290} ground={QG} on={night} />);
  return <g>{out}</g>;
}
const MUSIC = randomLook();

export const PracaFelixScene = makeTownScene({
  ground: QG,
  focus: 160,
  seed: 305,
  floor: 'plaza',
  blocks: 6,
  Art: ConchaArt,
  trees: [{ x: 6, s: 3.6 }, { x: 74, s: 2.6 }, { x: 306, s: 2.8 }, { x: 334, s: 3.6 }],
  props: [
    { key: 'concha', emoji: '🐚', label: 'A concha acústica', tip: 'Toque na concha acústica! 🐚', hit: { x: 116, y: QG - 58, w: 88, h: 44 }, lines: ['Música na concha acústica! 🎶', 'Que som bonito! 🪗'], sound: 'musica', fx: 'notes', at: { x: 160, y: QG - 40 }, cool: 6 },
    { key: 'azulejos', emoji: '💙', label: 'O painel de azulejos', tip: 'Toque nos azulejos azuis do palco! 💙', hit: { x: 108, y: QG - 12, w: 104, h: 12 }, lines: ['Azulejos azuis: A Lenda do Feijão Cru! 💙', 'Cada quadradinho foi pintado! 🖌️'], sound: 'plim', fx: 'sparks', colors: ['#8db6e8', '#ffffff', '#2f5fb3'] },
    { key: 'busto', emoji: '🗿', label: 'O busto na coluna azul', tip: 'Tem um busto numa coluna de azulejos! 🗿', hit: { x: 216, y: QG - 46, w: 16, h: 46 }, lines: ['Um busto numa coluna de azulejos! 💙', 'Os azulejos são azul e branco!'], sound: 'plim', fx: 'twinkle' },
    { key: 'feira1', emoji: '🧶', label: 'A barraca de artesanato', tip: 'Visite a barraca vermelha! 🧶', hit: { x: 44, y: QG - 36, w: 42, h: 36 }, lines: ['Artesanato feito à mão! 🧶', 'Olha que bonito esse crochê!'], sound: 'pop', fx: 'confetti' },
    { key: 'feira2', emoji: '🍯', label: 'A barraca de doces e cerâmica', tip: 'Visite a barraca azul! 🍯', hit: { x: 234, y: QG - 36, w: 42, h: 36 }, lines: ['Tem cerâmica e docinho! 🍯', 'Tudo feito aqui! 🏺'], sound: 'pop', fx: 'confetti' },
    { key: 'pipoca', emoji: '🍿', label: 'O pipoqueiro', tip: 'Que cheirinho de pipoca! 🍿', hit: { x: 18, y: QG - 26, w: 20, h: 26 }, lines: ['Pipoca quentinha! 🍿', 'Ploc, ploc! 🍿'], sound: 'pop', fx: 'smoke', at: { x: 28, y: QG - 26 }, cool: 2 },
    { key: 'pombos', emoji: '🕊️', label: 'As pombinhas da praça', tip: 'Tem pombinhas ciscando no chão! 🕊️', hit: { x: 88, y: QG, w: 130, h: 10 }, lines: ['Pruu! 🕊️', 'As pombinhas da praça! 🕊️'], sound: 'chirp', echo: 'chirp', cool: 3 },
  ],
  linesDay: ['Oi! 👋', 'Hoje tem feirinha! 🧺', 'Vamos ver o show? 🎶', 'Que praça gostosa! 🌳', 'Quer pipoca? 🍿'],
  linesNight: ['Boa noite! 🌙', 'A concha acesa é linda! ✨', 'Olha os vagalumes! ✨'],
  firstTip: 'Toque na concha, nos azulejos e na feirinha! 👆',
  dragText: '👈 Arraste para ver a praça toda 👉',
});

/* ================= Rua das Pedras (Piacatuba) ================= */

const SG = 76;
const CHANNEL = 92;

function StonesArt({ t, night, since }: ArtProps) {
  const out: ReactNode[] = [];
  // Casarões caiados: parede branca, barrado colorido, janelas e portas pintadas
  const houses = [
    { x: 30, w: 52, h: 36, wall: '#f7f4ea', barra: '#e0b84a', door: '#2f5fb3' },
    { x: 86, w: 64, h: 44, wall: '#f4efe0', barra: '#2f7f8a', door: '#2f7f8a' },
    { x: 154, w: 52, h: 38, wall: '#f7f4ea', barra: '#c4553a', door: '#3a6b3a' },
    { x: 210, w: 60, h: 42, wall: '#f2ead2', barra: '#2f5fb3', door: '#8a3b2a' },
  ];
  const open = since('casarao') < 4;
  for (const [i, h] of houses.entries()) {
    out.push(b(h.x, SG - h.h, h.w, h.h, h.wall), r(h.x, SG - 7, h.w, 7, h.barra), r(h.x, SG - 8, h.w, 1, shade(h.barra, -0.2)));
    out.push(r(h.x, SG - h.h, 2, h.h - 7, h.door), r(h.x + h.w - 2, SG - h.h, 2, h.h - 7, h.door));
    for (let k = 0; k < 6; k++) out.push(r(h.x - 3 + k, SG - h.h - 1 - k, h.w + 6 - 2 * k, 1, k % 2 ? '#a84a32' : '#b5523b'));
    tiles(out, h.x - 3, SG - h.h - 1, h.w + 6, 6, 1, 1, '#7a3020');
    out.push(sh(h.x, SG - h.h, h.w, 2, 0.2), sh(h.x + h.w - 8, SG - h.h, 8, h.h, 0.07));
    const n = Math.floor((h.w - 10) / 14);
    for (let k = 0; k < n; k++) {
      const wx = h.x + 7 + k * 14 + (k >= n / 2 ? 6 : 0);
      out.push(b(wx - 1, SG - h.h + 7, 9, 12, h.door), r(wx, SG - h.h + 8, 7, 10, open && i === 1 ? '#3a2a20' : glass(night)), r(wx + 3, SG - h.h + 8, 1, 10, h.door));
    }
    out.push(b(h.x + h.w / 2 - 4, SG - 16, 8, 16, h.door), r(h.x + h.w / 2 - 0.5, SG - 16, 1, 16, shade(h.door, -0.25)));
  }
  if (open) out.push(<g key="who"><svg x={100} y={SG - 36} width={7} height={10} viewBox={`100 ${SG - 36} 7 10`} overflow="hidden"><Character x={103.5} y={SG - 18} config={NEIGHBOR} frame={Math.sin(t * 10) > 0 ? 1 : 2} /></svg></g>);
  // Lampiões coloniais presos nas paredes
  for (const lx of [84, 152, 208]) {
    out.push(r(lx - 3, SG - 30, 5, 1, INK), b(lx - 4, SG - 30, 4, 5, night ? '#fff2b0' : '#dfe8e6'), r(lx - 4.5, SG - 31, 5, 1, INK));
    if (night) out.push(<circle key={`lg${lx}`} cx={lx - 2} cy={SG - 27} r={8} fill="url(#ts-glow)" opacity={0.7} />);
  }
  // Galo no muro
  const crow = since('galo') < 1.5;
  out.push(b(270, SG - 12, 30, 12, '#d9d2bf'));
  out.push(r(280, SG - 20 - (crow ? 2 : 0), 6, 5, '#c9762b'), r(285, SG - 23 - (crow ? 2 : 0), 3, 3, '#c9762b'), r(286, SG - 25 - (crow ? 2 : 0), 2, 2, '#d64545'), r(288, SG - 22 - (crow ? 2 : 0), 2, 1, '#f2b705'), r(278, SG - 22, 3, 4, '#2f5a3a'), r(282, SG - 15, 1, 3, '#f2b705'), r(284, SG - 15, 1, 3, '#f2b705'));
  // Charrete com o cavalo (o cavalo mexe o rabo)
  out.push(b(4, SG - 2, 20, 8, '#8a5a2b'), <circle key="rd" cx={14} cy={SG + 8} r={5} fill="none" stroke={INK} strokeWidth={1.2} />);
  const neigh = since('charrete') < 1.2 ? -2 : 0;
  const tail = Math.sin(t * 3) > 0.6 ? 1 : 0;
  out.push(b(-24, SG - 8, 22, 9, '#6b4423'), r(-6, SG - 16 + neigh, 5, 10, '#6b4423'), r(-3, SG - 18 + neigh, 6, 4, '#6b4423'), r(-22, SG + 1, 2, 8, '#4a2c17'), r(-6, SG + 1, 2, 8, '#4a2c17'), r(-26 - tail, SG - 6 - tail, 2, 6, '#2b1b0e'), r(-4, SG - 17 + neigh, 3, 1, '#2b1b0e'));
  // Marco da história (pedra com a placa)
  out.push(b(296, SG - 2, 16, 10, '#8f887a'), r(298, SG, 12, 4, '#cfc6b0'), r(299, SG + 1, 10, 0.8, '#5c5a52'), r(299, SG + 2.6, 8, 0.8, '#5c5a52'));
  // Placa de setas de madeira (Rua das Pedras, Casarão, Cachoeira...)
  const spin = since('placas') < 1.5 ? Math.sin(since('placas') * 12) * 4 : 0;
  out.push(b(322, SG - 46, 4, 48, '#7a5a3a'));
  [
    ['#d64545', -1, SG - 44],
    ['#f2b705', 1, SG - 37],
    ['#2f5fb3', -1, SG - 30],
    ['#3aa655', 1, SG - 23],
  ].forEach(([c, dir, y], i) => {
    const x0 = (dir as number) > 0 ? 326 : 304;
    out.push(
      <g key={`seta${i}`} transform={`rotate(${(spin * (i % 2 ? 1 : -1)).toFixed(1)} 324 ${y as number})`}>
        {b(x0, y as number, 18, 5, c as string)}
        {(dir as number) > 0 ? r(x0 + 18, (y as number) + 1, 2, 3, c as string) : r(x0 - 2, (y as number) + 1, 2, 3, c as string)}
        {r(x0 + 3, (y as number) + 2, 12, 1, '#ffffff', 0.8)}
      </g>,
    );
  });
  // A canaleta no meio da rua, com a água correndo (e o barquinho de papel)
  out.push(r(FULL.x, CHANNEL - 2, FULL.w, 6, '#7d7768'), r(FULL.x, CHANNEL - 1, FULL.w, 4, night ? '#2a6a80' : '#4fb3cf'));
  for (let i = 0; i < 40; i++) out.push(<rect key={`wv${i}`} x={((i * 23 + t * 18) % (W2 + 40)) - 20} y={CHANNEL + (i % 2)} width={5} height={0.8} fill="#d6f6fa" opacity={0.8} />);
  // Uma folha descendo a canaleta, sempre
  const lf = ((t * 14) % (W2 + 120)) - 60;
  out.push(r(lf, CHANNEL, 3, 1.5, '#5aa84a'), r(lf + 1, CHANNEL - 0.5, 1, 0.8, '#3a8a35'));
  const boat = since('agua');
  if (boat < 8) {
    const bx = 20 + boat * 36;
    out.push(<g key="boat" transform={`translate(${bx} ${CHANNEL - 2 + Math.sin(boat * 4) * 0.5})`}>{[r(-4, 0, 8, 2, '#ffffff'), r(-2, -3, 4, 3, '#ffffff'), r(-0.5, -4, 1, 1, '#ffffff'), r(-4, 2, 8, 0.5, '#cfd8dc')]}</g>);
  }
  return <g>{out}</g>;
}
const W2 = 320;
const NEIGHBOR = randomLook();

export const RuaPedrasScene = makeTownScene({
  traffic: { cars: true },
  ground: SG,
  focus: 160,
  seed: 306,
  floor: 'cobble',
  blocks: 0,
  Art: StonesArt,
  lane: [SG + 4, SG + 10],
  props: [
    { key: 'pedras', emoji: '🪨', label: 'As pedras da rua', tip: 'Toque nas pedras do chão! 🪨', hit: { x: 20, y: CHANNEL + 5, w: 280, h: GROUND_END - CHANNEL - 5 }, lines: ['Toc, toc! Pedra por pedra! 🪨', 'Colocadas uma a uma, à mão!'], sound: 'tictac', fx: 'sparks', colors: ['#cfc6b0', '#ffffff'] },
    { key: 'agua', emoji: '💧', label: 'A água no meio da rua', tip: 'Olha a água correndo no meio da rua! 💧', hit: { x: 0, y: CHANNEL - 3, w: 320, h: 8 }, lines: ['A água corre pelo meio da rua! 💧', 'Lá vai o barquinho! ⛵'], sound: 'splash', fx: 'splash', at: { x: 40, y: CHANNEL }, cool: 3 },
    { key: 'casarao', emoji: '🏠', label: 'Os casarões antigos', tip: 'Toque no casarão do meio! 🏠', hit: { x: 86, y: SG - 44, w: 64, h: 44 }, lines: ['Casarões de mais de 100 anos! 🏠', 'Oi! Bem-vindo a Piacatuba! 👋'], sound: 'creak', cool: 4 },
    { key: 'historia', emoji: '✊🏾', label: 'O marco da história', tip: 'Tem uma pedra com placa no canto. Leia! ✊🏾', hit: { x: 294, y: SG - 4, w: 20, h: 14 }, lines: ['Pessoas escravizadas construíram esta rua. Vamos lembrar e respeitar! ✊🏾'], sound: 'plim', fx: 'twinkle', cool: 4 },
    { key: 'placas', emoji: '🪧', label: 'As setas de madeira', tip: 'Tem setas coloridas num poste. Toque nelas! 🪧', hit: { x: 302, y: SG - 46, w: 46, h: 30 }, lines: ['Rua das Pedras, Casarão, Cachoeira! 🪧', 'Pra que lado você vai? 👉'], sound: 'tictac', cool: 1.5 },
    { key: 'charrete', emoji: '🐴', label: 'A charrete', tip: 'Tem um cavalo puxando a charrete! 🐴', hit: { x: -28, y: SG - 20, w: 54, h: 30 }, lines: ['Uma charrete passeando! 🐴', 'Pocotó, pocotó! 🐴'], sound: 'zurro', cool: 2 },
    { key: 'galo', emoji: '🐓', label: 'O galo no muro', tip: 'Tem um galo em cima do muro! 🐓', hit: { x: 274, y: SG - 28, w: 20, h: 16 }, lines: ['Cocoricó! 🐓'], sound: 'apito', cool: 2 },
  ],
  linesDay: ['Oi! 👋', 'Bem-vindo a Piacatuba! 🏡', 'Cuidado com as pedras! 🪨', 'Olha a água! 💧'],
  linesNight: ['Boa noite! 🌙', 'Que rua bonita à noite! ✨'],
  firstTip: 'Toque nas pedras, na água e nas setas! 👆',
  dragText: '👈 Arraste para ver a rua toda 👉',
  water: (_x, y) => y > CHANNEL - 3 && y < CHANNEL + 4,
});

/* ================= Torre da Cruz Queimada (Piacatuba) ================= */

const TG = 84;

function CrossArt({ t, night, since }: ArtProps) {
  const white = '#f6f4ec';
  const blue = '#1d3f86';
  const blueL = '#2f5fb3';
  const out: ReactNode[] = [];
  const tier = (x0: number, y0: number, w: number, h: number) => {
    out.push(b(x0, y0, w, h, white), sh(x0 + w * 0.6, y0, w * 0.4, h, 0.07), r(x0, y0, 3, h, blue), r(x0 + w - 3, y0, 3, h, blue), r(x0 + 3, y0, 1, h, '#ffffff'), sh(x0 + 3, y0, w - 6, 1.5, 0.18));
    out.push(b(x0 - 2, y0 - 3, w + 4, 3, white), r(x0 - 2, y0 - 1, w + 4, 1, blue));
    for (const px of [x0 - 2, x0 + w - 1]) out.push(b(px, y0 - 7, 3, 4, white), r(px + 1, y0 - 9, 1, 2, blue));
  };
  // Três andares: arco com a cruz embaixo, relógio no meio, sino em cima, e a agulha azul
  tier(134, 44, 52, TG - 44);
  tier(142, 22, 36, 19);
  tier(149, 6, 22, 13);
  for (let i = 0; i < 6; i++) {
    const hw = 9 - i * 1.5;
    out.push(r(160 - hw - 1, 2 - i * 2 - 1, hw * 2 + 2, 3, INK));
  }
  for (let i = 0; i < 6; i++) {
    const hw = 9 - i * 1.5;
    out.push(r(160 - hw, 2 - i * 2, hw * 2, 2, i % 2 ? blue : blueL), r(160 - hw, 2 - i * 2, Math.max(0.6, hw * 0.4), 2, '#4a7ac8'));
  }
  out.push(r(159, -16, 2, 7, '#f2b705'), r(157, -14, 6, 2, '#f2b705'));
  // Sino (badala quando tocado e sozinho, de tempos em tempos)
  const bs = Math.min(since('sino'), auto(t, 18, 9));
  const swing = bs < 2 ? Math.sin(bs * 10) * 16 * (1 - bs / 2) : 0;
  out.push(b(154, 8, 12, 9, '#2a3a44'), r(156, 7, 8, 1, '#2a3a44'));
  out.push(<g key="sino" transform={`rotate(${swing.toFixed(1)} 160 9)`}>{[r(159.5, 9, 1, 2, '#6b4423'), r(157.5, 11, 5, 4, '#f2b705'), r(156.5, 14, 7, 1, '#c9a227'), r(158, 11.5, 1, 3, '#ffe27a')]}</g>);
  // Relógio
  out.push(<circle key="rc0" cx={160} cy={31} r={6} fill={blue} />, <circle key="rc1" cx={160} cy={31} r={4.8} fill="#ffffff" />);
  out.push(<line key="rh1" x1={160} y1={31} x2={160 + Math.sin((t * 3 * Math.PI) / 180) * 3.6} y2={31 - Math.cos((t * 3 * Math.PI) / 180) * 3.6} stroke={INK} strokeWidth={0.7} />);
  out.push(<line key="rh2" x1={160} y1={31} x2={160 + Math.sin(((t * 0.25 + 200) * Math.PI) / 180) * 2.4} y2={31 - Math.cos(((t * 0.25 + 200) * Math.PI) / 180) * 2.4} stroke={INK} strokeWidth={1} />);
  // Arco azul grande com a cruz escurecida lá dentro
  const glow = since('cruz') < 4 || night;
  out.push(b(146, 52, 28, TG - 52, '#2e2620'));
  for (let i = 0; i < 4; i++) out.push(r(146 + i * 2, 51 - i, 28 - i * 4, 1, blue));
  out.push(r(144, 52, 2, TG - 52, blue), r(174, 52, 2, TG - 52, blue));
  if (glow) out.push(<circle key="cg" cx={160} cy={64} r={15} fill="url(#ts-glow)" opacity={0.7} />);
  out.push(r(157, 54, 6, 30, '#5a3a24'), r(150, 61, 20, 5, '#5a3a24'), r(157, 54, 2, 30, '#7a5034'), r(150, 61, 20, 1.5, '#7a5034'));
  for (let i = 0; i < 6; i++) out.push(r(157 + (i % 2) * 3, 56 + i * 4.5, 2, 1, '#2a1a12'));
  // Azulejos azuis e brancos nas muretas dos lados
  for (const x0 of [108, 190]) {
    out.push(b(x0, TG - 16, 22, 16, '#ffffff'));
    for (let k = 0; k < 22; k++) {
      const cx = x0 + (k % 5) * 4.4;
      const cy = TG - 15 + Math.floor(k / 5) * 3.6;
      out.push(r(cx + 1, cy + 0.6, 2.4, 2.4, k % 2 ? blueL : blue), r(cx + 1.8, cy + 1.4, 0.8, 0.8, '#ffffff'));
    }
    out.push(r(x0 - 1, TG - 18, 24, 2, '#d9d2bf'));
  }
  // Fitas de promessa amarradas na grade de cima das muretas
  const wind = since('fitas') < 3 ? 2.5 : 1;
  ['#d64545', '#2f5fb3', '#f2b705', '#3aa655', '#ffffff', '#ec6a8c', '#b77fd8'].forEach((c, i) => {
    const sway = Math.sin(t * 3 * wind + i) * wind;
    out.push(<rect key={`fa${i}`} x={110 + i * 3 + sway} y={TG - 18} width={1.4} height={6 + (i % 3) * 2} fill={c} />, <rect key={`fb${i}`} x={192 + i * 3 - sway} y={TG - 18} width={1.4} height={5 + ((i + 1) % 3) * 2} fill={c} />);
  });
  out.push(r(108, TG - 19, 24, 1, INK), r(190, TG - 19, 24, 1, INK));
  // Velinhas acesas aos pés do arco
  const bright = since('velas') < 3;
  for (const [i, cx] of [140, 146, 172, 178].entries()) {
    out.push(r(cx, TG - 6, 2, 6, '#fdf6e3'));
    out.push(<rect key={`fl${cx}`} className="w-light" x={cx} y={TG - 8 - (bright ? 1 : 0)} width={2} height={bright ? 3 : 2} fill="#ffb03a" style={{ animationDelay: `${-i * 0.3}s` }} />);
    if (night || bright) out.push(<circle key={`vg${cx}`} cx={cx + 1} cy={TG - 7} r={5} fill="url(#ts-glow)" opacity={0.6} />);
  }
  // Vaso de flores
  const shake = since('flores') < 0.7;
  out.push(<g key="vaso" className={shake ? 'cw-tree shake' : undefined}>{[b(92, TG - 8, 10, 8, '#c4553a'), r(90, TG - 14, 14, 6, '#3aa655'), r(91, TG - 16, 3, 3, '#f2b705'), r(96, TG - 17, 3, 3, '#ffffff'), r(100, TG - 15, 3, 3, '#ec6a8c')]}</g>);
  // Bem-te-vi pousado na cornija
  const bf = since('passaro');
  const bx = 178 + (bf < 3 ? bf * 30 : 0);
  const by = 16 - (bf < 3 ? Math.sin((bf / 3) * Math.PI) * 14 : 0);
  out.push(<g key="btv" transform={`translate(${bx} ${by})`}>{[r(0, 0, 4, 3, '#3a2a1e'), r(1, 1, 3, 1, '#ffffff'), r(1, 3, 4, 2, '#f2c200'), r(4, 1, 1, 1, '#3a2a1e')]}</g>);
  return <g>{out}</g>;
}

/** A torre tem três andares: a cena desce um pouco para a cruz de cima caber na tela. */
const TDY = 14;

export const CruzQueimadaScene = makeTownScene({
  traffic: { bikes: true },
  ground: TG + TDY,
  focus: 160,
  seed: 307,
  floor: 'dirt',
  blocks: 0,
  Art: (p) => <g transform={`translate(0 ${TDY})`}>{CrossArt(p)}</g>,
  trees: [{ x: 40, s: 3.6 }, { x: 76, s: 2.6 }, { x: 246, s: 2.8 }, { x: 290, s: 3.4 }],
  props: shift(
    [
      { key: 'cruz', emoji: '✝️', label: 'A cruz histórica', tip: 'Toque na cruz lá dentro do arco! ✝️', hit: { x: 146, y: 52, w: 28, h: 32 }, lines: ['A cruz histórica de Piacatuba ✝️', 'Conta a tradição que ela resistiu ao fogo!'], sound: 'plim', fx: 'twinkle', at: { x: 160, y: 58 }, cool: 3 },
      { key: 'sino', emoji: '🔔', label: 'O sino da torre', tip: 'Tem um sino lá no alto! 🔔', hit: { x: 152, y: 5, w: 16, h: 13 }, lines: ['Blém! 🔔', 'O sino tocou! 🔔'], sound: 'bell', fx: 'notes', at: { x: 160, y: 8 }, cool: 2 },
      { key: 'relogio', emoji: '🕰️', label: 'O relógio azul', tip: 'Tem um relógio na torre. Toque nele! 🕰️', hit: { x: 153, y: 24, w: 14, h: 14 }, lines: ['Tic-tac! 🕰️', 'Um relógio de moldura azul!'], sound: 'tictac' },
      { key: 'azulejos', emoji: '💙', label: 'Os azulejos azuis', tip: 'Toque nos azulejos azuis e brancos! 💙', hit: { x: 190, y: TG - 16, w: 22, h: 16 }, lines: ['Azulejos azul e branco! 💙', 'Que desenho bonito!'], sound: 'plim', fx: 'sparks', colors: ['#2f5fb3', '#ffffff'] },
      { key: 'velas', emoji: '🕯️', label: 'As velinhas', tip: 'Toque nas velinhas acesas! 🕯️', hit: { x: 136, y: TG - 10, w: 50, h: 10 }, lines: ['Velinhas acesas com carinho 🕯️'], sound: 'pop', fx: 'smoke', at: { x: 160, y: TG - 10 } },
      { key: 'fitas', emoji: '🎀', label: 'As fitas de promessa', tip: 'Toque nas fitas coloridas! 🎀', hit: { x: 106, y: TG - 20, w: 28, h: 10 }, lines: ['Fitas de promessa coloridas 🎀', 'Cada fita é um pedido! 🙏'], sound: 'rustle' },
      { key: 'flores', emoji: '🌼', label: 'O vaso de flores', tip: 'Toque no vaso de flores! 🌼', hit: { x: 88, y: TG - 18, w: 18, h: 18 }, lines: ['Flores para a cruz 🌼'], sound: 'rustle', fx: 'petals' },
      { key: 'passaro', emoji: '🐦', label: 'O bem-te-vi', tip: 'Tem um passarinho na torre! 🐦', hit: { x: 174, y: 10, w: 14, h: 12 }, lines: ['Bem-te-vi! Bem-te-vi! 🐦'], sound: 'chirp', echo: 'chirp', cool: 3 },
    ],
    TDY,
  ),
  linesDay: ['Oi! 👋', 'Que torre branca e azul! ⛪', 'Vamos acender uma vela? 🕯️', 'Que lugar calmo! 🌿'],
  linesNight: ['Boa noite! 🌙', 'As velas brilham no escuro ✨'],
  firstTip: 'Toque na cruz, no sino e no relógio! 👆',
  dragText: '👈 Arraste para ver em volta 👉',
});
