import { memo, type ReactNode } from 'react';
import { shade } from '../../../lib/pixel';
import { b, Flyer, glass, Lamp, r, sh, shift, tiles } from '../sceneArt';
import { FULL, INK, PixelText } from '../sceneKit';
import { makeTownScene, type ArtProps } from '../TownScene';
import { archWin, Canopy, crown, forest, forestPath, Toucan } from './common';

/*
 * Museu Parque Usina Maurício (Piacatuba): o casarão cor de mostarda com frisos brancos (a torre de
 * frontão com óculo e a ala de frontão largo com o emblema CFLCL), o deck vermelho, o totem de aço
 * "Usina Maurício" com o tucano e a trilha suspensa na mata. À esquerda, o pavilhão aberto das
 * máquinas: o cano desce o morro, gira a turbina laranja e o volante, e a lâmpada acende.
 * A história da cena é "a água vira luz": tocar na turbina, no cano ou na alavanca acende tudo.
 */

const UG = 84;
/** A cena desce um pouco para o frontão da torre não ficar embaixo do título. */
const UDY = 8;
const OCHRE = '#d9a650';
const OCHRE_D = '#b8863c';
const TRIM = '#f7f2e6';
const TRIM_D = '#d8d0bc';
const ROOF = '#a9523a';
const SOCLE = '#8f826a';
const RUST = '#7c5a46';
const TAIL = { y0: 91, y1: 97 };

const usinaTop = (x: number) => 32 - 26 * Math.exp(-(((x + 110) / 110) ** 2)) - 14 * Math.exp(-(((x - 420) / 90) ** 2)) + Math.sin(x / 11) * 1.6;
const FOREST = forest(4011, -200, 520, usinaTop, UG);
const FOREST_BODY = forestPath(-200, 520, usinaTop, UG);
const TRAIL_TREES = [306, 344, 392, 446];
const TRAIL_CROWNS = TRAIL_TREES.flatMap((x, i) => crown(4100 + i, x, 32 + (i % 2) * 4, 15, 8, 11, i === 1 ? 1 : i === 3 ? 2 : 0));

/* Cano forçado: desce o morro da esquerda, passa por baixo do telhado e entra na turbina. */
const PIPE: [number, number][] = [[-70, -8], [0, 16], [50, 38], [66, 46], [74, 55], [77, 60]];
const PIPE_PTS = PIPE.map((p) => p.join(',')).join(' ');
const RINGS = (() => {
  const out: { x1: number; y1: number; x2: number; y2: number }[] = [];
  let carry = 0;
  for (let i = 0; i < PIPE.length - 1; i++) {
    const [ax, ay] = PIPE[i];
    const [bx, by] = PIPE[i + 1];
    const len = Math.hypot(bx - ax, by - ay);
    const [ux, uy] = [(bx - ax) / len, (by - ay) / len];
    for (let d = 11 - carry; d < len; d += 11) {
      const x = ax + ux * d;
      const y = ay + uy * d;
      out.push({ x1: x + uy * 4.4, y1: y - ux * 4.4, x2: x - uy * 4.4, y2: y + ux * 4.4 });
    }
    carry = (carry + len) % 11;
  }
  return out;
})();

/** O pavilhão aberto das máquinas (de x 0 a 104). */
const PV0 = 0;
const PV1 = 104;
/** Centros: volante, turbina e lâmpada. */
const FLY = { x: 40, y: 67 };
const TURB = { x: 82, y: 68 };
const BULB = { x: 28, y: 58.5 };

