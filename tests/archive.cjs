// Uji berkas publik dan kontrol Arsip Riset tanpa mengunggah foto.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { openLab } = require('./lab-session.cjs');

async function main() {
  const browser = await chromium.launch({args: ['--disable-webgl']});
  try {
    const p = await browser.newPage({viewport: {width: 1440, height: 900}, reducedMotion: 'reduce'});
    const errors = [];
    p.on('pageerror', e => errors.push(e.name));
    const lab = await openLab(p);
    const q = selector => lab.locator(selector).first();
    async function save(selector, ext) {
      const [file] = await Promise.all([p.waitForEvent('download'), q(selector).click()]);
      try {
        assert(file.suggestedFilename().endsWith(ext));
        assert.equal(await file.failure(), null);
        const text = fs.readFileSync(await file.path(), 'utf8');
        assert(!/undefined|NaN|Infinity/.test(text));
        return text;
      } finally { await file.delete(); }
    }

    await q('[data-st="3"]').click();
    const summary = await save('[data-act=science]', '.csv');
    for (const term of ['CN-O2', 'RN-O2', 'Grad-CAM++', 'LIME', 'SHAP']) assert(summary.includes(term), term);
    await q('[data-act=demo]').click();
    for (let i = 0; i < 6; i++) {
      const stage = q('.ar-flow [data-value="' + i + '"]');
      await stage.click();
      assert.equal(await stage.getAttribute('aria-pressed'), 'true');
    }
    await q('.docLookup input').fill('pelatihan');
    await q('.docResults [data-page=training]').click();
    await q('[data-select=curve]').selectOption('loss');
    await q('svg.ar-chart circle').focus();
    assert((await q('.ar-body output').textContent()).trim().length);
    const svg = await save('.chartSave', '.svg');
    assert(svg.includes('<svg') && svg.includes('Latih') && svg.includes('Validasi'));
    await q('.ar-figure summary').click();
    await q('[data-zoom]').click();
    assert.equal(await q('[data-zoom]').getAttribute('aria-pressed'), 'true');
    await q('.ar-figure img').evaluate(img => img.decode());
    assert(await q('.ar-figure img').evaluate(img => img.naturalWidth > 0));
    await q('.docLookup input').fill('Perbandingan');
    await q('.docResults [data-page=compare]').click();
    await q('[data-select=metric]').selectOption('accuracy');
    await q('[data-sort]').click();
    const csv = await save('[data-csv]', '.csv');
    assert(csv.trim().split(/\r?\n/).length >= 3);
    await q('[data-close]').click();
    assert.deepEqual(errors, []);
    console.log('Lulus ringkasan riset, presentasi, pencarian, kurva, tooltip, zoom PNG, pengurutan, SVG dan CSV');
  } finally { await browser.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
