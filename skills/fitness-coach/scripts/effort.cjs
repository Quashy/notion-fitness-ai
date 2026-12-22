'use strict';

// Read only the training response body. Never read request headers or credentials.
function score(value) {
  const s = String(value ?? '').trim();
  if (!s || s === '0') return null;
  if (!/^(?:[6-9](?:\.[05])?|10(?:\.0)?)$/.test(s)) throw Error('RPE 需要在 6–10 之间，步长 0.5');
  return Number(s);
}

function completed(movements) {
  const rows = [];
  for (const movement of movements) {
    if (movement.cardio) continue;
    for (const [i, round] of (movement.sets || []).entries()) {
      if (round.done !== true || round.setType === '热') continue;
      const items = round.items ?? [{name:movement.name, set:round}];
      for (const {name, set} of items) {
        if (set?.done !== true || set.setType === '热') continue;
        if (!name?.trim() && set.metrics && !set.reps) continue;
        if (!name?.trim()) throw Error('缺少动作名');
        const difficulty = name === movement.name ? movement.difficulty : null;
        rows.push({name:name.trim(), round:i+1, set, difficulty, rpe:score(set.rpe)});
      }
    }
  }
  return rows;
}

function effort({res}) {
  return res.trains.flatMap(t => completed(t.movements)
    .filter(x => x.rpe !== null || x.difficulty)
    .map(({name,round,rpe,difficulty}) => ({id:String(t.localid),name,round,rpe,difficulty})));
}
module.exports = {score, completed, effort};
if (require.main === module) {
  const input = require('node:fs').readFileSync(0, 'utf8').replace(/^\uFEFF/, '');
  console.log(JSON.stringify(effort(JSON.parse(input)), null, 2));
}
