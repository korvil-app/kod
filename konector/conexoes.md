# konector — conexões

Universal é o konector. Dentro dele, nesta ordem, uma dentro da outra:

1. conectores mestres
2. conexões
3. pontes mestres
4. pontes
5. âncoras mestres
6. âncoras

Uma coisa só, com vários múltiplos das combinações de cada um.
Sem número exato/fixo, só a lógica: sempre que adicionar/criar mais
coisas, a quantidade de combinações de cada coisa aumenta automaticamente.
Arquivo: `konector/conexoes.js`, biblioteca num lugar só, sem pirâmide de arquivos.
Caminhos em minúsculo, sem sinal e sem espaço; nome exibido original.
Original fica no repo dono; aqui só ponte e cálculo.

Cálculos de cada conexão/âncora: verde/vermelho, prioridade, cota restante,
custo e latência decidem a rota. Qualquer IA usa qualquer API verde, uma só
com fallback automático ou todas as verdes ao mesmo tempo. Offline: interno
responde e enfileira; online: combina interno + API verde e sincroniza a fila.
IA/repo/API novo entra por `registrar()` sem criar arquivo novo.
Executar/criar nos repos pelo GitHub App `korvil-genesis` quando App ID e
`.pem` estiverem no cofre; nunca no chat, código ou repo.
