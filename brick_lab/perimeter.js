"use strict";
// Adegan perimeter terpisah dari navigasi, data penelitian, dan statistik model.
function watchFence({T,S,group,actor,box,lamp,halo}){
 const posts=[],outside=[],from=new T.Vector3(),to=new T.Vector3(),line=new T.Vector3();
 const fence=10.22,minZ=12.35;
 for(const [i,x] of [-4.6,4.6,-10.3,10.3].entries()){
  const o=actor(false,i===1||i===2?5:3),role=i===1||i===2?'Polisi R.P.D.':'Keamanan',tone=role!=='Keamanan'?0x489aff:0xff7829;
  o.root.position.set(x,0,9.18);o.hip.position.y=.9;
  const badge=new T.Mesh(box,new T.MeshBasicMaterial({color:tone}));
  badge.scale.set(.59,.088,.083);badge.position.set(0,.586,.389);if(role==='Keamanan')o.head.add(badge);
  const sign=document.createElement('canvas');sign.width=256;sign.height=80;
  const pen=sign.getContext('2d');pen.fillStyle=i?'#113263':'#202931';pen.fillRect(0,0,256,80);
  pen.font='bold 41px sans-serif';pen.fillStyle='white';pen.textAlign='center';pen.fillText(role!=='Keamanan'?'R.P.D.':'GUARD',128,53);
  const map=new T.CanvasTexture(sign);map.colorSpace=T.SRGBColorSpace;
  const id=new T.Mesh(new T.PlaneGeometry(.72,.225),new T.MeshBasicMaterial({map}));
  id.position.set(0,.436,.263);o.chest.add(id);
  const bolt=new T.Mesh(box,new T.MeshBasicMaterial({color:0xffd486}));bolt.visible=false;S.add(bolt);
  const glare=halo(x,1.3,10.7,0xffb654,1.19,1.19);glare.visible=false;
  lamp(x,3.3,10,tone,18,6);
  posts.push({role,o,bolt,glare,clock:i*.28,shots:0,target:i})
 }
 for(let i=0;i<8;i++){
  const o=actor(true,i%3);o.root.position.set((i<4?-1:1)*(3.97+(i%4)*3.31),0,12.68+(i%3)*.85);
  o.root.rotation.y=Math.PI;o.hip.position.y=.91;
  outside.push({o,x:(i<4?-1:1)*(3.97+(i%4)*3.31),hit:0,hp:3,wait:0})
 }
 lamp(0,3.8,14.6,0x87cfff,22,8);
 function tick(t,dt){
  for(const [i,z] of outside.entries()){
   const o=z.o,v=o.root.position,phase=3.7*t+2*i;
   if(z.wait>0){z.wait=Math.max(0,z.wait-dt);o.root.visible=false;continue}
   o.root.visible=true;z.hit=Math.max(0,z.hit-dt);
   v.x=z.x+.54*Math.sin(phase*.27);v.z=Math.max(minZ,v.z+dt*(z.hit>0?1.67:-.72));
   o.chest.rotation.x=.24-1.42*z.hit+.061*Math.sin(phase);
   o.hip.position.y=.91+.029*Math.cos(phase*2);
   o.head.rotation.y=.24*Math.sin(phase*.43);
   for(const {thigh,s} of o.legs)thigh.rotation.x=s*.36*Math.sin(phase);
   for(const {upper,s} of o.arms)upper.rotation.x=-1.32+.18*s*Math.sin(phase)
  }
  for(const [i,g] of posts.entries()){
   const {o,bolt,glare}=g;g.clock-=dt;
   if(g.clock<=0){
    let best=Infinity;
    for(const [k,q] of outside.entries()){
     const rank=q.o.root.position.z+Math.abs(q.x-o.root.position.x)*.47;
     if(!q.wait&&rank<best){g.target=k;best=rank}
    }
    g.clock=1.21+i*.16;
    if(best<Infinity){
     const z=outside[g.target];g.shots++;z.hit=.24;
     if(--z.hp===0){z.hp=3;z.wait=.74}
    }
   }
   const target=outside[g.target],v=target.o.root.position;
   const age=1.21+i*.16-g.clock;
   o.root.rotation.y=Math.atan2(v.x-o.root.position.x,v.z-o.root.position.z);
   o.chest.rotation.x=-.1*Math.max(0,1-age*6);
   for(const {upper,s} of o.arms)upper.rotation.x=-1.22+.14*s;
   glare.visible=age<.143;bolt.visible=age<.153;
   if(bolt.visible){
    o.muzzle.getWorldPosition(from);to.set(v.x,1.45,v.z);
    glare.position.copy(from);line.subVectors(to,from);
    bolt.position.copy(from).addScaledVector(line,.5);
    bolt.scale.set(.028,.028,line.length());bolt.lookAt(to)
   }
   if(target.wait>0&&target.wait<.55)v.z=15.61
  }
  for(const z of outside)if(z.wait>0&&z.wait<.52)z.o.root.position.z=15.61
 }
 return {posts,outside,tick,fence,minZ}
}