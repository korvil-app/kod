# Prompt para o Cloudflare — konector do KORVIL

Cole este texto na sessão do Cloudflare. Não cole nenhuma chave nem token no chat: as chaves entram só na tela segura que ele vai criar.

---

## REGRA DOS NOMES EXATOS — vale para tudo, desde o topo

Cloudflare, entenda exatamente: no comando e no código, os nomes são
exatamente os nomes dos repositórios, exatamente como são no GitHub —
sem acento, sem mudar letra, sem ponto, sem maiúscula diferente da
original. Exemplo certo: `K- genesis konector kai kbd kor K-`. Nome
bonito/com acento é só para falar e mostrar na tela. Se um nome citado
não existir exatamente assim, reconheça o erro, aponte e sugira o nome
exato do repositório antes de criar/ativar qualquer coisa.

Repositórios exatos (contas `korvil-app` e `sistemak`):
`korvil-app/Remix-`, `korvil-app/alfa`, `korvil-app/apocalipse`,
`korvil-app/armageddon`, `korvil-app/forja`, `korvil-app/genesis`,
`korvil-app/kafortunado`, `korvil-app/kai`, `korvil-app/kai_gemini`,
`korvil-app/kalma`, `korvil-app/kbd`, `korvil-app/keditor`,
`korvil-app/kl`, `korvil-app/kloja`, `korvil-app/klone`,
`korvil-app/kod`, `korvil-app/komfome`, `korvil-app/konversa`,
`korvil-app/kor`, `korvil-app/korvil-app`, `korvil-app/korvil-app1`,
`korvil-app/korvil-app2`, `korvil-app/ktp`, `korvil-app/kuantus`,
`korvil-app/omega`, `korvil-app/sistemak`, `korvil-app/sok`,
`sistemak/korvil-app`, `sistemak/korvil-app1`, `sistemak/korvil-app2`,
`sistemak/korvil-app2-main`, `sistemak/korvil-app567`,
`sistemak/korvil-appp`, `sistemak/korvil-central-home`,
`sistemak/korvil-central-home-439077f0`.

Os nomes exatos de cada arquivo/pasta de cada repositório estão no
registro `konector/registro-arquivos.json` do repo `korvil-app/kod`
(publicado em
https://korvil-app.github.io/kod/konector/registro-arquivos.json).
Consulte esse registro para entender exatamente cada arquivo de cada
repositório e reconhecer qualquer erro de nome. Só nomes/caminhos,
nenhum conteúdo, nenhuma chave.

Cloudflare, crie e publique para mim o **konector** do KORVIL, do jeito que eu falei, sem eu precisar fazer manualmente cada secret:

1. Crie um Worker chamado `korvil-konector` e publique ele. Rotas: `/health`, `/guardar`, `/estado`, `/conversar`, `/comando`, `/prompt`, `/nomes`, `/github`.
2. Crie a tela segura de entrada (página publicada) onde eu colo **tudo de uma vez**: os nomes das minhas IAs e as chaves de API novas de cada uma, num campo só, e aperto ATIVAR. Nada de cadastrar secret um por um no painel.
3. Ao ativar, você converte e conecta tudo sozinho: reconhece o provedor e os modelos pelo nome + formato da chave, testa cada API de verdade, salva tudo junto num cofre único e seguro no Cloudflare (segredo único, nunca em código, repositório ou página), e mostra na tela **verde** nas que conectaram e **vermelho** nas que não conectaram. Depois de salvar, apague as chaves da tela e da memória da página.
4. Proteja a tela e as rotas com um código de acesso meu, o `KORVIL_CODE`, que eu mesmo defino uma única vez. Sem esse código, ninguém guarda, lê nem usa chave nenhuma. As chaves nunca aparecem de volta na tela, só o estado verde/vermelho e o nome de cada IA.
5. O konector mora no repositório do kod (`korvil-app/kod`, pasta `konector/`), na linguagem kod. Nos outros repositórios não vai arquivo dele: só o comando chama. Comando final: `K-` + nome exato de um repositório + `konector` + nome exato de outro repositório, podendo ligar quantos quiser só com o nome exato em diante, fechando com `K-`. Exemplo: `K- genesis konector kai kbd kor K-`. Ao digitar `K-`, mostra o ícone do KORVIL em azul, kod funcionando.
6. Para ler, editar e executar nos meus repositórios GitHub (`korvil-app`), use o GitHub App `sok` instalado em todos os repositórios, com Contents, Actions e Workflows em leitura e escrita e Metadata em leitura. A chave privada do App fica só como segredo no Cloudflare, nunca em chat, código ou repositório.
7. Cada IA usa a API dela pelo nome: Gemini para klone, konversa, omega, forja, alfa, kor, kbd, kai e sok; OpenRouter para genesis, armageddon e apocalipse; Groq para kod, keditor, kuantus, kl e komfome; setores sistemak, ktp, kafortunado e kalma no Workers AI. Se uma chave falhar, use outra do mesmo provedor como reserva, sem parar tudo.
8. Me oriente passo a passo, em português, só no que só eu posso fazer: apagar as chaves antigas expostas, criar as novas, criar o GitHub App e definir meu código de acesso. Todo o resto você cria, publica e conecta sozinho.
9. Quando terminar, me entregue: o link do Worker publicado, o link da tela segura para colar tudo de uma vez, e o estado de cada rota. Não afirme que conectou sem teste real verde.

Regra que nunca quebra: nenhuma chave ou token de verdade em chat, código ou repositório. Só na tela segura, direto para o cofre.