/** Mata do morro, a trilha suspensa e o cano (não mudam a cada quadro). */
const Backdrop = memo(function Backdrop({ night }: { night: boolean }) {
  const out: ReactNode[] = [];
  out.push(<Canopy key="mata" leaves={FOREST} night={night} path={FOREST_BODY} />);
  for (const x of TRAIL_TREES) out.push(r(x - 1.5, 34, 3, UG - 34, night ? '#2a1e14' : '#5a3a22'), r(x - 1.5, 34, 1, UG - 34, night ? '#3a2a1c' : '#7a5232'));
  out.push(<Canopy key="beira" leaves={TRAIL_CROWNS} night={night} />);
  // Trilha suspensa: rampa subindo até o deck no meio das árvores, com corrimão
  for (let k = 0; k < 14; k++) out.push(r(288 + k * 2, UG - 3 - k * 1.45, 2.2, 3, '#8a5a2b'));
  out.push(<line key="rp" x1={288} y1={UG - 11} x2={316} y2={55} stroke="#6b4423" strokeWidth={1.2} />);
  for (let k = 0; k < 7; k++) out.push(r(289 + k * 4, UG - 10 - k * 2.9, 0.8, 8, '#6b4423'));
  out.push(b(316, 63, 220, 3, '#8a5a2b'), r(316, 55, 220, 1.2, '#6b4423'));
  for (let x = 318; x < 536; x += 4) out.push(r(x, 56, 0.8, 7, '#6b4423'));
  for (let x = 324; x < 536; x += 18) out.push(r(x, 66, 1.5, UG - 66, '#5c3a1c'));
  // O cano grande (ferrugem), com anéis e as sapatas de concreto
  for (const [x, y] of [[14, 22], [34, 31]]) out.push(b(x - 3, y + 3, 6, 5, '#a8a49a'), r(x - 3, y + 3, 6, 1, '#c9c5ba'));
  out.push(<polyline key="p0" points={PIPE_PTS} fill="none" stroke={INK} strokeWidth={8.5} strokeLinejoin="round" />);
  out.push(<polyline key="p1" points={PIPE_PTS} fill="none" stroke={RUST} strokeWidth={6.5} strokeLinejoin="round" />);
  out.push(<polyline key="p2" points={PIPE_PTS} fill="none" stroke="#a07e66" strokeWidth={1.4} strokeLinejoin="round" transform="translate(0.8 -1.8)" />);
  RINGS.forEach((g, i) => out.push(<line key={`rg${i}`} {...g} stroke="#5a3e30" strokeWidth={1.3} />));
  return <g>{out}</g>;
});

