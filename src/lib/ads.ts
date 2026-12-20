import { useEffect } from 'react';

/**
 * 애드센스 스크립트를 콘텐츠가 있는 화면에서만 넣는다 (#77).
 *
 * 애드센스는 "게시자 콘텐츠가 없는 화면"(404, 불러오는 중, 오류)에 광고가 실리면 승인을 거절한다.
 * 그래서 index.html에 두지 않고, 페이지가 `<Seo ads>`로 켰을 때만 한 번 넣는다.
 *
 * - react-snap 프리렌더링 중에는 넣지 않는다 (광고 마크업이 HTML에 남지 않게).
 * - 한 번 넣은 스크립트는 앱 안에서 다른 페이지로 옮겨도 남는다. 크롤러는 주소마다 새로 열므로 심사에는 영향이 없다.
 */
export const AD_CLIENT = 'ca-pub-2200970422276014';
const AD_SCRIPT_SRC = `https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${AD_CLIENT}`;

let loaded = false;

export const loadAdsScript = () => {
  if (loaded || typeof document === 'undefined') return;
  if (navigator.userAgent === 'ReactSnap') return;
  loaded = true;
  const script = document.createElement('script');
  script.async = true;
  script.src = AD_SCRIPT_SRC;
  script.crossOrigin = 'anonymous';
  document.head.appendChild(script);
};

/** enabled가 true가 되는 순간 광고 스크립트를 넣는다 */
export const useAds = (enabled: boolean) => {
  useEffect(() => {
    if (enabled) loadAdsScript();
  }, [enabled]);
};
