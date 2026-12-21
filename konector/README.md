# konector — KOD

O konector fica direto na raiz do repositório **kod**: `kod/konector/`. Não tem pasta linguagem: a linguagem já é o nome **KOD**.

É código/programação na linguagem KOD, universal, uma coisa só que conecta para tudo: ponte, âncora, conexão e combinações entre todas as IAs, todas as APIs, todos os repositórios do KORVIL e todos os arquivos de cada um, o funcionamento da IA interna de todos eles e o funcionamento de todas as IAs reais criadas nos outros sites para cada um. Conecta várias coisas ao mesmo tempo e também individualmente. Todas as funções dos arquivos são universais.

UNIVERSAL: este arquivo serve para TODAS automaticamente — qualquer IA, qualquer API, qualquer repositório, qualquer arquivo e qualquer função, com reconhecimento automático de IA, API, repositório, arquivo e função. Não é feito para uma função, uma coisa ou uma API só. Nenhuma chave, token ou senha aqui: só nomes. As chaves ficam no cofre do Cloudflare.

TODAS acompanham todos os acontecimentos e todas podem usar a função de cada uma. Se uma usar uma função com outra, vira uma combinação; com outra e mais outra, vira outra combinação — sem excluir as outras, só adicionando mais combinações diferentes: combinações acumulam, nunca substituem nem apagam. Cada função e cada arquivo fica dentro do seu próprio repositório; o konector só chama/ativa essa função de conexão, já automático para sempre: ativação permanente, não precisa reativar.

## Dois modos

- **Sem token (principal, offline):** NÃO precisa token nem nada: só os códigos, as configurações e os nomes das coisas/das IAs implantados dentro do arquivo do konector (registro embutido) — é esse arquivo que conecta, lendo os nomes e conectando offline.
- **Com token (opcional):** Se um caso precisar de token, ativa de qualquer jeito pela opção com token: campo só na tela, nunca salvo em página, código ou repositório. A conexão nunca fica bloqueada esperando token.

**Para qualquer IA:** leia [DESCRICAO-KOD.md](DESCRICAO-KOD.md) (também em
[biblioteca/DESCRICAO-KOD.md](biblioteca/DESCRICAO-KOD.md)) — prompt mestre
curto com a linguagem KOD, o comando `K- ... K-`, o konector e suas regras,
para a IA já saber reconhecer, interpretar ao vivo e usar.

## Sintaxe

Regra: para ativar a linguagem KOD, sempre **K maiúsculo + traço**: `K-`.
Ao digitar `K-`, aparece o ícone do KORVIL em azul. Tudo que escrever/digitar
depois do `K-` se transforma em prompt de comando KOD: a interface e o plugin
mostram a transformação ao vivo, com os nomes reconhecidos em azul e a linha
pronta para copiar/executar no konector. Ex.: digitar
`K- Kai abre as câmeras do Kor` vira o prompt
`K- Kai konector Kor K-` com a instrução guardada. Sem `K-` maiúsculo, não
ativa.

```
K- Gênesis konector Kai K-
K- Gênesis konector Kai K-B.D Kor K-
```

Abre com **K-** e fecha com **K-** de novo, como uma chave, ícone nos dois
lados. Não precisa dos sinais de **+**: ativa só o KOD com K-, digita texto
descrito normal, pode ser até com sinais, qualquer coisa; no final coloca de
novo K-, fecha a chave, e automaticamente mostra a contagem do tempo que a
configuração está ativa/gerando; quando acaba, pisca e mostra **Concluído**.
Konector uma vez só, quantas IAs quiser. O + é opcional e aceito na leitura,
não é necessário. Funções universais podem vir no fim: `[ponte]`. Formas
antigas continuam aceitas só na leitura.

## Estrutura

