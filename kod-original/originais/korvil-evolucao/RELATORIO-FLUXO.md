# FLUXO — Cérebro IA · Binário · Evolução

O nome disso agora é **FLUXO**: não tem um lugar ou uma coisa específica,
segue para **todas as 26 IAs** ao mesmo tempo, interligadas, cada uma fazendo
a sua profissão/especialidade e também as coisas das outras. Memória,
inteligência, aprendizado e especialidades vão para o **ALFA, o cérebro
único**. Nada das 26 IAs, logos/ícones, rede, regiões
(conhecimento/mentalidade/inteligência) e especialidades foi perdido — esta
versão continua a partir da entrega anterior (`atualizado/`), numa cópia nova
(`fluxo/`), sem tocar no original nem no `.tar.gz` enviado pelo dono.

## Como funciona offline / online / 24h automático

- **Offline-first de verdade:** a lógica das 26 IAs (`shared.ts`) é
  determinística e roda **no cliente**. Enviar pelo chat único funciona sem
  servidor e sem internet, com resultado na hora: ciclo, saídas de todas as
  IAs, regiões do cérebro, botões gerados e estado da tela ficam salvos no
  aparelho (`localStorage`, chave `fluxo-korvil-v1`).
- **Fila de sincronização persistente:** tudo que nasce offline entra numa
  fila com id único (`clientId`), hora e origem (manual, automático,
  recuperação, botão, pedido). Quando a internet/servidor voltar, sincroniza
  (`syncFluxo`) e combina local + online **sem conflito e sem duplicar**: o
  servidor é idempotente por `clientId` (migration
  `0004_fluxo_offline_sync.sql`, índice único parcial) — reenviar a mesma
  fila devolve os mesmos ciclos. Itens guardados direto nas regiões do
  cérebro têm o mesmo cuidado.
- **Se der problema, cai para o modo offline:** se o servidor falhar, a tela
  não trava nem perde o que foi mandado; segue local e sincroniza depois. A
  barra de estado mostra ONLINE/OFFLINE, pendentes na fila e última
  sincronização, com botão "Sincronizar agora".
- **Ritmo igual ao do aplicativo (decisão do dono):** **de 3 em 3 minutos**
  executando as tarefas e já se atualizando neles mesmos, **offline
  diretamente neles mesmos** (rodízio: vez de uma IA treinar e usar as
  outras, todas evoluindo juntas), e **de hora em hora eles evoluem** num
  ciclo maior, acumulando dia, semana e mês no ALFA. Não é mais 90s/5min
  como ritmo principal; internet só sincroniza a fila sem duplicar. Tem
  botão para pausar/ligar e contagem visível do próximo rodízio, da IA da
  vez e da próxima evolução de hora em hora. Na primeira abertura, sem
  nenhum ciclo, o FLUXO liga e já evolui sozinho.
- **Recuperação (catch-up) no mesmo ritmo:** heartbeat/última atividade
  ficam persistidos. Ao reabrir ou voltar de segundo plano, recupera os
  rodízios de 3 minutos que faltaram (teto de 12 por vez) e, se passou
  1h+, também a evolução maior de hora em hora, registrados como
  "recuperação". Ao voltar a internet, sincroniza sem duplicar.
- **Limite honesto:** página/app web **fechado não executa código** — nenhuma
  página consegue rodar com o navegador/app encerrado. O que garante o 24h
  aqui é: automático sempre que estiver aberto (inclusive em segundo plano
  enquanto o navegador mantiver a página viva) + catch-up ao reabrir. Serviço
  nativo Android/APK rodando com tudo fechado é outra etapa, não prometida
  nem gerada nesta tarefa. Nada foi postado no GitHub/app.

## Como ele adiciona botões/funções e muda a tela sozinho

Autorizado explicitamente pelo dono ("não espere que eu peça isso"). A cada
evolução, sem esperar pedido:

- **Botões/funções novos** a partir do que aprendeu: um botão "Evoluir
  <especialidade>" por área detectada, atalho "Focar <IA especialista>" e
  "Aprofundar <conceito principal>". Ficam persistidos, sem duplicar, com
  contador de usos e botão de remover. **Clicar executa de verdade:** manda o
  prompt do botão para todas as IAs evoluírem juntas (e foca a IA, quando é
  atalho).
- **A tela muda de acordo:** a grade das IAs reordena por relevância ao ciclo
  (especialistas das áreas detectadas primeiro, com selo "foco"), o foco pousa
  na IA especialista, aparece o painel "Especialidade em foco", e a rede pulsa
  em onda quando todas evoluem.
