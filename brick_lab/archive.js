/* Arsip ilmiah lokal. Semua tindakan di dalam pembaca berlangsung di browser. */
window.mountArchive = function mountArchive(container, research, onClose, startPage, health, fromDeck) {
  "use strict";
  const $ = q=>container.querySelector(q);
  const esc = x=>String(x??'NA').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const r=research;
  if (!r?.metrics?.length || !r?.xai?.length) {
    container.innerHTML='<div class="ar"><div class="ar-body"><h2>Arsip belum tersedia</h2><p>Pengelola perlu memeriksa data/public/research.json dan menjalankan tools/prepare_assets.py.</p><button>Kembali ke lab</button></div></div>';
    $('button').onclick=()=>onClose(); return;
  }
  const title="Klasifikasi Penyakit Kulit Menggunakan Arsitektur ConvNeXt-Tiny dan ResNet50 dengan Explainable Artificial Intelligence";
  const campus="UAP Praktikum Machine Learning · Informatika · Universitas Muhammadiyah Malang";
  const source="https://www.kaggle.com/datasets/ismailpromus/skin-diseases-image-dataset/data";
  const groups=[
    ["Ikhtisar riset",{home:"Beranda",uap:"Proyek dan rubrik UAP",flow:"Alur penelitian",data:"Eksplorasi dataset",quality:"Kualitas dan pembagian data",dictionary:"Kamus 10 kelas"}],
    ["Pengembangan model",{architecture:"Arsitektur",guard:"Watermark Guard",config:"Konfigurasi",training:"Riwayat pelatihan",validation:"Validasi dan checkpoint"}],
    ["Evaluasi model",{compare:"Perbandingan",class:"Kinerja per kelas",cm:"Matriks konfusi",roc:"ROC dan kalibrasi",errors:"Analisis kesalahan",sensitivity:"Sensitivitas watermark",external:"Uji eksternal"}],
    ["Explainable AI",{explore:"Eksplorasi XAI",evaluation:"Evaluasi XAI",xai:"Perbandingan XAI",time:"Stabilitas dan waktu",mass:"Atribusi watermark",gallery:"Galeri keputusan"}],
    ["Dokumentasi",{docs:"Temuan",limits:"Keterbatasan",references:"Metode dan referensi",assets:"Artefak riset",about:"Tentang penelitian",repro:"Reproduksibilitas",privacy:"Privasi dan panduan",readiness:"Validasi aplikasi",presentation:"Presentasi UAP"}]
  ];
  const pages=Object.assign({},...groups.map(g=>g[1]));
  const s={page:pages[startPage]?startPage:'home', tag:'CN-O2',mode:'Pilihan validasi',metric:'macro_f1',cls:'8',split:'lolos',measure:'f1',norm:'Jumlah',curve:'macro_f1',arch:'CN-O2',method:'Semua',priority:'Fidelity',frac:'Semua',stage:'0',step:'0',kind:'geser',contrast:'Arsitektur',cond:'Semua',trueClass:'Semua'};
  const f=(v,d=0)=>v==null||!Number.isFinite(+v)?'NA':(+v).toLocaleString('id-ID',{minimumFractionDigits:d,maximumFractionDigits:d});
  const pct=(v,d=2)=>v==null?'NA':f(100*v,d)+'%';
  const signed=(v,d=3)=>v==null?'NA':(v>0?'+':'')+f(v,d);
  const sum=(rows,key)=>rows.reduce((a,b)=>a+b[key],0);
  const by=(rows,tag)=>rows.find(a=>a.tag===tag);
  const tags=r.metrics.map(a=>a.tag), sel=r.selected, [cn,rn]=sel.map(t=>by(r.metrics,t));
  const names=r.classes.map(c=>c.short), nTest=f(cn.n), nt=sum(r.classes,'train'), nv=sum(r.classes,'validation'), all=sum(r.classes,'lolos');
  const nMaps=sum(r.coverage,'valid'), xn=r.xai[0].n_gain;
  const colors=['#B3F5FF','#FFCC4A','#8ce6be','#e6abff','#f69278','#98b0ff','#d3ef82','#fcaaef'];
  const keyNames={accuracy:'Akurasi',balanced:'Akurasi berimbang',macro_precision:'Presisi makro',macro_recall:'Recall makro',macro_f1:'Macro-F1',weighted_f1:'F1 tertimbang',top3:'Top-3',auc_ovr_macro:'AUC OvR makro',ms_per_image:'ms/citra'};
  const groupNote=`Test internal · ${nTest} citra pada split yang sama · Sel 129 dan 146`;
  const xnote=`Sel 166–174 · ${xn} citra uji unik, dua per kelas · Target label acuan · Lima seed per citra`;
  const classes=Object.fromEntries(r.classes.map(c=>[c.class_id,`${c.class_id} · ${c.short}`]));
  const link=(k,label=pages[k])=>`<button type="button" data-page="${k}">${esc(label)} <span aria-hidden="true">↗</span></button>`;
  const actions=(...ks)=>`<div class="ar-actions">${ks.map(k=>link(k)).join('')}</div>`;
  const head=(label,small='')=>`<h2>${label}</h2>${small?`<p class="ar-source">${small}</p>`:''}`;
  const section=(label,body,small='')=>`<section>${head(label,small)}${body}</section>`;
  const note=(a,b,c)=>`<div class="ar-note">${[[a,'Apa yang terlihat?'],[b,'Apa artinya?'],[c,'Apa batasnya?']].map(([t,l])=>`<p><strong>${l}</strong> ${t}</p>`).join('')}</div>`;
  const stats=(...pairs)=>`<div class="ar-stats">${pairs.map(([v,k])=>`<div><b>${esc(v)}</b><span>${esc(k)}</span></div>`).join('')}</div>`;
  const original=(id,caption='Grafik asli')=>r.figures?.includes(`figures/${id}.png`)?`<details class="ar-figure"><summary>${esc(caption)} · PNG</summary><div><button type="button" data-zoom aria-pressed="false">Perbesar</button><div class="ar-scroll" tabindex="0"><img loading="lazy" alt="${esc(caption)}" src="figures/${id}.png"></div></div></details>`:'';
  const select=(key,label,items)=>`<label>${label}<select data-select="${key}">${(Array.isArray(items)?items.map(t=>[t,t]):Object.entries(items)).map(([k,v])=>`<option value="${esc(k)}"${s[key]===String(k)?' selected':''}>${esc(v)}</option>`).join('')}</select></label>`;
  const choices=(key,items)=>`<div class="ar-seg">${items.map(k=>`<button type="button" data-set="${key}" data-value="${k}" aria-pressed="${s[key]===k}">${k}</button>`).join('')}</div>`;
  const controls=(...items)=>`<div class="ar-controls">${items.join('')}</div>`;
  const selectTag=()=>select('tag','Checkpoint',tags),selectClass=()=>select('cls','Kelas',classes);
  const mode=()=>choices('mode',['Pilihan validasi','Semua konfigurasi']);
  const activeTags=()=>s.mode==='Pilihan validasi'?sel:tags;
  const selectArch=()=>select('arch','Model',['CN-O2','RN-O2','Keduanya']);
  const selectMethod=()=>select('method','Metode',['Semua','Grad-CAM++','LIME','SHAP']);
  const tables=[];
  const sort={};
  function table(id,headers,rows,{digits=[],heat=[],desc=''}={}) {
    const index=tables.length;
    tables.push({id,headers,rows,digits,heat,desc});
    return `<div class="ar-table" data-table="${index}">${renderTable(index)}</div>`;
  }
  function renderTable(i) {
    const {id,headers,rows,digits,heat,desc}=tables[i];
    const prefs=sort[id]||{};
    if (prefs.col!==undefined) rows.sort((a,b)=>{
      const x=a[prefs.col], y=b[prefs.col];
      return prefs.dir * (typeof x==='number'&&typeof y==='number'?x-y:String(x).localeCompare(String(y),'id',{numeric:true}));
    });
    return `<div class="ar-tbar"><small>${esc(desc||`${f(rows.length)} baris · Pilih judul kolom untuk mengurutkan`)}</small><button type="button" data-csv="${i}">↓ Unduh CSV</button></div>
      <div class="ar-scroll" role="region" aria-label="${esc(id)}" tabindex="0"><table><thead><tr>${headers.map((h,j)=>`<th scope="col" aria-sort="${prefs.col!==j?'none':prefs.dir<0?'descending':'ascending'}"><button type="button" data-sort="${i}" data-column="${j}">${esc(h)} ${prefs.col===j?(prefs.dir>0?'↑':'↓'):'↕'}</button></th>`).join('')}</tr></thead>
      <tbody>${rows.map(row=>`<tr>${row.map((v,j)=>{
        let nice=digits[j]==='%'?pct(v):typeof v==='number'?f(v,digits[j]??(Number.isInteger(v)?0:5)):v;
        return `<td${heat.includes(j)&&v!=null?` style="background:rgba(43,172,168,${Math.min(.75,Math.max(0,v)*.75)})"`:''}>${esc(nice)}</td>`;
      }).join('')}</tr>`).join('')}</tbody></table></div>`;
  }
  function download(i) {
    const {id,headers,rows}=tables[i];
    const encode=v=>'"'+String(typeof v==='string'&&/^\s*[=+\-@\t\r]/.test(v)?"'"+v:v??'NA').replaceAll('"','""')+'"';
    const out=[headers,...rows].map(row=>row.map(encode).join(',')).join('\r\n');
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(['\ufeff',out],{type:'text/csv;charset=utf-8'}));
    a.download=`riset-${id}.csv`; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  }
  // Diagram SVG memakai skala numerik kontinu. Nilai asli tersedia pada tabel CSV.
  function chart(series,{xLabel,yLabel,xmin=0,xmax=1,ymin=0,ymax=1,xticks,mark,ref=false,points=true,log=false,scatter=false}) {
    const mapx=x=>58+((log?Math.log10(x):x)-xmin)/(xmax-xmin)*530;
    const mapy=y=>232-(y-ymin)/(ymax-ymin)*204;
    let svg='';
    const text=(x,y,t,anchor='middle')=>`<text x="${x}" y="${y}" text-anchor="${anchor}">${esc(t)}</text>`;
    const line=(x1,y1,x2,y2,stroke='#395361',dash='')=>`<line x1="${x1}" x2="${x2}" y1="${y1}" y2="${y2}" stroke="${stroke}" stroke-dasharray="${dash}"/>`;
    for(let i=0;i<=4;i++){
      let val=ymin+(ymax-ymin)*i/4,y=mapy(val);
      svg+=line(58,y,588,y)+text(49,y+4,f(val,2),'end');
    }
    for(const v of xticks||[0,.25,.5,.75,1])svg+=text(mapx(v),251,f(v,Number.isInteger(v)?0:2));
    svg+=text(58,15,yLabel,'start')+text(323,276,xLabel);
    if(ymin<0)svg+=line(58,mapy(0),588,mapy(0),'#fff','4 3');
    if(ref)svg+=line(58,232,588,28,'#afc5d2','5 4');
    if(mark!=null)svg+=line(mapx(mark),28,mapx(mark),232,'#fff','4 3')+text(mapx(mark),25,'★');
    series.forEach(([name,xy],i)=>{
      let color=colors[i%colors.length], coords=xy.filter(([x,y])=>x!=null&&y!=null);
      if(!scatter)svg+=`<polyline fill="none" stroke="${color}" stroke-width="2.5" ${i%2?'stroke-dasharray="6 2"':''} points="${coords.map(([x,y])=>`${mapx(x).toFixed(2)},${mapy(y).toFixed(2)}`).join(' ')}"/>`;
      if(points)coords.forEach(([x,y])=>{
        svg+=`<circle r="${scatter?6:3.6}" cx="${mapx(x)}" cy="${mapy(y)}" stroke="#081218" fill="${color}"><title>${esc(name)} · ${f(x,5)} / ${f(y,5)}</title></circle>`;
      });
    });
    return `<div class="ar-legend">${series.map(([k],i)=>`<span style="color:${colors[i%colors.length]}">${i%2?'◆':'●'} ${esc(k)}</span>`).join('')}</div><div class="ar-scroll" tabindex="0"><svg viewBox="0 0 632 288" class="ar-chart" role="img" aria-label="${esc(yLabel+' terhadap '+xLabel)}">${svg}</svg></div>`;
  }
  function dots(rows,min,max,format=v=>f(v,5),log=false){
    const x=v=>100*((log?Math.log10(v):v)-min)/(max-min);
    return `<div class="ar-dots">${rows.map(([label,val,bounds,color=0])=>`<div style="--c:${colors[color]}"><span>${esc(label)}</span><div class="ar-axis">${min<0&&!log?`<i style="left:${x(0)}%"></i>`:''}${bounds?`<b style="left:${x(bounds[0])}%;width:${x(bounds[1])-x(bounds[0])}%"></b>`:''}<em style="left:${x(val)}%"></em></div><strong>${format(val)}</strong></div>`).join('')}<div><span></span><div class="ar-ends"><span>${log?f(10**min,2):f(min,2)}</span><span>${log?f(10**max):f(max,2)}</span></div></div></div>`;
  }
  const top=(list,k,dir=1)=>[...list].sort((a,b)=>dir*(b[k]-a[k]))[0];
  function pair(){
    return stats([pct(cn.accuracy),'CN-O2 · Akurasi'],[pct(rn.accuracy),'RN-O2 · Akurasi'],[f(cn.macro_f1,5),'CN-O2 · Macro-F1'],[f(rn.macro_f1,5),'RN-O2 · Macro-F1']);
  }
  const conclusion=()=>`<p>Setelah fine-tuning, ConvNeXt-Tiny tanpa Guard memimpin kedua metrik pada ${nTest} citra uji. Macro-F1 memberi bobot sama pada tiap kelas. Akurasi lebih dipengaruhi kelas yang sering muncul.</p>`;
  const caution='Demonstrasi akademik. Hasil model tidak menggantikan diagnosis dokter.';
  const home=()=>`<div class="ar-kicker">IMAGE DATA &nbsp;/&nbsp; ${r.version} &nbsp;/&nbsp; SEED ${r.seed}</div>
    <h2 class="ar-title">${title}</h2><p class="ar-source">${campus}</p>
    <p>Di antara sepuluh kelas citra kulit yang jumlahnya timpang, arsitektur mana yang paling konsisten? Bagian citra mana yang memengaruhi skor, dan seberapa andal penjelasannya?</p>
    <div class="uapLead"><div><b>Proyek dan rubrik UAP</b><p>${f(all)} citra · ${r.classes.length} kelas · 2 arsitektur · 3 metode XAI</p></div>${link('uap','Buka ringkasan')}</div>
    ${actions('flow','data','presentation')}${section('Hasil dua checkpoint pilihan',pair()+conclusion()+actions('compare','class','xai'),groupNote)}
    ${section('Dari citra ke penjelasan',`<p>Bandingkan dua jaringan pralatih, pembukaan blok terakhir dan efek pembatasan fitur watermark. Tiga metode XAI diuji pada ${xn} citra dengan target yang sama. Heliks di laboratorium hanya dekorasi. Model menerima citra RGB.</p>${actions('architecture','training','guard','limits')}`)}`;


  const pipeline=[
    ['Sumber','Arsip Kaggle','Baca folder berdasarkan ID label ekspor.',`${f(sum(r.classes,'arsip'))} citra`, 'Cocokkan jumlah dan nama kelas sebelum audit.','data'],
    ['Audit','Berkas citra','Periksa keterbacaan, dimensi dan SHA-256.','Inventaris dan sidik isi','Hash yang sama perlu ditinjau sebelum pembagian.','quality'],
    ['Pembersihan','Inventaris','Keluarkan duplikat eksak dan konflik label.',`${f(all)} citra lolos`,'Periksa total per kelas sebelum mencari kemiripan.','quality'],
    ['Pengelompokan','Citra lolos','Gabungkan kandidat pHash berjarak Hamming ≤ 4 serta ID yang tersedia.',`${f(r.audit.groups)} grup`,'Jaga kemungkinan foto serupa tetap dalam satu bagian.','quality'],
    ['Pembagian','Grup dan kelas','Alokasikan grup utuh mendekati 70 / 15 / 15.',`${f(nt)} latih, ${f(nv)} validasi, ${nTest} test`,'Periksa irisan sebelum mempelajari detektor.','quality'],
    ['Watermark','Bagian latih','Kalibrasi templat dan cermin, lalu kunci ambang.','Mask kandidat dan Guard','Ukur area sinyal yang turut tertutup sebelum eksperimen.','guard'],
    ['Praproses','Foto terpilih','Koreksi EXIF, ubah ke RGB, ubah ukuran dan normalisasi.','Tensor 3 × 224 × 224','Batasi augmentasi pada latih agar validasi sebanding.','config'],
    ['Pelatihan','Bobot ImageNet dan tensor','Latih kepala, lalu buka blok terakhir pada tiap jalur.','Delapan konfigurasi','Periksa kurva dan garis keturunan bobot sebelum seleksi.','training'],
    ['Seleksi','Metrik validasi','Urutkan macro-F1 menurun, lalu loss menaik.',sel.join(' dan '),'Pilih per arsitektur tanpa memakai hasil test.','validation'],
    ['Penguncian','Konfigurasi terpilih','Bekukan daftar model, protokol dan urutan ID uji.',`Sidik split ${r.split}…`,'Cocokkan kunci dan urutan antarcheckpoint sebelum perbandingan.','repro'],
    ['Evaluasi','Label dan probabilitas uji','Hitung metrik serta bootstrap berpasangan per grup.','Skor dan interval kepercayaan','Tinjau pola salah klasifikasi untuk membatasi interpretasi.','compare'],
    ['XAI','Subset seimbang dan label acuan','Bandingkan tiga metode pada target tetap.',`${f(nMaps)} peta dasar valid`,'Periksa pasangan lengkap dan kontrol acak sebelum menafsirkan hasil.','evaluation'],
    ['Ekspor CPU','Checkpoint pilihan','Simpan parameter, buffer Guard dan kontrak praproses.','Dua paket FP32','Periksa kesamaan Top-1 dan galat numerik setelah memuat ulang.','assets'],
    ['Aplikasi','Satu foto berizin','Periksa mutu, kesiapan model dan cakupan. Tampilkan hasil hanya bila diterima.','Prediksi sesi atau alasan penahanan','Pisahkan unggahan dari pengukuran test yang telah selesai.','privacy']
  ];
  function flow(){
    const [name,input,process,output,check,dest]=pipeline[+s.step];
    return `<p>Pilih tahap untuk memeriksa aliran bukti. Saat memakai aplikasi, foto baru hanya melalui tahap akhir.</p>
      <div class="ar-flow">${pipeline.map(([k],i)=>`<button data-set="step" data-value="${i}" aria-pressed="${i===+s.step}">${String(i+1).padStart(2,'0')} · ${k}</button>`).join('<span aria-hidden="true">→</span>')}</div>
      ${section(name,`<dl>${[['Masukan',input],['Prosedur',process],['Keluaran',output],['Pemeriksaan dan alasan',check]].map(([a,b])=>`<dt>${a}</dt><dd>${b}</dd>`).join('')}</dl>`+link(dest))}`;
  }
  function distribution(){
    const labels={arsip:'Arsip',lolos:'Lolos',train:'Latih',validation:'Validasi',test:'Test'};
    const largest=top(r.classes,s.split),smallest=top(r.classes,s.split,-1);
    return `${controls(select('split','Bagian data',labels))}${section('Distribusi citra',dots(r.classes.map(a=>[a.short,a[s.split]]),0,Math.ceil(largest[s.split]/100)*100,v=>f(v))+
      note(`${largest.short} memuat ${f(largest[s.split])} citra, ${smallest.short} ${f(smallest[s.split])}.`,`Rasionya ${f(largest[s.split]/smallest[s.split],1)} kali. Bandingkan akurasi dengan macro-F1 untuk melihat pengaruh ketimpangan.`,`Jumlah citra tidak menyatakan jumlah pasien atau prevalensi penyakit.`)+original('01_distribusi','Jumlah kelas, resolusi dan rasio sisi'),`Sel 18 dan 26 · ${labels[s.split]} · ${f(sum(r.classes,s.split))} citra`)}
      ${dictionary()}`;
  }
  const dictionary=()=>section('Indeks kelas keluaran',`<p>Nama lengkap mengikuti urutan kelas pada config.json. Beberapa label menggabungkan lebih dari satu kondisi. Kelas sehat tidak tersedia.</p>`+
    table('distribusi',['ID','Singkatan','Label keluaran','Arsip','Lolos','Latih','Validasi','Test','Bobot CE'],r.classes.map(a=>[a.class_id,a.short,a.kelas,a.arsip,a.lolos,a.train,a.validation,a.test,a.weight]))+
    original('03_split','Jumlah dan proporsi per kelas')+actions('quality','class'),`Sel 18, 26 dan 69 · ${f(all)} citra lolos`);
  const quality=()=>stats([f(sum(r.classes,'arsip')),'Diperiksa'],[f(r.audit.exact_duplicate),'Duplikat eksak'],[f(r.audit.label_conflict),'Konflik label'],[f(all),'Citra lolos'])+
    section('Pemisahan berbasis grup',`<p>SHA-256 menemukan isi identik. pHash dengan jarak Hamming ≤ 4 menghasilkan ${f(r.audit.candidates)} pasangan kandidat. Pengelompokan membentuk ${f(r.audit.groups)} grup, yang terbesar berisi ${f(r.audit.largest)} citra.</p>`+
    stats([f(nt),'Latih'],[f(nv),'Validasi'],[nTest,'Test'])+table('irisan',['Bagian A','Bagian B','ID beririsan','SHA-256 beririsan','Grup beririsan'],r.overlap.map(a=>[a.split_a,a.split_b,a.image_id,a.sha256,a.group_id]))+
    note('Ketiga pasangan split memiliki irisan nol untuk ID, hash dan grup.','Foto dalam satu grup tetap bersama.','Tanpa ID pasien lengkap, kebocoran tingkat pasien masih mungkin. Modalitas terverifikasi untuk 0 citra test. Proksi klinis dan dermoskopi bercampur dengan komposisi kelas.')+original('03_split','Pembagian mendekati 70 / 15 / 15'),`Sel 18–27 · Split ${r.split}…`)+actions('config','errors');
  const architecture=()=>`<p>Kedua backbone membawa fitur ImageNet. ConvNeXt-Tiny mengolah kanal dengan konvolusi depthwise dan LayerNorm. ResNet50 memakai bottleneck residual dan BatchNorm. Kedua kepala menghasilkan sepuluh logit.</p>`+
    [['CN','ConvNeXt-Tiny',['RGB 224²','Stem 4×4','Blok depthwise','features[-1]','Pooling','classifier']],['RN','ResNet50',['RGB 224²','Stem 7×7','MaxPool','layer1–3','layer4','Pooling','fc']]].map(([k,name,labels])=>section(name,
      `<div class="ar-flow">${labels.map(t=>`<b class="${['classifier','fc'].includes(t)?'ar-amber':['features[-1]','layer4'].includes(t)?'ar-ice':''}">${t}</b>`).join(' → ')}</div>
      <p>Tahap 1 membuka <strong class="ar-amber">${labels.at(-1)}</strong>. Tahap 2 juga membuka <strong class="ar-ice">${k==='CN'?'features[-1]':'layer4'}</strong>. Grad-CAM++ memakai ${k==='CN'?'backbone.features[-1]':'backbone.layer4[-1]'}.</p>`+
      stats([f(r.params.find(a=>a.model===k).total),'Parameter total'],...r.params.filter(a=>a.model===k).map(a=>[f(a.dilatih),'Dilatih tahap '+a.tahap]),[f(by(r.reload,k+'-O2').size_MiB,1)+' MiB','Ekspor FP32']),'Sel 61–73 dan 195 · Parameter per konfigurasi')).join('')+actions('config','guard');
  function guard(){
    const val=r.wm.find(a=>a.split==='validation'), detected=sum(r.prevalence,'detected');
    return `<p>Dua templat dari data latih dibandingkan dengan templat cermin untuk mengkalibrasi skor. Ambang rendah 0,30 dan tinggi 0,48 dikunci sebelum audit test. OCR nonaktif. Guard memproyeksikan mask ke fitur awal sambil menjaga piksel masukan asli.</p>`+
      stats([`${f(detected)} / ${f(all)}`,'Deteksi otomatis'],[`${f(sum(r.prevalence.filter(a=>a.split==='test'),'detected'))} / ${nTest}`,'Deteksi test'])+
      section('Apa yang ikut tertutup?',stats([pct(val.guard_area),'Luas Guard'],[pct(val.fully_covered,0),'Mask tercakup penuh'],[pct(val.salient_covered),'Piksel menonjol tercakup'])+
        note(`Seluruh ${f(val.detected)} mask kandidat validasi tercakup.`,`Sebagian sinyal lesi mungkin ikut hilang. Kedua checkpoint pilihan memakai fitur asli.`,`${r.internal.resolved} dari ${r.internal.sampled} sampel memiliki label manual yang jelas. Presisi, recall detektor dan IoU terhadap acuan manual bernilai NA.`)+
        original('wm_coverage','Cakupan Guard pada data latih dan validasi')+original('prevalensi_watermark','Prevalensi kandidat watermark per kelas dan split')+actions('sensitivity','mass'),`Sel 49, 56, 62, 64 dan 126 · ${f(val.n_groups)} grup untuk saliensi validasi`);
  }
  const config=()=>section('Empat jalur pelatihan',
    `<p>CN menandai ConvNeXt-Tiny, RN menandai ResNet50. O mempertahankan fitur asli dan G menerapkan Guard. Tahap 2 dimulai dari checkpoint validasi terbaik tahap 1 dalam jalur yang sama. Statistik BatchNorm tetap pada blok beku.</p>`+
    table('jalur',['Kondisi','Kepala saja','Fine-tuning parsial','Epoch tahap 1','Epoch tahap 2'],tags.filter(t=>t.endsWith('1')).map(t=>[t.includes('G')?'Guard':'Asli',t,t.slice(0,-1)+'2',r.logs[t].length,r.logs[t.slice(0,-1)+'2'].length]))+
    `<p>AdamW, weight decay 10⁻⁴, batch 32 dan AMP pada CUDA. Laju belajar turun dari 10⁻³ ke 10⁻⁵. Batas tahap pertama 20 epoch, tahap kedua 15 epoch. Kesabaran penghentian dini 5 epoch.</p>`,'Sel 60–84 · Epoch aktual dari log lengkap')+
    section('Kontrak citra dan augmentasi',`<p>Koreksi EXIF → RGB → PIL bilinear 224 × 224 → CHW float32 / 255. Normalisasi memakai rerata [0,485 / 0,456 / 0,406] dan simpangan baku [0,229 / 0,224 / 0,225].</p>
      <p>Hanya data latih bergiliran antara satu citra asli dan maksimal empat variasi deterministik. Rotasi ±12°, peluang balik horizontal 0,5 dan vertikal 0,2, kecerahan dan kontras ±10%. Bobot cross-entropy kelas k adalah ${f(nt)} / (10 × jumlah latih kelas k).</p>`+original('bobot_kelas','Jumlah latih dan bobot cross-entropy')+actions('training','dictionary'));
  function training(){
    const log=r.logs[s.tag], v=by(r.validation,s.tag), best=log[v.epoch-1], gap=(best.train_macro_f1-best.val_macro_f1)*100;
    const labels={macro_f1:'Macro-F1',accuracy:'Akurasi',loss:'Loss'};
    const series=[['Latih','train_'],['Validasi','val_']].map(([name,p])=>[name,log.map(a=>[a.epoch,a[p+s.curve]])]);
    return controls(selectTag(),select('curve','Kurva',labels))+
      section(s.tag+' · '+labels[s.curve],chart(series,{xLabel:'Epoch · ★ checkpoint terbaik',yLabel:labels[s.curve],xmin:1,xmax:log.length,xticks:log.map(a=>a.epoch).filter(i=>i===1||i%2===0),ymax:s.curve==='loss'?Math.ceil(Math.max(...series.flatMap(a=>a[1].map(p=>p[1])))):1,mark:v.epoch})+
        note(`Pada epoch terbaik ${v.epoch} dari ${log.length}, macro-F1 latih ${f(best.train_macro_f1,5)} dan validasi ${f(best.val_macro_f1,5)}.`,`Selisih latih dikurangi validasi ${signed(gap,2)} pp. Loss validasi saat itu ${f(best.val_loss,5)}.`,`Selisih positif dapat mengindikasikan overfitting. Satu seed belum menjelaskan penyebabnya.`)+
        original('kurva_'+s.tag,'Kurva pelatihan asli '+s.tag)+table('riwayat-'+s.tag,['Epoch','Loss latih','Loss val','Akurasi latih','Akurasi val','F1 latih','F1 val','Detik'],log.map(a=>[a.epoch,a.train_loss,a.val_loss,a.train_accuracy,a.val_accuracy,a.train_macro_f1,a.val_macro_f1,a.detik])),
      `Sel ${87+3*tags.indexOf(s.tag)} · ${f(nt)} latih dan ${f(nv)} validasi · Seluruh epoch`)+actions('validation','compare');
  }
  const validation=()=>section('Peringkat validasi',`<p>Ambil macro-F1 validasi tertinggi per arsitektur. Bila seri, pilih loss terendah. Pilihan dikunci sebelum test. ★ menandai checkpoint pilihan.</p>`+
    table('validasi',['Tag','Epoch terbaik','Epoch aktual','Macro-F1','Loss'],r.validation.map(a=>[(sel.includes(a.tag)?'★ ':'')+a.tag,a.epoch,r.logs[a.tag].length,a.macro_f1,a.loss]),{heat:[3]})+actions('training','compare'),`Sel 110 · ${f(nv)} citra validasi · ${tags.length} konfigurasi`);


  function contrasts(){
    const rev=s.contrast==='Arsitektur';
    const rows=r.deltas[s.contrast].flatMap(a=>['acc','F1'].map(k=>{
      const v=a['delta_'+k+'_pp'], lo=a['CI_'+k+'_lo'], hi=a['CI_'+k+'_hi'];
      return [(rev?a.A:a.B)+' − '+(rev?a.B:a.A),k==='acc'?'Akurasi':'Macro-F1',rev?-v:v,rev?-hi:lo,rev?-lo:hi];
    })).filter(a=>s.mode!=='Pilihan validasi'||!rev||a[0].startsWith('CN-O2'));
    const lim=Math.ceil(Math.max(...rows.flatMap(a=>a.slice(3).map(Math.abs))));
    return section('Selisih dan interval kepercayaan',controls(select('contrast','Kontras',Object.keys(r.deltas)))+
      dots(rows.map(([p,k,v,lo,hi],i)=>[rows.length===2?k:`${p} · ${k==='Akurasi'?'A':'F1'}`,v,[lo,hi],i%2]),-lim,lim,v=>signed(v))+
      table('selisih-'+s.contrast,['Selisih','Metrik','Δ (pp)','IK bawah','IK atas'],rows,{digits:[,,3,3,3]})+
      `<p>Garis menunjukkan IK 95% dari 2.000 bootstrap berpasangan per grup uji. Satuan pp berarti poin persentase. ${rev?'Orientasi sumber B − A dibalik menjadi A − B beserta urutan batas interval.':'Kontras memakai B − A dari tabel berpasangan.'} Interval merangkum variasi grup uji pada run ini. Satu seed dan satu dataset membatasi generalisasi.</p>`+
      original('efek_berpasangan','Kontras asli B − A'),'Sel 146 · '+nTest+' citra · A untuk akurasi dan F1 untuk macro-F1');
  }
  function compare(){
    const keys=Object.keys(keyNames), rows=activeTags().map(t=>by(r.metrics,t)), metric=s.metric;
    const percent=['accuracy','top3','balanced'].includes(metric);
    const format=v=>percent?pct(v):f(v,5);
    const best=top(rows,metric,metric==='ms_per_image'?-1:1);
    const ft=r.deltas['Fine-tuning'].filter(a=>sel.includes(a.B));
    return mode()+pair()+conclusion()+
      section('Kinerja pada test',controls(select('metric','Metrik',keyNames))+
        dots(rows.map(a=>[a.tag,a[metric],null,a.tag.startsWith('CN')?0:1]),0,metric==='ms_per_image'?3:1,format)+
        note(`${best.tag} mencatat ${keyNames[metric].toLowerCase()} ${format(best[metric])}, ${metric==='ms_per_image'?'terendah':'tertinggi'} di antara ${rows.length} konfigurasi yang tampil.`,`Fine-tuning tanpa Guard meningkatkan macro-F1 ${ft.map(a=>`${signed(a.delta_F1_pp)} pp pada ${a.B}`).join(' dan ')}.`,`Waktu berasal dari forward dan softmax per citra pada ${cn.device}, batch ${cn.batch}. Latensi CPU aplikasi diukur terpisah.`)+
        table('test',['Tag',...Object.values(keyNames)],rows.map(a=>[a.tag,...keys.map(k=>a[k])]),{digits:[,'%',5,5,5,5,5,'%',5,5]})+
        table('parameter',['Tag','Parameter','Dilatih','MiB ekspor'],rows.map(a=>{
          const p=r.params.find(t=>t.model===a.tag.slice(0,2)&&t.tahap===+a.tag.at(-1));
          return [a.tag,p.total,p.dilatih,by(r.reload,a.tag)?.size_MiB];
        }))+original('perbandingan_model','Kinerja dan waktu delapan konfigurasi'),groupNote)+
      contrasts()+actions('class','cm','roc','training');
  }
  function perClass(){
    const k=+s.cls,m=s.measure, label=r.classes[k], lookup=(t,i)=>r.perClass.find(a=>a.tag===t&&a.kelas===i);
    const [a,b]=sel.map(t=>lookup(t,k)), rows=activeTags().map(t=>lookup(t,k));
    const wins=names.filter((_,i)=>lookup(sel[0],i).f1>lookup(sel[1],i).f1).length;
    const labels={f1:'F1',recall:'Recall',precision:'Presisi'};
    return mode()+controls(selectClass(),select('measure','Metrik',labels))+
      section(`${label.kelas} · ${labels[m]}`,dots(rows.map(t=>[t.tag,t[m],null,t.tag.startsWith('CN')?0:1]),0,1,v=>f(v,4))+
        note(`F1 CN-O2 ${f(a.f1,4)} dan RN-O2 ${f(b.f1,4)}. Recall masing-masing ${f(a.recall,4)} dan ${f(b.recall,4)}.`,
          `F1 menggabungkan presisi dan recall dengan rerata harmonik. ${a.recall<b.recall?'RN-O2 menangkap proporsi contoh positif lebih besar, sementara F1 lebih tinggi pada CN-O2.':a.recall===b.recall?'Kedua model memiliki recall yang sama.':'CN-O2 menangkap proporsi positif lebih besar.'}`,
          `CN-O2 unggul dalam F1 pada ${wins} dari ${names.length} kelas pilihan. Jumlah kasus berbeda antarkelas dan setiap nilai berasal dari satu split.`)+
        table('kelas-'+k,['Tag','n','Presisi','Recall','F1'],rows.map(a=>[a.tag,a.n,a.precision,a.recall,a.f1]),{digits:[,,4,4,4],heat:[2,3,4]})+actions('cm','errors'),`Sel 133 · ${f(label.test)} citra test berlabel ${label.short}`)+
      section(`Peta panas ${labels[m]}`,table('peta-'+m,['Kelas',...activeTags()],names.map((n,i)=>[n,...activeTags().map(t=>lookup(t,i)[m])]),{heat:activeTags().map((_,i)=>i+1)})+original('f1_kelas','F1 semua kelas dan konfigurasi'),`Sel 133 · ${nTest} citra · Warna lebih terang menunjukkan skor lebih tinggi`);
  }
  function confusion(){
    const matrix=r.cm[s.tag], photo=original('cm_'+s.tag,'Matriks asli '+s.tag);
    if(!matrix)return controls(selectTag())+`<p>Data numerik membutuhkan evaluation/${s.tag}_cm_d.csv dan _cm_2f.csv. Buka grafik asli di bawah.</p>`+photo;
    const k=+s.cls, prop=s.norm==='Persen per baris';
    const n=r.classes[k].test,row=matrix[k], other=Math.max(...row.filter((_,j)=>k!==j)), predicted=names.filter((_,j)=>row[j]===other&&j!==k);
    return controls(selectTag(),selectClass(),choices('norm',['Jumlah','Persen per baris']))+
      section('Baris aktual ↓  /  Kolom prediksi →',table('matriks-'+s.tag,['Aktual',...names,'Total n'],matrix.map((a,i)=>[names[i],...a.map(v=>prop?v/r.classes[i].test:v),r.classes[i].test]),{digits:[null,...names.map(()=>prop?'%':0)],heat:prop?names.map((_,i)=>i+1):[],desc:prop?'Pembagi setiap sel adalah total citra pada baris aktual.':'Jumlah citra. Urutan awal mengikuti ID kelas.'})+
        note(`Dari ${f(n)} ${names[k]}, ${f(row[k])} diprediksi benar (${pct(row[k]/n)}).`,other?`Kesalahan terbesar pada baris ini menuju ${predicted.join(' dan ')} (${other} kasus per tujuan).`:'Semua kasus pada baris ini sesuai label uji.','Proporsi baris menjelaskan recall. Presisi menggunakan total kolom prediksi sebagai pembagi.')+
        photo+actions('errors','class'),`Sel 136 dan 138 · ${s.tag} · ${nTest} citra uji`);
  }
  function roc(){
    const a=r.extra[s.tag], control=controls(selectTag(),selectClass());
    if(!a)return control+`<p>AUC OvR makro ${f(by(r.metrics,s.tag).auc_ovr_macro,5)}. Kurva dan kalibrasi memerlukan evaluation/${s.tag}_prob.npz, manifest split dan kunci test. Satu AUC tidak cukup untuk merekonstruksi ROC.</p>`;
    const k=+s.cls, c=a.roc[k], valid=a.bins.filter(t=>t.n);
    return control+`<div class="ar-kicker">Analisis tambahan · Tanpa penyetelan ambang</div>`+
      section(`${names[k]} melawan kelas lain`,chart([[s.tag,c.xy]],{xLabel:'Laju positif palsu',yLabel:'Laju positif benar',points:false,ref:true})+
        note(`AUC ${names[k]} ${f(c.auc,5)} untuk ${f(r.classes[k].test)} contoh positif dan ${f(cn.n-r.classes[k].test)} negatif.`,`Kurva menunjukkan perubahan recall saat ambang digeser. Diagonal menandai acuan acak. AUC mengukur kemampuan mengurutkan skor.`,`AUC yang tinggi belum menjamin probabilitas terkalibrasi atau kemampuan menolak gambar asing.`)+
        table('auc-'+s.tag,['Kelas positif','AUC OvR'],a.roc.map((c,i)=>[names[i],c.auc])),`evaluation/${s.tag}_prob.npz · Test internal · ${nTest} citra`)+
      section('Reliabilitas Top-1',stats([pct(a.ece),'ECE'],[f(a.logloss,5),'Log loss'],[f(a.brier,5),'Brier multikelas'])+
        chart([[s.tag,valid.map(t=>[t.confidence,t.accuracy])]],{xLabel:'Rerata keyakinan Top-1',yLabel:'Proporsi benar',ref:true})+
        `<p>Titik di bawah diagonal berarti keyakinan melampaui akurasi. ECE merata-ratakan selisih absolut keduanya dengan bobot jumlah citra dalam sepuluh bin sama lebar. Bin kosong tetap NA. Batas bawah termasuk dalam bin dan bin terakhir mencakup 1.</p>
        <p>Log loss adalah rerata negatif log alami probabilitas label acuan. Brier adalah rerata jumlah kuadrat galat terhadap vektor label 10 kelas. Nilai lebih rendah lebih baik. Test ini tidak digunakan untuk melatih kalibrator.</p>`+
        table('reliabilitas-'+s.tag,['Bawah','Atas','n','Keyakinan','Akurasi'],a.bins.map(t=>[t.lo,t.hi,t.n,t.confidence,t.accuracy]),{digits:[1,1,0,'%','%']}),`${s.tag} · Seluruh ${nTest} citra test · Analisis tambahan dari probabilitas asli`);
  }
  function errors(){
    const rows=r.errors.filter(a=>a.tag===s.tag&&(s.trueClass==='Semua'||a.aktual===s.trueClass)).sort((a,b)=>b.jumlah-a.jumlah);
    const most=rows.filter(a=>a.jumlah===rows[0]?.jumlah);
    const groups=[...r.statuses.filter(a=>a.tag===s.tag).map(a=>[({detected:'Terdeteksi',not_detected:'Tidak terdeteksi',uncertain:'Tidak pasti'})[a.status],a.n,a.accuracy]),...r.modalities.filter(a=>a.tag===s.tag&&a.sumber==='proksi label').map(a=>[a.kelompok==='clinical'?'Proksi klinis':'Proksi dermoskopi',a.n,a.accuracy])];
    return controls(selectTag(),select('trueClass','Kelas aktual',['Semua',...names]))+
      section('Pasangan salah terbanyak',note(most.length?`${most.map(a=>`${a.aktual} → ${a.prediksi}`).join(' dan ')} sebanyak ${most[0].jumlah} per pasangan.`:'Tidak ada pasangan yang sesuai.','Kolom proporsi memakai seluruh citra pada kelas aktual sebagai pembagi.','Jumlah tertinggi dapat dipengaruhi banyaknya contoh kelas tersebut.')+
      table('kesalahan-'+s.tag,['Aktual','Prediksi','Jumlah','Proporsi'],rows.map(a=>[a.aktual,a.prediksi,a.jumlah,a.proporsi_kelas]),{digits:[,,, '%']}),`Sel 139 · ${s.tag} · Test ${nTest} citra`)+
      section('Subkelompok test',table('subkelompok-'+s.tag,['Kelompok','n','Akurasi'],groups,{digits:[,,'%' ]})+
        `<p>Detektor otomatis memberi status kandidat watermark. Modalitas terverifikasi 0/${nTest}. Proksi berdasarkan label bercampur dengan efek kelas. Perbedaan skor tidak membuktikan sebab atau keadilan antarkelompok.</p>`+actions('cm','sensitivity'),'Sel 143 · Dua pengelompokan terpisah, jangan menjumlahkan seluruh baris');
  }
  function sensitivity(){
    const labels={oklusi:'Oklusi',umum:'Sisipan umum',geser:'Sisipan bergeser'};
    const candidates=r.guard.filter(a=>a.kind===s.kind), shown=candidates.filter(a=>sel.includes(a.original));
    const guards=r.deltas.Guard.filter(a=>sel.includes(a.A));
    return controls(select('kind','Intervensi',labels))+
      section('Respons absolut terkoreksi kontrol',table('respons-'+s.kind,['Guard − asli','n','Δ respons','IK bawah','IK atas'],candidates.map(a=>[a.guard+' − '+a.original,a.n,a.absolute_net,a.absolute_net_lo,a.absolute_net_hi]),{digits:[,,4,4,4]})+
        note(shown.map(a=>`${a.guard} ${signed(a.absolute_net,4)} dengan IK 95% [${f(a.absolute_net_lo,4)}, ${f(a.absolute_net_hi,4)}]`).join('. ')+'.',
          `Angka negatif menunjukkan respons lebih kecil setelah dikurangi kontrol. ${shown.map(a=>`Interval ${a.guard} ${a.absolute_net_lo<=0&&a.absolute_net_hi>=0?'mencakup':'tidak mencakup'} nol`).join('. ')}.`,
          `Macro-F1 tahap 2 berubah ${guards.map(a=>`${signed(a.delta_F1_pp)} pp untuk ${a.B}`).join(' dan ')}. Hasil eksploratif ini masih memungkinkan model memakai petunjuk semu.`)+
        table('kontrol-'+s.kind,['Tag','n','Absolut','Kontrol','Terkoreksi'],r.interventions.filter(a=>a.kind===s.kind).map(a=>[a.tag,a.n,a.absolute,a.absolute_control,a.absolute_net]))+
        original('sensitivitas_kontrol','Respons intervensi dan kontrol')+actions('guard','mass'),`Sel 155–156 · ${labels[s.kind]} · ${shown[0].n} citra dan lima kontrol per citra · Satuan probabilitas`);
  }
  const external=()=>section('Belum dilakukan',`<p>Belum tersedia kohort independen berlabel. Foto unggahan tanpa acuan tidak dapat mengukur akurasi eksternal.</p>
    <ol><li>Catat asal, izin dan standar pemberian label. Tetapkan pemetaan sepuluh kelas sebelum menguji.</li><li>Bandingkan SHA-256, grup serta sumber dengan seluruh data penelitian. Tinjau juga kemiripan dan kemungkinan pasien yang sama.</li><li>Gunakan CSV berisi path relatif, label, group_id dan source. Kunci checkpoint. Jalankan tools/evaluate_external.py secara lokal.</li><li>Laporkan cakupan kelas, matriks, akurasi dan macro-F1 secara terpisah. Hindari penyesuaian pada kohort uji.</li></ol>`+actions('limits','repro'));


  const xrows=(data=r.xai)=>data.filter(a=>(s.arch==='Keduanya'||a.tag===s.arch)&&(s.method==='Semua'||a.method===s.method));
  const xcontrols=()=>controls(selectArch(),selectMethod());
  const howXai=`<p>Grad-CAM++ membobot kanal dengan gradien target pada fitur spasial akhir. Kuning terang menunjukkan dukungan positif dengan resolusi kasar.</p>
    <p>LIME menyesuaikan model lokal pada variasi segmen SLIC yang diganti warna rerata. SHAP Partition membandingkan kontribusi kanal terhadap acuan kabur. Merah menunjukkan dukungan dan biru penurunan skor target. Nilai antarjenis peta memakai skala berbeda.</p>
    <p>Area terang tidak membuktikan lokasi lesi atau hubungan sebab akibat. Evaluasi mengunci kelas acuan yang sama, sedangkan penjelasan keputusan aktual dapat menargetkan kelas prediksi.</p>`;
  const explore=()=>section('Membaca peta atribusi',howXai+
    `<p>Contoh pembacaan lintas model untuk target yang sama tersedia melalui stasiun 03 setelah foto diterima. Tetapkan ID kelas yang sama pada kedua model walau prediksi pertamanya berbeda. Satu pratinjau tidak mengulangi evaluasi lima seed.</p>`+
    actions('evaluation','xai','gallery'),xnote);
  const protocol=`<p>Fidelity gain mengukur penurunan probabilitas target setelah piksel positif teratas dikaburkan dengan kernel 31 × 31, dikurangi rerata penurunan lima mask acak seluas sama. Angka lebih tinggi menunjukkan dampak lebih besar dibanding kontrol.</p>
    <p>Pasangan harus lengkap pada fraksi yang sama. Dukungan positif kurang atau peta konstan menghasilkan NA. Gain negatif berarti kontrol menurunkan skor lebih banyak. Gunakan citra sebagai unit analisis. Seed 42–46 adalah pengukuran berulang.</p>`;
  function evaluation(){
    const methods=r.xai.map(a=>{
      const subset=r.coverage.filter(t=>a.tag===t.tag&&a.method===t.method);
      return [a.tag,a.method,sum(subset,'images'),sum(subset,'requested'),sum(subset,'valid'),sum(subset,'failed'),sum(subset,'degenerate')];
    });
    return stats([xn,'Citra unik'],[r.xai.length,'Kombinasi'],[nMaps,'Peta dasar valid'])+
      section('Protokol berpasangan',protocol+table('cakupan',['Tag','Metode','Citra','Diminta','Valid','Gagal','Konstan'],methods)+
        table('fidelity',['Tag','Metode','Penurunan','Kontrol','Gain','n'],r.xai.map(a=>[a.tag,a.method,a.drop,a.random_drop,a.gain,a.n_gain]))+
        original('xai_berpasangan','Fidelity, stabilitas dan waktu')+actions('xai','time','mass'),xnote);
  }
  const xname=a=>`${s.arch==='Keduanya'?a.tag+' · ':''}${a.method}`;
  const methodColor=a=>['Grad-CAM++','LIME','SHAP'].indexOf(a.method);
  function xai(){
    const priority={'Fidelity':'gain','Waktu':'seconds','Stabilitas kecerahan':'rho_brightness'}[s.priority];
    const rows=xrows(), fractions=xrows(r.fractions);
    const filtered=s.frac==='Semua'?rows:fractions.filter(a=>a.fraction===+s.frac);
    const winner=top(priority==='gain'?filtered:rows,priority,priority==='seconds'?-1:1);
    const example=fractions.filter(a=>a.tag===rows[0].tag&&a.method===rows[0].method);
    const xchart=rows.map(a=>[xname(a),fractions.filter(b=>a.tag===b.tag&&a.method===b.method).map(b=>[b.fraction*100,b.gain])]);
    return xcontrols()+controls(choices('priority',['Fidelity','Waktu','Stabilitas kecerahan']),select('frac','Fraksi untuk gain',{'Semua':'Semua','0.1':'10%','0.2':'20%','0.3':'30%'}))+
      section(`${winner.method} · ${winner.tag}`,stats([f(winner[priority],5),priority==='seconds'?'Detik per peta':priority==='gain'?'Fidelity gain':'ρ kecerahan'],[winner.n??winner.n_gain,'Pasangan citra'])+
        `<p>${priority==='gain'?'Gain tertinggi':priority==='seconds'?'Waktu terpendek':'Korelasi tertinggi'} dalam pilihan aktif. Fraksi hanya memengaruhi gain. Pada kedua model, LIME memberi gain gabungan tertinggi sekaligus waktu terlama. Grad-CAM++ paling cepat dan paling stabil terhadap perubahan cahaya kecil. SHAP memberi kontribusi bertanda yang stabil antarseed.</p>`+
        dots(filtered.map(a=>[xname(a),a.gain,null,methodColor(a)]),-.05,.4)+
        table('gain',['Tag','Metode','Gain','n','Detik/peta','ρ seed','ρ kecerahan'],filtered.map(a=>{
          const measure=rows.find(t=>a.tag===t.tag&&a.method===t.method);
          return [a.tag,a.method,a.gain,a.n??a.n_gain,measure.seconds,measure.rho_seed,measure.rho_brightness];
        }),{digits:[,,5,,5,5,5]})+original('xai_berpasangan','Perbandingan XAI asli'),xnote+' · Titik pada skala gain dengan garis nol')+
      section('Efek luas pengaburan',chart(xchart,{xLabel:'Persentase piksel dikaburkan',yLabel:'Fidelity gain',xmin:10,xmax:30,xticks:[10,20,30],ymin:-.05,ymax:.43})+
        note(`${xname(rows[0])} mencatat ${example.map(a=>`${f(a.gain,5)} pada ${pct(a.fraction,0)}`).join(', ')}.`,`Jumlah pasangan berturut-turut ${example.map(a=>a.n).join(', ')}. Nilai negatif dipertahankan.`,`Subset kecil tanpa penilaian klinis. Gain mengukur perubahan skor, bukan akurasi XAI.`)+protocol+
        table('fraksi',['Tag','Metode','Fraksi','Gain','Pasangan'],fractions.map(a=>[a.tag,a.method,a.fraction,a.gain,a.n]),{digits:[,,'%',5]})+actions('time','mass','evaluation'),'Sel 170 · Pasangan lengkap per fraksi · Titik putus-putus horizontal menandai nol');
  }
  function time(){
    const rows=xrows(),fastest=top(rows,'seconds',-1),stable=top(rows,'rho_brightness');
    return xcontrols()+section('Waktu per peta · skala log₁₀',dots(rows.map(a=>[xname(a),a.seconds,null,methodColor(a)]),-2,1,v=>f(v,5)+' dtk',true)+
      chart(rows.map(a=>[xname(a),[[a.seconds,a.gain]]]),{xLabel:'Detik per peta · skala log₁₀',yLabel:'Fidelity gain',xmin:-2,xmax:1,xticks:[.01,.1,1,10],ymax:.4,log:true,scatter:true})+
      note(`${xname(fastest)} tercepat pada pilihan ini (${f(fastest.seconds,5)} detik per peta).`,`${xname(stable)} memiliki korelasi kecerahan tertinggi (${f(stable.rho_brightness,5)}).`,'Waktu penelitian bergantung perangkat dan anggaran komputasi. Hasil CPU aplikasi dapat berbeda.'),xnote)+
      section('Peta panas stabilitas',table('stabilitas',['Tag','Metode','ρ seed','n seed','ρ kecerahan','n cahaya','Detik'],rows.map(a=>[a.tag,a.method,a.rho_seed,a.n_rho_seed,a.rho_brightness,a.n_rho_brightness,a.seconds]),{digits:[,,5,,5,,5],heat:[2,4]})+
        `<p>Korelasi peringkat Spearman mendekati 1 menandakan urutan atribusi serupa. Metode deterministik dapat mengulang peta persis. Kecerahan hanya dikalikan 0,99 dan 1,01. Hasil belum menguji perubahan kamera atau cahaya yang besar.</p>`+actions('xai','mass'),xnote+' · Semakin terang, semakin tinggi korelasi positif');
  }
  const mass=()=>xcontrols()+section('Atribusi di dalam mask otomatis',
    table('massa',['Tag','Metode','Massa absolut','Luas','Selisih','n','Mask manual'],xrows().map(a=>[a.tag,a.method,a.mass_auto,a.area_auto,a.excess_auto,a.n_mass_auto,a.mass_manual]),{digits:[,,'%','%','%']})+
    note(`Untuk ${xname(xrows()[0])}, ${pct(xrows()[0].mass_auto)} massa atribusi absolut berada dalam ${pct(xrows()[0].area_auto)} area citra.`,`Selisih positif berarti konsentrasi atribusi melampaui proporsi luas mask.`,`Hanya ${xrows()[0].n_mass_auto} citra per kombinasi dengan mask otomatis. Acuan manual NA. Konsentrasi tidak membuktikan model menggunakan watermark sebagai jalan pintas.`)+actions('sensitivity','evaluation'),`Sel 168 · Mask otomatis yang tersedia · Massa absolut relatif terhadap seluruh peta`);
  const gallery=()=>section('Galeri keputusan benar dan salah',`<p>Foto pasien dan peta individual tidak diterbitkan. Sel 176–186 memakai kelas prediksi untuk menjelaskan keputusan aktual. Tabel agregat menyajikan jumlah benar pada diagonal dan kesalahan di luar diagonal.</p>`+actions('cm','errors','explore'));
  const docs=()=>section('Model mana yang lebih baik?',pair()+conclusion()+actions('compare','training','class'),groupNote)+
    section('Metode penjelasan mana yang sesuai?',`<p>Pilih LIME untuk fidelity, Grad-CAM++ untuk pratinjau cepat atau SHAP untuk melihat arah kontribusi dengan stabilitas antarseed tinggi. Sasaran berbeda menghasilkan pilihan berbeda.</p>`+actions('xai','time','limits'),xnote);
  const limits=()=>section('Batas penafsiran',`<ul><li>Uji tertutup terdiri atas sepuluh label tanpa kelas sehat. Penolakan foto tidak menunjukkan kulit sehat.</li><li>Satu seed latih dan satu dataset membatasi generalisasi. Foto perangkat lain, pencahayaan dan warna kulit dapat berbeda. Keadilan antarkelompok belum terukur.</li><li>Grup kemiripan mengurangi risiko kebocoran. Identitas pasien dan modalitas yang tidak lengkap masih menyisakan ketidakpastian.</li><li>Detektor watermark tanpa acuan manual yang memadai. Mask dapat menutup fitur relevan.</li><li>XAI pada ${xn} citra dan gangguan kecil belum menunjukkan manfaat klinis. Peta atribusi tidak melakukan segmentasi lesi.</li></ul>`+actions('external','quality','mass'));
  const references=()=>section('Sumber data, metode dan implementasi',
    `<p>Tautan berikut dapat dibuka saat terhubung ke internet. Grafik dan angka di arsip tersimpan lokal.</p><ul>`+[
      [source,'Kaggle · Skin Diseases Image Dataset'],
      ['https://arxiv.org/abs/2201.03545','Liu dkk. · A ConvNet for the 2020s'],
      ['https://arxiv.org/abs/1512.03385','He dkk. · Deep Residual Learning for Image Recognition'],
      ['https://arxiv.org/abs/1710.11063','Chattopadhay dkk. · Grad-CAM++'],
      ['https://arxiv.org/abs/1602.04938','Ribeiro dkk. · LIME'],
      ['https://arxiv.org/abs/1705.07874','Lundberg dan Lee · SHAP'],
      ['https://docs.pytorch.org/vision/stable/models.html','Dokumentasi model TorchVision'],
      ['https://shap.readthedocs.io/en/latest/generated/shap.PartitionExplainer.html','Dokumentasi SHAP Partition'],
      ['https://docs.streamlit.io/develop/api-reference/custom-components/st.components.v1.declare_component','Komponen Streamlit v1']
    ].map(([href,label])=>`<li><a target="_blank" rel="noopener noreferrer" href="${href}">${label} ↗</a></li>`).join('')+'</ul>'+actions('architecture','evaluation','repro'));
  const assets=()=>section('Ketersediaan artefak',stats([r.figures.length,'PNG agregat'],[Object.keys(r.logs).length,'Log pelatihan'],[Object.keys(r.cm).length,'Matriks numerik'],[Object.keys(r.extra).length,'Set ROC'])+
    `<p>Data agregat dan manifest tersedia di data/public. Berkas per sampel, notebook dan bobot dikelola terpisah. Status model aktif tercantum di stasiun unggah.</p>`+
    table('pemeriksaan',['Pemeriksaan','Status','Keterangan'],r.checks.map(a=>[a.pemeriksaan,a.status,a.detail])),'Sel 206 · Pemeriksaan eksperimen asli')+
    section('Verifikasi ekspor CPU asli',table('ekspor',['Tag','n','Top-1 sama','Galat maks','Toleransi','Status','MiB'],r.reload.map(a=>[a.tag,a.n,a.top1_equal?'Ya':'Tidak',a.max_abs,a.tolerance,a.status,a.size_MiB]))+actions('repro','uap'),'Sel 195 · Hasil verifikasi notebook, terpisah dari uji aplikasi');
  const about=()=>section(title,`<p>${campus}</p><p>Tujuan penelitian ini adalah membandingkan dua arsitektur transfer learning pada citra kulit, menilai ketergantungan pada watermark, dan menguji keandalan tiga teknik penjelasan. Laboratorium balok dan pengamanan perimeter merupakan latar fiksi.</p><p>${caution}</p>`+actions('references','limits','privacy'));
  const repro=()=>section('Protokol dan jejak sumber',`<p>Run penuh <code>${r.run}</code> · Protokol ${r.version} · Seed ${r.seed} · Sidik split ${r.split}…</p><p>Periksa manifest SHA-256 dan kontrak urutan kelas. Bangun ulang ringkasan dengan tools/prepare_assets.py dari sumber lokal. Gunakan --verify-only untuk pemeriksaan tanpa menulis. Uraian sumber dan pembulatan ada di docs/SUMBER_DATA.md.</p>
    <p>Angka model dan XAI berasal dari eksperimen asli. ROC per kelas, reliabilitas, ECE, log loss dan Brier dihitung terpisah dari probabilitas yang sudah terkunci. Hasil foto sesi tidak ikut dalam arsip.</p>`+actions('assets','validation','roc'));
  const privacy=()=>actions('readiness')+section('Analisis foto berizin',`<ol><li>Periksa kesiapan model dan pemeriksaan cakupan sebelum mengunggah. Gunakan foto tanpa identitas dan setujui pengiriman ke server.</li><li>Pilih satu foto, beberapa foto atau kamera. Bandingkan skor relatif kedua model hanya jika diterima. Skor tinggi belum menjamin foto termasuk domain penelitian.</li><li>Gunakan kelas target yang sama ketika membuka penjelasan. Unduh hanya data yang perlu disimpan, lalu hapus riwayat sesi. Salinan yang sudah diunduh berada dalam kendali pengguna.</li></ol><p>${caution}</p><button type="button" data-upload>Buka stasiun 01 →</button>`);
  function readiness() {
    const keys=['CN','RN'];
    const labels=keys.map(a=>{
      const m=health?.models?.[a];
      return [a+'-O2',m?.ready?'Terverifikasi':m?.downloadable?'Siapkan di stasiun 01':'Belum siap',
        m?.calibrated?'Tersedia':'Belum siap'];
    });
    const status=section('Kesiapan analisis',table('kesiapan-model',['Model','Bobot','Filter cakupan'],labels),
      'Status saat arsip dibuka. Setelah menyiapkan bobot, buka kembali halaman ini.');
    const d=r.domain, counts=d?.samples?.laporan;
    if(!counts||!keys.every(a=>d.models?.[a]?.combined)) {
      return status+'<p>Laporan cakupan belum tersedia untuk konfigurasi ini.</p>'+actions('privacy','assets');
    }
    const outside=Object.entries(counts).reduce((n,[k,v])=>k==='validasi'?n:n+v,0);
    const rows=keys.map(a=>{
      const m=d.models[a].combined;
      return [a+'-O2',m.auroc_ood,m.false_accept_ood,m.false_reject_id,m.accepted_id,m.coverage,m.accuracy_accepted_id];
    });
    return status+section('Seberapa ketat filter foto?',stats(
        [f(counts.validasi),'Foto dari validasi internal'],[f(outside),'Objek umum dari Open Images'])+
      table('cakupan-aplikasi',['Model','AUROC deteksi','Objek lolos','Foto internal ditolak','Foto internal diterima','Cakupan internal','Akurasi pada yang diterima'],rows,{digits:[0,5,0,0,0,'%','%']})+
      note('Objek lolos menghitung foto umum yang masih diterima. Filter juga menolak sebagian foto dari validasi.',
        'Cakupan menunjukkan bagian foto internal yang memperoleh prediksi. Penyebut akurasi di sini hanya foto internal yang diterima.',
        'Uji ini belum mengukur penolakan kulit sehat atau penyakit lain. Penilaian klinis eksternal masih diperlukan.'),
      'Analisis tambahan untuk aplikasi · Bagian pelaporan terpisah dari kalibrasi filter · data/ood/ood_metrics.json')+
      actions('external','compare','privacy','uap');
  }
  function uap(){
    const repo='https://github.com/TegarReskiPratama/uap-ml-klasifikasi-penyakit-kulit';
    const branch=repo+'/tree/main';
    const external=(url,label)=>`<a href="${url}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`;
    const count=sum(r.classes,'arsip'),base=by(r.metrics,'CN-O1'),resbase=by(r.metrics,'RN-O1');
    const gain=(m,b)=>signed(100*(m.accuracy-b.accuracy),2);
    return `<div class="ar-kicker">UAP　/　IMAGE DATA　/　${esc(r.run)}</div>
    <h2 class="ar-title">Dari dataset ke aplikasi</h2>
    <p>Proyek ini membandingkan dua arsitektur pada kumpulan foto kulit yang sama. Tujuan kedua adalah menguji apakah bagian yang disorot model berubah saat ada watermark.</p>`+
    stats([f(count),'Citra sumber'],[f(all),'Lolos audit'],[r.classes.length,'Kelas target'],[nTest,'Citra uji'])+
    section('Pemilihan topik',`<p>Modul meminta minimal 5.000 gambar dan tiga kelas untuk jalur Image Data. Setelah kurasi, penelitian ini menggunakan <b>${f(all)} gambar dalam ${r.classes.length} kelas</b>. Jumlah tersebut sudah melewati batas sebelum augmentasi.</p>`+
    table('uap-kelas',['Kelas','Sumber','Lolos','Latih','Validasi','Uji'],r.classes.map(c=>[c.kelas,c.arsip,c.lolos,c.train,c.validation,c.test]))+
    actions('data','dictionary'),'Modul hlm. 4 · Sel 18 dan 26')+
    section('Sumber, kurasi, dan augmentasi',`<p>Dataset berasal dari ${external(source,'Skin Diseases Image Dataset di Kaggle')}. Audit mengeluarkan ${f(r.audit.exact_duplicate)} duplikat identik dan ${f(r.audit.label_conflict)} gambar dengan konflik label. Citra yang berpotensi mirip dikelompokkan sebelum dibagi untuk mengurangi kebocoran data antarbagian.</p>
    <p>${f(nt)} gambar digunakan untuk belajar, ${f(nv)} untuk memilih checkpoint, dan ${nTest} untuk evaluasi akhir. Karena tidak tersedia identitas pasien terverifikasi, pemisahan grup belum menjamin pemisahan pasien.</p>
    <p>Modul membatasi rasio gambar asli terhadap variasi menjadi <b>1:4</b>. Hanya citra latih yang bergiliran melalui paling banyak empat variasi per asli. Rotasi hingga 12°, pembalikan, dan perubahan kecerahan serta kontras memberi variasi selama pelatihan. Variasi itu tidak dihitung sebagai sampel independen.</p>`+actions('quality','config'))+
    section('Dua arsitektur deep learning',`<p>Kedua CNN memakai bobot awal ImageNet dan menerima citra RGB berukuran 224 × 224. ConvNeXt-Tiny mengolah pola spasial per kanal dengan konvolusi depthwise. ResNet50 meneruskan informasi lewat koneksi residual. Kepala klasifikasi masing-masing menghasilkan sepuluh skor.</p>
    <p>Pada tahap pertama hanya kepala yang dilatih. Tahap kedua turut melatih blok akhir ConvNeXt-Tiny atau layer4 ResNet50. O menandai jalur asli dan G menandai eksperimen Watermark Guard. Angka 1 dan 2 menunjukkan tahap. Pemilihan untuk aplikasi memakai macro-F1 validasi.</p>`+
    table('uap-model',['Checkpoint','Akurasi uji','Macro-F1','Akurasi berimbang'],r.metrics.map(m=>[m.tag,m.accuracy,m.macro_f1,m.balanced]),{digits:[null,'%',5,'%'],heat:[1,2]})+
    `<p>Setelah blok akhir ikut dilatih, akurasi jalur asli berubah ${gain(cn,base)} poin persentase pada ConvNeXt-Tiny dan ${gain(rn,resbase)} pada ResNet50. Di antara dua pilihan validasi, CN-O2 unggul ${f((cn.accuracy-rn.accuracy)*100,2)} poin persentase dan ${f(cn.macro_f1-rn.macro_f1,5)} macro-F1 pada uji internal. Macro-F1 memberi bobot yang sama pada kelas besar dan kecil. RN-O2 masih memiliki recall lebih tinggi pada kelompok Tinea.</p>`+
    actions('architecture','training','compare','class','cm'),groupNote)+
    section('Pengembangan Web AI',`<p>Empat stasiun menghubungkan unggahan tunggal, batch dan kamera dengan prediksi, penjelasan visual, serta ekspor PDF, CSV dan JSON. Untuk membandingkan kedua model, pilih target kelas yang sama di stasiun XAI. Navigasi 3D dan animasi berlangsung di peramban. Mode ringan menyediakan jalur 2D.</p>
    <p>Peningkatan model diuji melalui kurasi, pembobotan kelas dan fine-tuning parsial. Watermark Guard menguji ketergantungan fitur terhadap penanda. Kedua checkpoint Guard tahap kedua memperoleh macro-F1 lebih rendah dari pasangan asli. Aplikasi menggunakan CN-O2 dan RN-O2.</p>`+
    table('uap-xai',['Model','Metode','Gain','Detik per peta'],r.xai.map(x=>[x.tag,x.method,x.gain,x.seconds]),{digits:[null,null,5,4],heat:[2]})+
    `<p>Pada ${xn} citra, LIME memberi selisih penurunan skor terbesar terhadap penghapusan acak dengan luas sama. Grad-CAM++ paling cepat. SHAP menunjukkan arah kontribusi. Kesetiaan terhadap skor model tidak membuktikan ketepatan lokasi medis. Waktu di tabel berasal dari eksperimen notebook.</p>`+actions('guard','sensitivity','evaluation','xai','limits'),xnote)+
    section('Deployment',`<p>Streamlit menjalankan Python dan PyTorch di server. Three.js menangani laboratorium di browser. ${external('https://dermalens-bricklab06.streamlit.app/','Demo publik')} menampilkan laboratorium satu lantai dengan 21 zona dan empat stasiun riset. Aplikasi mengikuti branch <code>main</code> di GitHub.</p>`+actions('readiness','privacy'))+
    section('Dokumentasi dan repositori',`<p>${external(branch+'#readme','README proyek')} merangkum tujuan, instalasi, kontrol, arsitektur, tabel metrik, batas interpretasi dan tautan demo. Salinan Git memuat kode dan agregat. Bobot tersedia di GitHub Releases. Foto privat tetap di luar repositori.</p>`+actions('assets','repro','references'))+
    section('Berkas pengumpulan',`<p>${external(repo,'Repositori GitHub')}　·　${external(branch,'Source versi ini')}　·　${external('https://dermalens-bricklab06.streamlit.app/','Demo Streamlit')}</p><p>Modul meminta kedua tautan dicantumkan di lembar pengumpulan, kemudian aplikasi didemonstrasikan kepada asisten. Periksa kecocokan versi demo dengan versi yang akan dinilai.</p>`+
    table('rubrik',['Komponen penilaian','Bobot','Bukti atau pemeriksaan'],[
      ['Dataset dan masalah',10,'Topik, sampel dan kelas'],
      ['Kesesuaian proyek',10,'Sumber, augmentasi, dua CNN'],
      ['Program berjalan',10,'Uji alur input hingga laporan'],
      ['Implementasi dan analisis model',10,'Tahap pelatihan dan validasi'],
      ['Penjelasan hasil analisis',20,'Selisih metrik, kesalahan per kelas dan batas XAI'],
      ['Deployment, fungsi dan kreativitas',10,'Demo web, interaksi laboratorium dan XAI'],
      ['Dokumentasi dan GitHub',10,'README, kode, grafik dan demo'],
      ['Penguasaan materi saat demonstrasi',20,'Dinilai langsung oleh asisten']
    ]),'Modul hlm. 6–7 · Bobot maksimum 100 · Nilai ditentukan asisten')
  }

  function presentation(){
    const stages=[['Masalah',home],['Dataset',distribution],['Metode',architecture],['Evaluasi',docs],['Demonstrasi',privacy],['Kesimpulan dan batas',()=>conclusion()+limits()]];
    const i=+s.stage;
    return `<div class="ar-flow">${stages.map(([label],j)=>`<button data-set="stage" data-value="${j}" aria-pressed="${j===i}">${j+1} · ${label}</button>`).join('')}</div>
      ${head(stages[i][0],`Tahap ${i+1} dari ${stages.length} · Presentasi tiga menit`)}
      ${stages[i][1]()}${i===3?original('perbandingan_model','Perbandingan model')+original('xai_berpasangan','Perbandingan XAI'):''}
      <div class="ar-actions">${i>0?`<button data-set="stage" data-value="${i-1}">← Sebelumnya</button>`:''}${i<5?`<button data-set="stage" data-value="${i+1}">Lanjut →</button>`:link('uap')}</div>`;
  }
  const views={home,flow,data:distribution,quality,dictionary,architecture,guard,config,training,validation,compare,class:perClass,cm:confusion,roc,errors,sensitivity,external,explore,evaluation,xai,time,mass,gallery,docs,limits,references,assets,about,repro,privacy,readiness,uap,presentation};
  function render(key,focus){
    const stage=s.page;
    if(key&&Object.hasOwn(views,key))s.page=key;
    const group=groups.find(g=>Object.hasOwn(g[1],s.page));
    const previous=container.scrollTop;
    tables.length=0;
    const nav=groups.map(([title,items],i)=>`<div><button type="button" class="ar-group" data-page="${Object.keys(items)[0]}" aria-expanded="${group[1]===items}"><span>0${i+1}</span>${title}</button>${group[1]===items?Object.entries(items).map(([k,t])=>`<button type="button" data-page="${k}"${k===s.page?' aria-current="page"':''}>${t}</button>`).join(''):''}</div>`).join('');
    container.innerHTML=`<div class="ar"><div class="ar-toolbar"><button type="button" data-close>← Kembali ke ${fromDeck?'beranda':'lab'}</button><strong>▤　Arsip riset</strong><span>${group[0]}　/　${pages[s.page]}</span><button type="button" data-page="presentation">Presentasi UAP</button></div>
      <div class="ar-shell"><nav class="ar-nav" aria-label="Bagian arsip">${nav}</nav>
      <div class="ar-body"><div class="ar-mobile"><label>Bagian arsip<select data-select="page">${groups.map(([title,items])=>`<optgroup label="${title}">${Object.entries(items).map(([k,t])=>`<option value="${k}" ${k===s.page?'selected':''}>${t}</option>`).join('')}</optgroup>`).join('')}</select></label></div>
      <div class="ar-kicker">ARSIP RISET　/　${group[0]}</div><h1 tabindex="-1">${pages[s.page]}</h1>
      ${views[s.page]()}<div class="ar-end">${caution}</div></div></div></div>`;
    // Export the plotted points as vectors, with the same axes and series legend.
    container.querySelectorAll('svg.ar-chart').forEach((svg,i)=>{
      const legend=svg.parentNode.previousElementSibling;
      const labels=Array.from(legend.querySelectorAll('span'));
      const readout=document.createElement('output');
      const button=document.createElement('button');
      button.type='button';button.textContent='Unduh SVG';button.className='chartSave';
      button.onclick=()=>{
        const copy=svg.cloneNode(true),ns='http://www.w3.org/2000/svg';
        const height=298+labels.length*19;
        copy.setAttribute('viewBox','0 0 632 '+height);
        copy.setAttribute('width',1896);copy.setAttribute('height',height*3);
        copy.style.cssText='background:#081218;font:12px sans-serif;fill:#dfeff4';
        labels.forEach((label,row)=>{
          const line=document.createElementNS(ns,'text');
          line.textContent=label.textContent;line.setAttribute('x','58');
          line.setAttribute('y',300+19*row);line.setAttribute('fill',label.style.color);
          copy.append(line)
        });
        const blob=new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml;charset=utf-8'});
        const a=document.createElement('a');a.download='DermaLens-'+s.page+'-'+(i+1)+'.svg';
        a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),10000)
      };
      legend.append(readout,button);
      for(const point of svg.querySelectorAll('circle')){
        point.setAttribute('tabindex','0');
        point.setAttribute('aria-label',point.textContent);
        point.onfocus=point.onpointerenter=()=>{readout.textContent=point.textContent}
      }
    });
    const move=key||stage!==s.page;
    readingRoom(container,groups,s.page,render,move);
    const target=focus&&!move?$(focus):$('h1');
    target?.focus({preventScroll:true});
    container.scrollTop=move?0:previous;
  }
  container.onclick=event=>{
    const b=event.target.closest('button');
    if(!b||!container.contains(b))return;
    const d=b.dataset;
    if('close' in d||'upload' in d){if('upload' in d)onClose(1);else onClose();return;}
    if('page' in d){render(d.page);return;}
    if('set' in d){
      s[d.set]=d.value;
      render(null,`[data-set="${d.set}"][data-value="${d.value}"]`);
      if(d.set==='stage')container.scrollTop=0;
      return;
    }
    if('csv' in d)download(+d.csv);
    if('sort' in d){
      const t=tables[+d.sort],old=sort[t.id];
      sort[t.id]={col:+d.column,dir:old?.col===+d.column?-old.dir:1};
      const parent=b.closest('.ar-table'),scroll=parent.querySelector('.ar-scroll').scrollLeft;
      parent.innerHTML=renderTable(+d.sort);
      parent.querySelector(`[data-column="${d.column}"]`).focus({preventScroll:true});
      parent.querySelector('.ar-scroll').scrollLeft=scroll;
    }
    if('zoom' in d){
      const on=b.closest('.ar-figure').classList.toggle('ar-zoom');
      b.setAttribute('aria-pressed',String(on));b.textContent=on?'Sesuaikan lebar':'Perbesar';
    }
  };
  container.onchange=event=>{
    const el=event.target,key=el.dataset.select;
    if(!key)return;
    if(key==='page'){render(el.value);return;}
    s[key]=el.value;render(null,`[data-select="${key}"]`);
  };
  render(s.page);
};
