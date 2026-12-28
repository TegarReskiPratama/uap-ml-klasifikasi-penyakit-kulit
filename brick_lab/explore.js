"use strict";
// Semua kendali di sini lokal di browser.
const labConsole=(()=>{
 const {settings:o,state}=visualOptions;
 const toolbar=document.createElement('div');
 toolbar.id='pilot';
 toolbar.innerHTML=`<button id="zones">Denah <b>11</b></button><button id="lens">Kamera</button><button id="tune">Grafis</button><button id="retry">Ulangi 3D</button>`;
 room.append(toolbar);
 const tip=document.createElement('div');tip.id='inspectLabel';tip.hidden=true;room.append(tip);
 const hud=document.createElement('div');hud.id='frameRate';hud.hidden=true;room.append(hud);
 const spot=document.createElement('div');spot.id='sector';spot.hidden=true;room.append(spot);
 const drawer=document.createElement('aside');drawer.id='drawer';drawer.hidden=true;drawer.setAttribute('aria-label','Kendali fasilitas');room.append(drawer);
 const pad=document.createElement('div');pad.id='stride';pad.hidden=true;
 pad.innerHTML=['w','a','s','d'].map((k,i)=>`<button data-step="${k}" aria-label="${['Maju','Kiri','Mundur','Kanan'][i]}">${['↑','←','↓','→'][i]}</button>`).join('');room.append(pad);
 const litebg=document.createElement('div');litebg.id='planArt';
 litebg.innerHTML='<img src="assets/professor.png" alt=""><span>DENAH 2D　 /　 LAB 06</span>';room.prepend(litebg);
 buttons.forEach((b,k)=>b.style.setProperty('--tile','url("assets/'+stops[k]+'.png")'));
 let previous,screen='',audio,autotour=0,index=0;
 function sound(){
  if(!o.fx||!window.AudioContext)return;
  audio??=new AudioContext();
  if(audio.state==='suspended')audio.resume().catch(()=>{});
  const n=audio.createOscillator(),v=audio.createGain(),now=audio.currentTime;
  n.frequency.setValueAtTime(780,now);n.frequency.exponentialRampToValueAtTime(200,now+.064);
  v.gain.setValueAtTime(.038,now);v.gain.exponentialRampToValueAtTime(.0001,now+.075);
  n.connect(v).connect(audio.destination);n.start();n.stop(now+.08)
 }
 const cameras={overview:'Panorama',orbit:'Orbit',iso:'Isometrik',first:'Orang pertama',third:'Orang ketiga',cctv:'Kamera CCTV',prof:'Ikuti profesor',guard:'Ikuti penjaga',tech:'Ikuti teknisi',infected:'Ruang isolasi',inspect:'Inspeksi objek',tour:'Tur sinematik',floor:'Denah interaktif'};
 function close(){
  screen='';drawer.hidden=true;
  drawer.replaceChildren();
  if(previous?.isConnected)previous.focus({preventScroll:true});
  previous=null
 }
 function open(k){
  if(!drawer.hidden&&screen===k){close();return}
  if(drawer.hidden)previous=document.activeElement;
  screen=k;menu(false);drawer.hidden=false;drawer.className=k;
  const title={floor:'Denah fasilitas',gfx:'Pengaturan grafis',camera:'Mode kamera'}[k];
  let body='';
  if(k==='floor'){

   body='<div class="floorGrid">'+[6,9,2,8,0,3,1,4,5,7,10].map(i=>`<button data-zone="${i}" style="--tone:${['#fff','#8cecfc','#8cc6fe','#68b8ff','#74eaaa','#d49af3','#fa654b','#ffc668','#88cbc9','#ff9f43','#ccdae3'][i]}"><b>${rooms[i][0]}</b>${rooms[i][1]}</button>`).join('')+'</div><p>'+ (lite?'Ketuk zona untuk membuka fungsi terkait. Zona tiga dimensi membutuhkan WebGL.':'Pilih zona untuk mendekat. Ketuk alat atau tombol aksi di bawah untuk menggunakannya.')+'</p>'
  }else if(k==='camera'){
   body='<div class="modes">'+Object.entries(cameras).map(([id,title])=>`<button data-mode="${id}">${title}</button>`).join('')+'</div><p>Seret untuk melihat sekeliling. Gunakan WASD atau tombol arah untuk berjalan. Shift untuk lari kecil, E untuk berinteraksi dan Esc untuk kembali.</p>'
  }else{
   const range=(key,label,min,max,step=1)=>`<label>${label}<output>${o[key]}</output><input data-opt="${key}" type="range" min="${min}" max="${max}" step="${step}" value="${o[key]}"></label>`;
   const list=(key,label,options)=>`<label>${label}<select data-opt="${key}">${Object.entries(options).map(([v,n])=>`<option value="${v}" ${String(o[key])===v?'selected':''}>${n}</option>`).join('')}</select></label>`;
   const toggle=(key,label)=>`<label>${label}<input type="checkbox" data-opt="${key}" ${(key==='paused'?paused:o[key])?'checked':''}></label>`;
   body=`<div class="presets">${['Auto','Low','Medium','High','Ultra'].map(n=>`<button data-preset="${n}" class="${o.preset===n?'on':''}">${n}</button>`).join('')}</div>
   <p>${lite?'Preferensi dipakai saat mode 3D aktif.':'Skala ini hanya memengaruhi kanvas 3D.'}</p>`+
    range('scale','Skala resolusi (%)',50,140,5)+list('shadow','Bayangan kontak',['Mati','Sedang','Lembut'])+
    list('mirror','Refleksi',['Mati','Rendah','Sedang','Tinggi'])+list('filter','Filter tekstur',{1:'1×',2:'2×',4:'4×',8:'8×'})+
    list('aa','Anti-aliasing',{msaa:'MSAA',fxaa:'FXAA ringan',off:'Mati'})+toggle('ao','Oklusi kontak')+toggle('bloom','Pendar lampu')+
    toggle('blur','Motion blur')+toggle('dof','Depth of field')+range('density','Partikel (%)',0,100,5)+range('sensitivity','Sensitivitas',.2,2.4,.1)+range('fov','Sudut pandang (°)',31,79)+
    list('limit','Batas FPS',{0:'Sesuai layar',30:30,60:60,90:90,120:120})+
    toggle('show','Tampilkan FPS')+toggle('paused','Kurangi gerak')+toggle('fx','Suara tombol')+
    '<div class="modes"><button data-tool="full">Layar penuh</button><button data-tool="reset">Atur ulang</button><button data-tool="flat">'+(lite?'Gunakan 3D':'Gunakan 2D')+'</button></div><p id="displayMessage" role="status"></p>'
  }
  drawer.innerHTML=`<div class="drawerCap"><h2>${title}</h2><button data-tool="exit" aria-label="Tutup">×</button></div>${body}`;
  drawer.scrollTop=0;drawer.querySelector('[data-tool=exit]').focus({preventScroll:true})
 }
 function stop(){clearTimeout(autotour);autotour=0;spot.hidden=pad.hidden=tip.hidden=true}
 function choose(i,auto=false){
  const z=rooms[i];
  if(!auto)stop();
  close();
  if(lite){
   const k=[-1,0,0,0,1,2,-1,3,-1,-1,-1][i];
   if(k>=0)return go(k);
   if(i===8)return open('gfx');
   if(i===0)return showArchive();
   spot.hidden=false;
   spot.innerHTML=`<b>${z[0]} · ${z[1]}</b><span>Butuh WebGL</span><button data-device="retry">Ulangi 3D</button>`;return
  }
  if(!auto)go(-1);
  scene?.view('zone',i);spot.hidden=false;pad.hidden=true;
  spot.innerHTML=`<b>${z[0]}　/　${z[1]}</b><button data-device="${['gate','input','input','model','scores','xai','arena','report','settings','power','inner'][i]}">${z[4]} →</button><button data-device="home">${auto?'Hentikan':'Kembali'}</button>`
 }
 function camera(mode){
  close();stop();
  if(mode==='floor')return open('floor');
  if(mode==='prof')return go(-1,false,0);
  go(-1);
  if(mode==='overview')return;
  if(mode==='tour'){
   let route=[0,10,2,1,3,4,5,7,8,9,6];index=0;
   const next=()=>{if(index>=route.length||document.hidden)return go(-1);choose(route[index++],true);autotour=setTimeout(next,5600)};
   next();return
  }
  scene?.view(mode);
  pad.hidden=!['first','third'].includes(mode);
  spot.hidden=false;spot.innerHTML=`<b>${cameras[mode]}</b>${mode==='cctv'?'<button data-device="next">Kamera ›</button>':''}<button data-device="home">Kembali</button>`
 }
 function interact(action,button){
  sound();
  if(action==='home')return go(-1);
  if(action==='retry')return retry();
  if(action==='settings'||action==='map')return open(action==='settings'?'gfx':'floor');
  if(action==='arena')return go(-1,false,2);
  if(action==='research')return showArchive();
  if(action==='cctv')return camera('cctv');
  if(['gate','inner','lamp','power','next'].includes(action)){
   const label=scene?.use(action);
   if(button&&label)button.textContent=label;
   return
  }
  if(['CN','RN'].includes(action)){
   go(0);const sel=$('model');
   if(sel&&[...sel.options].some(opt=>opt.value===action)&&sel.value!==action){
    sel.value=action;sel.dispatchEvent(new Event('change',{bubbles:true}))
   }
   return
  }
  const dest={input:0,model:0,scores:1,xai:2,report:3}[action];
  if(dest!==undefined)go(dest)
 }
 function retry(){
  close();if(failed){scene?.dispose();scene=null;failed=false;lite=false;boot()}
  else lightMode(false);
  if(failed){spot.hidden=false;spot.innerHTML='<b>WebGL belum tersedia. Mode 2D aktif.</b><button data-device="home">Tutup</button>'}
  else go(-1)
 }
 function changed(){
  state.revision++;hud.hidden=!o.show||lite;scene?.refresh()
 }
 async function fullscreen(){
  const msg=$('displayMessage');
  try{
   if(document.fullscreenElement)await document.exitFullscreen();
   else await document.documentElement.requestFullscreen()
  }catch{
   room.classList.toggle('wideView');
   msg.textContent='Izin layar penuh dibatasi peramban. Tekan F11 di desktop. Kendali lab dapat ditampilkan kembali dengan Esc.'
  }
 }
 drawer.addEventListener('input',e=>{
  const el=e.target,key=el.dataset.opt;if(!key)return;
  if(key==='paused'){paused=el.checked;syncMotion();return}
  o[key]=el.type==='checkbox'?el.checked:key==='aa'?el.value:Number(el.value);
  if(el.type==='range')el.previousElementSibling.textContent=el.value;
  if(!['fx','show','sensitivity','fov'].includes(key)){o.preset='Manual';drawer.querySelector('.on')?.classList.remove('on')}
  changed()
 });
 drawer.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const d=b.dataset;
  if(d.tool==='exit')return close();
  if(d.zone!==undefined)return choose(+d.zone);
  if(d.mode)return camera(d.mode);
  if(d.tool==='full')return fullscreen();
  if(d.tool==='flat'){close();return lite?retry():lightMode(true)}
  if(d.preset||d.tool==='reset'){
   if(!d.preset){Object.assign(o,{sensitivity:1,fov:39,blur:false,dof:false,show:false,fx:false});paused=reduced.matches;syncMotion()}
   visualOptions.preset(d.preset||'Auto');changed();screen='';open('gfx')
  }
 };
 spot.onclick=e=>{if(e.target.dataset.device)interact(e.target.dataset.device,e.target)};
 pad.onpointerdown=e=>{const k=e.target.dataset.step;if(k){e.target.setPointerCapture(e.pointerId);scene?.key(k,true)}};
 pad.onlostpointercapture=e=>{if(e.target.dataset.step)scene?.key(e.target.dataset.step,false)};
 $('zones').onclick=()=>open('floor');$('lens').onclick=()=>open('camera');$('tune').onclick=()=>open('gfx');$('retry').onclick=retry;
 room.addEventListener('click',e=>{if(e.target.closest('button'))sound()});
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!drawer.hidden){e.stopImmediatePropagation();close();return}
  if(room.hidden||!drawer.hidden||e.target.matches('input,textarea,select'))return;
  if(e.key==='Escape')room.classList.remove('wideView');
  if(!e.ctrlKey&&!e.altKey&&!e.metaKey&&scene?.key(e.key.toLowerCase(),true))e.preventDefault()
 },true);
 window.addEventListener('keyup',e=>scene?.key(e.key.toLowerCase(),false));
 window.addEventListener('blur',()=>scene?.clearKeys());
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&autotour)go(-1)});
 window.addEventListener('pagehide',e=>{if(!e.persisted)audio?.close()});
 return {open,stop,close,choose,interact,camera,tip,hud,refresh(){hud.hidden=!o.show||lite;
  $('lens').disabled=lite;$('retry').hidden=!lite;toolbar.hidden=active>=0||watch>=0},
  mode(v){$('room').classList.toggle('exploring',v);if(!v)stop()}
 }
})();

syncMotion();
post('componentReady',{apiVersion:1});
post('setFrameHeight',{height:window.screen.availHeight||800});
