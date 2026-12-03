import { memo, type ReactNode } from 'react';
import { auto, b, r, sh, shift, WavingFlag } from '../sceneArt';
import { INK, PixelText } from '../sceneKit';
import { makeTownScene, type ArtProps } from '../TownScene';
import { CarFront } from './common';

/*
 * Pórtico Zé Felson (entrada de Itamarati de Minas): o portal-chalé de madeira escura em cima da
 * estrada, com o telhado de duas águas, as tábuas em pé do oitão, a placa "Itamarati de Minas ·
 * Sinta-se em casa" e o 1962, as janelinhas, as bandeiras de Minas e do Brasil e os pilares de
 * tijolo. A estrada vem em perspectiva, com a faixa dupla amarela e os balizadores amarelo e preto;
 * de vez em quando chega um carro lá de longe. No morro, a igreja com a escadaria de corrimão
 * vermelho; à noite (ou quando tocados), fogos de artifício.
 */

const OG = 84;
/** A cena desce para o alto do telhado e as bandeiras não ficarem embaixo do título. */
const ODY = 16;
const VP = { x: 160, y: 54 };
const roadY = (z: number) => VP.y + 50 / z;
const roadHW = (z: number) => 64 / z;
/** Profundidade do plano do portal (onde a estrada passa na linha do chão). */
const ZP = 50 / (OG - VP.y);
const WOOD = '#7a4426';
const WOOD_D = '#5a2e18';
const WOOD_L = '#9a5a32';
const BRICK = '#c0643a';
const BRICK_D = '#a44e2c';
const CURBS = Array.from({ length: 20 }, (_, k) => 1.13 ** k);

/** Balizadores amarelo e preto na beira da estrada (de `near` a `far` em profundidade). */
function curbs(out: ReactNode[], behind: boolean) {
  for (const z of CURBS) {
    if (z > ZP !== behind) continue;
    const y = roadY(z);
    const w = 5 / z;
    const h = 2.4 / z;
    for (const s of [-1, 1]) {
      const x = VP.x + s * (roadHW(z) + 2 / z) - (s < 0 ? w : 0);
      out.push(<g key={`c${z}${s}`}>{r(x, y - h, w, h, '#f2c230')}{r(x + w * 0.4, y - h, w * 0.25, h, INK)}</g>);
    }
  }
}

