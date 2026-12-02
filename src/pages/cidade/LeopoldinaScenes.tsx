import type { ReactNode } from 'react';
import { randomLook } from '../../components/CityWorld';
import { Character } from '../../components/World';
import { shade } from '../../lib/pixel';
import { FULL, GROUND_END, INK, PixelText } from './sceneKit';
import { makeTownScene, type ArtProps, type Prop } from './TownScene';

/*
 * Cenas dos pontos focais de Leopoldina (veja TownScene.tsx). Cada uma redesenha o lugar de perto,
 * em pixel arte, com 6 coisas para tocar:
 * - Catedral de São Sebastião: a torre bem alta com o sino e o relógio, os vitrais, a imagem do padroeiro;
 * - Casa da Memória: o casarão azul, o livro gigante que folheia sozinho, o baú e as fotos antigas;
 * - Monumento à Princesa Leopoldina: a estátua no pedestal, a coroa, os canteiros e o pombo atrevido;
 * - Centro Cultural Mauro de Almeida: o antigo Fórum com a balança da justiça, a exposição e a música;
 * - Praça Félix Martins: a concha acústica, o painel de azulejos, a feirinha e o pipoqueiro;
 * - Rua das Pedras (Piacatuba): os casarões, as pedras postas à mão e a água correndo no meio da rua;
 * - Torre da Cruz Queimada (Piacatuba): a cruz antiga, as velinhas, as fitas de promessa e o sino.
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

/* ================= Catedral de São Sebastião ================= */

const CG = 84;

function CathedralArt({ t, night, since }: ArtProps) {
  const wall = '#efe3c3';
  const wallD = '#d8c79c';
  const roof = '#9a4a34';
  const tower = '#f4ecd6';
  const lit = since('vitral') < 4;
  const swing = since('sino') < 2.4 ? Math.sin(since('sino') * 9) * 18 * (1 - since('sino') / 2.4) : 0;
  const spin = since('relogio') < 1.6 ? since('relogio') * 900 : 0;
  const open = since('porta') < 5;
  const vitral = ['#d64545', '#2f5fb3', '#f2b705', '#3aa655'];
  const pigeonsFly = since('pombas');
  const out: ReactNode[] = [];
  // Nave com o telhado em duas águas
  out.push(b(100, 52, 120, CG - 52, wall));
  for (let i = 0; i < 14; i++) out.push(r(98 + i * 4.4, 51 - i, 124 - i * 8.8, 1, i % 2 ? roof : shade(roof, 0.12)));
  out.push(r(100, CG - 4, 120, 4, wallD));
  // Pináculos nos cantos
  for (const px of [98, 218]) out.push(b(px, 40, 4, 12, tower), r(px + 1, 36, 2, 4, tower));
  // Janelas pontudas (vitrais)
  for (const wx of [110, 124, 186, 200]) {
    out.push(b(wx, 58, 7, 16, '#fbf7ec'), r(wx + 2, 56, 3, 2, '#fbf7ec'));
    for (let k = 0; k < 4; k++) out.push(r(wx + 1 + (k % 2) * 3, 59 + Math.floor(k / 2) * 7, 2.5, 6, lit ? vitral[(k + wx) % 4] : glass(night)));
  }
  // Torre central bem alta
  out.push(b(146, 22, 28, CG - 22, tower));
  out.push(r(144, 20, 32, 3, '#fbf7ec'), r(146, 36, 28, 1, wallD), r(146, 50, 28, 1, wallD));
  // Agulha em degraus, com a cruz
  for (let i = 0; i < 5; i++) out.push(r(147 + i * 2.6, 19 - i * 1.6, 26 - i * 5.2, 1.6, i % 2 ? '#7fa3b8' : '#5f879e'));
  out.push(r(159, 6, 2, 7, '#f2b705'), r(157, 8, 6, 2, '#f2b705'));
  // Abertura do sino e o sino que balança
  out.push(r(151, 24, 18, 11, '#2a3a44'), r(151, 24, 18, 1, '#fbf7ec'));
  out.push(
    <g key="sino" transform={`rotate(${swing.toFixed(1)} 160 25)`}>
      {r(159.5, 25, 1, 2, '#6b4423')}
      {r(157, 27, 6, 5, '#f2b705')}
      {r(156, 31, 8, 1, '#c9a227')}
      {r(159.5, 32, 1, 1, '#8a6a1a')}
    </g>,
  );
  // Relógio
  out.push(<circle key="rel0" cx={160} cy={43} r={5.5} fill={INK} />, <circle key="rel1" cx={160} cy={43} r={4.5} fill="#ffffff" />);
  out.push(<line key="h1" x1={160} y1={43} x2={160 + Math.sin(((t * 2 + spin) * Math.PI) / 180) * 3.5} y2={43 - Math.cos(((t * 2 + spin) * Math.PI) / 180) * 3.5} stroke={INK} strokeWidth={0.8} />);
  out.push(<line key="h2" x1={160} y1={43} x2={160 + Math.sin(((t * 0.2 + spin / 12 + 120) * Math.PI) / 180) * 2.4} y2={43 - Math.cos(((t * 0.2 + spin / 12 + 120) * Math.PI) / 180) * 2.4} stroke={INK} strokeWidth={1} />);
  // Nicho com a imagem de São Sebastião
  out.push(b(155, 52, 10, 10, '#d9c6a0'), r(159, 53, 2, 2, '#e0ac69'), r(158, 55, 4, 6, '#f4f1e6'), r(157.5, 55, 1, 5, '#8a6a4a'));
  if (since('santo') < 4) out.push(<circle key="halo" cx={160} cy={54} r={3} fill="none" stroke="#f2b705" strokeWidth={0.6} />);
  // Porta em arco (aberta mostra as velas lá dentro)
  out.push(b(152, 66, 16, CG - 66, open ? '#3a2a20' : '#6b4423'), r(154, 64, 12, 2, '#fbf7ec'));
  if (open) for (const cx of [156, 160, 164]) out.push(r(cx, 74, 1, 3, '#fdf6e3'), <rect key={`f${cx}`} className="w-light" x={cx} y={73} width={1} height={1} fill="#ffb03a" />);
  else out.push(r(159.5, 67, 1, CG - 67, '#4a2c17'));
  // Escadaria
  out.push(r(146, CG, 28, 2, '#cfc6b0'), r(142, CG + 2, 36, 2, '#bdb49a'));
  if (night) out.push(<circle key="g1" cx={160} cy={30} r={14} fill="url(#ts-glow)" opacity={0.6} />, <circle key="g2" cx={160} cy={74} r={12} fill="url(#ts-glow)" opacity={0.5} />);
  // Pombas na escadaria
  out.push(<Pigeon key="p1" x={136} y={CG + 3} fly={pigeonsFly < 3 ? pigeonsFly : 0} t={t} />, <Pigeon key="p2" x={186} y={CG + 4} fly={pigeonsFly < 3 ? pigeonsFly * 0.8 : 0} t={t + 1} />);
  out.push(<Lamp key="l1" x={84} ground={CG + 2} on={night} />, <Lamp key="l2" x={236} ground={CG + 2} on={night} />);
  return <g>{out}</g>;
}