- **Registro visível e curto** ("O que o FLUXO fez sozinho"): botões
  adicionados, evoluções automáticas/recuperações, internet que caiu/voltou e
  pedidos executados, com hora.

## Pedidos que ele reconhece no chat único (e executa na hora)

Em português, com/sem acento e variações simples de fala. O pedido é aplicado
imediatamente, confirmado na tela, registrado no log — **e** o conteúdo ainda
vai para todas as IAs evoluírem. O que não for ordem de interface segue só
evoluindo, sem quebrar nada.

- **Botão:** "adiciona um botão de treino físico", "cria um botao chamado
  saude", "quero um botão para vender na loja" → botão persistido e clicável.
- **Função:** "cria uma função de lembrete de treino", "adiciona funcao para
  organizar a agenda" → função persistida ligada ao FLUXO.
- **Tela/cor:** "muda a tela para azul", "deixa a cor roxa", "tema rosa"
  (verde, neon, azul, ciano, roxo, violeta, vermelho, laranja, amarelo,
  dourado, rosa, branco, preto) → tema muda na hora e fica salvo.
- **Foco numa IA:** "foca no K-TP", "mostra a K-ALMA" (também falado "calma"),
  "abre o ALFA", "destaca o Kai" → foco vai para aquela IA.
- **Automático:** "liga o automático", "pausa o modo automatico" → liga/pausa
  o 24h.
- **Entrada de qualquer coisa:** texto, voz (botão Falar, reconhecimento
  pt-BR quando o navegador oferece) e arquivo/aplicativo anexado (botão
  Arquivo, lê o conteúdo para o chat único).

## IA real, sem fingir

A "IA real" aqui é a lógica executável das 26 IAs rodando local e no
servidor — transformação determinística de verdade sobre o conteúdo, como já
era. Não há modelo externo nem chave de API inventada; o caminho online é o
servidor atual, usado para sincronizar e acelerar o ritmo.

## Persistência compatível

Ciclos antigos continuam legíveis (sem `client_id`, origem padrão `manual`,
`stages: []` usa os campos antigos). Nova migration
`0004_fluxo_offline_sync.sql` só adiciona `client_id`/`origin` em `cycles` e
`client_id` em `brain_items`, com índices únicos parciais. O servidor continua
salvando ciclos, etapas de todas as IAs e especialidades quando online.

## Testes que passaram

- **42 testes executáveis** da lógica pura (`bun run`): 26 IAs e 26 saídas
  interligadas, K-TP treinamento físico, especialidades (terapia sem dono
  inventado), 3 regiões, geração seguinte fechando o ciclo; reconhecimento de
  pedidos (botão/função/tela-cor/foco/automático, com/sem acento, pedido
  comum não virando ordem); botões automáticos gerados e merge sem duplicar;
  relevância cobrindo as 26 sem repetir com especialista no topo; fila
  offline sem duplicar `clientId`, ack só do confirmado e ack repetido
  idempotente; catch-up (online acelera, 1h online recupera com teto de 12,
  30min offline = 6 ciclos, pausado não recupera, primeira abertura sem
  catch-up); prompt automático inicial e de aprofundamento.
- **Transpilação** com bun de `App.tsx` (com as 20 logos originais
  embutidas), `api.ts`, `server.ts` e `shared.ts` — OK (sem tsc na máquina,
  nada instalado; avisos de `@tailwind` são do CSS, pré-existentes).
- **Migrations 0001–0004 em SQLite temporário:** ciclo antigo legível com
  padrões, mesmo `client_id` inserido duas vezes = 1 ciclo só, item do
  cérebro idempotente = 1 item só.
- **Pacote conferido:** extraído e comparado com a cópia `fluxo/` (diff
  limpo); original e `.tar.gz` enviado intactos.

## Entrega

- `workspace/your_files/Fluxo_Cerebro_Ia_Binario_Evolucao.tar.gz`
- `workspace/your_files/Cerebro_Ia_Binario_Evolucao_atualizado.tar.gz`
  (mesmo conteúdo novo)
- Código em `workspace/korvil-evolucao/fluxo/` (`App.tsx`, `api.ts`,
  `index.css`, `server.ts`, `shared.ts`, `migrations/0001–0004`,
  `.clippy/vfs-manifest.json` atualizado)


## Aprimoramento: executor genérico, prova ao vivo e núcleo (2026-12-26)

