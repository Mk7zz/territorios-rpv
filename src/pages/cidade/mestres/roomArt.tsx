import { useId, type ReactNode } from 'react';
import { Pixels, type DayTime } from '../../../components/Scene';
import { fromAscii, outline, seeded, shade, toRuns } from '../../../lib/pixel';

export const ROOM_WIDTH = 240;
export const ROOM_HEIGHT = 90;
const FLOOR_Y = 64;

export type PixelRect = [x: number, y: number, width: number, height: number, color: string];
export const paint = (rectangles: readonly PixelRect[]) => rectangles.map(([x, y, width, height, color], i) => (
  <rect key={i} x={x} y={y} width={width} height={height} fill={color} />
));

export interface RoomTheme {
  wall: string;
  wallShade: string;
  panel: string;
  wood: string;
  woodLight: string;
  floor: string;
  floorLine: string;
  accent: string;
}

const plasterSeed = seeded(769);
const plasterMarks = Array.from({ length: 62 }, () => ({
  x: 6 + Math.floor(plasterSeed() * 225),
  y: 11 + Math.floor(plasterSeed() * 37),
  width: 1 + Math.floor(plasterSeed() * 3),
}));

const floorSeed = seeded(361);
const floorMarks = Array.from({ length: 58 }, () => ({
  x: Math.floor(floorSeed() * 229),
  y: 67 + Math.floor(floorSeed() * 22),
  width: 2 + Math.floor(floorSeed() * 9),
}));

function Floor({ theme, surface }: { theme: RoomTheme; surface: 'boards' | 'tile' }) {
  const seams = [67, 72, 78, 86, 90];
  return (
    <g>
      <rect y={FLOOR_Y} width={ROOM_WIDTH} height={ROOM_HEIGHT - FLOOR_Y} fill={theme.floor} />
      {seams.slice(0, -1).map((y, row) => (
        <g key={y}>
          <rect y={y} width={ROOM_WIDTH} height={1} fill={theme.floorLine} opacity={0.78} />
          <rect y={y + 1} width={ROOM_WIDTH} height={1} fill={theme.woodLight} opacity={0.22} />
          {Array.from({ length: 12 }, (_, i) => {
            const tile = surface === 'tile';
            const x = tile ? i * 22 - Math.round((120 - i * 22) * row * 0.08) : i * 23 + (row % 2) * 12;
            const nextY = seams[row + 1];
            return (
              <g key={i}>
                {tile && (i + row) % 2 === 0 && <rect x={x + 1} y={y + 1} width={21 + row * 2} height={nextY - y - 1} fill={theme.floorLine} opacity={0.22} />}
                <rect x={x} y={y + 1} width={1} height={nextY - y - 1} fill={theme.floorLine} opacity={0.68} />
              </g>
            );
          })}
        </g>
      ))}
      {floorMarks.map(({ x, y, width }, i) => (
        <rect key={i} x={x} y={y} width={surface === 'tile' ? Math.min(width, 3) : width} height={1} fill={i % 3 ? theme.floorLine : theme.woodLight} opacity={surface === 'tile' ? 0.16 : 0.23} />
      ))}
      <rect y={FLOOR_Y} width={ROOM_WIDTH} height={2} fill={theme.floorLine} opacity={0.72} />
    </g>
  );
}

/** Vidro de uma janela por onde entra luz no cômodo: x, y, largura e altura. */
export type Light = readonly [x: number, y: number, w: number, h: number];
/** Luminária pendurada no teto, no mesmo x, y passado ao RoomLamp. */
export type Lamp = readonly [x: number, y: number];

/**
 * A luz do cômodo, por cima de tudo: o feixe que sai de cada janela até o chão (sol de manhã, sol
 * alaranjado à tarde, luar azulado à noite), a mancha clara no piso com a sombra do caixilho, a poeira
 * brilhando dentro do feixe, a sombra do teto, a sombra onde a parede encontra o chão e os cantos
 * mais escuros (para o meio do cômodo, onde está o Mestre, ficar em destaque).
 */
