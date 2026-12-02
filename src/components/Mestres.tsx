import { fromAscii, outline, toRuns, type Run } from '../lib/pixel';
import { Pixels } from './Scene';

/*
 * Mestres do Saber: personagens da cultura popular desenhados à mão, pixel a pixel.
 * Cada um tem três quadros: parado, piscando e acenando. Visuais provisórios até a
 * equipe definir as características de cada mestre.
 * - Seu Zico: chapéu de palha, cabelo e bigode brancos, camisa xadrez e bengala.
 * - Sektor: boné de aba reta, moletom, corrente, fone no pescoço e tênis (Hip Hop).
 * - Dona Rosa: coque grisalho, óculos, vestido florido, avental e bastidor de bordado.
 */

const INK = '#1b2b33';

interface Look {
  pal: Record<string, string>;
  stand: string[];
  wave: string[];
  /** Linha dos olhos e como ela fica de olhos fechados. */
  eyes: number;
  shut: string;
}

const ZICO_HEAD = ['......hh......', '.....hhhh.....', '....hhhhhh....', '....bbbbbb....', '..hhhhhhhhhh..', '...HHHHHHHH...', '...wssssssw...', '...skssssks...'];
const ZICO_LEGS = ['....pppppp..c.', '....pPpppP..c.', '....pp..pp..c.', '....pp..pp..c.', '...ooo..ooo.c.'];

const ZICO: Look = {
  pal: {
    h: '#ecc96a', // palha do chapéu
    H: '#c79a3c', // aba na sombra
    b: '#8a3b2a', // fita do chapéu
    s: '#b97a45', // pele
    S: '#97602f',
    m: '#d98a6a', // bochecha
    w: '#f3f1ea', // cabelo e bigode brancos
    k: INK,
    r: '#c0392b', // camisa xadrez
    R: '#f0e2c8',
    B: '#3b2412', // cinto
    p: '#5a6b7a', // calça
    P: '#45535f',
    o: '#4a2c17', // sapatos
    c: '#8a5a2b', // bengala
  },
  stand: [
    ...ZICO_HEAD,
    '...smssssms...',
    '...swwwwwws...',
    '....wsSSsw....',
    '......SS......',
    '...rRrRRrRr...',
    '..rrRrRRrRrr..',
    '..RRRRRRRRRR..',
    '..rrRrRRrRrrcc',
    '..ssBBBBBBssc.',
    ...ZICO_LEGS,
  ],
  wave: [
    ...ZICO_HEAD,
    '.s.smssssms...',
    '.r.swwwwwws...',
    '.r..wsSSsw....',
    '.r....SS......',
    '.rrrRrRRrRr...',
    '...rRrRRrRrr..',
    '...RRRRRRRRR..',
    '...rRrRRrRrrcc',
    '....BBBBBBssc.',
    ...ZICO_LEGS,
  ],
  eyes: 7,
  shut: '...sSssssSs...',
};

const SEKTOR_HEAD = ['....qqqqq.....', '...qqqqqqq....', '...qqqqqqqQQQ.', '...rssssssr...', '...skssssks...', '...ssssssss...'];
const SEKTOR_LEGS = ['...jjjjjjjj...', '...jjjJjjjj...', '...jjj..jjj...', '...jjj..jjj...', '..ooOo..oOoo..'];

const SEKTOR: Look = {
  pal: {
    q: '#d64545', // boné
    Q: '#8f2a2a', // aba reta
    r: '#14110f', // costeleta
    s: '#8d5524', // pele
    S: '#6e4019',
    b: '#2b1b0e', // barba
    k: INK,
    h: '#6b4fa0', // moletom
    H: '#54397f',
    w: '#f4f4f4', // cordões do capuz
    g: '#f2b705', // corrente
    p: '#1b2b33', // fone no pescoço
    P: '#12a3a0',
    j: '#2f4f6f', // calça larga
    J: '#24405a',
    o: '#f4f4f4', // tênis
    O: '#d64545',
  },
  stand: [
    ...SEKTOR_HEAD,
    '...sbssssbs...',
    '....bbSSbb....',
    '......ss......',
    '..hhpPPPPphh..',
    '..hhhhgghhhh..',
    '..hhhhghhhhh..',
    '..hhwhhhhwhh..',
    '..hhhHHHHhhh..',
    '..sshHHHHhss..',
    ...SEKTOR_LEGS,
  ],
  wave: [
    ...SEKTOR_HEAD,
    '.s.sbssssbs...',
    '.h..bbSSbb....',
    '.h....ss......',
    '.hhhpPPPPphh..',
    '...hhhgghhhh..',
    '...hhhghhhhh..',
    '...hwhhhhwhh..',
    '...hhHHHHhhh..',
    '....hHHHHhss..',
    ...SEKTOR_LEGS,
  ],
  eyes: 4,
  shut: '...sSssssSs...',
};

