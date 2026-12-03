# Integração de áudio em Territórios RPV

3 de dezembro de 2026

## Inventário e cobertura

| Medida | Resultado |
| --- | ---: |
| Originais recebidos | 20 |
| Duplicatas exatas por SHA-256 | 2 |
| Gravações únicas transcritas | 18 de 18 |
| Duração única original | 156,797 s |
| Unidades de fala em MP3 | 19 |
| Saídas recortadas e recodificadas | 5 |
| MP3 tratados reaproveitados byte a byte | 14 |
| Unidades integradas | 19 |
| Unidades aguardando associação ao jogo | 0 |

As duplicatas eram as cópias `(1)` de `audio_07` e `audio_17`. Os 18 hashes canônicos conferem com os originais recebidos. O [manifesto](audio_manifest.json) contém nomes originais, hashes, duração, intervalos de origem, segmentos e palavras do reconhecimento, medições, rotas de reprodução e motivos para revisão. Os originais foram preservados no pacote de entrada.

| Cidade ou uso | Evento | MP3 |
| --- | --- | ---: |
| Cataguases | Ateliê da Alcione, entrada, pergunta e resposta | 3 |
| Cataguases | Casa de João de Assis, entrada, pergunta e resposta em duas tomadas | 6 |
| Leopoldina | Casa da Renata, entrada, pergunta e resposta | 3 |
| Itamarati de Minas | Casa do Seu Nerval, entrada, pergunta e resposta | 3 |
| Três cidades | Pomba, acerto nos quizzes dos pontos turísticos | 4 |

O cruzamento abrangeu os 21 pontos turísticos ativos, os 10 Mestres do Saber, os diálogos do mapa e os feedbacks. O lote trouxe falas específicas dos quatro mestres acima. O Museu Energisa (`museu`), a Casa da Memória (`casa-memoria`) e o Museu Parque Usina Maurício (`usina-mauricio`) recebem o acerto genérico quando o jogador responde corretamente. O lote trouxe zero introduções, perguntas ou respostas próprias de pontos turísticos.

## Falas integradas e ordem

Nas casas, a entrada é a primeira fala. A pergunta toca na abertura do quiz. A resposta toca após a escolha do jogador e depois do feedback, quando essa fala estiver disponível. A coluna de ordem identifica a etapa do mestre. Os acertos da Pomba são alternativas entre si, usadas somente depois de uma resposta correta. Os elogios que dizem “esperta” ou “garota” se dirigem à personagem menina.

| Gravação | Mestre ou uso | Ordem | Voz indicada | Transcrição contextual |
| --- | --- | ---: | --- | --- |
| 01 | João de Assis | 3 | Infantil feminina | Bandeira, cantores, instrumentistas, mestre, contramestre e, em algumas regiões, palhaços ou bastiões. |
| 02, entrada | João de Assis | 1 | Infantil feminina | Oi, essa é a casa de João de Assis, fundador da Charola de São Sebastião, no bairro Sol Nascente. |
| 02, pergunta | João de Assis | 2 | Infantil feminina | Quais os elementos característicos da Charola? |
| 03 | Pomba, acerto | 1 | Indeterminada | Boa, você acertou! |
| 04 | Pomba, acerto | 1 | Infantil feminina | Muito bem! Você está craque nessa aventura! |
| 05 | Pomba, acerto | 1 | Infantil feminina | Uau, você é muito esperta! |
| 06 | Pomba, acerto | 1 | Infantil feminina | Aí sim, garota, você acertou! |
| 07 | Seu Nerval | 3 | Indeterminada | Viola! |
| 08 | Seu Nerval | 2 | Infantil feminina | Qual instrumento o Mestre Nerval toca na sua folia? |
| 09 | Renata | 1 | Infantil feminina | Olá! Aqui mora Renata Lima e Arantes, professora de artes e fundadora do Grupo Folclórico Assum Preto. O grupo pesquisa, registra e divulga manifestações da cultura brasileira por meio de dança, música, poesia e linguagem cênica. |
| 10 | Renata | 3 | Indeterminada | Grupo de dança! |
| 11 | Seu Nerval | 1 | Infantil feminina | Aqui é a casa do Seu Nerval, mestre e violeiro. Faz parte dos registros do projeto Violas de Minas, mas seu mestrado vai muito além dos papéis. Ele é um verdadeiro mestre da viola. |
| 12 | Renata | 2 | Infantil feminina | O Grupo Assum Preto é um grupo de qual manifestação artística? |
| 13 | João de Assis | 1 | Infantil masculina | Oi, essa é a casa de João de Assis, fundador da Charola de São Sebastião, do bairro Sol Nascente. |
| 14 | João de Assis | 2 | Indeterminada | Quais os elementos característicos da Charola? |
| 15 | João de Assis | 3 | Infantil masculina | Bandeiras, cantores, instrumentais, mestre, contramestre, em algumas regiões, palhaços ou bastiões. |
| 16 | Alcione Martins | 1 | Infantil masculina | Você já ouviu falar da mestra Alcione Martins? Ela é uma artista que atua com tecidos, macramê e biojoias, utilizando barbantes, linhas, bucha, fibras naturais e […]. |
| 17 | Alcione Martins | 2 | Infantil masculina | Você sabe quais as [referências?] que a Alcione utiliza como fonte de inspiração nas suas criações? |
| 18 | Alcione Martins | 3 | Infantil masculina | Suas referências são paisagens rurais e a Zona da Mata mineira, além de [palavra incerta] contemporâneas. |

