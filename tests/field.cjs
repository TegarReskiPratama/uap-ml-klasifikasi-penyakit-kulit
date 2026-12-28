// Titik awal per skenario ditetapkan di browser. Semua aksi memakai kontrol asli.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {openLab}=require('./lab-session.cjs');
(async()=>{
 const b=await chromium.launch({args:['--use-angle=d3d11','--enable-unsafe-swiftshader']});
 try{
  const p=await b.newPage({viewport:{width:1440,height:900}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const c=await openLab(p),q=s=>c.locator(s).first(),ev=(fn,a)=>c.evaluate(fn,a);
  const wait=ms=>p.waitForTimeout(ms),press=k=>p.keyboard.press(k);
  async function hold(k,ms){await p.keyboard.down(k);await wait(ms);await p.keyboard.up(k)}
  const until=async(fn,timeout=6500)=>c.waitForFunction(fn,null,{timeout}).catch(async err=>{
   console.error(String(fn),await ev(()=>[g.car.x,g.car.z,g.car.v,g.car.yaw,g.gate.f,g.message,v.x,v.z,scene.perimeter.outside.filter(w=>!w.dead&&g.bodyAt(g.car,w.pos.x,w.pos.z,.6)).length]));
   throw err
  });
  const start=await ev(()=>{window.g=scene.game;window.v=scene.facility.player;return version});
  const pos=async(x,z,a=0)=>{await ev(([x,z,a])=>{scene.clearKeys();Object.assign(v,{x,z,angle:a,facing:a,vy:0,y:0,speed:0})},[x,z,a]);await wait(180)};
  const snap=async name=>{if(process.env.BRICKLAB_SCREEN_DIR)await p.screenshot({path:process.env.BRICKLAB_SCREEN_DIR+'/'+name+'.png'})};
  await q('#play').click();await wait(600);
  assert(await ev(()=>!labAudio.status.playing));
  await press('v');await until(()=>labAudio.status.playing&&labAudio.status.position>.15,14000);
  await q('#audioDeck').click();
  for(const n of [0,2,3,4,5,6,7,8,9,10,11,1]){
   await q('[data-snd="'+n+'"]').click();
   await until(()=>labAudio.status.playing&&labAudio.status.position>.08,10000);
   assert(await ev(i=>labAudio.status.index===i&&!labAudio.status.error,n))
  }
  await q('[data-snd=next]').click();assert.equal(await ev(()=>labAudio.status.index),2);
  await q('[data-snd=prev]').click();assert.equal(await ev(()=>labAudio.status.index),1);
  await q('[data-mix=master]').fill('31');
  for(const k of ['fx','ambient','repeat','shuffle','auto']){await q('[data-mix='+k+']').click();await q('[data-mix='+k+']').click()}
  assert(await ev(()=>JSON.parse(localStorage.getItem('dermalens-mix-4')).master===31));
  await q('[data-tool=exit]').click();await press('v');await wait(390);
  assert(await ev(()=>!labAudio.status.playing));console.log('PASS Audio, dua belas trek dan preferensi');
  await press('Space');await wait(980);
  assert(await ev(()=>labAudio.counts.jump&&labAudio.counts.land));
  await press('g');await wait(450);assert.equal(await ev(()=>v.pose),'dance');
  await hold('d',170);await wait(290);assert.notEqual(await ev(()=>v.pose),'dance');
  await pos(10.22,-26.53);await press('e');await until(()=>v.sleep===1);await wait(470);await snap('Tidur');
  await press('e');await until(()=>v.sleep===0);await pos(12.12,-26.3);await press('x');await until(()=>v.sit===1);
  await press('x');await until(()=>v.sit===0);
  await pos(14.73,-1.78);await press('e');assert(await ev(()=>g.drink>0));
  await press('x');await until(()=>v.sit===1);assert(await ev(()=>g.drink>0));await snap('Kopi');
  await press('x');await until(()=>v.sit===0);console.log('PASS Joget, tidur, bangun, sofa, kopi dan kursi');
  await pos(10.5,1,Math.PI);
  await ev(()=>{const w=g.actors[1];Object.assign(w,{x:10.5,z:-.7,time:10,route:[],speed:0})});
  await press('q');await wait(180);
  assert(await ev(()=>g.shots===1&&g.ammo===11&&g.actors[1].dead>0));await snap('Brick');
  await press('r');await until(()=>g.ammo===12);
  await until(()=>!g.actors[1].dead,11500);
  assert(await ev(()=>g.respawns>0&&g.actors[1].hp===1));
  await ev(()=>{Object.assign(g.actors[1],{x:10.5,z:-.4,time:5,route:[],speed:0})});
  await hold('w',470);await wait(150);
  assert(await ev(()=>v.z>=.39));await press('f');assert(await ev(()=>g.actors[1].dead>0));
  console.log('PASS Tembak, isi ulang, NPC, tabrakan, pecahan dan respawn');
  await pos(1.79,11.82);
  await hold('s',420);await wait(350);assert(await ev(()=>v.z<12.15));
  await ev(()=>{window.zTest=scene.perimeter.outside[0];const z=zTest;z.dead=0;z.o.root.visible=true;z.hp=2;z.pos.set(1.79,0,14.77);scene.perimeter.posts.forEach(w=>w.clock=7)});
  await press('q');await wait(180);assert(await ev(()=>zTest.hp===2));
  await press('e');await until(()=>g.gate.f===1);
  await hold('s',1170);await wait(100);assert(await ev(()=>v.z>13));
  await ev(()=>g.aim(zTest.pos.x,zTest.pos.z));await press('q');await wait(250);
  assert.equal(await ev(()=>zTest.hp),1);
  await ev(()=>g.aim(zTest.pos.x,zTest.pos.z));
  await press('f');await wait(170);assert(await ev(()=>zTest.dead>0));
  await p.keyboard.down('w');await until(()=>v.z<11.88);await p.keyboard.up('w');await wait(310);
  assert(await ev(()=>g.near?.kind==='gate'&&v.z<11.77));
  await press('e');await until(()=>g.gate.f===0);
  console.log('PASS Gerbang, tembakan terhalang, keluar dan kembali, melee zombi');
  await pos(-1.64,9.64);await press('e');await until(()=>g.driving);
  await press('b');await press('l');await press('h');
  assert(await ev(()=>g.car.siren&&g.car.lights&&labAudio.counts.horn));
  await hold('w',1120);await wait(210);assert(await ev(()=>g.car.z<10.6));
  await press('t');await until(()=>g.gate.f===1);
  await ev(()=>{const z=zTest;z.dead=0;z.hp=2;z.o.root.visible=true;z.pos.set(0,0,16.8);scene.perimeter.posts.forEach(w=>w.clock=6)});
  await p.keyboard.down('w');await until(()=>g.car.z>19);await p.keyboard.up('w');await hold('Space',650);
  assert(await ev(()=>zTest.dead>0&&g.car.v===0&&g.car.z>19));
  await snap('Patroli');
  await p.keyboard.down('a');await hold('w',510);await p.keyboard.up('a');await hold('Space',440);
  assert(await ev(()=>g.car.yaw>.03&&g.car.v===0));
  await ev(()=>{
   Object.assign(g.car,{x:0,z:21,steer:0,yaw:0});
   for(const w of scene.perimeter.outside)if(g.bodyAt(g.car,w.pos.x,w.pos.z,.44))w.pos.x=4+w.ix;
  });
  await p.keyboard.down('s');await until(()=>g.car.z<10.65);await p.keyboard.up('s');await hold('Space',500);
  assert(await ev(()=>g.car.z<10.2&&g.car.z>8.2));
  await press('t');await until(()=>g.gate.f===0);
  await press('e');await until(()=>!g.driving);
  assert(await ev(()=>!g.bodyAt(g.car,v.x,v.z)&&!g.car.siren));
  console.log('PASS Mobil, sirene, lampu, klakson, rem, benturan, mundur, parkir dan keluar');
  await pos(23.9,-12);await hold('s',720);await pos(7.3,17.6);await hold('s',420);
  assert(await ev(()=>g.splashes>0&&g.tracks>0));
  await pos(4,26);await wait(1000);await snap('Hutan');
  assert(await ev(()=>{
   const tree=g.zone.solids.find(s=>s.z>24&&s.w===.3);
   return tree&&!g.free(tree.x,tree.z)&&!g.fits({x:tree.x,z:tree.z,yaw:0})&&scene.perimeter.outside.every(w=>w.pos.z>g.gate.z)
  }));
  // Pelataran gym masuk zona hijau di V5. Uji imunitas, lalu pindah ke jalan.
  // Tunda tembakan sekutu untuk mengisolasi serangan zombi yang sedang diuji.
  await ev(()=>{
   scene.perimeter.posts.concat(g.npcs.guards).forEach(w=>w.clock=10);
   const z=zTest;z.dead=0;z.hp=2;z.o.root.visible=true;z.pos.set(v.x,0,v.z+.95);
   g.hp=100
  });
  await wait(520);
  assert(await ev(()=>g.life.zone()==='Hijau'&&g.hp===100));
  await pos(4,20.2);
  await ev(()=>{
   const z=zTest;z.dead=0;z.hp=2;z.o.root.visible=true;z.pos.set(v.x,0,v.z+.95);
   scene.perimeter.posts.concat(g.npcs.guards).forEach(w=>w.clock=10);
   g.hp=100;g.aim(z.pos.x,z.pos.z)
  });
  assert(await ev(()=>g.life.zone()==='Merah'));
  await until(()=>g.hp<100,3600);
  await ev(()=>g.aim(zTest.pos.x,zTest.pos.z));await press('f');await until(()=>zTest.dead>0);
  await until(()=>!zTest.dead,10000);
  assert(await ev(()=>zTest.o.root.visible&&zTest.pos.z>g.gate.z&&zTest.hp>0));
  assert(await ev(()=>labAudio.counts.pour&&labAudio.counts.shot&&labAudio.counts.bricks&&labAudio.counts.reload&&labAudio.counts.gate&&labAudio.counts.water));
  console.log('PASS Serangan zombi, respawn di luar pagar dan efek suara');
  assert.equal(await ev(()=>version),start);
  console.log('PASS Alam, jejak, pohon, sesi dan pagar',await ev(()=>[g.breaks,g.respawns,g.splashes,g.tracks]));
  assert.deepEqual(errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
