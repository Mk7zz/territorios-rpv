import { memo, type CSSProperties } from 'react';
import { Pixels, type DayTime } from '../../../components/Scene';
import { fromAscii, toRuns } from '../../../lib/pixel';
import { PixelText } from '../sceneKit';
import { Fireflies, MusicNotes, paint, PendulumClock, PixelWindow, RoomConfetti, RoomLamp, RoomRug, RoomShell, SillBird, SleepyCat, Twinkle, type RoomTheme } from './roomArt';

const sambaTheme = {
  wall: '#9cb7a3', wallShade: '#6a9481', panel: '#37695d', wood: '#263b3e', woodLight: '#51726a',
  floor: '#4d6a6b', floorLine: '#334d51', accent: '#e7c66a',
} satisfies RoomTheme;

const violaTheme = {
  wall: '#dfbb87', wallShade: '#b77b52', panel: '#996149', wood: '#59382f', woodLight: '#ad774a',
  floor: '#a65e49', floorLine: '#783f38', accent: '#ffd98a',
} satisfies RoomTheme;

const museumTheme = {
  wall: '#dedacd', wallShade: '#c0bfae', panel: '#3c5571', wood: '#263a52', woodLight: '#57718a',
  floor: '#778993', floorLine: '#5a6d7a', accent: '#ebcf98',
} satisfies RoomTheme;

function Surdo({ x, y, shell }: { x: number; y: number; shell: [string, string, string] }) {
  const [dark, face, shine] = shell;
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M3 2H7V0H21V2H26V4H29V19H27V22H23V24H6V22H2V20H0V4H3Z" fill="#172e36" />
      <path d="M2 6H27V19H25V21H22V22H7V21H4V19H2Z" fill={dark} />
      <path d="M5 7H24V19H22V21H8V19H5Z" fill={face} />
      {paint([[6, 8, 6, 11, shine], [3, 5, 1, 14, '#aeb9b3'], [9, 7, 1, 15, '#e1d9b8'], [19, 7, 1, 15, '#d1c5a1'], [25, 5, 1, 15, '#adb6aa'], [6, 21, 17, 1, '#e0c67d']])}
      <path d="M2 4H5V2H9V1H20V2H24V4H27V6H24V7H5V6H2Z" fill="#a78e78" />
      <path d="M4 4H7V3H23V4H25V5H23V6H6V5H4Z" fill="#faf0cf" />
      <path d="M11 4H19V5H11Z" fill="#d7c6a1" />
    </g>
  );
}

const emerald: [string, string, string] = ['#164945', '#2a7862', '#4ba477'];
const ivory: [string, string, string] = ['#697e72', '#b2bba4', '#e2d9b8'];

function Feather({ x, y, flipped = false, pale = false }: { x: number; y: number; flipped?: boolean; pale?: boolean }) {
  const [edge, face, shine] = pale ? ['#29685c', '#c2d7a4', '#fff0bb'] : ['#214c47', '#4caa75', '#a4dc95'];
  // Cada pluma balança sozinha, presa pela ponta de baixo (a que entra no costeiro).
  const sway = { '--a': '2.6deg', transformOrigin: '100% 100%', animationDuration: `${2.6 + ((x + y) % 7) * 0.2}s` } as CSSProperties;
  return (
    <g transform={`translate(${x} ${y})${flipped ? ' scale(-1 1)' : ''}`}>
      <g className="cw-sway" style={sway}>
        <path d="M0 0H4V3H8V6H11V10H13V15H16V22H18V29H14V24H11V20H8V16H5V12H3V8H1V4H0Z" fill={edge} />
        <path d="M2 2H4V5H8V8H10V12H12V17H14V22H12V20H10V17H7V13H5V9H3V5H2Z" fill={face} />
        <path d="M3 3H4V6H6V9H8V12H10V15H11V18H12V20H11V18H9V15H8V12H6V9H4V6H3Z" fill={shine} />
        {paint([[5, 8, 2, 1, shine], [7, 12, 2, 1, shine], [9, 16, 2, 1, shine], [12, 21, 1, 1, shine]])}
      </g>
    </g>
  );
}

