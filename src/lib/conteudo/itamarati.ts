/**
 * Itamarati de Minas: pontos focais, Mestres do Saber e perguntas (texto da equipe pedagógica, revisado).
 * No mapa: a criança entra pelo Pórtico Zé Felson (embaixo, no meio); a Rua Coberta fica no lugar da
 * praça; no alto, a Usina Maurício e a represa com o píer; no canto esquerdo, a Cachoeira Poeira d'Água.
 */
import type { CityPlace, Question } from '../cidade';
import type { Place } from '../world';

const USINA: CityPlace = {
  id: 'usina-mauricio',
  label: 'Museu Parque Usina Maurício',
  title: 'Museu Parque Usina Maurício',
  hint: 'A água que virava energia',
  intro: 'Um lugar cheio de histórias, onde podemos conhecer uma antiga usina e descobrir como a água ajudava a produzir energia. Além disso, fica num espaço de natureza totalmente preservado.',
  to: '/lugar/usina-mauricio',
  icon: 'bulb',
  kind: 'usina',
  x: 206,
  y: 108,
};

const CACHOEIRA: CityPlace = {
  id: 'cachoeira-poeira',
  label: "Cachoeira Poeira d'Água",
  title: "Cachoeira Poeira d'Água",
  hint: 'A água cai pelas pedras',
  intro: "A Cachoeira Poeira d'Água é um lugar lindo da natureza, onde a água cai pelas pedras, formando uma cachoeira cheia de beleza e sons.",
  to: '/lugar/cachoeira-poeira',
  icon: 'drop',
  kind: 'cachoeira',
  x: 36,
  y: 106,
};

const PIER: CityPlace = {
  id: 'pier-represa',
  label: 'Píer da Represa',
  title: 'Píer da Represa',
  hint: 'A represa bem de pertinho',
  intro: 'Este é um espaço para observar a represa, apreciar a paisagem e ver a água bem de pertinho.',
  to: '/lugar/pier-represa',
  icon: 'canoe',
  kind: 'pier',
  x: 140,
  y: 120,
};

const PORTICO: CityPlace = {
  id: 'portico-ze-felix',
  label: 'Pórtico Zé Felson',
  title: 'Pórtico Zé Felson',
  hint: 'As boas-vindas da cidade',
  intro: 'O Pórtico Zé Felson é um espaço que dá boas-vindas a quem chega a Itamarati de Minas, representando a identidade e o carinho da cidade por seus visitantes.',
  to: '/lugar/portico-ze-felix',
  icon: 'portal',
  kind: 'portico',
  x: 222,
  y: 214,
};

const RUA_COBERTA: CityPlace = {
  id: 'rua-coberta',
  label: 'Rua Coberta',
  title: 'Rua Coberta',
  hint: 'Lugar de passear e se encontrar',
  intro: 'A Rua Coberta é um espaço especial da cidade, onde as pessoas podem passear, se encontrar e participar de momentos divertidos.',
  to: '/lugar/rua-coberta',
  icon: 'users',
  kind: 'rua-coberta',
  x: 290,
  y: 168,
};

export const ITAMARATI_LANDMARKS: CityPlace[] = [USINA, CACHOEIRA, PIER, PORTICO, RUA_COBERTA];

/* ---- Mestres do Saber ---- */

