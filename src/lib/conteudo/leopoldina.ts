/**
 * Leopoldina: pontos focais, Mestres do Saber e perguntas (texto da equipe pedagógica, revisado).
 * No mapa: a Catedral no alto à esquerda, a Casa da Memória no canto, o Centro Cultural (antigo
 * Fórum), o Monumento à Princesa e a Praça Félix Martins com a concha acústica no meio. Do outro
 * lado do Ribeirão Feijão Cru fica Piacatuba: a Rua das Pedras e a Torre da Cruz Queimada.
 * O Museu Espaço dos Anjos aparece com cadeado até ganhar texto.
 */
import type { CityPlace, Question } from '../cidade';
import type { Place } from '../world';

const CATEDRAL: CityPlace = {
  id: 'catedral',
  label: 'Catedral de São Sebastião',
  title: 'Catedral de São Sebastião',
  hint: 'A igreja da torre bem alta',
  intro: 'A Catedral de São Sebastião é uma igreja muito especial e importante para a história da cidade. Ela chama a atenção por sua beleza e por sua torre bem alta!',
  to: '/lugar/catedral',
  icon: 'bell',
  kind: 'catedral',
  x: 96,
  y: 106,
};

const CASA_MEMORIA: CityPlace = {
  id: 'casa-memoria',
  label: 'Casa da Memória Leopoldinense',
  title: 'Casa da Memória',
  hint: 'Histórias de Leopoldina',
  intro: 'A Casa da Memória é um lugar onde podemos conhecer histórias de Leopoldina e das pessoas que ajudaram a construir a cidade. É como abrir um livro gigante e viajar pelo passado!',
  to: '/lugar/casa-memoria',
  icon: 'scroll',
  kind: 'casarao',
  x: 38,
  y: 106,
};

const CENTRO_CULTURAL: CityPlace = {
  id: 'centro-cultural-mauro',
  label: 'Centro Cultural Mauro de Almeida',
  title: 'Centro Cultural Mauro de Almeida',
  hint: 'O antigo Fórum da cidade',
  intro: 'Este espaço funciona em um prédio que antigamente era o Fórum da cidade. Hoje, ele recebe exposições, livros e atividades culturais para que todos possam aprender e conhecer mais sobre Leopoldina!',
  to: '/lugar/centro-cultural-mauro',
  icon: 'books',
  kind: 'forum',
  x: 262,
  y: 104,
};

const PRINCESA: CityPlace = {
  id: 'princesa-leopoldina',
  label: 'Monumento à Princesa Leopoldina',
  title: 'Monumento à Princesa Leopoldina',
  hint: 'Quem deu o nome à cidade',
  intro: 'O nome da nossa cidade é uma homenagem à Princesa Leopoldina. Esse monumento nos ajuda a lembrar da pessoa que inspirou o nome de Leopoldina!',
  to: '/lugar/princesa-leopoldina',
  icon: 'crown',
  kind: 'monumento',
  x: 306,
  y: 196,
};

const PRACA: CityPlace = {
  id: 'praca-felix-martins',
  label: 'Praça Félix Martins',
  title: 'Praça Félix Martins',
  hint: 'A concha acústica e a feirinha',
  intro: 'A Praça Félix Martins é um lugar de encontro e convivência em Leopoldina. Ela tem árvores, espaços para passear e uma concha acústica onde podem acontecer apresentações, além de uma grande feirinha de artesanato!',
  to: '/lugar/praca-felix-martins',
  icon: 'users',
  kind: 'concha',
  x: 248,
  y: 166,
};

const RUA_PEDRAS: CityPlace = {
  id: 'rua-das-pedras',
  label: 'Rua das Pedras',
  title: 'Rua das Pedras',
  hint: 'Piacatuba: a água corre no meio da rua',
  intro: 'A Rua das Pedras fica em Piacatuba e foi construída há muitos anos, com pedras colocadas uma a uma por pessoas escravizadas. Ela tem mais de 100 anos de história e um jeito especial de conduzir a água pelo meio da rua!',
  to: '/lugar/rua-das-pedras',
  icon: 'mountain',
  kind: 'rua-pedras',
  x: 356,
  y: 112,
};

const CRUZ_QUEIMADA: CityPlace = {
  id: 'cruz-queimada',
  label: 'Torre da Cruz Queimada',
  title: 'Torre da Cruz Queimada',
  hint: 'Piacatuba: a cruz que resistiu ao fogo',
  intro: 'A Torre da Cruz Queimada guarda uma cruz muito especial, ligada à história da formação de Piacatuba. Conta a tradição que essa cruz resistiu até mesmo a uma tentativa de queimá-la!',
  to: '/lugar/cruz-queimada',
  icon: 'flame',
  kind: 'torre-cruz',
  x: 362,
  y: 206,
};

/** Ainda sem texto da equipe: aparece no mapa com cadeado. */
const ESPACO_ANJOS: Place = {
  id: 'espaco-anjos',
  label: 'Museu Espaço dos Anjos',
  hint: 'Este lugar ainda está em construção',
  to: '/lugar/espaco-anjos',
  icon: 'star',
  kind: 'anjos',
  x: 196,
  y: 108,
  soon: true,
};

