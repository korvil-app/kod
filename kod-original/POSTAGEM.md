# Postagem da camada K-O.D

Arquivos binarios vao como texto base64 com sufixo `.b64` (a postagem no GitHub e UTF-8); decodificar volta os bytes exatos, conferidos pelo SHA-256 do MANIFESTO.json. O arquivo `connect` aqui dentro vai embrulhado com o cabecalho `KORVIL-B64:` e o FLUXO extrai direto.
