# Prompt para o Codex — Super atualização: Leopoldina e Itamarati de Minas

> Cole tudo abaixo da linha no Codex.

---

Você vai trabalhar no **Territórios**, um jogo educativo para crianças (React 19 + Vite + TypeScript, site estático, sem servidor). A criança cria um personagem, anda pelo mapa de uma cidade da Zona da Mata mineira, visita pontos turísticos reais (quiz narrado pela Pomba) e entra na casa dos **Mestres do Saber** (quiz com o mestre). Toda a arte é **pixel art feita em código (SVG/React)**, com muita animação e coisas para tocar. Leia o `README.md` antes de começar.

## 0. Antes de escrever código: leia e entenda o padrão de Cataguases

Cataguases é o modelo de qualidade. Tudo o que for novo deve parecer feito pela mesma mão. Leia com atenção:

| Arquivo | O que tem |
|---|---|
| `src/lib/cidade.ts` | Pontos focais (`CityPlace`), Mestres (`Place` com `master`), perguntas (`QUESTIONS`), progresso no navegador, voz e sons (`sfx`) |
| `src/lib/world.ts` | Tipos `Place`, `PlaceKind`, `Master`, medidas do mapa (`CITY_W`, `CITY_PATH`, `cityRiverX`, `CITY_BRIDGE`, `PLAZA`) |
| `src/lib/vozes.ts` | Qual gravação toca em cada fala (`placeClips`, `questionClips`, `PADRAO`, pastas `public/vozes/<menina|menino>/<quem>/`) |
| `src/components/CityWorld.tsx` | O mapa: câmera, céu e serras em parallax (`Backdrop`, `ridgePath`), rio, ponte, árvores, moradores, pomba, borboletas, vagalumes, falas (`NPC_LINES_*`, `DOVE_LINES`) |
| `src/components/MapLandmarks.tsx`, `Landmarks.tsx` | Os prédios dos pontos focais desenhados no mapa |
| `src/components/MestreHouses.tsx`, `Mestres.tsx` | Casinhas e sprites dos Mestres (`variant`) |
| `src/pages/cidade/sceneKit.tsx` | Base comum das cenas dos pontos focais |
| `src/pages/cidade/*Scene.tsx` | Uma cena por ponto focal (Ponte, Museu, Estação, Chácara…): **este é o nível de detalhe esperado** (objetos tocáveis, "descobertas", animações, sons, hora do dia) |
| `src/pages/cidade/MestreRooms.tsx`, `MestreVisit.tsx` | O cômodo de cada Mestre e o quiz dentro da casa |
| `src/pages/cidade/PlaceVisit.tsx`, `CityMap.tsx`, `StartScreen.tsx` | Fluxo de telas |

**Verifique primeiro se já existe no repositório alguma estrutura para Leopoldina e Itamarati** (seleção de cidade, mapas, rotas). Se existir, construa em cima dela. Se não existir, crie como descrito na seção 1.

Regras que valem para tudo:
- Pixel art em SVG/React como os componentes atuais: mesma escala, mesmo contorno, mesma paleta-base, mesma luz (dia / tarde / noite via `useDayTime` e `?hora=`). **Nada de imagens PNG/JPG copiadas da internet** nem estilos diferentes (sem vetor liso, sem gradiente moderno, sem 3D).
- Textos para crianças pequenas: frases curtas, palavras do dia a dia. Os emojis das opções são apoio visual (a voz pula eles).
- A **primeira opção** de cada pergunta é sempre a certa (a tela embaralha). A `fact` (curiosidade) **sempre diz a resposta certa**, porque é a única coisa falada depois de um erro.
- IDs únicos no jogo todo (as pastas de voz usam o id: `pomba/<id-do-lugar>/pergunta-1`).
- Não quebre Cataguases: rotas, progresso salvo (`localStorage` `cidade:progresso`, `cidade:descobertas`) e as gravações já existentes têm que continuar funcionando.
- Pessoas reais: os Mestres são pessoas reais da região. Visuais respeitosos e genéricos (sem caricatura, sem traço étnico exagerado), e **não invente fatos biográficos** além do que está nos textos abaixo.

