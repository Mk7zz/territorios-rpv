import { memo, type CSSProperties } from 'react';
import type { DayTime } from '../../../components/Scene';
import { fromAscii, shade, toRuns } from '../../../lib/pixel';
import { PixelText } from '../sceneKit';
import { Candle, Chick, Equalizer, Hen, MusicNotes, paint, PixelWindow, RoomLamp, RoomRug, RoomShell, SillBird, SleepyCat, Twinkle, type PixelRect, type RoomTheme } from './roomArt';

const STUDIO: RoomTheme = { wall: '#35324d', wallShade: '#2b2942', panel: '#27283c', wood: '#552f43', woodLight: '#744752', floor: '#402840', floorLine: '#2c2036', accent: '#ee708e' };
const LOOM: RoomTheme = { wall: '#e4bb99', wallShade: '#ca9a7c', panel: '#ad705f', wood: '#6b3d39', woodLight: '#a9614f', floor: '#995c51', floorLine: '#74464a', accent: '#cb5666' };
const COMMUNITY: RoomTheme = { wall: '#efdaa5', wallShade: '#d4bc89', panel: '#738755', wood: '#654e36', woodLight: '#99734a', floor: '#a35e46', floorLine: '#764535', accent: '#a8ad63' };
const CHAROLA: RoomTheme = { wall: '#e1d1a5', wallShade: '#c3ab83', panel: '#36536a', wood: '#553b36', woodLight: '#947054', floor: '#896044', floorLine: '#63453b', accent: '#cf5c47' };

function disk(cx: number, cy: number, radius: number, color: string): PixelRect[] {
  return Array.from({ length: radius * 2 + 1 }, (_, row) => {
    const dy = row - radius;
    const reach = Math.floor(Math.sqrt(radius * radius - dy * dy));
    return [cx - reach, cy + dy, reach * 2 + 1, 1, color];
  });
}

function Timber({ x, y, w, h, color }: { x: number; y: number; w: number; h: number; color: string }) {
  return <g>{paint([[x + 1, y + 1, w, h, shade(color, -0.48)], [x, y, w, h, color], [x, y, w, 1, shade(color, 0.31)], [x, y + h - 1, w, 1, shade(color, -0.25)]])}</g>;
}

function Slab({ x, y, w, h, color, rim }: { x: number; y: number; w: number; h: number; color: string; rim: string }) {
  return <g>{paint([[x + 2, y + 2, w, h, shade(rim, -0.47)], [x, y, w, h, rim], [x + 2, y + 2, w - 4, h - 4, color], [x + 1, y + 1, w - 2, 1, shade(rim, 0.25)], [x + 1, y + 2, 1, h - 3, shade(rim, 0.12)]])}</g>;
}

/* Sektor: spray, vinil e uma pista montada no piso do estúdio. */
function Speaker({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <Slab x={0} y={0} w={16} h={31} color="#262537" rim="#131722" />
      {paint([[3, 3, 9, 1, '#545165'], [12, 1, 3, 27, '#333142'], ...disk(7, 8, 3, '#0f1723'), ...disk(7, 8, 2, '#5d627a'), [7, 8, 1, 1, '#b2c2d4'], ...disk(7, 20, 6, '#131724'), ...disk(7, 20, 5, '#48445c'), [3, 17, 2, 1, '#6b647f'], [11, 26, 2, 1, '#fef098']])}
      <g className="mz-woofer">{paint([...disk(7, 20, 3, '#232639'), ...disk(7, 20, 2, '#54465e'), [6, 19, 2, 1, '#8a718e']])}</g>
    </g>
  );
}

function Deck({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {paint([[0, 2, 22, 9, '#161a2c'], [1, 0, 20, 8, '#75869b'], [2, 1, 18, 6, '#40455d'], [2, 8, 18, 1, '#545568'], [16, 2, 2, 2, '#c3c5d0'], [16, 4, 1, 2, '#c3c5d0'], [15, 6, 2, 1, '#a8acbf'], [19, 6, 1, 1, '#70ffcf']])}
      <path d="M5 2H13V3H15V4H14V6H5V5H3V3H5Z" fill="#16192c" />
      <path d="M6 3H12V4H13V5H6V4H5Z" fill="#282b41" />
      {paint([[8, 3, 3, 2, label], [9, 4, 1, 1, '#f9f0c1'], [5, 3, 1, 1, '#72839a'], [12, 5, 2, 1, '#525e77']])}
    </g>
  );
}

