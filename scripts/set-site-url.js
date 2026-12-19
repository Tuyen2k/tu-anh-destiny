// Dùng:  node scripts/set-site-url.js https://TEN-GITHUB.github.io/TEN-REPO/
// Thay __SITE_URL__ trong index.html bằng link thật (og:image, og:url, canonical... phải là link tuyệt đối).
const fs = require('fs'), path = require('path');
let url = process.argv[2];
if (!/^https:\/\/.+/.test(url || '')) { console.error('Cần link https đầy đủ, ví dụ: https://abc.github.io/thiep-cuoi/'); process.exit(1); }
if (!url.endsWith('/')) url += '/';
const f = path.join(__dirname, '..', 'index.html');
const src = fs.readFileSync(f, 'utf8');
if (!src.includes('__SITE_URL__')) { console.log('Không còn __SITE_URL__ để thay (đã đặt link trước đó?).'); process.exit(0); }
fs.writeFileSync(f, src.split('__SITE_URL__').join(url));
console.log('Đã đặt link:', url);
