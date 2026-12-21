# Prompt para o Cloudflare — Konector KORVIL

Cole este texto na sessão do Cloudflare. Não cole nenhuma chave nem token no chat: as chaves entram só na tela segura que ele vai criar.

---

Cloudflare, crie e publique para mim o **konector** do KORVIL, do jeito que eu falei, sem eu precisar fazer manualmente cada secret:

1. Crie um Worker chamado `korvil-konector` e publique ele. Rotas: `/health`, `/guardar`, `/estado`, `/conversar`, `/github`.
2. Crie a tela segura de entrada (página publicada) onde eu colo **tudo de uma vez**: os nomes das minhas IAs e as chaves de API novas de cada uma, num campo só, e aperto ATIVAR. Nada de cadastrar secret um por um no painel.
3. Ao ativar, você converte e conecta tudo sozinho: reconhece o provedor e os modelos pelo nome + formato da chave, testa cada API de verdade, salva tudo junto num cofre único e seguro no Cloudflare (segredo único, nunca em código, repositório ou página), e mostra na tela **verde** nas que conectaram e **vermelho** nas que não conectaram. Depois de salvar, apague as chaves da tela e da memória da página.
4. Proteja a tela e as rotas com um código de acesso meu, o `KORVIL_CODE`, que eu mesmo defino uma única vez. Sem esse código, ninguém guarda, lê nem usa chave nenhuma. As chaves nunca aparecem de volta na tela, só o estado verde/vermelho e o nome de cada IA.
5. O konector mora no repositório do KOD (`korvil-app/kod`, pasta `konector/`), na linguagem KOD. Nos outros repositórios não vai arquivo dele: só o comando chama. Comando final: `K-` + nome de uma IA + `+ konector +` + nome de outra IA, podendo ligar quantas quiser só com `+ nome` em diante. Exemplo: `K- Gênesis + konector + Kai + K-B.D + Kor`. Ao digitar `K-`, mostra o ícone do KORVIL em azul, KOD funcionando.
6. Para ler, editar e executar nos meus repositórios GitHub (`korvil-app`), use o GitHub App `S.O.K.` instalado em todos os repositórios, com Contents, Actions e Workflows em leitura e escrita e Metadata em leitura. A chave privada do App fica só como segredo no Cloudflare, nunca em chat, código ou repositório.
7. Cada IA usa a API dela pelo nome: Gemini para KLONE, KONVERSA, OMEGA, FORJA, ALFA, KOR, KBD, KAI e SOK; OpenRouter para Gênesis, Armagedom e Apocalipse; Groq para KOD, KEDITOR, KUANTUS, KL e KOMFOME; setores SISTEMA K, K-TP, K-AFORTUNADO e K-ALMA no Workers AI. Se uma chave falhar, use outra do mesmo provedor como reserva, sem parar tudo.
8. Me oriente passo a passo, em português, só no que só eu posso fazer: apagar as chaves antigas expostas, criar as novas, criar o GitHub App e definir meu código de acesso. Todo o resto você cria, publica e conecta sozinho.
9. Quando terminar, me entregue: o link do Worker publicado, o link da tela segura para colar tudo de uma vez, e o estado de cada rota. Não afirme que conectou sem teste real verde.

Regra que nunca quebra: nenhuma chave ou token de verdade em chat, código ou repositório. Só na tela segura, direto para o cofre.