O dono duvidou que funcionava como IA real e pediu: demonstrar/comprovar
evoluindo em tempo real, executando dentro delas mesmas na tela, e qualquer
coisa que ele falar, fazerem diretamente na tela. Antes, pedido genérico
(ex.: "faz um desenho de um robô na tela") não virava comando e só evoluía
em silêncio. Agora:

- **Executor genérico no chat único** (`executeFluxoRequest` em `shared.ts`,
  lógica determinística local/offline): **qualquer** pedido produz resultado
  visível no **palco** da tela, na hora, além de evoluir as 26 IAs. Cobre
  desenho/imagem (SVG gerado das palavras: tema reconhecido muda a forma,
  cor pedida muda a cor), texto, poema, resumo, lista, plano, treino
  (plano do K-TP), saúde (orientação geral da K-ALMA, sem substituir
  médico), código (K-O.D), lógica (K-B.D), prompt (GENESIS) e memória
  (ALFA mostra o que guardou). Botão, função, cor/tema, foco em IA e
  ligar/pausar automático continuam executando como antes. Pedido de
  categoria nenhuma ainda executa: vira criação no palco com as IAs
  responsáveis e botão "Aprofundar" — nunca resposta vazia nem só promessa.
  Cada execução mostra pedido, IA responsável, resultado, itens e as etapas
  que as IAs executaram; fica persistida (últimas 20) e o clique em
  aprofundar gera a próxima versão na tela.
- **Prova de evolução em tempo real na tela:** relógio vivo (segundos),
  contador de geração/ciclos/bits, "EVOLUINDO AGORA" com pulso nas 26 IAs a
  cada ciclo, e registro com hora de cada evolução (`proofs`, últimas 40):
  IA da vez no rodízio, o que mudou (botões/funções criados, especialidades
  ganhas, regiões do cérebro, bits) e **antes → depois** da tela. **Modo
  prova** opcional e rotulado "demonstração" (5s/10s/30s) só para ele ver
  acontecendo; desligado, volta ao ritmo real de 3 minutos/hora em hora.
- **Ritmo igual ao do aplicativo:** rodízio de **3 em 3 minutos** executando
  as tarefas e já se atualizando neles mesmos, offline diretamente neles
  mesmos, com contagem do próximo rodízio e IA da vez; **de hora em hora**
  evolução maior (`hourlyPrompt`, consolidando os rodízios e acumulando
  dia/semana/mês), com contagem própria. Catch-up ao reabrir respeita esse
  ritmo (rodízios de 3min com teto de 12 + ciclo de hora se passou 1h+) e a
  sincronização ao voltar a internet segue idempotente, sem duplicar.
- **Núcleo de identidade/objetivo:** visível na prova ao vivo — criador/dono
  **KORVIL**; **objetivo final não inventado**, aguardando as palavras dele.
  Falando "grava meu objetivo final: ..." (ou "meu objetivo final é ...") no
  chat, grava na hora, mostra no núcleo e passa a ser consultado/mostrado a
  cada execução e ciclo. Se ele ditar depois, entra sem código novo.

### Exemplos testados (pedido → execução no palco)

- "faz um desenho de um robô azul na tela" → desenho SVG de robô azul (K-EDITOR)
- "desenha um coração vermelho" → forma e cor mudam com o pedido
- "escreve um poema sobre evolução" → poema da K-ONVERSA das palavras dele
- "monta um plano de treino físico" → plano do K-TP com séries/repetições
- "cuida da minha saúde e do meu sono" → cuidado da K-ALMA + aviso médico
- "faz um código para guardar memória" → código do K-O.D mostrado
- "monta a lógica de decisão do treino" → árvore SE/ENTÃO do K-B.D
- "cria um prompt para desenhar armadura" → prompt mestre do GENESIS
- "o que você guardou na memória?" → ALFA lista o guardado de verdade
- "grava meu objetivo final: criar falando…" → núcleo gravado e consultado
- "zxqw blorp quantum banana voadora" → criação executada (FORJA), nunca vazio
- Comandos antigos (botão/função/cor/foco/automático) continuam iguais.

### Testes do aprimoramento

- **37 testes executáveis** (`bun run`): todos os pedidos acima retornam
  execução visível não vazia na categoria certa; SVG muda forma/cor;
  saúde com aviso; memória real; comandos antigos; gravar objetivo final
  (2 variações) e núcleo consultado com/sem objetivo; 26 IAs; prova
  completa (mudanças, bits, antes/depois, IA do rodízio); rodízio 3min como
  ritmo principal online e offline; modo prova 5s/30s; rodízio gira pelas
  26 (GENESIS → … → ALFA → GENESIS).