export const LEOPOLDINA_LANDMARKS: CityPlace[] = [CATEDRAL, CASA_MEMORIA, CENTRO_CULTURAL, PRINCESA, PRACA, RUA_PEDRAS, CRUZ_QUEIMADA];
export const LEOPOLDINA_SOON: Place[] = [ESPACO_ANJOS];

/* ---- Mestres do Saber ---- */

const RENATA: Place = {
  id: 'renata-assum-preto',
  label: 'Casa da Renata',
  hint: 'Grupo Folclórico Assum Preto',
  to: '/mestre/renata-assum-preto',
  icon: 'heart',
  kind: 'mestre',
  variant: 'danca',
  x: 40,
  y: 206,
  master: {
    name: 'Renata',
    craft: 'Mestre do Saber · Dança folclórica',
    room: 'Sala de ensaio da Renata',
    color: '#c0392b',
    soft: '#fde3df',
    enter: 'Olá! Aqui mora Renata Lima e Arantes, professora de artes e fundadora do Grupo Folclórico Assum Preto. O grupo pesquisa, registra e divulga manifestações da cultura brasileira por meio de dança, música, poesia e linguagem cênica.',
    right: ['Isso! Que beleza, vamos dançar! 💃'],
    wrong: ['Quase! Vem que eu te conto.'],
    win: ['Que beleza!', 'Arrasou!', 'Bora dançar!'],
    oops: ['Quase! 💪', 'Na próxima você acerta! 💪'],
    tell: 'A Renata conta:',
    greetings: ['Vem dançar! 💃', 'Olá! 👋', 'Roda a saia! 🌺', 'Ouviu a sanfona? 🪗', 'Cultura brasileira! 🇧🇷', 'Que alegria! 😄'],
    how: 'Uma professora de artes animada e acolhedora, que fala com alegria de dança e de cultura brasileira.',
  },
};

const AMAURY: Place = {
  id: 'amaury-perola-negra',
  label: 'Espaço do Amaury',
  hint: 'Projeto Pérola Negra',
  to: '/mestre/amaury-perola-negra',
  icon: 'play',
  kind: 'mestre',
  variant: 'perola',
  x: 104,
  y: 212,
  master: {
    name: 'Amaury',
    craft: 'Mestre do Saber · Dança e identidade negra',
    room: 'Espaço do Pérola Negra',
    color: '#8a5a12',
    soft: '#fbeed2',
    enter: 'Esse é o espaço do Amaury, coordenador e produtor musical do Projeto Pérola Negra. Aqui crianças e jovens dançam e celebram a identidade negra!',
    right: ['Acertou! Isso é Pérola Negra! ✨'],
    wrong: ['Quase! Presta atenção que eu explico.'],
    win: ['Acertou!', 'Brilhou!', 'Mandou bem!'],
    oops: ['Quase! 💪', 'Bora de novo! 💪'],
    tell: 'O Amaury explica:',
    greetings: ['Chega mais! 👋', 'Bora ensaiar! 🥁', 'Sente o ritmo! 🎶', 'Dança com a gente! 💃', 'Pérola Negra! ✨', 'Que energia! ⚡'],
    how: 'Um produtor musical animado, que fala com ritmo e orgulho do projeto com as crianças e os jovens.',
  },
};

const FOLIA: Place = {
  id: 'folia-serra-barbosas',
  label: 'Folia da Serra dos Barbosas',
  hint: 'A Folia de Reis mais antiga de Leopoldina',
  to: '/mestre/folia-serra-barbosas',
  icon: 'flag',
  kind: 'mestre',
  variant: 'folia',
  x: 196,
  y: 212,
  master: {
    name: 'Folião da Serra',
    craft: 'Mestre do Saber · Folia de Reis',
    room: 'Casa da Folia na Serra dos Barbosas',
    color: '#1f6fb3',
    soft: '#e0eefa',
    enter: 'Aqui na Serra dos Barbosas, há mais de 100 anos, nasceu a primeira Folia de Reis de Leopoldina! Hoje ela também é chamada de Folia dos Medeiros.',
    right: ['Ô de casa! Acertou! 🎉'],
    wrong: ['Quase! Escuta a Folia.'],
    win: ['Viva os Santos Reis!', 'Acertou!', 'Que beleza!'],
    oops: ['Quase! 💪', 'Não foi dessa vez! 💪'],
    tell: 'A Folia conta:',
    greetings: ['Ô de casa! 🏡', 'Viva os Santos Reis! ⭐', 'Olha a bandeira! 🚩', 'Toca a viola! 🪕', 'A Folia chegou! 🎶', 'Bença! 🙏'],
    how: 'Um folião da roça, alegre e respeitoso, que fala como quem chega cantando na casa dos outros.',
  },
};

export const LEOPOLDINA_MASTERS: Place[] = [RENATA, AMAURY, FOLIA];

