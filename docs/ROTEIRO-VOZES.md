# Roteiro de vozes

> Gerado a partir do jogo (`npm run roteiro`). Não edite à mão: mude a fala no código e gere de novo.

São 135 falas. As variantes gravadas por menina e menino acompanham o personagem no jogo. Quando a variante escolhida está ausente, o jogo pode usar uma gravação comum.

## Como gravar

- **Um arquivo por fala**, com o nome exato da coluna "Arquivo" (ex.: `entrada.mp3`). Vale `.mp3`, `.m4a` (gravador do Windows e iPhone), `.opus` (áudio do WhatsApp), `.ogg` ou `.wav`.
- A gravação da menina vai em `public/vozes/menina/<pasta>/` e a do menino em `public/vozes/menino/<pasta>/`. O nome da pasta aparece no título de cada personagem, abaixo.
- **Pomba:** cada lugar tem a sua pasta dentro de `pomba` (ex.: `public/vozes/menina/pomba/ponte/`), com um áudio da pergunta (`pergunta-1`, `pergunta-2`...) e um da resposta certa (`resposta-1`, `resposta-2`...). O número é a ordem da pergunta no lugar.
- **Acerto nos lugares.** A Pomba usa as gravações de acerto comuns. As falas chamadas `acerto-para-menina` se dirigem à personagem menina. O jogo também pode recorrer às gravações de acerto e erro dos Mestres do Saber.
- Pode gravar no celular, num lugar silencioso, com o aparelho a um palmo da boca.
- Fale **devagar e bem claro**: quem escuta também são crianças aprendendo a ler.
- Deixe só um respiro de silêncio no começo e no fim. Se errar, grave a fala inteira de novo.
- Enquanto uma fala não tem gravação, ela fica **em silêncio** (só o texto na tela). A voz de IA de todas as falas já está pronta em `public/vozes/ia/` e liga com `VOZ_IA = true` em `src/lib/cidade.ts`; a gravação da criança sempre passa na frente.
- As colunas “Menina” e “Menino” mostram a gravação disponível para cada personagem. “Comum” indica um MP3 que ambos podem ouvir, na pasta `public/vozes/comum/`.

## Pomba (narradora dos lugares) (pasta `pomba`)

**Como fala:** A pombinha guia, alegre e animada, que passeia com a criança pela cidade.

### Em todos os lugares

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `dica.mp3` | Toque nas coisas para descobrir! |  |  |

### Quando acerta

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `acerto-1.mp3` | Boa, você acertou! | comum | comum |
| `acerto-2.mp3` | Muito bem! Você está craque nessa aventura! | gravada |  |
| `acerto-para-menina-1.mp3` | Uau, você é muito esperta! | gravada |  |
| `acerto-para-menina-2.mp3` | Aí sim, garota, você acertou! | gravada |  |

### Praça Santa Rita (pasta `pomba/santa-rita`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `santa-rita/pergunta-1.mp3` | Qual é o nome desta praça? |  |  |
| `santa-rita/resposta-1.mp3` | Santa Rita! A santa das rosas. |  |  |
| `santa-rita/pergunta-2.mp3` | O que tem no alto da torre? |  |  |
| `santa-rita/resposta-2.mp3` | Uma cruz! E lá dentro mora o sino. |  |  |
| `santa-rita/pergunta-3.mp3` | O povo vem na praça pra fazer o quê? |  |  |
| `santa-rita/resposta-3.mp3` | Encontrar os amigos! A praça é o coração da cidade. |  |  |

### Ponte Metálica (pasta `pomba/ponte`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `ponte/pergunta-1.mp3` | Por que a Ponte Metálica de Cataguases é considerada importante para a história da cidade? | gravada | gravada |
| `ponte/resposta-1.mp3` | Porque ela ajudou a ligar diferentes partes da cidade, facilitando a passagem de pessoas e mercadorias e contribuindo para o desenvolvimento de Cataguases. | gravada | gravada |
| `ponte/pergunta-2.mp3` | O que mudou na vida das pessoas depois da construção da Ponte Metálica? | gravada | gravada |
| `ponte/resposta-2.mp3` | Ficou mais fácil de viajar, trabalhar e estudar. | gravada | gravada |

