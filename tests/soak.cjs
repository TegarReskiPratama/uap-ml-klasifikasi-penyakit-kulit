const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {openLab,cloud}=require('./lab-session.cjs');
assert(!cloud,'Profil ini hanya boleh dijalankan secara lokal.');
(async()=>{
const b=await chromium.launch({args:['--use-angle=d3d11','--enable-precise-memory-info']});
try{
 // Kait ukur hanya disisipkan ke halaman uji ini.
 const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];
 p.on('pageerror',e=>errors.push(e.name));
 await p.route('**/scene.js*',async r=>{
  const res=await r.fetch();await r.fulfill({response:res,body:`THREE.WebGLRenderer=class extends THREE.WebGLRenderer{constructor(o){super(o);window.rr=this}};\n`+await res.text()})
 });
 const f=await openLab(p);
 await f.locator('#play').click();
 const sleep=n=>p.waitForTimeout(n);
 const cdp=await p.context().newCDPSession(p);
 const start=await f.evaluate(()=>version);
 const stat=async()=>{
  await cdp.send('HeapProfiler.collectGarbage');
  return await f.evaluate(()=>({mb:+(performance.memory.usedJSHeapSize/1048576).toFixed(1),canvas:document.querySelectorAll('#bunker').length,tex:rr.info.memory.textures,geo:rr.info.memory.geometries,programs:rr.info.programs.length,gpu:rr.getContext().getError(),shots:scene.game.shots,objects:scene.game.breaks,version}))
 }
 await p.keyboard.press('v');
 await p.keyboard.down('q');
 for(let n=0;n<24;n++){
  await sleep(1650);await p.keyboard.up('q');
  await f.locator('#audioDeck').click();
  await f.locator('[data-snd="'+n%12+'"]').click(); await sleep(225);
  await f.locator('[data-tool=exit]').click();
  await p.keyboard.press('c');await sleep(400);
  await f.evaluate(()=>labConsole.camera('follow'));
  if(n%4===3){const a=await stat();console.log(n+1,JSON.stringify(a));assert.equal(a.version,start);assert.equal(a.gpu,0);assert.equal(a.canvas,1)}
  await p.keyboard.down('q')
 }
 await p.keyboard.up('q');await p.keyboard.press('v');
 assert.deepEqual(errors,[]);console.log('PASS')
}finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})