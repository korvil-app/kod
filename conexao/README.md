# conexao — kod (v2 frente1, offline principal)

Base de codigo aberto: WebSocket/WebRTC nativos do navegador + comando K-ONECTOR do KORVIL. Credito/licenca em `CREDITOS-E-LICENCAS.md`; biblioteca nao copiada.

## Executa offline agora (sem internet, sem API)
canal local entre abas/partes (BroadcastChannel ou barramento em memoria) + fila offline de mensagens — sem servidor, sem API.

## O que exige download/internet/modelo
Nada para baixar: WebSocket/WebRTC sao nativos. Conversar com outro aparelho exige rede e um servidor de sinalizacao/relay escolhido pelo Criador (WebRTC) ou servidor WebSocket; sem rede, so o canal local e a fila executam. Nenhuma chave/segredo neste pacote.

## Testar de verdade
- Terminal nesta pasta: `node teste-offline.mjs` (sai 0 = passou).
- Navegador: servir a pasta (`python3 -m http.server`) e abrir `index.html`; botao offline nao usa internet. Modulo JS nao abre direito por `file://` em todo navegador.

API externa, se um dia entrar, so agrega por cima — o principal e este offline. Nenhuma chave/segredo neste pacote.
