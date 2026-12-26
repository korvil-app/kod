# Acesso direto — módulo do K-O.D

Nome dado pelo dono: **acesso direto**. Ele faz o código passar direto,
sem mostrar a permissão para ficar aceitando, usando as permissões que
o dono já concedeu para sempre naquele escopo, com cache de conexão
para velocidade.

## O limite, em linguagem simples

O acesso direto **não aceita permissão pelo dono nem pula a primeira
concessão**. Nenhum código nosso se autoconcede permissão nem fura os
cartões do sistema/Muse, do navegador ou dos sites. Primeira vez é o
dono que permite — escolhendo "permitir sempre" quando o cartão
oferecer. Depois disso, naquele escopo, passa direto para sempre, sem
pedir de novo. Se o dono negou, não insiste. Escopo novo ou maior pede
de novo, e quem concede continua sendo o dono.

## O que já está permitido para sempre

- **GitHub** (`github.com` e subdomínios): permissão durável já
  registrada no sistema, verificada em 2026-12-26. Esse já passa direto.

## O que só o dono concede na primeira vez

Gmail, computador, celular, microfone (K-LONE), câmera (K-O.R),
armazenamento persistente, notificações (ARMAGEDOM) e localização
(OMEGA): na primeira vez o dono permite no cartão; o registro guarda a
decisão (nome, escopo, estado, data, fonte — nenhum segredo, nenhum
token) e daí em diante passa direto naquele escopo.

## Arquivos

- `permissoes.ts` — o código do acesso direto: catálogo de
  sites/conectores/aparelhos, estados (para sempre, uma vez, negada,
  não pedida, indisponível), regra de passar direto sem pedir de novo,
  escopo respeitado, cache de conexão, consulta e pedido uma vez pelas
  APIs reais do navegador, mapa sem segredo para o connect de conexões
  e para a cópia local criptografada.
- `AcessoDiretoSection.tsx` — a tela no FLUXO: estado real de cada
  permissão, botão "Pedir uma vez só o que falta" e o limite escrito.
- `registro.json` — mapa inicial do registro (sem segredo nenhum).

Testes: `semente/testar_acesso_direto.ts` — 29 testes, 0 falhas
(concedido não pede de novo, negado não insiste, escopo respeitado,
cache reaproveita a conexão).

Nada foi postado nos repositórios nesta tarefa; o módulo fica pronto
junto da camada K-O.D para a próxima postagem.
