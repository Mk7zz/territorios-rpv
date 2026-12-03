/**
 * As cidades do jogo. Todas usam o mesmo mapa-base (o de Cataguases: caminho, praça, água e a Rua dos
 * Mestres embaixo); o que muda é a "assinatura" de cada uma, tirada de coisas reais do lugar:
 * - a água: Cataguases tem o Rio Pomba e a Ponte Metálica; Leopoldina, o Ribeirão Feijão Cru, estreito,
 *   com margens de pedra e uma pontezinha de pedra em arco; Itamarati, a represa da Usina Maurício com o píer;
 * - o horizonte: em Leopoldina a torre da Catedral aparece no alto e a Serra dos Barbosas tem a bandeira
 *   da Folia; em Itamarati a Cachoeira Poeira d'Água desce a serra, com a névoa e o arco-íris;
 * - a vida: assum-pretos em Leopoldina (homenagem ao Grupo Assum Preto) e o sino da Catedral; garças
 *   na represa de Itamarati, peixinhos pulando e as luzes acendendo uma a uma à noite (a água que vira luz);
 * - as árvores: ipês roxos em Leopoldina, ipês amarelos e mata mais fechada em Itamarati.
 * Os lugares, Mestres e perguntas ficam em lib/cidade.ts (Cataguases) e lib/conteudo/.
 */

export type CityId = 'cataguases' | 'leopoldina' | 'itamarati';

export interface CityTheme {
  /** Como a água atravessa o mapa (a colisão é a mesma; muda o desenho e a travessia). */
  water: 'rio' | 'corrego' | 'represa';
  /** O que aparece no horizonte, na serra do fundo. */
  skyline: 'serras' | 'catedral' | 'cachoeira';
  /** Cor dos ipês floridos misturados às árvores (sem ipê em Cataguases). */
  ipe?: string;
  /** Quantas árvores o mapa tem (a mata de Itamarati é mais fechada). */
  trees: number;
  /** Passarinho que mora no mapa e pousa nos postes e telhados. */
  bird: 'pomba' | 'assum' | 'garca';
}

export interface CityConfig {
  id: CityId;
  name: string;
  /** Nome curto (botões). */
  short: string;
  /** Frase do cartão-postal da escolha de cidade. */
  slogan: string;
  /** Cor da cidade (cartão-postal e faixa de chegada). */
  color: string;
  theme: CityTheme;
  intro: string[];
  npcDay: string[];
  npcNight: string[];
  dove: string[];
}

