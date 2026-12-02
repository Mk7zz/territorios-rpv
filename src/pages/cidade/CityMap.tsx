import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { Avatar } from '../../components/Avatar';
import { CityWorld } from '../../components/CityWorld';
import { useDayTime } from '../../components/Scene';
import { getPoints, PLACES_BY_CITY, sfx } from '../../lib/cidade';
import { CITIES, isCityId, setCity, type CityId } from '../../lib/cidades';
import { getHero } from '../../lib/personagem';
import { scatterMasters, scatterSeed } from '../../lib/sorteio';
import { geoFor, type Place } from '../../lib/world';
import { FullscreenToggle, Logo, ScoreBadge, SoundToggle, useCityTitle } from './CityHud';

/** O mapa de uma cidade (Cataguases, Leopoldina ou Itamarati de Minas), em tela cheia. */
export function CityMap() {
  const { cidade } = useParams();
  if (!isCityId(cidade)) return <Navigate to="/cidades" replace />;
  return <CityMapView key={cidade} id={cidade} />;
}

function CityMapView({ id }: { id: CityId }) {
  const city = CITIES[id];
  useCityTitle(city.name);
  const navigate = useNavigate();
  const time = useDayTime();
  const [entering, setEntering] = useState<{ x: number; y: number } | null>(null);
  const [leaving, setLeaving] = useState(false);
  const timer = useRef(0);
  const hero = useMemo(getHero, []);
  // As casinhas dos Mestres do Saber ficam em lugares sorteados (o mesmo sorteio durante a visita).
  const places = useMemo(() => scatterMasters(PLACES_BY_CITY[id], geoFor(id), scatterSeed(id)), [id]);

  useEffect(() => setCity(id), [id]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const go = (to: string) => {
    sfx('pop');
    setLeaving(true);
    navigate(to);
  };

  const arrive = useCallback(
    (p: Place, screen: { x: number; y: number }) => {
      if (entering) return;
      sfx('pop');
      setEntering(screen);
      timer.current = window.setTimeout(() => {
        setLeaving(true);
        navigate(p.to);
      }, 900);
    },
    [entering, navigate],
  );

  return (
    <div className={`city-screen city-${id}`}>
      <div className={`city-stage ${entering ? 'entering' : ''}`} style={entering ? { transformOrigin: `${entering.x}px ${entering.y}px` } : undefined}>
        <CityWorld places={places} city={city} time={time} onArrive={arrive} introLines={city.intro} introKey={`cidade:intro:v4:${id}`} hero={hero?.look} paused={leaving}>
          <div className="city-top">
            <div className="city-top-right">
              <button className="city-sound" aria-label="Voltar para o início" title="Início" onClick={() => go('/')}>
                🏠
              </button>
              <button className="city-sound city-switch" aria-label="Trocar de cidade" title="Trocar de cidade" onClick={() => go('/cidades')}>
                🗺️
              </button>
              {hero && (
                <button className="city-sound city-hero" aria-label="Trocar o personagem" title="Trocar o personagem" onClick={() => go('/personagem')}>
                  <Avatar config={hero.look} size={38} />
                </button>
              )}
            </div>
            <Logo />
            <div className="city-top-right">
              <ScoreBadge points={getPoints()} />
              <SoundToggle />
              <FullscreenToggle />
            </div>
          </div>
        </CityWorld>
      </div>
      {entering && <div className="city-flash" aria-hidden />}
    </div>
  );
}
