"use strict";
// Preferensi visual lokal. Tidak ada data foto atau hasil riset.
const visualOptions=(()=>{
 const levels={
  Low:[65,0,0,1,'off',0,0,10,30],Medium:[85,1,1,2,'fxaa',1,0,40,60],
  High:[100,2,2,4,'msaa',1,1,72,60],Ultra:[115,2,3,8,'msaa',1,1,100,90]
 };
 const settings={sensitivity:1,fov:39,blur:false,dof:false,show:false,fx:false};
 const state={tier:2,revision:0,mean:16,at:0,stable:0};
 function apply(key,auto=false){
  const [scale,shadow,mirror,filter,aa,ao,bloom,density,limit]=levels[key];
  Object.assign(settings,{scale,shadow,mirror,filter,aa,ao:!!ao,bloom:!!bloom,density,limit,preset:auto?'Auto':key});
  state.tier=Object.keys(levels).indexOf(key);state.revision++;state.at=0;state.stable=0;state.mean=16;
 }
 function preset(key){
  if(key==='Auto')apply(innerWidth<760?'Medium':'High',true);
  else if(levels[key])apply(key);
  if(typeof scene!=='undefined')scene?.refresh()
 }
 function auto(time,gap){
  if(settings.preset!=='Auto'||!gap)return;
  state.mean+=.055*(Math.min(gap,110)-state.mean);
  if(!state.at){state.at=time;return}
  if(time-state.at<4600)return;
  state.at=time;
  const slow=state.mean>26&&state.tier>0;
  if(state.mean<18.8||(state.tier===0&&state.mean<36))state.stable++;
  else state.stable=0;
  if(slow||state.stable>=4&&state.tier<2){
   const t=state.tier+(slow?-1:1);
   apply(Object.keys(levels)[t],true);state.at=time+4500
  }
 }
 apply(innerWidth<760?'Medium':'High',true);
 function save(){
  try{localStorage.setItem('bricklab-visual-5',JSON.stringify(settings))}catch{}
 }
 try{
  const cached=JSON.parse(localStorage.getItem('bricklab-visual-5'));
  if(cached){
   if(Object.hasOwn(levels,cached.preset))apply(cached.preset);
   for(const k of Object.keys(settings)){
    if(cached.preset==='Auto'&&['scale','shadow','mirror','filter','aa','ao','bloom','density','limit'].includes(k))continue;
    if(typeof cached[k]===typeof settings[k]&&(typeof cached[k]!=='string'||['Low','Medium','High','Ultra','Manual','Auto','off','fxaa','msaa'].includes(cached[k])))settings[k]=cached[k]
   }
  }
 }catch{}
 return {settings,state,preset,auto,save}
})();

