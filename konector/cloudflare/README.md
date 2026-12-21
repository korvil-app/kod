# korvil-konector — pacote publicável (Cloudflare)

K- KORVIL konector Gênesis S.O.K. ALFA Kor K-B.D K-LONE K-ONVERSA KOD Armagedom Forja Kai K-EDITOR Ômega K-

Este pacote está completo e pronto. A sessão do Cloudflare estava em modo
somente leitura e não publicou nada; o pacote que ela escreveu expirava.
Este aqui mora no repositório do KOD (`konector/cloudflare/`) e não expira.

## Arquivos

- `worker.js` — o Worker inteiro, um arquivo só, sem nenhuma chave dentro.
- `wrangler.toml` — só para publicar pelo computador (opcional).
- `k-command.js` — o comando KOD (`K- ... konector ... K-`, ícone azul).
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
  uma linha por IA: `KAI = chave-nova`, `GENESIS = chave-nova`, e para o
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
  reserva. Os 4 setores (SISTEMA K, K-TP, K-AFORTUNADO, K-ALMA) usam o
  Workers AI. Aceita nome falado: `sok`, `conversa`, `kai`, `kor`.
- `POST /comando` `{ codigo, comando, texto? }` — comando KOD, por
  exemplo `K- Gênesis konector Kai K-B.D Kor K-`.
- `POST /prompt` `{ codigo, prompt, salvar?: { repo, caminho } }` — o
  prompt da tela publicada; devolve `{ feito, resposta, codigo, estado }`
  e, se pedir `salvar`, grava no repositório via GitHub App.
- `POST /github` `{ codigo, acao: "ler"|"escrever"|"listar-repos", repo,
  caminho, conteudo, mensagem? }` — opera os repositórios `korvil-app`
  com o GitHub App S.O.K. (JWT RS256 + token de instalação). Só adicionar
  e organizar, nunca apagar. App ID e chave privada entram só pela tela
  segura e ficam cifrados no cofre.

## Regras que nunca quebram

- Nenhuma chave ou token em chat, código, página ou repositório.
- Só chave **nova** entra no cofre: as expostas precisam ser apagadas
  antes nos provedores.
- Verde só com teste real no provedor. Sem teste, vermelho com o motivo.
- Sem o código de acesso, ninguém guarda, lê estado, conversa, manda
  prompt nem executa no GitHub.
