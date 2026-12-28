"use strict";
const worldPanel=(()=>{
 let root,page='',timer,selected=-1,prior;
 const tabs={map:'Peta',stats:'Leon',items:'Inventaris',intel:'Pos jaga',settings:'Dunia',keys:'Kontrol'};
 const modes=['Jelajah','Riset','Survival','Gelombang','Sinematik'];
 const color={Merah:'#a6383b',Hijau:'#16776d',Kuning:'#976b29',Hitam:'#493755'};
 function paint(c,site,small=false){
  const {player:p,game:g}=site,{city,life,npcs}=g;
  const a=c.getContext('2d'),u=c.width/154,f=c.height/154,x=n=>(77+n)*u,z=n=>(82+n)*f;
  const rect=(i,j,w,h,k)=>{a.fillStyle=k;a.fillRect(x(i),z(j),w*u,h*f)};
  const dot=(q,r,k)=>{a.fillStyle=k;a.beginPath();a.arc(x(q.x),z(q.z),r,0,7);a.fill()};
  a.fillStyle='#0a1520';a.fillRect(0,0,c.width,c.height);
  rect(-74,-78,148,146,'#391e27');rect(-74,-78,148,32,color.Hitam);
  for(const i of [-74,27]){rect(i,-32,47,47,'#483d25');rect(i,23,47,45,'#223d39')}
  for(const j of [-48,-35,18,48])rect(-74,j-2.5,148,5,'#4b555b');
  for(const i of [-46,46])rect(i-2.5,-78,5,146,'#4b555b');
  rect(-19,-24,38,37,color.Hijau);rect(7,-30,7,6,color.Hijau);rect(-21,28,42,14,color.Hijau);
  for(const w of g.zone.solids)if(w.h>.72&&!w.off)rect(w.x-w.w,w.z-w.d,2*w.w,2*w.d,'#80939e');
  for(const q of g.fleet)dot(q,4,'#6bacff');
  for(const w of g.actors)if(!w.dead&&!w.inactive&&(w.zed||w.guard||w.post))dot(w.pos,w.zed?3.7:4,w.zed?'#ff6862':'#5cc6ff');
  const to=small?life.waypoint:city.locations[selected];
  if(to){a.strokeStyle='#fcdc88';a.lineWidth=3;a.setLineDash([8,7]);a.beginPath();a.moveTo(x(p.x),z(p.z));a.lineTo(x(to.x),z(to.z));a.stroke();a.setLineDash([]);dot(to,9,'#ffda65')}
  if(!small)city.locations.forEach((q,i)=>{
   dot(q,12,i===selected?'#fff':'#14202f');
   a.fillStyle=i===selected?'#14202f':'#d6ffff';a.font='bold 16px monospace';a.textAlign='center';a.fillText(i+1,x(q.x),z(q.z)+5)
  });
  a.save();a.translate(x(p.x),z(p.z));a.rotate(-p.angle);a.beginPath();a.moveTo(0,14);a.lineTo(-9,-10);a.lineTo(0,-6);a.lineTo(9,-10);a.closePath();a.fillStyle='#7dffed';a.fill();a.strokeStyle='#00151c';a.stroke();a.restore()
 }
 const btn=(id,label,on=false)=>'<button data-world="'+id+'" class="'+(on?'picked':'')+'">'+label+'</button>';
 const strip=(name,arr,current)=>'<div class="wc">'+arr.map((n,i)=>btn(name+i,n,i===current)).join('')+'</div>';
 function close(){
  clearInterval(timer);if(!root)return;root.close();root.remove();root=null;scene?.clearKeys();prior?.focus({preventScroll:true})
 }
 function open(kind){
  if(!scene||!scene.game)return;
  if(!root){
   prior=document.activeElement;scene.clearKeys();root=document.createElement('dialog');root.id='districtMenu';root.setAttribute('aria-label','Dunia Brick Lab');
   document.body.append(root);root.showModal();root.oncancel=e=>{e.preventDefault();close()};
   root.onclick=e=>{const k=e.target.closest('button')?.dataset.world;if(k)click(k)};
   root.onchange=e=>{
    const old=e.target.dataset.mapkey,raw=e.target.value;
    if(!old)return;
    const m=scene.game.life.state.bindings,match=Object.keys(m).find(n=>m[n]===old)||old;
    m[match]=m[raw]||raw;m[raw]=old;scene.game.life.save();open('keys')
   }
  }
  page=kind;clearInterval(timer);
  const {city,life:l,npcs}=scene.game,{state:s}=l,{clock:c}=city;
  const title=tabs[kind]||{menu:'Brick Café',dj:'Studio DJ'}[kind];
  let body='';
  if(kind==='map'){
   if(selected<0)selected=city.locations.findIndex(o=>o.name==='Gym');
   const q=city.locations[selected];
   body='<div class="wcmap"><div><canvas width="720" height="720" id="cityView" aria-label="Peta luar"></canvas><small>▲ Leon　 <b>●</b> Petugas & kendaraan　 <em>●</em> Zombi</small></div><div><h3>'+q.name+'</h3><p>Zona '+q.group+' · '+Math.round(Math.hypot(q.x-scene.facility.player.x,q.z-scene.facility.player.z))+' m</p>'+
   btn('warp','Kunjungi',true)+btn('track','Tandai')+'<p>'+({'Gym':'Masuk lewat sisi depan. Dekati alat lalu tekan E.','Ring tinju':'Dekati tangga biru. Tekan B untuk mulai.','Brick Café':'Tekan X di kursi, lalu N untuk memesan.','Studio DJ':'E di konsol untuk musik. G untuk menari.','Kamar 22':'E di samping kasur untuk istirahat.','Motor polisi':'F untuk naik, W untuk melaju.','Motor sport':'F untuk naik, W untuk melaju.'}[q.name]||'Tekan E di dekat objek untuk berinteraksi.')+'</p><div class="wlist">'+city.locations.map((q,i)=>btn('place'+i,(i+1)+'　'+q.name,i===selected)).join('')+'</div></div></div>'
  }
  if(kind==='items')body='<h3>Perlengkapan · Shift + 1–6</h3>'+strip('eq',l.items.map(q=>q.name),l.items.indexOf(l.item))+'<p>'+l.item.name+' · '+scene.game.ammo+' / '+l.item.cap+' proyektil</p>'+btn('heal','Pakai P3K · '+s.kit);
  if(kind==='menu')body='<h3>Minuman</h3>'+strip('food',l.menu.slice(0,4))+'<h3>Dapur</h3>'+strip('meal',l.menu.slice(4))+'<p>Pesanan langsung disajikan. Tekan X di dekat kursi lalu N untuk memesan sambil duduk.</p>';
  if(kind==='dj')body='<h3>Set malam · Brick Lab</h3>'+strip('trackdj',labAudio.tracks.slice(9).map(t=>t[1]),labAudio.prefs.index-9)+btn('lights','Lampu RGB',c.lights)+btn('music','Musik',labAudio.prefs.music);
  if(kind==='stats'){
   body='<h3>'+s.mode+'　/　'+l.zone()+'　/　Gelombang '+s.wave+'</h3>'+
   Object.entries({HP:scene.game.hp,Stamina:s.stamina,Energi:s.energy,Kenyang:s.hunger,Hidrasi:s.water}).map(([n,v])=>'<label>'+n+'<meter min="0" max="100" value="'+v+'"></meter>'+Math.round(v)+'</label>').join('')+
   '<p>'+s.rep+' repetisi · '+s.exercises.length+' / 9 alat · '+s.score+' zombi dikalahkan oleh seluruh tim</p><h3>Misi · '+s.done.length+' / '+l.missions.length+'</h3><div class="wc">'+l.missions.map((n,i)=>'<span class="'+(s.done.includes(i)?'done':'')+'">'+(s.done.includes(i)?'✓ ':'○ ')+n+'</span>').join('')+'</div>';
   if(l.cafe())body+=btn('menu','Menu kafe')
  }
  if(kind==='intel'){
   body='<div class="wcmap"><canvas width="720" height="720" id="cityView"></canvas><div><h3>Jaringan pengawas</h3><p id="liveIntel"></p>'+
   city.locations.map((q,i)=>q.name.startsWith('Menara')?btn('watch'+i,q.name):'').join('')+'<p>Titik merah menunjukkan posisi zombi aktif.</p></div></div>'
  }
  if(kind==='settings'){
   body='<h3>Mode</h3>'+strip('mode',modes,modes.indexOf(s.mode))+'<h3>Populasi zombi</h3>'+strip('population',['Adaptif','Rendah','Sedang','Tinggi','Ekstrem'],['Adaptive','Low','Medium','High','Extreme'].indexOf(s.density))+
   '<h3>Waktu & cuaca</h3>'+strip('hour',city.day,c.phase)+strip('weather',city.weather,c.weather)+btn('cycle','Siklus waktu',c.cycle)+btn('heavy','Hujan & asap',c.heavy)+btn('needs','Kebutuhan Leon',s.needs)+
   '<h3>Progres di browser ini</h3>'+btn('save','Simpan posisi')+btn('restart','Mulai ulang posisi')+btn('newgame','Permainan baru')+(s.resume?btn('restore','Kembali ke posisi'):'')+'<p>Hanya progres permainan dan pengaturan yang disimpan.</p>'
  }
  if(kind==='keys'){
   const keys={w:'Maju',a:'Kiri',s:'Mundur',d:'Kanan',q:'Tembak',f:'Pukul / kendaraan',e:'Interaksi',r:'Isi ulang',g:'Joget',z:'Jongkok',x:'Duduk',t:'Gerbang',b:'Tinju / sirene'};
   body='<p>Shift lari · Spasi lompat, blok atau rem · C kamera · M denah · I inventaris · H status / klakson · N kafe · V musik · Esc keluar</p><div class="wk">'+Object.entries(keys).map(([key,n])=>'<label>'+n+'<select data-mapkey="'+key+'">'+Object.keys(keys).map(k=>'<option value="'+k+'" '+((s.bindings[k]||k)===key?'selected':'')+'>'+k.toUpperCase()+'</option>').join('')+'</select></label>').join('')+'</div>'+btn('reset','Pulihkan kontrol')
  }
  root.innerHTML='<header><b>06　/　'+title+'</b>'+btn('close','Tutup ×')+'</header><nav>'+Object.entries(tabs).map(([k,v])=>btn(k,v,kind===k)).join('')+'</nav><article>'+body+'</article>';
  const cv=root.querySelector('canvas');
  if(cv){
   const update=()=>{paint(cv,scene.facility);const text=root.querySelector('#liveIntel');if(text)text.textContent=npcs.guards.filter(q=>!q.dead).length+' personel aktif · '+(l.count||0)+' zombi · '+npcs.guards.reduce((n,w)=>n+w.shots,0)+' aksi pertahanan'};
   update();timer=setInterval(update,250);
   cv.onclick=e=>{
    const r=cv.getBoundingClientRect(),x=(e.clientX-r.x)*154/r.width-77,z=(e.clientY-r.top)*154/r.height-82;
    let d=Infinity;city.locations.forEach((q,i)=>{let m=Math.hypot(q.x-x,q.z-z);if(m<d){d=m;selected=i}});open('map')
   }
  }
 }
 function click(k){
  const {city,life:l}=scene.game,{state:s}=l,c=city.clock,n=Number(k.match(/\d+$/)?.[0]);
  if(k==='close')return close();
  if(tabs[k]||k==='menu')return open(k);
  if(k.startsWith('place')||k.startsWith('watch')){selected=n;return open('map')}
  if(k==='warp'||k==='track'||k==='restore'){
   const q=k==='restore'?s.resume:city.locations[selected];close();
   if(!scene.deck.walking())labConsole.camera('follow');
   if(k==='track')l.waypoint=q;else l.go(q);return
  }
  if(k.startsWith('food')||k.startsWith('meal')){l.consume(n+(k.startsWith('meal')?4:0));close();return}
  if(k==='newgame'){
   if(scene.game.driving||l.lock||scene.facility.player.pose){root.querySelector('[data-world=newgame]').textContent='Akhiri aktivitas dahulu';return}
   const b=root.querySelector('[data-world=newgame]');
   if(!b.dataset.ok){b.dataset.ok='1';b.textContent='Hapus progres? Klik lagi';return}
   l.reset();close();labConsole.camera('follow');return
  }
  if(k==='restart'){close();labConsole.camera('follow');l.go({x:0,z:5.9,name:'Lab utama'});return}
  if(k==='heal'&&s.kit&&scene.game.hp<100){s.kit--;scene.game.hp=Math.min(100,scene.game.hp+45)}
  if(k.startsWith('eq')){l.equip(n);close();return}
  if(k.startsWith('trackdj'))labAudio.select(n+9);
  if(k==='music')labAudio.toggle();
  if(['cycle','lights','heavy'].includes(k))c[k]=!c[k];
  if(k==='needs')s.needs=!s.needs;
  if(k==='reset')s.bindings={};
  if(k.startsWith('hour'))c.time=[7,12,17,21][n];
  if(k.startsWith('weather'))c.weather=n;
  if(k.startsWith('population'))s.density=['Adaptive','Low','Medium','High','Extreme'][n];
  if(k.startsWith('mode')){
   s.mode=modes[n];l.changed=true;l.save();
   if(n===1||n===4){close();if(n===1)showArchive();else labConsole.camera('tour');return}
  }
  l.changed=true;const saved=l.save();open(page);
  if(k==='save')root.querySelector('[data-world=save]').textContent=saved?'Tersimpan':'Penyimpanan diblokir'
 }
 return {open,close,paint,get active(){return !!root}}
})();
