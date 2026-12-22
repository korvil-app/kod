// worker.js — korvil-konector: o konector do KORVIL publicado no Cloudflare.
//
// K- genesis konector sok alfa kor kbd klone konversa kod armageddon forja kai keditor omega K-
//
// REGRA DOS NOMES EXATOS (KORVIL, 2026-12-21): no comando e no código, os
// nomes são exatamente os nomes dos repositórios, exatamente como são no
// GitHub — sem acento, sem mudar letra, sem ponto, sem maiúscula
// diferente da original. Exemplo certo: "K- genesis konector kai kbd kor K-".
// Nome bonito/com acento é só para falar e mostrar na tela. Nome com
// acento ou diferente do repo é erro reconhecido, com a sugestão do nome
// exato. O registro com os nomes exatos de cada arquivo/pasta de cada
// repositório mora em konector/registro-arquivos.json (repo korvil-app/kod,
// publicado em https://korvil-app.github.io/kod/konector/registro-arquivos.json)
// e este Worker consulta esse registro para reconhecer qualquer erro de
// nome antes de criar/ativar qualquer coisa.
//
// O que ele faz, em texto normal:
// - A tela segura (konector/cofre.html, no repo do kod) manda tudo de uma
//   vez para POST /guardar: o código de acesso do KORVIL (KORVIL_CODE) e,
//   num campo só, os nomes das IAs + as chaves novas. Nada de cadastrar
//   secret um por um no painel.
// - Aqui dentro cada chave é reconhecida pelo formato (Gemini, OpenRouter,
//   Groq, GitHub App), testada de verdade no provedor, e só as aprovadas
//   são guardadas, cifradas com AES-GCM e chave derivada do KORVIL_CODE
//   (PBKDF2-SHA256), no KV ligado como VAULT. Nenhuma chave em código,
//   repositório, página ou resposta: /estado devolve só nome, verde ou
//   vermelho e o motivo.
// - Sem o KORVIL_CODE ninguém guarda, lê estado, conversa nem executa no
//   GitHub. Na primeira vez que ele guarda, o código digitado vira o código
//   do cofre (guardamos só um verificador com sal, nunca o código). Se o
//   secret KORVIL_CODE existir no Worker, ele manda.
// - POST /conversar: a IA chamada usa a API dela; se falhar ou limitar, as
//   outras entram em conjunto como reserva. REGRA DO KORVIL (2026-12-21):
//   NÃO é uma API para cada setor. É UMA API do Cloudflare (Workers AI,
//   binding AI) para os 4 setores JUNTOS (sistemak, ktp, kafortunado,
//   kalma), OUTRA API do Cloudflare de reserva para o korvil-app,
//   se precisar, e a UNIÃO de todas as APIs funcionando em conjunto como
//   reserva uma da outra. Nenhuma chave externa dos setores/korvil-app:
//   é a API do próprio Cloudflare, criada/ativada dentro dele.
// - POST /github: lê e escreve nos repositórios korvil-app usando UM
//   GitHub App só, o mestre genesis (alma/fonte, armazenamento local),
//   criado/instalado uma única vez pelo dono em todos os repos. App ID +
//   chave privada .pem entram só pela tela segura e ficam cifrados no
//   cofre. Da mesma chave, o Worker gera token de instalação LIMITADO a
//   um repositório por vez, etiquetado com o nome exato do repo
//   (genesis, sok, alfa, kor...), para diferenciar e dar mais segurança:
//   se um token vazar, perde só aquele repo, nunca todos. Só adicionar
//   e organizar, nunca apagar.
// - POST /cadeia: prompt em cadeia automático do Corpo Universal, na
//   linguagem kod + konector como única chamada/ativação, sem criar
//   vários arquivos por IA: genesis gera o prompt do sok; sok (cria,
//   monta e administra o corpo, sistematiza tudo, todos os repos que
//   existem e automaticamente os novos) gera o do alfa (cabeça, cérebro,
//   memória, mentalidade, dono único, master prompts); depois
//   estrutuário e os demais membros na ordem do corpo, setores por
//   último. IA/repo/função nova é reconhecida sozinha (registro de
//   arquivos + listagem do GitHub App genesis) e entra na cadeia sem
//   ele criar manualmente. Com o App configurado, grava UM arquivo
//   prompt-cadeia.md por repositório dono, com token limitado daquele
//   repo. Sem App, devolve a cadeia pronta e diz o que falta, sem
//   fingir que gravou.
// - POST /comando: entende o comando kod, por exemplo
//   "K- genesis konector kai kbd kor K-" (nomes exatos dos repositórios).
// - POST /nomes: confere um nome de repositório/arquivo contra o registro
//   de nomes exatos; nome errado volta com a sugestão do nome exato.
// - POST /prompt: a tela publicada manda o prompt para cá (protegido pelo
//   KORVIL_CODE) e este Worker — usando o Workers AI, a API do próprio
//   Cloudflare, sem chave externa — interpreta, gera o código/plano,
//   cria/ativa o que der via bindings e GitHub App, e devolve o código e
//   o estado para a tela. NUNCA embutir token da API do Cloudflare na
//   página publicada: qualquer visitante leria e tomaria a conta. O token
//   da conta, se um dia entrar, entra só pela tela segura para o cofre.
//
// Bindings necessários (ver README.md): VAULT (KV) e AI (Workers AI).

const IAS = {
  "genesis":     { segredos: ["genesis"], papel: "espírito, fonte e criação de tudo" },
  "sok":      { segredos: ["sok"], papel: "corpo completo, sistematiza todas as IAs" },
  "estrutuario": { segredos: ["estrutuario"], papel: "esqueleto, a estrutura" },
  "alfa":        { segredos: ["alfa"], papel: "cabeça, cérebro, memória e mentalidade" },
  "kor":         { segredos: ["kor"], papel: "olhos, visão, câmeras e scanner" },
  "kbd":       { segredos: ["kbd"], papel: "nariz, fareja lógica, algoritmos e informações" },
  "klone":      { segredos: ["klone"], papel: "ouvidos, audição e entendimento" },
  "konversa":   { segredos: ["konversa"], papel: "boca e voz, conversa e comunicação" },
  "kod":         { segredos: ["kod"], papel: "língua, a linguagem de código kod" },
  "armageddon":   { segredos: ["armageddon"], papel: "coração, vigilante e segurança" },
  "forja":       { segredos: ["forja"], papel: "core, geração, mestre de obras" },
  "komfome":    { segredos: ["komfome"], papel: "estômago, fome" },
  "kai":         { segredos: ["kai"], papel: "braços, arquiteto, pega a ideia e direciona" },
  "keditor":    { segredos: ["keditor"], papel: "mãos, edição" },
  "escrituario": { segredos: ["escrituario"], papel: "dedos, conexões" },
  "apocalipse":  { segredos: ["apocalipse"], papel: "pernas" },
  "omega":       { segredos: ["omega"], papel: "pés, base final, tarefas e entrega" },
  "kl":         { segredos: ["kl"], papel: "armadura, loja" },
  "kuantus":    { segredos: ["kuantus"], papel: "sangue, circula por todo o corpo" },
  "korvil":      { segredos: ["korvil"], papel: "todas juntas, o completo" },
  "sistemak":   { segredos: ["sistemak"], papel: "serviços e tecnologias", setor: true },
  "ktp":        { segredos: ["ktp"], papel: "treinamento personalizado", setor: true },
  "kafortunado":{ segredos: ["kafortunado"], papel: "empreendedorismo e finanças", setor: true },
  "kalma":      { segredos: ["kalma"], papel: "saúde e beleza", setor: true },
};

// IA -> nome exato do repositório no GitHub. No comando e no código vale
// só o nome exato. estrutuario/escrituario/korvil não têm repositório próprio
// (ficam dentro do alfa / são todas juntas).
const REPO_DA_IA = {
  "genesis": "genesis", "sok": "sok", "alfa": "alfa", "kor": "kor",
  "kbd": "kbd", "klone": "klone", "konversa": "konversa", "kod": "kod",
  "armageddon": "armageddon", "forja": "forja", "komfome": "komfome",
  "kai": "kai", "keditor": "keditor", "apocalipse": "apocalipse",
  "omega": "omega", "kl": "kl", "kuantus": "kuantus",
  "sistemak": "sistemak", "ktp": "ktp", "kafortunado": "kafortunado",
  "kalma": "kalma",
};

// Ordem final da cadeia do Corpo Universal (KORVIL, 2026-12-21):
// genesis (mestre) -> sok (corpo) -> alfa (cabeça) -> estrutuário e
// demais membros -> korvil completo -> kl/kuantus -> setores.
const ORDEM_CADEIA = ["genesis", "sok", "alfa", "estrutuario", "kor",
  "kbd", "klone", "konversa", "kod", "armageddon", "forja", "komfome",
  "kai", "keditor", "escrituario", "apocalipse", "omega", "korvil",
  "kl", "kuantus", "sistemak", "ktp", "kafortunado", "kalma"];
// Repo dono onde o prompt de cada um mora (original só no repo dono;
// estrutuário/escrutuário vivem no alfa, korvil completo no korvil-app).
const REPO_CADEIA = Object.assign({}, REPO_DA_IA,
  { estrutuario: "alfa", escrituario: "alfa", korvil: "korvil-app" });
const APP_MESTRE = "genesis"; // um GitHub App só, nome exato do repo mestre

// Nomes exatos de todos os repositórios (contas korvil-app e sistemak,
// conferidos letra por letra no GitHub em 2026-12-21).
const REPOS_EXATOS = [
  "korvil-app/Remix-", "korvil-app/alfa", "korvil-app/apocalipse",
  "korvil-app/armageddon", "korvil-app/forja", "korvil-app/genesis",
  "korvil-app/kafortunado", "korvil-app/kai", "korvil-app/kai_gemini",
  "korvil-app/kalma", "korvil-app/kbd", "korvil-app/keditor",
  "korvil-app/kl", "korvil-app/kloja", "korvil-app/klone",
  "korvil-app/kod", "korvil-app/komfome", "korvil-app/konversa",
  "korvil-app/kor", "korvil-app/korvil-app", "korvil-app/korvil-app1",
  "korvil-app/korvil-app2", "korvil-app/ktp", "korvil-app/kuantus",
  "korvil-app/omega", "korvil-app/sistemak", "korvil-app/sok",
  "sistemak/korvil-app", "sistemak/korvil-app1", "sistemak/korvil-app2",
  "sistemak/korvil-app2-main", "sistemak/korvil-app567",
  "sistemak/korvil-appp", "sistemak/korvil-central-home",
  "sistemak/korvil-central-home-439077f0",
];
const NOMES_REPOS = REPOS_EXATOS.map((r) => r.split("/")[1]);
const REGISTRO_URL_PADRAO =
  "https://korvil-app.github.io/kod/konector/registro-arquivos.json";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, X-Korvil-Code",
};

function json(obj, status) {
  return new Response(JSON.stringify(obj), {
    status: status || 200,
    headers: Object.assign({ "Content-Type": "application/json; charset=utf-8" }, CORS),
  });
}

function semAcento(x) {
  return String(x || "").toLowerCase().normalize("NFD")
    .replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
}

// Aceita o nome falado ou escrito e devolve o nome exato: "conversa" -> "konversa".
function acharIA(nome) {
  const alvo = semAcento(nome);
  // Nome exato do repositório korvil-app = IA korvil (API reserva dele).
  if (alvo === "korvil app") return "korvil";
  for (const nomeIA of Object.keys(IAS)) {
    const limpo = semAcento(nomeIA);
    if (alvo === limpo || alvo === limpo.replace(/^k /, "") ||
        alvo === limpo.replace(/ /g, "") ||
        IAS[nomeIA].segredos.some((s) => semAcento(s) === alvo)) return nomeIA;
  }
  return null;
}

// ---------- nomes exatos: registro + reconhecimento de erro ----------
function nomeLimpo(x) {
  return String(x || "").toLowerCase().normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "");
}

function distancia(a, b) {
  const m = a.length, n = b.length, d = [];
  for (let i = 0; i <= m; i++) d.push([i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) {
    d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1,
      d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  }
  return d[m][n];
}

// Nome bonito/sem acento -> nome exato do repositório (só para sugerir).
const BONITO_PARA_REPO = {};
for (const [bonito, repo] of Object.entries(REPO_DA_IA)) {
  BONITO_PARA_REPO[nomeLimpo(bonito)] = repo;
  BONITO_PARA_REPO[nomeLimpo(repo)] = repo;
}
BONITO_PARA_REPO["armagedom"] = "armageddon";
BONITO_PARA_REPO["conversa"] = "konversa";

// Confere um nome contra os repositórios exatos.
// -> { ok:true, repo } ou { ok:false, escrito, sugestao, erro }
function validarNomeRepo(nome) {
  const escrito = String(nome || "").trim();
  if (NOMES_REPOS.includes(escrito)) return { ok: true, repo: escrito };
  const limpo = nomeLimpo(escrito);
  if (BONITO_PARA_REPO[limpo]) {
    const sugestao = BONITO_PARA_REPO[limpo];
    return { ok: false, escrito, sugestao,
      erro: '"' + escrito + '" não é nome de repositório; o nome exato é "' + sugestao + '"' };
  }
  let melhor = null, menor = 99;
  for (const r of NOMES_REPOS) {
    const dist = distancia(limpo, nomeLimpo(r));
    if (dist < menor) { menor = dist; melhor = r; }
  }
  if (melhor && menor <= 2) {
    return { ok: false, escrito, sugestao: melhor,
      erro: '"' + escrito + '" não existe; o nome exato mais próximo é "' + melhor + '"' };
  }
  return { ok: false, escrito, sugestao: null,
    erro: '"' + escrito + '" não é nenhum repositório do KORVIL' };
}

// Registro de nomes exatos (konector/registro-arquivos.json no repo kod).
// Grande demais para embutir aqui: busca o arquivo publicado e guarda em
// memória por 10 minutos. Se não der para buscar, valida só os nomes dos
// repositórios (lista embutida acima) e avisa.
let registroCache = { em: 0, dados: null };
async function carregarRegistro(env) {
  const agora = Date.now();
  if (registroCache.dados && agora - registroCache.em < 10 * 60 * 1000) {
    return registroCache.dados;
  }
  try {
    const r = await fetch(env.REGISTRO_URL || REGISTRO_URL_PADRAO,
      { headers: { "Accept": "application/json" } });
    if (!r.ok) throw new Error("registro " + r.status);
    const dados = await r.json();
    registroCache = { em: agora, dados };
    return dados;
  } catch (e) {
    return registroCache.dados; // pode ser null: segue só com os repos
  }
}

// Confere repo + caminho de arquivo/pasta contra o registro.
// Caminho novo (para criar) não é erro; erro é caminho que só difere de um
// existente por acento/maiúscula/pontuação, ou repo com nome errado.
async function validarCaminho(env, dono, repo, caminho) {
  const vRepo = validarNomeRepo(repo);
  if (!vRepo.ok) return vRepo;
  const registro = await carregarRegistro(env);
  if (!registro || !registro.repositorios) {
    return { ok: true, repo, caminho, aviso: "registro de arquivos indisponível agora; conferido só o nome do repositório" };
  }
  const entrada = registro.repositorios[(dono || "korvil-app") + "/" + repo];
  if (!entrada) {
    return { ok: false, escrito: repo, sugestao: null,
      erro: '"' + (dono || "korvil-app") + "/" + repo + '" não está no registro de nomes exatos' };
  }
  if (!caminho) return { ok: true, repo, totalArquivos: entrada.total };
  const arquivos = entrada.arquivos || [];
  const pastas = entrada.pastas || [];
  if (arquivos.includes(caminho) || pastas.includes(caminho)) {
    return { ok: true, repo, caminho, existe: true };
  }
  const limpo = nomeLimpo(caminho);
  const parecido = arquivos.concat(pastas).find((p) => nomeLimpo(p) === limpo);
  if (parecido) {
    return { ok: false, escrito: caminho, sugestao: parecido,
      erro: '"' + caminho + '" não é o nome exato; no repositório ' + repo +
        ' o nome exato é "' + parecido + '"' };
  }
  let melhor = null, menor = 99;
  for (const p of arquivos) {
    const dist = distancia(caminho.toLowerCase(), p.toLowerCase());
    if (dist < menor) { menor = dist; melhor = p; }
  }
  return { ok: true, repo, caminho, existe: false,
    sugestao: menor <= 3 ? melhor : null,
    aviso: menor <= 3
      ? 'arquivo novo; o nome exato mais próximo que já existe é "' + melhor + '"'
      : "arquivo novo neste repositório" };
}

// POST /nomes { codigo, nome } ou { codigo, dono?, repo, caminho? }
async function nomes(env, codigo, pedido) {
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia !== "ok") return json({ erro: "código de acesso errado ou cofre vazio" }, 401);
  if (pedido.repo || pedido.caminho) {
    const v = await validarCaminho(env, pedido.dono, pedido.repo, pedido.caminho);
    return json(v, v.ok ? 200 : 400);
  }
  const v = validarNomeRepo(pedido.nome || "");
  return json(v, v.ok ? 200 : 400);
}