### Museu Energisa (pasta `pomba/museu`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `museu/pergunta-1.mp3` | Por que é importante conhecer a história da eletricidade em Cataguases? | gravada | gravada |
| `museu/resposta-1.mp3` | Porque entendemos como as invenções e os conhecimentos ajudaram a transformar a vida das pessoas. | gravada | gravada |
| `museu/pergunta-2.mp3` | Como a chegada da energia elétrica ajudou as pessoas de Cataguases no dia a dia? | gravada | gravada |
| `museu/resposta-2.mp3` | A energia elétrica permitiu iluminar casas e ruas, além de ajudar no funcionamento de máquinas, escolas, comércios e fábricas, tornando a vida das pessoas mais fácil e segura. | gravada | gravada |

### Estação Cataguases (pasta `pomba/estacao`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `estacao/pergunta-1.mp3` | O que podemos aprender ao conhecer a história da Estação Ferroviária de Cataguases? | gravada | gravada |
| `estacao/resposta-1.mp3` | Podemos entender como o trem ajudou no desenvolvimento da cidade. | gravada | gravada |
| `estacao/pergunta-2.mp3` | Como a estação ajudou as pessoas a conhecerem novas culturas e costumes? | gravada | gravada |
| `estacao/resposta-2.mp3` | Porque permitiu a chegada e a saída de pessoas, favorecendo a troca de experiências, ideias e tradições. | gravada | gravada |

### Chácara Dona Catarina (pasta `pomba/chacara`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `chacara/pergunta-1.mp3` | Por que a Chácara Catarina é um lugar especial para a cidade? |  | gravada |
| `chacara/resposta-1.mp3` | Porque guarda histórias antigas, mostra tradições e é um espaço de encontro para aprender e brincar. |  | gravada |
| `chacara/pergunta-2.mp3` | Como a Chácara Catarina ajuda a preservar a história da cidade? |  | gravada |
| `chacara/resposta-2.mp3` | Guardando memórias, objetos antigos e mostrando como as pessoas viviam no passado. |  | gravada |

### Centro Cultural Humberto Mauro (pasta `pomba/cultural`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `cultural/pergunta-1.mp3` | O que as crianças podem aprender ao visitar o Centro Cultural Humberto Mauro? | gravada | gravada |
| `cultural/resposta-1.mp3` | Elas podem aprender sobre cinema, arte, história e a importância da cultura para a comunidade. | gravada | gravada |
| `cultural/pergunta-2.mp3` | O que o Humberto Mauro nos ensina sobre o cinema? | gravada | gravada |
| `cultural/resposta-2.mp3` | O cinema ajuda a contar histórias, preservar memórias e levar a cultura de um povo para todo o mundo! | gravada | gravada |

### Memorial Nanzita (pasta `pomba/nanzita`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `nanzita/pergunta-1.mp3` | O que tem na parede de baixo da casa? |  |  |
| `nanzita/resposta-1.mp3` | Um painel enorme, feito de azulejos! |  |  |
| `nanzita/pergunta-2.mp3` | Que bicho aparece no painel? |  |  |
| `nanzita/resposta-2.mp3` | Um burrinho, carregando a carga nas costas! |  |  |
| `nanzita/pergunta-3.mp3` | Quem morava nesta casa? |  |  |
| `nanzita/resposta-3.mp3` | A artista Nanzita! Hoje a casa guarda a arte dela. |  |  |

### Painel do Educandário (pasta `pomba/educandario`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `educandario/pergunta-1.mp3` | Que bicho voa no painel? |  |  |
| `educandario/resposta-1.mp3` | Pombas! Brancas e azuis, voando juntas. |  |  |
| `educandario/pergunta-2.mp3` | Do que é feito o painel? |  |  |
| `educandario/resposta-2.mp3` | De azulejos! Cada quadradinho foi pintado. |  |  |
| `educandario/pergunta-3.mp3` | Onde esta obra de arte foi feita? |  |  |
| `educandario/resposta-3.mp3` | Na parede! A arte faz parte do prédio. |  |  |

