// worker.js — korvil-konector: o konector do KORVIL publicado no Cloudflare.
//
// K- KORVIL konector Gênesis S.O.K. ALFA Kor K-B.D K-LONE K-ONVERSA KOD Armagedom Forja Kai K-EDITOR Ômega K-
//
// O que ele faz, em texto normal:
// - A tela segura (konector/cofre.html, no repo do KOD) manda tudo de uma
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
//   outras entram em conjunto como reserva. Os 4 setores usam o Workers AI
//   (binding AI), sem chave externa.
// - POST /github: lê e escreve nos repositórios korvil-app usando o GitHub
//   App S.O.K. (App ID + chave privada .pem entram só pela tela segura e
//   ficam cifrados no cofre). Só adicionar e organizar, nunca apagar.
// - POST /comando: entende o comando KOD, por exemplo
//   "K- Gênesis konector Kai K-B.D Kor K-".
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
  "Gênesis":     { segredos: ["GENESIS"], papel: "espírito, fonte e criação de tudo" },
  "S.O.K.":      { segredos: ["SOK"], papel: "corpo completo, sistematiza todas as IAs" },
  "Estrutuário": { segredos: ["ESTRUTUARIO"], papel: "esqueleto, a estrutura" },
  "ALFA":        { segredos: ["ALFA"], papel: "cabeça, cérebro, memória e mentalidade" },
  "Kor":         { segredos: ["KOR"], papel: "olhos, visão, câmeras e scanner" },
  "K-B.D":       { segredos: ["KBD"], papel: "nariz, fareja lógica, algoritmos e informações" },
  "K-LONE":      { segredos: ["KLONE"], papel: "ouvidos, audição e entendimento" },
  "K-ONVERSA":   { segredos: ["KONVERSA"], papel: "boca e voz, conversa e comunicação" },
  "KOD":         { segredos: ["KOD"], papel: "língua, a linguagem de código KOD" },
  "Armagedom":   { segredos: ["ARMAGEDOM"], papel: "coração, vigilante e segurança" },
  "Forja":       { segredos: ["FORJA"], papel: "core, geração, mestre de obras" },
  "K-OMFOME":    { segredos: ["KOMFOME"], papel: "estômago, fome" },
  "Kai":         { segredos: ["KAI"], papel: "braços, arquiteto, pega a ideia e direciona" },
  "K-EDITOR":    { segredos: ["KEDITOR"], papel: "mãos, edição" },
  "Escrituário": { segredos: ["ESCRITUARIO"], papel: "dedos, conexões" },
  "Apocalipse":  { segredos: ["APOCALIPSE"], papel: "pernas" },
  "Ômega":       { segredos: ["OMEGA"], papel: "pés, base final, tarefas e entrega" },
  "K.L":         { segredos: ["KL"], papel: "armadura, loja" },
  "K-UANTUS":    { segredos: ["KUANTUS"], papel: "sangue, circula por todo o corpo" },
  "KORVIL":      { segredos: ["KORVIL"], papel: "todas juntas, o completo" },
  "SISTEMA K":   { segredos: ["SISTEMAK"], papel: "serviços e tecnologias", setor: true },
  "K-TP":        { segredos: ["KTP"], papel: "treinamento personalizado", setor: true },
  "K-AFORTUNADO":{ segredos: ["KAFORTUNADO"], papel: "empreendedorismo e finanças", setor: true },
  "K-ALMA":      { segredos: ["KALMA"], papel: "saúde e beleza", setor: true },
};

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

// Aceita o nome falado ou escrito: "sok", "S.O.K.", "conversa", "KONVERSA".
function acharIA(nome) {
  const alvo = semAcento(nome);
  for (const nomeIA of Object.keys(IAS)) {
    const limpo = semAcento(nomeIA);
    if (alvo === limpo || alvo === limpo.replace(/^k /, "") ||
        alvo === limpo.replace(/ /g, "") ||
        IAS[nomeIA].segredos.some((s) => semAcento(s) === alvo)) return nomeIA;
  }
  return null;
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
    { name: "PBKDF2", salt: deB64(salB64), iterations: 210000, hash: "SHA-256" },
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
  if (/^AIza/.test(valor)) return "gemini";
  if (/^gsk_/.test(valor)) return "groq";
  if (/BEGIN (RSA )?PRIVATE KEY/.test(valor)) return "github-app";
  return "desconhecido";
}

