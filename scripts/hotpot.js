// 훠궈 소스 목록(src/data/hotpot.json)을 DB(Supabase hotpot_source)에서 받아 온다. `npm run build` 전에 자동 실행(prebuild).
//
// 상세 페이지(/hotpot/detail/:id)를 프리렌더링하고 sitemap에 넣으려면 빌드 때 소스 id 목록이 필요하다 (#49).
// 홈의 인기 소스 TOP 3(src/data/hotpot-top.json)도 같이 만든다 (#91). 조회수는 빌드 시점 값이다.
// 앱과 같은 공개 읽기(Supabase REST + publishable 키)를 쓰고, 조회수는 바뀌지 않는다 (#93).
// 키가 없거나 받아 오지 못하면 저장소의 파일을 그대로 쓰고 빌드는 계속한다.
const fs = require('fs');
const path = require('path');

try {
  // 로컬 빌드용 (.env). CI는 워크플로 env로 넘긴다
  require('dotenv').config();
} catch {
  // dotenv가 없어도 환경 변수만 있으면 된다
}

const OUT = path.join(__dirname, '..', 'src', 'data', 'hotpot.json');
const TOP_OUT = path.join(__dirname, '..', 'src', 'data', 'hotpot-top.json');
const TOP_COUNT = 3;
const supabaseUrl = process.env.REACT_APP_SUPABASE_URL;
const supabaseKey = process.env.REACT_APP_SUPABASE_PUBLISHABLE_KEY;

/** DB 행 → { id, name, keyword, ingredient, view }. 앱의 toRecipe와 같은 규칙 */
const toRecipe = (row) => ({
  id: row.id,
  name: row.name ?? '',
  keyword: row.keyword ?? '',
  ingredient: Array.isArray(row.ingredients)
    ? row.ingredients
    : String(row.ingredients ?? '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
  view: Number(row.view ?? 0),
});

const fetchAll = async () => {
  const url = new URL('/rest/v1/hotpot_source', supabaseUrl);
  url.searchParams.set('select', 'id,name,keyword,ingredients,view');
  const res = await fetch(url, {
    headers: { apikey: supabaseKey, Authorization: `Bearer ${supabaseKey}` },
  });
  if (!res.ok) throw new Error(`Supabase ${res.status}`);
  return res.json();
};

const main = async () => {
  if (!supabaseUrl || !supabaseKey) {
    console.log(
      'hotpot: Supabase 설정이 없어 저장소의 hotpot.json을 그대로 씀'
    );
    return;
  }
  const recipes = (await fetchAll()).map(toRecipe).filter((r) => r.name);
  if (recipes.length === 0) throw new Error('소스가 0개');

  // 상세 프리렌더용 목록에는 조회수를 넣지 않는다 (빌드마다 파일이 바뀌지 않게)
  const list = recipes
    .map(({ view, ...rest }) => rest)
    .sort((a, b) => a.id.localeCompare(b.id));
  fs.writeFileSync(OUT, `${JSON.stringify(list, null, 2)}\n`);
  console.log(`hotpot: 소스 ${list.length}개 저장`);

  const top = [...recipes]
    .sort((a, b) => b.view - a.view || a.name.localeCompare(b.name, 'ko'))
    .slice(0, TOP_COUNT)
    .map(({ id, name, keyword, view }) => ({ id, name, keyword, view }));
  fs.writeFileSync(TOP_OUT, `${JSON.stringify(top, null, 2)}\n`);
  console.log(
    `hotpot: 인기 TOP ${top.length} 저장 (${top.map((r) => r.name).join(', ')})`
  );
};

main().catch((error) => {
  console.warn(
    `hotpot: 받아 오지 못해 저장소의 hotpot.json을 그대로 씀 (${error.message})`
  );
});
