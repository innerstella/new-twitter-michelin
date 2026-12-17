# 애드센스 반려 대응: 크롤러가 받는 HTML 바로잡기

## 배경 (2026-12-18 배포 사이트 확인 결과)

- `/about`, `/privacy`, `/smallshop`, 없는 주소(`/group/x`)가 모두 **홈 화면과 똑같은 HTML**을 200으로 받음
  - react-snap이 `build/index.html`을 홈 스냅샷으로 덮어씀 → `firebase.json`의 `"**" → /index.html` 재작성으로 프리렌더링 안 된 모든 주소가 홈이 됨
- `/hotpot`은 프리렌더링됐지만 소스 목록이 비어 있음 (`skipThirdPartyRequests: true`로 Firestore 요청이 막힌 것으로 추정)
- 모든 페이지의 `<title>`·description이 같음
- 이미 있는 것: react-snap이 만든 빈 셸 `/200.html`, ads.txt, 애드센스 스크립트, robots.txt, sitemap.xml

## 목표

크롤러가 각 주소에서 **그 페이지의 실제 내용**을 받고, 없는 주소는 **404**를 받는다.

## 계획

### 1단계: 정적 페이지 프리렌더링 (핵심, 가장 작음)
- [x] `package.json` `reactSnap.include`에 `/about`, `/privacy`, `/smallshop` 추가
- [x] `sitemap.xml`과 include 목록이 같은지 맞추기

### 2단계: 재작성 규칙 정리 + 404 (#12와 함께)
- [x] `firebase.json`의 `"**" → /index.html`을 없애고, 동적 경로만 빈 셸로 보냄
  - `/hotpot/detail/**` → `/200.html`
- [x] 프리렌더링된 경로는 각자의 `xxx/index.html`이 그대로 나가게 둠 (`trailingSlash` 동작 확인)
- [x] 앱에 `path="*"` 404 화면을 만들고, react-snap이 `/404.html`로 스냅샷 (계획 변경: 정적 파일 대신 앱 화면을 프리렌더링)
- [x] 그룹 페이지는 5단계에서 전부 프리렌더링하므로, `/group/**` 재작성은 두지 않음 → 없는 그룹은 HTTP 404

### 5단계: 그룹 페이지 직접 접근 (수지 결정: 이번에 같이 고침)
- 문제: `src/pages/group/index.tsx`가 `location.state.group`에서 그룹 이름을 읽음 → 그룹 목록을 거치지 않고 주소로 들어오면 `state`가 없어 에러
- 그룹 데이터는 정적 파일 `src/data/group.json`(60개)이라 빌드 때 전부 만들 수 있음
- [x] `GroupPage`가 `useParams`로 주소의 이름을 읽고 `group.json`에서 찾기, 없으면 404 화면
- [x] `group-list`의 `navigate`에서 `state` 제거 (주소만으로 동작)
- [x] `group.json`으로 그룹 60개 경로를 `reactSnap.include`와 `sitemap.xml`에 넣는 스크립트 (`prebuild`)
  - 목록이 `onClick` + `navigate`라 크롤러가 못 따라감 → 목록 배지를 실제 링크(`<Link>`)로 바꿈
- [x] 확인: 한글 경로(`/group/세븐틴`)가 react-snap 출력 폴더명과 Firebase 경로 매칭에서 제대로 맞는지

### 3단계: 페이지별 title·description
- [x] `react-helmet-async` 추가 (react-snap이 `<head>`도 스냅샷하므로 그대로 반영됨)
- [x] 홈, 추천, 그룹 목록, 훠궈, 소상공인, 로그, 소개, 개인정보처리방침에 각각 title·description 지정

### 4단계: 훠궈 소스 목록 프리렌더링
- [x] `skipThirdPartyRequests`를 끄거나 Firestore 도메인만 허용해서 목록이 HTML에 들어가는지 확인
  - 끄면 애드센스·GA·네이버 스크립트도 스냅샷 중에 실행되므로, 스냅샷에 광고 마크업이나 중복 스크립트가 남지 않는지 점검

