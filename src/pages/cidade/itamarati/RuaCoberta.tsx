import { memo, type ReactNode } from 'react';
import { randomLook } from '../../../components/CityWorld';
import { Character } from '../../../components/World';
import { shade } from '../../../lib/pixel';
import type { AvatarConfig } from '../../../lib/types';
import { b, r, sh, shift, WavingFlag } from '../sceneArt';
import { INK, PixelText } from '../sceneKit';
import { makeTownScene, type ArtProps } from '../TownScene';

/*
 * Rua Coberta de Itamarati de Minas: o chalé de madeira com o nome da cidade, o 1962 e as bandeiras
 * na frente e, lá dentro, a rua coberta em perspectiva: as lojinhas coloridas dos dois lados, as
 * tesouras de madeira do telhado, as mesas brancas cheias de gente e o céu de luzinhas que sai do
 * globo de luz. À noite (ou quando a banda toca) tem gente dançando. Na frente: a banda, a mesa do
 * dominó, a barraca de pastel e a amarelinha riscada no chão.
 */

const CG = 84;
/** A cena desce para o alto do chalé e as bandeiras não ficarem embaixo do título. */
const CDY = 16;
/** Perspectiva de dentro da rua: ponto de fuga e profundidade do fundo. */
const VP = { x: 160, y: 60 };
const ZF = 4;
const P = (xw: number, yw: number, z: number): [number, number] => [VP.x + xw / z, VP.y + yw / z];
const pts = (...ps: [number, number][]) => ps.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
const FRAMES = [3.5, 2.7, 2, 1.45];
const FLOOR = 24;
const EAVE = -18;
const RIDGE = -34;
const ceilY = (xw: number) => EAVE + (RIDGE - EAVE) * (1 - Math.abs(xw) / 100);
const WOOD = '#7a4426';
const WOOD_D = '#5a2e18';
const WOOD_L = '#9a5a32';
const SHOPS: { side: -1 | 1; z0: number; z1: number; c: string }[] = [
  { side: -1, z0: 1, z1: 1.5, c: '#f2d48a' },
  { side: -1, z0: 1.5, z1: 2.3, c: '#bfe0f5' },
  { side: -1, z0: 2.3, z1: ZF, c: '#e8a0a0' },
  { side: 1, z0: 1, z1: 1.5, c: '#bfe0c9' },
  { side: 1, z0: 1.5, z1: 2.3, c: '#f7f4ea' },
  { side: 1, z0: 2.3, z1: ZF, c: '#d9c6f0' },
];
const TABLES: [number, number][] = [
  [-40, 3],
  [40, 3],
  [-46, 2.1],
  [46, 2.1],
  [-52, 1.3],
  [52, 1.3],
];
const SEATED: AvatarConfig[] = TABLES.flatMap(() => [randomLook(), randomLook()]);
const DANCERS = [randomLook(), randomLook(), randomLook()];
const BAND = [randomLook(), randomLook()];
const COOK = randomLook();

/** Parede de loja do lado `side`, entre as profundidades z0 e z1 (porta e vitrine). */
function shopWall(out: ReactNode[], s: (typeof SHOPS)[number], night: boolean) {
  const x = s.side * 100;
  const { z0, z1 } = s;
  out.push(<polygon key={`w${s.side}${z0}`} points={pts(P(x, FLOOR, z0), P(x, EAVE, z0), P(x, EAVE, z1), P(x, FLOOR, z1))} fill={s.c} stroke={shade(s.c, -0.35)} strokeWidth={0.5} />);
  const zm = (z0 + z1) / 2;
  const dw = (z1 - z0) * 0.16;
  out.push(<polygon key={`d${s.side}${z0}`} points={pts(P(x, FLOOR, zm - dw), P(x, 4, zm - dw), P(x, 4, zm + dw), P(x, FLOOR, zm + dw))} fill={shade(s.c, -0.45)} />);
  const wa = z0 + (z1 - z0) * 0.1;
  const wb = zm - dw - (z1 - z0) * 0.06;
  out.push(<polygon key={`v${s.side}${z0}`} points={pts(P(x, 12, wa), P(x, -6, wa), P(x, -6, wb), P(x, 12, wb))} fill={night ? '#ffd76a' : '#4f6d7a'} stroke="#f7f2e6" strokeWidth={0.6} />);
  out.push(<polygon key={`a${s.side}${z0}`} points={pts(P(x, -10, z0), P(x, -14, z0), P(x, -14, z1), P(x, -10, z1))} fill={shade(s.c, -0.2)} />);
}