/** Rádio portátil no chão, com os alto-falantes pulsando e o equalizador no visor. */
function Boombox({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {paint([
        [5, 0, 16, 1, '#16172a'], [5, 0, 1, 4, '#16172a'], [20, 0, 1, 4, '#16172a'], [6, 1, 14, 1, '#4b4a66'],
        [1, 5, 26, 11, '#120a18'], [0, 4, 26, 11, '#c94f6d'], [0, 4, 26, 1, '#f08aa2'], [0, 14, 26, 1, '#86304a'], [25, 5, 1, 9, '#9c3b56'],
        [8, 3, 2, 1, '#e6e3ef'], [12, 3, 2, 1, '#e6e3ef'], [16, 3, 2, 1, '#70ffcf'],
        ...disk(5, 9, 4, '#161424'), ...disk(5, 9, 3, '#3a3350'), ...disk(20, 9, 4, '#161424'), ...disk(20, 9, 3, '#3a3350'),
        [10, 6, 6, 6, '#141b28'], [10, 6, 6, 1, '#2b3a4f'],
      ])}
      <g className="mz-woofer">{paint([...disk(5, 9, 1, '#7a6e98'), [4, 8, 1, 1, '#a99ccc']])}</g>
      <g className="mz-woofer" style={{ animationDelay: '-0.25s' }}>{paint([...disk(20, 9, 1, '#7a6e98'), [19, 8, 1, 1, '#a99ccc']])}</g>
      <Equalizer x={11} y={11} height={4} colors={['#6ef1d4', '#fcba82', '#ef8abb']} />
    </g>
  );
}

/** Lata de spray em pé: tampa, bico e a faixa do rótulo. */
function SprayCan({ x, y, color }: { x: number; y: number; color: string }) {
  return <g>{paint([[x + 1, y - 9, 1, 1, '#d9dbe4'], [x, y - 8, 3, 1, '#8b8fa3'], [x - 1, y - 7, 5, 7, '#120a18'], [x, y - 7, 3, 7, color], [x, y - 6, 1, 5, shade(color, 0.35)], [x, y - 4, 3, 1, '#f4f0e0'], [x + 2, y - 7, 1, 7, shade(color, -0.3)]])}</g>;
}

const MURAL_SPARKS: PixelRect[] =[[104, 25, 3, 1, '#63d2c4'], [106, 23, 1, 5, '#63d2c4'], [188, 15, 5, 1, '#ffe69b'], [190, 13, 1, 5, '#ffe69b'], [197, 24, 1, 1, '#e26d9d'], [200, 27, 2, 1, '#e26d9d'], [109, 39, 2, 2, '#e26d9d'], [185, 42, 4, 1, '#79cfdf'], [171, 13, 2, 1, '#e26d9d'], [123, 12, 1, 2, '#79cfdf']];

