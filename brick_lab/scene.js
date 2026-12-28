// Adaptasi langsung dari BrickLab-Guard.html milik pembuat proyek.
// Seluruh geometri, karakter, rute dan arena asli dirender lokal.
function buildRoom(lab) {
const { $, buttons, pts } = lab;
let screens = {};
const T=THREE,S=new T.Scene,C=new T.PerspectiveCamera(39,1,.1,90),R=new T.WebGLRenderer({antialias:innerWidth>=720, powerPreference:innerWidth>=720?'high-performance':'default'});
$('room').prepend(R.domElement);S.background=new T.Color(0x050b10);S.fog=new T.FogExp2(0x07141c,.024);
const red=0xff3024,ice=0xb3f5ff,steel=0x53687a,ink=0x1c2633,light=0xb2bfc2,box=new T.BoxGeometry(),cyl=new T.CylinderGeometry(.5,.5,1,40),ball=new T.SphereGeometry(.5,12,8),batch={},mats={};
function obj(x,y,z,w,h,d,col,lit=false,g=box,ry=0,rx=0,rz=0){
const key = g.id + '/' + lit;
const o = new T.Object3D();
o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,ry,rz);o.updateMatrix();
const part = batch[key] ??= {g,lit,transforms:[],colors:[]};
part.transforms.push(o.matrix);part.colors.push(new T.Color(col))
}
function mesh(g,m,x,y,z){let o=new T.Mesh(g,m);o.position.set(x,y,z);S.add(o);return o}
function disk(x,y,z,r,h,c,l=false){obj(x,y,z,r,h,r,c,l,cyl)}
function lamp(x,y,z,c,p,d){let o=new T.PointLight(c,p,d,1.5);o.position.set(x,y,z);S.add(o);return o}
function tex(fn){let c=document.createElement('canvas');c.width=512;c.height=256;fn(c.getContext('2d'));let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
let glow=tex(a=>{a.scale(2,1);let g=a.createRadialGradient(128,128,0,128,128,128);g.addColorStop(0,'#fff');g.addColorStop(.28,'#ffffff55');g.addColorStop(1,'#fff0');a.fillStyle=g;a.fillRect(0,0,256,256)});
function halo(x,y,z,c,w,h,flat=false){let options={map:glow,color:c,transparent:true,opacity:.56,blending:T.AdditiveBlending,depthWrite:false};if(flat){let q=mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial(options),x,y,z);q.rotation.x=-Math.PI/2;return q}let q=new T.Sprite(new T.SpriteMaterial(options));q.position.set(x,y,z);q.scale.set(w,h,1);S.add(q);return q}
S.add(new T.HemisphereLight(0xd6efff,0x596478,1.07));let sun=new T.DirectionalLight(0xd6edff,1.62);sun.position.set(4,9,4);S.add(sun);
obj(0,-.25,0,34,.35,32,ink);
for(let i=-10;i<=10;i++)for(let j=-4;j<=7;j++)obj(i*1.5,-.055,j*1.5,1.475,.11,1.475,(i+j)%2?0x263340:0x2b3944);
for(let s of [-1,1]){
for(let i=-13;i<14;i++){obj(s*1.85,.01,i*.7,.055,.02,.52,light);obj(i*.7,.01,s*1.43,.51,.02,.055,steel)}
for(let j=-5;j<=5;j++){obj(s*9,1.65,j*1.65,.4,3.3,1.6,steel);obj(s*8.7,1.5,j*1.65,.45,3.4,.15,ink);obj(s*8.45,1.6,j*1.65,.04,2,.075,j%3?ice:red,true)}
for(let i=0;i<4;i++)obj(s*(7.6+i*.22),.18,0,.18,19,.18,i==1?0x992422:steel,false,cyl,0,Math.PI/2)
for(let j=-4;j<=4;j++)obj(s*7.95,.29,j*2,.99,.15,.13,ink);
lamp(7*s,2,-5,red,22,6);lamp(6*s,2,4,0x68cfff,11,5)}
for(let j=-6;j<=6;j++){if(Math.abs(j)<2)continue;let x=j*1.5;obj(x,1.7,-6.4,1.47,3.4,.38,steel);obj(x,1.8,-6.16,1.3,2.75,.15,ink);for(let k=0;k<8;k++)obj(x,.6+k*.29,-6.05,1.2,.05,.13,steel);obj(x,3.22,-6,1.17,.07,.12,j%3?ice:red,true);halo(x,3.2,-5.9,j%3?ice:red,2,.5)}
for(let s of [-1,1])obj(s*1.957,1.69,-6.4,.622,3.39,.41,steel);
function screen(x,y,z,w,title,c,ry=0){let t=tex(a=>{a.fillStyle='#07141c';a.fillRect(0,0,512,256);a.fillStyle=c;a.font='bold 37px monospace';a.fillText(title,24,53);a.fillRect(24,80,464,3);a.font='31px monospace';a.fillText(['SHAP','Grad-CAM++','LIME'].includes(title)?'Belum dihitung':'BRICK LAB   /   06',24,170)});obj(x,y,z,w+.13,w*.5+.14,.15,ink,false,box,ry);let q=mesh(new T.PlaneGeometry(w,w/2),new T.MeshBasicMaterial({map:t}),x+.083*Math.sin(ry),y,z+.083*Math.cos(ry));q.rotation.y=ry;screens[title]=t}

