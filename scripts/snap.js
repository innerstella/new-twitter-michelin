// react-snap 프리렌더링. `npm run build` 뒤에 자동 실행(postbuild).
//
// 1. 경로는 scripts/routes.js에서 가져온다 (그룹 페이지 포함).
// 2. Firestore·Supabase 데이터가 스냅샷에 들어가도록 외부 요청을 막지 않는다.
//    대신 광고·통계 스크립트(data-snap-skip)는 스냅샷 중에 실행되지 않게 잠시 꺼 두었다가,
//    스냅샷이 끝나면 모든 HTML에서 원래대로 되돌린다. 실행되면 광고 마크업·중복 스크립트가 HTML에 남는다.
const fs = require('fs');
const path = require('path');
const { run } = require('react-snap');
const { reactSnap } = require('../package.json');
const { SNAP_ROUTES } = require('./routes');

const BUILD_DIR = path.join(__dirname, '..', 'build');
const DISABLED_TYPE = ' type="text/snap-skip"';

const listHtmlFiles = (dir) =>
  fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return listHtmlFiles(full);
    return entry.name.endsWith('.html') ? [full] : [];
  });

const disableThirdPartyScripts = () => {
  const indexPath = path.join(BUILD_DIR, 'index.html');
  const html = fs.readFileSync(indexPath, 'utf8');
  const next = html.replace(
    /<script(?=[^>]*\bdata-snap-skip\b)/g,
    `<script${DISABLED_TYPE}`
  );
  const count = (next.match(/text\/snap-skip/g) || []).length;
  if (count === 0)
    throw new Error(
      'data-snap-skip 스크립트를 찾지 못했어요. public/index.html을 확인하세요.'
    );
  fs.writeFileSync(indexPath, next);
  console.log(`외부 스크립트 ${count}개를 스냅샷 동안 끔`);
};

const restoreThirdPartyScripts = () => {
  const files = listHtmlFiles(BUILD_DIR);
  files.forEach((file) => {
    const html = fs.readFileSync(file, 'utf8');
    fs.writeFileSync(file, html.split(DISABLED_TYPE).join(''));
  });
  const leftover = files.filter((file) =>
    fs.readFileSync(file, 'utf8').includes('text/snap-skip')
  );
  if (leftover.length > 0)
    throw new Error(`외부 스크립트 복원 실패: ${leftover.join(', ')}`);
  console.log(`HTML ${files.length}개에서 외부 스크립트 복원`);
};

const main = async () => {
  disableThirdPartyScripts();
  await run({
    publicPath: '/',
    // react-snap CLI와 같은 동작 (react-scripts 5에서는 이 값이 비어 있음)
    fixWebpackChunksIssue: undefined,
    ...reactSnap,
    include: SNAP_ROUTES,
  });
  restoreThirdPartyScripts();
};

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
