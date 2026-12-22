'use strict';

// Compile an offline runbook for an Agent. The caller resolves identifiers inside the target workspace.
const {readFileSync}=require('node:fs');
const {join}=require('node:path');
const spec=require('../template/workspace.json');

function compile(mode='lite') {
  if(!['lite','full','tables'].includes(mode)) throw Error('模式仅支持 lite / full / tables');
  const steps=[];
  const layout=readFileSync(join(__dirname,'../template/layout.md'),'utf8');
  for(const [key,{schema,title}] of Object.entries(spec.databases)) {
    steps.push({tool:'create_database',saveAs:key,
      input:{parent:{page_id:'{system.page}'},title,schema:schema.replace('{sessions}','{sessions.source}')}});
  }
  for(const [key,group] of Object.entries(spec.views)) {
    const chosen=group.filter(v=>v.type!=='chart'||mode==='full'||(mode==='lite'&&key==='press'&&v.name==='总次数'));
    chosen.forEach((v,index)=>{
      const target=index?{database_id:'{'+key+'.block}'}:{parent_page_id:'{home.page}',show_data_source_title:false};
      steps.push({tool:'create_view',saveAs:key+'.'+index,
        input:{...target,data_source_id:'{'+v.db+'.source}',type:v.type,name:v.name,configure:v.configure}});
    });
  }
  return {mode,steps,layout};
}
module.exports={compile};
if(require.main===module) console.log(JSON.stringify(compile(process.argv[2]),null,2));
