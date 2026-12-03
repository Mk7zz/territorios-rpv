import type { DayTime } from '../../../components/Scene';
import type { CityId } from '../../../lib/cidades';
import { CataguasesPostcard } from './CataguasesPostcard';
import { ItamaratiPostcard } from './ItamaratiPostcard';
import { LeopoldinaPostcard } from './LeopoldinaPostcard';

const SKY = {
  day: {
    top: '#4d91c5', horizon: '#c1e6dc', cloud: '#edf5dc', cloudShade: '#a5cdd4',
    far: '#7da7aa', farLight: '#a0bbb4', near: '#4a8276', nearLight: '#659589', orb: '#fff4c5',
  },
  dusk: {
    top: '#685981', horizon: '#ffc189', cloud: '#ffcfaf', cloudShade: '#c27e93',
    far: '#936f89', farLight: '#bd8c91', near: '#5f6577', nearLight: '#7d7a86', orb: '#ffe4a0',
  },
  night: {
    top: '#111a32', horizon: '#405573', cloud: '#5f6f8a', cloudShade: '#384a67',
    far: '#3c5c70', farLight: '#4d7180', near: '#2c5055', nearLight: '#3c6466', orb: '#ffebc6',
  },
} satisfies Record<DayTime, Record<string, string>>;

const POSTCARDS = {
  cataguases: {
    Scene: CataguasesPostcard,
    orb: [150, 24],
    cloud: [16, 24],
    ridge: 'M0 62H10V58H18V54H27V51H36V55H46V59H57V64H70V68H84V66H93V62H103V57H115V53H124V49H134V45H144V48H153V52H164V57H177V60H192V104H0Z',
    slope: 'M0 81H15V78H28V74H39V70H53V65H64V63H76V66H87V70H99V74H111V78H125V75H138V70H152V66H164V68H176V72H192V104H0Z',
  },
  leopoldina: {
    Scene: LeopoldinaPostcard,
    orb: [42, 25],
    cloud: [125, 23],
    ridge: 'M0 59H10V54H20V49H30V46H44V50H54V54H63V60H76V66H92V62H104V58H116V53H129V49H141V46H152V49H164V53H174V57H184V61H192V104H0Z',
    slope: 'M0 77H10V73H24V70H40V75H50V78H64V82H80V76H92V72H105V69H117V72H130V75H146V71H160V65H173V62H184V64H192V104H0Z',
  },
  itamarati: {
    Scene: ItamaratiPostcard,
    orb: [34, 22],
    cloud: [131, 27],
    ridge: 'M0 55H10V51H22V48H33V52H42V58H51V62H64V66H76V64H88V59H99V54H111V50H122V45H132V42H141V45H151V49H160V53H171V57H181V54H192V104H0Z',
    slope: 'M0 72H13V67H24V65H35V68H47V73H59V78H72V82H85V78H96V74H109V70H119V66H131V67H144V71H156V74H169V69H181V66H192V104H0Z',
  },
} satisfies Record<CityId, {
  Scene: typeof CataguasesPostcard;
  orb: [number, number];
  cloud: [number, number];
  ridge: string;
  slope: string;
}>;

const STARS = [[9, 16], [22, 34], [57, 12], [76, 32], [95, 18], [112, 8], [120, 37], [164, 13], [178, 30], [185, 11]];

export function CityPostcard({ id, time }: { id: CityId; time: DayTime }) {
  const colors = SKY[time];
  const { Scene, orb, cloud, ridge, slope } = POSTCARDS[id];
  const night = time === 'night';
  const skyId = `pc-sky-${id}`;

  return (
    <svg className="pc-art" viewBox="0 0 192 126" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden>
      <defs>
        <linearGradient id={skyId} x2="0" y2="1">
          <stop stopColor={colors.top} />
          <stop offset="1" stopColor={colors.horizon} />
        </linearGradient>
      </defs>
      <rect width={192} height={104} fill={`url(#${skyId})`} />
      {night && (
        <g fill="#d7e8e5">
          {STARS.map(([x, y], i) => <rect key={x} x={x} y={y} width={i % 3 ? 1 : 2} height={1} opacity={i % 3 ? 0.6 : 0.85} />)}
          <path d="M63 22h1v2h2v1h-2v2h-1v-2h-2v-1h2ZM173 38h1v2h2v1h-2v2h-1v-2h-2v-1h2Z" opacity=".7" />
        </g>
      )}

      <g transform={`translate(${orb[0]} ${orb[1]})`} fill={colors.orb}>
        <path d="M-9-14H9V-11H13V-7H16V7H13V11H9V14H-9V11H-13V7H-16V-7H-13V-11H-9Z" opacity={night ? 0.09 : 0.22} />
        <path d="M-5-9H5V-7H8V-4H10V4H8V7H5V9H-5V7H-8V4H-10V-4H-8V-7H-5Z" />
        {night && <path d="M-7-4h3v2h-3ZM1-6h4v2H1ZM3 1h4v3H3ZM-5 3h4v2h-4Z" fill="#bba891" opacity=".52" />}
      </g>

      <g transform={`translate(${cloud[0]} ${cloud[1]})`} opacity={night ? 0.46 : 0.87}>
        <path d="M0 9H6V6H14V3H21V0H29V2H36V6H44V9H53V12H0Z" fill={colors.cloudShade} />
        <path d="M6 9H13V6H19V3H22V1H29V3H35V7H43V9H48V10H6Z" fill={colors.cloud} />
        <path d="M4 17H24V18H4ZM30 16H40V17H30Z" fill={colors.cloud} opacity=".65" />
      </g>
      <path d="M72 44h13v-2h7v-2h13v2h10v2h8v2H72Z" fill={colors.cloud} opacity={night ? 0.22 : 0.42} />

      <path d={ridge} fill={colors.far} />
      <path d={ridge} transform="translate(0 3)" fill={colors.farLight} opacity=".55" />
      <path d={slope} fill={colors.near} />
      <path d={slope} transform="translate(0 5)" fill={colors.nearLight} opacity=".52" />
      <path d="M0 87h12v-2h14v1h16v2h14v1h14v2h18v-2h16v-2h12v1h15v2h12v-2h21v-2h12v-1h16v21H0Z" fill={colors.near} />
      <path d="M8 91h13v1H8ZM34 93h8v1h-8ZM68 93h15v1H68ZM102 92h10v1h-10ZM136 94h14v1h-14ZM171 90h13v1h-13Z" fill={colors.nearLight} opacity=".8" />
      <Scene time={time} />
    </svg>
  );
}