const Sektor = memo(function Sektor({ time }: { time: DayTime }) {
  return (
    <RoomShell theme={STUDIO} time={time} light={[[53, 14, 30, 23]]} lamps={[[78, 5], [197, 6]]}>
      <g opacity="0.54">
        {[16, 23, 30, 37, 44].map((y, row) => (
          <g key={y}>
            <rect x={8} y={y} width={224} height={1} fill="#231e35" />
            {Array.from({ length: 11 }, (_, i) => (
              <rect key={i} x={16 + i * 20 + row % 2 * 10} y={y - 6} width={1} height={6} fill="#231e35" />
            ))}
          </g>
        ))}
      </g>
      <PixelWindow x={53} y={14} w={30} h={23} time={time} landscape="town" frame="#625272" />
      <g opacity="0.42">
        <path d="M74 13H86L133 73H102Z" fill="#696cc1" />
        <path d="M195 12H204L184 77H153Z" fill="#b65292" />
      </g>
      <RoomLamp x={78} y={5} time={time} color="#a8c7ff" />
      <RoomLamp x={197} y={6} time={time} color="#ed8ebf" />
      <RoomRug x={91} y={72} w={111} h={15} dark="#231e35" light="#c07878" accent="#e2a795" />
      <path d="M117 18H125V15H182V19H191V22H196V33H192V39H185V42H126V40H117V36H111V24H114V18Z" fill="#1d2236" />
      <path d="M120 20H134V17H178V20H186V23H192V32H189V36H182V39H130V36H120V33H115V24H120Z" fill="#884f91" />
      <path d="M124 21H145V18H176V20H183V23H188V30H183V33H176V37H136V34H126V31H119V25H124Z" fill="#af5b9b" />
      <path d="M123 31H131V28H137V32H153V29H159V33H172V27H178V23H184V24H189V31H183V34H178V38H132V36H125V34H119V32Z" fill="#69417e" />
      {paint(MURAL_SPARKS)}
      <g transform="translate(125 24) scale(2)">
        <PixelText text="HIP HOP" x={1} y={1} fill="#242a43" />
        <PixelText text="HIP HOP" x={0} y={0} fill="#6ef1d4" />
      </g>
      {paint([[113, 42, 15, 2, '#d176ac'], [130, 43, 11, 1, '#d176ac'], [159, 44, 22, 1, '#6fc5be'], [187, 35, 8, 1, '#dd85bc']])}
      <Slab x={26} y={18} w={17} h={24} color="#282e49" rim="#756485" />
      {paint([[29, 22, 11, 3, '#669abd'], [29, 26, 8, 1, '#f493a5'], [31, 29, 9, 6, '#4b4775'], ...disk(35, 32, 3, '#202335'), [35, 32, 1, 1, '#f39b9c']])}
      <Slab x={205} y={17} w={17} h={19} color="#3d3156" rim="#695874" />
      {paint([...disk(213, 26, 6, '#212239'), ...disk(213, 26, 4, '#2a304e'), ...disk(213, 26, 2, '#f6bb85'), [214, 25, 1, 1, '#231f39'], [209, 23, 2, 1, '#626985']])}
      <Timber x={10} y={54} w={68} h={5} color="#643f59" />
      {Array.from({ length: 11 }, (_, i) => <rect key={i} x={17 + i * 4} y={42 + (i * 7) % 4} width={3} height={12 - (i * 7) % 4} fill={['#647a91', '#9f657f', '#aa9c77', '#584e72'][i % 4]} />)}
      <rect x={19} y={60} width={2} height={5} fill="#211d2f" />
      <rect x={68} y={60} width={2} height={5} fill="#211d2f" />
      {/* Skate encostado na parede, com a lixa virada para dentro e o desenho para fora. */}
      {paint([
        [86, 39, 6, 26, '#1b1829'], [85, 38, 5, 25, '#f2b84b'], [86, 37, 3, 1, '#f2b84b'], [86, 63, 3, 1, '#f2b84b'], [85, 38, 1, 25, '#ffd98a'], [89, 39, 1, 23, '#c78b2e'],
        [86, 44, 3, 2, '#e05a7b'], [86, 47, 3, 1, '#6ef1d4'], [86, 50, 3, 3, '#3a3350'], [87, 51, 1, 1, '#f4f0e0'], [86, 55, 3, 1, '#6ef1d4'],
        [83, 42, 9, 1, '#9aa3b3'], [83, 57, 9, 1, '#9aa3b3'], [82, 41, 2, 3, '#f2efe2'], [91, 41, 2, 3, '#f2efe2'], [82, 56, 2, 3, '#f2efe2'], [91, 56, 2, 3, '#f2efe2'],
      ])}
      <Speaker x={96} y={34} />
      <Speaker x={194} y={34} />
      <MusicNotes x={101} y={22} color="#6ef1d4" />
      <MusicNotes x={203} y={22} color="#ed8ebf" flip />
      <Twinkle x={208} y={21} delay={-1.1} />
      <Boombox x={212} y={50} />
      {/* Latas de spray e um respingo de tinta no chão, na frente da caixa de som. */}
      <path d="M197 75h6v1h3v2h-2v1h-5v-1h-3v-2h1z" fill="#6ef1d4" opacity={0.45} />
      <SprayCan x={200} y={74} color="#4fc4b0" />
      <SprayCan x={207} y={77} color="#e05a7b" />
      {paint([[214, 75, 8, 4, '#120a18'], [215, 75, 6, 3, '#6a64c8'], [215, 75, 6, 1, '#9b96f0'], [221, 75, 1, 3, '#8b8fa3'], [222, 76, 1, 1, '#d9dbe4'], [217, 76, 1, 2, '#f4f0e0']])}
      <Timber x={119} y={55} w={71} h={5} color="#754860" />
      {paint([[121, 60, 3, 8, '#272137'], [183, 60, 3, 8, '#272137'], [124, 62, 59, 2, '#5a3a51'], [116, 56, 75, 1, '#bb7683'], [129, 67, 50, 2, '#231e35']])}
      <Deck x={123} y={47} label="#ef8abb" />
      <Deck x={163} y={47} label="#8addc9" />
      <Slab x={147} y={48} w={14} h={8} color="#404659" rim="#272939" />
      {paint([[150, 50, 1, 4, '#afabb8'], [153, 51, 1, 3, '#78e5cb'], [156, 50, 1, 4, '#b8aebd'], [149, 53, 3, 1, '#ddd9e2'], [155, 51, 3, 1, '#ddd9e2']])}
      <g className="mz-neon">{paint([[137, 67, 14, 1, '#c3588c'], [151, 68, 15, 1, '#635ba6'], [168, 67, 7, 1, '#63bfbe'], [152, 46, 3, 1, '#fcba82']])}</g>
    </RoomShell>
  );
});

