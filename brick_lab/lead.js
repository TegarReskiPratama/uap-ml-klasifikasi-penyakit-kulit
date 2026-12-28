function leadResearcher(T,S){
 const red=0xff3024,ice=0xb3f5ff,ball=new T.SphereGeometry(.5,12,8);
 function tex(fn){let c=document.createElement('canvas');c.width=512;c.height=256;fn(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
let glow=tex(a=>{a.scale(2,1);let g=a.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'#fff');g.addColorStop(.28,'#ffffff55');g.addColorStop(1,'#fff0');a.fillStyle=g;a.fillRect(0,0,256,256)});
function group(parent,x=0,y=0,z=0){let a=new T.Group();parent.add(a);a.position.set(x,y,z);return a}
const fabric={};
function part(p,c,x,y,z,w,h,d,g=ball,rx=0,rz=0){
 let key=c+'_'+(c===red||c===ice);
 let m=fabric[key]??=(c===red||c===ice?new T.MeshBasicMaterial({color:c}):new T.MeshPhongMaterial({color:c,shininess:10}));
 let q=new T.Mesh(g,m);p.add(q);q.position.set(x,y,z);q.scale.set(w,h,d);q.rotation.set(rx,0,rz);return q}
function contact(p,x,z,w,d,opacity=.9){
 let q=new T.Mesh(new T.PlaneGeometry(w,d),new T.MeshBasicMaterial({color:0x000000,transparent:true,map:glow,opacity,depthWrite:false}));
 q.rotation.x=-Math.PI/2;q.position.set(x,.037,z);p.add(q);return q}
function rounded(w,h,d,r=.024){
 let g=new T.BoxGeometry(w,h,d,4,4,4),p=g.attributes.position,n=g.attributes.normal;
 r=Math.min(r,w*.36,h*.36,d*.36);
 let v=new T.Vector3(),lim=new T.Vector3(w/2-r,h/2-r,d/2-r),low=lim.clone().negate();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);let u=v.clone().clamp(low,lim),a=v.sub(u).normalize();u.addScaledVector(a,r);
  p.setXYZ(i,u.x,u.y,u.z);n.setXYZ(i,a.x,a.y,a.z)
 }return g
}

 const root=group(S),hip=group(root),chest=group(hip),head=group(chest,0,.765,0),legs=[],arms=[],c=0xf5cfaa,j=0x103e75,tr=0x232630;
  function toy(p,col,x,y,z,g,map){let m=new T.MeshPhongMaterial({color:col,shininess:60,specular:0x515151,map:map||null}),q=new T.Mesh(g,m);q.position.set(x,y,z);p.add(q);return q}
 function brick(p,col,x,y,z,w,h,d,r){return toy(p,col,x,y,z,rounded(w,h,d,r))}
 function tube(p,col,x,y,z,r,h){return toy(p,col,x,y,z,new T.CylinderGeometry(r,r,h,32))}
 contact(root,0,0,1.9,1.22);contact(root,.16,-.27,1.5,2,.7);
 brick(hip,tr,0,.007,0,.756,.145,.411);
 let torso=rounded(.79,.68,.421,.037),posi=torso.attributes.position;
 for(let i=0;i<posi.count;i++)posi.setX(i,posi.getX(i)*(1-(posi.getY(i)+.34)*.29));
 let body=toy(chest,j,0,.421,0,torso);body.material=Array(6).fill(body.material);body.material[4]=new T.MeshPhongMaterial({map:tex(a=>printUniform(a,true))});
 tube(chest,c,0,.78,0,.206,.11);
 let shape=[[0,.042],[.25,.042],[.31,.067],[.337,.11],[.337,.552],[.325,.585],[.29,.616],[.23,.62],[0,.62]];
 let skull=new T.LatheGeometry(shape.map(([x,y])=>new T.Vector2(x,y)),48);skull.rotateY(Math.PI);
 let uv=skull.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,Math.max(0,Math.min(1,(skull.attributes.position.getY(i)-.106)/.45)));
 toy(head,0xffffff,0,0,0,skull,tex(a=>printFace(a,true)));
 const hc=0x927052;
  for(let s of [-1,1]){
  brick(head,hc,s*.32,.46,-.057,.112,.27,.34,.052);
  let h=brick(head,hc,s*.192,.6,-.03,.338,.157,.49,.068);h.rotation.z=-.19*s;
  let thigh=group(hip,s*.192,-.117,0),shin=group(thigh),foot=group(shin);
  tube(thigh,tr,0,-.066,0,.21,.364).rotation.z=Math.PI/2;
  brick(thigh,tr,0,-.388,0,.361,.598,.34);brick(foot,tr,0,-.635,.061,.362,.159,.478);
  for(let k=0;k<2;k++)tube(thigh,0x101c27,0,-.115-k*.341,-.175,.116,.012).rotation.x=Math.PI/2;
  legs.push({thigh,shin,foot,s});
  let upper=group(chest,s*.402,.634,0),elbow=group(upper,0,-.301,0);
  upper.rotation.z=.18*s;
  tube(upper,j,0,-.12,0,.129,.282);
  part(upper,j,0,.006,0,.259,.252,.253);
  brick(upper,j,0,-.259,0,.247,.193,.253,.065);
  elbow.rotation.x=-.5;
  tube(elbow,j,0,-.117,0,.126,.277);
  tube(elbow,c,0,-.28,0,.084,.112);
  let grip=toy(elbow,c,0,-.405,0,new T.TorusGeometry(.117,.055,12,26,Math.PI*1.51));
  grip.rotation.order='YXZ';grip.rotation.y=Math.PI/2;grip.rotation.z=-Math.PI*.25;
  arms.push({upper,elbow,s});
 }
 brick(head,hc,0,.508,-.235,.558,.271,.245,.08);

 dressFigure(T,{head,arms,legs,chest,brick,tube,toy,group},true);
 brick(chest,0x172e49,0,.45,-.233,.55,.38,.068);
 brick(chest,0x295183,0,.45,-.274,.36,.095,.04);
 root.scale.setScalar(.94);batchFixedParts(root,T);
 root.traverse(node=>node.userData.player=true);
 return {root,hip,chest,head,legs,arms}
}
