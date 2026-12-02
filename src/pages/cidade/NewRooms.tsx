import { memo, type ReactNode } from 'react';
import type { DayTime } from '../../components/Scene';
import { shade } from '../../lib/pixel';
import { Ambient, box, disc, FLOOR, rects, Steam, Sunbeam, View, VH, VW, type R } from './MestreRooms';
import { PixelText } from './sceneKit';

/*
 * O lado de dentro das casas dos novos Mestres do Saber (240×90, como os de MestreRooms.tsx).
 * - Ateliê da Alcione: o tear com o tapete crescendo e a lançadeira indo e vindo, mantas listradas na
 *   parede, o nicho de novelos, o macramê com a plantinha e as biojoias de sementes.
 * - Casa da Adália: a mesa comprida da associação, cestos, potes de doce, o pano "MULHERES RURAIS",
 *   chapéus de palha pendurados, girassóis e o café passando.
 * - Casa da Charola (João de Assis): a bandeira de São Sebastião na parede, a caixa e os pandeiros, a viola,
 *   os chapéus de fitas dos bastiões e as bandeirinhas no teto.
 * - Sala de ensaio da Renata: saias de chita no cabide, a saia rodando no manequim, chapéus de palha,
 *   a sanfona, o espelho com a barra e o cartaz do assum-preto.
 * - Espaço do Pérola Negra (Amaury): os tambores, as caixas de som pulsando, o mural da pérola,
 *   os panos estampados e as fotos das apresentações.
 * - Casa da Folia: o presépio com a estrela, a bandeira da Folia com fitas, a viola, a caixa, a sanfona
 *   e a janela para a Serra dos Barbosas.
 * - Barracão da Renascer (Mestre Carlinhos): a fantasia de plumas, o estandarte verde e branco com a
 *   estrela, os surdos empilhados, os tamborins e o brilho do paetê.
 * - Varanda do Seu Nerval: a vista da roça, as violas na parede, a cadeira de palha, o fogão a lenha
 *   aceso e o bule de café.
 * - Museu Pedra Branca (Dona Wilma): as vitrines com objetos antigos, os quadros, as pedras brancas nos
 *   pedestais, a placa do museu e o cordão de visitação.
 */

const INK = '#1b2b33';

/** Parede, viga do teto, barrado e chão de tábuas (o básico de todos os cômodos). */
function Shell({ wall, lower, trim, floor, plank, beam = '#8a5a2b', specks }: { wall: string; lower: string; trim: string; floor: string; plank: string; beam?: string; specks?: string }) {
  return (
    <g>
      <rect width={VW} height={FLOOR} fill={wall} />
      {specks && Array.from({ length: 40 }, (_, i) => <rect key={`sp${i}`} x={(i * 53) % VW} y={10 + ((i * 29) % 34)} width={2} height={1} fill={specks} />)}
      <rect width={VW} height={6} fill={beam} />
      <rect y={6} width={VW} height={1} fill={shade(beam, -0.25)} />
      <rect y={48} width={VW} height={16} fill={lower} />
      <rect y={47} width={VW} height={1} fill={trim} />
      <rect y={48} width={VW} height={1} fill={shade(lower, -0.2)} />
      <rect y={FLOOR} width={VW} height={VH - FLOOR} fill={floor} />
      {Array.from({ length: 4 }, (_, i) => (
        <rect key={`fl${i}`} y={FLOOR + 2 + i * 7} width={VW} height={1} fill={plank} />
      ))}
      {Array.from({ length: 12 }, (_, i) => (
        <rect key={`fv${i}`} x={i * 21 + (i % 2) * 9} y={FLOOR + 3 + (i % 3) * 7} width={1} height={6} fill={plank} />
      ))}
    </g>
  );
}

/** Janela com moldura de madeira e a vista (céu da hora, serra e, se for o caso, o terreiro). */
function Janela({ x, y, w, h, time, id, farm }: { x: number; y: number; w: number; h: number; time: DayTime; id: string; farm?: boolean }) {
  return (
    <g>
      {box(x - 2, y - 2, w + 4, h + 4, '#fbf7ee', `jw${id}`)}
      <View x={x} y={y} w={w} h={h} time={time} id={id} farm={farm} />
      {rects([[x + w / 2 - 1, y, 2, h, '#fbf7ee'], [x, y + h / 2, w, 1, '#fbf7ee']], `jx${id}`)}
      {box(x - 4, y + h + 2, w + 8, 2, '#8a5a2b', `js${id}`)}
    </g>
  );
}

/** Bandeirinhas atravessando o teto. */
function Bunting({ y, colors, from = 0, to = VW }: { y: number; colors: string[]; from?: number; to?: number }) {
  const n = Math.floor((to - from) / 6);
  return (
    <g>
      <path d={`M${from} ${y} Q${(from + to) / 2} ${y + 6} ${to} ${y}`} stroke="#5c3a1c" strokeWidth={0.6} fill="none" />
      {Array.from({ length: n }, (_, i) => {
        const t = (i + 0.5) / n;
        const x = from + (to - from) * t;
        const yy = y + 6 * 2 * t * (1 - t) * 2;
        return <path key={i} className="cw-sway" d={`M${x - 2} ${yy} H${x + 2} L${x} ${yy + 4} Z`} fill={colors[i % colors.length]} style={{ animationDuration: `${1.6 + (i % 3) * 0.4}s` }} />;
      })}
    </g>
  );
}

function Night({ time }: { time: DayTime }) {
  return time === 'night' ? <rect width={VW} height={VH} fill="#0d1b2e" opacity={0.2} /> : null;
}

