/**
 * 훠궈 소스 조회수를 올릴지 정한다 (#84).
 *
 * 조회수는 브라우저가 DB 함수(increment_hotpot_view)로 1씩 올리므로, 새로고침이나 크롤러 방문에도 오른다.
 * 간단한 방지만 한다: 같은 기기에서는 소스마다 하루 한 번, 알려진 봇·크롤러는 올리지 않음.
 * 조작을 완전히 막으려면 서버로 옮겨야 한다 (이번 범위 밖).
 */

const STORAGE_KEY = 'hotpot-viewed';

/** 프리렌더링(ReactSnap), 검색엔진·SNS 미리보기 봇, 헤드리스 브라우저 */
const BOT_PATTERN =
  /ReactSnap|bot|crawl|spider|slurp|mediapartners|facebookexternalhit|kakaotalk-scrap|yeti|daumoa|headless|lighthouse|pagespeed/i;

export const isBot = (userAgent = navigator.userAgent) =>
  BOT_PATTERN.test(userAgent);

/** 기기 기준 오늘 날짜 (YYYY-MM-DD) */
const today = () => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

const readViewed = (): Record<string, string> => {
  try {
    const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '{}');
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
};

/**
 * 이번 방문에서 조회수를 올려야 하면 true를 돌려주고, 오늘 본 것으로 기록한다.
 * localStorage를 쓸 수 없는 환경(사생활 보호 모드 등)에서는 예전처럼 매번 올린다.
 */
export const shouldCountView = (id: string) => {
  if (isBot()) return false;
  const date = today();
  const viewed = readViewed();
  if (viewed[id] === date) return false;

  // 지난 날짜 기록은 지워서 저장소가 커지지 않게 한다
  const next: Record<string, string> = { [id]: date };
  Object.entries(viewed).forEach(([key, value]) => {
    if (value === date) next[key] = value;
  });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // 저장하지 못해도 조회수는 올린다
  }
  return true;
};
