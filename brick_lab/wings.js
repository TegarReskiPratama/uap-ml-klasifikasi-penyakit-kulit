"use strict";
// Nomor, nama, pusat x/z, label aksi, perintah, titik berdiri yang dapat dicapai.
const rooms=[
 ['13','Resepsionis',-4.9,-9.35,'Akses','gate',-4,-9],
 ['01','Lab utama',-4.55,-3,'Unggah citra','input',-4,-.77],
 ['02','Pencitraan medis',-4.9,-15,'Pemindai','input',-4,-14.5],
 ['08','Server AI',4.9,-9.7,'Pilih model','model',4.5,-8.75],
 ['21','Evaluasi model',4.55,-3,'Hasil model','scores',4,-.77],
 ['05','Explainable AI',-4.55,3,'Analisis XAI','xai',-4.5,5.5],
 ['07','Sampel aman B-07',-4.9,-20.8,'Arsip riset','research',-4.5,-19.25],
 ['10','Arsip riset',4.55,3,'Laporan','report',4.5,5.5],
 ['09','Pusat kendali',4.9,-15,'Monitor CCTV','cctv',3.5,-14.25],
 ['19','Pemeliharaan',4.9,-20.8,'Daya cadangan','power',4.5,-19.5],
 ['20','Koridor bunker',0,-12,'Akses B-07','inner',0,-12],
 ['03','ConvNeXt-Tiny',-15.25,-20.4,'Pilih CN-O2','CN'],
 ['04','ResNet50',-15.25,-14.3,'Pilih RN-O2','RN'],
 ['06','Watermark Guard',-15.25,-8.2,'Lihat metode','watermark'],
 ['11','Kantor keamanan',-15.25,-2.1,'Monitor CCTV','cctv'],
 ['12','Pos polisi',-15.25,4,'Lihat perimeter','perimeter'],
 ['18','Alat kebersihan',15.25,-20.4,'Ikuti petugas','cleaning'],
 ['15','Kantor staf',15.25,-14.3,'Buka arsip','research'],
 ['16','Ruang rapat',15.25,-8.2,'Perbandingan','compare'],
 ['17','Kafetaria',15.25,-2.1,'Istirahat','seat'],
 ['14','Ruang tunggu',15.25,4,'Peta fasilitas','map']
];
for(const r of rooms)if(r.length===6)r.push(r[2],r[3]+.75);
const bays=rooms.slice(11);
function addWings({T,main,piece,bar,pin,block,handle,sign,pane,worktop,crt,keys,chair,camera,lamp,fan,shade,lights,simple,box,tube,plate,bevel,peg}){
 const steel=0x536675,ink=0x152230,silver=0xa5b0b2,ruby=0xd12021,amber=0xffb539,ice=0xb9f6ff,green=0x45ffb0,coal=0x0a1018;
 // Satu lantai. Dua bukaan samping dan jalur lintas di selatan.
 for(const s of [-1,1]){
  block(8.44*s,-15,1.28,16.98,3.9);
  block(8.4*s,-3.73,1.84,5.55,3.4);block(8.4*s,4.28,1.84,6.65,3.4);
  for(const x of [2.32,6.76])block(x*s,-4.82,.24,.24,1);
  for(const z of [-6.32,-17.94])block(s*1.57,z,.26,.52,3.1);
  for(let i=0;i<21;i++){
   const z=-22.7+i*1.46;
   for(let j=0;j<7;j++){
    const x=s*(9.02+j*1.438);
    piece(x,-.108,z,1.42,.195,1.445,(i+j)%2?0x263440:0x2a3946)
   }
   piece(s*18.62,1.86,z,.46,3.72,1.44,steel);
   piece(s*18.3,1.72,z,.24,3.44,1.4,ink);
   bar(s*18.15,1.8,z,.049,2.54,.085,i%3?ice:ruby);
   for(let k=-1;k<=1;k++)pin(s*18.63,3.72,z+k*.41,i%3?steel:ruby);
   for(let a of [9.74,11.64])piece(s*a,.013,z,.043,.032,1.09,a<10?amber:silver);
   for(let k=-1;k<=1;k++)pin(s*10.7,.011,z+k*.4,0x39475a,.192);
  }
  for(let j=0;j<=5;j++){
   const z=-23.45+j*6.1;
   piece(s*15.29,1.61,z,6.43,3.22,.26,ink);
   block(s*15.29,z,6.43,.26,3.22);
   for(let i=0;i<8;i++){
    const x=s*(12.5+.798*i);
    piece(x,1.63,z+.13,.758,2.88,.15,i===0?ruby:0x354553);
    pin(x,3.22,z,i%3?steel:ruby);
    if(i>4)for(let q=0;q<6;q++)piece(x,1.34+.19*q,z+.224,.69,.085,.057,ink)
   }
   bar(s*15.32,2.98,z+.232,5.62,.069,.06,j%3?ice:ruby);
   if(!j){piece(10.48*s,1.76,z,3.78,3.52,.34,steel);fan(10.45*s,2.2,z+.23,.79)}
   if(j<5){
    for(let side of [-1,1]){
     const a=z+3.05+side*2.09;
     piece(s*12.22,1.68,a,.27,3.36,1.78,ink);
     pane(main,s*12.22,1.8,a,.305,1.85,1.58);
     block(s*12.22,a,.33,1.8,3.35);
     bar(s*12.03,1.85,a,.07,2.29,.078,side>0?ruby:ice);
     piece(s*12.22,3.36,a,.42,.2,1.83,steel)
    }
    piece(s*12.22,3.26,z+3.05,.26,.21,2.56,ruby);
    piece(s*12.22,.018,z+3.05,.54,.038,2.31,ink);
    for(let k=-3;k<=3;k++)piece(s*12.22,.047,z+3.05+k*.297,.37,.04,.125,k%2?amber:steel,box,false,0,-s*.36);
   }
  }
 }
 for(const [id,name,x,z,label,action] of bays){
  const side=Math.sign(x),a=x+side*2.32,b=z-1.47;
  const tone=['11','12','06'].includes(id)?ruby:id==='17'?amber:ice;
  lamp(x,3.17,z,tone,12,5.7);
  sign(x,3.55,z-2.82,4.57,.69,id+'   /   '+name.toUpperCase(),tone===ruby?'#ff957e':'#cbf7ff');
  piece(x,3.53,z-2.93,4.85,.82,.16,ink);
  shade(x,z-1,6.1,4.4);
  // Rangkap kabinet utilitas dengan panel logam, ventilasi dan lampu status.
  piece(a,1.36,z-.3,.67,2.72,1.25,steel,plate);block(a,z-.3,.72,1.34);
  for(let j=0;j<8;j++)piece(a,.36+j*.202,z+.35,.55,.117,.055,ink);
  lights.push(simple(main,a,2.26,z+.36,.39,.058,.06,tone,box,true));
  if(id==='14'){
   for(let i=-1;i<=1;i++){chair(x+i*1.23,b+.66);piece(x+i*1.23,.98,b+.35,.79,.76,.18,0x20516e)}
   crt(x,2.16,b-.74,'INFORMASI');
   block(x,b-.74,1.43,.4);
  }else if(id==='18'){
   worktop(x,b,steel);
   for(let i=-2;i<=2;i++){
    const q=x+.66*i;
    piece(q,1.69,b,.39,.63,.36,i%2?0x1a899a:amber,bevel);pin(q,2.04,b,silver);
    piece(q,2.22,b-.58,.055,1.79,.063,silver);
    piece(q,1.57,b-.62,.46,.15,.18,ink)
   }
   piece(x-1.63,.415,z+1.93,.71,.83,.71,steel,tube);block(x-1.63,z+1.93,.75,.75);
  }else if(id==='17'||id==='16'){
   worktop(x,b+.37,id==='17'?0x874930:0x728394);
   for(const s of [-1,1]){
    chair(x+s*1.48,z+.39);
    piece(x+s*.92,1.54,b+.5,.243,.37,.243,silver,tube);
    piece(x+s*.92,1.729,b+.5,.2,.01,.2,coal,tube)
   }
   if(id==='17'){
    piece(x,1.94,b,.84,1.14,.58,ink,plate);
    bar(x,2.09,b+.32,.57,.082,.04,green);sign(x,2.23,b+.33,.68,.18,'KOPI')
   }else{
    piece(x,2.1,z-2.66,3.88,1.59,.18,coal);
    sign(x,2.39,z-2.53,3.52,.55,'CN-O2  /  RN-O2');
    for(let i=-1;i<=1;i++)bar(x+i*.81,1.85,z-2.54,.61,.069,.04,i?ice:ruby);
    piece(x,1.41,b+.6,.81,.056,.52,silver)
   }
  }else{
   worktop(x,b,steel);
   const labels={'03':'CONVNEXT','04':'RESNET50','06':'GUARD','11':'CCTV','12':'PATROLI','15':'DOKUMEN'};
   crt(x-.55,1.97,b-.18,labels[id]);keys(x-.5,1.41,b+.39);
   if(['11','12'].includes(id)){camera(x+1.43,3.01,b-.67);crt(x+1,1.97,b-.18,'CAM 06')}
   if(['03','04'].includes(id)){
    piece(x+1.17,2.13,b,1.06,1.54,.85,ink,plate);
    fan(x+1.17,2.41,b+.48,.33);
    for(let i=0;i<4;i++)bar(x+1.17,1.54+i*.119,b+.44,.75,.043,.034,i%2?green:ice)
   }
   if(id==='06'){
    pane(main,x+1.2,1.94,b,.99,1.06,.68);
    piece(x+1.2,2.52,b,1.04,.16,.73,coal);
    bar(x+1.2,2.39,b+.3,.91,.047,.04,ruby)
   }
   if(id==='15')for(let i=0;i<7;i++)piece(x+1.28,1.71,b+i*.035-.26,.58,.67,.077,i%2?ink:amber)
  }
  handle(x,1.49,b,3.95,2.86,1.21,id,label,action)
 }
 // Jalur lintas di sisi dalam dan pagar pengaman.
 for(let j=-12;j<=12;j++){
  const x=j*1.5;
  for(let k=0;k<2;k++)piece(x,-.087,7.59+k*1.72,1.474,.159,1.705,j%2?0x263340:0x283c48);
  piece(x,.037,9.8,1.46,.066,.23,j%2?amber:ink);
  piece(x,.78,10.22,.15,1.56,.165,steel);pin(x,1.57,10.22,ruby);
  for(let i=-2;i<=2;i++)piece(x+i*.28,.59,10.22,.028,.98,.028,silver)
 }
 block(0,10.22,38,.24,1.58);
 for(let h of [.21,1.09])piece(0,h,10.22,37.5,.093,.1,ink);
 for(let i=-12;i<=12;i++)for(let j=0;j<6;j++){
  const x=i*1.5,z=11+j*1.5;
  piece(x,-.143,z,1.48,.24,1.48,(i+j)%2?0x18212c:0x1f2a39);
  if(j===0)piece(x,.011,z,.85,.04,.09,ruby)
 }
 for(const s of [-1,1]){
  block(s*4.6,9.18,1.02,.79);block(s*10.3,9.18,1.02,.79);
  for(const x of [2.25,7.5,14.99]){
   piece(x*s,1.5,10.24,.47,3,.52,ink);
   bar(x*s,2.78,10.24,.48,.19,.54,x===7.5?ice:ruby);
   block(x*s,10.24,.48,.54)
  }
 }
 // Mobil dinas, barikade, lampu rotator, dan strip reflektif.
 const cobalt=0x16469b,white=0xe9f0fa;
 const carZ=11.86;
 piece(0,.53,carZ,4.76,.61,1.93,cobalt,bevel);
 piece(0,.94,carZ,4.61,.37,1.92,white,bevel);
 piece(0,1.03,carZ,4.65,.23,1.98,cobalt,plate);
 piece(.05,1.42,carZ,2.97,.73,1.78,0x0a1b2b,bevel);
 piece(.1,1.81,carZ,2.68,.17,1.8,white,plate);
 piece(-1.76,1.14,carZ,1.21,.09,1.87,cobalt,plate);
 piece(-1.42,1.42,carZ,.16,.89,1.69,0x254458,box,false,0,0,-.46);
 for(const side of [-1,1]){
  piece(.12,1.48,carZ+side*.91,.1,.78,.085,ink);
  piece(side*2.25,.42,carZ,.32,.24,1.97,ink);
  bar(-2.4,.84,carZ+.67*side,.14,.232,.415,amber);
  bar(2.37,.84,carZ+.67*side,.14,.232,.415,ruby);
  for(const x of [-1.5,1.51]){
   piece(x,.51,carZ+side*.97,1,.357,1,coal,tube,false,Math.PI/2);
   piece(x,.51,carZ+side*1.16,.58,.071,.58,steel,tube,false,Math.PI/2);
   piece(x,.51,carZ+side*1.21,.26,.056,.26,silver,tube,false,Math.PI/2)
  }
  const signal=side<0?0xff2415:0x2e93ff;
  piece(.06,1.95,carZ+.32*side,.52,.13,.55,ink);
  lights.push(simple(main,.06,2.09,carZ+.32*side,.48,.17,.52,signal,plate,true));
  for(const n of [1,2,3,4]){
   const x=side*(n*3.7+.56);
   piece(x,.41,10.55,3.42,.82,.54,steel,plate);
   piece(x,.42,10.837,3.17,.53,.042,coal);
   for(let k=-4;k<=4;k++)piece(x+k*.347,.42,10.88,.202,.51,.039,amber,box,false,0,0,-.42);
   for(const s of [-1,1]){
    piece(x+1.69*s,.63,10.55,.19,1.26,.61,steel,plate);
    piece(x+1.69*s,1.31,10.55,.21,.18,.21,ruby,tube,true)
   }
  }
 }
 sign(0,.738,carZ+1.003,1.49,.34,'R.P.D.','#e8f8ff');
 shade(0,carZ,6.25,3.6);
 // Benda kecil pada meja, tanda sektor, dan karakter ruang.
 for(const [x,z,name] of [[-4.9,-17.65,'02 / CITRA MEDIS'],[4.9,-17.65,'09 / KONTROL'],[-4.9,-11.86,'13 / RESEPSI'],[4.9,-11.86,'08 / SERVER'],[4.9,-23.1,'19 / MESIN']]){
  piece(x,3.61,z,4.21,.64,.21,ink);
  sign(x,3.64,z+.115,4.06,.565,name,'#f1f7ff')
 }
 for(const [id,name,x,z] of bays){
  const s=Math.sign(x),redSeat=0x8f2024;
  for(const h of [-1,1]){
   const u=x+h*2.76;
   piece(u,1.75,z-2.7,.218,3.48,.27,0x253344);
   bar(u,2.1,z-2.55,.14,1.85,.038,ice);
   piece(u,3.36,z-2.68,.35,.25,.36,ruby)
  }
  if(['17','16','14','15','12','11','18'].includes(id)){
   const u=x+2.333*s,v=z+1.89;
   piece(u,.317,v,.66,.634,.66,0x894e31,tube);
   piece(u,.65,v,.74,.12,.74,0xae663b,tube);
   piece(u,.72,v,.58,.08,.58,0x261b14,tube);
   for(let k=0;k<7;k++){
    const angle=.9*k,tilt=.31+.76*(k%4)/4;
    piece(u+.235*Math.sin(angle),1.09+.062*(k%4),v+.235*Math.cos(angle),.243,1.017,.218,k%2?0x429444:0x65b948,bevel,false,tilt,angle,.25*Math.cos(angle))
   }
   block(u,v,.73,.73,1.8)
  }
  if(id==='16'||id==='17'){
   for(const a of [-1,1]){
    piece(x+a*1.48,.77,z+.39,.843,.15,.67,redSeat,bevel);
    piece(x+a*1.48,1.08,z+.7,.85,.88,.204,redSeat,bevel);
    piece(x+a*1.36,1.4,z-.72,.52,.09,.52,white,tube);
    piece(x+a*1.36,1.478,z-.72,.346,.09,.346,amber,tube)
   }
  }
  if(id==='17'){
   const u=x+1.1;
   for(let i=0;i<3;i++){
    piece(u,1.65+.44*i,z-1.88,1.6,.068,.47,steel);
    for(let k=-1;k<=1;k++)piece(u+.45*k,1.8+.44*i,z-1.88,.364,.21,.36,i?amber:0xb14821,bevel)
   }
  }
  if(id==='12'||id==='11'){
   for(let i=0;i<2;i++)crt(x-.55+1.55*i,2.94,z-1.65,'R.P.D.   /   0'+(i+1))
  }
  if(id==='18')for(let i=0;i<3;i++){
   piece(x+.47*i,1.66,z-2.36,.31,2.91,.34,0x394d58,plate);
   bar(x+.47*i,2.68,z-2.18,.19,.036,.03,green)
  }
 }

}
