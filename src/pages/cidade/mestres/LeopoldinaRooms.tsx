import { memo, type CSSProperties } from 'react';
import { Pixels, type DayTime } from '../../../components/Scene';
import { fromAscii, shade, toRuns } from '../../../lib/pixel';
import { Candle, MusicNotes, paint, PixelWindow, RoomConfetti, RoomLamp, RoomRug, RoomShell, SleepyDog, Twinkle, type PixelRect, type RoomTheme } from './roomArt';

const dance: RoomTheme = {
  wall: '#e3cad7', wallShade: '#b98ca8', panel: '#876782', wood: '#533747', woodLight: '#ad7460',
  floor: '#a96450', floorLine: '#753f3c', accent: '#edb75e',
};

const pearl: RoomTheme = {
  wall: '#345053', wallShade: '#283e48', panel: '#253739', wood: '#1d282c', woodLight: '#84533b',
  floor: '#64403a', floorLine: '#3d3032', accent: '#e2a961',
};

const festival: RoomTheme = {
  wall: '#dfd6b5', wallShade: '#bba988', panel: '#526879', wood: '#4f3531', woodLight: '#ab7155',
  floor: '#a05744', floorLine: '#733f3b', accent: '#efbf73',
};

const rose = toRuns(fromAscii([
  '..aa.b...',
  '.ababb...',
  '.abccba..',
  '..abbba..',
  '...aab.ee',
  '.dddddde.',
  'dd...d...',
  '.....d...',
], { a: '#8c405a', b: '#d96b74', c: '#ffc1a0', d: '#43746c', e: '#78a184' }));

const blackbird = toRuns(fromAscii([
  '...........sss.....',
  '..........skkks....',
  '..........skwkkyy..',
  '.......ssskkkks....',
  '.....sskkkkkkss....',
  '...ssskkskssk......',
  '..skkkkkksk........',
  '.kkksskkkss........',
  'kks..sks...........',
  '.....d.d...........',
  '..ddddddddddddd....',
], { s: '#46525d', k: '#202831', w: '#fcdf9b', y: '#c9864e', d: '#704845' }));

function Frame({ x, y, w, h, fill, edge = '#87574f' }: { x: number; y: number; w: number; h: number; fill: string; edge?: string }) {
  return <g>{paint([
    [x + 2, y + 2, w, h, '#3c2b39'], [x, y, w, h, edge], [x + 1, y + 1, w - 2, 1, shade(edge, 0.35)],
    [x + 1, y + 2, 1, h - 4, shade(edge, 0.22)], [x + 3, y + 3, w - 6, h - 6, fill],
    [x + 2, y + h - 2, w - 4, 1, shade(edge, -0.3)],
  ])}</g>;
}

function Flower({ x, y, petal, heart }: { x: number; y: number; petal: string; heart: string }) {
  return <g>{paint([
    [x + 1, y, 1, 3, petal], [x, y + 1, 3, 1, petal], [x + 1, y + 1, 1, 1, heart],
  ])}</g>;
}

