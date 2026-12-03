import type { ReactNode } from 'react';
import { seeded, shade } from '../lib/pixel';
import type { Place } from '../lib/world';
import { MiniText } from './Landmarks';
import type { HouseParts, Part } from './MestreHouses';

/*
 * Pontos focais de Leopoldina e Itamarati de Minas desenhados no mapa (porta em p.x, p.y), no mesmo
 * jeito dos de Cataguases: a silhueta em `body` ganha o contorno escuro; os detalhes finos vão em
 * `extra`, sem contorno. Referências (fotos e folder "Rota Luz de Minas", Energisa):
 * - Catedral de São Sebastião: igreja grande, sede da diocese, com a torre central bem alta;
 * - Casa da Memória: casarão antigo de dois andares, janelas com folhas azuis;
 * - Centro Cultural Mauro de Almeida: o antigo Fórum, prédio clássico com frontão, colunas e escadaria;
 * - Monumento à Princesa Leopoldina: estátua no pedestal, com canteiro de flores;
 * - Praça Félix Martins: a concha acústica com o painel de azulejos azuis ("A Lenda do Feijão Cru",
 *   de Funchal Garcia) e as barraquinhas da feira de artesanato;
 * - Rua das Pedras (Piacatuba): casarões coloridos colados e a rua de pedra com a canaleta de água no meio;
 * - Torre da Cruz Queimada (Piacatuba): torre branca que protege a cruz antiga, com velas e fitas;
 * - Museu Espaço dos Anjos: casinha com as asas de anjo na fachada (com cadeado);
 * - Museu Parque Usina Maurício: o casarão mostarda (sobrado com óculo e a ala com o oval da CFLCL), o
 *   pavilhão das máquinas com o cano enferrujado descendo o morro e o totem de aço com o tucano;
 * - Cachoeira Poeira d'Água: o paredão de granito em domo com os véus de água, a mata em volta, o poço,
 *   a névoa, o arco-íris e o rapel;
 * - Píer da Represa: a passarela até o deck com os guarda-sóis, o pórtico de troncos com a placa, o
 *   lampião e o caiaque (a ilhota e a barragem ficam no chão do mapa, em CityWorld);
 * - Pórtico Zé Felson: o portal-chalé de madeira com a placa "ITAMARATI", o "1962", as bandeiras e os
 *   pilares de tijolo;
 * - Rua Coberta: o chalé com o telhado comprido e, lá dentro, as lojinhas, as mesas e o céu de luzinhas.
 */

const INK = '#1b2b33';
const NIGHT = '#ffd76a';
const R = (x: number, y: number, w: number, h: number, fill: string, opacity?: number) => <rect key={`${x}:${y}:${w}:${h}:${fill}`} x={x} y={y} width={w} height={h} fill={fill} opacity={opacity} />;

/** Janela com moldura, vidro (aceso à noite) e as folhas abertas. */
function Win({ x, y, w = 4, h = 5, glass, frame = '#fbf7ec', shutter }: { x: number; y: number; w?: number; h?: number; glass: string; frame?: string; shutter?: string }) {
  return (
    <g>
      {shutter && R(x - 2, y, 1.5, h, shutter)}
      {shutter && R(x + w + 0.5, y, 1.5, h, shutter)}
      {R(x - 0.5, y - 0.5, w + 1, h + 1, frame)}
      {R(x, y, w, h, glass)}
      {R(x + w / 2 - 0.25, y, 0.5, h, frame)}
      {R(x, y, 1, h, '#ffffff', 0.2)}
    </g>
  );
}

/** Arco pontudo (janela da igreja). */
function Lancet({ x, y, h, glass }: { x: number; y: number; h: number; glass: string }) {
  return (
    <g>
      {R(x, y + 1, 3, h - 1, '#fbf7ec')}
      {R(x + 1, y, 1, 1, '#fbf7ec')}
      {R(x + 0.5, y + 1.5, 2, h - 2, glass)}
    </g>
  );
}

/* ---- Leopoldina ---- */

/** Cipreste (fininho e alto, em forma de chama), como os da Casa da Memória. */
function cypress(cx: number, base: number, h: number, c = '#2f6b3a'): Part[] {
  const rows: Part[] = [];
  for (let k = 0; k < h; k += 2) {
    const rel = k / h;
    const hw = Math.max(0.8, 3.2 * Math.sin(Math.PI * (0.08 + rel * 0.62)));
    rows.push([cx - hw, base - h + k, hw * 2, 2, c]);
  }
  rows.push([cx - 0.6, base - 2, 1.2, 2, '#6b4423']);
  return rows;
}

/** Bandeirinha que tremula (presa no mastro pela esquerda). */
function Flag({ x, y, kind, delay = 0 }: { x: number; y: number; kind: 'brasil' | 'minas'; delay?: number }) {
  return (
    <g className="cw-flag" style={{ animationDelay: `${delay}s` }}>
      {kind === 'brasil' ? (
        <>
          {R(x, y, 6, 4, '#2f9a4a')}
          {R(x + 1.5, y + 1, 3, 2, '#f2c200')}
          {R(x + 2.5, y + 0.5, 1, 3, '#f2c200')}
          {R(x + 2.4, y + 1.4, 1.2, 1.2, '#1f4fa8')}
        </>
      ) : (
        <>
          {R(x, y, 6, 4, '#ffffff')}
          {R(x + 2, y + 1, 2, 2, '#d64545')}
          {R(x + 2.5, y + 0.5, 1, 1, '#d64545')}
        </>
      )}
    </g>
  );
}

/**
 * Catedral de São Sebastião: pedra cor de areia, a torre bem alta na frente (sino, relógio e o
 * vitral em forma de cruz) com a agulha escura, a nave de telhado vermelho e a cúpula atrás.
 */
function catedral(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const stone = '#cdbb94';
  const stoneD = '#b09c72';
  const stoneL = '#e2d5b2';
  const roof = '#a4513a';
  const spire = '#6f6358';
  const dome = '#b0583c';
  const g = night ? NIGHT : '#4f6878';
  const body: Part[] = [
    // Cúpula atrás, no cruzeiro (tambor, meia-laranja e a lanterninha)
    [x + 9, y - 34, 14, 8, stone],
    ...Array.from({ length: 6 }, (_, i) => {
      const hw = Math.round(Math.sqrt(36 - i * i) * 1.1);
      return [x + 16 - hw, y - 35 - i, hw * 2, 1, dome] as Part;
    }),
    [x + 15, y - 44, 2, 3, stoneL],
    // Torrinha redonda do lado esquerdo
    [x - 24, y - 30, 5, 8, stone],
    [x - 23, y - 32, 3, 2, roof],
    // Nave com o telhado vermelho
    [x - 24, y - 22, 48, 22, stone],
    ...Array.from({ length: 6 }, (_, i) => [x - 25 + i * 2, y - 23 - i, 50 - i * 4, 1, roof] as Part),
    // Torre da frente e a agulha escura bem alta
    [x - 8, y - 50, 16, 50, stone],
    [x - 9, y - 52, 18, 2, stoneL],
    [x - 9, y - 56, 2, 4, stoneL],
    [x + 7, y - 56, 2, 4, stoneL],
    ...[6, 5.5, 5, 4.5, 4, 3.5, 3, 2.5, 2, 1.5, 1].map((hw, i) => [x - hw, y - 54 - i * 1.8, hw * 2, 1.8, spire] as Part),
    [x - 0.5, y - 78, 1, 4, '#f2b705'],
  ];
  const courses: ReactNode[] = [];
  for (let k = 1; k < 6; k++) courses.push(R(x - 24, y - 22 + k * 4, 48, 0.4, stoneD));
  for (let k = 1; k < 12; k++) courses.push(R(x - 8, y - 50 + k * 4, 16, 0.4, stoneD));
  return {
    body,
    details: [[x - 3.5, y - 10, 7, 10, night ? '#a8742e' : '#5c3a1c']],
    sign: [x + 12, y - 52],
    under: (
      <g>
        {courses}
        {R(x - 24, y - 3, 48, 3, stoneD)}
        {/* Contrafortes da nave */}
        {[x - 17, x + 12].map((bx) => R(bx, y - 22, 1.5, 22, stoneL))}
        {/* Janelinhas do tambor da cúpula */}
        {[x + 11, x + 15, x + 19].map((wx) => R(wx, y - 32, 1.4, 3, g))}
        {/* Gomos da cúpula */}
        {R(x + 15.6, y - 40, 0.8, 6, shade(dome, 0.25))}
        {R(x + 11, y - 36, 0.8, 2, shade(dome, 0.25))}
        {R(x + 20, y - 36, 0.8, 2, shade(dome, 0.25))}
      </g>
    ),
    extra: (
      <g>
        {Array.from({ length: 6 }, (_, i) => R(x - 25 + i * 2, y - 23 - i, 50 - i * 4, 0.5, shade(roof, i % 2 ? -0.2 : 0.15)))}
        {[x - 21, x - 14, x + 7, x + 16].map((wx) => (
          <Lancet key={wx} x={wx} y={y - 19} h={11} glass={g} />
        ))}
        {/* Torre: quinas claras, cornijas, sino, relógio e o vitral em cruz */}
        {R(x - 8, y - 50, 1.2, 50, stoneL)}
        {R(x + 6.8, y - 50, 1.2, 50, stoneL)}
        {R(x - 8, y - 41, 16, 1, stoneL)}
        {R(x - 8, y - 32, 16, 1, stoneL)}
        {R(x - 5, y - 49, 3.5, 7, '#2a3a44')}
        {R(x + 1.5, y - 49, 3.5, 7, '#2a3a44')}
        {R(x - 4.5, y - 50, 2.5, 1, '#2a3a44')}
        {R(x + 2, y - 50, 2.5, 1, '#2a3a44')}
        <rect className="w-bell" x={x - 4.2} y={y - 47} width={2} height={2.4} fill="#f2b705" />
        <rect className="w-bell" x={x + 2.2} y={y - 47} width={2} height={2.4} fill="#f2b705" style={{ animationDelay: '-0.4s' }} />
        <circle cx={x} cy={y - 36.5} r={3} fill={stoneL} />
        <circle cx={x} cy={y - 36.5} r={2.3} fill="#ffffff" />
        {R(x - 0.3, y - 38.5, 0.6, 2, INK)}
        {R(x, y - 36.8, 1.6, 0.6, INK)}
        {/* Frontãozinho e o vitral em forma de cruz */}
        {[0, 1, 2].map((i) => R(x - 5 + i * 1.6, y - 29.5 - i, 10 - i * 3.2, 1, stoneL))}
        {R(x - 4, y - 27, 8, 13, night ? NIGHT : '#3e5566')}
        {R(x - 0.8, y - 26, 1.6, 11, '#fbf7ec')}
        {R(x - 3.2, y - 23, 6.4, 1.6, '#fbf7ec')}
        {R(x - 4, y - 27, 8, 0.6, stoneL)}
        {/* Arco da porta */}
        {R(x - 4.5, y - 11, 9, 1, stoneL)}
        {R(x - 0.3, y - 10, 0.6, 10, '#4a2c17')}
        {/* Brilho na agulha */}
        {[6, 5.5, 5, 4.5, 4, 3.5, 3, 2.5, 2].map((hw, i) => R(x - hw, y - 54 - i * 1.8, Math.max(0.6, hw * 0.45), 1.8, '#8a7d70'))}
        {R(x - 2, y - 76.5, 4, 1, '#f2b705')}
        {/* Escadaria */}
        {R(x - 9, y, 18, 1, '#cfc6b0')}
        {R(x - 11, y + 1, 22, 1, '#bdb49a')}
        {night && <circle className="cw-glow" cx={x} cy={y - 21} r={9} fill="#ffd76a" opacity={0.22} />}
      </g>
    ),
  };
}