/* ---- Ateliê da Alcione ---- */

const Loom = memo(function Loom({ time }: { time: DayTime }) {
  const warp = ['#d64545', '#f2b705', '#12a3a0', '#ec6a8c', '#3aa655', '#6b4fa0', '#e8772e'];
  return (
    <g>
      <Shell wall="#f7ece2" lower="#d9a7b8" trim="#fbf7ee" floor="#a0703e" plank="#8a5a2b" specks="#efdcd0" />
      <Janela x={64} y={14} w={26} h={22} time={time} id="tear" farm />
      {/* Mantas listradas penduradas na parede */}
      {[
        [110, ['#d64545', '#f2b705', '#12a3a0', '#fdf6e3']],
        [129, ['#6b4fa0', '#ec6a8c', '#f2b705', '#3aa655']],
      ].map(([x, cs], j) => (
        <g key={j}>
          {box(x as number, 12, 16, 26, '#fdf6e3', `mt${j}`)}
          {Array.from({ length: 12 }, (_, i) => (
            <rect key={i} x={x as number} y={13 + i * 2} width={16} height={1} fill={(cs as string[])[i % 4]} />
          ))}
          {Array.from({ length: 6 }, (_, i) => (
            <rect key={`f${i}`} x={(x as number) + 1 + i * 3} y={38} width={1} height={3} fill={(cs as string[])[0]} />
          ))}
        </g>
      ))}
      {/* O tear: estrutura de madeira, fios esticados, o tapete crescendo e a lançadeira */}
      {box(150, 14, 4, 50, '#8a5a2b', 'tl')}
      {box(202, 14, 4, 50, '#8a5a2b', 'tr')}
      {box(148, 12, 60, 3, '#6b4423', 'tt')}
      {box(152, 40, 52, 2, '#6b4423', 'tm')}
      {Array.from({ length: 24 }, (_, i) => (
        <rect key={`w${i}`} x={155 + i * 2} y={15} width={0.8} height={25} fill={warp[i % warp.length]} />
      ))}
      {Array.from({ length: 10 }, (_, i) => (
        <rect key={`tp${i}`} x={154} y={42 + i * 2} width={48} height={2} fill={warp[(i * 3) % warp.length]} />
      ))}
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={`tz${i}`} x={160 + i * 5} y={46 + (i % 2) * 6} width={3} height={2} fill="#fdf6e3" />
      ))}
      <g className="mz-roll">
        {box(166, 37, 16, 2, '#c58b4a', 'lanc')}
        {rects([[172, 37, 4, 2, '#f2b705']], 'lc')}
      </g>
      {/* Nicho de novelos */}
      {box(212, 14, 24, 30, '#c58b4a', 'nicho')}
      {[0, 1, 2].map((r) =>
        [0, 1].map((c) => (
          <g key={`${r}${c}`}>
            {rects([[214 + c * 11, 16 + r * 9, 9, 8, '#8a5a2b']], `nc${r}${c}`)}
            {disc(218 + c * 11, 21 + r * 9, 3, warp[(r * 2 + c) % warp.length], `nv${r}${c}`)}
          </g>
        )),
      )}
      {/* Macramê com a plantinha, entre a janela e as mantas */}
      <g className="cw-sway" style={{ animationDuration: '3.2s' }}>
        {rects([[100, 7, 1, 14, '#e9dcc2'], [96, 12, 1, 12, '#e9dcc2'], [104, 12, 1, 12, '#e9dcc2'], [97, 16, 7, 1, '#e9dcc2'], [98, 20, 5, 1, '#e9dcc2']], 'mc')}
        {box(96, 24, 9, 6, '#c4553a', 'mcv')}
        {rects([[95, 21, 11, 3, '#3aa655'], [94, 23, 2, 4, '#3aa655'], [105, 23, 2, 5, '#3aa655'], [99, 19, 3, 2, '#8cc63f']], 'mcp')}
      </g>
      {/* Mesinha com as biojoias de sementes */}
      {box(100, 52, 36, 3, '#8a5a2b', 'mb')}
      {rects([[102, 55, 2, 9, '#6b4423'], [132, 55, 2, 9, '#6b4423']], 'mbp')}
      {[104, 114, 124].map((x, j) => (
        <g key={x}>
          {Array.from({ length: 7 }, (_, i) => (
            <rect key={i} x={x + i} y={49 + Math.abs(3 - i) * 0.6} width={1} height={1} fill={['#8a3b2a', '#c4553a', '#3b2412', '#f2b705'][(i + j) % 4]} />
          ))}
        </g>
      ))}
      {/* Tapete tecido no chão */}
      <rect x={96} y={74} width={70} height={10} fill="#d64545" />
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={`tc${i}`} x={96} y={75 + i * 2} width={70} height={1} fill={warp[(i + 2) % warp.length]} />
      ))}
      {Array.from({ length: 14 }, (_, i) => (
        <rect key={`tf${i}`} x={96 + i * 5} y={84} width={1} height={2} fill="#fdf6e3" />
      ))}
      <Sunbeam x={66} y={36} w={22} time={time} />
      <Ambient />
      <Night time={time} />
    </g>
  );
});

/* ---- Casa da Adália ---- */

