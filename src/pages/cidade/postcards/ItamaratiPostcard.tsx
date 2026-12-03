import { MiniText } from '../../../components/Landmarks';
import type { DayTime } from '../../../components/Scene';

const COLORS = {
  day: {
    ridge: '#2f796c', grass: '#559851', grassLight: '#92b960', grassDark: '#2d6451',
    water: '#287c96', shallows: '#42a5ac', ripple: '#9ad7c8', waterDark: '#226781',
    stone: '#9b9e8e', stoneLight: '#c5c4a2', brick: '#b76247', brickLight: '#da8960', brickDark: '#824537',
    grout: '#984f3c', roof: '#5a7278', roofLight: '#859c9a', metal: '#425963', pipe: '#a8b4a5',
    trim: '#e4c79c', glass: '#577f8e', glassLight: '#90b7af', ink: '#293c44',
    blossom: '#edb23d', petal: '#ffdf72', flowerShade: '#b67836', timber: '#886249',
  },
  dusk: {
    ridge: '#555c67', grass: '#6a7d54', grassLight: '#9da15f', grassDark: '#455951',
    water: '#526e93', shallows: '#6c9ea6', ripple: '#d2b9b5', waterDark: '#445b81',
    stone: '#9c8e88', stoneLight: '#c3ac98', brick: '#b56854', brickLight: '#de9473', brickDark: '#734153',
    grout: '#954d48', roof: '#6a6979', roofLight: '#9d9291', metal: '#5d5167', pipe: '#b4a5a4',
    trim: '#e9c4a7', glass: '#775e72', glassLight: '#e7aa72', ink: '#32364f',
    blossom: '#de9b42', petal: '#ffd275', flowerShade: '#9d6341', timber: '#72514f',
  },
  night: {
    ridge: '#23414e', grass: '#2e6156', grassLight: '#4b7d64', grassDark: '#1e4845',
    water: '#245477', shallows: '#347c92', ripple: '#779db1', waterDark: '#1a405f',
    stone: '#596b70', stoneLight: '#80928f', brick: '#914f49', brickLight: '#b66b56', brickDark: '#5d363f',
    grout: '#754247', roof: '#3e5264', roofLight: '#64778a', metal: '#3b4b5f', pipe: '#738797',
    trim: '#bca68c', glass: '#d78d47', glassLight: '#ffe394', ink: '#202c42',
    blossom: '#b79442', petal: '#e6c365', flowerShade: '#74643d', timber: '#534650',
  },
};

const RIPPLES = [
  [3, 88, 13], [26, 89, 17], [48, 93, 11], [6, 94, 11], [21, 97, 23], [8, 101, 13],
  [36, 103, 20], [15, 106, 13], [4, 108, 7], [26, 111, 20], [49, 111, 8], [66, 113, 13],
  [0, 115, 13], [34, 116, 13], [51, 118, 19], [18, 119, 18], [8, 123, 21], [67, 122, 14],
];

const BRICKS = Array.from({ length: 11 }, (_, row) => {
  const y = 56 + row * 3;
  return `M77 ${y}h78v1H77z ${Array.from({ length: 10 }, (_, column) => {
    const x = 79 + column * 7 + (row % 2) * 3;
    return `M${x} ${y - 2}h1v2h-1z`;
  }).join(' ')}`;
}).join(' ');

/** Ipê com os ramos finos aparecendo entre os cachos amarelos. */
function Ipe({ x, y, colors }: { x: number; y: number; colors: (typeof COLORS)[DayTime] }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-3 0v-14h-2v-5h2v4h2v-12h2v13h2v-6h2v7H3V0Z" fill={colors.timber} />
      <path d="M-2-1v-13h1v-9h1v11h-1v11Z" fill={colors.stoneLight} opacity=".55" />
      <path d="M-15-26h2v-5h5v-4h6v2h4v-3h6v3h5v4h3v7h-3v4H7v3H2v-2h-5v3h-7v-4h-4v-3h-2v-4Z" fill={colors.flowerShade} />
      <path d="M-14-26h2v-5h5v-3h6v3h4v-3h5v3h4v4h3v4h-5v2H6v-2H2v5h-4v-3h-5v3h-4v-4h-3Z" fill={colors.blossom} />
      <path d="M-11-28h4v-3h5v3h-2v2h-5v3h-3v-3h1ZM4-32h4v3h3v3H7v-2H3v-3h1Z" fill={colors.petal} />
      <path d="M-6-24h2v1h-2z M2-26h2v2H2z M-9-20h2v1h-2z M8-21h2v1H8z M12-24h2v1h-2z" fill={colors.petal} />
    </g>
  );
}