function Atmosphere({ time, light, lamps }: { time: DayTime; light: readonly Light[]; lamps: readonly Lamp[] }) {
  const id = useId();
  const night = time === 'night';
  const dusk = time === 'dusk';
  const beam = night ? '#a9c2ff' : dusk ? '#ffb066' : '#fff1c2';
  const power = night ? 0.18 : dusk ? 0.26 : 0.28;
  // Onde fica a luz de cada luminária: um pouco abaixo da cúpula, espalhando mais para baixo.
  const pools = lamps.map(([x, y]) => ({ cx: x + 4, cy: y + 24 }));
  return (
    <g pointerEvents="none">
      <defs>
        <radialGradient id={`${id}h`}>
          <stop offset="0" stopColor="#000" />
          <stop offset="0.45" stopColor="#000" stopOpacity={0.7} />
          <stop offset="1" stopColor="#000" stopOpacity={0} />
        </radialGradient>
        <radialGradient id={`${id}w`}>
          <stop offset="0" stopColor="#ffd48c" stopOpacity={night ? 0.3 : 0.16} />
          <stop offset="0.5" stopColor="#ffc070" stopOpacity={night ? 0.12 : 0.06} />
          <stop offset="1" stopColor="#ffb060" stopOpacity={0} />
        </radialGradient>
        {night && (
          <mask id={`${id}m`} maskUnits="userSpaceOnUse" x={0} y={0} width={ROOM_WIDTH} height={ROOM_HEIGHT}>
            <rect width={ROOM_WIDTH} height={ROOM_HEIGHT} fill="#fff" />
            {pools.map(({ cx, cy }, i) => <ellipse key={i} cx={cx} cy={cy} rx={48} ry={44} fill={`url(#${id}h)`} />)}
          </mask>
        )}
        <linearGradient id={`${id}b`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={beam} stopOpacity={power} />
          <stop offset="0.72" stopColor={beam} stopOpacity={power * 0.45} />
          <stop offset="1" stopColor={beam} stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}c`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120a18" stopOpacity={0.42} />
          <stop offset="1" stopColor="#120a18" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120a18" stopOpacity={0.34} />
          <stop offset="1" stopColor="#120a18" stopOpacity={0} />
        </linearGradient>
        <radialGradient id={`${id}v`} cx="0.5" cy="0.42" r="0.72">
          <stop offset="0.6" stopColor="#120a18" stopOpacity={0} />
          <stop offset="1" stopColor="#120a18" stopOpacity={night ? 0.5 : 0.3} />
        </radialGradient>
      </defs>
      {light.map(([x, y, w], i) => {
        // O feixe desce na direção do meio do cômodo, mais deitado no fim da tarde.
        const run = (night ? 12 : dusk ? 34 : 22) * (x + w / 2 < ROOM_WIDTH / 2 ? 1 : -1);
        const top = y + 2;
        const k = (FLOOR_Y + 2 - top) / (ROOM_HEIGHT - top);
        const fx = x + run * k;
        return (
          <g key={i}>
            <polygon points={`${x},${top} ${x + w},${top} ${x + w + run},${ROOM_HEIGHT} ${x + run},${ROOM_HEIGHT}`} fill={`url(#${id}b)`} />
            <polygon points={`${fx},${FLOOR_Y + 2} ${fx + w},${FLOOR_Y + 2} ${x + w + run},${ROOM_HEIGHT} ${x + run},${ROOM_HEIGHT}`} fill={beam} opacity={night ? 0.08 : 0.14} />
            <line x1={fx + w / 2} y1={FLOOR_Y + 2} x2={x + w / 2 + run} y2={ROOM_HEIGHT} stroke="#120a18" strokeOpacity={0.13} strokeWidth={1} />
            {!night &&
              Array.from({ length: 8 }, (_, j) => {
                const my = top + 4 + ((j + 0.5) / 8) * (FLOOR_Y - top - 6);
                const mx = x + run * ((my - top) / (ROOM_HEIGHT - top)) + (((j * 37) % 10) / 10) * w;
                return <rect key={j} className="mz-mote" x={mx.toFixed(1)} y={my.toFixed(1)} width={1} height={1} fill="#fff8de" style={{ animationDelay: `${-j * 0.9}s`, animationDuration: `${5 + (j % 3)}s` }} />;
              })}
          </g>
        );
      })}
      <rect width={ROOM_WIDTH} height={24} fill={`url(#${id}c)`} />
      <rect y={FLOOR_Y} width={ROOM_WIDTH} height={8} fill={`url(#${id}f)`} />
      {/* À noite o cômodo escurece, menos em volta das luminárias, que jogam uma luz morna. */}
      {night && <rect width={ROOM_WIDTH} height={ROOM_HEIGHT} fill="#0c0b22" opacity={0.3} mask={`url(#${id}m)`} />}
      {time !== 'day' && pools.map(({ cx, cy }, i) => <ellipse key={i} cx={cx} cy={cy} rx={46} ry={40} fill={`url(#${id}w)`} />)}
      <rect width={ROOM_WIDTH} height={ROOM_HEIGHT} fill={`url(#${id}v)`} />
    </g>
  );
}

