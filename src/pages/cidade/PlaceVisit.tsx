import { useEffect, useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router';
import { PixelIcon } from '../../components/PixelIcon';
import { GuideSprite, useDayTime } from '../../components/Scene';
import { addPoints, CITY_INFO, cityOfPlace, getPoints, markSeen, nextQuestion, say, sfx, shuffle, stopVoice, type CityPlace, type Option } from '../../lib/cidade';
import { placeClips, POMBA, POMBA_CLIPS } from '../../lib/vozes';
import { ScoreBadge, SoundToggle, useCityTitle } from './CityHud';
import { ChacaraScene } from './ChacaraScene';
import { CulturalScene } from './CulturalScene';
import { EducandarioScene } from './EducandarioScene';
import { EstacaoScene } from './EstacaoScene';
import { MuseuScene } from './MuseuScene';
import { NanzitaScene } from './NanzitaScene';
import { PlaceScene } from './PlaceScene';
import { PonteScene } from './PonteScene';
import { SicrediScene } from './SicrediScene';
import { CachoeiraScene, PierScene, PorticoScene, RuaCobertaScene, UsinaScene } from './ItamaratiScenes';
import { CasaMemoriaScene, CatedralScene, CentroCulturalScene, CruzQueimadaScene, PracaFelixScene, PrincesaScene, RuaPedrasScene } from './LeopoldinaScenes';

/** Cena de cada ponto focal (a Praça Santa Rita é a cena padrão). */
const SCENES: Record<string, typeof PlaceScene> = {
  ponte: PonteScene,
  museu: MuseuScene,
  estacao: EstacaoScene,
  chacara: ChacaraScene,
  cultural: CulturalScene,
  nanzita: NanzitaScene,
  educandario: EducandarioScene,
  sicredi: SicrediScene,
  // Leopoldina
  catedral: CatedralScene,
  'casa-memoria': CasaMemoriaScene,
  'princesa-leopoldina': PrincesaScene,
  'centro-cultural-mauro': CentroCulturalScene,
  'praca-felix-martins': PracaFelixScene,
  'rua-das-pedras': RuaPedrasScene,
  'cruz-queimada': CruzQueimadaScene,
  // Itamarati de Minas
  'usina-mauricio': UsinaScene,
  'cachoeira-poeira': CachoeiraScene,
  'pier-represa': PierScene,
  'portico-ze-felix': PorticoScene,
  'rua-coberta': RuaCobertaScene,
};

const CONFETTI = ['#f2b705', '#12a3a0', '#d64545', '#8cc63f', '#2f5fb3', '#ec6a8c'];

export function Confetti() {
  const bits = useMemo(
    () => Array.from({ length: 40 }, (_, i) => ({ left: Math.random() * 100, delay: Math.random() * 0.8, dur: 1.6 + Math.random() * 1.4, c: CONFETTI[i % CONFETTI.length] })),
    [],
  );
  return (
    <div className="confetti" aria-hidden>
      {bits.map((b, i) => (
        <span key={i} style={{ left: `${b.left}%`, background: b.c, animationDelay: `${b.delay}s`, animationDuration: `${b.dur}s` }} />
      ))}
    </div>
  );
}

type Choice = Option & { right: boolean };

export function PlaceVisit() {
  const { id = '' } = useParams();
  const place = CITY_INFO[id];
  if (!place) return <Navigate to="/mapa" replace />;
  return <Visit key={id} place={place} />;
}

function Visit({ place }: { place: CityPlace }) {
  useCityTitle(place.title);
  const back = `/mapa/${cityOfPlace(place.id)}`;
  const Scene = SCENES[place.id] ?? PlaceScene;
  const time = useDayTime();
  const [firstQuestion] = useState(() => nextQuestion(place.id));
  const [question, setQuestion] = useState(firstQuestion);
  const choices = useMemo<Choice[]>(() => (question ? shuffle(question.options.map((o, i) => ({ ...o, right: i === 0 }))) : []), [question]);
  /** Opção errada que a criança marcou: a pergunta acaba e a resposta certa aparece. */
  const [wrong, setWrong] = useState<string | null>(null);
  const [popup, setPopup] = useState<'oops' | 'win' | null>(null);
  const [earned, setEarned] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [points, setPoints] = useState(getPoints);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (question) markSeen(place.id, question.id);
  }, [place.id, question]);

  useEffect(() => {
    const t = setTimeout(() => {
      setReady(true);
      if (firstQuestion) say([placeClips(place.id, firstQuestion).ask], POMBA);
    }, 1200);
    return () => {
      clearTimeout(t);
      stopVoice();
    };
  }, [place.id, firstQuestion]);

  if (!question) return <Navigate to={back} replace />;
  const clips = placeClips(place.id, question);

  const pick = (c: Choice) => {
    if (popup || wrong) return;
    if (c.right) {
      const n = 10;
      const reaction = POMBA_CLIPS.right;
      setEarned(n);
      setPoints(addPoints(n));
      setFeedback(reaction.text);
      setPopup('win');
      sfx('ok');
      say([reaction, clips.fact], POMBA);
    } else {
      // Errou: a fala de erro (de um Mestre) e logo depois a resposta certa, sem tentar de novo.
      setWrong(c.text);
      setPopup('oops');
      sfx('oops');
      say([POMBA_CLIPS.wrong, clips.fact], POMBA);
    }
  };

  const another = () => {
    sfx('pop');
    const next = nextQuestion(place.id, question.id);
    setQuestion(next);
    setWrong(null);
    setPopup(null);
    if (next) say([placeClips(place.id, next).ask], POMBA);
    else stopVoice();
  };

  const listenToFact = (
    <button className="quiz-listen" onClick={() => say([clips.fact], POMBA)} aria-label="Ouvir a resposta" title="Ouvir a resposta">
      🔊
    </button>
  );

  return (
    <div className={`visit time-${time}`}>
      <div className="visit-scene">
        <Scene place={place} time={time} onPoints={setPoints} />
      </div>

      <header className="visit-top">
        <Link to={back} className="visit-back" onClick={() => sfx('pop')}>
          ‹ Mapa
        </Link>
        <h1 className="visit-title">
          <PixelIcon name={place.icon} size={22} /> {place.title}
        </h1>
        <div className="visit-hud">
          <ScoreBadge points={points} />
          <SoundToggle />
        </div>
      </header>

      {ready && (
        <section className="quiz" aria-live="polite">
          <div className="quiz-head">
            <span className="quiz-portrait">
              <GuideSprite size={44} />
            </span>
            <p className="quiz-q">{clips.ask.text}</p>
            <button className="quiz-listen" onClick={() => say([clips.ask], POMBA)} aria-label="Ouvir a pergunta" title="Ouvir a pergunta">
              🔊
            </button>
          </div>
          <div className="quiz-options">
            {choices.map((c, i) => {
              const off = wrong === c.text;
              const shown = !!wrong && c.right;
              return (
                <button key={c.text} className={`quiz-opt ${off ? 'off' : ''} ${shown ? 'right' : ''}`} style={{ animationDelay: `${0.1 + i * 0.12}s` }} onClick={() => pick(c)} disabled={!!wrong}>
                  <span className="quiz-emoji" aria-hidden>
                    {off ? '❌' : shown ? '✅' : c.emoji}
                  </span>
                  <span>{c.text}</span>
                </button>
              );
            })}
          </div>
          {wrong && !popup && (
            <button className="kid-btn quiz-next" onClick={another}>
              Outra pergunta ▶
            </button>
          )}
        </section>
      )}

      {popup === 'oops' && (
        <div className="kid-modal-backdrop">
          <div className="kid-modal oops" role="alertdialog" aria-label="Quase! Veja a resposta certa">
            <GuideSprite className="kid-modal-dove" size={80} flying />
            <h2>Quase! 💪</h2>
            <div className="win-fact">
              <div>
                <strong>A resposta certa é:</strong>
                <p>{clips.fact.text}</p>
              </div>
              {listenToFact}
            </div>
            <div className="kid-modal-actions">
              <button className="kid-btn" onClick={another} autoFocus>
                Outra pergunta ▶
              </button>
              <button className="kid-btn secondary" onClick={() => (stopVoice(), sfx('pop'), setPopup(null))}>
                Ver no quadro
              </button>
            </div>
          </div>
        </div>
      )}

      {popup === 'win' && (
        <div className="kid-modal-backdrop">
          <Confetti />
          <div className="kid-modal win" role="alertdialog" aria-label="Parabéns, você acertou">
            <div className="win-stars" aria-hidden>
              <PixelIcon name="star" size={34} />
              <PixelIcon name="star" size={52} />
              <PixelIcon name="star" size={34} />
            </div>
            <h2>{feedback}</h2>
            <p className="win-earned">
              +{earned} <PixelIcon name="star" size={26} />
            </p>
            <p className="win-total">Você já tem {points} estrelas!</p>
            <div className="win-fact">
              <div>
                <strong>Você sabia?</strong>
                <p>{clips.fact.text}</p>
              </div>
              {listenToFact}
            </div>
            <div className="kid-modal-actions">
              <button className="kid-btn" onClick={another} autoFocus>
                Outra pergunta ▶
              </button>
              <Link className="kid-btn secondary" to={back} onClick={() => sfx('pop')}>
                🗺️ Voltar ao mapa
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