function CarnivalCostume() {
  return (
    <g>
      <path d="M137 64H170V66H176V69H171V71H131V69H129V66H137Z" fill="#303f40" />
      <path d="M135 64H168V66H172V68H133V67H131V66H135Z" fill="#ba9261" />
      {paint([[143, 65, 19, 1, '#ebc883'], [151, 43, 3, 22, '#453b38'], [152, 46, 1, 17, '#bc8c5b']])}
      <Feather x={121} y={17} />
      <Feather x={180} y={17} flipped />
      <Feather x={126} y={10} pale />
      <Feather x={174} y={10} pale flipped />
      <Feather x={135} y={7} />
      <Feather x={166} y={7} flipped />
      <Feather x={143} y={7} pale />
      <Feather x={159} y={6} pale flipped />
      <path d="M143 27H160V29H165V32H167V37H163V41H159V45H157V52H161V57H154V59H147V57H141V52H145V45H144V41H140V37H136V32H139V29H143Z" fill="#183b39" />
      <path d="M141 30H162V32H165V36H160V40H157V46H146V40H143V36H138V33H141Z" fill="#2a7d65" />
      <path d="M138 33H144V35H147V37H156V35H159V33H165V36H160V38H156V40H147V38H142V36H138Z" fill="#efbf5f" />
      <path d="M145 46H158V48H156V51H158V54H160V56H155V57H148V56H143V54H145V51H147V48H145Z" fill="#62ab74" />
      <path d="M147 48H156V50H154V53H149V51H147Z" fill="#ffdb7c" />
      {paint([[148, 28, 7, 2, '#f2bc5b'], [150, 27, 3, 4, '#fcf4bc'], [150, 37, 3, 6, '#b3dc97'], [151, 38, 1, 3, '#fff4c4'], [148, 55, 7, 1, '#d3d796'], [166, 32, 1, 1, '#f7efc2'], [136, 34, 1, 1, '#f7efc2']])}
      <g className="mz-neon" fill="#fff5c4"><path d="M171 23H172V25H174V26H172V28H171V26H169V25H171Z" /><rect x={142} y={41} width={1} height={1} /><rect x={159} y={53} width={1} height={1} /></g>
    </g>
  );
}

