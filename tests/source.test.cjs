const {test}=require('node:test');
const assert=require('node:assert/strict');
const {convert}=require('../skills/fitness-coach/scripts/xunji.cjs');
const {plan}=require('../skills/fitness-coach/scripts/sets.cjs');
function input() {
  const t={localid:'003',start:1741766400,end:1741769100,
    note:'sensitive',heartRate:[55],movements:[{name:'划船',sets:[
      {done:true,weight:30,unit:'kg',reps:10,heartRate:{avg:90},rpe:8},
      {done:false,weight:30,unit:'kg',reps:0}]}]};
  return {date:'2025-03-12',res:{trains:[t]}};
}
test('训记响应白名单与跨轮去重',()=>{
  const s=convert(input());
  assert.equal(s[0].minutes,45);
  assert.equal(s[0].id,'xunji-003');
  assert.doesNotMatch(JSON.stringify(s),/sensitive|heartRate/);
  const rows=plan(s).create;
  assert.equal(rows[0].actions[0].props.总次数,10);
  assert.equal(plan(convert(input()),rows).unchanged.length,1);
});
test('未结束训练及错日数据不落库',()=>{
  for(const diff of [{end:0},{datestr:'2025-03-15'},{localid:1e20}]){
    const data=input();
    Object.assign(data.res.trains[0],diff);
    assert.throws(()=>convert(data));
  }
});
test('单日无训练可正常处理',()=>assert.deepEqual(convert({date:'2025-03-12',res:{trains:[]}}),[]));