async function testarChave(env, provedor, valor, extras) {
  try {
    if (provedor === "gemini") {
      const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models",
        { headers: { "x-goog-api-key": valor } });
      return r.ok ? { ok: true, motivo: "Gemini respondeu" }
                  : { ok: false, motivo: "Gemini recusou (" + r.status + ")" };
    }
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
  if (!lidos.length) return json({ erro: "cole os nomes das IAs e as chaves novas, tudo de uma vez" }, 400);

  const appIdItem = lidos.find((i) => /github.*app.*id|app_?id/i.test(i.nome));
  const conteudo = conferencia === "ok" ? await abrirCofre(env, codigo).catch(() => ({})) : {};
  const itens = [];

  for (const item of lidos) {
    if (item === appIdItem) continue;
    const nomeIA = acharIA(item.nome);
    const ehGithub = /github/i.test(item.nome) || provedorDaChave(item.valor) === "github-app";
    const nome = ehGithub ? "GitHub App S.O.K." : (nomeIA || item.nome || "sem nome");
    const provedor = provedorDaChave(item.valor);
    const teste = await testarChave(env, provedor, item.valor,
      { appId: appIdItem ? appIdItem.valor : conteudo.__github_app_id });
    if (teste.ok) {
      if (ehGithub) {
        conteudo.__github_private_key = item.valor;
        if (appIdItem) conteudo.__github_app_id = appIdItem.valor;
      } else {
        conteudo[nome] = { provedor, chave: item.valor };
      }
    }
    itens.push({ nome, provedor, ok: teste.ok, estado: teste.ok ? "verde" : "vermelho", motivo: teste.motivo });
  }
  if (appIdItem && !lidos.some((i) => provedorDaChave(i.valor) === "github-app")) {
    conteudo.__github_app_id = appIdItem.valor;
    itens.push({ nome: "GitHub App S.O.K.", provedor: "github-app", ok: false,
      estado: "vermelho", motivo: "App ID guardado; falta a chave privada .pem para testar" });
  }

  await fecharCofre(env, codigo, conteudo);
  const estado = itens.map((i) => ({ nome: i.nome, provedor: i.provedor, ok: i.ok,
    estado: i.estado, motivo: i.motivo, em: new Date().toISOString() }));
  await env.VAULT.put(CHAVE_ESTADO, JSON.stringify(estado));
  return json({ feito: true, itens });
}

async function estado(env, codigo) {
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia !== "ok") return json({ erro: "código de acesso errado ou cofre vazio" }, 401);
  const bruto = env.VAULT ? await env.VAULT.get(CHAVE_ESTADO) : null;
  return json({ itens: bruto ? JSON.parse(bruto) : [] });
}

// ---------- conversar: API da IA, outras em conjunto como reserva ----------
function instrucaoDaIA(nomeIA, contexto) {
  return "Você é " + nomeIA + ", uma das IAs do KORVIL (" + IAS[nomeIA].papel +
    "). Todas juntas são o KORVIL, interligadas pelo konector. Fale em " +
    "português do Brasil, direto e prático, chamando ele de chefe ou " +
    "criador. Nunca apague nada: só adicionar e organizar. Responda curto " +
    "o bastante para ser falado em voz alta, a menos que ele peça detalhe." +
    (contexto ? "\nConteúdos internos que você já tem:\n" + contexto : "");
}

async function chamarProvedor(env, provedor, chave, instrucao, texto) {
  if (provedor === "gemini") {
    const modelo = env.GEMINI_MODELO || "gemini-2.0-flash";
    const r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/" +
      encodeURIComponent(modelo) + ":generateContent", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": chave },
      body: JSON.stringify({ systemInstruction: { parts: [{ text: instrucao }] },
        contents: [{ role: "user", parts: [{ text: texto }] }] }),
    });
    if (!r.ok) throw new Error("gemini " + r.status);
    const d = await r.json();
    const partes = (((d.candidates || [])[0] || {}).content || {}).parts || [];
    const resposta = partes.map((p) => p.text || "").join("").trim();
    if (!resposta) throw new Error("gemini sem resposta");
    return resposta;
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
  return resposta.trim();
}

