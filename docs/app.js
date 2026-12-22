'use strict';
const $=id=>document.getElementById(id);
const lifts=['杠铃卧推','引体向上','侧平举','深蹲'];
const metrics=['','最高重量','总次数','容量','单组最佳'];
const units=['','kg','次','kg·次','次'];
let month=2, lift=0, metric=2, type=0;
function options(id,labels,selected,select){
  const box=$(id);
  box.replaceChildren();
  labels.forEach((text,i)=>{
    const b=document.createElement('button');
    b.textContent=text;
    b.setAttribute('aria-pressed',i===selected);
    b.onclick=()=>{select(i);$(id).children[i].focus({preventScroll:true});};
    box.append(b);
  });
}
function entry(container,label,title,body,advice,open=false){
  const d=document.createElement('details');
  d.open=open;
  const head=document.createElement('summary'), date=document.createElement('span');
  date.textContent=label;
  head.append(date,title);
  const p=document.createElement('p');
  p.textContent=body;
  d.append(head,p);
  if(advice){const el=document.createElement('em');el.textContent='下次建议　'+advice.replace(/^下次/,'');d.append(el);}
  container.append(d);
}
function renderNotes(){
  const types=['单次','周报','月报'];
  options('types',types,type,i=>{type=i;renderNotes();});
  $('notes').replaceChildren();
  demo.notes.filter(n=>n.type===types[type]).sort((a,b)=>b.date.localeCompare(a.date))
    .forEach(n=>entry($('notes'),n.date.slice(5),n.title,
      n.body.split('\n').filter(x=>!x.startsWith('|')).join('\n').replace(/\n{3,}/g,'\n\n')+
      (n.feedback?'\n我的补充　'+n.feedback:''),n.next,
      type!==0 || n.date.endsWith('11-24')));
}
function renderChart(){
  const indices=lift===1?[2,4]:[1,2,3];
  options('lifts',['卧推','引体','侧平举','深蹲'],lift,i=>{lift=i;metric=2;renderChart();});
  options('metrics',indices.map(i=>metrics[i]),indices.indexOf(metric),i=>{metric=indices[i];renderChart();});
  const points=demo.feed.filter(([day])=>+day.slice(0,2)===month+9).flatMap(([day,,,moves])=>
    moves.filter(a=>a[0]===lifts[lift]).map(a=>[day,a[metric],a[5]]));
  const vals=points.map(p=>p[1]), low=Math.min(...vals), high=Math.max(...vals);
  const w=Math.max(268,$('chart').clientWidth),h=174,margin=w<500?24:46;
  const xy=points.map(([,v],i)=>[margin+i*(w-2*margin)/(points.length-1),high===low?77:117-83*(v-low)/(high-low)]);
  const delta=vals.at(-1)-vals[0];
  $('summary').innerHTML=vals.at(-1)+' <small>'+units[metric]+'　'+(delta===0?'与月初持平':(delta>0?'+':'')+delta+' '+units[metric]+' · 较本月首场')+'</small>';
  const line=xy.map(p=>p.join(',')).join(' ');
  const svg='<svg viewBox="0 0 '+w+' '+h+'" role="group" aria-label="日期与表现">'+
    '<defs><linearGradient id="fade" x2="0" y2="1"><stop stop-color="#d2e8d8"/><stop offset="1" stop-color="#fafffa"/></linearGradient></defs>'+
    '<polygon fill="url(#fade)" points="'+margin+',139 '+line+' '+(w-margin)+',139"/>'+
    '<polyline points="'+line+'" stroke="#247757" fill="none" stroke-linejoin="round" stroke-width="3"/>'+
    xy.map(([x,y],i)=>'<text x="'+x+'" y="'+(y-16)+'">'+vals[i]+'</text><text x="'+x+'" y="158">'+points[i][0]+'</text>'+
    '<circle tabindex="0" role="button" aria-label="'+points[i][0]+' '+vals[i]+units[metric]+'" cx="'+x+'" cy="'+y+'" r="7"/>').join('')+'</svg>';
  $('chart').innerHTML=svg;
  const dots=$('chart').querySelectorAll('circle');
  function show(i){
    dots.forEach((c,j)=>c.classList.toggle('selected',i===j));
    $('detail').textContent=points[i][0]+'　'+lifts[lift]+'　'+points[i][2];
  }
  dots.forEach((el,i)=>{el.onclick=el.onfocus=()=>show(i);el.onkeydown=e=>{
    if(e.key==='Enter'||e.key===' '){e.preventDefault();show(i);}
  };});
  show(points.length-1);
}
function render(){
  options('period',['9 月','10 月','11 月'],month,i=>{month=i;render();});
  const {sessions,minutes,parts,to}=demo.months[month], colors=['#33795d','#e6a352','#6995b0','#a397bf'];
  $('stats').innerHTML='<b>'+sessions+'</b><small>场</small><b>'+minutes+'</b><small>分钟</small>';
  const rows=demo.feed.filter(([day])=>+day.slice(0,2)===month+9);
  $('days').replaceChildren();
  for(let day=1;day<=+to.slice(-2);day++){
    const x=rows.find(r=>+r[0].slice(-2)===day),bar=document.createElement('i');
    bar.style.height=(x?x[2]*1.5:0)+'%';
    if(x)bar.title=x[0]+' · '+x[2]+' 分钟';
    $('days').append(bar);
  }
  const total=Object.values(parts).reduce((s,x)=>s+x,0);
  let angle=0;
  const labels=['胸','背','肩','腿'];
  $('ring').style.background='conic-gradient('+labels.map((name,i)=>{
    const start=angle;angle+=parts[name]*360/total;
    return colors[i]+' '+start+'deg '+angle+'deg';
  }).join(',')+')';
  $('ring').innerHTML='<div><b>'+total+'</b><small>正式组</small></div>';
  $('legend').innerHTML=labels.map((name,i)=>'<div class="statline"><i style="background:'+colors[i]+'"></i>'+name+'<b>'+parts[name]+' 组</b></div>').join('');
  $('logs').replaceChildren();
  rows.reverse().forEach(([day,title,min,moves])=>entry($('logs'),day,title+'　'+min+' 分钟',
    moves.map(a=>a[0]+'　'+a[5]).join('\n')));
  renderChart();
}
render();
renderNotes();
window.addEventListener('resize',renderChart);
