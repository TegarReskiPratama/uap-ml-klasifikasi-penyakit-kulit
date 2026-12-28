"use strict";
function fieldGame(T,S,site,perimeter,doctor,lamp){
 const K=kit(T),{rim,box,lit,peg}=K,zone=precinct(T,S,K,lamp),gate=zone.gate;
 const fleet=patrolFleet(T,S,K,lamp),v=site.player,lead=site.lead;let car=fleet[0];
 const {posts,outside,fence,minZ}=perimeter;
 const actors=[...site.people,...posts,...outside, {o:doctor,role:'Profesor'}];
 const data={hp:100,ammo:12,shots:0,dances:0,breaks:0,respawns:0,splashes:0,tracks:0,driving:false,
  hit:0,flash:0,reload:0,punch:0,drink:0,gate,car,fleet,zone,actors,near:null,action:'',message:'',ttl:0};
 const snd=(name,p=v,vol=1)=>labAudio.effect(name,p.x-v.x,p.z-v.z,vol);
 const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),limit=T.MathUtils.clamp,rand=()=>Math.random()-.5;
 let now=0,shotDelay=0,invincible=0,targetYaw=null,aimTime=0,vehicleTime=0,transition=null,rest=null,coffee=false,auto=0;
 const seats=[...site.seats,{x:13.1,z:-26,angle:-Math.PI/2,kind:'seat'},{x:15.18,z:.31,angle:Math.PI,kind:'seat'}];
 const bed={x:8.55,z:-26.53,kind:'bed',angle:0},espresso={x:15.25,z:-2.65,kind:'coffee'};
 const zActors=outside.map(z=>z.o.root.position);
 for(const [i,w] of actors.entries()){
  w.zed=outside.includes(w);w.post=posts.includes(w);w.limit=w.zed?2:1;
  w.hp=w.limit;w.dead=0;w.hit=0;w.ix??=i;w.phase=i*.985;
  w.pos=w.o?w.o.root.position:w;
  w.origin={x:w.pos.x,z:w.pos.z};
  if(w.post)zone.solids.push({x:w.pos.x,z:w.pos.z,w:.51,d:.46,h:.55})
 }
 const city=districts(T,S,K,zone,lamp);
 const grid=new Map(),hash=(i,j)=>i*100+j;
 for(const b of zone.solids){
  for(let i=Math.floor((b.x-b.w)/5);i<=Math.floor((b.x+b.w)/5);i++)
   for(let j=Math.floor((b.z-b.d)/5);j<=Math.floor((b.z+b.d)/5);j++){
    const key=hash(i,j);if(!grid.has(key))grid.set(key,[]);grid.get(key).push(b)
   }
 }
 function blocked(x,z,r,y=0){
  for(let i=Math.floor((x-r)/5);i<=Math.floor((x+r)/5);i++)
   for(let j=Math.floor((z-r)/5);j<=Math.floor((z+r)/5);j++){
    const cells=grid.get(hash(i,j));if(!cells)continue;
    for(const w of cells)if(!w.off&&(w.h??4)>y&&overlaps(w,x,z,r))return true
   }
  return false
 }
 const plinths=K.batch(S);
 for(const w of posts)plinths.put(w.pos.x,.27,w.pos.z,1.02,.54,.92,0x374d5c,rim);
 plinths.flush();
 // Rotasi kendaraan memakai sumbu lokal X (lebar) dan Z (panjang).
 function bodyAt(c,x,z,r=0){
  const u=Math.cos(c.yaw),s=Math.sin(c.yaw),a=x-c.x,b=z-c.z;
  return Math.abs(a*u-b*s)<(c.width||1.09)+r && Math.abs(a*s+b*u)<(c.length||2.035)+r
 }
 const overlaps=(w,x,z,r)=>Math.abs(w.x-x)<r+w.w&&Math.abs(w.z-z)<r+w.d;
 function shutter(x,z,r){
  return Math.abs(z-12.56)<r+.12&&Math.abs(x)<r+2.33+gate.f*2.28&&Math.abs(x)+r>gate.f*2.28-.01
 }
 function worldFree(x,z,r,skip=null){
  if(Math.abs(x)>74-r||z>68-r||z< -78+r||shutter(x,z,r))return false;
  if(blocked(x,z,r))return false;
  return !fleet.some(c=>c!==skip&&bodyAt(c,x,z,r))
 }
 function outsideFree(x,z,r){
  return !(Math.abs(x)<18.98+r&&z<13+r&&z> -23.82-r)&&!(x>6.81-r&&x<14.12+r&&z<=-23&&z> -30.14-r)
 }
 function noActor(x,z,r,ignore){
  return !actors.some(w=>w!==ignore&&!w.dead&&!w.inactive&&(w.pos.x-x)**2+(w.pos.z-z)**2<(r+(w.radius||.42))**2)
 }
 function free(x,z,r=.39,ignore){
  if(!worldFree(x,z,r)||!noActor(x,z,r,ignore))return false;
  if(Math.abs(x)<3.55&&z>31.24&&z<38.64)return false;
  if(z>=12.28&&Math.abs(x)<2.22-r)return true;
  if(outsideFree(x,z,r))return true;
  return site.nav.free(x,z,r)
 }
 function canStaff(x,z,w){
  return worldFree(x,z,.34)&&!actors.some(a=>a.o&&!a.dead&&!a.inactive&&(a.pos.x-x)**2+(a.pos.z-z)**2<.8)
 }
 function solid(x,z,r=.03){
  if(!worldFree(x,z,r))return true;
  if(site.blockers.some(b=>overlaps(b,x,z,r)))return true;
  if(z<12.32&&!outsideFree(x,z,r)&&!site.nav.free(x,z,r))return true;
  return false
 }
 // Partikel tetap dialokasikan satu kali, termasuk jejak dan pecahan.
 const fragments=Array.from({length:240},()=>({life:0})),fx=K.batch(S,true);
 let cursor=0;
 function particle(x,y,z,c,g,size,life,style='brick',h=size,d=size){
  const o=fragments[cursor++%fragments.length];
  Object.assign(o,{x,y,z,c,g,size,h,d,life,max:life,style,rx:0,ry:rand()*6,
   vx:rand()*4,vz:rand()*4,vy:Math.random()*3.2+1.2});return o
 }
 function burst(w){
  const p=w.pos,corp=w.zed?0x8cad42:0xffc534,shirt=w.zed?0x586347:w.role==='Kebersihan'?0xf49c21:w.role==='Profesor'?0xdfe5ea:0x235484;
  for(let j=0;j<13;j++)particle(p.x,1.37+rand()*.7,p.z,j===0||j===4||j===5?corp:j%3?shirt:0x213246,j===0||j===6?peg:rim,j===0?.57:j===1?.68:j<4?.31:.18,1.55+Math.random()*.65,'brick',j<4?.51:.17,j===0?.57:j<4?.34:.18);
  snd('bricks',p);data.breaks++
 }
 function hit(w,n=1){
  if(w.dead||w.inactive)return;
  w.hit=.23;w.hp-=n;snd('impact',w.pos,.68);
  if(w.hp<=0){
   if(w.zed)life.kill(w);
   w.dead=5.3;w.speed=0;burst(w);
   if(w.o)w.o.root.visible=false
  }
 }
 function revive(w,dt){
  w.hit=Math.max(0,w.hit-dt);
  if(!w.dead)return false;
  if(w.dead>dt){w.dead-=dt;return true}
  let p=w.pos;
  const q=w.zed?{x:w.origin.x+rand()*3,z:17+Math.random()*6}:w.post?w.origin:w.o?p:w.home;
  if(dist(q,v)<1.2||!noActor(q.x,q.z,.48,w)||fleet.some(c=>bodyAt(c,q.x,q.z,.5))||
    w.zed&&!worldFree(q.x,q.z,.41)||!w.o&&!site.nav.free(q.x,q.z,.32)){w.dead=.25;return true}
  p.x=q.x;p.z=q.z;w.hp=w.limit;w.dead=0;
  if(w.o)w.o.root.visible=true;
  else {w.route=[];w.time=0;w.task=w.tasks.length-1}
  data.respawns++;return false
 }
 function terrain(w,p,motor=false){
  if(w.lastX==null){w.lastX=p.x;w.lastZ=p.z;return}
  const d=Math.hypot(p.x-w.lastX,p.z-w.lastZ);if(d<(motor?.58:.76))return;
  w.lastX=p.x;w.lastZ=p.z;
  const mat=zone.surface(p.x,p.z);if(d>3||p.y>.1)return;
  if(!motor)snd(mat,p,w===v?(v.speed>4?.83:.61):.09);
  if(mat==='water'){
   data.splashes++;snd('water',p,motor?.64:.34);
   particle(p.x,.044,p.z,0x80c4df,ring,1,.69,'ring')
  }
  if(mat==='mud'||mat==='water'){
   for(let i=0;i<(motor?9:4);i++){
    let k=particle(p.x+rand()*.27,.093,p.z,mat==='mud'?0x865129:0x94d6e6,box,.071,.3,'drops');
    k.vy*=.61
   }
   if(mat==='mud'){
    data.tracks++;w.foot=!(w.foot);
    for(const s of motor?[-1,1]:[w.foot?1:-1]){
     const a=motor?car.yaw:w.angle??w.o?.root.rotation.y??0,u=(motor?.84:.15)*s;
     particle(p.x+u*Math.cos(a),.046,p.z-u*Math.sin(a),0x342b21,box,.19,3.8,'print',.014,motor?.66:.31).ry=a
    }
   }
  }
 }
 const ring=new T.RingGeometry(.46,.5,22);
 function effects(dt){
  for(const o of fragments)if(o.life>0){
   o.life=Math.max(0,o.life-dt);const k=Math.min(1,o.life*2.4);
   if(o.style==='ring'){
    let d=.18+2*(1-o.life/o.max);fx.put(o.x,o.y,o.z,d,d,.012,o.c,ring,-Math.PI/2,0,0,lit);continue
   }
   if(o.style!=='print'){
    o.vy-=10.5*dt;o.y+=o.vy*dt;o.x+=o.vx*dt;o.z+=o.vz*dt;
    if(o.y<o.h/2){o.y=o.h/2;o.vy=Math.abs(o.vy)*.38;o.vx*=.62;o.vz*=.62}
    o.rx+=o.vx*dt*3;o.ry+=o.vz*dt*2
   }
   fx.put(o.x,o.y,o.z,o.size*k,o.h*k,o.d*k,o.c,o.g,o.rx,o.ry,0,o.style==='spark'?lit:K.plastic)
  }
  fx.flush()
 }
 const gun=new T.Group(),cup=new T.Group(),beam=new T.Mesh(box,new T.MeshBasicMaterial({color:0xffdd76}));
 S.add(beam);beam.visible=false;lead.chest.add(gun);lead.chest.add(cup);
 const metal=K.batch(gun),mug=K.batch(cup);
 metal.put(.255,.57,.94,.179,.19,.65,0x263443,rim);metal.put(.255,.62,1.02,.186,.101,.48,0x899dae,rim);
 metal.put(.255,.435,.769,.133,.216,.138,0x0e1925,rim);metal.flush();
 mug.put(0,0,0,.254,.257,.254,0xeedcbe,peg);mug.put(0,.13,0,.213,.01,.213,0x542d13,peg);mug.flush();
 const flash=new T.Mesh(new T.OctahedronGeometry(.205),new T.MeshBasicMaterial({color:0xffc652}));
 gun.add(flash);flash.position.set(.255,.59,1.34);
 const zzz=new T.Group();S.add(zzz);
 for(let i=0;i<3;i++){
  let text=document.createElement('canvas');text.width=text.height=64;
  const a=text.getContext('2d');a.fillStyle='#b8f9ff';a.font='bold 58px sans-serif';a.fillText('Z',8,56);
  const sprite=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(text),transparent:true}));
  sprite.position.set(.21*i,.29*i,0);sprite.scale.setScalar(.28+.08*i);zzz.add(sprite)
 }
 function info(label){data.message=label;data.ttl=1.85}
 function reload(){
  if(data.ammo===life.item.cap||data.reload)return;
  data.reload=1.18;snd('reload')
 }
 function attack(melee=false){
  if(shotDelay>0||data.reload||rest||transition||data.driving||vehicleTime)return;
  if(!melee&&!data.ammo){reload();return}
  v.pose='';data.drink=0;v.facing=targetYaw??v.facing;v.angle=v.facing;
  const dx=Math.sin(v.angle),dz=Math.cos(v.angle),range=melee?1.64:life.item.range;
  shotDelay=melee?.48:life.item.speed;aimTime=.78;
  let u=.02,victim=null;
  for(;u<range;u+=.058){
   const x=v.x+dx*u,z=v.z+dz*u;
   if(life.height>3?!clearRay(x,z,1.2+life.height*(1-u/range)):solid(x,z))break;
   victim=actors.find(w=>!w.dead&&!w.inactive&&(w.pos.x-x)**2+(w.pos.z-z)**2<(melee?.62:(w.radius||.41)+.085)**2);
   if(victim)break
  }
  if(melee){data.punch=.34;snd('melee')}
  else{
   data.shots++;data.ammo--;data.flash=.105;
   beam.position.set(v.x+dx*u/2,1.37+v.y+life.height*.5,v.z+dz*u/2);beam.rotation.set(Math.atan2(life.height,u),v.angle,0,"YXZ");beam.scale.set(.028,.028,Math.hypot(u,life.height));snd('shot')
  }
  if(victim)hit(victim,melee?2:life.item.power);
  if(u<range)for(let j=0;j<6;j++)particle(v.x+dx*u,1.27,v.z+dz*u,0xffc369,box,.072,.29,'spark')
 }
 function approach(){
  if(data.driving&&Math.abs(car.z-13)<6&&Math.abs(car.x)<3.2&&!gate.open)return {label:'Keluar · T buka gerbang',kind:'drive'};
  if(data.driving)return {kind:'exit',label:'Turun · '+car.title};
  if(rest)return {kind:'rise',label:rest.kind==='bed'?'Bangun':'Berdiri'};
  if(transition||vehicleTime)return null;
  if(Math.abs(v.x)<3.18&&Math.abs(v.z-gate.z)<2.08)return {kind:'gate',label:gate.open?'Tutup gerbang':'Buka gerbang'};
  const vehicle=nearestVehicle();
  if(vehicle)return {kind:'car',vehicle,label:'Naik '+vehicle.title};
  const activity=life.approach();if(activity)return activity;
  if(Math.abs(v.x-bed.x)<1.85&&Math.abs(v.z-bed.z)<2.05)return {...bed,label:'Tidur'};
  const chair=seatNear();
  if(chair&&dist(chair,v)<1.32&&(coffee||dist(espresso,v)>1.39))return {...chair,label:coffee?'Duduk & minum kopi':'Duduk'};
  if(dist(espresso,v)<1.68)return {...espresso,label:'Ambil kopi'};
  if(chair)return {...chair,label:'Duduk'};
  return null
 }
 function nearestVehicle(){return fleet.filter(c=>bodyAt(c,v.x,v.z,c.bike?.86:1.05)).sort((a,b)=>dist(a,v)-dist(b,v))[0]}
 function seatNear(){return seats.concat(city.actions.filter(q=>q.kind==="seat")).filter(q=>dist(q,v)<1.64&&noActor(q.x,q.z,.34)&&clearTo(q)).sort((a,b)=>dist(a,v)-dist(b,v))[0]}
 function clearTo(q){
  for(let j=.1;j<.65;j+=.14){
   const x=v.x+j*(q.x-v.x),z=v.z+j*(q.z-v.z);
   if(site.blockers.some(b=>b.h>2.3&&overlaps(b,x,z,.09)))return false
  }
  return true
 }
 function occupied(){
  return Math.abs(v.x)<2.94&&Math.abs(v.z-12.56)<.79||[-2,-1,0,1,2].some(x=>fleet.some(c=>bodyAt(c,x,12.56,.32)))
 }
 function toggleGate(){
  if(gate.open&&occupied()){info('Kosongkan jalur gerbang');return}
  gate.open=!gate.open;snd('gate');info(gate.open?'Gerbang dibuka':'Gerbang ditutup')
 }
 function pose(q){
  if(transition||vehicleTime||v.y>.035)return;
  if(!rest&&q&&(q.kind==='bed'||clearTo(q))){
   rest={...q,back:{x:v.x,z:v.z,angle:v.angle}};v.pose=q.kind;v.facing=q.angle;
   transition={from:{x:v.x,z:v.z},to:q,time:0,in:true};
   if(q.kind==='seat'&&coffee){data.drink=3.2;coffee=false}
   snd(q.kind==='seat'?'seat':'sleep')
  }else if(rest){
   const dst=safeSpot(rest.back.x,rest.back.z);
   if(!dst)return info('Tunggu jalan kosong');
   transition={from:{x:v.x,z:v.z},to:dst,time:0,in:false};snd('seat')
  }
 }
 function safeSpot(x,z){
  for(let r=0;r<=2.41;r+=.32)for(let j=0;j<12;j++){
   const a=j*Math.PI/6,q={x:x+r*Math.cos(a),z:z+r*Math.sin(a)};
   if(free(q.x,q.z,.41))return q
  }
 }
 function handle(k,pick){
  if(vehicleTime||transition)return true;
  if(life.handle(k))return true;
  if(k==='f'&&(data.driving||nearestVehicle()))k='e';
  if(data.driving){
   if(k==='e'){
    if(Math.abs(car.v)>.35){info('Rem dahulu · Spasi');return true}
    const q=safeSpot(car.x-1.73*Math.cos(car.yaw),car.z+1.73*Math.sin(car.yaw));
    if(!q){info('Pintu terhalang');return true}
    car.v=0;car.exit=q;vehicleTime=-1;snd('door')
   }
   if(k==='t'){
    if(Math.abs(car.z-13)<6&&Math.abs(car.x)<3.2)toggleGate();
    else info('Dekati gerbang depan')
   }
   if(k==='h')snd('horn');
   if(k==='l')car.lights=!car.lights;
   if(k==='b'){
    if(car.kind===0||car.kind===1||car.kind===3||car.title==='Motor polisi')car.siren=!car.siren;
    else info('Tanpa sirene')
   }
   if(k==='e'||k===' ')return k==='e';
   return !['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(k)
  }
  if(k==='t'){
   if(Math.abs(v.x)<3.2&&Math.abs(v.z-gate.z)<3.2)toggleGate();
   else info('Dekati gerbang depan');
   return true
  }
  if(k==='e'||k==='x'){
   const q=approach();
   if(rest)pose();
   else if(k==='x'){const seat=seatNear();if(seat)pose(seat);else info('Dekati kursi kosong')}
   else if(q?.kind==='gate')toggleGate();
   else if(q?.kind==='car'){data.car=car=q.vehicle;life.ride(car);car.entry={x:v.x,z:v.z};vehicleTime=1;v.pose='';snd('door')}
   else if(q?.kind==='coffee'){coffee=true;data.drink=2.64;v.facing=Math.PI;v.pose='';snd('pour');info('Kopi siap · X di dekat kursi')}
   else if(q&&q.kind!=='seat'&&q.kind!=='bed')life.use(q);
   else if(q)pose(q);
   else if(!pick){
    const w=actors.find(o=>!o.dead&&!o.inactive&&!o.zed&&dist(v,o.pos)<1.8);
    if(!w)return false;
    w.facing=Math.atan2(v.x-w.pos.x,v.z-w.pos.z);w.greet=1.7;
    info(w.role+' · '+(w.job||'Siaga'));site.action('wave',w.pos);snd('radio')
   }else return false;
   return true
  }
  if(rest)return true;
  if(k==='q'||k==='f'){attack(k==='f');return true}
  if(k==='r'){reload();return true}
  if(k==='g'){
   if(v.pose==='dance')v.pose='';
   else {v.pose='dance';data.dances++;info(['Santai','Selebrasi','Kemenangan','Kocak','Robot','Groove'][(data.dances-1)%6])}
   return true
  }
  if(k===' '&&!v.y)snd('jump');
  return false
 }

 function fits(c,owner=fleet.includes(c)?c:car){
  for(let j=-5;j<=5;j++)for(let i=-2;i<=2;i++){
   const a=i*(owner.bike?.17:.477),b=j*(owner.bike?.243:.389),cs=Math.cos(c.yaw),sn=Math.sin(c.yaw);
   const x=c.x+a*cs+b*sn,z=c.z-a*sn+b*cs;
   if(!worldFree(x,z,.185,owner)||!outsideFree(x,z,.18)&&(z<7.04||Math.abs(x)>18.39)||
    actors.some(w=>!w.zed&&!w.dead&&!w.inactive&&(x-w.pos.x)**2+(z-w.pos.z)**2<.44))return false
  }
  return true
 }
 function drive(dt,side,fw,brake){
  car.steer+=(side-car.steer)*(1-Math.exp(-9*dt));
  car.brake=brake||fw*car.v<0;
  const force=brake?23:fw===0?4.7:fw*car.v<0?15:7.7;
  car.v+=(fw&&!brake?fw: -Math.sign(car.v))*Math.min(force*dt,fw&&!brake?100:Math.abs(car.v));
  car.v=limit(car.v,-6,car.cycle?6:car.bike?17:13);
  const n=Math.ceil(Math.abs(car.v)*dt/.088)||1;
  for(let j=0;j<n;j++){
   const step=car.v*dt/n,a=car.yaw-limit(step*.31,-dt*2.5/n,dt*2.5/n)*car.steer;
   const next={width:car.width,length:car.length,x:car.x+Math.sin(a)*step,z:car.z+Math.cos(a)*step,yaw:a};
   if(!fits(next)){if(Math.abs(car.v)>1)snd('impact');car.v=0;break}
   for(const z of actors)if(z.zed&&!z.dead&&!z.inactive&&bodyAt(next,z.pos.x,z.pos.z,.37)){
    if(Math.abs(car.v)>2.15)hit(z,z.limit);
    else{
     // Dorong pelan ke ruang kosong. Kalau terjepit antara benda padat, berhenti.
     const x=z.pos.x+Math.sin(a)*Math.sign(step)*.14,h=z.pos.z+Math.cos(a)*Math.sign(step)*.14;
     if(!step||!z.newActor&&(h<minZ||h>23.55)||!outsideFree(x,h,.47)||!worldFree(x,h,.39)||bodyAt(next,x,h,.37)||!noActor(x,h,.42,z)){
      car.v=0;info('Mundur atau belok');return
     }
     z.pos.x=x;z.pos.z=h;z.hit=.24
    }
   }
   Object.assign(car,next);car.dist+=step
  }
  if(Math.abs(car.v)>2)terrain(car,car,true);
  if(car.brake&&Math.abs(car.v)>4&&now>auto){auto=now+.5;snd('tyre')}
  if(Math.abs(car.v)>6&&zone.surface(car.x,car.z)!=='water')particle(car.x-1.85*Math.sin(car.yaw),.15,car.z-1.85*Math.cos(car.yaw),0x806a52,box,.09,.19,'drops')
 }
 function vehicle(dt){
  const enter=vehicleTime>0;
  let f=vehicleTime?1-Math.abs(vehicleTime):1;
  const k=T.MathUtils.smoothstep(f,.17,.83),p=enter?car.entry:car.exit;
  const a=car.yaw,m=enter?k:1-k;
  car.opening=vehicleTime?Math.sin(f*Math.PI):0;
  const destX=car.x-(car.bike?0:.377)*Math.cos(a),destZ=car.z+(car.bike?0:.377)*Math.sin(a);
  if(vehicleTime){
   v.x=p.x+(destX-p.x)*m;v.z=p.z+(destZ-p.z)*m;v.sit=m;
   vehicleTime=Math.sign(vehicleTime)*Math.max(0,Math.abs(vehicleTime)-dt*1.37);
   if(!vehicleTime){data.driving=enter;if(!enter)car.siren=false;car.opening=0}
  }else{v.x=destX;v.z=destZ;v.sit=1}
  v.facing=a;v.speed=0;v.inCar=v.sit
 }
 function zombies(dt){
  for(const w of outside){
   if(w.dead)continue;
   const {pos:p,o}=w,prey=outsideFree(v.x,v.z,.14)&&dist(v,p)<11,near=dist(v,p)<1.08;
   const a=prey?Math.atan2(v.x-p.x,v.z-p.z):Math.atan2(w.origin.x+3.1*Math.sin(now*.39+w.phase)-p.x,17.5+4.03*Math.sin(.327*now+w.phase*2)-p.z);
   if(prey&&near&&!invincible&&!data.driving&&!vehicleTime&&!rest){
    damage(10)
   }
   let speed=w.hit>0?-1.27:prey?1.36:.71;
   for(const q of [0,.91,-.91,1.58,-1.58]){
    const x=p.x+Math.sin(a+q)*speed*dt,z=p.z+Math.cos(a+q)*speed*dt;
    if(!worldFree(x,z,.413)||!outsideFree(x,z,.47)||z<minZ||z>23.55||!noActor(x,z,.42,w)||Math.hypot(v.x-x,v.z-z)<.85)continue;
    p.x=x;p.z=z;w.phaseStep=(w.phaseStep||0)+dt*speed*6;terrain(w,p);break
   }
   const phase=(w.phaseStep||0)+w.phase;
   o.root.rotation.y+=Math.atan2(Math.sin(a-o.root.rotation.y),Math.cos(a-o.root.rotation.y))*Math.min(1,dt*6);
   o.chest.rotation.x=.24-1.4*w.hit+.051*Math.sin(phase);
   o.hip.position.y=.91+.03*Math.cos(phase*2);o.head.rotation.y=.22*Math.sin(now+w.phase);
   for(const {thigh,s} of o.legs)thigh.rotation.x=s*.38*Math.sin(phase);
   for(const {upper,s} of o.arms)upper.rotation.x=-1.32+.18*s*Math.sin(phase)
  }
 }
 const from=new T.Vector3(),to=new T.Vector3(),line=new T.Vector3();
 function defend(dt){
  for(const [i,g] of posts.entries()){
   g.bolt.visible=g.glare.visible=false;if(g.dead)continue;
   g.clock-=dt;
   if(g.clock<=0){
    let best=15;g.target=-1;
    for(const [j,z] of outside.entries()){
     if(z.dead)continue;
     const d=dist(z.pos,g.pos);
     if(d>=best)continue;
     // Tembakan penjaga melewati bagian atas pagar dari panggung.
     let blocked=false;
     for(let k=.08;k<1;k+=.06){
      const x=g.pos.x+(z.pos.x-g.pos.x)*k,h=g.pos.z+(z.pos.z-g.pos.z)*k;
      if(fleet.some(c=>bodyAt(c,x,h,.07))||Math.hypot(x-v.x,h-v.z)<.5||
         (Math.abs(h-13)<.46&&Math.abs(Math.abs(x)-2.46)<.4)){blocked=true;break}
     }
     if(!blocked){g.target=j;best=d}
    }
    g.clock=1.68+i*.14;
    if(g.target>=0){g.shots++;g.fired=now;hit(outside[g.target]);snd('shot',g.pos,.32)}
   }
   const z=outside[g.target];if(!z)continue;
   const age=now-(g.fired??-20);
   g.o.root.rotation.y=Math.atan2(z.pos.x-g.pos.x,z.pos.z-g.pos.z);
   g.o.chest.rotation.x=-.095*Math.max(0,1-age*6);
   for(const {upper,s} of g.o.arms)upper.rotation.x=-1.22+.14*s;
   if(age<.118){
    g.o.muzzle.getWorldPosition(from);to.set(z.pos.x,1.52,z.pos.z);
    g.bolt.visible=g.glare.visible=true;g.glare.position.copy(from);line.subVectors(to,from);
    g.bolt.position.copy(from).addScaledVector(line,.5);g.bolt.scale.set(.028,.028,line.length());g.bolt.lookAt(to)
   }
  }
 }
 function damage(n){
  if(data.driving||vehicleTime||invincible||rest||life.lock||life.zone()==="Hijau"||life.state.mode==='Riset'||!life.follow)return;
  invincible=1.7;data.hp=Math.max(0,data.hp-n);data.hit=.23;snd('impact');
  if(!data.hp){burst({pos:v});Object.assign(v,safeSpot(0,5.73)||v);data.hp=100;invincible=4;info('Kembali ke lab')}
 }
 function clearRay(x,z,y){return !blocked(x,z,.05,y)&&!shutter(x,z,.04)&&!fleet.some(c=>bodyAt(c,x,z,.04))}
 const api={outside,hit,bodyAt,worldFree,noActor,dist,snd,outsideFree,terrain,damage,clearRay,safeSpot,info,free,
  busy:()=>!!(rest||vehicleTime||transition||v.y||data.driving)};
 const life=data.life=cityLife(T,S,K,city,data,v,api);
 const npcs=data.npcs=districtActors(T,S,K,city,data,v,api);
 data.city=city;
 function frame(t,dt,walking,side,fw,keys){
  now=t;
  const playing=walking&&dt>0&&!labConsole.blocked();
  if(!playing){side=fw=0;keys=new Set()}
  data.ttl-=dt;
  invincible=Math.max(0,invincible-dt);shotDelay-=dt;aimTime-=dt;
  if(data.reload&&data.reload<=dt)data.ammo=life.item.cap;
  if(data.drink>1.13&&data.drink-dt<=1.13)snd('sip');
  if(data.drink>0&&data.drink<=dt&&rest?.kind==='seat')snd('cup');
  for(const key of ['flash','reload','punch','hit','drink'])data[key]=Math.max(0,data[key]-dt);
  if(transition){
   const u=transition;u.time=Math.min(1,u.time+dt*1.8);
   const a=T.MathUtils.smoothstep(u.time,0,1);
   v.x=u.from.x+(u.to.x-u.from.x)*a;v.z=u.from.z+(u.to.z-u.from.z)*a;
   v[rest.kind==='bed'?'sleep':'sit']=u.in?a:1-a;
   if(u.time===1){if(!u.in){v.pose='';rest=null}transition=null}
  }
  if(data.driving||vehicleTime){
   if(data.driving&&!vehicleTime){if(playing)drive(dt,side,fw,keys.has(' '));else car.v=0}
   vehicle(dt)
  }
  life.tick(t,dt,walking,playing,keys);
  if(playing&&keys.has('q')&&(!life.lock||life.tower))attack();
  if(side||fw){if(v.pose==='dance')v.pose='';if(!keys.has('q'))targetYaw=null}
  if(gate.f>.01&&!gate.open&&occupied())gate.open=true;
  for(const w of actors)if(!w.newActor)revive(w,dt);
  city.update(t,dt,v,data,life);npcs.tick(t,dt,life);
  if(dt){zombies(dt);defend(dt)}
  if(data.hp<100&&life.zone()==="Hijau"&&dt>0)data.hp=Math.min(100,data.hp+dt*2);
  for(const c of fleet)c.draw(dt,t);
  zone.update(t,dt,[v,...zActors]);effects(dt);
  if(v.speed>.1&&!rest&&!vehicleTime)terrain(v,v);
  for(const w of site.people)if(w.speed>.1&&!w.dead)terrain(w,w);
  if(v.y>0)v.airborne=true;
  if(!v.y&&v.airborne){snd('land');v.airborne=false;v.land=.16}
  v.land=Math.max(0,(v.land||0)-dt);
  data.near=approach();
  const watch=actors.some(z=>z.zed&&!z.inactive&&!z.dead&&dist(z.pos,v)<6);
  const loc=data.driving?7:v.z>28&&v.z<43&&Math.abs(v.x)<21?(v.x<7?8:9):rest?.kind==='bed'||v.z< -23&&v.x>7&&v.x<14?6:
   v.x>12&&v.z> -5&&v.z<.92?5:outsideFree(v.x,v.z,.3)?watch?3:4:v.z>7?2:v.x< -12&&v.z>1?0:1;
  data.loc=loc;
  labAudio.update(t,dt,playing?loc:1,playing?data:null,v);
  return !!(data.driving||vehicleTime||transition||rest||life.lock||!playing)
 }
 function animate(t){
  const {hip,chest,head,arms,legs}=lead;
  const sit=v.sit||0,sleep=v.sleep||0;
  hip.rotation.x=-sleep*Math.PI/2;hip.rotation.z=0;
  hip.position.y+=sit*(.095+.42*(v.inCar||0))+sleep*(.422+.021*Math.sin(t*2))-(v.land||0)*.74;
  chest.rotation.z=0;chest.rotation.y=0;head.rotation.x=0;
  lead.root.scale.setScalar(.94-(v.inCar||0)*.305);
  lead.root.children.filter(o=>o.isMesh&&o.material?.transparent).forEach(o=>o.visible=!(sit||sleep));
  for(const {thigh,s} of legs)if(sit)thigh.rotation.x=-1.46*sit;
  for(const {upper,elbow,s} of arms){
   if(sit)upper.rotation.x=-(v.inCar?1.3:.63)*sit;
   if(data.reload){upper.rotation.x=-1.12+s*.27*Math.cos(data.reload*9);elbow.rotation.x=-1.05}
   if(aimTime>0&&!data.punch){upper.rotation.x=-1.27-data.flash*2;upper.rotation.z=.08*s;elbow.rotation.x=-.54}
   if(data.punch&&s===1)upper.rotation.x=-1.83*Math.sin(data.punch*9);
   if(data.drink>0&&s===1){upper.rotation.x=-1.33;elbow.rotation.x=-1.56}
  }
  if(data.punch)chest.rotation.y=-.55*Math.sin(data.punch*9);
  if(v.pose==='dance'){
   const ix=(data.dances-1)%6,a=t*[5,7,4,8,6,3][ix],sn=Math.sin(a),cs=Math.cos(a);
   chest.rotation.z=ix===4?Math.round(sn)*.22:sn*.28;hip.rotation.z=cs*.098;
   chest.rotation.y=cs*.41;head.rotation.x=sn*.22;
   hip.position.y+=Math.abs(sn)*[.09,.22,.12,.18,.034,.062][ix];
   for(const {upper,s,elbow} of arms){
    upper.rotation.x=ix===4?Math.round(sn+s)*.72-1:-(ix===1||ix===2?2.39:.9)+s*sn*.83;
    upper.rotation.z=s*(.46+.38*cs);elbow.rotation.x=-.93+.42*sn
   }
   for(const {thigh,s} of legs)thigh.rotation.x=s*sn*(ix===3?.82:.31)
  }
  gun.visible=walkingGun();gun.rotation.x=data.reload?.58:-data.flash*.89;
  flash.visible=beam.visible=data.flash>0;
  cup.visible=(data.drink>0||coffee)&&!data.driving&&!sleep&&!gun.visible&&!data.punch&&v.pose!=='dance';
  cup.position.set(.33,data.drink?.81+.095*Math.sin(t*6):.12,data.drink?.43:.35);cup.rotation.x=data.drink?-.63:0;
  life.animate(t,lead,cup,gun);zzz.visible=sleep>.7;zzz.position.set(v.x+.28,1.84+.072*Math.sin(2*t),v.z-1.12)
 }
 function walkingGun(){return !data.driving&&!rest&&!data.punch&&(data.reload>0||aimTime>0)}
 return Object.assign(data,{frame,animate,free,solid,canStaff,handle,approach,seatNear,fits,bodyAt,
  aim(x,z){if(!data.driving&&!rest&&Math.hypot(x-v.x,z-v.z)>.35){targetYaw=Math.atan2(x-v.x,z-v.z);v.facing=targetYaw;aimTime=1.65}},
  isDriving:()=>data.driving||!!vehicleTime,dispose(){K.dispose();ring.dispose()}})
}
