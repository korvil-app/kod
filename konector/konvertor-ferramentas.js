/* V135 K-ONVERTOR + FERRAMENTAS (K-ONECTOR, dentro do K-O.D)
   Ordem do Criador 25/12: todas as IAs usam e arrumam as criacoes,
   ferramentas, ideias e programas que ja tem nos repositorios delas,
   funcionando melhor, em tempo real no KORVIL app para o Kai usar.
   Kai aceita qualquer arquivo (anexar/arrastar/colar), ZIP com varias
   pastas/arquivos/codigos mesmo pesado, SEM bloquear por tamanho:
   extrai um por um, entende, classifica pelo foco de cada IA, envia
   para o melhor repositorio de cada coisa (konvertor/<lote>/...),
   manifesto no GENESIS e no ESCRITUARIO (alfa), todas acompanhando
   todas pelo K-ONECTOR. Arquivo >16MB vai em partes de 8MB com
   manifesto (nunca bloqueia). Segredo nunca vai para repositorio.
   Historico: voltar a usar qualquer versao do index/APK e historico
   de todos os repositorios, no botao HISTORICO do index unico. */
const FERRAMENTAS = {
 "korvil-app": [
  "CENTRAL KORVIL",
  "FLUXO.md",
  "Jarvis.html",
  "alfa",
  "apps"
 ],
 "kod": [
  "app",
  "automacao",
  "cabeca",
  "corpo"
 ],
 "kai": [
  "1000130317.png",
  "FLUXO.md",
  "Programa Universal.html",
  "afinador.html"
 ],
 "kbd": [
  "FLUXO.md",
  "app",
  "aprimoramentos-clone-v1",
  "automacao",
  "biblioteca-korvil"
 ],
 "kor": [
  "CG",
  "FLUXO.md",
  "Multi Câmeras (1).html",
  "app",
  "aprimoramentos-clone-v1"
 ],
 "konversa": [
  "K-ONVERSA",
  "anuncios",
  "app",
  "aprimoramentos-clone-v1",
  "audio-virtual",
  "automacao"
 ],
 "keditor": [
  "anuncios",
  "app",
  "aprimoramentos-clone-v1",
  "automacao",
  "biblioteca-korvil",
  "cabeca"
 ],
 "sok": [
  "FLUXO.md",
  "app",
  "aprimoramentos-clone-v1",
  "automacao",
  "biblioteca-korvil"
 ],
 "alfa": [
  "FLUXO.md",
  "alfa-estrutura.html",
  "alfa-estrutura.json",
  "alfa-estrutura",
  "app"
 ],
 "omega": [
  "alfa-estrutura.html",
  "apk",
  "app",
  "apps-ias",
  "aprimoramentos-clone-v1"
 ],
 "forja": [
  "FLUXO.md",
  "app",
  "aprimoramentos-clone-v1",
  "automacao",
  "biblioteca-korvil"
 ],
 "ktp": [
  "Projeto Transformação (1).html",
  "Projeto Transformação completo (2).html",
  "Projeto Transformação completo.html",
  "Projeto Transformação.html"
 ],
 "kloja": [
  "app",
  "aprimoramentos-clone-v1",
  "biblioteca-korvil"
 ],
 "klone": [
  "app",
  "aprimoramentos-clone-v1",
  "audicao",
  "automacao",
  "biblioteca-korvil",
  "cabeca"
 ],
 "armageddon": [
  "automacao",
  "cabeca",
  "corpo",
  "ias-api.html"
 ],
 "komfome": [
  "app",
  "aprimoramentos-clone-v1",
  "automacao",
  "biblioteca-korvil",
  "cabeca",
  "corpo"
 ],
 "genesis": [
  "PrtScr.html",
  "automacao",
  "cabeca",
  "corpo-universal",
  "corpo"
 ],
 "apocalipse": [
  "automacao",
  "cabeca",
  "corpo",
  "ias-api.html"
 ],
 "kl": [
  "app.html",
  "automacao",
  "cabeca",
  "corpo"
 ],
 "kuantus": [
  "automacao",
  "cabeca",
  "corpo",
  "ias-api.html"
 ],
 "sistemak": [
  "app",
  "aprimoramentos-clone-v1",
  "automacao",
  "biblioteca-korvil",
  "cabeca"
 ],
 "kafortunado": [
  "app",
  "aprimoramentos-clone-v1",
  "automacao",
  "biblioteca-korvil",
  "cabeca"
 ],
 "kalma": [
  "app",
  "aprimoramentos-clone-v1",
  "automacao",
  "biblioteca-korvil",
  "cabeca"
 ],
 "korvil-app2": [
  ".bolt",
  "Dockerfile",
  "FLUXO.md"
 ],
 "korvil-app1": [
  ".bolt",
  "Dockerfile",
  "FLUXO.md",
  "docker-compose.yml"
 ],
 "Remix-": [
  ".env.example",
  ".sok-agent-modules.json",
  ".sok-memory.json",
  ".sok-versions.json"
 ],
 "kai_gemini": [
  ".nojekyll",
  ".nvmrc",
  "CHANGELOG.md",
  "CONTRIBUTING.md"
 ]
};
const REGRA = {
  konvertor: 'qualquer arquivo/ZIP pesado, anexar ou arrastar no chat do Kai, extrair, entender, classificar pelo foco, enviar a cada repo, todas arrumam e usam real no KORVIL app',
  ferramentas: 'cada IA usa e arruma as criacoes/ferramentas/ideias/programas do repo dela a cada ciclo de 3 min (campo ferramentas na ancora), todas acompanhando todas',
  historico: 'voltar a usar qualquer versao (index por commit, APK guardado) e historico de todos os repositorios no botao HISTORICO',
};
if (typeof module !== 'undefined') module.exports = { FERRAMENTAS, REGRA };