/**
 * Casa da Memória: casarão de tijolinho com o pórtico de quatro colunas brancas, a sacada, as
 * janelas de veneziana branca, a chaminé, as faixas (lilás e laranja) e os ciprestes dos lados.
 */
function casarao(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const brick = '#c8673f';
  const brickD = '#a24f2f';
  const roof = '#8f3f2c';
  const white = '#fbf7ec';
  const x0 = x - 22;
  const body: Part[] = [
    ...cypress(x - 27, y, 30),
    ...cypress(x + 27, y, 28),
    [x - 16, y - 38, 3, 8, brickD],
    [x0, y - 26, 44, 26, brick],
    ...Array.from({ length: 6 }, (_, i) => [x0 - 2 + i * 3, y - 27 - i, 48 - i * 6, 1, roof] as Part),
    [x - 12, y - 27, 24, 2, white],
    ...[x - 11, x - 5, x + 3, x + 9].map((cx) => [cx, y - 25, 2, 25, white] as Part),
  ];
  const bricks: ReactNode[] = [];
  for (let r = 0; r < 8; r++) for (let c = 0; c < 9; c++) bricks.push(R(x0 + 1 + c * 5 + (r % 2) * 2.5, y - 24 + r * 3, 1.4, 0.6, brickD));
  /** Janela de veneziana branca (à noite, a luz escapa pelas frestas). */
  const shutter = (wx: number, wy: number, w = 5, h = 7) => (
    <g key={`${wx}:${wy}`}>
      {R(wx - 0.5, wy - 0.5, w + 1, h + 1, white)}
      {R(wx, wy, w, h, '#efeadf')}
      {Array.from({ length: Math.floor(h / 1.5) }, (_, k) => R(wx, wy + 0.8 + k * 1.5, w, 0.5, night ? NIGHT : '#c9c2b2'))}
      {R(wx + w / 2 - 0.25, wy, 0.5, h, white)}
    </g>
  );
  return {
    body,
    details: [[x - 3, y - 11, 6, 11, '#5c3a1c']],
    sign: [x - 5, y - 46],
    under: (
      <g>
        {bricks}
        {R(x0, y - 3, 44, 3, brickD)}
        {R(x - 12, y - 25, 24, 25, shade(brick, -0.12))}
      </g>
    ),
    extra: (
      <g>
        {Array.from({ length: 6 }, (_, i) => R(x0 - 2 + i * 3, y - 27 - i, 48 - i * 6, 0.5, shade(roof, i % 2 ? -0.2 : 0.15)))}
        {R(x - 16.5, y - 39, 4, 1, '#6b3a28')}
        {/* Janelas dos lados (dois andares) */}
        {shutter(x0 + 3, y - 23)}
        {shutter(x0 + 36, y - 23)}
        {shutter(x0 + 3, y - 11)}
        {shutter(x0 + 36, y - 11)}
        {/* Dentro do pórtico: a porta da sacada, a grade branca e as janelas de baixo */}
        {R(x - 2.5, y - 24, 5, 9, night ? NIGHT : '#3d5560')}
        {R(x - 0.25, y - 24, 0.5, 9, white)}
        {R(x - 11, y - 14.5, 22, 1, white)}
        {Array.from({ length: 11 }, (_, i) => R(x - 10.5 + i * 2, y - 14, 0.6, 2.5, white))}
        {R(x - 11, y - 12, 22, 0.8, white)}
        {shutter(x - 8.6, y - 10, 3, 6)}
        {shutter(x + 5.4, y - 10, 3, 6)}
        {R(x - 3.5, y - 12, 7, 1, white)}
        {/* As faixas da Casa da Memória, balançando entre as colunas */}
        <g className="cw-banner">
          {R(x - 8.6, y - 24.5, 3, 10, '#d7b3d9')}
          {[0, 2, 4, 6].map((d) => R(x - 7.6, y - 23 + d, 1, 1, '#6a3a7a'))}
        </g>
        <g className="cw-banner" style={{ animationDelay: '-1.2s' }}>
          {R(x + 5.4, y - 24.5, 3, 10, '#ef6a3a')}
          {[0, 2, 4, 6].map((d) => R(x + 6.4, y - 23 + d, 1, 1, '#fff1e0'))}
        </g>
        {/* Degraus brancos e o caminho de pedra */}
        {R(x - 8, y, 16, 1, '#e9e4d6')}
        {R(x - 5, y + 1, 10, 1, '#cfc6b0')}
        {night && <circle className="cw-glow" cx={x} cy={y - 14} r={12} fill="#ffd76a" opacity={0.2} />}
      </g>
    ),
  };
}

/**
 * Centro Cultural Mauro de Almeida (o antigo Fórum): sobrado eclético cor-de-rosa com pilastras e
 * cornijas brancas, janelas e portas vermelhas, platibanda com balaústres e o frontão no meio.
 * À noite a fachada ganha as luzes coloridas que vão trocando de cor.
 */
function forum(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const pink = '#eba59c';
  const pinkD = '#cf8a80';
  const white = '#fbf7ec';
  const red = '#8a2f2a';
  const g = night ? NIGHT : '#4a5d6a';
  const x0 = x - 22;
  const body: Part[] = [
    [x0, y - 26, 44, 26, pink],
    [x0 - 1, y - 28, 46, 2, white],
    [x0 - 1, y - 32, 46, 1, white],
    [x - 7, y - 36, 14, 4, white],
    [x - 4, y - 38, 8, 2, white],
  ];
  const pil = [x0, x0 + 10, x - 7, x + 5.5, x0 + 32.5, x0 + 42.5];
  return {
    body,
    details: [[x - 3, y - 11, 6, 11, red]],
    sign: [x - 5, y - 50],
    under: (
      <g>
        {R(x - 7, y - 26, 14, 26, shade(pink, 0.08))}
        {R(x0, y - 4, 44, 4, pinkD)}
        {R(x0, y - 14, 44, 1, white)}
        {pil.map((px) => R(px, y - 26, 1.5, 26, white))}
      </g>
    ),
    extra: (
      <g>
        {/* Balaústres da platibanda */}
        {Array.from({ length: 15 }, (_, i) => R(x0 + 0.5 + i * 3, y - 31, 0.8, 3, white))}
        {/* Frontão do meio com a balancinha da justiça */}
        {R(x - 2, y - 35, 4, 0.5, '#c9a227')}
        {R(x - 0.25, y - 36, 0.5, 2, '#c9a227')}
        {/* Janelas de cima em arco e portas de baixo, vermelhas */}
        {[x0 + 3, x0 + 14, x - 2, x + 9, x0 + 35].map((wx) => (
          <g key={wx}>
            {R(wx - 0.5, y - 24, 5, 8, red)}
            {R(wx + 0.5, y - 23, 3, 6, g)}
            {R(wx + 1.75, y - 23, 0.5, 6, red)}
          </g>
        ))}
        {[x0 + 3, x0 + 14, x + 9, x0 + 35].map((wx) => (
          <g key={wx}>
            {R(wx - 0.5, y - 12, 5, 9, red)}
            {R(wx, y - 12, 4, 2, g)}
            {R(wx + 1.75, y - 10, 0.5, 7, '#6a2420')}
          </g>
        ))}
        {R(x - 3.5, y - 13, 7, 2, g)}
        {/* Escadaria */}
        {R(x - 8, y, 16, 1, '#d9d2bf')}
        {R(x - 10, y + 1, 20, 1, '#c4bca6')}
        {/* Luzes coloridas da fachada à noite */}
        {night && pil.map((px, i) => <rect key={`up${px}`} className="cw-uplight" x={px - 2} y={y - 26} width={6} height={26} fill="#a05ad8" opacity={0.35} style={{ animationDelay: `${-i * 1}s` }} />)}
      </g>
    ),
  };
}

