// Satu JPEG anonim berizin. Jangan rekam gambar atau label medis di log.
const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const { openLab, verifyOrigin, cloud } = require('./lab-session.cjs');

// Buang segmen APP dan COM sebelum pemindaian JPEG pertama. Pengguna tetap
// perlu memeriksa gambar secara visual dan memastikan tidak ada identitas.
function strip(raw) {
  assert(raw.length > 4 && raw.readUInt16BE(0) === 0xffd8);
  const out = [raw.subarray(0, 2)];
  let i = 2;
  while (i < raw.length) {
    assert.equal(raw[i], 255);
    const kind = raw[i + 1];
    if (kind === 218) break;
    const end = i + 2 + raw.readUInt16BE(i + 2);
    assert(end >= i + 4 && end < raw.length);
    if ((kind < 224 || kind > 239) && kind !== 254) out.push(raw.subarray(i, end));
    i = end;
  }
  assert(i < raw.length && raw.readUInt16BE(raw.length - 2) === 0xffd9);
  out.push(raw.subarray(i));
  const bytes = Buffer.concat(out);
  for (const marker of ['Exif', 'ISIC', 'ICC_PROFILE', 'Photoshop', 'http://', 'https://'])
    assert(!bytes.includes(marker), 'Periksa kembali metadata sampel.');
  return bytes;
}

