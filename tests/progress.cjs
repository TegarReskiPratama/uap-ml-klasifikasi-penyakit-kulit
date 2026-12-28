// Pengujian tambahan untuk mode dan penyimpanan. Seluruh skenario lokal tanpa foto.
const {chromium}=require('playwright');
const {openLab,cloud}=require('./lab-session.cjs');
const assert=require('node:assert/strict');
assert(!cloud);
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=d3d11']});
 try{
  const p=await browser.newPage({viewport:{width:1366,height:768}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const f=await openLab(p),ev=fn=>f.evaluate(fn),key=s=>p.keyboard.press(s),wait=ms=>p.waitForTimeout(ms);
  const click=id=>f.locator('[data-world="'+id+'"]').click({timeout:4500});
  const until=(fn,timeout=5200)=>f.waitForFunction(fn,null,{timeout});
  await f.locator('#play').click();
  await ev(()=>{window.g=scene.game;window.l=g.life;window.v=scene.facility.player});
  await key('h');await click('settings');await click('mode2');await click('population2');
  await click('hour2');await click('weather4');await click('save');await click('close');
  await until(()=>l.state.mode==='Survival'&&g.city.clock.phase===2&&g.city.clock.weather===4);
  assert(await ev(()=>new Set(g.npcs.mob.filter(w=>!w.inactive).map(w=>w.type)).size===11));
  await key('h');await click('settings');await click('mode3');await click('close');
  const start=await ev(()=>l.state.wave);await until(()=>l.state.wave>=2,63000);
  assert.equal(start,1);console.log('PASS Survival, kabut, 11 tipe zombi, gelombang kedua');
  await key('h');await click('settings');await click('mode0');await click('map');await click('place11');await click('track');
  assert(await ev(()=>l.waypoint.name==='Ring tinju'));
  await key('h');await click('settings');await click('mode1');
  await until(()=>!document.querySelector('#archive').hidden);await key('Escape');
  await until(()=>g.npcs.mob.every(w=>w.inactive));
  await key('h');await click('settings');await click('mode4');await wait(810);
  assert(await ev(()=>l.state.mode==='Sinematik'&&scene.deck.mode==='zone'));
  await key('Escape');await f.locator('#play').click();await key('h');await click('settings');
  await click('mode0');await click('newgame');await click('newgame');
  assert(await ev(()=>!l.state.done.length&&l.state.mode==='Jelajah'&&l.state.wave===1));
  assert.deepEqual(errors,[]);console.log('PASS Peta, Riset, Sinematik, Jelajah, permainan baru')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})