/** O pavilhão: telhado de telhas, colunas, laje, painel de mármore, gerador e as carcaças das máquinas. */
const Pavilion = memo(function Pavilion({ night }: { night: boolean }) {
  const out: ReactNode[] = [];
  const w0 = PV1 - PV0 + 10;
  out.push(<polygon key="ro" points={`${PV0 - 6},51.6 ${PV1 + 6},51.6 ${PV1 + 5 - 8 * 2.4},41 ${PV0 - 5 + 8 * 2.4},41`} fill={INK} />);
  for (let i = 0; i < 9; i++) out.push(r(PV0 - 5 + i * 2.4, 50 - i, w0 - i * 4.8, 1, i % 2 ? ROOF : shade(ROOF, 0.1)));
  tiles(out, PV0 - 5, 50, w0, 9, 1, 2.4, shade(ROOF, -0.22));
  out.push(r(PV0 - 5, 50.4, w0, 1.2, '#6b4423'), r(PV0 - 5 + 8 * 2.4, 41.6, w0 - 16 * 2.4, 1, shade(ROOF, -0.3)));
  out.push(r(PV0, 51.6, PV1 - PV0, 1.4, '#6b4423'), sh(PV0 + 2, 53, PV1 - PV0 - 4, 27, 0.1));
  out.push(b(PV0, 53, 2, 27, '#7a4a25'), b(PV1 - 2, 53, 2, 27, '#7a4a25'));
  // Laje de concreto
  out.push(b(PV0 - 2, 80, PV1 - PV0 + 4, 4, '#b9b2a0'), r(PV0 - 2, 80, PV1 - PV0 + 4, 1, '#d6d0c0'));
  // Painel de mármore (relógios, chaves de faca e a alavanca)
  out.push(r(5, 51.6, 18, 1.5, '#6b4423'), b(6, 53, 16, 25, '#ece7dc'), r(8, 58, 6, 0.5, '#c9c2b4'), r(12, 70, 8, 0.5, '#c9c2b4'), r(7, 75, 5, 0.5, '#c9c2b4'));
  for (const gx of [10, 18]) out.push(<circle key={`gg${gx}`} cx={gx} cy={58} r={2.8} fill="#fbfaf5" stroke={INK} strokeWidth={0.6} />);
  for (const sx of [8, 13, 18]) out.push(r(sx, 63, 2, 4, '#3c4a52'), r(sx, 62.4, 2, 1, '#c87533'));
  out.push(b(11, 72, 6, 3, '#3c4a52'));
  // Eixo, pé do volante, gerador (verde-escuro com cintas de cobre) e a placa
  out.push(r(FLY.x, TURB.y - 1.8, TURB.x - FLY.x, 1.6, '#8a8f88'), b(FLY.x - 6, 77, 12, 3, '#5c6970'));
  out.push(b(54, 56, 14, 22, '#2f3a36'), r(55, 54.4, 12, 1.6, '#3c4a52'), r(54, 60, 14, 1.5, '#c87533'), r(54, 72, 14, 1.5, '#c87533'), r(54, 56, 2, 22, '#46564f'));
  out.push(r(57, 63.5, 8, 4, TRIM_D), r(58, 64.5, 6, 0.6, '#8a8f88'), r(58, 66, 4, 0.6, '#8a8f88'));
  for (let k = 0; k < 4; k++) out.push(r(56 + k * 3, 74, 1, 3, '#26302c'));
  // Turbina: a caixa espiral laranja, com os parafusos e o tubo de saída
  out.push(b(TURB.x - 4, 77, 8, 3, '#5c6970'));
  out.push(<circle key="tc0" cx={TURB.x} cy={TURB.y} r={9.5} fill="#e0702c" stroke={INK} strokeWidth={1} />);
  out.push(<path key="tc1" d={`M${TURB.x - 7} ${TURB.y - 3} A7.5 7.5 0 0 1 ${TURB.x + 4} ${TURB.y - 7}`} fill="none" stroke="#f6a66a" strokeWidth={1.2} />);
  out.push(<circle key="tc2" cx={TURB.x} cy={TURB.y} r={6.4} fill="#c85a22" stroke={shade('#c85a22', -0.3)} strokeWidth={0.6} />);
  for (let k = 0; k < 10; k++) {
    const a = (k / 10) * Math.PI * 2;
    out.push(r(TURB.x + Math.cos(a) * 8 - 0.5, TURB.y + Math.sin(a) * 8 - 0.5, 1, 1, '#f6b07a'));
  }
  if (night) out.push(<circle key="ng" cx={50} cy={62} r={34} fill="url(#ts-glow)" opacity={0.25} />);
  return <g>{out}</g>;
});