/** A Catedral é alta: a cena toda desce um pouco para a cruz da torre caber na tela. */
const CDY = 6;
const shift = (props: Prop[]) => props.map((p) => ({ ...p, hit: { ...p.hit, y: p.hit.y + CDY }, at: p.at && { ...p.at, y: p.at.y + CDY } }));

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
  props: shift([
    { key: 'sino', emoji: '🔔', label: 'O sino da torre', tip: 'Toque no sino lá no alto da torre! 🔔', hit: { x: 150, y: 23, w: 20, h: 13 }, lines: ['Blém, blém! 🔔', 'O sino da Catedral! 🔔'], sound: 'bell', fx: 'notes', at: { x: 160, y: 22 }, cool: 2 },
    { key: 'relogio', emoji: '🕰️', label: 'O relógio', tip: 'Tem um relógio na torre. Toque nele! 🕰️', hit: { x: 153, y: 37, w: 14, h: 12 }, lines: ['Tic-tac! Que horas são? ⏰', 'O relógio da torre! 🕰️'], sound: 'tictac' },
    { key: 'torre', emoji: '⛪', label: 'A torre bem alta', tip: 'Toque na pontinha da torre! ⛪', hit: { x: 146, y: 0, w: 28, h: 20 }, lines: ['Que torre alta! ⛪', 'Lá de cima dá pra ver a cidade toda!'], sound: 'plim', fx: 'twinkle', at: { x: 160, y: 6 } },
    { key: 'vitral', emoji: '🌈', label: 'Os vitrais coloridos', tip: 'Toque nas janelas compridas! 🌈', hit: { x: 106, y: 54, w: 30, h: 22 }, lines: ['Vitrais coloridos! 🌈', 'A luz fica colorida! ✨'], sound: 'plim', fx: 'sparks', colors: ['#d64545', '#2f5fb3', '#f2b705', '#3aa655'] },
    { key: 'santo', emoji: '🙏', label: 'A imagem de São Sebastião', tip: 'Tem uma imagem em cima da porta. Toque nela! 🙏', hit: { x: 154, y: 51, w: 12, h: 12 }, lines: ['É São Sebastião, o padroeiro! 🙏', 'A Catedral é de São Sebastião!'], sound: 'plim', fx: 'twinkle' },
    { key: 'porta', emoji: '🚪', label: 'A porta da Catedral', tip: 'Toque na porta grande! 🚪', hit: { x: 151, y: 64, w: 18, h: 20 }, lines: ['A porta abriu! Olha as velinhas 🕯️', 'Que porta grande! 🚪'], sound: 'creak', cool: 2 },
    { key: 'pombas', emoji: '🕊️', label: 'As pombas da escadaria', tip: 'Tem pombinhas na escada. Ache elas! 🕊️', hit: { x: 128, y: CG - 6, w: 66, h: 10 }, lines: ['Pruu! Voaram! 🕊️', 'As pombinhas da praça! 🕊️'], sound: 'chirp', echo: 'chirp', cool: 3.2 },
  ]),
  linesDay: ['Que igreja bonita! ⛪', 'Olha a torre! 👆', 'Bom dia! 👋', 'Ouviu o sino? 🔔', 'Vamos entrar? 🙏'],
  linesNight: ['Boa noite! 🌙', 'A torre acesa é linda! ⛪', 'Olha os vagalumes! ✨'],
  firstTip: 'Toque no sino, no relógio e nos vitrais! 👆',
  dragText: '👈 Arraste para ver a Catedral toda 👉',
});

/* ================= Casa da Memória ================= */

const MG = 84;

