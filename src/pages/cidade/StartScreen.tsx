import { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router';
import { CityWorld } from '../../components/CityWorld';
import { useDayTime } from '../../components/Scene';
import { CITY_PLACES, sfx } from '../../lib/cidade';
import { APP_NAME, enterFullscreenOnTouch, TAGLINE, useCityTitle } from './CityHud';

const CITIES = [
  ['cataguases', 'Cataguases'],
  ['leopoldina', 'Leopoldina'],
  ['itamarati', 'Itamarati'],
] as const;
const CITY_KEY = 'cidade:selecionada';

function savedCity() {
  try {
    return localStorage.getItem(CITY_KEY);
  } catch {
    return null;
  }
}

export function StartScreen() {
  useCityTitle();
  const navigate = useNavigate();
  const time = useDayTime();
  const [leaving, setLeaving] = useState(false);
  const [city, setCity] = useState(savedCity);

  const play = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!city) return;
    try {
      localStorage.setItem(CITY_KEY, city);
    } catch {
      // O jogo também funciona sem armazenamento local.
    }
    enterFullscreenOnTouch();
    setLeaving(true);
    navigate('/personagem');
    setTimeout(() => sfx('ok'), 0);
  };

  return (
    <div className="start-screen">
      <CityWorld places={CITY_PLACES} time={time} demo paused={leaving} />
      <div className="start-shade" aria-hidden />
      <main className="start-center">
        <p className="title-welcome">Sejam bem-vindos ao</p>
        <h1 className="title-logo start-title" aria-label={APP_NAME}>
          {/* Palavra por palavra: em telas estreitas o título quebra entre elas, nunca no meio. */}
          {APP_NAME.split(' ').map((word, w, words) => {
            const start = words.slice(0, w).join(' ').length + (w ? 1 : 0);
            return (
              <span key={w} className="start-word">
                {word.split('').map((ch, i) => (
                  <span key={i} style={{ animationDelay: `${(start + i) * 0.06}s` }}>
                    {ch}
                  </span>
                ))}
              </span>
            );
          })}
        </h1>
        <p className="start-tagline">{TAGLINE}</p>
        <form className="start-form" onSubmit={play}>
          <fieldset className="start-cities">
            <legend>Escolha sua cidade</legend>
            <div className="start-city-options">
              {CITIES.map(([id, name]) => (
                <label key={id}>
                  <input
                    type="radio"
                    name="city"
                    value={id}
                    checked={city === id}
                    onChange={() => setCity(id)}
                    required
                  />
                  {name}
                </label>
              ))}
            </div>
          </fieldset>
          <button className="start-play" type="submit">Começar</button>
        </form>
      </main>
    </div>
  );
}
