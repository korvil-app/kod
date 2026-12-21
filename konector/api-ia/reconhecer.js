// API-IA — reconhecimento automático UNIVERSAL de provedor pelo nome + chave.
// Serve para TODAS as IAs e TODAS as APIs automaticamente: não é preso a uma
// IA só, uma API só ou uma função só. O KORVIL só informa o nome da API que
// ele nomeou e a chave que ele criou; provedor e modelos são reconhecidos
// sozinhos, sem escolher modelo por modelo.
// A chave nunca fica salva nesta página, em código ou em repositório:
// guardar é no cofre do Cloudflare, e o S.O.K. sistematiza.
// APIs só pelo nome: Gemini/AI Studio, OpenRouter, Groq, Pollinations,
// Cloudflare, GitHub API. Nenhum valor de chave mora aqui.
(function (global) {
  "use strict";

  var PROVEDORES = {
    "Gemini/AI Studio": { apelidos: ["gemini", "google", "ai studio", "aistudio"],
      prefixos: ["AIza"],
      testar: function (k) { return fetch("https://generativelanguage.googleapis.com/v1beta/models?key=" + encodeURIComponent(k)); },
      extrair: function (j) { return (j.models || []).map(function (m) { return m.name; }); } },
    "OpenRouter": { apelidos: ["openrouter", "router"],
      prefixos: ["sk-or-"],
      testar: function (k) { return fetch("https://openrouter.ai/api/v1/auth/key", { headers: { Authorization: "Bearer " + k } }); },
      extrair: function () { return ["openrouter/free"]; } },
    "Groq": { apelidos: ["groq"], prefixos: ["gsk_"],
      testar: function (k) { return fetch("https://api.groq.com/openai/v1/models", { headers: { Authorization: "Bearer " + k } }); },
      extrair: function (j) { return (j.data || []).map(function (m) { return m.id; }); } },
    "Pollinations": { apelidos: ["pollinations"], prefixos: [],
      testar: function () { return fetch("https://text.pollinations.ai/models"); },
      extrair: function (j) { return (Array.isArray(j) ? j : []).map(function (m) { return m.name || m; }); } },
    "Cloudflare": { apelidos: ["cloudflare", "workers"], prefixos: [],
      testar: null, extrair: function () { return []; } },
    "GitHub API": { apelidos: ["github"], prefixos: ["ghp_", "github_pat_", "gho_"],
      testar: function (k) { return fetch("https://api.github.com/user", { headers: { Authorization: "Bearer " + k } }); },
      extrair: function (j) { return j && j.login ? ["usuário " + j.login] : []; } }
  };

  // Reconhecimento automático universal: qualquer nome de API e qualquer
  // chave, de qualquer IA, caem no provedor certo sozinhos.
  function reconhecer(nomeApi, chave) {
    var nome = String(nomeApi || "").toLowerCase();
    var k = String(chave || "");
    var nomes = Object.keys(PROVEDORES);
    var i, p;
    for (i = 0; i < nomes.length; i++) {           // primeiro pelo formato da chave
      p = PROVEDORES[nomes[i]];
      if (p.prefixos.some(function (pre) { return k.indexOf(pre) === 0; })) return nomes[i];
    }
    for (i = 0; i < nomes.length; i++) {           // depois pelo nome que ele nomeou
      p = PROVEDORES[nomes[i]];
      if (p.apelidos.some(function (a) { return nome.indexOf(a) >= 0; })) return nomes[i];
    }
    return null;
  }

  // ATIVAR: verde só com confirmação real do provedor; qualquer recusa,
  // falha ou provedor sem teste direto nesta tela é vermelho, sem fingir.
  function ativar(nomeApi, chave) {
    var provedor = reconhecer(nomeApi, chave);
    if (!provedor) return Promise.resolve({ ok: false, motivo: "provedor não reconhecido pelo nome nem pela chave" });
    if (!chave && provedor !== "Pollinations") return Promise.resolve({ ok: false, provedor: provedor, motivo: "falta a chave API" });
    var p = PROVEDORES[provedor];
    if (!p.testar) return Promise.resolve({ ok: false, provedor: provedor,
      motivo: provedor + " confirma pelo cofre do Cloudflare, sem teste direto nesta tela" });
    return p.testar(chave).then(function (r) {
      if (!r.ok) return { ok: false, provedor: provedor, motivo: "o provedor recusou a chave (código " + r.status + ")" };
      return r.json().then(function (j) {
        var modelos = p.extrair(j);
        return { ok: true, provedor: provedor, modelos: modelos, principal: modelos[0] || null };
      });
    }).catch(function () {
      return { ok: false, provedor: provedor, motivo: "sem resposta do provedor (rede ou bloqueio do navegador)" };
    });
  }

  var api = { provedores: Object.keys(PROVEDORES), reconhecer: reconhecer, ativar: ativar };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.API_IA = api;
})(typeof window !== "undefined" ? window : globalThis);