export const CITIES: Record<CityId, CityConfig> = {
  cataguases: {
    id: 'cataguases',
    name: 'Cataguases',
    short: 'Cataguases',
    slogan: 'O Rio Pomba e a Ponte Velha',
    color: '#c8443a',
    theme: { water: 'rio', skyline: 'serras', trees: 30, bird: 'pomba' },
    intro: [
      'Oi! Eu sou a Pomba e vou passear com você por Cataguases!',
      'Toque no chão para andar. Toque nos lugares, nas árvores, no rio e nas pessoas para explorar!',
      'O Sektor, a Alcione, a Adália e o João de Assis são Mestres do Saber e moram espalhados pela cidade. Procure as casinhas que brilham!',
      'Cada resposta certa vale estrelas. Vamos iniciar pela Praça Santa Rita?',
    ],
    npcDay: ['Oi! 👋', 'Que dia bonito! ☀️', 'Já foi na Praça Santa Rita? ⛪', 'Bora explorar Cataguases!', '🎵 lá lá lá', 'Olha a pombinha! 🕊️', 'Bom passeio! 😊', 'O Sektor tá no estúdio! 🎧', 'A Alcione tá no tear! 🧶', 'Já viu a Charola do João? 🚩'],
    npcNight: ['Boa noite! 🌙', 'Olha os vagalumes! ✨', 'Que céu estrelado! ⭐', 'Hora de passear 🚶'],
    dove: [
      'Pruu! Toque nas árvores! 🌳',
      'Pruu! Toque no rio! 💧',
      'Pruu! Converse com as pessoas! 👋',
      'Pruu! Vamos na Praça Santa Rita? ⛪',
      'Pruu! Arraste o mapa para olhar a cidade! 🗺️',
      'Pruu! Procure as casinhas dos Mestres do Saber pela cidade! 🏡',
      'Pruu! Vamos atravessar a Ponte Velha? 🌉',
      'Pruu! Já visitou o Museu Energisa? ⚡',
      'Pruu! O trem chegou na estação! 🚂',
      'Pruu! Vamos na Chácara Dona Catarina? 🏡',
      'Pruu! Tem filme no Centro Cultural! 🎬',
      'Pruu! Já viu o painel do Memorial Nanzita? 🎨',
      'Pruu! Tem pombas no painel do Educandário! 🕊️',
      'Pruu! O prédio verde do Sicredi já foi hotel! 🏨',
    ],
  },
  leopoldina: {
    id: 'leopoldina',
    name: 'Leopoldina',
    short: 'Leopoldina',
    slogan: 'A torre alta e as ruas de pedra',
    color: '#7b4fa0',
    theme: { water: 'corrego', skyline: 'catedral', ipe: '#b77fd8', trees: 30, bird: 'assum' },
    intro: [
      'Chegamos em Leopoldina! Olha lá no alto a torre da Catedral!',
      'Aqui passa o Ribeirão Feijão Cru, com uma pontezinha de pedra. Do outro lado fica Piacatuba, com a Rua das Pedras e a Torre da Cruz Queimada.',
      'A Renata, o Amaury e a Folia da Serra dos Barbosas moram espalhados pela cidade. Vamos achar as casinhas deles?',
      'Cada resposta certa vale estrelas. Vamos começar pela Praça Félix Martins?',
    ],
    npcDay: ['Oi! 👋', 'Bem-vindo a Leopoldina! 💜', 'Ouviu o sino da Catedral? 🔔', 'Hoje tem feirinha na praça! 🧺', 'Olha o assum-preto! 🐦‍⬛', 'Já foi na Rua das Pedras? 🪨', 'Que ipê bonito! 🌸', 'A Folia vem aí! 🚩', 'Bora dançar com a Renata? 💃'],
    npcNight: ['Boa noite! 🌙', 'A Catedral acesa é linda! ⛪', 'Olha os vagalumes! ✨', 'Que céu estrelado! ⭐'],
    dove: [
      'Pruu! A torre da Catedral é bem alta! ⛪',
      'Pruu! Toque no ribeirão! 💧',
      'Pruu! Vamos na Praça Félix Martins? 🎶',
      'Pruu! A Casa da Memória guarda histórias! 📜',
      'Pruu! Atravesse a pontezinha de pedra! 🪨',
      'Pruu! Na Rua das Pedras a água corre no meio! 💦',
      'Pruu! Já viu a Torre da Cruz Queimada? ✝️',
      'Pruu! O assum-preto canta bonito! 🐦‍⬛',
      'Pruu! Cada vez os Mestres do Saber moram num cantinho diferente! 🏡',
      'Pruu! O nome da cidade é da Princesa Leopoldina! 👑',
    ],
  },
  itamarati: {
    id: 'itamarati',
    name: 'Itamarati de Minas',
    short: 'Itamarati',
    slogan: 'A água que vira luz',
    color: '#1f8fb3',
    theme: { water: 'represa', skyline: 'cachoeira', ipe: '#f2c230', trees: 42, bird: 'garca' },
    intro: [
      'Seja bem-vindo a Itamarati de Minas! Você entrou pelo Pórtico Zé Felson!',
      'Olha lá no alto a Cachoeira Poeira d\'Água! E aqui em cima tem a represa, com o píer e as garças.',
      'O Mestre Carlinhos, o Seu Nerval e a Dona Wilma moram espalhados pela cidade. Vamos achar as casinhas deles?',
      'Cada resposta certa vale estrelas. Vamos conhecer a Usina Maurício?',
    ],
    npcDay: ['Oi! 👋', 'Bem-vindo a Itamarati! 💙', 'Olha a garça! 🪶', 'Vamos no píer? 🎣', 'Ouviu a cachoeira? 💦', 'Que ipê amarelo! 💛', 'Hoje tem samba na Renascer! 🥁', 'O Seu Nerval tá tocando viola! 🪕', 'Bora pra Rua Coberta! 🎉'],
    npcNight: ['Boa noite! 🌙', 'As luzes da usina acenderam! 💡', 'Olha os vagalumes! ✨', 'Que céu estrelado! ⭐'],
    dove: [
      'Pruu! A água da usina virava luz! 💡',
      'Pruu! Toque na represa! 💧',
      'Pruu! Tem garça na beira da água! 🪶',
      'Pruu! Vamos no píer ver a natureza? 🌳',
      'Pruu! A cachoeira faz poeira de água! 💦',
      'Pruu! A Rua Coberta é lugar de encontro! 🎉',
      'Pruu! O Pórtico Zé Felson dá boas-vindas! 🤗',
      'Pruu! Cada vez os Mestres do Saber moram num cantinho diferente! 🏡',
      'Pruu! Arraste o mapa para olhar a cidade! 🗺️',
    ],
  },
};

export const CITY_ORDER: CityId[] = ['cataguases', 'leopoldina', 'itamarati'];

export const isCityId = (v: unknown): v is CityId => typeof v === 'string' && v in CITIES;

const KEY = 'cidade:atual';

/** Última cidade escolhida (Cataguases se nunca escolheu). */
export function getCity(): CityId {
  try {
    const v = localStorage.getItem(KEY);
    if (isCityId(v)) return v;
  } catch {
    /* sem armazenamento */
  }
  return 'cataguases';
}

export function setCity(id: CityId) {
  try {
    localStorage.setItem(KEY, id);
  } catch {
    /* ignorado */
  }
}

/** Já escolheu alguma cidade antes (para decidir se mostra a escolha depois do personagem). */
export function hasChosenCity() {
  try {
    return isCityId(localStorage.getItem(KEY));
  } catch {
    return false;
  }
}