/** Monumento à Princesa Leopoldina: a estátua de bronze de vestido rodado, o pedestal de mármore com as duas placas e as bandeiras. */
function monumento(p: Place): HouseParts {
  const { x, y } = p;
  const bronze = '#8a6a3e';
  const bronzeL = '#b08a52';
  const marble = '#f1ede2';
  const body: Part[] = [
    [x - 8, y - 3, 16, 3, '#cfc8b5'],
    [x - 6, y - 5, 12, 2, '#e2dccb'],
    [x - 5, y - 15, 10, 10, marble],
    [x - 6, y - 16.5, 12, 1.5, '#e2dccb'],
    // Vestido rodado (sino), corpinho e a cabeça com o coque
    ...[9, 8, 7.4, 6.6, 6, 5].map((w, i) => [x - w / 2, y - 18 - i * 1.5, w, 1.5, bronze] as Part),
    [x - 1.5, y - 28, 3, 3, bronze],
    [x - 1.2, y - 31, 2.4, 3, bronze],
    [x - 0.8, y - 32.5, 1.6, 1.5, bronze],
  ];
  return {
    body,
    details: [],
    sign: [x - 5, y - 46],
    under: (
      <g>
        {R(x - 4, y - 13, 3.5, 5, '#3a3a3a')}
        {R(x + 0.5, y - 13, 3.5, 5, '#3a3a3a')}
        {R(x - 3.5, y - 12, 2.5, 0.5, '#9a9a9a')}
        {R(x + 1, y - 12, 2.5, 0.5, '#9a9a9a')}
      </g>
    ),
    extra: (
      <g>
        {R(x - 3.5, y - 26, 1, 8, bronzeL)}
        {R(x - 0.8, y - 30, 0.8, 2, bronzeL)}
        {/* Mastros com as bandeiras do Brasil e de Minas */}
        {[x + 10, x + 14].map((mx) => R(mx, y - 30, 0.8, 30, '#c9ced2'))}
        <Flag x={x + 10.8} y={y - 30} kind="brasil" />
        <Flag x={x + 14.8} y={y - 27} kind="minas" delay={-0.5} />
        {/* Canteiro de flores em volta */}
        {[-12, -10, -8, 6, 8].map((d, i) => (
          <g key={d}>
            {R(x + d, y - 2, 1, 2, '#3a8a35')}
            {R(x + d - 0.5, y - 3, 2, 1, ['#ec6a8c', '#f2b705', '#b77fd8'][i % 3])}
          </g>
        ))}
      </g>
    ),
  };
}

function concha(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const white = '#f7f4ea';
  // Concha: arco em degraus (quarto de esfera) sobre o palco
  const shell: Part[] = [];
  for (let i = 0; i < 8; i++) {
    const hw = Math.round(Math.sqrt(64 - i * i) * 1.7);
    shell.push([x - hw, y - 8 - i * 1.5, hw * 2, 1.5, white]);
  }
  return {
    body: [[x - 15, y - 8, 30, 8, '#d9d2bf'], ...shell],
    details: [],
    sign: [x - 5, y - 30],
    under: (
      <g>
        {/* Fundo escuro da concha e os gomos */}
        {Array.from({ length: 6 }, (_, i) => {
          const hw = Math.round(Math.sqrt(36 - i * i) * 1.8);
          return R(x - hw, y - 8 - i * 1.4, hw * 2, 1.4, night ? '#5a4a6a' : '#e2dccb');
        })}
        {[-8, -4, 0, 4, 8].map((d) => R(x + d - 0.25, y - 17 + Math.abs(d) * 0.5, 0.5, 9 - Math.abs(d) * 0.5, '#cfc6b0'))}
        {/* Painel de azulejos azuis na frente do palco */}
        {R(x - 14, y - 6, 28, 5, '#2f5fb3')}
        {Array.from({ length: 14 }, (_, i) => R(x - 14 + i * 2, y - 6 + (i % 2) * 2, 1, 1, '#e8f0ff'))}
        {R(x - 9, y - 4, 4, 2, '#8db6e8')}
        {R(x + 4, y - 5, 5, 2, '#8db6e8')}
      </g>
    ),
    extra: (
      <g>
        {night && <ellipse className="cw-glow" cx={x} cy={y - 10} rx={10} ry={5} fill="#ffe9a8" opacity={0.25} />}
        {/* Barraquinhas da feirinha de artesanato dos lados */}
        {[
          [x - 31, '#d64545'],
          [x + 21, '#12a3a0'],
        ].map(([bx, c]) => (
          <g key={bx as number}>
            {R((bx as number) - 0.5, y - 10, 11, 1, INK)}
            {Array.from({ length: 5 }, (_, i) => R((bx as number) + i * 2, y - 10, 1, 2, i % 2 ? '#ffffff' : (c as string)))}
            {R(bx as number, y - 8, 0.8, 8, '#8a5a2b')}
            {R((bx as number) + 9.2, y - 8, 0.8, 8, '#8a5a2b')}
            {R(bx as number, y - 4, 10, 1, '#c58b4a')}
            {R((bx as number) + 1, y - 5, 2, 1, '#f2b705')}
            {R((bx as number) + 4, y - 5, 2, 1, '#ec6a8c')}
            {R((bx as number) + 7, y - 5, 2, 1, '#3aa655')}
          </g>
        ))}
        {/* O busto na coluna de azulejos azuis */}
        {R(x + 16, y - 9, 3, 9, '#2f5fb3')}
        {[0, 2, 4, 6].map((d) => R(x + 16.5 + (d % 4 ? 1 : 0), y - 8 + d, 1, 1, '#e8f0ff'))}
        {R(x + 15.5, y - 10, 4, 1, '#e2dccb')}
        {R(x + 16, y - 12, 3, 2, '#7f7a70')}
        {R(x + 16.6, y - 14, 1.8, 2, '#7f7a70')}
      </g>
    ),
  };
}

/** Museu Espaço dos Anjos: a casinha branca de portas e janelas azuis, o lambrequim recortado, o óculo e a árvore podada na frente. */
function anjos(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const wall = '#f7f5ee';
  const blue = '#1f4fa8';
  const body: Part[] = [[x - 16, y - 20, 32, 20, wall], ...Array.from({ length: 8 }, (_, i) => [x - 17 + i * 2, y - 21 - i, 34 - i * 4, 1, wall] as Part)];
  return {
    body,
    details: [[x - 3, y - 12, 6, 12, blue]],
    sign: [x - 5, y - 40],
    under: (
      <g>
        {R(x - 16, y - 2, 32, 2, blue)}
        {R(x - 16, y - 20, 1.2, 20, blue)}
        {R(x + 14.8, y - 20, 1.2, 20, blue)}
      </g>
    ),
    extra: (
      <g>
        {/* Beiral do telhado e o lambrequim recortado */}
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i}>
            {R(x - 18 + i * 2, y - 21 - i, 1.5, 1, '#b5523b')}
            {R(x + 16.5 - i * 2, y - 21 - i, 1.5, 1, '#b5523b')}
          </g>
        ))}
        {Array.from({ length: 11 }, (_, i) => <circle key={`s${i}`} cx={x - 15 + i * 3} cy={y - 20} r={0.9} fill="#ffffff" stroke="#d9d2bf" strokeWidth={0.3} />)}
        {/* Óculo no oitão */}
        <circle cx={x} cy={y - 24} r={1.8} fill={blue} />
        <circle cx={x} cy={y - 24} r={0.9} fill={night ? NIGHT : '#e8f0ff'} />
        {/* Janelas azuis */}
        {[x - 12, x + 8].map((wx) => (
          <Win key={wx} x={wx} y={y - 14} glass={night ? NIGHT : '#e8eef5'} frame={blue} />
        ))}
        {R(x - 2.5, y - 13, 5, 1, '#fbf7ec')}
        {/* A árvore podada que abraça a fachada */}
        {R(x - 15, y - 18, 1.2, 18, '#6b4423')}
        <g className="cw-tree" style={{ animationDuration: '4.2s' }}>
          {[
            [x - 18, y - 21, 12, 4],
            [x - 8, y - 22, 10, 3],
            [x + 2, y - 21, 12, 3],
            [x + 12, y - 20, 6, 3],
          ].map(([a, bb, w, h]) => (
            <g key={a}>
              {R(a - 0.5, bb - 0.5, w + 1, h + 1, '#24552e')}
              {R(a, bb, w, h, '#3a8a35')}
              {R(a + 1, bb, w - 3, 1, '#5aa84a')}
            </g>
          ))}
        </g>
      </g>
    ),
  };
}

function ruaPedras(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const g = night ? NIGHT : '#3d5560';
  // Casarões caiados de Piacatuba: parede branca, barrado colorido e janelas e portas pintadas.
  const houses = [
    { x0: x - 26, w: 15, wall: '#f7f4ea', barra: '#e0b84a', roof: '#b5523b', door: '#2f5fb3' },
    { x0: x - 11, w: 22, wall: '#f4efe0', barra: '#2f7f8a', roof: '#a84a32', door: '#2f7f8a' },
    { x0: x + 11, w: 15, wall: '#f7f4ea', barra: '#c4553a', roof: '#b5523b', door: '#3a6b3a' },
  ];
  const body: Part[] = houses.flatMap((h, j) => [[h.x0, y - (j === 1 ? 22 : 17), h.w, j === 1 ? 22 : 17, h.wall] as Part, ...Array.from({ length: 4 }, (_, i) => [h.x0 - 1 + i, y - (j === 1 ? 23 : 18) - i, h.w + 2 - 2 * i, 1, h.roof] as Part)]);
  return {
    body,
    details: [],
    sign: [x - 5, y - 38],
    under: (
      <g>
        {houses.map((h, j) => (
          <g key={j}>
            {R(h.x0, y - 3, h.w, 3, h.barra)}
            {R(h.x0, y - (j === 1 ? 22 : 17), 1, j === 1 ? 19 : 14, h.door)}
            {R(h.x0 + h.w - 1, y - (j === 1 ? 22 : 17), 1, j === 1 ? 19 : 14, h.door)}
          </g>
        ))}
      </g>
    ),
    extra: (
      <g>
        {houses.map((h, j) => {
          const mid = h.x0 + h.w / 2;
          return (
            <g key={j}>
              {j === 1 ? (
                <>
                  <Win x={h.x0 + 3} y={y - 19} glass={g} frame={h.door} />
                  <Win x={h.x0 + h.w - 7} y={y - 19} glass={g} frame={h.door} />
                  <Win x={h.x0 + 3} y={y - 10} glass={g} frame={h.door} />
                  <Win x={h.x0 + h.w - 7} y={y - 10} glass={g} frame={h.door} />
                  {R(mid - 2, y - 9, 4, 9, h.door)}
                </>
              ) : (
                <>
                  <Win x={h.x0 + 2} y={y - 13} w={3} h={5} glass={g} frame={h.door} />
                  {R(h.x0 + h.w - 6, y - 10, 4, 10, h.door)}
                </>
              )}
            </g>
          );
        })}
        {/* Lampião colonial na parede do casarão do meio */}
        {R(x + 8, y - 16, 2, 0.6, INK)}
        <rect className={night ? 'cw-glow' : undefined} x={x + 9} y={y - 16} width={1.6} height={2} fill={night ? '#fff2b0' : '#dfe8e6'} />
        {/* Rua de pedra na frente, com a canaleta de água descendo pelo meio */}
        {Array.from({ length: 18 }, (_, i) => R(x - 26 + (i % 9) * 6 + (i > 8 ? 3 : 0), y + 1 + (i > 8 ? 2 : 0), 4, 1.6, i % 3 ? '#b9b2a0' : '#d8d2c2'))}
        <rect className="river-shine" x={x - 26} y={y + 2} width={52} height={0.8} fill="#7fd8d4" />
      </g>
    ),
  };
}

