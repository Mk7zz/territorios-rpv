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

function catedral(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const wall = '#efe3c3';
  const wallD = '#d8c79c';
  const roof = '#9a4a34';
  const tw = '#f4ecd6';
  const g = night ? NIGHT : '#5d7f96';
  const body: Part[] = [
    [x - 24, y - 24, 48, 24, wall],
    ...Array.from({ length: 7 }, (_, i) => [x - 25 + i * 2, y - 25 - i, 50 - i * 4, 1, roof] as Part),
    [x - 7, y - 50, 14, 26, tw],
    [x - 8, y - 52, 16, 2, tw],
    ...[6, 5, 4, 3, 2, 1].map((hw, i) => [x - hw, y - 54 - i * 2, hw * 2, 2, '#7fa3b8'] as Part),
    [x - 0.5, y - 70, 1, 4, '#f2b705'],
  ];
  return {
    body,
    details: [[x - 4, y - 12, 8, 12, night ? '#a8742e' : '#6b4423']],
    sign: [x + 12, y - 44],
    under: (
      <g>
        {R(x - 24, y - 3, 48, 3, wallD)}
        {[x - 21, x - 15, x + 12, x + 18].map((wx) => (
          <Lancet key={wx} x={wx} y={y - 20} h={11} glass={g} />
        ))}
        {/* Pináculos dos cantos */}
        {[x - 25, x + 23].map((px) => (
          <g key={px}>
            {R(px, y - 30, 2, 6, tw)}
            {R(px + 0.5, y - 32, 1, 2, tw)}
          </g>
        ))}
      </g>
    ),
    extra: (
      <g>
        {/* Telhas da nave */}
        {Array.from({ length: 7 }, (_, i) => R(x - 25 + i * 2, y - 25 - i, 50 - i * 4, 0.5, shade(roof, i % 2 ? -0.2 : 0.15)))}
        {/* Torre: cornijas, relógio, janela do sino e o sino que balança */}
        {R(x - 7, y - 36, 14, 1, wallD)}
        {R(x - 8, y - 50, 16, 1, wallD)}
        <circle cx={x} cy={y - 30} r={3} fill="#fbf7ec" />
        <circle cx={x} cy={y - 30} r={2.2} fill="#ffffff" />
        {R(x - 0.3, y - 32, 0.6, 2, INK)}
        {R(x, y - 30.3, 1.6, 0.6, INK)}
        {R(x - 3, y - 47, 6, 8, '#2a3a44')}
        {R(x - 3, y - 47, 6, 1, '#fbf7ec')}
        <rect className="w-bell" x={x - 1.5} y={y - 45} width={3} height={3} fill="#f2b705" />
        {/* Agulha da torre com o brilho e a cruz */}
        {[6, 5, 4, 3, 2, 1].map((hw, i) => R(x, y - 54 - i * 2, hw, 2, '#5f879e'))}
        {R(x - 2, y - 67.5, 4, 1, '#f2b705')}
        {/* Rosácea e porta em arco */}
        <circle cx={x} cy={y - 18} r={2.6} fill="#fbf7ec" />
        <circle cx={x} cy={y - 18} r={1.8} fill={night ? NIGHT : '#d64545'} />
        {R(x - 0.3, y - 19.5, 0.6, 3, '#2f5fb3')}
        {R(x - 1.5, y - 18.3, 3, 0.6, '#2f5fb3')}
        {R(x - 5, y - 13, 10, 1, '#fbf7ec')}
        {R(x - 0.3, y - 12, 0.6, 12, '#4a2c17')}
        {/* Escadaria */}
        {R(x - 9, y, 18, 1, '#cfc6b0')}
        {R(x - 7, y + 1, 14, 1, '#bdb49a')}
      </g>
    ),
  };
}

