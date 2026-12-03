import type { CSSProperties, ReactNode } from 'react';
import { shade } from '../lib/pixel';
import type { Place } from '../lib/world';
import { MiniText } from './Landmarks';
import { Pot, roofSteps, roofTiles, Window, type HouseParts, type Part } from './MestreHouses';

/*
 * Casas dos novos Mestres do Saber no mapa (porta em p.x, p.y). Todas partem da mesma casinha
 * mineira (telha de barro, janelas com floreira, porta de almofadas), cada uma com o que conta
 * quem mora nela:
 * - tear (Alcione): o tear de madeira na frente, com os fios coloridos e o tapete crescendo;
 * - rural (Adália): os girassóis, a horta e os cestos do artesanato das mulheres da Glória;
 * - charola (João de Assis): o mastro com a bandeira vermelha de São Sebastião e as bandeirinhas;
 * - danca (Renata): o varal de fitas de chita e um assum-preto pousado na cumeeira;
 * - perola (Amaury): o mural da pérola na parede e os tambores na calçada;
 * - folia (Folia da Serra): o mastro alto com a bandeira da Folia de Reis, as fitas e a estrela;
 * - samba (Mestre Carlinhos): o barracão com bandeirinhas verde e branco, a estrela e o surdo;
 * - viola (Seu Nerval): a varanda com a cadeira de palha, a viola encostada e a fumaça do fogão;
 * - museu (Dona Wilma): a fachada branca com painéis azul-marinho e arabescos brancos, o frontão, a placa\r
 *   e as pedras brancas.
 */

const INK = '#1b2b33';
const NIGHT = '#ffd76a';
/** Balanço ao vento (bandeiras e fitas): duração e ângulo. */
const sway = (dur: string, a: string) => ({ animationDuration: dur, '--a': a }) as CSSProperties;
const R = (x: number, y: number, w: number, h: number, fill: string, opacity?: number) => <rect key={`${x}:${y}:${w}:${h}:${fill}`} x={x} y={y} width={w} height={h} fill={fill} opacity={opacity} />;

interface Style {
  wall: string;
  roof: string;
  door: string;
  flowers: string[];
  w?: number;
  rows?: number;
  /** Distância da janela até a quina da parede (4 se não disser). */
  win?: number;
}

const STYLES: Record<string, Style> = {
  tear: { wall: '#f7c6d9', roof: '#b5523b', door: '#8a4a6a', flowers: ['#ec6a8c', '#f2b705'] },
  rural: { wall: '#f6e27a', roof: '#c4553a', door: '#4f8a2b', flowers: ['#f2b705', '#d64545'] },
  charola: { wall: '#f4f1e6', roof: '#b5523b', door: '#2f5fb3', flowers: ['#d64545', '#ffffff'] },
  danca: { wall: '#d9c6f0', roof: '#a84a32', door: '#c0392b', flowers: ['#ec6a8c', '#f2b705'] },
  perola: { wall: '#e8b866', roof: '#8e3f2c', door: '#3b2a1e', flowers: ['#ffffff', '#f2b705'] },
  folia: { wall: '#bfe0f5', roof: '#b5523b', door: '#1f6fb3', flowers: ['#f2b705', '#d64545'] },
  samba: { wall: '#eef6ee', roof: '#3d8a5a', door: '#1f8a4c', flowers: ['#1f8a4c', '#ffffff'], w: 40, rows: 6 },
  viola: { wall: '#f1e3c4', roof: '#c4553a', door: '#2f7f8a', flowers: ['#d64545', '#f2b705'] },
  museu: { wall: '#f7f6f0', roof: '#8a8f88', door: '#26407a', flowers: ['#ffffff', '#b48ae0'], rows: 5, w: 46, win: 6 },
};