function MemoryArt({ t, night, since }: ArtProps) {
  const wall = '#cfe3ef';
  const blue = '#2f5fb3';
  const roof = '#b5523b';
  const out: ReactNode[] = [];
  out.push(b(88, 30, 144, MG - 30, wall));
  for (let i = 0; i < 6; i++) out.push(r(84 + i * 3, 29 - i, 152 - i * 6, 1, i % 2 ? roof : shade(roof, 0.15)));
  out.push(r(86, 30, 148, 2, '#fbf7ec'), r(88, 56, 144, 2, '#fbf7ec'), r(88, MG - 4, 144, 4, shade(wall, -0.2)));
  out.push(r(88, 32, 3, MG - 32, '#fbf7ec'), r(229, 32, 3, MG - 32, '#fbf7ec'));
  // Andar de cima: janelas com sacadinha; a do meio abre e alguém acena
  const wave = since('janela') < 4;
  for (const [i, wx] of [100, 124, 154, 184, 208].entries()) {
    const mid = i === 2;
    out.push(b(wx, 36, 10, 14, mid && wave ? '#3a2a20' : glass(night)));
    out.push(r(wx - 4, 36, 3, 14, blue), r(wx + 11, 36, 3, 14, blue), r(wx + 4.5, 36, 1, 14, '#fbf7ec'));
    out.push(r(wx - 2, 50, 14, 1, INK));
    for (let k = 0; k < 5; k++) out.push(r(wx - 1 + k * 3, 51, 0.8, 4, INK));
  }
  if (wave) out.push(<g key="who"><svg x={154} y={36} width={10} height={14} viewBox="154 36 10 14" overflow="hidden"><Character x={159} y={56} config={WHO} frame={Math.sin(t * 10) > 0 ? 1 : 2} /></svg></g>);
  // Térreo: janelas, porta em arco e a placa
  for (const wx of [100, 120, 192, 212]) out.push(b(wx, 64, 8, 12, glass(night)), r(wx - 3, 64, 2, 12, blue), r(wx + 9, 64, 2, 12, blue));
  out.push(b(150, 62, 20, MG - 62, '#6b4423'), r(152, 60, 16, 2, '#fbf7ec'), r(159.5, 63, 1, MG - 63, '#4a2c17'));
  out.push(b(128, 58, 64, 1, '#fbf7ec'));
  out.push(<PixelText key="pl" text="CASA DA MEMORIA" x={131} y={52} fill="#13295a" />);
  // Livro gigante na estante da frente (as páginas viram quando tocado)
  const flip = since('livro') < 2.4;
  const page = flip ? Math.floor(since('livro') * 5) % 2 : 0;
  out.push(r(60, MG - 14, 2, 14, '#6b4423'), r(72, MG - 14, 2, 14, '#6b4423'), b(54, MG - 22, 26, 8, '#8a5a2b'));
  out.push(b(52, MG - 28, 14, 8, '#fdf6e3'), b(68, MG - 28, 14, 8, '#fdf6e3'));
  out.push(r(55, MG - 26, 8, 4, page ? '#b5523b' : '#7fa3b8'), r(70, MG - 26, 9, 1, '#9a8e70'), r(70, MG - 24, 7, 1, '#9a8e70'), r(70, MG - 22, 8, 1, '#9a8e70'));
  if (flip) out.push(r(66, MG - 30 - page * 2, 2, 10, '#ffffff'));
  // Baú das memórias (a tampa abre e brilha)
  const chest = since('bau') < 3;
  out.push(b(242, MG - 10, 18, 10, '#8a5a2b'), r(242, MG - 7, 18, 1, '#c9a227'), r(250, MG - 6, 2, 2, '#c9a227'));
  out.push(chest ? b(242, MG - 18, 18, 3, '#a0703e') : b(242, MG - 13, 18, 3, '#a0703e'));
  if (chest) out.push(<circle key="bg" cx={251} cy={MG - 12} r={7} fill="url(#ts-glow)" />);
  // Cavalete com a foto antiga (sépia)
  out.push(r(268, MG - 24, 1, 24, '#6b4423'), r(282, MG - 24, 1, 24, '#6b4423'), b(264, MG - 30, 22, 16, '#c9a227'));
  out.push(r(266, MG - 28, 18, 12, since('foto') < 3 ? '#f1d9a8' : '#d9c09a'), r(268, MG - 22, 14, 3, '#8a6a4a'), r(270, MG - 25, 3, 3, '#8a6a4a'), r(276, MG - 26, 2, 4, '#8a6a4a'));
  out.push(<Lamp key="lp" x={36} ground={MG + 2} on={night || since('lampiao') < 5} />);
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
  trees: [{ x: 18, s: 3 }, { x: 302, s: 3.2 }],
  props: [
    { key: 'livro', emoji: '📖', label: 'O livro gigante', tip: 'Toque no livro gigante! 📖', hit: { x: 50, y: MG - 30, w: 34, h: 30 }, lines: ['Era uma vez... Leopoldina! 📖', 'Um livro gigante de histórias! 📚'], sound: 'pop', fx: 'sparks', at: { x: 67, y: MG - 30 }, cool: 2.4 },
    { key: 'janela', emoji: '🪟', label: 'A janela do meio', tip: 'Toque na janela do meio, lá em cima! 🪟', hit: { x: 150, y: 34, w: 18, h: 18 }, lines: ['Oi! Vem conhecer as histórias! 👋', 'Bom dia! 😊'], sound: 'creak', cool: 4 },
    { key: 'placa', emoji: '📜', label: 'A placa da casa', tip: 'Leia a placa da casa! 📜', hit: { x: 128, y: 50, w: 64, h: 9 }, lines: ['Casa da Memória! Aqui moram as histórias 📜'], sound: 'pop', fx: 'twinkle' },
    { key: 'bau', emoji: '🧳', label: 'O baú das memórias', tip: 'Tem um baú na calçada. Abra ele! 🧳', hit: { x: 240, y: MG - 19, w: 22, h: 19 }, lines: ['Um baú cheio de memórias! ✨', 'Olha quanta coisa antiga!'], sound: 'creak', fx: 'sparks', cool: 3 },
    { key: 'foto', emoji: '📷', label: 'A foto antiga', tip: 'Toque na foto antiga! 📷', hit: { x: 262, y: MG - 31, w: 26, h: 31 }, lines: ['Uma foto antiga da cidade! 📷', 'Olha como era antigamente!'], sound: 'plim', fx: 'twinkle' },
    { key: 'lampiao', emoji: '🏮', label: 'O lampião', tip: 'Toque no lampião! 🏮', hit: { x: 30, y: MG - 36, w: 12, h: 38 }, lines: ['Acendeu! 💡', 'Um lampião antigo! 🏮'], sound: 'zap', fx: 'sparks', at: { x: 36, y: MG - 34 } },
  ],
  linesDay: ['Oi! 👋', 'Quanta história! 📜', 'Que casarão bonito! 🏠', 'Vou ver o livro! 📖'],
  linesNight: ['Boa noite! 🌙', 'A casa acesa é linda! 🏠', 'Olha os vagalumes! ✨'],
  firstTip: 'Toque no livro, no baú e nas janelas! 👆',
  dragText: '👈 Arraste para ver a casa toda 👉',
});

/* ================= Monumento à Princesa Leopoldina ================= */

const PG = 84;

