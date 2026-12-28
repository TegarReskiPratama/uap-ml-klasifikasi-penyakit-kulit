"use strict";
const $=id=>document.getElementById(id), names=['Unggah citra','Hasil model','Analisis XAI','Laporan'];
const panel=$('panel'), room=$('room'), archive=$('archive');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let scene, active=-1, watch=-1, data, pending='', request='', ticket='', currentId,
    fileReady=false, version=-1, paused=reduced.matches, lite=false, failed=false,
    tourTimer=0, tour=false, method='Grad-CAM++',budget='Cepat',target,model='CN',
    xModel='CN', opacity=65,mode='single',filter='all', prevFocus;
const status=k=>({preview:'Pratinjau',accepted:'Diterima',rejected:'Ditolak',blocked:'Ditahan',error:'Gagal',partial:'Sebagian',duplicate:'Duplikat'}[k]||'Belum ada hasil');
const num=(n,d=2)=>Number(n).toLocaleString('id-ID',{maximumFractionDigits:d,minimumFractionDigits:d});
const pct=n=>num(n*100)+'%';
const items=()=>data?.state?.items||[], current=()=>items().find(x=>x.id===currentId) || items()[0];
const buttons=names.map((name,i)=>{
 const b=document.createElement('button');b.innerHTML=`<i>0${i+1}</i>${name}<span>›</span>`;
 b.onclick=()=>go(i);$('spots').append(b);return b
});
const api={$,buttons,go,current,status,pct,pts:[[-4.55,-3],[4.55,-3],[-4.55,3],[4.55,3]],
 frozen:()=>room.hidden||!archive.hidden||lite,onLoss:()=>{failed=true;lightMode(true)},
 get method(){return method},get pending(){return pending},get fileReady(){return fileReady},
 mapFor(m=method){const a=xModel==='both'?'CN':xModel;
 const x=current()?.maps?.[a]?.[m];return x&&x.target===target&&x.budget===budget?x:null}};
