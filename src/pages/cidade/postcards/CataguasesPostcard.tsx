import type { DayTime } from '../../../components/Scene';

const PALETTES = {
  day: {
    ink: '#283d47', wall: '#efc36a', shade: '#b77a43', trim: '#fff0ca', glass: '#537f91', pane: '#99c1c5', porch: '#89583d',
    bank: '#668149', grass: '#91aa56', trees: '#315d52', leaves: '#547f55', stone: '#a8a18c', stoneLight: '#d5c7a2',
    water: '#3e8b9f', deep: '#33798d', ripple: '#78bac3', bridge: '#cf594c', metalLight: '#f08a66',
  },
  dusk: {
    ink: '#343747', wall: '#dfad62', shade: '#a3664b', trim: '#ffe0af', glass: '#98634e', pane: '#efad68', porch: '#7c4e48',
    bank: '#5b7147', grass: '#8b9757', trees: '#3f5751', leaves: '#647751', stone: '#929088', stoneLight: '#c5ae8e',
    water: '#567d93', deep: '#42718a', ripple: '#d0a5a1', bridge: '#ba554d', metalLight: '#ed916f',
  },
  night: {
    ink: '#172b3a', wall: '#bda166', shade: '#79664e', trim: '#e6d5a3', glass: '#b17849', pane: '#ffda83', porch: '#685549',
    bank: '#31554d', grass: '#5d7955', trees: '#24464c', leaves: '#3f6251', stone: '#627378', stoneLight: '#93a199',
    water: '#285970', deep: '#22485f', ripple: '#5f93a2', bridge: '#a84f50', metalLight: '#e97e6c',
  },
} satisfies Record<DayTime, Record<string, string>>;

const BRIDGE_JOINTS = [[104, 87], [114, 79], [124, 68], [134, 75], [144, 79], [154, 79], [164, 75], [174, 68], [184, 77], [192, 85]] as const;
const BRIDGE_CHORD = BRIDGE_JOINTS.map(([x, y]) => `${x},${y}`).join(' ');
const RIPPLES = [[2, 120, 15], [46, 123, 18], [63, 115, 19], [77, 111, 8], [85, 118, 10], [92, 104, 7], [105, 121, 17], [112, 103, 7], [120, 116, 11], [131, 109, 18], [137, 124, 26], [145, 103, 12], [162, 108, 8], [173, 121, 10], [177, 114, 15], [185, 101, 7]] as const;
const PAVING = [[2, 101, 7], [12, 104, 10], [26, 101, 9], [36, 106, 13], [45, 100, 10], [57, 105, 9], [64, 99, 9], [74, 102, 9], [85, 97, 11]] as const;

