import type { DayTime } from '../../../components/Scene';

const PALETTE = {
  day: {
    ink: '#433338', roof: '#a94f3f', roofShade: '#7f3c3e', tile: '#cc6f51',
    brick: '#cb7651', brickShade: '#a4523e', brickLight: '#e18a5a', recess: '#a65a45',
    cream: '#f8e4ba', stone: '#d2ac8b', glass: '#42606b', glassLight: '#91b0ac',
    lawn: '#568657', grass: '#76a767', grassShade: '#396956',
    street: '#796e77', cobbles: ['#a99790', '#9a8b83', '#8d7d81', '#b6a296'], curb: '#d2b8a0',
    bark: '#775447', blossomInk: '#6b4876', blossomShade: '#945685', blossom: '#b86caf',
    blossomLight: '#d590cb', blossomBright: '#eeb9df', skyline: '#a48c93', skylineShade: '#827889',
  },
  dusk: {
    ink: '#482e3e', roof: '#a75049', roofShade: '#783743', tile: '#c76a56',
    brick: '#bc6753', brickShade: '#914748', brickLight: '#e28b65', recess: '#935146',
    cream: '#f3d1a6', stone: '#c89a86', glass: '#ad745e', glassLight: '#ffcc8d',
    lawn: '#4e6d56', grass: '#6c9061', grassShade: '#38534e',
    street: '#715c72', cobbles: ['#9f8183', '#8d747c', '#82677a', '#ab8e89'], curb: '#c6a091',
    bark: '#755047', blossomInk: '#63416f', blossomShade: '#8c517e', blossom: '#b466a2',
    blossomLight: '#cf82b8', blossomBright: '#ebadcf', skyline: '#a38292', skylineShade: '#836482',
  },
  night: {
    ink: '#292636', roof: '#673a44', roofShade: '#4b2d40', tile: '#8e4c52',
    brick: '#985845', brickShade: '#75413f', brickLight: '#ad654b', recess: '#724242',
    cream: '#d7baa1', stone: '#a3878a', glass: '#b57852', glassLight: '#ffcf84',
    lawn: '#344e49', grass: '#496b54', grassShade: '#293d44',
    street: '#504956', cobbles: ['#766670', '#655a67', '#5b5261', '#857574'], curb: '#9c8382',
    bark: '#55414e', blossomInk: '#493958', blossomShade: '#614570', blossom: '#83578e',
    blossomLight: '#aa70a5', blossomBright: '#c189bc', skyline: '#66556d', skylineShade: '#4c465c',
  },
} satisfies Record<DayTime, object>;

type Palette = (typeof PALETTE)[DayTime];

const TREE_SPARKS = [[7, 12], [9, 9], [13, 5], [16, 10], [19, 7], [22, 4], [25, 9], [28, 12], [31, 10], [33, 15], [15, 17], [11, 22], [24, 19], [30, 24], [20, 27], [26, 30]];

function Ipe({ x, y, mirrored = false, colors: c }: { x: number; y: number; mirrored?: boolean; colors: Palette }) {
  return (
    <g transform={`translate(${x} ${y})${mirrored ? ' scale(-1 1)' : ''}`}>
      <path d="M8 48H16V45H27V47H33V50H8Z" fill={c.grassShade} />
      <path d="M17 49V32H13V28H9V23H13V25H17V29H20V25H23V22H26V19H30V23H27V27H24V31H22V49Z" fill={c.ink} />
      <path d="M18 48V33H16V29H14V27H17V30H21V27H24V24H27V22H29V24H27V28H24V32H21V48Z" fill={c.bark} />
      <path d="M18 33H11V31H6V27H3V24H1V15H3V11H6V7H11V4H16V1H23V3H29V5H33V8H37V14H39V23H37V27H33V30H28V33H23V35H18Z" fill={c.blossomInk} />
      <path d="M5 24V20H3V16H6V12H10V7H15V4H22V6H26V5H31V8H34V12H37V20H35V25H31V27H28V30H21V32H17V29H12V30H8V26Z" fill={c.blossomShade} />
      <path d="M5 18V14H8V11H13V7H18V5H23V8H27V7H31V11H34V15H36V18H33V22H28V25H22V22H17V25H11V23H7V20H5Z" fill={c.blossom} />
      <path d="M7 15H10V12H14V9H18V7H22V10H26V12H23V15H17V19H14V17H10V19H7ZM27 11H31V14H34V17H30V16H27ZM20 17H26V20H22V22H18V19H20Z" fill={c.blossomLight} />
      {TREE_SPARKS.map(([px, py], i) => <rect key={i} x={px} y={py} width={i % 3 ? 2 : 1} height={1} fill={i % 4 ? c.blossomLight : c.blossomBright} />)}
    </g>
  );
}

function Cypress({ x, y, colors: c }: { x: number; y: number; colors: Palette }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M4 0H6V4H8V11H9V17H10V34H8V37H2V35H0V20H1V13H2V6H4Z" fill={c.grassShade} />
      <path d="M4 5H6V10H7V17H8V28H6V34H3V31H2V20H3V12H4Z" fill={c.lawn} />
      <path d="M4 12H5V19H4V27H3V19H4ZM5 24H6V29H5Z" fill={c.grass} />
    </g>
  );
}

