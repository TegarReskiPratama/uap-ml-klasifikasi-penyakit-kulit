"use strict";
// State permainan lokal. Tidak mengakses unggahan, sesi Python atau prediksi.
function cityLife(T,S,K,city,g,v,api){
 const {dist,info,snd,safeSpot}=api,clamp=T.MathUtils.clamp;
 const items=[['Pistol',12,.235,1,23],['M416',24,.15,1,26],['Mesin',36,.11,1,20],['Busur',5,.59,3,21],['Presisi',6,.59,4,32],['Blaster',10,.34,2,18]].map(([name,cap,speed,power,range])=>({name,cap,speed,power,range}));
 const menu=['Americano','Espresso','Cappuccino','Air mineral','Burger','Sandwich','Pizza','Nasi'];
 const missions=['Naik motor','Patroli di menara','Latihan di gym','Sparring','Pesta dansa','Pesan di kafe','Buka suplai','Evakuasi teknisi','Kalahkan raksasa'];
 const state={stamina:100,hunger:81,water:85,energy:84,mode:'Jelajah',wave:1,score:0,rep:0,kit:1,lastVehicle:"",
  density:'Adaptive',needs:true,done:[],rescued:false,bindings:{},exercises:[],resume:null};
 const defaults=JSON.stringify(state);const key='bricklab-world-5';
 try{
  const data=JSON.parse(localStorage.getItem(key));
  if(data?.version===5){
   for(const k of Object.keys(state))if(typeof data[k]===typeof state[k])state[k]=data[k];
   if(!['Jelajah','Survival','Gelombang','Riset','Sinematik'].includes(state.mode))state.mode='Jelajah';
   if(!Array.isArray(state.done))state.done=[];
   if(!Array.isArray(state.exercises))state.exercises=[];
   if(!state.bindings)state.bindings={};
   Object.assign(city.clock,data.clock)
  }
 }catch{}
 const ctx={state,items,menu,missions,item:items[0],height:0,crouch:false,follow:false,duel:null,waypoint:null,tv:false,
  training:null,dishes:0,tower:null,eating:0,lock:false,changed:true};
 const prop=K.batch(S,true),put=prop.put;
 const grip=new T.Vector3(),poseCache=new Map();
 let blend=1,previousPose='',delta=0;
 function soften(o,key){
  let old=poseCache.get(o);
  if(!old){old={};poseCache.set(o,old)}
  if(key in old)o[key]=old[key]+(o[key]-old[key])*blend;
  old[key]=o[key]
 }
 let saveTime=0,waveTime=0,used=0,back=null;
 function save(){
  try{
   if(ctx.follow&&!ctx.lock&&!api.busy()&&Number.isFinite(v.x))state.resume={x:v.x,z:v.z};
   localStorage.setItem(key,JSON.stringify({...state,version:5,clock:city.clock}));return true
  }catch{return false}
 }
 function award(i){if(!state.done.includes(i)){state.done.push(i);save();snd('cup')}}
 function equip(n){ctx.item=items[n];g.reload=0;g.ammo=ctx.item.cap;info(ctx.item.name);snd('reload')}
 function zone(){
  const a=Math.abs(v.x);
  return ctx.tower||a<19.1&&v.z>=-30&&v.z<13||a<21&&v.z>=26&&v.z<=42?'Hijau':v.z< -46?'Hitam':a>27&&v.z> -32&&v.z<15||a>25&&v.z>23?'Kuning':'Merah'
 }
 function approach(){
  return city.actions.filter(q=>dist(q,v)<q.r&&(q.kind!=='seat'||api.noActor(q.x,q.z,.35)))
   .sort((a,b)=>dist(a,v)-dist(b,v))[0]
 }
 function go(p){
  if(api.busy()||ctx.lock){info('Akhiri aktivitas atau turun dahulu');return false}
  const q=safeSpot(p.x,p.z);
  if(!q){info('Lokasi penuh');return false}
  Object.assign(v,q,{speed:0,pose:'',facing:Math.PI});ctx.crouch=false;ctx.waypoint=null;
  info(p.name||'Posisi tersimpan');return true
 }
 function consume(i){
  if(used>0||v.sleep||g.driving||ctx.lock)return;
  award(5);ctx.dishes++;v.pose='';used=2.1;
  if(i<4){g.drink=2.12;snd(i===3?'water':'pour');state.water=Math.min(100,state.water+26)}
  else{ctx.eating=2.1;ctx.food=i;state.hunger=Math.min(100,state.hunger+32);snd('eat')}
  state.energy=Math.min(100,state.energy+(i<4?12:19));info(menu[i]+' · energi '+Math.round(state.energy))
 }
 const cafe=()=>v.x>11&&v.x<19&&v.z> -5&&v.z<1;
 function use(q){
  if(!q||ctx.lock||v.y||q.kind==="gym"&&!api.noActor(q.x,q.z,.36))return;
  if(q.kind==='water'){consume(3);return}
  if(q.kind==='menu'||q.kind==='dj'||q.kind==='intel'){worldPanel.open(q.kind);return}
  if(q.kind==='tv'){ctx.tv=!ctx.tv;info(ctx.tv?'TV menyala':'TV mati');snd('key');return}
  if(q.kind==='dance'){g.dances++;v.pose='dance';award(4);info('G · berhenti menari');return}
  if(q.kind==='supply'){if(!state.done.includes(6)){state.kit+=2;award(6);info('+2 P3K')}else info('Suplai sudah diambil');return}
  if(q.kind==='rescue'){state.rescued=true;award(7);info('Teknisi aman · radio terhubung');snd('radio');return}
  if(!['boxing','tower','gym'].includes(q.kind))return;
  if(state.stamina<9&&q.kind!=='tower'){info('Pulihkan stamina dahulu');return}
  back={x:v.x,z:v.z};v.pose='';v.speed=0;ctx.crouch=false;ctx.lock=true;
  if(q.kind==='tower'){
   ctx.tower={...q,time:0};v.facing=q.x>0?1.57:-1.57;snd('metal');award(1)
  }else if(q.kind==='boxing'){
   ctx.duel={round:1,left:30,mine:0,them:0,delay:.3,until:1.62,defend:0,move:0};
   Object.assign(v,{x:-1.06,z:35,facing:Math.PI/2});ctx.height=.58;snd('bell');award(3)
  }else{
   ctx.training={...q,time:0,reps:0};
   Object.assign(v,{x:q.x,z:q.z,facing:Math.PI});award(2);
   if(!state.exercises.includes(q.ix))state.exercises.push(q.ix)
  }
 }
 function exit(){
  if(!ctx.lock)return;
  if(ctx.duel){snd('bell');info('Skor '+ctx.duel.mine+' – '+ctx.duel.them)}
  if(ctx.training)info(ctx.training.label+' · '+ctx.training.reps+' repetisi');
  Object.assign(v,safeSpot(back.x,back.z)||back);
  ctx.lock=false;ctx.height=0;ctx.tower=ctx.training=ctx.duel=null;save()
 }
 function handle(k){
  if(k==='i'||k==='h'&&!g.driving){worldPanel.open(k==='i'?'items':'stats');return true}
  if(ctx.lock){
   if(['e','escape','b'].includes(k)){exit();return true}
   if(ctx.tower)return !['q','r'].includes(k);
   let d=ctx.duel;
   if(d&&!d.end){
    if(k===' '||k==='s')d.defend=.65;
    if(['q','f','w','a','d'].includes(k)&&d.delay<=0&&state.stamina>3){
     d.move=['q','f','w','a','d'].indexOf(k);d.delay=.41;g.punch=.34;
     state.stamina-=3;d.mine+=d.until<.49?2:1;snd('melee')
    }
   }
   return true
  }
  if(g.driving)return false;
  if(k==='z'){ctx.crouch=!ctx.crouch;return true}
  if(k==='n'&&cafe()){worldPanel.open('menu');return true}
  if(k==='b'&&!api.busy()){const q=approach();if(q?.kind==='boxing')use(q);else info('Dekati tangga ring · Dunia');return true}
  return false
 }
 function tick(t,dt,walk,playing,keys){
  delta=dt;ctx.follow=walk;used=Math.max(0,used-dt);ctx.eating=Math.max(0,ctx.eating-dt);
  if(t>saveTime){saveTime=t+6;save()}
  if(ctx.waypoint&&dist(ctx.waypoint,v)<1.8){info('Tiba · '+ctx.waypoint.name);ctx.waypoint=null}
  if(ctx.tower){
   const q=ctx.tower;q.time+=dt;let f=T.MathUtils.smoothstep(q.time,0,1.45);
   v.x=back.x+(q.x-back.x)*f;v.z=back.z+(q.top-back.z)*f;ctx.height=5.1*f
  }
  if(!playing)return;
  if(state.mode==='Gelombang'&&(waveTime+=dt)>45){
   waveTime=0;state.wave++;ctx.changed=true;info('Gelombang '+state.wave);snd('radio')
  }
  const running=v.speed>3.3&&!g.driving;
  if(v.sleep){state.energy=Math.min(100,state.energy+11*dt)}
  if(state.needs&&state.mode!=='Riset'){
   state.water=Math.max(0,state.water-dt*(running?.21:.066));
   state.hunger=Math.max(0,state.hunger-dt*.044);
   if(!v.sleep)state.energy=Math.max(0,state.energy-dt*(running?.18:.038));
   if(state.mode==='Survival'&&(!state.water||!state.hunger))api.damage(2)
  }
  const recovery=state.energy<12&&state.needs?1:5;
  state.stamina=clamp(state.stamina+dt*(v.sleep?14:ctx.training?-2.2:ctx.duel?1.29:running&&state.needs?-4.6:recovery),0,100);
  const l=ctx.training;
  if(l){
   l.time+=dt;
   if(l.time>=(l.reps+1)*1.46){l.reps++;state.rep++;snd(l.ix===8?'melee':'metal',v,.37)}
   if(!state.stamina)exit()
  }
  const d=ctx.duel;
  if(d&&!d.end){
   d.left-=dt;d.delay-=dt;d.defend-=dt;d.until-=dt;
   if(d.until<=0){if(d.defend<=0){d.them++;snd('impact',v,.39)}d.until=1.18+Math.random()*.79}
   if(d.left<=0){
    if(d.round===3){d.end=true;d.left=0;snd('cheer')}
    else{d.round++;d.left=30;snd('bell')}
   }
  }
 }
 function hint(){
  const d=ctx.duel,l=ctx.training;
  if(d)return (d.end?(d.mine===d.them?'Seri':d.mine>d.them?'Menang':'Kalah'):'R'+d.round+' · '+Math.ceil(d.left)+'s')+'   '+d.mine+' : '+d.them+(d.end?'':' · Q/F pukul · Spasi blok')+' · E turun';
  if(l)return l.label+' · '+l.reps+'× · '+Math.floor(l.time)+'s · '+Math.round(state.stamina)+'% · E selesai';
  if(ctx.tower)return 'Menara · arahkan kursor · Q tembak · E turun';
  if(ctx.waypoint)return ctx.waypoint.name+' · '+Math.ceil(dist(v,ctx.waypoint))+' m';
  return cafe()?'N · Menu kafe':''
 }
 function animate(t,lead,cup,gun){
  const {arms,legs,chest,hip,head,root}=lead,d=ctx.duel,l=ctx.training;
  const pose=[l?.ix,!!d,v.pose,!!v.inCar,ctx.crouch,!!ctx.tower].join('/');
  if(pose!==previousPose){blend=.07;previousPose=pose}
  blend=Math.min(1,blend+delta*2.9);
  root.position.y+=ctx.height;
  if(ctx.crouch&&!ctx.lock&&!api.busy()){hip.position.y-=.26;chest.rotation.x=.33;for(const a of legs)a.thigh.rotation.x-=.58}
  if(v.inCar&&g.car.bike){root.position.y+=.32*v.inCar;root.scale.setScalar(.82);chest.rotation.x=.35;
   for(const a of legs)a.thigh.rotation.x=-.57+(g.car.cycle?.39*Math.cos(g.car.dist*2)*a.s:0)}
  if(ctx.tower?.time<1.45){
   for(const a of arms)a.upper.rotation.x=-2+a.s*.64*Math.cos(t*9);
   for(const a of legs)a.thigh.rotation.x=-.44+a.s*.41*Math.cos(t*9)
  }
  if(d){
   chest.rotation.z=d.defend>0?-.32:0;hip.position.y+=.066*Math.sin(t*7);
   for(const a of arms){
    const u=a.s===(d.move%2?-1:1)?Math.sin(g.punch*9):0;
    a.upper.rotation.x=d.end?-2.7:d.defend>0?-1.44:-.72-u*(d.move===2?1.48:.89);
    a.upper.rotation.z=d.move===3?a.s*u:.11*a.s;a.elbow.rotation.x=-1.5+u*1.39;
    put(v.x+.52+u*.48,ctx.height+1.42+u*.18,v.z-a.s*.41,.37,.38,.42,0xe54549,K.rim)
   }
  }
  if(l){
   const i=l.ix,a=l.time*2*Math.PI/1.46,f=.5-.5*Math.cos(a),s=Math.sin(a);
   if(i===1||i===4){hip.rotation.x=i===1?-1.57:1.57;hip.position.y=i===1?.89:.51+.23*f}
   if(i===3){hip.position.y-=.39*f;chest.rotation.x=.34*f}
   if(i===5){hip.position.y+=.1+.45*f;root.position.z-=.76}
   if(i===6){hip.position.y+=.18+.08*Math.abs(s)}
   if(i===7){hip.position.y+=.41;chest.rotation.x=.31}
   for(const a of arms){
    a.upper.rotation.x=[-.4,-1.57,-1.4-f*1.5,-1.2,-1.55,-2.8+f*.4,s*a.s*.67,-1.31,-1.01-a.s*.72*s][i];
    a.elbow.rotation.x=i===0?-f*2.18:i===1?-1.31*(1-f):i===2?-.55:i===5?-f:0;

   }
   if(i===1||i===3){
    const y=i===1?1.28+f*.53:1.57-.39*f,z=v.z+(i===1?.44:.12);
    put(v.x,y,z,1.95,.07,.07,0xd7dce6);
    for(const s of [-1,1])put(v.x+s*.81,y,z,.46,.23,.46,0x1e2432,K.peg,0,0,Math.PI/2)
   }
   for(const a of legs)a.thigh.rotation.x=i===6?s*a.s*.68:i===7?-.79+a.s*.59*s:i===3?-.77*f:0
  }
  if(ctx.eating){
   const m=.5+.5*Math.sin(t*7);cup.visible=false;arms[1].upper.rotation.x=-1.42;arms[1].elbow.rotation.x=-1.18-m*.53;
   const x=v.x+.53*Math.sin(v.angle),z=v.z+.53*Math.cos(v.angle),y=1.36+.22*m+(v.sit||0)*.08;
   for(let i=-1;i<=1;i++)put(x,y+i*.076,z,.41,.077,.39,i===0?0x7a3a21:ctx.food===7?0xffffff:0xf8ab39,ctx.food===4?K.peg:K.rim)
  }
  for(const o of [hip,chest,...arms.map(a=>a.upper),...arms.map(a=>a.elbow),...legs.map(a=>a.thigh)]){
   soften(o.rotation,'x');soften(o.rotation,'z')
  }
  if(l&&(l.ix===0||l.ix===2)){
   for(const a of arms){
    a.elbow.localToWorld(grip.set(0,-.405,0));
    put(grip.x,grip.y,grip.z,.5,.071,.071,0xbcc4cf,K.rim);
    for(let s of [-1,1])put(grip.x+.195*s,grip.y,grip.z,.31,.103,.31,0x172535,K.peg,0,0,1.57)
   }
  }
  gun.scale.z=ctx.item===items[0]?1:1.24;
  prop.flush()
 }
 return Object.assign(ctx,{save,zone,go,use,exit,equip,consume,cafe,approach,animate,tick,hint,handle,
  reset(){Object.assign(state,JSON.parse(defaults));ctx.changed=true;g.hp=100;equip(0);go({x:0,z:5.9,name:'Lab utama'});save()},
  ride(c){state.lastVehicle=c.title;ctx.crouch=false;if(c.bike&&!c.cycle)award(0)},kill(w){state.score++;if(w.type===10)award(8)}})
}