const ROSA_HEAD = ['......gg......', '.....gGGg.....', '....gggggg....', '...gggggggg...', '...gssssssg...', '...lklsslkl...', '...smssssms...'];
const ROSA_SKIRT = ['..dDddDddDdd..', '..ddDddDddDd..', '...dddddddd...', '....ss..ss....', '...ooo..ooo...'];

const ROSA: Look = {
  pal: {
    g: '#d4d2cb', // cabelo grisalho
    G: '#a3a39c',
    s: '#e0ac69', // pele
    S: '#c48f52',
    m: '#e88f8f', // bochecha
    k: INK,
    l: '#7a4a25', // armação dos óculos
    d: '#2f7fb3', // vestido
    D: '#f4f4f4', // florzinhas do vestido
    y: '#f2b705',
    a: '#fdf6e3', // avental
    H: '#c58b4a', // bastidor de madeira
    w: '#ffffff', // pano
    r: '#d64545', // bordado
    o: '#6b4423', // sapatos
  },
  stand: [
    ...ROSA_HEAD,
    '....ssSSss....',
    '......ss......',
    '...ddyddydd...',
    '..ddaaaaaadd..',
    '..ddaaaaaadd..',
    '..ddHHHHHddd..',
    '..dsHrwwHsdd..',
    '..dsHwywHsdd..',
    '..ddHHHHHddd..',
    ...ROSA_SKIRT,
  ],
  wave: [
    ...ROSA_HEAD,
    '.s..ssSSss....',
    '.d....ss......',
    '.ddddyddydd...',
    '...daaaaaadd..',
    '...daaaaaadd..',
    '...dHHHHHddd..',
    '...dHrwwHsdd..',
    '...dHwywHsdd..',
    '...dHHHHHddd..',
    ...ROSA_SKIRT,
  ],
  eyes: 5,
  shut: '...lSlsslSl...',
};

/*
 * Mestres das novas casas (Cataguases, Leopoldina e Itamarati). Cada um com o objeto do ofício na mão:
 * - Alcione: cabelo comprido, manta listrada tecida no tear e um novelo.
 * - Adália: lenço na cabeça, avental e o cesto do artesanato.
 * - João de Assis: chapéu enfeitado de fitas e a bandeira vermelha da Charola.
 * - Renata: flor no cabelo, blusa branca e a saia rodada de chita (dança folclórica).
 * - Amaury: barba, camiseta do Pérola Negra com a pérola branca e o tambor.
 * - Folião da Serra: chapéu de folião com fitas coloridas, bigode e a viola.
 * - Mestre Carlinhos: chapéu-panamá, camisa listrada verde e branca e o tamborim.
 * - Seu Nerval: chapéu de palha, cabelo e bigode brancos, camisa xadrez azul e a viola caipira.
 * - Dona Wilma: cabelo branquinho, óculos, casaquinho e uma pedra branca (o museu Pedra Branca).
 */

const ALCIONE_HEAD = ['....hhhhhh....', '...hhhhhhhh...', '..hhhhhhhhhh..', '..hhsssssshh..', '..hskssssksh..', '..hsmssssmsh..'];
const ALCIONE: Look = {
  pal: { h: '#3b2414', s: '#c68642', S: '#9c6232', m: '#e08a6a', k: INK, r: '#d64545', y: '#f2b705', t: '#12a3a0', w: '#fdf6e3', d: '#6b4fa0', D: '#54397f', b: '#ec6a8c', o: '#4a2c17' },
  stand: [...ALCIONE_HEAD, '..hhssSSsshh..', '..hhh.ss.hhh..', '..rrrrrrrrrr..', '.ryyyyyyyyyyr.', '.rttwttwttwtr.', '.ryyyyyyyyyyr.', '..rrrrrrrrrr..', '..s.ddddddsbb.', '....ddddddbbb.', '....dDddDd....', '....dddddd....', '.....s..s.....', '....oo..oo....'],
  wave: [...ALCIONE_HEAD, 's.hhssSSsshh..', 'r.hhh.ss.hhh..', 'r.rrrrrrrrrr..', 'rryyyyyyyyyyr.', '.rttwttwttwtr.', '.ryyyyyyyyyyr.', '..rrrrrrrrrr..', '....ddddddsbb.', '....ddddddbbb.', '....dDddDd....', '....dddddd....', '.....s..s.....', '....oo..oo....'],
  eyes: 4,
  shut: '..hsSssssSsh..',
};

