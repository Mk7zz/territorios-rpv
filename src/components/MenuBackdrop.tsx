import { useState } from 'react';
import { PLACES_BY_CITY } from '../lib/cidade';
import { CITIES, CITY_ORDER, isCityId, type CityId } from '../lib/cidades';
import { CityWorld } from './CityWorld';
import { useDayTime } from './Scene';

/*
 * Fundo das telas de escolha (início, personagem e cidade): uma das três cidades, viva e bem
 * desfocada, para não contar o jogo antes da hora. A cada jogo novo (quando a tela de início abre)
 * sorteia outra cidade; o personagem e a escolha da cidade continuam com a mesma do início.
 */

const KEY = 'fundo:cidade';

function read(): CityId | null {
  try {
    const v = sessionStorage.getItem(KEY);
    return v && isCityId(v) ? v : null;
  } catch {
    return null;
  }
}

function save(id: CityId) {
  try {
    sessionStorage.setItem(KEY, id);
  } catch {
    /* sem armazenamento: só não lembra */
  }
}

/** Sorteia uma cidade diferente da última (chamado ao abrir a tela de início). */
export function shuffleMenuCity(): CityId {
  const last = read();
  const options = CITY_ORDER.filter((c) => c !== last);
  const id = options[Math.floor(Math.random() * options.length)];
  save(id);
  return id;
}

/** A cidade do fundo deste jogo (sorteia se ainda não tiver). */
export function menuCity(): CityId {
  return read() ?? shuffleMenuCity();
}

export function MenuBackdrop({ city, paused }: { city?: CityId; paused?: boolean }) {
  const [id] = useState(() => city ?? menuCity());
  const time = useDayTime();
  return (
    <>
      <CityWorld places={PLACES_BY_CITY[id]} city={CITIES[id]} time={time} demo paused={paused} />
      <div className="menu-shade" aria-hidden />
    </>
  );
}
