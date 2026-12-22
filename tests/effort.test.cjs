const {test}=require('node:test');
const assert=require('node:assert/strict');
const {score,effort}=require('../skills/fitness-coach/scripts/effort.cjs');
test('缺失与 0 不推断，半分保留',()=>{
  for(const v of [undefined,'','0',0,null])assert.equal(score(v),null);
  assert.equal(score('8.5'),8.5);
  for(const v of ['5.5',8.25,11])assert.throws(()=>score(v));
});
test('超级组只取已完成子项，组序包括热身',()=>{
  const rows=effort({res:{trains:[{localid:'001',movements:[{name:'组合',sets:[
    {done:true,setType:'热',rpe:8},{done:true,items:[
      {name:'划船',set:{done:true,rpe:'7.5'}},{name:'弯举',set:{done:false,rpe:8}}]}]}]}]}});
  assert.deepEqual(rows,[{id:'001',name:'划船',round:2,rpe:7.5,difficulty:null}]);
});
test('动作难度不能当作组评分',()=>{
  const rows=effort({res:{trains:[{localid:9,movements:[{name:'划船',difficulty:'hard',sets:[{done:true}]}]}]}});
  assert.equal(rows[0].rpe,null);
  assert.equal(rows[0].difficulty,'hard');
});
