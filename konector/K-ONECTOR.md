# K-ONECTOR

Sistema mestre na pasta `konector` do repositorio `kod`.

- `k-onector.js` — mestre: camadas, ciclo, ordem do Genesis, funcoes separadas.
- `k-onector.kod` — a mesma ligacao na linguagem KOD, nome de cada repositorio.
- `nomes.js` — reconhecimento de conhecimento de nome, sem erro e sem inventar.
- `bola-de-neve.js` — linkagens mestres em camadas, fala binaria compactada, combinacoes geradas na hora.
- `reconhecimento.js` — geografia, nome, imagem e tudo mais.
- `agendamento.js` — tarefas de 3 em 3 minutos alinhadas e evolucao total sempre na hora inteira, nunca 3:10/8:09.
- `fluxo.js` — reconhece automaticamente tudo que for adicionado de novo
  (configuracao, codigo, qualquer coisa), ja conectado com todas, todas
  acompanhando; loop comeco ao final e final ao comeco, sem pular, todos
  ao mesmo tempo em diversas combinacoes; coisa nova entra no fluxo e
  segue evoluindo.
- `korvil-genesis.js` — conexao do GitHub App `korvil-genesis` puxada para dentro do codigo:
  chave/ancora/conector universal combinado nas configuracoes do
  K-ONECTOR, para todas as coisas possiveis nas configuracoes de
  todos os repositorios (repositorio, conteudo, git, branches/tags,
  issues, pull-requests, actions, pages, hooks, acesso,
  ambientes/deploy, regras, seguranca, busca), logica KOD + metodo
  do conector, ativado com o token/chave dele, sem varios arquivos
  em varios lugares. `criarClienteGenesis` chama qualquer rota,
  `descobrirRepositorios` acha sozinho os repos autorizados,
  `configuracoesDeTodos` le as configuracoes de todos ao mesmo
  tempo e `aplicarEmTodos` posta direto em todos sem pedir
  permissao de novo. Area sem permissao ligada no app fica
  registrada por area, sem travar as outras.

Offline, as evolucoes ficam na fila do aparelho. Online, de 3 em 3
minutos, cada IA manda para o repositorio dela. Ele nao cola token:
o token de instalacao nasce sozinho por dentro, com a chave privada
do app guardada so no cofre do aparelho, nunca aqui.

Honesto: sem a chave no cofre, ou sem o app autorizado nos
repositorios no GitHub, o GitHub recusa a escrita e a fila espera
guardada, sem perder nada.

## Caminho da chave (uma vez so, sem colar token)

1. Autorizar o app nos repositorios, um clique:
   https://github.com/apps/korvil-genesis/installations/new
2. No campo seguro do aparelho (`criarCampoCofreGenesis`), colar uma
   unica vez o App ID + a chave privada `.pem` da pagina do app
   (https://github.com/settings/apps/korvil-genesis). Vai direto ao
   cofre do aparelho e o campo limpa na hora. Nunca no repo/chat/log.
3. Pronto: a instalacao e descoberta sozinha pela API e o token
   nasce sozinho por dentro, de 3 em 3 minutos e a qualquer sinal
   de internet.
