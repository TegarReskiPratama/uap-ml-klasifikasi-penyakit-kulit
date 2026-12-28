"use strict";
// Semua kendali di sini lokal di browser.
const labConsole=(()=>{
 const {settings:o,state}=visualOptions;
 const toolbar=document.createElement('div');
 toolbar.id='pilot';
 toolbar.innerHTML=`<button id="zones">Denah <b>22</b></button><button id="lens">Kamera</button><button id="tune">Grafis</button><button id="world">Dunia</button><button id="audioDeck">Audio</button><button id="retry">Ulangi 3D</button>`;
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
 let previous,screen='',autotour=0,index=0;
 function sound(){if(o.fx)labAudio.effect('key')}
 const cameras={core:'Lab utama',wide:'Seluruh lab',portrait:'Potret Leon',iso:'Isometrik',follow:'Leon',third:'Orang ketiga',top:'Tampak atas',orbit:'Kamera bebas',cctv:'CCTV',prof:'Ikuti profesor',perimeter:'Perimeter',tour:'Tur sinematik',floor:'Denah interaktif'};
 const quick=document.createElement('div');quick.id='quick';
 quick.innerHTML=['Citra','Model','XAI','Laporan'].map((name,i)=>`<button data-st="${i}"><i>0${i+1}</i>${name}</button>`).join('');
 quick.onclick=e=>{const b=e.target.closest('[data-st]');if(b)go(+b.dataset.st)};room.append(quick);
 const touch=document.createElement('div');touch.id='playActions';touch.hidden=true;
 touch.innerHTML='<button data-step="e">Aksi</button><button data-step=" ">Lompat</button>';
 touch.innerHTML+='<button data-step="q">Q</button><button data-step="f">F</button><button data-step="r">R</button><button data-step="g">G</button>';
 room.append(touch);
 const field=document.createElement('div');field.id='field';field.hidden=true;
 field.innerHTML='<div class="strip"><strong>R.P.D.</strong> <span id="life"></span><span id="rounds"></span><span id="access"></span><button id="showHUD" aria-label="Tampilkan atau sembunyikan HUD">−</button></div><div id="zoneStatus"></div><div id="playHint"></div>';
 room.append(field);
 $('showHUD').onclick=()=>{labAudio.prefs.hud=!labAudio.prefs.hud;labAudio.save()};
 $('world').onclick=()=>lite?open('floor'):worldPanel.open('map');
 $('audioDeck').onclick=()=>open('audio');
 const atlas=floorGuide(room,choose);
 function close(){
  screen='';drawer.hidden=true;room.classList.remove('drawerOpen');
  drawer.replaceChildren();
  if(previous?.isConnected)previous.focus({preventScroll:true});
  previous=null
 }
 function open(k){
  if(!drawer.hidden&&screen===k){close();return}
  if(drawer.hidden)previous=document.activeElement;
  scene?.clearKeys();screen=k;menu(false);room.classList.add('drawerOpen');drawer.hidden=false;drawer.className=k;
  const title={floor:'Denah fasilitas',people:'Aktivitas personel',audio:'Audio / 06',gfx:'Pengaturan grafis',camera:'Mode kamera'}[k];
  let body='';
  if(k==='audio'){body=labAudio.html()}else if(k==='floor'){

   body=atlas.html(!lite)
  }else if(k==='people'){
   body='<div class="modes">'+scene.facility.people.map((w,i)=>`<button data-who="${i}">${w.role} <small>${w.job}</small></button>`).join('')+'</div>'
  }else if(k==='camera'){
   body='<div class="modes">'+Object.entries(cameras).map(([id,title])=>`<button data-mode="${id}">${title}</button>`).join('')+'</div><p>Klik lantai untuk membidik. Q menembak, R isi ulang, F pukul, G joget, X duduk dan V musik. Saat mengemudi gunakan T di dekat gerbang, Spasi untuk rem, B sirene, L lampu dan H klakson. Seret untuk melihat sekeliling. Gunakan WASD atau tombol arah untuk berjalan. Shift untuk lari kecil, E untuk berinteraksi dan Esc untuk kembali.</p>'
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
  if(k==='audio')labAudio.bind(drawer);
  if(k==='floor'){
   atlas.bind(drawer,scene?.facility,lite);
   if(!lite){const b=document.createElement('button');b.id='goCity';b.textContent='Peta dunia · area luar';b.onclick=()=>{close();worldPanel.open('map')};drawer.querySelector('.drawerCap').after(b)}
  }drawer.scrollTop=0;drawer.querySelector('[data-tool=exit]').focus({preventScroll:true})
 }
 function stop(){field.hidden=true;room.classList.remove('inField');atlas.hide();clearTimeout(autotour);autotour=0;spot.hidden=pad.hidden=tip.hidden=touch.hidden=true}
 function choose(i,auto=false){
  const z=rooms[i];
  if(!auto)stop();
  close();
  if(lite){
   if(['gate','power','inner','perimeter','cleaning','seat','rest','cctv','map'].includes(z[5]))return showArchive('flow');
   return interact(z[5])
  }
  if(!auto)go(-1);
  scene?.view('zone',i);spot.hidden=false;pad.hidden=true;
  atlas.target(i,scene.facility);
  spot.innerHTML=`<b>${z[0]}　/　${z[1]}</b><button data-device="${z[5]}">${z[4]} →</button><button data-device="home">${auto?'Hentikan':'Kembali'}</button>`
 }
 function person(i){
  go(-1);scene.view('person',i);spot.hidden=false;
  spot.innerHTML=`<b id="onTask"></b><button data-device="people">Aktivitas</button><button data-device="home">Kembali</button>`
 }
 function camera(mode){
  close();stop();
  if(mode==='floor')return open('floor');
  if(mode==='prof')return go(-1,false,0);
  go(-1);
  if(mode==='overview'||lite)return;
  if(paused&&['follow','third','top','orbit','tour'].includes(mode)){paused=false;syncMotion()}
  if(mode==='tour'){
   let route=[1,4,5,7,0,10,2,3,8,9,6,11,12,13,14,15,20,19,18,17,16,21];index=0;
   const next=()=>{if(index>=route.length||document.hidden)return go(-1);choose(route[index++],true);autotour=setTimeout(next,5600)};
   next();return
  }
  scene?.view(mode);
  pad.hidden=touch.hidden=!scene.deck.walking();
  spot.hidden=false;spot.innerHTML=`<b>${cameras[mode]}</b>${mode==='cctv'?'<button data-device="next">Kamera ›</button>':''}<button data-device="home">Kembali</button>`
 }
 function interact(action,button){
  sound();
  if(action==='home')return go(-1);
  if(action==='retry')return retry();
  if(action==='settings'||action==='map')return open(action==='settings'?'gfx':'floor');
  if(action==='perimeter')return camera('perimeter');
  if(action==='cleaning')return person(2);
  if(action==='people')return open('people');
  if(action==='watermark')return showArchive('guard');
  if(action==='compare')return showArchive('compare');
  if(action==='seat'||action==='rest'){camera('follow');atlas.target(action==='rest'?21:19,scene.facility);return}
  if(action==='research')return showArchive();
  if(action==='cctv')return camera('cctv');
  if(action.startsWith('shutter')||['gate','inner','lamp','power','next'].includes(action)){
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
  visualOptions.save();state.revision++;hud.hidden=!o.show||lite;scene?.refresh()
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
  if(d.who!==undefined)return person(+d.who);if(d.mode)return camera(d.mode);
  if(d.tool==='full')return fullscreen();
  if(d.tool==='flat'){close();return lite?retry():lightMode(true)}
  if(d.preset||d.tool==='reset'){
   if(!d.preset){Object.assign(o,{sensitivity:1,fov:39,blur:false,dof:false,show:false,fx:false});paused=reduced.matches;syncMotion()}
   visualOptions.preset(d.preset||'Auto');changed();screen='';open('gfx')
  }
 };
 spot.onclick=e=>{if(e.target.dataset.device)interact(e.target.dataset.device,e.target)};
 touch.onpointerdown=pad.onpointerdown=e=>{const k=e.target.dataset.step;if(k){e.target.setPointerCapture(e.pointerId);scene?.key(k,true)}};
 touch.onlostpointercapture=pad.onlostpointercapture=e=>{if(e.target.dataset.step)scene?.key(e.target.dataset.step,false)};
 $('zones').onclick=()=>open('floor');$('lens').onclick=()=>open('camera');$('tune').onclick=()=>open('gfx');$('retry').onclick=retry;
 const small=matchMedia('(max-width:719px)');
 small.addEventListener('change',()=>{if(!lite&&scene&&['core','wide'].includes(scene.deck.mode)&&active<0&&!room.hidden)go(-1)});
 room.addEventListener('click',e=>{if(e.target.closest('button'))sound()});
 window.addEventListener('keydown',e=>{
  if(worldPanel.active){
   e.stopImmediatePropagation();
   if(e.key==='Escape'||e.key==='m'&&!e.target.matches('input,select'))worldPanel.close();
   return
  }
  if((e.key==='Escape'||(screen==='floor'&&e.key.toLowerCase()==='m'&&!e.repeat))&&!drawer.hidden){e.stopImmediatePropagation();close();return}
  if(room.hidden||!archive.hidden||!drawer.hidden||e.target.matches('input,textarea,select'))return;
  if(e.key==='Escape')room.classList.remove('wideView');
  if(e.ctrlKey||e.altKey||e.metaKey||active>=0)return;
  const life=scene?.game?.life,raw=e.key.toLowerCase(),key=life?.state.bindings[raw]||raw;
  if(life?.lock&&raw==='escape'){e.stopImmediatePropagation();life.exit();return}
  if(life&&scene.deck.walking()&&e.shiftKey&&/^Digit[1-6]$/.test(e.code)){
   e.stopImmediatePropagation();life.equip(+e.code.slice(-1)-1);return
  }
  if(life&&['i','h'].includes(key)&&!scene.game.driving){if(!e.repeat)worldPanel.open(key==='i'?'items':'stats');e.preventDefault();return}
  if(key==='v'){if(!e.repeat)labAudio.toggle();e.preventDefault();return}
  if(key==='m'||key==='c'){
   e.preventDefault();if(e.repeat)return;
   if(key==='m')open('floor');
   else if(!lite){const modes=['wide','iso','follow','third','top','orbit'];camera(modes[(modes.indexOf(scene.deck.mode)+1)%modes.length])}
   return
  }
  if(!lite&&['w','a','s','d','q','g','x','f','e'].includes(key)&&!scene?.deck.walking())camera('follow');
  if(!lite&&scene?.key(key,true))e.preventDefault()
 },true);
 window.addEventListener('keyup',e=>scene?.key(scene?.game?.life.state.bindings[e.key.toLowerCase()]||e.key.toLowerCase(),false));
 window.addEventListener('blur',()=>scene?.clearKeys());
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&autotour)go(-1)});

 function tick(site,deck,t){
  const w=deck.mode==='person'?site.people[deck.index]:null;
  const task=$('onTask');
  if(task&&w){const label=w.role+'   /   '+w.job;if(task.textContent!==label)task.textContent=label}
  atlas.update(site,deck,t);
  const h=$('footnote');
  const playing=deck.walking()&&!lite&&active<0&&!room.hidden;
  field.hidden=!playing||!drawer.hidden;
  room.classList.toggle('inField',playing);
  if(playing){
   const game=site.game,c=game.car,drive=game.driving,place=game.approach();
   const set=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value};
   field.classList.toggle('fold',!labAudio.prefs.hud);
   set('showHUD',labAudio.prefs.hud?'−':'+');
   set('life',drive?Math.round(Math.abs(c.v)*3.6)+' km/j':'HP '+Math.ceil(game.hp));
   set('rounds',drive?(c.siren?'Sirene':'Patroli'):game.reload?'Isi ulang':String(game.ammo).padStart(2,'0')+' / '+game.life.item.cap);
   set('access',game.gate.open?'Terbuka':'Terkunci');
   const {x,z}=site.player;
   const current=rooms.find(r=>Math.abs(x-r[2])<3&&Math.abs(z-r[3])<3.02);
   const area=current?current[0]+' '+current[1]:[3,4].includes(game.loc)||drive&&z>13?'Luar pagar':z>7?'Gerbang':Math.abs(x)<8&&z> -6?'Lab utama':'Koridor';
   const where=game.life.zone(),clock=game.city.clock;
   set('zoneStatus',(where==='Hijau'&&z<13?area:where+' · '+game.city.day[clock.phase]) +'  /  '+(labAudio.prefs.music?'♫ ON':'♫ OFF')+'  /  FX '+(labAudio.prefs.fx?'ON':'OFF'));
   set('playHint',paused?'Jeda':game.ttl>0?game.message:game.life.lock?game.life.hint():place?'E  ·  '+place.label:deck.near()?'E  ·  '+deck.near().userData.label:game.life.hint()|| (game.loc===5?'N · Menu kafe':game.loc===6?'Dekati ranjang':''));
   const labels=drive?['Keluar','Rem','Klakson','Lampu','Sirene','Gerbang']:['Aksi','Lompat','Tembak','Pukul','Isi','Joget'];
   const keys=drive?['e',' ','h','l','b','t']:['e',' ','q','f','r','g'];
   if(touch.dataset.drive!==String(drive)){
    touch.dataset.drive=String(drive);
    Array.from(touch.children).forEach((b,i)=>{b.textContent=labels[i];b.dataset.step=keys[i]})
   }
   const line=drive?'WASD · Spasi rem · E keluar · T gerbang · H klakson · B sirene · L lampu':
    'WASD · Shift · Spasi · Q tembak · F pukul · R isi · E aksi · G joget · X duduk · V musik';
   if(h.textContent!==line)h.textContent=line;
   return
  }

 }
 return {blocked:()=>!drawer.hidden||worldPanel.active,open,stop,close,choose,interact,camera,tip,hud,tick,refresh(){
  quick.hidden=active>=0||watch>=0;hud.hidden=!o.show||lite;
  $('lens').disabled=lite;$('retry').hidden=!lite;toolbar.hidden=active>=0||watch>=0},
  mode(v){$('room').classList.toggle('exploring',v);if(!v)stop()}
 }
})();

syncMotion();
post('componentReady',{apiVersion:1});
post('setFrameHeight',{height:window.screen.availHeight||800});