### Prédio Sicredi (pasta `pomba/sicredi`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `sicredi/pergunta-1.mp3` | Hoje é o Sicredi. E antes, o que era? |  |  |
| `sicredi/resposta-1.mp3` | Um hotel! O Grande Hotel Villas. |  |  |
| `sicredi/pergunta-2.mp3` | Qual é a cor do prédio? |  |  |
| `sicredi/resposta-2.mp3` | Verde, com enfeites brancos! |  |  |
| `sicredi/pergunta-3.mp3` | Onde fica o prédio do Sicredi? |  |  |
| `sicredi/resposta-3.mp3` | No centro da cidade! Todo mundo repara nele. |  |  |

### Catedral de São Sebastião (pasta `pomba/catedral`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `catedral/pergunta-1.mp3` | Qual é o nome do santo homenageado na Catedral? |  |  |
| `catedral/resposta-1.mp3` | São Sebastião! E a torre da Catedral é bem alta. |  |  |

### Casa da Memória (pasta `pomba/casa-memoria`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `casa-memoria/pergunta-1.mp3` | Para que serve a Casa da Memória? |  |  |
| `casa-memoria/resposta-1.mp3` | Para guardar e contar histórias da cidade! É como um livro gigante de Leopoldina. |  |  |

### Centro Cultural Mauro de Almeida (pasta `pomba/centro-cultural-mauro`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `centro-cultural-mauro/pergunta-1.mp3` | O que podemos encontrar no Centro Cultural? |  |  |
| `centro-cultural-mauro/resposta-1.mp3` | Exposições e atividades culturais! E o prédio já foi o Fórum da cidade. |  |  |

### Monumento à Princesa Leopoldina (pasta `pomba/princesa-leopoldina`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `princesa-leopoldina/pergunta-1.mp3` | Em homenagem a quem nossa cidade recebeu o nome de Leopoldina? |  |  |
| `princesa-leopoldina/resposta-1.mp3` | À Princesa Leopoldina! Ela era filha do Imperador Dom Pedro II. |  |  |

### Praça Félix Martins (pasta `pomba/praca-felix-martins`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `praca-felix-martins/pergunta-1.mp3` | Como se chama o espaço da praça usado para apresentações? |  |  |
| `praca-felix-martins/resposta-1.mp3` | Concha acústica! É lá que acontecem as apresentações. |  |  |

### Rua das Pedras (pasta `pomba/rua-das-pedras`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `rua-das-pedras/pergunta-1.mp3` | De que material é feito o antigo calçamento da Rua das Pedras? |  |  |
| `rua-das-pedras/resposta-1.mp3` | De pedras! Colocadas uma a uma, há mais de 100 anos. |  |  |

### Torre da Cruz Queimada (pasta `pomba/cruz-queimada`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `cruz-queimada/pergunta-1.mp3` | O que está guardado dentro da Torre da Cruz Queimada? |  |  |
| `cruz-queimada/resposta-1.mp3` | Uma cruz histórica! Conta a tradição que ela resistiu ao fogo. |  |  |

### Museu Parque Usina Maurício (pasta `pomba/usina-mauricio`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `usina-mauricio/pergunta-1.mp3` | Para que servia a água na antiga usina? |  |  |
| `usina-mauricio/resposta-1.mp3` | Para produzir energia elétrica! A força da água girava as máquinas. |  |  |

### Cachoeira Poeira d'Água (pasta `pomba/cachoeira-poeira`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `cachoeira-poeira/pergunta-1.mp3` | O que encontramos caindo entre as pedras? |  |  |
| `cachoeira-poeira/resposta-1.mp3` | A água! Ela cai pelas pedras e faz uma poeirinha de água no ar. |  |  |