const ADALIA_HEAD = ['....llllll....', '...lLllLlll...', '..llllllllll..', '..lssssssssl..', '...skssssks...', '...smssssms...'];
const ADALIA: Look = {
  pal: { l: '#4f8a2b', L: '#f2b705', s: '#8d5524', S: '#6e4019', m: '#b0653a', k: INK, v: '#e8772e', V: '#c45f1e', a: '#fdf6e3', c: '#c58b4a', C: '#8a5a2b', o: '#4a2c17' },
  stand: [...ADALIA_HEAD, '....ssSSss....', '......ss......', '...vvvvvvvv...', '..vvaaaaaavv..', '..vvaaaaaavv..', '..svaaaaaavscc', '...vaaaaaavcCc', '...vVvvVvv.cc.', '...vvvvvvvv...', '....ss..ss....', '...ooo..ooo...'],
  wave: [...ADALIA_HEAD, '.s..ssSSss....', '.v....ss......', '.vvvvvvvvvv...', '...vaaaaaavv..', '..vvaaaaaavv..', '...vaaaaaavscc', '...vaaaaaavcCc', '...vVvvVvv.cc.', '...vvvvvvvv...', '....ss..ss....', '...ooo..ooo...'],
  eyes: 4,
  shut: '...sSssssSs...',
};

const JOAO_HEAD = ['....qqqq...cff', '...qqqqqq..cfF', '..qqqqqqqq.cff', '..ysssssssyc..', '..gsksssksbc..', '..bsmsssmsgc..'];
const JOAO: Look = {
  pal: { q: '#c0392b', y: '#f2b705', g: '#3aa655', b: '#2f5fb3', s: '#a0673a', S: '#7a4a25', m: '#c97a5a', k: INK, w: '#f4f1e6', W: '#d9d2bf', p: '#2f4f6f', c: '#8a5a2b', f: '#d64545', F: '#f2b705', o: '#3b2412' },
  stand: [...JOAO_HEAD, '...ssSSSss.c..', '.....sss...c..', '...wwwwwww.c..', '..wwwWwwwwws..', '..wwwwWwwwwc..', '..swwwwwwwwc..', '...ppppppp.c..', '...ppp.ppp.c..', '...pp...pp.c..', '..ooo...ooo.c.'],
  wave: [...JOAO_HEAD, '.s.ssSSSss.c..', '.w...sss...c..', '.wwwwwwwww.c..', '..wwwWwwwwws..', '..wwwwWwwwwc..', '...wwwwwwwwc..', '...ppppppp.c..', '...ppp.ppp.c..', '...pp...pp.c..', '..ooo...ooo.c.'],
  eyes: 4,
  shut: '..gsSsssSsbc..',
};

const RENATA_HEAD = ['....hhhhhfF...', '...hhhhhhhff..', '..hhhhhhhhhh..', '..hhsssssshh..', '..hskssssksh..', '..hsmssssmsh..'];
const RENATA_SKIRT = ['...rryrrgrr...', '..rrgrryrrgr..', '.rryrrgrryrrr.', 'rrgrryrrgrryrr', '.....s..s.....', '....oo..oo....'];
const RENATA: Look = {
  pal: { h: '#2b1b0e', f: '#ec6a8c', F: '#f2b705', s: '#e0ac69', S: '#c48f52', m: '#e88f8f', k: INK, w: '#fdf6e3', r: '#d64545', y: '#f2b705', g: '#3aa655', o: '#7a2a2a' },
  stand: [...RENATA_HEAD, '..hhssSSsshh..', '..hh..ss..hh..', '...wwwwwwww...', '..swwwwwwwws..', '..s.wwwwww.s..', ...RENATA_SKIRT],
  wave: [...RENATA_HEAD, 's.hhssSSsshh..', 'w.hh..ss..hh..', 'ww.wwwwwwww...', '...wwwwwwwws..', '....wwwwww.s..', ...RENATA_SKIRT],
  eyes: 4,
  shut: '..hsSssssSsh..',
};