function casarao(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const wall = '#cfe3ef';
  const roof = '#b5523b';
  const blue = '#2f5fb3';
  const g = night ? NIGHT : '#3d5560';
  const x0 = x - 22;
  const body: Part[] = [[x0, y - 28, 44, 28, wall], ...Array.from({ length: 7 }, (_, i) => [x0 - 2 + i * 2, y - 29 - i, 48 - i * 4, 1, roof] as Part)];
  return {
    body,
    details: [[x - 3, y - 11, 6, 11, '#6b4423']],
    sign: [x - 5, y - 46],
    under: (
      <g>
        {R(x0, y - 15, 44, 1, '#fbf7ec')}
        {R(x0, y - 3, 44, 3, shade(wall, -0.2))}
        {R(x0, y - 28, 2, 28, '#fbf7ec')}
        {R(x0 + 42, y - 28, 2, 28, '#fbf7ec')}
      </g>
    ),
    extra: (
      <g>
        {Array.from({ length: 7 }, (_, i) => R(x0 - 2 + i * 2, y - 29 - i, 48 - i * 4, 0.5, shade(roof, i % 2 ? -0.2 : 0.15)))}
        {/* Andar de cima: quatro janelas com sacadinha */}
        {[x0 + 4, x0 + 14, x0 + 26, x0 + 36].map((wx) => (
          <g key={wx}>
            <Win x={wx} y={y - 25} glass={g} shutter={blue} />
            {R(wx - 1, y - 19.5, 6, 0.6, INK)}
            {[0, 2, 4].map((d) => R(wx - 0.5 + d, y - 19, 0.5, 2, INK))}
          </g>
        ))}
        {/* Térreo: duas janelas de cada lado da porta em arco */}
        {[x0 + 4, x0 + 12, x0 + 28, x0 + 36].map((wx) => (
          <Win key={wx} x={wx} y={y - 11} glass={g} shutter={blue} />
        ))}
        {R(x - 4, y - 12, 8, 1, '#fbf7ec')}
        {R(x - 1, y - 9, 2, 5, '#8a5a2b')}
        {/* Placa com o livrinho aberto (a memória) */}
        {R(x - 4, y - 15.5, 8, 3, '#fdf6e3')}
        {R(x - 3, y - 15, 3, 2, '#d64545')}
        {R(x, y - 15, 3, 2, '#2f5fb3')}
        {R(x - 0.2, y - 15, 0.4, 2, INK)}
        {R(x - 8, y, 16, 1, '#cfc6b0')}
      </g>
    ),
  };
}

function forum(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const wall = '#ead9b4';
  const white = '#fbf7ec';
  const g = night ? NIGHT : '#4a5d6a';
  const x0 = x - 22;
  const body: Part[] = [[x0, y - 24, 44, 24, wall], [x0 - 2, y - 26, 48, 2, white], ...Array.from({ length: 6 }, (_, i) => [x - 14 + i * 2.4, y - 27 - i, 28 - i * 4.8, 1, white] as Part)];
  return {
    body,
    details: [[x - 4, y - 13, 8, 13, night ? '#a8742e' : '#5c3a1c']],
    sign: [x - 5, y - 43],
    under: (
      <g>
        {R(x0, y - 3, 44, 3, shade(wall, -0.18))}
        {[x0 + 3, x0 + 13, x0 + 27, x0 + 37].map((wx) => (
          <Win key={wx} x={wx} y={y - 20} w={4} h={7} glass={g} />
        ))}
      </g>
    ),
    extra: (
      <g>
        {/* Tímpano do frontão com o brasão */}
        {Array.from({ length: 5 }, (_, i) => R(x - 12 + i * 2.4, y - 27 - i, 24 - i * 4.8, 1, '#f1e7cf'))}
        {R(x - 1.5, y - 30, 3, 2, '#c9a75c')}
        {/* Colunas da entrada */}
        {[x - 8, x - 5, x + 3.5, x + 6.5].map((cx) => (
          <g key={cx}>
            {R(cx, y - 23, 1.8, 20, white)}
            {R(cx + 1.2, y - 23, 0.6, 20, '#d9d2bf')}
          </g>
        ))}
        {/* Faixas da exposição penduradas */}
        {R(x0 + 8, y - 22, 3, 7, '#d64545')}
        {R(x0 + 33, y - 22, 3, 7, '#12a3a0')}
        {R(x0 + 8.5, y - 20, 2, 1, '#ffffff')}
        {R(x0 + 33.5, y - 20, 2, 1, '#ffffff')}
        {/* Escadaria larga */}
        {R(x - 12, y, 24, 1, '#d9d2bf')}
        {R(x - 10, y + 1, 20, 1, '#c4bca6')}
      </g>
    ),
  };
}

