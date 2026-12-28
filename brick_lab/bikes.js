"use strict";
function addBikes(T,S,K,lamp,fleet){
 const {rim,peg,box,lit}=K;
 for(const [i,[title,x,z,color]] of [
  ['Motor polisi',5.35,15.89,0x2860bd],['Sport',-5.32,15.89,0xdd3535],
  ['Trail',-36.36,4.9,0xf29a22],['Klasik',-33.61,4.9,0x428875],['Sepeda',11.46,9.47,0x37aba6]
 ].entries()){
  const root=new T.Group(),body=new T.Group(),fork=new T.Group(),wheels=[];
  root.add(body);body.add(fork);S.add(root);fork.position.set(0,.43,.89);
  const dark=0x142331,steel=0x73838e,white=0xd6e2e4,cycle=i===4;
  const kit=K.batch(body),b=kit.put,parts=K.batch(fork),a=parts.put;
  for(let side of [-1,1]){
   const w=new T.Group();(side<0?root:fork).add(w);
   w.position.set(0,side<0?.43:0,side<0?-.87:0);wheels.push(w);
   const tire=new T.Mesh(new T.TorusGeometry(.342,cycle?.05:.107,8,22),new T.MeshStandardMaterial({color:0x101316}));
   tire.rotation.y=Math.PI/2;w.add(tire);
   const spokes=K.batch(w);
   for(let j=0;j<7;j++)spokes.put(0,0,0,.062,.049,.69,steel,box,j*Math.PI/7);
   spokes.put(0,0,0,.22,.32,.22,steel,peg,0,0,1.57);spokes.flush();
   b(.155*side,.5,-.53,.086,.11,.98,steel,box,-.09);
   a(.151*side,.51,-.15,.079,.077,1.25,steel,box,1.25);
   a(.43*side,1.1,-.32,.33,.115,.11,dark,rim);
   if(!cycle){
    b(.235*side,.63,-.64,.135,.126,.84,steel,rim,.16);
    b(.24*side,1.02,.33,.12,.36,.65,color,rim);
    if(!i)b(.34*side,.94,-.72,.267,.44,.51,white,rim);
    a(.49*side,1.3,-.27,.21,.13,.085,steel,rim)
   }
  }
  b(0,.86,-.27,.129,.97,.12,color,box,-.42);
  b(0,.77,.25,.133,1.16,.14,color,box,.95);
  b(0,1.12,-.24,.49,.16,cycle?.4:.96,dark,rim);a(0,1.09,-.28,1.05,.077,.094,steel);
  if(!cycle){
   b(0,.604,.11,.4,.43,.67,dark,rim);b(0,1.15,.38,.54,.42,.64,color,rim);
   for(let j=0;j<4;j++)b(0,.46+.085*j,.04,.508,.031,.364,steel);
   a(0,.838,.025,.504,.484,.342,color,rim);
   b(0,1.015,-.912,.51,.135,.45,color,rim);
   for(const side of [-1,1])b(.153*side,1.38,.47,.118,.056,.118,white,peg)
  }
  kit.flush();parts.flush();
  const light=lamp(x,1,z,0xd5eaff,0,6),led=K.batch(body,true);
  const c={root,body,x,z,yaw:0,title,bike:true,cycle,width:.46,length:1.33,v:0,steer:0,dist:0,lights:false,siren:false,brake:false,opening:0};
  c.draw=(dt,t)=>{
   root.position.set(c.x,0,c.z);root.rotation.y=c.yaw;
   body.rotation.z=.017*c.v*c.steer;body.position.y=.014*Math.sin(14*t)*Math.min(1,Math.abs(c.v)/2);
   fork.rotation.y=-.45*c.steer;for(const w of wheels)w.rotation.x=c.dist/.43;
   light.intensity=c.lights?24:0;light.position.set(c.x+Math.sin(c.yaw)*3.53,1,c.z+Math.cos(c.yaw)*3.53);
   led.put(0,1.26,1.103,.36,.129,.36,c.lights?0xfff4bb:0x77858d,peg,1.57,0,0,lit);
   led.put(0,1.02,-1.13,.31,.14,.09,c.brake?0xff322c:0x882424,box,0,0,0,lit);
   if(!i)for(let s of [-1,1])led.put(.35*s,1.2,-.73,.21,.19,.26,c.siren&&s*Math.sin(t*12)>0?0x9bffff:color,peg,0,0,0,lit);
   led.flush()
  };
  c.draw(0,0);fleet.push(c)
 }
}
