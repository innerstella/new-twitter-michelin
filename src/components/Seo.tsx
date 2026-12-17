import { Helmet } from 'react-helmet-async';

const SITE_NAME = '트위터 맛집 검색기';

interface SeoProps {
  /** 페이지 제목. 없으면 사이트 이름만 쓴다. */
  title?: string;
  description: string;
}

/** 페이지마다 다른 <title>과 description을 지정한다. react-snap이 <head>까지 스냅샷한다. */
const Seo = ({ title, description }: SeoProps) => {
  const fullTitle = title ? `${title} | ${SITE_NAME}` : SITE_NAME;

  return (
    <Helmet>
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
    </Helmet>
  );
};

export default Seo;