function monumento(p: Place): HouseParts {
  const { x, y } = p;
  const stone = '#bdb6a3';
  const bronze = '#7f8f7a';
  const body: Part[] = [
    [x - 7, y - 4, 14, 4, stone],
    [x - 5, y - 13, 10, 9, '#d6cfbb'],
    [x - 3, y - 15, 6, 2, stone],
    // Estátua: vestido longo, braços, cabeça com a tiara
    [x - 3, y - 25, 6, 10, bronze],
    [x - 2, y - 29, 4, 4, bronze],
  ];
  return {
    body,
    details: [],
    sign: [x - 5, y - 42],
    under: (
      <g>
        {R(x - 3, y - 11, 6, 3, '#f1ece0')}
        {R(x - 2, y - 10, 4, 1, '#9a8e70')}
      </g>
    ),
    extra: (
      <g>
        {R(x - 2, y - 24, 1, 8, shade(bronze, 0.2))}
        {R(x + 3, y - 23, 2, 1, bronze)}
        {R(x + 4, y - 25, 1, 2, bronze)}
        {R(x - 1.5, y - 30, 3, 1, '#f2b705')}
        {R(x - 0.5, y - 31, 1, 1, '#f2b705')}
        {R(x - 1, y - 27, 0.6, 0.6, INK)}
        {R(x + 0.5, y - 27, 0.6, 0.6, INK)}
        {/* Canteiro de flores em volta */}
        {[-9, -7, -5, 5, 7, 9].map((d, i) => (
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
        {night && <ellipse cx={x} cy={y - 10} rx={10} ry={5} fill="#ffe9a8" opacity={0.25} />}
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
      </g>
    ),
  };
}

function anjos(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const wall = '#f6e1e8';
  const body: Part[] = [[x - 16, y - 20, 32, 20, wall], ...Array.from({ length: 8 }, (_, i) => [x - 17 + i * 2, y - 21 - i, 34 - i * 4, 1, '#9fb7d6'] as Part)];
  return {
    body,
    details: [[x - 3, y - 11, 6, 11, '#7a5a8a']],
    sign: [x - 5, y - 40],
    under: R(x - 16, y - 3, 32, 3, shade(wall, -0.18)),
    extra: (
      <g>
        {/* Asas de anjo sobre a porta */}
        {[-1, 1].map((s) => (
          <g key={s}>
            {[0, 1, 2, 3].map((i) => R(x + s * (3 + i * 1.6) - (s < 0 ? 1.6 : 0), y - 18 + i, 1.6, 4 - i * 0.6, '#ffffff'))}
          </g>
        ))}
        <circle cx={x} cy={y - 17} r={1.2} fill="#f2b705" />
        {[x - 12, x + 8].map((wx) => (
          <Win key={wx} x={wx} y={y - 14} glass={night ? NIGHT : '#5d6f86'} />
        ))}
      </g>
    ),
  };
}

function ruaPedras(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const g = night ? NIGHT : '#3d5560';
  const houses = [
    { x0: x - 26, w: 15, wall: '#f2d48a', roof: '#b5523b', door: '#2f7f8a' },
    { x0: x - 11, w: 22, wall: '#f7f4ea', roof: '#a84a32', door: '#2f5fb3' },
    { x0: x + 11, w: 15, wall: '#e8a0a0', roof: '#b5523b', door: '#3a6b3a' },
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
            {R(h.x0, y - 2, h.w, 2, shade(h.wall, -0.22))}
            {R(h.x0, y - (j === 1 ? 22 : 17), 1, j === 1 ? 20 : 15, '#fbf7ec')}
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
                  <Win x={h.x0 + 3} y={y - 19} glass={g} shutter={h.door} />
                  <Win x={h.x0 + h.w - 7} y={y - 19} glass={g} shutter={h.door} />
                  <Win x={h.x0 + 3} y={y - 10} glass={g} shutter={h.door} />
                  <Win x={h.x0 + h.w - 7} y={y - 10} glass={g} shutter={h.door} />
                  {R(mid - 2, y - 9, 4, 9, h.door)}
                </>
              ) : (
                <>
                  <Win x={h.x0 + 2} y={y - 13} w={3} h={5} glass={g} />
                  {R(h.x0 + h.w - 6, y - 10, 4, 10, h.door)}
                </>
              )}
            </g>
          );
        })}
        {/* Rua de pedra na frente, com a canaleta de água descendo pelo meio */}
        {Array.from({ length: 18 }, (_, i) => R(x - 26 + (i % 9) * 6 + (i > 8 ? 3 : 0), y + 1 + (i > 8 ? 2 : 0), 4, 1.6, i % 3 ? '#b9b2a0' : '#d8d2c2'))}
        <rect className="river-shine" x={x - 26} y={y + 2} width={52} height={0.8} fill="#7fd8d4" />
      </g>
    ),
  };
}

