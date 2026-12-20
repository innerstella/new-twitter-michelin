import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';
import { useAds } from '../lib/ads';

const SITE_NAME = '트위터 맛집 검색기';
const SITE_URL = 'https://twitter-michelin.web.app';

/** Firebase Hosting이 /about → /about/ 로 보내므로 최종 주소(끝에 /)를 쓴다. sitemap과 같은 규칙 */
const toUrl = (pathname: string) =>
  `${SITE_URL}${pathname.endsWith('/') ? pathname : `${pathname}/`}`;

/** 프리렌더링된 /404.html처럼 파일 주소는 공유할 주소가 아니므로 og:url을 넣지 않는다 */
const isFilePath = (pathname: string) => /\.html$/.test(pathname);

interface SeoProps {
  /** 페이지 제목. 없으면 사이트 이름만 쓴다. */
  title?: string;
  description: string;
  /**
   * 이 화면에 광고(애드센스 자동 광고)를 실어도 되는지.
   * 볼 만한 콘텐츠가 화면에 있을 때만 true로 둔다. 404·불러오는 중·오류·빈 결과는 false.
   */
  ads?: boolean;
}

/**
 * 페이지마다 다른 <title>과 description을 지정한다. react-snap이 <head>까지 스냅샷한다.
 * SNS 공유 미리보기(og·twitter)도 같은 제목·설명으로 채운다 (#85). 미리보기 봇은 JS를 실행하지 않으므로 프리렌더링 HTML에 들어가야 한다.
 * 광고도 여기서 페이지별로 켠다 (기본은 꺼짐).
 */
const Seo = ({ title, description, ads = false }: SeoProps) => {
  useAds(ads);
  const { pathname } = useLocation();
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;
  const url = isFilePath(pathname) ? null : toUrl(pathname);

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      {url && <meta property="og:url" content={url} />}
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
    </Helmet>
  );
};

export default Seo;