## 1. Várias cidades (arquitetura)

1. Crie uma configuração por cidade, por exemplo `src/lib/cidades/{cataguases,leopoldina,itamarati}.ts`, cada uma exportando um `CityConfig` com: `id`, `name`, pontos focais, Mestres, perguntas, falas de introdução da Pomba (`INTRO` de `CityMap`), `NPC_LINES_DAY/NIGHT`, `DOVE_LINES` e o **tema do cenário** (seção 3). `cidade.ts` passa a juntar tudo (`CITY_INFO`, `MASTER_PLACES` e `QUESTIONS` continuam existindo como índices globais, para `vozes.ts` e o roteiro não quebrarem).
2. Rotas: `/mapa/:cidade` (e `/mapa` redireciona para a última cidade escolhida ou para Cataguases). `/lugar/:id` e `/mestre/:id` continuam iguais (ids são únicos); o botão "‹ Mapa" e "Voltar ao mapa" voltam para o mapa **da cidade daquele lugar**.
3. Tela de início / depois do personagem: escolha da cidade com três cartões em pixel art (um "cartão-postal" de cada cidade usando o desenho mais marcante dela). A última cidade fica salva no navegador (`try/catch`, como o resto do código).
4. `CityWorld` recebe a cidade (lugares + tema) por props em vez de usar constantes fixas de Cataguases. Mantenha a mesma geometria de base (caminho principal, praça, curso d'água com `cityRiverX`, ponte/travessia em `CITY_BRIDGE`, rua dos Mestres embaixo), para a lógica de andar, rota pela ponte, colisão e árvores continuar igual. O que muda é o **desenho** (seção 3).
5. Pontuação de estrelas continua uma só para o jogo todo.
6. Atualize o `README.md` (rotas, ids e pastas de voz) e rode `npm run roteiro` para regenerar `docs/ROTEIRO-VOZES.md` com as falas novas.

## 2. Conteúdo

Formato: `options` = [certa, errada, errada]. Use exatamente estes textos (já revisados a partir do documento da equipe pedagógica). O texto de apresentação de cada lugar vira o `intro` (fala da Pomba ao chegar) e também aparece na cena; a `fact` é a resposta certa contada de novo, no jeito do texto.

### 2.1 Leopoldina — pontos turísticos (8; 7 jogáveis + 1 "Em breve")

**`casa-memoria` — Casa da Memória Leopoldinense** (kind novo: `casarao`)
- Intro: "A Casa da Memória é um lugar onde podemos conhecer histórias de Leopoldina e das pessoas que ajudaram a construir a cidade. É como abrir um livro gigante e viajar pelo passado!"
- P: "Para que serve a Casa da Memória?" — ✅ "Para guardar e contar histórias da cidade" 📜 · "Para brincar no jardim" 🌷 · "Para ler livros e passear" 📚
- Fact: "Para guardar e contar histórias da cidade! É como um livro gigante de Leopoldina."

**`princesa-leopoldina` — Monumento à Princesa Leopoldina** (kind novo: `monumento`)
- Intro: "O nome da nossa cidade é uma homenagem à Princesa Leopoldina. Esse monumento nos ajuda a lembrar da pessoa que inspirou o nome de Leopoldina!"
- P: "Em homenagem a quem nossa cidade recebeu o nome de Leopoldina?" — ✅ "À Princesa Leopoldina" 👑 · "À rainha do Brasil" 🏰 · "À Princesa Isabel" 👸
- Fact: "À Princesa Leopoldina! Ela era filha do Imperador Dom Pedro II."

**`catedral` — Catedral de São Sebastião** (kind `church`, mas desenho próprio, bem maior que a igreja de Santa Rita)
- Intro: "A Catedral de São Sebastião é uma igreja muito especial e importante para a história da cidade. Ela chama a atenção por sua beleza e por sua torre bem alta!"
- P: "Qual é o nome do santo homenageado na Catedral?" — ✅ "São Sebastião" ⛪ · "São Leopoldo" 🙏 · "São Judas" 🕯️
- Fact: "São Sebastião! E a torre da Catedral é bem alta."

**`rua-das-pedras` — Rua das Pedras (Piacatuba)** (kind novo: `rua`)
- Intro: "A Rua das Pedras fica em Piacatuba e foi construída há muitos anos, com pedras colocadas uma a uma por pessoas escravizadas. Ela tem mais de 100 anos de história e um jeito especial de conduzir a água pelo meio da rua!"
- P: "De que material é feito o antigo calçamento da Rua das Pedras?" — ✅ "De pedras" 🪨 · "De asfalto" 🛣️ · "De madeira" 🪵
- Fact: "De pedras! Colocadas uma a uma, há mais de 100 anos."
- (O documento trazia "de paralelepípedo" como errada, mas paralelepípedo também é pedra e confunde a criança. Foi trocado por "De madeira".)

**`cruz-queimada` — Torre da Cruz Queimada (Piacatuba)** (kind novo: `torre-cruz`)
- Intro: "A Torre da Cruz Queimada guarda uma cruz muito especial, ligada à história da formação de Piacatuba. Conta a tradição que essa cruz resistiu até mesmo a uma tentativa de queimá-la!"
- P: "O que está guardado dentro da Torre da Cruz Queimada?" — ✅ "Uma cruz histórica" ✝️ · "Um tesouro pirata" 🏴‍☠️ · "As tranças da Rapunzel" 👱‍♀️
- Fact: "Uma cruz histórica! Conta a tradição que ela resistiu ao fogo."

**`centro-cultural-mauro` — Centro Cultural Mauro de Almeida** (kind `cultural`, desenho próprio)
- Intro: "Este espaço funciona em um prédio que antigamente era o Fórum da cidade. Hoje, ele recebe exposições, livros e atividades culturais para que todos possam aprender e conhecer mais sobre Leopoldina!"
- P: "O que podemos encontrar no Centro Cultural?" — ✅ "Exposições e atividades culturais" 🖼️ · "Um supermercado" 🛒 · "Pessoas brincando de jogos" 🎲
- Fact: "Exposições e atividades culturais! E o prédio já foi o Fórum da cidade."

**`praca-felix-martins` — Praça Félix Martins** (kind novo: `praca-concha`; é a praça central do mapa de Leopoldina, no lugar do chafariz)
- Intro: "A Praça Félix Martins é um lugar de encontro e convivência em Leopoldina. Ela tem árvores, espaços para passear e uma concha acústica onde podem acontecer apresentações, além de uma grande feirinha de artesanato!"
- P: "Como se chama o espaço da praça usado para apresentações?" — ✅ "Concha acústica" 🐚 · "Palco" 🎤 · "Parquinho" 🛝
- Fact: "Concha acústica! É lá que acontecem as apresentações."

**`espaco-anjos` — Museu Espaço dos Anjos**: ainda sem texto. Desenhe no mapa e deixe com cadeado ("Em breve"), como os lugares `soon` de hoje.

### 2.2 Itamarati de Minas — pontos turísticos (5)

**`usina-mauricio` — Museu Parque Usina Maurício** (kind novo: `usina`)
- Intro: "Um lugar cheio de histórias, onde podemos conhecer uma antiga usina e descobrir como a água ajudava a produzir energia. Além disso, fica num espaço de natureza totalmente preservado."
- P: "Para que servia a água na antiga usina?" — ✅ "Para ajudar a produzir energia elétrica" ⚡ · "Para beber" 🥤 · "Para nadar" 🏊
- Fact: "Para produzir energia elétrica! A força da água girava as máquinas."

**`cachoeira-poeira` — Cachoeira Poeira d'Água** (kind novo: `cachoeira`)
- Intro: "A Cachoeira Poeira d'Água é um lugar lindo da natureza, onde a água cai pelas pedras, formando uma cachoeira cheia de beleza e sons."
- P: "O que encontramos caindo entre as pedras?" — ✅ "A água" 💧 · "O vento" 🌬️ · "O fogo" 🔥
- Fact: "A água! Ela cai pelas pedras e faz uma poeirinha de água no ar."

**`pier-represa` — Píer da Represa** (kind novo: `pier`)
- Intro: "Este é um espaço para observar a represa, apreciar a paisagem e ver a água bem de pertinho."
- P: "O que podemos observar no píer?" — ✅ "A natureza" 🌳 · "Prédios" 🏢 · "O mar" 🌊
- Fact: "A natureza! A represa, as árvores e os bichos, bem de pertinho."

**`portico-ze-felix` — Pórtico Zé Felson** (kind novo: `portico`; fica na entrada do mapa, perto de onde a criança aparece)
- Intro: "O Pórtico Zé Felson é um espaço que dá boas-vindas a quem chega a Itamarati de Minas, representando a identidade e o carinho da cidade por seus visitantes."
- P: "O que o pórtico representa para quem chega à cidade?" — ✅ "Boas-vindas a Itamarati de Minas" 🤗 · "Um abrigo para guardar bagagens" 🧳 · "Uma estação de trem" 🚂
- Fact: "Boas-vindas! O pórtico recebe com carinho quem chega a Itamarati de Minas."
- (No documento, a errada "Uma identidade cultural" também é verdadeira segundo o próprio texto; foi trocada.)

**`rua-coberta` — Rua Coberta** (kind novo: `rua-coberta`)
- Intro: "A Rua Coberta é um espaço especial da cidade, onde as pessoas podem passear, se encontrar e participar de momentos divertidos."
- P: "O que podemos fazer na Rua Coberta?" — ✅ "Passear, brincar e encontrar os amigos" 🤝 · "Estudar" 📖 · "Trabalhar" 💼
- Fact: "Passear, brincar e encontrar os amigos! É um lugar de encontro."

### 2.3 Mestres do Saber

Siga o modelo de `SEU_ZICO`/`SEKTOR`/`DONA_ROSA` em `cidade.ts`: `kind: 'mestre'`, `variant` próprio (adicione ao tipo em `world.ts`), `master` com `name`, `craft`, `room`, `color`/`soft`, `enter` (texto abaixo), 1 `right`, 1 `wrong`, `win`, `oops`, `tell` e 6 `greetings` curtinhas no tema do mestre. Cada um ganha casinha na "Rua dos Mestres" do mapa da cidade dele, sprite na porta, cômodo próprio em `MestreRooms.tsx` (com objetos tocáveis do ofício) e entrada em `VOICES` (`cidade.ts`). A pergunta abaixo vira `text` e `hook`.

**Leopoldina**
1. **`renata-assum-preto` — Renata Lima e Arantes · Grupo Folclórico Assum Preto** (`craft`: "Mestre do Saber · Dança folclórica"; cômodo: sala de ensaio com saias rodadas, chapéus de palha, sanfona, viola, pandeiro e um assum-preto pintado)
   - Enter: "Olá! Aqui mora a Renata, professora de artes e fundadora do Grupo Folclórico Assum Preto. O grupo dança, canta e conta a cultura brasileira!"
   - P: "O Grupo Assum Preto é um grupo de qual manifestação artística?" — ✅ "Grupo de dança" 💃 · "Grupo de futebol" ⚽ · "Grupo de voo livre" 🪂
   - Fact: "Grupo de dança! Com música, poesia e teatro também."
2. **`amaury-perola-negra` — Amaury da Silva Santos · Projeto Pérola Negra** (`craft`: "Mestre do Saber · Dança e identidade negra"; cômodo: espaço de ensaio com tambores, espelho, caixa de som, fotos das apresentações)
   - Enter: "Esse é o espaço do Amaury, coordenador e produtor musical do Projeto Pérola Negra. Aqui crianças e jovens dançam e celebram a identidade negra!"
   - P: "Que tipo de participantes formam o Grupo Pérola Negra?" — ✅ "Crianças e jovens" 🧒 · "Adultos e idosos" 👴 · "Animais e plantas" 🌱
   - Fact: "Crianças e jovens! Dançando juntos com a comunidade."
3. **`folia-serra-barbosas` — Folia da Serra dos Barbosas (Folia dos Medeiros)** (`craft`: "Mestre do Saber · Folia de Reis"; a casinha fica num morrinho na ponta da rua; cômodo: bandeira da Folia com fitas, viola, caixa, sanfona, chapéus enfeitados, presépio)
   - Enter: "Aqui na Serra dos Barbosas, há mais de 100 anos, nasceu a primeira Folia de Reis de Leopoldina! Hoje ela também é chamada de Folia dos Medeiros."
   - P: "De qual serra é a Folia mais antiga de Leopoldina?" — ✅ "Serra dos Barbosas" ⛰️ · "Serra da Mantiqueira" 🏔️ · "Serra dos Reis" 👑
   - Fact: "Da Serra dos Barbosas! É a Folia de Reis mais antiga de Leopoldina."
   - Personagem na porta: um folião com a bandeira (é um grupo, não uma pessoa; não dê nome próprio a ele).

**Itamarati de Minas**
1. **`mestre-carlinhos` — Carlos Romanhol Tavares (Mestre Carlinhos) · Escola de Samba Renascer** (`craft`: "Mestre do Saber · Samba"; cômodo: barracão com fantasias, estandarte, surdo, tamborim e apito)
   - Enter: "Essa é a casa do Carlos Romanhol Tavares, o Mestre Carlinhos! Ele é presidente da Escola de Samba Renascer, criada em 1999 aqui em Itamarati de Minas."
   - P: "O Mestre Carlinhos é presidente de qual tipo de grupo?" — ✅ "Escola de samba" 🥁 · "Bumba meu boi" 🐂 · "Folia de Reis" 👑
   - Fact: "Escola de samba! A Renascer, fundada em 1999."
2. **`seu-nerval` — Minerval de Paiva Campos Filho (Seu Nerval) · Viola** (`craft`: "Mestre do Saber · Viola"; cômodo: varanda de casa da roça com violas penduradas, cadeira de palha, fogão a lenha ao fundo)
   - Enter: "Aqui é a casa do Seu Nerval, mestre violeiro! Ele está nos registros do projeto Violas de Minas, mas é mestre de verdade na viola!"
   - P: "Qual instrumento o Mestre Minerval toca na sua folia?" — ✅ "Viola" 🪕 · "Tambor" 🥁 · "Violão" 🎸
   - Fact: "A viola! A viola caipira, com cordas duplas."
3. **`dona-wilma` — Wilma Morais Silva · Museu Arte e Cultura Pedra Branca** (`craft`: "Mestre do Saber · Museu e memória"; cômodo: sala do museu com vitrines, objetos antigos, quadros, pedras brancas)
   - Enter: "Você está no Museu Arte e Cultura Pedra Branca, em Itamarati de Minas! A Dona Wilma é a criadora e cuida de todo esse acervo."
   - P: "Qual é o nome do museu em Itamarati de Minas?" — ✅ "Museu Arte e Cultura Pedra Branca" 🏛️ · "Museu Arte de Itamarati" 🖼️ · "Museu Arte da Usina" ⚙️
   - Fact: "Museu Arte e Cultura Pedra Branca! Criado pela Dona Wilma."

**Cataguases (troca de Mestres)**
- **Manter o Sektor** e **tirar do mapa o Seu Zico e a Dona Rosa**. ⚠️ As gravações deles continuam em `public/vozes/` e são usadas como acerto/erro padrão (`PADRAO` em `vozes.ts`): mantenha esse padrão funcionando (separe a lista de gravações padrão de `MASTER_PLACES`, para não depender das casas estarem no mapa). Não apague nenhum arquivo de áudio.
- Adicionar:
  1. **`alcione-martins` — Alcione Martins · Tecelagem manual** (cômodo: ateliê com tear de madeira, novelos, tapetes, mantas, macramê e biojoias)
     - Enter: "Esse é o ateliê da Alcione Martins, a mestra da tecelagem manual! Ela faz tapetes, mantas, almofadas, bolsas, macramê e biojoias."
     - P: "Onde a Alcione busca inspiração para as suas criações?" — ✅ "Nas paisagens rurais e na Zona da Mata mineira" 🌄 · "Nas cidades mineiras" 🏙️ · "Nos animais da zona rural" 🐄
     - Fact: "Nas paisagens rurais e na Zona da Mata mineira!"
  2. **`adalia-lobo` — Adália dos Santos Barcário Lobo · Mulheres Rurais da Glória** (cômodo: cozinha/sala de reunião comunitária com mesa comprida, cestos, artesanato, quitandas)
     - Enter: "Essa é a casa da Adália! Ela é líder das mulheres rurais do distrito da Glória, em Cataguases, e faz artesanato junto com a comunidade."
     - P: "De qual associação a Adália é representante?" — ✅ "Mulheres Rurais do Distrito da Glória" 👩‍🌾 · "Mulheres Dançarinas de Sereno" 💃 · "Homens Cuidadores de Gado Leiteiro" 🐄
     - Fact: "Das Mulheres Rurais do Distrito da Glória!"
  3. **`joao-de-assis` — João de Assis · Charola de São Sebastião** (cômodo: sala com a bandeira de São Sebastião, caixas, pandeiros, viola, roupas dos bastiões)
     - Enter: "Oi! Essa é a casa do João de Assis, fundador da Charola de São Sebastião do bairro Sol Nascente!"
     - P: "Quais são os elementos da Charola?" — ✅ "Bandeira, cantores, músicos, mestre, contramestre e bastiões" 🚩 · "Peruca, vestidos e cantores" 👗 · "Atabaque, berimbau, corda e capoeiristas" 🪘
     - Fact: "Bandeira, cantores, músicos, mestre e contramestre. Em alguns lugares tem palhaços ou bastiões!"
- Atualize `INTRO` (Cataguases), `NPC_LINES_DAY` e `DOVE_LINES` que citam Seu Zico e Dona Rosa.

**Rua dos Mestres com 6 casas**: cada cidade mostra 6 casas na Rua dos Mestres. As que ainda não têm conteúdo ficam com cadeado ("Em breve"). Em Cataguases: Sektor + 3 novos + 2 "Em breve"; em Leopoldina e Itamarati: 3 jogáveis + 3 "Em breve".

## 3. O cenário de cada cidade: "a mesma mão, outra cidade"

Regra de ouro: **o mapa de Leopoldina e o de Itamarati são o mapa de Cataguases com poucas trocas certeiras**. Mesma câmera, mesma escala, mesmo chão, mesmas árvores, mesmos moradores, mesma pomba, mesmo céu com dia/tarde/noite. Nada de clima diferente, estação do ano ou filtro de cor. A diferença vem de **três assinaturas por cidade**, todas tiradas de coisas reais do lugar, para a criança perceber "é outra cidade" já no primeiro segundo:

1. **A água muda de forma** (mesma geometria `cityRiverX`/`CITY_BRIDGE`, outro desenho).
2. **O horizonte muda de silhueta** (camada `Backdrop`, em parallax).
3. **A vida do lugar muda** (um bicho, um movimento e um som que só existem ali).

Cataguases fica como está (Rio Pomba + Ponte Metálica, serras, pombas).

### Leopoldina — "a cidade da torre alta e das pedras"
- **Água:** no lugar do rio largo, o **Ribeirão Feijão Cru**: um córrego mais estreito, de margens de pedra, atravessado por uma **pontezinha de pedra em arco** (no lugar da ponte metálica). Água com brilhinhos, mais rasa e clara, com pedrinhas aparecendo.
- **Horizonte:** a silhueta da **torre da Catedral** aparecendo no alto da serra do fundo (em parallax, como um marco que se vê de qualquer lugar do mapa), e um morro mais alto de um lado: a **Serra dos Barbosas**, com uma casinha e uma bandeirinha de Folia no topo.
- **Chão:** o trecho do mapa perto da Rua das Pedras troca a terra batida por **calçamento de pedras irregulares com uma canaleta de água no meio** (a água corre de verdade, animada).
- **Praça central:** sai o chafariz, entra a **Praça Félix Martins** com a **concha acústica** (com o painel de azulejos azuis "A Lenda do Feijão Cru", de Funchal Garcia, sugerido em pixels) e barraquinhas coloridas da **feirinha de artesanato**.
- **Vida:** **assum-pretos** (pássaro preto pequeno) pousando e voando em vez de parte dos passarinhos, uma homenagem ao Grupo Assum Preto. De vez em quando o **sino da Catedral** toca (`sfx('bell')`) e um bando de pássaros sai da torre. À tarde, um morador toca sanfona na concha.
- **Detalhe de cor:** entre as árvores comuns, alguns **ipês roxos** floridos, com florzinhas caindo (usa o mesmo sistema de "folhas caindo").

### Itamarati de Minas — "a cidade da água que vira luz"
- **Água:** o rio se abre numa **represa** (lago largo e calmo) num canto do mapa, com o **Píer** de madeira entrando na água e uma canoa/caiaque passando devagar. A travessia é uma passarela de madeira.
- **Horizonte:** a **Cachoeira Poeira d'Água** descendo pela serra do fundo, animada, com uma **névoa brilhante** ("poeira d'água") e, quando há sol, um **arco-íris** pequenininho que aparece e some. Perto da represa, o casarão da **Usina Maurício** com o cano grande (tubulação forçada) descendo o morro.
- **Mata:** Itamarati tem natureza preservada: as bordas do mapa com **mata mais densa** (mais árvores, mais variedade de verdes, uma trilha ecológica de terra saindo do mapa).
- **Entrada:** a criança chega passando pelo **Pórtico Zé Felson**, no começo do caminho principal, com uma faixa "Bem-vindo a Itamarati de Minas!" que balança.
- **Vida:** **garças brancas** na beira da represa (tocáveis: levantam voo), peixinhos pulando na água, **bandeirinhas** coloridas balançando na Rua Coberta e, à noite, as luzes da usina e da Rua Coberta acendendo uma a uma (lembrando que a água vira luz). Som de água de fundo perto da cachoeira (ex.: `splash` suave e espaçado).

## 4. Pixel art dos pontos focais (mapa + cena)

Cada ponto focal novo precisa de **dois desenhos**: o prédio no mapa (`MapLandmarks.tsx`, tamanho dos atuais) e a **cena própria** (`<Id>Scene.tsx` em `pages/cidade`, registrada em `SCENES` no `PlaceVisit.tsx`), no nível das cenas de Cataguases: fundo detalhado, 6 a 10 objetos tocáveis com reação animada, som e balão da Pomba com a dica, "descobertas" salvas (`getFound`/`saveFound`), moradores e hora do dia.

**Pesquise fotos reais de cada lugar** (Wikipedia/Wikimedia Commons, site da Prefeitura, Google Maps/Street View, Instagram de turismo, folder "Rota Luz de Minas" da Energisa) e use-as como referência de forma, proporção, cor e detalhes. **Não copie imagens**: redesenhe em pixel art. Se não tiver acesso à internet, use as descrições abaixo e deixe um comentário `// TODO: conferir com foto` no desenho.

| Lugar | Referência visual | Ideias de toque/animação na cena |
|---|---|---|
| Catedral de São Sebastião | Igreja grande, sede da Diocese de Leopoldina, com **torre bem alta** (é a marca dela; confira o formato com foto) | sino que balança e toca, vitral que brilha, porta que abre, pombas na torre, imagem de São Sebastião |
| Casa da Memória | Casarão antigo perto da Praça Félix Martins | livro gigante que abre e mostra figuras do passado, fotos antigas em sépia, relógio de parede, baú |
| Monumento à Princesa Leopoldina | Monumento em homenagem à Princesa Leopoldina (filha de Dom Pedro II); confirme se é busto ou estátua e onde fica | plaquinha que acende o nome, flores no pedestal, pombo que pousa na cabeça |
| Centro Cultural Mauro de Almeida | Prédio público antigo (era o **Fórum**), com escadaria e fachada clássica | quadros da exposição que mudam, estante de livros, martelo de juiz antigo numa vitrine |
| Praça Félix Martins | Árvores, caminhos, **concha acústica** com painel de azulejos "A Lenda do Feijão Cru", feirinha de artesanato | concha com músico, barracas de artesanato, painel de azulejos que brilha, banco, pipoqueiro |
| Rua das Pedras (Piacatuba) | Calçamento de pedras do século XIX, **casarões antigos** e um fio de água correndo no meio da rua | água descendo pela canaleta, folha que desce na água, pedras que fazem "toc", janelas que abrem |
| Torre da Cruz Queimada (Piacatuba) | Torre construída para proteger a **cruz original** que, conta a tradição, resistiu ao fogo; lugar de romaria | velinhas, fitas de promessa, cruz escurecida que brilha de leve, sino |
| Museu Parque Usina Maurício | Antiga usina hidrelétrica (uma das primeiras do Brasil, de 1908) em reserva natural (RPPN); galpão com **máquinas antigas**, represa, trilha | turbina e engrenagens girando, lâmpada que acende quando a água passa (`zap`), alavanca, painel de relógios |
| Cachoeira Poeira d'Água | Queda d'água entre pedras, mata em volta | névoa, arco-íris, pedra de pular, sapo (`ribbit`), borboletas |
| Píer da Represa | Deck de madeira sobre a represa, caiaque, pescaria | vara de pescar, peixe pulando (`splash`), garça, caiaque passando |
| Pórtico Zé Felson | Portal de boas-vindas na entrada da cidade | faixa de boas-vindas balançando, carro que buzina ao passar (`honk`), moradores acenando |
| Rua Coberta | Rua com cobertura onde há passeio e eventos | bandeirinhas, barraquinhas, criança brincando, música (`musica`), luzes à noite |

Sprites dos Mestres: mesmo tamanho e animação (piscar, respirar, acenar) dos atuais em `Mestres.tsx`, cada um com o objeto do ofício na mão (bandeira da Folia, tambor, viola, estandarte, novelo/tear etc.).

## 5. Ordem de trabalho e entrega

Faça por etapas, rodando `npm run typecheck` e `npm run build` ao fim de cada uma:
1. Arquitetura de várias cidades + escolha da cidade + rotas (Cataguases igual a antes).
2. Conteúdo (seção 2) em todas as cidades, com cenas provisórias usando o `PlaceScene` padrão.
3. Mapas de Leopoldina e Itamarati com as assinaturas da seção 3.
4. Prédios dos pontos focais no mapa e casas/sprites/cômodos dos Mestres.
5. Cenas próprias de cada ponto focal (seção 4).
6. `npm run roteiro`, README atualizado.

Abra o jogo (`npm run dev`) e confira em tela de celular e de computador, nos três horários (`?hora=dia`, `?hora=tarde`, `?hora=noite`): andar, atravessar a água, entrar em cada lugar, responder certo e errado, voltar ao mapa certo. No fim, liste o que foi feito, o que ficou com `TODO: conferir com foto` e quais falas novas precisam ser gravadas.