for(let [x,z] of [[-4.55,-3],[4.55,-3],[-4.55,3],[4.55,3]]){
obj(x,.13,z,4.5,.26,3.3,ink);obj(x,.28,z,4.3,.08,3.1,steel);obj(x,.33,z,4.04,.05,2.9,ink);
for(let s of [-1,1]){obj(x+2.14*s,.34,z,.055,.025,2.68,ice,true);for(let j=-4;j<5;j++)obj(x+1.81*s,.37,z+j*.29,.26,.03,.1,steel,false,box,.47)}
obj(x,.17,z+1.66,2.5,.05,.02,red,true);halo(x,.04,z+1.8,red,4,1,true);
if(x<0&&z<0){
obj(x,.75,z,3,.82,1.8,light);obj(x,1.18,z,2.85,.1,1.65,ink);
for(let s of [-1,1]){obj(x+s*1.34,1.87,z,.18,1.5,1.5,steel);obj(x+s*1.22,1.86,z,.06,1.35,.09,red,true)}
obj(x,2.64,z,3,.19,1.6,light);obj(x,2.74,z,2.55,.02,1.23,steel);disk(x,1.27,z,1.34,.12,light);disk(x,1.36,z,.79,.09,0x923c2c);screen(x,.77,z+.95,1.18,'PINDAI','#63ffef')
}else if(x>0&&z<0){
for(let s of [-1,1]){let u=x+s*.84;obj(u,1.56,z,1.48,2.48,1.45,steel);obj(u,1.55,z+.73,1.37,2.33,.08,ink);for(let j=0;j<8;j++){obj(u,.58+j*.27,z+.8,1.2,.19,.12,steel);obj(u-.35,.58+j*.27,z+.87,.36,.055,.02,s>0?red:ice,true);obj(u+.34,.58+j*.27,z+.87,.28,.11,.02,ink)}for(let j=0;j<6;j++)obj(u,2.81,z-.51+j*.2,1.1,.03,.1,ink)}
}else if(x<0){
obj(x,.75,z,3.36,.86,1.4,steel);obj(x,1.21,z,3.6,.12,1.68,light);screen(x,2.05,z-.36,1.85,'Grad-CAM++','#93f6fd');for(let s of [-1,1])screen(x+1.43*s,1.99,z,1.06,s>0?'LIME':'SHAP','#ff6b61',-s*.56);
for(let j=0;j<4;j++)obj(x,1.29,z+.22+j*.12,1.32,.05,.08,ink)
}else{
for(let j=-1;j<=1;j++){let u=x+j*1.13;obj(u,1.28,z,1.08,1.9,1.6,steel);for(let k=0;k<4;k++){obj(u,.6+k*.45,z+.81,1,.4,.12,light);obj(u,.6+k*.45,z+.88,.52,.11,.04,ink)}}
screen(x,2.48,z+.32,1.38,'LAPORAN','#fff')}
}
for(let [h,d,c] of [[.12,3.4,ink],[.24,3.14,steel],[.32,2.81,red],[.41,2.72,ink],[.55,2.29,steel],[.63,2,ice],[3.53,2,ice],[3.64,2.25,steel],[3.78,2,ink],[3.86,1.55,red],[3.95,1.47,ink]])disk(0,h,0,d,.13,c,c===red||c===ice);
for(let s of [-1,1])obj(s,2,0,.14,3,.2,steel);
mesh(new T.CylinderGeometry(.97,.97,2.9,48,1,true),new T.MeshPhongMaterial({color:0x83edff,transparent:true,opacity:.16,depthWrite:false}),0,2.07,0);
let dna=new T.Group();S.add(dna);for(let i=0;i<24;i++){let a=i*.37,y=.83+i*.108;for(let s of [-1,1]){let q=mesh(ball,new T.MeshBasicMaterial({color:s>0?red:ice}),s*.5*Math.cos(a),y,s*.5*Math.sin(a));q.scale.setScalar(.145);dna.add(q)}let q=mesh(box,new T.MeshBasicMaterial({color:0x77bac6}),0,y,0);q.scale.set(1,.032,.032);q.rotation.y=-a;dna.add(q)}
halo(0,2,0,0x3297be,3,5);lamp(0,2,1,0x59ceff,12,5);let beacon=lamp(0,3,-4.4,red,17,6),scan=mesh(box,new T.MeshBasicMaterial({color:red}),-4.55,1.48,-3);scan.scale.set(2.32,.05,.06);let flare=halo(-4.55,1.48,-3,red,3,.55);
const coat=0xe1edf0,boots=0x151922,hair=0xbac5cd,skin=0xb78162,rot=0x879677,cloth=0x424f46;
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
 let g=new T.BoxGeometry(w,h,d,6,6,6),p=g.attributes.position,n=g.attributes.normal;
 r=Math.min(r,w*.36,h*.36,d*.36);
 let v=new T.Vector3(),lim=new T.Vector3(w/2-r,h/2-r,d/2-r),low=lim.clone().negate();
 for(let i=0;i<p.count;i++){
  v.fromBufferAttribute(p,i);let u=v.clone().clamp(low,lim),a=v.sub(u).normalize();u.addScaledVector(a,r);
  p.setXYZ(i,u.x,u.y,u.z);n.setXYZ(i,a.x,a.y,a.z)
 }return g
}
function labelTexture(a,b){
 function line(c,w,...v){a.beginPath();a.strokeStyle=c;a.lineWidth=w;a.lineJoin='round';a.lineCap='round';for(let i=0;i<v.length;i+=2)a.lineTo(v[i],v[i+1]);a.stroke()}
 function rect(c,...r){a.fillStyle=c;a.fillRect(...r)}
 function dot(c,x,y,r){a.fillStyle=c;a.beginPath();a.arc(x,y,r,0,Math.PI*2);a.fill()}
 let black='#171421';
 if(b){
 rect('#44686a',0,0,512,256);line('#1b3039',18,140,0,270,119,355,0);line('#92b14e',40,190,0,267,70,313,0);
 for(let q=0;q<3;q++)line('#cdd194',6,219,14+12*q,277,35+12*q);
 line(black,10,263,108,263,256);rect('#243c45',300,107,113,60);rect('#e4ab3a',308,108,93,11);rect('#162836',0,209,512,44);
 for(let i=0;i<3;i++)line('#201827',12,88+i*19,91+i*5,130+i*19,148+i*5);
 rect('#929a8f',213,214,96,32);rect(black,223,221,76,18)
 }else{
 rect('#f4f8ff',0,0,512,256);rect('#30506a',199,0,112,117);line('#c82a29',26,255,0,255,102);
 for(let s of [-1,1]){let x=256+s*115;line('#677b90',6,x,0,x-s*20,45,x+s*20,61,256,154);line('#243847',10,x-s*23,0,x-s*10,74,x,110)}
 line('#27373a',8,151,90,133,138,98,147,73,123,92,86);dot('#233442',371,109,23);dot('#9ab2bc',371,109,14);
 line('#87939f',4,256,154,256,256);rect('#133245',307,151,113,58);rect('#00bbc1',312,155,103,12);rect('#effaff',316,175,30,27);rect('#effaff',355,176,52,6);rect('#effaff',355,190,32,6);
 for(let k=0;k<3;k++)dot(black,232,169+k*34,5)
 }}
