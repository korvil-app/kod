# konector — KOD

O konector fica direto na raiz do repositório **kod**: `kod/konector/`. Não tem pasta linguagem: a linguagem já é o nome **KOD**.

É código/programação na linguagem KOD, universal, uma coisa só que conecta para tudo: ponte, âncora, conexão e combinações entre todas as IAs, todas as APIs, todos os repositórios do KORVIL e todos os arquivos de cada um, o funcionamento da IA interna de todos eles e o funcionamento de todas as IAs reais criadas nos outros sites para cada um. Conecta várias coisas ao mesmo tempo e também individualmente. Todas as funções dos arquivos são universais.

UNIVERSAL: este arquivo serve para TODAS automaticamente — qualquer IA, qualquer API, qualquer repositório, qualquer arquivo e qualquer função, com reconhecimento automático de IA, API, repositório, arquivo e função. Não é feito para uma função, uma coisa ou uma API só. Nenhuma chave, token ou senha aqui: só nomes. As chaves ficam no cofre do Cloudflare.

TODAS acompanham todos os acontecimentos e todas podem usar a função de cada uma. Se uma usar uma função com outra, vira uma combinação; com outra e mais outra, vira outra combinação — sem excluir as outras, só adicionando mais combinações diferentes: combinações acumulam, nunca substituem nem apagam. Cada função e cada arquivo fica dentro do seu próprio repositório; o konector só chama/ativa essa função de conexão, já automático para sempre: ativação permanente, não precisa reativar.

## Dois modos

- **Sem token (principal, offline):** NÃO precisa token nem nada: só os códigos, as configurações e os nomes das coisas/das IAs implantados dentro do arquivo do konector (registro embutido) — é esse arquivo que conecta, lendo os nomes e conectando offline.
- **Com token (opcional):** Se um caso precisar de token, ativa de qualquer jeito pela opção com token: campo só na tela, nunca salvo em página, código ou repositório. A conexão nunca fica bloqueada esperando token.

## Sintaxe

```
Gênesis K-konector Kai K-B.D Kor
```

O símbolo **K-** marca conectado (azul na interface) e os nomes seguintes entram na mesma conexão. Funções universais podem vir no fim: `[ponte+conexao]`.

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
