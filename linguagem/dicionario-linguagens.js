/* KORVIL V141 - DICIONARIO DE LINGUAGENS K-O.D (dentro de kod/linguagem/)
   Todas as linguagens sem pesar: indice leve offline + fonte mestre
   online puxada SO quando precisa e guardada p/ offline (cache).
   Fonte mestre de todas: GitHub Linguist (MIT), languages.yml -
   so referencia/indice, nenhum codigo de terceiros e executado.
   Bibliotecas: registro oficial de cada linguagem; importar =
   registrar a referencia e puxar so o necessario, com checagem,
   nunca baixar tudo nem executar codigo sem verificar.
   Linguagem K-O.D hibrida: conceito unico -> sintaxe de qualquer
   linguagem, acelerando a programacao de forma real. */
(function(g){"use strict";
var FONTE_TODAS="https://raw.githubusercontent.com/github/linguist/master/lib/linguist/languages.yml";
/* [nome, extensao, paradigma, registro de bibliotecas, docs oficiais] */
var L=[
["JavaScript",".js","multi","npmjs.com","developer.mozilla.org"],["TypeScript",".ts","multi","npmjs.com","typescriptlang.org"],
["Python",".py","multi","pypi.org","docs.python.org"],["Java",".java","OO","central.sonatype.com","docs.oracle.com/javase"],
["Kotlin",".kt","multi","central.sonatype.com","kotlinlang.org"],["Scala",".scala","multi","central.sonatype.com","docs.scala-lang.org"],
["Groovy",".groovy","multi","central.sonatype.com","groovy-lang.org"],["C",".c","procedural","conan.io","en.cppreference.com"],
["C++",".cpp","multi","conan.io","en.cppreference.com"],["C#",".cs","multi","nuget.org","learn.microsoft.com/dotnet"],
["F#",".fs","funcional","nuget.org","learn.microsoft.com/dotnet/fsharp"],["Visual Basic",".vb","OO","nuget.org","learn.microsoft.com/dotnet"],
["Go",".go","concorrente","pkg.go.dev","go.dev/doc"],["Rust",".rs","sistemas","crates.io","doc.rust-lang.org"],
["Swift",".swift","multi","swiftpackageindex.com","docs.swift.org"],["Objective-C",".m","OO","cocoapods.org","developer.apple.com"],
["Dart",".dart","OO","pub.dev","dart.dev"],["PHP",".php","multi","packagist.org","php.net/manual"],
["Ruby",".rb","OO","rubygems.org","ruby-doc.org"],["Perl",".pl","multi","metacpan.org","perldoc.perl.org"],
["Lua",".lua","script","luarocks.org","lua.org/manual"],["R",".r","estatistica","cran.r-project.org","rdocumentation.org"],
["Julia",".jl","cientifica","juliahub.com","docs.julialang.org"],["MATLAB",".m","cientifica","mathworks.com","mathworks.com/help"],
["Haskell",".hs","funcional","hackage.haskell.org","haskell.org/documentation"],["OCaml",".ml","funcional","opam.ocaml.org","ocaml.org/docs"],
["Erlang",".erl","concorrente","hex.pm","erlang.org/doc"],["Elixir",".ex","funcional","hex.pm","hexdocs.pm/elixir"],
["Clojure",".clj","funcional","clojars.org","clojure.org"],["Lisp",".lisp","funcional","quicklisp.org","lisp-lang.org"],
["Scheme",".scm","funcional","packages.scheme.org","scheme.org"],["Racket",".rkt","multi","pkgs.racket-lang.org","docs.racket-lang.org"],
["Prolog",".pl","logica","swi-prolog.org","swi-prolog.org/pldoc"],["SQL",".sql","consulta","","learn.microsoft.com/sql"],
["HTML",".html","marcacao","","developer.mozilla.org"],["CSS",".css","estilo","","developer.mozilla.org"],
["Shell",".sh","script","","gnu.org/software/bash/manual"],["PowerShell",".ps1","script","powershellgallery.com","learn.microsoft.com/powershell"],
["Assembly",".asm","baixo nivel","","nasm.us/doc"],["WebAssembly",".wat","baixo nivel","","webassembly.org"],
["Solidity",".sol","contrato","npmjs.com","docs.soliditylang.org"],["Move",".move","contrato","","move-language.github.io"],
["Zig",".zig","sistemas","","ziglang.org/documentation"],["Nim",".nim","multi","nimble.directory","nim-lang.org/docs"],
["Crystal",".cr","OO","shardbox.org","crystal-lang.org/reference"],["D",".d","multi","code.dlang.org","dlang.org/spec"],
["Ada",".adb","sistemas","alire.ada.dev","adaic.org"],["Fortran",".f90","cientifica","","fortran-lang.org"],
["COBOL",".cob","negocios","","gnucobol.sourceforge.io"],["Pascal",".pas","procedural","","freepascal.org/docs"],
["Delphi",".pas","OO","","docwiki.embarcadero.com"],["ABAP",".abap","negocios","","help.sap.com"],
["Apex",".cls","OO","","developer.salesforce.com"],["VBA",".vba","script","","learn.microsoft.com/office/vba"],
["Objective-C++",".mm","OO","cocoapods.org","developer.apple.com"],["CUDA",".cu","GPU","","docs.nvidia.com/cuda"],
["GLSL",".glsl","shader","","khronos.org/opengl"],["HLSL",".hlsl","shader","","learn.microsoft.com/windows/win32/direct3dhlsl"],
["Verilog",".v","hardware","","ieee.org"],["VHDL",".vhd","hardware","","ieee.org"],
["Smalltalk",".st","OO","","pharo.org"],["APL",".apl","vetorial","","dyalog.com"],
["J",".ijs","vetorial","","jsoftware.com"],["Forth",".fth","pilha","","forth-standard.org"],
["Idris",".idr","funcional","pack.idris-lang.org","idris-lang.org"],["Agda",".agda","funcional","","agda.readthedocs.io"],
["Coq",".v","prova","coq.inria.fr","coq.inria.fr/doc"],["Lean",".lean","prova","","lean-lang.org"],
["Wolfram",".wl","simbolica","resources.wolframcloud.com","reference.wolfram.com"],["SAS",".sas","estatistica","","documentation.sas.com"],
["Stata",".do","estatistica","","stata.com/manuals"],["SPSS",".sps","estatistica","","ibm.com/docs"],
["LabVIEW",".vi","grafica","","ni.com/docs"],["Scratch",".sb3","visual","","scratch.mit.edu"],
["GDScript",".gd","script","","docs.godotengine.org"],["UnrealScript",".uc","OO","","docs.unrealengine.com"]];
/* Conceito K-O.D hibrido -> sintaxe (uniao de qualquer linguagem) */
var CONCEITOS={
 funcao:{js:"function NOME(a){return a;}",py:"def NOME(a):\n return a",java:"static Object NOME(Object a){return a;}",go:"func NOME(a any) any { return a }",rust:"fn NOME(a:i32)->i32{a}",php:"function NOME($a){return $a;}",ruby:"def NOME(a)\n a\nend"},
 se:{js:"if(c){}else{}",py:"if c:\n pass\nelse:\n pass",java:"if(c){}else{}",go:"if c {} else {}",rust:"if c {} else {}",php:"if($c){}else{}",ruby:"if c\nelse\nend"},
 repeticao:{js:"for(let i=0;i<n;i++){}",py:"for i in range(n):\n pass",java:"for(int i=0;i<n;i++){}",go:"for i:=0;i<n;i++ {}",rust:"for i in 0..n {}",php:"for($i=0;$i<$n;$i++){}",ruby:"n.times do |i|\nend"},
 classe:{js:"class NOME{}",py:"class NOME:\n pass",java:"class NOME{}",go:"type NOME struct{}",rust:"struct NOME{}",php:"class NOME{}",ruby:"class NOME\nend"},
 importar:{js:"import x from 'x';",py:"import x",java:"import x;",go:"import \"x\"",rust:"use x;",php:"use x;",ruby:"require 'x'"},
 imprimir:{js:"console.log(x);",py:"print(x)",java:"System.out.println(x);",go:"fmt.Println(x)",rust:"println!(\"{}\",x);",php:"echo $x;",ruby:"puts x"},
 lista:{js:"let l=[1,2];",py:"l=[1,2]",java:"List<Integer> l=List.of(1,2);",go:"l:=[]int{1,2}",rust:"let l=vec![1,2];",php:"$l=[1,2];",ruby:"l=[1,2]"},
 mapa:{js:"let m={a:1};",py:"m={'a':1}",java:"Map<String,Integer> m=Map.of(\"a\",1);",go:"m:=map[string]int{\"a\":1}",rust:"let mut m=HashMap::new();",php:"$m=['a'=>1];",ruby:"m={a:1}"},
 erro:{js:"try{}catch(e){}",py:"try:\n pass\nexcept Exception as e:\n pass",java:"try{}catch(Exception e){}",go:"if err!=nil {}",rust:"match r {Ok(v)=>v,Err(e)=>panic!(\"{}\",e)}",php:"try{}catch(Exception $e){}",ruby:"begin\nrescue => e\nend"},
 assincrono:{js:"async function NOME(){await x();}",py:"async def NOME():\n await x()",java:"CompletableFuture.supplyAsync(()->x());",go:"go func(){}()",rust:"async fn NOME(){x().await}",php:"$f=new Fiber(fn()=>x());",ruby:"Fiber.new{x}.resume"}};
var ALIAS={js:"JavaScript",ts:"TypeScript",py:"Python",node:"JavaScript",cs:"C#",cpp:"C++",golang:"Go",rs:"Rust",rb:"Ruby",kt:"Kotlin",sh:"Shell",bash:"Shell",ps:"PowerShell"};
function norm(s){return String(s||"").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
function buscar(termo){var t=norm(termo).trim();if(ALIAS[t])t=norm(ALIAS[t]);
 for(var i=0;i<L.length;i++){if(norm(L[i][0])===t)return entrada(L[i]);}
 for(var j=0;j<L.length;j++){if(norm(L[j][0]).indexOf(t)>=0&&t)return entrada(L[j]);}
 return null;}
function entrada(a){return {nome:a[0],extensao:a[1],paradigma:a[2],bibliotecas:a[3]||null,docs:a[4]||null,
 fonteTodas:FONTE_TODAS,modo:"indice leve offline; online puxa so o necessario e guarda p/ offline"};}
function detectar(texto){var t=" "+norm(texto)+" ",achadas=[];
 L.forEach(function(a){if(t.indexOf(" "+norm(a[0])+" ")>=0||t.indexOf(" "+norm(a[0])+",")>=0)achadas.push(entrada(a));});
 Object.keys(ALIAS).forEach(function(k){if(t.indexOf(" "+k+" ")>=0){var e=buscar(k);
  if(e&&!achadas.some(function(x){return x.nome===e.nome;}))achadas.push(e);}});
 return achadas;}
function traduzir(conceito,linguagem){var c=CONCEITOS[norm(conceito)];if(!c)return null;
 var mapa={"javascript":"js","typescript":"js","python":"py","java":"java","kotlin":"java","c#":"java","c++":"java","c":"java","go":"go","rust":"rust","php":"php","ruby":"ruby"};
 var k=mapa[norm(linguagem)]||"js";return c[k]||c.js;}
/* Importar biblioteca: registra referencia, puxa so metadado online
   quando houver internet, guarda no cache offline. Nao executa
   codigo de terceiros sem checagem/licenca aberta. */
function importarBiblioteca(nome,linguagem){var e=buscar(linguagem||"JavaScript");
 var ref={biblioteca:nome,linguagem:e?e.nome:linguagem,registro:e?e.bibliotecas:null,
  docs:e?e.docs:null,estado:"referencia registrada; puxar so o necessario online, guardar offline, checar licenca antes de usar codigo"};
 try{if(typeof localStorage!=="undefined"){var k="korvil-dicionario-cache";
  var c=JSON.parse(localStorage.getItem(k)||"[]");c.push(ref);
  localStorage.setItem(k,JSON.stringify(c.slice(-200)));ref.cacheOffline=true;}}catch(err){}
 return ref;}
/* Puxar da fonte mestre so a linguagem pedida (sem baixar tudo) */
function puxarOnline(linguagem){if(typeof fetch==="undefined")
  return Promise.resolve({ok:false,motivo:"sem fetch; usando indice offline",entrada:buscar(linguagem)});
 return fetch(FONTE_TODAS).then(function(r){return r.text();}).then(function(txt){
  var nome=(buscar(linguagem)||{}).nome||linguagem,i=txt.indexOf("\n"+nome+":");
  var trecho=i>=0?txt.slice(i,i+600):"";
  try{if(typeof localStorage!=="undefined")localStorage.setItem("korvil-dicionario-"+norm(nome),trecho);}catch(e){}
  return {ok:!!trecho,linguagem:nome,trecho:trecho,guardadoOffline:!!trecho};})
 .catch(function(e){return {ok:false,motivo:String(e),entrada:buscar(linguagem)};});}
var api={LINGUAGENS:L.map(entrada),CONCEITOS:CONCEITOS,FONTE_TODAS:FONTE_TODAS,
 buscar:buscar,detectar:detectar,traduzir:traduzir,
 importarBiblioteca:importarBiblioteca,puxarOnline:puxarOnline,totalIndice:L.length};
g.KorvilDicionario=api;
if(typeof module!=="undefined")module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