/* Alcione: o relevo da Zona da Mata aparece no tecido que ainda passa pelo tear. */
const THREAD = ['#f0cf9f', '#daa370', '#f6d5a6', '#af7770', '#f2c1a6'];
const TAPESTRY = toRuns(fromAscii([
  'ggggggggggggggggggggggg',
  'gsrsrsrsrsrsrsrsrsrsrsg',
  'gssssssssssyssssssssssg',
  'gsssssssssyyysssssssmsg',
  'gssmsssssssyssssssmmmsg',
  'gmmmmsssssssssssmmmmmmg',
  'gmmpppmmmsmmssmmmpmmmsg',
  'gmpppppppmmmpppppppmmmg',
  'gpppppppppmpffppppmpppg',
  'gppffpffppfffpppppppppg',
  'gfffffffffffppffpffpffg',
  'gfffffffffffffffffffffg',
  'gftttttffttfffmttftttfg',
  'gtttttttttttttttttttttg',
  'gsrsrsrsrsrsrsrsrsrsrsg',
  'ggggggggggggggggggggggg',
], { g: '#41243d', s: '#df9684', r: '#a65d72', y: '#ffe29d', m: '#936479', p: '#68577b', f: '#3d5e68', t: '#334351' }));

function Weaving({ x, y }: { x: number; y: number }) {
  return <g transform={`translate(${x} ${y}) scale(2 1)`}>{TAPESTRY.map((p, i) => <rect key={i} x={p.x} y={p.y} width={p.w} height={1} fill={p.c} />)}</g>;
}

function Yarn({ x, y, color }: { x: number; y: number; color: string }) {
  return <g>{paint([...disk(x, y, 4, shade(color, -0.42)), ...disk(x, y - 1, 3, color), [x - 3, y - 2, 5, 1, shade(color, 0.25)], [x - 1, y - 3, 3, 1, shade(color, 0.37)], [x - 2, y + 1, 1, 1, shade(color, -0.22)], [x, y, 3, 1, shade(color, -0.25)], [x + 3, y + 3, 3, 1, color]])}</g>;
}

const Alcione = memo(function Alcione({ time }: { time: DayTime }) {
  return (
    <RoomShell theme={LOOM} time={time} light={[[184, 13, 33, 29]]} lamps={[[139, 6]]}>
      <PixelWindow x={184} y={13} w={33} h={29} time={time} landscape="hills" frame="#804c46" />
      <SillBird x={203} y={43} time={time} flip />
      <RoomLamp x={139} y={6} time={time} color="#ffd794" />
      <RoomRug x={98} y={73} w={108} h={13} dark="#64334b" light="#b66461" accent="#e9ba83" />
      <Slab x={56} y={16} w={40} h={29} color="#654952" rim="#764348" />
      {[23, 33, 43].map((y, row) => (
        <g key={y}>
          {[62, 70, 78, 88].map((x, col) => <Yarn key={x} x={x} y={y - 2} color={['#c06474', '#d6a37e', '#a97790', '#568785', '#f1c28b', '#aa553e'][(row * 3 + col) % 6]} />)}
          <Timber x={55} y={y + 1} w={43} h={2} color="#92544b" />
        </g>
      ))}
      <Timber x={105} y={14} w={11} h={50} color="#824735" />
      <Timber x={169} y={14} w={9} h={50} color="#834736" />
      <Timber x={113} y={21} w={60} h={4} color="#a36048" />
      <Timber x={113} y={39} w={58} h={3} color="#98604a" />
      {Array.from({ length: 23 }, (_, i) => <rect key={i} x={118 + i * 2} y={24} width={1} height={32} fill={THREAD[i % THREAD.length]} />)}
      <Weaving x={118} y={40} />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={118 + i * 3} y={56} width={1} height={i % 2 ? 3 : 2} fill={THREAD[i % THREAD.length]} />)}
      <Timber x={101} y={12} w={81} h={5} color="#a66149" />
      <Timber x={108} y={32} w={67} h={3} color="#bd7c55" />
      {/* A lançadeira atravessa a urdidura de um lado para o outro, puxando a linha da trama. */}
      <g className="mz-shuttle" style={{ '--d': '30px' } as CSSProperties}>{paint([[120, 35, 15, 2, '#6e3a3c'], [122, 35, 11, 1, '#efc88d'], [125, 35, 5, 2, '#aa4b55'], [129, 36, 3, 1, '#fedaa0'], [119, 36, 1, 1, '#4f2a2c'], [135, 36, 1, 1, '#4f2a2c']])}</g>
      <Timber x={104} y={60} w={12} h={8} color="#714135" />
      <Timber x={169} y={60} w={11} h={8} color="#714135" />
      {paint([[108, 16, 2, 3, '#efb77d'], [176, 16, 2, 3, '#d3976f'], [106, 27, 7, 1, '#b67f55'], [171, 52, 6, 1, '#aa6e4f'], [109, 64, 3, 1, '#c37c55']])}
      <Timber x={187} y={55} w={43} h={4} color="#98604a" />
      {paint([[188, 59, 3, 7, '#673c38'], [225, 59, 3, 7, '#673c38'], [189, 54, 20, 1, '#edcb9c'], [205, 51, 3, 3, '#d28059'], [210, 52, 1, 3, '#b76156'], [215, 51, 5, 1, '#ad604f'], [224, 53, 3, 2, '#598477']])}
      {[192, 200, 210].map((x, i) => (
        <g key={x}>{paint(Array.from({ length: 7 }, (_, k): PixelRect => [x + k, 50 + Math.floor(Math.abs(k - 3) / 2) + i, 1, 1, ['#f0b86a', '#754b50', '#557b68'][k % 3]]))}</g>
      ))}
      <g className="cw-sway" style={{ '--a': '3deg', transformOrigin: '50% 0', animationDuration: '3.8s' } as CSSProperties}>{paint([[225, 9, 1, 10, '#f4d6b3'], [223, 15, 1, 5, '#e2b794'], [228, 15, 1, 5, '#e2b794'], [224, 19, 4, 1, '#f4d6b3'], [223, 22, 6, 4, '#bd7358'], [224, 26, 4, 2, '#a4594c'], [222, 20, 8, 2, '#527167'], [227, 18, 3, 2, '#7c9372'], [222, 22, 1, 5, '#829971'], [229, 22, 1, 2, '#829971'], [221, 26, 1, 4, '#829971'], [230, 24, 1, 5, '#6f8a64']])}</g>
      <Timber x={22} y={57} w={35} h={4} color="#915444" />
      {paint([[25, 61, 3, 6, '#623c37'], [52, 61, 3, 6, '#623c37'], [30, 52, 15, 5, '#ac7571'], [29, 51, 18, 1, '#cf9391'], [33, 49, 14, 2, '#efbf97'], [34, 48, 10, 1, '#f7cc99']])}
      <Yarn x={51} y={54} color="#569c8b" />
      {/* O gato da casa dorme do lado do novelo que ele desenrolou. */}
      {paint([[193, 82, 5, 1, '#c06474'], [188, 83, 5, 1, '#c06474'], [198, 81, 3, 1, '#c06474']])}
      <Yarn x={204} y={79} color="#c06474" />
      <SleepyCat x={212} y={82} coat="cinza" flip time={time} />
    </RoomShell>
  );
});