const SambaRoom = memo(function SambaRoom({ time }: { time: DayTime }) {
  return (
    <RoomShell theme={sambaTheme} time={time} light={[[185, 14, 42, 24]]} lamps={[[104, 4]]}>
      <path d="M0 19H240V20H0ZM0 30H240V31H0ZM0 41H240V42H0Z" fill="#528575" opacity={0.6} />
      {Array.from({ length: 3 }, (_, row) => Array.from({ length: 10 }, (_, col) => (
        <rect key={`${row}-${col}`} x={col * 26 + (row % 2) * 13} y={20 + row * 11} width={1} height={10} fill="#6d9c89" />
      )))}
      <PixelWindow x={185} y={14} w={42} h={24} time={time} landscape="hills" frame="#345950" />
      <RoomLamp x={104} y={4} time={time} color="#f8de91" />
      <path d="M16 10H36V12H60V14H96V13H118V12H134V11H154V10H175V8H196V7H218V6H236V7H219V8H197V9H176V11H155V12H135V13H119V14H97V15H59V13H35V11H16Z" fill="#355d53" />
      {[20, 32, 44, 56, 68, 80, 92, 188, 200, 212].map((x, index) => {
        const j = index < 7 ? 10 + Math.min(4, Math.floor(index / 1.5)) : 8 - (index - 7);
        return <path key={x} d={`M${x} ${j}h7v6h-2v-1h-2v1h-3Z`} fill={index % 2 ? '#e8e8b8' : '#387f63'} />;
      })}
      {/* Estandarte da escola, com borda de galão e franjas. */}
      <path d="M62 20H105V23H102V49H98V52H92V55H86V57H81V55H75V52H69V49H65V23H62Z" fill="#25473e" />
      <path d="M66 22H101V48H97V51H91V54H86V56H81V54H76V51H70V48H66Z" fill="#dcb36e" />
      <path d="M67 24H100V47H96V50H90V52H85V54H82V52H77V50H71V47H67Z" fill="#236d51" />
      <path d="M82 26H84V28H85V30H90V32H87V34H86V37H84V36H81V37H79V34H78V32H75V30H80V28H82Z" fill="#ffdda0" />
      <PixelText text="RENASCER" x={68} y={39} fill="#fff3ce" />
      {paint([[61, 19, 45, 2, '#997d52'], [64, 19, 39, 1, '#f9db92'], [83, 54, 2, 6, '#edd185']])}
      {/* Bancada de costura, tecidos, fita métrica e caixas da bateria. */}
      <path d="M18 47H61V51H65V54H62V65H57V55H25V65H21V54H16V50H18Z" fill="#2e4140" />
      {paint([[21, 48, 38, 3, '#b48b61'], [18, 51, 44, 2, '#775a4a'], [20, 51, 39, 1, '#e3bb77'], [24, 56, 33, 4, '#4d6a60'], [24, 56, 33, 1, '#8b9b79'], [29, 43, 21, 4, '#e3ddb0'], [31, 41, 21, 3, '#429d70'], [34, 39, 20, 3, '#276c58'], [38, 38, 17, 1, '#8ac58a'], [44, 42, 9, 1, '#e9b865'], [53, 43, 2, 3, '#e9b865'], [26, 61, 10, 2, '#97785a'], [49, 60, 5, 5, '#3c7266']])}
      <RoomRug x={119} y={72} w={67} h={11} dark="#354a4d" light="#587976" accent="#b8a77b" />
      <CarnivalCostume />
      <Surdo x={193} y={41} shell={ivory} />
      <Surdo x={206} y={22} shell={emerald} />
      <Surdo x={210} y={45} shell={emerald} />
      <path d="M203 60H208V62H210V68H208V70H202V68H200V63H203Z" fill="#294a47" />
      <path d="M203 62H207V63H209V67H207V69H203V68H201V64H203Z" fill="#d5a657" />
      <path d="M203 64H207V67H203Z" fill="#e8d6ad" />
      {[121, 129, 139, 170, 176, 187, 201, 223].map((x, index) => <rect key={x} x={x} y={67 + (index * 7) % 16} width={1 + (index % 2)} height={1} fill={index % 2 ? '#dbbc73' : '#8dbb8e'} />)}
      {/* Lantejoulas piscando na fantasia e no estandarte, confete no ar e o surdo marcando o ritmo. */}
      <Twinkle x={145} y={29} big />
      <Twinkle x={157} y={47} delay={-0.9} />
      <Twinkle x={139} y={35} color="#ffe39a" delay={-1.7} />
      <Twinkle x={163} y={34} delay={-2.3} />
      <Twinkle x={82} y={29} color="#fff3ce" delay={-0.4} />
      <MusicNotes x={214} y={13} color="#1f4a43" />
      <RoomConfetti x={108} y={9} w={126} count={18} colors={['#e7c66a', '#ef6f6c', '#4ba477', '#fff3ce', '#6fb3e0', '#d985c0']} />
    </RoomShell>
  );
});

const violaRuns = toRuns(fromAscii([
  '.......ooo.......', '.......oGo.......', '......ooGoo......', '.......oGo.......', '.......oho.......', '.......oho.......', '.......oho.......', '.......oho.......',
  '.......oho.......', '.......oho.......', '.......oho.......', '.......oho.......', '.....ooohooo.....', '....oHHhghGDo....', '...oHHHgfgGDDDo..',
  '...oHGgooogGDo..', '...oGGofhfoGDo..', '....oGGooogDo...', '....oGGhgggDo...', '...ooGGhgggDoo..', '..oHGGGhgDggDDo.', '..oGGGGhgDggDDo.',
  '.oHHGGGhgDgDDDDo', '.oHGGGhoooggDDDo', '.oGGgggGGgDgDDDo', '..oGgGGgggDDDDo.', '...oooDDDDooo...', '......oooo.......',
], { o: '#52372b', G: '#d18e48', D: '#9b5436', H: '#f6c87e', g: '#b67645', h: '#ffe4a1', f: '#6d432c' }));

