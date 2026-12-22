# Mapa de modelos aprovado — KORVIL, 2026-12-22

1 modelo prioritário diferente por IA, todos grátis do Workers AI,
todos combinando em qualquer combinação pelo konector.

Regra econômica: simples = só a IA dona + modelo prioritário dela;
grande/difícil = combina só os necessários (`combinar: [nomes exatos]`);
se um acabar, o próximo da cadeia assume; offline próprio primeiro
(código das IAs nos repositórios). Motor potente escondido dentro do
`sok`; `korvil-app` externo simples e forte, só resultado e o
necessário, sem mostrar sistema, comandos nem configurações.

## Worker principal `korvil-konector` (20)

1. `genesis` — `gpt-oss-120b`
2. `sok` — `glm-4.7-flash`
3. `estrutuario` — `llama-3.3-70b-instruct-fp8-fast`
4. `alfa` — `gemma-4-26b-a4b-it`
5. `kor` — `llama-3.2-11b-vision-instruct`
6. `kbd` — `bge-m3`
7. `klone` — `whisper-large-v3-turbo`
8. `konversa` — `melotts`
9. `kod` — `qwen3-30b-a3b-fp8`
10. `armageddon` — `llama-guard-3-8b`
11. `forja` — `mistral-small-3.1-24b-instruct`
12. `komfome` — `llama-3.2-3b-instruct`
13. `kai` — `llama-4-scout-17b-16e-instruct`
14. `keditor` — `flux-1-schnell`
15. `escrituario` — `m2m100-1.2b`
16. `apocalipse` — `granite-4.0-h-micro`
17. `omega` — `qwq-32b`
18. `korvil-app` — `deepseek-r1-distill-qwen-32b`
19. `kl` — `stable-diffusion-xl-base-1.0`
20. `kuantus` — `llama-3.1-8b-instruct-fp8`

## Worker separado `korvil-setores` (4 setores, 1 de cada vez)

1. `sistemak` — `llama-3.2-1b-instruct`
2. `ktp` — `gpt-oss-20b`
3. `kafortunado` — `qwen3.8-27b`
4. `kalma` — `whisper`

Arquivos: `worker-setores.js` + `wrangler-setores.toml` (referência).
Ligar o binding de serviço `KONECTOR` -> `korvil-konector` para
reserva união, `/github`, `/cadeia`, `/memoria` e `/camadas`.
A cota grátis é da conta inteira: os 2 Workers dividem os mesmos
10.000 Neurons/dia. Pago/third-party bloqueado.

## GitHub App `korvil-genesis`

Também entra na estrutura, não fica de fora de nenhum lugar:
cadeia `genesis` -> `sok` -> `alfa` -> resto do corpo, interligado
pelo konector aos 2 Workers, reconhecendo repositório/IA nova
automaticamente (listagem viva em `/cadeia` e `/camadas`).
App ID + `.pem` só na tela do cofre, nunca em chat, código ou
repositório.

## Rotas

- `POST /modelos {codigo}` — este mapa, no Worker principal.
- `POST /gratis {codigo, ia, texto?, audioBase64?, combinar?, nivel?, tentativas?}`
  — modelo prioritário aprovado da IA, fallback em cadeia, reserva união.
  `konversa` com `funcao` mantém as funções de voz já existentes.
- Rotas anteriores preservadas: `/health`, `/guardar`, `/estado`,
  `/conversar`, `/comando`, `/prompt`, `/nomes`, `/github`,
  `/memoria`, `/cadeia`, `/universal`, `/camadas`.