/** Torre da Cruz Queimada: torre branca de três andares com frisos azuis, relógio, sino e a agulha azul; a cruz antiga no arco de baixo. */
function torreCruz(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const white = '#f6f4ec';
  const blue = '#1d3f86';
  const body: Part[] = [
    [x - 9, y - 26, 18, 26, white],
    [x - 10, y - 28, 20, 2, white],
    [x - 7, y - 40, 14, 12, white],
    [x - 8, y - 42, 16, 2, white],
    [x - 5, y - 51, 10, 9, white],
    [x - 6, y - 53, 12, 2, white],
    ...[4.5, 3.5, 2.5, 1.5].map((hw, i) => [x - hw, y - 55 - i * 2, hw * 2, 2, blue] as Part),
  ];
  return {
    body,
    details: [[x - 4.5, y - 20, 9, 20, night ? '#5a3a1e' : '#2e2620']],
    sign: [x - 5, y - 70],
    under: (
      <g>
        {/* Quinas e frisos azuis de cada andar */}
        {[
          [x - 9, y - 26, 26],
          [x + 7.5, y - 26, 26],
          [x - 7, y - 40, 12],
          [x + 5.5, y - 40, 12],
          [x - 5, y - 51, 9],
          [x + 3.5, y - 51, 9],
        ].map(([px, py, h]) => R(px, py, 1.5, h, blue))}
        {R(x - 10, y - 28, 20, 0.8, blue)}
        {R(x - 8, y - 42, 16, 0.8, blue)}
        {R(x - 6, y - 53, 12, 0.8, blue)}
        {R(x - 9, y - 3, 18, 3, '#d9d2bf')}
      </g>
    ),
    extra: (
      <g>
        {/* Arco azul da porta e a cruz escurecida lá dentro */}
        {R(x - 5.5, y - 21, 11, 1, blue)}
        {R(x - 4.5, y - 22, 9, 1, blue)}
        {R(x - 1, y - 18, 2, 14, '#5a3a24')}
        {R(x - 3.5, y - 15, 7, 2, '#5a3a24')}
        {R(x - 0.5, y - 18, 0.5, 14, '#8a5a3a')}
        {/* Relógio e a janela do sino */}
        <circle cx={x} cy={y - 34} r={2.8} fill={blue} />
        <circle cx={x} cy={y - 34} r={2.1} fill="#ffffff" />
        {R(x - 0.3, y - 35.8, 0.6, 1.8, INK)}
        {R(x, y - 34.3, 1.4, 0.6, INK)}
        {R(x - 2, y - 49, 4, 5, '#2a3a44')}
        {R(x - 1.5, y - 50, 3, 1, '#2a3a44')}
        <rect className="w-bell" x={x - 1} y={y - 48} width={2} height={2.2} fill="#f2b705" />
        {R(x - 0.5, y - 66, 1, 4, '#f2b705')}
        {R(x - 1.5, y - 65, 3, 1, '#f2b705')}
        {/* Azulejos azuis e brancos nas muretas dos lados */}
        {[x - 16, x + 11].map((bx) => (
          <g key={bx}>
            {R(bx - 0.5, y - 5.5, 6, 5.5, INK)}
            {R(bx, y - 5, 5, 5, '#ffffff')}
            {[0, 2, 4].map((d) => R(bx + (d % 4 ? 0 : 2) + (d === 4 ? 2 : 0), y - 5 + d, 1, 1, '#2f5fb3'))}
            {R(bx + 1, y - 4, 1, 1, '#2f5fb3')}
            {R(bx + 3, y - 2, 1, 1, '#2f5fb3')}
          </g>
        ))}
        {/* Velinhas acesas e fitas de promessa */}
        {[x - 3.5, x - 1.5, x + 1.5, x + 3.5].map((cx, i) => (
          <g key={cx}>
            {R(cx - 0.4, y - 3, 0.8, 2, '#fdf6e3')}
            <rect className="w-light" x={cx - 0.4} y={y - 4} width={0.8} height={1} fill="#ffb03a" style={{ animationDelay: `${-i * 0.3}s` }} />
          </g>
        ))}
        {['#d64545', '#2f5fb3', '#f2b705', '#3aa655', '#ffffff'].map((c, i) => (
          <rect key={c} className="cw-banner" x={x - 7 + i * 3} y={y - 25} width={1} height={3 + (i % 2)} fill={c} style={{ animationDelay: `${-i * 0.4}s` }} />
        ))}
        {night && <ellipse className="cw-glow" cx={x} cy={y - 8} rx={8} ry={4} fill="#ffb03a" opacity={0.18} />}
      </g>
    ),
  };
}

/* ---- Itamarati de Minas ---- */

/** Peças retas soltas (sem o contorno do Block), na ordem em que vêm. */
const rects = (parts: Part[], k: string) => parts.map(([px, py, pw, ph, f], i) => <rect key={`${k}${i}`} x={px} y={py} width={pw} height={ph} fill={f} />);

/** Frontão em degraus (triângulo de pixel): base em `base`, meia-largura `hw` embaixo e `h` linhas de altura. */
function gable(cx: number, base: number, hw: number, h: number, fill: string, stripe?: string): Part[] {
  const out: Part[] = [];
  for (let i = 0; i < h; i++) {
    const w = Math.round(hw * (1 - i / h) * 2) / 2;
    if (w > 0) out.push([cx - w, base - 1 - i, w * 2, 1, stripe && i % 2 ? stripe : fill]);
  }
  return out;
}

/** Tábuas em pé de um frontão de madeira (as frestas, linha a linha, só dentro do triângulo). */
function gableBoards(cx: number, base: number, hw: number, h: number, step: number, fill: string, k: string) {
  const out: ReactNode[] = [];
  for (let i = 0; i < h; i++) {
    const w = hw * (1 - i / h) - 0.6;
    for (let d = step / 2; d < w; d += step) {
      out.push(<rect key={`${k}${i}:${d}`} x={cx - d - 0.25} y={base - 1 - i} width={0.5} height={1} fill={fill} />);
      out.push(<rect key={`${k}${i}:-${d}`} x={cx + d - 0.25} y={base - 1 - i} width={0.5} height={1} fill={fill} />);
    }
  }
  return out;
}

/** Janela em arco dos prédios antigos: caixilho branco, vidro (aceso à noite) e a cruz do caixilho. */
function ArchWin({ x, y, w, h, glass, frame = '#f7f2e6' }: { x: number; y: number; w: number; h: number; glass: string; frame?: string }) {
  return (
    <g>
      {R(x - 0.5, y, w + 1, h + 0.5, INK)}
      {R(x, y - 0.5, w, 0.5, INK)}
      {R(x + 0.5, y - 1, w - 1, 0.5, INK)}
      {R(x, y, w, h, frame)}
      {R(x + 0.5, y - 0.5, w - 1, 0.5, frame)}
      {R(x + 0.5, y + 0.5, w - 1, h - 1, glass)}
      {R(x + 1, y, w - 2, 0.5, glass)}
      {R(x + w / 2 - 0.25, y + 0.5, 0.5, h - 1, frame)}
      {R(x + 0.5, y + Math.round(h * 0.4), w - 1, 0.5, frame)}
      {R(x + 0.5, y + 0.5, 0.6, h - 1, '#ffffff', 0.25)}
    </g>
  );
}

/** Tucano pequenininho (bico laranja, papo branco), pousado e olhando para a direita. */
function miniToucan(x: number, y: number) {
  return (
    <g>
      {R(x - 1.4, y - 2.5, 1.2, 2, '#121a1f')}
      {R(x - 0.4, y - 4.2, 2.4, 3.6, '#121a1f')}
      {R(x + 1.2, y - 3.6, 0.9, 1.8, '#f7f2e6')}
      {R(x + 1.6, y - 4.6, 2.8, 1, '#f28a1e')}
      {R(x + 1.6, y - 3.8, 2, 0.5, '#f2c230')}
      {R(x + 4.1, y - 4.6, 0.5, 1, INK)}
      {R(x + 0.9, y - 4.2, 0.6, 0.6, '#4fb0e0')}
    </g>
  );
}

/** Copa redonda em pixel (linhas de 1): o contorno escuro por fora e o brilho em cima. */
function blob(out: ReactNode[], key: string, cx: number, cy: number, r: number, fill: string) {
  const n = Math.ceil(r);
  for (let j = -n; j < n; j++) {
    const m = j + 0.5;
    const hw = Math.round(Math.sqrt(Math.max(0, r * r - m * m)) * 2) / 2;
    if (hw > 0) out.push(<rect key={`${key}:${j}`} x={cx - hw} y={cy + j} width={hw * 2} height={1} fill={fill} />);
  }
}

const LEAF_DAY = ['#1f6b3f', '#2a7f45', '#3a9a4a', '#4caf5a'];
const LEAF_NIGHT = ['#0f3424', '#143d2a', '#184a31', '#1d5536'];

