"use strict";
function patrolFleet(T,S,K,lamp){
 const {peg,box,rim,lit,glass}=K,ink=0x101a25,gray=0x354451,white=0xd8e8ec;
 const fleet=[];
 function make(x,z,yaw,color,kind){
  const root=new T.Group(),door=new T.Group(),body=new T.Group(),wheels=[],police=kind<2||kind===3;
  S.add(root);root.add(body);body.add(door);
  const trim=K.batch(body),b=trim.put,doorKit=K.batch(door);
  const y=kind===1?.21:0;
  if(kind===3){
   b(0,1.98,-.77,2.03,1.41,2.27,white,rim);
   for(const s of [-1,1]){
    b(s*1.03,1.94,-.77,.06,.84,.25,0xcb2c34);
    b(s*1.031,1.94,-.77,.065,.25,.85,0xcb2c34)
   }
  }
  b(0,.49,0,1.89,.5,3.93,color,rim);
  b(0,.87,0,1.93,.44,3.86,white,rim);
  b(0,1.095,0,1.93,.14,3.76,color,rim);
  b(0,1.19,1.28,1.86,.136,1.11,color,rim);
  b(0,1.17,-1.41,1.84,.17,.93,color,rim);
  b(0,2.19+y,-.18,1.9,.16,2.28,white,rim);
  b(0,1.24,-.08,1.6,.22,1.72,ink);
  b(0,1.73+y/2,.936,1.72,.89+y,.04,0x96deff,box,-.09,0,0,glass);
  b(0,1.68,-1.27,1.7,.82,.04,0x98c8dc,box,0,0,0,glass);
  for(let s of [-1,1]){
   b(s*.876,1.71+y/2,.916,.113,1.04+y,.139,color,box,-.09);
   b(s*.876,1.71+y/2,-1.22,.122,1.04+y,.142,color);
   b(s*.88,1.71+y/2,-.45,.1,1.04+y,.1,color);
   b(s*.89,1.71+y/2,-.84,.05,.92+y,.67,0x3c5362);
   b(s*.52,1.36,-.36,.62,.57,.16,ink,rim);
   b(0,.51,1.97*s,1.99,.18,.105,ink);
   if(s>0){b(.929,1.51,.17,.111,.74,1.28,white);b(.939,1.89,.18,.081,.67,1.31,0x9bd8e4,box,0,0,0,glass)}
   for(const z of [-1.21,1.27]){
    const hub=new T.Group();hub.position.set(.948*s,.48,z);root.add(hub);wheels.push(hub);
    const t=K.batch(hub);
    t.put(0,0,0,.92,.271,.92,0x0b0c0f,peg,0,0,Math.PI/2);
    t.put(.148*s,0,0,.553,.063,.553,gray,peg,0,0,Math.PI/2);
    for(let n=0;n<5;n++)t.put(.19*s,.172*Math.cos(n*1.257),.172*Math.sin(n*1.257),.052,.095,.086,white);
    t.flush()
   }
  }
  door.position.set(-.929,0,.81);doorKit.put(0,1.405,-.65,.107,.58,1.29,white);
  doorKit.put(0,1.891,-.65,.081,.73+y,1.29,0x9bd8e4,box,0,0,0,glass);
  doorKit.put(-.045,1.48,-1.07,.102,.071,.23,ink,rim);doorKit.flush();
  b(0,.91,1.959,.9,.28,.068,ink);b(0,2.36+y,-.32,1.33,.1,.33,ink);
  for(let n=-2;n<=2;n++){b(n*.15,.91,2.009,.054,.176,.05,gray);b(n*.28,1.27,-1.61,.16,.07,.16,color,peg)}
  for(let s of [-1,1])for(let n=0;n<4;n++)b(s*.794,2.295+y,n*.441-.94,.144,.081,.144,white,peg);
  const panel=document.createElement('canvas');panel.width=384;panel.height=132;let ctx=panel.getContext('2d');
  ctx.fillStyle='#12263e';ctx.fillRect(0,0,384,132);ctx.fillStyle='#f8ffff';ctx.font='bold 103px Condensed, sans-serif';ctx.textAlign='center';ctx.fillText(['R.P.D.','R.P.D.','RISET','MEDIS','KOTA','GUARD'][kind],192,104,354);
  const print=new T.CanvasTexture(panel);print.colorSpace=T.SRGBColorSpace;
  for(const s of [-1,1]){
   const mark=new T.Mesh(new T.PlaneGeometry(1.16,.39),new T.MeshBasicMaterial({map:print}));
   mark.position.set(1.002*s,.874,.132);mark.rotation.y=s*Math.PI/2;body.add(mark)
  }
  const steering=new T.Group();steering.position.set(-.36,1.59,.55);body.add(steering);
  const wheel=new T.Mesh(new T.TorusGeometry(.185,.035,6,14),new T.MeshBasicMaterial({color:ink}));steering.add(wheel);
  const spokes=K.batch(steering);spokes.put(0,0,0,.37,.038,.04,gray);spokes.flush();
  trim.flush();
  const signals=K.batch(body,true),head=lamp(x,1,z,0xb6e4ff,0,6);
  const car={title:["Sedan R.P.D.","SUV R.P.D.","Mobil riset","Ambulans","Mobil warga","Patroli lab"][kind],root,body,door,x,z,yaw,kind,v:0,steer:0,opening:0,lights:false,siren:false,brake:false,dist:0};
  car.draw=(dt,t)=>{
   root.position.set(car.x,0,car.z);root.rotation.y=car.yaw;
   door.rotation.y=car.opening*1.17;
   steering.rotation.z=car.steer*1.6;
   body.position.y=.012*Math.min(1,Math.abs(car.v)/2)*Math.sin(t*13);
   body.rotation.z=.0026*car.steer*car.v;body.rotation.x=car.brake?.018:0;
   for(const w of wheels){w.rotation.order='YXZ';w.rotation.y=w.position.z>0?car.steer*.39:0;w.rotation.x=car.dist/.46}
   head.intensity=car.lights?27:0;head.position.set(car.x+Math.sin(car.yaw)*3.8,1.21,car.z+Math.cos(car.yaw)*3.8);
   for(const s of [-1,1]){
    const glow=(car.siren)&&Math.sin(12*t+kind)*s>0;
    signals.put(s*.38,2.48+y,-.32,.55,.174,.262,glow?(s<0?0xff5142:0x429eff):(s<0?0x731913:0x142683),rim,0,0,0,lit);
    signals.put(s*.68,.913,1.949,.393,.216,.04,car.lights?0xdcffff:0x627381,rim,0,0,0,lit);
    signals.put(s*.68,.88,-1.95,.381,.188,.043,car.brake?0xff3318:0x92251b,rim,0,0,0,lit)
   }
   signals.flush()
  };
  car.draw(0,0);fleet.push(car)
 }
 make(0,9.4,0,0x1e4f9a,0);make(-8.32,9.56,0,0x183254,1);make(13.88,9.4,Math.PI,0x384a58,2);
 make(-38,20,Math.PI/2,0xe4e8e9,3);make(37,-35,Math.PI/2,0xe79927,4);make(30,19,Math.PI/2,0x248783,5);
 addBikes(T,S,K,lamp,fleet);
 return fleet
}
