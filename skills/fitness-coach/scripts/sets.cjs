'use strict';

const {completed} = require('./effort.cjs');
const parts = ['胸', '背', '肩', '腿', '其他'];

function validateSession(s) {
  if (typeof s.id !== 'string' || !s.id.trim() || s.id !== s.id.trim()) throw Error('缺少有效来源 ID');
  if (!/^\d{4}-\d\d-\d\d$/.test(s.date) || !Number.isFinite(Date.parse(s.date)) ||
      new Date(s.date).toISOString().slice(0,10) !== s.date) throw Error('日期无效');
  if (!s.title?.trim() || !Array.isArray(s.movements)) throw Error('场次不完整');
  if (s.minutes != null && (!Number.isFinite(s.minutes) || s.minutes <= 0)) throw Error('分钟无效');
}

function extract(s) {
  validateSession(s);
  const grouped = new Map();
  for (const {name,set,rpe,round,difficulty} of completed(s.movements)) {
    if (set.metrics && !set.reps) continue;
    if (set.weight == null && !set.unit && !/引体|俯卧撑|自重/.test(name))
      throw Error('未标负重，请确认后显式填写自重或单位');
    if (set.dropSets?.length) throw Error('请逐组核对递减组，暂缓此场');
    if (!/^\d+$/.test(String(set.reps)) || !Number.isSafeInteger(+set.reps) || +set.reps < 1)
      throw Error('次数无效');
    const unit = set.unit || (set.weight == null ? '自重' : '');
    if (!['kg','lbs','自重','辅助','负重'].includes(unit)) throw Error('核对重量单位');
    const w = unit === '自重' ? null : Number(set.weight);
    if (unit === '自重' && set.weight != null && Number(set.weight) !== 0) throw Error('核对自重与负重');
    if (w !== null && (!/^\d+(?:\.\d+)?$/.test(String(set.weight)) || !Number.isFinite(w))) throw Error('重量无效');
    const sets = grouped.get(name) || [];
    sets.push({weight:w,unit,reps:+set.reps,round,rpe,difficulty:difficulty || null});
    grouped.set(name, sets);
  }
  const actions = [];
  for (const [name, sets] of grouped) {
    const part = s.parts?.[name] || '其他';
    if (!parts.includes(part)) throw Error('未识别部位');
    const kg = !/辅助|引体|自重/.test(name) && sets.every(x => x.unit === 'kg' && x.weight > 0);
    const summary = sets.map(x => (x.weight === null ? '自重' : x.weight+' '+x.unit)+' × '+x.reps+
      (x.rpe == null ? '' : ' @'+x.rpe)).join(' / ');
    const props = {'动作':name,'日期':s.date,'部位':part,'来源记录 ID':s.id,
      '正式组':sets.length,'总次数':sets.reduce((n,x)=>n+x.reps,0),
      '最佳单组':Math.max(...sets.map(x=>x.reps)),'逐组表现':summary,
      '最高重量 kg':kg ? Math.max(...sets.map(x=>x.weight)) : null,
      '容量 kg·次':kg ? +sets.reduce((n,x)=>n+x.weight*x.reps,0).toFixed(3) : null};
    actions.push({props,sets});
  }
  const cardio = s.movements.some(x=>x.cardio || x.sets?.some(a=>a.done && a.metrics && !a.reps));
  if (!actions.length && !cardio) return null;
  const session = {'训练':s.title,'日期':s.date,'分钟':s.minutes ?? null,'来源记录 ID':s.id,
    '正式组':actions.reduce((n,x)=>n+x.sets.length,0),
    '类型':actions.length ? (cardio?'混合':'力量') : '有氧',
    '逐组记录':actions.map(a=>a.props.动作+'　'+a.props.逐组表现).join('\n')};
  return {session,actions};
}

function index(rows,key) {
  const map=new Map();
  for (const row of rows) {
    const k=key(row);
    if (!k || map.has(k)) throw Error('来源缺失或重复，请复核');
    map.set(k,row);
  }
  return map;
}

// Produce a proposal only. No automatic deletes or silent overwrites.
function plan(sessions, existing=[]) {
  const input=index(sessions,s=>s.id);
  const old=index(existing,r=>r.session['来源记录 ID']);
  const result={create:[],check:[],unchanged:[],skipped:[]};
  for (const [id,s] of input) {
    const row=extract(s);
    const prior=old.get(id);
    if (!row) { result.skipped.push(id); continue; }
    if (!prior) {result.create.push(row); continue;}
    const fields=Object.keys(row.session).filter(k=>!(k==='分钟' && prior.session.手动校时) &&
      (prior.session[k]??null)!==row.session[k]);
    const before=index(prior.actions,a=>a.props.动作);
    for (const a of row.actions) {
      const b=before.get(a.props.动作);
      if (!b || Object.keys(a.props).some(k=>(a.props[k]??null)!==(b.props[k]??null)) ||
        !require('node:util').isDeepStrictEqual(a.sets,b.sets)) fields.push(a.props.动作);
      before.delete(a.props.动作);
    }
    if (fields.length || before.size) result.check.push({id,fields,missing:[...before.keys()]});
    else result.unchanged.push(id);
  }
  return result;
}

module.exports={extract,plan};
if (require.main === module) {
  const json=require('node:fs').readFileSync(process.argv[2]||0,'utf8').replace(/^\uFEFF/,'');
  const data=JSON.parse(json);
  console.log(JSON.stringify(Array.isArray(data)?plan(data):plan(data.sessions,data.existing),null,2));
}