/** Lá dentro da rua coberta (memo): fundo, telhado, lojas, chão, tesouras, colunas e as mesas. */
const Interior = memo(function Interior({ night }: { night: boolean }) {
  const out: ReactNode[] = [];
  // A saída lá do fundo (o céu e a rua de lá)
  out.push(<polygon key="far" points={pts(P(-100, FLOOR, ZF), P(-100, EAVE, ZF), P(0, RIDGE, ZF), P(100, EAVE, ZF), P(100, FLOOR, ZF))} fill={night ? '#24405a' : '#bfe6f5'} />);
  out.push(r(P(-100, 0, ZF)[0], P(0, 8, ZF)[1], 50, P(0, FLOOR, ZF)[1] - P(0, 8, ZF)[1], night ? '#1d3a52' : '#7dbb45'));
  for (const [x, c] of [[140, '#f7f4ea'], [152, '#f2d48a'], [170, '#bfe0f5']] as const) out.push(r(x, 59, 8, 6, c), r(x - 1, 58, 10, 1.4, '#a9523a'), r(x + 3, 61, 2, 2, night ? '#ffd76a' : '#4f6d7a'));
  // Telhado por dentro (duas águas)
  out.push(<polygon key="cl" points={pts(P(-100, EAVE, 1), P(0, RIDGE, 1), P(0, RIDGE, ZF), P(-100, EAVE, ZF))} fill="#a0623a" />);
  out.push(<polygon key="cr" points={pts(P(100, EAVE, 1), P(0, RIDGE, 1), P(0, RIDGE, ZF), P(100, EAVE, ZF))} fill="#8a5030" />);
  for (let k = 1; k < 8; k++) {
    const xw = k * 12.5;
    for (const s of [-1, 1]) out.push(<line key={`rf${k}${s}`} x1={P(s * xw, ceilY(xw), 1)[0]} y1={P(s * xw, ceilY(xw), 1)[1]} x2={P(s * xw, ceilY(xw), ZF)[0]} y2={P(s * xw, ceilY(xw), ZF)[1]} stroke={WOOD_D} strokeWidth={0.5} />);
  }
  // Lojinhas dos dois lados
  for (const s of SHOPS) shopWall(out, s, night);
  // Chão de lajotas com as linhas indo para o fundo
  out.push(<polygon key="fl" points={pts(P(-100, FLOOR, 1), P(100, FLOOR, 1), P(100, FLOOR, ZF), P(-100, FLOOR, ZF))} fill={night ? '#8a8270' : '#d9d0bc'} />);
  for (let xw = -80; xw <= 80; xw += 20) out.push(<line key={`fx${xw}`} x1={P(xw, FLOOR, 1)[0]} y1={P(xw, FLOOR, 1)[1]} x2={P(xw, FLOOR, ZF)[0]} y2={P(xw, FLOOR, ZF)[1]} stroke="#c2b89e" strokeWidth={0.5} />);
  for (const z of [1.15, 1.4, 1.75, 2.2, 2.8, 3.4]) out.push(r(P(-100, FLOOR, z)[0], P(0, FLOOR, z)[1], 200 / z, 0.5, '#c2b89e'));
  // Tesouras de madeira e as colunas (de trás para a frente)
  for (const z of FRAMES) {
    const sw = Math.max(0.8, 3 / z);
    out.push(<polyline key={`tr${z}`} points={pts(P(-100, EAVE, z), P(0, RIDGE, z), P(100, EAVE, z))} fill="none" stroke={WOOD_D} strokeWidth={sw} />);
    out.push(<line key={`tb${z}`} x1={P(-84, EAVE, z)[0]} y1={P(-84, EAVE, z)[1]} x2={P(84, EAVE, z)[0]} y2={P(84, EAVE, z)[1]} stroke={WOOD} strokeWidth={sw * 0.8} />);
    out.push(<line key={`tk${z}`} x1={VP.x} y1={P(0, RIDGE, z)[1]} x2={VP.x} y2={P(0, EAVE, z)[1]} stroke={WOOD} strokeWidth={sw * 0.7} />);
    for (const s of [-1, 1]) {
      const [x0, y0] = P(s * 74, EAVE, z);
      const [x1, y1] = P(s * 84, FLOOR, z);
      out.push(<rect key={`co${z}${s}`} x={Math.min(x0, x1)} y={y0} width={Math.abs(x1 - x0)} height={y1 - y0} fill={WOOD} stroke={INK} strokeWidth={0.4} />);
      out.push(<line key={`br${z}${s}`} x1={P(s * 74, -8, z)[0]} y1={P(s * 74, -8, z)[1]} x2={P(s * 58, EAVE, z)[0]} y2={P(s * 58, EAVE, z)[1]} stroke={WOOD} strokeWidth={sw * 0.6} />);
    }
  }
  // As mesas brancas, com a turma em volta (as de trás primeiro)
  TABLES.forEach(([xw, z], i) => {
    for (const [j, dx] of [-9, 9].entries()) {
      const [px, py] = P(xw + dx, FLOOR, z + 0.06);
      out.push(<g key={`p${i}${j}`} transform={`translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${(1 / z).toFixed(3)})`}><Character x={0} y={0} config={SEATED[i * 2 + j]} frame={0} /></g>);
    }
    const [tx, ty] = P(xw, FLOOR - 8, z);
    const w = 22 / z;
    out.push(r(tx - w / 2 - 0.4, ty - 0.4, w + 0.8, 2.8 / z + 0.8, INK), r(tx - w / 2, ty, w, 2.8 / z, '#f7f7f2'), r(tx - w / 2 + 1 / z, ty + 2.8 / z, 1.2 / z + 0.3, 5.2 / z, '#e2e2da'), r(tx + w / 2 - 2.2 / z, ty + 2.8 / z, 1.2 / z + 0.3, 5.2 / z, '#e2e2da'));
    out.push(r(tx - 3 / z, ty - 1.6 / z, 2 / z + 0.3, 1.6 / z, '#f2c230'), r(tx + 2 / z, ty - 2 / z, 1.4 / z + 0.3, 2 / z, '#d64545'));
  });
  return <g>{out}</g>;
});