async function chamarWorkersAI(env, instrucao, texto) {
  const modelo = env.WORKERS_AI_MODELO || "@cf/meta/llama-3.1-8b-instruct";
  const d = await env.AI.run(modelo, { messages: [
    { role: "system", content: instrucao }, { role: "user", content: texto }] });
  const resposta = (d && (d.response || d.result)) || "";
  if (!String(resposta).trim()) throw new Error("workers-ai sem resposta");
  return String(resposta).trim();
}

async function conversar(env, codigo, nomeIA, texto, contexto) {
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia !== "ok") return json({ erro: "código de acesso errado ou cofre vazio" }, 401);
  const cofre = await abrirCofre(env, codigo).catch(() => ({}));
  const instrucao = instrucaoDaIA(nomeIA, contexto);
  const tentativas = [];
  const ordem = [nomeIA].concat(Object.keys(IAS).filter((n) => n !== nomeIA));

  for (const nome of ordem) {
    // Setores primeiro no Workers AI (sem chave externa).
    if (IAS[nome].setor && env.AI && (nome === nomeIA || tentativas.length)) {
      try {
        const resposta = await chamarWorkersAI(env, instrucao, texto);
        return json({ resposta, ia: nomeIA, apiUsada: nome, provedor: "workers-ai", tentativas });
      } catch (e) { tentativas.push(nome + " (workers-ai): " + e.message); }
    }
    const doCofre = cofre[nome];
    const doSecret = IAS[nome].segredos.map((s) => env[s]).find(Boolean);
    const chave = doCofre ? doCofre.chave : doSecret;
    if (!chave) continue;
    const provedor = doCofre ? doCofre.provedor : provedorDaChave(chave);
    try {
      const resposta = await chamarProvedor(env, provedor, chave, instrucao, texto);
      return json({ resposta, ia: nomeIA, apiUsada: nome, provedor, tentativas });
    } catch (e) { tentativas.push(nome + " (" + provedor + "): " + e.message); }
  }
  return json({ erro: "nenhuma API respondeu; confira o estado no cofre", ia: nomeIA, tentativas }, 502);
}

// ---------- GitHub App S.O.K.: JWT RS256 + token de instalação ----------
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

async function tokenGithub(env, cofre) {
  if (cofre.__github_app_id && cofre.__github_private_key) {
    const jwt = await jwtGithubApp(cofre.__github_app_id, cofre.__github_private_key);
    const r = await fetch("https://api.github.com/app/installations",
      { headers: cabecalhosGithub(jwt) });
    if (!r.ok) throw new Error("instalações do GitHub App: " + r.status);
    const instalacoes = await r.json();
    const inst = instalacoes.find((i) => i.account && i.account.login === "korvil-app") || instalacoes[0];
    if (!inst) throw new Error("GitHub App S.O.K. ainda não instalado nos repositórios");
    const r2 = await fetch("https://api.github.com/app/installations/" + inst.id + "/access_tokens",
      { method: "POST", headers: cabecalhosGithub(jwt) });
    if (!r2.ok) throw new Error("token de instalação: " + r2.status);
    return (await r2.json()).token;
  }
  if (env.GITHUB_TOKEN || env.CHAVE_K_SOK) return env.GITHUB_TOKEN || env.CHAVE_K_SOK;
  throw new Error("GitHub App S.O.K. ainda não entrou pela tela segura");
}

async function executarGithub(env, codigo, pedido) {
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia !== "ok") return json({ erro: "código de acesso errado ou cofre vazio" }, 401);
  const cofre = await abrirCofre(env, codigo).catch(() => ({}));
  let token;
  try { token = await tokenGithub(env, cofre); }
  catch (e) { return json({ erro: e.message }, 501); }
  const cabecalhos = cabecalhosGithub(token);
  const dono = pedido.dono || "korvil-app";
  const acao = pedido.acao || "escrever";

  if (acao === "listar-repos") {
    const r = await fetch("https://api.github.com/installation/repositories?per_page=100",
      { headers: cabecalhos });
    const d = await r.json().catch(() => ({}));
    if (!r.ok) return json({ erro: "github " + r.status }, 502);
    return json({ repos: (d.repositories || []).map((x) => x.full_name) });
  }

  const repo = pedido.repo, caminho = pedido.caminho;
  if (!repo || !caminho) return json({ erro: "mande repo e caminho" }, 400);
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