/** Um tufo de mata atlântica: copas de vários verdes (as de cima mais claras); `flower` salpica florzinhas. */
function clump(out: ReactNode[], key: string, seed: number, cx: number, cy: number, w: number, h: number, n: number, night: boolean, flower = '') {
  const rand = seeded(seed);
  const greens = night ? LEAF_NIGHT : LEAF_DAY;
  const leaves = Array.from({ length: n }, () => {
    const a = rand() * Math.PI * 2;
    const d = Math.sqrt(rand());
    return { x: Math.round((cx + Math.cos(a) * d * w) * 2) / 2, y: Math.round(cy + Math.sin(a) * d * h), r: 2.2 + rand() * 1.6, k: Math.max(0, Math.min(3, Math.round(1.4 - Math.sin(a) * d * 1.4 + rand() * 0.6))) };
  }).sort((a, b) => a.y - b.y);
  leaves.forEach((l, i) => {
    const c = greens[l.k];
    blob(out, `${key}o${i}`, l.x, l.y, l.r + 0.6, shade(c, -0.35));
    blob(out, `${key}f${i}`, l.x, l.y, l.r, c);
    if (!night && l.k >= 2) blob(out, `${key}h${i}`, l.x - 0.5, l.y - 1, l.r * 0.45, shade(c, 0.16));
    if (flower && i % 2 === 0) {
      const fc = night ? shade(flower, -0.45) : flower;
      for (let j = 0; j < 5; j++) out.push(<rect key={`${key}p${i}:${j}`} x={l.x - l.r * 0.6 + ((j * 7) % 5) * l.r * 0.3} y={l.y - l.r * 0.5 + ((j * 3) % 4) * 0.8} width={0.8} height={0.8} fill={fc} />);
    }
  });
}

/**
 * Museu Parque Usina Maurício: o casarão mostarda de cimalhas brancas (o sobrado com o óculo e a ala com
 * o oval da CFLCL no frontão e a turbina laranja na porta), o pavilhão das máquinas com o volante e o cano
 * enferrujado que desce o morro, o totem de aço com o tucano e o poste.
 */
function usina(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const ochre = '#d9a650';
  const ochreD = '#b8863c';
  const trim = '#f7f2e6';
  const roof = '#a9523a';
  const rust = '#7c5a46';
  const gl = night ? NIGHT : '#55788a';
  const pipe = Array.from({ length: 11 }, (_, i) => [x - 41.5 - i * 0.9, y - 17 - i * 2.6] as const);
  const body: Part[] = [
    // O cano (tubulação forçada) desce o morro e entra no pavilhão das máquinas
    ...pipe.map(([px, py]) => [px, py, 3, 3.6, rust] as Part),
    [x - 44.5, y - 14, 13, 1.5, roof],
    [x - 43, y - 15.5, 10, 1.5, roof],
    [x - 44, y - 12.5, 1.2, 10, '#6b4a2e'],
    [x - 33.2, y - 12.5, 1.2, 10, '#6b4a2e'],
    [x - 44.5, y - 2.5, 13, 2.5, '#b9b2a0'],
    // A ala do museu, com o frontão largo
    [x - 16, y - 18, 32, 18, ochre],
    ...gable(x, y - 18, 18.5, 8, roof),
    // O totem de aço corten
    [x + 20, y - 25, 3, 25, '#a4512a'],
    // O sobrado (fica na frente da ala)
    [x - 31, y - 27, 15, 27, ochre],
    ...gable(x - 23.5, y - 27, 9.5, 7, roof),
  ];
  return {
    body,
    details: [[x - 2.5, y - 12, 5, 12, '#4a2f22']],
    sign: [x - 5, y - 38],
    under: (
      <g>
        {/* Frontões: a cimalha branca e o tímpano mostarda */}
        {rects([...gable(x - 23.5, y - 27, 8, 6, trim), ...gable(x - 23.5, y - 27, 6.5, 5, ochre), ...gable(x, y - 18, 16, 7, trim), ...gable(x, y - 18, 14.5, 6, ochre)], 'tp')}
        {R(x - 32, y - 27.5, 17, 1, trim)}
        {R(x - 16, y - 18.5, 33, 1, trim)}
        {Array.from({ length: 10 }, (_, i) => R(x - 14.5 + i * 3.1, y - 17.3, 1.4, 0.7, trim))}
        {R(x - 15, y - 16.4, 30, 0.5, ochreD)}
        {/* Pilastras, a faixa entre os andares e o portal branco */}
        {R(x - 31, y - 27, 1, 24, trim)}
        {R(x - 17, y - 27, 1, 24, trim)}
        {R(x - 16, y - 17.5, 1, 14.5, trim)}
        {R(x + 15, y - 17.5, 1, 14.5, trim)}
        {R(x - 6.5, y - 17.5, 1.2, 14.5, trim)}
        {R(x + 5.3, y - 17.5, 1.2, 14.5, trim)}
        {R(x - 31, y - 15, 15, 1, trim)}
        {R(x - 4.5, y - 15, 9, 12, trim)}
        {R(x - 30, y - 26, 13, 0.5, ochreD)}
        {/* Embasamento de pedra */}
        {R(x - 31, y - 3, 47, 3, '#8f826a')}
        {R(x - 31, y - 3, 47, 0.6, '#a89c84')}
        {/* Totem: o brilho do aço e as letras vazadas "Usina Maurício" */}
        {R(x + 20, y - 25, 0.8, 25, '#c06a3c')}
        {Array.from({ length: 9 }, (_, i) => R(x + 21.3, y - 23 + i * 2.4, 0.9, 1.5, '#5e2a14'))}
        {/* Dentro do pavilhão, na sombra */}
        {R(x - 42.8, y - 12.5, 9.6, 10, night ? '#2a2f33' : '#4a5250')}
        {R(x - 42.5, y - 12, 2.2, 3, '#e8e4da')}
      </g>
    ),
    extra: (
      <g>
        {/* Brilho e anéis do cano */}
        {pipe.map(([px, py]) => R(px + 0.5, py + 0.3, 0.6, 3, '#9a7460'))}
        {[2, 5, 8].map((i) => R(pipe[i][0] - 0.2, pipe[i][1] + 1.4, 3.4, 0.8, '#5a3f30'))}
        {/* Volante e a turbina no pavilhão; o mostrador do painel */}
        <circle cx={x - 39} cy={y - 7} r={2.8} fill="none" stroke="#2a3238" strokeWidth={0.9} />
        {R(x - 39.25, y - 9.5, 0.5, 5, '#2a3238')}
        {R(x - 41.5, y - 7.25, 5, 0.5, '#2a3238')}
        <circle cx={x - 34.8} cy={y - 4.8} r={1.7} fill="#e8742a" stroke={INK} strokeWidth={0.4} />
        {R(x - 41.9, y - 11.4, 1, 1, '#d64545')}
        {/* Janelas em arco do sobrado e da ala */}
        {[
          [x - 29, y - 24],
          [x - 22, y - 24],
          [x - 29, y - 12.5],
          [x - 22, y - 12.5],
        ].map(([wx, wy]) => (
          <ArchWin key={`${wx}:${wy}`} x={wx} y={wy} w={4} h={7} glass={gl} />
        ))}
        {[x - 14.5, x - 10.5, x + 7.3, x + 11.3].map((wx) => (
          <ArchWin key={wx} x={wx} y={y - 14} w={3.2} h={8} glass={gl} />
        ))}
        {/* O óculo do sobrado e o oval da CFLCL no frontão */}
        <circle cx={x - 23.5} cy={y - 30.5} r={1.3} fill={trim} stroke={INK} strokeWidth={0.5} />
        <circle cx={x - 23.5} cy={y - 30.5} r={0.6} fill={gl} />
        <ellipse cx={x} cy={y - 21.6} rx={4.6} ry={1.9} fill={trim} stroke={INK} strokeWidth={0.5} />
        {[-3.3, -1.9, -0.5, 0.9, 2.3].map((d) => R(x + d, y - 22.3, 1, 1.4, '#7c5a46'))}
        {/* A turbina laranja na porta (a água que vira luz) e o degrau */}
        <circle cx={x} cy={y - 5.5} r={1.8} fill="#e8742a" stroke={INK} strokeWidth={0.4} />
        <circle cx={x} cy={y - 5.5} r={0.5} fill="#ffd2a0" />
        {R(x - 3.5, y - 0.6, 7, 0.6, '#d8d2c2')}
        {/* O tucano no alto do totem */}
        {miniToucan(x + 21, y - 25)}
        {/* Poste de luz */}
        {R(x + 26.6, y - 20, 0.8, 20, INK)}
        {R(x + 25.5, y - 23, 3, 3, INK)}
        {R(x + 26, y - 22.5, 2, 2, night ? '#fff3b0' : '#e9eef2')}
        {night && <circle className="cw-glow" cx={x + 27} cy={y - 21.5} r={7} fill="#ffe9a8" opacity={0.3} />}
        {night && <ellipse cx={x - 8} cy={y + 1} rx={24} ry={2.5} fill="#ffe9a8" opacity={0.18} />}
      </g>
    ),
  };
}

/**
 * Cachoeira Poeira d'Água: o paredão de granito em forma de domo, com os véus de água escorrendo pela
 * pedra, a mata atlântica em volta (com ipê florido), o poço verde, as pedras, a névoa, o arco-íris,
 * alguém descendo de rapel e o tucano na árvore.
 */
