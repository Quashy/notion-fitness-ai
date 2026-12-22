'use strict';
const fs=require('node:fs');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const problems=[];
const checks=[
  /(?:collection|view|notion-file-block):\/\//i,
  /(?:notion\.site|notion\.(?:com|so)\/(?:p\/)?[^\s)]*[0-9a-f]{32})/i,
  /\b[0-9a-f]{8}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{4}-?[0-9a-f]{12}\b/i,
  /(?:[a-z]:[\\/](?:users|documents)|\/(?:home|Users)\/[^/ ]+\/|wxid_[a-z0-9]+|[\\/]AppData[\\/])/i,
  /(?:gh[pousr]_|github_pat_|ntn_|secret_|sk-)[a-zA-Z0-9_-]{18,}/,
  /(?:authorization\s*:\s*bearer\s+\S+|BEGIN (?:RSA |OPENSSH )?PRIVATE KEY)/i,
  /\b[\w.%+-]+@[\w.-]+\.[a-z]{2,}\b/i,
  /\b\d{13,}\b/
];
let count=0;
function inspect(file) {
  count++;
  const buf=fs.readFileSync(file);
  const flag=reason=>problems.push(path.relative(root,file)+' · '+reason);
  if(file.endsWith('.png')){
    if(buf.toString('hex',0,8)!=='89504e470d0a1a0a')return flag('PNG 格式');
    let off=8;
    while(off+12<=buf.length){
      const type=buf.toString('ascii',off+4,off+8);
      if(!['IHDR','IDAT','IEND','sRGB','pHYs','gAMA','cHRM'].includes(type))flag('图片附加块 '+type);
      off+=12+buf.readUInt32BE(off);
      if(type==='IEND')break;
    }
    if(off!==buf.length)flag('PNG 长度');
    return;
  }
  const text=buf.toString('utf8');
  if(text.includes('\x00'))flag('未知二进制文件');
  if(file.endsWith('.svg') && /<script|<foreignObject|(?:href|src)="(?!#)/i.test(text))flag('SVG 外部内容');
  for(const [i,re] of checks.entries())if(re.test(text))flag('检查规则 '+(i+1));
  if(file.endsWith('.md')){
    const urls=[...text.matchAll(/\]\(([^)]+)\)|(?:href|src)="([^"]+)"/g)];
    for(const m of urls){
      const url=(m[1]||m[2]).split('#')[0];
      if(!url||url.startsWith('https://'))continue;
      const target=path.resolve(path.dirname(file),url);
      if(!target.startsWith(root+path.sep)||!fs.existsSync(target))flag('本地链接 '+url);
    }
  }
}
function walk(dir){
  for(const item of fs.readdirSync(dir,{withFileTypes:true})){
    if(['.git','node_modules','.private','local'].includes(item.name))continue;
    const name=path.join(dir,item.name);
    if(item.isSymbolicLink())problems.push('不打包符号链接');
    else if(item.isDirectory())walk(name);
    else inspect(name);
  }
}
walk(root);
if(problems.length){
  console.error(problems.join('\n'));
  process.exitCode=1;
}else console.log(count+' 个文件通过本地链接与隐私规则检查');