const Rural = memo(function Rural({ time }: { time: DayTime }) {
  return (
    <g>
      <Shell wall="#fbf3d6" lower="#7fb05a" trim="#fbf7ee" floor="#b5523b" plank="#9a4433" beam="#6b4423" specks="#f1e6c2" />
      <Janela x={70} y={14} w={26} h={22} time={time} id="rural" farm />
      {/* Pano da associação */}
      {box(110, 17, 64, 14, '#4f8a2b', 'pano')}
      <PixelText text="MULHERES" x={126} y={18.5} fill="#fdf6e3" />
      <PixelText text="RURAIS" x={130} y={24.5} fill="#f2b705" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={`pf${i}`} x={112 + i * 8} y={31} width={3} height={2} fill={i % 2 ? '#f2b705' : '#fdf6e3'} />
      ))}
      {/* Chapéus de palha pendurados */}
      {[186, 204, 222].map((x) => (
        <g key={x}>
          {rects([[x + 4, 9, 1, 4, '#6b4423']], `hp${x}`)}
          {box(x, 16, 10, 2, '#ecc96a', `ha${x}`)}
          {box(x + 2, 12, 6, 4, '#ecc96a', `hb${x}`)}
          {rects([[x + 2, 15, 6, 1, '#8a3b2a']], `hc${x}`)}
        </g>
      ))}
      {/* Prateleira com potes de doce e quitandas */}
      {box(186, 34, 48, 2, '#8a5a2b', 'prat')}
      {['#e8772e', '#c0392b', '#f2b705', '#8a5a2b', '#ec6a8c', '#3aa655'].map((c, i) => (
        <g key={c}>
          {box(188 + i * 7.5, 27, 5, 7, c, `pt${i}`)}
          {rects([[188 + i * 7.5, 26, 5, 1, '#fdf6e3'], [189 + i * 7.5, 29, 1, 3, '#ffffff']], `ptt${i}`)}
        </g>
      ))}
      {/* Mesa comprida com toalha xadrez, cestos e o café */}
      {box(100, 50, 84, 3, '#8a5a2b', 'mesa')}
      {Array.from({ length: 21 }, (_, i) => (
        <rect key={`tx${i}`} x={100 + i * 4} y={53} width={2} height={2} fill={i % 2 ? '#d64545' : '#fdf6e3'} />
      ))}
      {rects([[104, 55, 2, 9, '#6b4423'], [176, 55, 2, 9, '#6b4423']], 'mp')}
      {[108, 128].map((x, j) => (
        <g key={x}>
          {box(x, 42, 14, 8, j ? '#c58b4a' : '#d9a066', `cs${x}`)}
          {rects([[x, 45, 14, 1, '#8a5a2b'], [x + 4, 42, 1, 8, '#8a5a2b'], [x + 9, 42, 1, 8, '#8a5a2b'], [x + 2, 38, 1, 4, '#8a5a2b'], [x + 11, 38, 1, 4, '#8a5a2b'], [x + 2, 37, 10, 1, '#8a5a2b']], `cst${x}`)}
          {disc(x + 5, 41, 2, j ? '#f2b705' : '#e8c27a', `cb${x}`)}
          {disc(x + 9, 41, 2, j ? '#ec6a8c' : '#e8c27a', `cc${x}`)}
        </g>
      ))}
      {box(150, 42, 8, 8, '#2f5fb3', 'bule')}
      {rects([[158, 44, 3, 1, '#2f5fb3'], [150, 41, 8, 1, '#7fb8ff']], 'bl')}
      <Steam x={153} y={36} />
      {box(162, 46, 5, 4, '#fdf6e3', 'xic1')}
      {box(170, 46, 5, 4, '#fdf6e3', 'xic2')}
      {/* Girassóis no vaso */}
      {box(200, 52, 12, 12, '#c4553a', 'vaso')}
      {[
        [198, 40],
        [206, 37],
        [214, 42],
      ].map(([x, y]) => (
        <g key={x} className="cw-sway" style={{ animationDuration: `${2.6 + (x % 3) * 0.4}s` }}>
          {rects([[x, y + 3, 1, 52 - y - 3, '#3a8a35'], [x + 1, y + 6, 3, 1, '#3aa655']], `gs${x}`)}
          {disc(x, y, 4, '#f2b705', `gf${x}`)}
          {disc(x, y, 2, '#6b4423', `gm${x}`)}
        </g>
      ))}
      <Sunbeam x={72} y={36} w={22} time={time} />
      <Ambient />
      <Night time={time} />
    </g>
  );
});

/* ---- Casa da Charola ---- */