/**
 * Vigas, reboco e rodapé dão profundidade ao mobiliário desenhado em cima. `light` são as janelas
 * que iluminam o cômodo e `lamps` as luminárias (o mesmo x, y do RoomLamp), que clareiam a noite.
 */
export function RoomShell({ theme, time, children, surface = 'boards', light = [], lamps = [] }: {
  theme: RoomTheme;
  time: DayTime;
  children: ReactNode;
  surface?: 'boards' | 'tile';
  light?: readonly Light[];
  lamps?: readonly Lamp[];
}) {
  return (
    <g>
      <rect width={ROOM_WIDTH} height={FLOOR_Y} fill={theme.wall} />
      <rect y={8} width={ROOM_WIDTH} height={5} fill={theme.wallShade} opacity={0.45} />
      <rect y={13} width={ROOM_WIDTH} height={2} fill={theme.wallShade} opacity={0.2} />
      {plasterMarks.map(({ x, y, width }, i) => (
        <rect key={i} x={x} y={y} width={width} height={1} fill={i % 4 ? theme.wallShade : '#fff8db'} opacity={0.32} />
      ))}
      <rect y={48} width={ROOM_WIDTH} height={16} fill={theme.panel} />
      {Array.from({ length: 15 }, (_, i) => (
        <g key={i}>
          <rect x={i * 17} y={50} width={1} height={12} fill={theme.wood} opacity={0.25} />
          <rect x={i * 17 + 2} y={51} width={12} height={1} fill={theme.woodLight} opacity={0.3} />
        </g>
      ))}
      <Floor theme={theme} surface={surface} />
      {paint([
        [0, 0, ROOM_WIDTH, 7, theme.wood], [0, 1, ROOM_WIDTH, 1, theme.woodLight],
        [0, 6, ROOM_WIDTH, 2, shade(theme.wood, -0.22)], [0, 8, ROOM_WIDTH, 1, theme.accent],
        [0, 47, ROOM_WIDTH, 1, theme.woodLight], [0, 48, ROOM_WIDTH, 2, theme.wood],
        [0, 61, ROOM_WIDTH, 1, theme.woodLight], [0, 62, ROOM_WIDTH, 2, shade(theme.wood, -0.16)],
      ])}
      {[14, 53, 92, 131, 170, 209].map((x) => (
        <g key={x}>
          <rect x={x} y={2} width={8} height={8} fill={theme.wood} />
          <rect x={x} y={2} width={2} height={6} fill={theme.woodLight} />
          <rect x={x + 1} y={9} width={7} height={1} fill={shade(theme.wood, -0.24)} />
        </g>
      ))}
      <path d="M0 12H4V56H6V64H0ZM240 12H236V56H234V64H240Z" fill={theme.wood} opacity={0.37} />
      {children}
      {time === 'night' && <rect width={ROOM_WIDTH} height={ROOM_HEIGHT} fill="#171734" opacity={0.24} />}
      {time === 'dusk' && <rect width={ROOM_WIDTH} height={ROOM_HEIGHT} fill="#f39765" opacity={0.09} />}
      <Atmosphere time={time} light={light} lamps={lamps} />
    </g>
  );
}

const sky: Record<DayTime, [string, string, string, string, string]> = {
  day: ['#66afd0', '#91c9d8', '#d7e2cb', '#618a92', '#39716b'],
  dusk: ['#786185', '#bf7790', '#f2ad82', '#715a78', '#47506e'],
  night: ['#1c2b4b', '#243754', '#3e506a', '#304760', '#253d4a'],
};

function Hills({ w, h, time }: { w: number; h: number; time: DayTime }) {
  const cols = Math.ceil(w / 3);
  const back = [2, 3, 5, 6, 6, 5, 4, 3, 4, 6, 8, 8, 6, 5];
  const front = [5, 3, 2, 2, 2, 3, 4, 5, 5, 4, 3, 2, 3, 4];
  return (
    <g>
      {Array.from({ length: cols }, (_, i) => {
        const y = Math.round(h * 0.73) - back[i % back.length];
        return <rect key={i} x={i * 3} y={y} width={3} height={h - y} fill={sky[time][3]} />;
      })}
      {Array.from({ length: cols }, (_, i) => {
        const y = Math.round(h * 0.9) - front[i % front.length];
        return <rect key={i} x={i * 3} y={y} width={3} height={h - y} fill={sky[time][4]} />;
      })}
    </g>
  );
}