- **Catch-up no ritmo novo:** 9min fora = 3 rodízios; 2h fora = 12 rodízios
  (teto) + evolução de hora em hora; pausado não recupera.
- **Transpilação** com bun de `App.tsx`, `api.ts`, `server.ts`, `shared.ts` — OK.
- **Pacotes reempacotados** e conferidos por extração/diff (ver Entrega).

### Limites honestos restantes

- A "IA real" é a lógica executável determinística das 26 IAs local/servidor;
  não há modelo externo de linguagem/imagem nem chave inventada — desenho é
  SVG gerado das palavras, texto/poema/plano são gerados da lógica e das
  especialidades, não de um modelo generativo externo.
- Página fechada não executa: rodízio/hora em hora rodam com a página aberta
  (inclusive segundo plano enquanto o navegador mantiver viva) + catch-up ao
  reabrir. Serviço nativo Android/APK não foi gerado nem postado no GitHub/app.
- Objetivo final segue aguardando as palavras do dono; terapia/medicina/
  dentista/cultura/manejo seguem sem IA dona inventada.

## Combinações K-ONECTOR, biblioteca do K-O.D, entrada misturada, palavras-chave e voz

### Matemática das combinações (exata, sem fingir infinito num ciclo só)

- **26 IAs** executam ao mesmo tempo a cada ciclo (pedido dele, rodízio de
  3 minutos offline neles mesmos, evolução maior de hora em hora).
- **676 conexões dirigidas 26×26** do K-ONECTOR executam de verdade a cada
  ciclo (inclui A→A): cada conexão combina especialidade/função, arquivos/
  repositórios e a saída de A com B sobre o conteúdo do ciclo, gerando
  micro-resultado determinístico com assinatura própria.
- **Triplas 26×26×26 = 17.576 possíveis**: 676 executam por ciclo em lote
  determinístico que gira por geração; 26 gerações cobrem as 17.576 sem
  repetir lote. Combinações de combinações seguem como **26^n** (quádruplas
  456.976): o nível sobe após cada volta completa — infinito ao longo das
  gerações, exato em cada ciclo. Por ciclo: **1.352 combinações**.
- **Cascata**: o comando do K-ONECTOR transmite nível após nível (quem
  transmitiu para quem registrado, com assinatura), alcançando **26/26**
  (níveis 1+3+4+4+4+4+4+2), **676 transmissões** por ciclo, contagem
  acumulada persistida, sem duplicar na sincronização.
- **Evolução em cadeia sem conflito**: rede completa sempre ligada (676
  conexões permanentes), todas acompanhando tudo; uma evolui e as ligadas
  evoluem junto; duas juntas geram evolução combinada nova que alimenta a
  próxima — **26 individuais + 676 conjuntas + 676 combinadas = 1.378
  múltiplas evoluções por ciclo**, cada uma como camada nova com assinatura,
  sem sobrescrever a outra. Grade 26×26 pulsando, exemplos reais A×B e
  A×B×C e contadores (ciclo + acumulado) na tela.

### Ciclo real do começo ao fim (o do aplicativo, sem inventar outro)