function PrincessArt({ t, night, since }: ArtProps) {
  const stone = '#bdb6a3';
  const bronze = '#7f8f7a';
  const bronzeL = '#a3b39c';
  const out: ReactNode[] = [];
  // Pedestal com degraus e a placa
  out.push(b(132, PG - 8, 56, 8, '#a39b88'), b(138, PG - 14, 44, 6, stone), b(144, PG - 40, 32, 26, '#d6cfbb'), b(140, PG - 43, 40, 3, stone));
  out.push(b(150, PG - 34, 20, 10, '#f1ece0'), r(152, PG - 31, 16, 1, '#9a8e70'), r(153, PG - 28, 14, 1, '#9a8e70'));
  // Estátua: vestido longo, faixa, braço estendido, cabeça e a coroa
  const s = PG - 43;
  out.push(b(150, s - 26, 20, 26, bronze));
  out.push(r(150, s - 4, 20, 4, shade(bronze, -0.15)), r(152, s - 24, 3, 22, bronzeL), r(150, s - 20, 20, 2, '#8a3b5a'));
  out.push(b(155, s - 36, 10, 10, bronze), r(156, s - 34, 2, 6, bronzeL), r(158, s - 31, 1, 1, INK), r(162, s - 31, 1, 1, INK));
  out.push(b(169, s - 24, 10, 3, bronze), b(177, s - 27, 3, 3, bronze));
  const shine = since('coroa') < 3;
  out.push(r(155, s - 39, 10, 3, shine ? '#ffe27a' : '#f2b705'), r(155, s - 41, 2, 2, '#f2b705'), r(159, s - 42, 2, 3, '#f2b705'), r(163, s - 41, 2, 2, '#f2b705'));
  // O pombo atrevido pousado na coroa (voa quando tocado e volta)
  const pf = since('pombo');
  out.push(<Pigeon key="pomb" x={161 + (pf < 4 ? pf * 30 : 0)} y={s - 41} fly={pf < 4 ? Math.sin((pf / 4) * Math.PI) * 1.2 : 0} t={t} />);
  // Canteiros de flores dos dois lados
  const shake = since('flores') < 0.7;
  out.push(<Flowers key="f1" x={100} w={28} ground={PG} colors={['#ec6a8c', '#f2b705', '#b77fd8']} shake={shake} />, <Flowers key="f2" x={192} w={28} ground={PG} colors={['#b77fd8', '#ffffff', '#ec6a8c']} shake={shake} />);
  out.push(<Bench key="bn" x={232} ground={PG + 2} />);
  out.push(<Lamp key="l1" x={86} ground={PG + 2} on={night || since('lampiao') < 5} />, <Lamp key="l2" x={270} ground={PG + 2} on={night || since('lampiao') < 5} />);
  if (night) out.push(<circle key="ng" cx={160} cy={PG - 60} r={22} fill="url(#ts-glow)" opacity={0.4} />);
  return <g>{out}</g>;
}

export const PrincesaScene = makeTownScene({
  ground: PG,
  focus: 160,
  seed: 303,
  floor: 'plaza',
  blocks: 6,
  Art: PrincessArt,
  trees: [{ x: 44, s: 3.4 }, { x: 300, s: 3 }],
  props: [
    { key: 'coroa', emoji: '👑', label: 'A coroa da princesa', tip: 'Toque na coroa da estátua! 👑', hit: { x: 152, y: PG - 88, w: 16, h: 8 }, lines: ['Uma coroa de princesa! 👑', 'Brilha que nem ouro! ✨'], sound: 'plim', fx: 'twinkle', colors: ['#ffe27a', '#ffffff'] },
    { key: 'estatua', emoji: '🗽', label: 'A estátua da princesa', tip: 'Toque na estátua! 💜', hit: { x: 148, y: PG - 80, w: 32, h: 38 }, lines: ['É a Princesa Leopoldina! 💜', 'Ela deu nome à nossa cidade!'], sound: 'plim', fx: 'sparks' },
    { key: 'placa', emoji: '📜', label: 'A placa do pedestal', tip: 'Leia a plaquinha do pedestal! 📜', hit: { x: 148, y: PG - 36, w: 24, h: 14 }, lines: ['Princesa Leopoldina, filha de Dom Pedro II 👑'], sound: 'pop' },
    { key: 'pombo', emoji: '🕊️', label: 'O pombo atrevido', tip: 'Tem um pombo em cima da coroa! 🕊️', hit: { x: 156, y: PG - 92, w: 14, h: 8 }, lines: ['Pruu! Até o pombo veio visitar! 🕊️', 'Sai daí, pombinho! 😄'], sound: 'chirp', echo: 'chirp', cool: 4 },
    { key: 'flores', emoji: '🌸', label: 'Os canteiros de flores', tip: 'Toque nas flores do canteiro! 🌸', hit: { x: 98, y: PG - 10, w: 124, h: 12 }, lines: ['Que flores cheirosas! 🌸', 'Flores pra princesa! 💐'], sound: 'rustle', fx: 'petals' },
    { key: 'lampiao', emoji: '💡', label: 'Os postes da praça', tip: 'Toque num poste de luz! 💡', hit: { x: 80, y: PG - 36, w: 12, h: 38 }, lines: ['Acendeu a praça! 💡'], sound: 'zap', fx: 'sparks', at: { x: 86, y: PG - 34 } },
  ],
  linesDay: ['Oi! 👋', 'Que estátua bonita! 💜', 'Sabia que a cidade tem nome de princesa? 👑', 'Bom passeio! 😊'],
  linesNight: ['Boa noite! 🌙', 'A praça à noite é linda! ✨', 'Olha os vagalumes! ✨'],
  firstTip: 'Toque na coroa, na placa e nas flores! 👆',
  dragText: '👈 Arraste para ver a praça toda 👉',
});

/* ================= Centro Cultural Mauro de Almeida (antigo Fórum) ================= */

const FG = 82;