/** Estrada, campos, a cidadezinha lá no fundo e o morro da igreja. */
const Road = memo(function Road({ night }: { night: boolean }) {
  const out: ReactNode[] = [];
  // Casinhas da cidade lá longe, onde a estrada some
  [[140, '#f7f4ea'], [149, '#f2d48a'], [171, '#f7f4ea'], [180, '#bfe0f5']].forEach(([x, c], i) => {
    out.push(r(x as number, 49 + (i % 2), 7, 5, INK), r((x as number) + 0.5, 49.5 + (i % 2), 6, 4.5, c as string), r((x as number) - 0.5, 48 + (i % 2), 8, 1.5, '#a9523a'), r((x as number) + 2, 51 + (i % 2), 2, 2, night ? '#ffd76a' : '#4f6d7a'));
  });
  // Acostamento e asfalto
  out.push(<polygon key="sh" points={`86,104 234,104 ${VP.x + 2.2},${VP.y + 1.3} ${VP.x - 2.2},${VP.y + 1.3}`} fill="#b9b2a0" />);
  out.push(<polygon key="as" points={`96,104 224,104 ${VP.x + 1.6},${VP.y + 1.3} ${VP.x - 1.6},${VP.y + 1.3}`} fill="#5f666b" />);
  for (let k = 0; k < 14; k++) {
    const z = 1 + k * 0.5;
    out.push(r(VP.x - roadHW(z) * 0.6, roadY(z), roadHW(z) * 0.3, 0.5 / z + 0.3, '#565c61'));
  }
  out.push(<line key="e1" x1={100} y1={104} x2={VP.x - 1.4} y2={VP.y + 1.3} stroke="#f2efe6" strokeWidth={0.8} />, <line key="e2" x1={220} y1={104} x2={VP.x + 1.4} y2={VP.y + 1.3} stroke="#f2efe6" strokeWidth={0.8} />);
  out.push(<line key="y1" x1={158.6} y1={104} x2={VP.x - 0.1} y2={VP.y + 1.3} stroke="#f2c230" strokeWidth={0.8} />, <line key="y2" x1={161.4} y1={104} x2={VP.x + 0.1} y2={VP.y + 1.3} stroke="#f2c230" strokeWidth={0.8} />);
  // Cercas dos campos dos dois lados
  for (const s of [-1, 1]) {
    for (let k = 0; k < 9; k++) {
      const z = 1.6 + k * 0.7;
      const x = VP.x + s * (roadHW(z) + 22 / z);
      out.push(r(x, roadY(z) - 5 / z, 0.8, 5 / z, '#8a5a2b'));
    }
    out.push(<line key={`f${s}`} x1={VP.x + s * (roadHW(1.6) + 22 / 1.6)} y1={roadY(1.6) - 3.6 / 1.6} x2={VP.x + s * (roadHW(7.2) + 22 / 7.2)} y2={roadY(7.2) - 3.6 / 7.2} stroke="#8a5a2b" strokeWidth={0.5} />);
  }
  // O morro da igreja (à esquerda) com a escadaria de corrimão vermelho
  out.push(<path key="hill" d="M-20 84 L-20 52 Q10 44 40 46 Q70 47 92 62 L100 84 Z" fill={night ? '#2c5a32' : '#6fae45'} stroke={INK} strokeWidth={0.6} />);
  out.push(<path key="hl" d="M-16 54 Q12 47 40 49" fill="none" stroke={night ? '#3a6a3a' : '#8cc63f'} strokeWidth={1.2} />);
  out.push(<polygon key="st0" points="36,50 46,50 54,82 28,82" fill="#e9e4d6" stroke={INK} strokeWidth={0.6} />);
  for (let y = 52; y < 82; y += 2.2) {
    const k = (y - 50) / 32;
    out.push(r(36 - k * 8, y, 10 + k * 16, 0.6, '#b9b2a0'));
  }
  out.push(<line key="h1" x1={37} y1={47} x2={30} y2={80} stroke="#c8443a" strokeWidth={0.9} />, <line key="h2" x1={45} y1={47} x2={52} y2={80} stroke="#c8443a" strokeWidth={0.9} />, <line key="h3" x1={41} y1={47} x2={41} y2={80} stroke="#c8443a" strokeWidth={0.7} />);
  // A igreja cinza, com a cruz e a porta de madeira
  out.push(<polygon key="ir0" points="27,29 41,15.5 55,29" fill={INK} />, <polygon key="ir1" points="29,28.5 41,17 53,28.5" fill="#6d7378" />);
  out.push(b(30, 28, 22, 22, '#a3a8ab'), r(30, 28, 22, 1.5, '#c3c7c9'), r(46, 28, 6, 22, '#8d9295'));
  out.push(r(40.5, 6, 1.2, 11, '#f2efe6'), r(38, 9, 6, 1.2, '#f2efe6'));
  out.push(b(38, 40, 6, 10, '#a0623a'), r(40.8, 40, 0.5, 10, '#6b3a1e'), b(40, 31, 2, 7, night ? '#ffd76a' : '#4f6d7a'));
  out.push(r(31, 33, 1, 14, '#8d9295'), r(50, 33, 1, 14, '#7d8285'));
  return <g>{out}</g>;
});

