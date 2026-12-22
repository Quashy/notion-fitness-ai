const {test}=require('node:test');
const assert=require('node:assert/strict');
const {compile}=require('../scripts/setup.cjs');

for(const [mode,count,charts] of [['full',27,13],['lite',15,1],['tables',14,0]]){
  test('空工作区 '+mode+' · 原库优先，分组引用正确',()=>{
    const {steps,layout}=compile(mode);
    const views=steps.filter(x=>x.tool==='create_view');
    const sources=new Set(),blocks=new Set();
    assert.equal(views.length,count);
    assert.equal(views.filter(x=>x.input.type==='chart').length,charts);
    for(const {tool,saveAs,input} of steps){
      if(tool==='create_database'){
        if(input.schema.includes('RELATION'))assert.ok(sources.has('{sessions.source}'));
        sources.add('{'+saveAs+'.source}');
      }else{
        assert.ok(sources.has(input.data_source_id));
        if(input.parent_page_id)blocks.add(saveAs.split('.')[0]);
        else assert.ok(blocks.has(input.database_id.slice(1,-7)));
      }
    }
    assert.equal(sources.size,4);
    assert.equal(blocks.size,9);
    for(const b of blocks)assert.ok(layout.includes('{'+b+'}'));
  });
}