function ForumArt({ t, night, since }: ArtProps) {
  const wall = '#ead9b4';
  const white = '#fbf7ec';
  const out: ReactNode[] = [];
  out.push(b(84, 36, 152, FG - 36, wall), r(84, FG - 4, 152, 4, shade(wall, -0.18)));
  out.push(b(80, 32, 160, 4, white));
  // Frontão com a balança da justiça
  for (let i = 0; i < 10; i++) out.push(r(110 + i * 4, 31 - i * 1.6, 100 - i * 8, 1.6, i % 2 ? white : '#f1e7cf'));
  const tilt = since('balanca') < 3 ? Math.sin(since('balanca') * 6) * 3 : 0;
  out.push(r(159.5, 18, 1, 10, '#c9a227'));
  out.push(<g key="bal" transform={`rotate(${tilt.toFixed(1)} 160 19)`}>{[r(152, 19, 16, 0.8, '#c9a227'), r(151, 20, 3, 3, '#c9a227'), r(166, 20, 3, 3, '#c9a227')]}</g>);
  // Janelões dos lados
  for (const wx of [92, 110, 196, 214]) out.push(b(wx, 44, 10, 24, glass(night)), r(wx + 4.5, 44, 1, 24, white), r(wx, 54, 10, 1, white));
  // Colunas e a porta aberta com a exposição lá dentro
  const paint = since('quadros') < 4 ? Math.floor(t * 3) : 0;
  const pal = ['#d64545', '#2f5fb3', '#f2b705', '#3aa655', '#ec6a8c'];
  out.push(b(142, 46, 36, FG - 46, '#3a2a20'));
  for (let i = 0; i < 3; i++) out.push(b(145 + i * 11, 52, 8, 10, '#c9a227'), r(146 + i * 11, 53, 6, 8, pal[(i + paint) % 5]), r(147 + i * 11, 57, 4, 2, pal[(i + paint + 2) % 5]));
  for (const cx of [128, 136, 180, 188]) out.push(b(cx, 36, 5, FG - 36, white), r(cx + 3.5, 36, 1, FG - 36, '#d9d2bf'), r(cx - 1, 35, 7, 2, '#e9e1d3'));
  // Faixa da exposição
  out.push(<g key="fx" className="cw-sway" style={{ animationDuration: '2.6s' }}>{[b(196, 70, 30, 8, '#d64545'), <PixelText key="arte" text="ARTE" x={204} y={71.5} fill="#ffffff" />]}</g>);
  // Escadaria larga
  for (let i = 0; i < 3; i++) out.push(r(118 - i * 6, FG + i * 2, 84 + i * 12, 2, i % 2 ? '#c4bca6' : '#d9d2bf'));
  // Carrinho de livros
  out.push(b(52, FG - 14, 26, 10, '#2f5fb3'), r(54, FG - 4, 3, 3, INK), r(73, FG - 4, 3, 3, INK));
  ['#d64545', '#f2b705', '#3aa655', '#ec6a8c', '#7b4fa0', '#12a3a0'].forEach((c, i) => out.push(r(54 + i * 4, FG - 21 + (i % 2), 3, 7 - (i % 2), c)));
  // Violinista na escada
  const play = since('musica') < 5;
  out.push(<Character key="vio" x={262} y={FG + 3} config={VIOLIN} frame={play && Math.sin(t * 8) > 0 ? 1 : 0} />);
  out.push(r(264, FG - 12, 6, 3, '#a0703e'), r(268, FG - 14 + (play ? Math.sin(t * 16) : 0), 8, 0.6, '#e9e1d3'));
  if (night) out.push(<circle key="ng" cx={160} cy={62} r={20} fill="url(#ts-glow)" opacity={0.5} />);
  return <g>{out}</g>;
}
const VIOLIN = randomLook();

export const CentroCulturalScene = makeTownScene({
  ground: FG,
  focus: 160,
  seed: 304,
  floor: 'plaza',
  blocks: 7,
  Art: ForumArt,
  trees: [{ x: 26, s: 3.2 }, { x: 300, s: 3.4 }],
  props: [
    { key: 'quadros', emoji: '🖼️', label: 'A exposição', tip: 'Olhe a exposição lá dentro! 🖼️', hit: { x: 142, y: 46, w: 36, h: 20 }, lines: ['Uma exposição de arte! 🖼️', 'Quantas cores! 🎨'], sound: 'plim', fx: 'sparks', colors: ['#d64545', '#2f5fb3', '#f2b705'] },
    { key: 'balanca', emoji: '⚖️', label: 'A balança da justiça', tip: 'Tem uma balança lá no alto! ⚖️', hit: { x: 148, y: 14, w: 24, h: 14 }, lines: ['A balança da justiça! Aqui já foi o Fórum ⚖️'], sound: 'clang', cool: 3 },
    { key: 'colunas', emoji: '🏛️', label: 'As colunas', tip: 'Toque nas colunas brancas! 🏛️', hit: { x: 126, y: 36, w: 14, h: FG - 36 }, lines: ['Colunas de prédio antigo! 🏛️', 'Esse prédio é bem antigo!'], sound: 'tictac', fx: 'twinkle' },
    { key: 'livros', emoji: '📚', label: 'O carrinho de livros', tip: 'Tem livros pra todo mundo! 📚', hit: { x: 50, y: FG - 22, w: 30, h: 22 }, lines: ['Livros pra todo mundo ler! 📚', 'Qual você vai escolher? 📖'], sound: 'pop', fx: 'sparks' },
    { key: 'faixa', emoji: '🎨', label: 'A faixa da exposição', tip: 'Toque na faixa vermelha! 🎨', hit: { x: 194, y: 68, w: 34, h: 12 }, lines: ['Hoje tem exposição! 🎨'], sound: 'pop', fx: 'confetti' },
    { key: 'musica', emoji: '🎻', label: 'O violinista', tip: 'Tem alguém tocando na escada! 🎻', hit: { x: 252, y: FG - 18, w: 22, h: 22 }, lines: ['Tem música no Centro Cultural! 🎻', 'Que som bonito! 🎶'], sound: 'musica', fx: 'notes', at: { x: 264, y: FG - 18 }, cool: 4 },
  ],
  linesDay: ['Oi! 👋', 'Vou ver a exposição! 🖼️', 'Já leu esse livro? 📚', 'Aqui era o Fórum! ⚖️'],
  linesNight: ['Boa noite! 🌙', 'Que prédio bonito aceso! ✨'],
  firstTip: 'Toque na balança, nos quadros e no violinista! 👆',
  dragText: '👈 Arraste para ver o prédio todo 👉',
});

/* ================= Praça Félix Martins ================= */

const QG = 84;