export function ItamaratiPostcard({ time }: { time: DayTime }) {
  const c = COLORS[time];
  const night = time === 'night';
  return (
    <g>
      {/* Encosta do conduto e margem baixa da represa. */}
      <path d="M0 72h7v-4h8v-5h6v-4h7v-4h10v4h6v5h6v5h8v4h7v5h11v7h14v25H0Z" fill={c.ridge} />
      <path d="M0 80h12v-4h10v-4h10v-5h8v3h8v6h9v4h8v5h15v9H0Z" fill={c.grassDark} />
      <path d="M0 84h15v-3h9v2h12v-3h17v3h9v-3h11v1h14v-3h13v3h9v-4h11v4h13v-3h15v3h10v-4h14v4h8v-2h12v47H0Z" fill={c.grass} />
      <path d="M0 84h14v1h14v-2h18v2h18v-2h10v3H0Z M155 87h12v-2h10v2h7v-2h8v4h-37Z" fill={c.grassLight} />
      <path d="M21 57h8v4h5v4h5v4h5v4h5v4h5v4h5v4h5v4h5v4h11v8H65v-4h-5v-4h-5v-4h-5v-4h-5v-4h-5v-4h-5v-4h-5v-4h-5v-4h-4Z" fill={c.ink} />
      <path d="M22 57h7v4h5v4h5v4h5v4h5v4h5v4h5v4h5v4h5v4h11v4H67v-4h-5v-4h-5v-4h-5v-4h-5v-4h-5v-4h-5v-4h-5v-4h-5v-4h-5Z" fill={c.pipe} />
      {[0, 1, 2, 3].map((joint) => (
        <rect key={joint} x={28 + joint * 10} y={61 + joint * 8} width={2} height={6} fill={c.metal} />
      ))}

      {/* A represa, as linhas de luz na água e a pequena passarela de madeira. */}
      <path d="M0 86h47v1h13v2h12v4h5v5h-3v4h-7v2h8v2h13v3h11v4h9v5h13v8H0Z" fill={c.water} />
      <path d="M0 86h47v1h13v2h12v4h5v5h-3v4h-7v2h8v2h13v3h11v4h9v5h13v3h-11v-2H99v-4H87v-4H72v-3H57v-4h10v-3h5v-7h-7v-3H51v-2H0Z" fill={c.shallows} />
      <path d="M0 96h25v2H7v2H0Z M35 105h24v2H41v2H28v-1h7Z M0 117h17v2H0Z M46 121h24v1h19v3H39v-2h7Z" fill={c.waterDark} />
      {RIPPLES.map(([x, y, width], i) => (
        <rect key={y + ':' + x} x={x} y={y} height={1} width={width} fill={c.ripple} opacity={i % 3 === 0 ? '.68' : '.32'} />
      ))}
      <path d="M35 105h6v-3h7v-3h8v-3h10v5h-8v3h-8v3h-6v3h-9Z" fill={c.ink} />
      <path d="M35 104h6v-3h7v-3h8v-3h10v4h-8v3h-8v3h-6v3h-9Z" fill={c.timber} />
      <path d="M37 103h5v1h-5z M44 100h5v1h-5z M51 97h5v1h-5z M59 95h6v1h-6z M36 99h2v7h-2z M49 94h2v7h-2z M62 90h2v7h-2z" fill={c.stoneLight} />

      {/* Casa de máquinas, com o pano lateral em sombra. */}
      <path d="M72 93h78l23-11h7v7l-26 14H69v-6Z" fill={c.grassDark} />
      <path d="M75 54h78l17-7h3v41l-19 10H75Z" fill={c.ink} />
      <path d="M154 55h4l13-6v38l-17 9Z" fill={c.brickDark} />
      <path d="M156 61l13-6v2l-13 6ZM156 68l13-6v1l-13 6ZM156 75l13-6v1l-13 6ZM156 82l13-6v1l-13 6Z" fill={c.grout} />
      <path d="M160 63l7-4v16l-7 4Z" fill={c.trim} />
      <path d="M161 64l5-3v13l-5 3Z" fill={c.glass} />
      <path d="M162 65l3-2v4l-3 2Z M162 72l3-2v3l-3 2Z" fill={c.glassLight} />
      <rect x={77} y={54} width={77} height={40} fill={c.brick} />
      <path d={BRICKS} fill={c.grout} opacity=".65" />
      <path d="M78 57h75v2h-75z M78 57h2v35h-2z M104 59h2v32h-2z M124 59h2v32h-2z M151 59h2v34h-2z" fill={c.brickLight} />
      <path d="M77 92h77v5H77Z M154 92l17-8v3l-17 9Z" fill={c.stone} />
      <rect x={77} y={92} width={77} height={1} fill={c.stoneLight} />
      <path d="M75 52h4v-3h4v-3h6v-3h67l17 3v4l-19 7H73v-5Z" fill={c.ink} />
      <path d="M75 52h5v-3h5v-3h6v-2h63l18 3-19 6H75Z" fill={c.roof} />
      <path d="M85 47h72v1H85Z M79 51h75v1H79Z M76 54h77v1H76Z M155 51l16-4v1l-16 5Z" fill={c.roofLight} />

      {[84, 95, 130, 141].map((x) => (
        <g key={x} transform={`translate(${x} 63)`}>
          <path d="M0 4h1V2h2V0h3v2h2v2h1v18H0Z" fill={c.trim} />
          <path d="M1 5h1V3h2V2h1v1h2v2h1v15H1Z" fill={c.glass} />
          <path d="M2 5h2v6H2Z M5 5h2v6H5Z" fill={c.glassLight} />
          <path d="M4 4h1v16H4Z M1 12h7v1H1Z M-1 20h11v2H-1Z" fill={c.trim} />
          <rect x={0} y={22} width={9} height={1} fill={c.brickDark} />
        </g>
      ))}
      <path d="M106 68h2v-3h3v-2h7v2h3v3h2v26h-17Z" fill={c.trim} />
      <path d="M108 69h2v-3h9v3h2v25h-13Z" fill={c.ink} />
      <path d="M109 77h2v-2h7v2h2v9h-2v2h-7v-2h-2Z" fill={c.roof} />
      <path d="M111 78h7v7h-7Z M113 76h3v11h-3Z" fill={c.metal} />
      <path d="M113 80h3v3h-3Z M111 77h2v1h-2Z M117 84h2v1h-2Z" fill={c.petal} />
      <path d="M106 92h17v2h2v3h2v2h-24v-2h2v-3h1Z" fill={c.stone} />
      <path d="M105 96h20v1h-20Z M103 99h24v1h-24Z" fill={c.stoneLight} />

      {/* Placa no telhado e luminária da usina. */}
      <path d="M102 43h2v5h-2z M125 43h2v5h-2z M101 34h27v10h-27z" fill={c.ink} />
      <rect x={102} y={35} width={25} height={8} fill={c.trim} />
      <MiniText text="USINA" x={106} y={37} fill={c.brickDark} />
      <path d="M146 45V31h2v13h3v2h-7v-1Z M144 31v-2h6v2Z" fill={c.ink} />
      {night && <path d="M140 27h14v3h3v9h-3v3h-14v-3h-3v-9h3Z" fill={c.petal} opacity=".2" />}
      <path d="M144 26h6v2h2v4h-2v2h-6v-2h-2v-4h2Z" fill={night ? c.glassLight : c.roofLight} />
      <path d="M145 27h3v2h-3Z" fill={c.trim} />

      {/* Ipês na margem, pedras baixas e reflexos partidos junto ao barranco. */}
      <g transform="translate(181 98) scale(.72)" opacity=".85">
        <Ipe x={0} y={0} colors={c} />
      </g>
      <Ipe x={170} y={108} colors={c} />
      <path d="M128 105h26v3h-22v4h-21v-2h10v-2h7Z M147 119h11v2h19v2h-31v-2h-8v-1h9Z M174 108h18v5h-9v-2h-14v-2h5Z" fill={c.grassDark} />
      <path d="M129 107h14v1h-14Z M151 111h5v2h-8v-1h3Z M164 110h13v1h-13Z M186 106h6v1h-6Z M118 116h10v1h-10Z M174 119h8v1h-8Z" fill={c.grassLight} />
      <path d="M99 113h4v-2h5v2h3v3h-12z M119 120h4v-2h5v2h3v3h-12z M165 122h4v-2h5v1h5v3h-14z" fill={c.stone} />
      <path d="M103 112h5v1h-5z M123 119h4v1h-4z M169 121h5v1h-5z" fill={c.stoneLight} />
      <path d="M76 104h4v2h-4z M80 107h7v1h-7z M90 110h5v1h-5z M71 109h7v1h-7z M84 114h11v1h-11z M76 118h5v1h-5z M96 120h8v1h-8z" fill={night ? c.glassLight : c.brickLight} opacity=".48" />
      <path d="M177 104h2v1h-2z M159 109h1v1h-1z M185 113h2v1h-2z M174 115h2v1h-2z" fill={c.petal} />
    </g>
  );
}