/** A vista em planos tem a mesma hora do mapa e muda com o tipo de arredor. */
export function PixelWindow({ x, y, w, h, time, landscape = 'hills', frame = '#7a554a' }: {
  x: number;
  y: number;
  w: number;
  h: number;
  time: DayTime;
  landscape?: 'hills' | 'town' | 'river';
  frame?: string;
}) {
  const id = useId();
  const [top, mid, low] = sky[time];
  const woodShadow = shade(frame, -0.45);
  const woodEdge = shade(frame, 0.32);
  const upper = Math.round(h * 0.34);
  const horizon = Math.round(h * 0.56);
  const skylight = time === 'night' ? '#f6da9c' : '#fff0b0';
  return (
    <g transform={`translate(${x} ${y})`}>
      <defs><clipPath id={id}><rect width={w} height={h} /></clipPath></defs>
      <rect x={-3} y={-3} width={w + 7} height={h + 8} fill={woodShadow} />
      <rect x={-2} y={-2} width={w + 4} height={h + 5} fill={frame} />
      <path d={`M-2 -2H${w + 2}V-1H-1V${h + 1}H-2Z`} fill={woodEdge} />
      <g clipPath={`url(#${id})`}>
        <rect width={w} height={h} fill={top} />
        <rect y={upper} width={w} height={h - upper} fill={mid} />
        <rect y={horizon} width={w} height={h - horizon} fill={low} />
        {time === 'night' ? (
          <g fill={skylight}>
            <path d={`M${w - 10} 3H${w - 7}V5H${w - 5}V7H${w - 7}V8H${w - 10}V7H${w - 11}V4H${w - 10}Z`} />
            <rect x={3} y={4} width={1} height={1} />
            <rect x={Math.floor(w / 3)} y={6} width={1} height={1} />
            <rect x={w - 4} y={9} width={1} height={1} />
          </g>
        ) : (
          <g fill={skylight}>
            {time === 'dusk' && <path d={`M${w - 11} 8H${w - 7}V9H${w - 6}V12H${w - 7}V13H${w - 11}V12H${w - 12}V9H${w - 11}Z`} />}
            <path d="M3 6H6V5H10V6H13V8H3Z" opacity={0.8} />
          </g>
        )}
        <Hills w={w} h={h} time={time} />
        {landscape === 'town' && Array.from({ length: Math.ceil(w / 7) }, (_, i) => {
          const wall = time === 'night' ? '#655674' : i % 2 ? '#c89973' : '#e5b896';
          const x = i * 7;
          const y = h - (i % 3 === 0 ? 8 : 5);
          return <g key={i}>{paint([[x, y, 5, h - y, wall], [x, y - 1, 5, 1, '#834e53'], [x + 1, y - 2, 3, 1, '#9e6261'], [x + 2, y + 2, 1, 2, time === 'night' ? '#e8a65e' : '#805854']])}</g>;
        })}
        {landscape === 'river' && (
          <g>
            <path d={`M0 ${h - 2}H${Math.floor(w / 3)}V${h - 3}H${Math.floor(w / 2)}V${h - 4}H${w}V${h}H0Z`} fill={time === 'night' ? '#436482' : '#6db6b6'} />
            <rect x={w - 10} y={h - 3} width={5} height={1} fill={time === 'night' ? '#8190a4' : '#d6e3c8'} />
          </g>
        )}
        <path d={`M0 0H${w}V1H1V${h}H0Z`} fill="#172238" opacity={0.48} />
        <path d={`M1 ${h - 2}H${w}V${h}H1Z`} fill={woodShadow} opacity={0.33} />
      </g>
      <rect x={Math.floor(w / 2)} width={1} height={h} fill={woodShadow} />
      <rect x={Math.floor(w / 2) + 1} width={1} height={h} fill={woodEdge} />
      <rect y={Math.floor(h / 2)} width={w} height={1} fill={frame} />
      <rect x={-4} y={h + 1} width={w + 8} height={2} fill={woodEdge} />
      <rect x={-5} y={h + 3} width={w + 10} height={2} fill={frame} />
      <rect x={-4} y={h + 5} width={w + 8} height={1} fill={woodShadow} />
    </g>
  );
}