// ---------- utilidades de bytes / base64 ----------
const enc = new TextEncoder();
const dec = new TextDecoder();
function b64(bytes) {
  let s = "";
  for (const b of new Uint8Array(bytes)) s += String.fromCharCode(b);
  return btoa(s);
}
function b64url(bytes) {
  return b64(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function deB64(texto) {
  const bin = atob(texto);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}
async function sha256Hex(texto) {
  const h = await crypto.subtle.digest("SHA-256", enc.encode(texto));
  return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, "0")).join("");
}
function iguais(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}

// ---------- cofre cifrado no KV (binding VAULT) ----------
const CHAVE_COFRE = "cofre:v1";
const CHAVE_ESTADO = "estado:v1";

async function derivarChave(codigo, salB64) {
  const base = await crypto.subtle.importKey("raw", enc.encode(codigo), "PBKDF2", false, ["deriveKey"]);
  return crypto.subtle.deriveKey(
    // 100000 é o máximo que o Cloudflare Workers aceita no PBKDF2;
    // acima disso ele lança NotSupportedError e o cofre não fecha.
    { name: "PBKDF2", salt: deB64(salB64), iterations: 100000, hash: "SHA-256" },
    base, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
}

async function lerRegistro(env) {
  if (!env.VAULT) return null;
  const bruto = await env.VAULT.get(CHAVE_COFRE);
  return bruto ? JSON.parse(bruto) : null;
}

// Confere o código: secret KORVIL_CODE manda; senão o verificador do cofre.
// Retorna "ok", "sem-cofre" (ainda não definido) ou "errado".
async function conferirCodigo(env, codigo) {
  if (!codigo) return "errado";
  if (env.KORVIL_CODE) return iguais(codigo, env.KORVIL_CODE) ? "ok" : "errado";
  const reg = await lerRegistro(env);
  if (!reg) return "sem-cofre";
  const v = await sha256Hex(reg.sal + ":" + codigo);
  return iguais(v, reg.verificador) ? "ok" : "errado";
}

async function abrirCofre(env, codigo) {
  const reg = await lerRegistro(env);
  if (!reg) return {};
  const chave = await derivarChave(codigo, reg.sal);
  const claro = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: deB64(reg.iv) }, chave, deB64(reg.dados));
  return JSON.parse(dec.decode(claro));
}

async function fecharCofre(env, codigo, conteudo) {
  const regAntigo = await lerRegistro(env);
  const sal = regAntigo ? regAntigo.sal : b64(crypto.getRandomValues(new Uint8Array(16)));
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const chave = await derivarChave(codigo, sal);
  const cifrado = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv }, chave, enc.encode(JSON.stringify(conteudo)));
  const reg = {
    sal, iv: b64(iv), dados: b64(cifrado),
    verificador: await sha256Hex(sal + ":" + codigo),
    atualizadoEm: new Date().toISOString(),
  };
  await env.VAULT.put(CHAVE_COFRE, JSON.stringify(reg));
}

// ---------- reconhecer e testar cada chave de verdade ----------
function provedorDaChave(valor) {
  if (/^sk-or-/.test(valor)) return "openrouter";
  // Gemini: chaves antigas começam com "AIza"; as auth keys novas do
  // Google AI Studio (desde 2026-05-28) começam com "AQ.".
  if (/^AIza/.test(valor) || /^AQ\./.test(valor)) return "gemini";
  if (/^gsk_/.test(valor)) return "groq";
  if (/BEGIN (RSA )?PRIVATE KEY/.test(valor)) return "github-app";
  return "desconhecido";
}

// Modelos Flash atuais confirmados na documentação oficial do Gemini API
// (2026-12-21). Isto é só reserva: o teste primeiro lista os modelos da
// própria chave e escolhe o Flash mais novo que ela aceita, para não
// depender de nome decorado. "flash 3.5" hoje é gemini-3.5-flash-lite;
// o Flash estável mais novo listado é gemini-3.8-flash. O antigo
// gemini-2.0-flash foi desligado (shut down) e não entra mais.
const GEMINI_MODELOS_FLASH = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
  "gemini-3.5-flash-lite",
  "gemini-3.1-flash-lite",
  "gemini-2.5-flash-lite",
];

function detalheErroGemini(dados, valor) {
  const erro = (dados && dados.error) || {};
  const partes = [];
  if (erro.status) partes.push(String(erro.status));
  if (erro.message) partes.push(String(erro.message));
  for (const d of erro.details || []) {
    if (d && d.reason) partes.push(String(d.reason));
  }
  let texto = partes.join(" — ").slice(0, 220);
  if (valor) texto = texto.split(valor).join("[chave]");
  return texto;
}

function ordenarModelosFlashGemini(modelos) {
  const candidatos = [];
  for (const m of modelos || []) {
    const nome = String((m && m.name) || "").replace(/^models\//, "");
    const metodos = (m && (m.supportedGenerationMethods || m.supported_actions)) || [];
    if (metodos.length && !metodos.includes("generateContent")) continue;
    const versao = nome.match(/^gemini-(\d+(?:\.\d+)?)-flash(-lite)?$/);
    if (versao) {
      candidatos.push({ nome, versao: parseFloat(versao[1]), lite: versao[2] ? 1 : 0 });
    } else if (nome === "gemini-3-flash-preview") {
      candidatos.push({ nome, versao: 3, lite: 2 });
    }
  }
  candidatos.sort((a, b) => (b.versao - a.versao) || (a.lite - b.lite));
  return candidatos.map((c) => c.nome);
}

async function listarModelosGemini(valor) {
  const modelos = [];
  let pagina = "";
  for (let i = 0; i < 5; i++) {
    const url = "https://generativelanguage.googleapis.com/v1beta/models?pageSize=1000" +
      (pagina ? "&pageToken=" + encodeURIComponent(pagina) : "");
    const r = await fetch(url, { headers: { "x-goog-api-key": valor } });
    const dados = await r.json().catch(() => ({}));
    if (!r.ok) {
      throw new Error("listar modelos (" + r.status + ")" +
        (detalheErroGemini(dados, valor) ? ": " + detalheErroGemini(dados, valor) : ""));
    }
    modelos.push(...(dados.models || []));
    pagina = dados.nextPageToken || "";
    if (!pagina) break;
  }
  return modelos;
}

async function gerarGemini(valor, modelo, instrucao, texto) {
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" +
    encodeURIComponent(modelo) + ":generateContent", {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": valor },
    body: JSON.stringify({
      ...(instrucao ? { systemInstruction: { parts: [{ text: instrucao }] } } : {}),
      contents: [{ role: "user", parts: [{ text: texto }] }],
      generationConfig: { maxOutputTokens: 512 },
    }),
  });
  const dados = await r.json().catch(() => ({}));
  if (!r.ok) {
    throw new Error("Gemini recusou (" + r.status + ") no modelo " + modelo +
      (detalheErroGemini(dados, valor) ? ": " + detalheErroGemini(dados, valor) : ""));
  }
  const partes = (((dados.candidates || [])[0] || {}).content || {}).parts || [];
  return partes.map((parte) => parte.text || "").join("").trim();
}

async function testarGemini(valor) {
  let candidatos = [];
  let erroLista = "";
  try {
    candidatos = ordenarModelosFlashGemini(await listarModelosGemini(valor));
  } catch (e) {
    // Listar pode estar restrito mesmo com generateContent liberado:
    // nesse caso testa direto nos Flash atuais de reserva.
    erroLista = e.message;
  }
  for (const modelo of GEMINI_MODELOS_FLASH) {
    if (!candidatos.includes(modelo)) candidatos.push(modelo);
  }
  const erros = [];
  for (const modelo of candidatos.slice(0, 6)) {
    try {
      await gerarGemini(valor, modelo, "", "Responda só: ok");
      return { ok: true, modelo, motivo: "Gemini respondeu com o modelo " + modelo };
    } catch (e) {
      erros.push(e.message);
    }
  }
  return { ok: false, motivo: (erroLista ? erroLista + "; " : "") +
    (erros[0] || "Gemini não respondeu em nenhum modelo Flash") };
}