const AMAURY_HEAD = ['....hhhhhh....', '...hhhhhhhh...', '...hhhhhhhh...', '...hssssssh...', '...skssssks...', '...ssssssss...', '...sbssssbs...'];
const AMAURY_LEGS = ['...jjjjjj.dDd.', '...jjjjjj.dDd.', '...jj..jj.dDd.', '..ooo..ooo.dd.'];
const AMAURY: Look = {
  pal: { h: '#14110f', s: '#6e4019', S: '#4f2c10', b: '#14110f', k: INK, t: '#1b2b33', w: '#ffffff', j: '#5a6b7a', d: '#a0703e', D: '#6b4423', u: '#f4efe2', o: '#f4f4f4' },
  stand: [...AMAURY_HEAD, '....bbSSbb....', '......ss......', '..tttttttttt..', '..ttttwwtttt..', '..tttwwwwttt..', '..sttttttsuuu.', ...AMAURY_LEGS],
  wave: [...AMAURY_HEAD, '.s..bbSSbb....', '.t....ss......', '.ttttttttttt..', '..ttttwwtttt..', '..tttwwwwttt..', '..tttttttsuuu.', ...AMAURY_LEGS],
  eyes: 4,
  shut: '...sSssssSs...',
};

const FOLIA_HEAD = ['.....qqqq.....', '....qrqgqq....', '..qqqqqqqqqq..', '..rssssssssg..', '..bskssssksr..', '..gsmssssmsb..'];
const FOLIA_LEGS = ['..svvvvvVcc...', '...vvkkvvcs...', '...vvvvvvpp...', '...pppppppp...', '...ppp..ppp...', '..ooo....ooo..'];
const FOLIA: Look = {
  pal: { q: '#f2b705', r: '#d64545', g: '#3aa655', b: '#2f5fb3', s: '#c68642', S: '#9c6232', M: '#3b2414', m: '#e08a6a', k: INK, c: '#2f5fb3', C: '#24488a', v: '#c58b4a', V: '#8a5a2b', p: '#e9e1d3', o: '#4a2c17' },
  stand: [...FOLIA_HEAD, '..r.sMMMMs.g..', '..b...ss...r..', '...cccccccc.V.', '..cccccccccV..', '..ccccccccV...', ...FOLIA_LEGS],
  wave: [...FOLIA_HEAD, '.sr.sMMMMs.g..', '.cb...ss...r..', '.cccccccccc.V.', '..cccccccccV..', '..ccccccccV...', '...vvvvvVcc...', ...FOLIA_LEGS.slice(1)],
  eyes: 4,
  shut: '..bsSssssSsr..',
};

const CARLINHOS_HEAD = ['....wwwwww....', '....wwwwww....', '...gggggggg...', '..wwwwwwwwww..', '...ssssssss...', '...skssssks...', '...ssssssss...', '...ssbbbbss...'];
const CARLINHOS_LEGS = ['...WWWWWWW.tt.', '...WWW.WWW....', '...WW...WW....', '..ooo...ooo...'];
const CARLINHOS: Look = {
  pal: { w: '#f4f4f4', g: '#1f8a4c', s: '#8d5524', S: '#6e4019', b: '#2b1b0e', k: INK, G: '#1f8a4c', W: '#f4f1e6', t: '#f2b705', T: '#d9d9d9', o: '#1b2b33' },
  stand: [...CARLINHOS_HEAD, '....ssSSss....', '......ss......', '..GGwGGwGGwG..', '..GGwGGwGGwG..', '..GGwGGwGGwG..', '..sWWWWWWWsTT.', ...CARLINHOS_LEGS],
  wave: [...CARLINHOS_HEAD, '.s..ssSSss....', '.G....ss......', '.GGGwGGwGGwG..', '..GGwGGwGGwG..', '..GGwGGwGGwG..', '...WWWWWWWsTT.', ...CARLINHOS_LEGS],
  eyes: 5,
  shut: '...sSssssSs...',
};

const NERVAL_HEAD = ['......hh......', '.....hhhh.....', '....hhhhhh....', '....bbbbbb....', '..hhhhhhhhhh..', '...HHHHHHHH...', '...wssssssw...', '...skssssks...'];
const NERVAL_LEGS = ['...vvvvvppp...', '....pPpppP....', '....pp..pp....', '...ooo..ooo...'];
const NERVAL: Look = {
  pal: { h: '#ecc96a', H: '#c79a3c', b: '#8a3b2a', s: '#c68642', S: '#9c6232', m: '#d98a6a', w: '#f3f1ea', k: INK, r: '#2f5fb3', R: '#cfe0f5', v: '#c58b4a', V: '#8a5a2b', p: '#5a4a3a', P: '#45382c', o: '#4a2c17' },
  stand: [...NERVAL_HEAD, '...smssssms...', '...swwwwwws...', '....wsSSsw....', '......SS......', '...rRrRRrRr...', '..rrRrRRrRrr..', '..svvvvvvVVVV.', '..vvkkvvvRrs..', ...NERVAL_LEGS],
  wave: [...NERVAL_HEAD, '.s.smssssms...', '.r.swwwwwws...', '.r..wsSSsw....', '.r....SS......', '.rrrRrRRrRr...', '...rRrRRrRrr..', '...vvvvvvVVVV.', '..vvkkvvvRrs..', ...NERVAL_LEGS],
  eyes: 7,
  shut: '...sSssssSs...',
};