function faceArt(a,b){
 const black='#14111a';a.fillStyle=b?skins[arguments[2]||0]:'#ffcd24';a.fillRect(0,0,512,256);
 function arc(x,y,w,h,c){a.fillStyle=c;a.beginPath();a.ellipse(x,y,w,h,0,0,2*Math.PI);a.fill()}
 function stroke(c,w,...v){a.strokeStyle=c;a.lineWidth=w;a.lineCap='round';a.beginPath();for(let i=0;i<v.length;i+=2)a.lineTo(v[i],v[i+1]);a.stroke()}
 for(let s of [-1,1]){
  let x=256+s*39;
  if(b){arc(x,104,25,36,'#495c39');arc(x,108,19,29,black);arc(x,106,11,17,'#ff3a21');arc(x-3,101,4,6,'#ffce80');stroke(black,11,x-s*20,80,x+s*17,52)}
  else{a.strokeStyle=black;a.lineWidth=7;a.beginPath();a.roundRect(x-29,82,58,62,13);a.stroke();arc(x,110,9,18,black);arc(x-2,104,3,6,'white');stroke('#59472e',9,x-s*20,62,x+s*12,54)}
 }
 if(!b){stroke(black,7,246,102,266,102);stroke(black,6,188,102,153,95);stroke(black,6,324,102,359,95);stroke(black,5,237,199,257,203,278,193);for(let s of [-1,1]){stroke('#403531',17,256,164,256+s*29,181);stroke('#ebeff3',11,256,164,256+s*29,181)}}
 else{arc(256,189,42,35,black);for(let i=0;i<6;i++){a.fillStyle='#eee4b6';a.fillRect(228+i*10,162,8,11+i%3*4);if(i%2)a.fillRect(228+i*10,200,8,13)}stroke('#465334',5,174,48,197,60,182,78);stroke('#47512f',6,320,146,334,168,327,194);arc(189,171,7,9,'#62733c')}
}
const variants=['Spora','Kristal','Bara'],tones=[0xa5d33b,0x65dafc,0xff7737],inks=['#bdff28','#60ffff','#ffc038'],skins=['#88ae47','#7366be','#b53433'];
function mutant(a,k){
 faceArt(a,true,k);
 a.globalCompositeOperation='source-atop';
 for(let i=0;i<27;i++){
  let x=i%2?167-(i*37)%132:341+(i*31)%138,y=26+(i*57)%201;
  a.fillStyle=inks[k];a.strokeStyle='#342546';a.lineWidth=3;
  a.beginPath();
  if(k===0)a.arc(x,y,6+i%8,0,Math.PI*2);
  if(k===1){a.moveTo(x,y-17);a.lineTo(x+9,y);a.lineTo(x,y+17);a.lineTo(x-9,y)}
  if(k===2){a.moveTo(x-8,y-13);a.lineTo(x+5,y-2);a.lineTo(x+2,y+4);a.lineTo(x+11,y+22);a.lineTo(x-6,y+3)}
  a.closePath();a.fill();a.stroke()
 }
 a.fillStyle=inks[k];for(let x of [217,295]){a.beginPath();a.ellipse(x,106,10,16,0,0,7);a.fill()}
}
function suit(a){
 a.fillStyle='#172835';a.fillRect(0,0,512,256);
 a.fillStyle='#ff7618';a.fillRect(0,42,512,22);
 a.fillStyle='#415564';for(let x of [44,381])a.fillRect(x,0,85,256);
 a.fillStyle='#f6fdff';a.font='bold 48px monospace';a.fillText('R-07',190,142);
 a.fillStyle='#0e191f';for(let i=0;i<4;i++)a.fillRect(33+i*117,177,94,61)
}
function actor(zombie,type=0){
 const hunter=type===3, scout=type===4, isDoc=!zombie&&type===0;
 let b=zombie,root=group(S),hip=group(root),chest=group(hip),head=group(chest,0,.765,0),legs=[],arms=[],c=scout?0xf6ca9f:hunter?0x192739:b?tones[type]:0xffca1c,j=scout?0x673827:hunter?0x183246:b?[0x456649,0x554786,0x9a3626][type]:0xf4f8ff,tr=scout?0x222128:b?0x342b34:0x203651;
 function toy(p,col,x,y,z,g,map){let m=new T.MeshPhongMaterial({color:col,shininess:60,specular:0x515151,map:map||null}),q=new T.Mesh(g,m);q.position.set(x,y,z);p.add(q);return q}
 function brick(p,col,x,y,z,w,h,d,r){return toy(p,col,x,y,z,rounded(w,h,d,r))}
 function tube(p,col,x,y,z,r,h){return toy(p,col,x,y,z,new T.CylinderGeometry(r,r,h,32))}
 contact(root,0,0,1.9,1.22);contact(root,.16,-.27,1.5,2,.7);
 brick(hip,tr,0,.007,0,.756,.145,.411);
 let torso=rounded(.79,.68,.421,.037),posi=torso.attributes.position;
 for(let i=0;i<posi.count;i++)posi.setX(i,posi.getX(i)*(1-(posi.getY(i)+.34)*.29));
 let body=toy(chest,j,0,.421,0,torso);body.material=Array(6).fill(body.material);body.material[4]=new T.MeshPhongMaterial({map:tex(a=>scout||isDoc?printUniform(a,scout):hunter?suit(a):labelTexture(a,b)),shininess:50});
 tube(chest,c,0,.78,0,.206,.11);
 let shape=[[0,.042],[.25,.042],[.31,.067],[.337,.11],[.337,.552],[.325,.585],[.29,.616],[.23,.62],[0,.62]];
 let skull=new T.LatheGeometry(shape.map(([x,y])=>new T.Vector2(x,y)),48);skull.rotateY(Math.PI);
 let uv=skull.attributes.uv;for(let i=0;i<uv.count;i++)uv.setY(i,Math.max(0,Math.min(1,(skull.attributes.position.getY(i)-.106)/.45)));
 toy(head,0xffffff,0,0,0,skull,tex(a=>scout||isDoc?printFace(a,scout):hunter?(a.fillStyle="#142536",a.fillRect(0,0,512,256)):b?mutant(a,type):faceArt(a,b)));
 if(!isDoc&&!scout)tube(head,c,0,.669,0,.165,.11);
 if(!isDoc&&!scout)tube(head,b?0x4d712b:0xc98d09,0,.725,0,.118,.004);
 let hc=scout?0x583b2a:b?0x30232a:0xd2d9dc;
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
  tube(elbow,b?c:j,0,-.117,0,.126,.277);
  tube(elbow,c,0,-.28,0,.084,.112);
  let grip=toy(elbow,c,0,-.405,0,new T.TorusGeometry(.117,.055,12,26,Math.PI*1.51));
  grip.rotation.order='YXZ';grip.rotation.y=Math.PI/2;grip.rotation.z=-Math.PI*.25;
  arms.push({upper,elbow,s});
 }
 brick(head,hc,0,.508,-.235,.558,.271,.245,.08);
 let muzzle;
 if(scout||isDoc){muzzle=dressFigure(T,{head,arms,legs,chest,brick,tube,toy,group},scout)}
 else if(hunter){
 brick(head,0x172839,0,.53,0,.833,.47,.795,.135);
 brick(head,0x0a1119,0,.342,.31,.744,.27,.276,.085);
 brick(head,0x45e3fa,0,.364,.449,.584,.118,.03);
 brick(head,0xf2781f,0,.63,0,.146,.254,.81);
 for(let e of [-1,1]){
  brick(head,0x354b56,e*.389,.33,0,.162,.341,.292);
  brick(arms[e>0?1:0].upper,0xff6e12,0,-.108,0,.282,.13,.296);
 }
 brick(chest,0x152334,0,.376,-.275,.673,.632,.267);
 for(let k=0;k<3;k++)brick(chest,0xf0741d,0,.21+k*.147,-.419,.382,.067,.028);
 let gun=group(chest,.271,.492,.731);
 brick(gun,0x121e28,0,0,0,.32,.315,1.074);
 brick(gun,0xff721d,0,.034,.092,.338,.135,.605);
 brick(gun,0x335066,0,.211,-.1,.152,.122,.332);
 brick(gun,0x243847,0,-.196,.195,.163,.255,.222);
 brick(gun,0x50e6ff,0,0,.586,.22,.198,.127);
 muzzle=group(gun,0,0,.68)
 }else for(let k=-1;k<3;k++)brick(head,hc,k*.119,.62,.19,.128,.091,.25,.042).rotation.z=.38;
 if(b){
  for(let r=0;r<7;r++){
   let angle=.64+r*.8;
   let q=toy(head,tones[type],Math.sin(angle)*.342,.3+.115*Math.sin(r*3),Math.cos(angle)*.342,type===0?new T.SphereGeometry(.077,8,6):new T.OctahedronGeometry(.11));
   q.scale.y=type===2?1.6:1
  }
  for(let r=0;r<4;r++)brick(chest,tones[type],-.2+r*.13,.44-.059*r,.222,.084,.052,.024)
 }
 batchFixedParts(root,T);
 return {root,hip,chest,head,legs,arms,zombie,muzzle}
}
const staff=[actor(false),actor(true)];
function walk(o,time){
 const {root,hip,chest,head,legs,arms,zombie:b}=o;
 let v=b?.83:1.14,r=.416,L=2.36,total=2*L+2*Math.PI*r,u=(time*v+(b?total-2.02:.17))%total,ang=0,x=0,z=0;
 if(u<L)z=u;
 else if((u-=L)<Math.PI*r){ang=u/r;x=r*(1-Math.cos(ang));z=L+r*Math.sin(ang)}
 else if((u-=Math.PI*r)<L){ang=Math.PI;x=2*r;z=L-u}
 else {ang=Math.PI+(u-L)/r;x=r*(1-Math.cos(ang));z=r*Math.sin(ang)}
 let dir=b?-1:1,phase=time*v*Math.PI/(b?.45:.57),swing=Math.sin(phase);
 root.position.set(dir*(-1.57+x),.01,2.67+z);root.rotation.y=ang*dir;
 hip.position.y=.906+.025*Math.cos(phase*2);
 chest.rotation.x=b?.25+.065*swing:.055;chest.rotation.y=-.11*swing;chest.rotation.z=b?.08+.09*swing:.025*swing;
 head.rotation.x=b?-.145+.088*swing:-.06;head.rotation.y=.23*Math.sin(time*1.4);
 for(let {thigh,shin,foot,s} of legs){
  let lift=Math.max(0,-s*Math.cos(phase)),bend=.22+lift*(b?.56:.75);
  thigh.rotation.x=-s*swing*(b?(s>0?.27:.32):.36);
  shin.rotation.x=0;foot.rotation.x=0;
 }
 for(let {upper,elbow,s} of arms){
 upper.rotation.x=b?-(s<0?1.56:1.07)+s*.159*swing:s*.38*swing;
 elbow.rotation.x=-.48
 }
}
lamp(0,2.8,7.5,0xd4ebff,9,8);let watch=-1;
for(let [x,z] of [[-4.55,-3],[4.55,-3],[-4.55,3],[4.55,3],[0,0]])contact(S,x,z,7.6,6.4);
for(let s of [-1,1]){
 for(let j=-5;j<6;j++){
  for(let k=0;k<3;k++)obj(s*(7.14+k*.135),.038,j*1.32,.068,.02,.84,k===0?red:steel,k===0)
  obj(s*2.18,.025,j*1.24,.082,.025,.44,j%2?0xdeb261:ink,false,box,-s*.42)
 }
 for(let j=0;j<12;j++)obj(s*(2.54+j*.341),.024,4.97,.175,.023,.315,j%2?0xe7aa43:ink,false,box,.42);
 for(let z of [-4.69,4.78]){
  obj(s*4.55,.046,z,3.54,.043,.047,ice,true);halo(s*4.55,.078,z,0x52beff,5,.76,true);
 }
 for(let n=0;n<10;n++)obj(s*1.3,.034,-4.69+n*.27,.064,.08,.17,red,true);
 for(let x of [2.32,6.76]){
  disk(s*x,.48,-4.82,.21,.96,ink);disk(s*x,.88,-4.82,.223,.14,red,true);halo(s*x,.92,-4.82,red,1.4,1.4)
 }
 lamp(s*2,3.3,4,s>0?0xff4224:0x69ccff,13,5);
}
for(let i=0;i<56;i++){let a=i*Math.PI/28;obj(1.376*Math.sin(a),.421,1.376*Math.cos(a),.054,.024,.1,i%7?steel:ice,true,box,a)}
for(let j=0;j<2;j++){
let q=mesh(new T.PlaneGeometry(3.4,1.7),new T.MeshBasicMaterial({transparent:true,opacity:.64,depthWrite:false,map:tex(a=>{a.fillStyle='#96adbb';a.font='bold 66px monospace';a.fillText(j?'SECTOR  B':'SECTOR  A',52,124);a.fillRect(52,152,366,7)})}),j?4.55:-4.55,.03,6.01);q.rotation.x=-Math.PI/2}
let dust=new T.BufferGeometry(),pos=[];for(let i=0;i<460;i++)pos.push(Math.random()*16-8,Math.random()*5,Math.random()*13-6);
dust.setAttribute('position',new T.Float32BufferAttribute(pos,3));const motes=new T.Points(dust,new T.PointsMaterial({color:0xc3e9ff,size:.018,opacity:.44,transparent:true,depthWrite:false}));S.add(motes);
const peg=new T.CylinderGeometry(.5,.5,1,16);
function stud(x,y,z,c,d=.22){obj(x,y+.046,z,d,.092,d,c,false,peg)}
for(let s of [-1,1]){
 for(let i=0;i<19;i++)for(let k=0;k<5;k++){
  let x=s*(.1875+k*.375),z=2.14+i*.375;
  stud(x,.001,z,0x344654,.193)
 }
 if(s>0)for(let i=-19;i<20;i++)for(let k=-2;k<=2;k++)stud(i*.375,.001,k*.375,0x344654,.19);
 for(let i=-5;i<=5;i++){
  for(let j=0;j<3;j++){
   let z=i*1.65+j*.44;
   obj(s*8.23,.56,z,.81,1.12,.427,j===0?0xa41522:0x2d414e);
   for(let k of [-1,1])stud(s*8.23+k*.194,1.12,z,j===0?0xc91a22:steel)
  }
 }
 for(let z of [-3,3]){
  for(let k of [-1,1])for(let i=-3;i<=3;i++)stud(s*4.55+k*1.83,.387,z+i*.37,0x8998a2);
  for(let i=-5;i<=5;i++){
   let col=i%3===0?0xca1826:0x34414c;
   obj(s*4.55+i*.393,.435,z+1.415,.386,.19,.376,col);
   stud(s*4.55+i*.393,.532,z+1.415,col);
  }
 }
 for(let i=-5;i<=5;i++){
  let x=s*(2.15+(i+5)*.514);
  obj(x,3.53,-6.22,.505,.27,.56,i%4?0x435262:0xd61923);stud(x,3.665,-6.22,0x667b88,.27)
 }
}
for(let k=0;k<8;k++)for(let l=0;l<4;l++){
 stud(3.05+k*.425,2.232,2.39+l*.4,0x81939c);
 if(k<7)stud(-5.75+k*.4,2.759,-3.6+l*.4,0xa6b4c2);
}
for(let k=0;k<8;k++)stud(Math.cos(k*Math.PI/4)*.51,4.02,Math.sin(k*Math.PI/4)*.51,0x9e1420);