- `index.html` — interface, a parte visual para usar fácil: painel de todos os tipos de conectores e funções, tudo interligado de cada IA, entrada para `api-ia/` e para cada pasta de função; escolhe funções, IAs, APIs, repositórios e arquivos sem criar código manualmente e gera o código KOD já pronto, com os nomes conectados em azul. Tem Baixar arquivo completo, Copiar todo o código do arquivo completo, copiar e baixar o código gerado.
- `konector.js` — interpreta a linha KOD, resolve no registro, reconhece automaticamente o tipo de qualquer nome (IA, setor, API, repositório, arquivo, função) e devolve as conexões.
- `registro.json` — registro universal: IAs do Corpo Universal, setores, APIs só pelo nome (nenhuma chave), repositórios reais de korvil-app e sistemak e a organização de cada API de cada IA.
- `ponte/` — liga sem duplicar; cada repositório só aponta para cá.
- `ancora/` — fixa onde cada nome está ancorado.
- `conexao/` — abre a conexão, várias ao mesmo tempo e individualmente.
- `combinacoes/` — combina qualquer nome com qualquer função.
- `biblioteca/` — Biblioteca Universal de links, sem duplicar nos outros repositórios.
- `grafo.js` — plugin implantado offline: grafo de conexão todas-com-todas (20 IAs + setores) embutido, funcionando offline depois de baixar/abrir uma vez, sem depender de internet nem de API para reconhecer e conectar os nomes. Online é ponte opcional por cima.
- `sw.js` — service worker que guarda os arquivos do konector no aparelho para abrir offline. O GitHub em si não é offline: o arquivo baixado/aberto é que funciona offline.
- `api-ia/` — organização de cada API de cada IA: nome da API + chave + ATIVAR, reconhecimento automático do provedor, verde só com confirmação real; a chave nunca fica salva na página, em código ou em repositório.

Dentro de cada pasta de função: `<função>.kod` com a ativação do konector no formato KOD, `<função>.js` com o código funcionando, `index.html` com a parte visual e `README.md` explicando. Todos universais, para qualquer IA, API, repositório, arquivo e função.

Nenhuma chave, token ou senha em código ou repositório: só nomes das APIs. As chaves ficam no cofre do Cloudflare.

## Nomes dos arquivos e atualização automática

Não precisa colocar os códigos em si dentro do konector, nem o nome do konector em cada arquivo em cada repositório. Só os **NOMES** dos códigos/arquivos e os **CAMINHOS** (repositório + caminho), que fica bem mais fácil e leve: `registro-arquivos.json` guarda só nome + caminho + repo dono de todos os arquivos dos 33 repositórios (27 de korvil-app + 6 de sistemak), nenhum conteúdo de código dos outros repositórios, nenhuma chave, sem token no funcionamento. A interface busca por nome de arquivo, repositório ou IA com reconhecimento automático e gera a linha KOD de conexão.

O konector **sempre ativa e adiciona automaticamente todas as coisas novas** que forem adicionadas nos repositórios, sempre atualizando:

- `atualizar.kod` + `atualizar.js` — as configurações e o código da atualização, na linguagem KOD: relista os repositórios públicos das duas contas e os nomes dos arquivos, regenera `registro-arquivos.json` e `registro.json` só adicionando o que é novo (nunca apaga nomes, combinações nem eventos; o que sumir fica marcado em `sumidos`, não excluído do registro).
- `.github/workflows/konector-atualizar.yml` no repositório kod — GitHub Actions agendado de hora em hora e manual: roda o `atualizar.js` e commita de volta se mudou. Sem token do usuário: só o token automático do próprio Actions.
- Ao abrir a página online, ela busca a versão nova do registro, mostra "atualizado em" e o que entrou de novo em azul, e guarda em cache (`sw.js`).

Automático de verdade pelo Actions + abertura da página; offline usa a última versão guardada no aparelho.

> Nota: a integração do GitHub recusou gravar direto em `.github/workflows/` (403, sem permissão de workflows). O arquivo pronto está em `konector/konector-atualizar.workflow.yml`: para ligar o automático de hora em hora, crie no GitHub o arquivo `.github/workflows/konector-atualizar.yml` no repositório kod com esse conteúdo (só o dono do repositório consegue). Enquanto isso, a atualização já funciona ao abrir a página online e rodando `node konector/atualizar.js`.