function ConchaArt({ t, night, since }: ArtProps) {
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
  // Músico na concha quando tocada
  const show = since('concha') < 6;
  if (show) {
    out.push(<Character key="mus" x={160} y={QG - 13} config={MUSIC} frame={Math.sin(t * 8) > 0 ? 1 : 2} />);
    out.push(r(162, QG - 22, 6, 4, '#c58b4a'), r(166, QG - 24, 7, 0.8, '#6b4423'));
  }
  if (night || show) out.push(<circle key="lg" cx={160} cy={QG - 30} r={26} fill="url(#ts-glow)" opacity={0.45} />);
  // Barraquinhas da feirinha de artesanato
  const stall = (x: number, c: string, key: string, goods: string[]) => {
    const bounce = since(key) < 1.2 ? -Math.abs(Math.sin(since(key) * 10)) * 2 : 0;
    out.push(
      <g key={key}>
        {r(x - 1, QG - 34, 40, 2, INK)}
        {Array.from({ length: 10 }, (_, i) => r(x + i * 3.8, QG - 33, 3.8, 6, i % 2 ? '#ffffff' : c))}
        {Array.from({ length: 10 }, (_, i) => r(x + i * 3.8 + 1, QG - 27, 1.8, 2, i % 2 ? '#ffffff' : c))}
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
  // Pipoqueiro
  const pop = since('pipoca') < 2;
  out.push(b(20, QG - 18, 16, 14, '#d64545'), r(21, QG - 17, 14, 7, '#fff6d6'), r(22, QG - 4, 3, 4, INK), r(31, QG - 4, 3, 4, INK), r(20, QG - 24, 16, 2, '#f2b705'), r(27, QG - 22, 1, 4, '#8a5a2b'));
  for (let i = 0; i < 8; i++) out.push(r(22 + (i % 4) * 3, QG - 15 + Math.floor(i / 4) * 2 - (pop ? (i % 3) : 0), 2, 2, '#fffdf2'));
  // Pombinhas no chão
  const pf = since('pombos');
  out.push(<Pigeon key="pg1" x={96} y={QG + 6} fly={pf < 3 ? pf : 0} t={t} />, <Pigeon key="pg2" x={106} y={QG + 8} fly={pf < 3 ? pf * 0.9 : 0} t={t + 2} />, <Pigeon key="pg3" x={222} y={QG + 7} fly={pf < 3 ? pf * 1.1 : 0} t={t + 4} />);
  out.push(<Lamp key="l1" x={92} ground={QG} on={night} />, <Lamp key="l2" x={228} ground={QG} on={night} />);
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
  trees: [{ x: 6, s: 3.6 }, { x: 74, s: 2.6 }, { x: 290, s: 2.8 }, { x: 318, s: 3.6 }],
  props: [
    { key: 'concha', emoji: '🐚', label: 'A concha acústica', tip: 'Toque na concha acústica! 🐚', hit: { x: 116, y: QG - 58, w: 88, h: 44 }, lines: ['Música na concha acústica! 🎶', 'Que som bonito! 🎸'], sound: 'musica', fx: 'notes', at: { x: 160, y: QG - 40 }, cool: 6 },
    { key: 'azulejos', emoji: '💙', label: 'O painel de azulejos', tip: 'Toque nos azulejos azuis do palco! 💙', hit: { x: 108, y: QG - 12, w: 104, h: 12 }, lines: ['Azulejos azuis: A Lenda do Feijão Cru! 💙', 'Cada quadradinho foi pintado! 🖌️'], sound: 'plim', fx: 'sparks', colors: ['#8db6e8', '#ffffff', '#2f5fb3'] },
    { key: 'feira1', emoji: '🧶', label: 'A barraca de artesanato', tip: 'Visite a barraca vermelha! 🧶', hit: { x: 44, y: QG - 36, w: 42, h: 36 }, lines: ['Artesanato feito à mão! 🧶', 'Olha que bonito esse crochê!'], sound: 'pop', fx: 'confetti' },
    { key: 'feira2', emoji: '🍯', label: 'A barraca de doces e cerâmica', tip: 'Visite a barraca azul! 🍯', hit: { x: 234, y: QG - 36, w: 42, h: 36 }, lines: ['Tem cerâmica e docinho! 🍯', 'Tudo feito aqui! 🏺'], sound: 'pop', fx: 'confetti' },
    { key: 'pipoca', emoji: '🍿', label: 'O pipoqueiro', tip: 'Que cheirinho de pipoca! 🍿', hit: { x: 18, y: QG - 26, w: 20, h: 26 }, lines: ['Pipoca quentinha! 🍿', 'Ploc, ploc! 🍿'], sound: 'pop', fx: 'smoke', at: { x: 28, y: QG - 26 }, cool: 2 },
    { key: 'pombos', emoji: '🕊️', label: 'As pombinhas da praça', tip: 'Tem pombinhas ciscando no chão! 🕊️', hit: { x: 88, y: QG, w: 140, h: 10 }, lines: ['Pruu! 🕊️', 'As pombinhas da praça! 🕊️'], sound: 'chirp', echo: 'chirp', cool: 3 },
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
  const houses = [
    { x: 30, w: 52, h: 36, wall: '#f2d48a', door: '#2f7f8a' },
    { x: 86, w: 64, h: 44, wall: '#f7f4ea', door: '#2f5fb3' },
    { x: 154, w: 52, h: 38, wall: '#e8a0a0', door: '#3a6b3a' },
    { x: 210, w: 60, h: 42, wall: '#bfe0c9', door: '#8a3b2a' },
  ];
  const open = since('casarao') < 4;
  for (const [i, h] of houses.entries()) {
    out.push(b(h.x, SG - h.h, h.w, h.h, h.wall), r(h.x, SG - 4, h.w, 4, shade(h.wall, -0.22)), r(h.x, SG - h.h, 2, h.h, '#fbf7ec'), r(h.x + h.w - 2, SG - h.h, 2, h.h, '#fbf7ec'));
    for (let k = 0; k < 6; k++) out.push(r(h.x - 3 + k, SG - h.h - 1 - k, h.w + 6 - 2 * k, 1, k % 2 ? '#a84a32' : '#b5523b'));
    const n = Math.floor((h.w - 10) / 14);
    for (let k = 0; k < n; k++) {
      const wx = h.x + 7 + k * 14 + (k >= n / 2 ? 6 : 0);
      out.push(b(wx, SG - h.h + 8, 7, 10, open && i === 1 ? '#3a2a20' : glass(night)), r(wx + 3, SG - h.h + 8, 1, 10, '#fbf7ec'));
    }
    out.push(b(h.x + h.w / 2 - 4, SG - 16, 8, 16, h.door));
  }
  if (open) out.push(<g key="who"><svg x={100} y={SG - 36} width={7} height={10} viewBox={`100 ${SG - 36} 7 10`} overflow="hidden"><Character x={103.5} y={SG - 18} config={NEIGHBOR} frame={Math.sin(t * 10) > 0 ? 1 : 2} /></svg></g>);
  // Galo no muro
  const crow = since('galo') < 1.5;
  out.push(b(270, SG - 12, 30, 12, '#d9d2bf'));
  out.push(r(280, SG - 20 - (crow ? 2 : 0), 6, 5, '#c9762b'), r(285, SG - 23 - (crow ? 2 : 0), 3, 3, '#c9762b'), r(286, SG - 25 - (crow ? 2 : 0), 2, 2, '#d64545'), r(288, SG - 22 - (crow ? 2 : 0), 2, 1, '#f2b705'), r(278, SG - 22, 3, 4, '#2f5a3a'), r(282, SG - 15, 1, 3, '#f2b705'), r(284, SG - 15, 1, 3, '#f2b705'));
  // Charrete com o cavalo
  out.push(b(4, SG - 2, 20, 8, '#8a5a2b'), <circle key="rd" cx={14} cy={SG + 8} r={5} fill="none" stroke={INK} strokeWidth={1.2} />);
  const neigh = since('charrete') < 1.2 ? -2 : 0;
  out.push(b(-24, SG - 8, 22, 9, '#6b4423'), r(-6, SG - 16 + neigh, 5, 10, '#6b4423'), r(-3, SG - 18 + neigh, 6, 4, '#6b4423'), r(-22, SG + 1, 2, 8, '#4a2c17'), r(-6, SG + 1, 2, 8, '#4a2c17'), r(-26, SG - 6, 2, 6, '#2b1b0e'), r(-4, SG - 17 + neigh, 3, 1, '#2b1b0e'));
  // Marco da história (pedra com a placa)
  out.push(b(296, SG - 2, 16, 10, '#8f887a'), r(298, SG, 12, 4, '#cfc6b0'), r(299, SG + 1, 10, 0.8, '#5c5a52'), r(299, SG + 2.6, 8, 0.8, '#5c5a52'));
  // A canaleta no meio da rua, com a água correndo (e o barquinho de papel)
  out.push(r(FULL.x, CHANNEL - 2, FULL.w, 6, '#7d7768'), r(FULL.x, CHANNEL - 1, FULL.w, 4, night ? '#2a6a80' : '#4fb3cf'));
  for (let i = 0; i < 40; i++) out.push(<rect key={`wv${i}`} x={((i * 23 + t * 18) % (W2 + 40)) - 20} y={CHANNEL + (i % 2)} width={5} height={0.8} fill="#d6f6fa" opacity={0.8} />);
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
    { key: 'casarao', emoji: '🏠', label: 'Os casarões antigos', tip: 'Toque no casarão branco! 🏠', hit: { x: 86, y: SG - 44, w: 64, h: 44 }, lines: ['Casarões de mais de 100 anos! 🏠', 'Oi! Bem-vindo a Piacatuba! 👋'], sound: 'creak', cool: 4 },
    { key: 'historia', emoji: '✊🏾', label: 'O marco da história', tip: 'Tem uma pedra com placa no canto. Leia! ✊🏾', hit: { x: 294, y: SG - 4, w: 20, h: 14 }, lines: ['Pessoas escravizadas construíram esta rua. Vamos lembrar e respeitar! ✊🏾'], sound: 'plim', fx: 'twinkle', cool: 4 },
    { key: 'charrete', emoji: '🐴', label: 'A charrete', tip: 'Tem um cavalo puxando a charrete! 🐴', hit: { x: -28, y: SG - 20, w: 54, h: 30 }, lines: ['Uma charrete passeando! 🐴', 'Pocotó, pocotó! 🐴'], sound: 'zurro', cool: 2 },
    { key: 'galo', emoji: '🐓', label: 'O galo no muro', tip: 'Tem um galo em cima do muro! 🐓', hit: { x: 274, y: SG - 28, w: 20, h: 16 }, lines: ['Cocoricó! 🐓'], sound: 'apito', cool: 2 },
  ],
  linesDay: ['Oi! 👋', 'Bem-vindo a Piacatuba! 🏡', 'Cuidado com as pedras! 🪨', 'Olha a água! 💧'],
  linesNight: ['Boa noite! 🌙', 'Que rua bonita à noite! ✨'],
  firstTip: 'Toque nas pedras, na água e nos casarões! 👆',
  dragText: '👈 Arraste para ver a rua toda 👉',
  water: (_x, y) => y > CHANNEL - 3 && y < CHANNEL + 4,
});

/* ================= Torre da Cruz Queimada (Piacatuba) ================= */

const TG = 84;

function CrossArt({ t, night, since }: ArtProps) {
  const white = '#f4f1e6';
  const out: ReactNode[] = [];
  // Torre branca com o telhado de quatro águas e o sino
  out.push(b(134, 20, 52, TG - 20, white), r(134, TG - 4, 52, 4, '#d9d2bf'), r(132, 18, 56, 3, '#fbf7ec'));
  for (let i = 0; i < 9; i++) out.push(r(130 + i * 3.4, 17 - i * 1.6, 60 - i * 6.8, 1.6, i % 2 ? '#b5523b' : '#a84a32'));
  const swing = since('sino') < 2 ? Math.sin(since('sino') * 10) * 14 * (1 - since('sino') / 2) : 0;
  out.push(r(159, -2, 2, 6, '#f2b705'), r(157, 0, 6, 2, '#f2b705'));
  out.push(b(152, 24, 16, 12, '#2a3a44'));
  out.push(<g key="sino" transform={`rotate(${swing.toFixed(1)} 160 25)`}>{[r(159.5, 25, 1, 2, '#6b4423'), r(157, 27, 6, 5, '#f2b705'), r(156, 31, 8, 1, '#c9a227')]}</g>);
  // Arco grande com a cruz escurecida lá dentro
  const glow = since('cruz') < 4 || night;
  out.push(b(144, 42, 32, TG - 42, '#3a2a20'), r(146, 40, 28, 2, white), r(148, 38, 24, 2, white));
  if (glow) out.push(<circle key="cg" cx={160} cy={58} r={16} fill="url(#ts-glow)" opacity={0.7} />);
  out.push(r(157, 46, 6, 34, '#5a3a24'), r(150, 54, 20, 5, '#5a3a24'), r(157, 46, 2, 34, '#7a5034'), r(150, 54, 20, 1.5, '#7a5034'));
  for (let i = 0; i < 6; i++) out.push(r(157 + (i % 2) * 3, 48 + i * 5, 2, 1, '#2a1a12'));
  // Grade com as fitas de promessa
  const wind = since('fitas') < 3 ? 2.5 : 1;
  out.push(r(110, TG - 14, 24, 1, INK), r(186, TG - 14, 24, 1, INK));
  for (let i = 0; i < 7; i++) out.push(r(110 + i * 4, TG - 14, 1, 14, INK), r(186 + i * 4, TG - 14, 1, 14, INK));
  ['#d64545', '#2f5fb3', '#f2b705', '#3aa655', '#ffffff', '#ec6a8c', '#b77fd8'].forEach((c, i) => {
    const sway = Math.sin(t * 3 * wind + i) * wind;
    out.push(<rect key={`fa${i}`} x={112 + i * 3 + sway} y={TG - 13} width={1.4} height={6 + (i % 3) * 2} fill={c} />, <rect key={`fb${i}`} x={188 + i * 3 - sway} y={TG - 13} width={1.4} height={5 + ((i + 1) % 3) * 2} fill={c} />);
  });
  // Velinhas acesas
  const bright = since('velas') < 3;
  for (const [i, cx] of [140, 146, 174, 180].entries()) {
    out.push(r(cx, TG - 6, 2, 6, '#fdf6e3'));
    out.push(<rect key={`fl${cx}`} className="w-light" x={cx} y={TG - 8 - (bright ? 1 : 0)} width={2} height={bright ? 3 : 2} fill="#ffb03a" style={{ animationDelay: `${-i * 0.3}s` }} />);
    if (night || bright) out.push(<circle key={`vg${cx}`} cx={cx + 1} cy={TG - 7} r={5} fill="url(#ts-glow)" opacity={0.6} />);
  }
  // Vaso de flores
  const shake = since('flores') < 0.7;
  out.push(<g key="vaso" className={shake ? 'cw-tree shake' : undefined}>{[b(94, TG - 8, 10, 8, '#c4553a'), r(92, TG - 14, 14, 6, '#3aa655'), r(93, TG - 16, 3, 3, '#f2b705'), r(98, TG - 17, 3, 3, '#ffffff'), r(102, TG - 15, 3, 3, '#ec6a8c')]}</g>);
  // Bem-te-vi no telhado
  const bf = since('passaro');
  const bx = 176 + (bf < 3 ? bf * 30 : 0);
  const by = 10 - (bf < 3 ? Math.sin((bf / 3) * Math.PI) * 14 : 0);
  out.push(<g key="btv" transform={`translate(${bx} ${by})`}>{[r(0, 0, 4, 3, '#3a2a1e'), r(1, 1, 3, 1, '#ffffff'), r(1, 3, 4, 2, '#f2c200'), r(4, 1, 1, 1, '#3a2a1e')]}</g>);
  return <g>{out}</g>;
}

export const CruzQueimadaScene = makeTownScene({
  traffic: { bikes: true },
  ground: TG,
  focus: 160,
  seed: 307,
  floor: 'dirt',
  blocks: 0,
  Art: CrossArt,
  trees: [{ x: 40, s: 3.6 }, { x: 84, s: 2.6 }, { x: 240, s: 2.8 }, { x: 290, s: 3.4 }],
  props: [
    { key: 'cruz', emoji: '✝️', label: 'A cruz histórica', tip: 'Toque na cruz lá dentro da torre! ✝️', hit: { x: 146, y: 44, w: 28, h: 38 }, lines: ['A cruz histórica de Piacatuba ✝️', 'Conta a tradição que ela resistiu ao fogo!'], sound: 'plim', fx: 'twinkle', at: { x: 160, y: 50 }, cool: 3 },
    { key: 'sino', emoji: '🔔', label: 'O sino da torre', tip: 'Tem um sino lá no alto! 🔔', hit: { x: 150, y: 22, w: 20, h: 16 }, lines: ['Blém! 🔔', 'O sino tocou! 🔔'], sound: 'bell', fx: 'notes', at: { x: 160, y: 22 }, cool: 2 },
    { key: 'velas', emoji: '🕯️', label: 'As velinhas', tip: 'Toque nas velinhas acesas! 🕯️', hit: { x: 136, y: TG - 10, w: 50, h: 10 }, lines: ['Velinhas acesas com carinho 🕯️'], sound: 'pop', fx: 'smoke', at: { x: 160, y: TG - 10 } },
    { key: 'fitas', emoji: '🎀', label: 'As fitas de promessa', tip: 'Toque nas fitas coloridas da grade! 🎀', hit: { x: 108, y: TG - 16, w: 28, h: 16 }, lines: ['Fitas de promessa coloridas 🎀', 'Cada fita é um pedido! 🙏'], sound: 'rustle' },
    { key: 'flores', emoji: '🌼', label: 'O vaso de flores', tip: 'Toque no vaso de flores! 🌼', hit: { x: 90, y: TG - 18, w: 18, h: 18 }, lines: ['Flores para a cruz 🌼'], sound: 'rustle', fx: 'petals' },
    { key: 'passaro', emoji: '🐦', label: 'O bem-te-vi', tip: 'Tem um passarinho no telhado! 🐦', hit: { x: 172, y: 4, w: 14, h: 12 }, lines: ['Bem-te-vi! Bem-te-vi! 🐦'], sound: 'chirp', echo: 'chirp', cool: 3 },
  ],
  linesDay: ['Oi! 👋', 'Que torre branquinha! ⛪', 'Vamos acender uma vela? 🕯️', 'Que lugar calmo! 🌿'],
  linesNight: ['Boa noite! 🌙', 'As velas brilham no escuro ✨'],
  firstTip: 'Toque na cruz, no sino e nas fitas! 👆',
  dragText: '👈 Arraste para ver em volta 👉',
});
