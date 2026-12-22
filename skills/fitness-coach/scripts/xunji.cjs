'use strict';

// The caller supplies a completed day's read-only response. Do not log the response.
function convert({date, res, parts={}}) {
  if (!Array.isArray(res?.trains)) throw Error('请提供完整的单日读取结果');
  return res.trains.map(t=>{
    if (!t.end || !t.start || !Array.isArray(t.movements)) throw Error('未结束或不完整的训练，请复核后再导入');
    if (!(typeof t.localid==='string' && t.localid.trim()) && !Number.isSafeInteger(t.localid))
      throw Error('缺少无损来源 ID');
    function instant(x) {
      if (/^\d{10}$/.test(x)) return Number(x)*1000;
      if (/^\d{13}$/.test(x)) return Number(x);
      return typeof x==='string' && /(?:Z|[+-]\d\d:\d\d)$/.test(x) ? Date.parse(x) : NaN;
    }
    const duration=instant(t.end)-instant(t.start);
    if (Number.isFinite(duration) && duration<=0) throw Error('起止时间异常');
    if (t.datestr && t.datestr!==date) throw Error('训练归属日不一致');
    return {id:'xunji-'+String(t.localid),date,title:t.title?.trim()||'训练',
      minutes:Number.isFinite(duration)?Math.round(duration/6000)/10:null,
      parts,movements:t.movements.map(m=>({
        name:m.name,cardio:m.cardio,difficulty:m.difficulty,
        sets:m.sets?.map(clean)
      }))};
  });
}

function clean(s) {
  const {done,setType,weight,unit,reps,rpe}=s;
  const obj={done,setType,weight,unit,reps,rpe};
  if (s.items) obj.items=s.items.map(i=>({name:i.name,set:clean(i.set)}));
  if (s.metrics) obj.metrics=true;
  if (s.dropSets?.length) obj.dropSets=[true];
  return obj;
}
module.exports={convert};
if(require.main===module) {
  const file=process.argv[2]||0;
  const day=JSON.parse(require('node:fs').readFileSync(file,'utf8').replace(/^\uFEFF/,''));
  const rows=convert(day);
  console.log(JSON.stringify(require('./sets.cjs').plan(rows),null,2));
}