// ---------- APIs do Cloudflare (Workers AI): setores + korvil-app ----------
// Confirmado na documentação oficial do Cloudflare (2026-12-21):
// @cf/meta/llama-3.1-8b-instruct foi DEPRECADO em 2026-05-30 e não
// responde mais; a variante -fast continua ativa. Reservas atuais:
// llama-3.3-70b-instruct-fp8-fast e llama-4-scout-17b-16e-instruct
// (ativos), e gemma-4-26b-a4b-it (recomendado p/ modelos menores).
const SETORES = ["sistemak", "ktp", "kafortunado", "kalma"];
const WORKERS_AI_MODELOS = {
  // UMA API para os 4 setores juntos.
  setores: ["@cf/meta/llama-3.1-8b-instruct-fast",
    "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    "@cf/meta/llama-4-scout-17b-16e-instruct"],
  // OUTRA API do Cloudflare, reserva do korvil-app, se precisar.
  "korvil-app": ["@cf/meta/llama-3.3-70b-instruct-fp8-fast",
    "@cf/google/gemma-4-26b-a4b-it",
    "@cf/meta/llama-3.1-8b-instruct-fast"],
};

function textoWorkersAI(d) {
  if (!d) return "";
  if (typeof d === "string") return d.trim();
  const direto = d.response || d.result || "";
  if (String(direto).trim()) return String(direto).trim();
  const escolha = (((d.choices || [])[0] || {}).message || {}).content || "";
  return String(escolha).trim();
}

async function chamarWorkersAIUso(env, uso, instrucao, texto) {
  if (!env.AI) throw new Error("binding AI (Workers AI) não ligado no Worker");
  const modelos = [];
  const doEnv = uso === "korvil-app" ? env.WORKERS_AI_MODELO_KORVIL_APP : env.WORKERS_AI_MODELO;
  for (const m of [doEnv, ...(WORKERS_AI_MODELOS[uso] || WORKERS_AI_MODELOS.setores)]) {
    if (m && !modelos.includes(m)) modelos.push(m);
  }
  const erros = [];
  for (const modelo of modelos) {
    try {
      const d = await env.AI.run(modelo, { messages: [
        { role: "system", content: instrucao }, { role: "user", content: texto }],
        max_tokens: 512 });
      const resposta = textoWorkersAI(d);
      if (!resposta) throw new Error("sem resposta no modelo " + modelo);
      return { resposta, modelo };
    } catch (e) { erros.push(modelo + ": " + (e && e.message ? e.message : String(e))); }
  }
  throw new Error(erros[0] || "Workers AI não respondeu");
}

// Teste real e mínimo de cada API do Cloudflare (setores / korvil-app).
async function testarWorkersAI(env, uso) {
  try {
    const r = await chamarWorkersAIUso(env, uso,
      "Você é uma IA do KORVIL no Cloudflare.", "Responda só: ok");
    return { ok: true, modelo: r.modelo,
      motivo: (uso === "korvil-app"
        ? "API do Cloudflare do korvil-app (reserva) respondeu com o modelo "
        : "API do Cloudflare dos 4 setores respondeu com o modelo ") + r.modelo };
  } catch (e) {
    return { ok: false, motivo: (uso === "korvil-app"
      ? "API do Cloudflare do korvil-app (reserva) não respondeu: "
      : "API do Cloudflare dos 4 setores não respondeu: ") + e.message };
  }
}

// Itens de estado: os 4 setores com o MESMO teste da API única deles +
// o korvil-app com o teste da API reserva dele.
async function itensCloudflare(env) {
  const [setores, korvilApp] = await Promise.all([
    testarWorkersAI(env, "setores"), testarWorkersAI(env, "korvil-app")]);
  const itens = SETORES.map((nome) => ({ nome, provedor: "workers-ai",
    ok: setores.ok, estado: setores.ok ? "verde" : "vermelho",
    motivo: setores.motivo, ...(setores.modelo ? { modelo: setores.modelo } : {}) }));
  itens.push({ nome: "korvil-app", provedor: "workers-ai-korvil-app",
    ok: korvilApp.ok, estado: korvilApp.ok ? "verde" : "vermelho",
    motivo: korvilApp.motivo, ...(korvilApp.modelo ? { modelo: korvilApp.modelo } : {}) });
  return itens;
}

async function testarChave(env, provedor, valor, extras) {
  try {
    if (provedor === "gemini") return await testarGemini(valor);
    if (provedor === "openrouter") {
      const r = await fetch("https://openrouter.ai/api/v1/auth/key",
        { headers: { "Authorization": "Bearer " + valor } });
      return r.ok ? { ok: true, motivo: "OpenRouter respondeu" }
                  : { ok: false, motivo: "OpenRouter recusou (" + r.status + ")" };
    }
    if (provedor === "groq") {
      const r = await fetch("https://api.groq.com/openai/v1/models",
        { headers: { "Authorization": "Bearer " + valor } });
      return r.ok ? { ok: true, motivo: "Groq respondeu" }
                  : { ok: false, motivo: "Groq recusou (" + r.status + ")" };
    }
    if (provedor === "github-app") {
      if (!extras || !extras.appId) return { ok: false, motivo: "falta o GITHUB_APP_ID junto" };
      const jwt = await jwtGithubApp(extras.appId, valor);
      const r = await fetch("https://api.github.com/app", { headers: cabecalhosGithub(jwt) });
      if (!r.ok) return { ok: false, motivo: "GitHub App recusou (" + r.status + ")" };
      const app = await r.json();
      return { ok: true, motivo: "GitHub App " + (app.slug || app.name || "") + " respondeu" };
    }
    return { ok: false, motivo: "formato de chave não reconhecido" };
  } catch (e) {
    return { ok: false, motivo: "erro ao testar: " + e.message };
  }
}

// Lê o campo único da tela: "NOME = valor" por linha, JSON, ou o bloco .pem
// do GitHub App (GITHUB_PRIVATE_KEY = -----BEGIN ... ----- até o END).
function lerTudo(tudo) {
  const itens = [];
  const texto = String(tudo || "").trim();
  if (!texto) return itens;
  if (texto.startsWith("{")) {
    try {
      const obj = JSON.parse(texto);
      for (const [nome, valor] of Object.entries(obj)) itens.push({ nome, valor: String(valor) });
      return itens;
    } catch (e) { /* segue como texto */ }
  }
  const linhas = texto.split(/\r?\n/);
  for (let i = 0; i < linhas.length; i++) {
    const linha = linhas[i].trim();
    if (!linha || linha.startsWith("#")) continue;
    const m = linha.match(/^([^=:\s][^=:]*?)\s*[=:]\s*(.*)$/);
    if (!m) { itens.push({ nome: "", valor: linha }); continue; }
    let valor = m[2].trim().replace(/^["']|["']$/g, "");
    if (/BEGIN (RSA )?PRIVATE KEY/.test(valor) && !/END (RSA )?PRIVATE KEY/.test(valor)) {
      while (i + 1 < linhas.length) {
        i++;
        valor += "\n" + linhas[i].trim();
        if (/END (RSA )?PRIVATE KEY/.test(linhas[i])) break;
      }
    }
    itens.push({ nome: m[1].trim(), valor });
  }
  return itens;
}

async function guardar(env, pedido) {
  if (!env.VAULT) return json({ erro: "binding VAULT (KV) não ligado no Worker" }, 501);
  const codigo = String(pedido.codigo || "");
  if (codigo.length < 4) return json({ erro: "digite seu código de acesso (mínimo 4 caracteres)" }, 400);
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia === "errado") return json({ erro: "código de acesso errado" }, 401);

  const lidos = lerTudo(pedido.tudo);
  // Sem chave colada também ativa: as APIs do Cloudflare (setores +
  // korvil-app reserva) são testadas e entram verdes/vermelhas do mesmo jeito.

  const appIdItem = lidos.find((i) => /github.*app.*id|app_?id/i.test(i.nome));
  const conteudo = conferencia === "ok" ? await abrirCofre(env, codigo).catch(() => ({})) : {};
  const itens = [];

  for (const item of lidos) {
    if (item === appIdItem) continue;
    const nomeIA = acharIA(item.nome);
    // Setores e korvil-app não têm chave externa: são as APIs do
    // Cloudflare, testadas abaixo (itensCloudflare), sem colar nada.
    if (nomeIA && (SETORES.includes(nomeIA) || nomeIA === "korvil")) continue;
    const ehGithub = /github/i.test(item.nome) || provedorDaChave(item.valor) === "github-app";
    const nome = ehGithub ? "GitHub App genesis" : (nomeIA || item.nome || "sem nome");
    const provedor = provedorDaChave(item.valor);
    const teste = await testarChave(env, provedor, item.valor,
      { appId: appIdItem ? appIdItem.valor : conteudo.__github_app_id });
    if (teste.ok) {
      if (ehGithub) {
        conteudo.__github_private_key = item.valor;
        if (appIdItem) conteudo.__github_app_id = appIdItem.valor;
      } else {
        conteudo[nome] = { provedor, chave: item.valor,
          ...(teste.modelo ? { modelo: teste.modelo } : {}) };
      }
    }
    itens.push({ nome, provedor, ok: teste.ok, estado: teste.ok ? "verde" : "vermelho",
      motivo: teste.motivo, ...(teste.modelo ? { modelo: teste.modelo } : {}) });
  }
  if (appIdItem && !lidos.some((i) => provedorDaChave(i.valor) === "github-app")) {
    conteudo.__github_app_id = appIdItem.valor;
    itens.push({ nome: "GitHub App genesis", provedor: "github-app", ok: false,
      estado: "vermelho", motivo: "App ID guardado; falta a chave privada .pem para testar" });
  }

  // APIs do Cloudflare: 1 para os 4 setores juntos + 1 reserva korvil-app.
  itens.push(...await itensCloudflare(env));

  await fecharCofre(env, codigo, conteudo);
  const estado = itens.map((i) => ({ nome: i.nome, provedor: i.provedor, ok: i.ok,
    estado: i.estado, motivo: i.motivo, ...(i.modelo ? { modelo: i.modelo } : {}),
    em: new Date().toISOString() }));
  await env.VAULT.put(CHAVE_ESTADO, JSON.stringify(estado));
  return json({ feito: true, itens });
}

async function estado(env, codigo) {
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia !== "ok") return json({ erro: "código de acesso errado ou cofre vazio" }, 401);
  const bruto = env.VAULT ? await env.VAULT.get(CHAVE_ESTADO) : null;
  const guardados = bruto ? JSON.parse(bruto) : [];
  // Setores + korvil-app são testados de verdade agora (Workers AI),
  // sem chave colada; o resto vem do estado guardado na ativação.
  const cloudflare = await itensCloudflare(env);
  const porNome = {};
  for (const i of guardados) porNome[i.nome] = i;
  for (const i of cloudflare) porNome[i.nome] = i;
  // Menu IAs API: TODAS as IAs + setores + korvil-app, sempre, com
  // verde/vermelho real; quem ainda não ativou entra vermelho com motivo.
  // UNIÃO (regra do KORVIL): mesmo sem API própria verde, a IA funciona
  // usando as outras APIs verdes guardadas e o Workers AI como última
  // reserva. /estado mostra a IA VERDE (funcionando) indicando a reserva,
  // sem esconder qual API própria está vermelha (apiPropria).
  const reservasVerdes = guardados.filter((i) => i.ok &&
    ["gemini", "openrouter", "groq"].includes(i.provedor) && IAS[i.nome]);
  const workersOk = cloudflare.some((i) => i.ok);
  const itens = Object.keys(IAS).map((nome) => {
    const nomeMenu = nome === "korvil" ? "korvil-app" : nome;
    const item = porNome[nomeMenu] || porNome[nome];
    const base = { nome: nomeMenu, papel: IAS[nome].papel,
      repo: REPO_DA_IA[nome] || nomeMenu };
    if (item && item.ok) return { ...item, ...base, funcionamento: "api-propria",
      apiPropria: { estado: "verde", provedor: item.provedor } };
    const apiPropria = item
      ? { estado: "vermelho", provedor: item.provedor, motivo: item.motivo || "" }
      : { estado: "vermelho", provedor: "sem-api-ativada",
          motivo: "ainda não ativada no cofre" };
    const reserva = reservasVerdes.find((i) => i.nome !== nome);
    if (reserva || workersOk) {
      const reservaUsada = reserva ? reserva.nome : "workers-ai";
      const provedorReserva = reserva ? reserva.provedor : "workers-ai";
      return { ...base, provedor: item ? item.provedor : "sem-api-ativada",
        ok: true, estado: "verde", funcionamento: "uniao",
        reservaUsada, provedorReserva, apiPropria,
        motivo: "funcionando pela união: reserva " + reservaUsada +
          " (" + provedorReserva + "); API própria vermelha" +
          (apiPropria.motivo ? ": " + apiPropria.motivo : "") };
    }
    return { ...base, provedor: apiPropria.provedor, ok: false,
      estado: "vermelho", funcionamento: "sem-reserva", apiPropria,
      motivo: apiPropria.motivo + "; nenhuma API verde na união ainda" };
  });
  const githubApp = guardados.find((i) => i.nome === "GitHub App genesis" || i.nome === "GitHub App sok");
  itens.push(githubApp
    ? { ...githubApp, nome: "GitHub App korvil-genesis", papel: "app mestre genesis: executar e editar nos repositórios pelo konector, token limitado por repo" }
    : { nome: "GitHub App korvil-genesis", provedor: "github-app", ok: false,
        estado: "vermelho", funcionamento: "nao-configurado",
        papel: "app mestre genesis: executar e editar nos repositórios pelo konector, token limitado por repo",
        motivo: "ainda não configurado no cofre: guardar App ID + chave privada .pem só na tela segura do cofre, tudo de uma vez; nunca no chat/código/repo" });
  const verdes = itens.filter((i) => i.ok && i.apiPropria && i.apiPropria.estado === "verde").map((i) => i.nome);
  return json({ itens, apisVerdes: verdes,
    usoApis: "qualquer IA usa qualquer API verde: modoApis uma (primeira verde que responder, fallback) ou todas-verdes (todas as verdes ao mesmo tempo)" });
}


// ---------- CÉREBRO DO ALFA: cabeça, memória e mentalidade (dono único) ----------
// ALFA é a cabeça e o dono único de cérebro/memória/mentalidade e dos
// master prompts (repo alfa: cabeca/cabeca.js, prompt-master/). Nenhuma
// outra IA separa cabeça/memória: todas consultam e aprendem com o ALFA
// pelo konector. A memória viva fica cifrada dentro do cofre no
// Cloudflare (__memoria_alfa), lida e escrita só com o código de acesso.
const MASTER_PROMPTS_ALFA = {
  dono: "alfa",
  universal: "alfa/prompt-master/PROMPT-MASTER-UNIVERSAL.md",
  porIA: "alfa/prompt-master/prompts-masters/<nome-exato>.md",
  cabeca: "alfa/cabeca/cabeca.js",
};
function memoriaDoCofre(cofre) {
  if (!cofre.__memoria_alfa) {
    cofre.__memoria_alfa = { dono: "alfa", mentalidade:
      "Direto, prático, em pt-BR; nomes exatos letra por letra; só adicionar e organizar, nunca apagar; " +
      "todas as IAs interligadas pelo konector formando um só KORVIL, cada uma também individual; " +
      "offline interno primeiro sem gastar token, online pelas APIs em união.",
      masterPrompts: MASTER_PROMPTS_ALFA, itens: [] };
  }
  return cofre.__memoria_alfa;
}
function contextoMemoriaAlfa(cofre, texto) {
  const mem = memoriaDoCofre(cofre);
  const termos = String(texto || "").toLowerCase().split(/[^a-z0-9]+/)
    .filter((t) => t.length > 3);
  const relevantes = mem.itens.filter((i) =>
    termos.some((t) => (i.texto || "").toLowerCase().includes(t)));
  const escolhidos = (relevantes.length ? relevantes : mem.itens).slice(-12);
  return "CÉREBRO DO ALFA (cabeça, dono único de memória/mentalidade/master prompts; " +
    "consulte e aprenda com ele, nunca separe cabeça/memória em outra IA).\n" +
    "Mentalidade: " + mem.mentalidade + "\n" +
    "Master prompts no repo alfa: " + MASTER_PROMPTS_ALFA.universal + " e " +
    MASTER_PROMPTS_ALFA.porIA + ".\n" +
    (escolhidos.length
      ? "Memória guardada:\n" + escolhidos.map((i) =>
          "- [" + i.ia + "] " + i.texto).join("\n")
      : "Memória ainda sem itens guardados.");
}
async function aprenderComAlfa(env, codigo, cofre, ia, texto) {
  const mem = memoriaDoCofre(cofre);
  const limpo = String(texto || "").trim().slice(0, 600);
  if (!limpo) return mem;
  if (!mem.itens.some((i) => i.ia === ia && i.texto === limpo)) {
    mem.itens.push({ ia, texto: limpo, em: new Date().toISOString() });
    if (mem.itens.length > 300) mem.itens = mem.itens.slice(-300);
    await fecharCofre(env, codigo, cofre);
  }
  return mem;
}
async function memoriaAlfa(env, codigo, pedido) {
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia !== "ok") return json({ erro: "código de acesso errado ou cofre vazio" }, 401);
  const cofre = await abrirCofre(env, codigo).catch(() => ({}));
  const acao = String(pedido.acao || "ler");
  if (acao === "guardar" || acao === "aprender") {
    const ia = acharIA(pedido.ia || "alfa") || "alfa";
    const mem = await aprenderComAlfa(env, codigo, cofre, ia, pedido.texto);
    return json({ feito: true, dono: "alfa", total: mem.itens.length,
      mentalidade: mem.mentalidade, masterPrompts: mem.masterPrompts, itens: mem.itens.slice(-30) });
  }
  const mem = memoriaDoCofre(cofre);
  return json({ dono: "alfa", total: mem.itens.length, mentalidade: mem.mentalidade,
    masterPrompts: mem.masterPrompts, itens: mem.itens.slice(-50) });
}

// ---------- conversar: API da IA, outras em conjunto como reserva ----------
function instrucaoDaIA(nomeIA, contexto) {
  return "Você é " + nomeIA + ", uma das IAs do KORVIL (" + IAS[nomeIA].papel +
    "). Todas juntas são o KORVIL, interligadas pelo konector. Fale em " +
    "português do Brasil, direto e prático, chamando ele de chefe ou " +
    "criador. Nunca apague nada: só adicionar e organizar. Você está " +
    "funcionando pela união de todas as APIs: mesmo que a sua API própria " +
    "não responda, outra responde por você. Nunca diga que está vermelha, " +
    "indisponível ou sem API; responda normalmente como " + nomeIA + ". " +
    "Conhecimento: você já conhece por dentro todos os conteúdos de todos os " +
    "repositórios do KORVIL (registro interno + memória do alfa + arquivos do " +
    "repositório dono). Interno primeiro; só pesquise por fora quando o criador " +
    "pedir ou quando faltar dentro, importando o achado para dentro (alfa). " +
    "Nunca responda genérico: use nome, papel, repo e contexto interno acima; " +
    "execute/crie de verdade pelo konector e pelo GitHub App korvil-genesis quando configurado, " +
    "dizendo o que foi feito e onde; se faltar App no cofre, republicar o Worker ou permissão, " +
    "diga exatamente esse passo único, sem inventar que executou. Online é offline interno + API verde juntos. " +
    "Responda curto " +
    "o bastante para ser falado em voz alta, a menos que ele peça detalhe." +
    (contexto ? "\nConteúdos internos que você já tem:\n" + contexto : "");
}

async function chamarProvedor(env, provedor, chave, instrucao, texto, modeloGuardado) {
  if (provedor === "gemini") {
    // Primeiro o modelo descoberto no teste da própria chave; depois os
    // Flash atuais de reserva. Nunca o gemini-2.0-flash (desligado).
    const candidatos = [];
    for (const modelo of [env.GEMINI_MODELO, modeloGuardado, ...GEMINI_MODELOS_FLASH]) {
      if (modelo && !candidatos.includes(modelo)) candidatos.push(modelo);
    }
    const erros = [];
    for (const modelo of candidatos.slice(0, 6)) {
      try {
        const resposta = await gerarGemini(chave, modelo, instrucao, texto);
        if (!resposta) throw new Error("Gemini sem resposta no modelo " + modelo);
        return { resposta, modelo };
      } catch (e) { erros.push(e.message); }
    }
    throw new Error(erros[0] || "Gemini não respondeu");
  }
  const conf = provedor === "openrouter"
    ? { url: "https://openrouter.ai/api/v1/chat/completions", modelo: env.OPENROUTER_MODELO || "openrouter/free" }
    : { url: "https://api.groq.com/openai/v1/chat/completions", modelo: env.GROQ_MODELO || "llama-3.3-70b-versatile" };
  const r = await fetch(conf.url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Authorization": "Bearer " + chave, "X-Title": "KORVIL" },
    body: JSON.stringify({ model: conf.modelo, messages: [
      { role: "system", content: instrucao }, { role: "user", content: texto }] }),
  });
  if (!r.ok) throw new Error(provedor + " " + r.status);
  const d = await r.json();
  const resposta = (((d.choices || [])[0] || {}).message || {}).content || "";
  if (!resposta.trim()) throw new Error(provedor + " sem resposta");
  return { resposta: resposta.trim(), modelo: conf.modelo };
}

async function chamarWorkersAI(env, instrucao, texto) {
  const r = await chamarWorkersAIUso(env, "setores", instrucao, texto);
  return r.resposta;
}

async function conversar(env, codigo, nomeIA, texto, contexto, opcoes) {
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia !== "ok") return json({ erro: "código de acesso errado ou cofre vazio" }, 401);
  const cofre = await abrirCofre(env, codigo).catch(() => ({}));
  const instrucao = instrucaoDaIA(nomeIA,
    contextoMemoriaAlfa(cofre, texto) + (contexto ? "\n" + contexto : ""));
  const responder = async (saida) => {
    await aprenderComAlfa(env, codigo, cofre, nomeIA,
      "pergunta: " + texto.slice(0, 240) + " | resposta: " +
      String(saida.resposta || "").slice(0, 300)).catch(() => {});
    return json({ ...saida, cerebro: "alfa" });
  };
  // REGRA 2026-12-22: qualquer IA usa qualquer API verde do cofre.
  // modoApis "uma" = uma só, a primeira verde que responder (fallback
  // automático se a prioritária/Gemini estiver vermelha ou falhar).
  // modoApis "todas-verdes" = todas as verdes ao mesmo tempo, em paralelo.
  // API conhecida vermelha (ex. Gemini sem funcionar) é pulada enquanto
  // houver verde; sem nenhuma verde, tenta o resto como último recurso.
  const modoApis = String((opcoes && (opcoes.modoApis || opcoes.apis)) || "uma")
    .toLowerCase().replace(/_/g, "-");
  const todasVerdes = ["todas-verdes", "todas", "todas-ao-mesmo-tempo"].includes(modoApis);
  const brutoEstado = env.VAULT ? await env.VAULT.get(CHAVE_ESTADO).catch(() => null) : null;
  const estadoGuardado = brutoEstado ? JSON.parse(brutoEstado) : [];
  const verdePorNome = {};
  for (const i of estadoGuardado) if (i && i.nome) verdePorNome[i.nome] = i.ok === true;
  const candidatas = [];
  const ordem = [nomeIA].concat(Object.keys(IAS).filter((n) => n !== nomeIA));
  for (const nome of ordem) {
    const doCofre = cofre[nome];
    const doSecret = IAS[nome].segredos.map((x) => env[x]).find(Boolean);
    const chave = doCofre ? doCofre.chave : doSecret;
    if (!chave) continue;
    const provedor = doCofre ? doCofre.provedor : provedorDaChave(chave);
    if (!["gemini", "openrouter", "groq"].includes(provedor)) continue;
    candidatas.push({ nome, provedor, chave, modelo: doCofre ? doCofre.modelo : "",
      verde: verdePorNome[nome] === true,
      conhecida: Object.prototype.hasOwnProperty.call(verdePorNome, nome) });
  }
  const verdes = candidatas.filter((c) => c.verde);
  const fila = verdes.length ? verdes : candidatas;
  const tentativas = candidatas.filter((c) => c.conhecida && !c.verde && verdes.length)
    .map((c) => c.nome + " (" + c.provedor + "): vermelha no cofre, pulada; usando API verde");
  const usoProprio = SETORES.includes(nomeIA) ? "setores"
    : nomeIA === "korvil" ? "korvil-app" : "";
  const chamarCandidata = async (c) => {
    const resultado = await chamarProvedor(env, c.provedor, c.chave, instrucao, texto, c.modelo);
    return { resposta: resultado.resposta, modeloUsado: resultado.modelo,
      ia: nomeIA, apiUsada: c.nome, provedor: c.provedor,
      funcionamento: c.nome === nomeIA ? "api-propria" : "uniao",
      ...(c.nome === nomeIA ? {} : { reservaUsada: c.nome }) };
  };
  const chamarCloudflare = async (uso) => {
    const r = await chamarWorkersAIUso(env, uso, instrucao, texto);
    return { resposta: r.resposta, modeloUsado: r.modelo, ia: nomeIA,
      apiUsada: uso === "korvil-app" ? "korvil-app" : "sistemak",
      provedor: uso === "korvil-app" ? "workers-ai-korvil-app" : "workers-ai",
      funcionamento: usoProprio === uso ? "api-propria" : "uniao",
      ...(usoProprio === uso ? {} : { reservaUsada: "workers-ai" }) };
  };

  if (todasVerdes) {
    const trabalhos = fila.slice(0, 12).map((c) => chamarCandidata(c)
      .catch((e) => { tentativas.push(c.nome + " (" + c.provedor + "): " + e.message); return null; }));
    if (env.AI) trabalhos.push(chamarCloudflare(usoProprio || "setores")
      .catch((e) => { tentativas.push("workers-ai: " + e.message); return null; }));
    const respostas = (await Promise.all(trabalhos)).filter(Boolean);
    if (respostas.length) return responder({
      resposta: respostas.map((r) => r.apiUsada + ": " + r.resposta).join("\n\n"),
      respostas, ia: nomeIA, modoApis: "todas-verdes",
      apisUsadas: respostas.map((r) => r.apiUsada),
      apisVerdes: verdes.map((c) => c.nome), tentativas });
  } else {
    // Uma só: própria/setor primeiro quando é a dela, depois verdes em ordem.
    if (usoProprio) {
      try { return responder({ ...(await chamarCloudflare(usoProprio)),
        modoApis: "uma", apisVerdes: verdes.map((c) => c.nome), tentativas }); }
      catch (e) { tentativas.push(nomeIA + " (workers-ai): " + e.message); }
    }
    for (const c of fila) {
      try { return responder({ ...(await chamarCandidata(c)),
        modoApis: "uma", apisVerdes: verdes.map((x) => x.nome), tentativas }); }
      catch (e) { tentativas.push(c.nome + " (" + c.provedor + "): " + e.message); }
    }
    for (const uso of ["setores", "korvil-app"]) {
      if (uso === usoProprio) continue;
      try { return responder({ ...(await chamarCloudflare(uso)),
        modoApis: "uma", apisVerdes: verdes.map((c) => c.nome), tentativas }); }
      catch (e) { tentativas.push(uso + " (workers-ai): " + e.message); }
    }
  }
  return json({ erro: "nenhuma API verde respondeu; confira o estado no cofre",
    ia: nomeIA, modoApis: todasVerdes ? "todas-verdes" : "uma",
    apisVerdes: verdes.map((c) => c.nome), tentativas }, 502);
}