export function RoomRug({ x, y, w, h, dark, light, accent }: {
  x: number;
  y: number;
  w: number;
  h: number;
  dark: string;
  light: string;
  accent: string;
}) {
  const middle = Math.floor(h / 2);
  const diamonds = Array.from({ length: Math.max(1, Math.floor((w - 12) / 10)) }, (_, i) => i);
  return (
    <g transform={`translate(${x} ${y})`}>
      {Array.from({ length: h }, (_, row) => {
        const inset = Math.floor((h - 1 - row) / 2);
        return <rect key={row} x={inset} y={row} width={w - 2 * inset} height={1} fill={row <= 1 || row >= h - 2 ? dark : row === 2 || row === h - 3 ? light : accent} />;
      })}
      {h >= 7 && diamonds.map((i) => {
        const tx = Math.round((i + 0.5) * w / diamonds.length) - 2;
        return <path key={i} d={`M${tx + 2} ${middle - 2}H${tx + 3}V${middle - 1}H${tx + 4}V${middle + 1}H${tx + 3}V${middle + 2}H${tx + 2}V${middle + 1}H${tx + 1}V${middle - 1}H${tx + 2}Z`} fill={light} opacity={0.82} />;
      })}
      {Array.from({ length: Math.floor(w / 3) }, (_, i) => <rect key={i} x={1 + i * 3} y={h} width={1} height={1 + i % 2} fill={light} />)}
    </g>
  );
}

export function RoomLamp({ x, y, time, color = '#ffcf84' }: { x: number; y: number; time: DayTime; color?: string }) {
  const lit = time !== 'day';
  return (
    <g transform={`translate(${x} ${y})`}>
      {lit && (
        <g fill={color}>
          <path d="M1 9H8V16H11V22H15V27H-7V22H-3V16H1Z" opacity={0.12} />
          <path d="M0 10H9V13H11V17H-2V13H0Z" opacity={0.22} />
          <rect className="mz-room-spark" x={9} y={17} width={1} height={1} />
          <rect className="mz-room-spark" x={-3} y={23} width={1} height={1} style={{ animationDelay: '-2s' }} />
        </g>
      )}
      {paint([[4, 0, 1, 5, '#2d2433'], [3, 4, 3, 2, '#785a57'], [2, 6, 5, 2, '#c18b59'], [1, 8, 7, 2, '#ad7451'], [0, 10, 9, 1, '#4f3840'], [2, 11, 5, 1, lit ? color : '#a58673']])}
      {time === 'night' && (
        // Uma mariposa dando voltas na luz.
        <g className="mz-moth">
          <g className="mz-flap">{paint([[0, 0, 1, 1, '#efe2c4'], [2, 0, 1, 1, '#efe2c4'], [1, 0, 1, 2, '#7d6a58']])}</g>
        </g>
      )}
    </g>
  );
}

/* ---- Detalhes vivos: bichos, música e brilhos que fazem cada casa parecer habitada ---- */

/** Sprite em ASCII com contorno escuro de 1px; a margem do contorno fica em volta do desenho. */
function sprite(rows: readonly string[], palette: Record<string, string>, line: string) {
  const w = Math.max(...rows.map((r) => r.length));
  const blank = '.'.repeat(w + 2);
  return toRuns(outline(fromAscii([blank, ...rows.map((r) => `.${r.padEnd(w, '.')}.`), blank], palette), line));
}

function pixelDisk(cx: number, cy: number, r: number) {
  return Array.from({ length: r * 2 + 1 }, (_, row) => {
    const dy = row - r;
    const reach = Math.floor(Math.sqrt(r * r - dy * dy));
    return `M${cx - reach} ${cy + dy}h${reach * 2 + 1}v1h${-(reach * 2 + 1)}z`;
  }).join('');
}

/* Gato dormindo enrolado: listras, focinho claro, olhos fechados e o rabo dando a volta. */
const CAT = [
  '............o...o.',
  '...........oeo.oeo',
  '....doodoodooooooo',
  '..oodooodoookkokko',
  '.ooodoooodoollnllo',
  '.oooodoooodollllo.',
  'o.ooooooooolllll..',
  'oodddddddddlllll..',
  '.oooooooooodd.....',
];
const COATS = {
  laranja: { o: '#e48b3f', d: '#b55e26', l: '#fbe0b4', k: '#4a2a1c', n: '#ef8f92', e: '#f2a9a0' },
  preto: { o: '#3a3542', d: '#25212c', l: '#544d5e', k: '#9a91a8', n: '#c77584', e: '#80606c' },
  frajola: { o: '#2e2a36', d: '#1d1a23', l: '#f4efe6', k: '#a59eb0', n: '#ea9aa6', e: '#8e5d69' },
  cinza: { o: '#9a96a2', d: '#6c6877', l: '#e3ded8', k: '#34313b', n: '#de9299', e: '#d0a4a9' },
};
export type Coat = keyof typeof COATS;
const CAT_RUNS = Object.fromEntries(Object.entries(COATS).map(([coat, pal]) => [coat, sprite(CAT, pal, shade(pal.o, -0.62))])) as Record<Coat, ReturnType<typeof toRuns>>;