/* Adália: a mesa e os objetos do trabalho coletivo na Glória. */
function Jar({ x, y, color, lid }: { x: number; y: number; color: string; lid: string }) {
  return <g>{paint([[x + 2, y, 5, 2, lid], [x + 1, y + 2, 7, 1, shade(lid, -0.18)], [x, y + 3, 9, 7, shade(color, -0.28)], [x + 1, y + 3, 7, 6, color], [x + 1, y + 4, 1, 4, '#f6d699'], [x + 3, y + 5, 4, 2, '#f7dca9'], [x + 4, y + 6, 2, 1, shade(color, -0.3)], [x + 1, y + 10, 7, 1, '#795142']])}</g>;
}

function Basket({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M3 7V5H5V2H8V0H17V2H20V5H22V7H19V5H17V3H8V5H6V7Z" fill="#7f563d" />
      <path d="M0 7H25V9H23V13H21V15H4V13H2V9H0Z" fill="#78523a" />
      <path d="M2 8H23V10H21V13H4V11H2Z" fill={color} />
      {paint([[1, 8, 23, 1, '#dba261'], [4, 11, 17, 1, '#ae7545'], [6, 10, 2, 3, '#e1a872'], [11, 9, 2, 3, '#e1a872'], [16, 10, 2, 3, '#e1a872'], [4, 6, 8, 1, '#8f974e'], [13, 6, 8, 1, '#8a6846']])}
    </g>
  );
}

function Sunflower({ x, y, height }: { x: number; y: number; height: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {paint([[0, 3, 2, height, '#4c6c48'], [-4, 6, 4, 2, '#6c884b'], [2, 9, 5, 2, '#718d63'], [4, 8, 2, 1, '#9ca35b'], ...disk(0, 0, 5, '#a96839'), [-3, -4, 2, 2, '#ffb852'], [1, -4, 2, 2, '#ffb852'], [-5, -1, 3, 2, '#f6c65c'], [3, -1, 3, 2, '#f5aa41'], [-4, 2, 2, 2, '#e69c45'], [1, 2, 3, 2, '#e89b45'], ...disk(0, 0, 3, '#72453d'), [-1, -1, 2, 1, '#b77b55'], [1, 0, 1, 1, '#bb8057'], [-2, 1, 2, 1, '#88574b']])}
    </g>
  );
}