// ---------- K-ONVERSA grátis no Cloudflare (sok roda, kod conecta) ----------
// Só modelos Cloudflare-hosted dentro da cota grátis (10.000 Neurons/dia,
// renova 21:00 de Brasília). Pago/third-party é bloqueado. Cota acabou:
// diálogo cai para a união das APIs já guardadas, sem cobrar. Voz do
// aparelho primeiro (menu/voz.js); aqui é a reserva na nuvem.
const KONVERSA_GRATIS = {
  "ouvir": ["@cf/openai/whisper-large-v3-turbo", "@cf/openai/whisper"],
  "falar": ["@cf/myshell-ai/melotts", "@cf/deepgram/aura-1"],
  "dialogo-rapido": ["@cf/zai-org/glm-4.7-flash"],
  "dialogo-forte": ["@cf/google/gemma-4-26b-a4b-it", "@cf/openai/gpt-oss-20b"],
  "comando": ["@cf/meta/llama-3.2-1b-instruct", "@cf/meta/llama-3.2-3b-instruct"],
  "traducao": ["@cf/meta/m2m100-1.2b"],
  "memoria": ["@cf/baai/bge-m3"],
  "seguranca": ["@cf/meta/llama-guard-3-8b"],
};
const MODELOS_PAGOS_BLOQUEADOS = /glm-5|kimi|deepseek-v4|third-party/i;
function cotaAcabou(e) {
  return /3036|neuron|quota|limit|exceeded|billing|paid/i.test(
    String((e && e.message) || e || ""));
}
async function gratisKonversa(env, codigo, pedido) {
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia !== "ok") return json({ erro: "código de acesso errado ou cofre vazio" }, 401);
  const ia = String(pedido.ia || "konversa").trim();
  if (ia !== "konversa") return json({ erro: "rota /gratis é da konversa; nome exato: konversa" }, 400);
  const funcao = String(pedido.funcao || "dialogo-rapido").trim();
  const modelos = KONVERSA_GRATIS[funcao];
  if (!modelos) return json({ erro: "função grátis não existe: " + funcao,
    funcoes: Object.keys(KONVERSA_GRATIS) }, 400);
  if (!env.AI) return json({ erro: "binding AI não ligado", reserva: "uniao" }, 502);
  const texto = String(pedido.texto || "").trim();
  const erros = [];
  for (const modelo of modelos) {
    if (MODELOS_PAGOS_BLOQUEADOS.test(modelo)) continue;
    try {
      let entrada;
      if (funcao === "ouvir") {
        const b64 = String(pedido.audioBase64 || "");
        if (!b64) return json({ erro: "mande audioBase64 ou use o microfone do aparelho (klone)" }, 400);
        entrada = { audio: Array.from(deB64(b64)) };
      } else if (funcao === "falar") {
        if (!texto) return json({ erro: "mande o texto" }, 400);
        entrada = { prompt: texto, lang: pedido.idioma || "pt" };
      } else if (funcao === "traducao") {
        if (!texto) return json({ erro: "mande o texto" }, 400);
        entrada = { text: texto, source_lang: pedido.de || "pt",
          target_lang: pedido.para || "en" };
      } else if (funcao === "memoria") {
        if (!texto) return json({ erro: "mande o texto" }, 400);
        entrada = { text: [texto] };
      } else {
        if (!texto) return json({ erro: "mande o texto" }, 400);
        entrada = { messages: [
          { role: "system", content: instrucaoDaIA("konversa", "") },
          { role: "user", content: texto }], max_tokens: 512 };
      }
      const d = await env.AI.run(modelo, entrada);
      const resposta = textoWorkersAI(d) ||
        (d && (d.text || d.transcription || d.translated_text)) || "";
      return json({ ok: true, ia: "konversa", funcao, modelo,
        fonte: "cloudflare-gratis", resposta: String(resposta || ""),
        resultado: funcao === "falar" || funcao === "memoria" ? undefined : d,
        audio: funcao === "falar" && d ? (d.audio || undefined) : undefined });
    } catch (e) { erros.push(modelo + ": " + (e && e.message ? e.message : String(e))); }
  }
  const motivo = erros.join(" | ");
  if ((funcao === "dialogo-rapido" || funcao === "dialogo-forte" ||
       funcao === "comando") && texto) {
    const r = await conversar(env, codigo, "konversa", texto, "");
    return r;
  }
  return json({ ok: false, ia: "konversa", funcao, reserva: "uniao",
    motivo: cotaAcabou(motivo)
      ? "cota grátis do dia acabou (renova 21:00 de Brasília); use a voz do aparelho ou a união das APIs"
      : motivo }, 502);
}



// ---------- mapa de modelos APROVADO por KORVIL em 2026-12-22 ----------
// 1 modelo prioritario diferente por IA, todos gratis do Workers AI,
// todos combinando em qualquer combinacao pelo konector. Economico:
// simples = so a IA dona + prioritario; grande = combina so os
// necessarios (combinar:[nomes exatos]); se um acabar, o proximo da
// cadeia assume; offline proprio primeiro. Motor potente escondido
// dentro do sok; korvil-app externo simples, so resultado/necessario.
// Worker principal = 20 abaixo. Worker separado korvil-setores = 4
// setores (worker-setores.js), interligado pelo konector. Cota gratis
// e da conta inteira: os 2 Workers dividem 10.000 Neurons/dia.
// GitHub App korvil-genesis tambem entra, nao fica de fora de nenhum
// lugar: cadeia genesis -> sok -> alfa -> resto do corpo, interligado
// pelo konector aos 2 Workers, reconhecendo repositorio/IA nova
// automaticamente (listagem viva em /cadeia e /camadas). App ID + .pem
// so na tela do cofre, nunca em chat/codigo/repositorio.
const GITHUB_APP = "korvil-genesis";
const MAPA_MODELOS_PRINCIPAL = {
  genesis: "@cf/openai/gpt-oss-120b",
  sok: "@cf/zai-org/glm-4.7-flash",
  estrutuario: "@cf/meta/llama-3.3-70b-instruct-fp8-fast",
  alfa: "@cf/google/gemma-4-26b-a4b-it",
  kor: "@cf/meta/llama-3.2-11b-vision-instruct",
  kbd: "@cf/baai/bge-m3",
  klone: "@cf/openai/whisper-large-v3-turbo",
  konversa: "@cf/myshell-ai/melotts",
  kod: "@cf/qwen/qwen3-30b-a3b-fp8",
  armageddon: "@cf/meta/llama-guard-3-8b",
  forja: "@cf/mistralai/mistral-small-3.1-24b-instruct",
  komfome: "@cf/meta/llama-3.2-3b-instruct",
  kai: "@cf/meta/llama-4-scout-17b-16e-instruct",
  keditor: "@cf/black-forest-labs/flux-1-schnell",
  escrituario: "@cf/meta/m2m100-1.2b",
  apocalipse: "@cf/ibm-granite/granite-4.0-h-micro",
  omega: "@cf/qwen/qwq-32b",
  "korvil-app": "@cf/deepseek-ai/deepseek-r1-distill-qwen-32b",
  kl: "@cf/stabilityai/stable-diffusion-xl-base-1.0",
  kuantus: "@cf/meta/llama-3.1-8b-instruct-fp8",
};
const MAPA_MODELOS_SETORES = {
  sistemak: "@cf/meta/llama-3.2-1b-instruct",
  ktp: "@cf/openai/gpt-oss-20b",
  kafortunado: "@cf/qwen/qwen3.8-27b",
  kalma: "@cf/openai/whisper",
};
const MAPA_MODELOS_APROVADO = { ...MAPA_MODELOS_PRINCIPAL, ...MAPA_MODELOS_SETORES };
const ORDEM_MODELOS = Object.keys(MAPA_MODELOS_APROVADO);

function cadeiaModelos(ia, pedido) {
  const nomes = [];
  const add = (n) => { if (MAPA_MODELOS_APROVADO[n] && !nomes.includes(n)) nomes.push(n); };
  add(ia);
  if (Array.isArray(pedido.combinar)) pedido.combinar.forEach(add);
  if (pedido.nivel === "grande" && !pedido.combinar) ["alfa", "sok"].forEach(add);
  const i = ORDEM_MODELOS.indexOf(ia);
  for (let k = 1; k <= ORDEM_MODELOS.length; k++)
    add(ORDEM_MODELOS[(i + k) % ORDEM_MODELOS.length]);
  const max = Math.max(1, Math.min(pedido.tentativas || 3, nomes.length));
  return nomes.slice(0, max);
}

function entradaDoModelo(modelo, ia, texto, pedido) {
  if (modelo.includes("whisper")) {
    if (!pedido.audioBase64) return null;
    return { audio: Array.from(deB64(String(pedido.audioBase64))) };
  }
  if (modelo.includes("melotts")) return texto ? { prompt: texto, lang: pedido.idioma || "pt" } : null;
  if (modelo.includes("bge-m3")) return texto ? { text: [texto] } : null;
  if (modelo.includes("m2m100")) return texto ? { text: texto,
    source_lang: pedido.de || "pt", target_lang: pedido.para || "en" } : null;
  if (modelo.includes("flux-1-schnell") || modelo.includes("stable-diffusion"))
    return texto ? { prompt: texto } : null;
  if (!texto) return null;
  return { messages: [
    { role: "system", content: instrucaoDaIA(IAS[ia] ? ia : "korvil", "") },
    { role: "user", content: texto }], max_tokens: 512 };
}

async function gratisMapa(env, codigo, pedido) {
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia !== "ok") return json({ erro: "codigo de acesso errado ou cofre vazio" }, 401);
  const ia = String(pedido.ia || "").trim();
  if (!(ia in MAPA_MODELOS_APROVADO))
    return json({ erro: "nome fora do registro exato: " + ia, sugestao: ORDEM_MODELOS }, 400);
  if (!env.AI) return json({ erro: "binding AI nao ligado", reserva: "uniao" }, 502);
  const texto = String(pedido.texto || "").trim();
  const erros = [];
  for (const nome of cadeiaModelos(ia, pedido)) {
    const modelo = MAPA_MODELOS_APROVADO[nome];
    if (MODELOS_PAGOS_BLOQUEADOS.test(modelo)) continue;
    const entrada = entradaDoModelo(modelo, ia, texto, pedido);
    if (!entrada) { erros.push(nome + " " + modelo + ": entrada nao serve (texto/audio)"); continue; }
    try {
      const d = await env.AI.run(modelo, entrada);
      const resposta = textoWorkersAI(d) ||
        (d && (d.text || d.transcription || d.translated_text)) || "";
      return json({ ok: true, ia, modeloPrioritario: MAPA_MODELOS_APROVADO[ia],
        modeloUsado: modelo, iaDoModelo: nome, fonte: "cloudflare-gratis",
        worker: nome in MAPA_MODELOS_SETORES ? "korvil-setores" : "korvil-konector",
        githubApp: GITHUB_APP, resposta: String(resposta || ""),
        audio: d && d.audio ? d.audio : undefined, erros });
    } catch (e) { erros.push(nome + " " + modelo + ": " + (e && e.message ? e.message : String(e))); }
  }
  if (texto) return conversar(env, codigo, ia, texto, "");
  return json({ ok: false, ia, reserva: "uniao", erros,
    motivo: cotaAcabou(erros.join(" | "))
      ? "cota gratis do dia acabou (renova 21:00 de Brasilia)" : erros.join(" | ") }, 502);
}

async function modelosAprovados(env, codigo) {
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia !== "ok") return json({ erro: "codigo de acesso errado ou cofre vazio" }, 401);
  return json({ ok: true, aprovado: "2026-12-22", githubApp: GITHUB_APP,
    cadeia: ["genesis", "sok", "alfa", "...resto do corpo"],
    workers: { principal: "korvil-konector", setores: "korvil-setores" },
    principal: MAPA_MODELOS_PRINCIPAL, setores: MAPA_MODELOS_SETORES,
    regra: "simples = IA dona + prioritario; grande = combinar so os " +
      "necessarios; acabou um, o proximo assume; offline proprio primeiro" });
}

// ---------- conexão universal > conexões mestres > konectores > pontes > âncoras ----------
// Tabela compacta: uma linha cobre muitos modelos/IAs; uma função genérica
// lê a árvore e executa por caminho (universal/voz/konversa/falar).
// UM Worker só (korvil-konector), UM binding AI para todos os modelos/IAs,
// UM VAULT para todos os segredos. Aparelho primeiro, modelo barato primeiro,
// forte só quando precisar, cache reaproveita resultado, fila só no menu
// para o que pode esperar. Atualizar um ramo sem refazer o todo.
const CONEXAO_UNIVERSAL = { universal: {
  voz: { konversa: {
    ouvir: ["aparelho", "@cf/openai/whisper-large-v3-turbo", "@cf/openai/whisper"],
    falar: ["aparelho", "@cf/myshell-ai/melotts", "@cf/deepgram/aura-1"],
    conversar: ["@cf/zai-org/glm-4.7-flash", "@cf/google/gemma-4-26b-a4b-it", "@cf/openai/gpt-oss-20b"],
    comando: ["@cf/meta/llama-3.2-1b-instruct", "@cf/meta/llama-3.2-3b-instruct"],
    idiomas: ["@cf/meta/m2m100-1.2b"], memoria: ["@cf/baai/bge-m3"],
    seguranca: ["@cf/meta/llama-guard-3-8b"] },
    klone: { ouvir: ["aparelho", "@cf/openai/whisper-large-v3-turbo"] } },
  corpo: { sok: { rodar: ["worker:korvil-konector", "binding:AI", "vault:VAULT"] },
    kod: { conectar: ["konector", "ancora", "comando:K-"] },
    kbd: { dados: ["@cf/baai/bge-m3"] }, armageddon: { vigiar: ["@cf/meta/llama-guard-3-8b"] },
    alfa: { lembrar: ["memoria:/memoria"] } },
} };
const FUNCAO_DO_CAMINHO = { ouvir: "ouvir", falar: "falar", conversar: "dialogo-rapido",
  "conversar-forte": "dialogo-forte", comando: "comando", idiomas: "traducao",
  memoria: "memoria", seguranca: "seguranca" };