function Zzz({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} fill="#f4efff">
      <g className="mz-zzz">
        {[0, 1.2, 2.4].map((d) => (
          <g key={d} style={{ animationDelay: `${-d}s` }}>
            {paint([[0, 0, 4, 1, '#f4efff'], [2, 1, 1, 1, '#f4efff'], [1, 2, 1, 1, '#f4efff'], [0, 3, 4, 1, '#f4efff']])}
          </g>
        ))}
      </g>
    </g>
  );
}

/** `y` é o chão onde o gato está deitado; ele respira devagar e ronca à noite. */
export function SleepyCat({ x, y, coat = 'laranja', flip = false, time }: { x: number; y: number; coat?: Coat; flip?: boolean; time: DayTime }) {
  return (
    <g>
      <rect x={x + 2} y={y - 1} width={17} height={2} fill="#120a18" opacity={0.22} />
      <g transform={flip ? `translate(${x + 20} ${y - 11}) scale(-1 1)` : `translate(${x} ${y - 11})`}>
        <g className="mz-breathe">
          <Pixels runs={CAT_RUNS[coat]} />
        </g>
      </g>
      {time !== 'day' && <Zzz x={flip ? x + 1 : x + 16} y={y - 14} />}
    </g>
  );
}

/* Vira-lata caramelo dormindo com o queixo nas patas e a orelha caída. */
const DOG = sprite(
  [
    '..cccc................',
    '.cccccee..cccccccc....',
    '.ckkcceeecccccccccc...',
    'cccccceeeccccccccccc.t',
    'nlllcceeccccccdcccccct',
    '.lllcccccccccdcccccct.',
    'lllllllldddddddddddd..',
  ],
  { c: '#d99a4c', d: '#a8692d', l: '#f4d29a', k: '#3a2414', n: '#2a1a12', e: '#a65f27', t: '#c88a3e' },
  '#4a2c14',
);

/** `y` é o chão; o cachorro dorme virado para a esquerda (ou para a direita com `flip`). */
export function SleepyDog({ x, y, flip = false, time }: { x: number; y: number; flip?: boolean; time: DayTime }) {
  return (
    <g>
      <rect x={x + 1} y={y - 1} width={22} height={2} fill="#120a18" opacity={0.22} />
      <g transform={flip ? `translate(${x + 24} ${y - 9}) scale(-1 1)` : `translate(${x} ${y - 9})`}>
        <g className="mz-breathe" style={{ animationDuration: '4.2s' }}>
          <Pixels runs={DOG} />
        </g>
      </g>
      {time !== 'day' && <Zzz x={flip ? x + 18 : x + 2} y={y - 12} />}
    </g>
  );
}

/* Passarinho na janela:sabiá-laranjeira ou bem-te-vi (com a faixa branca na cabeça). */
const BIRDS = {
  sabia: sprite(
    ['..hhh.....', '.hehhh....', 'bbhhhww...', '..cchwww..', '..cccwwwtt', '...cccww..', '....f.f...'],
    { h: '#8b6f4e', e: '#1d1612', b: '#e0b858', w: '#74593d', c: '#e2873a', t: '#5f4630', f: '#b99a6c' },
    '#24181a',
  ),
  bemtevi: sprite(
    ['..kkk.....', '.sssss....', 'bbkkkww...', '..yywwww..', '..yyywwwtt', '...yyyww..', '....f.f...'],
    { k: '#2a211f', s: '#f7f3e8', b: '#2a2220', w: '#82603a', y: '#f6d02e', t: '#6b4c2e', f: '#4a3a30' },
    '#21171a',
  ),
};

/** `y` é o topo do peitoril; o passarinho dá uns pulinhos e some à noite. */
export function SillBird({ x, y, kind = 'sabia', flip = false, time, delay = 0 }: { x: number; y: number; kind?: keyof typeof BIRDS; flip?: boolean; time: DayTime; delay?: number }) {
  if (time === 'night') return null;
  return (
    <g transform={flip ? `translate(${x + 12} ${y - 8}) scale(-1 1)` : `translate(${x} ${y - 8})`}>
      <g className="mz-hop" style={{ animationDelay: `${delay}s` }}>
        <Pixels runs={BIRDS[kind]} />
      </g>
    </g>
  );
}