function Shutter({ x, y, colors: c }: { x: number; y: number; colors: Palette }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={-1} y={-1} width={10} height={15} fill={c.brickShade} />
      <rect width={8} height={12} fill={c.cream} />
      <rect x={1} y={1} width={6} height={10} fill={c.glass} />
      <path d="M1 2H7V3H1ZM1 5H7V6H1ZM1 8H7V9H1Z" fill={c.glassLight} />
      <rect x={3} width={1} height={12} fill={c.stone} />
      <rect x={-1} y={12} width={10} height={1} fill={c.cream} />
    </g>
  );
}

const TERRACE_BRICKS = Array.from({ length: 12 }, (_, row) =>
  Array.from({ length: 15 }, (_, col) => {
    const x = 53 + col * 6 + (row % 2 ? 3 : 0);
    const y = 55 + row * 3;
    const width = (row + col) % 3 ? 3 : 4;
    return `M${x} ${y}h${width}v1h${-width}z`;
  }).join(' '),
);

const COBBLE_ROWS = [
  { y: 110, height: 2, spacing: 7, offset: 0 },
  { y: 113, height: 3, spacing: 9, offset: -3 },
  { y: 117, height: 3, spacing: 11, offset: -7 },
  { y: 121, height: 4, spacing: 13, offset: -4 },
];

const PETALS = [[8, 107], [14, 110], [19, 113], [25, 107], [29, 111], [35, 109], [39, 114], [46, 111], [149, 110], [157, 113], [163, 108], [170, 112], [180, 108], [185, 113]];

