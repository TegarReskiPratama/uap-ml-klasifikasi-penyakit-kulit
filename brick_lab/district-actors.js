"use strict";
function districtActors(T,S,K,city,game,player,api){
 const {box,rim,lit,peg,leaf}=K;
 const {actors,car,fleet,zone}=game;
 const {hit,bodyAt,worldFree,noActor,dist,snd}=api;
 // Bayangan kontak di bawah figur dipakai ulang untuk setiap frame.
 const shadow=new T.MeshBasicMaterial({color:0x020916,opacity:.32,depthWrite:false,transparent:true});
 const types=[
 // Nama, skala, kecepatan, ketahanan, warna, jarak pengejaran.
 ['Kecil',.69,2.19,1,0x598b5c,9],['Biasa',1,1.29,2,0x607d42,11],
 ['Besar',1.26,1.07,4,0x723827,12],['Pelari',.88,2.7,2,0xa6403b,15],
 ['Perayap',.89,1.15,2,0x726d55,7],['Polisi',1,1.43,3,0x24558b,13],
 ['Ilmuwan',.98,1.22,2,0xe4e5de,14],['Warga',.95,1.51,2,0x7a695c,9],
 ['Lapis baja',1.1,1.12,5,0x343c48,14],['Mutan',1.31,1.66,5,0x562e68,16],
 ['Raksasa',1.92,.94,12,0x812b38,19]];
 const gear=['Pistol','M416','Mesin','Shotgun','Presisi','Busur','Busur silang','Tongkat','Perisai','Blaster'];
 const crowd=[],guards=[],mob=[],residents=[],spark=K.batch(S,true),batch=K.batch(S,true,3072),detail=K.batch(S,true,3072);
 const colors=[0x306fa0,0xc65839,0x7162bd,0x1d927b,0xd19b32,0x9b526b];
 const tint=[0xb1e0ff,0xffd485,0xffa535,0xff8a5a,0x9beaee,0xd3ff7a,0xb5aaff,0xfff1dc,0x42c9fe,0x47fff3];
 function add(o){
  const pos=new T.Vector3(o.x,o.height||0,o.z),root=new T.Group();root.position.copy(pos);
  const w={newActor:true,dead:0,hit:0,ix:actors.length,o:{root},pos:root.position,origin:{x:o.x,z:o.z},
   yaw:o.yaw||0,step:0,scale:1,hp:1,limit:1,phase:crowd.length*.931,clock:0,shots:0,...o};
  actors.push(w);crowd.push(w);return w
 }
 for(const seat of city.citizens){
  let w=add(seat);residents.push(w);if(w.job==='tower'||w.job==='monitor'){w.guard=true;w.weapon=w.job==='tower'?4:0;guards.push(w)}
 }
 const patrols=[
  [-20.83,-10,0,3.65],[20.86,-12,1,4.2],[-5.8,-25.92,2,2],[5.1,-26.32,3,1.7],
  [-19.62,1,5,2.1],[19.62,-5,6,2.66],[-13.72,11.61,8,.85],[11.72,11.51,9,.72],
  [-12,20.6,1,2.4],[12,19.8,2,2.8],[-30,-40.55,3,3],[30,-40.55,4,3],
  [-52,-42,7,2.41],[52,-41,9,3.2],[-41,16.27,0,3.5],[41,16.27,5,3.9]];
 for(const [x,z,weapon,span] of patrols){
  const role=['Petugas medis','Polisi R.P.D.','Respons khusus','Keamanan','Unit penyelamat','Patroli','Polisi motor','Petugas akses','Keamanan lab','Penjaga'][weapon];
  guards.push(add({x,z,role,weapon,span,guard:true,job:'patrol',hp:3,limit:3,alongZ:Math.abs(x)<22&&x!==12&&x!==-12&&z<8&&z> -24}))
 }
 const sectors=[[-23.6,-9],[24.8,-9],[0,-35],[-10,18],[10,18],[-36,-49],[36,-49],[-6,-62],[7,-63],[-55,20],[55,20],[0,-67]];
 function valid(z,x,h,r){
  if(Math.abs(x)<20+r&&h<14+r&&h> -31-r||Math.abs(x)<22+r&&h>24-r&&h<44+r)return false;
  if(Math.abs(x)>27&&h> -32&&h<15||Math.abs(x)>25&&h>23)return false;
  return worldFree(x,h,r)&&noActor(x,h,r,z)&&dist({x,z:h},player)>.86+r
 }
 function respawn(w,first=false){
  let [x,z]=sectors[w.sector];
  for(let j=0;j<40;j++){
   const a=j*1.91+w.phase*2.1,r=1+(j%13)*.68,x1=x+r*Math.cos(a),z1=z+r*Math.sin(a);
   if(!valid(w,x1,z1,w.radius)||Math.hypot(player.x-x1,player.z-z1)<(first?2:5))continue;
   w.pos.set(x1,0,z1);w.origin={x:x1,z:z1};w.hp=w.limit;w.dead=0;w.state='patrol';w.inactive=false;
   if(!first)game.respawns++;return true
  }
  return false
 }
 for(let i=0;i<72;i++){
  const type=i%11,info=types[type],sector=type===10?11:i%12;
  const w=add({x:0,z:0,job:'zombie',role:info[0],zed:true,type,sector,scale:info[1],radius:info[1]*.4,velocity:info[2],limit:info[3],hp:info[3],reach:info[5],inactive:true});
  mob.push(w)
 }
 let last=-5;
 function populate(ctx){
  const mode=ctx.state.mode,wave=ctx.state.wave;
  const n=ctx.state.density,auto=[12,21,30,43][visualOptions.state.tier]||21;
  const count=mode==='Riset'?0:Math.min(72,({Low:9,Medium:21,High:42,Extreme:72}[n]||auto)+(mode==='Gelombang'?wave*3:mode==='Survival'?9:0));
  for(const [i,w] of mob.entries()){
   const center=sectors[w.sector];
   if(i>=count||i>31&&Math.hypot(center[0]-player.x,center[1]-player.z)>54&&n!=='Extreme'){
    w.inactive=true;continue
   }
   if(w.inactive){w.dead=0;respawn(w,true)}
  }
  ctx.count=mob.filter(w=>!w.inactive&&!w.dead).length+api.outside.filter(w=>!w.dead).length
 }
 function move(w,angle,distance){
  let p=w.pos,r=w.radius||.38;
  for(let offset of [0,.72,-.72,1.41,-1.41]){
   const a=angle+offset,x=p.x+Math.sin(a)*distance,z=p.z+Math.cos(a)*distance;
   if(Math.hypot(x-player.x,z-player.z)<.41+r)continue;
   if(w.zed?!valid(w,x,z,r):!worldFree(x,z,r)||!noActor(x,z,r,w))continue;
   p.x=x;p.z=z;w.step+=distance*5.2;w.yaw+=Math.atan2(Math.sin(a-w.yaw),Math.cos(a-w.yaw))*.22;
   return true
  }
  return false
 }
 function nearest(w,list,max,los=false){
  let best=null;
  for(const o of list){
   if(o.dead||o.inactive)continue;
   const m=dist(w.pos,o.pos);
   if(m>=max)continue;
   if(los){
    let ok=true;
    for(let j=.75;j<m-.48;j+=.36){
     const u=j/m,x=w.pos.x+(o.pos.x-w.pos.x)*u,z=w.pos.z+(o.pos.z-w.pos.z)*u;
     if(!api.clearRay(x,z,w.pos.y*(1-u)+1.4)){ok=false;break}
    }
    if(!ok)continue
   }
   best=o;max=m
  }
  return best
 }
 const aim=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
 const interval=[1.58,1.39,.79,1.95,2.44,1.99,2.11,1.16,2.1,1.88];
 function tick(t,dt,ctx){
  if(t-last>.72||t<last||ctx.changed){populate(ctx);last=t;ctx.changed=false}
  const zs=api.outside.concat(mob);
  for(const w of crowd){
   if(w.inactive)continue;
   if(w.dead>0){
    w.dead=Math.max(0,w.dead-dt);
    if(!w.dead){
     if(w.zed){if(!respawn(w))w.dead=.4}
     else if(!noActor(w.origin.x,w.origin.z,.43,w)||dist(w.origin,player)<1||fleet.some(c=>bodyAt(c,w.origin.x,w.origin.z,.4)))w.dead=.45;
     else{w.pos.set(w.origin.x,w.height||0,w.origin.z);w.hp=w.limit;game.respawns++}
    }
    continue
   }
   const p=w.pos,far=dist(p,player)>42,job=w.job;
   w.elapsed=(w.elapsed||0)+dt;
   if(far&&w.elapsed<.17)continue;
   const delta=w.elapsed;w.elapsed=0;w.hit=Math.max(0,w.hit-delta);w.clock-=delta;
   if(w.zed){
    const a=dist(p,player),danger=ctx.state.mode==='Gelombang'||ctx.state.mode==='Survival';
    const target=nearest(w,guards,w.type===5?9:5);
    const chase=a<w.reach*(danger?1.4:1)&&(!target||a<dist(p,target.pos))&&api.outsideFree(player.x,player.z,.35);
    let dst=chase?player:target?.pos;
    const range=1.18+w.radius;
    if(dst&&dist(p,dst)<range){
     w.yaw=aim(p,dst);w.state='attack';
     if(w.clock<=0){w.clock=w.type===3?.93:1.88;
      if(chase)api.damage(w.type===10?24:danger?12:7);
      else if(target.pos.y<1)hit(target)
     }
    }else{
     w.state=w.hit?'hit':dst?'chase':Math.sin(.91*t+w.phase)>.74?'idle':'walk';
     if(!dst)dst={x:w.origin.x+Math.sin(.36*t+w.phase)*3,z:w.origin.z+Math.cos(.29*t+w.phase)*3};
     if(w.state!=='idle')move(w,aim(p,dst),Math.min(delta,.095)*(w.hit?-1:w.velocity)*(w.state==='chase'?(danger?1.23:1):.46))
    }
    api.terrain(w,p)
   }else{
    if(job==='tower'){p.y=5.1;w.yaw+=.01*Math.sin(.75*t+w.phase)}
    if(job==='monitor')w.sitting=Math.sin(.58*t+w.phase)>.03;
    if(w.greet>0){w.greet-=dt;w.yaw=w.facing}
    if(w.guard&&w.clock<=0&&dt){
     const shot=nearest(w,zs,job==='tower'?24:w.weapon===7||w.weapon===8?2.8:13,true);
     w.clock=shot?interval[w.weapon]:.45;
     if(shot){
      w.yaw=aim(p,shot.pos);w.shots++;w.fired=t;w.aim=shot.pos.clone();
      hit(shot,w.weapon===4?2:1);snd('tool'+w.weapon,p,.43);
      if(w.shots%5===0){w.clock+=.68;w.reload=t+.68}
     }
    }
    if(w.span&&t-(w.fired??-5)>.46){
     const shift=w.span*Math.sin(.47*t+w.phase);
     const x=w.origin.x+(w.alongZ||job==='walk'?0:shift),z=w.origin.z+(w.alongZ||job==='walk'?shift:0);
     if(Math.hypot(x-p.x,z-p.z)>.14)move(w,Math.atan2(x-p.x,z-p.z),Math.min(delta,.1)*1.42)
    }
   }
  }
  const duel=ctx.duel;
  city.score(duel?'R'+duel.round+'  '+duel.mine+' : '+duel.them+'  '+Math.ceil(duel.left)+'s':'R'+(1+Math.floor(t/30)%3)+'  '+(Math.floor(t/2.4)%11)+' : '+(Math.floor(t/3.4)%9)+'  '+Math.ceil(30-t%30)+'s');
  for(const w of crowd)if(!w.inactive&&!w.dead){
   const r=dist(w.pos,player);
   if(r>(ctx.follow?37:61))continue;
   draw(w,t,ctx,r<20)
  }
  batch.flush();detail.flush();spark.flush()
 }
 function draw(w,t,ctx,near){
  const q=w.pos,j=w.job,zed=w.zed,scale=w.scale,step=w.step,s=Math.sin(t*2+w.phase);
  let x=q.x,y=q.y,z=q.z,angle=w.yaw;
  let phase=t*(2.6+(w.ix%4)*.73)+w.phase,lift=0,arm=0,lean=0,leg=.46*Math.sin(step),fight=0;
  const boxer=j==='red'||j==='blue',party=j==='dance'||j==='dj';
  const suit=zed?types[w.type][4]:w.guard?(w.weapon%2?0x1f3452:0x165b9a):j==='red'?0xc72b38:j==='blue'?0x1568c4:j==='ref'?0xdfdfdf:colors[w.ix%6];
  const skin=zed?[0x77aa54,0x9ab476,0x89b6b1,0x568973][w.type%4]:0xffbe32;
  let tool=w.guard,gun=t-(w.fired??-20)<.52,down=w.hit>0;
  if(w.sitting||j==='sit'||j==='watch'){y-=.19;leg=0;arm=.23+.16*s}
  if(j==='read'||j==='monitor'||j==='fix'){arm=.69+Math.sin(phase)*.15;lean=.14}
  if(j==='rescue'){arm=ctx.state.rescued?.18:1+s*.64;angle=Math.sin(t)*.45}
  if(party){arm=.77+.49*Math.sin(phase);lean=.18*Math.cos(phase);lift=Math.abs(Math.sin(phase))*.15;leg=.33*Math.cos(phase);angle+=.43*Math.sin(phase*.48)}
  if(j==='curl'){arm=.56+.39*Math.sin(phase);lift=.03*s}
  if(j==='squat'){lift=-.28*(1+s)*.5;arm=.81;lean=.18}
  if(boxer){
   const duel=ctx.duel;
   if(duel&&j==='red')return;
   const a=t*3.23+(j==='blue'?Math.PI:0);
   fight=Math.pow(Math.max(0,Math.cos(a)),4);
   w.pos.x=x=(j==='red'?-1:1)*(1.08-.16*fight+.081*Math.cos(t*3.3));
   w.pos.z=z=35+.21*Math.cos(t*2.3);
   arm=.91;lean=.16*fight;lift=Math.abs(.08*Math.sin(a));angle+=.24*Math.sin(a)
  }
  if(j==='ref')arm=.58+.28*s;
  if(zed){arm=w.state==='attack'?1.1+.23*s:.62;lean=.17;leg=w.state==='idle'?0:leg;if(w.type===4){lift=-.55+.06*Math.sin(step);lean=.76;arm=.2+.21*Math.sin(step);leg=.11*Math.sin(step)}}
  if(w.greet>0)arm=1.29+.35*s;if(gun)arm=.76;if(tool&&w.reload>t)arm=.29;
  const cs=Math.cos(angle),sn=Math.sin(angle),parts=near?detail:batch;
  y+=scale*(lift+.018*s-(down?.17:0));
  const put=(a,b,c,i,h,d,col,geo=box,rx=0,rz=0,mat=K.plastic)=>{
   parts.put(x+(a*cs+c*sn)*scale,y+b*scale,z+(c*cs-a*sn)*scale,i*scale,h*scale,d*scale,col,geo,rx,angle,rz,mat)
  };
  if(!boxer&&!w.sitting&&j!=='watch'&&j!=='sit')parts.put(x,q.y+.078,z,1.04*scale,.009,.79*scale,0xffffff,peg,0,angle,0,shadow);
  const sit=w.sitting||j==='sit'||j==='watch';
  put(0,1.16,0,.77,.72,.48,suit,near?rim:box,down?-.4:lean);
  put(0,.83,0,.79,.14,.52,0x141b25);
  put(0,1.85,lean,.72,.61,.72,skin,peg,down?-.52:0);
  const cap=w.guard||w.type===5||w.type===8;
  put(0,2.19,lean,.74,.16,.75,cap?0x16263c:zed?0x3f502e:w.ix%3?0x47281c:0x99603c,peg);
  if(cap)put(0,2.13,lean+.32,.63,.077,.33,suit);
  if(near&&!zed&&!cap){
   const hair=w.ix%3?0x47281c:0x99603c;
   for(let h=-1;h<=1;h++)put(.2*h,2.18+.045*h,.08,.31,.23,.58,hair,rim,0,.21);
   if(party&&w.ix%2)put(0,2.01,-.48,.43,.68,.35,hair,rim,.44)
  }
  if(near&&!zed&&w.ix%2&&!cap)put(0,1.94,-.33,.81,.66,.33,0x4b261e,rim);
  if(near){
   put(0,1.66,lean+.345,.19,.037,.024,0x291819);
   put(.18,1.37,.265,.22,.131,.038,w.guard?0xffd15d:0xe8e9e2);
   if(w.guard){
    put(0,1.12,.247,.6,.37,.1,0x192d3c,rim);
    for(let i=-1;i<=1;i++)put(i*.175,1.11,.31,.125,.215,.065,0x374960,rim)
   }
   if(w.type===6){put(0,1.21,.252,.16,.62,.081,0x265e66);put(-.18,1.27,.274,.17,.16,.064,0xb54c37)}
   if(w.type===8||w.type===10)put(0,1.21,.21,.69,.56,.21,0x2b3848,rim)
  }
  for(const sign of [-1,1]){
   if(near){
    put(sign*.148,1.91,lean+.329,.091,.102,.05,zed?0xff512b:0x151419,box,0,0,zed?lit:K.plastic);
    put(sign*.153,2.01,lean+.33,.16,.034,.046,0x341d18,box,0,sign*(zed?.37:.13));
    if(w.type===9||w.type===10)put(sign*.51,1.58,0,.41,.49,.57,0x7e776a,leaf)
   }
   const shift=sign*leg;
   put(.194*sign,sit?.65:.44,sit?.28:shift*.29,.35,sit?.31:.76,sit?.69:.367,0x273349,box,sit?0:-shift);
   put(.194*sign,sit?.36:.139,sit?.63:shift*.54+.07,.35,sit?.63:.216,.48,0x162434);
   const a=arm+(party?sign*.35*Math.cos(phase):0),reach=boxer&&sign===1?fight*.62:0;
   const u=Math.sin(a*1.64)*.61-shift*.32+reach,h=1.41-.64*Math.cos(a*1.64);
   put(sign*.49,(h+1.45)/2,u*.48,.252,.65+reach,.25,suit,box,-a*1.64+shift*.39);
   put(sign*.49,h,u,boxer?.41:.268,boxer?.43:.29,boxer?.41:.28,boxer?suit:skin,near?rim:box);
   if(j==='curl')put(sign*.49,h,u,.54,.21,.25,0x24272f,rim);
   if(j==='read'||j==='rescue')put(.09*sign,1.18,.56,.29,.39,.04,sandColor);
  }
  if(tool){
   const k=w.weapon,len=[.48,1.1,1.21,1.04,1.32,.28,.86,.55,.31,.97][k],c=tint[k];
   if(k===5||k===6)for(let i=-3;i<=3;i++)put(.39,1.36+i*.17,.84-.019*i*i,.06,.19,.066,c);
   if(k===8)put(.08,1.16,.79,.89,1.31,.126,0x395c86,rim);
   if(k===7)put(.49,1.31,.56,.12,.81,.12,0x282834,peg,gun?1.51:.29);
   else{
    put(.42,1.39,.31+len*.45,.17,k===2?.29:.16,len,0x151923,rim);
    put(.42,1.42,.29+len,.11,.12,.22,c);
    if(k===4)put(.42,1.58,.7,.11,.42,.11,steelColor,peg,1.57);
    if(k===3||k===6)put(.42,1.34,.83,.58,.1,.14,0x885932)
   }
   if(t-w.fired<.14&&w.aim){
    const a=w.aim,m=Math.hypot(a.x-x,a.z-z),h=y+1.46;
    spark.put((x+a.x)/2,(h+1.14)/2,(z+a.z)/2,.031,.031,Math.hypot(m,h-1.14),c,box,Math.atan2(h-1.14,m),angle,0,lit);
    spark.put(x+sn*1.21,h,z+cs*1.21,.28,.28,.28,c,leaf,0,0,0,lit)
   }
  }
 }
 const sandColor=0xddd6b1,steelColor=0x647e90;
 return {tick,guards,mob,residents,crowd,gear,types,spawn:respawn}
}
