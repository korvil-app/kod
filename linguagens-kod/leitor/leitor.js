// LEITOR K-O.D — código que lê, reconhece e analisa. Não é câmera.
// Reconhece: arquivo nome.K-  |  chave K- conteúdo K-
(function (global) {
  function ler(texto) {
    var achados = [];
    var reArquivo = /([A-Za-z0-9_-]+)\.K-/g, m;
    while ((m = reArquivo.exec(texto))) achados.push({ tipo: "arquivo", nome: m[1], escrito: m[0], vira: m[1] + ". [logo K-O.D]" });
    var reChave = /(?<![\w.])K-([\s\S]*?)K-/g;
    while ((m = reChave.exec(texto))) {
      if (m[1].trim()) achados.push({ tipo: "chave", conteudo: m[1].trim(), ativa: true, brilho: "azul neon" });
    }
    return achados;
  }
  function mostrar(texto) {
    return texto
      .replace(/([A-Za-z0-9_-]+)\.K-/g, '$1.<span class="kod-logo" title="logo K-O.D">K-O.D</span>')
      .replace(/(?<![\w.])K-([\s\S]*?)K-/g, '<span class="kod-chave"><span class="kod-logo">K-O.D</span>$1<span class="kod-logo">K-O.D</span></span>');
  }
  global.KOD_LEITOR = { ler: ler, mostrar: mostrar };
  if (typeof module !== "undefined") module.exports = global.KOD_LEITOR;
})(typeof window !== "undefined" ? window : globalThis);
