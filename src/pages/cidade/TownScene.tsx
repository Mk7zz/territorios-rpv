import { memo, useMemo, useRef, useState, type MouseEvent, type ReactNode } from 'react';
import { randomLook } from '../../components/CityWorld';
import { Pixels, type DayTime } from '../../components/Scene';
import { Character } from '../../components/World';
import { sfx, type CityPlace, type Sfx } from '../../lib/cidade';
import { seeded } from '../../lib/pixel';
import type { AvatarConfig } from '../../lib/types';
import {
  BigTree,
  carRuns,
  Clouds,
  Critters,
  DEPTH,
  FarHills,
  FULL,
  GROUND_END,
  Haze,
  initAmbient,
  makeBackdrop,
  makeSpawner,
  NearHills,
  ParticleLayer,
  pick,
  rnd,
  SceneBox,
  SceneHud,
  SkyLayer,
  stepAmbient,
  stepParticles,
  TimeTint,
  TownLights,
  uid,
  useBubbles,
  useCamera,
  useDiscoveries,
  useLoop,
  W,
  type Area,
  type Discovery,
  type Particle,
} from './sceneKit';

/*
 * Motor das cenas dos pontos focais de Leopoldina e Itamarati, no mesmo jeito das de Cataguases:
 * câmera 2.5D (arrastar, olhar com o mouse), céu da hora certa, serras com os bairros, nuvens,
 * borboletas e vagalumes, moradores passeando, partículas, a pomba das dicas e o painel de
 * descobertas. Cada lugar descreve só o próprio desenho (`Art`, com as reações aos toques) e as
 * coisas tocáveis (`props`): onde ficam, o que dizem, o som e o efeito.
 */

export type Fx = 'sparks' | 'notes' | 'leaves' | 'splash' | 'bolts' | 'petals' | 'confetti' | 'smoke' | 'twinkle' | 'fish';

export interface Prop extends Discovery {
  /** Área de toque (pixels do desenho). */
  hit: { x: number; y: number; w: number; h: number };
  lines: string[];
  sound: Sfx;
  /** Segundo som, logo depois (ex.: passarinho que canta duas vezes). */
  echo?: Sfx;
  fx?: Fx;
  /** Onde o efeito nasce (centro de cima da área, se não vier). */
  at?: { x: number; y: number };
  colors?: string[];
  /** Tocar de novo antes disso não repete a reação (segundos). */
  cool?: number;
}

export interface ArtProps {
  t: number;
  time: DayTime;
  night: boolean;
  /** Há quanto tempo cada coisa foi tocada (segundos; Infinity se nunca). */
  since: (key: string) => number;
}

export interface TownSceneDef {
  /** Linha do chão (onde ficam os pés de quem passeia). */
  ground: number;
  focus: number;
  seed: number;
  floor: 'grass' | 'cobble' | 'plaza' | 'dirt' | 'deck';
  /** Prédios brancos nas serras do fundo (mais cidade) ou nenhum (mais roça). */
  blocks?: number;
  Art: (p: ArtProps) => ReactNode;
  /** Desenhado na frente de quem passeia (corrimãos, plantas bem perto). */
  Front?: (p: ArtProps) => ReactNode;
  props: Prop[];
  trees?: { x: number; s: number }[];
  walkers?: number;
  /** Faixa onde os moradores andam (y de cima e de baixo). */
  lane?: [number, number];
  linesDay: string[];
  linesNight: string[];
  firstTip: string;
  dragText: string;
  /** Toque fora das coisas: água (ondinhas) ou chão (marquinha). */
  water?: (x: number, y: number) => boolean;
  /** Rua na frente (como nas cenas de Cataguases): carros que buzinam ao toque e quem passa de bicicleta. */
  traffic?: { cars?: boolean; bikes?: boolean };
}

interface Vehicle {
  id: number;
  x: number;
  dir: 1 | -1;
  speed: number;
  kind: 'car' | 'bike';
  runs: (typeof carRuns)[number];
  rider: AvatarConfig;
  say: string | null;
  sayUntil: number;
}

