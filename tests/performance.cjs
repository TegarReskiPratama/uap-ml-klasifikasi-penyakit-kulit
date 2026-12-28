// Ukur di komputer yang sama untuk dua versi. Tidak mengunggah gambar.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.LAB_URL || 'http://127.0.0.1:8590';

function instrument() {
  const gl = document.querySelector('canvas')?.getContext('webgl2');
  if (!gl) throw Error('Gunakan peramban dengan WebGL 2 dan mode 3D aktif.');
  const gpu = gl.getExtension('WEBGL_debug_renderer_info');
  window.perfRows = [];
  for (const key of ['clear','drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']) {
    const original = gl[key];
    gl[key] = function(...args) {
      if (key === 'clear') {
        window.perfRows.push({t:performance.now(), calls:0, width:gl.drawingBufferWidth});
      } else if (window.perfRows.length) {
        window.perfRows.at(-1).calls++;
      }
      return original.apply(this,args);
    };
  }
  return [gpu && gl.getParameter(gpu.UNMASKED_RENDERER_WEBGL),innerWidth,innerHeight];
}

function summarize() {
  const a = window.perfRows;
  const gaps = a.slice(1).map((x,i)=>x.t-a[i].t).sort((a,b)=>a-b);
  return {
    frames:a.length,
    fps:a.length < 2 ? 0 : +((a.length-1)*1000/(a.at(-1).t-a[0].t)).toFixed(1),
    p95_ms:Math.round(gaps[Math.floor(gaps.length*.95)] || 0),
    calls:a.at(-1)?.calls, width:a.at(-1)?.width
  };
}

(async()=>{
  const browser = await chromium.launch({args:process.platform==='win32' ? ['--use-angle=d3d11'] : []});
  try {
    const page = await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'no-preference'});
    const errors = [];
    let bytes = 0;
    page.on('pageerror',e=>errors.push(e.message));
    page.on('websocket',ws=>ws.on('framereceived',e=>{bytes+=e.payload.length}));
    await page.goto(url,{waitUntil:'domcontentloaded',timeout:60000});
    let frame;
    for(let i=0;i<60;i++) {
      await page.waitForTimeout(1000);
      frame=page.frames().find(f=>f.url().includes('/component/') && f.url().includes('brick_lab'));
      if(frame && await frame.evaluate(()=>!!document.getElementById('brand')?.textContent).catch(()=>false)) break;
    }
    assert(frame,'Komponen Brick Lab tidak terdeteksi');
    if (await frame.locator('#entry').isVisible()) await frame.locator('[data-dest=lab]').click();
    await frame.locator('#bunker').waitFor({timeout:30000});
    console.log(await frame.evaluate(instrument));
    await page.waitForTimeout(2200);
    const rows = {};
    for(const [name,selector] of [['peta',null],['pemindai','[data-st="0"]'],['perimeter','#guard'],['arsip','#archiveTop']]) {
      bytes=0;
      if(selector) await frame.evaluate(s=>document.querySelector(s).click(),selector);
      await page.waitForTimeout(name==='arsip'?800:1500);
      await frame.evaluate(()=>{window.perfRows=[]});
      await page.waitForTimeout(name==='arsip'?1600:4400);
      rows[name] = {...await frame.evaluate(summarize),ws_bytes:bytes};
    }
    console.table(rows);
    assert.deepEqual(errors,[]);
    assert.equal(rows.arsip.frames,0);
    for(const k of ['peta','pemindai','perimeter']) assert(rows[k].fps>0,k);
  } finally {
    await browser.close();
  }
})().catch(e=>{console.error(e);process.exitCode=1});