### Píer da Represa (pasta `pomba/pier-represa`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `pier-represa/pergunta-1.mp3` | O que podemos observar no píer? |  |  |
| `pier-represa/resposta-1.mp3` | A natureza! A represa, as árvores e os bichos, bem de pertinho. |  |  |

### Pórtico Zé Felson (pasta `pomba/portico-ze-felix`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `portico-ze-felix/pergunta-1.mp3` | O que o pórtico representa para quem chega à cidade? |  |  |
| `portico-ze-felix/resposta-1.mp3` | Boas-vindas! O pórtico recebe com carinho quem chega a Itamarati de Minas. |  |  |

### Rua Coberta (pasta `pomba/rua-coberta`)

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `rua-coberta/pergunta-1.mp3` | O que podemos fazer na Rua Coberta? |  |  |
| `rua-coberta/resposta-1.mp3` | Passear, brincar e encontrar os amigos! É um lugar de encontro. |  |  |

## Alcione · Cataguases (pasta `alcione-martins`)

**Como fala:** Uma artesã tranquila e caprichosa, que fala com carinho das paisagens da roça e das cores dos fios.

### Quando a criança entra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `entrada.mp3` | Você já ouviu falar da mestra Alcione Martins? Ela é uma artista que atua com tecidos, macramê e biojoias, utilizando barbantes, linhas, bucha e fibras naturais… |  | gravada |

### Quando acerta

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `acerto-1.mp3` | Isso mesmo! Que capricho! |  |  |

### Quando erra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `erro-1.mp3` | Quase! Vem ver no tear. |  |  |

### Perguntas e curiosidades

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `inspiracao-pergunta.mp3` | Você sabe quais referências a Alcione utiliza como fonte de inspiração nas suas criações? |  | gravada |
| `inspiracao-curiosidade.mp3` | Suas referências são paisagens rurais e a Zona da Mata mineira… |  | gravada |

## Sektor · Cataguases (pasta `sektor`)

**Como fala:** Um rapaz animado do Hip Hop. Fala com ritmo e alegria, como quem está numa roda de dança.

### Quando a criança entra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `entrada.mp3` | Oi! Você entrou no estúdio do Sektor. Bora pro desafio? |  | gravada |

### Quando acerta

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `acerto-1.mp3` | Acertou na batida, resposta garantida! |  | gravada |
| `acerto-2.mp3` | É nóis! Cê manja muito! |  | gravada |

### Quando erra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `erro-1.mp3` | Errar faz parte do rolê. Bora aprender! |  | gravada |
| `erro-2.mp3` | Sem estresse! Se liga que eu te explico. |  | gravada |

### Perguntas e curiosidades

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `elementos-pergunta.mp3` | O Hip Hop tem uns elementos que andam sempre juntos. Sabe um deles? |  | gravada |
| `elementos-curiosidade.mp3` | O Hip Hop tem DJ, MC, breaking e grafite. E o quinto elemento: o conhecimento! |  | gravada |
| `grafite-pergunta.mp3` | Olha esse muro colorido atrás de mim! Sabe o que é o grafite? |  | gravada |
| `grafite-curiosidade.mp3` | Grafite é arte pintada no muro! Mas antes tem que pedir licença pro dono do muro. |  | gravada |
| `origem-pergunta.mp3` | O Hip Hop rodou o mundo até chegar aqui. Sabe onde ele nasceu? |  | gravada |
| `origem-curiosidade.mp3` | Nasceu em Nova York, nas festas de rua, lá nos anos 1970. Depois chegou no Brasil! |  | gravada |
| `freeze-pergunta.mp3` | No breaking tem um passo em que a gente fica paradinho, igual estátua. Qual é? |  | gravada |
| `freeze-curiosidade.mp3` | É o freeze: congelar numa pose! O breaking já foi até esporte nas Olimpíadas. |  | gravada |

## Adália · Cataguases (pasta `adalia-lobo`)

**Como fala:** Uma líder da roça, firme e carinhosa, que fala com orgulho do trabalho das mulheres da comunidade.