/** A frente do chalé (memo): as casas dos lados, as colunas, a viga, o oitão com o nome e o 1962. */
const Facade = memo(function Facade({ night }: { night: boolean }) {
  const out: ReactNode[] = [];
  const gl = night ? '#ffd76a' : '#4f6d7a';
  // Casas dos dois lados
  const house = (x: number, w: number, top: number, c: string, roofC: string) => {
    out.push(<polygon key={`hr${x}`} points={`${x - 2},${top} ${x + w / 2},${top - 9} ${x + w + 2},${top}`} fill={roofC} stroke={INK} strokeWidth={0.7} />);
    out.push(b(x, top, w, CG - top, c), r(x, top, w, 1.2, shade(c, 0.2)), sh(x, top, w, 1.5, 0.18));
    for (let wx = x + 4; wx < x + w - 6; wx += 10) out.push(b(wx, top + 6, 5, 7, gl), r(wx, top + 9, 5, 0.6, '#f7f2e6'), b(wx, top + 18, 5, 7, gl));
    out.push(b(x + w / 2 - 3, CG - 11, 6, 11, shade(c, -0.45)));
  };
  house(-26, 30, 44, '#e8a0a0', '#a9523a');
  house(8, 40, 50, '#f2d48a', '#8a5030');
  house(268, 40, 50, '#bfe0c9', '#a9523a');
  house(312, 34, 44, '#f7f4ea', '#8a5030');
  // Oitão: beiral grosso e as tábuas em pé
  out.push(<polygon key="g0" points="160,-1.5 52,38.5 268,38.5" fill={INK} />, <polygon key="g1" points="160,0.5 56,37 264,37" fill="#4a2614" />);
  out.push(<polygon key="g2" points="160,3 62,37 258,37" fill="#6b3a1e" />, <polygon key="g3" points="160,6 70,36.5 250,36.5" fill={WOOD} />);
  for (let x = 72; x < 250; x += 4) {
    const top = 6 + Math.abs(x + 2 - 160) * (30.5 / 90);
    out.push(r(x, top, 2, 36.5 - top, (x / 4) % 2 ? WOOD_L : WOOD), r(x + 2, top, 0.5, 36.5 - top, WOOD_D));
  }
  // Placa do nome e o 1962
  out.push(b(120, 19, 80, 9, '#4a2814'), r(120, 19, 80, 1, '#6b3a1e'), <PixelText key="nm" text="ITAMARATI DE MINAS" x={128.5} y={21} fill="#f6ead0" />);
  out.push(b(151, 29.5, 18, 6, '#f6ead0'), <PixelText key="yr" text="1962" x={152.5} y={30} fill="#4a2814" />);
  // Viga e as colunas da frente, com mãos-francesas
  out.push(b(62, 37, 196, 5, WOOD_D), r(62, 37, 196, 1, WOOD));
  for (const cx of [76, 234]) {
    out.push(b(cx, 42, 10, CG - 42, WOOD), r(cx, 42, 3, CG - 42, WOOD_L), r(cx + 8, 42, 2, CG - 42, WOOD_D));
    out.push(b(cx - 2, CG - 4, 14, 4, '#9a968a'));
  }
  out.push(<line key="m1" x1={86} y1={52} x2={98} y2={42} stroke={WOOD_D} strokeWidth={2} />, <line key="m2" x1={234} y1={52} x2={222} y2={42} stroke={WOOD_D} strokeWidth={2} />);
  out.push(<line key="m3" x1={76} y1={52} x2={66} y2={42} stroke={WOOD_D} strokeWidth={2} />, <line key="m4" x1={244} y1={52} x2={254} y2={42} stroke={WOOD_D} strokeWidth={2} />);
  return <g>{out}</g>;
});

