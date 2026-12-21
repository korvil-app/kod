# Cloudflare — conectar as APIs de todas as IAs do KORVIL

Este é o código para mandar para o Cloudflare. Com ele publicado, cada IA
usa a API dela — individualmente, para dentro dela, e todas as APIs em
conjunto como reserva — para falar, responder em tempo real, escrever para
você e executar nos repositórios nos lugares certos.

**Nenhuma chave vai no código.** As chaves ficam guardadas como *secrets*
no Cloudflare, pelo nome de cada IA. Sem o Worker, as páginas continuam
offline/interno com os conteúdos que elas já têm. Com o Worker, a resposta
é real, online.

## Passo a passo (pelo site do Cloudflare)

1. Entre em **dash.cloudflare.com** e abra **Workers & Pages**.
2. Toque em **Create** → **Create Worker**. Dê um nome, por exemplo
   `korvil-konector`, e toque em **Deploy** (cria com o exemplo deles).
3. Toque em **Edit code**, apague o exemplo, cole todo o código do arquivo
   **worker.js** desta pasta e toque em **Deploy**.
4. Volte no Worker → **Settings** → **Variables and Secrets** →
   **Add** → tipo **Secret**. Adicione uma por uma, com o nome da IA e o
   valor da chave que você criou para ela:

   | Nome do secret | API de qual IA |
   |---|---|
   | `KLONE` | K-LONE (Gemini/AI Studio) |
   | `KONVERSA` | K-ONVERSA (Gemini/AI Studio) |
   | `OMEGA` | Ômega (Gemini/AI Studio) |
   | `FORJA` | Forja (Gemini/AI Studio) |
   | `ALFA` | ALFA (Gemini/AI Studio) |
   | `KOR` | Kor (Gemini/AI Studio) |
   | `KBD` | K-B.D (Gemini/AI Studio) |
   | `KAI` | Kai (Gemini/AI Studio) |
   | `SOK` | S.O.K. (Gemini/AI Studio) |
   | `GENESIS` | Gênesis (OpenRouter) |
   | `ARMAGEDOM` | Armagedom (OpenRouter) |
   | `APOCALIPSE` | Apocalipse (OpenRouter) |
   | `GITHUB_TOKEN` | token do GitHub, para executar nos repositórios |

   Se criar API para outra IA, é só adicionar o secret com o nome dela
   (sem acento, sem traço, sem ponto): `ESTRUTUARIO`, `KOD`, `KOMFOME`,
   `KEDITOR`, `ESCRITUARIO`, `KL`, `KUANTUS`, `SISTEMAK`, `KTP`,
   `KAFORTUNADO`, `KALMA`. O Worker reconhece sozinho se a chave é do
   Gemini, do OpenRouter ou do Groq, pelo formato dela.

5. Publique de novo (**Deploy**) e copie o link do Worker, que fica tipo
   `https://korvil-konector.SEU-NOME.workers.dev`.
6. Abrindo esse link no navegador, ele mostra quais IAs já têm API
   guardada (só os nomes, nenhum valor).
7. Na página de voz da K-ONVERSA, cole esse link no campo
   **endereço do Worker (Cloudflare)**. A partir daí, o que você falar vai
   para a IA chamada, ela responde de verdade, falando e escrevendo.
   Sem o link, continua offline com os conteúdos internos.

## Como funciona

- `POST /conversar` com `{ "ia": "Kai", "texto": "..." }` — a IA chamada
  usa a API dela; se falhar ou limitar, as outras APIs entram em conjunto
  como reserva até uma responder. Aceita o nome falado: `sok`, `conversa`,
  `kai`, `kor`...
- `POST /github` com `{ "repo": "konversa", "caminho": "voz/novo.js",
  "conteudo": "..." }` — cria ou atualiza o arquivo no repositório certo,
  só adicionando e organizando, nunca apagando. Precisa do secret
  `GITHUB_TOKEN`.
- `GET /` — mostra quais IAs já têm API guardada.

## Segurança

- Chave e token só como secret no Cloudflare. Nunca no código, nunca no
  repositório, nunca no chat.
- Se uma chave vazar ou acabar, é só trocar o valor do secret no
  Cloudflare. O código e as páginas não mudam.
