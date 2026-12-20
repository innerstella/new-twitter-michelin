// 훠궈 소스 목록(src/data/hotpot.json)을 Firestore에서 받아 온다. `npm run build` 전에 자동 실행(prebuild).
//
// 상세 페이지(/hotpot/detail/:id)를 프리렌더링하고 sitemap에 넣으려면 빌드 때 소스 id 목록이 필요하다 (#49).
// 앱과 같은 공개 읽기(Firestore REST + 웹 API 키)를 쓰고, 조회수는 바뀌지 않는다.
// 키가 없거나 받아 오지 못하면 저장소의 hotpot.json을 그대로 쓰고 빌드는 계속한다.
const fs = require('fs');
const path = require('path');

try {
  // 로컬 빌드용 (.env). CI는 워크플로 env로 넘긴다
  require('dotenv').config();
} catch {
  // dotenv가 없어도 환경 변수만 있으면 된다
}

const OUT = path.join(__dirname, '..', 'src', 'data', 'hotpot.json');
const projectId = process.env.REACT_APP_HOTPOT_FIREBASE_PROJECT_ID;
const apiKey = process.env.REACT_APP_HOTPOT_FIREBASE_API_KEY;

const str = (field) => field?.stringValue ?? '';

/** Firestore 문서 → { id, name, keyword, ingredient }. 앱의 toRecipe와 같은 규칙 */
const toRecipe = (doc) => {
  const f = doc.fields ?? {};
  const raw = f.ingredients;
  const ingredient = raw?.arrayValue
    ? (raw.arrayValue.values ?? []).map(str).filter(Boolean)
    : str(raw)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
  return {
    id: doc.name.split('/').pop(),
    name: str(f.name),
    keyword: str(f.keyword),
    ingredient,
  };
};

const fetchAll = async () => {
  const docs = [];
  let pageToken = '';
  do {
    const url = new URL(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/source`
    );
    url.searchParams.set('pageSize', '300');
    url.searchParams.set('key', apiKey);
    if (pageToken) url.searchParams.set('pageToken', pageToken);
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Firestore ${res.status}`);
    const body = await res.json();
    docs.push(...(body.documents ?? []));
    pageToken = body.nextPageToken ?? '';
  } while (pageToken);
  return docs;
};

const main = async () => {
  if (!projectId || !apiKey) {
    console.log(
      'hotpot: Firebase 설정이 없어 저장소의 hotpot.json을 그대로 씀'
    );
    return;
  }
  const recipes = (await fetchAll())
    .map(toRecipe)
    .filter((r) => r.name)
    .sort((a, b) => a.id.localeCompare(b.id));
  if (recipes.length === 0) throw new Error('소스가 0개');
  fs.writeFileSync(OUT, `${JSON.stringify(recipes, null, 2)}\n`);
  console.log(`hotpot: 소스 ${recipes.length}개 저장`);
};

main().catch((error) => {
  console.warn(
    `hotpot: 받아 오지 못해 저장소의 hotpot.json을 그대로 씀 (${error.message})`
  );
});
