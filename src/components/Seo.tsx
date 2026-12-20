import { Helmet } from 'react-helmet-async';
import { useAds } from '../lib/ads';

const SITE_NAME = '트위터 맛집 검색기';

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
 * 광고도 여기서 페이지별로 켠다 (기본은 꺼짐).
 */
const Seo = ({ title, description, ads = false }: SeoProps) => {
  useAds(ads);
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
    </Helmet>
  );
};

export default Seo;