// Detail alat mengikuti fungsi setiap meja, tanpa menampilkan hasil sintetis.
for (let side of [-1,1]){
 const x=-4.55+side*1.207;
 for(let y of [.62,.8,.98])obj(x,y,-2.08,.332,.037,.042,ink);
 for(let y of [1.32,2.49])obj(x,y,-2.25,.13,.097,.036,ice,true);
 for(let k=0;k<6;k++)obj(x,1.51+.136*k,-2.24,.134,.063,.045,0x25333a);
 obj(x,2.652,-2.183,.252,.126,.044,ink);
 for(let k=-1;k<2;k++)obj(x+.064*k,2.655,-2.155,.029,.089,.018,0xffca5b,false,box,0,0,-.39)
}
// Lampu baca dan rak tabung di samping pemindai.
const lampBase=-6.34;
disk(lampBase,.56,-3.04,.432,.27,steel);
for(const y of [.78,2.17,2.89])disk(lampBase,y,-3.04,.212,.16,light);
obj(lampBase,1.73,-3.04,.112,2.32,.12,ink);
obj(lampBase+.31,3,-3.04,.797,.112,.146,steel,false,box,0,0,.31);
for(let i=0;i<3;i++)disk(-5.68,3.02-i*.089,-3.04,.34+.16*i,.096,i===2?ice:ink,i===2);
halo(-5.68,2.81,-3.03,ice,1.15,.58);
for(let [x,z] of [[-2.86,-3.27],[-5.68,3.55]]){
 const h=z>0?1.31:.51;
 obj(x,h,z,.39,.14,.78,0x292f33);
 for(let i=-1;i<=1;i++){
  const v=z+i*.238;
  disk(x,h+.29,v,.154,.506,0xc26b19);
  disk(x,h+.495,v,.158,.097,0x526470);
  disk(x,h+.568,v,.18,.084,ink);
  disk(x,h+.22,v,.16,.094,0xf3f4e6);
 }
}
for (let side of [-1,1]){
 for(let k=0;k<6;k++){
  obj(4.55+.84*side,1.12+.27*k,-2.106,.145,.043,.012,side>0?0xffaa2a:0x7dffdc,true)
 }
 for(let k=0;k<4;k++)obj(4.55+side*1.13,.61+.45*k,3.96,.241,.072,.021,0xecc994)
}
for(let k=-4;k<=4;k++)for(let j=0;j<3;j++)obj(-4.55+k*.145,1.341,3.35+j*.132,.128,.072,.103,(k+j)%4?0x263445:0x576571);
for(let j=0;j<3;j++){
 obj(5.59,2.345+j*.128,3,.957,.12,.576,[0xae361d,0x6e4020,ink][j],false,box,(1-j)*.14);
 obj(5.59,2.345+j*.128,3.018,.89,.066,.582,0xebdbc8,false,box,(1-j)*.14)
}
// Satu geometri per bentuk dan jenis material. Setiap balok memiliki warna sendiri.
for(const {g,lit,transforms,colors} of Object.values(batch)){
 const m=lit?new T.MeshBasicMaterial():new T.MeshPhongMaterial({shininess:48,specular:0x545464});
 const instanced=new T.InstancedMesh(g,m,transforms.length);
 transforms.forEach((v,i)=>{instanced.setMatrixAt(i,v);instanced.setColorAt(i,colors[i])});
 instanced.matrixAutoUpdate=false;S.add(instanced)
}
batchFixedParts(dna,T);
const wanderer=actor(true,0);const zone=group(S),sentinel=actor(false,3),scout=actor(false,4),foes=[staff[1],actor(true,1),actor(true,2)];
let guard=scout,inPortrait=false;
sentinel.root.visible=false;
for(let unit of [sentinel,scout,...foes])zone.add(unit.root);
function alternateGuard(){
 const old=guard;old.root.visible=false;
 guard=old===scout?sentinel:scout;
 guard.root.position.copy(old.root.position);guard.root.visible=true;
 invalidate()
}
let fixedArena=group(zone), props=fixedArena;
function unitBox(x,y,z,w,h,d,c,lit=false){
 let q=new T.Mesh(box,lit?new T.MeshBasicMaterial({color:c}):new T.MeshPhongMaterial({color:c,shininess:36}));q.position.set(x,y,z);q.scale.set(w,h,d);props.add(q);return q
}
unitBox(0,-.11,10.7,18,.22,9.3,0x18242b);
for(let k=0;k<3;k++){
 let z=8.25+k*2.2;
 unitBox(0,.016,z,13,.028,2.13,0x344651);
 for(let s of [-1,1])unitBox(0,.034,z+s*.96,12,.011,.035,0x99acac);
 for(let n=0;n<12;n++)unitBox(-5.7+n,.034,z,.42,.012,.046,0x57656b);
 unitBox(6.03,.4,z,.55,.84,2.08,ink);unitBox(5.72,.79,z,.08,.085,1.91,tones[k],true)
}
for(let s of [-1,1]){
 for(let k=0;k<7;k++){unitBox(s*(.43+k*.86),.083,14.04,.74,.074,.25,k%2?ink:0xffb42b);unitBox(s*(.43+k*.86),1.2,6.52,.836,2.48,.36,0x233242)}
 unitBox(s*3,2.35,6.78,5.89,.068,.05,red,true);unitBox(s*3,.28,6.73,5.89,.09,.05,ice,true);
 for(let i=0;i<5;i++)unitBox(s*(1.35+i*1.02),1.34,6.76,.12,2.03,.19,ink)
 for(let i=0;i<3;i++){unitBox(s*6.34,1.52,7.27+i*3,.35,3,.38,ink);unitBox(s*6.33,1.66,7.51+i*3,.13,2.13,.04,red,true)}
}
let sign=new T.Mesh(new T.PlaneGeometry(3.3,1.55),new T.MeshBasicMaterial({map:tex(a=>{a.fillStyle='#121c25';a.fillRect(0,0,512,256);a.fillStyle='#ff9242';a.font='bold 44px monospace';a.fillText('KARANTINA',132,82);a.fillStyle='white';a.font='bold 92px monospace';a.fillText('B - 07',88,191)})}));zone.add(sign);sign.position.set(0,1.42,6.86);
for(let [x,z,col] of [[-4.9,11,0xff9458],[1,10,0x9edcff],[0,7,red],[0,14,0xb5dbff]]){let q=lamp(x,3.5,z,col,21,7);zone.add(q)}
// Dinding sisi B-07 terlihat dari kamera potret. Semua panel masuk ke batch statis.
for(let k=0;k<7;k++){
 const z=6.92+k*1.28;
 unitBox(-6.83,1.92,z,.38,3.91,1.265,0x202c36);
 unitBox(-6.58,1.96,z,.167,3.18,1.088,0x10181f);
 for(let j=0;j<12;j++)unitBox(-6.462,.57+j*.254,z,.089,.074,.995,0x313d44);
 unitBox(-6.38,3.55,z,.215,.197,1.18,ink);
 unitBox(-6.253,3.54,z,.034,.076,.993,k%3?ice:red,true);
 for(let y of [.31,3.22]){
  unitBox(-6.39,y,z,.255,.214,1.18,0x39444c);
  for(let n=-2;n<=2;n++)unitBox(-6.258,y,z+n*.206,.026,.157,.088,k%2?ink:0xffad39).rotation.x=-.51
 }
}
for(let i=0;i<4;i++){
 const z=7.26+i*1.98;
 unitBox(-6.24,1.73,z,.34,3.47,.237,ink);
 for(const s of [-1,1])unitBox(-6.02,1.67,z+s*.105,.122,2.84,.115,0x704839);
 for(const y of [.57,1.6,2.71])unitBox(-5.99,y,z,.222,.09,.466,steel);
 unitBox(-5.9,2.26,z,.21,.454,.403,0x14191f);
 unitBox(-5.76,2.26,z,.096,.28,.282,red,true);
 let light=new T.Sprite(new T.SpriteMaterial({map:glow,color:0xff2315,transparent:true,opacity:.68,blending:T.AdditiveBlending,depthWrite:false}));
 light.position.set(-5.66,2.26,z);light.scale.set(1.95,1.95,1);zone.add(light);
}
for(let k=0;k<6;k++){
 const z=7.46+k*1.22;
 const h=k%3===2?.92:.59;
 unitBox(-5.72,h/2,z,.9,h,1.09,0x33404a);
 unitBox(-5.72,h,z,.93,.119,1.14,0x1e272e);
 for(let s of [-1,1]){
  unitBox(-5.251,h*.6,z+s*.328,.035,h*.62,.127,0xac8758);
  for(let j=-1;j<=1;j++){
   const stud=unitBox(-5.72+j*.251,h+.082,z+s*.25,.164,.064,.164,steel);
   stud.geometry=peg
  }
 }
}
batchFixedParts(fixedArena,T);props=zone;
const debris=foes.map((o,i)=>Array.from({length:13},(_,k)=>{
 let d=k===0?.42:.16+(k%3)*.046;
 let q=unitBox(0,0,0,d,d*.72,d*.85,[tones[i],ink,steel,tones[i]][k%4]);q.visible=false;
 let stud=new T.Mesh(peg,q.material);stud.position.y=.6;stud.scale.set(.54,.22,.54);q.add(stud);
 return q
}));
let ray=unitBox(0,0,0,.047,.047,1,0x74ffff,true),bolt=unitBox(0,0,0,.17,.17,.34,0xfff4ca,true);
let flash=lamp(0,0,0,0xffbb57,0,3);zone.add(flash);
const barrels=new T.Vector3(),dest=new T.Vector3(),impacts=[null,null,null];
let hunt=0,hits=0,victim=0,mode='patrol',elapsed=0,tracked=0,aimYaw=1.57,shotTime=1,arenaTime=0;
function setText(id,value){
 const el=$(id);if(el.textContent!==value)el.textContent=value
}
function arena(dt){
 zone.position.y=.13;zone.visible=watch===1||watch===2;
 wanderer.root.visible=!zone.visible;
 if(!zone.visible){
  walk(wanderer,t);
  let zp=wanderer.root.position;zp.z+=1.52;
  zp.x+=T.MathUtils.clamp((doc.root.position.x+.5)*1.5,0,1)*(.12-zp.x*.85);
  return
 }
 arenaTime+=dt;elapsed+=dt;shotTime+=dt;
 guard.root.visible=watch!==1||foes[tracked].root.position.x>2.4;let g=guard.root.position;
 if(!hunt){hunt=1;g.set(-3.76,.01,10.44)}
 let choice=Infinity,nearest=-1;
 for(let i=0;i<3;i++){
  let f=foes[i],state=f.state??={x:[1.9,3.55,.86][i],wait:0},z=8.25+i*2.2;
  if(state.wait>0){state.wait=Math.max(0,state.wait-dt);if(!state.wait)state.x=5.05}
  const up=!state.wait;f.root.visible=up&&!inPortrait;
  if(up){
   let v=[.67,.84,.57][i];state.x=Math.max(-1.52,state.x-dt*v);
   walk(f,arenaTime*v*1.36+i);
   f.root.position.set(state.x,.046,z+Math.sin(arenaTime*2+i)*.072);f.root.rotation.y=-1.21+.12*Math.sin(arenaTime*2.3+i);
   if(state.x<choice){choice=state.x;nearest=i}
  }
  for(let j=0;j<13;j++){
   let q=debris[i][j],age=3.55-state.wait;q.visible=!inPortrait&&!up&&age<2.4;
   if(q.visible){
    let r=Math.min(1,age*1.6),a=j*2.4;
    q.position.copy(impacts[i]);q.position.x+=r*(.37+Math.sin(a)*.82);q.position.z+=r*Math.cos(a)*.85;
    q.position.y=.18+Math.max(0,1.01+(1.55+j%4*.75)*age-7*age*age)+.15*Math.abs(Math.sin(age*14))*Math.max(0,1-age);
    q.rotation.set(r*Math.PI*(j%3),a+r,r*Math.PI*(j%4)*.5);q.scale.y=(j===0?.42:.16+(j%3)*.046)*.72*Math.min(1,(2.4-age)*3)
   }
  }
 }
 if(mode==='patrol'&&nearest!==-1)victim=nearest;if(mode==='patrol'&&nearest!==-1&&elapsed>.86){mode='aim';victim=nearest;elapsed=0}
 let target=foes[victim].root.position;
 let dz=(mode==='patrol'?10.45+2.15*Math.sin(arenaTime*1.74):target.z)-g.z;
 let speed=T.MathUtils.clamp(dz*3,-2.1,2.1);
 g.z+=speed*dt;g.x=-3.9+.38*Math.sin(arenaTime*1.37);
 const desired=Math.atan2(target.x-g.x,target.z-g.z);
 aimYaw+=(desired-aimYaw)*(1-Math.exp(-8*dt));guard.root.rotation.y=aimYaw-.067;
 const stride=Math.sin(arenaTime*10)*Math.min(1,Math.abs(speed)/1.35);
 for(let leg of guard.legs)leg.thigh.rotation.x=leg.s*stride*.38;
 guard.hip.position.y=.917+.025*stride*stride;
 guard.chest.rotation.x=.055-(shotTime<.19?.11*(1-shotTime/.19):0);
 guard.head.rotation.y=mode==='patrol'?.24*Math.sin(arenaTime*3):0;
 guard.arms[0].upper.rotation.x=-1.2;guard.arms[1].upper.rotation.x=-1.45;
 guard.arms[1].elbow.rotation.x=-.17;
 if(mode==='aim'&&elapsed>.94){
  mode='fire';elapsed=0;shotTime=0;
  guard.muzzle.getWorldPosition(barrels);barrels.y-=.13;dest.copy(target);dest.y=1.29
 }
 if(mode==='fire'&&elapsed>.23){
  hits++;impacts[victim]=target.clone();foes[victim].state.wait=3.55;foes[victim].root.visible=false;
  mode='patrol';elapsed=0
 }
 ray.visible=bolt.visible=shotTime<.235;
 if(ray.visible){
  let progress=shotTime/.235,dist=dest.distanceTo(barrels);
  bolt.position.lerpVectors(barrels,dest,progress);bolt.lookAt(dest);
  ray.position.lerpVectors(barrels,dest,progress*.5);ray.scale.z=dist*progress;ray.lookAt(dest)
 }
 flash.position.copy(barrels);flash.intensity=shotTime<.19?4:0;
 setText('count',String(hits).padStart(2,'0'));
 setText('unit',watch===2?(guard===scout?'PEMBURU':'PENJAGA R-07'):'ZOMBI • '+variants[tracked].toUpperCase());
 setText('state',watch===2?({aim:'Membidik',fire:'Menembak',patrol:'Patroli'})[mode]+' / '+variants[victim]:foes[tracked].state.wait?'Muncul kembali…':'Varian fiktif');
}