function PorchLandscape({ time }: { time: DayTime }) {
  const [sky, horizon, far, middle, near, grass, trail] = time === 'night'
    ? ['#182e48', '#345571', '#3a596d', '#315357', '#254749', '#3d5e4e', '#736657']
    : time === 'dusk'
      ? ['#927d92', '#ecc38e', '#a5858a', '#82797c', '#5e7567', '#728764', '#b49971']
      : ['#8bcad2', '#cfdfc2', '#a5bca9', '#7eaa8e', '#598f72', '#749e68', '#c5ac7b'];
  return (
    <g>
      <rect y={9} width={240} height={47} fill={sky} />
      <rect y={22} width={240} height={28} fill={horizon} />
      {time === 'night' ? paint([[25, 16, 1, 1, '#d2ddcd'], [55, 21, 1, 1, '#efe8c1'], [93, 14, 1, 1, '#efe8c1'], [119, 19, 1, 1, '#d2ddcd'], [148, 14, 4, 4, '#f6e5b7'], [150, 12, 3, 8, '#f6e5b7'], [152, 12, 4, 5, sky], [165, 19, 1, 1, '#d2ddcd']]) : paint([[26, 17, 15, 1, '#f4e8c3'], [22, 18, 24, 2, '#f4e8c3'], [28, 20, 11, 1, '#f4e8c3'], [116, 15, 18, 2, '#f3e4bc'], [112, 17, 31, 2, '#f3e4bc'], [119, 19, 18, 1, '#f3e4bc']])}
      <path d="M0 37H13V34H28V30H44V27H58V25H71V28H83V31H98V33H108V31H119V28H136V26H151V24H175V26H192V30H207V33H221V35H240V62H0Z" fill={far} />
      <path d="M0 43H22V41H35V39H53V36H70V33H88V32H101V34H115V37H137V38H153V36H168V33H193V35H212V38H224V40H240V62H0Z" fill={middle} />
      <path d="M0 44H12V42H21V40H35V42H45V46H57V49H76V48H91V45H110V43H127V42H141V45H155V48H172V46H185V44H203V43H227V45H240V64H0Z" fill={near} />
      <path d="M0 49H24V47H39V49H56V54H79V57H107V53H129V50H150V49H169V53H181V58H214V54H240V65H0Z" fill={grass} />
      <path d="M116 53H122V54H115V55H108V57H110V59H122V61H134V65H118V63H110V61H101V58H103V55H109V54H116Z" fill={trail} />
      <path d="M82 44H95V45H98V47H93V50H85V47H80V46H82Z" fill="#8b5b51" />
      {paint([[83, 47, 13, 4, '#e1bc83'], [85, 48, 2, 2, '#836c5e'], [92, 48, 2, 3, '#a67d65'], [60, 45, 3, 2, near], [56, 49, 5, 2, near], [145, 49, 4, 2, near], [159, 48, 6, 2, near]])}
    </g>
  );
}

