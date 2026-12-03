import { useEffect, useState, type CSSProperties } from 'react';
import { useNavigate } from 'react-router';
import { MenuBackdrop } from '../../components/MenuBackdrop';
import { RpvPixelLogo } from '../../components/RpvLogo';
import { GuideSprite, useDayTime } from '../../components/Scene';
import { PLACES_BY_CITY, say, sfx } from '../../lib/cidade';
import { CITIES, CITY_ORDER, getCity, setCity, type CityId } from '../../lib/cidades';
import { CityPostcard } from './postcards/CityPostcard';
import { useCityTitle } from './CityHud';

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
      <RpvPixelLogo className="menu-corner-logo" />
      <header className="choice-top">
        <button className="city-sound" aria-label="Voltar" title="Voltar" onClick={() => (sfx('pop'), navigate('/personagem'))}>
          ‹
        </button>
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
              <CityPostcard id={id} time={time} />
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
