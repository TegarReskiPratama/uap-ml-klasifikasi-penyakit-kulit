"use strict";
// Adegan perimeter terpisah dari navigasi, data penelitian, dan statistik model.
function watchFence({T,S,group,actor,box,lamp,halo}){
 const posts=[],outside=[],from=new T.Vector3(),to=new T.Vector3(),line=new T.Vector3();
 const fence=13,minZ=14.22;
 for(const [i,x] of [-4.6,4.6,-10.3,10.3].entries()){
  const o=actor(false,i===1||i===2?5:3),role=i===1||i===2?'Polisi R.P.D.':'Keamanan',tone=role!=='Keamanan'?0x489aff:0xff7829;
  o.root.position.set(x,.54,11.86);o.hip.position.y=.9;
  const badge=new T.Mesh(box,new T.MeshBasicMaterial({color:tone}));
  badge.scale.set(.59,.088,.083);badge.position.set(0,.586,.389);if(role==='Keamanan')o.head.add(badge);
  const sign=document.createElement('canvas');sign.width=256;sign.height=80;
  const pen=sign.getContext('2d');pen.fillStyle=i?'#113263':'#202931';pen.fillRect(0,0,256,80);
  pen.font='bold 41px sans-serif';pen.fillStyle='white';pen.textAlign='center';pen.fillText(role!=='Keamanan'?'R.P.D.':'GUARD',128,53);
  const map=new T.CanvasTexture(sign);map.colorSpace=T.SRGBColorSpace;
  const id=new T.Mesh(new T.PlaneGeometry(.72,.225),new T.MeshBasicMaterial({map}));
  id.position.set(0,.436,.263);o.chest.add(id);
  const bolt=new T.Mesh(box,new T.MeshBasicMaterial({color:0xffd486}));bolt.visible=false;S.add(bolt);
  const glare=halo(x,1.8,12.9,0xffb654,1.19,1.19);glare.visible=false;
  lamp(x,3.3,12,tone,18,6);
  posts.push({role,o,bolt,glare,clock:i*.28,shots:0,target:i})
 }
 for(let i=0;i<12;i++){
  const o=actor(true,i%4);o.root.position.set((i<6?-1:1)*(3.41+(i%6)*2.49),0,15.6+(i%4)*2.15);
  o.root.rotation.y=Math.PI;o.hip.position.y=.91;
  outside.push({o,x:(i<6?-1:1)*(3.41+(i%6)*2.49),hit:0,hp:3,wait:0})
 }
 lamp(0,3.8,14.6,0x87cfff,22,8);
 return {posts,outside,fence,minZ}
}