const Adalia = memo(function Adalia({ time }: { time: DayTime }) {
  return (
    <RoomShell theme={COMMUNITY} time={time} surface="tile" light={[[72, 14, 43, 29]]} lamps={[[99, 6]]}>
      <PixelWindow x={72} y={14} w={43} h={29} time={time} landscape="hills" frame="#657553" />
      <SillBird x={77} y={44} kind="bemtevi" time={time} flip delay={-1.7} />
      <RoomLamp x={99} y={6} time={time} color="#ffe391" />
      <RoomRug x={101} y={73} w={104} h={13} dark="#5c6a46" light="#a89457" accent="#e8ca89" />
      <Slab x={123} y={15} w={53} h={24} color="#475f42" rim="#79593f" />
      {paint([[127, 19, 45, 1, '#bdad65'], [127, 35, 45, 1, '#bdad65'], [127, 19, 1, 17, '#9e9f62'], [171, 19, 1, 17, '#9e9f62'], [135, 17, 2, 2, '#c7c47d'], [163, 17, 2, 2, '#c7c47d']])}
      <PixelText text="MULHERES" x={134} y={22} fill="#fff0c7" />
      <PixelText text="RURAIS" x={138} y={29} fill="#eacd81" />
      <Timber x={181} y={30} w={53} h={3} color="#826543" />
      <Timber x={181} y={45} w={53} h={3} color="#826543" />
      {[183, 194, 205, 217].map((x, i) => <Jar key={x} x={x} y={19} color={['#c1764c', '#ab5f49', '#e6b45e', '#906657'][i]} lid={i % 2 ? '#f4d9a7' : '#e7a75f'} />)}
      {[187, 199, 211].map((x, i) => <Jar key={x} x={x} y={34} color={['#926947', '#965847', '#749068'][i]} lid="#efcf94" />)}
      <Basket x={215} y={47} color="#c79055" />
      <Timber x={24} y={47} w={40} h={3} color="#987045" />
      <Basket x={28} y={32} color="#b9824f" />
      {paint([[27, 51, 3, 14, '#68533b'], [58, 51, 3, 14, '#68533b'], [31, 58, 27, 2, '#927246'], [34, 50, 16, 5, '#9aa36c'], [34, 50, 16, 1, '#cabb7f']])}
      <path d="M91 57H193L199 62H88V60H91Z" fill="#746044" />
      <path d="M93 55H193L197 60H89V58H93Z" fill="#b08252" />
      <Timber x={89} y={60} w={108} h={4} color="#8a6046" />
      {paint([[94, 64, 4, 9, '#674733'], [187, 64, 4, 9, '#674733'], [99, 68, 88, 2, '#8d6149'], [100, 68, 86, 1, '#9e7955'], [104, 61, 82, 1, '#c09960']])}
      <path d="M127 55H168V57H172V65H126V59H127Z" fill="#e8c786" />
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={129 + (i % 7) * 6} y={56 + Math.floor(i / 7) * 5} width={4} height={4} fill={i % 2 ? '#a6534d' : '#c8755c'} />)}
      {paint([[126, 62, 46, 1, '#ffe1a0'], [126, 65, 46, 1, '#ae6658']])}
      <Basket x={98} y={43} color="#d29b51" />
      {[[150, 43, 9, 3.4], [157, 36, 16, 4.2], [164, 42, 10, 3.8]].map(([x, y, height, s]) => (
        <g key={x} className="cw-sway" style={{ animationDuration: `${s}s` }}>
          <Sunflower x={x} y={y} height={height} />
        </g>
      ))}
      <path d="M151 48H162V50H160V52H164V57H162V59H151V57H149V53H151Z" fill="#435f60" />
      <path d="M152 49H160V50H157V52H162V57H160V58H152V56H151V53H152Z" fill="#6e9390" />
      {paint([[152, 54, 10, 1, '#d3cca3'], [153, 56, 6, 1, '#4a6868'], [154, 48, 5, 1, '#d3cca3']])}
      <path d="M173 49H176V47H183V49H187V51H188V55H186V57H174V56H172V50H173Z" fill="#3e594d" />
      <path d="M175 50H184V52H186V55H183V56H175V55H173V52H175Z" fill="#7c9a83" />
      {paint([[171, 50, 2, 1, '#f3cb96'], [169, 48, 2, 2, '#4e7270'], [176, 48, 6, 1, '#95aea0'], [177, 52, 7, 1, '#f0dcac'], [178, 54, 5, 1, '#6b8771'], [190, 54, 5, 3, '#f5d8aa'], [191, 53, 3, 1, '#f9e9c6'], [195, 54, 1, 2, '#f5d8aa']])}
      <g className="mz-steam" fill="#fff5d9" opacity="0.8">
        <rect x={171} y={47} width={2} height={1} />
        <rect x={169} y={46} width={1} height={1} style={{ animationDelay: '-1s' }} />
      </g>
      {/* A galinha e os pintinhos ciscando o milho que caiu da mesa. */}
      {paint([[203, 78, 1, 1, '#f2c94c'], [209, 82, 1, 1, '#f2c94c'], [216, 83, 1, 1, '#e8b43c'], [224, 81, 1, 1, '#f2c94c'], [231, 83, 1, 1, '#e8b43c'], [206, 84, 1, 1, '#e8b43c']])}
      <Hen x={210} y={81} time={time} />
      <Chick x={200} y={83} flip delay={-0.8} time={time} />
      <Chick x={227} y={79} delay={-1.9} time={time} />
    </RoomShell>
  );
});