let active=-1,t=0,stop=false,px=0,py=0,compact=false,reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
stop=reduce;
const surface=studioPipeline(T,R,C,S);
let warming=false,dirty=true,disposed=false,raf=0,last=0,panelWidth=0;
function schedule(){
 if(!warming&&!disposed&&!raf&&!document.hidden&&!lab.frozen()&&(dirty||!stop))raf=requestAnimationFrame(frame)
}
function invalidate(){dirty=true;schedule()}
function visibility(){
 if(document.hidden||lab.frozen()){
   cancelAnimationFrame(raf);raf=0;last=0;surface.reset()
 }else invalidate()
}
const labels=buttons.concat($('terminal')),pan=$('panel');
const halfWidths=[0,0,0,0];
const observe=new ResizeObserver(entries=>{
 for(const e of entries){
   const w=e.borderBoxSize?.[0]?.inlineSize || e.target.offsetWidth;
   if(!w)continue;
   if(e.target===pan)panelWidth=w;
   else halfWidths[buttons.indexOf(e.target)]=w/2
 }
 invalidate()
});
[...buttons,pan].forEach(el=>observe.observe(el));
function resize(){compact=innerWidth<720;surface.resize();invalidate()}
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',visibility);
resize();
const doc=staff[0],dock=new T.Vector3(-3.44,.01,-.78);
let route=null,travel=0,patrol=0,workTime=0,focus=0;
const consoleBase=mesh(rounded(.86,.23,.54),new T.MeshPhongMaterial({color:0x243443}),-3.84,1.08,-1.61);
mesh(rounded(.22,.94,.23),new T.MeshPhongMaterial({color:steel}),-3.84,.62,-1.61);
const keyLight=mesh(cyl,new T.MeshBasicMaterial({color:0xff4730}),-3.85,1.24,-1.51);
keyLight.scale.set(.2,.086,.2);
const testLight=lamp(-4.5,1.96,-1.94,0x95f4ff,1,3);
const targetScreen=mesh(new T.PlaneGeometry(2.14,1.08),new T.MeshBasicMaterial({color:0xffffff}),-4.55,1.937,-2.42);
mesh(rounded(2.25,1.16,.09),new T.MeshPhongMaterial({color:ink}),-4.55,1.935,-2.48);
const grid=tex(a=>{
 a.fillStyle='#071922';a.fillRect(0,0,512,256);a.fillStyle='#153b49';
 for(let j=0;j<512;j+=32){a.fillRect(j,0,1,256);a.fillRect(0,j,512,1)}
 a.strokeStyle='#66c6ca';a.lineWidth=4;
 for(let i=0;i<3;i++){a.beginPath();a.arc(256,110,29+i*24,0,Math.PI*2);a.stroke()}
 a.fillStyle='#b4fcff';a.font='24px monospace';a.fillText('PEMINDAI  /   01',148,232)
});
targetScreen.material.map=grid;
const beam=mesh(box,new T.MeshBasicMaterial({color:0xff3930}),-4.55,2,-2.387);beam.scale.set(2.16,.025,.02);
const stripe=halo(-4.55,2,-2.37,red,3.1,.17);
const pads=[[-3.44,-.78],[3.44,-.78],[-3.44,5.42],[3.44,5.42]],devices=[];
let homePos,goalIndex=-2,step=0;
for(let i=1;i<4;i++){
 const [x,z]=pads[i],side=Math.sign(x),cx=x+.4*side,tx=side*4.63,tz=z-1.22;
 mesh(rounded(.88,.23,.54),new T.MeshPhongMaterial({color:ink}),cx,1.08,z-.83);
 mesh(rounded(.22,.94,.23),new T.MeshPhongMaterial({color:steel}),cx,.62,z-.83);
 const key=mesh(cyl,new T.MeshBasicMaterial({color:0xffb436}),cx,1.24,z-.73);key.scale.set(.21,.086,.21);
 const texture=tex(()=>{}),ctx=texture.image.getContext('2d');
 mesh(rounded(2.5,1.31,.117),new T.MeshPhongMaterial({color:ink}),tx,2.04,tz-.07);
 mesh(new T.PlaneGeometry(2.37,1.18),new T.MeshBasicMaterial({map:texture}),tx,2.04,tz);
 const light=lamp(tx,2.13,tz+.35,[0,0x42ebfa,0xff832b,0x8cffbf][i],0,3);
 const line=mesh(box,new T.MeshBasicMaterial({color:[0,0x65ffff,0xff5126,0x76ffc3][i]}),tx,2,tz+.02);line.scale.set(2.37,.022,.018);
 devices[i]={key,light,line,ctx,texture};
}
let paper=mesh(new T.PlaneGeometry(1.14,1.05),new T.MeshBasicMaterial({map:tex(a=>{
 a.fillStyle='#f0f7ff';a.fillRect(0,0,512,256);a.fillStyle='#142334';a.font='bold 35px monospace';a.fillText('LAB 06',25,46);
 for(let i=0;i<6;i++)a.fillRect(24,74+i*25,430-i%3*80,7);a.fillStyle='#099974';a.fillRect(334,178,134,52);a.fillStyle='white';a.fillText('RISET',357,217)
})}),4.64,1.36,4.35);
mesh(rounded(1.36,.12,.27),new T.MeshPhongMaterial({color:ink}),4.64,1.4,4.29);

