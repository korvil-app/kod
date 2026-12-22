# Estrutura completa KORVIL — tudo junto, funcionando

Atualizado em 2026-12-22, só adicionando, sem apagar nada e sem
mexer em index original. Nomes exatos de repositório em código e
comando, letra por letra.

## Tudo que já estava configurado entra junto

1. Funcionamento de todos os repositórios em geral, cada coisa no
   repositório dono, interligados pelo konector.
2. Camadas do konector universal: `universal` > repositórios >
   conectores mestres > conexões > pontes > âncoras, quantidades
   calculadas da lista viva, sem número travado, reconhecendo
   repositório, arquivo, função e IA nova automaticamente
   (`POST /camadas`, `POST /universal`).
3. Voz da `konversa`: ouvir, falar, diálogo rápido/forte, comando,
   tradução, memória e segurança grátis (`POST /gratis` com
   `funcao`), voz do aparelho primeiro.
4. Cérebro do `alfa`: dono único de cérebro, memória e mentalidade
   (`POST /memoria`), modelo prioritário `gemma-4-26b-a4b-it`.
5. Menu IAs API (`konector/menu-ias-api.js`): ícone no canto
   inferior direito, verde/vermelho real, falar, ativar tudo,
   criar, executar comando `K- ... K-`, baixar arquivo completo e
   copiar código completo visíveis.
6. Offline: depois de abrir uma vez online, estado e registro ficam
   no aparelho; sem internet responde do interno e enfileira o que
   precisa de API/GitHub para sincronizar ao voltar online.
7. Cadeia: `genesis` -> `sok` -> `alfa` -> resto do corpo
   (`POST /cadeia`), tudo ao mesmo tempo, cada IA na sua função.
8. Nomes exatos: comando/código só com nome exato do repositório;
   nome errado é recusado com sugestão do nome exato.
9. Baixar arquivo completo e copiar código completo visíveis em
   todo arquivo/espaço criado, nunca removidos.
10. Interno/externo: interno completo só para KORVIL (sistema,
    painel, configurações, comandos, APIs); externo só o
    necessário para as pessoas, sem nada privado. Motor potente
    escondido dentro do `sok`; `korvil-app` externo simples e forte.
11. Mapa de modelos aprovado em 2026-12-22: 1 prioritário diferente
    por IA, todos grátis, combinando em qualquer combinação, uso
    econômico (`MAPA-MODELOS-APROVADO.md`, `POST /modelos`).
12. 2 Workers: principal `korvil-konector` (20) e separado
    `korvil-setores` (4 setores, 1 de cada vez), interligados pelo
    konector, dividindo a mesma cota grátis da conta.

## GitHub App `korvil-genesis` — um só, para todos

O mesmo GitHub App `korvil-genesis` funciona exatamente para todas
as IAs e todos os repositórios, atuais e novos reconhecidos
automaticamente, identidade pelo nome exato de cada repositório,
token limitado por repositório, sem criar app nem arquivo duplicado
para cada um. Ele entra na cadeia `genesis` -> `sok` -> `alfa` ->
resto do corpo e fica interligado pelo konector aos 2 Workers, sem
ficar de fora de nenhum lugar. App ID + `.pem` só na tela do cofre,
nunca em chat, código ou repositório.

## Aplicativos/páginas de cada IA — já existem, sem inventar novo

Os aplicativos/páginas de cada IA já foram criados nos
repositórios. Não criar aplicativo novo agora: o ponto é cada app
já existente funcionar realmente, certinho, com a página original
dela como base, interno completo para KORVIL, externo só o
necessário, ícone/menu no canto inferior direito, baixar arquivo
completo e copiar código completo visíveis, atualização sem refazer
tudo (menu e modelos vêm do `kod`/konector por ponte).

Estado conferido até 2026-12-22 (detalhe no relatório da tarefa):

1. Ícone/menu ligado na página original em 19 repositórios, lido de
   volta no GitHub em 2026-12-21: `genesis`, `sok`, `alfa`, `kor`,
   `kbd`, `klone`, `konversa`, `kod`, `forja`, `komfome`,
   `keditor`, `omega`, `kl`, `kuantus`, `sistemak`, `ktp`,
   `kafortunado`, `kalma`, `korvil-app`.
2. `kai`: index original ainda sem ícone/menu (cartão de aprovação
   expirou); falta aprovação para tentar de novo. Conferido de novo
   em 2026-12-22: sem menu no index.
3. `armageddon` e `apocalipse`: sem página original ainda; têm
   `ias-api.html` com menu, baixar e copiar (conferido em
   2026-12-22). Criar página original só com escolha de KORVIL.
4. Menu central `konector/menu-ias-api.js` conferido no repo `kod`
   em 2026-12-22, com baixar/copiar.
5. Falta testar no moto g15: voz/microfone, ícone e menu em cada
   página, verde/vermelho, baixar/copiar, offline e os modelos
   novos depois de republicar os Workers. Nada disso está afirmado
   como funcionando no aparelho até KORVIL confirmar.