function studioPipeline(T,R,C,S){
 const {settings:o,state}=visualOptions;
 const canvas=R.domElement;canvas.style.width=canvas.style.height='100%';
 let lastRevision=-1,rt,quad,mat,cam,prev=new T.Vector3(),pass,antialias;
 const mode=R.getContext().getContextAttributes()?.antialias;
 const depthCap=R.capabilities.isWebGL2;
 const v=new T.Vector3();
 const pbr=[],contacts=[],glows=[],textures=new Set(),normal=[],lamps=[];
 const detailTex=document.createElement('canvas');detailTex.width=detailTex.height=128;
 const pen=detailTex.getContext('2d');
 pen.fillStyle='#eee';pen.fillRect(0,0,128,128);
 pen.strokeStyle='#d9d9d9';pen.lineWidth=.55;
 for(let k=0;k<65;k++){pen.beginPath();pen.moveTo(k*71%128,k*37%128);pen.lineTo(k*71%128+k%9,k*37%128+1);pen.stroke()}
 for(let k=0;k<8;k++){pen.beginPath();pen.ellipse(44,84,8+k*1.6,17+k*1.9,.44,0,4.3);pen.stroke()}
 const rough=new T.CanvasTexture(detailTex);rough.wrapS=rough.wrapT=T.RepeatWrapping;
 const faces=[];
 for(let j=0;j<6;j++){
  const can=document.createElement('canvas');can.width=can.height=128;
  const a=can.getContext('2d'),g=a.createLinearGradient(0,0,0,128);g.addColorStop(0,'#45515e');g.addColorStop(1,'#121821');a.fillStyle=g;a.fillRect(0,0,128,128);
  if(j!==3){for(let k=0;k<3;k++){a.fillStyle=j===2?'#e5faff':k===1?'#ceefff':'#6d818b';a.fillRect(6+k*41,14,34,j===2?78:9)}a.fillStyle='#bf352c';a.fillRect(5,75,115,2)}
  faces.push(can)
 }
 const env=new T.CubeTexture(faces);env.colorSpace=T.SRGBColorSpace;env.needsUpdate=true;S.environment=env;
 R.outputColorSpace=T.SRGBColorSpace;
 // Gunakan satu shader stabil untuk plastik berwarna. Hindari muat ulang saat ganti zona.
 const cache=new Map();
 // Transparansi tersaring hanya pada geometri di antara kamera dan subjek.
 const sight={value:new T.Vector4(0,0,0,0)};
 function cutaway(on,q){
  const p=v.copy(q).applyMatrix4(C.matrixWorldInverse);
  sight.value.set(p.x,p.y,p.z,on?1:0)
 }
 function occlusion(shader){
  shader.uniforms.sight=sight;
  shader.fragmentShader='uniform vec4 sight;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',
   '#include <clipping_planes_fragment>\n'+
   'if (sight.w>.5 && vViewPosition.z < -sight.z-0.77){'+
   'vec2 delta=vViewPosition.xy+sight.xy*(vViewPosition.z/max(.01,-sight.z));'+
   'float rad=length(delta*vec2(1.12,.76));'+
   'float dither=fract(dot(floor(gl_FragCoord.xy),vec2(.25,.5)));'+
   'if(rad<.78+.68*dither)discard;}')
 }

 function finish(m,g,player){
  if(m.isMeshPhongMaterial&&!m.transparent&&!m.map){
   const key=!!player+'/'+m.color.getHex()+'/'+m.vertexColors+'/'+!!g.attributes.uv;
   if(cache.has(key))return cache.get(key);
   const n=new T.MeshStandardMaterial({color:m.color,vertexColors:m.vertexColors,metalness:.025,roughness:.385,roughnessMap:g.attributes.uv?rough:null});
   if(!player)n.onBeforeCompile=occlusion;cache.set(key,n);pbr.push(n);return n
  }
  if(m.map)textures.add(m.map);
  if(m.isMeshStandardMaterial)pbr.push(m);
  return m
 }
 function collect(){
  S.traverse(node=>{
   if(node.isPointLight){lamps.push(node);return}
   if(!node.material)return;
   if(node.isMesh)node.material=Array.isArray(node.material)?node.material.map(m=>finish(m,node.geometry,node.userData.player)):finish(node.material,node.geometry,node.userData.player);
   const m=node.material;
   if(m.map)textures.add(m.map);
   if(m.transparent&&m.map&&m.color?.getHex()===0)contacts.push([m,m.opacity]);
   if(m.blending===T.AdditiveBlending)glows.push([m,m.opacity])
  });
  // Ganti sumber lampu variabel dengan delapan slot konstan di semua ruang.
  for(const l of lamps)l.removeFromParent();
  for(let j=0;j<8;j++){const l=new T.PointLight(0xffffff,0,6,1.5);normal.push(l);S.add(l)}
 }
 const rank=[],order=[];
 function light(point,arena){
  for(let i=0;i<lamps.length;i++){
   const l=lamps[i],d=l.position.distanceToSquared(point);
   rank[i]=l.intensity/(3+d)*(arena===(l.position.z>6.7||l.userData.arena)?1:.025);
   let j=i;while(j>0&&rank[order[j-1]]<rank[i]){order[j]=order[j-1];j--}order[j]=i
  }
  for(let j=0;j<normal.length;j++){
   const l=normal[j],src=lamps[order[j]];
   if(!src)continue;
   l.position.copy(src.position);l.color.copy(src.color);
   l.distance=src.distance;l.intensity=src.intensity*(j>4&&state.tier===0?.4:1);
  }
 }
 function resize(){
  const w=innerWidth||1,h=innerHeight||1;
  C.aspect=w/h;C.fov=o.fov;C.updateProjectionMatrix();
  const scale=Math.min((devicePixelRatio>1?Math.min(devicePixelRatio,w<720?1.45:1.6):1)*o.scale/100,Math.sqrt((w<720?1440000:state.tier>2?5400000:3240000)/(w*h)));
  if(canvas.width!==Math.floor(w*scale)||canvas.height!==Math.floor(h*scale))R.setDrawingBufferSize(w,h,scale);
  for(const m of pbr)m.envMapIntensity=[0,.21,.45,.68][o.mirror];
  for(const m of textures)m.anisotropy=Math.min(o.filter,R.capabilities.getMaxAnisotropy());
  for(const [m,a] of contacts)m.opacity=a*[0,.52,.9][o.shadow]*(o.ao?1:.66);
  for(const [m,a] of glows)m.opacity=a*(o.bloom?1:.16);
  const next=o.aa==='msaa'&&depthCap?4:0;
  pass=o.aa==='fxaa'||o.aa==='off'&&mode||o.aa==='msaa'&&!mode||o.dof||o.blur;
  if(rt&&(!pass||antialias!==next)){rt.dispose();rt=null}
  antialias=next;
  if(pass){
   if(!rt){
    rt=new T.WebGLRenderTarget(canvas.width,canvas.height,{samples:next});
    if(depthCap)rt.depthTexture=new T.DepthTexture(canvas.width,canvas.height)
   }
   rt.setSize(canvas.width,canvas.height);
   if(!mat){
    mat=new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{
      source:{value:null},depth:{value:null},delta:{value:new T.Vector2()},vel:{value:new T.Vector2()},defocus:{value:0},smoothEdge:{value:0},focus:{value:0}
     },vertexShader:`varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
     fragmentShader:`varying vec2 v;uniform sampler2D source,depth;uniform vec2 delta,vel;uniform float defocus,smoothEdge,focus;
     float lum(vec3 v){return dot(v,vec3(.299,.587,.114));}
     void main(){
      vec3 c=texture2D(source,v).rgb;
      vec2 dx=vec2(delta.x,0.),dy=vec2(0.,delta.y);
      if(smoothEdge>.5){
        vec3 a=texture2D(source,v+dx).rgb,b=texture2D(source,v-dx).rgb,d=texture2D(source,v+dy).rgb,e=texture2D(source,v-dy).rgb;
        vec2 slope=vec2(lum(a-b),lum(d-e));float strength=length(slope);
        vec2 dir=vec2(-slope.y,slope.x)*delta/(.001+strength);
        vec3 edge=.5*(texture2D(source,v+dir*.66).rgb+texture2D(source,v-dir*.66).rgb);
        c=mix(c,edge,.68*smoothstep(.045,.19,strength));
      }
      if(defocus>.5){
        float z=texture2D(depth,v).r;float coc=clamp(abs(z-focus)*205.-.52,0.,2.5);
        c=(c+texture2D(source,v+dx*coc).rgb+texture2D(source,v-dx*coc).rgb+texture2D(source,v+dy*coc).rgb+texture2D(source,v-dy*coc).rgb)*.2;
      }
      if(length(vel)>0.) c=.5*c+.25*(texture2D(source,v+vel).rgb+texture2D(source,v-vel).rgb);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
     }`});
    quad=new T.Scene();quad.add(new T.Mesh(new T.PlaneGeometry(2,2),mat));cam=new T.Camera()
   }
   const u=mat.uniforms;u.source.value=rt.texture;u.depth.value=rt.depthTexture||rt.texture;
   u.delta.value.set(1/canvas.width,1/canvas.height);u.defocus.value=+(o.dof&&depthCap);u.smoothEdge.value=+(o.aa==='fxaa')
  }
  lastRevision=state.revision
 }
 function draw(aim){
  if(state.revision!==lastRevision)resize();
  if(!pass){R.render(S,C);return}
  const u=mat.uniforms;u.focus.value=v.copy(aim).project(C).z*.5+.5;
  v.copy(prev).sub(C.position);prev.copy(C.position);
  u.vel.value.set(v.x,v.z+v.y).multiplyScalar(o.blur?.006:0).clampLength(0,.004);
  R.setRenderTarget(rt);R.render(S,C);R.setRenderTarget(null);R.render(quad,cam)
 }
 return {collect,cutaway,light,draw,resize,reset(){state.at=0},sample:visualOptions.auto,dispose(){
   mat?.dispose();quad?.children[0].geometry.dispose();rt?.dispose();rough.dispose();env.dispose()
 }}
}