/* João de Assis: bandeira de São Sebastião, caixa e adereços dos bastiões. */
const BANNER_ART = toRuns(fromAscii([
  '......yy......',
  '....yyyyyy....',
  '...yyttttyy...',
  '..yyttkkttyy..',
  '..yttkkkktty..',
  '.yyttksskttyy.',
  '.yttttsstttty.',
  '.yttssddsstty.',
  '.yttslddlstty.',
  '.yttlsddsltty.',
  '.yttttddtttty.',
  '.ytttddddttty.',
  '.ytttdlldttty.',
  '.ytttlddlttty.',
  '.yttttddtttty.',
  '.ytttggggttty.',
  '.yyggggggggyy.',
  'yyyyyyyyyyyyyy',
], { y: '#eaba72', t: '#b47953', k: '#694b4b', s: '#efc38d', d: '#933e49', l: '#c88864', g: '#6f7264' }));

function Pandeiro({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {paint([...disk(1, 2, 8, '#433232'), ...disk(0, 0, 8, '#7a5143'), ...disk(0, 0, 7, '#d3a372'), ...disk(0, 0, 5, '#f7d49a'), [0, -5, 3, 1, '#fbeaba'], [-3, -2, 4, 1, '#f3bd80'], [2, 3, 2, 1, '#ddb481'], [-8, 0, 3, 1, '#d5d9d5'], [6, -1, 2, 1, '#d5d9d5'], [-5, 5, 3, 1, '#d5d9d5'], [4, -5, 2, 1, '#faf0c9']])}
    </g>
  );
}

const RIBBONS = ['#e26b56', '#d8aa62', '#4e8f95', '#b57399', '#f0d895'];

function BastiaoHat({ x, y, cap }: { x: number; y: number; cap: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M10 0H14V3H17V6H18V8H20V10H23V13H0V10H4V7H6V4H8V2H10Z" fill="#514040" />
      <path d="M11 1H13V4H15V7H17V10H20V11H3V10H6V7H7V5H9V3H11Z" fill={cap} />
      {paint([[6, 9, 12, 2, '#ead18e'], [7, 8, 3, 1, '#fff1b7'], [10, 4, 2, 2, '#f9e6b0'], [14, 7, 2, 1, '#f4d0ac']])}
      <g className="cw-sway" style={{ animationDuration: '4s' }}>
        {RIBBONS.map((color, i) => (
          <path key={color} d={`M${4 + i * 3} 12h2v${5 + (i * 3) % 7}h1v4h-2v-4h-1z`} fill={color} />
        ))}
      </g>
    </g>
  );
}