function cachoeira(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const top = y - 38;
  const base = y - 4;
  const hwAt = (yy: number) => 3 + 19 * Math.sqrt(Math.max(0, 1 - (1 - (yy - top) / (base - top)) ** 2));
  const rock = night ? '#5d6466' : '#a7a397';
  const rockL = night ? '#6c7476' : '#bdb9ad';
  const rockD = night ? '#4b5254' : '#8d897e';
  const back: ReactNode[] = [];
  clump(back, 'bl', 9101, x - 21, y - 25, 8, 13, 13, night);
  clump(back, 'br', 9102, x + 21, y - 27, 8, 13, 13, night);
  clump(back, 'bt', 9103, x, y - 41, 14, 4, 10, night);
  // O paredão: contorno (meia linha a mais em cima, para os degraus ficarem contornados) e a pedra
  const slab: ReactNode[] = [];
  const rows = Array.from({ length: base - top }, (_, i) => ({ yy: top + i, hw: Math.round(hwAt(top + i + 0.5) * 2) / 2 }));
  rows.forEach(({ yy, hw }) => slab.push(R(x - hw - 0.5, yy - 0.5, hw * 2 + 1, 1.5, INK)));
  rows.forEach(({ yy, hw }) => {
    slab.push(R(x - hw, yy, hw * 2, 1, rock));
    slab.push(R(x - hw, yy, Math.round(hw * 0.8) / 2, 1, rockL));
    slab.push(R(x + hw * 0.55, yy, Math.round(hw * 0.9) / 2, 1, rockD));
  });
  // Manchas escuras da pedra molhada
  [
    [-14, -16, 9],
    [-9, -26, 12],
    [12, -22, 11],
    [16, -14, 8],
    [-17, -11, 6],
  ].forEach(([dx, dy, h]) => slab.push(R(x + dx, y + dy, 0.7, h, rockD)));
  // Os véus de água escorrendo pela pedra (a parte molhada em volta e a água clarinha)
  const veils = [
    [-1, -36, -4, 2.2],
    [2, -35, 3, 1.8],
    [5, -31, 9, 1.6],
    [-6, -30, -11, 1.6],
  ];
  const water: ReactNode[] = [];
  veils.forEach(([a, b, c, w], i) => {
    const x0 = x + a;
    const y0 = y + b;
    const x1 = x + c;
    water.push(<polygon key={`ww${i}`} points={`${x0 - 1},${y0} ${x0 + 1},${y0} ${x1 + w + 1.3},${base} ${x1 - w - 1.3},${base}`} fill={night ? '#3c4a50' : '#7d939a'} opacity={0.55} />);
    water.push(<polygon key={`wv${i}`} points={`${x0 - 0.4},${y0} ${x0 + 0.4},${y0} ${x1 + w},${base} ${x1 - w},${base}`} fill={night ? '#7fb0c4' : '#e4f6fb'} opacity={0.9} />);
    [0.05, 0.5].forEach((t, j) => {
      water.push(<rect key={`wf${i}:${j}`} className="w-fall" x={x0 + (x1 - x0) * t - 0.4} y={y0 + (base - y0) * t} width={0.8} height={4} fill="#ffffff" style={{ animationDelay: `${-(i * 0.31 + j * 0.45)}s`, animationDuration: '1.3s' }} />);
    });
  });
  const front: ReactNode[] = [];
  clump(front, 'fl', 9104, x - 26, y - 7, 4, 3, 6, night);
  clump(front, 'fr', 9105, x + 27, y - 10, 4, 4, 7, night, '#f2c230');
  return {
    body: [],
    details: [],
    sign: [x - 5, y - 56],
    extra: (
      <g>
        {back}
        {slab}
        {water}
        {/* O rapel: a corda amarela e quem desce de capacete */}
        <line x1={x + 8.5} y1={top + 4} x2={x + 10.6} y2={y - 19} stroke="#f2c230" strokeWidth={0.4} />
        {R(x + 9.8, y - 20, 1.6, 0.8, '#e8742a')}
        {R(x + 10, y - 19.2, 1.2, 1, '#c68a5a')}
        {R(x + 9.8, y - 18.2, 1.6, 1.8, '#d64545')}
        {R(x + 9.8, y - 16.4, 0.6, 1.5, '#2a3a44')}
        {R(x + 10.8, y - 16.4, 0.6, 1.5, '#2a3a44')}
        {/* O poço verde, a espuma e as marolinhas */}
        <ellipse cx={x} cy={y - 1.5} rx={18} ry={4.5} fill={INK} />
        <ellipse cx={x} cy={y - 1.5} rx={17} ry={3.6} fill={night ? '#1f6a66' : '#3fa39a'} />
        <ellipse cx={x + 1} cy={y - 1} rx={11} ry={2} fill={night ? '#2a7d78' : '#5cc0b4'} />
        {R(x - 12, y - 4.6, 24, 1, '#ffffff', 0.7)}
        {R(x - 9, y - 1.8, 4, 0.5, '#d8f6f0', 0.8)}
        {R(x + 4, y - 0.6, 5, 0.5, '#d8f6f0', 0.8)}
        {R(x - 2, y + 0.8, 3, 0.5, '#d8f6f0', 0.8)}
        {/* Pedras em volta do poço */}
        {[
          [-23, -4, 6, 4],
          [-17, -1, 4, 3],
          [15, -5, 7, 5],
          [21, -1.5, 5, 3],
          [-28, 0, 4, 2.5],
        ].map(([dx, dy, w, h]) => (
          <g key={`${dx}:${dy}`}>
            {R(x + dx - 0.5, y + dy - 0.5, w + 1, h + 1, INK)}
            {R(x + dx, y + dy, w, h, rockD)}
            {R(x + dx, y + dy, w - 1, 1, rockL)}
            {R(x + dx + w - 1, y + dy + 1, 1, h - 1, shade(rockD, -0.18))}
          </g>
        ))}
        {front}
        {/* O tucano na árvore da direita */}
        {miniToucan(x + 23, y - 31)}
        {/* A "poeira d'água" e o arco-íris que aparece e some */}
        {[-9, -4, 1, 6, 10].map((d, i) => (
          <circle key={d} className="w-mist" cx={x + d} cy={y - 4} r={2.6} fill="#ffffff" opacity={0.5} style={{ animationDelay: `${-i * 0.5}s` }} />
        ))}
        {!night && (
          <g className="cw-rainbow" fill="none" strokeWidth={0.8}>
            {['#d64545', '#f28a1e', '#f2c230', '#3aa655', '#2f5fb3'].map((c, i) => (
              <path key={c} d={`M${x + 3 - 13 + i * 0.8} ${y - 3} A${13 - i * 0.8} ${10 - i * 0.8} 0 0 1 ${x + 3 + 13 - i * 0.8} ${y - 3}`} stroke={c} opacity={0.6} />
            ))}
          </g>
        )}
      </g>
    ),
  };
}

/**
 * Píer da Represa: a passarela de tábuas entrando na água até o deck, com os guarda-sóis brancos, a
 * boia, o lampião e a corda do corrimão; na entrada, o pórtico de troncos com a placa balançando; na
 * água, o caiaque amarelo indo e voltando.
 */
function pier(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const wood = '#a8784a';
  const woodD = '#7a4f2a';
  const woodL = '#c9a06e';
  const log = '#8a5a32';
  const logL = '#b0804e';
  const ripple = '#c8f0ec';
  const body: Part[] = [
    [x - 4, y - 39, 8, 37, wood],
    [x - 14, y - 48, 28, 9, wood],
  ];
  const umbrella = (cx: number) => (
    <g key={`u${cx}`}>
      {R(cx - 5.5, y - 54.5, 11, 2.5, INK)}
      {R(cx - 4, y - 56, 8, 2, INK)}
      {R(cx - 1.5, y - 57, 3, 1.5, INK)}
      {R(cx - 5, y - 54, 10, 1.5, '#ffffff')}
      {R(cx - 3.5, y - 55.5, 7, 1.5, '#ffffff')}
      {R(cx - 1, y - 56.5, 2, 1, '#ffffff')}
      {R(cx - 5, y - 52.9, 10, 0.4, '#d6dde2')}
      {R(cx - 0.25, y - 52.5, 0.5, 6.5, '#6a6a6a')}
      {R(cx - 3, y - 47.2, 6, 1.6, INK)}
      {R(cx - 2.5, y - 46.8, 5, 0.8, '#f0ede6')}
      {R(cx - 2, y - 46, 0.5, 1.8, '#6a6a6a')}
      {R(cx + 1.5, y - 46, 0.5, 1.8, '#6a6a6a')}
      {R(cx - 4.4, y - 46.5, 1.2, 2.4, '#ffffff')}
      {R(cx + 3.2, y - 46.5, 1.2, 2.4, '#ffffff')}
    </g>
  );
  return {
    body,
    details: [],
    sign: [x - 5, y - 70],
    under: (
      <g>
        {/* Tábuas da passarela e do deck */}
        {Array.from({ length: 18 }, (_, i) => R(x - 4, y - 37 + i * 2, 8, 0.5, woodD))}
        {R(x - 4, y - 39, 1, 37, woodL)}
        {Array.from({ length: 4 }, (_, i) => R(x - 14, y - 46 + i * 2, 28, 0.5, woodD))}
        {R(x - 14, y - 48, 28, 0.8, woodL)}
        {R(x - 14, y - 39.8, 28, 0.8, woodD)}
      </g>
    ),
    extra: (
      <g>
        {/* Estacas na água, com as marolinhas */}
        {[y - 36, y - 30, y - 24].map((py) => (
          <g key={py}>
            {R(x - 5.4, py, 1.2, 3, '#5c3a1c')}
            {R(x + 4.2, py, 1.2, 3, '#5c3a1c')}
            {R(x - 7, py + 3, 3.5, 0.5, ripple, 0.8)}
            {R(x + 3.6, py + 3, 3.5, 0.5, ripple, 0.8)}
          </g>
        ))}
        {[x - 13.5, x + 12.3].map((px) => (
          <g key={px}>
            {R(px, y - 39, 1.2, 3, '#5c3a1c')}
            {R(px - 1.2, y - 36, 3.6, 0.5, ripple, 0.8)}
          </g>
        ))}
        {/* A corda do corrimão, presa em postinhos */}
        {[x - 4.6, x + 4].map((rx) => (
          <g key={rx}>
            {R(rx + 0.15, y - 38, 0.4, 22, '#e2cf9e')}
            {Array.from({ length: 5 }, (_, i) => R(rx, y - 38 + i * 5, 0.7, 1.4, '#5c3a1c'))}
          </g>
        ))}
        {/* Os guarda-sóis brancos com as mesinhas */}
        {umbrella(x - 6.5)}
        {umbrella(x + 6)}
        {/* A boia salva-vidas na frente do deck */}
        <circle cx={x - 10.5} cy={y - 42.5} r={1.5} fill="none" stroke="#ffffff" strokeWidth={0.9} />
        <circle cx={x - 10.5} cy={y - 42.5} r={1.5} fill="none" stroke="#e04a3a" strokeWidth={0.9} strokeDasharray="1.2 1.2" />
        {/* O lampião na ponta (aceso à noite) */}
        {R(x + 12.6, y - 58, 0.8, 10, INK)}
        {R(x + 11.4, y - 61, 3.2, 3.2, INK)}
        {R(x + 11.9, y - 60.5, 2.2, 2.2, night ? '#fff2b0' : '#dfe8e6')}
        {night && <circle className="cw-glow" cx={x + 13} cy={y - 59.5} r={8} fill="#ffe9a8" opacity={0.3} />}
        {/* O caiaque amarelo indo e voltando */}
        <g className="cw-kayak">
          {R(x - 31, y - 27.4, 12, 0.5, ripple, 0.7)}
          {R(x - 31, y - 29.4, 12, 2.4, INK)}
          {R(x - 30, y - 29, 10, 1.6, '#f2c230')}
          {R(x - 29, y - 29, 7, 0.6, '#ffe07a')}
          <line x1={x - 29.5} y1={y - 33} x2={x - 21.5} y2={y - 29.6} stroke="#5a3a20" strokeWidth={0.5} />
          {R(x - 30.2, y - 33.6, 1.4, 1, '#d64545')}
          {R(x - 22.2, y - 30.2, 1.4, 1, '#d64545')}
          {R(x - 26.3, y - 32, 1.8, 2.6, '#d64545')}
          {R(x - 26.1, y - 33.6, 1.4, 1.4, '#c68a5a')}
          {R(x - 26.1, y - 33.8, 1.4, 0.6, '#3a2a1e')}
        </g>
        {/* O pórtico de troncos na entrada, com a placa balançando */}
        {R(x - 11, y - 16.5, 3, 16.5, INK)}
        {R(x + 8, y - 16.5, 3, 16.5, INK)}
        {R(x - 10.5, y - 16, 2, 16, log)}
        {R(x + 8.5, y - 16, 2, 16, log)}
        {R(x - 10.5, y - 16, 0.7, 16, logL)}
        {R(x + 8.5, y - 16, 0.7, 16, logL)}
        {R(x - 12.5, y - 18.5, 25, 3, INK)}
        {R(x - 12, y - 18, 24, 2, log)}
        {R(x - 12, y - 18, 24, 0.6, logL)}
        <circle cx={x - 12} cy={y - 17} r={1} fill="#d9b27a" stroke={INK} strokeWidth={0.4} />
        <circle cx={x + 12} cy={y - 17} r={1} fill="#d9b27a" stroke={INK} strokeWidth={0.4} />
        <g className="cw-banner">
          {R(x - 5.5, y - 16, 0.4, 2.6, '#5a5a5a')}
          {R(x + 5.1, y - 16, 0.4, 2.6, '#5a5a5a')}
          {R(x - 8, y - 13.5, 16, 7.5, INK)}
          {R(x - 7.5, y - 13, 15, 6.5, '#d9b27a')}
          {R(x - 7.5, y - 13, 15, 0.5, '#ecd2a0')}
          <MiniText text="PIER" x={x - 6.5} y={y - 12} fill="#5a2e18" />
        </g>
      </g>
    ),
  };
}

