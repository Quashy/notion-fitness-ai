'use strict';
const fs=require('node:fs');
const {plan}=require('../skills/fitness-coach/scripts/sets.cjs');
const {report}=require('../skills/fitness-coach/scripts/reports.cjs');
const sessions=require('../examples/training-data.json');
const notes=require('../examples/reviews.json');
const data=plan(sessions).create;
if(!sessions.every(s=>s.id==='demo-'+s.date)) throw Error('只允许演示记录');
const months=['09','10','11'].map(m=>report(sessions,'2025-'+m+'-01','月报'));
const feed=data.map(({session,actions})=>[session.日期.slice(5),session.训练,session.分钟,
  actions.map(({props:p})=>[p.动作,p['最高重量 kg'],p.总次数,p['容量 kg·次'],p.最佳单组,p.逐组表现,p.正式组])]);
const demo={months,feed,notes};
fs.writeFileSync('docs/demo-data.js','const demo = '+JSON.stringify(demo).replaceAll('<','\\u003c')+';\n');
console.log(months.map(m=>[m.from,m.sessions,m.minutes]));
