import { Navigate, Route, Routes } from 'react-router';
import { getCity } from './lib/cidades';
import { CityChoice } from './pages/cidade/CityChoice';
import { CityMap } from './pages/cidade/CityMap';
import { HeroCreator } from './pages/cidade/HeroCreator';
import { MestreVisit } from './pages/cidade/MestreVisit';
import { PlaceVisit } from './pages/cidade/PlaceVisit';
import { StartScreen } from './pages/cidade/StartScreen';

/** Territórios para crianças: escolha da cidade, mapa, pontos turísticos e Mestres do Saber. */
export function App() {
  return (
    <Routes>
      <Route index element={<StartScreen />} />
      <Route path="personagem" element={<HeroCreator />} />
      <Route path="cidades" element={<CityChoice />} />
      <Route path="mapa" element={<MapRedirect />} />
      <Route path="mapa/:cidade" element={<CityMap />} />
      <Route path="lugar/:id" element={<PlaceVisit />} />
      <Route path="mestre/:id" element={<MestreVisit />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

/** /mapa leva ao mapa da última cidade escolhida. */
function MapRedirect() {
  return <Navigate to={`/mapa/${getCity()}`} replace />;
}