## A linguagem KOD

A linguagem KOD é universal e híbrida: usa qualquer tipo de linguagem — Node, Python, JavaScript, C++ e todas as outras — tudo combinado do que for precisar e for útil para usar na linguagem KOD. Por isso fica mais fácil ainda: qualquer linguagem de arquivo ou comando é aceita e combinada na KOD, sem travar em uma linguagem só. O konector reconhece a linguagem de cada arquivo pelo nome/caminho/extensão (`reconhecerLinguagem` em `konector.js`, mostrado na busca da interface) e combina a linguagem certa de cada um na conexão, sem precisar copiar o código: só nome + caminho + repo dono.

## Usar em qualquer página dele — plugin com uma linha

O konector também é um **plugin implantável**: com uma linha de script em
qualquer página dos sites publicados do KORVIL, qualquer caixa de
digitar/chat da página passa a reconhecer o comando certo:

```html
<script src="https://korvil-app.github.io/kod/konector/plugin.js"></script>
```

O comando certo, só ativando pelo modo KOD, o símbolo **K-**:

```
K- Gênesis konector Kai K-
K- Gênesis konector Kai K-B.D Kor K-
K- Kai konector korvil-app/kai multi-cameras.html K- [ponte]
K- KORVIL konector Gênesis S.O.K. ALFA Kai K- [conexao]
```

- Ao digitar `K-`, aparece na hora o ícone do KORVIL (o K da marca, o mesmo
  `icon.svg` da raiz do repositório kod) em azul, representando que o KOD
  está funcionando/ativado. Depois do nome da IA, o plugin sugere/completa
  `konector`.
- Com `K- Nome1 konector Nome2 Nome3 K-` (quantas quiser, sem sinais), a
  conexão ativa em azul na própria caixa/página, contagem ao vivo depois
  do fechamento e, quando acaba, pisca e mostra **Concluído**; a combinação
  acumula, sem apagar as anteriores.
- Sem `K-`, não ativa. Sem token. Offline depois de abrir uma vez: o
  `plugin.js` é um arquivo só, com os nomes implantados.

**Limite honesto:** em sites/chats de terceiros onde ele não implanta o
plugin, o comando sozinho não ativa — é só texto. Nas páginas dele com o
plugin implantado, e nos chats com o Muse/K-A.I, o comando certo ativa.

As lógicas completas ainda serão montadas depois; a estrutura já está
pronta para recebê-las, sem inventar lógica nova agora:
`window.KonectorPlugin.registrarLogica("nome", function (conexao) { ... })`
registra uma lógica chamada a cada ativação com
`{origem, destinos, funcoes, linhaKod}`; a página também recebe o evento
`konector:ativado`. Na interface (`index.html`) o mesmo comando funciona no
campo "Usar já — comando KOD: ative com K-".

A linguagem KOD funciona em todos os repositórios, dentro de qualquer
arquivo, literalmente qualquer arquivo e qualquer lugar. Para ativar, só
fazer o comando `K- ... K-` que já aparece o ícone do KOD. O
`konector/plugin.js` é implantável em qualquer página/arquivo dele, com
ativação só pelo comando.

## Organização das configurações

O que for da linguagem KOD fica só dentro da linguagem KOD; o que for das
configurações do konector fica dentro de cada pasta/passo do konector.
Nada de configuração solta misturada.

- **Biblioteca do KOD** (`biblioteca/configuracoes-kod.json`): a biblioteca
  gigante já com as configurações da linguagem criadas e prontas — sintaxe
  `K- ... K-`, reconhecimento de nomes e de qualquer linguagem, comandos
  prontos — para não ficar criando manualmente.
- **Cada pasta do konector** (`ponte/`, `ancora/`, `conexao/`,
  `combinacoes/`, `biblioteca/`, `api-ia/`) tem o seu `config.json` pronto
  dentro dela, com a configuração só daquela função.
