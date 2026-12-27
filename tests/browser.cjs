// Uji antarmuka tanpa unggahan. Jalankan setelah Streamlit aktif.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const url = process.env.LAB_URL || 'http://127.0.0.1:8501';
(async () => {
  for (const lite of [false,true]) {
    const browser = await chromium.launch({args:[lite?'--disable-webgl':'--enable-unsafe-swiftshader']});
    try {
      const p = await browser.newPage({viewport:{width:1366,height:768},reducedMotion:'reduce',hasTouch:true});
      const errors = [];
      p.on('pageerror',e=>errors.push(e.message));
      await p.goto(url);
      const frame = p.frameLocator('iframe[title*="brick_lab"]').first();
      const q = x=>frame.locator(x).first();
      await q('#spots button').waitFor({timeout:60000});
      assert.equal(await q('#room').locator('canvas').count(),lite?0:1);
      await q('#spots button').tap();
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
      await q('[data-close]').click();
      await q('#tour').click();
      await q('[data-act="stoptour"]').click();
      await q('#home').click();
      if (!lite) {
        await q('#guard').click();
        await q('#switch').waitFor();
        for (const label of ['SPORA','KRISTAL','BARA']) {
          await q('#follow1').click();
          await frame.locator('#unit').filter({hasText:label}).waitFor();
        }
        await q('#home').click();
      }
      for (const width of [1440,768,390,360]) {
        await p.setViewportSize({width,height:800});
        await p.waitForTimeout(520);
        const box = await q('#spots button').boundingBox();
        assert(box.x>=0 && box.x+box.width<=width);
        await q('#spots button').tap();
        await q('#stationTitle').waitFor();
        await q('#home').tap();
      }
      assert.deepEqual(errors,[]);
      console.log(lite?'Mode ringan lulus':'WebGL lulus');
    } finally {await browser.close()}
  }
})().catch(err=>{console.error(err);process.exitCode=1});
