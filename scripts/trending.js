// 트렌딩 해시태그 집계 (#2)
// GA4에 쌓인 click_hashtag·copy_hashtag 이벤트를 최근 DAYS일 기준으로 세어
// src/data/trending.json에 저장한다. 배포 워크플로가 빌드 전에 실행한다.
//
// 필요한 환경 변수 (GitHub 시크릿)
//   GA_PROPERTY_ID          GA4 속성 ID (숫자. G-로 시작하는 측정 ID가 아님)
//   GA_SERVICE_ACCOUNT_JSON 속성에 '뷰어' 권한이 있는 서비스 계정 키(JSON 전체)
//
// 키가 없거나 GA 호출이 실패하면 경고만 남기고 기존 파일을 그대로 둔다.
// (PR 미리보기·로컬 빌드는 저장소에 있는 파일로 빌드된다)
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const groupData = require('../src/data/group.json');

const OUT = path.join(__dirname, '../src/data/trending.json');
const DAYS = 7;
const LIMIT = 5;
const EVENTS = ['click_hashtag', 'copy_hashtag'];

const base64url = (input) => Buffer.from(input).toString('base64url');

/** 서비스 계정 키로 OAuth 액세스 토큰을 받는다 (외부 라이브러리 없이 JWT 서명) */
async function getAccessToken({ client_email, private_key }) {
  const now = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const claims = base64url(
    JSON.stringify({
      iss: client_email,
      scope: 'https://www.googleapis.com/auth/analytics.readonly',
      aud: 'https://oauth2.googleapis.com/token',
      iat: now,
      exp: now + 3600,
    })
  );
  const signature = crypto
    .createSign('RSA-SHA256')
    .update(`${header}.${claims}`)
    .sign(private_key, 'base64url');

  const res = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${header}.${claims}.${signature}`,
    }),
  });
  if (!res.ok) throw new Error(`토큰 발급 실패 ${res.status}`);
  return (await res.json()).access_token;
}

/** GA Data API로 이벤트·그룹·태그별 횟수를 받는다 */
async function runReport(propertyId, token) {
  const res = await fetch(
    `https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        dateRanges: [{ startDate: `${DAYS}daysAgo`, endDate: 'today' }],
        dimensions: [
          { name: 'eventName' },
          { name: 'customEvent:group' },
          { name: 'customEvent:hashtag' },
        ],
        metrics: [{ name: 'eventCount' }],
        dimensionFilter: {
          filter: { fieldName: 'eventName', inListFilter: { values: EVENTS } },
        },
        limit: 10000,
      }),
    }
  );
  if (!res.ok) {
    throw new Error(`GA 보고서 실패 ${res.status}: ${await res.text()}`);
  }
  return (await res.json()).rows ?? [];
}

/** GA 행을 group.json에 있는 태그만 남겨 순위로 만든다 */
function rank(rows) {
  const valid = new Map(groupData.map((g) => [g.name, new Set(g.tag)]));
  const scores = new Map();
  for (const row of rows) {
    const [eventName, group, hashtag] = row.dimensionValues.map((d) => d.value);
    if (!valid.get(group)?.has(hashtag)) continue;
    const count = Number(row.metricValues[0].value) || 0;
    const key = `${group}\u0000${hashtag}`;
    const item = scores.get(key) ?? { group, hashtag, clicks: 0, copies: 0 };
    if (eventName === 'click_hashtag') item.clicks += count;
    else item.copies += count;
    scores.set(key, item);
  }
  // 복사는 누른 뒤에 하는 일이라 더 강한 관심으로 보고 2배로 친다
  const score = (i) => i.clicks + i.copies * 2;
  return Array.from(scores.values())
    .sort((a, b) => score(b) - score(a) || a.hashtag.localeCompare(b.hashtag))
    .slice(0, LIMIT);
}

async function main() {
  const propertyId = process.env.GA_PROPERTY_ID;
  const keyJson = process.env.GA_SERVICE_ACCOUNT_JSON;
  if (!propertyId || !keyJson) {
    console.log('trending: GA 키가 없어 기존 trending.json을 그대로 씁니다.');
    return;
  }
  try {
    const token = await getAccessToken(JSON.parse(keyJson));
    const items = rank(await runReport(propertyId, token));
    const data = { updatedAt: new Date().toISOString(), days: DAYS, items };
    fs.writeFileSync(OUT, JSON.stringify(data, null, 2) + '\n');
    console.log(`trending: 해시태그 ${items.length}개 저장`);
  } catch (err) {
    // 집계 실패로 배포가 멈추지 않게 한다
    console.warn(`trending: 집계 실패, 기존 파일 유지 (${err.message})`);
  }
}

main();