const Charola = memo(function Charola({ time }: { time: DayTime }) {
  const ribbons = ['#d64545', '#f2b705', '#2f5fb3', '#3aa655', '#ffffff', '#ec6a8c'];
  return (
    <g>
      <Shell wall="#f4f1e6" lower="#2f5fb3" trim="#fbf7ee" floor="#a0703e" plank="#8a5a2b" specks="#e9e4d4" />
      <Bunting y={8} colors={['#d64545', '#f2b705', '#2f5fb3', '#3aa655']} />
      {/* Bandeira de São Sebastião, com fitas */}
      <g className="cw-sway" style={{ animationDuration: '3s' }}>
        {box(118, 12, 2, 46, '#8a5a2b', 'mastro')}
        {box(120, 14, 30, 24, '#d64545', 'band')}
        {rects([[120, 14, 30, 1, '#f2b705'], [120, 37, 30, 1, '#f2b705']], 'bb')}
        {box(130, 18, 10, 16, '#fdf6e3', 'quadro')}
        {rects([[134, 20, 2, 2, '#e0ac69'], [133, 22, 4, 8, '#e0ac69'], [134, 22, 2, 1, '#8a3b2a'], [131, 23, 1, 6, '#5c3a1c'], [139, 23, 1, 6, '#5c3a1c'], [132, 31, 6, 1, '#3aa655']], 'santo')}
        {ribbons.map((c, i) => (
          <rect key={c} x={121 + i * 5} y={38} width={2} height={8 + (i % 3) * 3} fill={c} />
        ))}
      </g>
      {/* Chapéus dos bastiões com fitas, nos ganchos */}
      {[162, 184].map((x, j) => (
        <g key={x}>
          {rects([[x + 6, 10, 1, 4, '#6b4423']], `hg${x}`)}
          {box(x, 16, 13, 3, j ? '#f2b705' : '#d64545', `hb${x}`)}
          {box(x + 3, 12, 7, 4, j ? '#f2b705' : '#d64545', `ht${x}`)}
          {rects([[x + 5, 13, 3, 2, '#ffffff']], `hm${x}`)}
          {ribbons.map((c, i) => (
            <rect key={c} className="cw-sway" x={x + 1 + i * 2} y={19} width={1} height={6 + (i % 3) * 2} fill={c} style={{ animationDuration: `${1.4 + i * 0.2}s` }} />
          ))}
        </g>
      ))}
      {/* Viola pendurada */}
      {box(210, 12, 3, 16, '#6b4423', 'vb')}
      {box(205, 28, 13, 12, '#c58b4a', 'vc')}
      {disc(211, 33, 2, INK, 'vh')}
      {/* Caixa (tambor) e pandeiros no banco */}
      {box(150, 54, 56, 3, '#8a5a2b', 'banco')}
      {rects([[152, 57, 2, 7, '#6b4423'], [202, 57, 2, 7, '#6b4423']], 'bp')}
      {box(156, 42, 16, 12, '#d64545', 'caixa')}
      {rects([[156, 42, 16, 2, '#fdf6e3'], [156, 52, 16, 1, '#f2b705'], ...[0, 1, 2, 3].map((i) => [158 + i * 4, 44, 1, 8, '#f2b705'] as R)], 'cx')}
      {[180, 194].map((x) => (
        <g key={x}>
          {disc(x, 49, 5, '#c58b4a', `pd${x}`)}
          {disc(x, 49, 4, '#fdf6e3', `pi${x}`)}
          {[-4, 4].map((d) => (
            <rect key={d} x={x + d - 0.5} y={48} width={1} height={2} fill="#cfd8dc" />
          ))}
        </g>
      ))}
      {/* Altarzinho com a vela */}
      {box(76, 30, 24, 3, '#8a5a2b', 'alt')}
      {box(84, 20, 8, 10, '#fdf6e3', 'imag')}
      {rects([[87, 22, 2, 2, '#e0ac69'], [86, 24, 4, 5, '#d64545']], 'img')}
      {rects([[96, 26, 2, 4, '#fdf6e3']], 'vel')}
      <rect className="mz-fire" x={96} y={24} width={2} height={2} fill="#ffb03a" />
      <Ambient />
      <Night time={time} />
    </g>
  );
});

/* ---- Sala de ensaio da Renata ---- */

const Danca = memo(function Danca({ time }: { time: DayTime }) {
  const chita = ['#d64545', '#f2b705', '#3aa655', '#ec6a8c', '#2f5fb3'];
  return (
    <g>
      <Shell wall="#efe4f7" lower="#b77fd8" trim="#fbf7ee" floor="#c58b4a" plank="#a0703e" />
      <Bunting y={8} colors={chita} />
      {/* Espelho de ensaio com a barra */}
      {box(96, 12, 70, 34, '#cfe6ee', 'esp')}
      {rects([[98, 14, 8, 30, '#e8f6fa'], [112, 14, 3, 30, '#e8f6fa']], 'br')}
      {box(94, 38, 74, 2, '#8a5a2b', 'barra')}
      {/* Cartaz do assum-preto */}
      {box(66, 14, 20, 24, '#fdf6e3', 'cart')}
      {rects([[70, 24, 8, 5, '#14110f'], [77, 22, 4, 4, '#14110f'], [80, 23, 2, 1, '#f2b705'], [68, 27, 3, 2, '#14110f'], [72, 29, 1, 3, '#5c3a1c'], [75, 29, 1, 3, '#5c3a1c'], [68, 33, 16, 1, '#3aa655'], [70, 16, 12, 2, '#d64545']], 'ap')}
      {/* Cabideiro com saias de chita */}
      {box(176, 14, 56, 2, '#8a5a2b', 'cab')}
      {rects([[178, 16, 2, 48, '#6b4423'], [228, 16, 2, 48, '#6b4423']], 'cp')}
      {[0, 1, 2, 3].map((i) => (
        <g key={i} className="cw-sway" style={{ animationDuration: `${2.4 + i * 0.3}s` }}>
          {rects([[186 + i * 11, 16, 1, 3, INK]], `sg${i}`)}
          <path d={`M${183 + i * 11} 19 H${191 + i * 11} L${195 + i * 11} 40 H${179 + i * 11} Z`} fill={chita[i]} stroke={INK} strokeWidth={0.6} />
          {Array.from({ length: 5 }, (_, j) => (
            <rect key={j} x={182 + i * 11 + j * 3} y={24 + (j % 2) * 7} width={1.5} height={1.5} fill={chita[(i + j + 1) % 5]} />
          ))}
        </g>
      ))}
      {/* Manequim com a saia rodando */}
      {box(140, 46, 4, 18, '#6b4423', 'mq')}
      <g className="mz-spin" style={{ transformOrigin: '142px 50px' }}>
        <path d="M136 44 H148 L156 58 H128 Z" fill="#d64545" stroke={INK} strokeWidth={0.6} />
        {[130, 136, 142, 148].map((x, i) => (
          <rect key={x} x={x} y={52 + (i % 2) * 2} width={2} height={2} fill={chita[(i + 1) % 5]} />
        ))}
      </g>
      {/* Sanfona na cadeira e chapéus de palha */}
      {box(102, 46, 20, 3, '#8a5a2b', 'cad')}
      {rects([[103, 49, 2, 15, '#6b4423'], [119, 49, 2, 15, '#6b4423'], [102, 30, 2, 16, '#6b4423']], 'cd')}
      {box(105, 34, 14, 12, '#d64545', 'sanf')}
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={`sf${i}`} x={107 + i * 2} y={34} width={1} height={12} fill="#8f2a2a" />
      ))}
      {rects([[105, 36, 2, 8, '#fdf6e3'], [117, 36, 2, 8, '#14110f']], 'tec')}
      {[60, 74].map((x) => (
        <g key={x}>
          {box(x, 60, 12, 2, '#ecc96a', `cha${x}`)}
          {box(x + 3, 56, 6, 4, '#ecc96a', `chb${x}`)}
          {rects([[x + 3, 59, 6, 1, '#d64545']], `chc${x}`)}
        </g>
      ))}
      <Ambient />
      <Night time={time} />
    </g>
  );
});