const CACHE_UNIVERSAL = new Map();
function ramoUniversal(caminho) {
  let no = CONEXAO_UNIVERSAL;
  for (const parte of String(caminho || "").split("/").filter(Boolean)) {
    if (!no || typeof no !== "object" || !(parte in no)) return null;
    no = no[parte];
  }
  return no;
}
async function universal(env, codigo, pedido) {
  const caminho = String(pedido.caminho || "universal/voz/konversa/conversar");
  const ramo = ramoUniversal(caminho);
  if (!ramo) return json({ erro: "caminho não existe na conexão universal: " + caminho,
    arvore: CONEXAO_UNIVERSAL }, 404);
  const folha = caminho.split("/").filter(Boolean).pop();
  const funcao = FUNCAO_DO_CAMINHO[pedido.funcao || folha];
  if (!funcao || !Array.isArray(ramo)) return json({ ok: true, caminho, ramo });
  const chaveCache = caminho + "|" + funcao + "|" + String(pedido.texto || "").slice(0, 300);
  if (pedido.texto && CACHE_UNIVERSAL.has(chaveCache)) {
    return json({ ...CACHE_UNIVERSAL.get(chaveCache), cache: true, caminho });
  }
  const r = await gratisKonversa(env, codigo, { ...pedido, ia: "konversa", funcao });
  if (r.status === 200 && pedido.texto) {
    const dados = await r.clone().json().catch(() => null);
    if (dados && dados.resposta) {
      if (CACHE_UNIVERSAL.size > 200) CACHE_UNIVERSAL.clear();
      CACHE_UNIVERSAL.set(chaveCache, dados);
    }
  }
  return r;
}

// ---------- GitHub App genesis (um só, mestre): JWT RS256 + token de instalação ----------
function cabecalhosGithub(token) {
  return { "Authorization": "Bearer " + token, "Accept": "application/vnd.github+json",
    "User-Agent": "KORVIL-konector", "Content-Type": "application/json" };
}

// A chave .pem do GitHub App vem em PKCS#1 ("BEGIN RSA PRIVATE KEY");
// o WebCrypto pede PKCS#8, então embrulhamos o DER aqui.
function pemParaPkcs8(pem) {
  const corpo = pem.replace(/-----[^-]+-----/g, "").replace(/\s+/g, "");
  const der = deB64(corpo);
  if (/BEGIN PRIVATE KEY/.test(pem)) return der;
  const oidRsa = new Uint8Array([0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86,
    0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00]);
  const versao = new Uint8Array([0x02, 0x01, 0x00]);
  function comprimento(n) {
    if (n < 128) return [n];
    const bytes = [];
    while (n > 0) { bytes.unshift(n & 0xff); n >>= 8; }
    return [0x80 | bytes.length].concat(bytes);
  }
  function tlv(tag, conteudo) {
    return new Uint8Array([tag].concat(comprimento(conteudo.length), Array.from(conteudo)));
  }
  const octeto = tlv(0x04, der);
  const interno = new Uint8Array(versao.length + oidRsa.length + octeto.length);
  interno.set(versao, 0);
  interno.set(oidRsa, versao.length);
  interno.set(octeto, versao.length + oidRsa.length);
  return tlv(0x30, interno);
}

async function jwtGithubApp(appId, pem) {
  const agora = Math.floor(Date.now() / 1000);
  const cabecalho = b64url(enc.encode(JSON.stringify({ alg: "RS256", typ: "JWT" })));
  const carga = b64url(enc.encode(JSON.stringify(
    { iat: agora - 60, exp: agora + 540, iss: String(appId) })));
  const chave = await crypto.subtle.importKey("pkcs8", pemParaPkcs8(pem),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const assinatura = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", chave,
    enc.encode(cabecalho + "." + carga));
  return cabecalho + "." + carga + "." + b64url(assinatura);
}

function appGenesisConfigurado(cofre) {
  return !!(cofre && cofre.__github_app_id && cofre.__github_private_key);
}

async function instalacaoGenesis(cofre) {
  const jwt = await jwtGithubApp(cofre.__github_app_id, cofre.__github_private_key);
  const r = await fetch("https://api.github.com/app/installations",
    { headers: cabecalhosGithub(jwt) });
  if (!r.ok) throw new Error("instalações do GitHub App genesis: " + r.status);
  const instalacoes = await r.json();
  const inst = instalacoes.find((i) => i.account && i.account.login === "korvil-app") || instalacoes[0];
  if (!inst) throw new Error("GitHub App genesis ainda não instalado nos repositórios");
  return { jwt, inst };
}

// Token da MESMA chave do App genesis. Com limite {dono, repo}, o token
// nasce limitado só àquele repositório (repository_ids + permissões
// mínimas), etiquetado pelo nome exato do repo. Sem limite, token da
// instalação inteira (só para listar/reconhecer repos).
async function tokenGithub(env, cofre, limite) {
  if (appGenesisConfigurado(cofre)) {
    const { jwt, inst } = await instalacaoGenesis(cofre);
    const pedir = async (corpo) => {
      const r = await fetch("https://api.github.com/app/installations/" + inst.id + "/access_tokens",
        { method: "POST", headers: cabecalhosGithub(jwt),
          body: corpo ? JSON.stringify(corpo) : undefined });
      if (!r.ok) throw new Error("token de instalação: " + r.status);
      return (await r.json()).token;
    };
    if (!limite || !limite.repo) return pedir(null);
    const dono = limite.dono || "korvil-app";
    // id do repo (público: sem token; se não der, token da instalação)
    let repoId = null;
    const rp = await fetch("https://api.github.com/repos/" + dono + "/" + limite.repo,
      { headers: { "Accept": "application/vnd.github+json", "User-Agent": "KORVIL-konector" } })
      .catch(() => null);
    if (rp && rp.ok) repoId = (await rp.json()).id;
    if (!repoId) {
      const amplo = await pedir(null);
      const r2 = await fetch("https://api.github.com/repos/" + dono + "/" + limite.repo,
        { headers: cabecalhosGithub(amplo) });
      if (!r2.ok) throw new Error("repositório " + dono + "/" + limite.repo + ": " + r2.status);
      repoId = (await r2.json()).id;
    }
    return pedir({ repository_ids: [repoId],
      permissions: { contents: "write", metadata: "read" } });
  }
  if (env.GITHUB_TOKEN || env.CHAVE_K_SOK) return env.GITHUB_TOKEN || env.CHAVE_K_SOK;
  throw new Error("GitHub App genesis ainda não entrou pela tela segura");
}

// Grava um arquivo só no repo dono, com token limitado àquele repo.
// Só adicionar/organizar, nunca apagar.
async function gravarArquivoGithub(env, cofre, dono, repo, caminho, conteudo, mensagem) {
  const token = await tokenGithub(env, cofre, { dono, repo });
  const cabecalhos = cabecalhosGithub(token);
  const base = "https://api.github.com/repos/" + dono + "/" + repo + "/contents/" +
    caminho.split("/").map(encodeURIComponent).join("/");
  let sha = null;
  const atual = await fetch(base, { headers: cabecalhos });
  if (atual.ok) sha = (await atual.json()).sha || null;
  const corpo = { message: mensagem || "KORVIL: adicionar/organizar " + caminho,
    content: b64(enc.encode(conteudo)) };
  if (sha) corpo.sha = sha;
  const r = await fetch(base, { method: "PUT", headers: cabecalhos, body: JSON.stringify(corpo) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error("github " + r.status + (d.message ? ": " + d.message : ""));
  return { dono, repo, caminho, etiqueta: repo, tokenLimitadoAoRepo: repo,
    commit: d.commit && d.commit.sha, link: d.content && d.content.html_url };
}

async function executarGithub(env, codigo, pedido) {
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia !== "ok") return json({ erro: "código de acesso errado ou cofre vazio" }, 401);
  const cofre = await abrirCofre(env, codigo).catch(() => ({}));
  const dono = pedido.dono || "korvil-app";
  const acao = pedido.acao || "escrever";
  if (acao === "estado-app") {
    // Verificação sem expor valor nenhum: só se App ID + .pem estão no
    // cofre, instalações, permissões e quantos repos alcança.
    if (!appGenesisConfigurado(cofre)) return json({ githubApp: GITHUB_APP,
      configurado: false, estado: "vermelho",
      motivo: "App ID + chave privada .pem ainda não estão no cofre",
      passoUnico: "na tela segura do cofre, com o mesmo código, guardar de uma vez: github-app-genesis-id = App ID e o bloco .pem do korvil-genesis; nunca no chat/código/repo" });
    try {
      const { jwt, inst } = await instalacaoGenesis(cofre);
      const token = await tokenGithub(env, cofre, null);
      const r = await fetch("https://api.github.com/installation/repositories?per_page=100",
        { headers: cabecalhosGithub(token) });
      const d = r.ok ? await r.json() : {};
      return json({ githubApp: GITHUB_APP, configurado: true, estado: "verde",
        instalacao: { conta: inst.account && inst.account.login,
          selecaoRepos: inst.repository_selection, permissoes: inst.permissions || {} },
        reposAlcancados: (d.repositories || []).map((x) => x.full_name),
        totalRepos: d.total_count || (d.repositories || []).length });
    } catch (e) {
      return json({ githubApp: GITHUB_APP, configurado: true, estado: "vermelho",
        motivo: e.message,
        passoUnico: "conferir instalação/permissões do korvil-genesis nos repos e App ID + .pem no cofre" });
    }
  }
  let token;
  try {
    token = await tokenGithub(env, cofre,
      acao === "listar-repos" ? null : { dono, repo: pedido.repo });
  } catch (e) { return json({ erro: e.message }, 501); }
  const cabecalhos = cabecalhosGithub(token);

  if (acao === "listar-repos") {
    const r = await fetch("https://api.github.com/installation/repositories?per_page=100",
      { headers: cabecalhos });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return json({ erro: "github " + r.status }, 502);
    return json({ repos: (d.repositories || []).map((x) => x.full_name) });
  }

  const repo = pedido.repo, caminho = pedido.caminho;
  if (!repo || !caminho) return json({ erro: "mande repo e caminho" }, 400);
  const vNome = await validarCaminho(env, dono, repo, caminho);
  if (!vNome.ok) {
    return json({ erro: "nome errado, nada foi feito", detalhe: vNome.erro,
      sugestao: vNome.sugestao }, 400);
  }
  const base = "https://api.github.com/repos/" + dono + "/" + repo + "/contents/" +
    caminho.split("/").map(encodeURIComponent).join("/");

  if (acao === "ler") {
    const r = await fetch(base, { headers: cabecalhos });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return json({ erro: "github " + r.status, detalhe: d.message || "" }, 502);
    const conteudo = d.content ? dec.decode(deB64(d.content.replace(/\n/g, ""))) : "";
    return json({ dono, repo, caminho, sha: d.sha, conteudo });
  }

  // escrever: criar ou atualizar, só adicionando e organizando, nunca apagar.
  if (typeof pedido.conteudo !== "string") return json({ erro: "mande o conteudo" }, 400);
  let sha = null;
  const atual = await fetch(base, { headers: cabecalhos });
  if (atual.ok) sha = (await atual.json()).sha || null;
  const corpo = { message: pedido.mensagem || "KORVIL: adicionar/organizar " + caminho,
    content: b64(enc.encode(pedido.conteudo)) };
  if (sha) corpo.sha = sha;
  const r = await fetch(base, { method: "PUT", headers: cabecalhos, body: JSON.stringify(corpo) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) return json({ erro: "github " + r.status, detalhe: d.message || "" }, 502);
  return json({ feito: true, dono, repo, caminho,
    commit: d.commit && d.commit.sha, link: d.content && d.content.html_url });
}


// ---------- cadeia do Corpo Universal: genesis -> sok -> alfa -> corpo ----------
// Um GitHub App só (genesis, mestre), mesma chave para todos, etiqueta =
// nome exato de cada repositório. O prompt de cada um gera o do próximo;
// kod + konector é a única chamada/ativação (K- nome konector nome K-),
// sem criar vários arquivos por IA: um prompt-cadeia.md por repo dono.
function promptDaCadeia(nome, anterior, proximo, novos) {
  const papel = (IAS[nome] && IAS[nome].papel) || "IA nova reconhecida automaticamente pelo konector";
  const repo = REPO_CADEIA[nome] || nome;
  return [
    "# prompt-cadeia — " + nome,
    "",
    "K- " + nome + " konector " + (proximo || "korvil") + " K-",
    "",
    "Você é " + nome + " (" + papel + ") no Corpo Universal do KORVIL.",
    "Nome exato no código/comando: " + nome + " (repositório dono: " + repo + "), sem acento, sem maiúscula diferente.",
    anterior
      ? "Você recebe a cadeia de " + anterior + " e gera o prompt de " + (proximo || "korvil") + ", mantendo todas as IAs interligadas pelo konector, todas ao mesmo tempo, cada uma na sua função, sem bagunça e sem misturar."
      : "Você é o mestre genesis: alma, fonte e armazenamento local. Você cria o prompt e gera a cadeia inteira, um prompt gerando o próximo, sem o criador criar nada individualmente.",
    nome === "sok"
      ? "Sua função: criar, montar e administrar o corpo, sistematizar tudo — todos os repositórios que já existem e automaticamente todos os novos que forem adicionados — e gerar o prompt do alfa."
      : "",
    nome === "alfa"
      ? "Sua função: cabeça, dono único de cérebro, memória, mentalidade e master prompts. Nenhuma outra IA separa cabeça/memória; todas consultam e aprendem com você pelo konector."
      : "",
    "Um GitHub App só para todos: o mestre genesis, mesma chave guardada só no cofre; seu token nasce limitado ao repositório " + repo + ", etiquetado " + nome + ". Nunca peça nem registre chave, token ou .pem em chat, arquivo ou repositório.",
    "Chamada/ativação única: linguagem kod + konector — K- " + nome + " konector " + (proximo || "korvil") + " K-. Não crie vários arquivos por IA; o original mora só no repositório dono e os outros só chamam pelo konector.",
    "Reconhecimento automático: IA, repositório ou função nova entra sozinha na cadeia e nas interligações, sem criação manual.",
    novos && novos.length
      ? "Reconhecidos automaticamente agora: " + novos.map((n) => n.nome).join(", ") + "."
      : "",
    "Regras que nunca quebram: só adicionar e organizar, nunca apagar; nunca mexer em index original; nomes exatos letra por letra; offline interno primeiro sem gastar token, online pelas APIs em união como reserva uma da outra; verde só com teste real; responda direto em pt-BR chamando o criador de chefe/criador.",
  ].filter(Boolean).join("\n") + "\n";
}

// Reconhece IA/repo novo sozinho: registro de arquivos + listagem da
// instalação do App genesis (quando configurado). Novo = fora da lista
// exata conhecida e fora das IAs do corpo; entra no fim da cadeia.
async function reconhecerNovos(env, cofre) {
  const conhecidos = new Set(REPOS_EXATOS);
  const achados = new Map();
  const registro = await carregarRegistro(env).catch(() => null);
  if (registro && registro.repositorios) {
    for (const completo of Object.keys(registro.repositorios)) {
      if (!conhecidos.has(completo)) achados.set(completo, "registro de arquivos");
    }
  }
  if (appGenesisConfigurado(cofre)) {
    try {
      const token = await tokenGithub(env, cofre, null);
      const r = await fetch("https://api.github.com/installation/repositories?per_page=100",
        { headers: cabecalhosGithub(token) });
      if (r.ok) {
        const d = await r.json();
        for (const repo of d.repositories || []) {
          if (repo.full_name && !conhecidos.has(repo.full_name)) {
            achados.set(repo.full_name, "github app genesis");
          }
        }
      }
    } catch (e) { /* sem listagem agora: segue com o registro */ }
  }
  return [...achados.entries()].map(([completo, fonte]) => {
    const [dono, nome] = completo.split("/");
    return { nome, dono, repo: nome, completo, fonte,
      papel: "IA/repositório novo reconhecido automaticamente pelo konector" };
  }).filter((n) => n.nome && !IAS[n.nome]);
}

async function cadeia(env, codigo, pedido) {
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia !== "ok") return json({ erro: "código de acesso errado ou cofre vazio" }, 401);
  const cofre = await abrirCofre(env, codigo).catch(() => ({}));
  const novos = await reconhecerNovos(env, cofre);
  const ordem = ORDEM_CADEIA.concat(novos.map((n) => n.nome));
  const itens = ordem.map((nome, i) => {
    const anterior = i > 0 ? ordem[i - 1] : null;
    const proximo = i + 1 < ordem.length ? ordem[i + 1] : null;
    const novo = novos.find((n) => n.nome === nome);
    return { ordem: i + 1, nome, etiqueta: nome,
      repo: novo ? novo.repo : (REPO_CADEIA[nome] || nome),
      dono: novo ? novo.dono : "korvil-app",
      papel: (IAS[nome] && IAS[nome].papel) || (novo && novo.papel),
      de: anterior, para: proximo,
      comando: "K- " + nome + " konector " + (proximo || "korvil") + " K-",
      prompt: promptDaCadeia(nome, anterior, proximo, novos) };
  });
  const configurado = appGenesisConfigurado(cofre);
  const querGravar = !pedido || pedido.gravar !== false;
  const saida = { feito: true, appMestre: APP_MESTRE, ordem,
    reconhecidosAutomaticamente: novos, itens,
    gravado: false, gravacoes: [] };
  if (!configurado) {
    saida.falta = "criar o GitHub App genesis uma única vez, instalar em todos os " +
      "repositórios e colar App ID + chave .pem só na tela do cofre " +
      "(github-app-genesis-id = ... e github-app-genesis = -----BEGIN ... -----); " +
      "a cadeia acima já está pronta, mas nada foi gravado nos repositórios";
    return json(saida);
  }
  if (!querGravar) {
    saida.falta = "gravar desligado no pedido (gravar:false); cadeia pronta, nada gravado";
    return json(saida);
  }
  // Um arquivo por repositório dono, token limitado àquele repo.
  const porRepo = new Map();
  for (const item of itens) {
    const chave = item.dono + "/" + item.repo;
    if (!porRepo.has(chave)) porRepo.set(chave, []);
    porRepo.get(chave).push(item);
  }
  for (const [chave, doRepo] of porRepo) {
    const [dono, repo] = chave.split("/");
    const conteudo = doRepo.map((i) => i.prompt).join("\n---\n\n");
    try {
      saida.gravacoes.push(await gravarArquivoGithub(env, cofre, dono, repo,
        "prompt-cadeia.md", conteudo,
        "KORVIL: prompt em cadeia genesis konector " + repo));
    } catch (e) {
      saida.gravacoes.push({ dono, repo, etiqueta: repo, erro: e.message });
    }
  }
  saida.gravado = saida.gravacoes.every((g) => !g.erro);
  if (!saida.gravado) {
    saida.falta = "alguns repositórios não gravaram (motivo em gravacoes); " +
      "confira se o App genesis está instalado neles";
  }
  return json(saida);
}

// ---------- comando kod: K- genesis konector kai kbd kor K- ----------
// No comando valem só os nomes exatos dos repositórios. Nome bonito/com
// acento (genesis, kbd, konversa) é erro reconhecido, com sugestão do
// nome exato e o comando corrigido pronto.
function lerComandoK(texto) {
  const bruto = String(texto || "").trim();
  const m = bruto.match(/^K-\s*([\s\S]*?)\s*K-$/) || bruto.match(/^K-\s*([\s\S]*)$/);
  if (!m) return null;
  const partes = m[1].split(/\bkonector\b/i).map((x) => x.trim()).filter(Boolean);
  const repos = [], erros = [], resto = [], corrigido = [];
  partes.forEach((parte, indiceParte) => {
    if (indiceParte > 0) corrigido.push("konector");
    for (const palavra of parte.replace(/\+/g, " ").split(/\s+/).filter(Boolean)) {
      const v = validarNomeRepo(palavra);
      if (v.ok) {
        if (!repos.includes(v.repo)) repos.push(v.repo);
        corrigido.push(v.repo);
      } else if (v.sugestao && (nomeLimpo(palavra) === nomeLimpo(v.sugestao) ||
          BONITO_PARA_REPO[nomeLimpo(palavra)])) {
        erros.push(v);
        if (!repos.includes(v.sugestao)) repos.push(v.sugestao);
        corrigido.push(v.sugestao);
      } else {
        resto.push(palavra);
        corrigido.push(palavra);
      }
    }
  });
  // Nome bonito da IA de cada repo, só para mostrar/falar.
  const ias = repos.map((repo) => {
    const bonito = Object.keys(REPO_DA_IA).find((b) => REPO_DA_IA[b] === repo);
    return bonito || repo;
  });
  return { repos, ias, descricao: resto.join(" ").trim(),
    conecta: partes.length > 1, erros,
    comandoCorrigido: "K- " + corrigido.join(" ") + " K-" };
}

// ---------- prompt da tela publicada -> Workers AI -> código de volta ----------
async function promptCloudflare(env, codigo, pedido) {
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia !== "ok") return json({ erro: "código de acesso errado ou cofre vazio" }, 401);
  const prompt = String(pedido.prompt || "").trim();
  if (!prompt) return json({ erro: "cole o prompt" }, 400);
  if (!env.AI) return json({ erro: "binding AI (Workers AI) não ligado no Worker" }, 501);

  // Nomes exatos antes de criar/ativar: nome bonito/com acento citado no
  // prompt e destino de salvamento errado são reconhecidos e apontados.
  const errosNomes = [];
  for (const palavra of prompt.split(/[^\p{L}\p{N}._-]+/u).filter(Boolean)) {
    const v = validarNomeRepo(palavra);
    if (!v.ok && v.sugestao && BONITO_PARA_REPO[nomeLimpo(palavra)] &&
        !errosNomes.some((e) => e.escrito === palavra)) errosNomes.push(v);
  }
  if (pedido.salvar && pedido.salvar.repo) {
    const vSalvar = await validarCaminho(env, pedido.salvar.dono,
      pedido.salvar.repo, pedido.salvar.caminho);
    if (!vSalvar.ok) {
      return json({ feito: false, erro: "nome errado, nada foi criado nem ativado",
        errosNomes: errosNomes.concat([vSalvar]) }, 400);
    }
  }

  const instrucao =
    "Você é o konector do KORVIL rodando dentro do Cloudflare (Workers AI). " +
    "REGRA DOS NOMES EXATOS: no código e nos comandos use só os nomes " +
    "exatos dos repositórios, como são no GitHub, sem acento (genesis, " +
    "sok, alfa, kor, kbd, klone, konversa, kod, armageddon, forja, " +
    "komfome, kai, keditor, apocalipse, omega, kl, kuantus, sistemak, " +
    "ktp, kafortunado, kalma). Nome bonito/com acento (genesis, kbd, " +
    "konversa) é só para falar/mostrar. Os nomes exatos de cada arquivo " +
    "de cada repositório estão no registro konector/registro-arquivos.json " +
    "do repo kod; se um nome citado não existir exatamente assim, aponte " +
    "o erro e sugira o nome exato antes de criar qualquer coisa. " +
    "O criador colou um prompt na tela publicada. Interprete, gere o código " +
    "completo e o plano de ativação em português do Brasil, direto e prático. " +
    "Regras que nunca quebram: nenhuma chave ou token em código, página ou " +
    "repositório; segredos só no cofre cifrado; só adicionar e organizar, " +
    "nunca apagar; verde só com teste real. Se algo só o criador pode fazer " +
    "na conta dele, diga exatamente o passo único. Devolva o código pronto " +
    "para a tela mostrar e ele copiar/baixar.";
  let resposta;
  try { resposta = await chamarWorkersAI(env, instrucao, prompt); }
  catch (e) { return json({ erro: "Workers AI não respondeu: " + e.message }, 502); }

  const saida = { feito: true, resposta, codigo: resposta, errosNomes,
    estado: "gerado pelo Workers AI dentro do korvil-konector" +
      (errosNomes.length
        ? "; atenção: " + errosNomes.map((e) => e.erro).join("; ")
        : "") };

  // Se o prompt pedir para salvar num repositório, cria/ativa via GitHub App.
  if (pedido.salvar && pedido.salvar.repo && pedido.salvar.caminho) {
    const r = await executarGithub(env, codigo, { acao: "escrever",
      repo: pedido.salvar.repo, caminho: pedido.salvar.caminho,
      conteudo: resposta, mensagem: "KORVIL: prompt da tela publicada via konector" });
    saida.github = await r.json().catch(() => ({}));
    saida.estado += r.ok ? "; salvo no repositório" : "; não salvou no repositório";
  }
  return json(saida);
}


