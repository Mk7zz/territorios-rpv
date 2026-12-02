import type { ReactNode } from 'react';
import { shade } from '../lib/pixel';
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
 * - Usina Maurício: casa de máquinas de tijolo com janelões, o cano grande descendo o morro e a lâmpada;
 * - Cachoeira Poeira d'Água: paredão de pedra com a água caindo, o poço e a névoa;
 * - Píer da Represa: deck de madeira entrando na água, com o corrimão, o lampião e a canoa amarrada;
 * - Pórtico Zé Félix: os pilares de pedra e a faixa "BEM VINDO" na entrada da cidade;
 * - Rua Coberta: cobertura em arco sobre a rua, bandeirinhas e mesinhas.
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

function usina(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const brick = '#b0533c';
  const brickD = '#8f3f2c';
  const x0 = x - 22;
  const body: Part[] = [[x0, y - 24, 44, 24, brick], ...Array.from({ length: 5 }, (_, i) => [x0 - 2 + i * 3, y - 25 - i, 48 - i * 6, 1, '#6d7a80'] as Part)];
  const bricks: ReactNode[] = [];
  for (let r = 0; r < 7; r++) for (let c = 0; c < 8; c++) bricks.push(R(x0 + 1 + c * 5.5 + (r % 2) * 2.5, y - 22 + r * 3, 0.5, 1, brickD));
  return {
    body,
    details: [[x - 4, y - 14, 8, 14, '#3a4a52']],
    sign: [x - 5, y - 42],
    under: (
      <g>
        {bricks}
        {R(x0, y - 3, 44, 3, '#6b6f68')}
      </g>
    ),
    extra: (
      <g>
        {/* Janelões em arco */}
        {[x0 + 4, x0 + 12, x0 + 28, x0 + 36].map((wx) => (
          <g key={wx}>
            {R(wx - 0.5, y - 21, 5, 12, '#e8d8b8')}
            {R(wx, y - 20, 4, 11, night ? NIGHT : '#4f6d7a')}
            {R(wx + 1.75, y - 20, 0.5, 11, '#e8d8b8')}
            {R(wx, y - 15, 4, 0.5, '#e8d8b8')}
          </g>
        ))}
        {/* Porta de ferro e a placa da usina */}
        {R(x - 3, y - 13, 6, 0.5, '#5c6970')}
        {R(x - 3, y - 9, 6, 0.5, '#5c6970')}
        {/* Placa da usina em cima do telhado */}
        {R(x - 8, y - 26, 1, 4, '#5c6970')}
        {R(x + 7, y - 26, 1, 4, '#5c6970')}
        {R(x - 11, y - 34, 22, 9, INK)}
        {R(x - 10, y - 33, 20, 7, '#fdf6e3')}
        <MiniText text="USINA" x={x - 8.5} y={y - 32} fill="#8f3f2c" />
        {/* Cano grande (tubulação forçada) descendo o morro até a casa de máquinas */}
        {/* (vem da represa, que fica à esquerda da usina) */}
        {Array.from({ length: 14 }, (_, i) => R(x0 - 3 - i * 1.5, y - 16 - i * 2.2, 3, 3, i % 4 === 0 ? '#5c6970' : '#7f8a91'))}
        {/* Lâmpada no alto: acesa à noite (a água que vira luz) */}
        {R(x + 17.5, y - 31, 1, 6, '#5c6970')}
        <circle cx={x + 18} cy={y - 33} r={1.6} fill={night ? '#fff3b0' : '#e9eef2'} />
        {night && <circle className="cw-glow" cx={x + 18} cy={y - 33} r={6} fill="#ffe9a8" opacity={0.35} />}
      </g>
    ),
  };
}

function cachoeira(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const rock = '#8d8a80';
  const rockD = '#6b6960';
  const water = night ? '#3a7f9a' : '#8fd6e8';
  const body: Part[] = [
    [x - 22, y - 26, 16, 26, rock],
    [x + 6, y - 28, 16, 28, rock],
    [x - 8, y - 32, 16, 6, rock],
    [x - 16, y - 32, 10, 6, '#7d7a70'],
    [x + 4, y - 34, 12, 6, '#7d7a70'],
  ];
  return {
    body,
    details: [],
    sign: [x - 5, y - 48],
    under: (
      <g>
        {R(x - 20, y - 20, 6, 3, rockD)}
        {R(x + 10, y - 22, 7, 3, rockD)}
        {R(x - 16, y - 10, 5, 2, rockD)}
        {R(x + 14, y - 12, 5, 2, rockD)}
        {/* Musgo e plantinhas nas pedras */}
        {[x - 20, x - 12, x + 9, x + 17].map((mx, i) => R(mx, y - 30 + (i % 2) * 6, 3, 1, '#3aa655'))}
      </g>
    ),
    extra: (
      <g>
        {/* A queda d'água, com as faixas descendo */}
        {R(x - 6, y - 26, 12, 24, water)}
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={i} className="w-fall" x={x - 5 + i * 2} y={y - 26} width={0.8} height={6} fill="#ffffff" opacity={0.8} style={{ animationDelay: `${-i * 0.23}s` }} />
        ))}
        {/* Poço e a névoa ("poeira d'água") */}
        <ellipse cx={x} cy={y + 1} rx={13} ry={3} fill={night ? '#2a6a80' : '#4fb3cf'} />
        <ellipse cx={x} cy={y} rx={9} ry={1.6} fill="#ffffff" opacity={0.5} />
        {[-6, -2, 3, 7].map((d, i) => (
          <circle key={d} className="w-mist" cx={x + d} cy={y - 3} r={2} fill="#ffffff" opacity={0.45} style={{ animationDelay: `${-i * 0.5}s` }} />
        ))}
      </g>
    ),
  };
}