const VerandaRoom = memo(function VerandaRoom({ time }: { time: DayTime }) {
  return (
    <RoomShell theme={violaTheme} time={time} lamps={[[93, 8]]}>
      <PorchLandscape time={time} />
      <path d="M0 6H240V11H0ZM8 11H12V63H8ZM62 11H67V63H62ZM173 11H178V63H173Z" fill="#674033" />
      <path d="M0 7H240V9H0ZM9 11H10V62H9ZM62 12H64V62H62ZM173 12H175V62H173Z" fill="#ac7046" />
      <path d="M67 11H80V13H77V16H74V19H72V22H67ZM160 11H173V22H168V19H166V16H163V13H160Z" fill="#8a573c" />
      <path d="M0 49H173V53H0ZM0 61H173V64H0Z" fill="#67463a" />
      <path d="M0 49H173V50H0ZM0 61H173V62H0Z" fill="#d3a068" />
      {Array.from({ length: 16 }, (_, index) => <path key={index} d={`M${5 + index * 11} 52h4v2h-1v7h-2v-7h-1Z`} fill={index % 2 ? '#a87452' : '#ac8059'} />)}
      {/* De dia os passarinhos pousam no parapeito; à noite os vaga-lumes acendem no pasto. */}
      <SillBird x={30} y={49} time={time} flip />
      <SillBird x={80} y={49} kind="bemtevi" time={time} delay={-2.2} />
      <Fireflies x={14} y={28} w={156} h={20} count={10} time={time} />
      <path d="M178 11H240V63H178Z" fill="#c99f72" />
      <path d="M178 12H240V15H178ZM179 46H240V48H179Z" fill="#a47657" />
      <path d="M177 16H184V25H182V42H179V62H177Z" fill="#e3bd86" />
      {paint([[198, 17, 10, 1, '#ad825c'], [196, 18, 13, 1, '#b88d64'], [217, 29, 18, 1, '#b18862'], [229, 35, 7, 1, '#e6c394']])}
      <RoomLamp x={93} y={8} time={time} color="#ffc072" />
      {/* Cadeira de palhinha iluminada de lado e a viola caipira no cavalete. */}
      <path d="M106 34H130V37H132V60H137V63H134V72H130V68H113V72H109V63H105V60H106Z" fill="#543b35" />
      {paint([[108, 35, 22, 3, '#c58b58'], [110, 39, 18, 14, '#d8ac6b'], [108, 53, 22, 3, '#aa764e'], [110, 56, 19, 4, '#8d5b44'], [107, 60, 28, 3, '#e6ad6c'], [110, 63, 22, 2, '#976040'], [111, 65, 2, 5, '#d39961'], [130, 65, 2, 5, '#ae764f']])}
      {Array.from({ length: 3 }, (_, row) => Array.from({ length: 8 }, (_, col) => <rect key={`${row}-${col}`} x={111 + col * 2 + (row % 2)} y={40 + row * 4} width={1} height={3} fill={col % 2 ? '#ba8756' : '#f1c983'} />))}
      <path d="M139 63H160V65H163V68H139V70H133V67H136V65H139Z" fill="#713f36" opacity={0.7} />
      <path d="M150 54H153V65H156V67H151V65H148V67H144V65H147V58H150Z" fill="#573a31" />
      <g transform="translate(143 33)"><Pixels runs={violaRuns} /></g>
      <MusicNotes x={158} y={26} color="#6d432c" />
      {/* Fogão de alvenaria, chaleira de ferro e rachinhas de lenha. */}
      <path d="M191 40H233V43H236V61H233V67H190V64H187V45H191Z" fill="#70504a" />
      <path d="M190 44H228V48H232V62H227V65H190Z" fill="#b9896e" />
      <path d="M192 44H225V48H191V45H188V43H191Z" fill="#e5b07e" />
      <path d="M196 51H207V53H209V61H194V53H196Z" fill="#46352f" />
      <g className="mz-fire"><path d="M198 59V54H200V56H201V53H203V57H205V59Z" fill="#e98248" /><path d="M200 59V56H201V55H202V58H204V59Z" fill="#ffd279" /></g>
      <path d="M211 37H214V34H221V37H225V39H226V42H209V40H208V37H210V39H211Z" fill="#39414a" />
      {paint([[215, 35, 5, 1, '#89918a'], [212, 38, 3, 2, '#75817d'], [218, 41, 7, 1, '#5b686b'], [216, 53, 11, 1, '#a67562'], [218, 59, 9, 1, '#91654f'], [231, 46, 2, 15, '#916957']])}
      <g className="mz-steam" fill="#fff0c5"><rect x={210} y={34} width={1} height={2} /><rect x={211} y={32} width={2} height={1} style={{ animationDelay: '-1.3s' }} /></g>
      <path d="M35 54H39V61H43V58H47V67H29V59H35Z" fill="#356b54" />
      <path d="M28 65H47V67H45V71H42V74H33V71H30V67H28Z" fill="#874537" />
      <path d="M30 65H46V67H44V70H42V72H33V70H32V67H30Z" fill="#d08454" />
      <RoomRug x={85} y={76} w={86} h={10} dark="#844d43" light="#b4835d" accent="#d8aa73" />
      <path d="M178 71H181V69H187V70H195V73H199V75H178V74H175V72H178Z" fill="#623e38" />
      <path d="M179 72H182V70H186V72H193V73H196V74H178V73H179Z" fill="#c08661" />
      <rect x={180} y={72} width={2} height={1} fill="#5b4035" />
      {/* O gato laranja dorme no quentinho, perto do fogão a lenha. */}
      <SleepyCat x={206} y={81} coat="laranja" time={time} />
    </RoomShell>
  );
});

