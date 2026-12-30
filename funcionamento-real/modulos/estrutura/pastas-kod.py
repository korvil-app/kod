#!/usr/bin/env python3
"""K-O.D estrutura pastas-kod: versao Python da funcao, PC/servidor."""
import json,datetime
def executar(entrada=""):
 return {"ok":True,"dona":"K-O.D","categoria":"estrutura","funcao":"pastas-kod","resultado":"pastas-kod: "+str(entrada),"quando":datetime.datetime.now().isoformat()}
if __name__=="__main__": print(json.dumps(executar("teste"),ensure_ascii=False))