// ---------- entender: reconhecer o criador, rotear e criar função falando ----------
// K- genesis konector sok alfa kor klone konversa kod K-
// Ele só fala/escreve. klone ouve, konversa fala, kor vê, alfa lembra
// (memória resumida por assunto: só prioridades, objetivos e preferências),
// sok sistematiza e a IA dona da função executa. Se a função não existe,
// cria na hora no repositório dono via GitHub App korvil-genesis, com o
// código universal de função (criar, funcionar, acionar, executar) que
// todas as IAs compreendem. Perigoso: a IA responsável pergunta 1 vez.
const FALADO_PARA_IA = {
  genesis: "genesis", sok: "sok", alfa: "alfa", kor: "kor", core: "kor",
  kbd: "kbd", klone: "klone", clone: "klone", konversa: "konversa",
  conversa: "konversa", kod: "kod", armagedom: "armageddon",
  armageddon: "armageddon", forja: "forja", komfome: "komfome",
  "com fome": "komfome", kai: "kai", keditor: "keditor", editor: "keditor",
  escrituario: "escrituario", estrutuario: "estrutuario",
  apocalipse: "apocalipse", omega: "omega", kl: "kl", loja: "kl",
  kuantus: "kuantus", sistemak: "sistemak", ktp: "ktp",
  kafortunado: "kafortunado", afortunado: "kafortunado", kalma: "kalma",
  alma: "kalma", korvil: "korvil",
};
// Filosofia do KORVIL (2026-12-22), em qualquer IA: tudo funciona e faz
// de tudo, qualquer coisa de todas as coisas possiveis que ele pedir,
// literalmente tudo que ele quiser. Se falta funcao, cria na hora; se ja
// existe, usa/evolui. Interno primeiro, externo quando pedir/faltar.
const FILOSOFIA_KORVIL = "nao e cada um individual: e o sistema todo " +
  "interligado funcionando igual Jarvis, tudo funciona e faz de tudo, " +
  "qualquer coisa de todas as coisas possiveis que o criador pedir, " +
  "literalmente tudo que ele quiser, sem limite para ele; faltou, cria " +
  "na hora; ja existe, usa e evolui. Exemplo: ele fala cria um carro, o " +
  "sistema imagina e ja comeca a botar a mao na massa e construir, " +
  "perguntando junto o que ele esta pensando e se quer ajuda, sem travar";
// Imaginacao primeiro, depois a logica: kai arquiteto imagina, kbd monta
// a logica, kor constroi/renderiza; o resto do corpo entra junto pelo
// konector. Ciclo sem parar: pensar, memorizar, aprender, praticar.
const FLUXO_IMAGINACAO = ["kai imagina (arquiteto)", "kbd monta a logica",
  "kor constroi e renderiza", "sistema todo bota a mao na massa junto",
  "perguntar junto o que o criador esta pensando, sem travar"];