As expressões entre colchetes sinalizam palavras não confirmadas. Os nomes e termos foram cotejados com o roteiro ativo, incluindo `Charola`, `Sol Nascente` e `bastiões`. O CEFET-MG confirma a grafia de Renata Lima e Arantes e de Assum Preto. A expressão “abstrações contemporâneas” aparece na descrição pública da obra de Alcione e é a leitura provável do trecho final de 18. [Catálogo do CEFET-MG, p. 52](https://www.leopoldina.cefetmg.br/wp-content/uploads/sites/6/2017/02/CART.PROF_.2018.pdf#page=52) [Apresentação da exposição de Alcione Martins](https://www.zonadamataonline.com/post/natal-de-luzes-tradi%C3%A7%C3%A3o-arte-e-cultura-iluminam-cataguases-e-leopoldina)

## Reconhecimento, vozes e revisão

- O faster-whisper rodou localmente em CPU INT8 com `medium` e `small`, em português, com VAD, busca em feixe de largura 5 e timestamps por segmento e por palavra. Cada modelo processou os 18 MP3 e os 18 originais. A passagem principal, `medium` nos MP3, produziu 23 segmentos e 244 palavras com timestamps.
- Pyannote 3.0 detectou um agrupamento de locutor por gravação nos originais e nos MP3. As representações de voz do CAM++ foram comparadas com 59 gravações humanas rotuladas no projeto. As classificações são indicações acústicas apoiadas pelas referências e pela consistência entre tomadas. Elas não usam a frequência vocal como critério isolado.
- Das 18 gravações únicas, 9 receberam indicação de voz infantil feminina, 5 de voz infantil masculina e 4 ficaram indeterminadas. `03` favoreceu a referência feminina com suporte menor. `07` e `10` têm respostas muito curtas. `14` se aproxima do grupo de `13` e `15`, mas o confronto direto com as referências divergiu. Essas quatro unidades usam a pasta `comum`. A preferência pela variante do avatar continua valendo quando existe. Falas que só têm uma variante classificada podem ficar em texto no outro avatar.
- As gravações `16`, `17` e `18` ainda têm termos para revisão auditiva. A associação com Alcione permaneceu clara nas duas fontes. O último item da lista de materiais em `16`, a leitura de “referências” ou “experiências” em `17` e aproximadamente 5,8–6,8 s de `18` são os pontos incertos. O termo de `18` continuou incerto após 14 conferências adicionais, e a legenda do jogo termina no último trecho da resposta confirmado. Nenhuma gravação foi classificada como múltiplas vozes. A análise automática pode deixar passar uma voz breve ao fundo.

## Processamento

Os MP3 recebidos já tinham filtro passa-altas em 65 Hz, redução FFT leve e normalização para a faixa de −18 LUFS. A maior parte foi reaproveitada. `audio_02` foi separado em duas falas. Em `07`, `11` e `12` foram aparadas bordas com espera, ruído residual ou silêncio prolongado. Os cortes usaram a pausa acústica, o VAD e as bordas das palavras. As cinco saídas foram recodificadas a partir dos originais, com redução moderada de ruído, normalização e fades curtos nas bordas.

| Unidade recortada | Intervalo no original |
| --- | --- |
| 02, entrada | 1,740–8,740 s |
| 02, pergunta | 9,630–13,190 s |
| 07, resposta | 0,000–1,900 s |
| 11, entrada | 0,220–17,200 s |
| 12, pergunta | 1,060–7,580 s |

Os 19 MP3 finais são mono, 44,1 kHz e 96 kbps. Somam aproximadamente 149 s e 1,81 MB, com loudness entre −19,26 e −16,65 LUFS e pico verdadeiro máximo de −2,31 dBTP. Uma nova passagem do `small` pelos cinco recortes confirmou as unidades e as margens nas bordas. A verificação foi automatizada e não incluiu escuta humana.

## Código e reprodução

- `src/lib/cidade.ts` e `src/lib/vozes.ts` reutilizam o índice de vozes e um único elemento de áudio para sequenciar as falas. A troca de fala, o mudo e a saída da cena liberam a reprodução anterior. O acerto da Pomba usa as novas falas com o filtro de destinatário.
- `src/pages/cidade/MestreVisit.tsx` e `src/pages/cidade/PlaceVisit.tsx` iniciam as falas novas a partir das ações do jogador, mantêm disponíveis os controles de repetição e exibem a legenda da pergunta ou resposta. Nas respostas curtas de Renata e Seu Nerval, a informação complementar continua escrita abaixo da resposta falada. `src/city.css` posiciona o botão de repetição no quadro da resposta.
- `src/lib/conteudo/leopoldina.ts`, `src/lib/conteudo/itamarati.ts` e os dados de Cataguases em `src/lib/cidade.ts` ajustam a redação dos trechos cobertos pelo lote. `scripts/roteiro-vozes.ts` e `docs/ROTEIRO-VOZES.md` registram também a disponibilidade de MP3 compartilhado.
- O jogo baixa a fala que usa e mantém o controle existente de ligar ou desligar o som. Se o navegador bloquear a tentativa automática de entrada, o jogador pode iniciar a fala com o controle de ouvir. Os efeitos de jogo também respeitam o mudo, inclusive durante a reprodução.

## Ambiente e problemas resolvidos

O ambiente isolado local usou CPython 3.12.16, faster-whisper 1.2.1, CTranslate2 4.9.1, PyAV 19.0.2, NumPy 2.5.5, FFmpeg 9.0.2 e sherpa-onnx 2.0.3. Os pesos oficiais do Whisper, da diarização e do CAM++ foram baixados para uso local. As gravações foram processadas no computador.

- A instalação padrão dos pesos ficou parada no download. A transferência oficial por partes, com retomada e conferência do SHA-256, permitiu instalar os dois modelos.
- O PyAV instalado não aceitava a opção `metadata_errors` usada pelo faster-whisper. O FFmpeg passou a fornecer PCM mono de 16 kHz ao reconhecedor. O PyAV continuou sendo usado na validação dos MP3 finais.
- Um teste de arquivo bloqueado em Chrome mostrou o elemento de áudio retendo a fonte inválida. A fila passou a descarregar essa fonte antes de seguir ou aceitar uma nova tentativa.

## Validação

- Todos os MP3 finais foram decodificados sem erros. Foram conferidos IDs, hashes, nomes, links, intervalos, formatos, caminhos do índice e arquivos copiados para o build.
- `npm run typecheck`, `npm run roteiro` e `npm run build` são as verificações locais utilizadas. O projeto não define um comando de teste ou lint. O build manteve o aviso preexistente de tamanho do bundle JavaScript.
- O teste de fila com eventos simulados cobriu ordem, repetição, mudo, cancelamento, descarte de callbacks antigos e nova tentativa após bloqueio de autoplay.
- O build de produção passou em 11 cenários no Chrome desktop e 9 no Chrome com viewport móvel e toque emulados. Os testes cobriram os quatro mestres, as duas variantes de João de Assis, o retorno ao mapa, a troca de cidade, acerto e erro, mudo, repetição e uma falha de mídia provocada de propósito. Não houve exceções de JavaScript, sobreposição de vozes nem erros inesperados no console ou nas respostas de mídia. As execuções de desenvolvimento exibiram avisos preexistentes de chaves SVG duplicadas no mural do Educandário e no portão da Casa da Memória.