const WILMA_HEAD = ['....gggggg....', '...gGgggggg...', '..gggggggggg..', '..gssssssssg..', '...lklsslkl...', '...smssssms...'];
const WILMA_LEGS = ['...ddddddd.pP.', '...ddddddd....', '...ddddddd....', '....ss..ss....', '...ooo..ooo...'];
const WILMA: Look = {
  pal: { g: '#e4e2dc', G: '#b9b6ad', s: '#e0ac69', S: '#c48f52', l: '#5b6fa8', m: '#e88f8f', k: INK, c: '#5b6fa8', w: '#fdf6e3', d: '#7a4a25', p: '#f4f4f0', P: '#cfcfc8', o: '#4a2c17' },
  stand: [...WILMA_HEAD, '....ssSSss....', '......ss......', '...ccwwwwcc...', '..cccwwwwccc..', '..cccwwwwccc..', '..scccccccspp.', ...WILMA_LEGS],
  wave: [...WILMA_HEAD, '.s..ssSSss....', '.c....ss......', '.cccccwwwwcc..', '...ccwwwwccc..', '..cccwwwwccc..', '...cccccccspp.', ...WILMA_LEGS],
  eyes: 4,
  shut: '...lSlsslSl...',
};

const pad = (rows: string[]) => ['.'.repeat(16), ...rows.map((r) => `.${r}.`), '.'.repeat(16)];
const runs = (look: Look, rows: string[]) => toRuns(outline(fromAscii(pad(rows), look.pal), INK));

function build(look: Look) {
  const blink = [...look.stand];
  blink[look.eyes] = look.shut;
  return { stand: runs(look, look.stand), blink: runs(look, blink), wave: runs(look, look.wave), w: 16, h: look.stand.length + 2 };
}

export type MasterFrame = 'stand' | 'blink' | 'wave';

const ART: Record<string, Record<MasterFrame, Run[]> & { w: number; h: number }> = {
  'seu-zico': build(ZICO),
  sektor: build(SEKTOR),
  'dona-rosa': build(ROSA),
  'alcione-martins': build(ALCIONE),
  'adalia-lobo': build(ADALIA),
  'joao-de-assis': build(JOAO),
  'renata-assum-preto': build(RENATA),
  'amaury-perola-negra': build(AMAURY),
  'folia-serra-barbosas': build(FOLIA),
  'mestre-carlinhos': build(CARLINHOS),
  'seu-nerval': build(NERVAL),
  'dona-wilma': build(WILMA),
};

const art = (id: string) => ART[id] ?? ART['seu-zico'];
const SCALE = 0.7;

/** Altura do desenho do mestre em pixels (para o svg grande da casa dele). */
export const masterHeight = (id: string) => art(id).h;

/** Mestre do Saber no mapa, com os pés em (x, y). */
export function MasterSprite({ id, x, y, frame }: { id: string; x: number; y: number; frame: MasterFrame }) {
  const a = art(id);
  const w = a.w * SCALE;
  const h = a.h * SCALE;
  return (
    <g transform={`translate(${(x - w / 2).toFixed(2)} ${(y - h + 1).toFixed(2)})`}>
      <ellipse cx={w / 2} cy={h - 1.2} rx={5.5} ry={1.6} fill="#000" opacity={0.2} />
      <rect width={w} height={h} fill="transparent" />
      <g transform={`scale(${SCALE})`}>
        <Pixels runs={a[frame]} />
      </g>
    </g>
  );
}

/** O mestre em tamanho grande: preenche um <svg viewBox={`0 0 16 ${masterHeight(id)}`}>. */
export function MasterPixels({ id, frame }: { id: string; frame: MasterFrame }) {
  return <Pixels runs={art(id)[frame]} />;
}

/** Rosto do mestre (para a caixa de diálogo e o quiz). */
export function MasterPortrait({ id, size = 64 }: { id: string; size?: number }) {
  return (
    <svg className="mestre-portrait" width={size} height={size} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden>
      <Pixels runs={art(id).wave} />
    </svg>
  );
}
