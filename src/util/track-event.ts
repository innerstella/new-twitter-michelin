/**
 * @description GA4 이벤트 전송 (#42)
 * - gtag는 public/index.html에서 불러온다. 광고 차단 등으로 없으면 아무것도 하지 않는다.
 * - react-snap 프리렌더링 중에는 보내지 않는다.
 * - 이벤트 이름은 GA 콘솔에서 주요 이벤트로 지정할 때 그대로 쓰이므로 바꾸지 않는다.
 */
export type TrackEventName =
  | 'search_x' // X(트위터) 검색으로 이동 (홈·그룹 검색, 해시태그 시트)
  | 'click_search_fallback' // X 검색 뒤 대체 동선 링크 클릭 (#59)
  | 'click_recommend_hashtag' // 추천 해시태그 → 그룹 페이지 이동
  | 'click_hashtag' // 해시태그 배지 클릭 (바텀시트 열림)
  | 'copy_hashtag' // 바텀시트에서 태그 복사
  | 'search_group' // 그룹별로 보기 검색 (입력이 멈췄을 때 한 번)
  | 'toggle_my_group' // 그룹 페이지 ☆ 내 그룹 추가·해제
  | 'view_hotpot_recipe' // 훠궈 소스 상세 조회
  | 'click_home_hotpot' // 홈 인기 훠궈 소스 TOP 3 클릭 (#91)
  | 'click_shop' // 소상공인 가게 카드·지도 마커 클릭
  | 'click_banner' // 홈 배너 클릭
  | 'click_coffee' // 커피 후원 버튼 클릭
  | 'toggle_theme'; // 다크모드 전환 (푸터 버튼)

export default function trackEvent(
  name: TrackEventName,
  params: Record<string, string | number> = {}
) {
  if (navigator.userAgent === 'ReactSnap') return;
  window.gtag?.('event', name, params);
}