let printedAt=-100, texGen=0;
function printReady(){printedAt=t;invalidate()}
function updateScreens(){
 const gen=++texGen;
 const item=lab.current();
 const map=lab.mapFor();
 const status=lab.status;
 const busy=lab.pending;
 for(let i=1;i<4;i++){
   const {ctx:a,texture}=devices[i];
   a.fillStyle='#071a25';a.fillRect(0,0,512,256);
   a.fillStyle='#b3f5ff';a.font='bold 35px monospace';
   a.fillText(['','MODEL  /  02','XAI  /  03','LAPORAN  /  04'][i],24,50);
   a.fillRect(24,69,465,3);a.font='bold 29px monospace';
   if(i===1){
     ['CN','RN'].forEach((arch,k)=>{
       const r=item?.results?.[arch], y=124+k*81;
       a.fillStyle='#e2f2f5';a.fillText(arch+'-O2',24,y);
       a.fillStyle='#7bf5e7';a.fillText(busy==='analyze'?'Mengolah':r?.scores?.length?lab.pct(r.scores[0].probability):status(r?.status||item?.status),175,y,315);
     })
   }else if(i===2){
     a.fillText(lab.method,24,118);
     a.fillText(busy==='xai'?'Menghitung':map?'Peta tersedia':'Belum dihitung',24,183,455);
   }else{
     a.fillText(busy==='export'?'Menyiapkan':lab.fileReady?'Berkas siap':item?'Sesi aktif':'Arsip riset',24,132);
     a.fillText('PDF   /   CSV',24,205)
   }
   texture.needsUpdate=true;
 }
 for(const method of ['SHAP','Grad-CAM++','LIME']){
   const tex=screens[method], a=tex.image.getContext('2d'), m=lab.mapFor(method);
   a.fillStyle='#07141c';a.fillRect(0,0,512,256);a.fillStyle='#b3f5ff';a.font='bold 41px monospace';a.fillText(method,24,54);
   a.font='30px monospace';a.fillText(m?'Tersedia':'Belum dihitung',24,150);tex.needsUpdate=true;
   if(m?.map){
     const im=new Image();
     im.onload=()=>{if(gen===texGen&&!disposed){a.drawImage(im,291,43,195,195);tex.needsUpdate=true;invalidate()}};
     im.src=m.map
   }
 }
 invalidate()
}
function deviceState(i,tap){
 const dev=devices[i],{key,light,line}=dev;
 const run=['','analyze','xai','export'][i]===lab.pending;
 key.position.y=1.24-.063*tap;key.material.color.set(run?red:0xf9ae32);
 light.intensity=run?2.6:.25;line.visible=run;line.position.y=2.04+.55*Math.cos(4*t);
 if(i===3){paper.visible=lab.fileReady;let h=stop?1:Math.min(1,Math.max(.001,(t-printedAt)*1.6));paper.scale.y=h;paper.position.y=1.38-.525*h}
}
const tangent=new T.Vector3(),travelPos=new T.Vector3();
const point=(x,z)=>new T.Vector3(x,.01,z);
function navigate(i){
 if(goalIndex===i&&route)return;
 if(!route)homePos=doc.root.position.clone();
 const start=doc.root.position.clone(),dest=i<0?homePos:point(...pads[i]);
 const via=[start],s=start.x>0?1:-1,d=dest.x>0?1:-1;
 function out(p,sign){
 const list=[];
 if(p.z<1.95){if(Math.abs(p.x)>2.55)list.push(point(sign*3.25,.21));list.push(point(sign*2.32,.76),point(sign*1.59,2.48))}
 else if(p.z>2.8){if(Math.abs(p.x)>2.2)list.push(point(sign*3.27,5.77),point(sign*1.63,5.46));list.push(point(sign*1.56,2.48))}
 return list
 }
 if(start.distanceTo(dest)>.1){
 if(s===d&&start.z>2.8&&dest.z>2.8){if(Math.max(Math.abs(start.x),Math.abs(dest.x))>2.2)via.push(point(s*1.6,5.57))}
 else if(!(s===d&&start.z<1&&dest.z<1)){
 via.push(...out(start,s));
 if(s!==d)via.push(point(0,2.55));
 via.push(...out(dest,d).reverse())
 }}
 via.push(dest);
 let nodes=via.filter((v,k)=>k===0||k===via.length-1||v.distanceTo(via[k-1])>.17&&v.distanceTo(dest)>.15);
 if(nodes.length===2&&start.distanceTo(dest)<.001)nodes[0].z+=.002;
 route=new T.CatmullRomCurve3(nodes);route.arcLengthDivisions=320;travel=0;workTime=0;goalIndex=i
}
function work(dt){
 const o=doc,visiting=active>=0;
 if(!route){patrol+=dt;walk(o,patrol)}
 else{
 const len=route.getLength();
 const pace=Math.min(3.42,1.96+len*.13)*Math.min(1,.29+travel*2,.24+(len-travel)*2);
 const inc=Math.min(len-travel,pace*dt);
 travel+=inc;step+=inc;
 if(stop)travel=len;
 const along=travel/len,v=route.getTangentAt(along,tangent),pos=route.getPointAt(along,travelPos);
 let angle=Math.atan2(v.x,v.z),prior=o.root.rotation.y;
 const face=visiting?Math.PI:0;
 angle+=Math.atan2(Math.sin(face-angle),Math.cos(face-angle))*T.MathUtils.smoothstep(along,.86,1);
 o.root.position.copy(pos);o.root.rotation.y=stop?angle:prior+Math.atan2(Math.sin(angle-prior),Math.cos(angle-prior))*(1-Math.exp(-dt*12));
 let stride=Math.sin(step*5.1)*Math.min(1,(len-travel)*4);
 o.hip.position.y=.905+.023*stride*stride;
 for(let leg of o.legs)leg.thigh.rotation.x=-leg.s*stride*.42;
 for(let arm of o.arms)arm.upper.rotation.x=arm.s*stride*.44;
 o.head.rotation.set(0,0,0);o.chest.rotation.set(.05,0,0);
 if(!visiting&&travel>=len){route=null;goalIndex=-2;walk(o,patrol)}
 }
 const at=visiting&&route&&travel>=route.getLength();
 let tap=0;
 if(at){
  workTime+=dt;let u=workTime,blend=T.MathUtils.smoothstep(u,0,.45),side=active%2?-1:1;
let now=u;
  tap=Math.exp(-((now-.55)**2)/.05);
  if(active===1||active===2)tap+=.77*Math.exp(-((now-2.15)**2)/.065);
  o.head.rotation.y=side*blend*(.52+.16*Math.sin(u*2.7));
  o.head.rotation.x=blend*(.1+.17*Math.sin(u*2)+.22*tap+(active===3&&now>2.5?.24:0));
  o.chest.rotation.x=.06+.065*blend+.09*tap;
  o.chest.rotation.y=side*.11*blend;
  o.arms[side>0?0:1].upper.rotation.x=blend*(-.58-.13*Math.sin(2*u));
  o.arms[side>0?1:0].upper.rotation.x=blend*(-1.19+.36*tap+.08*Math.sin(3*u))
 }

 const upload=lab.pending==='analyze',wave=Math.cos(2*Math.PI*t/1.73);
 scan.visible=flare.visible=beam.visible=stripe.visible=upload;
 scan.position.z=flare.position.z=-3+.61*wave;beam.position.y=stripe.position.y=1.94+.51*wave;
 testLight.intensity=upload?3.4+.6*wave:.65;keyLight.position.y=1.24-(active===0?.065*tap:0);keyLight.material.color.set(upload?red:at&&active===0?0x53ffb2:0xffb436);

 for(let i=1;i<4;i++)deviceState(i,active===i?tap:0);
}
function select(i,viewer=-1){
 deck.view('');inPortrait=false;watch=viewer;active=i;
 if(i>=0||route)navigate(i);
 invalidate()
}
function changeVariant(){tracked=(tracked+1)%3;invalidate()}
function pointer(e){px=e.clientX/innerWidth-.5;py=e.clientY/innerHeight-.5}
window.addEventListener('pointermove',pointer);
const aim=new T.Vector3(),V=T.Vector3;
const facility=buildFacility({T,S,group,actor,tex,rounded,lamp,contact,glow,box,peg,lab});
const deck=flightDeck(T,R,C,facility,invalidate);
S.add(deck.outline);deck.outline.visible=false;
surface.collect();surface.resize();
const motionMatrix=new T.Matrix4(),motionQuaternion=new T.Quaternion();
const cfg=visualOptions.settings;
let viewTime=0,frames=0,stamp=0,tickStart=0,frameDue=0;
function refresh(){surface.resize();surface.reset();frameDue=0;invalidate()}

