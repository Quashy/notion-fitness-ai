'use strict';
const {plan}=require('./sets.cjs');

function range(date, kind) {
  if (!['周报','月报'].includes(kind)) throw Error('周期需要周报或月报');
  const start=new Date(date);
  if (Number.isNaN(+start) || start.toISOString().slice(0,10)!==date) throw Error('日期无效');
  if (kind==='周报') start.setUTCDate(start.getUTCDate()-(start.getUTCDay()+6)%7);
  else start.setUTCDate(1);
  const end=new Date(start);
  if(kind==='周报') end.setUTCDate(end.getUTCDate()+6);
  else end.setUTCMonth(end.getUTCMonth()+1,0);
  return [start,end].map(d=>d.toISOString().slice(0,10));
}

function report(sessions, date, kind) {
  const [from,to]=range(date,kind);
  const rows=plan(sessions.filter(x=>x.date>=from && x.date<=to)).create;
  const active=rows.filter(x=>x.session.正式组>0);
  const parts={};
  for(const {actions} of active) for(const {props:p} of actions)
    parts[p.部位]=(parts[p.部位]||0)+p.正式组;
  const durations=active.map(x=>x.session.分钟);
  return {kind,from,to,days:new Set(active.map(x=>x.session.日期)).size,
    sessions:active.length, minutes:durations.includes(null)?null:durations.reduce((a,b)=>a+b,0),
    cardioOnly:rows.length-active.length, parts};
}

function compare(a,b) {
  if (a.props.动作!==b.props.动作) throw Error('动作不一致');
  const old=a.sets, now=b.sets;
  const first=old[0];
  const n=Math.min(old.length,now.length);
  let common=0;
  while (common<n && [old[common],now[common]].every(x=>
    x.weight===first.weight && x.unit===first.unit)) common++;
  const sum=sets=>sets.slice(0,common).reduce((x,s)=>x+s.reps,0);
  return {common,previous:common?sum(old):null,current:common?sum(now):null,
    all:[a.props.总次数,b.props.总次数]};
}
module.exports={range,report,compare};
if(require.main===module){
  const [file,date,kind]=process.argv.slice(2);
  const data=JSON.parse(require('node:fs').readFileSync(file,'utf8').replace(/^\uFEFF/,''));
  console.log(JSON.stringify(report(data,date,kind),null,2));
}