const LIGHTS = ['#fff2b0', '#ffd76a', '#ffffff', '#ffe9a8'];
const SPOTS = ['#ff5a7a', '#ffd23a', '#7ad0ff', '#b98cff', '#7dff9a'];
/** Pontas do "céu de luzinhas" que sai do globo de luz. */
const RAYS: [number, number][] = [...FRAMES.flatMap((z) => [P(-74, EAVE, z), P(74, EAVE, z)]), P(-60, -24, 1.2), P(60, -24, 1.2), P(-30, -30, 1.25), P(30, -30, 1.25)];
const BALL = { x: VP.x, y: 53 };

function CobertaArt({ t, night, since }: ArtProps) {
  const out: ReactNode[] = [];
  const on = night || since('luzes') < 6;
  const party = night || since('banda') < 6 || since('lustre') < 6;
  out.push(<Interior key="in" night={night} />);
  // Varais de luzinhas ao longo da rua
  for (const xw of [-50, 0, 50]) {
    const yw = ceilY(xw) + 5;
    for (let z = 1.15, i = 0; z < ZF; z += 0.22, i++) {
      const [x, y] = P(xw, yw + Math.sin(i * 1.3) * 1.5, z);
      const s = 1.6 / z + 0.4;
      out.push(<rect key={`lb${xw}:${i}`} x={(x - s / 2).toFixed(1)} y={(y - s / 2).toFixed(1)} width={s.toFixed(2)} height={s.toFixed(2)} fill={on ? LIGHTS[i % 4] : '#e9eef2'} opacity={on ? 0.75 + 0.25 * Math.sin(t * 4 + i) : 1} />);
    }
  }
  // O céu de luzinhas: fios saindo do globo de luz para as colunas e o telhado
  if (on)
    RAYS.forEach(([ex, ey], i) => {
      out.push(<line key={`ry${i}`} x1={BALL.x} y1={BALL.y} x2={ex} y2={ey} stroke="#5a3a22" strokeWidth={0.3} />);
      const n = Math.max(3, Math.round(Math.hypot(ex - BALL.x, ey - BALL.y) / 5));
      for (let k = 1; k <= n; k++) {
        const f = k / n;
        const x = BALL.x + (ex - BALL.x) * f;
        const y = BALL.y + (ey - BALL.y) * f;
        if (night && (k + i) % 2 === 0) out.push(<circle key={`rg${i}:${k}`} cx={x.toFixed(1)} cy={y.toFixed(1)} r={3.2} fill="url(#ts-glow)" opacity={0.55} />);
        out.push(<rect key={`rb${i}:${k}`} x={(x - 0.8).toFixed(1)} y={(y - 0.8).toFixed(1)} width={1.6} height={1.6} fill={LIGHTS[(k + i) % 4]} opacity={0.65 + 0.35 * Math.sin(t * 5 + k + i)} />);
      }
    });
  if (on) out.push(<circle key="bglow" cx={BALL.x} cy={BALL.y} r={night ? 16 : 9} fill="url(#ts-glow)" opacity={0.8} />);
  // O globo de luz (gira e espalha manchinhas coloridas quando é festa)
  out.push(<line key="bw" x1={BALL.x} y1={P(0, RIDGE, 2.2)[1]} x2={BALL.x} y2={BALL.y - 2.6} stroke="#3c4a52" strokeWidth={0.4} />);
  out.push(<circle key="bl" cx={BALL.x} cy={BALL.y} r={2.6} fill="#c9d3d8" stroke={INK} strokeWidth={0.4} />);
  for (let k = 0; k < 4; k++) out.push(r(BALL.x - 2 + ((k + Math.floor(t * 6)) % 4), BALL.y - 1.5 + (k % 2) * 1.6, 1, 1, k % 2 ? '#ffffff' : '#8fa3ad'));
  if (party || on)
    for (let i = 0; i < 12; i++) {
      const a = t * 1.4 + i * 0.9;
      const z = 1.3 + (i % 5) * 0.5;
      const [x, y] = P(Math.cos(a) * 70, FLOOR - (i % 3 === 0 ? 14 : 0), z);
      out.push(r(x, y - 1, 2 / z + 0.6, 1, SPOTS[i % SPOTS.length], 0.8));
    }
  // Gente dançando no meio da rua
  if (party)
    DANCERS.forEach((c, i) => {
      const z = 2.2 + i * 0.25;
      const bounce = Math.abs(Math.sin(t * 6 + i * 1.7)) * 1.6;
      const [x, y] = P(-16 + i * 16 + Math.sin(t * 1.2 + i) * 4, FLOOR, z);
      out.push(<g key={`dc${i}`} transform={`translate(${x.toFixed(1)} ${(y - bounce / z).toFixed(1)}) scale(${(1 / z).toFixed(3)})`}><Character x={0} y={0} config={c} frame={Math.sin(t * 6 + i) > 0 ? 1 : 2} /></g>);
    });
  out.push(<Facade key="fa" night={night} />);
  // Bandeiras de Minas e do Brasil no alto
  out.push(r(145.4, 0.5, 0.9, 6, '#3c4a52'), r(173.4, 0.5, 0.9, 6, '#3c4a52'));
  out.push(<WavingFlag key="fm" x={146.3} y={0.5} t={t} kind="minas" fast={party} w={10} h={7} />, <WavingFlag key="fb" x={174.3} y={0.5} t={t} kind="brasil" fast={party} w={10} h={7} />);
  // Bandeirinhas debaixo da viga
  const wind = since('bandeirinhas') < 3 ? 2.6 : 1;
  for (let i = 0; i < 31; i++) {
    const x = 67 + i * 6;
    const sag = Math.sin((i / 30) * Math.PI) * 4;
    const sway = Math.sin(t * 2.6 * wind + i) * wind;
    out.push(<path key={`bd${i}`} d={`M${x - 2.4} ${(42 + sag).toFixed(1)} H${x + 2.4} L${(x + sway).toFixed(1)} ${(46.5 + sag).toFixed(1)} Z`} fill={['#d64545', '#f2b705', '#3aa655', '#2f5fb3', '#ec6a8c'][i % 5]} />);
  }
  out.push(<path key="bdl" d="M64 42 Q160 50 256 42" fill="none" stroke="#3c4a52" strokeWidth={0.4} />);
  // A banda na calçada da esquerda (zabumba e viola)
  const play = party;
  BAND.forEach((c, i) => out.push(<Character key={`bn${i}`} x={32 + i * 20} y={CG} config={c} frame={play && Math.sin(t * 8 + i) > 0 ? 1 : 0} />));
  out.push(b(26, CG - 9, 9, 7, '#d64545'), r(26, CG - 9, 9, 1, '#fdf6e3'), r(26, CG - 3, 9, 1, '#fdf6e3'), r(29.5, CG - 7, 2, 3, '#f2c230'));
  out.push(<ellipse key="vi" cx={57} cy={CG - 7} rx={3.2} ry={2.4} fill="#c58b4a" stroke={INK} strokeWidth={0.4} />, <line key="vb" x1={59} y1={CG - 8} x2={66} y2={CG - 13} stroke="#6b4423" strokeWidth={1} />);
  // O dominó na primeira mesa da esquerda (as pedrinhas pulam quando alguém bate na mesa)
  const slap = since('mesa') < 1;
  const [dx, dy] = P(-52, FLOOR - 8, 1.3);
  for (let i = 0; i < 5; i++) out.push(r(dx - 7 + i * 3, dy - 1.4 - (slap && i % 2 ? 1 : 0), 2, 1.3, '#fdf6e3'), r(dx - 6.6 + i * 3, dy - 1.1 - (slap && i % 2 ? 1 : 0), 0.5, 0.5, INK));
  // Barraca de pastel com toldo listrado
  out.push(r(266, 56, 1.4, CG - 56, '#6b4423'), r(302.6, 56, 1.4, CG - 56, '#6b4423'));
  out.push(<Character key="ck" x={284} y={CG - 4} config={COOK} frame={0} />);
  out.push(r(261, 52.6, 48, 6.8, INK));
  for (let i = 0; i < 10; i++) out.push(r(262 + i * 4.6, 53.4, 4.6, 5, i % 2 ? '#d64545' : '#ffffff'), r(262.8 + i * 4.6, 58.4, 3, 1, i % 2 ? '#d64545' : '#ffffff'));
  out.push(b(272, 45, 27, 7, '#f2c230'), <PixelText key="pa" text="PASTEL" x={274} y={46} fill="#8a3b2a" />);
  out.push(b(265, 72, 40, CG - 72, '#a0703e'), r(265, 72, 40, 1.4, '#c58b4a'));
  for (let i = 0; i < 4; i++) out.push(r(268 + i * 6, 69.6, 5, 2.4, '#f2c27a'), r(268.5 + i * 6, 69.6, 4, 0.8, '#ffe2a8'));
  out.push(b(296, 64, 5, 8, '#c9e86a'), r(296, 64, 5, 2, '#a8c84a'));
  if (since('barraca') < 2.5) out.push(r(270, 64 - (t * 6) % 4, 1, 2, '#ffffff', 0.7), r(282, 63 - (t * 5) % 4, 1, 2, '#ffffff', 0.7));
  // Amarelinha riscada no chão (de lado: casas simples e duplas, e o "céu" no fim)
  const hop = since('amarelinha') < 3 ? Math.floor(since('amarelinha') * 3.4) : -1;
  const cells: [number, number, number][] = [[100, 87, 3.4], [106, 87, 3.4], [112, 85.3, 3.4], [112, 88.7, 3.4], [118, 87, 3.4], [124, 85.3, 3.4], [124, 88.7, 3.4], [130, 87, 3.4]];
  const step = [0, 1, 2, 2, 3, 4, 4, 5];
  cells.forEach(([x, y, h], i) => out.push(<rect key={`am${i}`} x={x} y={y} width={6} height={h} fill={hop === step[i] ? '#f2b705' : 'none'} stroke="#ffffff" strokeWidth={0.6} opacity={0.9} />));
  out.push(<path key="ceu" d="M136 85.3 Q142 88.7 136 92.1" fill="none" stroke="#ffffff" strokeWidth={0.6} opacity={0.9} />);
  if (night) out.push(<circle key="gw" cx={160} cy={56} r={44} fill="url(#ts-glow)" opacity={0.35} />);
  return <g>{out}</g>;
}

