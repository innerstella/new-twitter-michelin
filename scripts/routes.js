// 프리렌더링(react-snap)과 sitemap.xml이 함께 쓰는 경로 목록.
// 페이지를 추가하면 여기에 넣는다.
const groupData = require('../src/data/group.json');
// 빌드 전에 scripts/hotpot.js가 Firestore에서 새로 받아 온다 (#49)
const hotpotData = require('../src/data/hotpot.json');

const SITE_URL = 'https://twitter-michelin.web.app';

/** 정적 페이지 (sitemap 우선순위·갱신 주기 포함) */
const STATIC_PAGES = [
  { path: '/', changefreq: 'daily', priority: '1.0' },
  { path: '/recommend', changefreq: 'weekly', priority: '0.8' },
  { path: '/group-list', changefreq: 'weekly', priority: '0.8' },
  { path: '/hotpot', changefreq: 'weekly', priority: '0.8' },
  { path: '/smallshop', changefreq: 'daily', priority: '0.8' },
  { path: '/log', changefreq: 'weekly', priority: '0.5' },
  { path: '/about', changefreq: 'monthly', priority: '0.6' },
  { path: '/privacy', changefreq: 'monthly', priority: '0.4' },
];

/** 그룹 페이지: src/data/group.json에서 만든다 */
const GROUP_PAGES = groupData.map((group) => ({
  path: `/group/${group.name}`,
  changefreq: 'monthly',
  priority: '0.5',
}));

/** 훠궈 소스 상세: src/data/hotpot.json에서 만든다 (#49). 목록에 없는 새 소스는 firebase.json 재작성으로 빈 셸이 나간다 */
const HOTPOT_PAGES = hotpotData.map((recipe) => ({
  path: `/hotpot/detail/${recipe.id}`,
  changefreq: 'monthly',
  priority: '0.6',
}));

const PAGES = [...STATIC_PAGES, ...GROUP_PAGES, ...HOTPOT_PAGES];

/** react-snap include. /404.html은 없는 주소용 페이지로, sitemap에는 넣지 않는다. */
const SNAP_ROUTES = [...PAGES.map((page) => page.path), '/404.html'];

module.exports = { SITE_URL, PAGES, SNAP_ROUTES };