export function newHouseParts(p: Place, glass: string): HouseParts {
  const st = STYLES[p.variant ?? 'tear'] ?? STYLES.tear;
  const { x, y } = p;
  const night = glass === NIGHT;
  const w = st.w ?? 36;
  const rows = st.rows ?? 8;
  const x0 = x - Math.round(w / 2);
  const top = y - 20;
  const trim = '#fbf7ee';
  const windows = [x0 + (st.win ?? 4), x0 + w - 7 - (st.win ?? 4)];
  const museum = p.variant === 'museu';
  const body: Part[] = [[x0, top, w, 20, st.wall], [x0, y - 3, w, 3, shade(st.wall, -0.2)], ...(museum ? [] : roofSteps(x0, top, w, st.roof, rows))];
  const details: Part[] = [[x - 3, y - 13, 6, 13, st.door], ...windows.map((wx) => [wx, top + 5, 7, 7, trim] as Part)];
  const common = (
    <g key="common">
      {!museum && roofTiles(x0, top, w, st.roof, rows)}
      {windows.map((wx) => (
        <Window key={wx} x={wx} y={top + 5} glass={glass} wood={st.door} flowers={st.flowers} />
      ))}
      {R(x - 2, y - 12, 4, 4, shade(st.door, 0.18))}
      {R(x - 2, y - 6, 4, 4, shade(st.door, 0.18))}
      {R(x + 1, y - 7, 1, 1, '#f2b705')}
      {R(x - 5, y, 10, 1, '#bdb49a')}
    </g>
  );
  const under = (
    <g>
      {R(x0 + 2, top + 1, w - 4, 1, shade(st.wall, -0.12))}
      {R(x0, y - 3, w, 1, shade(st.wall, -0.3))}
      {R(x0, top, 2, 17, trim)}
      {R(x0 + w - 2, top, 2, 17, trim)}
    </g>
  );
  const deco: ReactNode[] = [];
  let sign: [number, number] = [x - 5, top - 12];

  switch (p.variant) {
    case 'tear': {
      // Tear de madeira do lado da casa: fios coloridos em cima e o tapete listrado já tecido embaixo.
      const lx = x0 + w + 3;
      const threads = ['#d64545', '#f2b705', '#12a3a0', '#ec6a8c', '#3aa655', '#6b4fa0'];
      deco.push(R(lx - 1, y - 17, 12, 1, INK), R(lx - 1, y - 16, 1, 16, INK), R(lx + 10, y - 16, 1, 16, INK));
      deco.push(R(lx, y - 16, 10, 1, '#8a5a2b'), R(lx, y - 15, 1, 15, '#a0703e'), R(lx + 9, y - 15, 1, 15, '#a0703e'));
      threads.forEach((c, i) => deco.push(R(lx + 2 + i * 1.2, y - 15, 0.6, 6, c)));
      ['#d64545', '#f2b705', '#12a3a0', '#ec6a8c', '#f4f1e6', '#3aa655'].forEach((c, i) => deco.push(R(lx + 1, y - 9 + i, 8, 1, c)));
      deco.push(<rect key="lancadeira" className="w-light" x={lx + 3} y={y - 10} width={3} height={1} fill="#6b4423" />);
      // Novelos na janela
      deco.push(R(x0 + 5, top + 12, 2, 1, '#ec6a8c'), R(x0 + 8, top + 12, 2, 1, '#12a3a0'));
      deco.push(<Pot key="pot" x={x - 13} y={y} leaf="#3aa655" bloom="#ec6a8c" />);
      break;
    }
    case 'rural': {
      // Girassóis e uma hortinha na frente; cestos do artesanato perto da porta.
      [x0 - 5, x0 - 1, x0 + w + 2, x0 + w + 6].forEach((fx, i) => {
        const h = 9 + (i % 2) * 3;
        deco.push(R(fx, y - h, 1, h, '#3a8a35'), R(fx - 1, y - h - 2, 3, 3, '#f2b705'), R(fx, y - h - 1, 1, 1, '#6b4423'), R(fx + 1, y - h + 3, 2, 1, '#3aa655'));
      });
      [x + 5, x + 9].forEach((bx, i) => deco.push(R(bx - 0.5, y - 4, 4, 4, INK), R(bx, y - 3.5, 3, 3, i ? '#c58b4a' : '#d9a066'), R(bx, y - 2, 3, 0.6, '#8a5a2b')));
      deco.push(R(x + 6, y - 5, 1, 1, '#d64545'), R(x + 10, y - 5, 1, 1, '#f2b705'));
      break;
    }
    case 'charola': {
      // Mastro com a bandeira de São Sebastião e bandeirinhas no beiral.
      const mx = x0 + w + 4;
      deco.push(R(mx, y - 30, 1, 30, '#8a5a2b'), R(mx - 1, y - 31, 3, 1, '#f2b705'));
      deco.push(<g key="flag" className="cw-sway" style={sway('2.2s', '5deg')}>{[R(mx + 1, y - 29, 7, 6, INK), R(mx + 1, y - 28.5, 6.5, 5, '#d64545'), R(mx + 3.5, y - 28, 1.5, 4, '#ffffff'), R(mx + 2.5, y - 27, 3.5, 1, '#ffffff'), R(mx + 1, y - 23, 1, 3, '#f2b705'), R(mx + 3, y - 23, 1, 2, '#3aa655'), R(mx + 5, y - 23, 1, 3, '#2f5fb3')]}</g>);
      for (let i = 0; i < 9; i++) deco.push(R(x0 + 1 + i * 4, top + 1 + (i % 2), 2, 2, ['#d64545', '#f2b705', '#2f5fb3', '#3aa655'][i % 4]));
      deco.push(<Pot key="pot" x={x - 14} y={y} leaf="#3aa655" bloom="#d64545" />);
      sign = [x - 5, top - 14];
      break;
    }
    case 'danca': {
      // Fitas de chita penduradas no beiral, balançando; assum-preto na cumeeira.
      const chita = ['#d64545', '#f2b705', '#3aa655', '#ec6a8c', '#2f5fb3'];
      deco.push(
        <g key="fitas">
          {Array.from({ length: 8 }, (_, i) => (
            <rect key={i} className="cw-sway" x={x0 + 2 + i * 4.5} y={top} width={1.4} height={4 + (i % 3)} fill={chita[i % chita.length]} style={sway(`${1.6 + (i % 3) * 0.4}s`, '10deg')} />
          ))}
        </g>,
      );
      const bx = x0 + 22;
      const by = top - rows + 1;
      deco.push(R(bx, by - 2, 3, 2, '#14110f'), R(bx + 2, by - 3, 2, 1, '#14110f'), R(bx + 3, by - 3, 1, 1, '#f2b705'), R(bx - 1, by - 1, 1, 1, '#14110f'));
      deco.push(<Pot key="pot1" x={x - 13} y={y} leaf="#3aa655" bloom="#ec6a8c" />, <Pot key="pot2" x={x + 6} y={y} leaf="#3aa655" bloom="#f2b705" />);
      break;
    }
    case 'perola': {
      // Mural da pérola entre as janelas e os tambores na calçada.
      deco.push(R(x - 6, top + 2, 12, 3, '#3b2a1e'), R(x - 1.5, top + 2.5, 3, 2, '#ffffff'), R(x - 1, top + 2.5, 1, 1, '#e8f4ff'), R(x - 5, top + 3, 2, 1, '#f2b705'), R(x + 3, top + 3, 2, 1, '#f2b705'));
      [x0 + w + 2, x0 + w + 8].forEach((dx, i) =>
        deco.push(R(dx - 1, y - 9 + i * 2, 6, 9 - i * 2, INK), R(dx, y - 8 + i * 2, 4, 8 - i * 2, i ? '#c58b4a' : '#a0703e'), R(dx, y - 8 + i * 2, 4, 1, '#f4efe2'), R(dx, y - 5 + i, 4, 0.6, '#d64545'), R(dx, y - 3 + i, 4, 0.6, '#f2b705')),
      );
      break;
    }
    case 'folia': {
      // Mastro alto com a bandeira da Folia de Reis (fitas ao vento) e a estrela de Belém em cima.
      const mx = x0 - 4;
      deco.push(R(mx, y - 34, 1, 34, '#8a5a2b'));
      deco.push(R(mx - 1, y - 37, 3, 1, '#f2b705'), R(mx, y - 38, 1, 3, '#f2b705'));
      deco.push(<g key="flag" className="cw-sway" style={sway('2s', '6deg')}>{[R(mx - 7, y - 33, 7, 7, INK), R(mx - 6.5, y - 32.5, 6, 6, '#1f6fb3'), R(mx - 4.5, y - 31, 2, 3, '#ffffff'), R(mx - 5, y - 30, 3, 1, '#f2b705')]}</g>);
      deco.push(
        <g key="fitas">
          {['#d64545', '#f2b705', '#3aa655', '#ec6a8c', '#ffffff'].map((c, i) => (
            <rect key={i} className="cw-sway" x={mx - 6.5 + i * 1.3} y={y - 26.5} width={0.8} height={4 + (i % 3)} fill={c} style={sway(`${1.4 + i * 0.2}s`, '14deg')} />
          ))}
        </g>,
      );
      deco.push(<Pot key="pot" x={x + 7} y={y} leaf="#3aa655" bloom="#f2b705" />);
      sign = [mx - 8, y - 46];
      break;
    }
    case 'samba': {
      // Barracão: bandeirinhas verde e branco, a estrela da escola no frontão e o surdo na porta.
      for (let i = 0; i < 12; i++) deco.push(R(x0 + 1 + i * 3.3, top + 1 + (i % 2), 2, 2, i % 2 ? '#ffffff' : '#1f8a4c'));
      const sx = x;
      const sy = top - rows + 1;
      deco.push(R(sx - 0.5, sy - 3, 1, 1, '#f2b705'), R(sx - 1.5, sy - 2, 3, 1, '#f2b705'), R(sx - 2.5, sy - 1, 5, 1, '#f2b705'));
      const dx = x0 + w + 2;
      deco.push(R(dx - 1, y - 8, 9, 8, INK), R(dx, y - 7, 7, 7, '#f4f4f4'), R(dx, y - 7, 7, 1, '#d9d9d9'), R(dx, y - 4, 7, 1, '#1f8a4c'), R(dx + 1, y - 6, 1, 5, '#c9c9c9'));
      deco.push(<rect key="apito" className="w-light" x={dx + 8} y={y - 10} width={1} height={1} fill="#f2b705" />);
      break;
    }
    case 'viola': {
      // Varanda com a cadeira de palha e a viola encostada; fumaça do fogão a lenha.
      const cx = x0 + w + 3;
      deco.push(R(cx - 1, y - 9, 8, 9, INK), R(cx, y - 8, 6, 2, '#d9a066'), R(cx, y - 4, 6, 1, '#d9a066'), R(cx, y - 8, 1, 8, '#8a5a2b'), R(cx + 5, y - 8, 1, 8, '#8a5a2b'));
      deco.push(R(cx + 8, y - 12, 1, 6, '#6b4423'), R(cx + 7, y - 6, 3, 4, '#c58b4a'), R(cx + 7, y - 3, 3, 2, '#a0703e'), R(cx + 8, y - 5, 1, 1, INK));
      deco.push(R(x0 + 25, top - 11, 5, 6, '#efe6d6'), R(x0 + 24, top - 12, 7, 1, '#8a8f88'));
      deco.push(
        <g key="smoke" className="w-smoke" fill="#e9eef2">
          {[0, 1, 2].map((i) => (
            <rect key={i} x={x0 + 26 + (i % 2)} y={top - 15} width={3 - (i % 2)} height={2} style={{ animationDelay: `${-i * 1.2}s` }} />
          ))}
        </g>,
      );
      deco.push(<Pot key="pot" x={x - 13} y={y} leaf="#3aa655" />);
      break;
    }
    case 'museu': {
      // Museu Arte e Cultura Pedra Branca: a fachada branca com os painéis azul-marinho e os arabescos
      // brancos (como na foto), o frontão com o tímpano azul, as pilastras, a porta azul de duas folhas,
      // a plaquinha "MUSEU" e as pedras brancas na frente.
      const navy = '#26407a';
      const white = '#ffffff';
      const fx0 = x0 - 2;
      const fw = w + 4;
      for (let i = 0; i < 9; i++) deco.push(R(fx0 + i * 2.6 - 0.5, top - 1.5 - i, fw - i * 5.2 + 1, 1.5, INK));
      for (let i = 0; i < 9; i++) deco.push(R(fx0 + i * 2.6, top - 1 - i, fw - i * 5.2, 1, i % 2 ? '#e4e2dc' : '#f4f2ea'));
      for (let i = 1; i < 7; i++) deco.push(R(fx0 + i * 2.6 + 4, top - 1 - i, fw - i * 5.2 - 8, 1, navy));
      // Arabesco branco no tímpano
      deco.push(R(x - 1.5, top - 5.5, 3, 1, white), R(x - 0.5, top - 4.5, 1, 2, white), R(x - 3.5, top - 4.5, 2, 1, white), R(x + 1.5, top - 4.5, 2, 1, white));
      deco.push(R(x - 4.5, top - 3.5, 1, 1, white), R(x + 3.5, top - 3.5, 1, 1, white), R(x - 7.5, top - 2.5, 2, 0.6, white), R(x + 5.5, top - 2.5, 2, 0.6, white));
      deco.push(R(fx0 - 1, top - 1, fw + 2, 1, INK, 0.5));
      // Friso azul no alto da parede, com os pontinhos brancos
      deco.push(R(x0 + 2, top + 0.5, w - 4, 1.6, navy));
      for (let k = 0; k < 13; k++) deco.push(R(x0 + 3.5 + k * 3.2, top + 1, 1, 0.6, white));
      // Painéis azul-marinho dos lados da porta: a moldura branca, as rosetas e os arabescos curvos
      [x - 6.5, x + 3.5].forEach((px) => {
        const cx = px + 1.5;
        deco.push(R(px - 0.5, top + 3.5, 4, 14, INK), R(px, top + 4, 3, 13, navy));
        deco.push(R(px + 0.4, top + 4.4, 2.2, 0.35, white), R(px + 0.4, top + 16.25, 2.2, 0.35, white), R(px + 0.4, top + 4.4, 0.35, 12.2, white), R(px + 2.25, top + 4.4, 0.35, 12.2, white));
        [top + 7, top + 13.5].forEach((cy) => {
          deco.push(R(cx - 0.4, cy - 0.4, 0.8, 0.8, white), R(cx - 0.3, cy - 1.5, 0.6, 0.7, white), R(cx - 0.3, cy + 0.8, 0.6, 0.7, white), R(cx - 1.2, cy - 0.3, 0.6, 0.6, white), R(cx + 0.6, cy - 0.3, 0.6, 0.6, white));
        });
        deco.push(<path key={`arab${px}`} d={`M${cx - 0.7} ${top + 9} q1.4 0.6 0 1.2 q-1.4 0.6 0 1.2 q1.4 0.6 0 1.2`} stroke={white} strokeWidth={0.35} fill="none" />);
      });
      // A porta de duas folhas com o arco branco em cima
      deco.push(R(x - 4, y - 15.5, 8, 2, INK), R(x - 3.5, y - 15, 7, 1.5, white), R(x - 0.25, y - 13, 0.5, 13, white));
      deco.push(R(x - 2, y - 10, 1, 0.5, white), R(x + 1, y - 10, 1, 0.5, white));
      // Pilastras brancas nas quinas
      [x0 + 0.5, x0 + w - 3.5].forEach((cx) => deco.push(R(cx, top + 1, 3, 17, white), R(cx + 2, top + 1, 1, 17, '#d9d6ce'), R(cx - 0.5, top, 4, 1, '#d9d6ce')));
      // A plaquinha "MUSEU"
      deco.push(R(x - 7, top + 0.5, 14, 4, INK), R(x - 6.5, top + 1, 13, 3, white));
      deco.push(
        <g key="mt" transform={`translate(${x - 5.25} ${top + 1.25}) scale(0.5)`}>
          <MiniText text="MUSEU" x={0} y={0} fill={navy} />
        </g>,
      );
      // As pedras brancas na frente
      [x0 - 4, x0 - 8, x0 + w + 4].forEach((sx, i) => deco.push(R(sx - 0.5, y - 3 - i, 4 + i, 3 + i, INK), R(sx, y - 2.5 - i, 3 + i, 2.5 + i, '#f4f4f0'), R(sx, y - 2.5 - i, 1, 1, '#ffffff')));
      sign = [x - 5, top - 18];
      break;
    }
  }
  if (night) deco.push(R(x - 6, y + 1, 12, 1, '#ffe9a8', 0.25));

  return {
    body,
    details,
    sign,
    under,
    extra: (
      <g>
        {common}
        {deco}
      </g>
    ),
  };
}
