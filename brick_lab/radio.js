"use strict";
// Dua pemutar bergantian supaya transisi area tidak memotong musik.
const labAudio=(()=>{
 const tracks=[['haven','Kaca Senyap','Ruang aman'],['circuit','Arus Dingin','Laboratorium'],
 ['raccoon','Sektor Utara','Eksplorasi R.P.D.'],['breach','Sirene Merah','Kontak zombi'],
 ['downpour','Kabut Hitam','Luar pagar'],['espresso','Meja Sudut','Brick Café'],
 ['dawn','Sebelum Fajar','Kamar istirahat'],['pursuit','Patroli Malam','Mobil polisi'],
 ['kinetic','Kinetik','Gym & ring'],['disco','Bola Cermin','Disco'],['neon','Lintasan Neon','Elektronik'],['orbit','Orbit 06','Retro']];
 const prefs={master:56,volume:44,music:false,fx:true,ambient:true,shuffle:false,repeat:false,auto:true,index:1,hud:true};
 try{Object.assign(prefs,JSON.parse(localStorage.getItem('dermalens-mix-4')||'{}'))}catch{}
 const save=()=>{try{localStorage.setItem('dermalens-mix-4',JSON.stringify(prefs))}catch{}};
 let meter,bins,ctx,master,noise,engine,hum,siren,weather,previous=-1,loaded=-1,current=0,started=false,muted=false,err='',lastTime=0,nextWind=0;
 const decks=[new Audio(),new Audio()],nodes=[],cache=new Map();
 const counts={};
 function settings(){
  if(!ctx)return;
  master.gain.setTargetAtTime(muted||document.hidden?0:prefs.master/100,ctx.currentTime,.05)
 }
 function init(){
  if(!window.AudioContext)return;
  if(!ctx){
   ctx=new AudioContext();master=ctx.createGain();
   meter=ctx.createAnalyser();meter.fftSize=64;bins=new Uint8Array(32);master.connect(meter);const limit=ctx.createDynamicsCompressor();master.connect(limit).connect(ctx.destination);
   noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);const arr=noise.getChannelData(0);
   for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1;
   for(const a of decks){
    const n=ctx.createGain();n.gain.value=0;ctx.createMediaElementSource(a).connect(n).connect(master);
    nodes.push(n);a.onended=()=>{if(decks[current]===a&&prefs.music)next(1)};
    a.onerror=()=>{err='Audio tidak termuat';redraw()}
   }
   function steady(f,type){
    const a=type?ctx.createOscillator():ctx.createBufferSource(),vol=ctx.createGain(),filter=ctx.createBiquadFilter();
    if(type){a.type=type;a.frequency.value=f}else{a.buffer=noise;a.loop=true}
    vol.gain.value=0;filter.frequency.value=type?1500:550;
    a.connect(filter).connect(vol).connect(master);a.start();return {a,vol,filter}
   }
   engine=steady(58,'sawtooth');hum=steady(76,'sine');siren=steady(600,'triangle');weather=steady(0);settings()
  }
  if(ctx.state==='suspended')ctx.resume().catch(()=>{});
  if(!started){started=true;if(prefs.music)play(prefs.index)}
 }
 function redraw(){
  const text=document.getElementById('nowPlaying');
  if(text)text.textContent=err||tracks[prefs.index].slice(1).join('  /  ');
  const b=document.getElementById('mixMusic');if(b)b.textContent=prefs.music?'Jeda musik':'Putar musik';
  const state=document.getElementById('audioDeck');if(state)state.classList.toggle('on',prefs.music);
  const a=document.getElementById('mixAuto');if(a)a.checked=prefs.auto
 }
 function fade(i,value,seconds){
  const p=nodes[i].gain;p.cancelScheduledValues(ctx.currentTime);p.setValueAtTime(p.value,ctx.currentTime);p.linearRampToValueAtTime(value,ctx.currentTime+seconds)
 }
 function play(ix){
  ix=(ix+tracks.length)%tracks.length;prefs.index=ix;err='';save();redraw();
  if(!ctx||!prefs.music)return;
  if(loaded!==ix){
   const old=current;current=1-current;fade(old,0,1.22);
   setTimeout(()=>{if(old!==current)decks[old].pause()},1330);
   if(!cache.has(ix))cache.set(ix,new URL('sound/'+tracks[ix][0]+'.mp3',document.baseURI).href);
   decks[current].src=cache.get(ix);loaded=ix
  }
  const a=decks[current];a.loop=prefs.repeat||prefs.auto;
  if(a.ended)a.currentTime=0;
  a.play().catch(e=>{if(e.name!=='AbortError'){err='Ketuk Putar untuk mengaktifkan audio';prefs.music=false;redraw()}});
  fade(current,prefs.volume/100,1.14)
 }
 function toggle(){
  init();if(!ctx)return;
  prefs.music=!prefs.music;
  if(prefs.music)play(prefs.index);
  else{fade(current,0,.14);setTimeout(()=>{if(!prefs.music)decks.forEach(a=>a.pause())},160)}
  save();redraw()
 }
 function next(dir){
  init();prefs.auto=false;prefs.music=true;
  play(prefs.index+(prefs.shuffle?1+Math.floor(Math.random()*(tracks.length-1)):dir))
 }
 function effect(name,x=0,z=0,volume=1){
  if(!ctx||!prefs.fx||muted||document.hidden||ctx.state!=='running')return;
  const power=volume/(1+.074*(x*x+z*z));if(power<.014)return;
  counts[name]=(counts[name]||0)+1;
  const pan=ctx.createStereoPanner();pan.pan.value=Math.max(-.91,Math.min(.91,x/7));pan.connect(master);
  let voices=0;
  function note(f,end,length,amp,delay=0,type='noise'){
   const t=ctx.currentTime+delay,g=ctx.createGain(),air=type==='noise',a=air?ctx.createBufferSource():ctx.createOscillator();
   if(air){
    const filter=ctx.createBiquadFilter();filter.type='bandpass';filter.frequency.setValueAtTime(f,t);filter.frequency.exponentialRampToValueAtTime(end,t+length);
    a.buffer=noise;a.connect(filter).connect(g)
   }else{a.type=type;a.frequency.setValueAtTime(f,t);a.frequency.exponentialRampToValueAtTime(end,t+length);a.connect(g)}
   g.gain.setValueAtTime(.00001,t);g.gain.exponentialRampToValueAtTime(Math.max(amp*power,.0001),t+.007);
   g.gain.exponentialRampToValueAtTime(.00001,t+length);g.connect(pan);
   voices++;a.start(t);a.stop(t+length+.008);a.onended=()=>{a.disconnect();g.disconnect();if(--voices===0)pan.disconnect()}
  }
  const material={lab:1420,metal:2690,grass:3200,paving:820,asphalt:564,mud:350};
  if(name==='bell'){note(940,936,.74,.15,0,'sine');note(1800,1802,.55,.063,.01,'sine')}
  else if(name==='eat'||name==='cheer'){note(680,1280,name==='cheer'?1.7:.37,.19)}
  else if(name.startsWith('tool')){const i=+name.slice(4);note(831+220*i,195,.19+i*.019,.31);note(224,73,.11,.18,0,'triangle')}
  else if(material[name]){
   const f=material[name]*(.9+Math.random()*.22);note(f*2,f*.5,name==='grass'?.31:.158,.37);
   note(161,68,.109,.154,.006,'sine');if(name==='mud')note(760,235,.19,.24,.04);
   if(name==='metal')note(890,860,.17,.052,0,'sine')
  }else if(name==='shot'){note(3500,340,.23,.62);note(300,64,.18,.32,0,'triangle')}
  else if(name==='bricks'||name==='reload'){for(let j=0;j<(name==='bricks'?8:3);j++){
    note(4100,910,.09,.38,j*.067);note(798+Math.random()*440,394,.065,.098,j*.066,'triangle')
  }}
  else if(name==='jump'||name==='sleep')note(141,418,.29,.094,0,'sine');
  else if(name==='land'||name==='impact'||name==='seat'){note(731,131,.195,.43);note(103,55,.193,.2,0,'triangle')}
  else if(name==='water'||name==='pour'){
   note(2400,450,name==='pour'?1.52:.32,.34);
   for(let i=0;i<5;i++)note(360+i*128,860+i*91,.097,.095,Math.random()*(name==='pour'?.96:.15),'sine');
   if(name==='pour'){note(125,118,.77,.055,0,'sawtooth');note(1530,1490,.23,.073,1.23,'sine');note(440,924,.22,.14,1.7)}
  }
  else if(name==='sip'){note(1170,470,.34,.127);note(359,165,.14,.09,.25,'sine')}
  else if(name==='cup'){note(1402,1344,.14,.09,0,'sine');note(609,180,.061,.11)}
  else if(name==='key')note(780,200,.066,.045,0,'sine');
  else if(name==='horn'){note(386,379,.58,.19,0,'sawtooth');note(297,292,.58,.14,0,'square')}
  else if(name==='door'||name==='gate'){note(1380,324,.78,.27);note(710,68,.14,.3,.61)}
  else if(name==='groan'){note(118,59,1.6,.137,0,'sawtooth');note(329,113,1.28,.25)}
  else if(name==='radio'){note(2700,750,.29,.12);note(1382,1372,.103,.062,0,'sine')}
  else note(2300,355,.26,.24)
 }
 function update(t,dt,loc,game,p){
  if(!ctx||!dt||t-lastTime<.067&&lastTime<t)return;
  lastTime=t;
  if(previous!==loc){previous=loc;if(prefs.auto&&prefs.music)play(loc)}
  const car=game?.car,driving=game?.driving&&prefs.fx,street=[2,3,4,7].includes(loc),ts=ctx.currentTime;
  const adjust=(node,x)=>node.vol.gain.setTargetAtTime(x,ts,.11);
  adjust(engine,driving&&!car.cycle?.052:0);engine.a.frequency.setTargetAtTime((car?.bike?92:45)+Math.abs(car?.v||0)*5.8,ts,.076);
  adjust(siren,driving&&car.siren?.077:0);siren.a.frequency.setTargetAtTime(737+228*Math.sin(t*6.3),ts,.05);
  adjust(hum,prefs.ambient?(street?.003:loc===1?.014:.006):0);
  adjust(weather,prefs.ambient?(street?.097:loc===5?.025:.014):0);
  weather.filter.frequency.value=street?1060+387*Math.sin(t*.9):loc===5?2200:429;
  if(t>nextWind&&prefs.ambient&&game){
   nextWind=t+3.7+Math.random()*3;
   const z=game.actors.filter(w=>w.zed&&!w.dead).sort((a,b)=>a.pos.distanceToSquared({x:p.x,y:0,z:p.z})-b.pos.distanceToSquared({x:p.x,y:0,z:p.z}))[0];
   if(z&&street)effect('groan',z.pos.x-p.x,z.pos.z-p.z,.68);
   if(loc===2)effect('radio',1,2,.46);
   if(loc===5)effect('pour',3,1,.24);
   if(loc===1)effect('key',2,2,.47)
  }
 }
 function html(){
  return '<p id="nowPlaying"></p><div class="modes mix"><button data-snd="prev">‹</button><button id="mixMusic" data-snd="toggle">Putar</button><button data-snd="next">›</button></div>'+
   [['master','Volume utama'],['volume','Volume musik'],['auto','Ikuti lokasi'],['shuffle','Acak'],['repeat','Ulangi trek'],['fx','Efek suara'],['ambient','Suara lingkungan'],['hud','Informasi pemain']].map(([k,label])=>
    '<label>'+label+(typeof prefs[k]==='boolean'?'<input type="checkbox" data-mix="'+k+'" id="mix'+(k==="auto"?'Auto':k)+'" '+(prefs[k]?'checked':'')+'>':'<input type="range" min="0" max="100" data-mix="'+k+'" value="'+prefs[k]+'">')+'</label>').join('')+
   '<div class="modes">'+tracks.map(([file,n,m],i)=>'<button data-snd="'+i+'">'+n+'<small>'+m+'</small></button>').join('')+'</div>'
 }
 function bind(root){
  redraw();
  for(const b of root.querySelectorAll('[data-snd]'))b.onclick=()=>{
   const k=b.dataset.snd;init();if(k==='toggle')toggle();else if(k==='next'||k==='prev')next(k==='next'?1:-1);
   else{prefs.auto=false;prefs.music=true;play(+k)}
  };
  for(const box of root.querySelectorAll('[data-mix]'))box.oninput=()=>{
   init();const k=box.dataset.mix;prefs[k]=box.type==='checkbox'?box.checked:+box.value;
   if(k==='shuffle'&&prefs.shuffle)prefs.auto=false;
   if(k==='auto'&&prefs.auto)play(previous<0?1:previous);
   if(ctx){settings();decks[current].loop=prefs.repeat||prefs.auto;fade(current,prefs.music?prefs.volume/100:0,.12)}
   save();redraw()
  }
 }
 for(const key of ['pointerdown','keydown'])window.addEventListener(key,e=>{if(e.isTrusted)init()},{capture:true,once:true});
 document.addEventListener('visibilitychange',()=>{settings();if(ctx)(document.hidden?ctx.suspend():ctx.resume()).catch(()=>{})});
 window.addEventListener('pagehide',e=>{if(!e.persisted){decks.forEach(a=>a.pause());ctx?.close()}});
 return {select(ix){init();prefs.music=true;prefs.auto=false;play(ix)},
  beat(){if(!meter||!prefs.music)return 0;meter.getByteFrequencyData(bins);return (bins[0]+bins[1])/510},
  effect,update,html,bind,toggle,next,prefs,tracks,counts,init,save,redraw,
  mute(state){muted=state;settings()},get status(){return {enabled:prefs.music,index:loaded,playing:!decks[current].paused,position:decks[current].currentTime,error:err}}}
})();
