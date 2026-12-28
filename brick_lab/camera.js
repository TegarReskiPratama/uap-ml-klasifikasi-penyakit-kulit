"use strict";
function flightDeck(T,R,C,site,invalidate){
 const canvas=R.domElement,pressed=new Set(),o=visualOptions.settings;
 const mouse=new T.Vector2(),ray=new T.Raycaster(),hits=[];
 const tmp=new T.Vector3(),outline=new T.Box3Helper(new T.Box3(),0xffbc69);
 let mode='',roomIndex=0,drag=false,startX,startY,distance=18,yaw=.05,pitch=.7,desiredYaw=.05,desiredPitch=.7;
 let hover=null,focus=null,lastTest=0,camIndex=0,dx=0,dz=0,lampOn=true;
 const clamp=T.MathUtils.clamp,walk=()=>mode==='first'||mode==='third';
 const tip=labConsole.tip;
 const abort=new AbortController();
 function bind(el,type,fn){el.addEventListener(type,fn,{signal:abort.signal})}
 function clearKeys(){pressed.clear();drag=false;dx=dz=0}
 function unmark(){
  outline.visible=false;tip.hidden=true;hover=null;canvas.style.cursor=''
 }
 function view(m,i=0){
  clearKeys();unmark();focus=null;mode=m;roomIndex=i;
  labConsole.mode(!!m);
  if(m==='orbit'||m==='inspect'){distance=19;desiredYaw=yaw=.42;desiredPitch=pitch=.78}
  if(walk()){desiredYaw=yaw=0;desiredPitch=pitch=-.058}
  invalidate()
 }
 function pick(x,y){
  if(!mode||drag||!room.contains(canvas))return;
  mouse.set(2*x/innerWidth-1,1-2*y/innerHeight);ray.setFromCamera(mouse,C);
  hits.length=0;ray.intersectObjects(site.picks,false,hits);
  const hit=hits.find(h=>h.distance<32&&(!walk()||h.distance<5.8)&&
    (h.object.position.z>=-7||site.north.visible));
  if(!hit){unmark();return}
  const q=hit.object;
  if(q!==hover){
   hover=q;canvas.style.cursor='pointer';outline.box.setFromCenterAndSize(q.position,q.scale);
   outline.visible=true;tip.textContent=q.userData.label+'  ·  Klik / E'
  }
  tip.hidden=false;tip.style.transform='translate('+clamp(x+16,6,Math.max(6,innerWidth-253))+'px,'+clamp(y+14,80,innerHeight-120)+'px)'
 }
 function interact(){
  if(!hover)return;
  const q=hover,d=q.userData;
  if(mode==='inspect'){focus=q;mode='detail';invalidate();tip.textContent=d.label+' · Klik lagi untuk membuka';return}
  if(['gate','inner','lamp','power','next'].includes(d.action)){
   const message=use(d.action);tip.textContent=message;return
  }
  if(mode==='detail'&&focus===q||['input','scores','xai','report','CN','RN','cctv','map','settings','research','arena'].includes(d.action)){
   labConsole.interact(d.action);return
  }
  focus=q;mode='detail';invalidate()
 }
 function key(k,on){
  if(!mode)return false;
  if(!on){pressed.delete(k);return false}
  if(k==='e'){if(!hover)pick(innerWidth/2,innerHeight/2);interact();return true}
  if(!walk()||!['w','a','s','d','shift','arrowup','arrowdown','arrowleft','arrowright'].includes(k))return false;
  pressed.add(k);invalidate();return true
 }
 function use(a){
  if(a==='next'){camIndex=(camIndex+1)%4;invalidate();return 'CAM 0'+(camIndex+1)+' ›'}
  if(a==='power')return site.setPower()?'Cadangan aktif':'Mode hemat';
  if(a==='lamp'){lampOn=site.setLamp();invalidate();return lampOn?'Lampu menyala':'Lampu padam'}
  const d=site.doors[+(a==='inner')];d.hold=!d.hold;invalidate();
  return d.hold?'Tutup pintu':'Buka pintu'
 }
 bind(canvas,'pointerdown',e=>{
  if(!mode)return;
  canvas.setPointerCapture(e.pointerId);drag=true;startX=e.clientX;startY=e.clientY
 });
 bind(canvas,'pointermove',e=>{
  if(!mode)return;
  if(drag&&(walk()||mode==='orbit'||mode==='inspect')){
   desiredYaw-=e.movementX*.004*o.sensitivity;
   desiredPitch=clamp(desiredPitch+(walk()?-1:1)*e.movementY*.004*o.sensitivity,walk()?-.82:.26,walk()?.87:1.43);
   invalidate()
  }else if(performance.now()-lastTest>48){lastTest=performance.now();pick(e.clientX,e.clientY)}
 });
 bind(canvas,'pointerup',e=>{
  if(!drag)return;drag=false;
  if(Math.hypot(e.clientX-startX,e.clientY-startY)<7){pick(e.clientX,e.clientY);interact()}
 });
 bind(canvas,'pointercancel',clearKeys);bind(canvas,'pointerleave',unmark);
 bind(canvas,'wheel',e=>{
  if(mode!=='orbit'&&mode!=='inspect')return;
  distance=clamp(distance+e.deltaY*.012,7,38);e.preventDefault();invalidate()
 });
 function update(a,p,t,dt,snap){
  if(!mode)return;
  const k=snap?1:1-Math.exp(-dt*12),ratio=Math.max(1,.83/C.aspect);
  pitch+=(desiredPitch-pitch)*k;yaw+=(desiredYaw-yaw)*k;
  if(mode==='iso'||mode==='orbit'||mode==='inspect'){
   const radius=mode==='iso'?33:mode==='inspect'?Math.min(distance,13):distance;
   const az=mode==='iso'?.46:yaw,el=mode==='iso'?.86:pitch;
   a.set(0,.73,mode==='iso'?-6.46:0);
   p.set(Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(radius*ratio).add(a)
  }else if(mode==='zone'){
   const z=rooms[roomIndex],side=Math.sign(z[2]);
   a.set(z[2],1.59,z[3]-.58);
   p.set(z[2]-side*(z[3]<-6?1.46:1.27),(z[3]<-6?4.1:3.74)+(ratio-1)*4.7,z[3]+(z[3]<-6?1.97:5.2));
   if(roomIndex===10){a.set(0,1.68,-18);p.set(.52,2.61,-9.46)}
  }else if(mode==='cctv'){
   const side=camIndex%2?-1:1,z=camIndex<2?4.9:-12.99;
   p.set(side*6.92,3.57,z);a.set(-side*1.32+Math.sin(t*.29)*.92,.71,z-4.1)
  }else if(mode==='detail'){
   a.copy(focus.position);p.copy(a).add(tmp.set(1,1.68,3.6))
  }else if(walk()){
   const side=+pressed.has('d')-pressed.has('a'),forward=+pressed.has('w')-pressed.has('s')+Number(pressed.has('arrowup'))-Number(pressed.has('arrowdown'));
   desiredYaw+=dt*1.7*(+pressed.has('arrowleft')-pressed.has('arrowright'));
   const speed=(pressed.has('shift')?4.45:2.72)/Math.max(1,Math.hypot(side,forward));
   dx+=((Math.cos(yaw)*side-Math.sin(yaw)*forward)*speed-dx)*k;
   dz+=((-Math.sin(yaw)*side-Math.cos(yaw)*forward)*speed-dz)*k;
   site.move(dx*dt,dz*dt,yaw,dt);
   const v=site.player.p.position;
   tmp.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch));
   if(mode==='third'){
    a.set(v.x,v.y+1.41,v.z);p.copy(a).addScaledVector(tmp,-3.5);p.y=clamp(p.y+1.37,1.15,3.95);site.clip(a,p);
    site.player.p.visible=p.distanceToSquared(a)>1.23
   }else{
    p.set(v.x,v.y+1.91,v.z);a.copy(p).addScaledVector(tmp,2.61)
   }
  }else{
   const unit=mode==='guard'?site.officer.p:mode==='tech'?site.mechanic.p:site.scientist.root;
   a.copy(unit.position);a.y=1.36;
   p.copy(a).add(tmp.set(mode==='guard'?1.7:.68,1.35,mode==='infected'?2.85:Math.min(-6.98-a.z,2.03)));
  }
 }
 return {view,update,use,clearKeys,key,outline,get mode(){return mode},dispose(){abort.abort();outline.geometry.dispose();outline.material.dispose()}}
}
