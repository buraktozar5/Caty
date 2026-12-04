/* Renders the app icon with the game's own art (headless Chromium).
 * node tools/make-icons.js  -> www/icons/*.png and Android launcher icons */
'use strict';
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const ROOT = path.join(__dirname, '..');
const art = fs.readFileSync(path.join(ROOT, 'www/js/art.js'), 'utf8');

function drawScript(size, mode) {
  // mode: 'full' (square with background), 'round' (circle), 'fg' (adaptive foreground, transparent), 'bg'
  return `(() => {
    const c = document.createElement('canvas'); c.width = c.height = ${size};
    const ctx = c.getContext('2d'); const S = ${size}; const A = window.Art;
    const mode = '${mode}';
    function bg() {
      const g = ctx.createLinearGradient(0, 0, 0, S); g.addColorStop(0, '#FFC989'); g.addColorStop(1, '#F58F5C');
      ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
      ctx.globalAlpha = 0.18;
      [[0.18,0.2,0.07],[0.3,0.12,0.05],[0.82,0.78,0.07],[0.7,0.88,0.05]].forEach(p => A.drawPaw(ctx, p[0]*S, p[1]*S, p[2]*S, '#FFFFFF'));
      ctx.globalAlpha = 1;
    }
    if (mode === 'round') { ctx.beginPath(); ctx.arc(S/2, S/2, S/2, 0, Math.PI*2); ctx.clip(); }
    if (mode !== 'fg') bg();
    if (mode === 'bg') return c.toDataURL('image/png');
    const k = mode === 'fg' ? 0.62 : 0.86; // adaptive icons keep the art in the safe zone
    ctx.translate(S/2, S/2); ctx.scale(k, k); ctx.translate(-S/2, -S/2);
    // cushion
    ctx.fillStyle = 'rgba(120,50,20,0.18)'; A.ell(ctx, S*0.5, S*0.86, S*0.4, S*0.06); ctx.fill();
    A.ell(ctx, S*0.5, S*0.8, S*0.42, S*0.1); ctx.fillStyle = '#F49AB5'; ctx.fill();
    A.ell(ctx, S*0.5, S*0.77, S*0.36, S*0.07); ctx.fillStyle = '#FFC2D3'; ctx.fill();
    A.drawCat(ctx, 'mama', S*0.42, S*0.5, S*0.62, { face: 1, t: 0.6, scale: 1, look: 0.3 });
    A.drawCat(ctx, 0, S*0.7, S*0.66, S*0.36, { face: -1, t: 1.2, scale: 1, look: -0.6 });
    return c.toDataURL('image/png');
  })()`;
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent('<html><body></body></html>');
  await page.addScriptTag({ content: art });
  async function render(size, mode, file) {
    const url = await page.evaluate(drawScript(size, mode));
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'));
  }
  await render(192, 'full', path.join(ROOT, 'www/icons/icon-192.png'));
  await render(512, 'full', path.join(ROOT, 'www/icons/icon-512.png'));
  await render(512, 'fg', path.join(ROOT, 'www/icons/fg-512.png'));
  await render(512, 'full', path.join(ROOT, 'www/icons/icon-maskable-512.png'));
  await render(1024, 'full', path.join(ROOT, 'store/icon-1024.png'));
  await render(512, 'full', path.join(ROOT, 'store/play-icon-512.png'));
  const res = path.join(ROOT, 'android/app/src/main/res');
  if (fs.existsSync(res)) {
    const dens = { mdpi: 1, hdpi: 1.5, xhdpi: 2, xxhdpi: 3, xxxhdpi: 4 };
    for (const [d, f] of Object.entries(dens)) {
      await render(Math.round(48 * f), 'full', path.join(res, `mipmap-${d}/ic_launcher.png`));
      await render(Math.round(48 * f), 'round', path.join(res, `mipmap-${d}/ic_launcher_round.png`));
      await render(Math.round(108 * f), 'fg', path.join(res, `mipmap-${d}/ic_launcher_foreground.png`));
    }
    // splash images: same sizes as the template ones
    const { execSync } = require('child_process');
    for (const dir of fs.readdirSync(res).filter(d => d.startsWith('drawable'))) {
      const f = path.join(res, dir, 'splash.png');
      if (!fs.existsSync(f)) continue;
      const buf = fs.readFileSync(f), w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
      const url = await page.evaluate(([w, h, icon]) => new Promise(done => {
        const c = document.createElement('canvas'); c.width = w; c.height = h; const ctx = c.getContext('2d');
        const g = '#FCE3C8';
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        const img = new Image(); img.onload = () => { const s = Math.min(w, h) * 0.42; ctx.save(); ctx.beginPath(); const x = w/2 - s/2, y = h*0.45 - s/2, r = s*0.22;
          ctx.moveTo(x+r, y); ctx.arcTo(x+s, y, x+s, y+s, r); ctx.arcTo(x+s, y+s, x, y+s, r); ctx.arcTo(x, y+s, x, y, r); ctx.arcTo(x, y, x+s, y, r); ctx.clip();
          ctx.drawImage(img, x, y, s, s); ctx.restore(); done(c.toDataURL('image/png')); };
        img.src = icon;
      }), [w, h, 'data:image/png;base64,' + fs.readFileSync(path.join(ROOT, 'www/icons/icon-512.png')).toString('base64')]);
      fs.writeFileSync(f, Buffer.from(url.split(',')[1], 'base64'));
    }
  }
  await browser.close();
  console.log('icons written');
})();
