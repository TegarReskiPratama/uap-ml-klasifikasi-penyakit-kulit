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
 ['17','Brick Café',15.25,-2.1,'Istirahat','seat'],
 ['14','Ruang tunggu',15.25,4,'Peta fasilitas','map']
];
for(const r of rooms)if(r.length===6)r.push(r[2],r[3]+.75);
const bays=rooms.slice(11);
rooms.push(['22','Kamar istirahat R.P.D.',10.5,-26.6,'Temukan ranjang','rest',10.45,-25.65]);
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
   if(!j&&s<0){piece(10.48*s,1.76,z,3.78,3.52,.34,steel);fan(10.45*s,2.2,z+.23,.79)}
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
 const white=0xe9f0fa;
 for(let j=-12;j<=12;j++)for(let k=0;k<4;k++){
  piece(j*1.5,-.087,7.59+k*1.72,1.474,.159,1.705,j%2?0x263340:0x283c48)
 }
 // Sayap utara. Pintu menghadap perpanjangan koridor kanan.
 piece(10.53,-.08,-26.68,6.86,.16,6.48,0x303b46);
 for(const s of [-1,1]){
  const x=10.5+s*3.44;
  piece(x,1.57,-26.62,.24,3.14,6.58,steel);block(x,-26.62,.25,6.58,3.14);
  piece(10.5+s*2.38,1.55,-23.45,2.12,3.1,.22,ink);block(10.5+s*2.38,-23.45,2.12,.24,3.1);
  bar(10.5+s*1.35,1.54,-23.32,.08,2.98,.07,ruby);
  for(let i=0;i<15;i++)pin(x,3.17,-29.63+.42*i,i%4?steel:ruby)
 }
 piece(10.5,1.61,-29.88,7,3.22,.31,ink);block(10.5,-29.88,7,.32,3.22);
 sign(10.6,2.94,-29.69,3.25,.63,'22 / R.P.D.  REST','#ffd398');
 // Tempat tidur, bantal dan selimut
 piece(8.55,.34,-26.51,1.74,.68,3.49,ink,plate);block(8.55,-26.51,1.74,3.49,1.04);
 piece(8.55,.77,-26.51,1.78,.22,3.52,white,bevel);
 piece(8.55,.91,-26.04,1.79,.16,2.58,0x285584,bevel);
 for(const z of [-25.13,-25.35])piece(8.55,1,z,1.76,.025,.077,amber);
 piece(8.55,.95,-27.78,1.3,.23,.62,white,bevel);
 piece(8.55,.83,-28.29,1.79,1.66,.17,steel);
 piece(10.15,.51,-28.82,1.14,1.02,1.12,0x895137,plate);block(10.15,-28.82,1.14,1.12,1.85);
 piece(10,1.34,-28.7,.091,.63,.091,amber,tube);bar(10,1.7,-28.7,.57,.43,.55,0xffcc85);
 piece(10.51,1.26,-28.71,.32,.48,.26,ink);piece(10.65,1.76,-28.7,.036,.58,.036,steel);
 sign(10.51,1.32,-28.55,.29,.15,'06');lamp(10.05,1.97,-28.45,0xff974b,17,5);
 piece(8.24,2.56,-29.65,.81,.093,.81,white,tube,false,Math.PI/2);
 piece(8.25,2.68,-29.56,.041,.26,.041,ink);piece(8.39,2.56,-29.56,.29,.046,.04,ink);
 for(let i=0;i<2;i++){
  piece(12.27+i*.91,1.26,-29.1,.88,2.52,.89,steel,plate);
  sign(12.27+i*.91,2.02,-28.636,.77,.32,'R.P.D.');pin(12.27+i*.91,2.54,-29,steel);
 }
 block(12.72,-29.1,1.8,.92);chair(11.39,-27.81);
 piece(13.22,.39,-26,1.08,.78,2.34,0x194757,bevel);
 piece(13.67,1.13,-26,.24,1.12,2.31,0x215467,bevel);
 for(let i of [-1,1])piece(13.2,.99,-26+i*1.12,1.07,.46,.2,0x193b47,bevel);
 block(13.22,-26,1.08,2.38,1.66);
 lamp(12.11,3,-25,0xffc183,12,6);
 // Mesin minuman, daftar menu, lampu gantung dan sofa kafe.
 sign(14.35,2.54,-4.84,2.55,.53,'ESPRESSO  /  LATTE','#ffdfad');
 piece(17.51,1.32,-4.13,.82,2.64,1.11,0x8e2323,plate);block(17.51,-4.13,.84,1.12);
 for(let i=0;i<4;i++)for(let j=0;j<3;j++)piece(17.28+j*.23,.75+i*.412,-3.54,.18,.29,.14,[ruby,amber,ice][j],tube,true);
 for(const x of [14.26,16.24]){
  piece(x,3.24,-3.18,.04,.94,.04,ink,tube);bar(x,2.75,-3.18,.38,.22,.38,0xffca84)
 }
 piece(15.17,.39,.36,2.11,.78,.75,0x91302a,bevel);piece(15.17,1,.66,2.11,.79,.18,0x69392d,bevel);
 block(15.17,.36,2.11,.82,1.42);
 piece(13.26,.46,.35,.48,.92,.48,steel,tube);block(13.26,.35,.58,.58,1);
 lamp(15,2.68,-1.62,0xffb976,12,5);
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
