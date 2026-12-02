# Territórios

**Onde a cultura cresce com você!** Jogo educativo para crianças: a criança cria um personagem, escolhe uma cidade da Zona da Mata mineira (**Cataguases**, **Leopoldina** ou **Itamarati de Minas**), explora o mapa, visita pontos turísticos reais e conversa com os Mestres do Saber da cultura popular. As falas são gravadas por crianças, em versão de menina e de menino.

As três cidades usam o mesmo mapa-base e a mesma pixel arte; cada uma tem a sua "assinatura" (veja `src/lib/cidades.ts`):

| | Água | Horizonte | Vida |
|---|---|---|---|
| Cataguases | Rio Pomba e a Ponte Metálica | serras | pombas |
| Leopoldina | Ribeirão Feijão Cru, de pedra, com a pontezinha em arco | torre da Catedral e a Serra dos Barbosas com a bandeira da Folia | assum-pretos, sino da Catedral, ipês roxos |
| Itamarati de Minas | represa da Usina Maurício com o píer | Cachoeira Poeira d'Água com névoa e arco-íris | garças, peixes pulando, ipês amarelos, luzes que acendem uma a uma |

Projeto separado do [Multiverso RPV](https://github.com/Mk7zz/Multiverso-RPV), de onde veio (pasta `web/src/pages/cidade` e as peças que ela usa). Não precisa de servidor nem de banco: é um site estático (React 19 + Vite + TypeScript), e o progresso fica no navegador.

## Como rodar

Requer Node.js 22.13 ou superior.

```bash
npm install
npm run dev        # http://localhost:5174
```

| Comando | Para que serve |
|---|---|
| `npm run dev` | Site em modo de desenvolvimento |
| `npm run build` | Checagem de tipos e build em `dist/` |
| `npm run preview` | Abre o build de `dist/` |
| `npm run typecheck` | Só a checagem de tipos |
| `npm run roteiro` | Gera `docs/ROTEIRO-VOZES.md` com todas as falas e o que já foi gravado |
| `npm run vozes-ia` | Gera a voz de IA (vozes neurais, via `edge-tts`) das falas em `public/vozes/ia/`. Rode depois de mudar algum texto. Precisa de Python e `python -m pip install edge-tts` |

`?hora=dia`, `?hora=tarde` ou `?hora=noite` na URL fixam a hora do dia das cenas.

## Telas

| Rota | Tela |
|---|---|
| `/` | Tela de início |
| `/personagem` | Criador de personagem (menina/menino, pele, cabelo, roupa, cores) |
| `/cidades` | Escolha da cidade (cartões-postais) |
| `/mapa/:cidade` | Mapa de uma cidade: `cataguases`, `leopoldina`, `itamarati` (`/mapa` abre a última escolhida) |
| `/lugar/:id` | Cena de um ponto turístico. Cataguases: `santa-rita`, `ponte`, `museu`, `estacao`, `chacara`, `cultural`, `nanzita`, `educandario`, `sicredi`. Leopoldina: `catedral`, `casa-memoria`, `centro-cultural-mauro`, `princesa-leopoldina`, `praca-felix-martins`, `rua-das-pedras`, `cruz-queimada` (o Museu Espaço dos Anjos aparece com cadeado). Itamarati: `usina-mauricio`, `cachoeira-poeira`, `pier-represa`, `portico-ze-felix`, `rua-coberta` |
| `/mestre/:id` | Casa de um Mestre do Saber. Cataguases: `alcione-martins`, `sektor`, `adalia-lobo`, `joao-de-assis`. Leopoldina: `renata-assum-preto`, `amaury-perola-negra`, `folia-serra-barbosas`. Itamarati: `mestre-carlinhos`, `seu-nerval`, `dona-wilma` |

O Seu Zico e a Dona Rosa saíram do mapa, mas as gravações deles continuam: são o acerto/erro padrão do jogo (`PADRAO` em `src/lib/vozes.ts`).

## Estrutura

```
src/
  pages/cidade/     telas do jogo, uma cena por ponto turístico (base comum em sceneKit.tsx;
                    as cenas de Leopoldina e Itamarati usam o motor TownScene.tsx)
  components/       mapa (CityWorld), construções (MapLandmarks, NewLandmarks), Mestres e casas
                    (Mestres, MestreHouses, NewMestreHouses), personagem, ícones e cenário em pixel-art
  lib/cidades.ts    as cidades: nome, tema do cenário, falas da Pomba e dos moradores
  lib/cidade.ts     lugares de Cataguases, perguntas, pontos e sons
  lib/conteudo/     lugares, Mestres e perguntas de Leopoldina e de Itamarati de Minas
  lib/vozes.ts      qual gravação toca em cada fala
  lib/personagem.ts personagem salvo no navegador
public/vozes/       gravações: vozes/<menina|menino>/<pomba|id-do-mestre>/ e a voz de IA em vozes/ia/
scripts/            gerador do roteiro de vozes
docs/               roteiro de vozes e falas da Pomba para gravar
```

## Publicar

O `vercel.json` já está pronto: importe o repositório na Vercel e ela usa `npm run build` e publica `dist/`.