const RIDE: Discovery = { key: 'rua', emoji: '🚗', label: 'Quem passa na rua', tip: 'Toque num carro ou numa bicicleta que passar! 🚗' };

interface Walker {
  id: number;
  x: number;
  y: number;
  tx: number;
  speed: number;
  walk: number;
  wait: number;
  config: AvatarConfig;
  say: string | null;
  sayUntil: number;
}

const PEOPLE: Discovery = { key: 'gente', emoji: '👋', label: 'Quem passeia por aqui', tip: 'Dê um oi pra quem está passeando! 👋' };

/** Bicicleta com quem pedala em cima (as rodas giram). */
function Bike({ x, y, dir, rider, spin }: { x: number; y: number; dir: 1 | -1; rider: AvatarConfig; spin: number }) {
  const INK = '#1b2b33';
  const wheel = (cx: number) => (
    <g key={cx} fill={INK}>
      <rect x={cx - 2} y={y - 5} width={4} height={1} />
      <rect x={cx - 3} y={y - 4} width={1} height={3} />
      <rect x={cx + 2} y={y - 4} width={1} height={3} />
      <rect x={cx - 2} y={y - 1} width={4} height={1} />
      {spin ? <rect x={cx - 0.5} y={y - 4} width={1} height={3} fill="#8a8f88" /> : <rect x={cx - 2} y={y - 3} width={4} height={1} fill="#8a8f88" />}
    </g>
  );
  return (
    <g>
      <ellipse cx={x} cy={y} rx={9} ry={1.3} fill="#000" opacity={0.16} />
      <g transform={`translate(${x} 0) scale(${dir} 1) translate(${-x} 0)`}>
        {wheel(x - 5)}
        {wheel(x + 5)}
        <rect x={x - 5} y={y - 4} width={10} height={1} fill="#d64545" />
        <rect x={x - 1} y={y - 7} width={1} height={4} fill="#d64545" />
        <rect x={x + 4} y={y - 8} width={1} height={4} fill={INK} />
        <rect x={x + 3} y={y - 8} width={3} height={1} fill={INK} />
      </g>
      <Character x={x} y={y - 4} config={rider} frame={spin ? 1 : 2} />
    </g>
  );
}

/** Chão de cada lugar, até embaixo do quadro de perguntas. */
const Floor = memo(function Floor({ kind, ground, night, seed }: { kind: TownSceneDef['floor']; ground: number; night: boolean; seed: number }) {
  const bits = useMemo(() => {
    const rand = seeded(seed);
    return Array.from({ length: kind === 'cobble' ? 520 : 200 }, () => ({ x: FULL.x + 260 + rand() * (W + 400), y: ground + 1 + rand() * (GROUND_END - ground), r: rand() }));
  }, [kind, ground, seed]);
  const base = { grass: night ? '#2c5a32' : '#7dbb45', cobble: night ? '#5d5a52' : '#a39b88', plaza: night ? '#6a665c' : '#d9d2bf', dirt: night ? '#5a4632' : '#c9a66b', deck: night ? '#5a3a22' : '#a0703e' }[kind];
  return (
    <g>
      <rect x={FULL.x} y={ground} width={FULL.w} height={GROUND_END - ground} fill={base} />
      <rect x={FULL.x} y={ground} width={FULL.w} height={1} fill="#000" opacity={0.12} />
      {kind === 'deck' &&
        Array.from({ length: 12 }, (_, i) => <rect key={i} x={FULL.x} y={ground + 3 + i * 4} width={FULL.w} height={0.6} fill="#7a4a25" opacity={night ? 0.6 : 1} />)}
      {bits.map((b, i) => {
        if (kind === 'cobble') return <rect key={i} x={b.x} y={b.y} width={2.6} height={1.6} fill={b.r > 0.66 ? '#c9c2ae' : b.r > 0.33 ? '#8f887a' : '#b4ac96'} opacity={night ? 0.6 : 1} />;
        if (kind === 'plaza') return <rect key={i} x={b.x} y={b.y} width={1.4} height={1} fill={b.r > 0.5 ? '#f1ece0' : '#b9b29c'} opacity={night ? 0.6 : 1} />;
        if (kind === 'dirt') return <rect key={i} x={b.x} y={b.y} width={b.r > 0.8 ? 2 : 1} height={1} fill={b.r > 0.5 ? '#b08a52' : '#ddc08a'} opacity={night ? 0.6 : 1} />;
        if (kind === 'deck') return null;
        return <rect key={i} x={b.x} y={b.y} width={2} height={1} fill={night ? '#22482a' : b.r > 0.5 ? '#5f9c3a' : '#8cc63f'} />;
      })}
    </g>
  );
});