### 미루는 것 (별도 이슈)
- 홈과 각 페이지에 직접 쓴 설명 글 보강 (콘텐츠 작업)
- SSG/SSR 전환 (#47): 위 작업으로 부족할 때 검토
- `chromePath`가 Mac 경로로 고정된 문제: 지금 배포는 프리렌더링이 돌고 있어서 급하지 않음. CI 빌드 로그로 따로 확인

## 검증 방법
- [x] 로컬 `npm run build` 후 `build/` 안에 `about/index.html`, `privacy/index.html`, `smallshop/index.html`, `404.html`, `200.html`이 있고 각자 내용이 다른지 확인
- [ ] `firebase hosting:channel:deploy`로 프리뷰 채널에 올린 뒤, Googlebot UA로 curl 해서 확인
  - 각 주소의 root 텍스트가 해당 페이지 내용인지
  - `/asdf`처럼 어떤 규칙에도 안 맞는 주소가 HTTP 404인지
  - `/group/세븐틴`처럼 그룹 주소로 바로 들어와도 내용이 보이는지, `/group/없는그룹`은 HTTP 404인지
  - title·description이 페이지마다 다른지
- [ ] 프리뷰 확인 후 본 배포, 애드센스 재심사 신청

## 리뷰 (2026-12-18, 커밋·배포 전)

### 바뀐 것
- `scripts/routes.js`: 정적 8개 + 그룹 60개 경로를 한곳에서 관리. `scripts/sitemap.js`(prebuild)와 `scripts/snap.js`(postbuild)가 같이 씀
- `scripts/snap.js`: react-snap 실행. 외부 요청을 막지 않되, 광고·GA·네이버 스크립트(`data-snap-skip`)는 스냅샷 동안 꺼 두었다가 모든 HTML에서 되돌림
- `package.json`: `reactSnap`에서 `include`·`skipThirdPartyRequests`·`chromePath` 제거 (`chromePath`는 react-snap이 읽지 않는 옵션이었음), `react-helmet-async` 추가
- `firebase.json`: `"**" → /index.html` 제거, `/hotpot/detail/**` → `/200.html`만 남김
- `public/index.html`: 정적 description 제거(페이지마다 Seo로 지정), 외부 스크립트에 `data-snap-skip`
- `src/components/Seo.tsx`, 각 페이지에 title·description
- `src/pages/not-found`: 404 화면, `Router`에 `*` 라우트
- 그룹: `useParams`로 이름을 읽고 없으면 404, 목록 배지를 `<Link>`로
- 훠궈: `firebase/firestore` → `firebase/firestore/lite`. 일반 SDK는 연결을 계속 열어 둬서 react-snap이 `/hotpot`에서 30초 타임아웃으로 실패했음
- 소상공인 지도: react-snap 중에는 카카오 SDK를 불러오지 않음 (스냅샷에 SDK·지도 DOM이 남지 않게)

### 확인한 것
- `npm run build` 성공. 페이지 HTML 12종이 서로 다르고, 각자 제목·description 1개씩
  - `/hotpot`에 소스 목록, `/smallshop`에 가게 목록(Supabase)이 HTML에 들어감
  - 외부 스크립트는 파일마다 1개씩만 있고, 광고 마크업(`<ins>`, iframe)·카카오 SDK는 스냅샷에 없음
- Firebase Hosting 에뮬레이터(배포 아님)에서 Googlebot UA로 확인
  - `/about/`, `/privacy/`, `/smallshop/`, `/group/세븐틴/`, `/group/기아 타이거즈/` → 200, 해당 페이지 제목
  - `/asdf`, `/group/없는그룹` → 404 + 404 화면
  - `/hotpot/detail/<id>` → 200 빈 셸, 브라우저에서 상세 내용 정상 표시
- Chrome으로 그룹 목록 → 그룹 클릭 이동 정상, 지도 SDK는 브라우저에서 정상 로드 시도

### 남은 것·주의
- 모든 페이지에서 React hydration 경고(#418/#423/#425)가 남. **운영 사이트에도 이미 있는 문제**라 이번 범위 밖. React가 화면을 다시 그려서 사용자에게는 보이지 않음
- react-snap이 한글 그룹 경로를 두 번 저장함 (`group/세븐틴/`과 `group/%EC...%B4/`). 에뮬레이터는 한글 폴더로 응답. 운영 Firebase에서도 같은지 프리뷰 채널에서 확인 필요
- `group.json`의 `" 몬스타엑스"`는 이름 앞에 공백이 있어 주소가 `/group/%20몬스타엑스`가 됨 (기존 데이터 그대로 둠)
- `build/`가 `.gitignore`에 있지만 예전부터 35개 파일이 커밋돼 있어서, 빌드 결과도 git 변경으로 잡힘
- 프리뷰 채널 배포, 본 배포, 애드센스 재심사는 아직 안 함
