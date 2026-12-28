"use strict";
// Koordinat X/Z dipakai bersama oleh tampilan, tabrakan, karakter dan peta.
function districts(T,S,K,zone,lamp){
 const {box,peg,ball,rim,leaf,lit,glass}=K;
 const ink=0x14212d,steel=0x495d6f,sand=0xd4c7a8,red=0xd53335,ice=0x99eeff,gold=0xfbb342,blue=0x286cba;
 const locations=[],actions=[],towers=[],citizens=[],chunks=[],doors=[],windows=[],pulses=[],trees=[];
 const dyn=K.batch(S,true),d=dyn.put;
 let model,seed=632;
 const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
 function chunk(x,z,r=48){
  model?.flush();const root=new T.Group();S.add(root);chunks.push({x,z,r,root});model=K.batch(root)
 }
 const b=(...args)=>model.put(...args);
 function block(x,z,w,l,h=3){const obj={x,z,w:w/2,d:l/2,h};zone.solids.push(obj);return obj}
 function solid(x,y,z,w,h,l,c,g=box){b(x,y,z,w,h,l,c,g);return block(x,z,w,l,y+h/2)}
 function line(x,y,z,w,h,l,c){b(x,y,z,w,h,l,c,box,0,0,0,lit)}
 function tag(x,y,z,label,w,col=ice){
  const c=document.createElement('canvas');c.width=640;c.height=96;const a=c.getContext('2d');
  a.fillStyle='#08121c';a.fillRect(0,0,640,96);a.fillStyle='#db302c';a.fillRect(0,0,11,96);
  a.fillStyle='#'+col.toString(16).padStart(6,'0');a.font='bold 71px Condensed, sans-serif';a.textAlign='center';a.fillText(label,320,74,590);
  const tx=new T.CanvasTexture(c);tx.colorSpace=T.SRGBColorSpace;tx.anisotropy=4;
  const m=new T.Mesh(new T.PlaneGeometry(w,w*.15),new T.MeshBasicMaterial({map:tx}));
  m.position.set(x,y,z);chunks.at(-1).root.add(m)
 }
 const action=(kind,label,x,z,r=1.5,extra={})=>actions.push({kind,label,x,z,r,...extra});
 const mark=(name,x,z,group='Vert')=>locations.push({name,x,z,group});
 const npc=(role,job,x,z,yaw=0,span=0,height=0)=>citizens.push({role,job,x,z,yaw,span,height});
 function chair(x,z,yaw=0){
  solid(x,.49,z,1,.89,.86,0x2e4458,rim);b(x,1.01,z-.36*Math.cos(yaw),1,.56,.17,0x435566,rim);
  action('seat','Duduk',x,z,1.38,{angle:yaw})
 }
 function rack(x,z,color){
  solid(x,1.19,z,1.38,2.36,.67,steel,rim);for(let i=0;i<4;i++){
   b(x,.39+.51*i,z+.34,1.2,.41,.06,ink);line(x-.4,.41+.51*i,z+.38,.18,.09,.022,color)
  }
 }
 function tree(x,z){
  let h=1.1+rnd()*2.2;
  solid(x,h/2,z,.53,h,.53,0x6a4633,peg);
  for(let j=0;j<3;j++)b(x,h+j*.58,z,2.38-j*.37,1.46,2.38-j*.37,[0x12443c,0x24604c,0x41825a][j],leaf,0,rnd()*3);
  trees.push([x,h,z])
 }
 function post(x,z){
  solid(x,2.14,z,.17,4.28,.17,steel,peg);b(x,4.27,z,1.02,.2,.45,ink,rim);
  line(x,4.15,z,.72,.06,.34,0xffdea3);windows.push([x,z])
 }
 function autoDoor(x,z,span=1.28){
  const wall=block(x,z,span*2,.21,2.4);doors.push({x,z,wall,span,a:0})
 }
 chunk(0,0,240);
 b(0,-.47,-5,151,.52,151,0x293f38);
 for(const side of [-1,1]){
  const x=side*46;
  b(x,-.096,-5,8,.123,146,0x202c38);
  for(const side2 of [-1,1])b(x+5*side2,-.088,-5,1.96,.144,146,0x637078);
  for(let i=-18;i<17;i++)b(x,.012,4*i,.12,.02,1.83,sand);
  for(const z of [-49,-35,18,48]){
   b(side*40,-.108,z,62,.13,7.6,0x212d39);
   for(let i=7;i<18;i++)b(side*4*i,.014,z,1.64,.017,.12,sand);
   for(let i=-3;i<=3;i++)b(x+5*side,.018,z+i*.8,1.82,.019,.32,0xb8c3c5)
  }
  for(const z of [-49,48]){
   b(0,-.082,z,23,.118,7.62,0x212d39);
   b(side*24.5,-.093,z<0?-43:33,7,.139,z<0?9:24,0x202c38)
  }
  for(let j=-4;j<5;j++){
   const z=13*j-1;if([18,-35,48,-49].some(v=>Math.abs(z-v)<5.5))continue;
   post(x+5.6*side,z);b(x+5.6*side,4,z+6.5,.044,.049,13,ink)
  }
  for(let j=0;j<3;j++){
   const z=22.6+j*8.8;solid(x+4.52*side,.39,z,.32,.79,.32,red,peg);
   b(x+4.52*side,.59,z,.61,.13,.12,gold)
  }
 }
 // Jembatan dan kanal di jalur selatan.
 for(let s of [-1,1]){
  b(s*37,-.064,57,61,.15,3.3,0x266179);
  for(let j of [-1,1])solid(s*46+j*3.8,.39,57,.22,.72,4.3,steel);
  b(s*46,.02,57,7.4,.05,4.45,0x645244);
  for(let j=-3;j<=3;j++)b(s*46,.052,57+j*.58,7.38,.02,.035,ink)
 }
 // Lampu jalan dan marka arah pada simpang menuju fasilitas.
 for(let s of [-1,1]){
  for(let i=0;i<8;i++){
   const x=s*(3.5+2.31*i);b(x,.011,24.25,2.29,.16,.35,steel);
   for(let j=-2;j<=2;j++)b(x+.44*j,.132,24.25,.22,.12,.22,steel,peg)
  }
  for(let j=-2;j<=2;j++)b(s*14+.62*j,.014,22.9,.29,.019,1.16,sand)
 }
 // Permukiman dengan halaman, pintu geser dan beberapa interior.
 const colors=[0x5f7d8c,0xc37b4e,0x4b8d85,0x906764,0xa78f63,0x456193];
 let house=0;
 function home(x,z,label,open=false,shop=false){
  chunk(x,z,43);
  let i=house++,w=i%3===1?8.2:7.6,c=colors[i%colors.length],high=!open&&i%2===0?6.1:3.39;
  b(x,-.013,z,w+.9,.14,7.4,0x5d6871);b(x,.044,z+3.9,w-.61,.09,1.52,0x976d49);
  if(!open)solid(x,high/2,z,w,high,6.6,c);
  else{
   for(let s of [-1,1]){
    solid(x+s*w/2,1.59,z,.28,3.15,6.61,c);
    solid(x+s*(w/4+.65),1.54,z+3.3,w/2-1.24,3.08,.31,c)
   }
   solid(x,1.53,z-3.27,w,3.12,.34,c);autoDoor(x,z+3.3);
   rack(x-w*.36,z-2.64,gold);solid(x+.8,.55,z-1.89,2.34,1.08,1.13,0xa4764d,rim);
   b(x+.7,1.48,z-1.99,1.53,.81,.12,ink);line(x+.7,1.51,z-1.916,1.42,.61,.024,ice);
   chair(x-2.4,z+.7);npc(shop?'Kasir':'Warga','read',x+2.55,z+.23,0);
   mark(label,x,z+5.4,'Kuning')
  }
  for(let k=0;k<(high>4?2:1);k++)for(let s of [-1,1]){
   b(x+s*2.37,1.72+2.81*k,z+3.49,1.69,1.46,.11,ink);
   for(let j of [-1,1])line(x+s*2.37+j*.369,1.72+2.81*k,z+3.56,.68,1.19,.02,shop?ice:0xe8b36f)
  }
  if(!open){
   b(x,high+.13,z,w+.73,.32,7.16,ink,rim);b(x-.46,high+.5,z,2.2,.67,1.7,steel);
   b(x,1.25,z+3.35,1.5,2.5,.2,0x402c2b);
   b(x+.52,1.16,z+3.5,.16,.14,.13,gold)
  }
  for(let j=0;j<9;j++)b(x+(j-4)*.82,3.12,z+3.83,.818,.16,1.13,shop&&j%2?red:sand,box,.28);
  for(let s of [-1,1]){
   solid(x+3*s,.37,z+5.3,3,.72,.13,0x7e6850);
   for(let j=-2;j<=2;j++)b(x+3*s+j*.56,.52,z+5.29,.15,1.03,.19,0xa88860)
  }
  tag(x,2.74,z+3.61,label,3.45);
  tree(x-4.41,z+3.81);
  solid(x+4.17,.49,z+4,.6,1,.6,0x126757,rim)
 }
 for(const s of [-1,1]){
  home(s*35,-24,'RUMAH '+(s<0?'01':'02'),true);
  home(s*35,-12,s<0?'MINIMARKET':'TOKO 06',true,true);
  if(s>0)home(35,3,'VILA 03');
  for(const [j,z] of [-24,-11,2,30,40].entries())home(s*(j%2?59:57),z,'BLOK '+(s<0?'A':'B')+(j+1),j===2);
  for(const [j,z] of [-21,-6,7,31].entries()){
   npc(j%2?'Pengunjung':'Warga','walk',s*(j%2?40.8:51),z,0,3.25)
  }
  chunk(s*40,0);
  b(s*40.2,2.88,10,2.17,.22,5.3,blue);
  solid(s*39.22,1.4,10,.2,2.8,5.2,steel);solid(s*39.88,.4,10,.8,.79,3.34,0x915d37);
  tag(s*40.22,2.61,12.7,'BUS',1.8)
 }
 chunk(-35,4);
 solid(-35,1.76,.3,8,3.54,.31,steel);
 for(const s of [-1,1])solid(-35+s*3.98,1.65,4,.31,3.3,7.45,steel);
 rack(-38,1.15,red);rack(-32,1.15,gold);
 tag(-35,2.76,.5,'MOTO / GARASI',5.2);
 for(let i=-1;i<=1;i++)b(-35+i*2,.018,5,.08,.027,5.48,gold);
 npc('Mekanik','fix',-37.95,4,1.57);
 mark('Bengkel motor',-35,8.5,'Kuning');
 for(let s of [-1,1]){
  chunk(40*s,-60,59);
  for(let j=0;j<3;j++){
   let x=s*(14+20*j),z=-64+j*.6;
   solid(x,2.62,z-5,15,5.26,.55,0x303643);
   for(let a of [-1,1]){
    solid(x+a*7.32,2.39,z,.55,4.78,10.5,steel);
    for(let k=0;k<5;k++)b(x+a*7.32,4.84,z+2*k-4,.61,.48,1,0x212931);
    for(let k=0;k<=j;k++)solid(x+a*(4.8-k*1.7),.97,z-1.4,1.55,1.95,2,0x795437,rim)
   }
   tag(x,3.6,z-4.65,'DEPOT 0'+(j+1),7,red);pulses.push([x,z-4.5]);
   for(let k=-4;k<=4;k++)b(x+1.54*k,.026,z+4,.47,.026,1.91,gold,box,0,.41);
   for(let k=0;k<18;k++)b(x+12*rnd()-6,.1,z+7+rnd()*2,.38,.22,.39,k%2?ink:steel,rim,0,6*rnd())
  }
  for(let j of [-1,1])solid(s*34+j*2.4,.51,-40.7,3.71,1,.56,steel);
  solid(s*38,.55,-44,2.1,1.09,4.04,0x593331,rim);
  b(s*38,1.37,-44,1.9,.79,2.35,ink,box,.11,.14);
  pulses.push([s*38,-44])
 }
 mark('Evakuasi · Depot 01',14,-60,'Hitam');
 action('rescue','Selamatkan teknisi',14,-62,2);
 action('supply','Ambil kotak suplai',-14,-62,2);
 npc('Teknisi','rescue',14,-62);
 for(let i=0;i<2;i++)solid(-14,.35+i*.66,-62,1.15,.65,.9,0x396049,rim);
 mark('Suplai',-14,-60,'Hitam');
 // Taman, pohon tepi peta dan bangku.
 for(let s of [-1,1]){
  chunk(s*34,56,82);
  for(let i=0;i<44;i++)tree(s*(66+6*rnd()),-73+i*3.1);
  for(let i=0;i<21;i++)if(Math.abs(3*i-46)>5)tree(s*(1+3*i),62+rnd()*5);
  for(let i=0;i<6;i++)tree(s*(29+i%2*5),26+Math.floor(i/2)*7);
  for(let i=0;i<100;i++){
   const x=s*(27+rnd()*10),z=25+17*rnd();
   b(x,.13,z,.29,.3,.32,0x468357,leaf);b(x,.34,z,.2,.2,.2,i%2?red:gold,ball)
  }
  for(let i=0;i<2;i++){chair(s*33,30+i*7);npc('Warga','sit',s*33,30+i*7,0)}
 }
 mark('Taman',32,33,'Kuning');

 const equipment=['Dumbbell curl','Bench press','Shoulder press','Squat','Push-up','Pull-up','Treadmill','Sepeda statis','Samsak'];
 function load(x,y,z,len=1.4){
  b(x,y,z,len,.072,.072,sand);
  for(const s of [-1,1])b(x+len*.39*s,y,z,.4,.21,.4,ink,peg,0,0,Math.PI/2)
 }
 // Kompleks rekreasi. Dua pintu lebar tiap ruangan menjaga lintasan ke jalan.
 for(let [idx,x] of [-14,0,14].entries()){
  chunk(x,35,42);
  const tint=[ice,red,0xb197ff][idx],name=['Gym','Ring tinju','Studio DJ'][idx];
  mark(name,x,27,'Hijau');
  b(x,-.028,35,14,.114,14,idx===1?0x39272c:0x263443);
  for(let u=-6;u<=6;u++)for(let v=-6;v<=6;v++){
   if(u%2||v%2)continue;
   b(x+u,.04,35+v,1.968,.05,1.968,(u+v)%4?0x213041:0x192635)
  }
  for(let s of [-1,1]){
   if(x===-14||s===1)for(let j=0;j<26;j++)b(x+7*s,3.24,28.43+j*.517,.205,.126,.205,steel,peg);
   if(x===-14||s===1)solid(x+7*s,1.59,35,.28,3.2,14,steel);
   for(let j of [-1,1]){
    const y=35+j*6.97,h=j<0?3.42:1;
    solid(x+4.47*s,h/2,y,5,h,.33,steel);
    for(let i=0;i<5;i++){
     b(x+s*(2.44+i),h+.055,y,.228,.13,.22,steel,peg);
     b(x+s*(2.44+i),h*.48,y+.182,.93,h*.88,.069,ink)
    }
    line(x+s*4.5,h-.12,y+.23,4.9,.061,.094,tint);
    b(x+2*s,h/2,y,.23,h+.16,.52,red)
   }
  }
  tag(x-4.48,2.42,28.33,['23 / GYM','24 / BOX','25 / CLUB'][idx],4.33,tint);
  for(let j of [-1,1]){
   b(x+6.8*j,2.27,35,.19,.16,12.95,ink);
   for(let k=0;k<4;k++)line(x+6.8*j,2.24,29.86+k*3.39,.206,.08,2.6,tint);
   for(let a=0;a<5;a++)b(x+6.84*j,1.55,29+3*a,.12,3.12,.28,a%2?ink:steel)
  }
  lamp(x,4.3,34,tint,22,7)
 }
 chunk(-14,35,36);
 b(-14,2.1,28.14,3.9,.41,.23,ink); // papan di atas akses
 for(let j=0;j<9;j++){
  const x=-18.45+(j%3)*4.46,z=30.2+Math.floor(j/3)*4.26;
  action('gym',equipment[j],x,z+1.13,1.58,{ix:j,angle:Math.PI});
  b(x,.084,z+.68,2.49,.047,2.72,j%2?0x2b5362:0x385363,rim);
  line(x,.114,z+1.91,2.26,.018,.045,ice);
  if(j===0||j===2){
   solid(x,.51,z,2.03,1,.54,ink,rim);
   for(let level of [.6,1.23])for(let s of [-1,1])load(x+s*.51,level,z+.15,.82)
  }else if(j===4) b(x,.113,z+.85,1.04,.035,2.15,0x278e8c,rim);
  else if(j===6){
   b(x,.124,z+.85,1.51,.13,2.49,ink,rim);
   for(const s of [-1,1])b(x+s*.68,.91,z,.1,1.5,.1,steel);
   solid(x,1.66,z,1.48,.45,.27,ink,rim);line(x,1.67,z+.15,.96,.19,.015,ice)
  }else if(j===7){
   solid(x,.44,z+.5,.53,.85,.81,steel,rim);
   b(x,.59,z+.5,1,.41,1,ink,peg,0,0,1.57);
   b(x,1.12,z+1.12,.71,.15,.5,0x446572,rim);b(x,1.45,z+.04,1.11,.148,.14,ink)
  }else if(j===8){
   solid(x,1.41,z,.92,2.06,.92,red,peg);
   b(x,2.69,z,.082,.55,.082,steel);b(x,1.64,z,.924,.22,.924,ink,peg)
  }else{
   for(let s of [-1,1])solid(x+s*1.14,1.27,z,.15,2.46,.17,steel);
   if(j===1)b(x,.43,z+1.11,.84,.33,2.14,ink,rim);
   if(j===5)b(x,2.48,z+.28,2.41,.1,.54,ink);
   else load(x,1.46,z,2.48)
  }
 }
 rack(-20.39,31.8,blue);rack(-7.78,32.5,red);
 b(-8.5,1.71,28.23,2.32,1.44,.095,0x90acb6);
 action('water','Minum air',-8.97,32.55,1.07);
 b(-8.02,1.69,32.5,.61,.84,.61,0x6bb1dc,peg);
 for(let s of [-1,1]){
  b(-14+s*6.74,1.98,36.3,.08,2.21,4.02,0x87aaba);
  for(let j=0;j<4;j++)line(-14+s*6.69,2.95,34.7+j, .035,.05,.76,ice)
 }
 b(-9.02,2.31,28.34,1.06,.1,1.06,sand,peg,1.57);
 b(-9.02,2.45,28.42,.055,.31,.04,ink);b(-8.86,2.3,28.42,.34,.055,.04,ink);
 for(let j=-1;j<=1;j++){
  b(-20.13,.79,39.4+j*.71,.88,1.61,.66,steel,rim);
  line(-19.68,1.33,39.4+j*.71,.035,.06,.33,ice)
 }
 npc('Atlet','curl',-20.12,36.89);npc('Pelatih','squat',-8.6,36.64);
 chunk(0,35,41);
 b(0,.26,35,7.46,.56,7.46,0x335997,rim);b(0,.548,35,7.07,.04,7.07,0x416bac);
 b(0,.573,35,2.54,.023,2.54,0xcad9ee,peg);
 b(0,.594,35,1.8,.023,1.8,0xb2222e,peg);
 for(let i=1;i<=3;i++)b(0,.11*i,30.13+i*.33,2.18,.17,.4,steel);
 for(const s of [-1,1]){
  for(let j of [-1,1])solid(3.63*s,1.26,35+3.63*j,.36,2.44,.36,s<0?red:blue,rim);
  for(let y of [1,1.51,2.04]){
   b(s*3.6,y,35,.079,.079,7.25,y===1.51?sand:red);
   b(2.38*s,y,31.39,2.41,.079,.079,y===1.51?sand:blue);
   b(0,y,38.61,7.25,.079,.079,y===1.51?sand:blue)
  }
  block(s*3.6,35,.12,7.3,2.22);block(s*2.38,31.39,2.42,.12,2.2);
  for(let j=0;j<4;j++){chair(s*5.51,32+1.95*j);npc('Penonton','watch',s*5.51,32+1.95*j,-s*1.57)}
 }
 block(0,38.61,7.2,.12,2.2);
 action('boxing','Naik ring · sparring',0,30.47,1.78);
 npc('Petinju merah','red',-1.1,35,1.57,0,.58);
 npc('Petinju biru','blue',1.1,35,-1.57,0,.58);
 npc('Wasit','ref',-2,32.64,.6,0,.58);
 const board=document.createElement('canvas');board.width=512;board.height=144;
 const pen=board.getContext('2d'),tex=new T.CanvasTexture(board);tex.colorSpace=T.SRGBColorSpace;
 const screen=new T.Mesh(new T.PlaneGeometry(4.46,1.29),new T.MeshBasicMaterial({map:tex}));
 screen.position.set(4.41,2.1,28.26);chunks.at(-1).root.add(screen);
 let scoreboard='';
 function score(txt){if(scoreboard===txt)return;scoreboard=txt;pen.fillStyle='#10131c';pen.fillRect(0,0,512,144);pen.fillStyle='#72eaff';pen.font='bold 54px monospace';pen.textAlign='center';pen.fillText(txt,256,93,490);tex.needsUpdate=true}
 chunk(14,35,40);
 const disco=new T.Group();disco.position.set(14,4.78,35);S.add(disco);
 const mirror=K.batch(disco);
 for(let i=-3;i<=3;i++)for(let k=0;k<12;k++){
  const a=k*Math.PI/6,u=Math.cos(i*.394)*.8;
  mirror.put(u*Math.sin(a),.8*Math.sin(i*.394),u*Math.cos(a),u*.48,.286,.054,(i+k)%3?0x7094ca:ice,box,0,a)
 }
 mirror.flush();
 solid(14,1,30.44,4.5,1.33,.87,ink,rim);line(14,1.14,30.889,4.34,.14,.07,0xa985f4);
 for(let s of [-1,1]){
  b(14+s*.83,1.73,30.44,.78,.14,.78,steel,peg);
  solid(14+s*3.4,1.4,30.44,1.26,2.83,1.32,ink,rim);
  for(let y of [.84,2.04])b(14+s*3.4,y,31.12,.86,.095,.86,0x6950ab,peg,1.57);
  chair(14+s*5,37);chair(14+s*5,39);
 }
 action('dj','Konsol DJ',14,31.72,1.74);
 action('dance','Ikut joget',14,35,3.36);
 solid(19.74,.6,33.2,1.58,1.23,2.68,0x774734,rim);
 for(let i=-1;i<=1;i++)b(19.69,1.48,33.2+i*.66,.31,.52,.31,ice,peg);
 action('water','Ambil air mineral',18.33,33.15);
 npc('DJ','dj',14,29.62);
 for(let x of [9,19]){
  b(x,2.89,35,.23,.17,11.47,ink);
  for(let j=0;j<6;j++)line(x,2.79,30+j*1.94,.26,.083,1.65,j%2?0xff45a6:0x49ccff)
 }
 for(let i=0;i<9;i++)npc(i%2?'Tamu':'Penari','dance',11.1+i%3*2.7,33.61+Math.floor(i/3)*2.24,i*.66);
 // Kafe, restoran dan perangkat kamar 22 memakai lantai asli.
 chunk(14,-5,43);
 action('menu','Pesan makanan',16.93,-1.07,1.56);
 action('menu','Menu kafe',13.31,-2.44,1.15);
 tag(17.3,2.68,-4.82,'BURGER / PIZZA',2.52,gold);
 npc('Kasir','read',17.41,-3.54);
 b(12.08,1.96,-29.21,2.13,1.32,.13,ink);line(12.08,1.96,-29.13,1.94,1.04,.02,0x478cb9);
 action('tv','Televisi',12.02,-28.12,1.15);
 // Menara dan pos. Tangga di sisi depan, petugas menggunakan sisi belakang.
 for(let side of [-1,1])for(let end of [-1,1]){
  const x=side*21.37,z=end===1?8:-25.5;
  chunk(x,z,46);towers.push({x,z});
  for(let i of [-1,1])for(let j of [-1,1])solid(x+i*1.33,2.47,z+j*1.32,.24,4.95,.24,steel);
  b(x,4.95,z,3.47,.27,3.52,ink);line(x,4.8,z+1.72,3.34,.08,.08,red);
  for(let j=0;j<14;j++)b(x,.18+j*.366,z+1.7,1.18,.124,.22,steel);
  for(let i of [-1,1]){
   b(x+i*.6,2.56,z+1.68,.1,5.1,.17,gold);b(x+i*1.63,5.65,z,.1,1.18,3.39,steel);
   b(x+i*1.1,5.61,z+1.6,1,1.1,.09,steel);
   b(x+i*.12,6.17,z+1.5,.19,.47,.19,ink,peg,1.57)
  }
  b(x,5.7,z-1.59,3.4,1.25,.1,steel);
  b(x-1.29,6.74,z-1.22,.27,3.54,.26,ink);b(x-1.29,8.53,z-1.22,.67,.42,.59,steel);
  line(x-1.29,8.53,z-.9,.24,.11,.08,red);
  b(x+1.2,6.31,z,.42,.71,.54,ink);b(x+1.2,6.98,z,.06,.63,.06,steel);
  b(x,7.47,z-.22,.1,.66,.1,steel,peg);
  for(let s of [-1,1]){
   for(let j=0;j<7;j++)b(x+1.6*s,5.1,z-1.31+j*.43,.16,.15,.16,ink,peg);
   b(x+s*1.57,5.62,z+.72,.23,.39,.09,red)
  }
  action('tower','Naik menara',x,z+2.49,1.54,{top:z+.68});
  mark('Menara '+(side<0?'barat':'timur')+' '+(end>0?'selatan':'utara'),x,z+2.59,'Hijau');
  npc('Pengawas','tower',x,z-.69,side*1.5,0,5.1);
  lamp(x,7,z,ice,15,6)
 }
 for(let s of [-1,1]){
  let x=s*12,z=-26.6;
  if(s===1){x=s*15.9;z=-27}
  else x=-12;
  chunk(x,z);
  solid(x,1.42,z-1.73,3.51,2.83,.16,steel);
  for(let j of [-1,1])solid(x+j*1.78,1.42,z,.18,2.83,3.73,steel);
  autoDoor(x,z+1.73,1.69);
  solid(x,.52,z-.91,2.44,1,.71,ink);b(x,1.56,z-1.03,1.35,.88,.16,steel);
  line(x,1.56,z-.93,1.24,.67,.03,ice);b(x+.91,1.25,z-.9,.23,.5,.31,steel);
  b(x+.91,1.68,z-.9,.05,.55,.06,ink);b(x,.46,z+.28,.91,.86,.88,ink,rim);
  tag(x,2.46,z-1.48,s<0?'R.P.D.':'WATCH',2.72);
  npc('Operator CCTV','monitor',x,z+.28,Math.PI);
  action('intel','Monitor CCTV',x,z+1.31,1.21);
  for(let j of [-1,1])b(x+j*1.1,2.81,z-.83,.57,.23,.25,ink)
 }
 chunk(0,-25);
 for(let s of [-1,1])solid(s*3.43,1.22,-28.8,3,2.44,.36,steel);
 autoDoor(0,-28.8,1.93);tag(0,2.78,-28.82,'NORTH / 06',3);
 mark('Gerbang utara',0,-30.2,'Hijau');mark('Gerbang utama',0,15.4,'Merah');
 mark('Motor polisi',4.31,15.89,'Merah');mark('Motor sport',-4.28,15.89,'Merah');
 mark('Lab utama',0,5.93,'Hijau');mark('Brick Café',15.07,-1.41,'Hijau');mark('Kamar 22',10.22,-26.53,'Hijau');
 model.flush();

 const rain=new T.BufferGeometry(),drops=new Float32Array(2100*3);
 for(let i=0;i<drops.length;i++)drops[i]=rnd()*39-19.5;
 rain.setAttribute('position',new T.BufferAttribute(drops,3));
 const shower=new T.Points(rain,new T.PointsMaterial({color:0xc9daf0,opacity:.61,transparent:true,size:.077,depthWrite:false}));
 shower.frustumCulled=false;S.add(shower);
 const sun=S.children.find(o=>o.isDirectionalLight),sky=S.children.find(o=>o.isHemisphereLight);
 const day=['Pagi','Siang','Sore','Malam'],weather=['Cerah','Berawan','Gerimis','Hujan','Kabut'];
 const clock={time:9,phase:1,weather:0,lights:true,heavy:true,cycle:true};
 let frame=-1;
 function update(t,dt,v,game,ctx){
  if(clock.cycle)clock.time=(clock.time+dt*(v.sleep?.83:.033))%24;
  const hour=clock.time;clock.phase=hour<5||hour>=19?3:hour<9?0:hour<16?1:2;
  const f=clock.phase,k=clock.weather;
  const a=1-Math.exp(-dt*2),outside=Math.abs(v.x)>19||v.z>12||v.z< -30;
  sun.intensity+=(([1.51,1.87,1.29,.48][f])*(k?.83:1)-sun.intensity)*a;
  sky.intensity+=([1.26,1.35,1.16,.91][f]-sky.intensity)*a;
  sun.color.lerp(tone.set([0xffecd1,0xe1f3ff,0xffc491,0xa4beff][f]),a);
  S.background.lerp(tone.set([0x344a52,0x112330,0x443735,0x050b10][f]),a);
  S.fog.color.copy(S.background);
  const raining=outside&&clock.heavy&&(k===2||k===3)&&!(v.z>28&&v.z<42&&Math.abs(v.x)<21);
  shower.visible=raining;
  if(raining){
   rain.setDrawRange(0,k===3?2100:650);shower.position.set(v.x,6,v.z);
   for(let i=1;i<drops.length;i+=3){drops[i]-=dt*13;if(drops[i]<-6)drops[i]+=19}
   rain.attributes.position.needsUpdate=true
  }
  for(const door of doors){
   const {x,z,wall,span}=door,near=Math.abs(v.x-x)<span+.68&&Math.abs(v.z-z)<2.24;
   door.a=Math.max(0,Math.min(1,door.a+(near?1:-1)*dt*2.1));wall.off=door.a>.82;
   for(const s of [-1,1]){
    d(x+s*span*.51,1.29+2.73*door.a,z,span,2.53,.16,ink);
    d(x+s*span*.51,1.76+2.73*door.a,z+.096,span*.9,.62,.048,near?0x64c4cc:steel)
   }
  }
  const beat=clock.lights?labAudio.beat?.()||Math.abs(Math.sin(t*3.2)):.08;
  disco.rotation.y=t*.6;
  if(Math.abs(v.x-14)<32&&Math.abs(v.z-35)<32){
   const c=[0x166977,0x6042a2,0xa2376a,0x169799,0x3450a1];
   for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
    const shade=clock.lights?c[(Math.abs(i+j)+Math.floor(t*1.8))%5]:0x25404c;
    d(14+i*1.24,.081,35.5+j*1.18,1.19,.03,1.126,tone.set(shade).multiplyScalar(.38+beat*.65),box,0,0,0,lit)
   }
  }
  for(const [x,h,z] of trees)if((x-v.x)**2+(z-v.z)**2<970)d(x+.18*Math.sin(t*2+x),h+1.65,z,1.15,1,1.14,0x357356,leaf);
  for(const [x,z] of pulses)if(Math.hypot(v.x-x,v.z-z)<50){
   d(x,2,z,.25,.3,.23,Math.sin(t*3)>0?red:0x502d2a,peg,0,0,0,lit);
   if(clock.heavy)for(let j=0;j<5;j++){let a=(j+t)%5;d(x+Math.sin(j+t)*.33,1.7+a,z,.39+a*.26,.48+a*.17,.49+a*.18,0x35404b,leaf,0,t)}
  }
  for(const [x,z] of windows)if(f===3||f===2)d(x,3.92,z,.94,.36,.95,0xffde8f,ball,0,0,0,lit);
  for(const {x,z} of towers) {
   let a=t*.58+x;
   d(x+Math.sin(a)*.47,7.93,z+Math.cos(a)*.47,.65,1.13,.65,steel,peg,Math.PI/2,a);
   d(x+Math.sin(a)*1.08,7.93,z+Math.cos(a)*1.08,.58,.018,.58,0xfff9cc,peg,Math.PI/2,a,0,lit);
   d(x+Math.sin(a)*5.33,.07,z+Math.cos(a)*5.33,2.36,.01,2.36,0xb3c9ab,peg,0,0,0,glass)
  }
  if(ctx.tv)d(12.08,1.96,-29.111,1.9,1.05,.02,Math.sin(t)>0?0x41a598:0xe06f42,box,0,0,0,lit);
  dyn.flush();
  if(frame<0||t-frame>.21){
   // Posisi penanda mengikuti motor ketika diparkir kembali.
   for(const q of locations){
    const c=q.name==='Motor polisi'?game.fleet[6]:q.name==='Motor sport'?game.fleet[7]:null;
    if(c){q.x=c.x-1.04*Math.cos(c.yaw);q.z=c.z+1.04*Math.sin(c.yaw)}
   }
   frame=t;
   for(const q of chunks)q.root.visible=!ctx.follow||Math.abs(q.x-v.x)<q.r&&Math.abs(q.z-v.z)<q.r
  }
 }
 const tone=new T.Color();
 return {mark,locations,actions,citizens,towers,clock,day,weather,score,update,doors}
}
