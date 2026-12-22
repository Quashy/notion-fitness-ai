const {test}=require('node:test');
const assert=require('node:assert/strict');
const {plan,extract}=require('../skills/fitness-coach/scripts/sets.cjs');
const {report,range,compare}=require('../skills/fitness-coach/scripts/reports.cjs');
const data=require('../examples/training-data.json');
const row=(sets,extra={})=>({...data[0],movements:[{name:'深蹲',sets}],...extra});
const rep={done:true,reps:8,weight:50,unit:'kg'};
test('36 场完整重跑，无新增无差异',()=>{
  const {create}=plan(data);
  assert.equal(create.length,36);
  assert.equal(create.flatMap(r=>r.actions).length,60);
  const p=plan(data,JSON.parse(JSON.stringify(create)));
  assert.equal(p.unchanged.length,36);
  assert.deepEqual([p.create,p.check,p.skipped],[[],[],[]]);
});
test('热身与未打勾不计，公斤容量逐组累加',()=>{
  const {actions:[a]}=extract(row([{...rep,done:false},{...rep,setType:'热'},rep,{...rep,weight:55,reps:5}]));
  assert.equal(a.props.总次数,13);
  assert.equal(a.props['容量 kg·次'],675);
  assert.equal(a.props['最高重量 kg'],55);
  assert.equal(a.props.最佳单组,8);
});
test('未知单位、递减组、错误日期与重复记录拒绝静默导入',()=>{
  for(const s of [row([{...rep,unit:'oz'}]),row([{...rep,dropSets:[rep]}]),row([rep],{date:'2025-02-29'}),row([{...rep,weight:null}])])
    assert.throws(()=>extract(s));
  assert.throws(()=>plan([data[0],data[0]]));
  assert.equal(plan([data[0],{...data[0],id:'other'}]).create.length,2);
});
test('自重、辅助、磅与混合单位无公斤容量',()=>{
  for(const s of [{done:true,reps:7,unit:'自重'},{...rep,unit:'辅助'},{...rep,unit:'lbs'}]){
    const x=extract(row([rep,s])).actions[0].props;
    assert.equal(x['容量 kg·次'],null);
    assert.equal(x['最高重量 kg'],null);
  }
});
test('普通负重动作缺重量不当自重',()=>{
  assert.throws(()=>extract(row([{done:true,reps:7}])),/负重/);
});
test('空模板跳过，单独有氧保留但不累计力量训练时长',()=>{
  assert.equal(extract(row([{...rep,done:false}])),null);
  const s=row([],{movements:[{cardio:true}]});
  const p=report([s],s.date,'月报');
  assert.deepEqual([p.cardioOnly,p.sessions,p.minutes],[1,0,0]);
});
test('只补 RPE 时找到原记录，保留手动校时',()=>{
  const [previous]=plan([row([rep])]).create;
  previous.session.手动校时=true;
  previous.session.分钟=30;
  assert.equal(plan([row([rep])],[previous]).unchanged.length,1);
  const p=plan([row([{...rep,rpe:8}])],[previous]);
  assert.deepEqual(p.check[0].fields,['逐组记录','深蹲']);
  assert.equal(p.create.length,0);
  assert.equal(previous.session.分钟,30);
});
test('同一天不同 ID 算两场一天，时长缺失不当零',()=>{
  const s=row([rep],{minutes:null});
  const p=report([s,{...s,id:'b'}],s.date,'周报');
  assert.deepEqual([p.sessions,p.days,p.minutes],[2,1,null]);
});
test('训练中断、跨年周、闰月及自然月',()=>{
  assert.deepEqual(range('2025-01-01','周报'),['2024-12-30','2025-01-05']);
  assert.equal(range('2024-02-08','月报')[1],'2024-02-29');
  assert.equal(report(data,'2025-10-08','周报').days,0);
  const p=report(data,'2025-11-30','月报');
  assert.equal(p.minutes,547);
  assert.deepEqual(p.parts,{胸:16,肩:12,腿:16,背:27});
  assert.equal(report(data,'2025-11-30','周报').minutes,118);
});
test('少做一组时对齐前三组，换重量不硬比',()=>{
  const a=plan(data).create.map(s=>s.actions[0]);
  assert.deepEqual(compare(a.at(-5),a.at(-2)),{common:3,previous:21,current:23,all:[26,23]});
  assert.equal(compare(a.at(-4),a.at(-1)).current,null);
});
test('视图定义均指向本模板，关系只允许场次占位符',()=>{
  const {views,databases}=require('../template/workspace.json');
  assert.equal(Object.keys(databases).length,4);
  for(const list of Object.values(views)) for(const v of list){
    assert.ok(databases[v.db]);
    assert.equal(list[0].db,v.db);
  }
  for(const spec of Object.values(databases))
    assert.doesNotMatch(spec.schema,/RELATION\('(?!\{sessions\})/);
});
