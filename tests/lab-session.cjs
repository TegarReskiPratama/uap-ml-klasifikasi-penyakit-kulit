// Batasi uji unggahan ke alamat lokal atau aplikasi publik yang telah diizinkan.
const assert = require('node:assert/strict');
const url = new URL(process.env.LAB_URL || 'http://127.0.0.1:8590');
const cloud = process.env.BRICKLAB_CLOUD_TEST === '1';
if (cloud) {
  assert.equal(url.href, 'https://dermalens-bricklab06.streamlit.app/');
} else {
  assert(url.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(url.hostname),
    'Gunakan localhost. Uji publik perlu izin khusus dan alamat resmi.');
}

function verifyOrigin(page, frame) {
  for (const source of [page, frame, frame.parentFrame()]) {
    assert(source && new URL(source.url()).origin === url.origin, 'Alamat aplikasi berubah.');
  }
}

async function openLab(page) {
  await page.goto(url.href, {waitUntil: 'domcontentloaded', timeout: 60000});
  const until = Date.now() + 120000;
  while (Date.now() < until) {
    const lab = page.frames().find(f => /\/component\/[^/]*brick_lab\//.test(f.url()));
    if (lab && await lab.locator('#room:not([hidden])').isVisible().catch(() => false)) {
      verifyOrigin(page, lab);
      assert(await lab.evaluate(() => data.brand === 'DermaLens / Brick Lab 06'
        && data.research?.run === '01_da4ec591c01c' && rooms.length === 21),
        'Identitas aplikasi atau versi riset tidak sesuai.');
      return lab;
    }
    await page.waitForTimeout(500);
  }
  throw Error('Lab belum siap dalam 120 detik. Periksa apakah Streamlit aktif.');
}

module.exports = {openLab, verifyOrigin, cloud};