/**
 * Pórtico Zé Felson: o portal-chalé de madeira sobre a estrada, com o oitão de tábuas, as duas janelinhas,
 * a placa "ITAMARATI" e o "1962", as bandeiras de Minas e do Brasil no alto, os esteios de madeira, os
 * pilares de tijolo com capa de pedra e as floreiras.
 */
function portico(p: Place, glass = '#bfe9f2'): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const wood = '#7a4426';
  const woodD = '#5a2e18';
  const woodL = '#9a5a32';
  const edge = '#4a2814';
  const brick = '#c0643a';
  const brickD = '#a44e2c';
  const cap = '#e8e0cc';
  const win = night ? NIGHT : '#3d4a52';
  const base = y - 25;
  const body: Part[] = [
    ...gable(x, base, 39, 34, edge),
    [x - 35, y - 25, 70, 3, wood],
    [x - 19, y - 22, 3, 22, wood],
    [x + 16, y - 22, 3, 22, wood],
    [x - 28, y - 22, 3, 7, wood],
    [x + 25, y - 22, 3, 7, wood],
    [x - 31, y - 15, 9, 15, brick],
    [x + 22, y - 15, 9, 15, brick],
    [x - 32, y - 16.5, 11, 1.5, cap],
    [x + 21, y - 16.5, 11, 1.5, cap],
  ];
  const bricks: ReactNode[] = [];
  for (const px of [x - 31, x + 22])
    for (let r = 0; r < 7; r++) {
      bricks.push(R(px, y - 13.4 + r * 2, 9, 0.4, brickD));
      for (let c = 0; c < 3; c++) bricks.push(R(px + 1.5 + c * 3 + (r % 2) * 1.5, y - 15 + r * 2, 0.4, 1.6, brickD));
    }
  return {
    body,
    details: [],
    sign: [x - 5, y - 75],
    under: (
      <g>
        {/* Oitão de tábuas em pé */}
        {rects(gable(x, base, 36.5, 32, wood), 'og')}
        {gableBoards(x, base, 36.5, 32, 3, woodD, 'ob')}
        {R(x - 35, y - 25, 70, 0.7, woodL)}
        {R(x - 35, y - 22.7, 70, 0.7, woodD)}
        {R(x - 19, y - 22, 0.8, 22, woodL)}
        {R(x + 16, y - 22, 0.8, 22, woodL)}
        {bricks}
        {R(x - 32, y - 16.5, 11, 0.5, '#ffffff', 0.5)}
        {R(x + 21, y - 16.5, 11, 0.5, '#ffffff', 0.5)}
        {/* Sombra embaixo da viga, no vão da estrada */}
        {R(x - 16, y - 22, 32, 1.5, '#2a1a10', 0.6)}
      </g>
    ),
    extra: (
      <g>
        {/* Mãos-francesas segurando a viga */}
        {[
          [x - 16, 1],
          [x + 16, -1],
        ].map(([bx, d]) => (
          <g key={bx}>
            {R(d > 0 ? bx : bx - 1, y - 21, 1, 1, woodD)}
            {R(d > 0 ? bx + 1 : bx - 2, y - 22, 1, 1, woodD)}
          </g>
        ))}
        {/* As duas janelinhas do oitão */}
        {[x - 8.5, x + 3.5].map((wx) => (
          <g key={wx}>
            {R(wx - 0.5, y - 47, 6, 5.5, INK)}
            {R(wx, y - 46.5, 5, 4.5, '#f1e3c4')}
            {R(wx + 0.7, y - 45.8, 1.5, 3.1, win)}
            {R(wx + 2.8, y - 45.8, 1.5, 3.1, win)}
          </g>
        ))}
        {/* A placa com o nome da cidade e o "1962" */}
        {R(x - 19, y - 41, 38, 9, INK)}
        {R(x - 18.5, y - 40.5, 37, 8, '#3a2414')}
        {R(x - 18, y - 40, 36, 0.5, '#6a4020')}
        <MiniText text="ITAMARATI" x={x - 16.5} y={y - 39} fill="#f7efd8" />
        {R(x - 9.5, y - 32, 19, 7.5, INK)}
        {R(x - 9, y - 31.5, 18, 6.5, '#f1e3c4')}
        <MiniText text="1962" x={x - 7.5} y={y - 31} fill="#3a2414" />
        {/* Bandeiras de Minas e do Brasil na cumeeira */}
        {R(x - 5, y - 64, 0.6, 9.5, '#5a5a5a')}
        {R(x + 4, y - 64, 0.6, 9.5, '#5a5a5a')}
        <Flag x={x - 4.4} y={y - 64} kind="minas" />
        <Flag x={x + 4.6} y={y - 64} kind="brasil" delay={-0.4} />
        {/* Floreiras dos dois lados */}
        {[x - 40.5, x + 32.5].map((fx) => (
          <g key={fx}>
            {R(fx, y - 5, 8, 5, INK)}
            {R(fx + 0.5, y - 4.5, 7, 4.5, '#7a4426')}
            {R(fx + 0.5, y - 4.5, 7, 0.6, '#9a5a32')}
            {R(fx + 0.5, y - 6, 7, 1.5, '#3a8a35')}
            {['#d64545', '#f2c230', '#ec6a8c', '#ffffff', '#d64545'].map((c, i) => R(fx + 1 + i * 1.4, y - 6.8 + (i % 2) * 0.6, 1, 1, c))}
          </g>
        ))}
        {/* Balizadores amarelos na beira da estrada */}
        {[x - 14.5, x + 12.5].map((bx) => (
          <g key={bx}>
            {R(bx, y - 3, 2, 3, '#f2c200')}
            {R(bx, y - 3, 2, 0.6, INK)}
          </g>
        ))}
        {night && <circle className="cw-glow" cx={x} cy={y - 36} r={16} fill="#ffe9a8" opacity={0.22} />}
      </g>
    ),
  };
}

/**
 * Rua Coberta: o chalé de madeira com a placa e o "1962", o telhado comprido que vai para o fundo e, lá
 * dentro (em perspectiva), as lojinhas coloridas dos dois lados, as mesas com gente, o céu de luzinhas
 * saindo do globo espelhado e as bandeirinhas.
 */
