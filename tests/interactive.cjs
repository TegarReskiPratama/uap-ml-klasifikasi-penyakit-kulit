// Uji navigasi di aplikasi tanpa mengirimkan berkas ke server.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const {openLab, cloud} = require('./lab-session.cjs');
(async()=>{
 const browser=await chromium.launch({args:['--use-angle=d3d11','--enable-unsafe-swiftshader']});
 try{
  const p=await browser.newPage({viewport:{width:1440,height:900}}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  // Catat respons dari halaman pembungkus Cloud secara terpisah.
  // Tiga permintaan halaman tamu. Heap dapat berpindah host melalui HTTP 301.
  const shellFailures = new Set();
  p.on('response',r=>{
   if(r.status()<400)return;
   const u = new URL(r.url());
   const heap='https://cdn.heapanalytics.com/js/heap-.js';
   const guestHeap = u.href===heap || (u.href==='https://sdk.us.heap-api.com/js/heap-.js' &&
     r.request().redirectedFrom()?.url()===heap);
   if(cloud && r.frame()===p.mainFrame() && (
     (guestHeap && r.status()===404) ||
     (u.origin===new URL(p.url()).origin && (
      (u.pathname==='/api/v1/app/event/open' && r.status()===403) ||
      (u.pathname==='/api/v2/user/details' && r.status()===404))))) {
    shellFailures.add(r.url());
    console.warn('Streamlit shell',r.status(),u.pathname);
   } else errors.push('HTTP '+r.status()+' '+u.pathname);
  });
  p.on('console',m=>{
   if(m.type()!=='error')return;
   if(shellFailures.has(m.location().url)&&m.text().startsWith('Failed to load resource:'))return;
   errors.push(m.text().slice(0,100))
  });
  const cf=await openLab(p),q=s=>cf.locator(s).first();
  await q('#bunker').waitFor({timeout:60000});

  const ev=fn=>cf.evaluate(fn),wait=ms=>p.waitForTimeout(ms),press=k=>p.keyboard.press(k);
  const part=()=>ev(()=>{const f=scene.facility,v=f.player;return [v.x,v.y,v.z,scene.deck.mode,v.speed,data.version]});
  const result=await ev(()=>{
   const {nav,people,player,blockers,picks}=scene.facility;
   window.firstCanvas=document.querySelector('#bunker');
   const problems=[];
   for(const r of rooms){
    const goal={x:r[6],z:r[7]},path=nav.route(player,goal);
    if(!path.length||!nav.free(goal.x,goal.z,.32,true))problems.push(r[1]);
    let u=player;
    for(const v of path){
     const steps=Math.ceil(Math.hypot(v.x-u.x,v.z-u.z)/.04);
     for(let i=1;i<=steps;i++)if(!nav.free(u.x+(v.x-u.x)*i/steps,u.z+(v.z-u.z)*i/steps,.3,true)){
      problems.push([r[0],u,v]);break
     }
     u=v
    }
   }
   for(const w of people)for(const v of w.tasks)if(!nav.free(v.x,v.z,.32,true))problems.push(v.job);
   return {rooms:rooms.length,people:people.length,errors:problems,props:picks.length,
    obstacles:blockers.length,invalid:blockers.filter(o=>nav.free(o.x,o.z,.32,true)).length}
  });
  console.log('Layout',JSON.stringify(result).slice(0,570));assert.equal(result.rooms,22);assert.equal(result.invalid,0);assert.deepEqual(result.errors,[]);
  await q('#play').click();await wait(990);
  const first=await part();assert.equal(first[3],'follow');
  async function move(key,ms){
   await p.keyboard.down(key);await wait(ms);const v=await part();await p.keyboard.up(key);await wait(225);return v
  }
  const a=await move('a',360);const d=await move('d',360);
  const w=await move('w',450);const s=await move('s',420);
  console.log('WASD',[first,a,d,w,s].map(r=>[r[0].toFixed(2),r[2].toFixed(2)]));
  assert(a[0]<first[0]&&d[0]>a[0]&&w[2]<d[2]&&s[2]>w[2]);
  await press('Space');await wait(165);assert((await part())[1]>.2);await wait(800);assert.equal((await part())[1],0);
  await p.keyboard.down('Shift');const run=await move('w',555);await p.keyboard.up('Shift');assert(run[4]>3);
  const stop=await move('w',1350);assert(stop[2]>=1.7&&stop[2]<=1.86);
  console.log('Run, jump & collision',run[4].toFixed(2),stop[2].toFixed(2));
  await press('m');await q('#slant').click();await q('#above').click();
  assert.equal(await cf.locator('[data-zone]').count(),22);
  await q('[data-zone="6"]').click();await wait(300);assert.equal((await part())[3],'zone');assert(await q('#radar').isVisible());
  await press('Escape');await wait(150);
  for(const mode of ['iso','follow','third','top','orbit','wide']){await press('c');await wait(75);assert.equal((await part())[3],mode)}
  await q('#lens').click();await q('[data-mode=tour]').click();assert.equal((await part())[3],'zone');
  await q('[data-device=home]').click();await q('#guard').click();
  const outside=await ev(async()=>{
   const {posts,outside,fence}=scene.perimeter,people=scene.facility.people;
   const start=posts.map(g=>g.shots);let min=Infinity,max=-Infinity;
   const before=people.map(v=>[v.x,v.z,v.job]),jobs=new Set();
   for(let i=0;i<42;i++){
    await new Promise(r=>setTimeout(r,110));
    for(const z of outside)min=Math.min(min,z.o.root.position.z);
    for(const w of people){max=Math.max(max,w.z);if(w.role==='Kebersihan')jobs.add(w.job)}
   }
   return {min,max,fence,shots:posts.map((g,i)=>g.shots-start[i]),jobs:[...jobs],moving:people.filter((w,i)=>w.x!==before[i][0]||w.z!==before[i][1]||w.job!==before[i][2]).length}
  });
  console.log('Perimeter',outside);assert(outside.min>outside.fence&&outside.max<outside.fence&&outside.shots.every(v=>v>0)&&outside.moving>6);
  await q('#pause').click();const frozen=await ev(()=>scene.perimeter.posts.map(g=>g.clock));await wait(230);
  assert.deepEqual(frozen,await ev(()=>scene.perimeter.posts.map(g=>g.clock)));await q('#pause').click();
  await q('#play').click();await wait(500);
  assert(await ev(()=>window.firstCanvas===document.querySelector('#bunker')));assert.equal(first[5],(await part())[5]);
  // Posisi awal skenario ditetapkan lokal. Gerakan dan interaksi selanjutnya memakai keyboard.
  await ev(()=>Object.assign(scene.facility.player,{x:0,z:-4.77}));await wait(320);
  await move('w',950);assert((await part())[2]<-6.5);
  await ev(()=>Object.assign(scene.facility.player,{x:-4.5,z:-.72}));await press('e');await q('[data-act=mode-single]').waitFor();
  assert.equal(await ev(()=>active),0);
  await press('Escape');await wait(200);
  assert.deepEqual(errors,[]);console.log('PASS controls, station E, cameras, NPC, doors, map, unchanged Streamlit version');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
