// K-ONECTOR — conectores ligando/desligando tudo entre elas (parte do Chat Ao Vivo, sem API)
window.KORVIL_CHAT_PARTS=window.KORVIL_CHAT_PARTS||{};
window.KORVIL_CHAT_PARTS['K-ONECTOR']={nome:'K-ONECTOR',funcao:'conectores ligando/desligando tudo entre elas',
registro:{},ligados:{},
registrar(n){this.registro[n]=true;if(this.ligados[n]===undefined)this.ligados[n]=true},
ligar(n){this.ligados[n]=true},desligar(n){this.ligados[n]=false},
ativo(n){return this.ligados[n]!==false},
partes(){return window.KORVIL_CHAT_PARTS||{}}
};