function ruaCoberta(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const wood = '#7a4426';
  const woodD = '#5a2e18';
  const woodL = '#9a5a32';
  const edge = '#4a2814';
  const tile = night ? '#5a2e22' : '#9a4a30';
  // Perspectiva do vão: (xw, yw) na frente (z = 1) vai encolhendo até o fundo (z = 4).
  const P = (xw: number, yw: number, z: number) => `${(x + xw / z).toFixed(2)},${(y - 13 + yw / z).toFixed(2)}`;
  const quad = (key: string, a: [number, number, number], b: [number, number, number], c: [number, number, number], d: [number, number, number], fill: string) => <polygon key={key} points={[a, b, c, d].map(([u, v, z]) => P(u, v, z)).join(' ')} fill={fill} />;
  const shopsL = night ? ['#8a7a4a', '#8a5a66', '#4f7a5a'] : ['#f2d27a', '#f4a6b8', '#a8d8b0'];
  const shopsR = night ? ['#4f6a8a', '#8a8070', '#8a6040'] : ['#a8c8f0', '#f7efd8', '#f4b07a'];
  const Z = [1, 1.6, 2.5, 4];
  const inside: ReactNode[] = [];
  // O fundo (a rua continua lá longe), o teto de madeira e o chão de pedra
  inside.push(quad('far', [-23, -11, 4], [23, -11, 4], [23, 13, 4], [-23, 13, 4], night ? '#24405a' : '#cfe8f4'));
  inside.push(R(x - 5, y - 13.2, 3, 3.4, night ? '#6a6050' : '#f2d27a'), R(x + 1.5, y - 13.8, 3.5, 4, night ? '#5a6070' : '#f4f1e6'), R(x - 5.5, y - 14, 4, 1, '#b5523b'), R(x + 1, y - 14.6, 4.5, 1, '#b5523b'));
  inside.push(quad('ceil', [-23, -11, 1], [23, -11, 1], [23, -11, 4], [-23, -11, 4], '#3a1f10'));
  inside.push(quad('floor', [-23, 13, 1], [23, 13, 1], [23, 13, 4], [-23, 13, 4], night ? '#8a8270' : '#d8cfb8'));
  for (let k = -2; k <= 2; k++) inside.push(<line key={`fl${k}`} x1={x + k * 9} y1={y} x2={x + (k * 9) / 4} y2={y - 9.75} stroke={night ? '#76705e' : '#c4b89c'} strokeWidth={0.4} />);
  // As lojinhas dos dois lados, cada uma com a porta escura
  for (let i = 0; i < 3; i++)
    for (const [s, colors] of [
      [-1, shopsL],
      [1, shopsR],
    ] as const) {
      const z0 = Z[i];
      const z1 = Z[i + 1];
      inside.push(quad(`w${s}${i}`, [s * 23, -11, z0], [s * 23, -11, z1], [s * 23, 13, z1], [s * 23, 13, z0], colors[i]));
      const zm0 = z0 + (z1 - z0) * 0.3;
      const zm1 = z0 + (z1 - z0) * 0.7;
      inside.push(quad(`d${s}${i}`, [s * 23, 0, zm0], [s * 23, 0, zm1], [s * 23, 13, zm1], [s * 23, 13, zm0], night ? '#ffd76a' : '#4a3a30'));
    }
  // Os esteios e as tesouras do telhado, lá dentro
  for (const z of [1.6, 2.5]) {
    inside.push(quad(`tl${z}`, [-23, -11, z], [-21, -11, z], [-21, 13, z], [-23, 13, z], woodD));
    inside.push(quad(`tr${z}`, [21, -11, z], [23, -11, z], [23, 13, z], [21, 13, z], woodD));
    inside.push(quad(`tb${z}`, [-23, -11, z], [23, -11, z], [23, -9, z], [-23, -9, z], woodD));
  }
  // Mesas com toalha e o pessoal sentado
  const people = ['#d64545', '#2f5fb3', '#f2b705', '#3aa655', '#ec6a8c', '#7b4fa0'];
  [
    [-12, 1.35],
    [12, 1.45],
    [-11, 2.2],
    [11, 2.1],
  ].forEach(([xw, z], i) => {
    const tx = x + xw / z;
    const ty = y - 13 + 6 / z;
    const w = 9 / z;
    inside.push(
      <g key={`t${i}`}>
        {R(tx - w / 2 - 1.2, ty - 2.2 / z - 1, 1.2, 1.2, '#c68a5a')}
        {R(tx - w / 2 - 1.2, ty - 2.2 / z, 1.4, 2.4 / z + 1, people[i])}
        {R(tx + w / 2, ty - 2.2 / z - 1, 1.2, 1.2, '#8a5a3a')}
        {R(tx + w / 2 - 0.2, ty - 2.2 / z, 1.4, 2.4 / z + 1, people[i + 2])}
        {R(tx - w / 2, ty, w, 1.2, '#ffffff')}
        {R(tx - w / 2, ty + 1.2, w, 0.4, '#d6dde2')}
        {R(tx - w / 2 + 0.5, ty + 1.6, 0.5, 4.5 / z, '#6a6a6a')}
        {R(tx + w / 2 - 1, ty + 1.6, 0.5, 4.5 / z, '#6a6a6a')}
      </g>,
    );
  });
  // O céu de luzinhas: fios saindo da viga até o globo espelhado
  const hub = [x, y - 19.5];
  const lights: ReactNode[] = [];
  [-22, -14.5, -7, 7, 14.5, 22].forEach((d, i) => {
    const ax = x + d;
    const ay = y - 24;
    lights.push(<line key={`s${i}`} x1={ax} y1={ay} x2={hub[0]} y2={hub[1]} stroke="#2a1a10" strokeWidth={0.3} />);
    [0.3, 0.6].forEach((t, j) =>
      lights.push(<rect key={`l${i}:${j}`} className={night ? 'w-light' : undefined} x={ax + (hub[0] - ax) * t - 0.5} y={ay + (hub[1] - ay) * t - 0.2} width={1} height={1} fill={night ? '#ffe9a8' : '#fff8d8'} style={{ animationDelay: `${-(i + j) * 0.3}s` }} />),
    );
  });
  return {
    body: [
      ...gable(x, y - 29, 33, 25, tile, shade(tile, -0.14)),
      ...gable(x, y - 27, 34, 23, edge),
      [x - 31, y - 27, 62, 3, wood],
      [x - 27, y - 24, 4, 24, wood],
      [x + 23, y - 24, 4, 24, wood],
    ],
    details: [],
    sign: [x - 5, y - 69],
    under: (
      <g>
        {inside}
        {/* Oitão de tábuas */}
        {rects(gable(x, y - 27, 31.5, 21, wood), 'rg')}
        {gableBoards(x, y - 27, 31.5, 21, 3, woodD, 'rb')}
        {R(x - 31, y - 27, 62, 0.7, woodL)}
        {R(x - 31, y - 24.7, 62, 0.7, woodD)}
        {R(x - 27, y - 24, 0.8, 24, woodL)}
        {R(x + 23, y - 24, 0.8, 24, woodL)}
      </g>
    ),
    extra: (
      <g>
        {lights}
        {/* O globo espelhado no meio */}
        <circle cx={hub[0]} cy={hub[1]} r={1.3} fill="#d8dde2" stroke={INK} strokeWidth={0.35} />
        {R(hub[0] - 0.6, hub[1] - 0.7, 0.6, 0.6, '#ffffff')}
        {/* Bandeirinhas embaixo da viga */}
        {Array.from({ length: 13 }, (_, i) => (
          <rect key={`b${i}`} className="cw-sway" x={x - 22.5 + i * 3.6} y={y - 23.6 + (i % 2) * 0.5} width={2} height={2} fill={['#d64545', '#f2b705', '#3aa655', '#2f5fb3', '#ec6a8c'][i % 5]} style={{ animationDuration: `${1.3 + (i % 4) * 0.25}s` }} />
        ))}
        {/* Base de pedra das colunas */}
        {[x - 28, x + 22].map((bx) => (
          <g key={bx}>
            {R(bx - 0.5, y - 3.5, 7, 3.5, INK)}
            {R(bx, y - 3, 6, 3, '#9a9488')}
            {R(bx, y - 3, 6, 0.6, '#c4beb0')}
          </g>
        ))}
        {/* A placa "Itamarati de Minas" e o "1962" */}
        {R(x - 11, y - 41, 22, 9, INK)}
        {R(x - 10.5, y - 40.5, 21, 8, '#3a2414')}
        <g transform={`translate(${x - 8.25} ${y - 39.5}) scale(0.5)`}>
          <MiniText text="ITAMARATI" x={0} y={0} fill="#f7efd8" />
          <MiniText text="DE MINAS" x={2} y={7} fill="#f2c230" />
        </g>
        {R(x - 9.5, y - 32.5, 19, 7.5, INK)}
        {R(x - 9, y - 32, 18, 6.5, '#f1e3c4')}
        <MiniText text="1962" x={x - 7.5} y={y - 31} fill="#3a2414" />
        {/* Bandeiras no alto do chalé */}
        {R(x - 5, y - 58, 0.6, 10.5, '#5a5a5a')}
        {R(x + 4, y - 58, 0.6, 10.5, '#5a5a5a')}
        <Flag x={x - 4.4} y={y - 58} kind="minas" delay={-0.2} />
        <Flag x={x + 4.6} y={y - 58} kind="brasil" delay={-0.6} />
        {night && <ellipse cx={x} cy={y - 11} rx={22} ry={10} fill="#ffe9a8" opacity={0.2} />}
      </g>
    ),
  };
}

/** Desenho dos pontos focais das cidades novas (null quando o tipo não é delas). */
export function newLandmarkParts(p: Place, glass: string): HouseParts | null {
  switch (p.kind) {
    case 'catedral':
      return catedral(p, glass);
    case 'casarao':
      return casarao(p, glass);
    case 'forum':
      return forum(p, glass);
    case 'monumento':
      return monumento(p);
    case 'concha':
      return concha(p, glass);
    case 'anjos':
      return anjos(p, glass);
    case 'rua-pedras':
      return ruaPedras(p, glass);
    case 'torre-cruz':
      return torreCruz(p, glass);
    case 'usina':
      return usina(p, glass);
    case 'cachoeira':
      return cachoeira(p, glass);
    case 'pier':
      return pier(p, glass);
    case 'portico':
      return portico(p, glass);
    case 'rua-coberta':
      return ruaCoberta(p, glass);
    default:
      return null;
  }
}