function boot(){
 if(!scene&&!failed){try{scene=buildRoom(api)}catch(e){console.error('WebGL',e.message);$('busy3D').hidden=true;failed=true;room.querySelector('canvas')?.remove()}}
 lightMode(failed||lite)
}
function lightMode(v){
 labConsole.close();labConsole.stop();lite=v||failed;room.classList.toggle('lite',lite);
 $('light').textContent=failed?'2D aktif':lite?'Mode 3D':'Mode ringan';$('light').disabled=failed;
 for(const id of ['follow0','guard','follow1','pause'])$(id).disabled=lite;
 if(lite&&watch>=0)go(-1);
 if(lite)$('busy3D').hidden=true;
 scene?.select(active,watch);scene?.visibility();scene?.updateScreens();updateBar()
}
function post(type,extra={}){parent.postMessage({isStreamlitMessage:true,type:'streamlit:'+type,...extra},'*')}
function send(type,params={}){
 if(pending||!data)return;
 const id=crypto.randomUUID?.()||String(Date.now())+'-'+Math.floor(Math.random()*100000);
 const value={...params,event_id:id,request_id:id,type,station:active+1};
 pending=type;request=id;data.error='';scene?.updateScreens();display()
 post('setComponentValue',{value,dataType:'json'})
}
function updateBar(){
 labConsole.refresh();
 const h=Object.values(data?.health?.models||{});
 const msg=watch>=1?'Simulasi fiksi B-07':pending?'Memproses':h.some(m=>m.ready&&m.calibrated)?'Model siap':h.some(m=>m.ready)?'Kalibrasi belum tersedia':'Mode riset';
 $('status').textContent=msg;
 $('hint').textContent=watch>=1?'Arena fiksi · Terpisah dari penelitian':failed?'WebGL tidak tersedia · Denah 2D':lite?'Denah 2D':'Demonstrasi akademik';
 $('footnote').textContent=tour?'Tur lab　 /　 0'+(active+1)+' dari 04':watch<0?'Pilih stasiun 01–04　 /　 Esc untuk kembali':'Esc untuk kembali';
 $('tour').textContent=tour?'Hentikan tur':'Tur lab';$('pause').textContent=paused?'▶　Putar':'Ⅱ　Jeda';
 $('terminal').hidden=$('spots').hidden=active>=0||watch>=0;
 room.classList.toggle('atMap',active<0&&watch<0);
 $('hud').hidden=watch<1;$('cam').hidden=watch!==0;$('cam').textContent='Profesor  /  01';
 for(const id of ['follow0','follow1','guard'])$(id).classList.toggle('on',watch===['follow0','follow1','guard'].indexOf(id))
}
function stopTour(){clearTimeout(tourTimer);tour=false;updateBar()}
function startTour(){
 if(tour){stopTour();display();return}
 tour=true;go(0,true)
}
function menu(open){$('controls').classList.toggle('open',open);$('menu').setAttribute('aria-expanded',String(open))}
function go(i,auto=false,viewer=-1){
 labConsole.close();labConsole.stop();enterRoom();
 if(failed&&viewer>=0)viewer=-1;
 const from=active;
 $('actorTools').hidden=viewer!==2||lite;$('inspectHunter').setAttribute("aria-pressed","false");$('inspectHunter').textContent="Potret 3D";
 if(!auto)stopTour();
 menu(false);archive.hidden=true;room.hidden=false;
 active=i;watch=viewer;scene?.select(i,watch);panel.classList.toggle('show',i>=0);
 panel.inert=i<0;panel.classList.remove('big');updateBar();display(true);
 if(!auto){
   if(active>=0)$('stationTitle')?.focus({preventScroll:true});
   else if(from>=0)buttons[from].focus();else if(watch>=0)$('home').focus()
 }
 // Navigasi lokal. Stasiun saat ini dikirim bersama tindakan yang perlu server.
 if(auto){clearTimeout(tourTimer);tourTimer=setTimeout(()=>{if(tour) i<3?go(i+1,true):go(-1)},6800)}
}
function showArchive(page='home'){
 labConsole.close();menu(false);stopTour();prevFocus=document.activeElement;archive.hidden=false;room.hidden=true;
 scene?.visibility();entry.inert=true;entry.classList.add('below');
 function close(st){
    leaveReader();if(st===1)go(0)
 }
 if(!data?.research?.metrics||!window.mountArchive){
    archive.innerHTML='<div class="error"><h2>Arsip belum tersedia</h2>Periksa data/public/research.json dan jalankan tools/prepare_assets.py. <button>Kembali ke lab</button></div>';
    archive.querySelector('button').onclick=()=>close();return
 }
 window.mountArchive(archive,data.research,close,page,data.health,!entry.hidden);archive.scrollTop=0;
 archive.querySelector('button')?.focus({preventScroll:true})
}
let reportURL='',reportName='',reportID='';
function forgetReport(){
 if(reportURL)URL.revokeObjectURL(reportURL);
 reportURL=reportName=reportID=''
}
function save(blob,name,report=false){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;
 if(report){
  forgetReport();reportURL=a.href;reportName=name;reportID=current()?.id
 }else setTimeout(()=>URL.revokeObjectURL(a.href),10000);
 document.body.append(a);a.click();a.remove();
 fileReady=true;scene?.printReady();scene?.updateScreens()
}
function receive(args){
 const first=!data;const changed=version!==args.version;
 // Jika sesi Streamlit terputus, hapus hasil klien yang tidak lagi berlaku.
 if(!first && version>0 && args.version===0 && !args.reply){
   pending='';currentId=undefined;ticket='';filter='all';
   args.error='Sesi server dimulai ulang. Unggah kembali foto untuk melanjutkan.';
 }
 if(pending&&args.reply!==request)return;
 const op=pending;pending='';data=args;version=args.version;
 if(first){
  const [,sub]=data.brand.split(' / ');document.title=data.brand;
  $('brand').textContent='DERMA LENS';
  $('labname').textContent='/　'+sub.toUpperCase().replace(' 06',' / 06');
  entry.inert=false;if(data.station)go(data.station-1);window.focus()
 }
 if(!changed&&!op)return;
 if(op!=='export'){fileReady=false;forgetReport()}
 if(!items().some(i=>i.id===currentId)||op==='analyze'||op==='reset_results'){
  currentId=current()?.id;resetSelection();filter='all';
 }
 if(data.download&&op==='export'&&ticket!==args.reply){
  const {name,mime,data:encoded}=data.download;
  const bytes=Uint8Array.from(atob(encoded),x=>x.charCodeAt(0));
  save(new Blob([bytes],{type:mime}),name,true);ticket=args.reply;delete data.download
 }
 if(op==='clear'){currentId=undefined;model='CN';mode='single';resetSelection()}
 if(op==='analyze'&&!data.error&&active===0)go(1);
 else display(op==='xai'||op==='clear'||op==='delete');
 scene?.updateScreens();updateBar()
}
window.addEventListener('message',e=>{
 if(e.source!==parent||e.data?.type!=='streamlit:render')return;
 receive(e.data.args)
});
$('menu').onclick=()=>menu(!$('controls').classList.contains('open'));
$('home').onclick=()=>go(-1);$('tour').onclick=()=>{menu(false);startTour()};
$('archiveTop').onclick=$('terminal').onclick=()=>showArchive();
$('pause').onclick=()=>{paused=!paused;syncMotion();menu(false)};
$('light').onclick=()=>{menu(false);lightMode(!lite)};
$('follow0').onclick=()=>go(-1,false,0);
$('guard').onclick=()=>go(-1,false,2);
$('follow1').onclick=()=>{if(watch===1)scene?.changeVariant();go(-1,false,1)};
$('switch').onclick=()=>{scene?.changeVariant();go(-1,false,1)};
window.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return;
 if(e.key==='Escape'){
   if(!archive.hidden){leaveReader();return}
   if(!entry.hidden){setTeam(false);return}
   if($('controls').classList.contains('open')){menu(false);$('menu').focus();return}
   go(-1);return
 }
 if(!archive.hidden||e.target.matches('input,select,textarea,[contenteditable=true]'))return;
 if(/^[1-4]$/.test(e.key))go(+e.key-1)
});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&tour){stopTour();display()}});
window.addEventListener('pagehide',e=>{if(!e.persisted){forgetReport();clearTimeout(tourTimer);scene?.dispose()}});
