// Uji antarmuka tanpa unggahan. Jalankan setelah Streamlit aktif.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const {openLab} = require('./lab-session.cjs');
(async () => {
  for (const lite of [false,true]) {
    const args = lite ? ['--disable-webgl'] : ['--enable-unsafe-swiftshader'];
    if (!lite && process.platform === 'win32') args.push('--use-angle=d3d11');
    const browser = await chromium.launch({args});
    try {
      const p = await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce',hasTouch:true});
      const errors = [];
      p.on('pageerror',e=>errors.push(e.message));
      const frame = await openLab(p);
      const q = x=>frame.locator(x).first();
      await q('#room:not([hidden])').waitFor({timeout:60000});
      assert.equal(await q('#entry h1').textContent(),'DERMA LENS');
      assert.equal(await frame.locator('.stopTile').count(),4);
      await q('#backToDeck').click();
      await q('[data-dest=research]').click();
      await q('[data-close]').click();
      await q('[data-dest=team]').tap();
      await q('.teamTake').waitFor();
      await q('.insignia').click();
      await q('[data-dest=lab]').click();
      await q('[data-st="0"]').waitFor({timeout:60000});
      assert.equal(await q('#room').locator('#bunker').count(),lite?0:1);
      await q('[data-st="0"]').tap();
      await q('[data-act="mode-single"]').waitFor();
      for (const [n,title] of [[1,'Unggah citra'],[2,'Hasil model'],[3,'Analisis XAI'],[4,'Laporan']]) {
        await p.keyboard.press(String(n));
        assert.equal(await q('#stationTitle').textContent(),title);
      }
      await p.keyboard.press('Escape');
      await q('#archiveTop').click();
      await q('[data-page="compare"]').click();
      const table = await q('#archive').innerText();
      assert(table.includes('82,68') && table.includes('80,33'));
      const inspect = await q('#archive').evaluate(async root=>{
        function choose(key, value) {
          const select=root.querySelector('[data-select="'+key+'"]');
          select.value=value;
          select.dispatchEvent(new Event('change',{bubbles:true}));
        }
        const keys=[...root.querySelectorAll('[data-select="page"] option')].map(o=>o.value);
        const problems=[];
        for (const key of keys) {
          choose('page',key);
          const body=root.querySelector('.ar-body');
          if (!body?.querySelector('h1')?.textContent || /NaN|undefined|Infinity/.test(body.innerText)
              || root.querySelector('[aria-current=page]')?.dataset.page!==key) problems.push(key);
        }
        choose('page','readiness');
        const report=root.querySelector('.ar-body').innerText;
        choose('page','uap');
        const sections=root.querySelectorAll('.ar-body section').length;
        const summary=root.querySelector('.ar-body').textContent;
        return {pages:keys.length,problems,report,sections,summary};
      });
      assert.equal(inspect.pages,33);
      assert.equal(inspect.sections,7);
      for(const term of ['27.153','26.412','3.961','Kaggle','Rasio'.toLowerCase(),'82,68','80,33','LIME','GitHub'])assert(inspect.summary.includes(term),term);
      assert.deepEqual(inspect.problems,[]);
      assert(inspect.report.includes('1.964') && inspect.report.includes('400'));
      console.log('Arsip dan rubrik lulus',inspect.pages,inspect.sections);
      await q('[data-close]').click();
      await q('#tour').click();
      await q('[data-act="stoptour"]').click();
      await q('#home').click();
      if (!lite) {
        await q('#guard').click();
        await frame.locator('#sector').filter({hasText:'Perimeter'}).waitFor();
        await q('#follow1').click();
        await q('[data-who="0"]').click();
        await q('#onTask').waitFor();
        await q('#home').click();
      }
      for (const width of [1440,768,390,360]) {
        await p.setViewportSize({width,height:800});
        await p.waitForTimeout(520);
        await q('#backToDeck').click();
        const fit=await q('#entry').evaluate(el=>el.scrollWidth<=el.clientWidth+1);
        assert(fit,'Lebar beranda '+width);
        await q('.stopTile').click();
        await q('[data-act="mode-single"]').waitFor();
        await q('#home').click();
        await p.waitForTimeout(350);
        const box = await q('[data-st="0"]').boundingBox();
        assert(box.x>=0 && box.x+box.width<=width);
        await q('[data-st="0"]').tap();
        await q('#stationTitle').waitFor();
        await q('#home').tap();
      }
      assert.deepEqual(errors,[]);
      console.log(lite?'Mode ringan lulus':'WebGL lulus');
    } finally {await browser.close()}
  }
})().catch(err=>{console.error(err);process.exitCode=1});