### Quando a criança entra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `entrada.mp3` | Essa é a casa da Adália! Ela é líder das mulheres rurais do distrito da Glória, em Cataguases, e faz artesanato junto com a comunidade. |  |  |

### Quando acerta

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `acerto-1.mp3` | Muito bem! Juntas a gente vai longe! |  |  |

### Quando erra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `erro-1.mp3` | Quase! Escuta só. |  |  |

### Perguntas e curiosidades

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `associacao-pergunta.mp3` | De qual associação a Adália é representante? |  |  |
| `associacao-curiosidade.mp3` | Das Mulheres Rurais do Distrito da Glória! |  |  |

## João de Assis · Cataguases (pasta `joao-de-assis`)

**Como fala:** Um mestre de Charola, respeitoso e alegre, que fala como quem puxa a cantoria.

### Quando a criança entra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `entrada.mp3` | Oi! Essa é a casa de João de Assis, fundador da Charola de São Sebastião, no bairro Sol Nascente. | gravada | gravada |

### Quando acerta

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `acerto-1.mp3` | Viva São Sebastião! Acertou! |  |  |

### Quando erra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `erro-1.mp3` | Quase! Escuta que eu explico. |  |  |

### Perguntas e curiosidades

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `elementos-pergunta.mp3` | Quais os elementos característicos da Charola? | gravada | comum |
| `elementos-curiosidade.mp3` | Bandeira, cantores, músicos, mestre e contramestre. Em algumas regiões, há palhaços ou bastiões. | gravada | gravada |

## Renata · Leopoldina (pasta `renata-assum-preto`)

**Como fala:** Uma professora de artes animada e acolhedora, que fala com alegria de dança e de cultura brasileira.

### Quando a criança entra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `entrada.mp3` | Olá! Aqui mora Renata Lima e Arantes, professora de artes e fundadora do Grupo Folclórico Assum Preto. O grupo pesquisa, registra e divulga manifestações da cultura brasileira por meio de dança, música, poesia e linguagem cênica. | gravada |  |

### Quando acerta

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `acerto-1.mp3` | Isso! Que beleza, vamos dançar! |  |  |

### Quando erra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `erro-1.mp3` | Quase! Vem que eu te conto. |  |  |

### Perguntas e curiosidades

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `grupo-pergunta.mp3` | O Grupo Assum Preto é um grupo de qual manifestação artística? | gravada |  |
| `grupo-curiosidade.mp3` | Grupo de dança! | comum | comum |

## Amaury · Leopoldina (pasta `amaury-perola-negra`)

**Como fala:** Um produtor musical animado, que fala com ritmo e orgulho do projeto com as crianças e os jovens.

### Quando a criança entra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `entrada.mp3` | Esse é o espaço do Amaury, coordenador e produtor musical do Projeto Pérola Negra. Aqui crianças e jovens dançam e celebram a identidade negra! |  |  |

### Quando acerta

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `acerto-1.mp3` | Acertou! Isso é Pérola Negra! |  |  |

### Quando erra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `erro-1.mp3` | Quase! Presta atenção que eu explico. |  |  |

### Perguntas e curiosidades

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `participantes-pergunta.mp3` | Que tipo de participantes formam o Grupo Pérola Negra? |  |  |
| `participantes-curiosidade.mp3` | Crianças e jovens! Dançando juntos com a comunidade. |  |  |

## Folião da Serra · Leopoldina (pasta `folia-serra-barbosas`)

**Como fala:** Um folião da roça, alegre e respeitoso, que fala como quem chega cantando na casa dos outros.

### Quando a criança entra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `entrada.mp3` | Aqui na Serra dos Barbosas, há mais de 100 anos, nasceu a primeira Folia de Reis de Leopoldina! Hoje ela também é chamada de Folia dos Medeiros. |  |  |

### Quando acerta

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `acerto-1.mp3` | Ô de casa! Acertou! |  |  |