/* ---- Espaço do Pérola Negra ---- */

const Perola = memo(function Perola({ time }: { time: DayTime }) {
  const print = ['#f2b705', '#d64545', '#3aa655', '#1b2b33'];
  return (
    <g>
      <Shell wall="#3b2a1e" lower="#6b4423" trim="#f2b705" floor="#5c3a1c" plank="#4a2c17" beam="#2a1d14" />
      {/* Mural da pérola com brilho */}
      {disc(130, 24, 14, '#2a1d14', 'm0')}
      {disc(130, 24, 12, '#f2b705', 'm1')}
      {disc(130, 24, 9, '#fdf6e3', 'm2')}
      {disc(127, 21, 3, '#ffffff', 'm3')}
      <rect className="mz-neon" x={124} y={17} width={2} height={2} fill="#ffffff" />
      {/* Panos estampados nos dois lados */}
      {[96, 160].map((x, j) => (
        <g key={x}>
          {box(x, 10, 18, 36, print[j], `pn${x}`)}
          {Array.from({ length: 6 }, (_, r) =>
            Array.from({ length: 3 }, (_, c) => <rect key={`${r}${c}`} x={x + 2 + c * 6 + (r % 2) * 3} y={12 + r * 6} width={3} height={3} fill={print[(r + c + j + 1) % 4]} />),
          )}
        </g>
      ))}
      {/* Fotos das apresentações */}
      {[190, 210].map((x, j) => (
        <g key={x}>
          {box(x, 14, 16, 12, '#fdf6e3', `ft${x}`)}
          {rects([[x + 1, 15, 14, 10, j ? '#d9739a' : '#6cc4ea'], [x + 4, 19, 2, 5, '#4f2c10'], [x + 8, 18, 2, 6, '#4f2c10'], [x + 11, 20, 2, 4, '#4f2c10'], [x + 3, 18, 4, 1, '#f2b705']], `fi${x}`)}
        </g>
      ))}
      {/* Caixas de som pulsando */}
      {[66, 210].map((x) => (
        <g key={x}>
          {box(x, 34, 18, 28, '#1f1f22', `cx${x}`)}
          <g className="mz-woofer">{disc(x + 9, 52, 6, '#3c4a52', `wf${x}`)}</g>
          {disc(x + 9, 52, 2, '#9aa5ad', `wc${x}`)}
          {disc(x + 9, 40, 3, '#3c4a52', `tw${x}`)}
        </g>
      ))}
      {/* Tambores (atabaques) */}
      {[
        [104, 18, 26],
        [124, 16, 22],
        [142, 14, 18],
      ].map(([x, w, h], i) => (
        <g key={x}>
          {box(x, 64 - h, w, h, i % 2 ? '#c58b4a' : '#a0703e', `tb${x}`)}
          {rects([[x, 64 - h, w, 2, '#f4efe2'], [x, 70 - h, w, 1, '#d64545'], [x, 74 - h, w, 1, '#f2b705'], ...Array.from({ length: 4 }, (_, k) => [x + 2 + k * (w / 4), 66 - h, 1, h - 4, '#6b4423'] as R)], `tbd${x}`)}
        </g>
      ))}
      <g className="mz-notes">
        {[0, 1, 2].map((i) => (
          <g key={i} style={{ animationDelay: `${-i * 0.9}s` }}>
            {rects([[118 + i * 10, 30, 2, 2, '#f2b705'], [119 + i * 10, 26, 1, 4, '#f2b705']], `nt${i}`)}
          </g>
        ))}
      </g>
      {/* Luz de palco */}
      {time !== 'day' && <rect width={VW} height={VH} fill="#f2b705" opacity={0.05} />}
      <Ambient />
      <Night time={time} />
    </g>
  );
});

/* ---- Casa da Folia ---- */

