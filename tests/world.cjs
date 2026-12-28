// Playwright. Tempatkan Leon di titik bebas untuk mengisolasi setiap skenario.
// Tombol, simulasi waktu nyata, tabrakan, interaksi dan rendering tetap dijalankan aplikasi.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {openLab}=require('./lab-session.cjs');
(async()=>{
 const b=await chromium.launch({args:['--use-angle=d3d11','--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  p.on('response',r=>{if(r.status()>=400&&r.url().includes('brick_lab/'))errors.push(r.url().split('?')[0])});
  const f=await openLab(p),ev=(fn,a)=>f.evaluate(fn,a),wait=ms=>p.waitForTimeout(ms),key=k=>p.keyboard.press(k);
  const click=k=>f.locator('[data-world="'+k+'"]').click({timeout:5500});
  const until=(fn,timeout=6000)=>f.waitForFunction(fn,null,{timeout}).catch(async e=>{
   console.error(String(fn),await ev(()=>[v.x,v.z,g.approach()?.label,g.message,g.car.title,g.car.v,l.hint()]),errors);throw e
  });
  const screen=async name=>{if(process.env.BRICKLAB_SCREEN_DIR){await wait(910);await p.screenshot({path:process.env.BRICKLAB_SCREEN_DIR+'/V5'+name+'.png'})}};
  const warp=async name=>{await f.locator('#world').click();const n=await ev(name=>g.city.locations.findIndex(q=>q.name===name),name);
   assert(n>=0);await click('place'+n);await click('warp');await wait(280)};
  await f.locator('#play').click();
  const ver=await ev(()=>{
   window.g=scene.game;window.v=scene.facility.player;window.l=g.life;
   window.jump=(x,z)=>{scene.clearKeys();Object.assign(v,{x,z,y:0,vy:0,angle:Math.PI,facing:Math.PI,speed:0,pose:''})};
   window.findSpot=(q,accept)=>{
    for(let i=0;i<300;i++){
     const a=i*2.4,r=(i%30)*.052,x=q.x+r*Math.cos(a),z=q.z+r*Math.sin(a);
     if(!g.free(x,z,.4))continue;jump(x,z);if(accept(g.approach()))return true
    }
    return false
   };
   return version
  });
  const visit=async(kind,ix=0)=>{
   const ok=await ev(([k,j])=>{const q=g.city.actions.filter(a=>a.kind===k)[j];return findSpot(q,a=>a?.label===q.label)},[kind,ix]);
   assert(ok,'Tidak terjangkau '+kind+' '+ix);await wait(120);await key('e')
  };
  await key('z');assert(await ev(()=>l.crouch));await key('z');
  await key('i');await click('eq2');assert(await ev(()=>g.ammo===36));
  await key('Shift+1');assert(await ev(()=>g.ammo===12&&active===-1));
  await key('h');await click('keys');await f.locator('[data-mapkey=q]').selectOption('r');
  assert(await ev(()=>l.state.bindings.r==='q'));await click('reset');
  await click('settings');await click('population4');await click('hour3');await click('weather3');
  await until(()=>g.npcs.mob.filter(w=>!w.inactive).length>48);
  console.log('Populasi',await ev(()=>[l.count,g.npcs.mob.filter(w=>!w.inactive).length]));
  assert(await ev(()=>g.city.clock.phase===3&&g.city.clock.weather===3));
  await click('mode3');await click('save');assert(await ev(()=>JSON.parse(localStorage.getItem('bricklab-world-5')).mode==='Gelombang'));
  await click('intel');await until(()=>document.querySelector('#liveIntel').textContent.length>10);
  await click('settings');await click('mode0');await click('population0');await click('hour1');await click('weather0');await click('close');
  await until(()=>g.npcs.guards.some(w=>w.job==='tower'&&w.shots)&&g.npcs.guards.some(w=>w.job==='patrol'&&w.shots));
  assert(await ev(()=>new Set(g.npcs.guards.map(w=>w.weapon)).size===10&&g.npcs.mob.every(w=>w.inactive||Math.abs(w.pos.x)>20||w.pos.z>14||w.pos.z< -31)));
  console.log('PASS Peta, mode, cuaca, kontrol, item, simpan, pertahanan');
  await warp('Gym');assert(await ev(()=>v.z>25&&v.x< -11));
  for(let i=0;i<9;i++){
   await visit('gym',i);await until(()=>l.training?.reps>=1);
   assert.equal(await ev(()=>l.training.ix),i);if(i===0)await screen('Angkat');
   await key(i%2?'Escape':'e');assert(await ev(()=>!l.lock))
  }
  console.log('PASS 9 latihan dengan repetisi');
  await visit('boxing');await until(()=>l.duel&&l.duel.delay<=0);await key('q');await key('Space');
  assert(await ev(()=>l.duel.mine>=1&&l.duel.defend>0));await screen('Tinju');await key('b');assert(await ev(()=>!l.duel));
  await visit('dance');assert(await ev(()=>v.pose==='dance'&&g.npcs.residents.filter(w=>w.job==='dance').length===9));
  await screen('Dansa');await key('g');await visit('dj');
  for(const n of [0,1,2]){await click('trackdj'+n);await until(()=>labAudio.status.playing&&labAudio.status.position>.09,13000);assert.equal(await ev(()=>labAudio.status.index),n+9)}
  await click('lights');assert(await ev(()=>!g.city.clock.lights));await click('music');await key('Escape');
  await warp('Brick Café');await key('x');await until(()=>v.sit===1);
  await wait(900);await key('n');await click('meal0');assert(await ev(()=>l.eating>0&&v.sit===1));
  await until(()=>l.eating===0);await key('n');await click('food2');assert(await ev(()=>g.drink>0&&v.sit===1));
  await key('e');await until(()=>!v.sit);
  console.log('PASS Sparring, DJ, tarian, kafe dan kursi');
  for(let i=0;i<4;i++){await visit('tower',i);await until(()=>l.height>5);await key('q');assert(await ev(()=>g.flash>0));if(i===1)await screen('Menara');await key('e');assert(await ev(()=>l.height===0))}
  await visit('supply');await visit('rescue');assert(await ev(()=>l.state.kit>1&&l.state.rescued));
  await visit('tv');assert(await ev(()=>l.tv));
  await warp('RUMAH 01');await until(()=>g.city.doors.some(d=>Math.abs(d.x-v.x)<1&&Math.abs(d.z-v.z)<2.5&&d.wall.off));
  await p.keyboard.down('w');await wait(1400);await p.keyboard.up('w');assert(await ev(()=>v.z< -20.7));
  console.log('PASS Empat menara, misi, TV dan rumah');
  for(const i of [6,7,8,9,10,3,4,5,1,2,0]){
   const title=await ev(i=>{
    const c=g.fleet[i],a=c.yaw;
    for(const s of [-1,1])for(let j=-3;j<=3;j++){
     let x=c.x+Math.cos(a)*(c.bike?1.02:1.69)*s+Math.sin(a)*j*.4,z=c.z-Math.sin(a)*(c.bike?1.02:1.69)*s+Math.cos(a)*j*.4;
     if(!g.free(x,z,.4))continue;jump(x,z);if(g.approach()?.vehicle===c)return c.title
    }
    return null
   },i);assert(title,'Akses kendaraan '+i);
   await key('f');await until(()=>g.driving);
   assert.equal(await ev(()=>g.car.title),title);
   const initial=await ev(()=>g.car.dist);
   await p.keyboard.down('w');await wait(370);await p.keyboard.up('w');
   await p.keyboard.down('Space');await wait(420);await p.keyboard.up('Space');
   await until(()=>!g.car.v);
   const moved=await ev(()=>g.car.dist);
   if(i===6)await screen('Motor');
   await key('f');await until(()=>!g.isDriving());assert(await ev(()=>!g.bodyAt(g.car,v.x,v.z)));
   console.log(title,Number((moved-initial).toFixed(2)));assert(Math.abs(moved-initial)>.02,title+' tidak bergerak')
  }
  console.log('PASS 11 kendaraan');
  assert.equal(await ev(()=>version),ver);assert.deepEqual(errors,[]);
  console.log('PASS Widget dan konsol',await ev(()=>[l.state.done.length,l.state.rep,g.npcs.guards.reduce((n,w)=>n+w.shots,0)]))
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})