### Quando erra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `erro-1.mp3` | Quase! Escuta a Folia. |  |  |

### Perguntas e curiosidades

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `serra-pergunta.mp3` | De qual serra é a Folia mais antiga de Leopoldina? |  |  |
| `serra-curiosidade.mp3` | Da Serra dos Barbosas! É a Folia de Reis mais antiga de Leopoldina. |  |  |

## Mestre Carlinhos · Itamarati de Minas (pasta `mestre-carlinhos`)

**Como fala:** Um mestre de samba alegre e acolhedor, que fala com ritmo, como quem puxa a bateria.

### Quando a criança entra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `entrada.mp3` | Essa é a casa do Carlos Romanhol Tavares, o Mestre Carlinhos! Ele é presidente da Escola de Samba Renascer, criada em 1999 aqui em Itamarati de Minas. |  |  |

### Quando acerta

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `acerto-1.mp3` | Acertou! Samba no pé! |  |  |

### Quando erra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `erro-1.mp3` | Quase! Escuta que eu te conto. |  |  |

### Perguntas e curiosidades

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `agremiacao-pergunta.mp3` | O Mestre Carlinhos é presidente de qual tipo de grupo? |  |  |
| `agremiacao-curiosidade.mp3` | Escola de samba! A Renascer, fundada em 1999. |  |  |

## Seu Nerval · Itamarati de Minas (pasta `seu-nerval`)

**Como fala:** Um violeiro da roça, calmo, que fala devagar e com carinho, no jeitinho mineiro.

### Quando a criança entra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `entrada.mp3` | Aqui é a casa do Seu Nerval, mestre e violeiro. Faz parte dos registros do projeto Violas de Minas, mas seu mestrado vai muito além dos papéis. Ele é um verdadeiro mestre da viola. | gravada |  |

### Quando acerta

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `acerto-1.mp3` | Ô beleza! Acertou! |  |  |

### Quando erra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `erro-1.mp3` | Uai, quase! Escuta só. |  |  |

### Perguntas e curiosidades

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `instrumento-pergunta.mp3` | Qual instrumento o Mestre Nerval toca na sua folia? | gravada |  |
| `instrumento-curiosidade.mp3` | Viola! | comum | comum |

## Dona Wilma · Itamarati de Minas (pasta `dona-wilma`)

**Como fala:** Uma senhora carinhosa e orgulhosa do museu, que fala devagar, como quem mostra um tesouro.

### Quando a criança entra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `entrada.mp3` | Você está no Museu Arte e Cultura Pedra Branca, em Itamarati de Minas! A Dona Wilma é a criadora e cuida de todo esse acervo. |  |  |

### Quando acerta

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `acerto-1.mp3` | Muito bem! Que memória boa! |  |  |

### Quando erra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `erro-1.mp3` | Quase! Olha só que eu te mostro. |  |  |

### Perguntas e curiosidades

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `museu-pergunta.mp3` | Qual é o nome do museu em Itamarati de Minas? |  |  |
| `museu-curiosidade.mp3` | Museu Arte e Cultura Pedra Branca! Criado pela Dona Wilma. |  |  |

## Seu Zico (acerto e erro padrão) (pasta `seu-zico`)

**Como fala:** Um vovô da roça, calmo e brincalhão. Pode engrossar um pouquinho a voz e falar devagar, sem pressa.

### Quando acerta

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `acerto-1.mp3` | Ô trem bão! Acertou! |  |  |

### Quando erra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `erro-1.mp3` | Uai, quase! Escuta só. |  |  |

## Dona Rosa (acerto e erro padrão) (pasta `dona-rosa`)

**Como fala:** Uma vovó carinhosa. Fala devagar e com doçura, como quem conversa com um netinho.

### Quando acerta

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `acerto-1.mp3` | Muito bem, minha flor! | gravada |  |

### Quando erra

| Arquivo | Fala | Menina | Menino |
| --- | --- | --- | --- |
| `erro-1.mp3` | Quase, meu anjo! Escuta só. | gravada |  |