const Joao = memo(function Joao({ time }: { time: DayTime }) {
  return (
    <RoomShell theme={CHAROLA} time={time} light={[[56, 16, 32, 25]]} lamps={[[189, 6]]}>
      <PixelWindow x={56} y={16} w={32} h={25} time={time} landscape="town" frame="#5e715d" />
      <RoomLamp x={189} y={6} time={time} color="#ffcb75" />
      <RoomRug x={109} y={73} w={101} h={13} dark="#614549" light="#a06050" accent="#e1b17b" />
      <path d="M91 8H115V9H132V10H154V11H170V10H191V9H215V8H238" stroke="#967857" fill="none" />
      {Array.from({ length: 15 }, (_, i) => {
        const x = 93 + i * 10;
        const y = 8 + Math.floor((72 - Math.abs(72 - i * 10)) / 25);
        return <path key={i} d={`M${x} ${y}h6v2h-1v2h-1v2h-2v-2h-1v-2h-1z`} fill={RIBBONS[i % RIBBONS.length]} />;
      })}
      <Pandeiro x={102} y={32} />
      <Pandeiro x={114} y={46} />
      <MusicNotes x={95} y={14} color="#7a3b45" />
      <Timber x={120} y={14} w={60} h={3} color="#8c5844" />
      <path d="M127 16H174V49H170V52H163V55H155V59H147V55H138V52H132V49H127Z" fill="#583745" />
      <path d="M125 16H171V46H168V49H162V52H155V55H144V52H138V49H131V46H125Z" fill="#e9b46a" />
      <path d="M127 17H169V45H166V47H160V50H154V53H145V50H139V47H133V45H127Z" fill="#ac484b" />
      <path d="M127 17H131V45H129V43H127Z M165 17H169V45H165Z" fill="#8f3b49" />
      <path d="M134 18H136V46H134Z M161 19H163V46H161Z" fill="#c66557" />
      <g transform="translate(135 21) scale(2 1)">{BANNER_ART.map((p, i) => <rect key={i} x={p.x} y={p.y} width={p.w} height={1} fill={p.c} />)}</g>
      {paint([[131, 32, 2, 1, '#eec27b'], [131, 33, 1, 2, '#eec27b'], [162, 33, 5, 1, '#eec27b'], [164, 31, 1, 4, '#eec27b'], [135, 41, 27, 2, '#e7a961'], [138, 43, 21, 1, '#d49062'], [121, 16, 2, 47, '#67463d'], [122, 19, 1, 38, '#b47e55'], [173, 17, 2, 28, '#b47e55'], [119, 61, 8, 2, '#64444a']])}
      <g className="cw-sway" style={{ animationDuration: '3.6s' }}>
        {RIBBONS.map((color, i) => <path key={color} d={`M${137 + i * 5} ${49 + i % 3 * 2}h2v8h1v3h-2v-3h-1z`} fill={color} />)}
      </g>
      <Timber x={177} y={39} w={49} h={3} color="#97724e" />
      <BastiaoHat x={178} y={21} cap="#ca6255" />
      <BastiaoHat x={202} y={20} cap="#699692" />
      {paint([[223, 20, 3, 19, '#684441'], [222, 19, 5, 4, '#a57554'], [224, 24, 1, 23, '#f9cd89']])}
      <path d="M222 35H227V38H230V42H229V44H231V47H229V49H219V47H217V44H220V42H219V39H221Z" fill="#694441" />
      <path d="M223 36H226V39H228V42H227V44H229V46H227V48H220V46H219V44H222V42H221V39H222Z" fill="#c98c5d" />
      {paint([[223, 41, 4, 3, '#5b3c3f'], [224, 37, 1, 10, '#e9ba80'], [222, 46, 5, 1, '#8a5947']])}
      <Timber x={166} y={64} w={53} h={3} color="#8b6150" />
      {paint([[170, 67, 3, 5, '#593c38'], [213, 67, 3, 5, '#593c38']])}
      <path d="M173 48H191V50H194V61H191V64H173V62H170V51H173Z" fill="#653b42" />
      <path d="M174 51H192V61H172V53H174Z" fill="#a84d50" />
      <path d="M173 48H190V49H193V51H190V53H173V52H171V50H173Z" fill="#e6bd83" />
      {paint([[174, 50, 15, 1, '#ffe0a9'], [172, 60, 21, 1, '#dc9c66'], [175, 53, 1, 7, '#ecc07c'], [180, 53, 1, 7, '#ecc07c'], [186, 53, 1, 7, '#ecc07c'], [190, 53, 1, 7, '#ecc07c'], [182, 49, 17, 1, '#885345'], [192, 50, 9, 1, '#ad7452']])}
      <Pandeiro x={206} y={57} />
      <Timber x={60} y={56} w={38} h={4} color="#926e50" />
      {paint([[63, 60, 3, 5, '#5b443b'], [91, 60, 3, 5, '#5b443b'], [70, 51, 20, 5, '#4f676c'], [70, 51, 20, 1, '#c7986e'], [71, 53, 18, 1, '#7b8c80'], [75, 48, 17, 3, '#a35d54'], [75, 48, 17, 1, '#e0aa76']])}
      {/* Velas acesas para São Sebastião, uma de cada lado da mesa. */}
      <Candle x={65} y={56} time={time} h={5} />
      <Candle x={95} y={56} time={time} h={7} wax="#f2e2c4" />
      <SleepyCat x={215} y={82} coat="frajola" flip time={time} />
    </RoomShell>
  );
});

export const CATAGUASES_ROOMS = {
  hiphop: { fx: 153, floor: STUDIO.floor, Scene: Sektor },
  tear: { fx: 145, floor: LOOM.floor, Scene: Alcione },
  rural: { fx: 145, floor: COMMUNITY.floor, Scene: Adalia },
  charola: { fx: 147, floor: CHAROLA.floor, Scene: Joao },
};