/* Galinha caipira ciscando, com dois quadros (em pé e bicando o chão), e os pintinhos. */
const HEN_PAL = { r: '#dd3b2f', w: '#a65a2f', s: '#ecc994', e: '#1c1410', b: '#ecbb4a', d: '#5b2d1d', f: '#e49b3a', l: '#c8302a' };
const HEN_UP = sprite(
  ['..rr........', '.rww........', 'bwew........', '.lww....dd..', '..www..ddd..', '..wwwwwddd..', '..wswsdsdd..', '..wwsddsd...', '...wwwww....', '....f.f.....', '...ff.ff....'],
  HEN_PAL,
  '#2a1712',
);
const HEN_DOWN = sprite(
  ['............', '............', '............', '........dd..', '.......ddd..', '..wwwwwddd..', '.wwswsdsdd..', 'rwwwsddsd...', 'bewwwwww....', '.l..f.f.....', '...ff.ff....'],
  HEN_PAL,
  '#2a1712',
);
const CHICK = sprite(['.yy...', 'bkyyy.', '.yyyyy', '.yyyy.', '..f.f.'], { y: '#f7d43e', b: '#ea862f', k: '#2a1d12', f: '#ea862f' }, '#6a4a16');

/** `y` é o chão; a galinha olha para a esquerda (ou para a direita com `flip`) e dorme em pé à noite. */
export function Hen({ x, y, flip = false, delay = 0, time }: { x: number; y: number; flip?: boolean; delay?: number; time: DayTime }) {
  const style = { animationDelay: `${delay}s` };
  const night = time === 'night';
  return (
    <g>
      <g transform={flip ? `translate(${x + 14} ${y - 13}) scale(-1 1)` : `translate(${x} ${y - 13})`}>
        <rect x={2} y={11} width={10} height={2} fill="#120a18" opacity={0.2} />
        {night ? (
          <Pixels runs={HEN_UP} />
        ) : (
          <>
            <g className="mz-fa" style={style}><Pixels runs={HEN_UP} /></g>
            <g className="mz-fb" style={style}><Pixels runs={HEN_DOWN} /></g>
          </>
        )}
      </g>
      {night && <Zzz x={flip ? x + 10 : x + 1} y={y - 16} />}
    </g>
  );
}

export function Chick({ x, y, flip = false, delay = 0, time }: { x: number; y: number; flip?: boolean; delay?: number; time: DayTime }) {
  return (
    <g transform={flip ? `translate(${x + 8} ${y - 7}) scale(-1 1)` : `translate(${x} ${y - 7})`}>
      <g className={time === 'night' ? undefined : 'mz-hop'} style={{ animationDelay: `${delay}s`, animationDuration: '2.2s' }}>
        <Pixels runs={CHICK} />
      </g>
    </g>
  );
}

/** Vela acesa; `y` é a base. Depois do pôr do sol ela clareia a parede em volta. */
export function Candle({ x, y, time, h = 6, wax = '#f4ead2' }: { x: number; y: number; time: DayTime; h?: number; wax?: string }) {
  const top = y - 2 - h;
  return (
    <g>
      {time !== 'day' && <path className="mz-pool" d={pixelDisk(x, top - 3, 6)} fill="#ffcf6e" opacity={0.18} />}
      {paint([
        [x - 2, y - 1, 5, 1, '#9c6d34'], [x - 1, y - 2, 3, 1, '#e3bc62'],
        [x - 1, top, 3, h, wax], [x + 1, top, 1, h, shade(wax, -0.16)], [x - 1, top, 1, 2, '#fffdf4'], [x, top - 1, 1, 1, '#3a2a20'],
      ])}
      <g className="mz-fire">{paint([[x, top - 5, 1, 1, '#ff9b3b'], [x, top - 4, 1, 2, '#ffd862'], [x, top - 2, 1, 1, '#fff6cf']])}</g>
    </g>
  );
}

/** Relógio de parede com pêndulo; `x`, `y` é o canto de cima (13×31). */
export function PendulumClock({ x, y, wood = '#6e4330' }: { x: number; y: number; wood?: string }) {
  const light = shade(wood, 0.3);
  const dark = shade(wood, -0.4);
  return (
    <g transform={`translate(${x} ${y})`}>
      {paint([
        [1, 1, 13, 31, '#120a18'], [2, 0, 9, 1, light], [1, 1, 11, 2, wood], [0, 3, 13, 1, dark], [1, 4, 11, 25, wood], [1, 4, 1, 25, light], [11, 4, 1, 25, dark],
        [3, 5, 7, 1, '#f4ecd6'], [2, 6, 9, 5, '#f4ecd6'], [3, 11, 7, 1, '#f4ecd6'], [3, 6, 1, 1, '#d7c9a4'], [3, 10, 1, 1, '#d7c9a4'],
        [6, 6, 1, 1, '#3b2a24'], [6, 10, 1, 1, '#3b2a24'], [3, 8, 1, 1, '#3b2a24'], [9, 8, 1, 1, '#3b2a24'], [6, 7, 1, 2, '#2a1c18'], [7, 8, 2, 1, '#2a1c18'],
        [3, 13, 7, 14, '#2a2030'], [3, 13, 7, 1, dark], [4, 14, 1, 11, '#4a3f55'], [0, 29, 13, 2, dark], [1, 29, 11, 1, light],
      ])}
      <g className="mz-pendulum">
        {paint([[6, 14, 1, 8, '#d6b25a'], [5, 22, 3, 3, '#e9c55c'], [5, 22, 1, 1, '#fff1b4'], [7, 24, 1, 1, '#a9822f']])}
      </g>
    </g>
  );
}