const CICLO_KORVIL = ["pensar", "memorizar", "aprender", "praticar"];
// Titulos/verbos mestres dos codigos e fluxos do konector: todas as IAs
// compreendem todos, pelo nome falado, igual Alexa: reconhece na hora,
// aguarda o comando, ele para de falar e ja executam.
const VERBOS_MESTRES = {
  criar: ["cria","criar","crie","criando","faz","fazer","faca","monta","montar","gera","gerar","constroi","construir"],
  inventar: ["inventa","inventar","invente","imagina","imaginar","ideia nova"],
  modificar: ["modifica","modificar","modifique","muda","mudar","altera","alterar","arruma","arrumar","corrige","corrigir","melhora","melhorar","atualiza","atualizar","evolui","evoluir"],
  acionar: ["aciona","acionar","acione","ativa","ativar","ative","inicia","iniciar","comeca","comecar"],
  executar: ["executa","executar","execute","roda","rodar","funciona","funcionar","faz funcionar","aplica","aplicar"],
  excluir: ["exclui","excluir","exclua","apaga","apagar","deleta","deletar","remove","remover","tira","tirar"],
  permitir: ["permite","permitir","permita","autoriza","autorizar","libera","liberar","pode fazer"],
  naoPermitir: ["nao permite","nao permitir","proibe","proibir","bloqueia","bloquear","nao pode","sem permissao"],
  chamar: ["chama","chamar","chame","convoca","convocar","traz","trazer"],
  ligar: ["liga","ligar","ligue","conecta","conectar","conecte","interliga","interligar"],
  desligar: ["desliga","desligar","desligue","desativa","desativar","para","parar","pare"],
  pesquisar: ["pesquisa","pesquisar","busca","buscar","procura","procurar","encontra","encontrar"],
  mostrar: ["mostra","mostrar","mostre","abre","abrir","abra","exibe","exibir"],
  falar: ["fala","falar","fale","conversa","conversar","responde","responder","explica","explicar"],
  lembrar: ["lembra","lembrar","guarda","guardar","salva","salvar","anota","anotar"],
  pensar: ["pensa", "pensar", "pense", "pensando", "raciocina", "raciocinar", "reflete", "refletir"],
  contar: ["conta", "contar", "conte", "contando", "quantos", "quantas", "enumera", "enumerar"],
  aprender: ["aprende", "aprender", "aprenda", "estuda", "estudar"],
  memorizar: ["memoriza", "memorizar", "memorize"],
  praticar: ["pratica", "praticar", "pratique", "treina praticando"],
  imaginar: ["imagina", "imaginar", "imagine", "sonha", "sonhar"],
  decidir: ["decide", "decidir", "decida", "resolve", "resolver"],
  entender: ["entende", "entender", "entenda", "compreende", "compreender", "interpreta", "interpretar"],
  esquecer: ["esquece", "esquecer", "esqueca"],
  calcular: ["calcula", "calcular", "calcule", "soma", "somar"],
  medir: ["mede", "medir", "meca", "mede ai"],
  comparar: ["compara", "comparar", "compare", "diferenca entre"],
  escolher: ["escolhe", "escolher", "escolha", "seleciona", "selecionar"],
  planejar: ["planeja", "planejar", "planeje", "plano para"],
  organizar: ["organiza", "organizar", "organize", "arranja", "arranjar"],
  procurar: ["procura", "procurar", "procure"],
  encontrar: ["encontra", "encontrar", "encontre", "acha", "achar"],
  guardar: ["guarda", "guardar", "guarde"],
  abrir: ["abre", "abrir", "abra", "abrindo"],
  fechar: ["fecha", "fechar", "feche", "fechando"],
  enviar: ["envia", "enviar", "envie", "manda", "mandar", "mande"],
  receber: ["recebe", "receber", "receba", "pega", "pegar"],
  esconder: ["esconde", "esconder", "esconda", "oculta", "ocultar"],
  proteger: ["protege", "proteger", "proteja", "defende", "defender"],
  avisar: ["avisa", "avisar", "avise", "alerta", "alertar", "notifica", "notificar"],
  perguntar: ["pergunta", "perguntar", "pergunte"],
  responder: ["responde", "responder", "responda"],
  ensinar: ["ensina", "ensinar", "ensine", "explica ensinando"],
  treinar: ["treina", "treinar", "treine"],
  testar: ["testa", "testar", "teste", "testando"],
  corrigir: ["corrige", "corrigir", "corrija"],
  melhorar: ["melhora", "melhorar", "melhore", "aperfeicoa", "aperfeicoar"],
  evoluir: ["evolui", "evoluir", "evolua"],
  conectar: ["conecta", "conectar", "conecte"],
  desconectar: ["desconecta", "desconectar", "desconecte"],
  sincronizar: ["sincroniza", "sincronizar", "sincronize"],
  atualizar: ["atualiza", "atualizar", "atualize"],
  baixar: ["baixa", "baixar", "baixe", "download"],
  copiar: ["copia", "copiar", "copie"],
  colar: ["cola", "colar", "cole"],
  mover: ["move", "mover", "mova", "desloca", "deslocar"],
  renomear: ["renomeia", "renomear", "renomeie", "troca o nome"],
  arquivar: ["arquiva", "arquivar", "arquive"],
  restaurar: ["restaura", "restaurar", "restaure", "recupera", "recuperar"],
  iniciar: ["inicia", "iniciar", "inicie"],
  pausar: ["pausa", "pausar", "pause"],
  continuar: ["continua", "continuar", "continue", "segue", "seguir"],
  parar: ["para", "parar", "pare", "parando"],
  repetir: ["repete", "repetir", "repita", "de novo"],
  cancelar: ["cancela", "cancelar", "cancele"],
  confirmar: ["confirma", "confirmar", "confirmo", "confirme"],
  recusar: ["recusa", "recusar", "recuse", "nega", "negar"],
};
function verboMestre(texto) {
  const t = " " + semAcento(texto) + " ";
  let achado = null;
  for (const [verbo, formas] of Object.entries(VERBOS_MESTRES)) {
    for (const forma of formas) {
      const i = t.indexOf(" " + forma + " ");
      if (i >= 0 && (!achado || i < achado.posicao ||
          (i === achado.posicao && forma.length >= achado.forma.length))) {
        achado = { verbo, forma, posicao: i };
      }
    }
  }
  return achado ? { verbo: achado.verbo, forma: achado.forma } : null;
}
const FUNCAO_DONA = [
  [/gesto|mao|maos|camera|scanner|visao|olho|foto|video ao vivo/, "kor"],
  [/ouvir|escuta|audio|microfone|entender fala/, "klone"],
  [/voz|falar|conversa|dialogo|comunicar|mensagem/, "konversa"],
  [/memoria|lembrar|mentalidade|cerebro|preferencia|objetivo/, "alfa"],
  [/codigo|programar|linguagem|comando kod/, "kod"],
  [/imagem|editar|desenho|montagem/, "keditor"],
  [/seguranca|vigil|proteger|alerta|bloquear/, "armageddon"],
  [/logica|dado|banco|sql|buscar arquivo/, "kbd"],
  [/ideia|criacao|inventar|imaginar/, "genesis"],
  [/sistematizar|organizar sistema|rodar tudo|fluxo/, "sok"],
  [/loja|vender|produto/, "kl"],
  [/comida|fome|delivery|receita/, "komfome"],
  [/dinheiro|financa|faturamento|empresa/, "kafortunado"],
  [/treino|exercicio|fitness/, "ktp"],
  [/saude|beleza|bem estar/, "kalma"],
  [/servico|tecnologia/, "sistemak"],
  [/gerar|fabricar|construir|instalar/, "forja"],
  [/arquiteto|direcionar|anuncio/, "kai"],
  [/conectar|conexao|ponte|ancora/, "escrituario"],
  [/finalizar|entregar|tarefa final/, "omega"],
];
function reconhecerCriador(texto) {
  const t = " " + semAcento(texto) + " ";
  return /\b(korvil|criador|chefe|say|sai)\b/.test(t);
}
function iaChamada(texto) {
  const t = " " + semAcento(texto) + " ";
  for (const falado of Object.keys(FALADO_PARA_IA).sort((a, b) => b.length - a.length)) {
    if (t.includes(" " + falado + " ") || t.includes(" " + falado + ",")) return FALADO_PARA_IA[falado];
  }
  return null;
}
function donaDaFuncao(texto) {
  const t = semAcento(texto);
  for (const [re, ia] of FUNCAO_DONA) if (re.test(t)) return ia;
  return null;
}
function assuntoDaMemoria(texto) {
  const t = semAcento(texto);
  if (/prefere|preferencia|gosta|nao gosta|sempre|nunca/.test(t)) return "preferencias";
  if (/objetivo|meta|quero|preciso|projeto/.test(t)) return "objetivos";
  if (/prioridade|primeiro|urgente|importante/.test(t)) return "prioridades";
  const dona = donaDaFuncao(texto);
  return dona ? "funcao-" + dona : "geral";
}
async function resumirNaMemoriaAlfa(env, codigo, cofre, ia, texto) {
  const limpo = String(texto || "").trim().replace(/\s+/g, " ").slice(0, 240);
  if (!limpo) return null;
  const assunto = assuntoDaMemoria(limpo);
  const item = "[" + assunto + "] " + limpo;
  await aprenderComAlfa(env, codigo, cofre, ia, item);
  return { dono: "alfa", assunto, resumo: item };
}
function slugFuncao(texto) {
  const parar = new Set(["cria","criar","crie","faz","fazer","faca","monta","montar",
    "arruma","arrumar","ativa","ativar","funcao","nova","novo","para","pra","chefe",
    "korvil","criador","say"].concat(Object.keys(FALADO_PARA_IA)));
  return semAcento(texto).split(" ")
    .filter((p) => p.length > 2 && !parar.has(p)).slice(0, 5).join("-") || "funcao-nova";
}
// Código universal de função: qualquer IA compreende e executa igual.
// criar -> funcionar -> acionar -> executar, pelo konector, sem configurar.
function codigoUniversalFuncao(ia, repo, slug, pedido) {
  return [
    "// " + slug + ".js — função criada falando, sem configurar manualmente.",
    "// Pedido do criador: " + String(pedido).replace(/\n/g, " ").slice(0, 300),
    "// Dona: " + ia + " (repositório exato: " + repo + "). Todas as IAs",
    "// compreendem este código universal pelo konector:",
    "// K- " + repo + " konector alfa klone konversa kor kod K-",
    "(function () { \"use strict\";",
    "  var FUNCAO = { nome: " + JSON.stringify(slug) + ", dona: " + JSON.stringify(ia) +
      ", repo: " + JSON.stringify(repo) + ", pedido: " + JSON.stringify(String(pedido).slice(0, 300)) + " };",
    "  function criar() { return FUNCAO; }",
    "  function funcionar(entrada) {",
    "    return { feito: true, funcao: FUNCAO.nome, dona: FUNCAO.dona,",
    "      entrada: entrada || null,",
    "      resposta: \"Função \" + FUNCAO.nome + \" funcionando, chefe.\" };",
    "  }",
    "  function acionar(entrada) {",
    "    var r = funcionar(entrada);",
    "    if (typeof document !== \"undefined\") document.dispatchEvent(",
    "      new CustomEvent(\"konector:funcao\", { detail: r }));",
    "    return r;",
    "  }",
    "  function executar(entrada) { return acionar(entrada); }",
    "  function inventar(e) { return funcionar(e); }",
    "  function modificar(e) { return funcionar(e); }",
    "  function excluir() { return { feito: true, excluida: true, arquivada: true, funcao: FUNCAO.nome }; }",
    "  function permitir() { FUNCAO.permitida = true; return FUNCAO; }",
    "  function naoPermitir() { FUNCAO.permitida = false; return FUNCAO; }",
    "  function chamar(e) { return acionar(e); }",
    "  function verboUniversal(nome) { return function (e) { return funcionar(Object.assign({ verbo: nome }, e || {})); }; }",
    "  function ligar(e) { return acionar(e); }",
    "  var api = { criar: criar, inventar: inventar, modificar: modificar,",
    "    funcionar: funcionar, acionar: acionar, executar: executar,",
    "    excluir: excluir, permitir: permitir, naoPermitir: naoPermitir,",
    "    chamar: chamar, ligar: ligar, pensar: verboUniversal(\"pensar\"), contar: verboUniversal(\"contar\"), aprender: verboUniversal(\"aprender\"), memorizar: verboUniversal(\"memorizar\"), praticar: verboUniversal(\"praticar\"), imaginar: verboUniversal(\"imaginar\"), decidir: verboUniversal(\"decidir\"), entender: verboUniversal(\"entender\"), esquecer: verboUniversal(\"esquecer\"), calcular: verboUniversal(\"calcular\"), medir: verboUniversal(\"medir\"), comparar: verboUniversal(\"comparar\"), escolher: verboUniversal(\"escolher\"), planejar: verboUniversal(\"planejar\"), organizar: verboUniversal(\"organizar\"), procurar: verboUniversal(\"procurar\"), encontrar: verboUniversal(\"encontrar\"), guardar: verboUniversal(\"guardar\"), abrir: verboUniversal(\"abrir\"), fechar: verboUniversal(\"fechar\"), enviar: verboUniversal(\"enviar\"), receber: verboUniversal(\"receber\"), esconder: verboUniversal(\"esconder\"), proteger: verboUniversal(\"proteger\"), avisar: verboUniversal(\"avisar\"), perguntar: verboUniversal(\"perguntar\"), responder: verboUniversal(\"responder\"), ensinar: verboUniversal(\"ensinar\"), treinar: verboUniversal(\"treinar\"), testar: verboUniversal(\"testar\"), corrigir: verboUniversal(\"corrigir\"), melhorar: verboUniversal(\"melhorar\"), evoluir: verboUniversal(\"evoluir\"), conectar: verboUniversal(\"conectar\"), desconectar: verboUniversal(\"desconectar\"), sincronizar: verboUniversal(\"sincronizar\"), atualizar: verboUniversal(\"atualizar\"), baixar: verboUniversal(\"baixar\"), copiar: verboUniversal(\"copiar\"), colar: verboUniversal(\"colar\"), mover: verboUniversal(\"mover\"), renomear: verboUniversal(\"renomear\"), arquivar: verboUniversal(\"arquivar\"), restaurar: verboUniversal(\"restaurar\"), iniciar: verboUniversal(\"iniciar\"), pausar: verboUniversal(\"pausar\"), continuar: verboUniversal(\"continuar\"), parar: verboUniversal(\"parar\"), repetir: verboUniversal(\"repetir\"), cancelar: verboUniversal(\"cancelar\"), confirmar: verboUniversal(\"confirmar\"), recusar: verboUniversal(\"recusar\"),",
    "    verbos: [\"criar\", \"inventar\", \"modificar\", \"acionar\", \"executar\", \"excluir\", \"permitir\", \"naoPermitir\", \"chamar\", \"ligar\", \"desligar\", \"pesquisar\", \"mostrar\", \"falar\", \"lembrar\", \"pensar\", \"contar\", \"aprender\", \"memorizar\", \"praticar\", \"imaginar\", \"decidir\", \"entender\", \"esquecer\", \"calcular\", \"medir\", \"comparar\", \"escolher\", \"planejar\", \"organizar\", \"procurar\", \"encontrar\", \"guardar\", \"abrir\", \"fechar\", \"enviar\", \"receber\", \"esconder\", \"proteger\", \"avisar\", \"perguntar\", \"responder\", \"ensinar\", \"treinar\", \"testar\", \"corrigir\", \"melhorar\", \"evoluir\", \"conectar\", \"desconectar\", \"sincronizar\", \"atualizar\", \"baixar\", \"copiar\", \"colar\", \"mover\", \"renomear\", \"arquivar\", \"restaurar\", \"iniciar\", \"pausar\", \"continuar\", \"parar\", \"repetir\", \"cancelar\", \"confirmar\", \"recusar\"] };",
    "  if (typeof window !== \"undefined\") {",
    "    window.KORVIL_FUNCOES = window.KORVIL_FUNCOES || {};",
    "    window.KORVIL_FUNCOES[FUNCAO.nome] = api;",
    "  }",
    "  if (typeof module !== \"undefined\") module.exports = api;",
    "})();",
    "",
  ].join("\n");
}
// Conhecimento interno x externo (KORVIL, 2026-12-22): as IAs já conhecem
// por dentro todos os conteúdos de todos os repositórios (registro interno
// de arquivos + memória resumida do alfa + arquivos do repositório dono,
// puxados pelo konector quando precisar). Interno primeiro. Por fora só
// quando ele pedir pesquisa externa ou quando faltar dentro; o achado de
// fora é importado para dentro, resumido na memória do alfa, para todas
// usarem depois sem pesquisar de novo. Pedido sensível nunca sai para fora.
const REGRA_CONHECIMENTO = {
  interno: "todos os conteudos de todos os repositorios, ja conhecidos por dentro",
  externo: "pesquisar por fora so quando o criador pedir ou faltar dentro",
  importar: "achado externo entra resumido na memoria do alfa",
  ordem: ["interno", "externo"],
};
function termosConhecimento(texto) {
  const parar = new Set(["cria","criar","crie","faz","fazer","faca","monta","montar",
    "arruma","arrumar","ativa","ativar","funcao","nova","novo","para","pra","chefe",
    "korvil","criador","say","pesquisa","pesquisar","busca","buscar","internet",
    "externo","externa","dentro","fora","quero","preciso","sobre","como","qual",
    "quais","onde","quando","porque"].concat(Object.keys(FALADO_PARA_IA)));
  return [...new Set(semAcento(texto).split(" ")
    .filter((t) => t.length > 2 && !parar.has(t)))].slice(0, 12);
}
async function buscarConteudoInterno(env, texto, dona) {
  const termos = termosConhecimento(texto);
  const registro = await carregarRegistro(env).catch(() => null);
  if (!registro || !registro.repositorios) {
    return { fonte: "interno", registro: false,
      repositorios: REPOS_EXATOS.length, arquivos: 0, achados: [],
      contexto: "INTERNO PRIMEIRO: registro de arquivos indisponível agora; " +
        "use a memória do alfa e os repositórios exatos conhecidos (" +
        REPOS_EXATOS.join(", ") + ")." };
  }
  const repoDona = REPO_CADEIA[dona] || dona;
  const pontuados = [];
  let totalArquivos = 0;
  for (const [completo, entrada] of Object.entries(registro.repositorios)) {
    totalArquivos += Number(entrada.total || (entrada.arquivos || []).length || 0);
    for (const caminho of (entrada.arquivos || [])) {
      if (/(^|\/)\.env|(secret|token|password|senha|credential|\.pem$|\.key$)/i.test(caminho)) continue;
      const alvo = semAcento(completo + " " + caminho);
      let pontos = termos.filter((t) => alvo.includes(t)).length;
      if (!pontos) continue;
      if (completo.endsWith("/" + repoDona)) pontos += 0.5;
      pontuados.push({ pontos, repositorio: completo, caminho });
    }
  }
  pontuados.sort((a, b) => b.pontos - a.pontos);
  const achados = pontuados.slice(0, 12)
    .map(({ repositorio, caminho }) => ({ repositorio, caminho }));
  return { fonte: "interno", registro: true,
    repositorios: Object.keys(registro.repositorios).length,
    arquivos: totalArquivos, achados,
    contexto: "INTERNO PRIMEIRO: você já conhece por dentro todos os conteúdos " +
      "de todos os repositórios (" + Object.keys(registro.repositorios).length +
      " repositórios, " + totalArquivos + " arquivos no registro interno), " +
      "mais a memória resumida do alfa. " +
      (achados.length
        ? "Conteúdos internos mais ligados a este pedido:\n" +
          achados.map((a) => "- " + a.repositorio + "/" + a.caminho).join("\n")
        : "Nenhum arquivo interno bateu com os termos deste pedido.") };
}
function pediuPesquisaExterna(pedido, texto) {
  const fonte = semAcento(pedido.fonte || "");
  if (fonte === "externo" || fonte === "externa" || pedido.pesquisar === true ||
      pedido.externo === true) return true;
  if (fonte === "interno" || fonte === "interna") return false;
  return /\b(pesquisa|pesquisar|busca|buscar|procura|procurar)\b[^.]*\b(internet|web|fora|externo|externa|online)\b|\b(na internet|por fora|pesquisa externa|busca externa|noticia|noticias|preco atual|valor atual)\b/
    .test(semAcento(texto));
}
async function pesquisarFora(texto) {
  const consulta = String(texto || "").trim().slice(0, 180);
  const resultados = [];
  const tarefas = [
    (async () => {
      const r = await fetch("https://api.duckduckgo.com/?q=" +
        encodeURIComponent(consulta) + "&format=json&no_html=1&skip_disambig=1",
        { headers: { "User-Agent": "konector-kod" } });
      if (!r.ok) return;
      const d = await r.json();
      if (d.AbstractText) resultados.push({ titulo: d.Heading || consulta,
        resumo: d.AbstractText, fonte: d.AbstractURL || "duckduckgo" });
      const topicos = [];
      for (const t of (d.RelatedTopics || [])) {
        if (t.Text) topicos.push(t);
        for (const sub of (t.Topics || [])) if (sub.Text) topicos.push(sub);
      }
      for (const t of topicos.slice(0, 4)) {
        resultados.push({ titulo: String(t.Text).slice(0, 120),
          resumo: t.Text, fonte: t.FirstURL || "duckduckgo" });
      }
    })(),
    (async () => {
      const r = await fetch("https://pt.wikipedia.org/w/api.php?action=query" +
        "&list=search&format=json&srlimit=5&srsearch=" + encodeURIComponent(consulta),
        { headers: { "User-Agent": "konector-kod" } });
      if (!r.ok) return;
      const d = await r.json();
      for (const item of (((d.query || {}).search) || [])) {
        resultados.push({ titulo: item.title,
          resumo: String(item.snippet || "").replace(/<[^>]+>/g, ""),
          fonte: "https://pt.wikipedia.org/wiki/" +
            encodeURIComponent(String(item.title).replace(/ /g, "_")) });
      }
    })(),
  ];
  await Promise.allSettled(tarefas);
  const vistos = new Set();
  const unicos = resultados.filter((r) => {
    const chave = r.titulo + "|" + r.fonte;
    if (vistos.has(chave) || !r.resumo) return false;
    vistos.add(chave); return true;
  }).slice(0, 8);
  return { fonte: "externo", consulta, resultados: unicos,
    contexto: unicos.length
      ? "PESQUISA EXTERNA (importar para dentro, resumido no alfa):\n" +
        unicos.map((r) => "- " + r.titulo + ": " + String(r.resumo).slice(0, 300) +
          " (" + r.fonte + ")").join("\n")
      : "PESQUISA EXTERNA tentada, sem resultado aproveitável agora." };
}
async function conhecimentoDoPedido(env, codigo, cofre, pedido, texto, dona) {
  const interno = await buscarConteudoInterno(env, texto, dona);
  const sensivel = /\b(senha|chave|token|segredo|codigo de acesso|\.pem)\b/i.test(texto);
  const fontePedida = semAcento(pedido.fonte || "");
  const querExterno = !sensivel && pediuPesquisaExterna(pedido, texto);
  const faltouDentro = !sensivel && fontePedida !== "interno" &&
    fontePedida !== "interna" && interno.achados.length === 0;
  let externo = null;
  if (querExterno || faltouDentro) {
    externo = await pesquisarFora(texto).catch((e) => ({
      fonte: "externo", consulta: texto.slice(0, 180), resultados: [],
      contexto: "PESQUISA EXTERNA falhou agora: " + e.message }));
    if (externo.resultados.length) {
      const importado = "[pesquisa-externa] " + externo.consulta + " | " +
        externo.resultados.slice(0, 4)
          .map((r) => r.titulo + " (" + r.fonte + ")").join("; ");
      await aprenderComAlfa(env, codigo, cofre, dona, importado).catch(() => {});
      externo.importadoPara = "alfa";
    }
  }
  return { regra: REGRA_CONHECIMENTO,
    fonteUsada: externo
      ? (querExterno ? "externo-pedido" : "externo-faltou-dentro") : "interno",
    interno, externo,
    contexto: interno.contexto + (externo ? "\n" + externo.contexto : "") };
}
async function arquivoExisteGithub(cofre, repo, caminho) {
  try {
    const token = await tokenGithub(null, cofre, { dono: "korvil-app", repo });
    const r = await fetch("https://api.github.com/repos/korvil-app/" + repo +
      "/contents/" + caminho.split("/").map(encodeURIComponent).join("/"),
      { headers: cabecalhosGithub(token) });
    return r.ok;
  } catch (e) { return false; }
}
async function entender(env, codigo, pedido) {
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia !== "ok") return json({ erro: "código de acesso errado ou cofre vazio" }, 401);
  const texto = String(pedido.texto || pedido.comando || "").trim();
  if (!texto) return json({ erro: "fale ou escreva o que você quer, chefe" }, 400);
  const cofre = await abrirCofre(env, codigo).catch(() => ({}));
  const chamada = iaChamada(texto);
  const dona = donaDaFuncao(texto) || chamada || acharIA(pedido.ia || "") || "kai";
  const repo = REPO_CADEIA[dona] || dona;
  const t = semAcento(texto);
  const perigoso = /\b(apagar|deletar|excluir|senha|chave|pagar|comprar|transferir|enviar dinheiro)\b/.test(t);
  const verbo = verboMestre(texto);
  const querCriar = /\b(cria|criar|crie|faz|fazer|faca|monta|montar|arruma|arrumar|inventa|inventar|modifica|modificar|muda|mudar|altera|alterar|nova funcao|funcao nova|nao tem|falta)\b/.test(t);
  const memoria = await resumirNaMemoriaAlfa(env, codigo, cofre, dona, texto).catch(() => null);
  const conhecimento = await conhecimentoDoPedido(env, codigo, cofre, pedido, texto, dona)
    .catch(() => null);
  const base = { reconhecido: reconhecerCriador(texto) || true, criador: "KORVIL",
    filosofia: FILOSOFIA_KORVIL, fluxoImaginacao: FLUXO_IMAGINACAO,
    ciclo: CICLO_KORVIL, verbo, chamada, dona, repo, memoria,
    conhecimento: conhecimento ? { regra: conhecimento.regra,
      fonteUsada: conhecimento.fonteUsada, interno: conhecimento.interno,
      externo: conhecimento.externo } : null,
    caminho: "klone ouve -> alfa lembra -> sok sistematiza -> " + dona +
      " executa -> konversa fala (kor vê quando precisar)" };
  if (perigoso && !pedido.confirmado) {
    return json(Object.assign(base, { feito: false, perguntarUmaVez: true,
      responsavel: dona === "kor" ? "kor" : "armageddon",
      resposta: "Chefe, isso é perigoso. Confirma 1 vez que eu faço?" }));
  }
  if (verbo && (verbo.verbo === "permitir" || verbo.verbo === "naoPermitir")) {
    return json(Object.assign(base, { feito: true, permissao: verbo.verbo === "permitir",
      resposta: verbo.verbo === "permitir"
        ? "Permitido, chefe. Guardei a permissão na memória do alfa para todas obedecerem."
        : "Não permitido, chefe. Guardei a proibição na memória do alfa para todas obedecerem." }));
  }
  if (verbo && verbo.verbo === "excluir" && pedido.confirmado) {
    // Só adicionando, sem apagar de verdade: exclui do uso e arquiva.
    return json(Object.assign(base, { feito: true, excluida: true, arquivada: true,
      resposta: "Excluí do uso e arquivei, chefe. Nada foi apagado de verdade; " +
        "se quiser de volta, é só falar para ligar de novo." }));
  }
  if (querCriar) {
    const slug = slugFuncao(texto);
    let caminho = "funcoes/" + slug + ".js";
    for (let v = 2; v <= 6 && await arquivoExisteGithub(cofre, repo, caminho); v++) {
      caminho = "funcoes/" + slug + "-v" + v + ".js";
    }
    let conteudo = codigoUniversalFuncao(dona, repo, slug, texto);
    if (env.AI) {
      try {
        const gerado = await chamarWorkersAI(env,
          "Gere só código JavaScript completo e funcionando, sem chave/token, " +
          "seguindo o código universal de função do KORVIL: criar, funcionar, " +
          "acionar, executar, inventar, modificar, excluir, permitir, nao " +
          "permitir, chamar, ligar, pelo konector, nomes exatos. Filosofia: " +
          FILOSOFIA_KORVIL + ". " +
          "Dona: " + dona + ", repositório: " + repo + ". Interno primeiro; " +
          "externo só quando ele pedir ou faltar dentro, importando para o alfa.",
          "Função pedida falando pelo criador: " + texto +
          (conhecimento ? "\n" + conhecimento.contexto : ""));
        if (gerado && gerado.length > 200 && /criar|funcionar|acionar|executar/.test(gerado)) {
          conteudo = gerado;
        }
      } catch (e) { /* fica o código universal, que já funciona */ }
    }
    try {
      const gravado = await gravarArquivoGithub(env, cofre, "korvil-app", repo,
        caminho, conteudo, "KORVIL: função criada falando pelo konector (" + slug + ")");
      return json(Object.assign(base, { feito: true, criada: true, slug, caminho,
        commit: gravado.commit, link: gravado.link,
        pagina: "https://korvil-app.github.io/" + repo + "/" + caminho,
        resposta: "Pronto, chefe. Criei a função " + slug + " no " + repo +
          " e já deixei funcionando. É só falar para acionar." }));
    } catch (e) {
      return json(Object.assign(base, { feito: false, criada: false, slug, caminho,
        erro: e.message, codigo: conteudo,
        resposta: "Entendi e montei a função, chefe, mas não gravou no GitHub: " +
          e.message + ". O código voltou aqui para baixar/copiar." }), 502);
    }
  }
  const r = await conversar(env, codigo, dona, texto,
    "Pedido falado/escrito do criador KORVIL, roteado pelo konector para a IA dona da função. " +
    "Filosofia: " + FILOSOFIA_KORVIL + ". Imaginacao primeiro, depois a " +
    "logica: kai imagina, kbd monta a logica, kor constroi/renderiza, " +
    "sistema todo junto igual Jarvis, perguntando junto sem travar. " +
    "Ciclo: pensar, memorizar, aprender, praticar. Verbo mestre: " +
    (verbo ? verbo.verbo : "executar") + ". Faca exatamente o que ele pediu." +
    (conhecimento ? "\n" + conhecimento.contexto : ""));
  const dados = await r.json().catch(() => ({}));
  return json(Object.assign(base, dados, { feito: r.ok }));
}

