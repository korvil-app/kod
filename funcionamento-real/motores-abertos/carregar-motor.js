// K-ONECTOR:motor:k-od — carrega o motor aberto da dona sob demanda (pesos no aparelho)
export const MOTOR={"ia": "K-O.D", "key": "k-od", "motor": "Tree-sitter", "licenca": "MIT", "fonte": "tree-sitter/tree-sitter", "uso": "linguagens/programacao: parser de todas as linguagens", "repo_dona": "kod", "regra": "arquivo do motor SO na dona; outras IAs so comando/link K-ONECTOR, sem duplicar arquivo inteiro", "pesos": "pesos grandes baixam uma vez no aparelho dele, nao pesam no repo"};
export async function carregarMotor(){return MOTOR}
