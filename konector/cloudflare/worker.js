// worker.js — Cloudflare Worker do KORVIL: conecta as APIs de todas as IAs.
//
// Descrição em texto normal do que é pra fazer: cada IA do KORVIL tem a API
// dela, criada por ele. Este Worker é a ponte: as páginas dele (voz da
// K-ONVERSA e qualquer outra) mandam o pedido para cá, e aqui dentro a
// chave daquela IA — guardada como secret no Cloudflare, pelo nome dela,
// nunca escrita neste código — é usada para responder de verdade, em tempo
// real, falando e escrevendo para ele. Cada IA usa a API dela
// individualmente e para dentro dela; se a dela falhar ou limitar, as
// outras APIs entram em conjunto como reserva, na ordem, até uma responder.
// Offline/interno primeiro: sem Worker configurado, as páginas continuam
// com os conteúdos que elas já têm (registro de nomes/caminhos do konector,
// biblioteca). Online, com este Worker, a resposta é real. Também tem a
// rota do GitHub para executar nos repositórios nos lugares certos, só
// adicionando e organizando, nunca apagando, com o token guardado como
// secret. Nenhuma chave, token ou valor secreto neste arquivo.
// K- KORVIL konector Gênesis S.O.K. ALFA Kor K-B.D K-LONE K-ONVERSA KOD Armagedom Forja Kai K-EDITOR Ômega K-

// Cada IA e os nomes de secret aceitos para a chave dela no Cloudflare.
// O KORVIL adiciona as chaves como secrets com estes nomes (ver LEIA-ME.md).
const IAS = {
  "Gênesis":    { segredos: ["GENESIS", "OPENROUTER_GENESIS", "GEMINI_GENESIS"], papel: "espírito, fonte e criação de tudo" },
  "S.O.K.":     { segredos: ["SOK", "GEMINI_SOK", "OPENROUTER_SOK"], papel: "corpo completo, sistematiza todas as IAs" },
  "Estrutuário":{ segredos: ["ESTRUTUARIO", "GEMINI_ESTRUTUARIO"], papel: "esqueleto, a estrutura" },
  "ALFA":       { segredos: ["ALFA", "GEMINI_ALFA", "OPENROUTER_ALFA"], papel: "cabeça, cérebro, memória e mentalidade" },
  "Kor":        { segredos: ["KOR", "GEMINI_KOR", "OPENROUTER_KOR"], papel: "olhos, visão, câmeras e scanner" },
  "K-B.D":      { segredos: ["KBD", "GEMINI_KBD", "OPENROUTER_KBD"], papel: "nariz, fareja lógica, algoritmos e informações" },
  "K-LONE":     { segredos: ["KLONE", "GEMINI_KLONE", "OPENROUTER_KLONE"], papel: "ouvidos, audição e entendimento" },
  "K-ONVERSA":  { segredos: ["KONVERSA", "GEMINI_KONVERSA", "OPENROUTER_KONVERSA"], papel: "boca e voz, conversa e comunicação" },
  "KOD":        { segredos: ["KOD", "GEMINI_KOD"], papel: "língua, a linguagem de código KOD" },
  "Armagedom":  { segredos: ["ARMAGEDOM", "OPENROUTER_ARMAGEDOM", "GEMINI_ARMAGEDOM"], papel: "coração, vigilante e segurança" },
  "Forja":      { segredos: ["FORJA", "GEMINI_FORJA", "OPENROUTER_FORJA"], papel: "core, geração, mestre de obras" },
  "K-OMFOME":   { segredos: ["KOMFOME", "GEMINI_KOMFOME"], papel: "estômago, fome" },
  "Kai":        { segredos: ["KAI", "GEMINI_KAI", "OPENROUTER_KAI"], papel: "braços, arquiteto, pega a ideia e direciona" },
  "K-EDITOR":   { segredos: ["KEDITOR", "GEMINI_KEDITOR"], papel: "mãos, edição" },
  "Escrituário":{ segredos: ["ESCRITUARIO", "GEMINI_ESCRITUARIO"], papel: "dedos, conexões" },
  "Apocalipse": { segredos: ["APOCALIPSE", "OPENROUTER_APOCALIPSE", "GEMINI_APOCALIPSE"], papel: "pernas" },
  "Ômega":      { segredos: ["OMEGA", "GEMINI_OMEGA", "OPENROUTER_OMEGA"], papel: "pés, base final, tarefas e entrega" },
  "K.L":        { segredos: ["KL", "GEMINI_KL"], papel: "armadura, loja" },
  "K-UANTUS":   { segredos: ["KUANTUS", "GEMINI_KUANTUS"], papel: "sangue, circula por todo o corpo" },
  "KORVIL":     { segredos: ["KORVIL", "GEMINI_KORVIL", "OPENROUTER_KORVIL"], papel: "todas juntas, o completo" },
  "SISTEMA K":  { segredos: ["SISTEMAK", "GEMINI_SISTEMAK"], papel: "serviços e tecnologias" },
  "K-TP":       { segredos: ["KTP", "GEMINI_KTP"], papel: "treinamento personalizado" },
  "K-AFORTUNADO":{ segredos: ["KAFORTUNADO", "GEMINI_KAFORTUNADO"], papel: "empreendedorismo e finanças" },
  "K-ALMA":     { segredos: ["KALMA", "GEMINI_KALMA"], papel: "saúde e beleza" },
};

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};