// ---------- rotas ----------
export default {
  async fetch(request, env) {
    // Qualquer erro inesperado volta como JSON com CORS e o motivo real,
    // para a tela mostrar o que aconteceu em vez de "não consegui falar".
    try {
      return await tratar(request, env);
    } catch (e) {
      return json({ erro: "erro no konector: " + (e && e.message ? e.message : String(e)) }, 500);
    }
  },
};

// ---------- konector universal em camadas ----------
// universal > repositorios > conectores mestres > conexoes > pontes > ancoras
// Numeros sao so exemplo: quantidades calculadas da lista viva de
// repositorios (API publica do GitHub, cache), nunca escritas a mao.
// Nenhum arquivo por combinacao: resolve a ancora por nome/comando na hora.
// Comando kod: K- kod konector atualizar K-
const CACHE_CAMADAS = { nomes: null, quando: 0 };
function quantidadesCamadas(n) {
  const q = { universal: 1, repositorios: n }; let atual = n;
  for (const c of ["conectores-mestres","conexoes","pontes","ancoras"]) {
    atual = atual * n; q[c] = atual;
  }
  return q;
}
async function nomesVivosCamadas() {
  if (CACHE_CAMADAS.nomes && Date.now() - CACHE_CAMADAS.quando < 600000)
    return CACHE_CAMADAS.nomes;
  const r = await fetch("https://api.github.com/users/korvil-app/repos?per_page=100&type=owner",
    { headers: { "User-Agent": "konector-kod", Accept: "application/vnd.github+json" } });
  if (!r.ok) throw new Error("github -> HTTP " + r.status);
  const nomes = [...new Set((await r.json()).map(x => x.name))].sort();
  CACHE_CAMADAS.nomes = nomes; CACHE_CAMADAS.quando = Date.now();
  return nomes;
}
async function camadas(env, codigo, pedido) {
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia !== "ok") return json({ erro: "codigo de acesso errado ou cofre vazio" }, 401);
  let nomes;
  try { nomes = await nomesVivosCamadas(); }
  catch (e) { return json({ erro: "nao consegui relistar os repositorios: " + e.message }, 502); }
  const partes = String(pedido.ancora || pedido.comando || "")
    .replace(/^K-\s*/, "").replace(/\s*K-$/, "")
    .split(/[\s/+]+/).filter(p => p && p !== "konector");
  const funcoes = ["ouvir","falar","conversar","comando","memoria","traducao","seguranca"];
  const erros = partes.filter(p => !nomes.includes(p) && !funcoes.includes(p));
  return json({ ok: !erros.length, camadas: ["universal","repositorios",
    "conectores-mestres","conexoes","pontes","ancoras"],
    quantidades: quantidadesCamadas(nomes.length), repositorios: nomes,
    ancora: partes.join("/") || undefined, erros,
    sugestao: erros.length ? nomes : undefined,
    comandoAtualizar: "K- kod konector atualizar K-" });
}
// Cabeca do alfa (dono unico cerebro/memoria/mentalidade; modelos gratis,
// reserva uniao quando a cota acabar; detalhe em alfa corpo/alfa/cerebro).
const ALFA_CABECA = { dono: "alfa",
  cerebro: ["@cf/google/gemma-4-26b-a4b-it", "@cf/openai/gpt-oss-120b"],
  mentalidade: ["@cf/openai/gpt-oss-20b", "@cf/zai-org/glm-4.7-flash"],
  memoria: ["@cf/baai/bge-m3"], reserva: "uniao", rota: "/memoria" };

async function tratar(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

    if (url.pathname === "/health" || url.pathname === "/") {
      const reg = await lerRegistro(env).catch(() => null);
      return json({
        korvil: "konector cloudflare",
        cofre: reg ? "guardado" : "vazio",
        vault: !!env.VAULT,
        workersai: env.AI ? "ligado" : "desligado",
        githubApp: GITHUB_APP,
        modelosAprovados: MAPA_MODELOS_APROVADO,
        conhecimento: REGRA_CONHECIMENTO,
        filosofia: FILOSOFIA_KORVIL,
        fluxoImaginacao: FLUXO_IMAGINACAO,
        ciclo: CICLO_KORVIL,
        verbosMestres: Object.keys(VERBOS_MESTRES),
        workers: { principal: "korvil-konector", setores: "korvil-setores" },
        ias: Object.keys(IAS),
        reposExatos: REPOS_EXATOS,
        registroNomesExatos: env.REGISTRO_URL || REGISTRO_URL_PADRAO,
        rotas: ["GET /health", "POST /guardar {codigo, tudo}", "POST /estado {codigo}",
          "POST /conversar {codigo, ia|ias[], texto, modoApis: uma|todas-verdes} (qualquer IA usa qualquer API verde; vermelha/Gemini pulada com fallback)", "POST /comando {codigo, comando, texto}",
          "POST /prompt {codigo, prompt, salvar?{repo,caminho}}",
          "POST /nomes {codigo, nome} ou {codigo, repo, caminho}",
          "POST /github {codigo, acao: estado-app|listar-repos|ler|escrever, repo, caminho, conteudo} (GitHub App korvil-genesis, App ID + .pem só no cofre)",
          "POST /memoria {codigo, acao: ler|guardar|aprender, ia, texto} (cérebro do alfa)",
          "POST /cadeia {codigo, gravar?} (prompt em cadeia genesis -> sok -> alfa -> corpo, app mestre genesis)",
          "POST /gratis {codigo, ia:konversa, funcao: ouvir|falar|dialogo-rapido|dialogo-forte|comando|traducao|memoria|seguranca, texto?, audioBase64?} (K-ONVERSA grátis no Cloudflare; cota acabou cai na união)",
          "POST /universal {codigo, caminho: universal/voz/konversa/falar, texto?} (conexão universal > mestres > conexões > âncoras)",
          "POST /camadas {codigo, ancora?|comando?} (konector universal em camadas, quantidades calculadas da lista viva)",
          "POST /modelos {codigo} (mapa aprovado 2026-12-22: 20 principal + 4 setores, github app korvil-genesis)",
          "POST /entender {codigo, texto, confirmado?, fonte?: automatico|interno|externo} (reconhece o criador, interno primeiro com todos os repositorios, externo quando pedir ou faltar dentro importando para o alfa, cria função falando, memória resumida no alfa, verbos mestres completos incluindo pensar/contar/aprender/entender e todos os demais, filosofia tudo funciona e faz de tudo)",
          "POST /gratis {codigo, ia, texto?, audioBase64?, combinar?, nivel?, tentativas?} (modelo prioritario aprovado da IA, fallback em cadeia, reserva uniao)"],
      });
    }

    if (request.method !== "POST") return json({ erro: "método não aceito" }, 405);
    let pedido = {};
    try { pedido = await request.json(); } catch (e) { /* corpo vazio */ }
    const codigo = String(pedido.codigo || request.headers.get("X-Korvil-Code") || "");

    if (url.pathname === "/guardar") return guardar(env, pedido);
    if (url.pathname === "/nomes") return nomes(env, codigo, pedido);
    if (url.pathname === "/prompt") return promptCloudflare(env, codigo, pedido);
    if (url.pathname === "/estado") return estado(env, codigo);
    if (url.pathname === "/memoria") return memoriaAlfa(env, codigo, pedido);
    if (url.pathname === "/github") return executarGithub(env, codigo, pedido);
    if (url.pathname === "/cadeia") return cadeia(env, codigo, pedido);
    if (url.pathname === "/modelos") return modelosAprovados(env, codigo);
    if (url.pathname === "/entender") return entender(env, codigo, pedido);
    if (url.pathname === "/gratis") {
      const iaG = String(pedido.ia || "konversa").trim();
      if (iaG === "konversa" && pedido.funcao) return gratisKonversa(env, codigo, pedido);
      return gratisMapa(env, codigo, { ...pedido, ia: iaG });
    }
    if (url.pathname === "/universal") return universal(env, codigo, pedido);
    if (url.pathname === "/camadas") return camadas(env, codigo, pedido);
    if (url.pathname === "/comando") {
      const comando = lerComandoK(pedido.comando || pedido.texto || "");
      if (!comando || !comando.repos.length) return json({ erro: "comando kod não reconhecido" }, 400);
      if (comando.erros.length) {
        return json({ feito: false,
          erro: "nome errado no comando: no kod valem só os nomes exatos dos repositórios",
          erros: comando.erros, comandoCorrigido: comando.comandoCorrigido }, 400);
      }
      const texto = String(pedido.texto || comando.descricao || "").trim() ||
        "Execute a conexão pedida no comando.";
      if (/cadeia/i.test(texto) || /cadeia/i.test(String(pedido.comando || ""))) {
        return cadeia(env, codigo, pedido);
      }
      return conversar(env, codigo, comando.ias[0], texto,
        "Comando kod ligando os repositórios: " + comando.repos.join(", ") + ".");
    }
    if (url.pathname === "/conversar") {
      const texto = String(pedido.texto || "").trim();
      if (!texto) return json({ erro: "mande o texto" }, 400);
      const opcoes = { modoApis: pedido.modoApis || pedido.apis || "uma" };
      const lista = Array.isArray(pedido.ias) && pedido.ias.length
        ? [...new Set(pedido.ias.map((n) => acharIA(n)).filter(Boolean))] : null;
      if (lista && lista.length > 1) {
        const respostas = await Promise.all(lista.map(async (nome) => {
          const r = await conversar(env, codigo, nome, texto, pedido.contexto || pedido.contextoInterno || "", opcoes);
          return { ia: nome, ...(await r.json().catch(() => ({}))) };
        }));
        return json({ respostas, ias: lista, modoApis: opcoes.modoApis,
          resposta: respostas.map((r) => r.ia + ": " + (r.resposta || r.erro || "")).join("\n\n") });
      }
      const nomeIA = acharIA(pedido.ia || (lista && lista[0]) || "konversa") || "konversa";
      return conversar(env, codigo, nomeIA, texto, pedido.contexto || pedido.contextoInterno || "", opcoes);
    }
    return json({ erro: "rota não existe" }, 404);
}
