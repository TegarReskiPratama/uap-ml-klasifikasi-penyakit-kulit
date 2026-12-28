// Test lokal. Berikan hanya satu JPEG anonim yang boleh diproses.
const {chromium}=require('playwright');
const fs=require('fs'),assert=require('node:assert/strict');
function strip(raw){
 const out=[raw.subarray(0,2)];let i=2;
 while(i<raw.length){assert.equal(raw[i],255);const kind=raw[i+1];if(kind===218){out.push(raw.subarray(i));break}
 const end=i+2+raw.readUInt16BE(i+2);if((kind<224||kind>239)&&kind!==254)out.push(raw.subarray(i,end));i=end
 }
 const b=Buffer.concat(out);for(const k of ['Exif','ISIC','ICC_PROFILE','Photoshop','http://'])assert(b.indexOf(k)<0);return b
}
(async()=>{
const lab=process.env.LAB_URL||'http://127.0.0.1:8590';
assert(new URL(lab).hostname==='127.0.0.1');
const image=process.env.BRICKLAB_TEST_JPEG;
assert(image && fs.statSync(image).isFile(),'Tentukan BRICKLAB_TEST_JPEG ke satu JPEG anonim yang diizinkan untuk pengujian lokal.');

const b=await chromium.launch({args:['--use-angle=d3d11']});
const p=await b.newPage({viewport:{width:1440,height:900},reducedMotion:'reduce'});let cf,click;
const stamp=Date.now(),log=(...args)=>console.log(Math.round((Date.now()-stamp)/1000),...args);
const checks=[];
try{
p.on('pageerror',e=>log('pageError',e.message.slice(0,135)));
p.on('websocket',w=>w.on('close',()=>log('WS closed')));
await p.goto(lab,{waitUntil:'domcontentloaded',timeout:55000});
for(let i=0;i<172;i++){await p.waitForTimeout(1200);cf=p.frames().find(x=>x.url().includes('/component/')&&x.url().includes('brick_lab'));if(cf&&await cf.locator('#room:not([hidden])').isVisible())break}
assert(cf && new URL(cf.url()).hostname==='127.0.0.1');
const q=s=>cf.locator(s).first(),ev=fn=>cf.evaluate(fn);click=id=>q('[data-act="'+id+'"]').click();
assert(await ev(()=>typeof forgetReport==='function'));await q('[data-st="0"]').click();log('ready',await ev(()=>[allowed(),data.error,!!scene]));
if(await q('[data-act="prepare-both"]').isVisible()) {await click('prepare-both');await cf.waitForFunction(()=>!pending,null,{timeout:212000})}
assert.equal(await ev(()=>allowed().length),2);
await q('#model').selectOption('both');
await click('acquire');const modal=cf.parentFrame().locator('[role=dialog]');
await modal.waitFor();assert(new URL(cf.parentFrame().url()).hostname==='127.0.0.1');
await modal.locator('[data-testid=stCheckbox] label').click();
const sample=strip(fs.readFileSync(image));
await modal.locator('input[type=file]').setInputFiles({name:'sampel.jpg',mimeType:'image/jpeg',buffer:sample});
await modal.getByText('Tinjau di lab',{exact:true}).click();await modal.waitFor({state:'hidden'});
await q('[data-act=analyze]').waitFor();await p.waitForTimeout(2400);
await click('analyze');
for(let i=0;i<88;i++){
await p.waitForTimeout(1500); const state=await ev(()=>[pending,active,current()?.status,version,data.error,model]);
if(i%4===0)log('prediction status',state,await cf.parentFrame().locator('body').innerText().then(t=>t.slice(-98)).catch(()=>'-'));
if(!state[0]&&state[2]!=='preview')break;
if(i===5&&!state[0]&&state[2]==='preview')await click('analyze');
}
log('prediction',await ev(()=>[current()?.status,data.error,Object.values(current().results).map(x=>[x.tag,x.status,x.scores?.length])]));
assert(await ev(()=>current()?.status==='accepted'));await click('go2');await q('#xModel').selectOption('both');await q('#budget').selectOption('Standar');
const start=await ev(()=>{window.canvasRef=document.querySelector('#bunker');if(!window.canvasRef)throw Error('3D unavailable');return [target,version]});log('budget Standar',start[1]);
for(const [key,name] of [[1,'Grad-CAM++'],[0,'SHAP'],[2,'LIME']]){

 await click('method-'+key);
 await p.waitForTimeout(1200);const t=Date.now();await click('xai');log('start',name);
 for(let n=0;n<400;n++){
  await p.waitForTimeout(2300);
  if(!await ev(()=>pending))break;
  if(n%14===13)log('processing',name,await cf.parentFrame().locator('body').innerText({timeout:2500}).then(t=>t.slice(-118)).catch(()=>'-'));
 }
 const result=await ev(()=>[pending,data.error,window.canvasRef===document.querySelector('#bunker'),...['CN','RN'].map(a=>{const x=current()?.maps?.[a]?.[method]||current()?.xai?.[a];return [a,x?.status,x?.budget,x?.seconds,x?.map?.length,x?.target===target,x?.details?.samples||x?.details?.max_evals||x?.details?.layer,x?.message]})]);
 log('result',name,Math.round((Date.now()-t)/100)/10,JSON.stringify(result));checks.push([name,(Date.now()-t)/1000,result]);

 if(result[0])throw Error('Timeout');
 if(result[1]||!result[3][1])throw Error('State lost');
 for(let [arch,status] of result.slice(3)){if(status!=='ok')continue;const d=p.waitForEvent('download',{timeout:15000});await click('map-'+arch);const file=await d;assert((await file.suggestedFilename()).endsWith('.png'));await file.delete()}
}
await click('go3');
for(const fmt of ['pdf','json','csv']){await p.waitForTimeout(1600);const d=p.waitForEvent('download',{timeout:55000});await click(fmt);
await cf.waitForFunction(()=>!pending,null,{timeout:40000});log("report",await ev(()=>[data.error,!!reportURL,version]));
const fallback=setTimeout(async()=>{if(await q('.manualSave').isVisible())await q('.manualSave').click().catch(()=>{})},3300);
const file=await d;clearTimeout(fallback);log('download',fmt,(await file.failure())||'OK');await file.delete()}
assert.equal(checks.length,3);
assert(checks.every(r=>r[2][2]&&r[2].slice(3).every(x=>x[1]==='ok'&&x[2]==='Standar'&&x[4]>200&&x[5])));
} catch(e){log('error',e.message.slice(0,170));process.exitCode=1}
finally{
try{if(cf&&!cf.isDetached()&&await cf.evaluate(()=>!pending&&items().length>0)){
await cf.evaluate(()=>go(3));await click('clear');await cf.waitForFunction(()=>!pending&&!items().length,null,{timeout:28000});log('session clear')}}catch(e){log('clear',e.message.slice(0,90))}
await b.close()}
})()