/** O portal-chalé (memo): oitão, telhado, placa, viga, pilares de tijolo e as floreiras. */
const Portal = memo(function Portal({ night, shine }: { night: boolean; shine: boolean }) {
  const out: ReactNode[] = [];
  const gl = night || shine ? '#ffd76a' : '#3d4a52';
  // Pilares e viga de trás (vistos pelo vão), mais escuros e menores
  out.push(r(116, 46, 88, 5, '#2a160a'), b(126, 50, 68, 3, '#3a2010'));
  for (const x of [124, 188]) out.push(b(x, 53, 8, 25, '#7a3a22'), r(x, 53, 2, 25, '#8f4a2c'));
  // Telhado de duas águas: beiral grosso (o de fora) e o oitão de tábuas em pé (o de dentro)
  out.push(<polygon key="ro0" points="160,-3.5 74,41.5 246,41.5" fill={INK} />, <polygon key="ro1" points="160,-1.5 78,40 242,40" fill="#4a2614" />);
  out.push(<polygon key="ro2" points="160,1 82,40 238,40" fill="#6b3a1e" />, <polygon key="ro3" points="160,3 86,39.5 234,39.5" fill={WOOD} />);
  for (let x = 88; x < 234; x += 4) {
    const top = 3 + Math.abs(x + 2 - 160) * (36.5 / 74);
    out.push(r(x, top, 2, 39.5 - top, (x / 4) % 2 ? WOOD_L : WOOD), r(x + 2, top, 0.5, 39.5 - top, WOOD_D));
  }
  out.push(sh(86, 37, 148, 2.5, 0.25));
  // Janelinhas do oitão
  for (const wx of [147, 166]) out.push(b(wx, 9.5, 7, 6, '#f1e3c4'), r(wx + 1, 10.5, 5, 4, gl), r(wx + 3, 10.5, 1, 4, '#f1e3c4'));
  // A placa do nome e o 1962
  out.push(b(121, 20, 78, 15, '#4a2814'), r(121, 20, 78, 1, '#6b3a1e'), r(122, 34, 76, 0.6, '#2a160a'));
  out.push(<PixelText key="t1" text="ITAMARATI DE MINAS" x={128.5} y={22.5} fill="#f6ead0" />, <PixelText key="t2" text="SINTA-SE EM CASA" x={130.5} y={29.5} fill="#e9c97a" />);
  out.push(b(151, 37, 18, 6, '#f6ead0'), <PixelText key="ano" text="1962" x={152.5} y={37.5} fill="#4a2814" />);
  // Viga da frente, mãos-francesas e os postes de madeira em cima dos pilares
  out.push(b(88, 44, 144, 4, WOOD_D), r(88, 44, 144, 1, WOOD));
  for (const px of [104, 208]) {
    out.push(b(px, 48, 8, 7, WOOD), r(px, 48, 2, 7, WOOD_L));
    out.push(<line key={`bl${px}`} x1={px} y1={52} x2={px - 9} y2={48} stroke={WOOD_D} strokeWidth={1.6} />, <line key={`br${px}`} x1={px + 8} y1={52} x2={px + 17} y2={48} stroke={WOOD_D} strokeWidth={1.6} />);
  }
  // Pilares de tijolo com o capitel de concreto
  for (const px of [100, 204]) {
    out.push(b(px - 2, 54, 20, 3, '#cfc6b0'), r(px - 2, 54, 20, 1, '#e6dfcc'));
    out.push(b(px, 57, 16, OG - 57, BRICK));
    for (let row = 0; row < 9; row++) {
      const y = 57 + row * 3;
      out.push(r(px, y + 2.4, 16, 0.6, '#e6c2a0'));
      for (let c = (row % 2) * 2.5; c < 16; c += 5) out.push(r(px + c, y, 0.6, 2.4, '#e6c2a0'));
      if (row % 3 === 1) out.push(r(px + 1 + (row % 2) * 6, y + 0.5, 4, 1.4, BRICK_D));
    }
    out.push(sh(px + 11, 57, 5, OG - 57, 0.14));
  }
  // Floreiras na frente dos pilares
  for (const fx of [84, 222]) {
    out.push(b(fx, OG - 7, 14, 7, '#8a5a2b'), r(fx, OG - 7, 14, 1, '#a0703e'));
    for (let i = 0; i < 6; i++) out.push(r(fx + i * 2.4, OG - 11 + (i % 2), 2.4, 4, i % 2 ? '#3a8a35' : '#5aa84a'), r(fx + i * 2.4, OG - 12 + (i % 2), 2, 2, ['#f2c230', '#ec6a8c', '#ffffff', '#d64545'][i % 4]));
  }
  // Placa verde da estrada
  out.push(r(266, 52, 1.6, OG - 52, '#8a8f88'), r(290, 52, 1.6, OG - 52, '#8a8f88'), b(258, 46, 40, 9, '#2f8a4a'));
  out.push(<rect key="pb" x={259} y={47} width={38} height={7} fill="none" stroke="#f2efe6" strokeWidth={0.5} />, <PixelText key="pl" text="ITAMARATI" x={262.5} y={48} fill="#ffffff" />);
  if (night) out.push(<circle key="ng" cx={160} cy={28} r={30} fill="url(#ts-glow)" opacity={0.35} />);
  return <g>{out}</g>;
});

const FIRE = ['#ff5a7a', '#ffd23a', '#7ad0ff', '#b98cff', '#ffffff', '#7dff9a'];