async function main() {
  const image = process.env[cloud ? 'BRICKLAB_CLOUD_JPEG' : 'BRICKLAB_TEST_JPEG'];
  assert(image && fs.existsSync(image), 'Tentukan satu JPEG anonim berizin untuk lingkungan ini.');
  const sample = strip(fs.readFileSync(image));
  const browser = await chromium.launch({args: process.platform === 'win32' ? ['--use-angle=d3d11'] : []});
  const p = await browser.newPage({viewport: {width: 1440, height: 900}, reducedMotion: 'reduce'});
  const errors = [];
  p.on('pageerror', e => errors.push(e.name));
  let lab;
  const q = selector => lab.locator(selector).first();
  const click = id => q('[data-act="' + id + '"]').click();
  const read = fn => lab.evaluate(fn);
  async function submit(id, timeout) {
    const before = await read(() => version);
    const start = Date.now();
    await click(id);
    await lab.waitForFunction(v => version > v && !pending, before, {timeout, polling: 500});
    assert(await read(() => !data.error), 'Server melaporkan kegagalan pada ' + id);
    return ((Date.now() - start) / 1000).toFixed(1);
  }
  async function download(id, ext) {
    const saving = p.waitForEvent('download', {timeout: 60000});
    // Tangani penolakan lebih awal bila klik atau permintaan ekspor gagal.
    saving.catch(() => {});
    if (ext === 'png') await click(id);
    else await submit(id, 50000);
    const manual = setTimeout(() => q('.manualSave').click({timeout: 1500}).catch(() => {}), 2800);
    try {
      const file = await saving;
      try {
        assert(file.suggestedFilename().endsWith('.' + ext));
        assert.equal(await file.failure(), null);
        return fs.readFileSync(await file.path());
      } finally { await file.delete(); }
    } finally { clearTimeout(manual); }
  }
  try {
    lab = await openLab(p);
    await q('[data-st="0"]').click();
    for (const arch of ['both', 'CN', 'RN']) {
      const key = 'prepare-' + arch;
      if (await q('[data-act="' + key + '"]').isVisible()) await submit(key, 220000);
    }
    assert(await read(() => allowed().length === 2 && !!scene));
    await q('#model').selectOption('both');
    await click('acquire');
    const modal = lab.parentFrame().locator('[role=dialog]');
    await modal.waitFor();
    verifyOrigin(p, lab);
    await modal.locator('[data-testid=stCheckbox] label').click();
    const input = modal.locator('input[type=file]');
    await input.waitFor({state: 'attached'});
    verifyOrigin(p, lab);
    await input.setInputFiles({name: 'sampel.jpg', mimeType: 'image/jpeg', buffer: sample});
    await modal.getByText('Tinjau di lab', {exact: true}).click();
    await modal.waitFor({state: 'hidden'});
    await q('[data-act=analyze]').waitFor();
    await p.waitForTimeout(1200);
    console.log('Prediksi dua model (detik)', await submit('analyze', 130000));
    assert(await read(() => current()?.status === 'accepted' && ['CN', 'RN'].every(a => {
      const r = current().results[a];
      return r.status === 'accepted' && r.tag === a + '-O2' && r.scores.length === 10
        && new Set(r.scores.map(s => s.class_id)).size === 10
        && r.scores.every(s => Number.isFinite(s.probability) && s.probability >= 0 && s.probability <= 1)
        && Math.abs(r.scores.reduce((t, s) => t + s.probability, 0) - 1) < 1e-4;
    })));
    await click('go2');
    await q('#xModel').selectOption('both');
    await q('#budget').selectOption('Standar');
    await read(() => {
      window.canvasRef = document.querySelector('#bunker');
      window.targetRef = target;
    });
    for (const [key, name] of [[1, 'Grad-CAM++'], [0, 'SHAP'], [2, 'LIME']]) {
      await click('method-' + key);
      console.log('Mulai', name, 'Standar');
      const elapsed = await submit('xai', 900000);
      const rows = await read(() => ['CN', 'RN'].map(a => {
        const entry = current()?.maps?.[a]?.[method];
        return [a, entry?.status, entry?.budget, entry?.method, entry?.seconds,
          entry?.target === window.targetRef, entry?.details?.samples ?? entry?.details?.max_evals ?? entry?.details?.layer];
      }));
      console.log('Detik antarmuka', elapsed, 'hasil', JSON.stringify(rows));
      for (const [arch, status, budget, method, seconds, matched, detail] of rows) {
        assert(status === 'ok' && budget === 'Standar' && method === name && matched && seconds > 0);
        if (name === 'LIME') assert.equal(detail, 1000);
        if (name === 'SHAP') assert.equal(detail, 500);
        const png = await download('map-' + arch, 'png');
        assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
        assert(png.readUInt32BE(16) === 224 && png.readUInt32BE(20) === 224);
      }
      await q('#opacity').fill('42');
      assert(await read(() => {
        const images = Array.from(document.querySelectorAll('#panel .overlay'));
        return images.length >= 2 && images.every(i => i.naturalWidth === 224 && i.style.opacity === '0.42');
      }));
      // Uji pilihan satu model setelah perbandingan tanpa mengulang komputasi.
      await read(() => { window.previousMaps = JSON.stringify(current().maps); });
      for (const arch of ['CN', 'RN']) {
        await q('#xModel').selectOption(arch);
        const seconds = await submit('xai', 150000);
        assert(await read(() => JSON.stringify(current().maps) === window.previousMaps),
          'Peta berubah atau hilang saat berpindah ke ' + arch);
        console.log('Peta tersimpan', arch, seconds);
      }
      await read(() => { delete window.previousMaps; });
      await q('#xModel').selectOption('both');
      assert(await read(() => window.canvasRef && window.canvasRef === document.querySelector('#bunker')));
    }
    await click('go3');
    const pdf = await download('pdf', 'pdf');
    assert(pdf.subarray(0, 5).equals(Buffer.from('%PDF-')) && pdf.includes('%%EOF'));
    const doc = JSON.parse(await download('json', 'json'));
    assert(!doc.masukan && doc.model.length === 2);
    assert(doc.model.every(r => r.xai.length === 3 && r.peringkat.length === 10
      && r.xai.every(x => x.budget === 'Standar' && !x.map)));
    const csv = await download('csv', 'csv');
    const lines = csv.toString().trim().split(/\r?\n/);
    assert(lines.length === 3 && lines.slice(1).every(row => ['Grad-CAM++', 'SHAP', 'LIME'].every(m => row.includes(m))));
    assert.deepEqual(errors, []);
    console.log('Lulus 6 XAI, 6 PNG, opasitas, pergantian model, PDF, JSON, CSV');
  } finally {
    try {
      if (lab && !lab.isDetached() && await read(() => !pending && items().length > 0)) {
        await read(() => { delete window.previousMaps; go(3); });
        await submit('clear', 30000);
        assert(await read(() => !items().length && !data.state.history.length && !reportURL));
        console.log('Sesi kosong');
      }
    } finally { await browser.close(); }
  }
}
main().catch(e => {
  console.error(e.name, e.message.split('\n')[0].slice(0, 160));
  process.exitCode = 1;
});