const CARLINHOS: Place = {
  id: 'mestre-carlinhos',
  label: 'Casa do Mestre Carlinhos',
  hint: 'Escola de Samba Renascer',
  to: '/mestre/mestre-carlinhos',
  icon: 'star',
  kind: 'mestre',
  variant: 'samba',
  x: 40,
  y: 206,
  master: {
    name: 'Mestre Carlinhos',
    craft: 'Mestre do Saber · Samba',
    room: 'Barracão da Renascer',
    color: '#1f8a4c',
    soft: '#dcf3e4',
    enter: 'Essa é a casa do Carlos Romanhol Tavares, o Mestre Carlinhos! Ele é presidente da Escola de Samba Renascer, criada em 1999 aqui em Itamarati de Minas.',
    right: ['Acertou! Samba no pé! 🥁'],
    wrong: ['Quase! Escuta que eu te conto.'],
    win: ['Samba no pé!', 'Acertou!', 'Que beleza!'],
    oops: ['Quase! 💪', 'Bora de novo! 💪'],
    tell: 'O Mestre Carlinhos conta:',
    greetings: ['Chega mais! 👋', 'Olha a bateria! 🥁', 'Renascer! 💚', 'Samba no pé! 💃', 'Tá ouvindo o surdo? 🎶', 'Bora pro barracão! 🎉'],
    how: 'Um mestre de samba alegre e acolhedor, que fala com ritmo, como quem puxa a bateria.',
  },
};

const NERVAL: Place = {
  id: 'seu-nerval',
  label: 'Casa do Seu Nerval',
  hint: 'O mestre da viola',
  to: '/mestre/seu-nerval',
  icon: 'play',
  kind: 'mestre',
  variant: 'viola',
  x: 150,
  y: 212,
  master: {
    name: 'Seu Nerval',
    craft: 'Mestre do Saber · Viola',
    room: 'Varanda do Seu Nerval',
    color: '#9a5a1e',
    soft: '#f8e6cf',
    enter: 'Aqui é a casa do Seu Nerval, mestre e violeiro. Faz parte dos registros do projeto Violas de Minas, mas seu mestrado vai muito além dos papéis. Ele é um verdadeiro mestre da viola.',
    right: ['Ô beleza! Acertou! 🪕'],
    wrong: ['Uai, quase! Escuta só.'],
    win: ['Ô beleza!', 'Acertou, sô!', 'Que trem bão!'],
    oops: ['Quase, sô! 💪', 'Não foi dessa vez! 💪'],
    tell: 'O Seu Nerval ensina:',
    greetings: ['Ô de fora! 👋', 'Senta aí! 🪑', 'Ouve a viola! 🪕', 'Que trem bão! 😄', 'Um causo? 📜', 'Bença! 🙏'],
    how: 'Um violeiro da roça, calmo, que fala devagar e com carinho, no jeitinho mineiro.',
  },
};

const WILMA: Place = {
  id: 'dona-wilma',
  label: 'Museu Pedra Branca',
  hint: 'O museu da Dona Wilma',
  to: '/mestre/dona-wilma',
  icon: 'building',
  kind: 'mestre',
  variant: 'museu',
  x: 352,
  y: 212,
  master: {
    name: 'Dona Wilma',
    craft: 'Mestre do Saber · Museu e memória',
    room: 'Museu Arte e Cultura Pedra Branca',
    color: '#5b6fa8',
    soft: '#e4e9f7',
    enter: 'Você está no Museu Arte e Cultura Pedra Branca, em Itamarati de Minas! A Dona Wilma é a criadora e cuida de todo esse acervo.',
    right: ['Muito bem! Que memória boa! 🏛️'],
    wrong: ['Quase! Olha só que eu te mostro.'],
    win: ['Muito bem!', 'Que memória!', 'Acertou!'],
    oops: ['Quase! 💪', 'Olha de novo! 💪'],
    tell: 'A Dona Wilma mostra:',
    greetings: ['Entra! 👋', 'Bem-vindo ao museu! 🏛️', 'Olha as pedras! 🪨', 'Cada objeto tem história! 📜', 'Pode olhar! 👀', 'Que bom que veio! 😊'],
    how: 'Uma senhora carinhosa e orgulhosa do museu, que fala devagar, como quem mostra um tesouro.',
  },
};

export const ITAMARATI_MASTERS: Place[] = [CARLINHOS, NERVAL, WILMA];

/* ---- Perguntas ---- */