const projection=new V(),subject=new V(),offset=new V(),goal=new V(),eye=new V();
const markers=pts.map(([x,z])=>new V(x,.2,z+1.7)).concat(new V(0,2.48,-5.36));
function positionLabels(){
 for(let i=0;i<labels.length;i++){
   const q=projection.copy(markers[i]).project(C);
   const x=Math.max(-1,Math.min(1,q.x)),y=Math.max(-1,Math.min(1,q.y));
   const pad=i===4?61:halfWidths[i]+6;
   const left=Math.max(pad,Math.min(innerWidth-pad,(x+1)*innerWidth*.5));
   const top=Math.max(93,Math.min(innerHeight-74,(1-y)*innerHeight*.5));
   labels[i].style.transform='translate3d('+left.toFixed(2)+'px,'+top.toFixed(2)+'px,0) translate(-50%,-50%)'
 }
}
function draw(dt,init=false){if(!stop)t+=dt;arena(stop?0:inPortrait?dt*.44:dt);work(stop?0:dt);motes.position.y=Math.sin(t*.43)*.27;motes.position.x=.2*Math.cos(t*.34);dna.rotation.y=t*.88;beacon.intensity=15+10*Math.sin(t*2);
let f=active<0,k=stop||init?1:1-Math.exp(-dt*5),[x,z]=f?[0,0]:pts[active],d=Math.max(1,(compact?1.05:1.49)/C.aspect),a=f?subject.set(0,.4,0):subject.set(x+(compact?0:1.7),compact?-1.6:1.25,z),p=f?eye.set(Math.sin(t*.33)*1.1+(stop?0:px*1.6),(compact?14.7:12.9)*d+(stop?0:py*.8),(compact?11.3:13.5)*d):eye.set(x+(x>0?-1:1),compact?7:4.9,z+(compact?9:5.8));
focus+=((active>=0?1:0)-focus)*k;
if(focus>.001){C.setViewOffset(innerWidth,innerHeight,compact?0:panelWidth*focus/2,compact?innerHeight*.255*focus:0,innerWidth,innerHeight)}else if(C.view?.enabled)C.clearViewOffset();
if(active>=0){
 const sign=active%2?1:-1, end=active>=2?6.2:0;
 let pos=doc.root.position,mix=T.MathUtils.smoothstep(travel/route.getLength(),.63,1);
 let scale=compact?Math.max(1,.88/C.aspect):Math.max(1,1.32/C.aspect);
 a.set(pos.x,.94,pos.z).lerp(goal.set(4.21*sign,1.38,end-1.72),mix);
 p.copy(a).add(offset.set((.45+2.54*mix)*sign*scale,(8.3-6.18*mix)*scale,(4.55+.56*mix)*scale))
}
if(watch===2&&inPortrait){
 const g=guard.root.position,zoom=Math.max(1,.59/C.aspect),angle=.49+Math.sin(t*.44)*.17+(stop?0:px*.48);
 a.set(g.x,1.49,g.z);
 p.set(g.x+Math.cos(angle)*5.1*zoom,1.71+zoom*.26,g.z+Math.sin(angle)*5.1*zoom);
}else if(watch===2){
 a.set(.16,1.06,10.68);let zoom=Math.max(1,1.52/C.aspect);
 p.set(-.86,1.06+5.71*zoom,10.44+9.94*zoom)
}else if(watch===1){
 let v=foes[tracked].root.position;a.set(v.x,1.23,v.z);let zoom=Math.max(1,.68/C.aspect);
 p.set(v.x-5.7*zoom,2.65,v.z+1.11*zoom)
}else if(watch===0){
 let target=staff[watch].root.position;
 a.set(target.x,1.22,target.z);p.set(target.x+(watch?1:-1)*.44,2.35,target.z+(compact?6.05:5.65));k=stop?1:1-Math.exp(-dt*3.7);
}
facility.tick(t,stop?0:dt,a,C,deck.mode,doc.root,watch);
deck.update(a,p,t,stop?0:dt,stop||init);
const extraAngle=deck.mode==='zone'?19:deck.mode==='iso'?10:
 (deck.mode==='first'||deck.mode==='third'||deck.mode==='guard'||deck.mode==='infected'||deck.mode==='tech'||deck.mode==='cctv')?25:0;
const fovTarget=Math.min(89,cfg.fov+extraAngle);
if(Math.abs(C.fov-fovTarget)>.01){
 C.fov+=(fovTarget-C.fov)*(stop||init?1:1-Math.exp(-dt*6));
 C.updateProjectionMatrix()
}
if(deck.mode)k=stop||init?1:1-Math.exp(-dt*(deck.mode==='first'?16:6));
if(watch<0&&deck.mode!=='first'&&deck.mode!=='third'&&a.z< -6){
 facility.north.visible=true
}
S.fog.density=(compact?.014:.023)*Math.min(1,19/C.position.length());
aim.lerp(a,k);C.position.lerp(p,k);
motionMatrix.lookAt(C.position,aim,C.up);motionQuaternion.setFromRotationMatrix(motionMatrix);
C.quaternion.slerp(motionQuaternion,stop||init?1:1-Math.exp(-dt*(deck.mode==='first'?22:14)));
C.updateMatrixWorld();
if(f&&watch<0&&!deck.mode)positionLabels();
motes.geometry.setDrawRange(0,Math.round(4.6*cfg.density));
surface.light(aim,watch>=1);surface.draw(aim)
}
// Satu gambar per refresh. Hindari membuang setiap refresh kedua pada layar 60 Hz.
function frame(now){
 raf=0;
 if(disposed||document.hidden||lab.frozen())return;
 const interval=cfg.limit?1000/cfg.limit:0;
 if(!dirty&&interval&&now<frameDue-2){schedule();return}
 frameDue=interval?(frameDue&&Math.abs(now-frameDue)<interval?frameDue+interval:now+interval):0;
 if(cfg.show){
  if(!stamp)stamp=now;
  frames++;
  if(now-stamp>700){labConsole.hud.textContent=Math.round(1000*frames/(now-stamp))+' FPS · '+R.domElement.width+' px';frames=0;stamp=now}
 }
 const gap=last?Math.max(0,now-last):0;
 if(!stop&&gap>0)surface.sample(now,gap);
 last=stop?0:now;
 dirty=false;
 draw(Math.min(gap,68)/1000);
 schedule()
}
function dispose(){
 disposed=true;deck.dispose();facility.dispose();surface.dispose();cancelAnimationFrame(raf);observe.disconnect();
 document.removeEventListener('visibilitychange',visibility);
 window.removeEventListener('resize',resize);window.removeEventListener('pointermove',pointer);
 const resources=new Set();
 S.traverse(o=>{if(o.geometry)resources.add(o.geometry);if(o.isInstancedMesh)resources.add(o);
 if(o.material)for(const m of [].concat(o.material)){resources.add(m);if(m.map)resources.add(m.map)}});
 resources.forEach(r=>r.dispose());R.dispose();R.domElement.remove()
}
R.domElement.addEventListener('webglcontextlost',()=>{if(!disposed)lab.onLoss()});
updateScreens();
function ready(){
 if(disposed)return;
 $('busy3D').hidden=true;
 draw(0,true);invalidate()
}
const warm=R.compileAsync?.(S,C);
if(warm){
 $('busy3D').hidden=false;
 cancelAnimationFrame(raf);raf=0;warming=true;
 warm.catch(()=>{}).finally(()=>{warming=false;ready()})
}else ready();
return {select,refresh,view:deck.view,key:deck.key,use:deck.use,clearKeys:deck.clearKeys,updateScreens,changeVariant,printReady,dispose,visibility,alternateGuard,
 portrait(v){inPortrait=v;invalidate()},
 pause(v){stop=v;last=0;surface.reset();invalidate()}}
}