export function LeopoldinaPostcard({ time }: { time: DayTime }) {
  const c = PALETTE[time];

  return (
    <g>
      {/* A torre da catedral ao fundo, atrás do jardim. */}
      <path d="M152 83V64H158V61H163V57H166V46H168V38H170V33H171V28H172V24H173V28H174V33H176V38H177V44H179V58H185V62H192V88H152Z" fill={c.skylineShade} />
      <path d="M164 59H167V46H177V64H183V62H187V66H192V88H159V67H164Z" fill={c.skyline} />
      <path d="M169 49H171V53H169ZM173 49H175V53H173ZM168 55H176V56H168ZM171 58H174V61H171Z" fill={c.skylineShade} />
      <path d="M0 92H9V89H25V91H43V87H69V91H118V88H141V90H160V88H183V90H192V112H0Z" fill={c.lawn} />
      <path d="M0 97H10V95H32V97H43V96H53V100H151V97H169V99H190V97H192V107H0Z" fill={c.grass} />
      <path d="M37 101H154V106H145V108H40V105H32V103H37Z" fill={c.grassShade} />
      <Cypress x={40} y={63} colors={c} />
      <Cypress x={150} y={64} colors={c} />

      {/* Corpo de tijolo, tesoura do telhado, chaminé e beirais. */}
      <path d="M50 48H141L152 54V95L141 101H50Z" fill={c.ink} />
      <path d="M51 51H140V98H51Z" fill={c.brick} />
      <path d="M140 52L150 57V95L140 98Z" fill={c.brickShade} />
      <path d="M141 63H148V64H141ZM141 71H148V72H141ZM141 80H148V81H141ZM141 88H148V89H141Z" fill={c.recess} />
      <path d="M53 52H139V54H53ZM51 96H140V98H51Z" fill={c.brickShade} />
      <path d={TERRACE_BRICKS.join(' ')} fill={c.brickLight} opacity={0.52} />
      <path d="M73 52H121V98H73Z" fill={c.recess} />
      <path d="M60 40V29H58V26H70V29H68V40Z" fill={c.ink} />
      <path d="M60 29H67V40H60Z" fill={c.brickShade} />
      <path d="M60 29H63V38H60ZM59 27H69V28H59Z" fill={c.brickLight} />
      <path d="M44 48H47V45H51V43H56V41H60V39H65V37H71V35H125V37H132V39H138V41H144V44H149V47H154V52H44Z" fill={c.ink} />
      <path d="M46 48H49V46H53V44H58V42H62V40H67V38H73V36H125V38H131V40H137V42H143V45H148V48H152V50H46Z" fill={c.roof} />
      <path d="M124 36H125V38H131V40H137V42H143V45H148V48H152V50H135V47H132V43H129V41H127V39H124Z" fill={c.roofShade} />
      <path d="M72 37H122V38H72ZM65 40H124V41H65ZM58 43H127V44H58ZM51 46H131V47H51ZM46 49H136V50H46Z" fill={c.tile} />
      {[{ y: 41, x: 68, n: 8 }, { y: 44, x: 62, n: 10 }, { y: 47, x: 53, n: 11 }].map(({ x, y, n }) => (
        <path key={y} d={Array.from({ length: n }, (_, i) => `M${x + i * 7} ${y}h1v2h-1z`).join(' ')} fill={c.roofShade} />
      ))}
      <path d="M48 51H148V53H48Z" fill={c.stone} />
      <path d="M48 51H143V52H48Z" fill={c.cream} />

      {/* Venezianas, sacada e o pórtico de quatro colunas. */}
      {[54, 64, 122, 132].map((x) => (
        <g key={x}>
          <Shutter x={x} y={57} colors={c} />
          <Shutter x={x} y={79} colors={c} />
        </g>
      ))}
      <path d="M91 57H104V72H91Z" fill={c.ink} />
      <path d="M92 58H103V72H92Z" fill={c.glass} />
      <path d="M93 59H97V66H93ZM99 59H102V66H99Z" fill={c.glassLight} />
      <path d="M95 58H96V67H95ZM100 58H101V67H100ZM92 62H103V63H92Z" fill={c.stone} />
      <path d="M90 82H105V98H90Z" fill={c.ink} />
      <path d="M91 82H104V84H91Z" fill={c.glassLight} />
      <path d="M92 85H97V98H92ZM98 85H103V98H98Z" fill={c.bark} />
      <path d="M93 87H96V93H93ZM99 87H102V93H99Z" fill={c.ink} />
      <path d="M78 57H85V73H78Z" fill={c.blossom} />
      <path d="M111 57H117V73H111Z" fill={c.tile} />
      <path d="M80 59H83V61H80ZM80 64H83V65H80ZM79 68H84V70H79ZM112 58H116V60H112ZM112 63H115V65H112ZM113 68H115V71H113Z" fill={c.cream} opacity={0.78} />
      <path d="M74 71H121V72H74ZM73 76H122V78H73Z" fill={c.cream} />
      <path d="M73 78H122V79H73Z" fill={c.stone} />
      <path d={Array.from({ length: 15 }, (_, i) => `M${76 + i * 3} 72h1v4h-1z`).join(' ')} fill={c.stone} />
      {[74, 86, 106, 118].map((x) => (
        <g key={x} transform={`translate(${x} 54)`}>
          <rect x={1} width={5} height={44} fill={c.brickShade} />
          <path d="M-1 0H6V2H5V40H6V44H-1V40H0V2H-1Z" fill={c.cream} />
          <path d="M3 3H5V40H3ZM-1 42H6V44H-1Z" fill={c.stone} />
        </g>
      ))}
      <path d="M72 50H124V54H72Z" fill={c.cream} />
      <path d="M72 53H124V54H72Z" fill={c.stone} />

      {/* Degraus, gradil e pedras em perspectiva. */}
      <path d="M77 98H118V100H122V102H126V106H70V104H74V101H77Z" fill={c.stone} />
      <path d="M77 98H118V99H77ZM74 101H122V102H74ZM70 104H126V105H70Z" fill={c.cream} />
      <path d="M77 105H119L129 110H66Z" fill={c.curb} />
      {[[40, 76], [120, 153]].map(([start, end]) => (
        <g key={start}>
          <rect x={start} y={97} width={end - start} height={1} fill={c.ink} />
          <rect x={start} y={103} width={end - start} height={1} fill={c.ink} />
          <path d={Array.from({ length: 9 }, (_, i) => `M${start + i * 4} 96h1v10h-1z`).join(' ')} fill={c.ink} />
          <path d={`M${start} 95h3v12h-3z M${end - 2} 95h3v12h-3z`} fill={c.stone} />
          <path d={`M${start - 1} 94h5v1h-5z M${end - 3} 94h5v1h-5z`} fill={c.cream} />
        </g>
      ))}
      <rect y={108} width={192} height={18} fill={c.street} />
      <rect y={107} width={192} height={2} fill={c.curb} />
      {COBBLE_ROWS.map(({ y, height, spacing, offset }, row) => (
        <g key={y}>
          {Array.from({ length: Math.ceil((192 - offset) / spacing) }, (_, i) => {
            const left = offset + i * spacing;
            const x = Math.max(0, left);
            const right = Math.min(192, left + spacing - (i % 3 + 1));
            return right > x && <rect key={i} x={x} y={y} width={right - x} height={height} fill={c.cobbles[(i * 5 + row * 3 + Math.floor(i / 3)) % c.cobbles.length]} />;
          })}
        </g>
      ))}
      <Ipe x={3} y={59} colors={c} />
      <Ipe x={191} y={62} mirrored colors={c} />
      {PETALS.map(([x, y], i) => <rect key={i} x={x} y={y} width={i % 3 ? 2 : 1} height={1} fill={i % 2 ? c.blossomLight : c.blossom} />)}
      <rect className="pc-petal" x={15} y={71} width={2} height={1} fill={c.blossomLight} style={{ animationDelay: '-1.3s' }} />
      <rect className="pc-petal" x={32} y={67} width={1} height={1} fill={c.blossomBright} style={{ animationDelay: '-3.1s' }} />
      <rect className="pc-petal" x={168} y={72} width={2} height={1} fill={c.blossomLight} style={{ animationDelay: '-2.2s' }} />
    </g>
  );
}
