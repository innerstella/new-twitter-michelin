import { Text } from '@radix-ui/themes';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { styled } from 'styled-components';
import { SERVICE_TYPE, ServiceType } from '../../../types/service';
import Coffee from './Coffee';

interface HeaderData {
  logoSrc: string;
  title: string;
}

const HEADER_LIST: Record<ServiceType, HeaderData> = {
  michelin: {
    logoSrc: '/assets/icon/restaurant.svg',
    title: '트위터 맛집 검색기',
  },
  hotpot: {
    logoSrc: '/assets/hotpot.png',
    title: '훠궈 소스 백과사전',
  },
} as const;

const Header = () => {
  const location = useLocation();
  const [service, setService] = useState<ServiceType>(SERVICE_TYPE.MICHELIN);

  useEffect(() => {
    setService(
      location.pathname === '/' ? SERVICE_TYPE.MICHELIN : SERVICE_TYPE.HOTPOT
    );
  }, [location.pathname]);

  return (
    <LogoContainer>
      <div className="left">
        <img src={HEADER_LIST[service].logoSrc} alt="로고" />
        <Text size={'5'} weight={'bold'}>
          &nbsp; {HEADER_LIST[service].title}
        </Text>
      </div>
      {/* 사이트 정보(/log)는 푸터에서 들어간다 */}
      {service === SERVICE_TYPE.MICHELIN && <Coffee width={110} />}
    </LogoContainer>
  );
};

export default Header;

const LogoContainer = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-top: 20px;

  gap: 8px;

  .left {
    display: flex;
    align-items: center;
    min-width: 0;
    white-space: nowrap;
    /* 좁은 화면(320px)에서 커피 버튼과 한 줄에 들어가게 제목을 줄인다 */
    @media (max-width: 359px) {
      .rt-Text {
        font-size: 17px;
      }
    }
    img {
      width: 20px;
      height: 20px;
    }
    .title {
      color: var(--tm-text-secondary);
      font-size: 16px;
      font-style: normal;
      font-weight: 600;
      line-height: normal;
    }
  }
`;