const Folia = memo(function Folia({ time }: { time: DayTime }) {
  const fitas = ['#d64545', '#f2b705', '#3aa655', '#ec6a8c', '#ffffff', '#2f5fb3'];
  return (
    <g>
      <Shell wall="#eef4fa" lower="#7fa3c8" trim="#fbf7ee" floor="#b5523b" plank="#9a4433" beam="#6b4423" specks="#dfe8f0" />
      <Janela x={66} y={14} w={28} h={22} time={time} id="folia" farm />
      {/* Bandeira da Folia de Reis com as fitas e a estrela */}
      <g className="cw-sway" style={{ animationDuration: '3.4s' }}>
        {box(110, 10, 2, 40, '#8a5a2b', 'm')}
        {box(112, 12, 26, 22, '#1f6fb3', 'bd')}
        {rects([[112, 12, 26, 1, '#f2b705'], [112, 33, 26, 1, '#f2b705']], 'bdb')}
        {box(119, 16, 12, 14, '#fdf6e3', 'bq')}
        {rects([[124, 18, 2, 2, '#f2b705'], [121, 22, 8, 1, '#c58b4a'], [122, 23, 6, 5, '#e9d9c2'], [124, 24, 2, 2, '#e0ac69']], 'pres')}
        {fitas.map((c, i) => (
          <rect key={c} x={113 + i * 4} y={34} width={2} height={10 + (i % 3) * 4} fill={c} />
        ))}
      </g>
      {/* Presépio na mesinha, com a estrela brilhando */}
      {box(150, 46, 46, 3, '#8a5a2b', 'mesa')}
      {rects([[152, 49, 2, 15, '#6b4423'], [192, 49, 2, 15, '#6b4423']], 'mp')}
      {box(158, 34, 30, 12, '#c58b4a', 'gruta')}
      {rects([[160, 36, 26, 10, '#8a5a2b'], [170, 40, 6, 3, '#ecc96a'], [172, 39, 2, 2, '#e0ac69'], [163, 38, 3, 8, '#2f5fb3'], [180, 38, 3, 8, '#8a3b2a'], [164, 36, 1, 2, '#e0ac69'], [181, 36, 1, 2, '#e0ac69']], 'pr')}
      <g className="mz-neon">{rects([[172, 26, 2, 6, '#f2b705'], [170, 28, 6, 2, '#f2b705'], [172.5, 24, 1, 2, '#fff3b0']], 'est')}</g>
      {/* Instrumentos: viola na parede, caixa e sanfona no chão */}
      {box(212, 12, 3, 16, '#6b4423', 'vb')}
      {box(207, 28, 13, 12, '#c58b4a', 'vc')}
      {disc(213, 33, 2, INK, 'vh')}
      {box(204, 50, 16, 14, '#1f6fb3', 'caixa')}
      {rects([[204, 50, 16, 2, '#fdf6e3'], [204, 62, 16, 1, '#f2b705'], [206, 52, 1, 10, '#f2b705'], [211, 52, 1, 10, '#f2b705'], [216, 52, 1, 10, '#f2b705']], 'cx')}
      {box(28, 50, 18, 14, '#d64545', 'sanf')}
      {Array.from({ length: 7 }, (_, i) => (
        <rect key={`s${i}`} x={30 + i * 2} y={50} width={1} height={14} fill="#8f2a2a" />
      ))}
      {/* Chapéus enfeitados no gancho */}
      {[30, 48].map((x, j) => (
        <g key={x}>
          {box(x, 18, 12, 3, j ? '#f2b705' : '#ec6a8c', `ch${x}`)}
          {box(x + 3, 14, 6, 4, j ? '#f2b705' : '#ec6a8c', `ct${x}`)}
          {fitas.map((c, i) => (
            <rect key={c} className="cw-sway" x={x + i * 2} y={21} width={1} height={5 + (i % 3) * 2} fill={c} style={{ animationDuration: `${1.4 + i * 0.25}s` }} />
          ))}
        </g>
      ))}
      <Sunbeam x={68} y={36} w={24} time={time} />
      <Ambient />
      <Night time={time} />
    </g>
  );
});

/* ---- Barracão da Renascer ---- */

