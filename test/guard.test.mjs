import assert from 'node:assert';
// Mirror of the guard rules in public/index.html + CapBasketGuard.sol
function allocate(count, style){
  const w = style==='concentrated' ? Array.from({length:count},(_,i)=>i===0?0.7:0.3/(count-1))
                                   : Array.from({length:count},()=>1/count);
  return w.map(x=>+(x*100).toFixed(2));
}
const decide=(legs,cap)=>legs.some(p=>p>cap)?'BLOCKED':'APPROVED';
assert.equal(decide(allocate(5,'balanced'),25),'APPROVED');
assert.equal(decide(allocate(5,'concentrated'),25),'BLOCKED');
assert.equal(decide(allocate(4,'balanced'),25),'APPROVED');
assert.equal(decide(allocate(3,'balanced'),25),'BLOCKED');
assert.ok(Math.abs(allocate(5,'balanced').reduce((a,b)=>a+b,0)-100)<0.01);
assert.ok(Math.abs(allocate(5,'concentrated').reduce((a,b)=>a+b,0)-100)<0.01);
console.log('6/6 guard tests passed');