function pier(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const wood = '#a0703e';
  const woodL = '#c49a6a';
  // O deck sai da margem (em y) e entra na represa, para cima no mapa.
  const body: Part[] = [[x - 5, y - 26, 10, 26, wood], [x - 8, y - 32, 16, 6, wood]];
  return {
    body,
    details: [],
    sign: [x - 5, y - 46],
    under: (
      <g>
        {Array.from({ length: 13 }, (_, i) => R(x - 5, y - 2 - i * 2, 10, 0.5, '#7a4a25'))}
        {R(x - 5, y - 26, 1, 26, woodL)}
        {Array.from({ length: 7 }, (_, i) => R(x - 8 + i * 2.4, y - 32, 0.5, 6, '#7a4a25'))}
      </g>
    ),
    extra: (
      <g>
        {/* Estacas dentro da água e o corrimão */}
        {[y - 6, y - 14, y - 22].map((py) => (
          <g key={py}>
            {R(x - 6.5, py, 1.5, 4, '#5c3a1c')}
            {R(x + 5, py, 1.5, 4, '#5c3a1c')}
          </g>
        ))}
        {R(x - 6, y - 26, 0.8, 24, '#5c3a1c')}
        {R(x + 5.2, y - 26, 0.8, 24, '#5c3a1c')}
        {/* Lampião na ponta (aceso à noite) */}
        {R(x + 6, y - 40, 0.8, 8, '#3c4a52')}
        {R(x + 5, y - 42, 3, 2, night ? '#fff2b0' : '#dfe8e6')}
        {night && <circle className="cw-glow" cx={x + 6.5} cy={y - 41} r={7} fill="#ffe9a8" opacity={0.3} />}
        {/* Canoa amarrada e a vara de pescar */}
        {R(x - 16, y - 17, 8, 2, '#8a3b2a')}
        {R(x - 15, y - 18, 6, 1, '#c45f3a')}
        {R(x - 8, y - 16, 2, 0.4, '#e9e1d3')}
        {Array.from({ length: 6 }, (_, i) => R(x - 7 - i * 1.4, y - 34 - i * 1.6, 1.4, 0.5, '#6b4423'))}
        {R(x - 15.5, y - 43.5, 0.3, 9, '#e9e1d3')}
      </g>
    ),
  };
}

/**
 * Portal de Itamarati de Minas: o chalé de madeira sobre a estrada, com dois pilares de janelinha,
 * a faixa "Itamarati de Minas · Sinta-se em casa" e o telhado de duas águas com a janela no oitão.
 */