/** O casarão do museu: torre (x 112–156) e ala (x 156–252). `lit` acende as janelas. */
const Museum = memo(function Museum({ night, lit }: { night: boolean; lit: boolean }) {
  const out: ReactNode[] = [];
  const gl = glass(night, lit);
  // Ala: frontão largo com o oval CFLCL e os lambrequins
  out.push(<polygon key="wp0" points="204,18.5 147,46.5 261,46.5" fill={INK} />, <polygon key="wp1" points="204,20 150,45.5 258,45.5" fill={ROOF} />);
  out.push(<polygon key="wp2" points="204,23 152,46 256,46" fill={TRIM} />, <polygon key="wp3" points="204,27 161,44 247,44" fill={OCHRE} />);
  for (let k = 1; k < 10; k++) for (const s of [-1, 1]) out.push(r(204 + s * k * 4.6 - 0.5, 23.6 + k * 4.6 * 0.472 + 1, 1, 1.8, TRIM));
  out.push(<ellipse key="ov0" cx={204} cy={36.5} rx={12.8} ry={6} fill={TRIM} stroke={INK} strokeWidth={0.7} />, <ellipse key="ov1" cx={204} cy={36.5} rx={11} ry={4.4} fill="#c8913c" />);
  out.push(<PixelText key="cf" text="CFLCL" x={194.5} y={34} fill={TRIM} />);
  out.push(b(154, 45, 100, 2, TRIM), b(156, 47, 96, 33, OCHRE));
  for (let y = 50; y < 78; y += 3) out.push(r(156, y, 96, 0.5, OCHRE_D));
  out.push(sh(156, 47, 96, 1.5, 0.2));
  for (const px of [156, 186, 219, 249]) out.push(r(px, 47, 3, 31, TRIM), r(px + 2, 47, 1, 31, TRIM_D));
  for (const wx of [162, 175, 226, 239]) archWin(out, wx, 56, 8, 17, gl);
  // Porta em arco aberta: lá dentro, uma turbina antiga em exposição
  out.push(r(196, 55, 16, 1, INK), r(194, 56, 20, 24, INK), r(197, 55.6, 14, 1, TRIM), r(195, 57, 18, 23, TRIM));
  out.push(r(197, 58, 14, 22, night || lit ? '#5a4128' : '#3a2a20'), r(197, 58, 2.5, 22, '#5b3a22'), r(208.5, 58, 2.5, 22, '#5b3a22'));
  out.push(<circle key="ex" cx={204} cy={72} r={4.2} fill="#e0702c" stroke={INK} strokeWidth={0.6} />, r(201, 76, 6, 4, '#5c6970'));
  out.push(r(192, 80, 24, 2, '#d8d0bc'), r(190, 82, 28, 2, '#c4bca8'));
  out.push(b(155, 78, 98, 2, SOCLE));
  // Torre: frontão com óculo, paredes frisadas, faixa e janelas em arco
  out.push(<polygon key="tp0" points="134,11.5 103,33.5 165,33.5" fill={INK} />, <polygon key="tp1" points="134,13 106,32.5 162,32.5" fill={ROOF} />);
  out.push(<polygon key="tp2" points="134,16 108,33 160,33" fill={TRIM} />, <polygon key="tp3" points="134,20 114,31.5 154,31.5" fill={OCHRE} />);
  out.push(<circle key="oc0" cx={134} cy={26.5} r={2.4} fill={TRIM} stroke={INK} strokeWidth={0.5} />, <circle key="oc1" cx={134} cy={26.5} r={1.3} fill={lit || night ? '#ffd76a' : '#4a3a26'} />);
  out.push(b(110, 33, 48, 1.5, TRIM), b(112, 34.5, 44, 45.5, OCHRE));
  for (let y = 37; y < 78; y += 3) out.push(r(112, y, 44, 0.5, OCHRE_D));
  out.push(sh(112, 34.5, 44, 1.5, 0.2), sh(150, 34.5, 6, 45, 0.08));
  out.push(r(111, 54, 46, 2, TRIM), r(112, 34.5, 2.5, 45, TRIM), r(153.5, 34.5, 2.5, 45, TRIM));
  for (const wy of [37, 61]) for (const wx of [120, 140]) archWin(out, wx, wy, 8, 15, gl);
  out.push(b(111, 78, 46, 2, SOCLE));
  // Alguém olhando pela janela quando as luzes acendem
  if (lit) out.push(r(142.5, 66, 3, 3, '#e0ac69'), r(142.5, 65, 3, 1.2, '#3a2414'), r(143, 67, 0.6, 0.6, INK), r(144.4, 67, 0.6, 0.6, INK));
  if (night) out.push(<circle key="u1" cx={134} cy={50} r={26} fill="url(#ts-glow)" opacity={0.35} />, <circle key="u2" cx={204} cy={58} r={34} fill="url(#ts-glow)" opacity={0.3} />);
  // Deck de madeira avermelhada na frente
  out.push(r(108, UG, 182, 6, night ? '#5a3026' : '#94503a'), r(108, UG + 6, 182, 1, '#6b2e20'));
  for (let x = 110; x < 290; x += 6) out.push(r(x, UG, 0.5, 6, '#7a3e2c'));
  return <g>{out}</g>;
});