/** Brilho em cruz que acende e apaga (lantejoula, cristal, pedra branca). */
export function Twinkle({ x, y, color = '#fffbea', delay = 0, big = false }: { x: number; y: number; color?: string; delay?: number; big?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="mz-twinkle" style={{ animationDelay: `${delay}s` }} d={big ? 'M3 0H4V2H5V3H7V4H5V5H4V7H3V5H2V4H0V3H2V2H3Z' : 'M1 0H2V1H3V2H2V3H1V2H0V1H1Z'} fill={color} />
    </g>
  );
}

/** Notas musicais subindo de um instrumento ou de uma caixa de som. */
export function MusicNotes({ x, y, color = '#3a2b45', count = 3, flip = false }: { x: number; y: number; color?: string; count?: number; flip?: boolean }) {
  return (
    <g transform={flip ? `translate(${x} ${y}) scale(-1 1)` : `translate(${x} ${y})`} fill={color}>
      <g className="mz-notes">
        {Array.from({ length: count }, (_, i) => (
          <g key={i} style={{ animationDelay: `${(-i * 2.7) / count}s` }}>
            <path d={i % 2 ? 'M0 4H3V6H0Z M2 0H3V4H2Z M3 0H7V1H6V4H7V6H4V4H5V1H3Z' : 'M0 4H3V6H0Z M2 0H3V4H2Z M3 0H4V1H5V3H4V2H3Z'} transform={`translate(${(i % 3) * 3} 0)`} />
          </g>
        ))}
      </g>
    </g>
  );
}

/** Vaga-lumes piscando no escuro (só à noite). */
export function Fireflies({ x, y, w, h, count = 7, time }: { x: number; y: number; w: number; h: number; count?: number; time: DayTime }) {
  if (time !== 'night') return null;
  const r = seeded(x * 31 + y);
  return (
    <g>
      {Array.from({ length: count }, (_, i) => {
        const fx = x + Math.floor(r() * w);
        const fy = y + Math.floor(r() * h);
        return (
          <g key={i} className="mz-firefly" style={{ animationDelay: `${-r() * 4}s`, animationDuration: `${3 + r() * 2}s` }}>
            <rect x={fx - 1} y={fy - 1} width={3} height={3} fill="#e8ff8a" opacity={0.22} />
            <rect x={fx} y={fy} width={1} height={1} fill="#f6ffbf" />
          </g>
        );
      })}
    </g>
  );
}

/** Confete caindo do alto (barracão de samba). */
export function RoomConfetti({ x, y, w, count = 14, colors }: { x: number; y: number; w: number; count?: number; colors: readonly string[] }) {
  const r = seeded(w * 17 + x);
  return (
    <g>
      {Array.from({ length: count }, (_, i) => (
        <rect
          key={i}
          className="mz-confetti"
          x={x + Math.floor(r() * w)}
          y={y}
          width={i % 3 ? 1 : 2}
          height={i % 3 ? 2 : 1}
          fill={colors[i % colors.length]}
          style={{ animationDelay: `${-r() * 7}s`, animationDuration: `${5 + r() * 3}s` }}
        />
      ))}
    </g>
  );
}

/** Barrinhas de equalizador pulando no ritmo; `y` é a base. */
export function Equalizer({ x, y, colors, height = 5 }: { x: number; y: number; colors: readonly string[]; height?: number }) {
  return (
    <g>
      {colors.map((c, i) => (
        <rect key={i} className="mz-eq" x={x + i * 2} y={y - height} width={1} height={height} fill={c} style={{ animationDelay: `${-i * 0.23}s`, animationDuration: `${0.42 + (i % 3) * 0.13}s` }} />
      ))}
    </g>
  );
}