Entrada qualquer pelo **GENESIS** com a explicação dele → GENESIS faz o
**prompt especificado e estruturado** (objetivo, estrutura parte por parte,
ordem do ciclo) → **K-O.D** transforma em códigos na **linguagem K**,
**sempre compactando e usando**: a programação do K-ONECTOR fica dentro da
linguagem do K-O.D e ele salva na **biblioteca de linguagem** dele cada tipo
de código/configuração (conexão dupla 676 + tripla 676 + código 1 +
configurações 3 = **1.356 catalogados por ciclo**, por tipo, com referência
compactada — exemplo testado: 294.530 → 480 caracteres — e reuso contado nos
ciclos seguintes; consulta no chat: "mostra a biblioteca de linguagem do
K-O.D") → comando do **K-ONECTOR em cascata**, combinações multiplicando →
**S.O.K sistematizando para todas** → **ALFA, o cérebro**, guardando
conhecimento/mentalidade/inteligência em binário e aprendendo especialidades
→ retorno melhorado ao GENESIS. A tela mostra os 7 passos com o que entrou e
o que saiu de cada um.

### Entrada misturada pelo GENESIS (qualquer combinação de informação)

Chat único aceita palavra/texto + foto + áudio (arquivo e fala ao vivo) +
vídeo + qualquer arquivo, vários de uma vez (até 8 anexos, 15 MB cada, aviso
claro acima disso), tudo num ciclo só. Reconhecimento local/offline honesto:
foto pelo **K-O.R** (dimensões, cores dominantes reais dos pixels, brilho,
assinatura; texto na imagem só se o navegador oferecer detector, dizendo
quando não oferece); áudio pelo **K-LONE** (duração, formato, energia RMS e
forma de onda reais; transcrição só com reconhecimento de fala de verdade,
sem inventar o que foi dito); vídeo (dimensões, duração, quadro); texto/
código (trecho); arquivo qualquer (tipo, tamanho, assinatura, roteamento).
Metadados/reconhecimento e miniatura pequena da foto persistem offline e
sincronizam sem duplicar; o arquivo original completo de áudio/vídeo não é
afirmado como enviado ao servidor.

### Palavras-chave do dono e reconfiguração de cada IA

Ele envia de qualquer forma, explicando o que quer; o FLUXO aprende as
**palavras-chave dele** por frequência + coocorrência com as intenções/
especialidades daquela mensagem (persistido offline, teto de 200 palavras),
e **cada IA se reconfigura** com foco/peso a partir do uso — visível na tela
(palavras aprendidas, vezes, intenção ligada, o que cada IA reconfigurou) e
consultável no chat ("o que vocês aprenderam das minhas palavras-chave?").
Sem inventar intenção que ele não deu: só conta palavra que ele mandou.

### Voz da K-ONVERSA e qualquer dispositivo

Agora elas falam: **K-ONVERSA como boca/voz** em pt-BR via `speechSynthesis`
onde o aparelho oferecer, com botão ligar/desligar, fila sem duplicar e sem
falar sem parar — fala a execução dele na hora, as configurações novas
adicionadas e o resumo de hora em hora. Se o aparelho não oferecer voz ou
microfone, a tela diz sem travar. **Computador e celular**: layout responsivo
nos dois, instruções curtinhas na tela do que ele tem que fazer e **um único
botão claro "Ativar voz e microfone"** (o clique que o navegador exige) —
nada de instalação nem passo técnico para ele.

### Testes desta etapa

- **48 testes executáveis, 0 falhas** (`bun run`): pixels/áudio reais;
  classificação de qualquer tipo; mensagem misturada palavra+foto+áudio
  reconhece 3 partes; foto/áudio honestos sem inventar; 26 saídas; 676
  duplas + 676 triplas = 1.352/ciclo com assinaturas distintas e
  micro-resultados não vazios; espaço 17.576; cascata 26/26 com níveis
  somando 26 e 676 transmissões; cadeia 26+676+676=1.378; prompt do GENESIS
  cita cada parte + explicação e o código do K-O.D nasce desse prompt; lote
  de triplas gira sem sobrepor, nível sobe na geração 27, assinaturas de
  gerações não colidem; biblioteca com contagens batendo (1.356 → 2.712 em
  2 ciclos, 4 reusos, recatalogar não duplica, compactação 294.530 → 480);
  executor de biblioteca/combinações/misturado/aprendizado; comandos e
  desenho antigos seguem; foto e áudio sozinhos geram ciclo completo; ciclo
  de 7 passos GENESIS→…→ALFA→GENESIS com entrou/saiu; aprendizado de
  palavras-chave (frequência, coocorrência, reconfiguração com peso, nada
  inventado sem mensagem dele); fila de fala (não duplica, respeita
  liga/desliga, uma de cada vez, conclui e libera).
- **Transpilação** com bun de `App.tsx`, `api.ts`, `server.ts`, `shared.ts` — OK.
- **Pacotes reempacotados** idênticos e conferidos por extração/diff contra
  `workspace/korvil-evolucao/fluxo/` (ver Entrega).

### Limites honestos desta etapa

- Sem modelo externo de linguagem/visão/imagem nem chave inventada; desenho
  é SVG das palavras; foto é pixels/cores/brilho/assinatura (texto só com
  detector do navegador); áudio de arquivo é medido, não transcrito sem
  reconhecimento real.
- Voz de saída/entrada e detectores dependem do navegador/aparelho; sem eles
  o FLUXO segue por texto/anexo sem travar. Página fechada não executa:
  ritmo com página aberta + catch-up ao reabrir; nenhum APK, nada postado no
  GitHub/app, original intacto.
- Objetivo final segue aguardando as palavras do dono; terapia/medicina/
  dentista/cultura/manejo seguem sem IA dona inventada.