const Samba = memo(function Samba({ time }: { time: DayTime }) {
  return (
    <g>
      <Shell wall="#d9d6ce" lower="#1f8a4c" trim="#ffffff" floor="#8d969c" plank="#7a838a" beam="#5c6970" specks="#c9c6be" />
      {/* Blocos de concreto aparente */}
      {Array.from({ length: 6 }, (_, r) => Array.from({ length: 15 }, (_, c) => <rect key={`b${r}${c}`} x={c * 16 + (r % 2) * 8} y={8 + r * 7} width={1} height={6} fill="#c4c1b8" />))}
      <Bunting y={8} colors={['#1f8a4c', '#ffffff']} />
      {/* Estandarte da escola com a estrela */}
      <g className="cw-sway" style={{ animationDuration: '3s' }}>
        {box(100, 10, 30, 2, '#c9a227', 'eh')}
        <path d="M102 12 H128 V40 L115 48 L102 40 Z" fill="#1f8a4c" stroke={INK} strokeWidth={0.8} />
        <path d="M105 14 H125 V38 L115 44 L105 38 Z" fill="#ffffff" />
        {rects([[114, 20, 2, 10, '#f2b705'], [110, 24, 10, 2, '#f2b705'], [112, 22, 6, 6, '#f2b705']], 'st')}
        {rects([[105, 34, 20, 2, '#1f8a4c']], 'sf')}
      </g>
      {/* Fantasia de plumas no manequim, com brilho de paetê */}
      {box(156, 44, 4, 20, '#6b4423', 'mq')}
      <g className="cw-sway" style={{ animationDuration: '2.6s' }}>
        {Array.from({ length: 9 }, (_, i) => {
          const a = ((i - 4) / 4) * 1.1;
          const x2 = 158 + Math.sin(a) * 26;
          const y2 = 34 - Math.cos(a) * 24;
          return <line key={i} x1={158} y1={34} x2={x2} y2={y2} stroke={i % 2 ? '#1f8a4c' : '#f4f4f4'} strokeWidth={3} strokeLinecap="round" />;
        })}
      </g>
      {box(150, 30, 16, 16, '#1f8a4c', 'corpo')}
      {rects([[150, 30, 16, 2, '#f2b705'], [152, 36, 12, 1, '#f2b705'], [152, 40, 12, 1, '#f2b705']], 'cp')}
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} className="mz-neon" x={152 + i * 4} y={33 + (i % 2) * 4} width={1} height={1} fill="#ffffff" style={{ animationDelay: `${-i * 0.5}s` }} />
      ))}
      {/* Surdos empilhados e tamborins */}
      {[
        [190, 44, 20],
        [212, 44, 20],
        [200, 26, 18],
      ].map(([x, y, w], i) => (
        <g key={i}>
          {box(x, y, w, 18, i === 2 ? '#1f8a4c' : '#e9eef2', `sd${i}`)}
          {rects([[x, y, w, 2, '#c9c9c9'], [x, y + 16, w, 2, '#c9c9c9'], ...[0, 1, 2, 3].map((k) => [x + 2 + k * (w / 4), y + 2, 1, 14, '#9aa5ad'] as R)], `sdd${i}`)}
        </g>
      ))}
      {[70, 86].map((x) => (
        <g key={x}>
          {disc(x, 56, 6, INK, `tbo${x}`)}
          {disc(x, 56, 5, '#f2b705', `tb${x}`)}
          {disc(x, 56, 4, '#f4f4f4', `tbi${x}`)}
        </g>
      ))}
      {/* Confete no chão */}
      {Array.from({ length: 30 }, (_, i) => (
        <rect key={`cf${i}`} x={(i * 37) % VW} y={FLOOR + 2 + ((i * 13) % 22)} width={1} height={1} fill={['#1f8a4c', '#f2b705', '#ffffff', '#d64545'][i % 4]} />
      ))}
      <Ambient />
      <Night time={time} />
    </g>
  );
});

/* ---- Varanda do Seu Nerval ---- */

const Varanda = memo(function Varanda({ time }: { time: DayTime }) {
  return (
    <g>
      {/* Vista aberta da roça por trás do guarda-corpo */}
      <View x={0} y={0} w={VW} h={FLOOR} time={time} id="varanda" farm />
      <rect width={VW} height={6} fill="#6b4423" />
      {rects([[0, 6, VW, 1, '#4a2c17']], 'vg')}
      {[0, 80, 160, 236].map((x) => (
        <g key={x}>{box(x, 6, 4, FLOOR - 6, '#8a5a2b', `est${x}`)}</g>
      ))}
      {box(0, 46, VW, 2, '#8a5a2b', 'guarda')}
      {Array.from({ length: 40 }, (_, i) => (
        <rect key={`gp${i}`} x={i * 6 + 2} y={48} width={2} height={16} fill="#a0703e" />
      ))}
      {/* Chão de cimento vermelho */}
      <rect y={FLOOR} width={VW} height={VH - FLOOR} fill="#b5523b" />
      {rects([[0, FLOOR, VW, 1, '#8f3e2c'], [0, 74, VW, 1, '#a24a35'], [0, 84, VW, 1, '#a24a35']], 'ch')}
      {/* Parede da casa com as violas penduradas */}
      {box(176, 8, 62, 56, '#f1e3c4', 'parede')}
      {[186, 212].map((x, j) => (
        <g key={x}>
          {rects([[x + 5, 10, 1, 3, INK]], `pg${x}`)}
          {box(x + 4, 12, 3, 16, '#6b4423', `vb${x}`)}
          {box(x, 28, 11, 9, j ? '#c58b4a' : '#a0703e', `vc${x}`)}
          {box(x + 1, 36, 9, 8, j ? '#c58b4a' : '#a0703e', `vd${x}`)}
          {disc(x + 5, 34, 2, INK, `vh${x}`)}
          {rects([[x + 3, 40, 5, 1, '#6b4423']], `vp${x}`)}
        </g>
      ))}
      {/* Fogão a lenha aceso, com a chaleira */}
      {box(186, 48, 44, 16, '#d9cdb8', 'fogao')}
      {box(188, 44, 40, 4, '#3c4a52', 'chapa')}
      {rects([[196, 54, 10, 8, '#2a1a12']], 'boca')}
      <g className="mz-fire">{rects([[198, 57, 2, 4, '#ff8a3a'], [201, 55, 2, 6, '#ffb03a'], [204, 58, 1, 3, '#ff8a3a']], 'fogo')}</g>
      {box(212, 37, 10, 7, '#3c4a52', 'chal')}
      <Steam x={216} y={31} />
      {/* Cadeira de palha com a viola encostada */}
      {box(110, 44, 22, 3, '#c58b4a', 'assento')}
      {rects([[110, 47, 2, 17, '#8a5a2b'], [130, 47, 2, 17, '#8a5a2b'], [110, 26, 2, 18, '#8a5a2b'], [130, 26, 2, 18, '#8a5a2b']], 'cd')}
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={`pa${i}`} x={112} y={28 + i * 3} width={18} height={2} fill={i % 2 ? '#d9a066' : '#ecc96a'} />
      ))}
      {box(136, 28, 3, 22, '#6b4423', 'vn')}
      {box(132, 48, 11, 10, '#c58b4a', 'vcorpo')}
      {disc(137, 53, 2, INK, 'vbo')}
      {/* Cachorrinho cochilando */}
      {rects([[60, 74, 12, 5, INK], [57, 71, 6, 5, INK]], 'dgo')}
      {rects([[61, 75, 10, 3, '#c9762b'], [58, 72, 4, 3, '#c9762b'], [58, 71, 1, 1, '#8a4a1e'], [59, 73, 1, 1, INK]], 'dg')}
      <g className="mz-tail">{rects([[72, 74, 1, 2, '#c9762b'], [73, 73, 1, 2, '#c9762b']], 'dt')}</g>
      <Ambient />
      <Night time={time} />
    </g>
  );
});

