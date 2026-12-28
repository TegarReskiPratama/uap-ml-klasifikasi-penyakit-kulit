// Local-only test. Chromium supplies a synthetic camera stream. No patient data.
const {chromium}=require('playwright'),assert=require('node:assert/strict');
const url=new URL(process.env.LAB_URL||'http://127.0.0.1:8590');
assert(['127.0.0.1','localhost'].includes(url.hostname));
(async()=>{
const b=await chromium.launch({args:['--disable-webgl','--use-fake-ui-for-media-stream','--use-fake-device-for-media-stream']});
try{
const p=await b.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce'});p.setDefaultTimeout(35000);
await p.goto(url.href);
const el=p.locator('iframe[title*="brick_lab"]').first(),frame=el.contentFrame(),q=s=>frame.locator(s).first();
const click=k=>q('[data-act="'+k+'"]').click();
await q('[data-st="0"]').click();
const cf=await (await el.elementHandle()).contentFrame();
assert(await cf.evaluate(()=>allowed().length===2));
for(const k of ['batch','camera']){
 await q('#model').selectOption('both');
 await click('mode-'+k);await click('acquire');
 const modal=p.locator('[role=dialog]');await modal.waitFor();await modal.locator('[data-testid=stCheckbox] label').click();
 if(k==='batch'){
  await modal.locator('input[type=file]').setInputFiles(['docs/gambar/lab.png','docs/gambar/perbandingan.png']);
 }else{
  await modal.locator('video').waitFor();await p.waitForFunction(()=>document.querySelector('video')?.videoWidth>0);
  await modal.getByRole('button',{name:/Take Photo|Take a photo|Ambil (foto|gambar)/i}).first().click();
 }
 await modal.getByText('Tinjau di lab',{exact:true}).click();await modal.waitFor({state:'hidden'});
 await q('[data-act=analyze]').waitFor();await p.waitForTimeout(1300);await click('analyze');
 await cf.waitForFunction(()=>!pending&&items().every(i=>i.status!=='preview'),null,{timeout:95000});
 const output=await cf.evaluate(()=>items().map(i=>[i.status,i.message,Object.keys(i.results).length]));
 console.log(k,output);assert.equal(output.length,k==='batch'?2:1);
 assert(output.every(r=>r[0]==='rejected'&&r[1]==='Maaf, gambar tidak diketahui.'));
 assert((await q('#panel').innerText()).includes('Maaf, gambar tidak diketahui.'));
 await q('[data-act=go0]').click();await click('clear');
 await cf.waitForFunction(()=>!pending&&!items().length);
}
console.log('PASS')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})