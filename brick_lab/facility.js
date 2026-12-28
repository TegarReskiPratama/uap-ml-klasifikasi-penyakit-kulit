"use strict";
// Koordinat meter miniatur x, z. Gerbang pusat menghubungkan dua sayap.
const rooms=[
 ['A','Lobi akses',-4.9,-9.7,'Kartu akses','Pintu utama'],
 ['B','Pengambilan sampel',-4.55,-3,'Dermatoskop','Unggah citra'],
 ['C','Pemrosesan citra',-4.9,-15,'Pemindai RGB','Tinjau input'],
 ['D','Pusat server',4.9,-9.7,'Rak server','Pilih model'],
 ['E','Analisis model',4.55,-3,'Komputer','Lihat hasil'],
 ['F','Explainable AI',-4.55,3,'Mikroskop','Buka XAI'],
 ['G','Isolasi fiksi',-4.9,-20.8,'Ruang isolasi','Lihat B-07'],
 ['H','Arsip penelitian',4.55,3,'Mesin tik','Buka laporan'],
 ['I','Kendali keamanan',4.9,-15,'Panel CCTV','Pengaturan'],
 ['J','Pemeliharaan',4.9,-20.8,'Generator','Daya cadangan'],
 ['K','Koridor bawah tanah',0,-12,'Pintu mekanis','Buka pintu']
];
function buildFacility({T,S,group,actor,tex,rounded,lamp,contact,glow,box,peg,lab}){
 const steel=0x536675,ink=0x152230,silver=0xa5b0b2,ruby=0xe8382b,amber=0xffb539,ice=0xb9f6ff,green=0x45ffb0,coal=0x0a1018;
 const north=group(S),main=group(S),roof=group(S),parts=new Map(),signs=[],glassParts=[],picks=[],doors=[],fans=[],cams=[],pipes=[],lights=[],crew=[];
 const obj=new T.Object3D(),tube=new T.CylinderGeometry(.5,.5,1,24),bevel=rounded(1,1,1,.09),plate=rounded(1,1,1,.046);
 const frame=new T.MeshPhongMaterial({shininess:42}),led=new T.MeshBasicMaterial(),bounds=[],cold=new T.Color();
 const glass=new T.MeshPhysicalMaterial({color:0x97f4f3,opacity:.17,transparent:true,roughness:.2,metalness:0,clearcoat:.21,depthWrite:false});
 let root=north;
 function piece(x,y,z,w,h,d,c=steel,geo=box,lit=false,rx=0,ry=0,rz=0){
  const key=root.id+'/'+geo.id+'/'+lit;
  if(!parts.has(key))parts.set(key,{parent:root,g:geo,lit,mats:[],colors:[]});
  const b=parts.get(key);obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz);obj.updateMatrix();
  b.mats.push(obj.matrix.clone());b.colors.push(c)
 }
 const pin=(x,y,z,c=steel,d=.225)=>piece(x,y,z,d,.086,d,c,peg);
 const bar=(x,y,z,w,h,d,c)=>piece(x,y,z,w,h,d,c,box,true);
 function simple(p,x,y,z,w,h,d,c,g=box,lit=false){
  const q=new T.Mesh(g,lit?new T.MeshBasicMaterial({color:c}):new T.MeshPhongMaterial({color:c,shininess:40}));
  q.position.set(x,y,z);q.scale.set(w,h,d);p.add(q);return q
 }
 function pane(p,x,y,z,w,h,d=0.055,g=box){
  const q=new T.Mesh(g,glass);q.position.set(x,y,z);q.scale.set(w,h,d);p.add(q);glassParts.push(q);return q
 }
 function hose(p,c,r,...pts){
  const curve=new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a)));
  const m=new T.Mesh(new T.TubeGeometry(curve,18,r,8,false),new T.MeshPhongMaterial({color:c}));p.add(m);return m
 }
 function shade(x,z,w,d){contact(root,x,z,w,d,.85)}
 function block(x,z,w,d,h=2.75){bounds.push({x,z,w:w/2,d:d/2,h})}
 function handle(x,y,z,w,h,d,id,label,action){
  const q=new T.Mesh(box,proxyMat);q.position.set(x,y,z);q.scale.set(w,h,d);q.updateMatrixWorld();q.userData={id,label,action};picks.push(q)
 }
 const proxyMat=new T.MeshBasicMaterial({visible:false});
 const atlas=document.createElement('canvas');atlas.width=2048;atlas.height=1024;
 const pen=atlas.getContext('2d'),signGeo=new T.BufferGeometry(),points=[],uv=[],indices=[];
 const atlasTex=new T.CanvasTexture(atlas);atlasTex.colorSpace=T.SRGBColorSpace;
 function sign(x,y,z,w,h,text,c='#c4f9ff'){
  const n=signs.length,u=n%4*512,v=Math.floor(n/4)*128;
  pen.fillStyle='#0a141e';pen.fillRect(u,v,512,128);pen.fillStyle=c;pen.fillRect(u+10,v+12,9,104);
  pen.font='600 68px Condensed, sans-serif';pen.fillText(text,u+40,v+87,451);
  const a=n*4;
  points.push(x-w/2,y-h/2,z,x+w/2,y-h/2,z,x+w/2,y+h/2,z,x-w/2,y+h/2,z);
  const s=(u+1)/2048,t=1-(v+127)/1024;
  uv.push(s,t,s+.249,t,s+.249,t+.123,s,t+.123);indices.push(a,a+1,a+2,a,a+2,a+3);signs.push(text)
 }
 function fan(x,y,z,r){
  piece(x,y,z-.04,r*2.1,.13,r*2.1,coal,tube,false,Math.PI/2);
  const hub=group(root,x,y,z+.05);fans.push(hub);
  for(let i=0;i<7;i++){
   const a=2*Math.PI*i/7;
   simple(hub,r*.55*Math.cos(a),r*.55*Math.sin(a),0,r*.73,r*.265,.06,steel).rotation.z=a+.32
  }
  simple(hub,0,0,.047,r*.34,.13,r*.34,silver,tube).rotation.x=Math.PI/2;
  batchFixedParts(hub,T);
  for(let j=-2;j<=2;j++)piece(x+j*.29*r,y,z+.199,.021,1.72*r,.025,ink)
 }
 function camera(x,y,z){
  piece(x,y+.27,z,.11,.56,.11,steel);
  const p=group(root,x,y,z);cams.push(p);p.rotation.x=.32;
  simple(p,0,0,0,.34,.28,.54,silver,bevel);simple(p,0,0,.3,.2,.14,.2,ink,tube).rotation.x=Math.PI/2;
  simple(p,.1,.07,.28,.035,.045,.019,ruby,box,true);batchFixedParts(p,T)
 }
 function door(z,span){
  const panels=[];
  for(const s of [-1,1]){
   const panel=group(S,s*.72,0,z);
   simple(panel,0,1.51,0,1.43,2.98,.206,steel,plate);
   for(const f of [-1,1]){
    simple(panel,0,1.8,f*.105,1.1,.53,.04,ink);
    simple(panel,0,1.8,f*.13,.994,.38,.025,0x426073);
    simple(panel,-s*.62,1.52,f*.116,.039,2.74,.03,ice,box,true);
    for(let j=-2;j<=2;j++)simple(panel,j*.22,.69,f*.131,.13,.25,.044,j%2?amber:ink).rotation.z=-.32
   }
   batchFixedParts(panel,T);panels.push(panel);
   piece(s*1.57,1.56,z,.26,3.12,.52,ink);bar(s*1.57,1.59,z+.27,.062,2.96,.043,ruby)
  }
  piece(0,3.26,z,3.38,.512,.56,ink);
  sign(0,3.24,z+.299,2.43,.422,span,'#e5fafb');
  doors.push({z,panels,travel:0,hold:false})
 }
 // Dinding luar berlapis, talang kabel dan kolom pada modul 3,2 unit.
 for(let j=0;j<11;j++)for(let i=-5;i<=5;i++){
  const x=i*1.5,z=-7.5-1.5*j;
  piece(x,-.08,z,1.479,.16,1.479,(i+j)%2?0x293b46:0x263340);
  if(!i||Math.abs(i)===5)for(let a of [-.375,0,.375])for(let b of [-.375,0,.375])pin(x+a,0,z+b,0x374750,.202)
 }
 for(let s of [-1,1]){
  for(let k=0;k<11;k++){
   const z=-7.5-1.5*k;
   piece(s*8.49,1.94,z,.47,3.88,1.476,steel);
   piece(s*8.21,1.9,z,.14,3.26,1.25,ink);
   piece(s*8,2,z-.69,.37,4,.24,k%3?steel:ruby);
   bar(s*8.05,2.43,z,.065,2.27,.087,k%3?ice:ruby);
   piece(s*1.44,.016,z,.057,.024,1.4,amber);
   for(let m=-1;m<2;m++)piece(s*1.263,.019,z+m*.37,.17,.023,.071,steel,box,false,0,-s*.58)
  }
  for(let i=0;i<3;i++)piece(s*(7.32+i*.24),3.34,-15,.168,16.4,.168,[silver,ruby,ink][i],tube,false,Math.PI/2);
  for(let z of [-12.24,-17.97]){
   piece(s*5.12,1.7,z,6.36,3.5,.21,ink);
   piece(s*5.12,1.88,z+.115,5.95,2.89,.08,0x263c4b);
   bar(s*5.12,3.19,z+.166,5.21,.072,.06,z<-15?ice:amber);
   block(s*5.12,z,6.36,.21,3.5);
   for(let k=0;k<7;k++)piece(s*(2.18+k*.91),1.63,z+.19,.085,3.14,.09,ink)
  }
  for(let z of [-9.2,-14.99,-20.7]){
   for(let n of [-1,1]){
    const x=s*1.95,sz=z+n*1.93;
    piece(x,1.48,sz,.22,2.96,1.55,ink);
    piece(x,1.79,sz,.24,1.63,1.41,0x38505e);bar(x,2.96,sz,.235,.065,1.5,ice);
    block(x,sz,.24,1.55,3.03)
   }
   piece(s*1.94,3.21,z,.429,.39,5.32,steel);
   piece(s*1.94,3.459,z,.222,.109,5.31,ruby)
  }
  piece(s*4.89,1.9,-23.54,6.65,3.8,.35,steel);
  block(s*5.04,-6.34,6.97,.56,3.55)
 }
 for(let z of [-10.5,-16.1,-21.5]){
  piece(0,3.86,z,16.57,.21,.21,ink);
  bar(0,3.71,z,2.74,.07,.19,ice);
  camera(-1.525,3.19,z);
  pipes.push(hose(north,0x17202b,.057,[-1.8,3.96,z],[0,3.38,z+.24],[1.8,3.96,z]))
 }
 for(let z=-22.8;z<6.2;z+=2.1)for(let i=-2;i<=2;i++){
  root=roof;
  piece(i*3.4,4.54,z,3.36,.17,2.07,0x263644);
  if((Math.round(z)%2===0)&&i%2!==0)bar(3.4*i,4.44,z,1.84,.035,.34,ice)
 }
 root=north;
 door(-6.32,'06  /  LOBI');door(-17.94,'SEKTOR G • J');
 for(let j=0;j<4;j++)piece(0,.12+j*.21,-22.34-.33*j,2.7,.24+j*.42,.32,steel);
 piece(0,2.14,-23.58,3.19,2.94,.182,ink);
 sign(0,2.87,-23.48,2.42,.51,'↑   EXIT  /  06','#59fec0');block(0,-23.34,3.1,.32,4);
 function worktop(x,z,c){
  piece(x,.64,z,3.83,1.24,1.11,ink,plate);piece(x,1.27,z,4.04,.16,1.31,c,plate);
  for(const s of [-1,1]){piece(x+s*1.72,.61,z+.573,.133,1,.038,steel);pin(x+s*1.79,1.35,z+.411,silver)}
  shade(x,z,6,3.3);block(x,z,4,1.31,1.39)
 }
 function chair(x,z){
  piece(x,.65,z,.774,.26,.675,0x2e4559,bevel);
  piece(x,1.046,z+.32,.754,.85,.168,ink,bevel);
  piece(x,.32,z,.178,.634,.178,silver,tube);piece(x,.08,z,.719,.119,.719,ink,tube);
  block(x,z,.81,.79,1.47);shade(x,z,1.43,1.3)
 }
 function crt(x,y,z,label,color){
  piece(x,y,z,1.42,.946,.38,ink,bevel);
  piece(x,y,z+.171,1.275,.753,.07,0x10212f);
  sign(x,y+.147,z+.216,1.19,.345,label,color);
  for(let k=0;k<3;k++)bar(x-.29+.16*k,y-.17,z+.23,.112,.033,.031,k===2?green:ice)
 }
 function keys(x,y,z){
  piece(x,y,z,1.36,.081,.378,coal);
  for(let k=0;k<10;k++)for(let n=0;n<3;n++)piece(x-.556+k*.124,y+.063,z-.106+n*.108,.108,.063,.091,n+k===2?amber:steel)
 }
 // A · Penerimaan
 sign(-5.19,2.77,-11.93,3.7,.87,'DERMA LENS   /  06');
 worktop(-5.15,-10.4,silver);crt(-5.75,1.857,-10.58,'RESEPSI');
 piece(-3.91,1.496,-10,.41,.37,.342,coal,bevel);bar(-3.91,1.49,-9.82,.284,.052,.01,green);
 for(let i=0;i<3;i++)chair(-5.61-i*.97,-7.482);
 chair(-5.84,-9.12);
 for(let i=0;i<3;i++)bar(-4.63+i*.343,1.861,-11.89,.24,.47+i*.298,.039,ice);
 camera(-7.21,3.43,-10);
 handle(-3.91,1.54,-9.99,.86,.71,.672,'A','Kartu akses','gate');
 handle(-5.72,1.84,-10.49,1.4,.9,.48,'A','Peta fasilitas','map');
 // C · Mesin praproses dan konveyor
 worktop(-5.03,-15.97,steel);
 for(let i=0;i<15;i++)piece(-6.73+i*.241,1.37,-15.8,.197,.87,.197,i%2?ink:silver,tube,false,Math.PI/2);
 for(let x of [-5.46,-4.49])piece(x,1.98,-15.809,.135,1.28,.983,ice);
 piece(-4.975,2.67,-15.807,1.22,.235,1,steel,plate);
 bar(-4.975,2.54,-15.8,.496,.042,.887,ruby);
 crt(-6.42,2.078,-16.448,'224 × 224');
 const carriage=simple(north,-6,1.543,-15.82,.636,.102,.474,amber,plate);
 const arm=group(north,-3.358,1.62,-15.89);
 simple(arm,0,.338,0,.213,.901,.223,amber);simple(arm,-.3,.749,0,.84,.194,.214,steel);
 simple(arm,-.66,.565,0,.166,.432,.166,amber);
 batchFixedParts(arm,T);
 handle(-5,1.86,-15.85,3.98,2,1.6,'C','Mesin praproses','input');
 // D · Rak dan daya
 for(const [i,x] of [3.73,5.35].entries()){
  piece(x,1.54,-10.65,1.522,3.061,1.54,ink,plate);block(x,-10.65,1.55,1.76,3.1);
  sign(x,2.784,-9.865,1.32,.33,i?'RESNET50':'CONVNEXT');
  for(let k=0;k<7;k++){
   piece(x,.42+k*.241,-9.836,1.336,.19,.16,0x394d5e);
   bar(x-.425,.43+k*.241,-9.747,.191,.04,.029,k%3?green:ruby);
   for(let m=0;m<4;m++)piece(x+.1+m*.11,.42+k*.241,-9.75,.06,.106,.03,ink)
  }
  fan(x,2.293,-9.807,.316);shade(x,-10.6,3,3);
  handle(x,1.55,-9.97,1.5,3,.45,'D',i?'ResNet50':'ConvNeXt-Tiny',i?'RN':'CN');
  hose(north,i?0xcca32c:0x1f80af,.059,[x,3,-10.35],[x,3.5,-10.35],[6.73,3.32,-10.25],[6.94,1,-10.095])
 }
 piece(6.973,.574,-10.38,1.27,1.148,1.227,0x344052,plate);block(6.973,-10.38,1.28,1.28,1.16);sign(6.99,.668,-9.735,1.013,.29,'UPS','#ffbb46');
 lights.push(simple(north,6.985,.348,-9.742,.5,.035,.038,green,box,true));
 // I · Ruang operator
 worktop(4.88,-16.3,steel);
 for(let i=0;i<2;i++)for(let j=0;j<2;j++)crt(4+i*1.56,1.94+j*1.032,-16.46,['CAM 01','CAM 02','PETA 06','KENDALI'][i+j*2]);
 keys(4.5,1.37,-15.96);chair(4.7,-14.79);
 piece(6.37,1.56,-16,.193,.409,.2,ink,bevel);piece(6.42,1.9,-16,.026,.463,.03,silver);
 handle(4.13,2.26,-16.05,1.59,2,.85,'I','CCTV','cctv');
 handle(5.68,2.26,-16.05,1.48,2,.85,'I','Panel kontrol','settings');
 // G · Diorama fiksi terpisah dari data
 const bubbles=group(north,-5.64,1.66,-21.33);
 for(let k=0;k<2;k++){
  const x=-5.64+2.05*k;
  for(let y of [.21,3.26])piece(x,y,-21.33,1.966,.39,1.966,ink,tube);
  for(let y of [.436,3.044])piece(x,y,-21.33,1.92,.085,1.92,k?ruby:green,tube,true);
  const shell=pane(north,x,1.736,-21.33,1.789,2.626,1.789,new T.CylinderGeometry(.5,.5,1,40,1,true));
  if(!k){shell.material=glass.clone();shell.material.color.setHex(0x42ffa5);shell.material.opacity=.32}
  block(x,-21.33,1.98,1.98,3.46);
  hose(north,steel,.111,[x,3.49,-21.33],[x,3.89,-21.55],[x-.644,3.81,-21.95],[x-.68,2,-22.44])
 }

 for(let i=0;i<23;i++){
  const theta=i*2.4,r=.61+Math.sin(i)*.16,d=.039+.06*(i%6)/5;
  simple(bubbles,Math.cos(theta)*r,i*.11-1.25,Math.sin(theta)*r,d,d,d,0xcaffdd,new T.SphereGeometry(.5,8,6),true)
 }
 batchFixedParts(bubbles,T);
 const alarm=group(north,-4.68,3.78,-21);
 simple(alarm,0,0,0,.58,.24,.119,ruby,box,true);
 const vessel=actor(true,1),scientist=actor(true,0);
 for(let [n,o] of [vessel,scientist].entries()){
  north.add(o.root);o.root.position.set(-5.64+n*2.05,.47,-21.33);o.root.scale.setScalar(.92);o.hip.position.y=.9;
 }
 sign(-4.64,3.35,-20.26,3.065,.495,'ISOLASI  /  FIKSI','#ff9f76');
 handle(-4.62,1.65,-21.1,4,3.68,1.75,'G','Karantina fiksi','arena');
 // J · Ruang mesin
 fan(5.07,2.62,-23.13,.936);
 const generator=group(north,4.65,0,-21.69);
 piece(4.65,.72,-21.69,3.33,1.4,1.247,0xb46a1a,plate);
 for(let k=0;k<12;k++)piece(3.48+k*.134,.73,-21.03,.067,.836,.084,ink);
 for(let i=0;i<2;i++){
  piece(6.97,.998,-21.32+i*.86,.74,2,.74,steel,tube);
  pin(6.97,2,-21.32+i*.86,ruby);
  block(6.97,-21.32+i*.86,.74,.74,2)
 }
 for(let j=0;j<4;j++)lights.push(simple(generator,.69+.119*j,.88,.651,.058,.19,.035,j===2?amber:green,box,true));
 block(4.65,-21.69,3.43,1.55,1.44);
 for(let j=0;j<9;j++)piece(7.636,.171+j*.348,-22.978,.68,.066,.14,silver);
 for(let s of [-1,1])piece(7.636+s*.365,1.618,-22.978,.09,3.227,.108,amber);
 piece(3.21,1.56,-21.54,.645,.28,.39,ruby,bevel);
 const lid=group(north,3.21,1.728,-21.726);
 simple(lid,0,0,.179,.642,.084,.352,ruby);
 piece(5.823,1.806,-21.79,.726,.85,.384,steel,plate);
 for(let j=0;j<4;j++)bar(5.61+j*.13,1.857,-21.58,.056,.22,.03,j%2?amber:ruby);
 sign(4.67,1.183,-20.982,2.261,.355,'GENERATOR','#fff6be');
 handle(4.82,1,-21.69,3.25,1.95,1.48,'J','Generator','power');
 const steam=group(north,7.01,2.203,-21.3);
 for(let n=0;n<4;n++){const s=new T.Sprite(new T.SpriteMaterial({map:glow,opacity:.21,depthWrite:false,color:ice,transparent:true}));steam.add(s)}
 for(const [x,z,c] of [[-5,-9,0xffdbc2],[4,-9,0x629bff],[-5,-15,ice],[5,-14,0x9fcaff],[-5.65,-20.5,green],[-3,-20,ruby],[4.8,-20,amber],[0,-13,ice]])lamp(x,3.62,z,c,15,6);
 // Meja kerja utama, lensa dan lampu tugas
 root=main;
 for(let s of [-1,1])for(let z of [-3,3])block(s*4.55,z,4.5,3.37,2.9);
 block(0,0,2.8,2.8,4.12);
 function lens(x,y,z){
  piece(x,y,z,.493,.51,.493,ink,tube,false,1.14);
  piece(x,y-.115,z+.258,.42,.063,.42,silver,tube,false,1.14);
  piece(x,y-.14,z+.286,.284,.064,.284,0x77e9ff,tube,true,1.14);
  piece(x-.155,y-.286,z,.169,.73,.173,silver,bevel,false,0,0,-.53)
 }
 piece(-6.52,1.016,-2.685,.674,1.293,.844,steel,plate);lens(-6.36,2.038,-2.524);
 for(let y of [.69,.991,1.284])piece(-6.52,y,-2.25,.52,.191,.076,ink);
 pane(main,-6.52,1.059,-2.198,.613,1.004);
 for(let j=0;j<3;j++)piece(-6.686+j*.164,1.816,-2.79,.106,.264,.111,amber,tube);
 chair(-6.47,-.65);chair(6.388,-.65);
 handle(-6.36,1.85,-2.48,.948,1.8,1.122,'B','Dermatoskop','input');
 handle(-4.595,1.747,-2.61,2.91,2.52,1.65,'B','Pemindai','input');
 handle(4.55,1.57,-2.68,3.41,2.99,1.994,'E','Hasil model','scores');
 // F · Mikroskop dan tiga monitor
 piece(-6.198,1.306,3.571,.649,.132,.433,ink,bevel);
 piece(-6.382,1.67,3.48,.11,.685,.164,steel);
 piece(-6.238,1.937,3.585,.15,.691,.15,silver,tube,false,.665);
 piece(-6.238,2.206,3.799,.179,.15,.179,ink,tube,false,.665);
 piece(-6.147,1.558,3.621,.33,.034,.288,ink);
 handle(-6.263,1.86,3.61,.778,1.08,.716,'F','Mikroskop','xai');
 handle(-4.48,2,3.088,3.06,1.432,1.34,'F','Monitor XAI','xai');
 // H · Mesin tik dan lampu baca
 piece(4.62,2.302,3,3.54,.147,1.614,0x75402c,plate);
 piece(5.782,2.47,3.56,.987,.215,.56,0x172a24,bevel);
 for(let i=-3;i<=3;i++)for(let j=0;j<3;j++)piece(5.782+i*.118,2.591+.018*j,3.726-j*.115,.087,.057,.087,0xeedbb2,peg);
 piece(5.782,2.733,3.346,1.05,.142,.142,ink,tube,false,0,0,Math.PI/2);
 piece(5.782,2.973,3.333,.726,.48,.031,0xfff4de,box,false,-.2);
 piece(3.383,2.42,3.241,.475,.09,.475,ink,tube);piece(3.383,2.777,3.241,.075,.712,.075,amber,tube);
 piece(3.466,3.168,3.264,.445,.246,.445,0xbe7c32,new T.CylinderGeometry(.28,.5,1,24));
 piece(3.466,3.041,3.264,.421,.037,.421,0xffdd83,peg,true);
 const deskLamp=lamp(3.47,2.931,3.491,0xffaf53,3.2,3);
 const carriageH=simple(main,5.787,2.663,3.438,.157,.079,.089,silver);
 handle(5.782,2.704,3.495,1.083,.753,.881,'H','Mesin tik','report');
 handle(3.449,2.807,3.226,.68,1.038,.653,'H','Lampu meja','lamp');
 handle(4.66,1.25,3.5,2.28,1.8,1.28,'H','Lemari arsip','research');
 handle(0,1.612,-6.152,3.15,3.11,.736,'K','Pintu utama','gate');
 handle(-1.5,3.012,-10.38,.772,.88,.712,'K','Kamera CCTV','cctv');
 // Grafis atlas tanpa panggilan gambar per label.
 signGeo.setAttribute('position',new T.Float32BufferAttribute(points,3));signGeo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));signGeo.setIndex(indices);
 north.add(new T.Mesh(signGeo,new T.MeshBasicMaterial({map:atlasTex})));
 const lots=[];
 for(const b of parts.values()){
  const inst=new T.InstancedMesh(b.g,b.lit?led:frame,b.mats.length);
  b.mats.forEach((m,i)=>{inst.setMatrixAt(i,m);inst.setColorAt(i,cold.setHex(b.colors[i]))});
  inst.matrixAutoUpdate=false;inst.computeBoundingSphere();b.parent.add(inst);
  if(b.g===peg)lots.push(inst)
 }
 parts.clear();

 const spare=new T.Vector3();
 const people=[];
 function worker(id,kind,points,tint){
  const person=actor(false,kind);
  const p=person.root;p.scale.setScalar(.94);
  if(id!=='medic'&&id!=='player')north.add(p);
  if(tint)person.chest.traverse(n=>{if(n.isMesh&&!Array.isArray(n.material)&&n.material.vertexColors){
   n.material=n.material.clone();n.material.color.setHex(tint)
  }});
  p.position.set(points[0][0],.017,points[0][1]);person.hip.position.y=.883;
  const data={id,person,p,points,next:0,step:0,wait:1,decide:0,state:'idle',speed:0};
  people.push(data);return data
 }
 const officer=worker('patroli',3,[[-2.97,-8.74,'radio'],[-.718,-8.94,'stop'],[-.708,-11.33,'look'],[-.74,-8.73,'inspect']],0x9fbacf);
 const mechanic=worker('teknisi',0,[[4.24,-8.64,'repair'],[6.38,-8.61,'inspect'],[5.49,-8.52,'radio']],0xed9b41);
 const helper=worker('mekanik',0,[[3.32,-20.21,'repair'],[5.47,-20.25,'inspect']],0xffaf54);
 const medic=worker('medic',0,[[-5.19,-.69,'inspect'],[-5.51,-.73,'tablet']],0x6bd6cf);
 const operator=worker('operator',0,[[4.69,-14.716,'type']],0x8baab8);
 const player=worker('player',4,[[0,3.53,'stand']],0xb4c9da);player.p.visible=false;

 const surfaces=doors.map(d=>({x:0,z:d.z,w:1.5,d:.17,h:3.35}));
 const occupied=(x,z,r,b)=>Math.abs(x-b.x)<b.w+r&&Math.abs(z-b.z)<b.d+r;
 function free(x,z,r=.39,eye=false){
  if(x< -7.65+r||x>7.65-r||z< -22.6+r||z>6.7-r)return false;
  for(let i=0;i<bounds.length;i++)if(occupied(x,z,r,bounds[i]))return false;
  for(let i=0;i<doors.length;i++)if(doors[i].travel<.85&&occupied(x,z,r,surfaces[i]))return false;
  if(!eye)for(let j=0;j<people.length-1;j++){
   const b=people[j].p.position;if((x-b.x)**2+(z-b.z)**2<.94)return false
  }
  return true
 }
 function clip(a,p){
  const d=p.distanceTo(a);if(d<.41)return;
  const steps=Math.ceil(d/.12);
  for(let i=1;i<=steps;i++){
   spare.copy(a).lerp(p,i/steps);
   if(spare.y>4.18)continue;
   if(!free(spare.x,spare.z,.13,true)){
    p.lerpVectors(a,p,Math.max(.036,(i-2)/steps));break
   }
  }
 }
 function move(dx,dz,yaw,dt){
  const p=player.p.position,doc=labGuide.position,pace=Math.hypot(dx,dz);
  const can=(x,z)=>free(x,z)&&(x-doc.x)**2+(z-doc.z)**2>.92;
  const prevX=p.x,prevZ=p.z;
  if(can(p.x+dx,p.z))p.x+=dx;
  if(can(p.x,p.z+dz))p.z+=dz;
  p.y=.019+Math.max(0,Math.min(.68,(-p.z-22.085)*.63));
  player.p.rotation.y=yaw+Math.PI;
  const dist=Math.hypot(prevX-p.x,prevZ-p.z);
  player.step+=dist;player.speed=pace>0&&dist>0?Math.min(1,dist/Math.max(.001,dt)*.38):0;
 }
 let labGuide,aux=true,desk=true;
 function tick(t,dt,a,camera,mode,guide,watch){
  labGuide=guide;
  const walk=mode==='first'||mode==='third';
  player.p.visible=mode==='third';
  const playerPos=player.p.position;
  const tier=visualOptions.state.tier;
  north.visible=watch<1&&(a.z< -2||mode==='orbit'||mode==='iso'||walk||mode==='zone'||mode==='guard'||mode==='tech'||mode==='cctv'||mode==='infected');
  main.visible=watch<1;
  roof.visible=walk&&camera.position.y<4.16&&watch<0;
  for(const l of lots)l.visible=tier>0;
  for(let j=0;j<doors.length;j++){
   const d=doors[j],near=walk&&Math.abs(playerPos.z-d.z)<2.27&&Math.abs(playerPos.x)<1.97;
   d.travel+=((near||d.hold?1:0)-d.travel)*(dt?1-Math.exp(-dt*5.7):1);
   d.panels[0].visible=d.panels[1].visible=j===0||north.visible;
   d.panels[0].position.x=-.72-d.travel*1.44;d.panels[1].position.x=.72+d.travel*1.44
  }
  for(let i=0;i<people.length;i++){
   const n=people[i],o=n.person,pt=n.p.position;
   if(n!==player&&((n!==medic&&!north.visible)||pt.distanceToSquared(a)>280)){n.p.visible=false;continue}
   if(n!==player)n.p.visible=true;
   if(n===player&&!n.p.visible)continue;
   const goal=n.points[n.next],dist=Math.hypot(pt.x-goal[0],pt.z-goal[1]);
   const alpha=1-Math.exp(-dt*6);
   if(n!==player){
    n.wait-=dt;n.decide-=dt;
    if(n.decide<=0){
     n.decide=.15;
     if(dist<.025&&n.wait<=0){n.next=(n.next+1)%n.points.length;n.wait=1.9+Math.random()*2.7}
     n.state=dist<.025?goal[2]:'walk'
    }
    const stop=walk&&pt.distanceToSquared(playerPos)<1.38;
    n.speed+=((dist>.02&&!stop?Math.min(1,dist*3):0)-n.speed)*alpha;
    const inc=stop?0:Math.min(dist,n.speed*dt*1.31);
    if(dist>.002&&inc){pt.x+=(goal[0]-pt.x)*inc/dist;pt.z+=(goal[1]-pt.z)*inc/dist;n.step+=inc}
    if(dist>.025)n.wait=Math.max(n.wait,2.1);
    const turn=dist>.092?Math.atan2(goal[0]-pt.x,goal[1]-pt.z):n===officer?0:Math.PI;
    const angle=turn-n.p.rotation.y;n.p.rotation.y+=Math.atan2(Math.sin(angle),Math.cos(angle))*alpha
   }
   const stride=Math.sin(n.step*5.37)*n.speed;
   o.hip.position.y=n===operator?.734:.884+.024*stride*stride;
   o.head.rotation.y=.22*Math.sin(t*1.27+i);
   o.head.rotation.x=n.state==='inspect'||n.state==='repair'?.31:.075;
   o.chest.rotation.x=.034+.027*Math.sin(t*1.67+i)+(n.state==='repair'?.14:0);
   for(let k=0;k<2;k++){
    const s=k?1:-1;
    o.legs[k].thigh.rotation.x=n===operator?-1.46:-s*stride*.46;
    const target=n.state==='walk'||n===player?s*stride*.42:n===officer&&k===0?-1.43:n===operator?-.918+.112*Math.sin(t*6+k*3):-.75+.18*Math.sin(t*3.17+k);
    o.arms[k].upper.rotation.x+=(target-o.arms[k].upper.rotation.x)*alpha
   }
  }
  carriageH.position.x=5.78+.257*Math.sin(2.4*t);
  if(!north.visible)return;
  lid.rotation.x=helper.state==='repair'?1.24:.04;
  for(let i=0;i<fans.length;i++)fans[i].rotation.z=t*(i+2)*(aux?1:.31);
  for(let i=0;i<cams.length;i++)cams[i].rotation.y=.85*Math.sin(t*.48+i);
  for(let i=0;i<pipes.length;i++)pipes[i].position.y=.035*Math.sin(t*.77+i);
  for(let i=0;i<lights.length;i++)lights[i].visible=aux&&Math.sin(t*2.7+i)>-.83;
  let u=(Math.sin(t*.81)+1)*.5;
  carriage.position.x=-6.61+u*3.12;arm.rotation.z=.118+u*.738;
  arm.position.y=1.684+.23*Math.sin(u*Math.PI);
  alarm.rotation.y=t*1.4;bubbles.rotation.y=t*.26;bubbles.position.y=1.69+.19*Math.sin(t*1.28);
  for(let i=0;i<steam.children.length;i++){
   const v=(t*.38+i*.23)%1,s=steam.children[i];s.scale.setScalar(.55+v);
   s.position.set(.31*Math.sin(t+i),v*1.63,.13);s.material.opacity=aux?.25*Math.sin(v*Math.PI):0
  }
  const pace=t%9;
  scientist.root.position.z=-21.33+Math.sin(Math.min(1,pace/4)*Math.PI)*.197;
  scientist.head.rotation.y=.64*Math.sin(t*1.4);
  vessel.head.rotation.z=.31*Math.cos(t*1.3);
  for(const o of [scientist,vessel])for(let k=0;k<2;k++){
   o.arms[k].upper.rotation.x=-1.146+Math.sin(t*.91+k+o.root.position.x)*.343;
   o.legs[k].thigh.rotation.x=o===scientist&&pace<4?.149*Math.sin(t*3+k*3):0
  }
 }
 return {tick,move,player,officer,mechanic,scientist,medic,clip,picks,doors,blockers:bounds,main,north,roof,
  setPower(){aux=!aux;return aux},setLamp(){desk=!desk;deskLamp.intensity=desk?3.2:0;return desk},
  dispose(){proxyMat.dispose();if(!glassParts.length)glass.dispose()}}
}
