"use strict";
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(key,label,cls='',off=false)=>`<button data-act="${key}" class="${cls}" ${off?'disabled':''}>${label}</button>`;
const pick=(id,label,opts,val)=>`<label>${label}<select id="${id}">${opts.map(([k,v])=>`<option value="${esc(k)}" ${String(val)===String(k)?'selected':''}>${esc(v)}</option>`).join('')}</select></label>`;
const picture=(img,caption,overlay='')=>`<figure><div class="image"><img alt="${esc(caption)}" src="${img}">${overlay?`<img class="overlay" alt="Peta kontribusi" src="${overlay}" style="opacity:${opacity/100}">`:''}</div><figcaption>${esc(caption)}</figcaption></figure>`;
const archs=['CN','RN'],methods=['SHAP','Grad-CAM++','LIME'],list=s=>s==='both'?archs:[s];
const options=as=>[...as.map(a=>[a,a==='CN'?'ConvNeXt-Tiny · CN-O2':'ResNet50 · RN-O2']),...(as.length===2?[['both','Bandingkan kedua model']]:[])];
const allowed=()=>archs.filter(a=>data.health.models[a]?.ready&&(data.health.models[a].calibrated||data.health.demo));
const accepts=i=>archs.filter(a=>i?.results[a]?.status==='accepted');
function resetSelection(){target=undefined;method='Grad-CAM++';budget='Cepat';xModel=accepts(current())[0]||'CN';opacity=65;fileReady=false}
function selection(){
 const all=items();if(!all.length)return '';
 if(all.length===1)return `<p class="micro">ID sesi foto　${esc(all[0].id)}　 /　 ${status(all[0].status)}</p>`;
 const uniq=[...new Set(all.map(i=>i.status))],shown=all.filter(i=>filter==='all'||i.status===filter);
 if(!shown.length){filter='all';return selection()}
 const states=uniq.map(k=>[k,status(k)+' · '+all.filter(i=>i.status===k).length]);
 return `<p class="muted">${states.map(s=>s[1]).join('　 /　 ')}</p><div class="row">${pick('filter','Status',[['all','Semua · '+all.length],...states],filter)}
 ${pick('photo','Foto aktif',shown.map(i=>[i.id,'Foto '+(all.indexOf(i)+1)+' · '+status(i.status)]),current()?.id)}</div>`
}
function domainDetails(){
 const d=data.research.domain;if(!d)return '';
 return `<details><summary>Batas pemeriksaan gambar asing</summary><p class="muted">Uji tambahan pada 1.964 foto validasi terpisah dan 400 foto Open Images dari kelompok bangunan, fauna, kendaraan, serta vegetasi.</p>
 ${archs.map(a=>{const m=d.models[a].combined;return `<p class="muted"><b>${a}-O2</b> · AUROC ${num(m.auroc_ood,5)} (positif = asing). Salah terima ${m.false_accept_ood}/400. Salah tolak ${m.false_reject_id}/1.964. Cakupan ${pct(m.coverage)}. Akurasi pada foto dalam domain yang diterima ${pct(m.accuracy_accepted_id)}.</p>`}).join('')}
 <p class="muted">Kulit sehat dan kondisi di luar sepuluh kelas belum diuji. Gambar asing masih bisa lolos. Penolakan tidak menentukan kondisi kulit.</p></details>`
}
function intake(i){
 const health=data.health, available=allowed();
 if(!available.includes(model)&&!(model==='both'&&available.length===2))model=available[0]||'CN';
 const waiting=archs.filter(a=>health.models[a]?.downloadable);
 const action=mode==='camera'?'Buka kamera perangkat':mode==='batch'?'Pilih banyak foto':'Pilih satu foto';
 return `<div class="tabs">${[['single','Satu foto'],['batch','Banyak foto'],['camera','Kamera']].map(([k,n])=>btn('mode-'+k,n,k===mode?'on':'')).join('')}</div>
 <div class="msg">${archs.map(a=>{const r=health.models[a];return `<div class="between"><b>${a}-O2</b><span class="${available.includes(a)?'good':'muted'}">${!r?.ready?'Model belum tersedia':r.calibrated?'Terverifikasi':health.demo?'Demo berlabel':'Kalibrasi diperlukan'}</span></div>`}).join('')}
 ${waiting.length?`<p class="muted">Unduh bobot resmi sekali ke server. Waktu awal bergantung pada jaringan.</p>${waiting.map(a=>btn('prepare-'+a,'Siapkan '+a+'-O2','wide')).join('')}${waiting.length===2?btn('prepare-both','Siapkan kedua model','primary wide'):''}`:''}
 ${!available.length&&!waiting.length&&!Object.values(health.models).some(r=>r.ready)?'<p>Periksa model.pt dan config.json di models/CN atau models/RN.</p>':''}
 ${Object.values(health.models).some(r=>r.ready&&!r.calibrated)?'<p>Pemeriksaan gambar di luar cakupan belum tervalidasi.</p>':''}</div>
 ${available.length?`${pick('model','Model yang digunakan',options(available),model)}
 <p>Gunakan foto kulit yang fokus, terang merata dan tanpa identitas. Foto dikirim ke server setelah persetujuan dan diproses dalam sesi.</p>
 <p class="muted">${mode==='camera'?'Satu jepretan. Jika izin ditolak, pilih Satu foto.':(mode==='batch'?'2–10 foto · ':'')+'JPG, PNG, WebP statis · '+health.file_mb+' MiB per foto · '+health.total_mb+' MiB total.'}</p>
 ${btn('acquire',action,'primary wide')}`:''}
 ${i?`<section>${selection()}
 ${i.input?`<div class="pair">${picture(i.preview,'Pratinjau · '+i.width+' × '+i.height)}${picture(i.input,'Input RGB · 224 × 224')}</div>
 <p class="muted">${i.quality.length?esc(i.quality.join(' ')):'Tidak ada peringatan dari pemeriksaan mutu dasar.'}</p>`:`<p>${esc(i.message)}</p>`}
 ${available.length&&items().some(x=>x.input)?btn('analyze','Analisis foto'+(items().length>1?' ('+items().length+')':''),'primary wide'):''}
 ${Object.keys(i.results).length?btn('go1','Lihat hasil ›','wide'):''}${btn('clear','Hapus semua','delete')}</section>`:''}
 ${domainDetails()}<p class="muted">Heliks dan pemindai adalah properti lab. Model memproses citra kulit digital.</p>`
}
function summary(){
 const rows=data.research?.metrics?.filter(x=>data.research.selected.includes(x.tag))||[];
 return rows.length?`<section><small>ARSIP　/　TEST INTERNAL</small>
 ${rows.map(r=>`<div class="metric"><span>${r.tag} · Akurasi</span><b>${pct(r.accuracy)}</b></div><p class="micro">Macro-F1　${num(r.macro_f1,5)}　/　n = ${num(r.n,0)}</p>`).join('')}</section>`:''
}
function result(r){
 if(!r?.scores?.length)return `<section><b>${esc(r.tag)} · ${status(r.status)}</b><p>${esc(r.message)}</p></section>`;
 function bar(s,k){return `<div class="between"><span>${k+1}. ${esc(s.label)}</span><b>${pct(s.probability)}</b></div><div class="barline ${k===0?'top':''}"><div style="width:${s.probability*100}%"></div></div>`}
 return `<section><div class="between"><h2>${r.tag}</h2><small>${num(r.ms,1)} ms</small></div>
 <p class="muted">${esc(r.message)} Watermark Guard ${r.guard?'aktif':'nonaktif'}.</p>
 ${r.scores.slice(0,3).map(bar).join('')}<details><summary>Seluruh 10 kelas</summary>${r.scores.map(bar).join('')}</details></section>`
}
const noImage=()=>`<div class="msg">Belum ada hasil foto aktif. Mulai dari pemindai di stasiun 01.</div>${btn('go0','Unggah citra','primary wide')}`;
const refusal=i=>`<div class="msg warning" role="status"><h2>${esc(i.message)}</h2>${i.status==='rejected'?'Cakupan model terbatas. Coba foto lain dengan fokus dan cahaya yang baik. Penolakan tidak berarti kulit sehat.':''}</div>${btn('go0','Kembali ke pemindai','wide')}`;
function results(i){
 if(!i)return noImage()+summary()+btn('compare','Bandingkan hasil riset','wide');
 const a=accepts(i);
 if(!a.length)return selection()+(i.status==='preview'?noImage():refusal(i));
 return `${selection()}${i.status==='partial'?'<p>Perbandingan tidak lengkap.</p>':''}
 <p class="muted">Skor softmax bersifat relatif di antara sepuluh kelas. Kelas kulit sehat tidak tersedia. Waktu diukur saat prediksi CPU.</p>
 ${Object.values(i.results).map(result).join('')}
 ${a.length===2?`<p>Kelas teratas ${i.results.CN.scores[0].class_id===i.results.RN.scores[0].class_id?'sama':'berbeda'}. Skor kedua model dihitung secara terpisah.</p>`:''}
 ${btn('go2','Jelaskan prediksi ›','primary wide')}${btn('compare','Bandingkan hasil riset','wide')}${domainDetails()}`
}
function details(m){
 const legend={r2:'R² lokal',segments:'Segmen',samples:'Sampel',base_value:'Nilai dasar',residual:'Residu',min:'Min',max:'Maks',layer:'Lapisan',evals:'Evaluasi'};
 return Object.entries(m.details).map(([k,v])=>esc(legend[k]||k)+' '+(typeof v==='number'?(Number.isInteger(v)?v:num(v,6)):esc(v))).join('　·　')
}
function compareMaps(i, models, y){
 const cells=[];
 for(const m of methods){
  for(const a of models){
   const x=i.maps?.[a]?.[m];
   if(x?.status==='ok'&&x.target===y&&x.budget===budget)
    cells.push(picture(i.input,a+'-O2 · '+m,x.map));
  }
 }
 if(cells.length<2)return '';
 return '<section><h2>Perbandingan peta</h2><p class="muted">Target tetap · '+esc(data.health.labels[y])+
  '. Semua peta memakai masukan dan anggaran yang sama. Nilai warna relatif terhadap tiap peta.</p><div class="pair">'+cells.join('')+'</div></section>'
}
function explain(i){
 const aa=accepts(i);
 if(!aa.length)return (i?selection()+(i.status==='preview'?noImage():refusal(i)):noImage())+btn('xresearch','Evaluasi XAI penelitian','wide');
 if(!aa.includes(xModel)&&!(xModel==='both'&&aa.length===2))xModel=aa[0];
 if(target===undefined)target=i.results[aa[0]].scores[0].class_id;
 const outputs=list(xModel).map(a=>{
  const r=i.results[a],m=i.maps?.[a]?.[method]||i.xai?.[a];
  const y=r.scores.find(s=>s.class_id===target);
  const label=`<div class="between"><b>${r.tag} · ${r.scores[0].class_id===target?'Top-1':'Target alternatif'}</b><span>${pct(y.probability)}</span></div>`;
  if(!m||m.method!==method||m.target!==target||m.budget!==budget)return label+'<p>Belum dihitung</p>';
  if(m.status!=='ok')return label+`<p>${esc(m.message)}</p>`;
  return `<section>${label}<div class="pair">${picture(i.input,'Input asli')+picture(i.input,m.method,m.map)}</div>
  <p class="micro">${num(m.seconds,3)} dtk　·　${details(m)}</p>${btn('map-'+a,'Unduh peta PNG ↓','link')}</section>`
 }).join('');
 return `${selection()}${pick('xModel','Model',options(aa),xModel)}
 ${pick('target','Kelas target yang sama',data.health.labels.map((n,id)=>[id,id+' · '+n]),target)}
 <div class="tabs">${methods.map((m,k)=>btn('method-'+k,m,m===method?'on':'')).join('')}</div>
 ${pick('budget','Anggaran komputasi',[['Cepat','Cepat · pratinjau'],['Standar','Standar · lebih lama']],budget)}
 <p class="muted">${method==='Grad-CAM++'?'Kuning menunjukkan dukungan positif.':method==='LIME'?'LIME · '+(budget==='Cepat'?'48 sampel, 25 segmen.':'1.000 sampel, 100 segmen.'):'SHAP Partition · '+(budget==='Cepat'?32:500)+' evaluasi. Masker blur 31 × 31.'} ${method!=='Grad-CAM++'?'Merah (+) mendukung target, biru (−) menurunkan skor.':''}</p>
 ${btn('xai','Hitung '+method,'primary wide')}
 <label>Opasitas <output id="percent">${opacity}%</output><input type="range" min="0" max="100" value="${opacity}" id="opacity"></label>
 ${compareMaps(i,list(xModel),target)}${outputs}<p class="muted">Peta menunjukkan pengaruh terhadap skor. Skala tiap metode berbeda. Satu penghitungan memakai seed 42 dan tidak menentukan batas lesi.</p>
 ${btn('xresearch','Evaluasi XAI penelitian','wide')}`
}
function reports(i){
 const rows=[...items(),...data.state.history];
 const stored=i?Object.entries(i.maps).flatMap(([a,m])=>Object.values(m).map(entry=>
    a+'-O2 · '+entry.method+' · '+entry.budget+' · target '+entry.target+' ('+data.health.labels[entry.target]+')')):[];
 return `${i?selection():''}
 ${i&&i.status!=='preview'?`<section><h2>Laporan foto</h2><p>${esc(i.message)}</p>
 ${i.input?'<label><input type="checkbox" id="includeImage"> Sertakan pratinjau foto</label>':''}
 ${stored.length?'<details><summary>Target dan peta tersimpan ('+stored.length+')</summary><p class="muted">'+stored.map(esc).join('<br>')+'</p></details>':''}
 ${accepts(i).length&&stored.length?'<label><input type="checkbox" id="includeMap"> Sertakan peta XAI yang tersimpan</label>':''}
 <div class="row">${btn('pdf','Unduh PDF ↓','primary')}${btn('json','Unduh JSON ↓')}</div>
 ${btn('csv','Unduh CSV semua foto aktif ↓','wide')}
 ${reportURL&&reportID===i.id?`<a class="manualSave" style="color:#a1f6eb" href="${esc(reportURL)}" download="${esc(reportName)}">Simpan ulang ${esc(reportName)}</a>`:''}
 <p class="muted">Simpan laporan secara pribadi. Foto dan peta tidak masuk ke CSV.</p></section>`:i?noImage():''}
 ${rows.length?`<section><h2>Riwayat sesi</h2><p class="muted">Foto aktif dan hingga 10 ringkasan terdahulu. Unduhan hanya untuk foto aktif.</p>
 ${rows.map(x=>`<div class="between"><div><span class="code">${esc(x.id)} · ${new Date(x.time).toLocaleTimeString('id-ID')}</span><br>${items().includes(x)?btn('id-'+x.id,status(x.status),'link'):status(x.status)} ${esc(x.method||[...new Set(Object.values(x.maps||{}).flatMap(m=>Object.keys(m)))].join(', '))}</div>${btn('delete-'+x.id,'Hapus','delete')}</div>`).join('')}
 ${btn('clear','Hapus semua','delete wide')}</section>`:''}
 <section><h2>Laporan penelitian</h2><p>Angka agregat eksperimen asli, terpisah dari unggahan sesi.</p>
 ${btn('science','Unduh ringkasan riset CSV ↓','wide',!data.research.metrics)}${btn('demo','Mode presentasi UAP','wide')}</section>`
}
function display(reset=false){
 updateBar();if(active<0||!data)return;
 const top=panel.scrollTop;
 const busy={reset_results:'Menyiapkan pilihan model baru',prepare:'Mengunduh dan memeriksa bobot',analyze:'Memeriksa cakupan dan menghitung prediksi',xai:'Menghitung '+method+' di CPU',export:'Membuat laporan',acquire:'Membuka dialog foto',clear:'Menghapus sesi',delete:'Menghapus hasil'}[pending];
 const text=['Pilih sumber citra dan model. Tur tidak mengirim foto.','Bandingkan dua arsitektur pada foto yang sama atau tinjau hasil test di arsip.','Pilih target yang sama untuk menilai kontribusi visual.','Unduh laporan per foto atau ringkasan riset.'][active];
 panel.innerHTML=`<div class="panelTop"><small>LAB 06　/　STASIUN 0${active+1}</small>${btn('bigger',panel.classList.contains('big')?'Perkecil':'Perbesar','expand')}${btn('home','Tutup ×','close')}</div>
 <h1 tabindex="-1" id="stationTitle">${names[active]}</h1>
 <div id="jump">${['Citra','Model','XAI','Laporan'].map((n,i)=>btn('go'+i,n,active===i?'on':'')).join('')}</div>
 <p class="notice">${esc(data.notice)}</p>
 ${tour?`<div class="msg">${text} ${btn('stoptour','Hentikan tur','wide')}</div>`:''}
 ${data.error?`<div class="msg warning" role="alert">${esc(data.error)}</div>`:''}
 <div id="content">${busy?`<div role="status" class="msg"><span class="loading"></span>${busy}…</div>`:
 [intake,results,explain,reports][active](current())}</div>
 <div class="bottom">${active?btn('go'+(active-1),'‹ Sebelumnya'):btn('home','‹ Peta lab')}${active<3?btn('go'+(active+1),'Lanjut ›'):btn('home','Peta lab ›')}</div>`;
 panel.scrollTop=reset?0:top;
}
function saveResearch(){
 const d=data.research, cols=['tag','n','accuracy','macro_f1','balanced','top3','auc_ovr_macro'];
 const rows=[cols.join(','),...d.metrics.map(x=>cols.map(k=>x[k]).join(',')),'','tag,metode,n_citra,gain,rho_seed,rho_kecerahan,detik'];
 for(const x of d.xai.filter(x=>x.scope==='utama'))rows.push([x.tag,x.method,x.n_gain,x.gain,x.rho_seed,x.rho_brightness,x.seconds].join(','));
 save(new Blob(['\ufeff'+rows.join('\r\n')],{type:'text/csv;charset=utf-8'}),'riset-'+d.run+'.csv')
}
function viewID(id){currentId=id;resetSelection();display();scene?.updateScreens()}
panel.addEventListener('input',e=>{if(e.target.id==='opacity'){
 opacity=Number(e.target.value);$('percent').textContent=opacity+'%';panel.querySelectorAll('.overlay').forEach(x=>x.style.opacity=opacity/100)
}});
panel.addEventListener('change',e=>{
 const {id,value}=e.target;
 if(!['photo','filter','model','target','xModel','budget'].includes(id))return;
 stopTour();
 if(id==='filter'){filter=value;return viewID(items().find(i=>value==='all'||i.status===value)?.id)}
 if(id==='photo')return viewID(value);
 if(id==='model'){
   model=value;
   if(items().some(i=>Object.keys(i.results).length)){
    resetSelection();filter='all';
    return send('reset_results',{ids:items().map(i=>i.id)})
   }
 }
 if(id==='xModel')xModel=value;
 if(id==='target')target=Number(value);
 if(id==='budget')budget=value;
 display();scene?.updateScreens();$(id)?.focus({preventScroll:true})
});
panel.addEventListener('click',e=>{
 const id=e.target.closest('button')?.dataset.act;
 if(!id)return;
 stopTour();
 if(id==='home')return go(-1);
 if(id.startsWith('go'))return go(+id.slice(-1));
 if(id==='bigger'){panel.classList.toggle('big');display();panel.querySelector('.expand')?.focus({preventScroll:true});return}
 if(id.startsWith('mode-'))mode=id.slice(5);
 if(id.startsWith('prepare-'))return send('prepare',{models:list(id.slice(8))});
 if(id==='acquire')return send('acquire',{mode});
 if(id==='analyze')return send('analyze',{models:list(model),ids:items().map(i=>i.id),consent:true});
 if(id.startsWith('method-'))method=methods[+id.slice(-1)];
 if(id==='xai')return send('xai',{id:current().id,models:list(xModel),method,target,budget});
 if(id.startsWith('id-')){filter='all';viewID(id.slice(3));return go(1)}
 if(id.startsWith('map-')){
  const a=id.slice(4),entry=current().maps[a][method], bytes=Uint8Array.from(atob(entry.map.split(',')[1]),x=>x.charCodeAt(0));
  save(new Blob([bytes],{type:'image/png'}),a+'-O2-'+method+'-'+target+'.png');return
 }
 if(id==='demo')return showArchive('presentation');
 if(id==='compare')return showArchive('compare');
 if(id==='xresearch')return showArchive('xai');
 if(id==='science')return saveResearch();
 if(['csv','pdf','json'].includes(id))return send('export',{id:current().id,format:id,include_image:!!$('includeImage')?.checked,include_map:!!$('includeMap')?.checked});
 if(id==='clear')return send('clear');
 if(id.startsWith('delete-'))return send('delete',{id:id.slice(7)});
 display();scene?.updateScreens();panel.querySelector('[data-act="'+id+'"]')?.focus({preventScroll:true})
});