function PorticoArt({ t, night, since }: ArtProps) {
  const out: ReactNode[] = [];
  out.push(<Road key="road" night={night} />);
  curbs(out, true);
  // O carro chegando lá de longe (atrás do portal até passar por baixo dele)
  const ck = Math.min(since('carro'), auto(t, 14, 6));
  const car = ck < 4.5 ? (() => {
    const k = ck / 4.5;
    const z = 9 / (1 + 8 * k);
    return { z, node: <CarFront key="car" x={VP.x - 18 / z} y={roadY(z) + 0.5} s={1.7 / z} color="#d64545" lights={night} /> };
  })() : null;
  if (car && car.z > ZP) out.push(car.node);
  out.push(<Portal key="portal" night={night} shine={since('janelas') < 4} />);
  curbs(out, false);
  if (car && car.z <= ZP) out.push(car.node);
  // Bandeiras de Minas e do Brasil no telhado
  const wind = since('faixa') < 3;
  out.push(r(145.4, -1, 0.9, 7.6, '#3c4a52'), r(173.4, -1, 0.9, 6.6, '#3c4a52'));
  out.push(<WavingFlag key="fm" x={146.3} y={-1} t={t} kind="minas" fast={wind} w={10} h={7} />, <WavingFlag key="fb" x={174.3} y={-1} t={t} kind="brasil" fast={wind} w={10} h={7} />);
  // O sabiá no beiral da esquerda (pula e canta quando tocado)
  const sing = since('telhado') < 2;
  const hop = sing ? Math.abs(Math.sin(since('telhado') * 9)) * 2 : 0;
  out.push(<g key="sab" transform={`translate(116 ${(15.5 - hop).toFixed(1)})`}>{[r(0, 0, 4, 2, '#8a5a2b'), r(3, -1, 2, 2, '#8a5a2b'), r(4, -0.6, 0.6, 0.6, INK), r(5, 0, 1.2, 0.6, '#f2b705'), r(1, 2, 3, 1, '#e8772e'), r(-1, 0.6, 1.4, 1, '#6b4423'), r(1, 3, 0.6, 1, '#6b4423'), r(2.6, 3, 0.6, 1, '#6b4423')]}</g>);
  // Fogos de artifício: à noite sozinhos, ou quando tocados
  const fs = since('fogos');
  if (fs < 4 || night) {
    const clock = (fs < 4 ? fs + 0.9 : t) * 0.7;
    [[218, 4, 0], [250, -6, 0.55], [292, 8, 1.1]].forEach(([cx, cy, off], i) => {
      const ph = (clock + off) % 1.6;
      if (ph > 1.25) return;
      const k = ph / 1.25;
      const c = FIRE[(i * 2 + Math.floor((clock + off) / 1.6)) % FIRE.length];
      if (k < 0.18) {
        out.push(r(cx - 0.5, cy + 24 - (k / 0.18) * 24, 1, 3, '#fff3b0'));
        return;
      }
      const e = (k - 0.18) / 0.82;
      const R = 2 + e * 14;
      out.push(<circle key={`fg${i}`} cx={cx} cy={cy} r={R + 6} fill="url(#ts-glow)" opacity={(1 - e) * 0.8} />);
      for (let a = 0; a < 14; a++) {
        const ang = (a / 14) * Math.PI * 2;
        const x = cx + Math.cos(ang) * R;
        const y = cy + Math.sin(ang) * R + e * e * 5;
        out.push(<rect key={`fw${i}:${a}`} x={(x - 1).toFixed(1)} y={(y - 1).toFixed(1)} width={2} height={2} fill={a % 3 ? c : '#ffffff'} opacity={(1 - e * 0.7).toFixed(2)} />);
        if (e < 0.6) out.push(<rect key={`ft${i}:${a}`} x={(cx + Math.cos(ang) * R * 0.6 - 0.5).toFixed(1)} y={(cy + Math.sin(ang) * R * 0.6 + e * e * 3 - 0.5).toFixed(1)} width={1} height={1} fill={c} opacity={0.6} />);
      }
    });
  }
  return <g>{out}</g>;
}

