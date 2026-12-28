// Motif dan cetakan karakter dibuat langsung untuk permukaan balok 3D.
function printUniform(a,isHunter){
 const dark='#171619';
 function path(fill,stroke,width,...points){
  a.beginPath();a.moveTo(...points[0]);for(const p of points.slice(1))a.lineTo(...p);
  if(fill){a.fillStyle=fill;a.fill()}
  if(stroke){a.strokeStyle=stroke;a.lineWidth=width;a.stroke()}
 }
 function rect(color,...r){a.fillStyle=color;a.fillRect(...r)}
 function dot(c,x,y,r){a.beginPath();a.arc(x,y,r,0,7);a.fillStyle=c;a.fill()}
 rect(isHunter?'#633728':'#e5e7e5',0,0,512,256);
 const shirt=isHunter?'#313234':'#235359';
 path(shirt,dark,8,[162,0],[350,0],[313,211],[190,211],[162,0]);
 path(isHunter?'#282729':'#ffcb27',dark,6,[214,-3],[259,55],[302,-3]);
 if(isHunter){
  rect('#181818',241,0,25,210);rect('#8b887f',251,0,5,210);
  for(let k=0;k<14;k++)rect('#c6c5bc',248+(k%2)*6,k*12,7,4)
 }else{
  rect(dark,244,48,5,157);
  for(let k=0;k<4;k++){dot(dark,264,67+k*40,8);dot('#365555',264,67+k*40,3)}
 }
 for(const side of [-1,1]){
  a.save();if(side===1){a.translate(512,0);a.scale(-1,1)}
  if(isHunter){
   path('#452920',dark,5,[0,89],[108,74],[166,123],[171,208],[0,208]);
   path(null,'#251718',8,[32,198],[135,164],[118,156],[31,186]);
   path('#e6cc98',dark,6,[92,0],[169,0],[200,60],[182,202],[164,202],[167,57],[126,38],[63,40],[92,0]);
   rect('#261b18',54,14,41,107);rect('#653e2d',60,14,29,102);
   rect('#b5a293',49,63,51,26);rect('#2f2420',56,70,38,12);
   rect('#dfbb80',0,196,168,11)
  }else{
   path('#f3f4f2','#202023',7,[106,0],[87,39],[147,55],[120,73],[215,188],[157,0]);
   rect(dark,23,148,118,89);rect('#f7f6ef',29,154,105,77);
   if(side===-1){rect(dark,66,115,19,38);rect('#b73329',70,119,10,32);rect('#274353',95,132,16,20)}
   else{rect(dark,52,81,21,29);rect(dark,14,102,115,52);rect('#f5f1e6',23,109,98,38);rect('#ba392a',39,119,66,7)}
  }
  a.restore();
 }
 if(isHunter){
  rect('#211f21',0,209,512,47);rect('#393838',5,219,502,23);
  for(let j=0;j<7;j++)rect('#1b1617',j*80,210,13,46)
 }else rect('#1f2426',185,199,143,57);
 rect('#abaca5',212,210,87,32);rect(dark,222,216,67,19)
}
function printFace(a,hunter){
 const ink='#17120f';
 const disk=(x,y,w,h,c)=>{a.fillStyle=c;a.beginPath();a.ellipse(x,y,w,h,0,0,Math.PI*2);a.fill()};
 const stroke=(c,w,...coords)=>{
  a.strokeStyle=c;a.lineWidth=w;a.lineJoin=a.lineCap='round';a.beginPath();
  for(let i=0;i<coords.length;i+=2)a.lineTo(coords[i],coords[i+1]);a.stroke()
 };
 a.fillStyle=hunter?'#f6ca9f':'#ffca23';a.fillRect(0,0,512,256);
 if(!hunter)stroke(ink,7,158,105,206,113,309,113,355,105);
 for(const s of [-1,1]){
  const x=256+s*34;
  if(!hunter){disk(x,114,31,41,ink);disk(x,114,25,33,'#ffcc23')}
  disk(x,114,12,18,ink);disk(x-4,108,4,6,'#fff');
  stroke(hunter?'#50392a':ink,11,x-s*18,77,x+s*14,61,x+s*23,65);
  stroke(hunter?'#b07557':'#bf7710',4,x+s*25,145,x+s*20,155,x+s*23,169)
 }
 stroke(ink,6,235,192,253,187,275,192);
 if(hunter)stroke('#986952',3,246,206,264,205);
}
function dressFigure(T,body,hunter){
 const {head,arms,legs,chest,brick,tube,toy,group}=body;
 const hair=hunter?[0x775337,0x926c4b,0xa9805b,0x593b28]:[0x9ea3a7,0xd3d6da,0xbcc2cc,0x777e85];
 function strand(col,r,...points){
  const curve=new T.CatmullRomCurve3(points.map(v=>new T.Vector3(...v)));
  const g=new T.TubeGeometry(curve,10,r,9,false),p=g.attributes.position;
  const v=new T.Vector3();
  for(let k=0;k<=10;k++){
   const center=curve.getPointAt(k/10);
   const scale=.06+.94*Math.pow(Math.sin(Math.PI*k/10),.48);
   for(let j=0;j<10;j++){
    const i=k*10+j;v.fromBufferAttribute(p,i).sub(center).multiplyScalar(scale).add(center);
    p.setXYZ(i,v.x,v.y,v.z)
   }
  }
  g.computeVertexNormals();toy(head,col,0,0,0,g)
 }
 toy(head,hair[0],0,.554,-.055,new T.SphereGeometry(1,24,14)).scale.set(.408,.234,.39);
 for(let k=-3;k<=3;k++){
  const s=k/3,x=s*.29,front=.36-.088*s*s;
  strand(hair[(k+3)%3],.107,[x,.468+.064*Math.abs(s),front],[x-.036,.666-.084*s*s,front-.026],
   [x*.92-.04,.742-.056*s*s,.17],[x*.89,.713-.065*s*s,-.149],[x,.385,-.327+.12*s*s])
 }
 for(const side of [-1,1]){
  for(let j=0;j<3;j++)strand(hair[(j+1)%4],.089,[side*.328,.326-j*.04,.16-j*.145],
   [side*.365,.502,.185-j*.145],[side*.27,.644,.19-j*.134],[side*.095,.694,.095-j*.083]);
  const leg=legs[side<0?0:1].thigh;
  if(hunter){
   for(const y of [-.23,-.335]){
    brick(leg,0x191715,0,y,0,.369,.073,.366,.01);
    brick(leg,0xa7a59c,.06*side,y,.188,.139,.045,.012,.005)
   }
   brick(leg,0x373439,0,-.486,.18,.276,.202,.054,.023);
   brick(arms[side<0?0:1].elbow,0x412820,0,-.15,0,.253,.17,.26,.033)
  }
 }
 if(hunter){
  strand(hair[1],.1,[-.264,.679,.13],[-.14,.727,.289],[.06,.621,.322],[.235,.484,.294],[.275,.305,.219]);
  strand(hair[0],.086,[-.248,.632,.128],[-.242,.67,.264],[-.18,.559,.317],[-.222,.367,.284]);
  brick(chest,0x372921,0,.39,-.302,.51,.557,.214,.05);
  brick(chest,0x231f1d,0,.366,-.427,.412,.298,.07,.02);
  for(const side of [-1,1]){
   const arm=arms[side<0?0:1].upper;
   tube(arm,0xe0bc82,0,-.183,0,.136,.045);
   brick(chest,0xf5d69f,side*.205,.719,.207,.199,.096,.075,.032).rotation.z=-side*.19
  }
  const radio=group(chest,-.22,.613,-.344);
  brick(radio,0x202731,0,0,0,.19,.215,.112);
  tube(radio,0x15181b,0,.188,0,.014,.207);
  const tool=group(arms[1].elbow,0,-.366,.098);
  tool.rotation.x=1.61;
  brick(tool,0x212328,0,0,0,.161,.244,.163);
  brick(tool,0x595f63,0,.154,.196,.185,.152,.539,.021);
  brick(tool,0x212631,0,.16,.478,.091,.083,.028,.01);
  for(let k=0;k<5;k++)brick(tool,0x303338,0,.152,-.045+.025*k,.192,.096,.012,.002);
  const lamp=group(arms[0].elbow,0,-.416,.061);
  tube(lamp,0x242329,0,0,0,.078,.436);
  tube(lamp,0xb5a27a,0,-.191,0,.102,.09);
  tube(lamp,0xffe6b7,0,-.239,0,.084,.01);
  return group(tool,0,.16,.5)
 }
 const hand=arms[1].elbow,glass=group(hand,0,-.406,.089);
 glass.rotation.x=.55;
 tube(glass,0xd77b0b,0,0,0,.087,.291);
 tube(glass,0xecac36,0,.135,0,.07,.067);
 tube(glass,0x343334,0,.194,0,.084,.066);
 brick(glass,0xffebcd,0,-.046,.084,.102,.099,.012);
 brick(arms[0].elbow,0x19252a,0,-.369,.135,.335,.436,.057);
 brick(arms[0].elbow,0x195572,0,-.368,.166,.28,.371,.012);
 for(let k=0;k<4;k++)brick(arms[0].elbow,0x90ecdb,-.018,-.463+.057*k,.175,.183,.014,.008)
}
