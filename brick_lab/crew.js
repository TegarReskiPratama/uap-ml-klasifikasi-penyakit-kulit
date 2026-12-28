"use strict";
// Jadwal berulang. Titik tugas selalu berupa posisi berdiri di lantai.
function roster(){
 const people=[];
 function add(role,...tasks){
  const k=people.length;
  tasks=tasks.map(([x,z,job,dir=Math.PI])=>({x,z,job,dir}));
  const {x,z,job,dir}=tasks[0];
  people.push({role,x,z,ix:k,angle:dir,facing:dir,task:0,steps:k,speed:0,route:[],tasks,time:3.2+k%4,blocked:0,job,home:{x,z}})
 }
 add('Kebersihan',[-10.5,2,'Menyapu'],[-10.5,-3.5,'Mengepel'],[-10.5,-4,'Ambil alat',0],[-10.5,2,'Dorong troli'],[-10.5,-4,'Dorong troli']);
 add('Kebersihan',[10.5,-8,'Mengepel'],[10.5,-13,'Menyapu'],[10.5,-15,'Ambil alat',0],[10.5,-8,'Dorong troli'],[10.5,-15,'Dorong troli']);
 add('Kebersihan',[14.75,-20.27,'Lap peralatan'],[15.5,-20.26,'Lap meja'],[14.75,-18.95,'Angkut sampah',-1.02],[15.55,-19,'Menyapu'],[15.3,-20.22,'Ambil alat']);
 add('Kebersihan',[-16.44,-7.91,'Lap kaca'],[-15.2,-7.97,'Lap komputer'],[-14.37,-6.8,'Mengepel']);
 add('Polisi',[-10.73,7.84,'Radio'],[-10.43,9.97,'Jaga akses',0],[-10.5,4,'Patroli',0],[-10.73,7.84,'Radio']);
 add('Keamanan',[.72,-8,'Periksa kartu',0],[.72,-16,'Patroli'],[.73,-18.8,'Radio'],[.61,-9.2,'Jaga akses',0]);
 add('Polisi',[-15,4.13,'Radio'],[-14,5.65,'Membaca laporan'],[-10.7,4,'Patroli']);
 add('Keamanan',[-4.79,-19.47,'Jaga B-07'],[-2.67,-19.76,'Periksa kartu',-1.57],[-3.5,-19.48,'Radio']);
 add('Keamanan',[3.71,-14.87,'Pantau CCTV'],[3.48,-14.14,'Radio'],[5.68,-14.89,'Mengetik']);
 add('Keamanan',[-15,-2,'Pantau CCTV'],[-13.26,-1.83,'Periksa kartu',1.57]);
 add('Teknisi',[4.92,-8.95,'Periksa rak'],[6.75,-8.92,'Servis'],[3.65,-8.95,'Mengetik']);
 add('Teknisi',[4.26,-20.12,'Servis'],[5.65,-20.12,'Periksa kabel'],[3.58,-20.12,'Servis']);
 add('Resepsionis',[-4.35,-9.1,'Mengetik'],[-3.63,-9.09,'Periksa kartu'],[-4.77,-9.1,'Sambut tamu',0]);
 add('Warga',[-3.96,-7.62,'Mengantre'],[-2.93,-8.93,'Mengobrol',-1.57],[-.62,-9.32,'Membaca']);
 add('Warga',[15.16,4.26,'Menunggu',0],[15.16,4.26,'Membaca',0],[15.16,5.46,'Mengobrol',1.57]);
 add('Warga',[16.5,5.46,'Mengobrol',-1.57],[16.5,4.37,'Membaca'],[13.31,4,'Mengantre',1.57]);
 add('Warga',[10.67,3.89,'Membaca',1.57],[14.2,5.52,'Menunggu'],[10.67,6.55,'Mengobrol']);
 add('Peneliti',[-4.6,-14.56,'Memeriksa sampel'],[-6.37,-14.61,'Mengetik'],[-3.36,-14.55,'Mengoperasikan mesin']);
 add('Peneliti',[-5.21,-.62,'Memeriksa sampel'],[-4.52,-.67,'Mengetik'],[-5.76,.69,'Mikroskop',0]);
 add('Analis',[4.4,-.62,'Mengetik'],[5.25,.31,'Periksa grafik',0],[3.21,-.61,'Membaca']);
 add('Arsiparis',[5.75,5.49,'Mengetik'],[3.9,5.36,'Katalog'],[3.16,6.22,'Membaca']);
 add('Peneliti',[-15.71,-20.33,'Mengetik'],[-14,-20.18,'Periksa grafik'],[-15.3,-19,'Membaca laporan']);
 add('Analis',[-15.67,-14.25,'Mengetik'],[-14.16,-14.11,'Memeriksa sampel'],[-15.7,-13.2,'Membaca']);
 add('Karyawan',[14.7,-14.24,'Mengetik'],[15.95,-14.2,'Bawa dokumen'],[13.12,-6.84,'Diskusi',1.57]);
 add('Profesor',[15.24,-7.69,'Diskusi',0],[15.24,-7.69,'Membaca laporan'],[15.24,-7.69,'Diskusi',0]);
 add('Karyawan',[15.24,-6.32,'Diskusi'],[16.63,-6.31,'Membaca'],[14.77,-6.55,'Diskusi']);
 add('Karyawan',[15.26,-1.63,'Ambil kopi'],[15.26,-.86,'Membaca',0],[16.26,-.75,'Istirahat',-1.57]);
 add('Karyawan',[-13.53,-20.12,'Bawa sampel'],[-10.56,-19.99,'Bawa sampel'],[-13.53,-14.23,'Bawa sampel']);
 add('Barista',[15.17,-4.39,'Seduh kopi',0],[14.27,-4.4,'Ambil kopi',0]);
 add('Medis',[-2.91,-14.48,'Membaca laporan'],[-3.15,-13.16,'Diskusi',0]);
 return people
}
function shiftSystem(T,S,bounds,doors,picks){
 const player={x:0,z:5.93,y:0,vy:0,steps:0,speed:0,angle:Math.PI,facing:Math.PI,until:0,pose:''};
 const nav=footpaths(bounds,doors),people=roster(),K=kit(T),lead=leadResearcher(T,S),render=drawStaff(T,S,K,lead);
 const marker=new T.Mesh(new T.OctahedronGeometry(.155),new T.MeshBasicMaterial({color:0x44fff2}));S.add(marker);
 const sim={area:{nav},nav,people,player},all=[...people,player];let now=0;
 function move(dx,dz,dt){
  let x=player.x,z=player.z;
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.075));
  for(let i=0;i<n;i++){
   if(sim.game?sim.game.free(x+dx/n,z):nav.free(x+dx/n,z))x+=dx/n;
   if(sim.game?sim.game.free(x,z+dz/n):nav.free(x,z+dz/n))z+=dz/n
  }
  const d=Math.hypot(x-player.x,z-player.z);
  if(d>.0001){
   player.facing=Math.atan2(x-player.x,z-player.z);if(player.pose!=='wave')player.pose='';
   player.x=x;player.z=z;player.steps+=d*4.75
  }
  player.speed=dt?d/dt:0
 }
 function action(pose='use',point){
  player.pose=pose;player.until=now+1.26;
  if(point)player.facing=Math.atan2(point.x-player.x,point.z-player.z)
 }
 function tick(t,dt,mode,guide){
  marker.position.set(player.x,player.y+(sim.game?.life?.height||0)+2.73+.063*Math.sin(3*t),player.z);marker.rotation.y=t*1.9;marker.visible=mode!=='portrait';
  now=t;sim.guide=guide.position;
  if(!['follow','third','top','orbit'].includes(mode))player.speed=0;
  if(dt){
   player.vy-=18*dt;player.y=Math.max(0,player.y+dt*player.vy);
   if(!player.y)player.vy=0;
   if(!player.speed&&player.pose==='use'&&t>player.until)player.pose='';
   workShift(sim,dt)
  }
  for(const d of doors){
   const near=all.some(v=>!v.dead&&Math.abs(v.z-d.z)<(d.side?1.62:2.15)&&Math.abs(v.x-d.x)<(d.side?1.94:1.81));
   if(!d.near&&near&&!player.sleep&&!player.sit&&Math.hypot(player.x-d.x,player.z-d.z)<2.26){
    action('wave');labAudio.effect('door',d.x-player.x,d.z-player.z,.37)
   }
   d.near=near;
   d.travel+=((near||d.hold?1:0)-d.travel)*(dt?1-Math.exp(-dt*7.5):0);
   if(d.side)continue;
   d.panels[0].position.x=-.72-d.travel*1.44;d.panels[1].position.x=.72+d.travel*1.44
  }
  render.tick(t,dt,sim);sim.game?.animate(t);if(sim.game?.isDriving()||player.sleep)marker.visible=false
 }
 tick(0,0,'iso',lead.root);
 return {sim,move,action,tick,player,people,nav,lead,dispose(){K.dispose()}}
}
function workShift(sim,dt){
 const {area,people,player}=sim,{nav}=area;
 for(const w of people){
  if(w.dead)continue;
  if(w.greet>0){w.greet-=dt;w.speed=0;continue}
  w.time-=dt;
  if(!w.route.length&&w.time<=0){
   w.task=(w.task+1)%w.tasks.length;
   const dest=w.tasks[w.task];
   w.route=nav.route(w,dest);w.job=['Dorong troli','Bawa dokumen','Bawa sampel'].includes(dest.job)?dest.job:'Berjalan';
   w.time=1
  }
  const b=w.route[0];
  if(!b){w.speed=0;continue}
  const dx=b.x-w.x,dz=b.z-w.z,d=Math.hypot(dx,dz);
  if(d<.045){
   w.route.shift();
   if(!w.route.length){
    w.job=w.tasks[w.task].job;w.time=2.5+(w.ix%3)+Math.random()*2;
    w.facing=w.tasks[w.task].dir;w.speed=0
   }
   continue
  }
  const speed=(.92+.086*(w.ix%6)),f=Math.min(d,dt*speed)/d;
  const can=(x,z)=>nav.free(x,z,.31)&&(!sim.game||sim.game.canStaff(x,z,w))&&Math.hypot(player.x-x,player.z-z)>.84&&!people.some(o=>o!==w&&!o.dead&&(o.x-x)**2+(o.z-z)**2<.68);
  let x=w.x+dx*f,z=w.z+dz*f;
  if(!can(x,z)){
   w.blocked+=dt;w.speed=0;
   if(w.blocked<.54)continue;
   const side=w.ix%2?1:-1;
   x=w.x+dz*f*side;z=w.z-dx*f*side;
   if(w.blocked>2){w.route=[];w.time=0;w.blocked=0;continue}
   if(!can(x,z))continue
  }else w.blocked=0;
  w.steps+=Math.hypot(x-w.x,z-w.z)*7;w.speed=speed;w.facing=Math.atan2(x-w.x,z-w.z);w.x=x;w.z=z;
 }
}
function drawStaff(T,S,K,lead){
 const people=K.batch(S,true),draw=people.put,{box,peg,rim,ball}=K;
 const gold=0xffca26,ink=0x17283b,white=0xeaf1f3,blue=0x2b5fab,teal=0x178b89;
 const shadow=new T.MeshBasicMaterial({color:0x162739,transparent:true,opacity:.2,depthWrite:false});
 const colors={Barista:0x7d3d25,Medis:0x48a7ad,Profesor:white,Peneliti:0xe2edee,Teknisi:0x49637e,Arsiparis:0xb45e36,Polisi:0x163b79,Keamanan:0x23354a,Karyawan:teal,Resepsionis:0x683d89,Analis:0x3878ad,Kebersihan:0xf5a333};
 const patches=simPatches();
 function simPatches(){
  const c=document.createElement('canvas');c.width=192;c.height=80;
  const p=c.getContext('2d');p.fillStyle='#11202d';p.fillRect(0,0,192,80);p.fillStyle='white';p.font='bold 54px Arial';p.fillText('R.P.D.',14,59);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  return new T.MeshBasicMaterial({map})
 }
 const spin=(q,d,k)=>q+Math.atan2(Math.sin(d-q),Math.cos(d-q))*k;
 function tick(t,dt,sim){
  const v=sim.player;
  const step=Math.sin(v.steps)*Math.min(1,v.speed*.48),sit=false,air=v.y>.02;
  const k=1-Math.exp(-dt*13);
  v.angle=spin(v.angle,v.facing,k);
  lead.root.position.set(v.x,v.y+.04,v.z);lead.root.rotation.y=v.angle;
  lead.hip.position.y=sit?.54:.844+Math.abs(step)*.056+.009*Math.sin(3*t);
  lead.chest.rotation.x=sit?.09:Math.min(.19,v.speed*.034);
  lead.head.rotation.y=.09*Math.sin(1.75*t);
  for(const {thigh,s} of lead.legs)thigh.rotation.x=sit?-1.53:air?-.54+s*.33:s*step*.74;
  for(const {upper,elbow,s} of lead.arms){
   upper.rotation.x=air?-2.35:sit?-.94+.16*Math.sin(t*6+s):t<v.until?(v.pose==='wave'?-2.55:-1.23+.11*Math.sin(t*13+s)):-.1-s*.68*step;
   upper.rotation.z=.16*s+(v.pose==='wave'&&v.until>t?.32*Math.sin(t*9):0);elbow.rotation.x=-.35
  }
  shadow.opacity=visualOptions.settings.shadow*(visualOptions.settings.ao?.105:.053);
  if(sit){
   draw(v.x,.22,v.z,.22,.42,.22,ink,peg);
   draw(v.x,.37,v.z,.68,.11,.59,teal,rim,0,v.angle)
  }
  for(const w of sim.people){
   if(w.dead)continue;
   const job=w.greet>0?"Sambut tamu":w.job,clock=t*2.8+w.ix*2.38,walk=w.speed>0;
   w.angle=spin(w.angle,w.facing??Math.PI,k);
   const sn=Math.sin(w.angle),cs=Math.cos(w.angle);
   const bounce=walk?.038*Math.abs(Math.sin(w.steps)):.012*Math.sin(clock);
   function part(x,y,z,a,b,d,c,g=box,rx=0,rz=0){
    // Rotate an articulated part about the figure's vertical axis.
    const scale=1.29;
    draw(w.x+scale*(x*cs+z*sn),scale*y+bounce,w.z+scale*(z*cs-x*sn),a*scale,b*scale,d*scale,c,g,rx,w.angle,rz)
   }
   const role=w.role,cap=['Polisi','Keamanan','Kebersihan'].includes(role);
   const jacket=colors[role]||[0x97445b,0xa56835,0x7653ae,0x508e65][w.ix%4];
   const hair=cap?jacket:role==='Profesor'?0xbfc3c8:[0x301f1b,0x56332a,0x9f592d,ink][w.ix%4];
   const seated=job==='Menunggu'&&w.x>15&&w.x<16;
   if(seated){part(0,.352,0,.51,.26,.51,ink,peg);part(0,.485,0,.65,.1,.53,teal,rim)}
   const stride=seated?1.23:walk?.62*Math.sin(w.steps):0;
   draw(w.x,.052,w.z,.92,.014,.67,0xffffff,peg,0,0,0,shadow);
   part(0,.793,0,.568,.52,.34,jacket,rim);
   if(role==='Polisi'){
    part(0,.81,.165,.56,.42,.056,ink,rim);
    for(const s of [-1,1])draw(w.x+.27*s*sn,1.115,w.z+.27*s*cs,.56,.22,.015,0xffffff,box,0,w.angle+(s<0?Math.PI:0),0,patches);
    for(let i=-1;i<=1;i++)part(i*.16,.68,.2,.132,.128,.055,0x10161f)
   }
   part(0,1.26,0,.498,.455,.498,gold,peg);
   part(0,1.481,-.017,.57,.182,.575,hair,peg);
   if(cap){part(0,1.425,.216,.49,.049,.32,jacket,rim);part(0,1.504,.256,.087,.108,.048,gold)}
   else{part(-.104,1.493,.047,.434,.245,.504,hair,ball,0,.34);part(.173,1.412,-.096,.173,.28,.332,hair,ball)}
   part(0,1.163,.247,.121,.024,.02,ink);
   part(0,.603,0,.567,.072,.351,ink);
   part(.123,.876,.182,.15,.1,.022,cap?gold:blue);
   if(role==='Profesor'||role==='Peneliti')part(0,.824,.173,.12,.383,.027,teal);
   for(let s of [-1,1]){
    part(s*.092,1.276,.233,.048,.062,.04,ink,ball);
    if(role==='Profesor')part(s*.092,1.256,.231,.17,.026,.05,ink);
    const dz=.207*Math.sin(seated?stride:stride*s),up=.24*(1-Math.cos(stride));
    part(s*.137,.324+up,dz,.24,.478,.26,ink,rim,seated?-stride:stride*s);
    part(s*.137,.113+up,dz*2+.047,.26,.166,.34,ink,rim);
    const work=!walk&&['Mengetik','Servis','Lap peralatan','Periksa kartu','Memeriksa sampel'].includes(job);
    let handY=work?.958+.048*Math.cos(clock*4+s):.626,handZ=work?.48:.13-stride*s*.38;
    let handX=.354*s;
    if(job==='Radio'&&s<0)handY=1.17;
    if(job==='Diskusi'||job==='Mengobrol'||job==='Sambut tamu'){handY=.79+.18*Math.sin(clock+s);handZ=.35}
    if(job==='Mikroskop'||job==='Mengoperasikan mesin'||job==='Periksa kabel'){handY=.96+.09*Math.cos(clock+s);handZ=.56}
    if(s===1&&job==='Ambil alat')part(.45,.43,.21,.36,.39,.36,blue,peg);
    if(job==='Bawa sampel'&&s===1)part(handX,handY+.17,handZ,.14,.34,.14,0x5ee9cc,peg);
    if(['Istirahat','Ambil kopi','Seduh kopi'].includes(job)&&s===1){
      const sip=.5+.5*Math.sin(t*1.69);
      handY=.78+.31*sip;handZ=.33;handX=.27-.1*sip;
      part(handX,handY+.13,handZ,.18,.2,.18,white,peg)
    }
    if(job==='Dorong troli'){handY=.85;handZ=.49}

    if(role==='Kebersihan'&&s>0){
     const wave=Math.sin(clock);
     if(job==='Menyapu'||job==='Mengepel'){
      const side=job==='Menyapu'?.44*wave:.074,reach=job==='Mengepel'?.34*wave:.02;
      handX+=side*.59;handY=.88;handZ=.43+reach*.59;
      const hx=handX+side*.41,hz=handZ+.14+reach*.41;
      part(handX,.782,handZ,.051,1.38,.051,teal,peg,-.17-reach*.51,side*.5);
      part(hx,.116,hz,.498,.126,.237,job==='Menyapu'?0x9f4722:0x77b8db,rim);
      for(let j=-2;j<=2;j++)part(hx+j*.104,.065,hz,.05,.077,.27,job==='Menyapu'?gold:white)
     }
     if(job.startsWith('Lap')){
      handZ=job==='Lap kaca'?.9:job==='Lap komputer'?.97:.65;handX+=.23*wave;handY=['Lap kaca','Lap komputer'].includes(job)?1.19+.218*Math.cos(clock):1.055+.031*Math.cos(clock);
      part(handX,handY,handZ+.048,.219,.132,.119,0x8acee9,rim)
     }
     if(job==='Angkut sampah')part(handX,.43,handZ,.406,.493,.405,ink,ball)
    }
    const dx=handX-s*.331,dy=handY-.92,len=Math.hypot(dx,dy,handZ);
    part((handX+s*.331)/2,(.92+handY)/2,handZ/2,.174,len,.18,jacket,rim,-Math.atan2(handZ,-dy),Math.asin(dx/len));
    part(handX,handY,handZ,.166,.156,.184,role==='Kebersihan'?teal:gold,ball);
    if(s<0&&['Bawa dokumen','Membaca','Katalog','Membaca laporan','Radio'].includes(job))part(handX,handY+.07,handZ+.09,.266,.343,.069,job==='Radio'?ink:white,rim)
   }
   if(role==='Kebersihan'){
    const pushing=job==='Dorong troli';
    if(w.tasks.some(q=>q.job==='Dorong troli')){
    if(!w.cart)w.cart={x:w.tasks[2].x,z:w.tasks[2].z+.88};
    if(pushing){
     w.cart.x+=(w.x+.88*sn-w.cart.x)*k;
     w.cart.z+=(w.z+.88*cs-w.cart.z)*k
    }
    const trolley=(x,y,z,a,h,d,c,g)=>draw(w.cart.x+x,.04+y,w.cart.z+z,a,h,d,c,g);
    trolley(0,.28,0,.78,.24,.62,teal,rim);
    for(let s of [-1,1]){trolley(s*.303,.147,0,.14,.23,.24,ink,ball);trolley(s*.301,.601,-.31,.05,.59,.05,ink)}
    trolley(0,.87,-.31,.71,.064,.072,ink);
    trolley(-.12,.56,0,.366,.369,.366,blue,peg);trolley(.19,.545,.04,.147,.36,.139,white,peg);
    trolley(.19,.774,.04,.116,.094,.112,gold);
    }
    if(job==='Mengepel'){part(-.52,.322,.39,.354,.5,.134,gold,rim,-.21);part(-.52,.36,.471,.056,.18,.06,ink)}
   }
  }
  people.flush()
 }
 return {tick}
}
