"use strict";
function readingRoom(container,groups,page,render,change){
 const body=container.querySelector('.ar-body');if(!body)return;
 container._story?.disconnect();
 const tools=document.createElement('div');tools.className='docLookup';
 tools.innerHTML=`<div><input type="search" placeholder="Cari dalam 33 dokumen…" aria-label="Cari dokumen">
 <select aria-label="Filter kelompok"><option value="">Semua bagian</option>${groups.map(([n])=>`<option>${n}</option>`).join('')}</select>
 <button class="motionSwitch" aria-label="Ubah animasi"></button></div><div class="docResults" hidden></div>`;
 body.prepend(tools);
 const query=tools.querySelector('input'),category=tools.querySelector('select'),list=tools.lastElementChild;
 function results(){
  const terms=query.value.toLowerCase().trim().split(/\s+/);
  const index={uap:'topik image data dataset collection sumber kaggle augmentasi deployment github rubrik penilaian proyek',guard:'shortcut learning deteksi templat mask watermark',flow:'metode preprocessing latar belakang',quality:'cleaning kurasi augmentasi',architecture:'convnext-tiny resnet50 transfer learning',evaluation:'lime shap grad-cam++',explore:'lime shap grad-cam++',xai:'lime shap grad-cam++ stability fidelity',assets:'artefak unduhan'};
  list.hidden=!query.value&&!category.value;
  list.innerHTML=groups.flatMap(([group,items])=>Object.entries(items).map(([k,label])=>{
   if(category.value&&category.value!==group||!terms.every(t=>(label+' '+group+' '+(index[k]||'')).toLowerCase().includes(t)))return '';
   return `<button data-page="${k}">${label}</button>`
  })).join('')||'Tidak ada dokumen yang cocok.'
 }
 query.oninput=category.onchange=results;
 query.onkeydown=e=>{if(e.key==='Enter')list.querySelector('button')?.click()};
 const motion=tools.querySelector('.motionSwitch');
 function style(){body.classList.toggle('quiet',paused);motion.textContent=paused?'Aktifkan animasi':'Kurangi gerak'}
 motion.onclick=()=>{paused=!paused;syncMotion();style()};style();
 const animate=change&&!paused;
 if(animate){
  const io=new IntersectionObserver(records=>{for(const item of records)if(item.isIntersecting){
   item.target.classList.add('revealed');io.unobserve(item.target)
  }},{root:container,rootMargin:'0px 0px 40px'});
  container._story=io;
  body.querySelectorAll('section,.ar-stats,.ar-figure,.ar-flow,table').forEach(el=>io.observe(el));
  body.classList.add('newPage');
  body.querySelectorAll('.ar-flow>*,.ar-stats>*,tr,.ar-dots>div').forEach(el=>el.style.setProperty('--beat',(Array.from(el.parentNode.children).indexOf(el)%12)*42+'ms'))
 }
 if(page==='architecture'){
  body.querySelectorAll('.ar-flow').forEach(flow=>{
   const nodes=Array.from(flow.querySelectorAll('b'));
   const stage=document.createElement('details');stage.className='layerInfo';
   stage.innerHTML='<summary>Telusuri jalur fitur</summary><div></div><output></output>';
   const output=stage.querySelector('output');
   const info={'RGB 224²':'Citra disiapkan sesuai konfigurasi yang disimpan bersama bobot.','Stem 4×4':'ConvNeXt membentuk fitur awal dengan konvolusi berlangkah empat.','Blok depthwise':'Konvolusi spasial tiap kanal mendahului pencampuran kanal.','features[-1]':'Blok akhir yang dibuka pada tahap kedua dan dipakai untuk Grad-CAM++.','Stem 7×7':'ResNet membentuk fitur lewat konvolusi awal.','MaxPool':'Mengurangi ukuran spasial peta fitur.','layer1–3':'Jalur pintas membantu mempertahankan informasi antarlapisan.','layer4':'Blok residual akhir dilatih lagi pada tahap kedua.','Pooling':'Merangkum tiap kanal sebelum klasifikasi.'};
   nodes.forEach((node,i)=>{
    const b=document.createElement('button');b.type='button';b.textContent=node.textContent;
    b.onclick=()=>{for(const el of stage.querySelectorAll('button'))el.setAttribute('aria-pressed',String(el===b));
     output.textContent=(i+1)+' / '+nodes.length+' · '+(info[b.textContent]||'Kepala klasifikasi mengeluarkan sepuluh logit.')};
    stage.querySelector('div').append(b);if(i===0)b.click()
   });flow.after(stage)
  })
 }
 body.querySelectorAll('svg.ar-chart').forEach(svg=>{
  const wrap=svg.parentElement,legend=wrap.previousElementSibling;
  let scale=1,start=null;
  for(const [label,delta] of [['−',-.5],['+',.5],['1×',0]]){
   const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-label',delta<0?'Perkecil grafik':delta?'Perbesar grafik':'Ukuran asli grafik');
   b.onclick=()=>{scale=delta?clampV(scale+delta,1,4):1;
    svg.style.maxWidth=(810*scale)+'px';svg.style.width=(scale*100)+'%';svg.style.minWidth=(470*scale)+'px';
    wrap.style.maxHeight=scale===1?'none':'62vh';wrap.style.overflow='auto';wrap.style.cursor=scale>1?'grab':'auto'
   };legend.append(b)
  }
  wrap.onpointerdown=e=>{if(scale>1&&e.pointerType==='mouse'){wrap.setPointerCapture(e.pointerId);start=[e.clientX+wrap.scrollLeft,e.clientY+wrap.scrollTop]}};
  wrap.onpointermove=e=>{if(start){wrap.scrollLeft=start[0]-e.clientX;wrap.scrollTop=start[1]-e.clientY}};
  wrap.onlostpointercapture=()=>start=null
 })
}
