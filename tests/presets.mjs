import test from 'node:test';
import assert from 'node:assert/strict';
import {apply,validate,unpack} from '../plugin.js';
import {execFileSync} from 'node:child_process';
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
const origin='https://example.org',id='12345678-abcd-abcd-abcd-123456789012';
const preset={title:'Club',welcome:'Hello',links:'Chat | buzz://message?channel='+id+'&id=foo',answers:'When | Today'};
const raw=JSON.stringify({version:1,origin,preset});
test('strip message IDs and reject invalid links',()=>{
 assert.equal(validate(preset).links,'Chat | '+id);
 for(const links of ['x | https://example.org','x | javascript:alert(1)',preset.links+'\n'+preset.links])assert.throws(()=>validate({...preset,links}));
});
test('community scope and roundtrip',()=>{
 assert.deepEqual(unpack(raw,'wss://example.org'),validate(preset));
 assert.throws(()=>unpack(raw,origin+'.other'));
});
test('generated plugin shows only on intended server',async()=>{
 const folder=mkdtempSync(tmpdir()+'/buzz-build-');
 try{
 writeFileSync(folder+'/preset.json',raw);
 execFileSync(process.execPath,['build.mjs',folder+'/preset.json','example.club',folder+'/out']);
 const built=await import(folder+'/out/plugin.js');
 let card;
 const session={status:'ready',origin,viewer:'one'};
 const ctx={react:{createElement:()=>null},relay:{snapshot:()=>session},reflect:{get:()=>({cardLifecycle:true,registerCard:c=>card=c})}};
 built.apply(ctx);
 assert.equal(card.title,'Club');
 assert.equal(card.state.snapshot().hidden,false);
 session.origin='https://other.org';
 assert.equal(card.state.snapshot().hidden,true);
 apply(ctx);
 assert.equal(card.state.snapshot().hidden,false);
 session.status='offline';
 assert.equal(card.state.snapshot().hidden,true);
 }finally{rmSync(folder,{recursive:true,force:true})}
});