function UsinaArt({ t, night, since }: ArtProps) {
  const fast = since('turbina') < 4 || since('cano') < 5 || since('alavanca') < 3;
  const lit = night || fast || since('lampada') < 5;
  const out: ReactNode[] = [];
  out.push(<Backdrop key="bk" night={night} />);
  // A água correndo no cano (brilhos que descem)
  out.push(<polyline key="flow" points={PIPE_PTS} fill="none" stroke="#bfeaf2" strokeWidth={1.2} strokeDasharray="6 22" strokeDashoffset={(-(t * (fast ? 60 : 14)) % 28).toFixed(1)} opacity={fast ? 0.95 : 0.45} />);
  out.push(<Pavilion key="pv" night={night} />);
  // Volante girando (com a marca vermelha)
  const fa = (t * (fast ? 260 : 30)) % 360;
  out.push(
    <g key="fly">
      <circle cx={FLY.x} cy={FLY.y} r={11.4} fill="none" stroke={INK} strokeWidth={0.8} />
      <g transform={`rotate(${fa.toFixed(1)} ${FLY.x} ${FLY.y})`}>
        {[0, 60, 120].map((a) => (
          <rect key={a} x={FLY.x - 0.7} y={FLY.y - 9} width={1.4} height={18} fill="#5c6970" transform={`rotate(${a} ${FLY.x} ${FLY.y})`} />
        ))}
        <circle cx={FLY.x} cy={FLY.y} r={10} fill="none" stroke="#3c4a52" strokeWidth={2.6} />
        <rect x={FLY.x - 1} y={FLY.y - 11.2} width={2} height={2.4} fill="#d64545" />
      </g>
      <circle cx={FLY.x} cy={FLY.y} r={8.6} fill="none" stroke={INK} strokeWidth={0.5} />
      <circle cx={FLY.x} cy={FLY.y} r={2.4} fill="#8a8f88" stroke={INK} strokeWidth={0.5} />
    </g>,
  );
  // Rotor da turbina (janelinha) girando
  const ta = (t * (fast ? 720 : 80)) % 360;
  out.push(
    <g key="rot">
      <circle cx={TURB.x} cy={TURB.y} r={4.6} fill="#2a3a44" />
      <g transform={`rotate(${ta.toFixed(1)} ${TURB.x} ${TURB.y})`}>
        {[0, 72, 144, 216, 288].map((a) => (
          <rect key={a} x={TURB.x - 0.5} y={TURB.y - 4} width={1} height={4} fill="#9aa5ad" transform={`rotate(${a} ${TURB.x} ${TURB.y})`} />
        ))}
      </g>
      <circle cx={TURB.x} cy={TURB.y} r={1.2} fill="#c9a227" />
    </g>,
  );
  if (fast) out.push(<circle key="tg" cx={TURB.x} cy={TURB.y} r={14} fill="url(#ts-glow)" opacity={0.5} />);
  // Ponteiros dos relógios e a alavanca
  const ps = since('painel');
  for (const [i, gx] of [10, 18].entries()) {
    const a = ((ps < 3 ? Math.sin(ps * 9) * 70 : Math.sin(t * 1.3 + i) * 12) + (fast ? 50 : 0) + i * 25) * (Math.PI / 180);
    out.push(<line key={`nd${gx}`} x1={gx} y1={58} x2={gx + Math.sin(a) * 2.3} y2={58 - Math.cos(a) * 2.3} stroke="#d64545" strokeWidth={0.6} />);
  }
  const pulled = since('alavanca') < 3;
  out.push(<line key="lv" x1={14} y1={73} x2={pulled ? 19 : 9} y2={66} stroke="#3c4a52" strokeWidth={1.3} />, <circle key="lk" cx={pulled ? 19 : 9} cy={66} r={1.4} fill="#d64545" stroke={INK} strokeWidth={0.4} />);
  // A lâmpada pendurada: acende quando a água gira a turbina (e à noite)
  out.push(r(BULB.x - 0.5, 53, 1, 3, '#3c4a52'), b(BULB.x - 1.5, 55.4, 3, 1.4, '#5c6970'));
  out.push(<circle key="bu" cx={BULB.x} cy={BULB.y} r={2.4} fill={lit ? '#fff3b0' : '#e9eef2'} stroke={INK} strokeWidth={0.6} />, r(BULB.x - 0.5, BULB.y - 0.5, 1, 1, lit ? '#ff9a3a' : '#b0b8bc'));
  if (lit) out.push(<circle key="bg" className="cw-glow" cx={BULB.x} cy={BULB.y} r={15} fill="url(#ts-glow)" />);
  out.push(<Museum key="mu" night={night} lit={lit} />);
  // Canal da água que sai da turbina, correndo para a esquerda
  out.push(r(FULL.x, TAIL.y0 - 1, 106 - FULL.x, 1, '#8d8a80'), r(FULL.x, TAIL.y0, 106 - FULL.x, TAIL.y1 - TAIL.y0, night ? '#1f4d66' : '#3f9fa6'), r(FULL.x, TAIL.y1, 106 - FULL.x, 1, '#8d8a80'));
  out.push(b(98, 86, 8, 11, '#9a968a'), r(99, TAIL.y0 + 0.5, 6, TAIL.y1 - TAIL.y0 - 1, INK));
  for (let i = 0; i < 16; i++) {
    const x = 100 - ((i * 23 + t * (fast ? 30 : 11)) % 150);
    out.push(<rect key={`wv${i}`} x={x.toFixed(1)} y={TAIL.y0 + 1 + (i % 3) * 1.6} width={4 + (i % 2) * 2} height={0.8} fill="#bfeaf2" opacity={0.8} />);
  }
  if (since('cano') < 2) out.push(r(96, TAIL.y0 + 1, 3, 3, '#e9fbff'), r(93, TAIL.y0 + 2, 2, 2, '#e9fbff'));
  // Totem de aço "Usina Maurício" e o tucano que mora nele
  out.push(b(262, 30, 8, UG - 30, '#a4512a'), r(262, 30, 2, UG - 30, '#c0663a'));
  for (const y of [38, 52, 61, 74]) out.push(r(264, y, 5, 0.6, '#8a3e1e'));
  out.push(<g key="tt" transform={`translate(264.5 80) rotate(-90)`}><PixelText text="USINA MAURICIO" x={0} y={0} fill="#4a1e0c" /></g>);
  const ts = Math.min(since('tucano'), 100);
  const flying = ts < 4;
  const tx = flying ? 266 + Math.sin((ts / 4) * Math.PI * 2) * 34 : 266;
  const ty = flying ? 30 - Math.sin((ts / 4) * Math.PI) * 22 : 30;
  out.push(<Toucan key="tu" x={tx} y={ty} fly={flying} t={t} dir={flying && Math.cos((ts / 4) * Math.PI * 2) < 0 ? -1 : 1} />);
  out.push(<Lamp key="l1" x={280} ground={UG} on={night} />);
  // Placa da trilha
  out.push(r(302, 52, 1.5, UG - 52, '#6b4423'), b(290, 44, 26, 8, '#3a8a35'), <PixelText key="tr" text="TRILHA" x={292.5} y={45.5} fill={TRIM} />);
  // Passarinhos sobre a mata
  for (let i = 0; i < 2; i++) out.push(<Flyer key={`fl${i}`} x={((t * (9 + i * 3) + i * 170) % 420) - 50} y={12 + i * 6 + Math.sin(t * 0.7 + i) * 2} t={t + i} c={night ? '#9aa6b0' : '#2f3b42'} />);
  return <g>{out}</g>;
}