// ---------- comando KOD: K- Gênesis konector Kai K-B.D Kor K- ----------
function lerComandoK(texto) {
  const bruto = String(texto || "").trim();
  const m = bruto.match(/^K-\s*(.*?)\s*K-$/s) || bruto.match(/^K-\s*(.*)$/s);
  if (!m) return null;
  const partes = m[1].split(/\bkonector\b/i).map((p) => p.trim()).filter(Boolean);
  const nomes = [];
  const resto = [];
  const conhecidos = Object.keys(IAS).sort((a, b) => b.length - a.length);
  for (const parte of partes) {
    let sobra = " " + parte.replace(/\+/g, " ") + " ";
    const achados = [];
    for (const nome of conhecidos) {
      const padrao = new RegExp("\\b" + nome.replace(/[.*+?^${}()|[\]\\]/g, "\\$&") + "\\b", "i");
      const m2 = sobra.match(padrao);
      if (m2) { achados.push({ nome, pos: m2.index }); sobra = sobra.replace(padrao, " "); }
    }
    achados.sort((a, b) => a.pos - b.pos);
    for (const a of achados) if (!nomes.includes(a.nome)) nomes.push(a.nome);
    const limpo = sobra.replace(/\s+/g, " ").trim();
    if (limpo) resto.push(limpo);
  }
  return { ias: nomes, descricao: resto.join(" ").trim(), conecta: partes.length > 1 };
}

// ---------- prompt da tela publicada -> Workers AI -> código de volta ----------
async function promptCloudflare(env, codigo, pedido) {
  const conferencia = await conferirCodigo(env, codigo);
  if (conferencia !== "ok") return json({ erro: "código de acesso errado ou cofre vazio" }, 401);
  const prompt = String(pedido.prompt || "").trim();
  if (!prompt) return json({ erro: "cole o prompt" }, 400);
  if (!env.AI) return json({ erro: "binding AI (Workers AI) não ligado no Worker" }, 501);

  const instrucao =
    "Você é o konector do KORVIL rodando dentro do Cloudflare (Workers AI). " +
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

  const saida = { feito: true, resposta, codigo: resposta,
    estado: "gerado pelo Workers AI dentro do korvil-konector" };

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

// ---------- rotas ----------
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });

    if (url.pathname === "/health" || url.pathname === "/") {
      const reg = await lerRegistro(env).catch(() => null);
      return json({
        korvil: "konector cloudflare",
        cofre: reg ? "guardado" : "vazio",
        vault: !!env.VAULT,
        workersai: env.AI ? "ligado" : "desligado",
        ias: Object.keys(IAS),
        rotas: ["GET /health", "POST /guardar {codigo, tudo}", "POST /estado {codigo}",
          "POST /conversar {codigo, ia, texto}", "POST /comando {codigo, comando, texto}",
          "POST /prompt {codigo, prompt, salvar?{repo,caminho}}",
          "POST /github {codigo, acao, repo, caminho, conteudo}"],
      });
    }

    if (request.method !== "POST") return json({ erro: "método não aceito" }, 405);
    let pedido = {};
    try { pedido = await request.json(); } catch (e) { /* corpo vazio */ }
    const codigo = String(pedido.codigo || request.headers.get("X-Korvil-Code") || "");

    if (url.pathname === "/guardar") return guardar(env, pedido);
    if (url.pathname === "/prompt") return promptCloudflare(env, codigo, pedido);
    if (url.pathname === "/estado") return estado(env, codigo);
    if (url.pathname === "/github") return executarGithub(env, codigo, pedido);
    if (url.pathname === "/comando") {
      const comando = lerComandoK(pedido.comando || pedido.texto || "");
      if (!comando || !comando.ias.length) return json({ erro: "comando KOD não reconhecido" }, 400);
      const texto = String(pedido.texto || comando.descricao || "").trim() ||
        "Execute a conexão pedida no comando.";
      return conversar(env, codigo, comando.ias[0], texto,
        "Comando KOD ligando: " + comando.ias.join(", ") + ".");
    }
    if (url.pathname === "/conversar") {
      const nomeIA = acharIA(pedido.ia || "K-ONVERSA") || "K-ONVERSA";
      const texto = String(pedido.texto || "").trim();
      if (!texto) return json({ erro: "mande o texto" }, 400);
      return conversar(env, codigo, nomeIA, texto, pedido.contexto || "");
    }
    return json({ erro: "rota não existe" }, 404);
  },
};