function torreCruz(p: Place, glass: string): HouseParts {
  const { x, y } = p;
  const night = glass === NIGHT;
  const white = '#f4f1e6';
  const body: Part[] = [[x - 8, y - 30, 16, 30, white], [x - 9, y - 32, 18, 2, white], ...[8, 6, 4, 2].map((hw, i) => [x - hw, y - 34 - i * 2, hw * 2, 2, '#b5523b'] as Part)];
  return {
    body,
    details: [[x - 5, y - 24, 10, 20, night ? '#5a3a1e' : '#3a2a20']],
    sign: [x - 5, y - 52],
    under: R(x - 8, y - 3, 16, 3, '#d9d2bf'),
    extra: (
      <g>
        {R(x - 0.5, y - 43, 1, 4, '#f2b705')}
        {R(x - 1.5, y - 42, 3, 1, '#f2b705')}
        {/* Arco da porta e a cruz escurecida lá dentro */}
        {R(x - 4, y - 25, 8, 1, white)}
        {R(x - 3, y - 26, 6, 1, white)}
        {R(x - 1, y - 22, 2, 15, '#5a3a24')}
        {R(x - 3.5, y - 19, 7, 2, '#5a3a24')}
        {R(x - 0.5, y - 22, 0.5, 15, '#8a5a3a')}
        {/* Velinhas acesas e fitas de promessa */}
        {[x - 4, x - 2, x + 2, x + 4].map((cx, i) => (
          <g key={cx}>
            {R(cx - 0.4, y - 6, 0.8, 2, '#fdf6e3')}
            <rect className="w-light" x={cx - 0.4} y={y - 7} width={0.8} height={1} fill="#ffb03a" style={{ animationDelay: `${-i * 0.3}s` }} />
          </g>
        ))}
        {['#d64545', '#2f5fb3', '#f2b705', '#3aa655', '#ffffff'].map((c, i) => R(x - 7 + i * 3, y - 29, 1, 3 + (i % 2), c))}
        {night && <ellipse cx={x} cy={y - 8} rx={8} ry={4} fill="#ffb03a" opacity={0.18} />}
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