export const RuaCobertaScene = makeTownScene({
  ground: CG + CDY,
  focus: 160,
  seed: 405,
  floor: 'plaza',
  blocks: 0,
  Art: (p) => <g transform={`translate(0 ${CDY})`}>{CobertaArt(p)}</g>,
  walkers: 4,
  props: shift(
    [
      { key: 'luzes', emoji: '✨', label: 'As luzinhas', tip: 'Toque nas luzinhas lá dentro! ✨', hit: { x: 100, y: 44, w: 120, h: 9 }, lines: ['Acendeu as luzinhas! ✨', 'Parece um céu de estrelas! 🌟'], sound: 'zap', fx: 'twinkle', at: { x: 160, y: 48 } },
      { key: 'lustre', emoji: '🪩', label: 'O globo de luz', tip: 'Tem um globo de luz pendurado! 🪩', hit: { x: 152, y: 48, w: 16, h: 10 }, lines: ['Globo de luz girando! 🪩', 'Bora dançar! 💃'], sound: 'plim', fx: 'sparks', colors: ['#ff5a7a', '#ffd23a', '#7ad0ff', '#b98cff'], at: { x: 160, y: 52 }, cool: 2 },
      { key: 'bandeirinhas', emoji: '🎉', label: 'As bandeirinhas', tip: 'Toque nas bandeirinhas! 🎉', hit: { x: 66, y: 41, w: 188, h: 6 }, lines: ['Bandeirinhas coloridas! 🎉', 'Hoje tem festa! 🥳'], sound: 'rustle', fx: 'confetti', at: { x: 160, y: 46 } },
      { key: 'placa', emoji: '🏠', label: 'O nome no chalé', tip: 'Leia o nome lá no alto do chalé! 🏠', hit: { x: 120, y: 12, w: 80, h: 24 }, lines: ['Itamarati de Minas, 1962! 🎂', 'A Rua Coberta é o lugar das festas! 🎉'], sound: 'plim', fx: 'twinkle', at: { x: 160, y: 20 } },
      { key: 'banda', emoji: '🎶', label: 'A banda', tip: 'Tem uma banda na calçada! 🎶', hit: { x: 20, y: 62, w: 48, h: 22 }, lines: ['Tem música na Rua Coberta! 🎶', 'Bora dançar! 💃'], sound: 'musica', fx: 'notes', at: { x: 44, y: 64 }, cool: 5 },
      { key: 'mesa', emoji: '🤝', label: 'A mesa do dominó', tip: 'Tem amigos jogando dominó numa mesa! 🤝', hit: { x: 108, y: 60, w: 24, h: 16 }, lines: ['Encontro dos amigos! 🤝', 'Quem ganhou o dominó? 🁡'], sound: 'tictac', at: { x: 120, y: 68 } },
      { key: 'barraca', emoji: '🥟', label: 'A barraca de pastel', tip: 'Que cheirinho de pastel! 🥟', hit: { x: 262, y: 44, w: 46, h: 40 }, lines: ['Pastel e caldo de cana! 🥟', 'Hum, que delícia! 😋'], sound: 'pop', fx: 'smoke', at: { x: 280, y: 62 }, cool: 2 },
      { key: 'amarelinha', emoji: '🦘', label: 'A amarelinha', tip: 'Tem uma amarelinha riscada no chão! 🦘', hit: { x: 98, y: 83, w: 44, h: 11 }, lines: ['Vamos pular amarelinha? 1, 2, 3! 🦘'], sound: 'pop', at: { x: 118, y: 85 }, cool: 3 },
    ],
    CDY,
  ),
  linesDay: ['Oi! 👋', 'Vamos brincar? 🦘', 'Que festa boa! 🎉', 'Encontrei meus amigos! 🤝', 'Quer pastel? 🥟'],
  linesNight: ['Boa noite! 🌙', 'As luzinhas são lindas! ✨', 'Que noite animada! 🎶'],
  firstTip: 'Toque nas luzinhas, na banda e na amarelinha! 👆',
  dragText: '👈 Arraste para ver a rua toda 👉',
});
