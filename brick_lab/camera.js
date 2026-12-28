"use strict";
function flightDeck(T,R,C,site,invalidate){
 const canvas=R.domElement,pressed=new Set(),o=visualOptions.settings;
 const mouse=new T.Vector2(),ray=new T.Raycaster(),hits=[],tmp=new T.Vector3();
 const outline=new T.Box3Helper(new T.Box3(),0xffbc69),tip=labConsole.tip,abort=new AbortController();
 let mode='iso',index=0,drag=false,sx,sy,hover=null,lastTest=0,camIndex=0,dx=0,dz=0;
 let trackX=0,trackZ=0,yaw=0,pitch=.636,dist=62,az=0,el=.636,radius=62,ox=0,oz=-6.46,pan=false;
 const clamp=T.MathUtils.clamp,player=site.player;
 const walking=()=>['follow','third','orbit','top'].includes(mode);
 const bind=(type,fn)=>canvas.addEventListener(type,fn,{signal:abort.signal});
 function clearKeys(){pressed.clear();drag=false;dx=dz=0;player.speed=0}
 function unmark(){outline.visible=false;tip.hidden=true;hover=null;canvas.style.cursor=''}
 function view(m,i=0){
  clearKeys();unmark();mode=m;index=i;
  if(m==='core'){az=yaw=0;el=pitch=.86;dist=radius=34}
  if(m==='wide'){az=0;el=.636;radius=62}
  if(m==='iso'){az=.46;el=.86;radius=33}
  if(m==='follow'){az=0;el=.84;radius=11.65}
  if(m==='third'){az=0;el=.28;radius=5.53}
  if(m==='top'){az=0;el=1.57076;radius=24;ox=trackX=player.x;oz=trackZ=player.z}
  if(m==='orbit'){ox=trackX=player.x;oz=trackZ=player.z;radius=18;az=.43;el=.73}
  labConsole.mode(!!m&&!lite);invalidate()
 }
 function pick(x,y){
  if(!mode||drag||!room.contains(canvas))return;
  mouse.set(2*x/innerWidth-1,1-2*y/innerHeight);ray.setFromCamera(mouse,C);
  hits.length=0;ray.intersectObjects(site.picks,false,hits);
  const hit=hits[0];if(!hit){unmark();return}
  const q=hit.object;
  if(q!==hover){
   hover=q;canvas.style.cursor='pointer';outline.box.setFromCenterAndSize(q.position,q.scale);
   outline.visible=true;tip.textContent=q.userData.label+'  ·  Klik'
  }
  tip.hidden=false;tip.style.transform='translate('+clamp(x+16,6,Math.max(6,innerWidth-253))+'px,'+clamp(y+14,80,innerHeight-120)+'px)'
 }
 function near(){
  const {x,z}=player;
  let item=null,best=1.68;
  for(const q of site.picks){
   const d=Math.hypot(Math.max(0,Math.abs(x-q.position.x)-q.scale.x/2),Math.max(0,Math.abs(z-q.position.z)-q.scale.z/2));
   if(d<best){item=q;best=d}
  }
  return item
 }
 function interact(q){
  if(!q){site.action('wave');return}
  site.action('use',q.position);labConsole.interact(q.userData.action);unmark()
 }
 function key(k,on){
  if(!mode)return false;
  if(!on){pressed.delete(k);return false}
  if(!walking()||paused)return false;
  if(pressed.has(k))return true;
  if(site.game.handle(k,k==='e'?near():null)){pressed.add(k);return true}
  if(k===' '&&site.game.driving){pressed.add(k);return true}
  if(k==='e'){if(!pressed.has(k))interact(near());pressed.add(k);return true}
  if(k===' '){if(!player.y&&!player.vy&&!pressed.has(k)){player.vy=6.56;player.pose=''}pressed.add(k);return true}
  if(!['w','a','s','d','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return false;
  pressed.add(k);invalidate();return true
 }
 function use(a){
  if(a==='next'){camIndex=(camIndex+1)%4;invalidate();return 'CAM 0'+(camIndex+1)+' ›'}
  if(a==='power')return site.setPower()?'Cadangan aktif':'Mode hemat';
  if(a==='lamp'){const lit=site.setLamp();invalidate();return lit?'Lampu menyala':'Lampu padam'}
  const d=site.doors[a.startsWith('shutter')?Number(a.slice(7)):+(a==='inner')];d.hold=!d.hold;site.action('wave',d);invalidate();
  return d.hold?'Kembalikan otomatis':'Tahan terbuka'
 }
 bind('contextmenu',e=>e.preventDefault());
 bind('pointerdown',e=>{
  if(!mode)return;
  canvas.setPointerCapture(e.pointerId);drag=true;sx=e.clientX;sy=e.clientY;pan=e.button===2||e.shiftKey;
  unmark()
 });
 bind('pointermove',e=>{
  if(!mode)return;
  if(drag&&['wide','core','iso','orbit','follow','third','top'].includes(mode)){
   const u=e.movementX,v=e.movementY;
   if(mode==='top'||(mode==='orbit'&&pan)){
    ox=clamp(ox-(u*Math.cos(yaw)+v*Math.sin(yaw))*dist/innerHeight,-18,18);
    oz=clamp(oz+(u*Math.sin(yaw)-v*Math.cos(yaw))*dist/innerHeight,-23,13)
   }else{
    az-=u*.004*o.sensitivity;el=clamp(el+v*.004*o.sensitivity,.12,1.53)
   }
   invalidate()
  }else if(performance.now()-lastTest>48){lastTest=performance.now();pick(e.clientX,e.clientY)}
 });
 bind('pointerup',e=>{
  if(!drag)return;drag=false;
  if(Math.hypot(e.clientX-sx,e.clientY-sy)<7){pick(e.clientX,e.clientY);
   if(walking()){
    mouse.set(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight);ray.setFromCamera(mouse,C);
    const hit=ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),-1.15),tmp);
    if(hit)site.game.aim(hit.x,hit.z)
   }else if(hover)interact(hover)}
 });
 bind('pointercancel',clearKeys);bind('pointerleave',unmark);
 bind('wheel',e=>{
  if(!mode)return;
  radius=clamp(radius*Math.exp(e.deltaY*.0011),3.5,62);e.preventDefault();invalidate()
 });
 function update(a,p,t,dt,snap){
  if(!mode){site.game.frame(t,dt,false,0,0,pressed);return}
  const k=snap?1:1-Math.exp(-dt*13),ratio=Math.max(1,.91/C.aspect);
  pitch+=(el-pitch)*k;yaw+=Math.atan2(Math.sin(az-yaw),Math.cos(az-yaw))*k;dist+=(radius-dist)*k;
  if(!walking())site.game.frame(t,dt,false,0,0,pressed);
  if(walking()){
   const has=(a,b)=>+(pressed.has(a)||pressed.has(b));
   const side=has('d','arrowright')-has('a','arrowleft'),fw=has('w','arrowup')-has('s','arrowdown');
   const speed=(site.game.life.crouch?1.33:pressed.has('shift')&&site.game.life.state.stamina>2?5.26:2.86)/Math.max(1,Math.hypot(side,fw));
   dx+=((Math.cos(yaw)*side-Math.sin(yaw)*fw)*speed-dx)*k;
   dz+=((-Math.sin(yaw)*side-Math.cos(yaw)*fw)*speed-dz)*k;
   if(site.game.frame(t,dt,true,side,fw,pressed)){dx=dz=0;player.speed=0}
   else if(dt)site.move(dx*dt,dz*dt,dt)
  }
  if(mode==='wide'||mode==='core'||mode==='iso'||walking()){
   if(site.game.isDriving()&&walking()){
    const car=site.game.car;
    a.set(car.x+Math.sin(car.yaw)*1.2,1.18,car.z+Math.cos(car.yaw)*1.2);
    const off=mode==='orbit'?yaw:0,high=mode==='top';
    p.copy(a).add(tmp.set(-Math.sin(car.yaw+off)*(high?.001:1),high?2.3:mode==='third'?.51:.87,-Math.cos(car.yaw+off)*(high?.001:1)).multiplyScalar((mode==='third'?6.7:10.6)*ratio));
    return
   }
   if(mode==='core')a.set(0,.7,-4.9);
   else if(mode==='wide')a.set(0,.8,-1.32);
   else if(mode==='iso')a.set(0,.73,-6.46);
   else if(mode==='top'||mode==='orbit')a.set(ox+player.x-trackX,.45,oz+player.z-trackZ);
   else a.set(player.x,1.1+player.y*.23+site.game.life.height,player.z);
   p.set(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
    .multiplyScalar(dist*(mode==='core'?Math.max(1,.42/C.aspect):mode==='wide'?Math.max(1,1.56/C.aspect):mode==='top'?Math.max(1,1.12/C.aspect):ratio)).add(a)
   if(mode==='third'||mode==='follow'){
    const baseY=p.y;
    for(let j=1;j<=32;j++){
     const f=j/32,x=a.x+(p.x-a.x)*f,z=a.z+(p.z-a.z)*f;
     for(const w of site.blockers)if(w.h>1.7&&Math.abs(w.x-x)<w.w+.12&&Math.abs(w.z-z)<w.d+.12){
      p.y=Math.max(p.y,Math.min(baseY+5,a.y+(w.h+.32-a.y)/f))
     }
    }
   }
  }else if(mode==='portrait'){
   a.set(player.x,1.25,player.z);const rot=player.angle+.25*Math.cos(.6*t);
   p.copy(a).add(tmp.set(Math.sin(rot)*5.6,.61,Math.cos(rot)*5.6).multiplyScalar(ratio))
  }else if(mode==='zone'){
   const r=rooms[index],s=Math.sign(r[2]);
   a.set(r[2],1.22,r[3]-.42);p.copy(a).add(tmp.set(-s*1.62,5.18,3.87).multiplyScalar(ratio));
   if(index===10){a.set(0,1.68,-18);p.set(.52,2.61,-9.46)}
  }else if(mode==='cctv'){
   const s=camIndex%2?-1:1,z=camIndex<2?4.9:-12.99;
   p.set(s*6.92,3.57,z);a.set(-s*1.32+Math.sin(t*.29)*.92,.71,z-4.1)
  }else if(mode==='person'){
   const w=site.people[index];a.set(w.x,1.07,w.z);
   p.copy(a).add(tmp.set(1.78,3.35,3.22).multiplyScalar(ratio))
  }else if(mode==='perimeter'){
   a.set(0,1.03,14.5);p.copy(a).add(tmp.set(1.65,9.8,12.7).multiplyScalar(Math.max(1,1.37/C.aspect)))
  }
 }
 return {view,update,use,clearKeys,key,near,walking,outline,get mode(){return mode},get index(){return index},
 dispose(){abort.abort();outline.geometry.dispose();outline.material.dispose()}}
}