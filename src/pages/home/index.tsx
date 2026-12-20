import { Spacer } from '@chakra-ui/react';
import { Flex, RadioCards, Text } from '@radix-ui/themes';
import { Link } from 'react-router-dom';
import { styled } from 'styled-components';
import Footer from '../../components/Footer';
import Search from '../../components/PlaceSearch';
import Template from '../../templates';
import LOG_DATA from '../log/data';
import Banner from './components/Banner';
import Header from './components/Header';
import HotpotTop from './components/HotpotTop';
import Noti from './components/Noti';
import PopupBanner from './components/PopupBanner';
import Seo from '../../components/Seo';
import MyGroupsRow from '../../components/MyGroupsRow';

const HomePage = () => {
  const { version, changes } = LOG_DATA[0];

  return (
    <Template>
      <Seo
        ads
        description="트위터(X)에서 실제로 언급된 맛집을 검색해 보세요. 그룹별 맛집, 추천 해시태그, 소상공인 가게 찾기, 훠궈 소스 백과사전을 제공합니다."
      />
      <PopupBanner />
      <MainContainer>
        <div>
          <Header />
          <Spacer height="60px" />
          <Search page="home" />
          <HotpotTop />
          <Spacer height="35px" />
          {/* 메뉴 카드는 검색창과 같은 너비로 2열 */}
          <MenuGrid>
            <RadioCards.Root columns="2" gap="3" style={{ width: '100%' }}>
              <Link to="/group-list">
                <RadioCards.Item value="group" style={{ width: '100%' }}>
                  <Text size="2" weight="bold">
                    👀 그룹별로 보기
                  </Text>
                </RadioCards.Item>
              </Link>
              <Link to="/recommend">
                <RadioCards.Item value="recommend" style={{ width: '100%' }}>
                  <Text size="2" weight="bold">
                    ✨ 추천 해시태그 보기
                  </Text>
                </RadioCards.Item>
              </Link>
              <Link to="/smallshop">
                <RadioCards.Item value="smallshop" style={{ width: '100%' }}>
                  <Text size="2" weight="bold">
                    🔔 소상공인 찾기
                  </Text>
                </RadioCards.Item>
              </Link>
              <Link to="/hotpot">
                <RadioCards.Item value="sauce" style={{ width: '100%' }}>
                  <Text size="2" weight="bold">
                    🍲 훠궈 소스 백과사전
                  </Text>
                </RadioCards.Item>
              </Link>
            </RadioCards.Root>
          </MenuGrid>
          <Flex width="100%" mt="5">
            <MyGroupsRow page="home" />
          </Flex>
          <Spacer height="35px" />
          <center>
            <Banner />
          </center>
          <Spacer height="20px" />
          <Noti badgeText={version} text={<>{changes}</>} />
        </div>
        <Footer />
      </MainContainer>
    </Template>
  );
};

export default HomePage;

const MainContainer = styled.div`
  width: 100%;
  min-height: 100dvh;
  padding: 0 25px;
  background-color: var(--tm-bg);
  font-family: 'SUIT', sans-serif;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
`;

/** 카드 높이를 행마다 맞추고, 좁은 화면에서는 낱말 단위로 줄바꿈한다 */
const MenuGrid = styled.div`
  a {
    display: block;
    height: 100%;
    text-decoration: none;
  }
  .rt-RadioCardsItem {
    height: 100%;
    padding: 14px 8px;
    justify-content: center;
    text-align: center;
    word-break: keep-all;
  }
  .rt-Text {
    font-size: 13px;
  }
`;
