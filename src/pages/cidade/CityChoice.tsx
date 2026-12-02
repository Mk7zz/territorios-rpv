import { useEffect, useState, type CSSProperties, type ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { MenuBackdrop } from '../../components/MenuBackdrop';
import { GuideSprite, useDayTime, type DayTime } from '../../components/Scene';
import { PlaceArt } from '../../components/World';
import { PLACES_BY_CITY, say, sfx } from '../../lib/cidade';
import { CITIES, CITY_ORDER, getCity, setCity, type CityId } from '../../lib/cidades';
import type { Place, PlaceKind } from '../../lib/world';
import { Logo, useCityTitle } from './CityHud';

/*
 * Escolha da cidade: um cartão-postal em pixel art para cada uma, com o desenho de um museu da cidade
 * (os mesmos do mapa) e a assinatura do cenário: o Museu Energisa com o rio e a ponte vermelha de
 * Cataguases, a Casa da Memória entre os ipês roxos de Leopoldina, a Usina Maurício e a represa de Itamarati.
 */

const art = (kind: PlaceKind, x: number, y: number, extra: Partial<Place> = {}): Place => ({ id: `pc-${kind}-${x}`, label: '', hint: '', to: '', icon: 'star', kind, x, y, ...extra });

const SKY: Record<DayTime, [string, string]> = { day: ['#6cc4ea', '#dff5f1'], dusk: ['#d9739a', '#ffcf8a'], night: ['#0b1730', '#24405a'] };

function Postcard({ id, time }: { id: CityId; time: DayTime }) {
  const night = time === 'night';
  const G = 66;
  const hills = night ? '#1a4431' : time === 'dusk' ? '#5f7a5a' : '#3aa655';
  const far = night ? '#26503f' : time === 'dusk' ? '#9c8fa8' : '#a9d67a';
  const grass = night ? '#2c5a32' : '#7dbb45';
  let scene: ReactNode = null;
  if (id === 'cataguases')
    scene = (
      <>
        {/* O Museu Energisa, com o Rio Pomba e a Ponte Metálica vermelha ao lado */}
        <rect x={0} y={G + 4} width={120} height={6} fill="#12a3a0" />
        <rect className="river-shine" x={10} y={G + 6} width={14} height={1} fill="#7fd8d4" />
        <rect x={86} y={G + 1} width={32} height={2} fill="#c8443a" />
        {[87, 95, 103, 111].map((x) => (
          <path key={x} d={`M${x} ${G + 1} L${x + 3.5} ${G - 5} L${x + 7} ${G + 1}`} stroke="#c8443a" strokeWidth={1.2} fill="none" />
        ))}
        <g transform={`translate(50 ${G}) scale(0.9) translate(-50 ${-G})`}>
          <PlaceArt p={art('museum', 50, G)} night={night} />
        </g>
      </>
    );
  if (id === 'leopoldina')
    scene = (
      <>
        {/* A Casa da Memória entre ipês roxos, na rua de pedra */}
        <rect x={0} y={G + 3} width={120} height={7} fill="#a9a294" />
        {Array.from({ length: 30 }, (_, i) => (
          <rect key={`c${i}`} x={(i % 15) * 8 + (i > 14 ? 4 : 0)} y={G + 4 + (i > 14 ? 3 : 0)} width={5} height={2} fill={i % 3 ? '#c6bfae' : '#8f897b'} />
        ))}
        {[14, 106].map((x) => (
          <g key={x}>
            <rect x={x - 1} y={G - 10} width={2} height={10} fill="#6b4423" />
            <circle cx={x} cy={G - 14} r={8} fill="#b77fd8" />
            <circle cx={x - 3} cy={G - 16} r={4} fill="#d6b0ef" />
          </g>
        ))}
        {[0, 1, 2, 3, 4].map((i) => (
          <rect key={i} className="pc-petal" x={10 + i * 22} y={20} width={1.5} height={1} fill="#d6b0ef" style={{ animationDelay: `${-i * 0.9}s` }} />
        ))}
        <g transform={`translate(60 ${G}) scale(0.95) translate(-60 ${-G})`}>
          <PlaceArt p={art('casarao', 60, G)} night={night} />
        </g>
      </>
    );
  if (id === 'itamarati')
    scene = (
      <>
        {/* O Museu Parque Usina Maurício, ao lado da represa de onde vem a água que vira luz */}
        <ellipse cx={22} cy={G + 6} rx={30} ry={6} fill="#12a3a0" />
        <ellipse cx={18} cy={G + 5} rx={12} ry={1.5} fill="#7fd8d4" opacity={0.5} />
        {[8, 30].map((x) => (
          <g key={x}>
            <rect x={x - 3} y={G + 4} width={6} height={2} fill="#2f8a3a" />
            <rect x={x - 1} y={G + 3} width={1} height={1} fill="#f7a1b5" />
          </g>
        ))}
        <g transform={`translate(78 ${G}) scale(0.95) translate(-78 ${-G})`}>
          <PlaceArt p={art('usina', 78, G)} night={night} />
        </g>
        {[104, 112].map((x) => (
          <g key={x}>
            <rect x={x - 1} y={G - 9} width={2} height={9} fill="#6b4423" />
            <circle cx={x} cy={G - 12} r={5} fill="#f2c200" />
            <circle cx={x - 2} cy={G - 13} r={2} fill="#ffe27a" />
          </g>
        ))}
      </>
    );
  return (
    <svg className="pc-art" viewBox="0 0 120 80" shapeRendering="crispEdges" aria-hidden>
      <defs>
        <linearGradient id={`pc-sky-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SKY[time][0]} />
          <stop offset="1" stopColor={SKY[time][1]} />
        </linearGradient>
      </defs>
      <rect width={120} height={80} fill={`url(#pc-sky-${id})`} />
      {night ? <rect x={96} y={8} width={6} height={6} fill="#f4f1de" /> : <rect x={96} y={8} width={7} height={7} fill={time === 'dusk' ? '#f6a85a' : '#ffe27a'} />}
      <path d={`M0 ${G - 18} L18 ${G - 30} L40 ${G - 22} L66 ${G - 34} L92 ${G - 24} L120 ${G - 32} V80 H0 Z`} fill={far} />
      <path d={`M0 ${G - 8} L24 ${G - 18} L50 ${G - 10} L80 ${G - 20} L120 ${G - 12} V80 H0 Z`} fill={hills} />
      <rect y={G} width={120} height={80 - G} fill={grass} />
      {scene}
      {night && <rect width={120} height={80} fill="#0d1b2e" opacity={0.25} />}
    </svg>
  );
}

export function CityChoice() {
  useCityTitle('Escolha a cidade');
  const navigate = useNavigate();
  const time = useDayTime();
  const [leaving, setLeaving] = useState<CityId | null>(null);
  const last = getCity();

  useEffect(() => {
    const id = setTimeout(() => say([{ text: 'Para qual cidade a gente vai passear?' }]), 600);
    return () => clearTimeout(id);
  }, []);

  const pick = (id: CityId) => {
    if (leaving) return;
    sfx('ok');
    setCity(id);
    setLeaving(id);
    setTimeout(() => navigate(`/mapa/${id}`), 650);
  };

  return (
    <div className="choice-screen">
      {/* Ao fundo, a cidade sorteada no início deste jogo, desfocada. */}
      <MenuBackdrop paused={!!leaving} />
      <header className="choice-top">
        <button className="city-sound" aria-label="Voltar" title="Voltar" onClick={() => (sfx('pop'), navigate('/personagem'))}>
          ‹
        </button>
        <Logo />
        <span className="choice-spacer" />
      </header>
      <main className="choice-main">
      <h1 className="choice-title">
        <GuideSprite size={56} flying />
        <span>Para qual cidade vamos?</span>
      </h1>
      <div className="choice-cards">
        {CITY_ORDER.map((id, i) => {
          const c = CITIES[id];
          const places = PLACES_BY_CITY[id];
          const spots = places.filter((p) => !p.master && !p.soon).length;
          const masters = places.filter((p) => p.master).length;
          return (
            <button key={id} className={`choice-card ${leaving === id ? 'chosen' : ''} ${leaving && leaving !== id ? 'gone' : ''}`} style={{ '--city-c': c.color, animationDelay: `${0.1 + i * 0.12}s` } as CSSProperties} onClick={() => pick(id)} autoFocus={id === last}>
              <Postcard id={id} time={time} />
              <span className="choice-name">{c.name}</span>
              <span className="choice-slogan">{c.slogan}</span>
              <span className="choice-meta">
                📍 {spots} lugares · 🏡 {masters} Mestres
              </span>
              <span className="choice-go">{id === last ? 'Continuar ▶' : 'Explorar ▶'}</span>
            </button>
          );
        })}
      </div>
      </main>
    </div>
  );
}
