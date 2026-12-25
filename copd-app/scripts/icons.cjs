// Draws every app icon from public/icon.svg. Needs Playwright's Chromium. Run: node scripts/icons.cjs
const { chromium } = require("playwright"); const fs = require("fs"); const path = require("path");
(async () => {
  const svg = fs.readFileSync("public/icon.svg", "utf8"), b = await chromium.launch();
  const shot = async (file, size, { scale = 1, square = false, round = false, clear = false } = {}) => {
    if (!fs.existsSync(path.dirname(file))) return;
    const p = await b.newPage({ viewport: { width: size, height: size } });
    let art = svg; if (square || clear) art = art.replace('rx="96"', 'rx="0"'); if (round) art = art.replace('rx="96"', 'rx="256"');
    if (clear) art = art.replace('fill="#0b5e68"', 'fill="none"');
    await p.setContent(`<style>*{margin:0}body{display:grid;place-items:center;height:100vh;background:transparent}svg{width:${scale * 100}%;height:${scale * 100}%}</style>${art}`);
    await p.screenshot({ path: file, omitBackground: !square }); await p.close();
  };
  await shot("build/icon.png", 512);
  await shot("public/icon-180.png", 180, { square: true }); await shot("public/icon-512.png", 512, { square: true });
  await shot("ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png", 1024, { square: true });
  for (const [d, k] of [["mdpi", 1], ["hdpi", 1.5], ["xhdpi", 2], ["xxhdpi", 3], ["xxxhdpi", 4]]) {
    const r = `android/app/src/main/res/mipmap-${d}/`;
    await shot(r + "ic_launcher.png", 48 * k); await shot(r + "ic_launcher_round.png", 48 * k, { round: true });
    await shot(r + "ic_launcher_foreground.png", 108 * k, { scale: 0.62, clear: true });
  }
  await b.close();
})();
