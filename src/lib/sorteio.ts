/**
 * As casinhas dos Mestres do Saber aparecem em lugares sorteados do mapa (e não mais todas
 * enfileiradas embaixo). O sorteio fica guardado durante a visita (sessionStorage), para a casa
 * não mudar de lugar quando a criança entra num ponto e volta ao mapa; numa nova visita ao jogo,
 * tudo é sorteado de novo.
 *
 * Um lugar sorteado só vale se: a casa inteira cabe dentro do mapa, não cai na água (rio, córrego
 * ou represa), não fica em cima da estrada, da praça ou de onde a criança aparece, e não encosta em
 * nenhum outro prédio. Se nenhum lugar servir, a casa fica onde estava.
 */
import type { CityId } from './cidades';
import { seeded } from './pixel';
import { CITY_H, CITY_W, RIVER_HALF, type CityGeo, type Place } from './world';

/** Meia largura e altura (da porta para cima) de cada tipo de prédio no mapa, com folga. */
function footprint(p: Place): { hw: number; h: number } {
  switch (p.kind) {
    case 'mestre':
      return { hw: 22, h: 50 };
    case 'church':
      return { hw: 40, h: 74 };
    case 'catedral':
      return { hw: 32, h: 82 };
    case 'torre-cruz':
      return { hw: 18, h: 70 };
    case 'hotel':
      return { hw: 46, h: 66 };
    case 'museum':
    case 'station':
      return { hw: 40, h: 56 };
    case 'portico':
      return { hw: 36, h: 66 };
    case 'bridge':
      return { hw: 26, h: 30 };
    default:
      return { hw: 32, h: 56 };
  }
}

const overlaps = (a: Place, b: Place) => {
  const fa = footprint(a);
  const fb = footprint(b);
  return Math.abs(a.x - b.x) < fa.hw + fb.hw + 4 && a.y - fa.h < b.y + 14 && b.y - fb.h < a.y + 14;
};

function fits(p: Place, geo: CityGeo, others: Place[]) {
  const { hw, h } = footprint(p);
  const { x, y } = p;
  if (x - hw < 8 || x + hw > CITY_W - 8 || y - h < 52 || y > CITY_H - 10) return false;
  // Nada de casa na água: confere a coluna da casa inteira contra o curso d'água e a represa.
  for (let yy = y - h; yy <= y + 10; yy += 4) {
    if (yy >= geo.riverTop && Math.abs(x - geo.riverX(yy)) < hw + RIVER_HALF + 6) return false;
    const L = geo.lake;
    if (L && ((x - L.cx) / (L.rx + hw)) ** 2 + ((yy - L.cy) / (L.ry + 8)) ** 2 < 1) return false;
  }
  // Nem em cima da estrada: a casa fica toda acima ou toda abaixo dela.
  for (let xx = x - hw; xx <= x + hw; xx += 4) {
    const top = geo.road(xx);
    const above = y + 8 < top;
    const below = y - h > top + geo.roadH + 4;
    if (!above && !below) return false;
  }
  // Longe da praça e de onde a criança aparece.
  if (Math.abs(x - geo.plaza.x) < hw + 40 && Math.abs(y - geo.plaza.y) < 40) return false;
  if (Math.abs(x - geo.spawn.x) < hw + 14 && y - h < geo.spawn.y + 10 && y + 14 > geo.spawn.y - 20) return false;
  return !others.some((o) => overlaps(p, o));
}

/** Os lugares da cidade com as casas dos Mestres em posições sorteadas (mesma semente, mesmo mapa). */
export function scatterMasters(places: Place[], geo: CityGeo, seed: number): Place[] {
  const rand = seeded(seed);
  const fixed = places.filter((p) => p.kind !== 'mestre');
  const masters = places.filter((p) => p.kind === 'mestre');
  const shuffled = <T,>(items: T[]) => {
    const out = [...items];
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const attempt = (): Place[] | null => {
    const placed: Place[] = [];
    for (const m of shuffled(masters)) {
      let spot: Place | null = null;
      for (let tries = 0; tries < 400 && !spot; tries++) {
        const c = { ...m, x: Math.round(30 + rand() * (CITY_W - 60)), y: Math.round(100 + rand() * (CITY_H - 106)) };
        if (fits(c, geo, [...fixed, ...placed])) spot = c;
      }
      if (!spot) return null;
      placed.push(spot);
    }
    return placed;
  };
  // Sorteia tudo de novo até todas as casas caberem; numa cidade sem espaço, os Mestres trocam de casinha entre si.
  let placed: Place[] | null = null;
  for (let round = 0; round < 40 && !placed; round++) placed = attempt();
  if (!placed) {
    const homes = shuffled(masters.map((m) => ({ x: m.x, y: m.y })));
    placed = masters.map((m, i) => ({ ...m, ...homes[i] }));
  }
  const byId = new Map(placed.map((p) => [p.id, p]));
  return places.map((p) => byId.get(p.id) ?? p);
}

/** Semente do sorteio desta visita ao jogo, para cada cidade. */
export function scatterSeed(city: CityId): number {
  const key = `cidade:sorteio:${city}`;
  try {
    const saved = Number(sessionStorage.getItem(key));
    if (saved) return saved;
    const seed = 1 + Math.floor(Math.random() * 1e9);
    sessionStorage.setItem(key, String(seed));
    return seed;
  } catch {
    return 1 + Math.floor(Math.random() * 1e9);
  }
}
