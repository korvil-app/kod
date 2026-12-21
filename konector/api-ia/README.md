# API-IA — konector (KOD)

Tela das organizações de cada API de cada IA do KORVIL, dentro do konector,
na raiz do repositório **kod**: `kod/konector/api-ia/`. O cofre que guarda e
ativa as chaves fica no Cloudflare; o S.O.K. sistematiza.

UNIVERSAL: este arquivo serve para TODAS automaticamente — qualquer IA, qualquer API, qualquer repositório, qualquer arquivo e qualquer função, com reconhecimento automático de IA, API, repositório, arquivo e função. Não é feito para uma função, uma coisa ou uma API só. Nenhuma chave, token ou senha aqui: só nomes. As chaves ficam no cofre do Cloudflare.

## Como funciona

- Cada IA e cada setor aparecem organizados com o nome da API deles e o provedor conhecido.
- Na caixa de ativação: escolher a IA, o **nome da API que ele nomeou** e a **chave que ele criou**, e apertar **ATIVAR**.
- Provedor e modelos são reconhecidos automaticamente pelo nome + chave, sem escolher modelo por modelo.
- **Verde** só se ativar de verdade, com confirmação do provedor. **Vermelho** se não ativar certo.
- Valor de chave nunca fica nesta página, em código ou em repositório — o campo é limpo depois do teste. Guardar é no cofre do Cloudflare.
- APIs só pelo nome: Gemini/AI Studio, OpenRouter, Groq, Pollinations, Cloudflare, GitHub API.

## Ativação no formato KOD

```
KOD K-konector api-ia
Kai K-konector Gemini/AI Studio [api-ia]
```

## Arquivos

- `index.html` — a tela das organizações de cada API de cada IA, parte visual para usar fácil.
- `reconhecer.js` — reconhecimento automático universal de provedor e o teste verde/vermelho do ATIVAR.
- `api-ia.js` — organização universal de cada API de cada IA a partir do registro do konector.
- `api-ia.kod` — ativação do konector na linguagem KOD.
- `apis.json` — organização de cada IA e setor com o nome da API e o provedor conhecido, sem nenhum valor de chave.