/* ---- Museu Pedra Branca ---- */

const Museu = memo(function Museu({ time }: { time: DayTime }) {
  const tiles: ReactNode[] = [];
  for (let r = 0; r < 4; r++) for (let c = 0; c < 30; c++) if ((r + c) % 2 === 0) tiles.push(<rect key={`t${r}${c}`} x={c * 8} y={FLOOR + r * 7} width={8} height={7} fill="#e4e2dc" />);
  return (
    <g>
      <Shell wall="#f4f2ea" lower="#5b6fa8" trim="#ffffff" floor="#b9b6ad" plank="#b9b6ad" beam="#8a8f88" />
      {tiles}
      {/* Placa do museu */}
      {box(96, 9, 52, 9, '#5b6fa8', 'placa')}
      <PixelText text="MUSEU" x={100} y={11} fill="#ffffff" />
      <PixelText text="PEDRA" x={122} y={11} fill="#f2b705" />
      {/* Quadros */}
      {[
        [64, 22, '#6cc4ea', '#3aa655'],
        [160, 22, '#ffcf8a', '#c4553a'],
        [184, 20, '#b8d8ec', '#5b6fa8'],
      ].map(([x, y, sky, land], i) => (
        <g key={i}>
          {box(x as number, y as number, 18, 14, '#c9a227', `q${i}`)}
          {rects([[(x as number) + 2, (y as number) + 2, 14, 10, sky as string], [(x as number) + 2, (y as number) + 8, 14, 4, land as string], [(x as number) + 10, (y as number) + 4, 3, 3, '#fff3b0']], `qi${i}`)}
        </g>
      ))}
      {/* Vitrines com objetos antigos */}
      {[
        [100, 'radio'],
        [126, 'ferro'],
      ].map(([x, kind]) => (
        <g key={x as number}>
          {box(x as number, 44, 20, 20, '#8a5a2b', `pd${x}`)}
          {box((x as number) + 1, 28, 18, 16, '#d6eef5', `vt${x}`)}
          {rects([[(x as number) + 2, 29, 4, 14, '#ffffff']], `vr${x}`)}
          {kind === 'radio'
            ? rects([[(x as number) + 5, 34, 10, 8, '#8a5a2b'], [(x as number) + 6, 35, 5, 4, '#e9d9c2'], [(x as number) + 12, 36, 2, 2, '#c9a227'], [(x as number) + 9, 31, 1, 3, INK]], `ob${x}`)
            : rects([[(x as number) + 5, 38, 10, 4, '#3c4a52'], [(x as number) + 7, 35, 6, 3, '#3c4a52'], [(x as number) + 8, 34, 4, 1, '#8a5a2b']], `ob${x}`)}
        </g>
      ))}
      {/* Pedras brancas nos pedestais, com brilho */}
      {[160, 190, 216].map((x, i) => (
        <g key={x}>
          {box(x, 48, 14, 16, '#e4e2dc', `pe${x}`)}
          {disc(x + 7, 43, 5 - (i % 2), '#ffffff', `pw${x}`)}
          {disc(x + 6, 42, 2, '#f4f4f0', `pl${x}`)}
          <rect className="mz-neon" x={x + 4} y={40} width={1} height={1} fill="#e8f4ff" style={{ animationDelay: `${-i * 0.7}s` }} />
        </g>
      ))}
      {/* Cordão de visitação */}
      {[30, 70].map((x) => (
        <g key={x}>
          {box(x, 62, 3, 14, '#c9a227', `cs${x}`)}
          {box(x - 1, 60, 5, 2, '#c9a227', `ct${x}`)}
        </g>
      ))}
      <path d="M32 64 Q51 72 71 64" stroke="#c0392b" strokeWidth={1.4} fill="none" />
      <Ambient />
      <Night time={time} />
    </g>
  );
});

/** Cômodos das casas novas (centro do enquadramento no celular e a cor do chão que continua embaixo do quiz). */
export const NEW_ROOMS = {
  tear: { fx: 150, floor: '#8a5a2b', Scene: Loom },
  rural: { fx: 150, floor: '#9a4433', Scene: Rural },
  charola: { fx: 150, floor: '#8a5a2b', Scene: Charola },
  danca: { fx: 150, floor: '#a0703e', Scene: Danca },
  perola: { fx: 140, floor: '#4a2c17', Scene: Perola },
  folia: { fx: 150, floor: '#9a4433', Scene: Folia },
  samba: { fx: 160, floor: '#7a838a', Scene: Samba },
  viola: { fx: 150, floor: '#a24a35', Scene: Varanda },
  museu: { fx: 150, floor: '#b9b6ad', Scene: Museu },
};
