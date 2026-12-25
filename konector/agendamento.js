// K-ONECTOR agendamento — tarefas de 3 em 3 minutos alinhadas no
// relogio (:00 :03 :06 ... :57) e evolucao total sempre na hora
// inteira (1h, 2h, 3h...), nunca 3:10 nem 8:09.
// Online manda direto para os repositorios delas de 3 em 3 minutos,
// para nao perder tempo; offline executa internamente/localmente e a
// fila sai na hora quando qualquer sinal de internet voltar.
// Na hora inteira, evolucao total + aviso/mensagem do Kai para o dono.
"use strict";
const TRES_MIN=3*60*1000, UMA_HORA=60*60*1000;
const MENSAGEM_HORA_KAI="Criador, evolucao concluida. Quer ver o que foi feito?";
function proximaTarefa(agora){ const t=agora instanceof Date?agora:new Date(agora||Date.now());
  const base=new Date(t); base.setSeconds(0,0);
  base.setMinutes(Math.floor(base.getMinutes()/3)*3);
  return new Date(base.getTime()+TRES_MIN); }
function proximaHoraInteira(agora){ const t=agora instanceof Date?agora:new Date(agora||Date.now());
  const base=new Date(t); base.setMinutes(0,0,0);
  return new Date(base.getTime()+UMA_HORA); }
function ehHoraInteira(agora){ const t=agora instanceof Date?agora:new Date(agora||Date.now());
  return t.getMinutes()===0&&t.getSeconds()<60; }
function ligarAgendamento({tarefa,evolucaoTotal,avisoKai,online}){
  const timers=[];
  const armar=(quando,fn,proximo)=>{ const espera=Math.max(0,quando-Date.now());
    timers.push(setTimeout(()=>{ try{ fn({online:online?!!online():true,
      quando:new Date()}); }finally{ armar(proximo(),fn,proximo); } },espera)); };
  if(tarefa) armar(proximaTarefa(),tarefa,proximaTarefa);
  if(evolucaoTotal||avisoKai) armar(proximaHoraInteira(),(info)=>{
    if(evolucaoTotal) evolucaoTotal(info);
    if(avisoKai) avisoKai(Object.assign({},info,
      {mensagem:MENSAGEM_HORA_KAI})); },proximaHoraInteira);
  return {parar(){ timers.forEach(clearTimeout); }}; }
if(typeof module!=="undefined") module.exports=
  {TRES_MIN,UMA_HORA,MENSAGEM_HORA_KAI,proximaTarefa,proximaHoraInteira,ehHoraInteira,ligarAgendamento};