function Mirror({ x, y, width }: { x: number; y: number; width: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 47V12H2V7H5V4H9V2H14V0H${width - 14}V2H${width - 9}V4H${width - 5}V7H${width - 2}V12H${width}V47Z`} fill="#674757" />
      <path d={`M2 44V12H4V8H8V5H13V3H${width - 13}V5H${width - 8}V8H${width - 4}V12H${width - 2}V44Z`} fill="#d2a17d" />
      <path d={`M5 41V13H7V9H10V7H15V5H${width - 15}V7H${width - 10}V9H${width - 7}V13H${width - 5}V41Z`} fill="#70949c" />
      <path d={`M6 40V14H8V10H11V8H16V6H${width - 16}V8H${width - 11}V10H${width - 8}V14H${width - 6}V40Z`} fill="#a1b7b9" />
      <path d={`M6 19H${width - 6}V30H6ZM6 34H${width - 6}V36H6Z`} fill="#c2ced0" opacity=".55" />
      <path d="M10 21H12V17H14V13H16V10H22V13H20V17H18V21H16V25H14V29H12V33H9V28H10Z" fill="#d9e0d9" opacity=".6" />
      {paint([[6, 38, width - 12, 2, '#789597'], [12, 45, width - 24, 1, '#d3a482']])}
    </g>
  );
}

function ChitaDress({ x, y, color }: { x: number; y: number; color: string }) {
  const glint = shade(color, .31);
  const fold = shade(color, -.28);
  const deep = shade(color, -.53);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M15 6V2H16V0H20V2H21V6H25V8H27V16H24V21H27V24H30V28H33V32H36V36H35V39H29V41H8V40H2V37H0V34H3V29H6V25H9V22H12V18H9V11H10V8H12V6Z" fill="#492f44" />
      <path d="M16 3H20V7H23V9H25V13H22V17H14V13H11V10H14V7H16Z" fill="#e4bb93" />
      <path d="M12 16V12H15V14H20V12H24V17H21V20H15V17Z" fill={fold} />
      <path d="M13 21H23V23H27V27H30V31H33V35H35V37H29V39H9V38H3V35H5V31H8V27H11V24H13Z" fill={color} />
      <path d="M16 23H18V34H17V38H13V34H14V29H15ZM22 23H24V28H26V32H28V38H24V34H23V28ZM6 33H10V36H12V38H8V37H5Z" fill={fold} />
      <path d="M5 35H9V36H15V37H24V36H29V35H33V37H29V39H9V38H3V37H5Z" fill={deep} />
      <path d="M8 32H10V35H7V36H5V35H6V34H8ZM18 24H20V33H19V35H17V32H18ZM25 26H27V30H29V33H27V32H25Z" fill={glint} />
      {paint([[14, 19, 9, 1, '#ffe3a7'], [15, 20, 7, 1, '#bb875c'], [16, 15, 1, 1, '#fff3c5'], [20, 15, 1, 1, '#fff3c5']])}
      {[[11, 27], [20, 23], [24, 31], [13, 33], [28, 33], [8, 33], [21, 34]].map(([fx, fy], index) => (
        <Flower key={index} x={fx} y={fy} petal={index % 2 ? '#efbd84' : '#f5dfb2'} heart={index % 2 ? '#793d66' : '#a35169'} />
      ))}
      {paint([[17, 41, 2, 7, '#815748'], [18, 41, 1, 7, '#b47755'], [13, 48, 10, 2, '#603f47'], [15, 47, 6, 1, '#9f775c']])}
    </g>
  );
}

function HangingSkirt({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M8 0H9V2H12V4H14V6H11V8H12V10H13V12H14V14H15V17H12V18H5V17H2V16H3V13H4V11H5V9H6V6H3V4H6V2H8Z" fill="#573e56" />
      <path d="M7 7H10V9H11V11H12V13H13V16H11V17H5V16H4V14H5V12H6V10H7Z" fill={color} />
      {paint([[6, 7, 5, 1, '#edc885'], [9, 9, 1, 7, shade(color, -.26)], [5, 12, 1, 2, shade(color, .35)], [5, 16, 6, 1, shade(color, -.31)]])}
      <Flower x={6} y={13} petal="#e7c4a6" heart="#9e5465" />
    </g>
  );
}

function Accordion({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 4H4V1H24V2H28V4H32V18H28V20H3V18H0Z" fill="#422d3a" />
      {paint([
        [2, 4, 7, 13, '#874454'], [3, 5, 5, 11, '#e9cca0'], [9, 3, 15, 15, '#b85b60'], [10, 4, 13, 2, '#ee8b71'],
        [10, 15, 13, 2, '#753949'], [24, 5, 6, 12, '#693745'], [25, 6, 4, 10, '#ae6370'], [26, 7, 1, 7, '#f7d7a3'],
        [4, 6, 2, 2, '#52414b'], [4, 10, 2, 2, '#52414b'], [4, 14, 2, 1, '#52414b'],
        ...Array.from({ length: 6 }, (_, i): PixelRect => [11 + i * 2, 6, 1, 9, i % 2 ? '#f09a75' : '#7f4559']),
      ])}
    </g>
  );
}

const Renata = memo(function Renata({ time }: { time: DayTime }) {
  return (
    <RoomShell theme={dance} time={time} light={[[20, 15, 42, 35]]} lamps={[[77, 4], [189, 4]]}>
      <PixelWindow x={20} y={15} w={42} h={35} time={time} landscape="town" frame="#935b57" />
      <RoomRug x={92} y={68} w={103} h={19} dark="#854958" light="#c57672" accent="#efb971" />
      <RoomLamp x={77} y={4} time={time} color="#fbc584" />
      <RoomLamp x={189} y={4} time={time} color="#fbc584" />
      <Mirror x={110} y={12} width={76} />
      <Frame x={77} y={21} w={28} h={28} fill="#efd3a5" />
      <g transform="translate(82 29)"><Pixels runs={blackbird} /></g>
      {paint([
        [82, 26, 18, 1, '#b36b65'], [83, 42, 16, 1, '#c68972'], [5, 59, 55, 3, '#75465a'], [8, 57, 49, 2, '#c48273'],
        [11, 62, 44, 5, '#67404e'], [12, 62, 19, 3, '#925061'], [36, 62, 18, 3, '#925061'],
        [109, 46, 79, 3, '#664650'], [110, 46, 77, 1, '#e5b181'], [117, 49, 2, 8, '#70515a'], [178, 49, 2, 8, '#70515a'],
        [195, 22, 37, 2, '#644253'], [196, 22, 35, 1, '#e1a87f'], [194, 23, 2, 43, '#604153'], [231, 23, 2, 43, '#604153'],
        [194, 65, 40, 2, '#503b4b'], [196, 65, 36, 1, '#c48473'],
        [73, 55, 30, 3, '#523748'], [74, 54, 28, 1, '#c7806f'], [76, 58, 3, 8, '#734758'], [97, 58, 3, 8, '#734758'],
        [5, 69, 51, 2, '#754450'], [112, 70, 60, 2, '#784452'], [195, 68, 38, 2, '#5d3e4d'],
      ])}
      <Accordion x={72} y={36} />
      {[17, 44, 203].map((x, index) => (
        <g key={x} transform={`translate(${x} ${index === 2 ? 52 : 49})`}>
          <path d="M0 6H2V4H5V1H11V4H14V6H16V8H0Z" fill="#a4694a" />
          {paint([[3, 6, 11, 1, '#efbb68'], [6, 2, 4, 2, '#dea85b'], [5, 4, 7, 1, '#87485c']])}
        </g>
      ))}
      <g className="cw-sway" style={{ transformBox: 'fill-box', transformOrigin: 'center top' }}>
        <HangingSkirt x={197} y={24} color="#6a9c8f" />
        <HangingSkirt x={211} y={24} color="#be797f" />
      </g>
      <ChitaDress x={136} y={18} color="#c74663" />
      {[22, 34, 213].map((x, index) => <g key={x} transform={`translate(${x} ${index === 2 ? 11 : 64})`}><Pixels runs={rose} /></g>)}
      {/* O assum-preto do quadro canta, o espelho brilha e caem pétalas da rosa pendurada. */}
      <MusicNotes x={100} y={22} color="#5b3550" />
      <Twinkle x={120} y={21} big />
      <Twinkle x={171} y={31} delay={-1.3} />
      <Twinkle x={126} y={44} delay={-2.1} />
      <RoomConfetti x={211} y={19} w={10} count={3} colors={['#d96b74', '#8c405a', '#ffc1a0']} />
    </RoomShell>
  );
});

function BrassMark({ x, y, color }: { x: number; y: number; color: string }) {
  return <path d={`M${x + 3} ${y}h1v2h2v1h1v1h-1v1h-2v2h-1v-2h-2v-1h-1v-1h1v-1h2Z`} fill={color} />;
}

function PearlMural({ time }: { time: DayTime }) {
  return (
    <g>
      <path d="M106 48V16H110V12H116V8H180V12H186V16H190V48H185V52H111V48Z" fill="#182d38" />
      <path d="M109 47V17H113V13H118V10H178V13H183V17H187V47H183V50H113V47Z" fill="#b77c4a" />
      <path d="M111 45V18H115V15H120V12H176V15H181V18H185V45H181V48H115V45Z" fill="#2d4f50" />
      <path d="M118 35H121V30H126V24H132V19H141V16H156V17H165V20H172V25H176V29H179V35H176V39H171V43H163V46H133V43H126V39H121V37H118Z" fill="#77615c" />
      <path d="M122 33H126V28H131V23H138V20H148V19H158V21H165V24H170V28H174V32H177V35H173V38H168V42H160V44H137V42H129V38H125V36H122Z" fill="#c18c65" />
      <path d="M126 33H131V28H136V24H142V22H156V23H162V26H169V30H173V35H169V38H164V41H155V42H140V40H133V37H129V35H126Z" fill="#334751" />
      <path d="M130 34H138V36H145V37H157V36H164V34H170V36H166V39H157V41H140V40H134V37H130Z" fill="#59807f" />
      <path d="M139 26H142V23H147V22H151V23H156V26H158V34H156V37H152V39H145V37H141V34H139Z" fill="#1b2935" />
      <path d="M141 26H144V24H153V26H156V33H154V36H150V37H146V36H143V33H141Z" fill="#425c68" />
      <path d="M143 26H146V24H152V26H154V30H151V32H144V30H143Z" fill="#79a0a0" />
      <path d="M145 26H150V29H148V30H144V27H145Z" fill="#d7d9bd" />
      {paint([[146, 26, 2, 1, '#fff0c4'], [150, 35, 3, 1, '#a6b6b1'], [137, 45, 22, 1, '#e6bc80'], [123, 13, 12, 1, '#5c7369'], [165, 13, 9, 1, '#5c7369']])}
      <BrassMark x={135} y={17} color="#e7ba7b" />
      <BrassMark x={161} y={30} color="#ecc891" />
      <g className={time === 'day' ? undefined : 'mz-neon'}><BrassMark x={154} y={19} color="#ffdf9d" /></g>
    </g>
  );
}

function Jacquard({ x, y, color, center }: { x: number; y: number; color: string; center: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0 0H24V2H22V38H19V41H16V39H13V42H10V39H7V41H4V38H2V2H0Z" fill="#1d2d34" />
      {paint([[0, 1, 24, 1, '#b68151'], [4, 4, 16, 32, color], [4, 4, 2, 32, shade(color, -0.27)], [19, 4, 1, 32, shade(color, 0.23)], [7, 5, 10, 1, center], [7, 34, 10, 1, center]])}
      {[7, 16, 25].map((dy, index) => (
        <g key={dy} transform={`translate(${index % 2 ? 1 : 0} ${dy})`}>
          <path d="M10 0H14V2H16V4H18V6H16V8H14V10H10V8H8V6H6V4H8V2H10Z" fill={center} />
          <path d="M11 2H13V4H15V6H13V8H11V6H9V4H11Z" fill="#594d51" />
          <rect x="11" y="4" width="2" height="2" fill="#f5cf91" />
        </g>
      ))}
    </g>
  );
}

function Atabaque({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M2 1H5V0H18V1H22V3H24V7H22V15H21V20H20V25H19V29H16V30H7V29H4V25H3V20H2V14H1V8H0V3H2Z" fill="#342e37" />
      <path d="M2 7H22V14H20V22H19V26H17V28H6V26H5V22H4V15H3Z" fill={color} />
      <path d="M4 8H8V16H9V22H10V28H7V26H6V21H5V15H4Z" fill={shade(color, 0.25)} />
      <path d="M16 8H21V15H20V22H19V26H16V28H14V26H15V20H16Z" fill={shade(color, -0.32)} />
      <path d="M3 3H6V2H18V3H21V5H20V7H4V6H2V4H3Z" fill="#e8c294" />
      <path d="M5 4H19V5H18V6H6V5H5Z" fill="#a76f61" />
      <path d="M7 3H16V4H10V5H5V4H7Z" fill="#fce0b4" />
      {paint([[4, 8, 17, 1, '#f2bf74'], [5, 11, 15, 1, '#5a4145'], [6, 25, 13, 1, '#be8a58'], [7, 27, 10, 1, '#efb374']])}
      {[5, 10, 15, 20].map((px, index) => (
        <path key={px} d={`M${px} 7h1v5h${index % 2 ? -1 : 1}v5h${index % 2 ? -1 : 1}v5h-1v-5h${index % 2 ? 1 : -1}v-5h${index % 2 ? 1 : -1}Z`} fill="#edc88f" />
      ))}
    </g>
  );
}

/** Espada-de-são-jorge num vaso de barro; `y` é o chão. */
function SnakePlant({ x, y }: { x: number; y: number }) {
  const base = y - 9;
  // Folhas largas e pontudas, com faixas claras e a borda amarela, abrindo em leque.
  const blades: [dx: number, h: number, lean: number][] = [[-6, 13, -3], [-3, 20, -1], [0, 16, 1], [3, 22, 0], [5, 12, 3]];
  return (
    <g>
      <rect x={x - 6} y={y - 1} width={15} height={2} fill="#120a18" opacity={0.25} />
      <g className="cw-sway" style={{ '--a': '1.2deg', animationDuration: '5s' } as CSSProperties}>
        {blades.map(([dx, h, lean], i) => (
          <g key={dx}>
            {paint(Array.from({ length: h }, (_, row): PixelRect[] => {
              const bx = x + dx + Math.round((lean * (h - row)) / h);
              const by = base - h + row;
              if (row < 2) return [[bx + 1, by, 1, 1, '#2a5240']];
              const band = (row + i) % 4 === 0;
              return [[bx - 1, by, 1, 1, '#1d3a2c'], [bx, by, 1, 1, band ? '#8fbc78' : '#3b6a49'], [bx + 1, by, 1, 1, band ? '#6c9e62' : '#2f5d43'], [bx + 2, by, 1, 1, '#d8c95c'], [bx + 3, by, 1, 1, '#1d3a2c']];
            }).flat())}
          </g>
        ))}
      </g>
      {paint([[x - 7, base, 16, 2, '#c66f4c'], [x - 7, base, 16, 1, '#e08b62'], [x - 6, base + 2, 14, 7, '#a5553a'], [x + 5, base + 2, 3, 7, '#7e3d2b'], [x - 5, base + 3, 1, 4, '#c87252'], [x - 6, base + 5, 14, 1, '#8c4630']])}
    </g>
  );
}

const Amaury = memo(function Amaury({ time }: { time: DayTime }) {
  return (
    <RoomShell theme={pearl} time={time} light={[[17, 15, 42, 29]]} lamps={[[101, 4], [185, 4]]}>
      <PixelWindow x={17} y={15} w={42} h={29} time={time} landscape="town" frame="#795a48" />
      <RoomLamp x={101} y={4} time={time} color="#e4b471" />
      <RoomLamp x={185} y={4} time={time} color="#dcb173" />
      <RoomRug x={58} y={71} w={145} h={18} dark="#372f3d" light="#654745" accent="#c78f5a" />
      <path d="M98 15H101V20H104V25H108V30H111V35H114V40H117V46H121V52H111V49H106V42H103V34H101V27H98Z" fill="#f6c886" opacity=".14" />
      <path d="M188 15H191V21H190V29H187V35H184V41H180V47H176V52H166V47H170V42H173V37H176V31H180V26H183V20H186V15Z" fill="#bde3bf" opacity=".14" />
      <Jacquard x={76} y={13} color="#985b4e" center="#e0ac65" />
      <Jacquard x={194} y={12} color="#498179" center="#d49462" />
      <PearlMural time={time} />
      <Frame x={62} y={46} w={20} h={15} fill="#b47f70" edge="#a77651" />
      <g transform="translate(63 47)">
        {paint([[3, 5, 3, 5, '#34353e'], [7, 4, 3, 6, '#573e42'], [11, 5, 5, 5, '#34353e'], [4, 4, 1, 1, '#d6a27b'], [8, 3, 1, 1, '#d6a27b'], [13, 4, 1, 1, '#d6a27b']])}
      </g>
      {paint([
        [101, 60, 104, 7, '#303139'], [104, 59, 99, 2, '#855d49'], [97, 66, 112, 4, '#926343'], [98, 67, 111, 1, '#bc8157'],
        [94, 70, 118, 4, '#513e41'], [96, 71, 113, 1, '#a36a4b'], [96, 74, 116, 1, '#283039'],
        [111, 68, 4, 1, '#ebb477'], [191, 68, 4, 1, '#ebb477'], [107, 63, 92, 3, '#533b3b'],
      ])}
      <Atabaque x={107} y={41} color="#96644f" />
      <Atabaque x={163} y={39} color="#a66a4a" />
      <Atabaque x={133} y={42} color="#b87c4d" />
      {[20, 214].map((x) => (
        <g key={x} transform={`translate(${x} 46)`}>
          <path d="M2 0H16V1H18V20H16V22H1V20H0V2H2Z" fill="#222930" />
          {paint([[2, 2, 14, 17, '#3e4e4e'], [3, 3, 12, 1, '#68776a'], [6, 5, 6, 1, '#222930'], [4, 10, 10, 5, '#252e36'], [6, 8, 6, 9, '#252e36'], [6, 11, 6, 4, '#607577'], [8, 11, 2, 3, '#8e9a90'], [14, 17, 1, 1, '#f4bc70']])}
        </g>
      ))}
      {/* LEDs discretos sob os instrumentos e a madeira do tablado. */}
      <g className={time === 'day' ? undefined : 'mz-neon'}>{paint([[112, 64, 2, 1, '#ffcf83'], [146, 68, 3, 1, '#f0a36e'], [183, 64, 2, 1, '#b7d8ab']])}</g>
      {/* A pérola negra brilha no painel e o som dos atabaques sobe da caixa de som. */}
      <Twinkle x={150} y={22} color="#fff7dc" big />
      <MusicNotes x={116} y={30} color="#f6d7a0" />
      <MusicNotes x={219} y={36} color="#d9b47a" flip />
      <SnakePlant x={222} y={83} />
    </RoomShell>
  );
});

function Ribbon({ x, y, length, color, shift }: { x: number; y: number; length: number; color: string; shift: number }) {
  const shadow = shade(color, -.3);
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d={`M0 0H3V4H${3 + shift}V8H3V${length}H0V8H${shift}V4H0Z`} fill={color} />
      <path d={`M1 1H3V4H${3 + shift}V8H3V${length - 2}H2V8H${2 + shift}V4H1Z`} fill={shadow} />
      <rect x="0" y={length - 2} width="3" height="1" fill={shade(color, .33)} />
    </g>
  );
}

function Banner() {
  return (
    <g transform="translate(113 12)">
      <path d="M3 3H44V6H42V31H39V36H35V38H30V41H22V39H15V37H9V33H6V6H3Z" fill="#513943" opacity=".7" />
      <rect x="1" y="1" width="42" height="3" fill="#6d4b44" />
      {paint([[1, 1, 42, 1, '#c19261'], [0, 1, 2, 2, '#f1c77f'], [42, 1, 2, 2, '#f1c77f']])}
      <path d="M5 4H39V29H36V33H31V36H24V38H20V37H14V35H9V32H6V28H5Z" fill="#ad7145" />
      <path d="M6 5H38V28H35V32H30V35H23V37H20V36H14V34H10V31H7V27H6Z" fill="#f2c479" />
      <path d="M8 7H36V27H33V30H29V33H22V35H21V34H15V32H11V29H8Z" fill="#284e75" />
      <path d="M10 7H14V31H11V29H9V11H10ZM31 7H35V26H32V30H30V20H31Z" fill="#39668c" />
      <path d="M17 10H27V13H31V25H28V29H16V26H13V14H17Z" fill="#8e4857" />
      <path d="M18 11H26V14H29V24H26V27H17V24H15V15H18Z" fill="#ead3a6" />
      <path d="M21 13H23V17H27V19H24V21H25V24H22V22H20V24H18V21H20V19H17V17H21Z" fill="#b16c4f" />
      <path d="M21 14H22V18H26V19H23V21H24V23H23V22H21V21H20V20H21V19H18V18H21Z" fill="#f6bf63" />
      {paint([[10, 9, 2, 1, '#aabbad'], [32, 10, 2, 1, '#aabbad'], [11, 25, 1, 2, '#f9dda3'], [32, 25, 1, 2, '#f9dda3'], [20, 29, 3, 1, '#f9dda3']])}
      <g className="cw-sway" style={{ transformBox: 'fill-box', transformOrigin: 'center top' }}>
        {['#cc6874', '#f3c36f', '#75a797', '#e99572', '#d986ab', '#82a3b8'].map((color, index) => (
          <Ribbon key={color} x={8 + index * 5} y={30 + (index > 0 && index < 5 ? 3 : 0)} length={12 + (index % 3) * 3} color={color} shift={index % 2 ? -1 : 1} />
        ))}
      </g>
    </g>
  );
}

function Nativity() {
  return (
    <g transform="translate(156 34)">
      <path d="M0 26H4V12H8V9H12V6H16V3H20V0H25V3H29V6H33V9H36V12H39V26H43V30H40V36H37V31H6V36H3V30H0Z" fill="#573943" />
      <path d="M4 16H8V12H12V9H16V6H20V3H25V6H29V9H33V12H36V16H33V26H10V16H8V26H6V16Z" fill="#aa7351" />
      <path d="M10 15H14V12H18V9H22V7H25V9H29V12H32V15H34V25H10Z" fill="#8a5549" />
      <path d="M13 16H17V13H21V10H25V12H28V15H31V25H13Z" fill="#bb7950" />
      <path d="M16 20H18V17H21V19H22V25H15V22H16Z" fill="#53758d" />
      <path d="M27 17H30V19H31V25H25V22H26V19H27Z" fill="#a8495b" />
      {paint([[18, 17, 2, 2, '#e7b583'], [28, 16, 2, 2, '#e7b583'], [20, 21, 5, 2, '#f4d097'], [20, 23, 7, 1, '#e59e62'], [21, 22, 3, 1, '#fce9bb'], [22, 12, 2, 5, '#f7c675'], [20, 14, 6, 1, '#f8d99c'], [1, 26, 41, 2, '#c89163'], [2, 28, 39, 1, '#a56b4b'], [6, 30, 31, 1, '#7c5148']])}
    </g>
  );
}

function Guitar({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M8 0H15V6H13V19H15V22H17V25H15V28H19V33H21V38H19V42H15V44H6V42H2V39H0V33H2V29H5V26H3V21H5V18H8Z" fill="#543b40" />
      <path d="M9 2H13V5H12V19H14V23H16V25H13V28H17V33H19V38H17V41H14V42H7V41H4V38H2V34H4V30H7V25H5V22H7V19H9Z" fill="#bd7f4e" />
      <path d="M9 6H10V22H8V26H9V32H6V37H4V35H5V31H7V25H6V22H8V20H9Z" fill="#e1a569" />
      <path d="M12 31H16V34H17V38H15V40H9V41H7V40H6V39H12V37H13V34H12Z" fill="#9c5e48" />
      {paint([[8, 23, 5, 4, '#624145'], [9, 24, 3, 2, '#46343d'], [10, 5, 1, 32, '#e7bb79'], [12, 8, 1, 25, '#f2bf81'], [8, 35, 6, 2, '#663e3e'], [6, 3, 2, 1, '#e7bb79'], [14, 4, 2, 1, '#e7bb79']])}
    </g>
  );
}

const Serra = memo(function Serra({ time }: { time: DayTime }) {
  return (
    <RoomShell theme={festival} time={time} surface="tile" light={[[24, 14, 47, 36]]} lamps={[[86, 4], [186, 4]]}>
      <PixelWindow x={24} y={14} w={47} h={36} time={time} landscape="hills" frame="#895b50" />
      <RoomLamp x={86} y={4} time={time} color="#ffce82" />
      <RoomLamp x={186} y={4} time={time} color="#ffd081" />
      <RoomRug x={84} y={71} w={102} h={18} dark="#65464c" light="#b46d55" accent="#e2aa71" />
      {paint([
        [109, 12, 3, 55, '#674843'], [109, 12, 1, 55, '#a97d60'], [105, 66, 11, 2, '#553d43'],
        [13, 59, 67, 4, '#654543'], [14, 59, 65, 1, '#bc8a64'], [16, 63, 4, 5, '#533c41'], [74, 63, 4, 5, '#533c41'],
        [34, 68, 53, 2, '#714642'], [110, 68, 91, 3, '#714642'], [207, 69, 27, 3, '#704442'],
        [79, 24, 27, 3, '#6d5350'], [80, 24, 25, 1, '#a8795d'], [80, 27, 2, 3, '#6d5350'], [102, 27, 2, 3, '#6d5350'],
      ])}
      <Frame x={83} y={35} w={20} h={19} fill="#b6a587" />
      {paint([[87, 46, 12, 4, '#8d776d'], [91, 41, 4, 5, '#657977'], [93, 40, 1, 3, '#b28b61'], [87, 43, 3, 3, '#978376'], [97, 43, 2, 4, '#88928b']])}
      <Accordion x={41} y={42} />
      <Banner />
      <Nativity />
      {/* Velas no oratório e a estrela que guiou os Reis Magos brilhando em cima dele. */}
      <Candle x={161} y={60} time={time} h={5} />
      <Candle x={194} y={60} time={time} h={5} />
      <Guitar x={211} y={13} />
      <MusicNotes x={213} y={30} color="#7a4b3f" />
      <g transform="translate(194 49) scale(.73)"><Atabaque x={0} y={0} color="#477286" /></g>
      <g className="mz-neon"><BrassMark x={175} y={29} color="#fbd991" /></g>
      <Twinkle x={180} y={25} color="#fff2b8" big />
      <Twinkle x={170} y={31} color="#fff2b8" delay={-1.6} />
      <SleepyDog x={211} y={82} time={time} />
      {[78, 95].map((x, index) => (
        <g key={x} transform={`translate(${x} ${16 + index})`}>
          <path d="M1 5H4V2H6V0H10V2H13V5H15V7H0V5Z" fill={index ? '#a65c5a' : '#ab805a'} />
          {paint([[4, 4, 9, 1, '#f5cb7a'], [6, 2, 5, 1, '#e4a671'], [2, 6, 11, 1, '#79534d']])}
          <Ribbon x={3} y={7} length={8} color={index ? '#d98f9c' : '#6da3ad'} shift={1} />
          <Ribbon x={10} y={7} length={9} color={index ? '#84aaa5' : '#e4b275'} shift={-1} />
        </g>
      ))}
    </RoomShell>
  );
});

export const LEOPOLDINA_ROOMS = {
  danca: { fx: 153, floor: dance.floor, Scene: Renata },
  perola: { fx: 149, floor: pearl.floor, Scene: Amaury },
  folia: { fx: 154, floor: festival.floor, Scene: Serra },
};