function portico(p: Place, glass = '#bfe9f2'): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const wood = '#9a5a30';
  const woodD = '#7a4220';
  const woodL = '#b8743f';
  const win = night ? NIGHT : '#3d4a52';
  const body: Part[] = [
    // Telhado de duas águas, com o beiral bem largo
    ...Array.from({ length: 14 }, (_, i) => [x - 34 + i * 2.4, y - 41 - i, 68 - i * 4.8, 1, i % 3 === 0 ? '#3a2414' : '#5c3a1c'] as Part),
    [x - 30, y - 40, 60, 13, wood],
    [x - 30, y - 27, 11, 27, wood],
    [x + 19, y - 27, 11, 27, wood],
  ];
  const planks: ReactNode[] = [];
  for (const px of [x - 30, x + 19]) for (let i = 1; i < 4; i++) planks.push(R(px + i * 2.75, y - 27, 0.5, 23, woodD));
  for (let i = 0; i < 4; i++) planks.push(R(x - 30, y - 39 + i * 3.2, 60, 0.5, woodD));
  return {
    body,
    details: [],
    sign: [x - 5, y - 64],
    under: <g>{planks}</g>,
    extra: (
      <g>
        {/* Oitão de madeira clara com a janelinha e o brasão */}
        {Array.from({ length: 10 }, (_, i) => R(x - 24 + i * 2.4, y - 42 - i, 48 - i * 4.8, 1, i % 2 ? woodL : '#ad6a38'))}
        {R(x - 3.5, y - 50, 7, 5, '#f1e3c4')}
        {R(x - 2.5, y - 49, 5, 3, win)}
        {R(x - 0.25, y - 49, 0.5, 3, '#f1e3c4')}
        <circle cx={x} cy={y - 44} r={1.3} fill="#f2b705" />
        {R(x - 34, y - 41, 68, 1, '#2a1a10')}
        {/* Faixa com o nome da cidade */}
        {R(x - 19, y - 39, 38, 10, '#3a2414')}
        {R(x - 18, y - 38, 36, 8, '#f1e3c4')}
        <MiniText text="ITAMARATI" x={x - 16.5} y={y - 37.5} fill="#5c3a1c" />
        {/* "Sinta-se em casa", miudinho */}
        {[-11, -6, -2, 2, 6].map((d, i) => R(x + d, y - 31.5, i % 2 ? 3 : 2.5, 0.6, '#9a5a30'))}
        {/* Janelas na faixa e nos pilares (de noite, acesas) */}
        {[
          [x - 28, y - 37],
          [x + 21, y - 37],
          [x - 27, y - 23],
          [x + 22, y - 23],
        ].map(([wx, wy]) => (
          <g key={`${wx}:${wy}`}>
            {R(wx, wy, 6, 6, '#f1e3c4')}
            {R(wx + 1, wy + 1, 4, 4, win)}
            {R(wx + 2.75, wy + 1, 0.5, 4, '#f1e3c4')}
            {R(wx + 1, wy + 2.75, 4, 0.5, '#f1e3c4')}
          </g>
        ))}
        {/* Base de pedra dos pilares e os balizadores amarelos da estrada */}
        {[x - 31, x + 18].map((bx) => R(bx, y - 4, 13, 4, '#8d8a80'))}
        {[x - 31, x + 18].map((bx) => R(bx, y - 4, 13, 1, '#b4b0a4'))}
        {[x - 16, x + 14].map((bx) => (
          <g key={bx}>
            {R(bx, y - 3, 2, 3, '#f2c200')}
            {R(bx, y - 3, 2, 0.6, '#1b2b33')}
          </g>
        ))}
        {night && <circle className="cw-glow" cx={x} cy={y - 34} r={14} fill="#ffe9a8" opacity={0.25} />}
      </g>
    ),
  };
}

function ruaCoberta(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const steel = '#6d7a80';
  // Cobertura em arco sobre a rua (degraus), apoiada em pilares.
  const arch: Part[] = Array.from({ length: 5 }, (_, i) => [x - 26 + i * 3, y - 20 - i, 52 - i * 6, 1, i % 2 ? '#e8f1f4' : '#cfe0e6'] as Part);
  return {
    body: [[x - 27, y - 19, 54, 2, steel], ...arch],
    details: [],
    sign: [x - 5, y - 34],
    extra: (
      <g>
        {[x - 25, x - 9, x + 8, x + 24].map((px) => (
          <g key={px}>
            {R(px - 0.5, y - 17, 2, 17, INK)}
            {R(px, y - 17, 1, 17, steel)}
          </g>
        ))}
        {/* Bandeirinhas e lâmpadas penduradas embaixo da cobertura */}
        {Array.from({ length: 12 }, (_, i) => (
          <rect key={`b${i}`} className="cw-sway" x={x - 24 + i * 4.3} y={y - 17 + (i % 2)} width={2} height={2} fill={['#d64545', '#f2b705', '#3aa655', '#2f5fb3', '#ec6a8c'][i % 5]} style={{ animationDuration: `${1.3 + (i % 4) * 0.25}s` }} />
        ))}
        {Array.from({ length: 6 }, (_, i) => (
          <rect key={`l${i}`} className={night ? 'w-light' : undefined} x={x - 20 + i * 8} y={y - 13} width={1} height={1} fill={night ? '#fff2b0' : '#e9eef2'} style={{ animationDelay: `${-i * 0.2}s` }} />
        ))}
        {/* Mesinhas com toalha e banquinhos */}
        {[x - 16, x + 12].map((tx, i) => (
          <g key={tx}>
            {R(tx - 0.5, y - 6.5, 9, 3, INK)}
            {R(tx, y - 6, 8, 2, i ? '#d64545' : '#12a3a0')}
            {R(tx + 1, y - 4, 1, 4, '#5c3a1c')}
            {R(tx + 6, y - 4, 1, 4, '#5c3a1c')}
            {R(tx - 3, y - 3, 2, 3, '#a0703e')}
            {R(tx + 9, y - 3, 2, 3, '#a0703e')}
          </g>
        ))}
        {night && <ellipse cx={x} cy={y - 6} rx={26} ry={7} fill="#ffe9a8" opacity={0.16} />}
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
