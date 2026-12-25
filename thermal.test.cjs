const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const code=fs.readFileSync(__dirname+'/app.js','utf8');
const fields={'map-time':0,'map-temp':1,'map-heat':2,'map-ambient':3};
const ctx={document:{addEventListener(){},getElementById:id=>({value:fields[id]})}};
vm.runInNewContext(code+';bomCapacity=()=>({total:2100})',ctx);
fields['data-text']=ctx.sampleCSV();
const demo=ctx.fit(ctx.readSamples());
assert.equal(demo.R.toFixed(3),'2.379');
for(const last of [0,20]){
  fields['data-text']='t,y,p,a\n'+Array.from({length:61},(_,i)=>[60*i,25+10*Math.exp(-i/50),i===60?last:0,25].join(',')).join('\n');
  const fit=ctx.fit(ctx.readSamples());
  assert.equal(fit.R,null);assert.equal(fit.C,null);assert.ok(Math.abs(fit.tau-3000)<1e-5);
}
Object.assign(fields,{'map-heat':-1,'heat-constant':'0','heat-start':'0','heat-stop':'3600'});
assert.equal(ctx.fit(ctx.readSamples()).R,null);
fields['heat-constant']=50;
const data=ctx.readSamples();
data.pulse.stop=1270;
const curve=ctx.simulate(data,2,1500);
data.samples.forEach((s,i)=>s.y=curve[i]);
const fit=ctx.fit(data);
assert.ok(Math.abs(fit.R-2)<.001 && Math.abs(fit.C-1500)<.1);
console.log('Demo, zero power, last-only power and split pulse OK');
