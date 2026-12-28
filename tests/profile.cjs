const {chromium}=require('playwright'),fs=require('fs');
const url=process.env.LAB_URL||'http://127.0.0.1:8590';
(async()=>{
 const b=await chromium.launch({args:process.platform==='win32'?['--use-angle=d3d11','--enable-precise-memory-info']:['--enable-precise-memory-info']});
 try{
 const p=await b.newPage({viewport:{width:1920,height:1200},reducedMotion:'no-preference'}),report={errors:[]},start=Date.now();
 const log=()=>{console.log(JSON.stringify(report));if(process.argv[2])fs.writeFileSync(process.argv[2],JSON.stringify(report,null,2))};
 p.on('pageerror',e=>report.errors.push(e.message));
 // Install the metrics hook in the browser before constructing the scene.
 await p.route('**/scene.js*',async route=>{
  const response=await route.fetch();
  const hook=()=>{
  window.loads=[];window.rows=[];
  if(PerformanceObserver.supportedEntryTypes.includes('longtask'))new PerformanceObserver(l=>loads.push(...l.getEntries().map(x=>x.duration))).observe({type:'longtask'});
  THREE.WebGLRenderer=class extends THREE.WebGLRenderer{
   constructor(o){super(o);window.rr=this;window.first=0;const render=this.render;
    this.render=function(...a){const now=performance.now();render.apply(this,a);if(!a[0].isScene||!a[1].isPerspectiveCamera)return;if(!first)first=performance.now();rows.push(now)}
   }
  };
  window.initTime=performance.now()

  };
  await route.fulfill({response,body:'('+hook.toString()+')();\n'+await response.text()});
 });
 await p.goto(url,{waitUntil:'domcontentloaded',timeout:90000});
 let f;
 for(let k=0;k<150;k++){await p.waitForTimeout(450);f=p.frames().find(x=>x.url().includes('/component/')&&x.url().includes('brick_lab'));if(f&&await f.locator('#bunker').isVisible())break}
 report.readyMs=Date.now()-start;
 await f.waitForFunction(()=>window.first>0,null,{timeout:35000});
 if(await f.evaluate(()=>typeof visualOptions!=='undefined')) await f.evaluate(()=>visualOptions.preset('High'));
 await p.waitForTimeout(2100);
 report.env=await f.evaluate(()=>{const gl=rr.getContext(),d=gl.getExtension('WEBGL_debug_renderer_info');return [d?gl.getParameter(d.UNMASKED_RENDERER_WEBGL):'n/a',innerWidth,innerHeight,Math.round(first-initTime),loads.length,Math.round(Math.max(0,...loads))]});
 for(const [name,selector] of [['peta',''],['pemindai','[data-st="0"]'],['B07','vault'],['studio',[14,34.9]],['menara',[-21.37,10.49]],['ekstrem',[4,20]],['arsip','#archiveTop']]){
  await f.evaluate(s=>{window.loads=[];if(s){if(Array.isArray(s)){
    labConsole.camera('follow');
    const {life}=scene.game;
    if(s[1]===20){life.state.density='Extreme';life.changed=true}
    life.go({x:s[0],z:s[1]})
   }else if(s==='vault'){labConsole.choose(6)}else document.querySelector(s).click()}},selector);
  await p.waitForTimeout(1600);await f.evaluate(()=>window.rows=[]);await p.waitForTimeout(name==='arsip'?1500:5000);
  report[name]=await f.evaluate(()=>{
   const d=rows.slice(1).map((v,k)=>v-rows[k]).sort((a,b)=>a-b),p=x=>+(d[Math.floor(d.length*x)]||0).toFixed(2);
   const info=rr.info,gl=rr.getContext(),slow=d.slice(-Math.max(1,Math.ceil(d.length*.01)));
   return {fps:d.length?+(1000*d.length/(rows.at(-1)-rows[0])).toFixed(1):0,median:p(.5),p95:p(.95),p99:p(.99),low1:d.length?+(1000*slow.length/slow.reduce((a,b)=>a+b)).toFixed(1):0,long:loads.length,maxLong:Math.round(Math.max(0,...loads)),calls:d.length?info.render.calls:0,tris:d.length?info.render.triangles:0,tex:info.memory.textures,geo:info.memory.geometries,heapMiB:performance.memory?Math.round(performance.memory.usedJSHeapSize/1048576):null,gpuError:gl.getError(),width:gl.drawingBufferWidth,programs:info.programs.length}
  });
 }
 log()
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
