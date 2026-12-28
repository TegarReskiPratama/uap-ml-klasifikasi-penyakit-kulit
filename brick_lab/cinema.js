// Navigasi pembuka hanya di peramban. Aktifkan WebGL saat lab dimasuki.
const entry=$('entry');
const stops=['01-upload','02-models','03-xai','04-report'];
stops.forEach((file,i)=>{
 const button=document.createElement('button');
 button.dataset.dest=String(i);
 button.className='stopTile';
 button.innerHTML='<img src="assets/'+file+'.png" alt="" fetchpriority="low" decoding="async">'+
  '<span class="stopText"><small>STASIUN 0'+(i+1)+'</small><strong>'+names[i]+'</strong></span>'+
  '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M3 17 17 3M4 3H17V16"/></svg>';
 $('shortcuts').append(button)
});
for(let i=0;i<19;i++){
 const mote=document.createElement('i');
 mote.style.cssText='left:'+(31+i*41%68)+'%;animation-duration:'+(8+i%6)+'s;animation-delay:-'+(i*1.74)+'s';
 $('dust').append(mote)
}
function syncMotion(){
 entry.classList.toggle('hold',paused);
 const b=$('motion');
 b.title=paused?'Putar animasi':'Jeda animasi';
 b.setAttribute('aria-label',b.title);
 b.querySelector('path').setAttribute('d',paused?'M5 3 20 12 5 21Z':'M6 4h4v16H6zM14 4h4v16h-4z');
 scene?.pause(paused);updateBar()
}
function setTeam(show){
 entry.classList.toggle('team',show);
 entry.querySelector('.mainTake').hidden=show;
 entry.querySelector('.teamTake').hidden=!show;
 for(const b of entry.querySelectorAll('nav button')){
   if(b.dataset.dest===(show?'team':'start'))b.setAttribute('aria-current','page');
   else b.removeAttribute('aria-current')
 }
}
function returnToDeck(){
 stopTour();menu(false);
 room.hidden=true;scene?.visibility();
 entry.hidden=false;entry.inert=false;entry.classList.remove('below');
 setTeam(false);syncMotion();entry.scrollTop=0;
 entry.querySelector('.insignia').focus({preventScroll:true})
}
function enterRoom(){
 if(entry.hidden)return;
 entry.hidden=true;room.hidden=false;
 if(!scene&&!failed)boot();
 scene?.pause(paused);scene?.visibility()
}
function leaveReader(){
 archive.hidden=true;archive.replaceChildren();
 entry.classList.remove('below');entry.inert=false;
 room.hidden=!entry.hidden;scene?.visibility();
 prevFocus?.focus({preventScroll:true});scene?.updateScreens()
}
entry.addEventListener('click',e=>{
 const b=e.target.closest('[data-dest]');if(!b||!data)return;
 const key=b.dataset.dest;
 if(key==='start'||key==='team')return setTeam(key==='team');
 if(key==='research')return showArchive();
 if(key==='tour')return startTour();
 if(key==='professor'||key==='guard'){
  enterRoom();
  if(failed){returnToDeck();$('noGpu').hidden=false;return}
  if(lite)lightMode(false);
  go(-1,false,key==='professor'?0:2);
  if(key==='guard')$('inspectHunter').click();
  return
 }
 go(key==='lab'?-1:Number(key));
 if(key==='lab')$('home').focus()
});
$('backToDeck').onclick=returnToDeck;
$('motion').onclick=()=>{paused=!paused;syncMotion()};
$('changeGuard').onclick=()=>{
 scene?.alternateGuard();
 const b=$('changeGuard');b.textContent=b.textContent==='Penjaga R-07'?'Pemburu':'Penjaga R-07'
};
$('inspectHunter').onclick=()=>{
 const btn=$('inspectHunter'),on=btn.getAttribute('aria-pressed')!=='true';
 btn.setAttribute('aria-pressed',String(on));btn.textContent=on?'Lihat arena':'Potret 3D';
 scene?.portrait(on)
};
reduced.addEventListener('change',()=>{paused=reduced.matches;syncMotion()});
syncMotion();
post('componentReady',{apiVersion:1});
post('setFrameHeight',{height:window.screen.availHeight||800});