function FramedLandscape({ x, y, evening }: { x: number; y: number; evening?: boolean }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x={2} y={2} width={28} height={20} fill="#aaa392" />
      <rect width={28} height={20} fill="#705548" />
      {paint([[1, 1, 26, 18, '#c29e67'], [2, 2, 24, 16, '#e9d8aa'], [4, 4, 20, 12, evening ? '#d4a393' : '#a6b8af'], [17, 6, 4, 3, '#f3db9d']])}
      <path d="M4 12H8V10H13V8H17V11H21V13H24V16H4Z" fill={evening ? '#916965' : '#7f9a83'} />
      <path d="M4 14H10V12H13V13H17V14H20V13H24V16H4Z" fill={evening ? '#806e64' : '#536f68'} />
      <path d="M13 14H16V15H14V16H11V15H13Z" fill="#d4c697" />
    </g>
  );
}

function Glass({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <path d={`M${x} ${y}h${w}v${h}h-${w}Z`} fill="#9eced0" opacity={0.12} />
      <path d={`M${x + 2} ${y + 2}h${w - 4}v1h-${w - 4}ZM${x + 2} ${y + 2}h1v${h - 5}h-1ZM${x + w - 3} ${y + 2}h1v${h - 5}h-1Z`} fill="#e3f4df" opacity={0.76} />
      <path d={`M${x + 5} ${y + 6}h9v1h-2v1h-2v1h-2v1h-3Z`} fill="#fff6dd" opacity={0.5} />
      <path d={`M${x} ${y + h - 1}h${w}v1h-${w}Z`} fill="#7f9aa1" />
    </g>
  );
}