export const PorticoScene = makeTownScene({
  ground: OG + ODY,
  focus: 160,
  seed: 404,
  floor: 'grass',
  blocks: 3,
  Art: (p) => <g transform={`translate(0 ${ODY})`}>{PorticoArt(p)}</g>,
  lane: [OG + ODY + 2, OG + ODY + 6],
  trees: [
    { x: 6, s: 3.2 },
    { x: 316, s: 3.4 },
  ],
  props: shift(
    [
      { key: 'carro', emoji: '🚗', label: 'O carro chegando', tip: 'Toque na estrada: vem chegando visita! 🚗', hit: { x: 120, y: 56, w: 80, h: 30 }, lines: ['Bi-bi! Chegou visita! 🚗', 'Bem-vindo a Itamarati! 🚙'], sound: 'honk', at: { x: 160, y: 62 }, cool: 4.5 },
      { key: 'faixa', emoji: '🤗', label: 'O nome da cidade', tip: 'Leia o nome escrito no portal! 🤗', hit: { x: 121, y: 20, w: 78, h: 15 }, lines: ['Itamarati de Minas: sinta-se em casa! 🤗', 'Itamarati virou cidade em 1962! 🎂', 'Que bom que você chegou! 💙'], sound: 'plim', fx: 'confetti', at: { x: 160, y: 22 }, cool: 2 },
      { key: 'janelas', emoji: '🪟', label: 'As janelinhas do portal', tip: 'Tem janelinhas lá no alto do portal! 🪟', hit: { x: 144, y: 8, w: 32, h: 9 }, lines: ['Oi! Daqui de cima dá pra ver quem chega! 👋', 'As janelas acenderam! 💡'], sound: 'creak', fx: 'twinkle', at: { x: 160, y: 10 }, cool: 2 },
      { key: 'telhado', emoji: '🐦', label: 'O sabiá do telhado', tip: 'Tem um passarinho na pontinha do telhado! 🐦', hit: { x: 110, y: 8, w: 18, h: 12 }, lines: ['O sabiá cantou no telhado! 🎶', 'Piu, piu! 🐦'], sound: 'chirp', echo: 'chirp', fx: 'notes', at: { x: 119, y: 12 } },
      { key: 'pilar', emoji: '🧱', label: 'Os pilares de tijolo', tip: 'Toque num pilar de tijolinho! 🧱', hit: { x: 100, y: 56, w: 16, h: 28 }, lines: ['Pilares de tijolo e madeira! 🧱', 'O portal parece uma casinha em cima da estrada! 🏠'], sound: 'tictac', fx: 'sparks', colors: ['#e6c2a0', '#c0643a'], at: { x: 108, y: 60 } },
      { key: 'flores', emoji: '🌼', label: 'As floreiras', tip: 'Toque nas flores ao lado do portal! 🌼', hit: { x: 84, y: 70, w: 14, h: 14 }, lines: ['Flores pra receber quem chega! 🌼'], sound: 'rustle', fx: 'petals', at: { x: 91, y: 72 } },
      { key: 'placa', emoji: '🗺️', label: 'A placa da estrada', tip: 'Tem uma placa verde na estrada! 🗺️', hit: { x: 260, y: 44, w: 38, h: 40 }, lines: ['Itamarati de Minas, na Zona da Mata! 🗺️'], sound: 'pop', fx: 'twinkle', at: { x: 279, y: 46 } },
      { key: 'igreja', emoji: '⛪', label: 'A igreja no morro', tip: 'Lá no morro tem uma igreja com escadaria! ⛪', hit: { x: 22, y: 4, w: 40, h: 50 }, lines: ['A igreja lá no alto do morro! ⛪', 'Quantos degraus! Vamos contar? 🪜'], sound: 'bell', fx: 'notes', at: { x: 41, y: 14 } },
      { key: 'fogos', emoji: '🎆', label: 'Os fogos', tip: 'Toque no céu: tem fogos de festa! 🎆', hit: { x: 208, y: -14, w: 112, h: 32 }, lines: ['Fogos na festa da cidade! 🎆', 'Pow! Pow! Que bonito! ✨'], sound: 'pop', echo: 'pop', fx: 'confetti', at: { x: 250, y: 4 }, cool: 4 },
    ],
    ODY,
  ),
  linesDay: ['Oi! 👋', 'Sinta-se em casa! 🤗', 'Chegou visita! 🚗', 'Que portal bonito! 🪵'],
  linesNight: ['Boa noite! 🌙', 'Volte sempre! 💙', 'Olha os fogos! 🎆'],
  firstTip: 'Toque no nome da cidade, nas janelinhas e no carro! 👆',
  dragText: '👈 Arraste para ver o portal todo 👉',
});