export const UsinaScene = makeTownScene({
  ground: UG + UDY,
  focus: 150,
  seed: 401,
  floor: 'grass',
  blocks: 0,
  Art: (p) => <g transform={`translate(0 ${UDY})`}>{UsinaArt(p)}</g>,
  lane: [UG + UDY + 1, UG + UDY + 4],
  props: shift(
    [
      { key: 'cano', emoji: '💧', label: 'O cano grande', tip: 'Toque no cano que desce o morro! 💧', hit: { x: 0, y: 10, w: 60, h: 30 }, lines: ['Por esse cano desce a água do morro! 💧', 'Lá vai a água pra turbina!'], sound: 'splash', fx: 'splash', at: { x: 92, y: TAIL.y0 + 2 }, cool: 2 },
      { key: 'turbina', emoji: '⚙️', label: 'A turbina', tip: 'Toque na turbina laranja! ⚙️', hit: { x: 52, y: 54, w: 42, h: 26 }, lines: ['A água gira a turbina! ⚙️', 'Gira, gira e faz energia! ⚡'], sound: 'whir', fx: 'bolts', at: { x: TURB.x, y: 58 }, cool: 3 },
      { key: 'lampada', emoji: '💡', label: 'A lâmpada', tip: 'Toque na lâmpada pendurada! 💡', hit: { x: 22, y: 52, w: 12, h: 11 }, lines: ['Acendeu! A água virou luz! 💡'], sound: 'zap', fx: 'sparks', colors: ['#fff3b0', '#ffe27a'], at: { x: BULB.x, y: 57 } },
      { key: 'painel', emoji: '⏱️', label: 'Os relógios da usina', tip: 'Tem relógios no painel de mármore! ⏱️', hit: { x: 5, y: 53, w: 18, h: 9 }, lines: ['Os relógios da usina! ⏱️', 'Olha o ponteiro mexendo!'], sound: 'tictac' },
      { key: 'alavanca', emoji: '🔧', label: 'A alavanca', tip: 'Puxe a alavanca vermelha! 🔧', hit: { x: 5, y: 62, w: 18, h: 14 }, lines: ['Clec! Ligou a máquina! 🔧'], sound: 'clang', fx: 'sparks', at: { x: 14, y: 66 }, cool: 3 },
      { key: 'janelas', emoji: '🪟', label: 'As janelas em arco', tip: 'Toque nas janelas da torre! 🪟', hit: { x: 116, y: 35, w: 36, h: 42 }, lines: ['Janelas em arco, bem antigas! 🪟', 'Esse prédio é de 1908! 🏛️'], sound: 'creak', fx: 'twinkle', at: { x: 134, y: 40 } },
      { key: 'placa', emoji: '⚡', label: 'O emblema CFLCL', tip: 'Tem letras no alto do prédio. Toque nelas! ⚡', hit: { x: 190, y: 29, w: 28, h: 14 }, lines: ['CFLCL: Força e Luz Cataguazes-Leopoldina! ⚡', 'Em 1908 a luz elétrica chegou aqui! 💡'], sound: 'plim', fx: 'twinkle', at: { x: 204, y: 31 } },
      { key: 'tucano', emoji: '🐦', label: 'O tucano', tip: 'Tem um tucano no totem de ferro! 🐦', hit: { x: 256, y: 16, w: 20, h: 16 }, lines: ['Um tucano! Que bico enorme! 🐦', 'Voou pela mata! 🌳'], sound: 'chirp', echo: 'chirp', at: { x: 266, y: 20 }, cool: 4 },
      { key: 'trilha', emoji: '🌳', label: 'A trilha na mata', tip: 'Ache a placa da trilha! 🌳', hit: { x: 288, y: 42, w: 30, h: 30 }, lines: ['Trilha suspensa na mata preservada! 🌳', 'Cheio de bichos e plantas!'], sound: 'rustle', fx: 'leaves', at: { x: 303, y: 40 } },
    ],
    UDY,
  ),
  linesDay: ['Oi! 👋', 'Que usina antiga! ⚙️', 'A água vira luz! 💡', 'Vamos na trilha? 🌳', 'Que mata bonita! 🌿'],
  linesNight: ['Boa noite! 🌙', 'A usina acesa é linda! 💡'],
  firstTip: 'Toque na turbina, no cano e na lâmpada! 👆',
  dragText: '👈 Arraste para ver a usina toda 👉',
  water: (x, y) => x < 98 && y > TAIL.y0 + UDY && y < TAIL.y1 + UDY,
});