export const ITAMARATI_QUESTIONS: Record<string, Question[]> = {
  'usina-mauricio': [
    {
      id: 'agua',
      text: 'Para que servia a água na antiga usina?',
      options: [
        { text: 'Para ajudar a produzir energia elétrica', emoji: '⚡' },
        { text: 'Para beber', emoji: '🥤' },
        { text: 'Para nadar', emoji: '🏊' },
      ],
      fact: 'Para produzir energia elétrica! A força da água girava as máquinas.',
    },
  ],
  'cachoeira-poeira': [
    {
      id: 'pedras',
      text: 'O que encontramos caindo entre as pedras?',
      options: [
        { text: 'A água', emoji: '💧' },
        { text: 'O vento', emoji: '🌬️' },
        { text: 'O fogo', emoji: '🔥' },
      ],
      fact: 'A água! Ela cai pelas pedras e faz uma poeirinha de água no ar.',
    },
  ],
  'pier-represa': [
    {
      id: 'observar',
      text: 'O que podemos observar no píer?',
      options: [
        { text: 'A natureza', emoji: '🌳' },
        { text: 'Prédios', emoji: '🏢' },
        { text: 'O mar', emoji: '🌊' },
      ],
      fact: 'A natureza! A represa, as árvores e os bichos, bem de pertinho.',
    },
  ],
  'portico-ze-felix': [
    {
      id: 'representa',
      text: 'O que o pórtico representa para quem chega à cidade?',
      options: [
        { text: 'Boas-vindas a Itamarati de Minas', emoji: '🤗' },
        { text: 'Um abrigo para guardar bagagens', emoji: '🧳' },
        { text: 'Uma estação de trem', emoji: '🚂' },
      ],
      fact: 'Boas-vindas! O pórtico recebe com carinho quem chega a Itamarati de Minas.',
    },
  ],
  'rua-coberta': [
    {
      id: 'fazer',
      text: 'O que podemos fazer na Rua Coberta?',
      options: [
        { text: 'Passear, brincar e encontrar os amigos', emoji: '🤝' },
        { text: 'Estudar', emoji: '📖' },
        { text: 'Trabalhar', emoji: '💼' },
      ],
      fact: 'Passear, brincar e encontrar os amigos! É um lugar de encontro.',
    },
  ],
  'mestre-carlinhos': [
    {
      id: 'agremiacao',
      hook: 'O Mestre Carlinhos é presidente de qual tipo de grupo?',
      text: 'O Mestre Carlinhos é presidente de qual tipo de grupo?',
      options: [
        { text: 'Escola de samba', emoji: '🥁' },
        { text: 'Bumba meu boi', emoji: '🐂' },
        { text: 'Folia de Reis', emoji: '👑' },
      ],
      fact: 'Escola de samba! A Renascer, fundada em 1999.',
    },
  ],
  'seu-nerval': [
    {
      id: 'instrumento',
      hook: 'Qual instrumento o Mestre Nerval toca na sua folia?',
      text: 'Qual instrumento o Mestre Nerval toca na sua folia?',
      options: [
        { text: 'Viola', emoji: '🪕' },
        { text: 'Tambor', emoji: '🥁' },
        { text: 'Violão', emoji: '🎸' },
      ],
      spokenAnswer: 'Viola!',
      fact: 'A viola caipira tem cordas duplas.',
    },
  ],
  'dona-wilma': [
    {
      id: 'museu',
      hook: 'Qual é o nome do museu em Itamarati de Minas?',
      text: 'Qual é o nome do museu em Itamarati de Minas?',
      options: [
        { text: 'Museu Arte e Cultura Pedra Branca', emoji: '🏛️' },
        { text: 'Museu Arte de Itamarati', emoji: '🖼️' },
        { text: 'Museu Arte da Usina', emoji: '⚙️' },
      ],
      fact: 'Museu Arte e Cultura Pedra Branca! Criado pela Dona Wilma.',
    },
  ],
};
