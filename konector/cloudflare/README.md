# korvil-konector — pacote publicável (Cloudflare)

K- genesis konector sok alfa kor kbd klone konversa kod armageddon forja kai keditor omega K-

Este pacote está completo e pronto. A sessão do Cloudflare estava em modo
somente leitura e não publicou nada; o pacote que ela escreveu expirava.
Este aqui mora no repositório do kod (`konector/cloudflare/`) e não expira.

## Regra dos nomes exatos

No comando e no código, os nomes são exatamente os nomes dos
repositórios, exatamente como são no GitHub — sem acento, sem mudar
letra, sem ponto, sem maiúscula diferente da original. Exemplo certo:
`K- genesis konector kai kbd kor K-`. Nome bonito/com acento é só para
falar e mostrar na tela; nome com acento ou diferente do repo é erro
reconhecido, com a sugestão do nome exato, antes de criar/ativar
qualquer coisa.

O registro com os nomes exatos de cada arquivo/pasta de cada
repositório mora em `../registro-arquivos.json` (repo `korvil-app/kod`,
publicado em
https://korvil-app.github.io/kod/konector/registro-arquivos.json).
O Worker busca esse registro (cache de 10 minutos; grande demais para
embutir no `worker.js`) e usa na rota `/nomes` e na conferência do
`/comando`, do `/prompt` e do `/github`. Repositório privado entra no
registro só com nome e total, sem listar os arquivos no arquivo
público. Se o registro não responder, o Worker confere só os nomes dos
repositórios pela lista embutida e avisa.

## Arquivos

- `worker.js` — o Worker inteiro, um arquivo só, sem nenhuma chave dentro.
- `wrangler.toml` — só para publicar pelo computador (opcional).
- `k-command.js` — o comando kod (`K- ... konector ... K-`, ícone azul).
- `../registro-arquivos.json` — nomes exatos de cada arquivo/pasta
  de cada repositório (só nomes/caminhos, nenhum conteúdo, nenhuma chave).
- `../cofre.html` — a tela segura publicada: código de acesso, campo único
  para colar nomes + chaves novas de uma vez, campo de prompt para o
  Cloudflare criar/ativar e devolver o código, botões de baixar o arquivo
  completo, copiar todo o código e ver código completo.

## O único passo que depende da conta do KORVIL

Daqui não temos acesso de escrita à conta Cloudflare dele. O passo único é
reconectar a sessão do Cloudflare com permissão de escrita (ou publicar
pelo painel, colando o `worker.js`). Pelo painel:

1. Workers & Pages → Create → Create Worker → nome `korvil-konector` → Deploy.
2. Edit code → apagar o exemplo → colar todo o `worker.js` → Deploy.
3. Settings → Bindings → Add: **KV namespace** com nome `VAULT` (criar o
   namespace ali mesmo) e **Workers AI** com nome `AI`. Deploy de novo.
4. Copiar o endereço gerado (`https://korvil-konector.<subdomínio>.workers.dev`)
   e mandar para cá: a gente liga esse endereço na tela do cofre
   (`COFRE_CLOUDFLARE_URL`) e ela libera.

Não precisa criar chave nova uma a uma nem cadastrar secret por secret:
depois do deploy, ele cola tudo de uma vez na tela segura.

## Prompt direto da tela publicada (do jeito seguro)

A tela publicada tem campo de prompt: ele cola o prompt ali, a tela envia
para a rota `/prompt` do Worker (protegida pelo código de acesso dele), o
Worker usa o **Workers AI — a API do próprio Cloudflare, sem chave
externa** — interpreta, gera, cria/ativa o que der via bindings e GitHub
App, e devolve o código/estado para a tela mostrar.

**Nunca embutir token da API do Cloudflare na página publicada.** Página
publicada é lida por qualquer visitante: o token vazaria e daria o
controle da conta inteira. Quem fala com o Cloudflare é o Worker, depois
do primeiro deploy. Token da conta, se um dia entrar, entra só pela tela
segura, para o cofre cifrado — nunca no código da página.

## Contrato das rotas

- `GET /health` (e `GET /`) — `{ korvil, cofre: "vazio"|"guardado", vault,
  workersai: "ligado"|"desligado", ias, rotas }`. Sem código, sem segredo.
- `POST /guardar` `{ codigo, tudo }` — `tudo` é o campo único da tela,
  uma linha por IA: `kai = chave-nova`, `genesis = chave-nova`, e para o
  GitHub App: `GITHUB_APP_ID = 123456` + `GITHUB_PRIVATE_KEY = -----BEGIN
  RSA PRIVATE KEY----- ... -----END RSA PRIVATE KEY-----`. Cada chave é
  reconhecida pelo formato (Gemini `AIza...`, OpenRouter `sk-or-...`,
  Groq `gsk_...`, .pem do GitHub App), **testada de verdade** no provedor,
  e só as aprovadas são guardadas, cifradas com AES-GCM e chave derivada
  do código (PBKDF2-SHA256), no KV `VAULT`. Devolve
  `{ feito, itens: [{ nome, provedor, ok, estado: "verde"|"vermelho", motivo }] }`.
  Na primeira vez, o código digitado vira o código do cofre (fica só um
  verificador com sal). Se esquecer o código, o cofre não abre.
- `POST /estado` `{ codigo }` — devolve só nome + verde/vermelho + motivo
  de cada IA. Nunca a chave.
- `POST /conversar` `{ codigo, ia, texto, contexto? }` — a IA chamada usa
  a API dela; se falhar ou limitar, as outras entram em conjunto como
  reserva. Os 4 setores (sistemak, ktp, kafortunado, kalma) usam o
  Workers AI. Aceita nome falado: `sok`, `conversa`, `kai`, `kor`.
- `POST /comando` `{ codigo, comando, texto? }` — comando kod, por
  exemplo `K- genesis konector kai kbd kor K-`. Nome com acento ou
  diferente do repositório volta erro com a sugestão e o
  `comandoCorrigido`, sem executar.
- `POST /prompt` `{ codigo, prompt, salvar?: { repo, caminho } }` — o
  prompt da tela publicada; confere os nomes citados e o destino de
  salvamento contra o registro antes de criar/ativar (nome errado
  bloqueia o salvamento e volta com a sugestão exata); devolve
  `{ feito, resposta, codigo, estado, errosNomes }` e, se pedir
  `salvar`, grava no repositório via GitHub App.
- `POST /nomes` `{ codigo, nome }` ou `{ codigo, dono?, repo, caminho? }`
  — confere nome de repositório/arquivo contra o registro de nomes
  exatos. Nome exato: `{ ok: true }`. Nome com acento/maiúscula
  diferente ou inexistente: `{ ok: false, erro, sugestao }` com o nome
  exato mais próximo. Caminho novo para criar não é erro; erro é caminho
  que só difere de um existente por acento/maiúscula/pontuação.
- `POST /github` `{ codigo, acao: "ler"|"escrever"|"listar-repos", repo,
  caminho, conteudo, mensagem? }` — opera os repositórios `korvil-app`
  com o GitHub App sok (JWT RS256 + token de instalação). Só adicionar
  e organizar, nunca apagar. App ID e chave privada entram só pela tela
  segura e ficam cifrados no cofre.

## Regras que nunca quebram

- Nenhuma chave ou token em chat, código, página ou repositório.
- Só chave **nova** entra no cofre: as expostas precisam ser apagadas
  antes nos provedores.
- Verde só com teste real no provedor. Sem teste, vermelho com o motivo.
- Sem o código de acesso, ninguém guarda, lê estado, conversa, manda
  prompt nem executa no GitHub.