/** Cria o componente da cena de um ponto focal a partir da descrição dele. */
export function makeTownScene(def: TownSceneDef) {
  const discoveries: Discovery[] = [...def.props, ...((def.walkers ?? 3) > 0 ? [PEOPLE] : []), ...(def.traffic ? [RIDE] : [])];
  const lane = def.lane ?? [def.ground + 4, def.ground + 9];
  /** A rua fica na frente de quem passeia a pé. */
  const roadY = Math.max(lane[1], def.ground + 9) + 13;
  const kinds: Vehicle['kind'][] = [...(def.traffic?.cars ? (['car', 'car'] as const) : []), ...(def.traffic?.bikes ? (['bike'] as const) : [])];
  const newVehicle = (): Vehicle => {
    const dir = pick([1, -1] as const);
    const kind = pick(kinds);
    return { id: uid(), x: dir > 0 ? -150 : W + 150, dir, speed: kind === 'car' ? rnd(26, 36) : rnd(16, 22), kind, runs: pick(carRuns), rider: randomLook(), say: null, sayUntil: 0 };
  };
  const area: Area = { x0: -20, x1: W + 20, y0: def.ground - 50, y1: def.ground + 18 };
  const newWalker = (x?: number): Walker => ({ id: uid(), x: x ?? pick([-60, W + 60]), y: Math.round(rnd(lane[0], lane[1])), tx: rnd(20, W - 20), speed: rnd(8, 12), walk: 0, wait: x === undefined ? rnd(0, 4) : rnd(0, 2), config: randomLook(), say: null, sayUntil: 0 });

  return memo(function TownScene({ place, time, onPoints }: { place: CityPlace; time: DayTime; onPoints?: (total: number) => void }) {
    const night = time === 'night';
    const bd = useMemo(() => makeBackdrop(def.ground + 1, def.seed, { blocks: def.blocks ?? 4 }), []);
    const cam = useCamera(def.focus);
    const walkers = useRef<Walker[]>(Array.from({ length: def.walkers ?? 3 }, (_, i) => newWalker(i < 2 ? rnd(30 + i * 150, 120 + i * 150) : undefined)));
    const ambient = useRef(initAmbient(area));
    const particles = useRef<Particle[]>([]);
    const spawn = useMemo(() => makeSpawner(particles), []);
    const tapped = useRef<Record<string, number>>({});
    const timers = useRef({ leaf: rnd(1, 3), mote: 0, car: rnd(1, 3) });
    const vehicles = useRef<Vehicle[]>([]);

    const clock = useLoop((dt, t) => {
      cam.step(dt);
      stepAmbient(ambient.current, dt, t, night, area);
      if (kinds.length) {
        const tm = timers.current;
        tm.car -= dt;
        if (tm.car <= 0 && vehicles.current.length < 2) {
          tm.car = rnd(4, 9);
          const v = newVehicle();
          if (!vehicles.current.some((o) => o.dir === v.dir)) vehicles.current.push(v);
        }
        for (const v of vehicles.current) v.x += v.dir * v.speed * dt;
        vehicles.current = vehicles.current.filter((v) => v.x > -170 && v.x < W + 170);
      }
      for (const w of walkers.current) {
        if (w.wait > 0) {
          w.wait -= dt;
          w.walk = 0;
          continue;
        }
        const dx = w.tx - w.x;
        if (Math.abs(dx) < 0.8) {
          if (w.x < -50 || w.x > W + 50) {
            Object.assign(w, newWalker());
            continue;
          }
          w.wait = rnd(1.2, 4.5);
          if (Math.random() < 0.3 && t > w.sayUntil) {
            w.say = pick(night ? def.linesNight : def.linesDay);
            w.sayUntil = t + 2.6;
          }
          w.tx = Math.random() < 0.25 ? pick([-60, W + 60]) : rnd(10, W - 10);
        } else {
          w.x += Math.sign(dx) * Math.min(Math.abs(dx), w.speed * dt);
          w.walk += dt;
        }
      }
      const tm = timers.current;
      tm.leaf -= dt;
      if (tm.leaf <= 0 && def.trees?.length) {
        tm.leaf = rnd(1.4, 3.6);
        const tr = pick(def.trees);
        spawn('leaf', tr.x + rnd(-10, 10), def.ground - tr.s * 10 + rnd(-4, 4), { vx: rnd(-3, 3), vy: rnd(4, 7), life: rnd(2.6, 4), c: pick(['#3aa655', '#8cc63f', '#c9d84a']), floor: rnd(def.ground + 2, def.ground + 16) });
      }
      tm.mote -= dt;
      if (!night && tm.mote <= 0) {
        tm.mote = rnd(0.25, 0.6);
        spawn('mote', rnd(-60, W + 60), rnd(20, def.ground + 20), { vx: rnd(-1.5, 1.5), vy: rnd(-1.2, -0.3), life: rnd(4, 7), c: time === 'dusk' ? '#ffd9a8' : '#fff6c8' });
      }
      particles.current = stepParticles(particles.current, dt, spawn);
    });

    const { say, live } = useBubbles(clock);
    const { found, fresh, discover, toast } = useDiscoveries(place.id, discoveries, clock, onPoints);
    const [shaking, setShaking] = useState<string | null>(null);

    const effect = (fx: Fx, x: number, y: number, colors?: string[]) => {
      const c = (d: string[]) => pick(colors ?? d);
      switch (fx) {
        case 'sparks':
          for (let i = 0; i < 10; i++) spawn('spark', x + rnd(-8, 8), y + rnd(-4, 4), { life: rnd(0.5, 0.9), vx: rnd(-7, 7), vy: rnd(-9, 2), c: c(['#ffffff', '#fff3b0', '#ffd76a']) });
          break;
        case 'notes':
          for (let i = 0; i < 4; i++) spawn('note', x + rnd(-4, 4), y, { vx: rnd(-6, 6), vy: rnd(-12, -7), life: rnd(1.4, 2.2), c: c(['#1d3f86', '#d64545', '#7b4fa0']), seed: rnd(0, 6) + i });
          break;
        case 'leaves':
          for (let i = 0; i < 8; i++) spawn('leaf', x + rnd(-12, 12), y + rnd(-4, 6), { vx: rnd(-5, 5), vy: rnd(6, 11), life: rnd(1.8, 3), c: c(['#3aa655', '#8cc63f', '#1f7a4d', '#c9d84a']), floor: rnd(def.ground + 2, def.ground + 14) });
          break;
        case 'petals':
          for (let i = 0; i < 10; i++) spawn('petal', x + rnd(-10, 10), y + rnd(-4, 4), { vx: rnd(-5, 5), vy: rnd(-6, 4), life: rnd(2, 3.2), c: c(['#ec6a8c', '#f2b705', '#b77fd8']), floor: rnd(def.ground + 2, def.ground + 14) });
          break;
        case 'confetti':
          for (let i = 0; i < 14; i++) spawn('petal', x + rnd(-6, 6), y, { vx: rnd(-12, 12), vy: rnd(-22, -10), life: rnd(1.6, 2.6), c: c(['#d64545', '#f2b705', '#3aa655', '#2f5fb3', '#ec6a8c']), floor: rnd(def.ground + 2, def.ground + 14) });
          break;
        case 'splash':
          spawn('ripple', x, y, { life: 1.1, c: '#d6f6fa' });
          for (let i = 0; i < 6; i++) spawn('drop', x, y, { vx: rnd(-10, 10), vy: rnd(-22, -10), life: 1.4, c: '#bfeaf2', floor: y });
          break;
        case 'fish':
          spawn('fish', x, y, { vx: pick([-1, 1]) * rnd(8, 12), vy: rnd(-30, -22), life: 3, c: c(['#f2a65a', '#cfd8dc']), floor: y });
          spawn('ripple', x, y, { life: 1, c: '#d6f6fa' });
          break;
        case 'bolts':
          for (let i = 0; i < 8; i++) spawn('bolt', x + rnd(-10, 10), y + rnd(-6, 6), { life: rnd(0.5, 0.9), vx: rnd(-6, 6), vy: rnd(-8, 0), c: c(['#ffe27a', '#ffffff']) });
          break;
        case 'smoke':
          for (let i = 0; i < 6; i++) spawn('puff', x + rnd(-3, 3), y, { vx: rnd(-2, 2), vy: rnd(-10, -5), life: rnd(1.4, 2.2), c: c(['#e9eef2', '#ffffff']) });
          break;
        case 'twinkle':
          for (let i = 0; i < 5; i++) spawn('twinkle', x + rnd(-10, 10), y + rnd(-6, 6), { life: rnd(0.6, 1.1), c: c(['#ffffff', '#fff3b0']) });
          break;
      }
    };

    const tapProp = (p: Prop) => {
      if (!cam.guard()) return;
      const t = clock.current;
      const last = tapped.current[p.key] ?? -Infinity;
      if (t - last < (p.cool ?? 0.6)) return;
      tapped.current[p.key] = t;
      sfx(p.sound);
      if (p.echo) setTimeout(() => sfx(p.echo!), 220);
      const at = p.at ?? { x: p.hit.x + p.hit.w / 2, y: p.hit.y };
      if (p.fx) effect(p.fx, at.x, at.y, p.colors);
      say(p.key, at.x, Math.min(at.y, p.hit.y) - 2, pick(p.lines), 2.8);
      discover(p.key);
    };

    const tapTree = (id: string, x: number, top: number) => {
      if (!cam.guard()) return;
      setShaking(id);
      setTimeout(() => setShaking(null), 650);
      sfx('rustle');
      effect('leaves', x, top);
      if (Math.random() < 0.5) {
        setTimeout(() => sfx('chirp'), 120);
        ambient.current.flocks.push({ id: uid(), x, y: top, vx: pick([-1, 1]) * rnd(28, 40), vy: -rnd(14, 22), birds: [{ dx: 0, dy: 0, ph: rnd(0, 6) }] });
      }
    };

    const tapWalker = (w: Walker) => {
      if (!cam.guard()) return;
      sfx('pop');
      w.say = pick(night ? def.linesNight : def.linesDay);
      w.sayUntil = clock.current + 2.8;
      w.wait = Math.max(w.wait, 2.4);
      discover('gente');
    };

    const tapVehicle = (v: Vehicle) => {
      if (!cam.guard()) return;
      sfx(v.kind === 'car' ? 'honk' : 'pop');
      v.say = v.kind === 'car' ? pick(['Bi-bi! 🚗', 'Fom-fom! 🚙', 'Passando devagarinho! 🚗']) : pick(['Trim, trim! 🚲', 'Olha eu de bicicleta! 🚲', 'Uhuuu! 🚲']);
      v.sayUntil = clock.current + 2;
      discover('rua');
    };

    const t = clock.current;
    const A = ambient.current;
    const view = cam.view(t);
    const since = (key: string) => t - (tapped.current[key] ?? -Infinity);
    const art: ArtProps = { t, time, night, since };

    const tapGround = (e: MouseEvent<SVGSVGElement>) => {
      if (!cam.guard()) return;
      const pt = cam.toWorld(e);
      if (!pt) return;
      if (def.water?.(pt.x, pt.y)) {
        sfx('splash');
        effect('splash', pt.x, pt.y);
      } else if (pt.y > def.ground) spawn('marker', pt.x, pt.y, { life: 0.6, c: '#ffffff' });
    };

    const people = [...walkers.current].sort((a, b) => a.y - b.y);
    const bubbles = [
      ...live(t),
      ...walkers.current.filter((w) => w.say && w.sayUntil > t).map((w) => ({ key: `w${w.id}`, x: w.x, y: w.y - 18, text: w.say! })),
      ...vehicles.current.filter((v) => v.say && v.sayUntil > t).map((v) => ({ key: `v${v.id}`, x: v.x, y: roadY - (v.kind === 'car' ? 14 : 22), text: v.say! })),
    ];

    return (
      <SceneBox cam={cam}>
        <svg ref={cam.svg} className="visit-art" viewBox={`${view.fx.toFixed(2)} ${view.fy.toFixed(2)} ${view.vw.toFixed(2)} ${view.vh.toFixed(2)}`} preserveAspectRatio="xMidYMax slice" shapeRendering="crispEdges" onClick={tapGround}>
          <defs>
            <radialGradient id="ts-glow">
              <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.9" />
              <stop offset="1" stopColor="#ffe9a8" stopOpacity="0" />
            </radialGradient>
          </defs>
          <g transform={view.layer(DEPTH.sky)}>
            <SkyLayer time={time} bd={bd} />
          </g>
          <g transform={view.layer(DEPTH.clouds)}>
            <Clouds A={A} t={t} time={time} />
          </g>
          <g transform={view.layer(DEPTH.far)}>
            <FarHills time={time} bd={bd} />
          </g>
          <Haze time={time} ground={bd.ground} />
          <g transform={view.layer(DEPTH.near)}>
            <NearHills time={time} bd={bd} />
          </g>
          <Floor kind={def.floor} ground={def.ground} night={night} seed={def.seed} />
          {def.trees?.map((tr, i) => <BigTree key={i} id={`t${i}`} x={tr.x} ground={def.ground + 1} s={tr.s} shaking={shaking === `t${i}`} onTap={tapTree} />)}
          {def.Art(art)}
          {people.map((w) => (
            <g
              key={w.id}
              className="cw-tap"
              onClick={(e) => {
                e.stopPropagation();
                tapWalker(w);
              }}
            >
              <Character x={w.x} y={w.y} config={w.config} frame={w.walk > 0 ? (((Math.floor(w.walk / 0.17) % 2) + 1) as 1 | 2) : 0} />
            </g>
          ))}
          {vehicles.current.map((v) => (
            <g
              key={v.id}
              className="cw-tap"
              onClick={(e) => {
                e.stopPropagation();
                tapVehicle(v);
              }}
            >
              {v.kind === 'car' ? (
                <g transform={`translate(${v.x.toFixed(2)} ${roadY - 9}) scale(${v.dir} 1) translate(-10 0)`}>
                  <Pixels runs={v.runs} />
                </g>
              ) : (
                <Bike x={v.x} y={roadY} dir={v.dir} rider={v.rider} spin={Math.floor(t * 10) % 2} />
              )}
            </g>
          ))}
          {def.Front?.(art)}
          {/* Áreas de toque das coisas da cena (por cima do desenho) */}
          {def.props.map((p) => (
            <rect
              key={p.key}
              className="cw-tap"
              x={p.hit.x}
              y={p.hit.y}
              width={p.hit.w}
              height={p.hit.h}
              fill="transparent"
              role="button"
              aria-label={p.label}
              onClick={(e) => {
                e.stopPropagation();
                tapProp(p);
              }}
            />
          ))}
          <ParticleLayer list={particles.current} />
          <Critters A={A} t={t} night={night} area={area} spawn={spawn} />
          <TimeTint time={time} />
          {night && (
            <g transform={view.layer(DEPTH.near)}>
              <TownLights bd={bd} />
            </g>
          )}
        </svg>
        <SceneHud t={t} view={view} bubbles={bubbles} list={discoveries} found={found} fresh={fresh} toast={toast.current} night={night} firstTip={def.firstTip} dragText={def.dragText} dragged={cam.dragged.current} />
      </SceneBox>
    );
  });
}

