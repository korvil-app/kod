// K-O.D/K-ONECTOR V138: voz da K-ONVERSA codificada e espalhada.
// GENESIS prompt -> K-O.D codifica -> K-B.D logicas -> K-TP treina
// o cerebro do ALFA -> K-ONECTOR liga todas com todas -> volta ao
// GENESIS. Combinacoes: 26 x 26 x repositorios x arquivos x
// funcionamentos, infinitas, leve e compactado, sem duplicar.
const {detectar}=require('../../konversa/voz/comando-voz-todas.js');
function fluxoVoz(frase){
  const chamado=detectar(frase);
  if(!chamado) return null;
  return {chamado,executaNoRepo:chamado.repo,
    cascata:['K-ONVERSA ouviu','GENESIS prompt','K-O.D codifica',
      'K-B.D logica','K-TP treina ALFA','K-ONECTOR todas com todas',
      chamado.nome+' executa no repo '+chamado.repo,'volta ao GENESIS']};
}
if(typeof module!=='undefined') module.exports={fluxoVoz};