export function CataguasesPostcard({ time }: { time: DayTime }) {
  const p = PALETTES[time];
  const lamps = time === 'day' ? p.stoneLight : '#f9d17a';

  return (
    <g>
      {/* A margem distante e os reflexos do Rio Pomba. */}
      <path d="M0 84H35V85H61V81H86V84H106V81H133V84H153V82H177V80H192V99H0Z" fill={p.trees} />
      <path d="M95 85H112V86H134V88H160V87H181V85H192V100H95Z" fill={p.bank} />
      <rect y={91} width={192} height={35} fill={p.water} />
      <path d="M0 91H109V93H151V95H182V93H192V99H167V101H110V100H0ZM66 117H95V114H113V116H150V119H192V126H66Z" fill={p.deep} />
      <path d="M119 103H183V105H161V107H142V106H119ZM126 110H142V111H126ZM157 110H177V111H157Z" fill={p.metalLight} opacity={0.37} />
      <path d="M83 108H101V109H83ZM78 112H97V113H78ZM72 116H87V117H72Z" fill={p.trim} opacity={0.28} />
      {RIPPLES.map(([x, y, width]) => <rect key={x} x={x} y={y} width={width} height={1} fill={p.ripple} opacity={y % 2 ? 0.63 : 0.42} />)}
      <rect className="river-shine" x={100} y={110} width={17} height={1} fill={p.ripple} opacity={0.42} />
      <rect className="river-shine" x={150} y={115} width={14} height={1} fill={p.ripple} opacity={0.63} style={{ animationDelay: '-0.8s' }} />

      {/* Barranco, calçada ribeirinha e árvores atrás do casarão. */}
      <path d="M0 87H101V89H113V93H108V97H100V101H92V105H82V108H73V112H63V116H49V121H35V126H0Z" fill={p.bank} />
      <path d="M0 108H32V107H55V104H72V102H88V98H102V99H96V103H88V106H81V109H70V113H60V116H47V120H32V123H0Z" fill={p.grass} />
      <path d="M0 94H104V95H98V98H91V102H75V105H57V107H32V109H0Z" fill={p.stone} />
      <path d="M0 108H32V106H57V104H75V101H91V97H98V98H92V102H75V105H57V107H32V109H0Z" fill={p.stoneLight} />
      {PAVING.map(([x, y, width]) => <rect key={x} x={x} y={y} width={width} height={1} fill={p.ink} opacity={0.23} />)}
      <rect x={11} y={65} width={3} height={31} fill={p.porch} />
      <path d="M0 65H4V59H10V56H17V59H22V64H26V73H23V80H17V83H8V79H3V76H0ZM99 70H103V65H110V69H115V75H118V85H115V89H101V85H97V76H99Z" fill={p.trees} />
      <path d="M2 63H7V59H15V62H19V67H15V70H9V74H5V70H2ZM3 76H7V73H12V77H8V80H4ZM103 70H109V73H113V77H109V80H104V77H101V73H103Z" fill={p.leaves} />
      <path d="M2 119H8V116H16V113H23V116H29V121H26V126H0V122H2ZM44 119H48V115H54V113H59V117H56V121H50V124H44Z" fill={p.trees} />
      <path d="M5 119H10V117H18V119H13V122H6ZM45 119H49V117H54V119H50V121H45Z" fill={p.leaves} />

      {/* Casarão art nouveau. O frontão, o alpendre e a turbina marcam a fachada. */}
      <path d="M14 95H105V98H96V100H14Z" fill={p.ink} opacity={0.42} />
      <path d="M91 50H98L107 56V93L98 96H91Z" fill={p.ink} />
      <path d="M93 53H98L105 57V92L98 94H93Z" fill={p.shade} />
      <path d="M98 59L105 62V65L98 62ZM98 78L105 80V82L98 80ZM98 86L105 88V89L98 87Z" fill={p.wall} opacity={0.67} />
      <path d="M43 51H53V46H57V42H61V39H67V37H71V33H74V37H79V39H85V42H89V46H93V51H98V95H43Z" fill={p.ink} />
      <path d="M45 53H55V47H59V43H63V41H69V39H72V35H73V39H78V41H84V43H87V47H91V53H96V94H45Z" fill={p.wall} />
      <path d="M54 51V47H58V43H62V40H68V38H71V34H74V38H79V40H85V43H89V47H92V51H90V48H87V45H84V42H78V40H69V42H63V45H60V48H56V51Z" fill={p.trim} />
      <path d="M67 46H77V48H80V51H64V48H67Z" fill={p.trim} />
      <rect x={68} y={48} width={8} height={2} fill={p.shade} />
      <path d="M44 54H97V77H94V56H44ZM44 78H97V81H44ZM46 93H97V95H46Z" fill={p.shade} />
      <path d="M42 52H98V54H42ZM43 76H98V78H43ZM44 94H98V96H44Z" fill={p.trim} />
      {[45, 60, 77, 94].map((x) => <path key={x} d={`M${x} 55h2v20h-2zM${x - 1} 55h4v2h-4z`} fill={p.trim} />)}
      {[81, 85, 89, 92].map((y) => <rect key={y} x={46} y={y} width={49} height={1} fill={p.shade} opacity={0.52} />)}
      {[50, 66, 82].map((x) => (
        <g key={x}>
          <path d={`M${x + 1} 57h6v2h2v13h-10V59h2Z`} fill={p.trim} />
          <path d={`M${x + 2} 59h4v1h1v11h-6V60h1Z`} fill={p.glass} />
          <path d={`M${x + 2} 60h2v4h-2zM${x + 5} 61h2v5h-2z`} fill={p.pane} />
          <path d={`M${x + 3} 64h1v7h-1zM${x + 1} 66h6v1h-6z`} fill={p.trim} opacity={0.8} />
          <path d={`M${x - 2} 69h12v1h-1v3h1v1h-12v-1h1v-3h-1zM${x + 2} 70h1v3h-1zM${x + 5} 70h1v3h-1z`} fill={p.ink} fillRule="evenodd" />
          <rect x={x - 2} y={74} width={12} height={1} fill={p.stoneLight} />
        </g>
      ))}
      {[52, 83].map((x) => (
        <g key={x}>
          <rect x={x} y={82} width={7} height={8} fill={p.trim} />
          <rect x={x + 1} y={83} width={5} height={6} fill={p.glass} />
          <path d={`M${x + 2} 83h1v6h-1zM${x + 4} 83h1v6h-1z`} fill={p.ink} />
        </g>
      ))}
      <path d="M67 94V84H68V81H76V84H77V94Z" fill={p.trim} />
      <path d="M69 95V84H70V83H74V84H75V95Z" fill={p.porch} />
      <path d="M70 85h1v8h-1zM73 85h1v8h-1z" fill={p.shade} />
      <rect x={70} y={89} width={1} height={1} fill={p.trim} />
      <path d="M66 95h12v2H66zM64 97h16v1H64z" fill={p.stoneLight} />

      <path d="M19 60H21V57H40V54H45V95H19Z" fill={p.ink} />
      <path d="M21 60H44V62H21ZM24 63H43V74H24Z" fill={p.porch} />
      <path d="M22 58H45V60H22ZM23 64H43V65H23ZM22 73H44V75H22Z" fill={p.trim} />
      <path d="M22 61H24V79H22ZM41 61H43V80H41Z" fill={p.shade} />
      <path d="M27 66H38V71H27Z" fill={p.trees} />
      <path d="M29 67H36V68H29ZM29 69H34V70H29Z" fill={p.ripple} />
      <path d="M20 76H45V80H20ZM21 80H24V85H21ZM41 80H44V93H41Z" fill={p.wall} />
      <path d="M22 74H44V75H22ZM25 75H26V78H25ZM29 75H30V78H29ZM33 75H34V78H33ZM37 75H38V78H37Z" fill={p.ink} />
      <path d="M28 85H30V83H37V85H39V91H37V93H30V91H28Z" fill={p.shade} />
      <path d="M30 85H37V87H38V90H36V92H31V91H29V87H30Z" fill="#cc7049" />
      <path d="M33 86H35V88H37V89H35V91H34V89H31V88H33Z" fill={p.trim} />
      <path d="M11 96V93H13V90H15V87H17V84H19V81H21V78H25V81H23V84H21V87H19V90H17V93H15V96Z" fill={p.trim} />
      <path d="M11 95H15V96H11ZM13 92H17V93H13ZM15 89H19V90H15ZM17 86H21V87H17ZM19 83H23V84H19Z" fill={p.stone} />

      {/* Ponte Velha, com treliça rebitada, torres e pilares de alvenaria. */}
      {[124, 174].map((x) => (
        <g key={x}>
          <path d={`M${x - 6} 92h12v4h-1v13h1v2h-12v-2h1V96h-1Z`} fill={p.ink} />
          <path d={`M${x - 4} 95h7v13h-7zM${x - 5} 109h9v1h-9z`} fill={p.stone} />
          <path d={`M${x - 4} 98h7v1h-7zM${x - 4} 102h7v1h-7zM${x - 4} 106h7v1h-7z`} fill={p.stoneLight} />
        </g>
      ))}
      <polyline points={BRIDGE_CHORD} fill="none" stroke={p.ink} strokeWidth={4} />
      {BRIDGE_JOINTS.slice(0, -1).map(([x, y], i) => {
        const [right, top] = BRIDGE_JOINTS[i + 1];
        return (
          <g key={x}>
            <path d={`M${x} ${y}L${right} 89M${x} 89L${right} ${top}`} fill="none" stroke={p.bridge} strokeWidth={1} />
            <rect x={x} y={y} width={1} height={90 - y} fill={p.metalLight} />
          </g>
        );
      })}
      <polyline points={BRIDGE_CHORD} fill="none" stroke={p.bridge} strokeWidth={2} />
      {[124, 174].map((x) => (
        <g key={x}>
          <rect x={x - 4} y={65} width={8} height={25} fill={p.ink} />
          <path d={`M${x - 3} 67h2v22h-2zM${x + 1} 67h2v22h-2zM${x - 5} 65h10v2h-10z`} fill={p.bridge} />
          <path d={`M${x - 3} 67h1v22h-1zM${x - 5} 65h10v1h-10z`} fill={p.metalLight} />
          <path d={`M${x - 2} 70l4 5h-4l4 5h-4l4 5h-4`} fill="none" stroke={p.bridge} />
          <path d={`M${x - 2} 61h4v4h-4z`} fill={p.ink} />
          <rect x={x - 1} y={62} width={2} height={2} fill={lamps} />
        </g>
      ))}
      <path d="M101 88H192V95H101Z" fill={p.ink} />
      <path d="M102 89H192V92H102Z" fill={p.bridge} />
      <path d="M102 89H192V90H102Z" fill={p.metalLight} />
      {BRIDGE_JOINTS.slice(0, -1).map(([x]) => <rect key={x} x={x} y={91} width={1} height={1} fill={p.trim} />)}
    </g>
  );
}
