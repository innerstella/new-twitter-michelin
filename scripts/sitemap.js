// public/sitemap.xml을 scripts/routes.js에서 만든다. `npm run build` 전에 자동 실행(prebuild).
const fs = require('fs');
const path = require('path');
const { SITE_URL, PAGES } = require('./routes');

// Firebase Hosting은 /about → /about/ 로 301 이동시키므로, 최종 주소(끝에 /)를 적는다.
const toUrl = (pagePath) =>
  pagePath === '/' ? `${SITE_URL}/` : `${SITE_URL}${encodeURI(pagePath)}/`;

const body = PAGES.map(
  ({ path: pagePath, changefreq, priority }) => `  <url>
    <loc>${toUrl(pagePath)}</loc>
    <changefreq>${changefreq}</changefreq>
    <priority>${priority}</priority>
  </url>`
).join('\n');

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`;

fs.writeFileSync(path.join(__dirname, '..', 'public', 'sitemap.xml'), xml);
console.log(`sitemap.xml: ${PAGES.length}개 주소`);
