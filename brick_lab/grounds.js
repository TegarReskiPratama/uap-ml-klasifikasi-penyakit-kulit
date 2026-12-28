"use strict";
// Jalur aspal mengelilingi kompleks. Dekorasi dan collider memakai seed yang sama.
function precinct(T,S,K,lamp){
 const still=K.batch(S),b=still.put,{box,peg,leaf,rim,lit}=K;
 const ink=0x152335,steel=0x475c69,amber=0xffbc32,white=0xc7dadc,red=0xee3225;
 const solids=[],wet=[],gate={z:13,open:false,f:0},grass=[];
 let seed=61022;
 function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const block=(x,z,w,d,h=3)=>solids.push({x,z,w:w/2,d:d/2,h});
 const sign=(x,y,z,text,color='#d5faff',width=2)=>{
  const c=document.createElement('canvas');c.width=512;c.height=108;const a=c.getContext('2d');
  a.fillStyle='#0d1926';a.fillRect(0,0,512,108);a.fillStyle=color;a.font='bold 78px Condensed,sans-serif';a.textAlign='center';a.fillText(text,256,83,469);
  const map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  const p=new T.Mesh(new T.PlaneGeometry(width,width*.21),new T.MeshBasicMaterial({map,side:T.DoubleSide}));p.position.set(x,y,z);S.add(p)
 };
 b(0,-.28,-5,80,.31,81,0x1e3633);
 // Jalan lingkar dan marka parkir.
 b(0,-.105,18.26,60,.15,10.8,0x1c2934);
 b(0,-.105,-35,60,.15,9.6,0x1c2934);
 for(const side of [-1,1]){
  b(25.05*side,-.11,-8.7,9.9,.15,43.2,0x1e2933);
  for(let j=0;j<17;j++)b(25*side,-.019,-29+j*2.48,.085,.028,1.24,0xb7954c);
  for(const z of [-35,18.5])for(let j=0;j<8;j++)b((2+j*3)*side,-.015,z,1.28,.028,.093,0xadac8c);
  for(const x of [1.53,6.86,9.7,12.6,15.48])b(x*side,.017,9.95,.084,.025,4.77,white);
  // Pagar kedua sisi menyisakan bukaan kendaraan selebar 4,6 unit.
  block(side*10.56,13,16.56,.64,1.65);
  for(let j=0;j<6;j++){
   let x=side*(3.68+2.74*j);
   b(x,.45,13,2.68,.9,.51,steel,rim);
   b(x,.46,13.265,2.41,.49,.035,ink);
   for(let k=-3;k<=3;k++)b(x+.315*k,.46,13.307,.156,.49,.034,amber,box,0,0,-.42);
   b(x+side*1.31,.92,13,.13,1.84,.23,steel);
   b(x+side*1.31,1.88,13,.185,.203,.21,red,peg,0,0,0,lit);
   for(let k=-4;k<5;k++)b(x+k*.279,1.21,13,.032,.76,.029,steel)
  }
  b(side*10.56,1.62,13,16.56,.07,.13,ink);
  b(side*2.46,1.58,13,.38,3.16,.55,ink);b(side*2.46,3.19,13,.39,.22,.56,red,box,0,0,0,lit);
  b(side*2.46,1.27,12.69,.32,.41,.1,0x44ddc6,box,0,0,0,lit);
  for(const [x,z] of [[18.6,11],[20,-17],[29,-30],[15,23],[32,9],[9,-40]]){
   block(side*x,z,.36,.36,5);b(side*x,2.47,z,.19,5,.19,steel,peg);
   b(side*(x-.39),4.98,z,1.16,.19,.45,ink,rim);b(side*(x-.76),4.84,z,.44,.089,.4,0xc4f5ff,box,0,0,0,lit);
   lamp(side*(x-.76),4.75,z,0xc3e5ff,28,9)
  }
  block(18.7*side,10, .29,6.1);
  b(18.7*side,.86,10,.28,1.72,6,steel);
  for(let j=0;j<4;j++){
   const x=side*(13.33+.94*j);
   b(x,.082,14.3,.39,.1,.38,ink);b(x,.35,14.3,.3,.51,.3,0xff7127,peg);
   b(x,.43,14.3,.31,.091,.31,white,peg)
  }
  for(let i=0;i<15;i++)b(side*.78,.013,13.4+i*.61,.17,.02,.53,0x101c26);
 }
 // Pos penjagaan dan peti logistik
 for(let s of [-1,1]){
  const x=16.95*s;
  block(x,10.61,2.3,2.41);
  b(x,.7,10.61,2.32,1.4,2.37,ink,rim);b(x,2,10.61,2.22,1.21,2.22,0x365361);
  for(const v of [-1,1])b(x+v,2.19,11.74,.145,1.66,.15,steel);
  b(x,2.83,10.61,2.56,.27,2.67,ink);b(x,2.99,11.69,2.38,.08,.12,red,box,0,0,0,lit);
  sign(x,1.09,11.807,s<0?'R.P.D. 06':'SECURITY');
  for(let i=0;i<3;i++){
   b(s*19.39,.49,4.4+i*1.24,.98,.98,1.11,0x765535,rim);block(s*19.39,4.4+i*1.24,1,1.12,1);
   for(let j of [-.3,.3])b(s*19.39+j,.99,4.4+i*1.24,.073,.021,1.1,ink)
  }
 }
 sign(-5.12,1.24,13.12,'BATAS AMAN','#ffd979',2.27);
 for(const [x,z,w,d,mud] of [[-4.9,16.2,2.88,1.49,0],[7.2,18.2,3,1.58,1],[.2,21.15,2.72,1.36,0],[-10.9,20,2.6,2.1,1],[23.8,-12,1.9,3,0],[-24,-5,2.51,3,1],[13,25,3,1.7,1],[-7.3,10,1.28,.72,0],[27,-33,2.2,2,0]]){
  wet.push({x,z,w,d,mud});
  const c=mud?0x58412e:0x324e66;
  b(x,.014,z,1.82*w,.016,1.82*d,c,peg);
  for(let i=0;i<10;i++){
   const a=i*.628,scale=.47+.49*rnd();
   b(x+w*.695*Math.sin(a),.0145+.00035*i,z+d*.705*Math.cos(a),w*scale,.015,d*scale,c,peg);
   if(i%3===0)b(x+w*1.12*Math.sin(a),.012,z+d*1.21*Math.cos(a),w*.158,.012,d*.138,c,peg)
  }
  for(let j=0;j<8;j++)b(x+(rnd()-.5)*w*1.27,.027,z+(rnd()-.5)*d*1.11,.14+rnd()*.81,.007,.04,mud?0x745239:0x5892ab)
 }
 function road(x,z){return (Math.abs(x)<30&&(z< -30.1&&z> -39.9||z>12.8&&z<23.72||Math.abs(x)>20.08&&z>=-30.3&&z<13))}
 function field(x,z){return !road(x,z)&&(Math.abs(x)>24&&Math.abs(x)<29&&z>24&&z<43||Math.abs(x)<17&&Math.abs(x)>5&&z>24.55&&z<26.7||Math.abs(x)>27&&z< -40)}
 for(let i=0;i<470;i++){
  const x=rnd()*76-38,z=rnd()*76-43;
  if(!field(x,z)||solids.some(v=>(v.x-x)**2+(v.z-z)**2<6.25))continue;
  const h=1.75+rnd()*2.21;
  block(x,z,.6,.6,h);b(x,h/2-.06,z,.57,h,.57,0x4e3627,peg);
  for(let j=0;j<3;j++){
   let y=h*(.67+j*.23),w=h*(.89-j*.21),c=[0x1d5141,0x27634f,0x407e57][j];
   b(x,y,z,w,.86,w,c,leaf,0,i,0);
   for(let n=0;n<4;n++)b(x+Math.sin(n*1.57+i)*w*.31,y+.31,z+Math.cos(n*1.57+i)*w*.31,.24,.19,.24,c,peg)
  }
 }
 const blades=new T.InstancedMesh(new T.ConeGeometry(.07,1,3),new T.MeshLambertMaterial(),3600),u=new T.Object3D();
 blades.instanceMatrix.setUsage(T.DynamicDrawUsage);S.add(blades);
 for(let j=0;j<1280;j++){
  const x=rnd()*77-38.5,z=rnd()*76-43;if(!field(x,z))continue;
  if(rnd()<.2)b(x,.02,z,.42+rnd(),.37+rnd()*.36,.68,0x395d38,leaf);
  if(rnd()<.29)b(x,.015,z,.32,.29,.37,0x536160,leaf);
  for(let k=0;k<5;k++){
   let ix=grass.length;if(ix===3600)break;
   grass.push({x:x+rnd()*.8,z:z+rnd()*.8,h:.24+rnd()*.55});
   blades.setColorAt(ix,new T.Color([0x4c723c,0x2b5643,0x53774d][ix%3]))
  }
 }
 blades.count=grass.length;blades.frustumCulled=false;
 for(let i=0;i<280;i++)b(64*rnd()-32,.012,15+rnd()*12,.14,.017,.074,i%2?0x95612f:0x778347,box,0,rnd()*5);
 still.flush();
 const wings=K.batch(S,true);
 let last=-1;
 function update(t,dt,walkers){
  gate.f+=Math.sign(+gate.open-gate.f)*Math.min(dt*1.25,Math.abs(+gate.open-gate.f));
  for(let s of [-1,1]){
   const x=s*(1.16+2.28*gate.f);
   wings.put(x,.89,12.56,2.31,1.78,.18,ink,rim);
   for(let j=-2;j<=2;j++)wings.put(x+j*.41,.87,12.56,.14,1.61,.24,steel);
   for(let a of [-1,1])wings.put(x,1.51,12.56+a*.132,2.2,.074,.042,gate.open?0x5ff2d7:red,box,0,0,0,lit)
  }
  wings.flush();
  if(t-last<.088)return;last=t;
  for(let i=0;i<grass.length;i++){
   const g=grass[i],wave=Math.sin(i*.11+2*t);
   const near=walkers.some(o=>Math.abs(o.x-g.x)<1.05&&Math.abs(o.z-g.z)<1.03);
   u.position.set(g.x,g.h*(near?.16:.43)-.11,g.z);
   u.scale.set(1,g.h,1);u.rotation.set(near?1.2:.18,.7*i,.26*wave);u.updateMatrix();
   blades.setMatrixAt(i,u.matrix)
  }
  blades.instanceMatrix.needsUpdate=true
 }
 function surface(x,z){
  for(const q of wet)if(((x-q.x)/q.w)**2+((z-q.z)/q.d)**2<1)return q.mud?'mud':'water';
  return road(x,z)?'asphalt':field(x,z)?'grass':z>=7?'paving':Math.abs(x)<1.5&&z< -6?'metal':'lab'
 }
 return {solids,gate,update,surface,wet}
}
