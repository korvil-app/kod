# APIs para todas as IAs — konector (kod)

Regra do KORVIL, 2026-12-22: qualquer IA usa qualquer API verde do
cofre Cloudflare, sem senha nova toda vez e sem chat de API separado:
responde no chat próprio do aplicativo dela.

1. `modoApis: "uma"` — uma só API, a primeira verde que responder.
   Se a prioritária estiver vermelha (ex. Gemini que não funcionou)
   ou falhar, pula e outra verde assume automaticamente (fallback).
2. `modoApis: "todas-verdes"` — todas as APIs verdes ao mesmo tempo,
   em paralelo, respostas juntas com o nome de cada API usada.
3. Várias IAs selecionadas: `ias: [nomes exatos]` em `POST /conversar`,
   todas ao mesmo tempo. No menu, seletor "APIs: uma só verde /
   todas as verdes ao mesmo tempo", salvo no aparelho.
4. API conhecida vermelha é pulada enquanto houver verde. Sem nenhuma
   verde, tenta o resto e o Workers AI como último recurso.
5. `POST /estado {codigo}` devolve `apisVerdes` e o item
   `GitHub App korvil-genesis` verde/vermelho com o motivo.

## GitHub App korvil-genesis

Código/ponte já no Worker: `POST /github {codigo, acao:"estado-app"}`
verifica, sem expor valor nenhum, se App ID + `.pem` estão no cofre,
instalação, permissões e repositórios alcançados. Editar repo usa o
mesmo App, token limitado ao repositório dono.

Ainda não configurado até guardar no cofre. Passo único dele: na tela
segura do cofre (https://korvil-app.github.io/kod/konector/cofre.html),
com o mesmo código de acesso, guardar de uma vez
`github-app-genesis-id = App ID` e o bloco `.pem` do `korvil-genesis`.
Nunca no chat, código ou repositório.

## Ao vivo

O Worker publicado ainda é o antigo (sem `/gratis`, `/modelos`,
`/memoria`, `modoApis`). Republicar uma vez com o arquivo
`CLOUDFLARE-REPUBLICAR-KORVIL-KONECTOR.md` atualizado, mantendo
`VAULT` + `AI`, depois reativar tudo de uma vez na tela do cofre e
testar no moto g15: uma IA, várias IAs, uma API verde e todas as
verdes ao mesmo tempo.