/* ---- Perguntas ---- */

export const LEOPOLDINA_QUESTIONS: Record<string, Question[]> = {
  'casa-memoria': [
    {
      id: 'servir',
      text: 'Para que serve a Casa da Memória?',
      options: [
        { text: 'Para guardar e contar histórias da cidade', emoji: '📜' },
        { text: 'Para brincar no jardim', emoji: '🌷' },
        { text: 'Para ler livros e passear', emoji: '📚' },
      ],
      fact: 'Para guardar e contar histórias da cidade! É como um livro gigante de Leopoldina.',
    },
  ],
  'princesa-leopoldina': [
    {
      id: 'nome',
      text: 'Em homenagem a quem nossa cidade recebeu o nome de Leopoldina?',
      options: [
        { text: 'À Princesa Leopoldina', emoji: '👑' },
        { text: 'À rainha do Brasil', emoji: '🏰' },
        { text: 'À Princesa Isabel', emoji: '👸' },
      ],
      fact: 'À Princesa Leopoldina! Ela era filha do Imperador Dom Pedro II.',
    },
  ],
  catedral: [
    {
      id: 'santo',
      text: 'Qual é o nome do santo homenageado na Catedral?',
      options: [
        { text: 'São Sebastião', emoji: '⛪' },
        { text: 'São Leopoldo', emoji: '🙏' },
        { text: 'São Judas', emoji: '🕯️' },
      ],
      fact: 'São Sebastião! E a torre da Catedral é bem alta.',
    },
  ],
  'rua-das-pedras': [
    {
      id: 'material',
      text: 'De que material é feito o antigo calçamento da Rua das Pedras?',
      options: [
        { text: 'De pedras', emoji: '🪨' },
        { text: 'De asfalto', emoji: '🛣️' },
        { text: 'De madeira', emoji: '🪵' },
      ],
      fact: 'De pedras! Colocadas uma a uma, há mais de 100 anos.',
    },
  ],
  'cruz-queimada': [
    {
      id: 'guardado',
      text: 'O que está guardado dentro da Torre da Cruz Queimada?',
      options: [
        { text: 'Uma cruz histórica', emoji: '✝️' },
        { text: 'Um tesouro pirata', emoji: '🏴‍☠️' },
        { text: 'As tranças da Rapunzel', emoji: '👱‍♀️' },
      ],
      fact: 'Uma cruz histórica! Conta a tradição que ela resistiu ao fogo.',
    },
  ],
  'centro-cultural-mauro': [
    {
      id: 'encontrar',
      text: 'O que podemos encontrar no Centro Cultural?',
      options: [
        { text: 'Exposições e atividades culturais', emoji: '🖼️' },
        { text: 'Um supermercado', emoji: '🛒' },
        { text: 'Pessoas brincando de jogos', emoji: '🎲' },
      ],
      fact: 'Exposições e atividades culturais! E o prédio já foi o Fórum da cidade.',
    },
  ],
  'praca-felix-martins': [
    {
      id: 'concha',
      text: 'Como se chama o espaço da praça usado para apresentações?',
      options: [
        { text: 'Concha acústica', emoji: '🐚' },
        { text: 'Palco', emoji: '🎤' },
        { text: 'Parquinho', emoji: '🛝' },
      ],
      fact: 'Concha acústica! É lá que acontecem as apresentações.',
    },
  ],
  'renata-assum-preto': [
    {
      id: 'grupo',
      hook: 'O Grupo Assum Preto é um grupo de qual manifestação artística?',
      text: 'O Grupo Assum Preto é um grupo de qual manifestação artística?',
      options: [
        { text: 'Grupo de dança', emoji: '💃' },
        { text: 'Grupo de futebol', emoji: '⚽' },
        { text: 'Grupo de voo livre', emoji: '🪂' },
      ],
      spokenAnswer: 'Grupo de dança!',
      fact: 'Com música, poesia e teatro também.',
    },
  ],
  'amaury-perola-negra': [
    {
      id: 'participantes',
      hook: 'Que tipo de participantes formam o Grupo Pérola Negra?',
      text: 'Que tipo de participantes formam o Grupo Pérola Negra?',
      options: [
        { text: 'Crianças e jovens', emoji: '🧒' },
        { text: 'Adultos e idosos', emoji: '👴' },
        { text: 'Animais e plantas', emoji: '🌱' },
      ],
      fact: 'Crianças e jovens! Dançando juntos com a comunidade.',
    },
  ],
  'folia-serra-barbosas': [
    {
      id: 'serra',
      hook: 'De qual serra é a Folia mais antiga de Leopoldina?',
      text: 'De qual serra é a Folia mais antiga de Leopoldina?',
      options: [
        { text: 'Serra dos Barbosas', emoji: '⛰️' },
        { text: 'Serra da Mantiqueira', emoji: '🏔️' },
        { text: 'Serra dos Reis', emoji: '👑' },
      ],
      fact: 'Da Serra dos Barbosas! É a Folia de Reis mais antiga de Leopoldina.',
    },
  ],
};