const MineralRoom = memo(function MineralRoom({ time }: { time: DayTime }) {
  return (
    <RoomShell theme={museumTheme} time={time} light={[[8, 23, 25, 20]]} lamps={[[147, 8]]}>
      <path d="M0 64H240V89H0Z" fill="#81949c" />
      {[64, 68, 74, 82].map((y, row) => {
        const tileWidth = 14 + row * 3;
        return <g key={y}>{Array.from({ length: Math.ceil(240 / tileWidth) + 2 }, (_, col) => {
          const x = (col - 1) * tileWidth - row * 5;
          const light = (col + row) % 2 === 0;
          return <rect key={col} x={x} y={y} width={tileWidth - 1} height={[4, 6, 8, 8][row]} fill={light ? '#acb8ad' : '#6d8390'} />;
        })}</g>;
      })}
      <path d="M0 65H240V67H0Z" fill="#263c53" opacity={0.45} />
      <path d="M0 15H240V17H0ZM0 48H240V50H0ZM0 62H240V64H0Z" fill="#83989f" />
      <path d="M0 15H240V16H0ZM0 48H240V49H0Z" fill="#eee4ca" />
      {[41, 112, 183, 228].map((x) => (
        <g key={x} transform={`translate(${x})`}>
          <path d="M0 13H9V16H8V61H10V64H-1V61H1V16H0Z" fill="#587085" />
          <path d="M1 14H8V15H7V59H8V61H1V59H2V15H1Z" fill="#b6c1b7" />
          <path d="M3 18H4V57H3ZM5 19H6V57H5Z" fill="#81969c" />
        </g>
      ))}
      <PixelWindow x={8} y={23} w={25} h={20} time={time} landscape="hills" frame="#445c72" />
      <FramedLandscape x={56} y={23} />
      <FramedLandscape x={194} y={21} evening />
      {/* Relógio de pêndulo antigo, peça do acervo que ainda funciona. */}
      <PendulumClock x={93} y={9} wood="#5c3a2c" />
      <RoomLamp x={147} y={8} time={time} color="#ffdea0" />
      {/* Vitrine principal. A luz atravessa as faces da pedra antes de tocar o chão. */}
      <path d="M134 20H169V23H171V49H175V52H173V63H177V67H128V64H130V52H128V49H132V22H134Z" fill="#37495a" />
      <rect x={134} y={23} width={35} height={25} fill="#788b8c" />
      <path d="M140 24H163L168 46H136Z" fill="#ffedc4" opacity={0.36} />
      <path d="M136 45H166V48H136Z" fill="#5b7180" />
      <path d="M140 45V42H144V37H147V33H151V30H157V33H161V37H165V42H163V46H142V45Z" fill="#667f88" />
      <path d="M142 43H146V38H149V34H153V32H157V35H160V38H163V41H162V44H145V45H142Z" fill="#dadfd1" />
      <path d="M149 38L154 32H157V37H160V40H156L153 44H147V42Z" fill="#fff3cf" />
      <path d="M157 36H160V38H163V42H161V44H154V42H156V39H157Z" fill="#aabcbb" />
      <path d="M146 43H153V45H144V44H146ZM160 41H162V42H160Z" fill="#879da5" />
      <path d="M152 37H154V39H152Z" fill="#fff8e2" className="mz-neon" />
      <Glass x={133} y={22} w={37} h={27} />
      {paint([[129, 49, 45, 3, '#d2b587'], [131, 52, 41, 11, '#647d8b'], [133, 53, 37, 9, '#4a657e'], [137, 54, 29, 7, '#59758b'], [145, 55, 13, 4, '#d8bd84'], [147, 56, 9, 1, '#847356'], [149, 58, 5, 1, '#a48b60'], [129, 63, 47, 3, '#405b71'], [132, 64, 40, 1, '#8295a0']])}
      <path d="M124 67H177V69H181V70H123V69H119V68H124Z" fill="#516775" opacity={0.66} />
      {/* Rádio de madeira e ferro antigo nas vitrines laterais. */}
      <path d="M70 42H109V64H69V45Z" fill="#4e4c4a" />
      <path d="M71 43H108V54H71Z" fill="#b7c2ad" />
      {paint([[78, 48, 17, 6, '#70483a'], [79, 47, 15, 1, '#b78758'], [79, 48, 8, 4, '#c5a775'], [80, 49, 6, 1, '#71634d'], [80, 51, 6, 1, '#71634d'], [90, 49, 3, 3, '#e4c589'], [96, 51, 6, 2, '#e7d8a3'], [72, 54, 34, 2, '#be9b70'], [72, 56, 33, 6, '#74645a']])}
      <Glass x={71} y={42} w={37} h={13} />
      <path d="M193 44H223V62H224V64H192V62H193Z" fill="#3b526a" />
      <path d="M194 45H222V55H194Z" fill="#9dae9f" />
      <path d="M203 50V48H205V47H213V48H209V50H214V51H216V53H201V52H202V50Z" fill="#4d5759" />
      {paint([[204, 48, 3, 1, '#c3a879'], [203, 51, 10, 1, '#868f83'], [193, 55, 30, 2, '#c0a57f'], [195, 58, 26, 3, '#668094']])}
      <Glass x={193} y={44} w={30} h={12} />
      <path d="M87 73H101V75H112V77H130V78H148V77H163V75H176V73H188V75H177V76H165V78H151V79H129V78H111V76H100V75H87Z" fill="#864c50" />
      {paint([[88, 72, 13, 1, '#cc7770'], [108, 76, 18, 1, '#cc7770'], [139, 77, 18, 1, '#cc7770'], [173, 74, 13, 1, '#cc7770']])}
      {[87, 186].map((x) => <g key={x}>{paint([[x - 3, 82, 10, 2, '#3c566c'], [x - 1, 80, 6, 2, '#a0855f'], [x, 72, 3, 9, '#c1a16d'], [x + 1, 72, 1, 9, '#f4d494'], [x - 1, 69, 5, 3, '#c4a26d'], [x, 69, 2, 1, '#eed390']])}</g>)}
      {/* A pedra branca faísca dentro da vitrine e o gato do museu cochila no piso frio. */}
      <Twinkle x={148} y={30} color="#ffffff" big />
      <Twinkle x={158} y={38} delay={-1.2} />
      <Twinkle x={143} y={40} color="#fff3cf" delay={-2} />
      <SleepyCat x={205} y={82} coat="preto" flip time={time} />
    </RoomShell>
  );
});

export const ITAMARATI_ROOMS = {
  samba: { fx: 153, floor: sambaTheme.floor, Scene: SambaRoom },
  viola: { fx: 143, floor: violaTheme.floor, Scene: VerandaRoom },
  museu: { fx: 153, floor: museumTheme.floor, Scene: MineralRoom },
};