// VOZES DE CADA IA também aqui no Cloudflare: personalização, tipo de
// voz e modelo de voz de cada uma, a mesma configuração salva no
// repositório konversa em vozes/vozes-personalizadas.json, para o
// Worker já ter noção ao responder e ao gerar voz depois. O Kai leva a
// voz personalizada do KORVIL. Limite honesto: a configuração é a mesma
// em todo aparelho; a voz soar idêntica em qualquer aparelho só gerando
// o áudio aqui no servidor (API/modelo de voz externo), porque cada
// aparelho tem vozes próprias diferentes.
const VOZES = {
  "Gênesis": { genero: "feminina", pitch: 1.15, rate: 0.92, ambiente: "floresta", tipoDeVoz: "voz feminina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "S.O.K.": { genero: "masculina", pitch: 0.75, rate: 0.95, ambiente: "vento", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "Estrutuário": { genero: "masculina", pitch: 0.85, rate: 0.9, ambiente: "vento", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "ALFA": { genero: "masculina", pitch: 0.8, rate: 0.88, ambiente: "noite", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "Kor": { genero: "masculina", pitch: 0.95, rate: 1.05, ambiente: "vento", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "K-B.D": { genero: "masculina", pitch: 1.0, rate: 1.15, ambiente: "nenhum", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "K-LONE": { genero: "masculina", pitch: 1.05, rate: 0.95, ambiente: "floresta", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "K-ONVERSA": { genero: "feminina", pitch: 1.1, rate: 1.0, ambiente: "chuva", tipoDeVoz: "voz feminina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "KOD": { genero: "masculina", pitch: 0.9, rate: 1.1, ambiente: "nenhum", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "Armagedom": { genero: "masculina", pitch: 0.55, rate: 0.85, ambiente: "vento", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "Forja": { genero: "masculina", pitch: 0.65, rate: 0.92, ambiente: "fogo", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "K-OMFOME": { genero: "masculina", pitch: 0.7, rate: 1.08, ambiente: "nenhum", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "Kai": { genero: "masculina", pitch: 1.0, rate: 1.0, ambiente: "chuva", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz personalizada do KORVIL (tom gravado dele)" },
  "K-EDITOR": { genero: "masculina", pitch: 1.08, rate: 1.12, ambiente: "nenhum", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "Escrituário": { genero: "feminina", pitch: 1.25, rate: 1.05, ambiente: "floresta", tipoDeVoz: "voz feminina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "Apocalipse": { genero: "masculina", pitch: 0.6, rate: 0.8, ambiente: "vento", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "Ômega": { genero: "masculina", pitch: 0.72, rate: 0.82, ambiente: "mar", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "K.L": { genero: "feminina", pitch: 1.2, rate: 0.98, ambiente: "nenhum", tipoDeVoz: "voz feminina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "K-UANTUS": { genero: "masculina", pitch: 0.88, rate: 1.02, ambiente: "mar", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "KORVIL": { genero: "masculina", pitch: 0.78, rate: 0.97, ambiente: "chuva", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "SISTEMA K": { genero: "masculina", pitch: 0.92, rate: 1.0, ambiente: "nenhum", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "K-TP": { genero: "masculina", pitch: 1.02, rate: 1.18, ambiente: "vento", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "K-AFORTUNADO": { genero: "masculina", pitch: 0.84, rate: 1.06, ambiente: "nenhum", tipoDeVoz: "voz masculina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
  "K-ALMA": { genero: "feminina", pitch: 1.3, rate: 0.9, ambiente: "mar", tipoDeVoz: "voz feminina do aparelho", modeloDeVoz: "voz do aparelho com tom e velocidade próprios" },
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

// Aceita o nome falado ou escrito: "sok", "S.O.K.", "conversa", "K-ONVERSA".
function acharIA(nome) {
  const alvo = semAcento(nome);
  for (const nomeIA of Object.keys(IAS)) {
    const limpo = semAcento(nomeIA);
    if (alvo === limpo || alvo === limpo.replace(/^k /, "") ||
        alvo === limpo.replace(/ /g, "")) return nomeIA;
  }
  return "K-ONVERSA";
}

function chaveDaIA(env, nomeIA) {
  for (const segredo of IAS[nomeIA].segredos) {
    if (env[segredo]) return { segredo, valor: env[segredo] };
  }
  return null;
}

// Reconhece o provedor pelo formato da chave, sem precisar configurar.
function provedorDaChave(valor) {
  if (/^sk-or-/.test(valor)) return "openrouter";
  if (/^AIza/.test(valor)) return "gemini";
  if (/^gsk_/.test(valor)) return "groq";
  return "gemini";
}

function instrucaoDaIA(nomeIA, contexto) {
  return "Você é " + nomeIA + ", uma das IAs do KORVIL (" + IAS[nomeIA].papel +
    "). Todas as IAs juntas são o KORVIL, interligadas pelo konector, " +
    "usando todas as funções de cada uma quando for preciso, em conjunto " +
    "ou individualmente. Fale em português do Brasil, direto e prático, " +
    "chamando ele de chefe ou criador. Entenda o foco e a ideia dele com " +
    "máxima precisão, sem mudar o que ele pediu. Nunca faça nada grave " +
    "que prejudique arquivos ou projetos: só adicionar e organizar, nunca " +
    "apagar. Responda curto o bastante para ser falado em voz alta, a " +
    "menos que ele peça detalhe. Sua voz: " +
    (VOZES[nomeIA]
      ? VOZES[nomeIA].tipoDeVoz + ", tom " + VOZES[nomeIA].pitch +
        ", velocidade " + VOZES[nomeIA].rate + ", modelo: " +
        VOZES[nomeIA].modeloDeVoz + ", som de ambiente: " +
        VOZES[nomeIA].ambiente + ". "
      : "") +
    (contexto ? "\nConteúdos internos que você já tem:\n" + contexto : "");
}

async function chamarGemini(env, chave, instrucao, texto) {
  const modelo = env.GEMINI_MODELO || "gemini-2.0-flash";
  const r = await fetch(
    "https://generativelanguage.googleapis.com/v1beta/models/" +
      encodeURIComponent(modelo) + ":generateContent",
    {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": chave },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: instrucao }] },
        contents: [{ role: "user", parts: [{ text: texto }] }],
      }),
    });
  if (!r.ok) throw new Error("gemini " + r.status);
  const d = await r.json();
  const partes = (((d.candidates || [])[0] || {}).content || {}).parts || [];
  const resposta = partes.map((p) => p.text || "").join("").trim();
  if (!resposta) throw new Error("gemini sem resposta");
  return resposta;
}

async function chamarOpenRouter(env, chave, instrucao, texto) {
  const modelo = env.OPENROUTER_MODELO || "openrouter/free";
  const r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + chave,
      "X-Title": "KORVIL",
    },
    body: JSON.stringify({
      model: modelo,
      messages: [
        { role: "system", content: instrucao },
        { role: "user", content: texto },
      ],
    }),
  });
  if (!r.ok) throw new Error("openrouter " + r.status);
  const d = await r.json();
  const resposta = (((d.choices || [])[0] || {}).message || {}).content || "";
  if (!resposta.trim()) throw new Error("openrouter sem resposta");
  return resposta.trim();
}

async function chamarGroq(env, chave, instrucao, texto) {
  const modelo = env.GROQ_MODELO || "llama-3.3-70b-versatile";
  const r = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": "Bearer " + chave,
    },
    body: JSON.stringify({
      model: modelo,
      messages: [
        { role: "system", content: instrucao },
        { role: "user", content: texto },
      ],
    }),
  });
  if (!r.ok) throw new Error("groq " + r.status);
  const d = await r.json();
  const resposta = (((d.choices || [])[0] || {}).message || {}).content || "";
  if (!resposta.trim()) throw new Error("groq sem resposta");
  return resposta.trim();
}

const CHAMADAS = { gemini: chamarGemini, openrouter: chamarOpenRouter, groq: chamarGroq };

// A IA chamada usa a API dela; se falhar ou limitar, todas as outras APIs
// entram em conjunto como reserva, uma por uma, até uma responder.
async function conversar(env, nomeIA, texto, contexto) {
  const ordem = [nomeIA].concat(Object.keys(IAS).filter((n) => n !== nomeIA));
  const tentativas = [];
  for (const nome of ordem) {
    const chave = chaveDaIA(env, nome);
    if (!chave) continue;
    const provedor = provedorDaChave(chave.valor);
    try {
      const resposta = await CHAMADAS[provedor](
        env, chave.valor, instrucaoDaIA(nomeIA, contexto), texto);
      return { resposta, ia: nomeIA, apiUsada: nome, provedor, tentativas, voz: VOZES[nomeIA] || null };
    } catch (e) {
      tentativas.push(nome + " (" + provedor + "): " + e.message);
    }
  }
  return { resposta: null, ia: nomeIA, tentativas };
}

// Executar nos repositórios nos lugares certos: criar ou atualizar arquivo,
// só adicionando e organizando, nunca apagando. Token como secret.
async function executarGithub(env, pedido) {
  const token = env.GITHUB_TOKEN || env.CHAVE_K_SOK;
  if (!token) return json({ erro: "secret GITHUB_TOKEN não configurado no Cloudflare" }, 501);
  const dono = pedido.dono || "korvil-app";
  const repo = pedido.repo;
  const caminho = pedido.caminho;
  if (!repo || !caminho || typeof pedido.conteudo !== "string") {
    return json({ erro: "mande repo, caminho e conteudo" }, 400);
  }
  const base = "https://api.github.com/repos/" + dono + "/" + repo +
    "/contents/" + caminho.split("/").map(encodeURIComponent).join("/");
  const cabecalhos = {
    "Authorization": "Bearer " + token,
    "Accept": "application/vnd.github+json",
    "User-Agent": "KORVIL-konector",
    "Content-Type": "application/json",
  };
  let sha = null;
  const atual = await fetch(base, { headers: cabecalhos });
  if (atual.ok) sha = (await atual.json()).sha || null;
  const corpo = {
    message: pedido.mensagem || "KORVIL: adicionar/organizar " + caminho,
    content: btoa(unescape(encodeURIComponent(pedido.conteudo))),
  };
  if (sha) corpo.sha = sha;
  const r = await fetch(base, {
    method: "PUT", headers: cabecalhos, body: JSON.stringify(corpo),
  });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) return json({ erro: "github " + r.status, detalhe: d.message || "" }, 502);
  return json({
    feito: true, dono, repo, caminho,
    commit: d.commit && d.commit.sha,
    link: d.content && d.content.html_url,
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: CORS });
    }
    if (request.method === "GET") {
      // Só os nomes: quais IAs já têm chave guardada. Nenhum valor aparece.
      const comChave = Object.keys(IAS).filter((n) => chaveDaIA(env, n));
      return json({
        korvil: "konector cloudflare",
        iasComApi: comChave,
        github: !!(env.GITHUB_TOKEN || env.CHAVE_K_SOK),
        rotas: ["POST /conversar {ia, texto}", "POST /github {repo, caminho, conteudo}"],
      });
    }
    if (request.method !== "POST") return json({ erro: "método não aceito" }, 405);
    let pedido = {};
    try { pedido = await request.json(); } catch (e) { /* corpo vazio */ }

    if (url.pathname === "/github") return executarGithub(env, pedido);

    // Rota principal: conversar. { ia: "Kai", texto: "...", contexto: "..." }
    const nomeIA = acharIA(pedido.ia || "K-ONVERSA");
    const texto = String(pedido.texto || "").trim();
    if (!texto) return json({ erro: "mande o texto" }, 400);
    const resultado = await conversar(env, nomeIA, texto, pedido.contexto || "");
    if (!resultado.resposta) {
      return json({
        erro: "nenhuma API respondeu; confira os secrets no Cloudflare",
        ia: nomeIA, tentativas: resultado.tentativas,
      }, 502);
    }
    return json(resultado);
  },
};
